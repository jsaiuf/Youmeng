"""
各子图 LLM 结构化输出模型（与 hotel / itinerary / train / flight 提示词中的 JSON 一一对应）。

约定：
- 每个子图 LLM 直接输出对应类（HotelAgentOutput / ItineraryPlanOutput / TrainAgentOutput / FlightAgentOutput）；
- AgentOutputEnvelope 仅作可选包装，主图 state 存扁平子图 JSON。
"""

from __future__ import annotations

import json
import re
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


# ---------------------------------------------------------------------------
# 酒店子图 hotel_agent — 仅填 HotelAgentOutput
# ---------------------------------------------------------------------------


class HotelChartItem(BaseModel):
    """search_hotels 结果列表中的单项（含 chart_id）。"""

    chart_id: int = Field(..., ge=1, description="当次搜索结果序号，从 1 开始")
    name: str
    image: str = ""
    star_rating: int
    review_score: float
    total_price: float
    currency: str
    distance_meters: int
    latitude: float
    longitude: float
    room_name: str
    refundable: bool
    breakfast: bool
    highlight_amenities: list[str] = Field(default_factory=list)
    booking_hash: str


class HotelAgentOutput(BaseModel):
    """
    酒店子图最终回复 JSON。
    - 搜索成功：plan_type=travel_hotel_search，data 为酒店数组
    - 预订成功：plan_type=travel_hotel_booking，data 为 null
    """

    plan_type: Literal["travel_hotel_search", "travel_hotel_booking"] = (
        "travel_hotel_search"
    )
    version: str = "1.0"
    data: Optional[list[HotelChartItem]] = None
    message: str


# ---------------------------------------------------------------------------
# 行程子图 itinerary_agent — 仅填 ItineraryPlanOutput
# ---------------------------------------------------------------------------


class TravelDates(BaseModel):
    start: str = ""
    end: str = ""


class ItineraryTravelContext(BaseModel):
    destination: str = ""
    dates: TravelDates = Field(default_factory=TravelDates)
    travelers: int = 2
    preferences: list[str] = Field(default_factory=list)
    constraints: list[str] = Field(default_factory=list)


class ItineraryRecommendedHotel(BaseModel):
    name: str = ""
    star_rating: int = 0
    review_score: float = 0
    total_price: float = 0
    currency: str = "CNY"
    room_name: str = ""
    breakfast: bool = False
    note: str = ""


class ScheduleOpenTime(BaseModel):
    start: str = ""
    end: str = ""
    ticket_stop: str = ""
    entry_stop: str = ""


class ScheduleLocation(BaseModel):
    latitude: float = 0
    longitude: float = 0
    address: str = ""


class ScheduleTransportDetail(BaseModel):
    walk_time: str = ""
    distance: str = ""


class ItineraryScheduleItem(BaseModel):
    order: int
    place: str
    open_time: ScheduleOpenTime = Field(default_factory=ScheduleOpenTime)
    recommended_time: str = ""
    duration: str = ""
    activity: str = ""
    description: str = ""
    tips: str = ""
    transport: str = ""
    tags: list[str] = Field(default_factory=list)
    images: list[str] = Field(default_factory=list)
    location: ScheduleLocation = Field(default_factory=ScheduleLocation)
    transport_detail: ScheduleTransportDetail = Field(
        default_factory=ScheduleTransportDetail
    )


class ItineraryDayPlan(BaseModel):
    day: int
    title: str = ""
    date: str = ""
    weather: str = ""
    recommended_hotel: ItineraryRecommendedHotel = Field(
        default_factory=ItineraryRecommendedHotel
    )
    schedule: list[ItineraryScheduleItem] = Field(default_factory=list)


class ItineraryPlanOutput(BaseModel):
    """行程子图最终回复 JSON（plan_type 固定 travel_itinerary）。"""

    plan_type: Literal["travel_itinerary"] = "travel_itinerary"
    version: str = "1.0"
    title: str = ""
    summary: str = ""
    narrative: str = ""
    travel_context: ItineraryTravelContext = Field(
        default_factory=ItineraryTravelContext
    )
    hotel_recommendations: list[dict[str, Any]] = Field(
        default_factory=list,
        description="来自 hotel 搜索；元素结构与 HotelChartItem 兼容",
    )
    days: list[ItineraryDayPlan] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# 火车子图 train_agent — 仅填 TrainAgentOutput（与 hotel 同构 data + message）
