import { useMemo } from "react";
import { useChatStore } from "@/store/chatStore";
import { parseChatReplyPayload } from "@/utils/agentChatParse";
import type { ItinerarySubagentOutput } from "@/types/agentChat";

function pickItineraryFromMessages(
  messages: ReturnType<typeof useChatStore.getState>["messages"]
): ItinerarySubagentOutput | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg?.role !== "ASSISTANT") continue;

    let output = msg.agentOutput;
    if (!output && msg.content) {
      output = parseChatReplyPayload(msg.content).agentOutput ?? undefined;
    }
    if (output?.plan_type === "travel_itinerary") {
      return output;
    }
  }
  return null;
}

/** 当前会话中最新一条行程规划 Agent 输出 */
export function useLatestItinerary(): ItinerarySubagentOutput | null {
  const messages = useChatStore((s) => s.messages);
  return useMemo(() => pickItineraryFromMessages(messages), [messages]);
}
