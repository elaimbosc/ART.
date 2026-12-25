import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  createNewConversation,
  fetchConversation,
  fetchConversations,
  fetchMemories,
  postMessage,
  removeMemory,
} from "@/api/bosqui";

const categoryLabels = {
  preference: "Préférence",
  profile: "Profil",
  setting: "Réglage",
} as const;

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Une erreur inattendue est survenue.";

const BosquiMark = ({ large = false }: { large?: boolean }) => (
  <div
    aria-hidden="true"
    className={`relative shrink-0 rounded-[45%_45%_48%_48%] bg-neutral-200 shadow-inner ${
      large ? "h-28 w-28" : "h-11 w-11"
    }`}
  >
    <div
      className={`absolute -top-2 left-1/2 -translate-x-1/2 rounded-t-[50%] bg-neutral-900 ${
        large ? "h-12 w-32" : "h-5 w-12"
      }`}
    />
    <div
      className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-sm ${
        large ? "h-14 w-14" : "h-6 w-6"
      }`}
    >
      <div
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-900 ${
          large ? "h-7 w-7" : "h-3 w-3"
        }`}
      />
    </div>
  </div>
);

export const BosquiApp = () => {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const conversationsQuery = useQuery({
    queryKey: ["conversations"],
    queryFn: fetchConversations,
  });
  const memoriesQuery = useQuery({
    queryKey: ["memories"],
    queryFn: fetchMemories,
  });
  const conversationQuery = useQuery({
    queryKey: ["conversation", selectedId],
    queryFn: () => {
      if (selectedId === null) {
        throw new Error("Aucune conversation sélectionnée.");
      }
      return fetchConversation(selectedId);
    },
    enabled: selectedId !== null,
  });

  const conversations = conversationsQuery.data;
  const conversation = conversationQuery.data;
  const memories = memoriesQuery.data ?? [];
  const messages = conversation?.messages ?? [];

  useEffect(() => {
    const first = conversations?.[0];
    if (selectedId === null && first !== undefined) {
      setSelectedId(first.id);
    }
  }, [conversations, selectedId]);

  const createMutation = useMutation({
    mutationFn: createNewConversation,
    onSuccess: (created) => {
      setSelectedId(created.id);
      setNotice(null);
      queryClient.setQueryData(["conversation", created.id], created);
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const sendMutation = useMutation({
    mutationFn: ({ conversationId, content }: { conversationId: string; content: string }) =>
      postMessage(conversationId, content),
    onSuccess: (response) => {
      setDraft("");
      setNotice(response.memory_warning ?? null);
      void queryClient.invalidateQueries({ queryKey: ["memories"] });
    },
    onSettled: (_response, _error, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["conversation", variables.conversationId],
      });
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: removeMemory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["memories"] });
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, sendMutation.isPending]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || selectedId === null || sendMutation.isPending) {
      return;
    }
    setNotice(null);
    sendMutation.mutate({ conversationId: selectedId, content });
  };

  const error =
    conversationsQuery.error ??
    conversationQuery.error ??
    memoriesQuery.error ??
    createMutation.error ??
    sendMutation.error ??
    deleteMutation.error;

  return (
    <main className="min-h-full bg-[#f3f0e9] text-neutral-900">
      {error ? (
        <div role="alert" className="bg-red-50 px-6 py-3 text-sm text-red-800">
          {errorMessage(error)}
        </div>
      ) : null}
      {notice ? (
        <div role="status" className="bg-amber-50 px-6 py-3 text-sm text-amber-900">
          {notice}
        </div>
      ) : null}
      <div className="mx-auto grid min-h-screen max-w-[1500px] lg:grid-cols-[280px_minmax(0,1fr)_320px]">
        <aside className="flex flex-col border-b border-neutral-200 bg-[#ece8df] p-5 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3">
            <BosquiMark />
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Bosqui</h1>
              <p className="text-xs text-neutral-500">Ton companion local</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending}
            className="mt-6 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-50"
          >
            {createMutation.isPending ? "Création…" : "+ Nouvelle conversation"}
          </button>
          <nav aria-label="Conversations" className="mt-6 flex-1 space-y-2">
            <h2 className="px-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Conversations
            </h2>
            {conversationsQuery.isPending ? (
              <p className="px-2 text-sm text-neutral-500">Chargement…</p>
            ) : null}
            {conversations?.length === 0 ? (
              <p className="px-2 text-sm text-neutral-500">Aucune conversation.</p>
            ) : null}
            {conversations?.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  setSelectedId(item.id);
                  setNotice(null);
                }}
                className={`w-full rounded-xl px-3 py-3 text-left text-sm transition ${
                  selectedId === item.id
                    ? "bg-white font-medium shadow-sm"
                    : "text-neutral-600 hover:bg-white/60"
                }`}
              >
                <span className="block truncate">{item.title}</span>
                <span className="mt-1 block text-xs font-normal text-neutral-400">
                  {item.message_count} message{item.message_count > 1 ? "s" : ""}
                </span>
              </button>
            ))}
          </nav>
          <p className="mt-6 px-2 text-xs leading-relaxed text-neutral-400">
            Données stockées uniquement dans SQLite sur cette machine.
          </p>
        </aside>

        <section className="flex min-h-[70vh] flex-col bg-white lg:min-h-screen">
          <header className="border-b border-neutral-100 px-6 py-5">
            <h2 className="font-medium">{conversation?.title ?? "Bienvenue chez Bosqui"}</h2>
            <p className="mt-1 text-xs text-neutral-400">
              {selectedId === null ? "Prêt à discuter" : "Conversation persistante"}
            </p>
          </header>
          <div className="flex-1 overflow-y-auto px-6 py-8">
            {selectedId === null ? (
              <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center text-center">
                <BosquiMark large />
                <h2 className="mt-6 text-2xl font-semibold">Bonjour, moi c’est Bosqui.</h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                  Je retiens tes préférences utiles et je les retrouve après un redémarrage. Tu peux
                  toujours consulter ou effacer ma mémoire.
                </p>
                <button
                  type="button"
                  onClick={() => createMutation.mutate()}
                  disabled={createMutation.isPending}
                  className="mt-6 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
                >
                  Démarrer une conversation
                </button>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-5">
                {conversationQuery.isPending ? (
                  <p className="text-sm text-neutral-400">Chargement de la conversation…</p>
                ) : null}
                {messages.map((message) => (
                  <article
                    key={message.id}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        message.role === "user"
                          ? "rounded-br-md bg-neutral-900 text-white"
                          : "rounded-bl-md bg-[#f1efe9] text-neutral-800"
                      }`}
                    >
                      {message.content}
                    </div>
                  </article>
                ))}
                {sendMutation.isPending ? (
                  <div className="flex items-center gap-2 text-sm text-neutral-400" role="status">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-neutral-400" />
                    Bosqui réfléchit…
                  </div>
                ) : null}
                <div ref={bottomRef} />
              </div>
            )}
          </div>
          <form onSubmit={submit} className="border-t border-neutral-100 p-5">
            <div className="mx-auto flex max-w-3xl items-end gap-3">
              <label htmlFor="message" className="sr-only">
                Message pour Bosqui
              </label>
              <textarea
                id="message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                rows={2}
                maxLength={4000}
                disabled={selectedId === null || sendMutation.isPending}
                placeholder={
                  selectedId === null
                    ? "Crée d’abord une conversation"
                    : "Écris à Bosqui… (Entrée pour envoyer)"
                }
                className="min-h-14 flex-1 resize-none rounded-2xl border border-neutral-200 bg-[#faf9f6] px-4 py-3 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-500 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!draft.trim() || selectedId === null || sendMutation.isPending}
                className="rounded-xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Envoyer
              </button>
            </div>
          </form>
        </section>

        <aside className="border-t border-neutral-200 bg-[#ece8df] p-5 lg:border-l lg:border-t-0">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Mémoire</h2>
            <span className="text-xs text-neutral-400">{memories.length}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-neutral-500">
            Ce que Bosqui retient de toi. Tu gardes le contrôle.
          </p>
          <div className="mt-5 space-y-3">
            {memoriesQuery.isPending ? (
              <p className="text-sm text-neutral-500">Chargement…</p>
            ) : null}
            {memoriesQuery.data?.length === 0 ? (
              <p className="rounded-xl border border-dashed border-neutral-300 p-4 text-sm leading-relaxed text-neutral-500">
                Aucun souvenir pour le moment.
              </p>
            ) : null}
            {memories.map((memory) => (
              <article key={memory.id} className="rounded-xl bg-white p-4 shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                  {categoryLabels[memory.category]}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-700">{memory.content}</p>
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(memory.id)}
                  disabled={deleteMutation.isPending}
                  aria-label={`Oublier : ${memory.content}`}
                  className="mt-3 text-xs font-medium text-neutral-400 underline decoration-neutral-300 underline-offset-4 hover:text-red-700 disabled:opacity-50"
                >
                  Oublier
                </button>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
};
