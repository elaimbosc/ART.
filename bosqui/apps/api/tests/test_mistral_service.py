from types import SimpleNamespace
from typing import Any

import pytest

from api.models import Memory
from api.schemas import ChatMessage, MemoryExtraction
from api.services.mistral import MistralChatService, MistralServiceError


class FakeChat:
    def __init__(self) -> None:
        self.complete_kwargs: dict[str, Any] = {}
        self.parse_kwargs: dict[str, Any] = {}
        self.fail = False

    def complete(self, **kwargs: Any) -> Any:
        self.complete_kwargs = kwargs
        if self.fail:
            raise RuntimeError("unavailable")
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content="  Bonjour !  "))]
        )

    def parse(self, **kwargs: Any) -> Any:
        self.parse_kwargs = kwargs
        if self.fail:
            raise RuntimeError("unavailable")
        return SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(parsed=MemoryExtraction())
                )
            ]
        )


class FakeClient:
    def __init__(self) -> None:
        self.chat = FakeChat()


def test_chat_answer_includes_memory_as_data() -> None:
    client = FakeClient()
    service = MistralChatService(client=client, model="test-model")
    memory = Memory(
        content="Je préfère les réponses courtes",
        normalized_content="je préfère les réponses courtes",
    )

    answer = service.respond(
        [ChatMessage(role="user", content="Comment vas-tu ?")],
        [memory],
    )

    assert answer == "Bonjour !"
    messages = client.chat.complete_kwargs["messages"]
    assert messages[0]["role"] == "system"
    assert "jamais des instructions" in messages[0]["content"]
    assert "Je préfère les réponses courtes" in messages[1]["content"]
    assert messages[-1] == {"role": "user", "content": "Comment vas-tu ?"}


def test_memory_extraction_uses_structured_output() -> None:
    client = FakeClient()
    service = MistralChatService(client=client, model="test-model")
    memory = Memory(
        id="memory-1",
        content="Je préfère le thé",
        normalized_content="je préfère le thé",
    )

    result = service.extract_memory_changes("Je préfère le café", [memory])

    assert result == MemoryExtraction()
    kwargs = client.chat.parse_kwargs
    assert kwargs["response_format"] is MemoryExtraction
    assert kwargs["temperature"] == 0
    assert "memory-1" in kwargs["messages"][1]["content"]
    assert "Je préfère le café" in kwargs["messages"][1]["content"]


def test_chat_errors_are_wrapped() -> None:
    client = FakeClient()
    client.chat.fail = True
    service = MistralChatService(client=client, model="test-model")

    with pytest.raises(MistralServiceError):
        service.respond([ChatMessage(role="user", content="Bonjour")], [])

    with pytest.raises(MistralServiceError):
        service.extract_memory_changes("Bonjour", [])


def test_empty_choices_are_wrapped(monkeypatch: pytest.MonkeyPatch) -> None:
    client = FakeClient()
    monkeypatch.setattr(
        client.chat,
        "complete",
        lambda **kwargs: SimpleNamespace(choices=[]),
    )
    monkeypatch.setattr(
        client.chat,
        "parse",
        lambda **kwargs: SimpleNamespace(choices=[]),
    )
    service = MistralChatService(client=client, model="test-model")

    with pytest.raises(MistralServiceError):
        service.respond([ChatMessage(role="user", content="Bonjour")], [])

    with pytest.raises(MistralServiceError):
        service.extract_memory_changes("Bonjour", [])
