import type { AgentSubagentOutput } from "@/types/agentChat";
import { AssistantMarkdown } from "../AssistantMarkdown";
import { FlightSearchView } from "./FlightSearchView";
import { TrainTicketView } from "./TrainTicketView";
import { HotelSearchView } from "./HotelSearchView";
import { TravelItineraryView } from "./TravelItineraryView";

interface AgentMessageContentProps {
  content: string;
  agentOutput?: AgentSubagentOutput | null;
}

function AgentStructuredView({ output }: { output: AgentSubagentOutput }) {
  switch (output.plan_type) {
    case "flight_ticket_search":
      return <FlightSearchView output={output} />;
    case "train_ticket":
      return <TrainTicketView output={output} />;
    case "travel_hotel_search":
      return <HotelSearchView output={output} />;
    case "travel_itinerary":
      return <TravelItineraryView output={output} />;
    default:
      return null;
  }
}

export function AgentMessageContent({ content, agentOutput }: AgentMessageContentProps) {
  const summary =
    content.trim() ||
    (agentOutput?.message?.replace(/\\n/g, "\n").trim() ?? "");

  return (
    <div className="min-w-0">
      {summary && agentOutput?.plan_type !== "travel_itinerary" ? (
        <AssistantMarkdown content={summary} />
      ) : null}
      {agentOutput ? <AgentStructuredView output={agentOutput} /> : null}
      {!agentOutput && content.trim() ? <AssistantMarkdown content={content} /> : null}
    </div>
  );
}
