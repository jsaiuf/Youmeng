import hashlib
import random
from typing import Optional
from pydantic import BaseModel, Field
from typing import Any
import re
import os
import requests
from dotenv import load_dotenv
from datetime import datetime, timedelta
from deep_translator import GoogleTranslator

load_dotenv()
_translator_en_to_zh = GoogleTranslator(source="en", target="zh-CN")
_translator_zh_to_en = GoogleTranslator(source="zh-CN", target="en")



class HotelAgentConstants:
    DEFAULT_RADIUS_METERS = 3000
    DEFAULT_STAR_RATING = [2, 3, 4, 5]
    DEFAULT_HOTEL_TYPES = ["Hotel"]
    DEFAULT_SORT_BY = "recommended"
    DEFAULT_LIMIT = 7
    REQUIRED_FIELDS = ["location","checkin","checkout","persons"]
    HIGHLIGHT_AMENITIES_MIN = 3
    HIGHLIGHT_AMENITIES_MAX = 7

class HotelInfo(BaseModel):
    hotel_id: int
    name: str
    star_rating: int
    review_score: float
    total_price: float
    currency: str
    distance_meters: int
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    room_name: str
    refundable: bool
    breakfast: bool
    amenities: list[str] = Field(default_factory=list)
    highlight_amenities: list[str] = Field(
        default_factory=list,
        description="特色服务",
    )
    booking_hash: str

class HotelSearchRequest(BaseModel):
    location: str
    checkin: str
    checkout: str
    persons: int
    radius_meters: int = 3000
    min_price: Optional[int] = None
    max_price: Optional[int] = None
    star_rating: list[int] = Field(default_factory=lambda: [2, 3, 4, 5])
    hotel_types: list[str] = Field(default_factory=lambda: ["Hotel"])
    meal_types: list[str] = Field(default_factory=list)
    sort_by: str = "recommended"
    limit: int = 7

class HotelSearchResponse(BaseModel):
    hotels: list[HotelInfo] = Field(default_factory=list)

class HotelsNLSearchPayload(BaseModel):
    apikey: str
    location: str
    checkin: str
    checkout: str
    persons: int
    radius: int = 3000
    price_from: Optional[int] = None
    price_to: Optional[int] = None
    star_rating: list[int] = Field(default_factory=lambda: [2, 3, 4, 5])
    kind: list[str] = Field(default_factory=lambda: ["Hotel"])
    meal_type: list[str] = Field(default_factory=list)
    sort: str = "recommended"
    limit: int = 7

class HotelsNLSearchRawResponse(BaseModel):
    status: str
    hotels: list[dict] = Field(default_factory=list)

class BookingResponse(BaseModel):
    booking_url: str

class HotelsNLBookingPayload(BaseModel):
    apikey: str
    hotelsnl_hash: str

class HotelsNLBookingRawResponse(BaseModel):
    status: str
    booking_url: Optional[str] = None


# (关键词子串, 中文展示名, 优先级越高越靠前, 若 breakfast=True 则跳过)
_AMENITY_HIGHLIGHT_RULES: list[tuple[tuple[str, ...], str, int, bool]] = [
    (("free wi-fi", "wifi", "wi-fi"), "免费 Wi-Fi", 100, False),
    (("parking", "garage", "car park"), "停车", 95, False),
    (("swimming pool", "indoor pool", "outdoor pool"), "游泳池", 90, False),
    (("fitness", "gym"), "健身房", 88, False),
    (("spa", "sauna", "steam room"), "水疗/桑拿", 85, False),
    (("restaurant", "buffet"), "餐厅", 82, False),
    (("bar", "snack bar"), "酒吧", 70, False),
    (("room service",), "客房服务", 68, False),
    (("concierge",), "礼宾服务", 66, False),
    (("airport", "transfer"), "机场接送", 64, False),
    (("electric car charging", "charging"), "充电桩", 62, False),
    (("wheelchair", "accessibility"), "无障碍", 60, False),
    (("family room", "babysitting"), "亲子/托管", 58, False),
    (("pets allowed", "pet"), "可携带宠物", 56, False),
    (("business center", "conference", "meeting"), "商务/会议", 54, False),
    (("laundry", "dry-cleaning"), "洗衣服务", 52, False),
    (("air conditioning",), "空调", 50, False),
    (("safe-deposit", "safe"), "保险箱", 48, False),
    (("breakfast", "buffet breakfast"), "含早餐", 40, True),
    (("covid", "decontamination", "temperature control"), "", 1, False),
]

