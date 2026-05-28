from typing import Optional, Any
from pydantic import BaseModel, Field
import re
from datetime import datetime, timedelta
import os
import requests
from dotenv import load_dotenv

load_dotenv()
session = requests.Session()
session.trust_env = False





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
    DEFAULT_LIMIT = 4
    REQUIRED_FIELDS = ["departure_place","arrival_place","outbound_date","adults"]

class FlightSegment(BaseModel):
    departure_airport: dict[str, Any]
    arrival_airport: dict[str, Any]
    duration: Optional[int] = None
    airplane: Optional[str] = None
    airline: Optional[str] = None
    airline_logo: Optional[str] = None
    travel_class: Optional[str] = None
    flight_number: Optional[str] = None
    legroom: Optional[str] = None
    extensions: list[str] = Field(default_factory=list)

class FlightOption(BaseModel):
    chart_id: int
    source_group: str = "best_flights"
    flights: list[FlightSegment] = Field(default_factory=list)
    layovers: list[dict[str, Any]] = Field(default_factory=list)
    total_duration: Optional[int] = None
    price: Optional[float] = None
    currency: str = FlightAgentConstants.DEFAULT_CURRENCY
    type: Optional[str] = None
    airline_logo: Optional[str] = None
    carbon_emissions: Optional[dict[str, Any]] = None
    extensions: list[str] = Field(default_factory=list)
    booking_token: Optional[str] = None
    departure_token: Optional[str] = None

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
    flights: list[FlightOption] = Field(default_factory=list)
    price_insights: Optional[dict[str, Any]] = None
    airports: list[dict[str, Any]] = Field(default_factory=list)
    search_parameters: Optional[dict[str, Any]] = None

class FlightBookingOption(BaseModel):
    seller: str
    price: Optional[float] = None
    currency: str = FlightAgentConstants.DEFAULT_CURRENCY
    booking_url: Optional[str] = None
    booking_request: Optional[dict[str, Any]] = None
    booking_phone: Optional[str] = None
    baggage_prices: list[dict[str, Any]] = Field(default_factory=list)
    local_prices: list[dict[str, Any]] = Field(default_factory=list)

class FlightBookingResponse(BaseModel):
    booking_options: list[FlightBookingOption] = Field(default_factory=list)





def _get_serpapi_api_key() -> str:
    """从环境变量读取 SerpApi API Key。"""
    api_key = os.getenv("SERPAPI_API_KEY", "") or os.getenv("SERP_API_KEY", "")
    if not api_key:
        raise ValueError("SERPAPI_API_KEY 未配置")
    return api_key

def _normalize_flight_location_id(value: str) -> str:
    """规范化 SerpApi Google Flights 地点 ID：机场三字码大写，kgmid 保持小写。"""
    value = (value or "").strip()
    if not value:
        raise ValueError("航班地点 ID 不能为空")
    if re.fullmatch(r"[A-Za-z]{3}", value):
        return value.upper()
    if value.lower().startswith(("/m/", "/g/")):
        return value.lower()
    return value

def _extract_airport_ids_from_autocomplete_item(item: dict) -> list[str]:
    """从 SerpApi autocomplete 单个候选项中提取机场三字码。"""
    airports = item.get("airports") if isinstance(item, dict) else None
    if not isinstance(airports, list):
        return []
    airport_ids: list[str] = []
    for airport in airports:
        if not isinstance(airport, dict):
            continue
        airport_id = airport.get("id")
        if not airport_id:
            continue
        normalized_id = _normalize_flight_location_id(str(airport_id))
        if normalized_id and normalized_id not in airport_ids:
            airport_ids.append(normalized_id)
    return airport_ids

