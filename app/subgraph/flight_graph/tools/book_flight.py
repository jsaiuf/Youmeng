from langchain.tools import tool

from ._function import (FlightSearchResponse,
                       FlightAgentConstants,
                       FlightBookingResponse,
                       _validate_selected_flight_index,
                       _get_selected_flight,
                       _extract_booking_token,
                       _build_serpapi_booking_params,
                       _call_serpapi_booking_api,
                       _parse_serpapi_booking_response)

@tool
def book_flight(selected_index: int, response: FlightSearchResponse, currency: str = FlightAgentConstants.DEFAULT_CURRENCY, gl: str = FlightAgentConstants.DEFAULT_GL, hl: str = FlightAgentConstants.DEFAULT_HL) -> FlightBookingResponse:
    """
    根据用户选择的航班序号获取 SerpApi Google Flights 预订选项。
    须先调用 search_flights 取得同一次的 FlightSearchResponse，再调用本工具。
    用户说“订第 2 个 / 买第一个 / 查看第3个的订票链接”时，selected_index 填对应列表序号，从 1 开始。
    Args:
        selected_index: 航班列表序号，从 1 开始。
        response: 最近一次 search_flights 返回的完整搜索结果，必须包含所选航班的 booking_token 和 search_parameters。
        currency: 价格币种，默认 CNY。
        gl: 搜索地区，默认 cn。
        hl: 返回语言，默认 zh-CN。
    Returns:
        FlightBookingResponse: 包含可用预订渠道、价格、订票链接或 booking_request，由大模型整理后提示用户前往购票页面完成付款。
    Raises:
        ValueError: 航班序号越界、所选航班缺少 booking_token、缺少原搜索参数，或预订 API 返回错误。
    """
    if not _validate_selected_flight_index(selected_index, response):
        raise ValueError("Flight index is out of range.")
    selected_flight = _get_selected_flight(selected_index, response)
    booking_token = _extract_booking_token(selected_flight)
    params = _build_serpapi_booking_params(booking_token=booking_token, search_parameters=response.search_parameters, currency=currency, gl=gl, hl=hl)
    raw_booking_response = _call_serpapi_booking_api(params)
    return _parse_serpapi_booking_response(raw_booking_response, currency=currency)