# ---------------------------------------------------------------------------


class TrainSeatOption(BaseModel):
    seat_type: str = ""
    price: Optional[float] = None
    remaining: Optional[str] = None


class TrainChartItem(BaseModel):
    chart_id: int = Field(..., ge=1)
    train_no: str = ""
    from_station: str = ""
    to_station: str = ""
    depart_time: str = ""
    arrive_time: str = ""
    duration: str = ""
    seat_options: list[TrainSeatOption] = Field(default_factory=list)


class TrainAgentOutput(BaseModel):
    """
    火车子图最终回复 JSON。
    - 查询成功：data 为车次列表
    - 仅追问/异常：data 为 null
    """

    plan_type: Literal["train_ticket"] = "train_ticket"
    version: str = "1.0"
    data: Optional[list[TrainChartItem]] = None
    message: str


# ---------------------------------------------------------------------------
# 机票子图 flight_agent — FlightAgentOutput（data + message，与 flight_prompt 一致）
# ---------------------------------------------------------------------------


class FlightSegment(BaseModel):
    """航段（与 SerpApi / 工具返回结构兼容，字段允许宽松）。"""

    model_config = ConfigDict(extra="allow")

    departure_airport: dict[str, Any] = Field(default_factory=dict)
    arrival_airport: dict[str, Any] = Field(default_factory=dict)
    duration: Optional[int] = None
    airplane: Optional[str] = None
    airline: Optional[str] = None
    airline_logo: Optional[str] = None
    travel_class: Optional[str] = None
    flight_number: Optional[str] = None
    legroom: Optional[str] = None
    extensions: list[str] = Field(default_factory=list)


class FlightChartItem(BaseModel):
    """search_flights 结果列表中的单项（含 chart_id）。"""

    model_config = ConfigDict(extra="allow")

    chart_id: int = Field(..., ge=1)
    source_group: str = "best_flights"
    flights: list[FlightSegment] = Field(default_factory=list)
    layovers: list[dict[str, Any]] = Field(default_factory=list)
    total_duration: Optional[int] = None
    price: Optional[float] = None
    currency: str = "CNY"
    type: Optional[str] = None
    airline_logo: Optional[str] = None
    carbon_emissions: Optional[dict[str, Any]] = None
    extensions: list[str] = Field(default_factory=list)
    booking_token: Optional[str] = None
    departure_token: Optional[str] = None


class FlightBookingOption(BaseModel):
    """book_flight 返回的单个预订入口。"""

    model_config = ConfigDict(extra="allow")

    seller: str = ""
    price: Optional[float] = None
    currency: str = "CNY"
    booking_url: Optional[str] = None
    booking_request: Optional[dict[str, Any]] = None
    booking_phone: Optional[str] = None
    baggage_prices: list[dict[str, Any]] = Field(default_factory=list)
    local_prices: list[dict[str, Any]] = Field(default_factory=list)


class FlightSearchData(BaseModel):
    """搜索阶段 data 对象（FlightSearchResponse）。"""

    model_config = ConfigDict(extra="allow")

    flights: list[FlightChartItem] = Field(default_factory=list)
    price_insights: Optional[dict[str, Any]] = None
    airports: list[dict[str, Any]] = Field(default_factory=list)
    search_parameters: Optional[dict[str, Any]] = None


class FlightBookingData(BaseModel):
    """预订阶段 data 对象（FlightBookingResponse）。"""

    model_config = ConfigDict(extra="allow")

    booking_options: list[FlightBookingOption] = Field(default_factory=list)


class FlightAgentOutput(BaseModel):
    """
    机票子图最终回复 JSON（顶层仅 data + message；解析时补全 plan_type / version）。

    - flight_ticket_search：data 含 flights
    - flight_ticket_booking：data 含 booking_options
    - flight_ticket：追问等，data 为 null
    """

    model_config = ConfigDict(extra="ignore")

    plan_type: Literal[
        "flight_ticket_search",
        "flight_ticket_booking",
        "flight_ticket",
    ] = "flight_ticket_search"
    version: str = "1.0"
    data: Optional[FlightSearchData | FlightBookingData] = None
    message: str


def _flight_data_shape(data: Any) -> Literal["search", "booking", "empty"] | None:
    if data is None:
        return "empty"
    if not isinstance(data, dict):
        return None
    if "booking_options" in data:
        return "booking"
    if "flights" in data:
        return "search"
    if not data:
        return "search"
    return None