def _parse_natural_date(text: str) -> str:
    """
    将自然语言日期描述转换为 YYYY-MM-DD 格式。
    支持关键字：明天、后天、今天。
    """
    today = datetime.today()
    text = text.strip()
    if "今天" in text:
        target_date = today
    elif "明天" in text:
        target_date = today + timedelta(days=1)
    elif "后天" in text:
        target_date = today + timedelta(days=2)
    else:
        # 尝试匹配具体日期格式
        match = re.search(r"(\d{4})[-/](\d{1,2})[-/](\d{1,2})", text)
        if match:
            y, m, d = map(int, match.groups())
            target_date = datetime(y, m, d)
        else:
            raise ValueError(f"无法解析日期: {text}")
    return target_date.strftime("%Y-%m-%d")


def _resolve_search_date(text: str) -> str:
    """将 YYYY-MM-DD 或 今天/明天/后天 转为标准入住/离店日期。"""
    text = (text or "").strip()
    if not text:
        raise ValueError("日期不能为空")
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
        return text
    return _parse_natural_date(text)


_CN_NIGHTS = {
    "一": 1,
    "二": 2,
    "两": 2,
    "三": 3,
    "四": 4,
    "五": 5,
    "六": 6,
    "七": 7,
    "八": 8,
    "九": 9,
    "十": 10,
}


def _parse_cn_number(token: str) -> int | None:
    token = (token or "").strip()
    if not token:
        return None
    if token.isdigit():
        return int(token)
    if token in _CN_NIGHTS:
        return _CN_NIGHTS[token]
    if len(token) == 2 and token[0] in _CN_NIGHTS and token[1] == "十":
        return _CN_NIGHTS[token[0]] * 10
    if len(token) == 2 and token[0] == "十" and token[1] in _CN_NIGHTS:
        return 10 + _CN_NIGHTS[token[1]]
    return None


def _try_resolve_date_fragment(fragment: str) -> str | None:
    fragment = (fragment or "").strip()
    if not fragment:
        return None
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", fragment):
        return fragment
    try:
        return _parse_natural_date(fragment)
    except ValueError:
        return None


def _checkout_from_checkin_and_nights(checkin_iso: str, nights: int) -> str:
    start = datetime.strptime(checkin_iso, "%Y-%m-%d")
    return (start + timedelta(days=nights)).strftime("%Y-%m-%d")


def _extract_hotel_nights_from_text(text: str) -> int | None:
    """从文本推算酒店晚数：「住/连住 N 晚/天」与「玩/游 N 天」均按 N 晚计。"""
    m = re.search(
        r"连住\s*(\d+|[一二两三四五六七八九十]+)\s*(?:个)?\s*(?:天|晚)"
        r"|住\s*(\d+|[一二两三四五六七八九十]+)\s*(?:个)?\s*(?:天|晚|日)",
        text,
    )
    if m:
        for g in m.groups():
            if not g:
                continue
            n = _parse_cn_number(g)
            if n is not None and n > 0:
                return n
    m = re.search(
        r"(?:玩|游玩|旅游|旅行|游)\s*(\d+|[一二两三四五六七八九十]+)\s*(?:个)?\s*(?:天|日)"
        r"|(\d+|[一二两三四五六七八九十]+)\s*天\s*(?:的)?(?:行程|游玩|旅游|旅行)",
        text,
    )
    if m:
        for g in m.groups():
            if not g:
                continue
            days = _parse_cn_number(g)
            if days is not None and days > 0:
                return days
    return None