def _parse_natural_date(text: str) -> str:
    """将自然语言日期描述转换为 YYYY-MM-DD 格式。"""
    today = datetime.today()
    text = (text or "").strip()
    if not text:
        raise ValueError("日期不能为空")
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
        return text
    m = re.fullmatch(r"(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})", text)
    if m:
        y, month, day = map(int, m.groups())
        return datetime(y, month, day).strftime("%Y-%m-%d")
    m = re.fullmatch(r"(\d{4})年(\d{1,2})月(\d{1,2})[日号]?", text)
    if m:
        y, month, day = map(int, m.groups())
        return datetime(y, month, day).strftime("%Y-%m-%d")
    if "今天" in text:
        return today.strftime("%Y-%m-%d")
    if "明天" in text:
        return (today + timedelta(days=1)).strftime("%Y-%m-%d")
    if "后天" in text and "大后天" not in text:
        return (today + timedelta(days=2)).strftime("%Y-%m-%d")
    if "大后天" in text:
        return (today + timedelta(days=3)).strftime("%Y-%m-%d")
    m = re.search(r"(\d+)\s*天后", text)
    if m:
        return (today + timedelta(days=int(m.group(1)))).strftime("%Y-%m-%d")
    weekday_map = {"一": 0, "二": 1, "三": 2, "四": 3, "五": 4, "六": 5, "日": 6, "天": 6, "1": 0, "2": 1, "3": 2, "4": 3, "5": 4, "6": 5, "7": 6}
    m = re.search(r"(本周|这周|下周|下个周|下星期|下个星期|周|星期)([一二三四五六日天1-7])", text)
    if m:
        prefix, weekday_text = m.groups()
        target_weekday = weekday_map[weekday_text]
        current_weekday = today.weekday()
        days = target_weekday - current_weekday
        if prefix in ("下周", "下个周", "下星期", "下个星期"):
            days += 7
        elif days < 0:
            days += 7
        return (today + timedelta(days=days)).strftime("%Y-%m-%d")
    m = re.search(r"下个月\s*(\d{1,2})[日号]?", text)
    if m:
        month = today.month + 1
        year = today.year
        if month > 12:
            month = 1
            year += 1
        return datetime(year, month, int(m.group(1))).strftime("%Y-%m-%d")
    m = re.search(r"(\d{1,2})月(\d{1,2})[日号]?", text)
    if m:
        month, day = map(int, m.groups())
        target = datetime(today.year, month, day)
        if target.date() < today.date():
            target = datetime(today.year + 1, month, day)
        return target.strftime("%Y-%m-%d")
    raise ValueError(f"无法解析日期: {text}")

def _resolve_search_date(text: str) -> str:
    """将 YYYY-MM-DD 或自然语言日期转为标准航班搜索日期。"""
    text = (text or "").strip()
    if not text:
        raise ValueError("日期不能为空")
    return _parse_natural_date(text)

def _normalize_trip_type(type_text: str | int | None = None) -> int:
    """将用户行程类型转换为 SerpApi type：1=往返，2=单程，3=多城市。"""
    if type_text in (1, 2, 3):
        return int(type_text)
    text = str(type_text or "").strip().lower()
    if not text:
        return 2
    if any(word in text for word in ("往返", "来回", "返程", "回程", "round", "return")):
        return 1
    if any(word in text for word in ("多程", "多城市", "multi", "multi-city")):
        return 3
    if any(word in text for word in ("单程", "只去", "不回", "one way", "one-way")):
        return 2
    return 2

def _normalize_travel_class(travel_class: str | int | None = None) -> int:
    """将用户舱位转换为 SerpApi travel_class：1=经济舱，2=超级经济舱，3=商务舱，4=头等舱。"""
    if travel_class in (1, 2, 3, 4):
        return int(travel_class)
    text = str(travel_class or "").strip().lower()
    if not text:
        return 1
    if any(word in text for word in ("头等", "first")):
        return 4
    if any(word in text for word in ("商务", "business")):
        return 3
    if any(word in text for word in ("超级经济", "高端经济", "优选经济", "premium economy")):
        return 2
    if any(word in text for word in ("经济", "普通", "economy")):
        return 1
    return 1

def _normalize_stops(stops: str | int | None = None) -> int:
    """将用户中转要求转换为 SerpApi stops：0=不限，1=直飞，2=最多1次中转，3=最多2次中转。"""
    if stops in (0, 1, 2, 3):
        return int(stops)
    text = str(stops or "").strip().lower()
    if not text:
        return 0
    if any(word in text for word in ("不限", "都可以", "无所谓", "any")):
        return 0
    if any(word in text for word in ("直飞", "不转机", "无中转", "nonstop", "direct")):
        return 1
    if any(word in text for word in ("最多转一次", "最多中转一次", "一次中转", "转机一次", "1 stop", "one stop")):
        return 2
    if any(word in text for word in ("最多转两次", "最多中转两次", "两次中转", "转机两次", "2 stops", "two stops")):
        return 3
    return 0

