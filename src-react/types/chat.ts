import type { AgentSubagentOutput } from "@/types/agentChat";

export interface ThreadPreviewVO {
  threadId: string;
  title: string;
  updatedAt: string;
}

export interface ThreadSession extends ThreadPreviewVO {
  messages: MessageVO[];
}

export interface MessageVO {
  role: "USER" | "ASSISTANT" | string;
  content: string;
  timestamp: string;
  /** 结构化 Agent 输出（机票/火车/酒店/行程） */
  agentOutput?: AgentSubagentOutput | null;
}

/** POST /chats 请求体 */
export interface ChatRequest {
  input: string;
  threadId: string;
}