def _extract_checkin_checkout_from_stay_dates(
    stay_dates: str | None,
) -> tuple[str | None, str | None]:
    """
    从 stay_dates 原文解析入住日、离店日（YYYY-MM-DD）。
    支持自然语言、ISO 日期、住/玩 N 天等；无法解析的项为 None。
    """
    text = (stay_dates or "").strip()
    if not text:
        return None, None

    checkin: str | None = None
    checkout: str | None = None

    for key in ("checkin", "start"):
        m = re.search(rf'"{key}"\s*:\s*"([^"]+)"', text, re.IGNORECASE)
        if m:
            checkin = _try_resolve_date_fragment(m.group(1))
            break
    for key in ("checkout", "end"):
        m = re.search(rf'"{key}"\s*:\s*"([^"]+)"', text, re.IGNORECASE)
        if m:
            checkout = _try_resolve_date_fragment(m.group(1))
            break

    iso_dates = re.findall(r"\d{4}[-/]\d{1,2}[-/]\d{1,2}", text)
    if iso_dates:
        if checkin is None:
            checkin = _try_resolve_date_fragment(iso_dates[0])
        if len(iso_dates) >= 2 and checkout is None:
            checkout = _try_resolve_date_fragment(iso_dates[1])

    if checkin is None:
        m = re.search(
            r"(?:入住|入店|check[\s-]?in)(?:时间|日期)?[：:\s]*(\d{4}[-/]\d{1,2}[-/]\d{1,2})",
            text,
            re.IGNORECASE,
        )
        if m:
            checkin = _try_resolve_date_fragment(m.group(1))
        if checkin is None:
            m = re.search(r"(今天|明天|后天)(?:入住|入店)", text)
            if m:
                checkin = _try_resolve_date_fragment(m.group(1))
        if checkin is None:
            checkin_patterns = [
                r"(?:从|自)\s*(今天|明天|后天)(?:起|开始)?",
                r"(?:入住|入店|开始)(?:时间|日期)?[：:\s]*(今天|明天|后天)",
                r"(今天|明天|后天)(?:去|出发|前往|飞到)",
                r"(?:计划|打算|准备)?(今天|明天|后天)(?:去|出发|前往)",
            ]
            for pattern in checkin_patterns:
                m = re.search(pattern, text, re.IGNORECASE)
                if m:
                    checkin = _try_resolve_date_fragment(m.group(1))
                    if checkin:
                        break
        if checkin is None and re.search(r"今天|明天|后天", text):
            m = re.search(r"(今天|明天|后天)", text)
            if m:
                checkin = _try_resolve_date_fragment(m.group(1))

    if checkout is None:
        m = re.search(
            r"(?:离店|退房|离开|check[\s-]?out)(?:时间|日期)?[：:\s]*(\d{4}[-/]\d{1,2}[-/]\d{1,2})",
            text,
            re.IGNORECASE,
        )
        if m:
            checkout = _try_resolve_date_fragment(m.group(1))
        if checkout is None:
            for m in re.finditer(
                r"(今天|明天|后天)(?:离店|退房|离开|返程|回来)", text
            ):
                candidate = _try_resolve_date_fragment(m.group(1))
                if candidate and (checkin is None or candidate != checkin):
                    checkout = candidate
        if checkout is None:
            m = re.search(
                r"(?:离店|退房|离开|走|直到|到)\s*(今天|明天|后天)", text
            )
            if m:
                candidate = _try_resolve_date_fragment(m.group(1))
                if candidate and (checkin is None or candidate != checkin):
                    checkout = candidate
        if checkout is None and len(iso_dates) >= 2:
            checkout = _try_resolve_date_fragment(iso_dates[-1])

    if checkin and checkout is None:
        nights = _extract_hotel_nights_from_text(text)
        if nights:
            checkout = _checkout_from_checkin_and_nights(checkin, nights)

    return checkin, checkout


def _normalize_amenities(value: Any) -> list[str]:
    if isinstance(value, list):
        return [str(x).strip() for x in value if str(x).strip()]
    if isinstance(value, str) and value.strip():
        return [part.strip() for part in value.split(",") if part.strip()]
    return []

def _amenity_rule_match(amenity_lower: str) -> tuple[str, int] | None:
    best_label = ""
    best_priority = -1
    for keywords, label, priority, _skip in _AMENITY_HIGHLIGHT_RULES:
        if not label:
            continue
        if any(kw in amenity_lower for kw in keywords):
            if priority > best_priority:
                best_label, best_priority = label, priority
    if best_priority < 0:
        return None
    return best_label, best_priority