def _normalize_sort_by(sort_by: str | int | None = None) -> int:
    """将用户排序偏好转换为 SerpApi sort_by：1=综合推荐，2=价格，3=出发时间，4=到达时间，5=耗时，6=碳排放。"""
    if sort_by in (1, 2, 3, 4, 5, 6):
        return int(sort_by)
    text = str(sort_by or "").strip().lower()
    if not text:
        return 1
    if any(word in text for word in ("便宜", "最低价", "价格低", "按价格", "price", "cheapest")):
        return 2
    if any(word in text for word in ("最早出发", "早点出发", "出发时间", "departure")):
        return 3
    if any(word in text for word in ("最早到达", "早点到", "到达时间", "arrival")):
        return 4
    if any(word in text for word in ("时间最短", "耗时最短", "最快", "duration", "fastest")):
        return 5
    if any(word in text for word in ("碳排", "排放", "环保", "emission")):
        return 6
    return 1

def _search_flights_missing_info_message(departure_place: str | None, arrival_place: str | None, outbound_date: str | None, adults: int | None, type: int | None = None, return_date: str | None = None) -> str | None:
    """必填项未齐时返回给模型的追问指引；齐全则返回 None。"""
    missing: list[str] = []
    if not (departure_place or "").strip():
        missing.append("出发地")
    if not (arrival_place or "").strip():
        missing.append("目的地")
    if not (outbound_date or "").strip():
        missing.append("出发日期")
    if adults is None or adults <= 0:
        missing.append("成人数量")
    if type == 1 and not (return_date or "").strip():
        missing.append("返程日期")
    if not missing:
        return None
    return f"暂时无法搜索航班：以下信息在用户对话中尚未明确——{'、'.join(missing)}。请勿猜测或填写必要字段。请用自然语言向用户追问上述内容，并提示用户可以补充：出发地、目的地、出发日期、成人数量、是否往返、返程日期、舱位、是否直飞、预算等；用户补充完整后，再调用 search_flights。"

def _resolve_flight_location(place: str, gl: str = FlightAgentConstants.DEFAULT_GL, hl: str = FlightAgentConstants.DEFAULT_HL) -> str:
    """将城市名、机场名或机场三字码转换为 SerpApi Google Flights 可用的机场代码或地点 ID。"""
    place = (place or "").strip()
    if not place:
        raise ValueError("地点不能为空")
    if re.fullmatch(r"[A-Za-z]{3}", place):
        return place.upper()
    if place.lower().startswith(("/m/", "/g/")):
        return place.lower()
    api_key = _get_serpapi_api_key()
    params = {"engine": "google_flights_autocomplete", "api_key": api_key, "q": place, "gl": gl, "hl": hl}
    response = session.get("https://serpapi.com/search.json", params=params, timeout=30)
    if response.status_code >= 400:
        raise ValueError(f"SerpApi 地点解析请求失败：{response.status_code}，响应内容：{response.text}")
    raw_response = response.json()
    if raw_response.get("error"):
        raise ValueError(str(raw_response.get("error")))
    results = raw_response.get("results") or raw_response.get("data") or raw_response.get("suggestions") or raw_response.get("places") or []
    if not isinstance(results, list) or not results:
        raise ValueError(f"无法解析航班地点: {place}")
    first = results[0]
    if not isinstance(first, dict):
        raise ValueError(f"无法解析航班地点: {place}")
    airport_ids = _extract_airport_ids_from_autocomplete_item(first)
    if airport_ids:
        return ",".join(airport_ids)
    if first.get("id"):
        return _normalize_flight_location_id(str(first["id"]))
    if first.get("kgmid"):
        return _normalize_flight_location_id(str(first["kgmid"]))
    raise ValueError(f"无法从地点候选中提取航班地点 ID: {place}")