def _infer_flight_plan_type(payload: dict[str, Any]) -> str:
    explicit = payload.get("plan_type")
    if explicit in (
        "flight_ticket_search",
        "flight_ticket_booking",
        "flight_ticket",
    ):
        return str(explicit)
    shape = _flight_data_shape(payload.get("data"))
    if shape == "booking":
        return "flight_ticket_booking"
    if shape == "search":
        return "flight_ticket_search"
    return "flight_ticket"


def _normalize_flight_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """将 LLM 输出的 data 规范为可校验结构，并推断 plan_type。"""
    normalized = dict(payload)
    normalized.setdefault("version", "1.0")
    normalized["plan_type"] = _infer_flight_plan_type(normalized)

    raw_data = normalized.get("data")
    shape = _flight_data_shape(raw_data)
    if shape == "search" and isinstance(raw_data, dict):
        flights_raw = raw_data.get("flights") or []
        flights: list[dict[str, Any]] = []
        for i, item in enumerate(flights_raw, start=1):
            if not isinstance(item, dict):
                continue
            row = dict(item)
            row.setdefault("chart_id", i)
            flights.append(row)
        normalized["data"] = {
            **raw_data,
            "flights": flights,
            "airports": raw_data.get("airports") or [],
            "search_parameters": raw_data.get("search_parameters"),
            "price_insights": raw_data.get("price_insights"),
        }
    elif shape == "booking" and isinstance(raw_data, dict):
        normalized["data"] = {
            "booking_options": raw_data.get("booking_options") or [],
        }
    elif shape == "empty":
        normalized["data"] = None

    return normalized


# ---------------------------------------------------------------------------
# 统一信封 — Java 可只解析此对象，按非空字段判断来源
# ---------------------------------------------------------------------------


class AgentOutputEnvelope(BaseModel):
    """
    顶层统一结构；每次子图运行只应填充其中一个字段。
    """

    model_config = ConfigDict(extra="ignore")

    hotel: Optional[HotelAgentOutput] = None
    itinerary: Optional[ItineraryPlanOutput] = None
    train: Optional[TrainAgentOutput] = None
    flight: Optional[FlightAgentOutput] = None


# ---------------------------------------------------------------------------
# 解析 / 序列化工具
# ---------------------------------------------------------------------------


def _parse_json_from_text(raw: str) -> dict[str, Any] | None:
    text = (raw or "").strip()
    if not text:
        return None
    blocks = re.findall(r"```(?:json)?\s*([\s\S]*?)\s*```", text, re.IGNORECASE)
    candidates = blocks if blocks else [text]
    for candidate in reversed(candidates):
        chunk = candidate.strip()
        start, end = chunk.find("{"), chunk.rfind("}")
        if start == -1 or end <= start:
            continue
        try:
            obj = json.loads(chunk[start : end + 1])
        except json.JSONDecodeError:
            continue
        if isinstance(obj, dict):
            return obj
    return None


def parse_hotel_output(raw: str | dict[str, Any]) -> HotelAgentOutput | None:
    payload = raw if isinstance(raw, dict) else _parse_json_from_text(str(raw))
    if not payload or "message" not in payload:
        return None
    plan_type = payload.get("plan_type")
    if plan_type in (
        "travel_itinerary",
        "train_ticket",
        "flight_ticket_search",
        "flight_ticket_booking",
        "flight_ticket",
    ):
        return None
    if isinstance(payload.get("days"), list):
        return None
    if _flight_data_shape(payload.get("data")) is not None:
        return None
    if plan_type is not None and plan_type not in (
        "travel_hotel_search",
        "travel_hotel_booking",
    ):
        return None
    try:
        return HotelAgentOutput.model_validate(payload)
    except Exception:
        return None


def _coerce_itinerary_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """
    LLM 常输出 recommended_hotel: null、open_time.ticket_stop: null；
    严格 Pydantic 会校验失败，导致 last_subagent_output 为空。
    """
    p = dict(payload)
    p.setdefault("plan_type", "travel_itinerary")
    p.setdefault("version", "1.0")
    days = p.get("days")
    if not isinstance(days, list):
        return p
    for day in days:
        if not isinstance(day, dict):
            continue
        if day.get("recommended_hotel") is None:
            day["recommended_hotel"] = {}
        schedule = day.get("schedule")
        if not isinstance(schedule, list):
            continue
        for item in schedule:
            if not isinstance(item, dict):
                continue
            open_time = item.get("open_time")
            if isinstance(open_time, dict):
                item["open_time"] = {
                    k: ("" if v is None else v) for k, v in open_time.items()
                }
    return p