def _pick_highlight_amenities(amenities: list[str],*,breakfast: bool = False,min_count: int = HotelAgentConstants.HIGHLIGHT_AMENITIES_MIN,max_count: int = HotelAgentConstants.HIGHLIGHT_AMENITIES_MAX,) -> list[str]:
    """从 API 全量 amenities 中挑选中文特色服务用于展示。"""
    label_priority: dict[str, int] = {}
    for raw in amenities:
        text = (raw or "").strip()
        if not text:
            continue
        lower = text.casefold()
        if any(x in lower for x in ("covid", "decontamination", "temperature control")):
            continue
        matched = _amenity_rule_match(lower)
        if not matched:
            continue
        label, priority = matched
        if breakfast and label == "含早餐":
            continue
        prev = label_priority.get(label)
        if prev is None or priority > prev:
            label_priority[label] = priority
    ordered = sorted(label_priority.items(), key=lambda x: x[1], reverse=True)
    highlights = [label for label, _ in ordered[:max_count]]
    if len(highlights) >= min_count:
        return highlights
    seen = set(highlights)
    for raw in amenities:
        if len(highlights) >= min_count:
            break
        text = (raw or "").strip()
        if not text:
            continue
        short = text[:22] + "…" if len(text) > 24 else text
        lower = short.casefold()
        if breakfast and "breakfast" in lower:
            continue
        if any(x in lower for x in ("covid", "decontamination")):
            continue
        if short in seen:
            continue
        highlights.append(short)
        seen.add(short)
    return highlights[:max_count]

def _translate_location_text(location: str) -> str:
    BAIDU_APPID = os.getenv("BAIDU_APPID", "")
    BAIDU_KEY = os.getenv("BAIDU_KEY", "")
    location = location.strip()
    salt = str(random.randint(32768, 65536))
    sign_str = BAIDU_APPID + location + salt + BAIDU_KEY
    sign = hashlib.md5(sign_str.encode("utf-8")).hexdigest()
    url = "https://fanyi-api.baidu.com/ait/api/aiTextTranslate"
    params = {
        "q": location,
        "from": "en",
        "to": "zh",
        "appid": BAIDU_APPID,
        "salt": salt,
        "sign": sign
    }
    try:
        resp = requests.get(url, params=params, timeout=5)
        result = resp.json()
        if "trans_result" in result:
            return result["trans_result"][0]["dst"]
        else:
            # 出现错误或配额限制，返回原文本
            return location
    except Exception as e:
        # 请求失败时返回原文本
        return location

def _parse_coordinate(value: Any) -> Optional[float]:
    if value is None or value == "":
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None

def _convert_raw_hotel_to_hotel_info(raw_hotel: dict) -> HotelInfo:
    rate_info = raw_hotel.get("rate") or {}
    pricing_info = rate_info.get("pricing") or {}
    room_info = rate_info.get("room") or {}
    cancellation = rate_info.get("cancellation") or {}
    meal = str(rate_info.get("meal") or rate_info.get("meal_type") or "").lower()
    breakfast = meal in ("breakfast", "breakfast_included", "含早")
    total_price_raw = pricing_info.get("total_price", 0)
    total_price = float(total_price_raw) if total_price_raw not in (None, "") else 0.0
    review_score_raw = raw_hotel.get("review_score")
    review_score = float(review_score_raw) if review_score_raw not in (None, "") else 0.0
    free_cancel_before = cancellation.get("free_cancellation_before")
    refundable = bool(free_cancel_before) or bool(rate_info.get("refundable", False))
    name_en = str(raw_hotel.get("name") or "Unknown Hotel")
    name_cn = _translate_location_text(name_en)
    room_name_en = str(room_info.get("room_name") or rate_info.get("room_name") or "Standard Room")
    room_name_cn = _translate_location_text(room_name_en)
    amenities = _normalize_amenities(raw_hotel.get("amenities"))
    return HotelInfo(
        hotel_id=int(raw_hotel.get("id") or 0),
        name=name_cn,
        star_rating=int(raw_hotel.get("star_rating") or 0),
        review_score=review_score,
        total_price=total_price,
        currency=str(pricing_info.get("currency") or "EUR"),
        distance_meters=int(raw_hotel.get("distance_meters") or 0),
        latitude=_parse_coordinate(raw_hotel.get("latitude")),
        longitude=_parse_coordinate(raw_hotel.get("longitude")),
        room_name=room_name_cn,
        refundable=refundable,
        breakfast=breakfast,
        amenities=amenities,
        highlight_amenities=_pick_highlight_amenities(amenities, breakfast=breakfast),
        booking_hash=str(rate_info.get("hotelsnl_hash") or ""),
    )