def _build_flight_search_request(departure_place: str, arrival_place: str, outbound_date: str, adults: int, type: int | str | None = None, return_date: Optional[str] = None, travel_class: int | str | None = None, children: int = FlightAgentConstants.DEFAULT_CHILDREN, currency: str = FlightAgentConstants.DEFAULT_CURRENCY, gl: str = FlightAgentConstants.DEFAULT_GL, hl: str = FlightAgentConstants.DEFAULT_HL, max_price: Optional[int] = None, stops: int | str | None = None, sort_by: int | str | None = None, deep_search: bool = FlightAgentConstants.DEFAULT_DEEP_SEARCH, no_cache: bool = FlightAgentConstants.DEFAULT_NO_CACHE, limit: int = FlightAgentConstants.DEFAULT_LIMIT) -> FlightSearchRequest:
    """根据用户参数构建标准化的 FlightSearchRequest。"""
    trip_type = _normalize_trip_type(type)
    block = _search_flights_missing_info_message(departure_place, arrival_place, outbound_date, adults, trip_type, return_date)
    if block:
        raise ValueError(block)
    outbound_date_iso = _resolve_search_date(outbound_date)
    return_date_iso = _resolve_search_date(return_date) if return_date else None
    if trip_type == 1 and not return_date_iso:
        raise ValueError("往返航班必须提供返程日期")
    if adults <= 0:
        raise ValueError("成人数量须大于 0")
    departure_id = _resolve_flight_location(departure_place, gl=gl, hl=hl)
    arrival_id = _resolve_flight_location(arrival_place, gl=gl, hl=hl)
    return FlightSearchRequest(departure_place=departure_place.strip(), arrival_place=arrival_place.strip(), departure_id=departure_id, arrival_id=arrival_id, outbound_date=outbound_date_iso, return_date=return_date_iso, adults=adults, type=trip_type, travel_class=_normalize_travel_class(travel_class), children=children if children is not None else FlightAgentConstants.DEFAULT_CHILDREN, currency=currency or FlightAgentConstants.DEFAULT_CURRENCY, gl=gl or FlightAgentConstants.DEFAULT_GL, hl=hl or FlightAgentConstants.DEFAULT_HL, max_price=max_price, stops=_normalize_stops(stops), sort_by=_normalize_sort_by(sort_by), deep_search=deep_search, no_cache=no_cache, limit=limit)

def _build_serpapi_flight_search_params(request: FlightSearchRequest) -> dict[str, Any]:
    """将 FlightSearchRequest 转换为 SerpApi Google Flights API 的 GET 请求参数。"""
    api_key = _get_serpapi_api_key()
    if not request.departure_id:
        raise ValueError("departure_id 不能为空")
    if not request.arrival_id:
        raise ValueError("arrival_id 不能为空")
    params: dict[str, Any] = {"engine": "google_flights", "api_key": api_key, "departure_id": _normalize_flight_location_id(request.departure_id), "arrival_id": _normalize_flight_location_id(request.arrival_id), "outbound_date": request.outbound_date, "type": request.type, "travel_class": request.travel_class, "adults": request.adults, "currency": request.currency, "gl": request.gl, "hl": request.hl}
    if request.return_date:
        params["return_date"] = request.return_date
    if request.children and request.children > 0:
        params["children"] = request.children
    if request.max_price is not None:
        params["max_price"] = request.max_price
    if request.stops is not None and request.stops != FlightAgentConstants.DEFAULT_STOPS:
        params["stops"] = request.stops
    if request.sort_by is not None and request.sort_by != FlightAgentConstants.DEFAULT_SORT_BY:
        params["sort_by"] = request.sort_by
    if request.deep_search:
        params["deep_search"] = "true"
    if request.no_cache:
        params["no_cache"] = "true"
    return params

def _call_serpapi_flight_search_api(params: dict[str, Any]) -> dict:
    """发送 SerpApi Google Flights 搜索请求并返回原始 JSON。"""
    response = session.get("https://serpapi.com/search.json", params=params, timeout=60)
    if response.status_code >= 400:
        safe_url = response.url.replace(str(params.get("api_key", "")), "***")
        raise ValueError(f"SerpApi 航班搜索请求失败：{response.status_code}，请求地址：{safe_url}，响应内容：{response.text}")
    raw_response = response.json()
    if raw_response.get("error"):
        raise ValueError(str(raw_response.get("error")))
    return raw_response

def _convert_raw_segment_to_flight_segment(raw_segment: dict) -> FlightSegment:
    """将 SerpApi 单个航段数据转换为 FlightSegment。"""
    departure_airport = raw_segment.get("departure_airport") or {}
    arrival_airport = raw_segment.get("arrival_airport") or {}
    duration_raw = raw_segment.get("duration")
    duration = int(duration_raw) if duration_raw not in (None, "") else None
    extensions = raw_segment.get("extensions") or []
    return FlightSegment(departure_airport=departure_airport, arrival_airport=arrival_airport, duration=duration, airplane=raw_segment.get("airplane"), airline=raw_segment.get("airline"), airline_logo=raw_segment.get("airline_logo"), travel_class=raw_segment.get("travel_class"), flight_number=raw_segment.get("flight_number"), legroom=raw_segment.get("legroom"), extensions=extensions if isinstance(extensions, list) else [])

