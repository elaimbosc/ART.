from collections.abc import Iterator
from pathlib import Path

import pytest
from env.bosqui import env as bosqui_env
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, create_engine, select

from api.database import build_engine, get_session, init_database
from api.dependencies import get_chat_service
from api.models import Conversation, Memory
from api.repository import create_conversation, get_conversation
from api.routers.api.local import require_local_user
from api.schemas import ChatMessage, MemoryChange, MemoryExtraction
from api.services.memory import normalize_memory_content
from api.services.mistral import MistralServiceError
from mistralai_capabilities.fastapi.routing import anonymous_paths

from conftest import build_app


class FakeChatService:
    def __init__(self) -> None:
        self.extraction = MemoryExtraction()
        self.fail_chat = False
        self.fail_memory = False
        self.history: list[ChatMessage] = []
        self.memory_contents: list[str] = []

    def respond(self, history: list[ChatMessage], memories: list[Memory]) -> str:
        if self.fail_chat:
            raise MistralServiceError("chat failed")
        self.history = history
        self.memory_contents = [memory.content for memory in memories]
        return "Réponse de Bosqui"

    def extract_memory_changes(
        self,
        user_content: str,
        memories: list[Memory],
    ) -> MemoryExtraction:
        if self.fail_memory:
            raise MistralServiceError("memory failed")
        return self.extraction


@pytest.fixture
def fake_chat() -> FakeChatService:
    return FakeChatService()


@pytest.fixture
def db_engine():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    init_database(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def app(db_engine, fake_chat: FakeChatService) -> FastAPI:
    app = build_app()

    def override_session() -> Iterator[Session]:
        with Session(db_engine) as session:
            yield session

    app.dependency_overrides[get_session] = override_session
    app.dependency_overrides[get_chat_service] = lambda: fake_chat
    app.dependency_overrides[require_local_user] = lambda: None
    return app


@pytest.fixture
def client(app: FastAPI) -> TestClient:
    return TestClient(app)


def create_test_conversation(client: TestClient) -> str:
    response = client.post("/api/conversations", json={})
    assert response.status_code == 201
    return response.json()["id"]


def test_conversation_flow_persists_messages_and_builds_title(
    client: TestClient,
    fake_chat: FakeChatService,
) -> None:
    conversation_id = create_test_conversation(client)

    response = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "  Bonjour Bosqui  "},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["user_message"]["content"] == "Bonjour Bosqui"
    assert data["assistant_message"]["content"] == "Réponse de Bosqui"
    assert fake_chat.history[0].content == "Bonjour Bosqui"

    detail = client.get(f"/api/conversations/{conversation_id}")
    assert detail.status_code == 200
    assert detail.json()["title"] == "Bonjour Bosqui"
    assert [message["role"] for message in detail.json()["messages"]] == [
        "user",
        "assistant",
    ]

    conversations = client.get("/api/conversations")
    assert conversations.status_code == 200
    assert conversations.json()[0]["message_count"] == 2


def test_blank_message_is_rejected(client: TestClient) -> None:
    conversation_id = create_test_conversation(client)
    response = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "   "},
    )
    assert response.status_code == 422


def test_unknown_conversation_returns_404(client: TestClient) -> None:
    response = client.post(
        "/api/conversations/missing/messages",
        json={"content": "Bonjour"},
    )
    assert response.status_code == 404


def test_chat_failure_preserves_user_message(
    client: TestClient,
    fake_chat: FakeChatService,
) -> None:
    conversation_id = create_test_conversation(client)
    fake_chat.fail_chat = True

    response = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Message à conserver"},
    )

    assert response.status_code == 502
    detail = client.get(f"/api/conversations/{conversation_id}").json()
    assert len(detail["messages"]) == 1
    assert detail["messages"][0]["content"] == "Message à conserver"


def test_memory_failure_does_not_block_answer(
    client: TestClient,
    fake_chat: FakeChatService,
) -> None:
    conversation_id = create_test_conversation(client)
    fake_chat.fail_memory = True

    response = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Bonjour"},
    )

    assert response.status_code == 200
    assert response.json()["memory_warning"] is not None
    assert len(client.get(f"/api/conversations/{conversation_id}").json()["messages"]) == 2
    assert client.get("/api/memories").json() == []


def test_memory_creation_preserves_wording_and_deduplicates(
    client: TestClient,
    fake_chat: FakeChatService,
) -> None:
    conversation_id = create_test_conversation(client)
    fake_chat.extraction = MemoryExtraction(
        changes=[
            MemoryChange(
                action="create",
                content="  J’aime   le Thé Vert ",
                category="preference",
            )
        ]
    )

    first = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Rettiens cette préférence"},
    )
    assert first.status_code == 200
    assert first.json()["memories"][0]["content"] == "J’aime le Thé Vert"

    fake_chat.extraction = MemoryExtraction(
        changes=[MemoryChange(action="create", content="j’aime le thé vert")]
    )
    second = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Et encore cette préférence"},
    )

    assert second.status_code == 200
    assert second.json()["memories"] == []
    memories = client.get("/api/memories").json()
    assert len(memories) == 1
    assert memories[0]["content"] == "J’aime le Thé Vert"