def _normalize_location_text(location: str) -> str:
    BAIDU_APPID=os.getenv("BAIDU_APPID", "")
    BAIDU_KEY=os.getenv("BAIDU_KEY", "")
    location = location.strip()
    salt = str(random.randint(32768, 65536))
    sign_str = BAIDU_APPID + location + salt + BAIDU_KEY
    sign = hashlib.md5(sign_str.encode("utf-8")).hexdigest()
    url = "https://fanyi-api.baidu.com/api/trans/vip/translate"
    params = {
        "q": location,
        "from": "zh",
        "to": "en",
        "appid": BAIDU_APPID,
        "salt": salt,
        "sign": sign
    }
    try:
        resp = requests.get(url, params=params, timeout=5)
        result = resp.json()
        if "trans_result" in result:
            return result["trans_result"][0]["dst"]
        else:
            # 出现错误或配额限制，返回原文本
            return location
    except Exception as e:
        # 请求失败时返回原文本
        return location

def _find_hotel_index_by_name(name: str, response: HotelSearchResponse) -> int | None:
    """
    根据酒店名称在搜索结果中查找序号（1-based）。
    - 唯一精确或包含匹配时返回序号；
    - 无匹配或多条匹配时返回 None（由调用方追问用户）。
    """
    query = name
    if not query or not response.hotels:
        return None
    substring_matches: list[int] = []
    for index, hotel in enumerate(response.hotels, start=1):
        hotel_key = hotel.name
        if not hotel_key:
            continue
        if query == hotel_key:
            return index
        if query in hotel_key or hotel_key in query:
            substring_matches.append(index)
    if len(substring_matches) == 1:
        return substring_matches[0]
    return None

def _search_hotels_missing_info_message(
    location: str | None,
    checkin: str | None,
    checkout: str | None,
    persons: int | None,
) -> str | None:
    """必填项未齐时返回给模型的追问指引；齐全则返回 None。"""
    missing: list[str] = []
    if not (location or "").strip():
        missing.append("入住地点")
    if not (checkin or "").strip():
        missing.append("入住日期")
    if not (checkout or "").strip():
        missing.append("离店日期")
    if persons is None or persons <= 0:
        missing.append("入住人数")
    if not missing:
        return None
    return (
        f"暂时无法搜索酒店：以下参数未传入或无法解析——{'、'.join(missing)}。"
        "请从用户原话与 Head 的 updated_context 中推断后**立即再次调用** search_hotels；"
        "禁止向用户提问。人数缺失可用 2；地点用 destination；日期用 dates 或「玩N天」等原文写入 stay_dates。"
    )


def _build_hotel_search_request(
    location: str,
    checkin: str,
    checkout: str,
    persons: int,
    radius_meters: int | None = None,
    min_price: int | None = None,
    max_price: int | None = None,
    star_rating: list[int] | None = None,
    hotel_types: list[str] | None = None,
    meal_types: list[str] | None = None,
    sort_by: str | None = None,
    limit: int | None = None,
) -> HotelSearchRequest:
    loc_raw = (location or "").strip()
    if not loc_raw:
        raise ValueError("地点不能为空")
    checkin_iso = _resolve_search_date(checkin)
    checkout_iso = _resolve_search_date(checkout)
    if persons <= 0:
        raise ValueError("入住人数须大于 0")
    return HotelSearchRequest(
        location=_normalize_location_text(loc_raw),
        checkin=checkin_iso,
        checkout=checkout_iso,
        persons=persons,
        radius_meters=radius_meters
        if radius_meters is not None
        else HotelAgentConstants.DEFAULT_RADIUS_METERS,
        min_price=min_price,
        max_price=max_price,
        star_rating=star_rating
        if star_rating is not None
        else HotelAgentConstants.DEFAULT_STAR_RATING,
        hotel_types=hotel_types
        if hotel_types is not None
        else HotelAgentConstants.DEFAULT_HOTEL_TYPES,
        meal_types=meal_types if meal_types is not None else [],
        sort_by=sort_by or HotelAgentConstants.DEFAULT_SORT_BY,
        limit=limit if limit is not None else HotelAgentConstants.DEFAULT_LIMIT,
    )