def _convert_raw_option_to_flight_option(raw_option: dict, chart_id: int, source_group: str, currency: str = FlightAgentConstants.DEFAULT_CURRENCY) -> FlightOption:
    """将 SerpApi 单个航班组合转换为 FlightOption。"""
    raw_flights = raw_option.get("flights") or []
    flights: list[FlightSegment] = []
    for raw_segment in raw_flights:
        if not isinstance(raw_segment, dict):
            continue
        try:
            flights.append(_convert_raw_segment_to_flight_segment(raw_segment))
        except (TypeError, ValueError):
            continue
    price_raw = raw_option.get("price")
    price = float(price_raw) if price_raw not in (None, "") else None
    total_duration_raw = raw_option.get("total_duration")
    total_duration = int(total_duration_raw) if total_duration_raw not in (None, "") else None
    layovers = raw_option.get("layovers") or []
    extensions = raw_option.get("extensions") or []
    return FlightOption(chart_id=chart_id, source_group=source_group, flights=flights, layovers=layovers if isinstance(layovers, list) else [], total_duration=total_duration, price=price, currency=currency, type=raw_option.get("type"), airline_logo=raw_option.get("airline_logo"), carbon_emissions=raw_option.get("carbon_emissions"), extensions=extensions if isinstance(extensions, list) else [], booking_token=raw_option.get("booking_token"), departure_token=raw_option.get("departure_token"))

def _parse_serpapi_flight_search_response(raw_response: dict, currency: str = FlightAgentConstants.DEFAULT_CURRENCY, limit: int | None = None) -> FlightSearchResponse:
    """解析 SerpApi 搜索结果，生成 FlightSearchResponse。"""
    flights: list[FlightOption] = []
    chart_id = 1
    for source_group in ("best_flights", "other_flights"):
        raw_options = raw_response.get(source_group) or []
        if not isinstance(raw_options, list):
            continue
        for raw_option in raw_options:
            if limit is not None and len(flights) >= limit:
                break
            if not isinstance(raw_option, dict):
                continue
            try:
                flights.append(_convert_raw_option_to_flight_option(raw_option, chart_id=chart_id, source_group=source_group, currency=currency))
                chart_id += 1
            except (TypeError, ValueError):
                continue
    price_insights = raw_response.get("price_insights")
    airports = raw_response.get("airports") or []
    search_parameters = raw_response.get("search_parameters") or {}
    return FlightSearchResponse(flights=flights, price_insights=price_insights if isinstance(price_insights, dict) else None, airports=airports if isinstance(airports, list) else [], search_parameters=search_parameters if isinstance(search_parameters, dict) else None)

def _validate_selected_flight_index(selected_index: int, response: FlightSearchResponse) -> bool:
    """校验用户选择的航班序号是否合法。"""
    flight_count = len(response.flights)
    return 1 <= selected_index <= flight_count

def _get_selected_flight(selected_index: int, response: FlightSearchResponse) -> FlightOption:
    """根据用户选择的序号获取对应 FlightOption。"""
    if not _validate_selected_flight_index(selected_index, response):
        raise ValueError("Flight index is out of range.")
    return response.flights[selected_index - 1]

def _extract_booking_token(flight: FlightOption) -> str:
    """从选中的航班中提取 booking_token。"""
    booking_token = (flight.booking_token or "").strip()
    if not booking_token:
        raise ValueError("Booking token not found in selected flight.")
    return booking_token

