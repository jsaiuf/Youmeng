from typing import Optional, Union
from langchain.tools import tool

from ._function import (FlightSearchResponse,
                       FlightAgentConstants,
                       _normalize_trip_type,
                       _search_flights_missing_info_message,
                       _build_flight_search_request,
                       _build_serpapi_flight_search_params,
                       _call_serpapi_flight_search_api,
                       _parse_serpapi_flight_search_response)

@tool
def search_flights(departure_place: Optional[str] = None, arrival_place: Optional[str] = None, outbound_date: Optional[str] = None, adults: Optional[int] = None, type: int = FlightAgentConstants.DEFAULT_TYPE, return_date: Optional[str] = None, travel_class: int = FlightAgentConstants.DEFAULT_TRAVEL_CLASS, children: int = FlightAgentConstants.DEFAULT_CHILDREN, currency: str = FlightAgentConstants.DEFAULT_CURRENCY, gl: str = FlightAgentConstants.DEFAULT_GL, hl: str = FlightAgentConstants.DEFAULT_HL, max_price: Optional[int] = None, stops: int = FlightAgentConstants.DEFAULT_STOPS, sort_by: int = FlightAgentConstants.DEFAULT_SORT_BY, deep_search: bool = FlightAgentConstants.DEFAULT_DEEP_SEARCH, no_cache: bool = FlightAgentConstants.DEFAULT_NO_CACHE, limit: int = FlightAgentConstants.DEFAULT_LIMIT) -> Union[FlightSearchResponse, str]:
    """
    按条件搜索航班机票（SerpApi Google Flights）。
    调用前请根据用户对话理解并填入参数。若用户未提供某项必填信息，不要猜测；应先向用户追问，或调用本工具时不填该项，工具会返回追问指引。
    Args:
        departure_place: 出发地，必填；可以是城市名、机场名或机场三字码，例如“武汉”“北京”“WUH”。
        arrival_place: 目的地，必填；可以是城市名、机场名或机场三字码，例如“北京”“东京”“PEK”。
        outbound_date: 出发日期，必填；支持 YYYY-MM-DD，也支持“今天、明天、后天、下周五、6月20日”等自然语言日期。
        adults: 成人数量，必填；用户未说明时不要传或勿填 0。
        type: 行程类型，1=往返，2=单程，3=多城市；默认 2。
        return_date: 返程日期；type=1 往返时必填，单程时为空。
        travel_class: 舱位等级，1=经济舱，2=超级经济舱，3=商务舱，4=头等舱；默认 1。
        children: 儿童数量，默认 0。
        currency: 价格币种，默认 CNY。
        gl: 搜索地区，默认 cn。
        hl: 返回语言，默认 zh-CN。
        max_price: 最高票价，可选。
        stops: 中转限制，0=不限，1=直飞，2=最多1次中转，3=最多2次中转；默认 0。
        sort_by: 排序方式，1=综合推荐，2=价格，3=出发时间，4=到达时间，5=耗时，6=碳排放；默认 1。
        deep_search: 是否深度搜索，默认 False。
        no_cache: 是否禁用缓存，默认 False。
        limit: 返回航班数量上限，默认 5。
    Returns:
        成功时返回 FlightSearchResponse；必填项缺失、日期无法解析、地点无法解析或 API 报错时返回中文说明，请据此向用户追问或解释，勿将说明原文直接当作最终搜索结果。
    """
    trip_type = _normalize_trip_type(type)
    block = _search_flights_missing_info_message(departure_place, arrival_place, outbound_date, adults, trip_type, return_date)
    if block:
        return block
    try:
        request_obj = _build_flight_search_request(departure_place=departure_place or "", arrival_place=arrival_place or "", outbound_date=outbound_date or "", adults=int(adults), type=trip_type, return_date=return_date, travel_class=travel_class, children=children, currency=currency, gl=gl, hl=hl, max_price=max_price, stops=stops, sort_by=sort_by, deep_search=deep_search, no_cache=no_cache, limit=limit)
    except ValueError as exc:
        return f"暂时无法搜索航班：{exc}。请向用户确认相关信息后再调用 search_flights，不要猜测。"
    params = _build_serpapi_flight_search_params(request_obj)
    raw_response = _call_serpapi_flight_search_api(params)
    return _parse_serpapi_flight_search_response(raw_response, currency=request_obj.currency, limit=request_obj.limit)