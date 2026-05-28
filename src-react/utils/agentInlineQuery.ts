import { sendChat, startChat } from "@/api/chat";
import type { AgentSubagentOutput } from "@/types/agentChat";
import { parseChatReplyPayload } from "@/utils/agentChatParse";

export async function runAgentInlineQuery(
  message: string,
  signal?: AbortSignal
): Promise<AgentSubagentOutput | null> {
  const threadId = await startChat();
  const raw = await sendChat({ input: message, threadId }, { signal });
  return parseChatReplyPayload(raw).agentOutput;
}

export function buildTransportQuery(
  mode: "flight" | "train",
  dateLabel: string,
  fromCity: string,
  toCity: string
): string {
  const ticket = mode === "flight" ? "机票" : "火车票";
  return `帮我查询${dateLabel}从${fromCity}到${toCity}的${ticket}，一个人出行`;
}

export function buildHotelQuery(checkInLabel: string, location: string): string {
  return `我要在${checkInLabel}入住${location}附近的酒店，一个人入住一晚上，请帮我查询`;
}
