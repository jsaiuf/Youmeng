import { create } from "zustand";
import { sendChat, startChat } from "@/api/chat";
import { enrichMessages, parseChatReplyPayload } from "@/utils/agentChatParse";
import type { MessageVO, ThreadSession } from "@/types/chat";

function getErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === "object" && "response" in err) {
    const res = (err as { response?: { data?: unknown } }).response?.data;
    if (res && typeof res === "object") {
      const o = res as { message?: string; msg?: string };
      if (typeof o.message === "string" && o.message) return o.message;
      if (typeof o.msg === "string" && o.msg) return o.msg;
    }
  }
  return "操作失败，请稍后重试";
}

function sortThreads(threads: ThreadSession[]): ThreadSession[] {
  return [...threads].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

function patchActiveThread(
  threads: ThreadSession[],
  activeThreadId: string | null,
  messages: MessageVO[]
): ThreadSession[] {
  if (!activeThreadId) return threads;
  const updatedAt = new Date().toISOString();
  const exists = threads.some((t) => t.threadId === activeThreadId);
  if (!exists) return threads;
  return sortThreads(
    threads.map((t) =>
      t.threadId === activeThreadId ? { ...t, messages, updatedAt } : t
    )
  );
}

interface ChatState {
  /** 当前会话内的本地线程列表（无服务端历史接口） */
  threads: ThreadSession[];
  activeThreadId: string | null;
  isDraftChat: boolean;

  messages: MessageVO[];

  streaming: boolean;
  streamError: string | null;
  highlightedThreadIds: string[];
  searchKeyword: string;

  selectThread: (threadId: string | null) => void;
  sendMessage: (text: string, fileIds?: number[]) => Promise<void>;
  setSearchKeyword: (keyword: string) => void;
  clearHighlight: (threadId: string) => void;
}

let streamAbort: AbortController | null = null;

export const useChatStore = create<ChatState>((set, get) => ({
  threads: [],
  activeThreadId: null,
  isDraftChat: true,

  messages: [],

  streaming: false,
  streamError: null,
  highlightedThreadIds: [],
  searchKeyword: "",

  setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),

  clearHighlight: (threadId) =>
    set((s) => ({
      highlightedThreadIds: s.highlightedThreadIds.filter((id) => id !== threadId),
    })),

  selectThread: (threadId) => {
    streamAbort?.abort();
    streamAbort = null;

    const { activeThreadId, messages, threads } = get();
    const savedThreads = patchActiveThread(threads, activeThreadId, messages);

    if (threadId === null) {
      set({
        threads: savedThreads,
        activeThreadId: null,
        isDraftChat: true,
        messages: [],
        streamError: null,
      });
      return;
    }

    const target = savedThreads.find((t) => t.threadId === threadId);
    set({
      threads: savedThreads,
      activeThreadId: threadId,
      isDraftChat: false,
      messages: enrichMessages(target?.messages ?? []),
      streamError: null,
    });
  },

  sendMessage: async (text, fileIds) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const { activeThreadId, streaming } = get();
    if (streaming) return;

    if (fileIds?.length) {
      void fileIds;
    }

    streamAbort?.abort();
    const controller = new AbortController();
    streamAbort = controller;

    const now = new Date().toISOString();
    const userMessage: MessageVO = {
      role: "USER",
      content: trimmed,
      timestamp: now,
    };
    const assistantMessage: MessageVO = {
      role: "ASSISTANT",
      content: "",
      timestamp: new Date(Date.now() + 1).toISOString(),
    };

    set((s) => {
      const messages = [...s.messages, userMessage, assistantMessage];
      return {
        messages,
        threads: patchActiveThread(s.threads, s.activeThreadId, messages),
        streaming: true,
        streamError: null,
        isDraftChat: false,
      };
    });

    const upsertThread = (id: string, title: string) => {
      set((s) => {
        const exists = s.threads.some((t) => t.threadId === id);
        const base: ThreadSession = {
          threadId: id,
          title,
          messages: s.messages,
          updatedAt: now,
        };
        const next = exists
          ? sortThreads(
              s.threads.map((t) =>
                t.threadId === id ? { ...t, title, messages: s.messages, updatedAt: now } : t
              )
            )
          : sortThreads([base, ...s.threads]);

        return {
          threads: next,
          activeThreadId: id,
          highlightedThreadIds: exists
            ? s.highlightedThreadIds
            : [...s.highlightedThreadIds, id],
        };
      });
    };

    try {
      let currentThreadId = activeThreadId;
      if (!currentThreadId) {
        currentThreadId = await startChat();
        const title = trimmed.slice(0, 24) + (trimmed.length > 24 ? "…" : "");
        set({ activeThreadId: currentThreadId });
        upsertThread(currentThreadId, title);
      }

      const rawReply = await sendChat(
        { input: trimmed, threadId: currentThreadId },
        { signal: controller.signal }
      );
      const parsed = parseChatReplyPayload(rawReply);

      set((s) => {
        const list = [...s.messages];
        for (let i = list.length - 1; i >= 0; i--) {
          if (list[i].role === "ASSISTANT") {
            list[i] = {
              ...list[i],
              content: parsed.agentOutput ? parsed.text : parsed.text || rawReply,
              agentOutput: parsed.agentOutput,
            };
            break;
          }
        }
        const updatedAt = new Date().toISOString();
        const threads = sortThreads(
          s.threads.map((t) =>
            t.threadId === currentThreadId ? { ...t, messages: list, updatedAt } : t
          )
        );
        return { messages: list, threads };
      });
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      set({
        streamError: getErrorMessage(e),
      });
    } finally {
      set({ streaming: false });
      if (streamAbort === controller) streamAbort = null;
    }
  },
}));
