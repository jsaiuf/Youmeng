import type { AgentSubagentOutput } from "@/types/agentChat";
import { AssistantMarkdown } from "../AssistantMarkdown";
import { FlightSearchView } from "./FlightSearchView";
import { TrainTicketView } from "./TrainTicketView";
import { HotelSearchView } from "./HotelSearchView";

interface AgentInlineResultProps {
  output: AgentSubagentOutput | null;
  loading?: boolean;
  error?: string | null;
}

export function AgentInlineResult({ output, loading, error }: AgentInlineResultProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
        <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0ms]" />
        <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:150ms]" />
        <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:300ms]" />
        正在查询…
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-rose-600 py-4">{error}</p>;
  }

  if (!output) return null;

  const message = output.message?.replace(/\\n/g, "\n").trim();

  return (
    <div className="border-t border-slate-100 pt-4 mt-4 space-y-2 max-h-[min(50vh,420px)] overflow-y-auto">
      {message ? <AssistantMarkdown content={message} /> : null}
      {output.plan_type === "flight_ticket_search" && <FlightSearchView output={output} />}
      {output.plan_type === "train_ticket" && <TrainTicketView output={output} />}
      {output.plan_type === "travel_hotel_search" && <HotelSearchView output={output} />}
    </div>
  );
}
