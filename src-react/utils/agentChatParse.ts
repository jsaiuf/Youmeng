import type { AgentSubagentOutput, ChatAgentResponse } from "@/types/agentChat";
import type { MessageVO } from "@/types/chat";

export const AGENT_PLAN_TYPES = [
  "flight_ticket_search",
  "train_ticket",
  "travel_hotel_search",
  "travel_itinerary",
] as const;

const PLAN_TYPES = new Set<string>(AGENT_PLAN_TYPES);

function isAgentOutput(value: unknown): value is AgentSubagentOutput {
  if (!value || typeof value !== "object") return false;
  const planType = (value as { plan_type?: string }).plan_type;
  return typeof planType === "string" && PLAN_TYPES.has(planType);
}

function hasLastSubagentOutput(value: unknown): value is ChatAgentResponse {
  return (
    !!value &&
    typeof value === "object" &&
    isAgentOutput((value as ChatAgentResponse).last_subagent_output)
  );
}

function extractOutput(payload: unknown): AgentSubagentOutput | null {
  if (!payload || typeof payload !== "object") return null;
  const root = payload as ChatAgentResponse & AgentSubagentOutput;
  if (isAgentOutput(root.last_subagent_output)) return root.last_subagent_output;
  if (isAgentOutput(root)) return root;
  return null;
}

/** 从多条 JSON 候选中取最后一条含 last_subagent_output 的有效 Agent 结果 */
function findLastAgentOutput(candidates: unknown[]): AgentSubagentOutput | null {
  for (let i = candidates.length - 1; i >= 0; i--) {
    const payload = candidates[i];
    if (hasLastSubagentOutput(payload)) {
      return payload.last_subagent_output!;
    }
  }
  for (let i = candidates.length - 1; i >= 0; i--) {
    const output = extractOutput(candidates[i]);
    if (output) return output;
  }
  return null;
}

function pickLastAgentJsonString(objects: string[]): string {
  for (let i = objects.length - 1; i >= 0; i--) {
    try {
      const parsed: unknown = JSON.parse(objects[i]!);
      if (hasLastSubagentOutput(parsed) || isAgentOutput(parsed)) return objects[i]!;
    } catch {
      /* continue */
    }
  }
  return objects[objects.length - 1] ?? "";
}

export interface ParsedChatReply {
  text: string;
  agentOutput: AgentSubagentOutput | null;
}

/** 按顶层 `{}` 边界拆分连续拼接的 JSON（忽略字符串内的括号） */
export function splitConcatenatedJsonObjects(text: string): string[] {
  const result: string[] = [];
  let i = 0;
  const n = text.length;

  while (i < n) {
    while (i < n && /\s/.test(text[i]!)) i += 1;
    if (i >= n) break;
    if (text[i] !== "{") {
      const next = text.indexOf("{", i);
      if (next === -1) break;
      i = next;
    }

    const start = i;
    let depth = 0;
    let inString = false;
    let escape = false;

    for (; i < n; i += 1) {
      const ch = text[i]!;
      if (inString) {
        if (escape) {
          escape = false;
          continue;
        }
        if (ch === "\\") {
          escape = true;
          continue;
        }
        if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') {
        inString = true;
        continue;
      }
      if (ch === "{") depth += 1;
      else if (ch === "}") {
        depth -= 1;
        if (depth === 0) {
          i += 1;
          const slice = text.slice(start, i);
          try {
            JSON.parse(slice);
            result.push(slice);
          } catch {
            /* 无效片段，跳过 */
          }
          break;
        }
      }
    }

    if (depth !== 0) break;
  }

  return result;
}

function agentOutputToText(agentOutput: AgentSubagentOutput): string {
  if (agentOutput.plan_type === "travel_itinerary") return "";
  return agentOutput.message?.replace(/\\n/g, "\n").trim() ?? "";
}

function parseJsonCandidates(raw: string): unknown[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const objects = splitConcatenatedJsonObjects(trimmed);
  const pieces = objects.length > 0 ? objects : [trimmed];
  const candidates: unknown[] = [];

  for (const piece of pieces) {
    try {
      candidates.push(JSON.parse(piece));
    } catch {
      /* 跳过无效片段 */
    }
  }

  return candidates;
}

/** 从流式多条 JSON 中取最后一条有效载荷（与后端 Flux 约定一致） */
export function pickLastStreamPayload(chunks: string[]): string {
  if (chunks.length === 0) return "";
  for (let i = chunks.length - 1; i >= 0; i--) {
    const piece = chunks[i]?.trim();
    if (!piece) continue;
    const objects = splitConcatenatedJsonObjects(piece);
    if (objects.length > 0) return objects[objects.length - 1]!;
    try {
      JSON.parse(piece);
      return piece;
    } catch {
      /* 非完整 JSON，继续向前 */
    }
  }
  return chunks[chunks.length - 1]?.trim() ?? "";
}

/** 合并流式分片并返回最后一段完整 JSON 文本 */
export function resolveLastStreamPayload(chunks: string[]): string {
  const objects: string[] = [];
  for (const chunk of chunks) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;
    const fromChunk = splitConcatenatedJsonObjects(trimmed);
    if (fromChunk.length > 0) {
      objects.push(...fromChunk);
      continue;
    }
    try {
      JSON.parse(trimmed);
      objects.push(trimmed);
    } catch {
      /* 片段可能不完整，留待后续分片 */
    }
  }
  if (objects.length > 0) return pickLastAgentJsonString(objects);
  return pickLastStreamPayload(chunks);
}

export function parseChatReplyPayload(raw: string): ParsedChatReply {
  const trimmed = raw.trim();
  if (!trimmed) return { text: "", agentOutput: null };

  const candidates = parseJsonCandidates(trimmed);
  const agentOutput = findLastAgentOutput(candidates);

  if (agentOutput) {
    return { text: agentOutputToText(agentOutput), agentOutput };
  }

  const last = candidates[candidates.length - 1];
  if (typeof last === "string") return { text: last, agentOutput: null };

  return { text: trimmed, agentOutput: null };
}

export function enrichMessageFromContent(message: MessageVO): MessageVO {
  if (message.agentOutput || message.role !== "ASSISTANT") return message;
  const parsed = parseChatReplyPayload(message.content);
  if (!parsed.agentOutput) return message;
  return {
    ...message,
    content: parsed.text || message.content,
    agentOutput: parsed.agentOutput,
  };
}

export function enrichMessages(messages: MessageVO[]): MessageVO[] {
  return messages.map(enrichMessageFromContent);
}
