from typing import Optional, Any
from pydantic import BaseModel, Field

class BookFlightRequest(BaseModel):
    booking_token:Optional[str]

class FlightAgentConstants:
    DEFAULT_TYPE = 2  # 1=往返, 2=单程, 3=多城市
    DEFAULT_TRAVEL_CLASS = 1  # 1=经济舱, 2=超级经济舱, 3=商务舱, 4=头等舱
    DEFAULT_CHILDREN = 0
    DEFAULT_CURRENCY = "CNY"
    DEFAULT_GL = "cn"
    DEFAULT_HL = "zh-CN"
    DEFAULT_STOPS = 0  # 0=不限, 1=直飞
    DEFAULT_SORT_BY = 1  # 1=默认/综合推荐
    DEFAULT_DEEP_SEARCH = False
    DEFAULT_NO_CACHE = False
    DEFAULT_LIMIT = 5
    REQUIRED_FIELDS = ["departure_place","arrival_place","outbound_date","adults"]

class FlightSegment(BaseModel):
    departure_airport: dict[str, Any]
    arrival_airport: dict[str, Any]
    duration: Optional[int] = None
    airline: Optional[str] = None
    airline_logo: Optional[str] = None
    travel_class: Optional[str] = None
    flight_number: Optional[str] = None

class FlightOption(BaseModel):
    chart_id: int
    flights: list[FlightSegment] = Field(default_factory=list)
    total_duration: Optional[int] = None
    price: Optional[float] = None
    currency: str = FlightAgentConstants.DEFAULT_CURRENCY
    type: Optional[str] = None
    airline_logo: Optional[str] = None
    booking_token: Optional[str] = None

class FlightSearchRequest(BaseModel):
    departure_place: str
    arrival_place: str
    outbound_date: str
    adults: int
    departure_id: Optional[str] = None
    arrival_id: Optional[str] = None
    type: int = FlightAgentConstants.DEFAULT_TYPE
    return_date: Optional[str] = None
    travel_class: int = FlightAgentConstants.DEFAULT_TRAVEL_CLASS
    children: int = FlightAgentConstants.DEFAULT_CHILDREN
    currency: str = FlightAgentConstants.DEFAULT_CURRENCY
    gl: str = FlightAgentConstants.DEFAULT_GL
    hl: str = FlightAgentConstants.DEFAULT_HL
    max_price: Optional[int] = None
    stops: int = FlightAgentConstants.DEFAULT_STOPS
    sort_by: int = FlightAgentConstants.DEFAULT_SORT_BY
    deep_search: bool = FlightAgentConstants.DEFAULT_DEEP_SEARCH
    no_cache: bool = FlightAgentConstants.DEFAULT_NO_CACHE
    limit: int = FlightAgentConstants.DEFAULT_LIMIT

class FlightSearchResponse(BaseModel):
    """航班搜索结果。search_parameters 仅供 book_flight 内部使用，勿写入面向用户的 JSON。"""
    flights: list[FlightOption] = Field(default_factory=list)
    search_parameters: Optional[dict[str, Any]] = Field(
        default=None,
        description="SerpApi 原搜索参数，预订时必需；不要放入最终回复的 data。",
    )

class FlightBookingOption(BaseModel):
    """单条可对外展示的预订入口（已由工具完成 POST 跳转解析）。"""
    booking_url: Optional[str] = Field(
        default=None,
        description="航司或代理商购票页 URL；解析失败时为 null，勿向用户展示 Google clk 中转地址。",
    )

class FlightBookingResponse(BaseModel):
    """航班预订工具返回结构；仅供大模型写入 message，勿放入最终回复的 data。"""
    booking_options: list[FlightBookingOption] = Field(
        default_factory=list,
        description="各渠道的购票链接列表，按工具返回顺序编号展示给用户。",
    )