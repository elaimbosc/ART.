import { beforeEach, describe, expect, mock, test } from "bun:test";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import type * as BosquiApi from "@/api/bosqui";
import type {
  ConversationDetail,
  ConversationSummary,
  MemoryResponse,
  MessageResponse,
} from "@/api/generated";

const timestamp = "2026-12-25T10:00:00Z";

const message = (id: string, role: "user" | "assistant", content: string): MessageResponse => ({
  id,
  role,
  content,
  created_at: timestamp,
});

const conversation: ConversationDetail = {
  id: "conversation-1",
  title: "Bonjour Bosqui",
  created_at: timestamp,
  updated_at: timestamp,
  messages: [],
};

const summary: ConversationSummary = {
  id: conversation.id,
  title: conversation.title,
  created_at: timestamp,
  updated_at: timestamp,
  message_count: 0,
};

const memory: MemoryResponse = {
  id: "memory-1",
  content: "Je préfère le thé",
  category: "preference",
  created_at: timestamp,
  updated_at: timestamp,
};

const fetchConversations = mock<typeof BosquiApi.fetchConversations>(() => Promise.resolve([]));
const fetchConversation = mock<typeof BosquiApi.fetchConversation>(() =>
  Promise.resolve(conversation),
);
const createNewConversation = mock<typeof BosquiApi.createNewConversation>(() =>
  Promise.resolve(conversation),
);
const postMessage = mock<typeof BosquiApi.postMessage>((conversationId, content) =>
  Promise.resolve({
    user_message: message(`user-${conversationId}`, "user", content),
    assistant_message: message("assistant-1", "assistant", "Réponse de Bosqui"),
    memories: [],
    memory_warning: null,
  }),
);
const fetchMemories = mock<typeof BosquiApi.fetchMemories>(() => Promise.resolve([]));
const removeMemory = mock<typeof BosquiApi.removeMemory>(() => Promise.resolve());

mock.module("@/api/bosqui", () => ({
  fetchConversations,
  fetchConversation,
  createNewConversation,
  postMessage,
  fetchMemories,
  removeMemory,
}));

const { BosquiApp } = await import("./bosqui-app");

const renderApp = () => {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={client}>
      <BosquiApp />
    </QueryClientProvider>,
  );
};

beforeEach(() => {
  fetchConversations.mockReset().mockImplementation(() => Promise.resolve([]));
  fetchConversation.mockReset().mockImplementation(() => Promise.resolve(conversation));
  createNewConversation.mockReset().mockImplementation(() => Promise.resolve(conversation));
  postMessage.mockReset().mockImplementation((conversationId, content) =>
    Promise.resolve({
      user_message: message(`user-${conversationId}`, "user", content),
      assistant_message: message("assistant-1", "assistant", "Réponse de Bosqui"),
      memories: [],
      memory_warning: null,
    }),
  );
  fetchMemories.mockReset().mockImplementation(() => Promise.resolve([]));
  removeMemory.mockReset().mockImplementation(() => Promise.resolve());
});

describe("BosquiApp", () => {
  test("greets the user and creates a first conversation", async () => {
    renderApp();

    expect(await screen.findByText("Bonjour, moi c’est Bosqui.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Démarrer une conversation" }));

    await waitFor(() => expect(createNewConversation).toHaveBeenCalledTimes(1));
    expect(
      await screen.findByPlaceholderText("Écris à Bosqui… (Entrée pour envoyer)"),
    ).toBeTruthy();
  });

  test("sends a message in the selected conversation", async () => {
    fetchConversations.mockImplementation(() => Promise.resolve([summary]));
    renderApp();

    const input = await screen.findByPlaceholderText("Écris à Bosqui… (Entrée pour envoyer)");
    fireEvent.change(input, { target: { value: "Je préfère le thé" } });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));

    await waitFor(() =>
      expect(postMessage).toHaveBeenCalledWith("conversation-1", "Je préfère le thé"),
    );
    await waitFor(() => expect(input).toHaveProperty("value", ""));
  });

  test("keeps the draft and refreshes history after a send failure", async () => {
    fetchConversations.mockImplementation(() => Promise.resolve([summary]));
    postMessage.mockImplementation(() => Promise.reject(new Error("Mistral indisponible")));
    renderApp();

    const input = await screen.findByPlaceholderText("Écris à Bosqui… (Entrée pour envoyer)");
    fireEvent.change(input, { target: { value: "Message à réessayer" } });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));

    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "Mistral indisponible");
    await waitFor(() => expect(fetchConversation.mock.calls.length).toBeGreaterThanOrEqual(2));
    expect(input).toHaveProperty("value", "Message à réessayer");
  });

  test("forgets a memory from the memory panel", async () => {
    fetchMemories.mockImplementation(() => Promise.resolve([memory]));
    renderApp();

    fireEvent.click(await screen.findByRole("button", { name: "Oublier : Je préfère le thé" }));

    await waitFor(() => expect(removeMemory).toHaveBeenCalled());
    expect(removeMemory.mock.calls[0]?.[0]).toBe("memory-1");
  });

  test("shows an API error in French", async () => {
    fetchConversations.mockImplementation(() => Promise.reject(new Error("API indisponible")));
    renderApp();

    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "API indisponible");
  });
});