def parse_itinerary_output(raw: str | dict[str, Any]) -> ItineraryPlanOutput | None:
    payload = raw if isinstance(raw, dict) else _parse_json_from_text(str(raw))
    if not payload:
        return None
    days = payload.get("days")
    if not isinstance(days, list) or not days:
        return None
    payload = _coerce_itinerary_payload(payload)
    try:
        return ItineraryPlanOutput.model_validate(payload)
    except Exception:
        return None


def parse_train_output(raw: str | dict[str, Any]) -> TrainAgentOutput | None:
    payload = raw if isinstance(raw, dict) else _parse_json_from_text(str(raw))
    if not payload or "message" not in payload:
        return None
    if _flight_data_shape(payload.get("data")) is not None:
        return None
    try:
        return TrainAgentOutput.model_validate(payload)
    except Exception:
        return None


def parse_flight_output(raw: str | dict[str, Any]) -> FlightAgentOutput | None:
    """解析 flight_agent 的 { data, message } JSON。"""
    payload = raw if isinstance(raw, dict) else _parse_json_from_text(str(raw))
    if not payload or "message" not in payload:
        return None
    if isinstance(payload.get("days"), list):
        return None
    plan_type = payload.get("plan_type")
    if plan_type in ("travel_itinerary", "train_ticket", "travel_hotel_search", "travel_hotel_booking"):
        return None
    # 火车：data 为车次数组；酒店：data 为酒店数组
    data = payload.get("data")
    if isinstance(data, list):
        return None
    if _flight_data_shape(data) is None and data is not None:
        return None

    normalized = _normalize_flight_payload(payload)
    try:
        return FlightAgentOutput.model_validate(normalized)
    except Exception:
        shape = _flight_data_shape(normalized.get("data"))
        if shape == "search" and isinstance(normalized.get("data"), dict):
            try:
                return FlightAgentOutput(
                    plan_type="flight_ticket_search",
                    version=str(normalized.get("version") or "1.0"),
                    data=FlightSearchData.model_validate(normalized["data"]),
                    message=str(normalized["message"]),
                )
            except Exception:
                pass
        if shape == "booking" and isinstance(normalized.get("data"), dict):
            try:
                return FlightAgentOutput(
                    plan_type="flight_ticket_booking",
                    version=str(normalized.get("version") or "1.0"),
                    data=FlightBookingData.model_validate(normalized["data"]),
                    message=str(normalized["message"]),
                )
            except Exception:
                pass
        if shape == "empty":
            return FlightAgentOutput(
                plan_type="flight_ticket",
                version=str(normalized.get("version") or "1.0"),
                data=None,
                message=str(normalized["message"]),
            )
        return None


def parse_subagent_output(
    raw: str | dict[str, Any],
    agent: Literal["hotel", "itinerary", "train", "flight"],
) -> AgentOutputEnvelope:
    """解析子图 AI 回复为统一信封（仅填充对应字段，可选使用）。"""
    if agent == "hotel":
        out = parse_hotel_output(raw)
        return AgentOutputEnvelope(hotel=out)
    if agent == "itinerary":
        out = parse_itinerary_output(raw)
        return AgentOutputEnvelope(itinerary=out)
    if agent == "flight":
        out = parse_flight_output(raw)
        return AgentOutputEnvelope(flight=out)
    out = parse_train_output(raw)
    return AgentOutputEnvelope(train=out)


def parse_subagent_flat_output(
    raw: str | dict[str, Any],
    agent: Literal["hotel", "itinerary", "train", "flight"],
) -> dict[str, Any] | None:
    """解析子图 AI 回复为对应模型的扁平 JSON（无 AgentOutputEnvelope 外层）。"""
    if agent == "hotel":
        out = parse_hotel_output(raw)
    elif agent == "itinerary":
        out = parse_itinerary_output(raw)
    elif agent == "flight":
        out = parse_flight_output(raw)
    else:
        out = parse_train_output(raw)
    if out is None:
        return None
    return out.model_dump(mode="json")


def json_schema_hint(model: type[BaseModel]) -> str:
    """生成写入 prompt 的 JSON Schema 说明（紧凑）。"""
    return json.dumps(model.model_json_schema(), ensure_ascii=False, indent=2)