def _build_hotelsnl_search_payload(request: HotelSearchRequest) -> HotelsNLSearchPayload:
    return HotelsNLSearchPayload(
        apikey=os.getenv("HOTELSNL_API_KEY", ""),
        location=request.location,
        checkin=request.checkin,
        checkout=request.checkout,
        persons=request.persons,
        radius=request.radius_meters,
        price_from=request.min_price,
        price_to=request.max_price,
        star_rating=request.star_rating,
        kind=request.hotel_types,
        meal_type=request.meal_types,
        sort=request.sort_by,
        limit=request.limit
    )

def _call_hotelsnl_search_api(payload: HotelsNLSearchPayload) -> dict:
    url = "https://hotels.nl/api/search.php"
    response = requests.post(url,json=payload.model_dump(exclude_none=True),timeout=30)
    response.raise_for_status()
    return response.json()

def _parse_hotelsnl_search_response(raw_response: dict) -> HotelSearchResponse:
    hotels_raw = raw_response.get("hotels") or []
    status = str(raw_response.get("status", "")).lower() if raw_response.get("status") is not None else ""
    if status and status not in ("ok", "success") and not hotels_raw:
        return HotelSearchResponse(hotels=[])
    if not hotels_raw and raw_response.get("total_hotels", 0) in (0, None):
        return HotelSearchResponse(hotels=[])
    hotels: list[HotelInfo] = []
    for hotel in hotels_raw:
        if not isinstance(hotel, dict):
            continue
        try:
            hotels.append(_convert_raw_hotel_to_hotel_info(hotel))
        except (TypeError, ValueError):
            continue
    return HotelSearchResponse(hotels=hotels)





def _validate_selected_hotel_index(selected_index: int,response: HotelSearchResponse) -> bool:
    hotel_count = len(response.hotels)
    return 1 <= selected_index <= hotel_count

def _get_selected_hotel(selected_index: int,response: HotelSearchResponse) -> HotelInfo:
    return response.hotels[selected_index - 1]

def _extract_booking_hash(hotel: HotelInfo) -> str:
    return hotel.booking_hash

def _build_hotelsnl_booking_payload(booking_hash: str) -> HotelsNLBookingPayload:
    return HotelsNLBookingPayload(apikey=os.getenv("HOTELSNL_API_KEY", ""),hotelsnl_hash=booking_hash)

def _call_hotelsnl_booking_api(payload: HotelsNLBookingPayload) -> dict:
    url = "https://hotels.nl/api/booking.php"
    response = requests.post(url,json=payload.model_dump(exclude_none=True),timeout=30)
    response.raise_for_status()
    return response.json()

def _parse_hotelsnl_booking_response(raw_response: dict) -> BookingResponse:
    parsed_raw = HotelsNLBookingRawResponse(status=raw_response.get("status", "error"),booking_url=raw_response.get("booking_url"))
    if parsed_raw.status != "ok":
        raise ValueError("Hotels.nl booking API returned error status.")
    if not parsed_raw.booking_url:
        raise ValueError("Booking URL not found in API response.")
    return BookingResponse(booking_url=parsed_raw.booking_url)





