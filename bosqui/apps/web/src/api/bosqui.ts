import {
  createConversation,
  deleteMemory,
  getConversation,
  listConversations,
  listMemories,
  sendMessage,
} from "./generated";
import type {
  ChatResponse,
  ConversationDetail,
  ConversationSummary,
  MemoryResponse,
} from "./generated";
import { unwrap } from "./unwrap";

export const fetchConversations = async (): Promise<ConversationSummary[]> =>
  unwrap(listConversations({ throwOnError: true }));

export const fetchConversation = async (conversationId: string): Promise<ConversationDetail> =>
  unwrap(
    getConversation({
      path: { conversation_id: conversationId },
      throwOnError: true,
    }),
  );

export const createNewConversation = async (): Promise<ConversationDetail> =>
  unwrap(createConversation({ body: {}, throwOnError: true }));

export const postMessage = async (conversationId: string, content: string): Promise<ChatResponse> =>
  unwrap(
    sendMessage({
      path: { conversation_id: conversationId },
      body: { content },
      throwOnError: true,
    }),
  );

export const fetchMemories = async (): Promise<MemoryResponse[]> =>
  unwrap(listMemories({ throwOnError: true }));

export const removeMemory = async (memoryId: string): Promise<void> =>
  unwrap(
    deleteMemory({
      path: { memory_id: memoryId },
      throwOnError: true,
    }),
  );