def _build_serpapi_booking_params(booking_token: str, search_parameters: dict[str, Any] | None = None, currency: str = FlightAgentConstants.DEFAULT_CURRENCY, gl: str = FlightAgentConstants.DEFAULT_GL, hl: str = FlightAgentConstants.DEFAULT_HL) -> dict[str, Any]:
    """根据 booking_token 和原始搜索上下文构建 SerpApi 预订选项查询参数。"""
    api_key = _get_serpapi_api_key()
    token = (booking_token or "").strip()
    if not token:
        raise ValueError("booking_token 不能为空")
    search_parameters = search_parameters or {}
    departure_id = search_parameters.get("departure_id")
    arrival_id = search_parameters.get("arrival_id")
    outbound_date = search_parameters.get("outbound_date")
    trip_type = search_parameters.get("type") or FlightAgentConstants.DEFAULT_TYPE
    if not departure_id:
        raise ValueError("缺少原始搜索参数 departure_id，无法查询预订选项")
    if not arrival_id:
        raise ValueError("缺少原始搜索参数 arrival_id，无法查询预订选项")
    if not outbound_date:
        raise ValueError("缺少原始搜索参数 outbound_date，无法查询预订选项")
    params: dict[str, Any] = {"engine": "google_flights", "api_key": api_key, "booking_token": token, "departure_id": _normalize_flight_location_id(str(departure_id)), "arrival_id": _normalize_flight_location_id(str(arrival_id)), "outbound_date": str(outbound_date), "type": int(trip_type), "currency": currency or search_parameters.get("currency") or FlightAgentConstants.DEFAULT_CURRENCY, "gl": gl or search_parameters.get("gl") or FlightAgentConstants.DEFAULT_GL, "hl": hl or search_parameters.get("hl") or FlightAgentConstants.DEFAULT_HL}
    if search_parameters.get("return_date"):
        params["return_date"] = search_parameters.get("return_date")
    if search_parameters.get("travel_class"):
        params["travel_class"] = search_parameters.get("travel_class")
    if search_parameters.get("adults"):
        params["adults"] = search_parameters.get("adults")
    if search_parameters.get("children"):
        params["children"] = search_parameters.get("children")
    return params

def _call_serpapi_booking_api(params: dict[str, Any]) -> dict:
    """请求 SerpApi 获取航班预订选项原始 JSON。"""
    response = session.get("https://serpapi.com/search.json", params=params, timeout=60)
    if response.status_code >= 400:
        safe_url = response.url.replace(str(params.get("api_key", "")), "***")
        raise ValueError(f"SerpApi 航班预订请求失败：{response.status_code}，请求地址：{safe_url}，响应内容：{response.text}")
    raw_response = response.json()
    if raw_response.get("error"):
        raise ValueError(str(raw_response.get("error")))
    return raw_response

def _extract_booking_url_or_request(raw_option: dict) -> tuple[Optional[str], Optional[dict[str, Any]]]:
    """从单个预订选项中提取可直接展示的订票链接或 booking_request。"""
    direct_url = raw_option.get("booking_url") or raw_option.get("link") or raw_option.get("url")
    booking_request = raw_option.get("booking_request")
    if isinstance(booking_request, dict) and booking_request.get("url"):
        request_url = str(booking_request.get("url"))
        post_data = booking_request.get("post_data")
        if post_data:
            return None, {"url": request_url, "method": "POST", "post_data": post_data}
        return request_url, None
    if direct_url:
        return str(direct_url), None
    return None, None

def _parse_serpapi_booking_response(raw_response: dict, currency: str = FlightAgentConstants.DEFAULT_CURRENCY) -> FlightBookingResponse:
    """解析 SerpApi 预订选项，生成 FlightBookingResponse。"""
    raw_booking_options = raw_response.get("booking_options") or []
    booking_options: list[FlightBookingOption] = []
    if not isinstance(raw_booking_options, list):
        return FlightBookingResponse(booking_options=[])
    for raw_option in raw_booking_options:
        if not isinstance(raw_option, dict):
            continue
        booking_url, booking_request = _extract_booking_url_or_request(raw_option)
        price_raw = raw_option.get("price")
        price = float(price_raw) if price_raw not in (None, "") else None
        baggage_prices = raw_option.get("baggage_prices") or raw_response.get("baggage_prices") or []
        local_prices = raw_option.get("local_prices") or []
        booking_options.append(FlightBookingOption(seller=str(raw_option.get("book_with") or raw_option.get("seller") or raw_option.get("name") or "Unknown"), price=price, currency=currency, booking_url=booking_url, booking_request=booking_request, booking_phone=raw_option.get("booking_phone"), baggage_prices=baggage_prices if isinstance(baggage_prices, list) else [], local_prices=local_prices if isinstance(local_prices, list) else []))
    return FlightBookingResponse(booking_options=booking_options)