# def _format_hotels_table(response: HotelSearchResponse) -> str:
#     if not response.hotels:
#         return "未找到符合条件的酒店。"
#     header = (
#         "|序号|酒店名称|星级|评分|总价|距离|\n"
#         "|---|---|---|---|---|---|"
#     )
#     rows = []
#     for index, hotel in enumerate(response.hotels, start=1):
#         distance_text = (
#             f"{hotel.distance_meters}m"
#             if hotel.distance_meters < 1000
#             else f"{hotel.distance_meters / 1000:.1f}km"
#         )
#         row = (
#             f"|{index}"
#             f"|{hotel.name}"
#             f"|{hotel.star_rating}⭐"
#             f"|{hotel.review_score}"
#             f"|{hotel.currency} {hotel.total_price:.0f}"
#             f"|{distance_text}|"
#         )
#         rows.append(row)
#     return header + "\n" + "\n".join(rows)
#
# def _build_hotel_result_summary(response: HotelSearchResponse) -> str:
#     hotel_count = len(response.hotels)
#     if hotel_count == 0:
#         return "没有找到符合条件的酒店。"
#     cheapest_hotel = min(response.hotels,key=lambda hotel: hotel.total_price)
#     highest_rated_hotel = max(response.hotels,key=lambda hotel: hotel.review_score)
#     return (
#         f"共找到 {hotel_count} 家符合条件的酒店。\n"
#         f"最便宜的是 {cheapest_hotel.name}"
#         f"（{cheapest_hotel.currency} "
#         f"{cheapest_hotel.total_price:.0f}）。\n"
#         f"评分最高的是 {highest_rated_hotel.name}"
#         f"（评分 {highest_rated_hotel.review_score}）。\n"
#         f"如果您想预订，请告诉我对应的酒店序号。"
#     )
#
# def _parse_selected_hotel_index(user_text: str) -> int | None:
#     chinese_number_map = {"一": 1,"二": 2,"三": 3,"四": 4,"五": 5,"六": 6,"七": 7,"八": 8,"九": 9,"十": 10}
#     digit_match = re.search(r"第?\s*(\d+)\s*(?:个|家)?",user_text)
#     if digit_match:
#         return int(digit_match.group(1))
#     chinese_match = re.search(r"第?\s*([一二三四五六七八九十])\s*(?:个|家)?",user_text)
#     if chinese_match:
#         chinese_num = chinese_match.group(1)
#         return chinese_number_map.get(chinese_num)
#     return None
#
# def _build_booking_success_message(hotel: HotelInfo,booking_response: BookingResponse) -> str:
#     return (
#         f"已为您生成酒店预订链接。\n\n"
#         f"酒店名称：{hotel.name}\n"
#         f"房型：{hotel.room_name}\n"
#         f"总价格：{hotel.currency} "
#         f"{hotel.total_price:.0f}\n\n"
#         f"请通过以下链接完成酒店预订：\n"
#         f"{booking_response.booking_url}"
#     )
#
# def _safe_get_nested_value(data: dict,keys: list,default=None):
#     current = data
#     for key in keys:
#         if not isinstance(current, dict):
#             return default
#         if key not in current:
#             return default
#         current = current[key]
#     return current
#
# def _normalize_date_format(date_text: str) -> str:
#     supported_formats = ["%Y-%m-%d","%Y/%m/%d","%Y.%m.%d","%Y年%m月%d日"]
#     for fmt in supported_formats:
#         try:
#             parsed_date = datetime.strptime(date_text.strip(),fmt)
#             return parsed_date.strftime("%Y-%m-%d")
#         except ValueError:
#             continue
#     raise ValueError(f"Unsupported date format: {date_text}")
#
# def _normalize_hotel_types(hotel_types: list[str]) -> list[str]:
#     type_mapping = {
#         "酒店": "Hotel",
#         "宾馆": "Hotel",
#         "公寓": "Apartment",
#         "民宿": "BNB",
#         "青旅": "Hostel",
#         "青年旅社": "Hostel",
#         "度假村": "Resort",
#         "别墅": "Villa",
#         "露营": "Camping"
#     }
#     normalized_types = []
#     for hotel_type in hotel_types:
#         normalized = type_mapping.get(hotel_type,hotel_type)
#         if normalized not in normalized_types:
#             normalized_types.append(normalized)
#     return normalized_types
#
# def _normalize_meal_type(meal_text: str) -> list[str]:
#     meal_mapping = {
#         "早餐": ["breakfast"],
#         "含早餐": ["breakfast"],
#         "包早餐": ["breakfast"],
#         "不含早餐": ["nomeal"],
#         "无早餐": ["nomeal"],
#         "不需要早餐": ["nomeal"]
#     }
#     normalized = meal_mapping.get(meal_text.strip(),[])
#     return normalized
#
# def _build_sort_value(user_sort_text: str) -> str:
#     sort_mapping = {
#         "推荐": "recommended",
#         "默认": "recommended",
#         "价格": "price",
#         "便宜": "price",
#         "低价": "price",
#         "距离": "distance",
#         "最近": "distance",
#         "评分": "rating",
#         "评价": "rating",
#         "星级": "rating"
#     }
#     normalized_text = user_sort_text.strip()
#     return sort_mapping.get(normalized_text,"recommended")