def test_memory_update_replaces_existing_preference(
    client: TestClient,
    fake_chat: FakeChatService,
) -> None:
    conversation_id = create_test_conversation(client)
    fake_chat.extraction = MemoryExtraction(
        changes=[MemoryChange(action="create", content="Je préfère le thé")]
    )
    created = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Je préfère le thé"},
    ).json()["memories"][0]

    fake_chat.extraction = MemoryExtraction(
        changes=[
            MemoryChange(
                action="update",
                memory_id=created["id"],
                content="Je préfère le café",
            )
        ]
    )
    response = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Finalement, je préfère le café"},
    )

    assert response.status_code == 200
    memories = client.get("/api/memories").json()
    assert len(memories) == 1
    assert memories[0]["content"] == "Je préfère le café"


def test_memory_can_be_forgotten_by_extraction_or_route(
    client: TestClient,
    fake_chat: FakeChatService,
) -> None:
    conversation_id = create_test_conversation(client)
    fake_chat.extraction = MemoryExtraction(
        changes=[MemoryChange(action="create", content="Mon fuseau est Europe/Paris")]
    )
    created = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Mon fuseau est Europe/Paris"},
    ).json()["memories"][0]

    fake_chat.extraction = MemoryExtraction(
        changes=[MemoryChange(action="delete", memory_id=created["id"])]
    )
    forgotten = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Oublie mon fuseau"},
    )
    assert forgotten.status_code == 200
    assert client.get("/api/memories").json() == []

    fake_chat.extraction = MemoryExtraction(
        changes=[MemoryChange(action="create", content="Je m’appelle Laurent")]
    )
    created = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Je m’appelle Laurent"},
    ).json()["memories"][0]
    deleted = client.delete(f"/api/memories/{created['id']}")
    assert deleted.status_code == 204
    assert client.get("/api/memories").json() == []
    assert client.delete(f"/api/memories/{created['id']}").status_code == 404


def test_invalid_memory_changes_are_ignored(
    client: TestClient,
    fake_chat: FakeChatService,
) -> None:
    conversation_id = create_test_conversation(client)
    fake_chat.extraction = MemoryExtraction(
        changes=[
            MemoryChange(action="create", content="   "),
            MemoryChange(action="update", content="Sans identifiant"),
            MemoryChange(action="delete"),
        ]
    )

    response = client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Bonjour"},
    )

    assert response.status_code == 200
    assert response.json()["memories"] == []
    assert client.get("/api/memories").json() == []


def test_existing_memories_are_passed_to_the_next_answer(
    client: TestClient,
    fake_chat: FakeChatService,
) -> None:
    conversation_id = create_test_conversation(client)
    fake_chat.extraction = MemoryExtraction(
        changes=[MemoryChange(action="create", content="Je préfère les réponses courtes")]
    )
    client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Je préfère les réponses courtes"},
    )
    fake_chat.extraction = MemoryExtraction()

    client.post(
        f"/api/conversations/{conversation_id}/messages",
        json={"content": "Comment vas-tu ?"},
    )

    assert fake_chat.memory_contents == ["Je préfère les réponses courtes"]


def test_file_database_persists_across_engines(tmp_path) -> None:
    url = f"sqlite:///{tmp_path / 'bosqui.db'}"
    first_engine = build_engine(url)
    init_database(first_engine)
    with Session(first_engine) as session:
        conversation = create_conversation(session, "Persistante")
        conversation_id = conversation.id
    first_engine.dispose()

    second_engine = build_engine(url)
    init_database(second_engine)
    with Session(second_engine) as session:
        assert get_conversation(session, conversation_id) is not None
        assert session.exec(select(Conversation)).one().title == "Persistante"
    second_engine.dispose()


def test_memory_normalization_is_case_insensitive() -> None:
    assert normalize_memory_content("  J’aime   le Thé ") == "j’aime le thé"


def test_default_database_path_is_rooted_in_app() -> None:
    default_url = type(bosqui_env).model_fields["bosqui_database_url"].default
    expected = Path(__file__).resolve().parents[3] / "data" / "bosqui.db"
    assert default_url == f"sqlite:///{expected}"


def test_bosqui_routes_are_not_anonymous() -> None:
    assert anonymous_paths("api.routers.api.local") == frozenset()
