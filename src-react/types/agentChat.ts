export type AgentPlanType =
  | "flight_ticket_search"
  | "train_ticket"
  | "travel_hotel_search"
  | "travel_itinerary";

export interface AirportInfo {
  name: string;
  id: string;
  time: string;
}

export interface FlightLeg {
  departure_airport: AirportInfo;
  arrival_airport: AirportInfo;
  duration: number;
  airplane: string;
  airline: string;
  airline_logo: string;
  travel_class: string;
  flight_number: string;
  legroom?: string;
  extensions?: string[];
}

export interface FlightOption {
  chart_id: number;
  source_group?: string;
  flights: FlightLeg[];
  layovers?: unknown[];
  total_duration: number;
  price: number;
  currency: string;
  type: string;
  airline_logo?: string;
  extensions?: string[];
  booking_token?: string;
}

export interface FlightSearchData {
  flights: FlightOption[];
  price_insights?: {
    lowest_price?: number;
    price_level?: string;
    typical_price_range?: number[];
  };
}

export interface TrainSeatOption {
  seat_type: string;
  price: number | null;
  remaining: string;
}

export interface TrainTicketItem {
  chart_id: number;
  train_no: string;
  from_station: string;
  to_station: string;
  depart_time: string;
  arrive_time: string;
  duration: string;
  seat_options: TrainSeatOption[];
}

export interface HotelItem {
  chart_id: number;
  name: string;
  image?: string;
  star_rating: number;
  review_score: number;
  total_price: number;
  currency: string;
  distance_meters?: number;
  room_name: string;
  refundable: boolean;
  breakfast: boolean;
  highlight_amenities: string[];
  booking_hash?: string;
}

export interface ItineraryScheduleItem {
  order: number;
  place: string;
  open_time?: {
    start: string;
    end: string;
    ticket_stop?: string;
    entry_stop?: string;
  };
  recommended_time?: string;
  duration?: string;
  activity?: string;
  description?: string;
  tips?: string;
  transport?: string;
  tags?: string[];
  images?: string[];
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
}

export interface ItineraryDay {
  day: number;
  title: string;
  date: string;
  weather?: string;
  schedule: ItineraryScheduleItem[];
}

export interface TravelItineraryData {
  title: string;
  summary: string;
  narrative?: string;
  travel_context?: {
    destination?: string;
    dates?: { start: string; end: string };
    travelers?: number;
    preferences?: string[];
    constraints?: string[];
  };
  days: ItineraryDay[];
}

export interface AgentSubagentOutputBase {
  plan_type: AgentPlanType;
  version: string;
  message?: string;
}

export interface FlightSubagentOutput extends AgentSubagentOutputBase {
  plan_type: "flight_ticket_search";
  data: FlightSearchData;
}

export interface TrainSubagentOutput extends AgentSubagentOutputBase {
  plan_type: "train_ticket";
  data: TrainTicketItem[];
}

export interface HotelSubagentOutput extends AgentSubagentOutputBase {
  plan_type: "travel_hotel_search";
  data: HotelItem[];
}

export interface ItinerarySubagentOutput extends AgentSubagentOutputBase {
  plan_type: "travel_itinerary";
  title?: string;
  summary?: string;
  narrative?: string;
  travel_context?: TravelItineraryData["travel_context"];
  days?: ItineraryDay[];
}

export type AgentSubagentOutput =
  | FlightSubagentOutput
  | TrainSubagentOutput
  | HotelSubagentOutput
  | ItinerarySubagentOutput;

export interface ChatAgentResponse {
  last_subagent_output?: AgentSubagentOutput;
}
