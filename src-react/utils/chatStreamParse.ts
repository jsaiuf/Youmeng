import { splitConcatenatedJsonObjects } from "@/utils/agentChatParse";

/** 将 Flux 单条 emission 规范为可解析的 JSON 文本 */
export function normalizeStreamChunk(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (typeof parsed === "string") return parsed.trim();
    if (parsed !== null && typeof parsed === "object") return JSON.stringify(parsed);
  } catch {
    /* 非 JSON 或片段，原样返回 */
  }

  return trimmed;
}

function parseSseEventBlock(block: string): string {
  const lines = block.split(/\r?\n/);
  const dataLines = lines
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.replace(/^data:\s?/, ""));
  if (dataLines.length === 0) return block.trim();
  const joined = dataLines.join("\n").trim();
  if (joined === "[DONE]") return "";
  return joined;
}

export type StreamChunkMode = "auto" | "sse" | "ndjson";

export function createStreamChunkExtractor(mode: StreamChunkMode = "auto") {
  let buffer = "";

  const emit = (raw: string): string[] => {
    const normalized = normalizeStreamChunk(raw);
    return normalized ? [normalized] : [];
  };

  const drain = (): string[] => {
    const out: string[] = [];

    const trySse = (): boolean => {
      const sep = buffer.indexOf("\n\n");
      if (sep === -1) return false;
      const block = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      out.push(...emit(parseSseEventBlock(block)));
      return true;
    };

    const tryNdjson = (): boolean => {
      const nl = buffer.indexOf("\n");
      if (nl === -1) return false;
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (line) out.push(...emit(line));
      return true;
    };

    const useSse = mode === "sse" || (mode === "auto" && buffer.includes("data:"));

    while (buffer.length > 0) {
      if (useSse && trySse()) continue;
      if ((mode === "ndjson" || mode === "auto") && tryNdjson()) continue;
      break;
    }

    return out;
  };

  return {
    push(text: string): string[] {
      buffer += text;
      return drain();
    },
    flush(): string[] {
      const rest = buffer.trim();
      buffer = "";
      if (!rest) return [];
      if (rest.includes("data:")) return emit(parseSseEventBlock(rest));
      const objects = splitConcatenatedJsonObjects(rest);
      if (objects.length > 0) {
        return objects.flatMap((obj) => emit(obj));
      }
      return emit(rest);
    },
  };
}

export function detectStreamChunkMode(contentType: string): StreamChunkMode {
  const ct = contentType.toLowerCase();
  if (ct.includes("text/event-stream")) return "sse";
  if (ct.includes("ndjson") || ct.includes("stream+json")) return "ndjson";
  return "auto";
}
