import { resolveLastStreamPayload } from "@/utils/agentChatParse";
import { unwrapApiResult } from "@/utils/apiResult";
import {
  createStreamChunkExtractor,
  detectStreamChunkMode,
  normalizeStreamChunk,
} from "@/utils/chatStreamParse";
import type { ChatRequest } from "@/types/chat";

function getApiBaseUrl(): string {
  return import.meta.env.DEV
    ? "/api"
    : (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:8080";
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem("youmeng-token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: token } : {}),
  };
}

function unwrapStringPayload(data: unknown): string {
  if (typeof data === "string") return data;
  if (data && typeof data === "object") {
    const unwrapped = unwrapApiResult(data);
    if (!unwrapped.ok) {
      throw new Error(unwrapped.message);
    }
    if (typeof unwrapped.data === "string") return unwrapped.data;
    if (unwrapped.data != null) return JSON.stringify(unwrapped.data);
  }
  return "";
}

async function readStringResponse(res: Response): Promise<string> {
  if (!res.ok) {
    let message = `请求失败 (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody && typeof errBody === "object") {
        const o = errBody as { msg?: string; message?: string };
        message = o.msg || o.message || message;
        const unwrapped = unwrapApiResult(errBody);
        if (!unwrapped.ok) message = unwrapped.message;
      }
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const json: unknown = await res.json();
    const text = unwrapStringPayload(json);
    if (text) return text;
    return typeof json === "string" ? json : JSON.stringify(json);
  }

  return res.text();
}

async function readErrorResponse(res: Response): Promise<never> {
  let message = `请求失败 (${res.status})`;
  try {
    const errBody = await res.json();
    if (errBody && typeof errBody === "object") {
      const o = errBody as { msg?: string; message?: string };
      message = o.msg || o.message || message;
      const unwrapped = unwrapApiResult(errBody);
      if (!unwrapped.ok) message = unwrapped.message;
    }
  } catch {
    try {
      const text = await res.text();
      if (text.trim()) message = text.trim();
    } catch {
      /* ignore */
    }
  }
  throw new Error(message);
}

export interface SendChatOptions {
  signal?: AbortSignal;
  /** 每收到一条 Flux emission（JSON 字符串）时回调 */
  onChunk?: (chunk: string, index: number) => void;
}

/** POST /chats — 流式发送消息（Flux<String>），仅最后一条 JSON 为有效结果 */
export async function sendChat(
  body: ChatRequest,
  options?: SendChatOptions
): Promise<string> {
  const res = await fetch(`${getApiBaseUrl()}/chats`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(body),
    signal: options?.signal,
  });

  if (!res.ok) {
    await readErrorResponse(res);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (!res.body) {
    const text = await readStringResponse(res);
    const normalized = normalizeStreamChunk(text);
    if (normalized) options?.onChunk?.(normalized, 0);
    return resolveLastStreamPayload(normalized ? [normalized] : []);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const extractor = createStreamChunkExtractor(detectStreamChunkMode(contentType));
  const chunks: string[] = [];

  const pushChunk = (raw: string) => {
    const normalized = normalizeStreamChunk(raw);
    if (!normalized) return;
    chunks.push(normalized);
    options?.onChunk?.(normalized, chunks.length - 1);
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const piece of extractor.push(decoder.decode(value, { stream: true }))) {
        pushChunk(piece);
      }
    }

    const tail = decoder.decode();
    if (tail) {
      for (const piece of extractor.push(tail)) {
        pushChunk(piece);
      }
    }

    for (const piece of extractor.flush()) {
      pushChunk(piece);
    }
  } finally {
    reader.releaseLock();
  }

  if (chunks.length > 0) {
    return resolveLastStreamPayload(chunks);
  }

  return "";
}

/** 文件上传（预留） */
export async function uploadChatAttachment(_file: File): Promise<number> {
  void _file;
  throw new Error("文件上传接口尚未接入");
}

/** GET /chats/flight — 根据 bookingToken 获取航班预订链接 */
export async function fetchFlightBookingLink(bookingToken: string): Promise<string> {
  const params = new URLSearchParams({ bookingToken });
  const res = await fetch(`${getApiBaseUrl()}/chats/flight?${params}`, {
    method: "GET",
    headers: authHeaders(),
  });
  const link = (await readStringResponse(res)).trim();
  if (!link) throw new Error("未获取到航班预订链接");
  return link;
}

/** GET /chats/hotel — 根据 bookingHash 获取酒店预订链接 */
export async function fetchHotelBookingLink(bookingHash: string): Promise<string> {
  const params = new URLSearchParams({ bookingHash });
  const res = await fetch(`${getApiBaseUrl()}/chats/hotel?${params}`, {
    method: "GET",
    headers: authHeaders(),
  });
  const link = (await readStringResponse(res)).trim();
  if (!link) throw new Error("未获取到酒店预订链接");
  return link;
}

/** POST /chats/start — 开启新对话，返回线程 ID */
export async function startChat(): Promise<string> {
  const res = await fetch(`${getApiBaseUrl()}/chats/start`, {
    method: "POST",
    headers: authHeaders(),
  });
  const threadId = (await readStringResponse(res)).trim();
  if (!threadId) throw new Error("未获取到会话线程 ID");
  return threadId;
}
