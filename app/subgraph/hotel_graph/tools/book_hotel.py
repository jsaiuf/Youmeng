from langchain.tools import tool

from ._function import HotelSearchResponse,BookingResponse,_validate_selected_hotel_index,_get_selected_hotel,_extract_booking_hash,_build_hotelsnl_booking_payload,_call_hotelsnl_booking_api,_parse_hotelsnl_booking_response,_find_hotel_index_by_name

@tool
def book_hotel(selected_index: int, hotel_name: str, response: HotelSearchResponse) -> BookingResponse:
    """
    根据用户选择的酒店（序号或名称）生成 Hotels.nl 预订链接。
    须先调用 search_hotels 取得同一次的 HotelSearchResponse，再调用本工具。
    序号与酒店名二选一即可（另一个可传 0 或空字符串）：
    - 用户说「订第 2 个 / 第一家」→ 填 selected_index（从 1 开始），hotel_name 传 \"\"
    - 用户说「订北京普迪酒店 / 就璞邸那家」→ 填 hotel_name（支持简称、子串匹配），selected_index 传 0
    hotel_name 在搜索结果中须能唯一匹配一家酒店；匹配不到或多条匹配时会报错。
    Args:
        selected_index: 列表序号，从 1 开始；按名称预订时传 0。
        hotel_name: 用户提到的酒店名称；按序号预订时传空字符串。
        response: 最近一次 search_hotels 返回的完整搜索结果（含 booking_hash）。
    Returns:
        BookingResponse: 含 booking_url，交给用户点击完成预订。
    Raises:
        ValueError: 酒店名无法唯一匹配、序号越界，或预订 API 返回错误。
    """
    index = selected_index
    if index==0 and hotel_name:
        index = _find_hotel_index_by_name(hotel_name.strip(), response)
        if index is None:
            raise ValueError("Hotel name is not valid.")
    elif not _validate_selected_hotel_index(index, response):
        raise ValueError("Hotel index is out of range.")
    hotel = _get_selected_hotel(index, response)
    booking_hash = _extract_booking_hash(hotel)
    payload = _build_hotelsnl_booking_payload(booking_hash)
    raw_booking_response = _call_hotelsnl_booking_api(payload)
    booking_response = _parse_hotelsnl_booking_response(raw_booking_response)
    return booking_response