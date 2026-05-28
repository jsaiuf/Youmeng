"""供各子图 prompt 引用的 JSON 结构说明（由 Pydantic 模型生成，保持与代码一致）。"""

from app.schemas.structured_output import (
    FlightAgentOutput,
    HotelAgentOutput,
    ItineraryPlanOutput,
    TrainAgentOutput,
    json_schema_hint,
)

HOTEL_OUTPUT_SCHEMA_HINT = (
    "结构化类：HotelAgentOutput（plan_type: travel_hotel_search | travel_hotel_booking, "
    "version: 1.0, data: list[HotelChartItem] | null, message: str）\n"
    + json_schema_hint(HotelAgentOutput)
)

ITINERARY_OUTPUT_SCHEMA_HINT = (
    "结构化类：ItineraryPlanOutput（plan_type=travel_itinerary）\n"
    + json_schema_hint(ItineraryPlanOutput)
)

TRAIN_OUTPUT_SCHEMA_HINT = (
    "结构化类：TrainAgentOutput（plan_type=train_ticket, data: list[TrainChartItem] | null, message: str）\n"
    + json_schema_hint(TrainAgentOutput)
)

FLIGHT_OUTPUT_SCHEMA_HINT = (
    "结构化类：FlightAgentOutput（plan_type: flight_ticket_search | flight_ticket_booking | flight_ticket, "
    "version: 1.0, data: FlightSearchData | FlightBookingData | null, message: str）\n"
    "LLM 可只输出 data+message，解析时会自动补 plan_type。\n"
    + json_schema_hint(FlightAgentOutput)
)
