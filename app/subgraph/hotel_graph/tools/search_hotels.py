from typing import Optional, Union

from langchain.tools import tool

from ._function import (
    HotelAgentConstants,
    HotelSearchResponse,
    _build_hotel_search_request,
    _build_hotelsnl_search_payload,
    _call_hotelsnl_search_api,
    _extract_checkin_checkout_from_stay_dates,
    _parse_hotelsnl_search_response,
    _search_hotels_missing_info_message,
)


@tool
def search_hotels(
    location: Optional[str] = None,
    stay_dates: Optional[str] = None,
    persons: Optional[int] = None,
    radius_meters: int = HotelAgentConstants.DEFAULT_RADIUS_METERS,
    min_price: Optional[int] = None,
    max_price: Optional[int] = None,
    star_rating: Optional[list[int]] = None,
    hotel_types: Optional[list[str]] = None,
    meal_types: Optional[list[str]] = None,
    sort_by: str = HotelAgentConstants.DEFAULT_SORT_BY,
    limit: int = HotelAgentConstants.DEFAULT_LIMIT,
) -> Union[HotelSearchResponse, str]:
    """
    按条件搜索酒店（Hotels.nl）。

    从用户原话与 Head 的 updated_context 推断参数后调用；禁止向用户提问。
    未说明人数时传 2；地点用 destination；日期用 dates 或「玩N天」等写入 stay_dates。

    Args:
        location: 搜索地点（城市或区域），必填。
        stay_dates: 与用户行程相关的全部日期描述原文，由你汇总后传入，必填。
            例如：「明天要去北京玩两天」「2026-05-20 到 2026-05-22」「连住3晚」。
            玩 N 天按住 N 晚解析。
        persons: 入住人数（成人），必填；未说明时传 2。
        radius_meters: 搜索半径（米），默认 3000。
        min_price: 每晚最低价格（可选）。
        max_price: 每晚最高价格（可选）。
        star_rating: 星级筛选，如 [3, 4, 5]（可选）。
        hotel_types: 住宿类型，如 Hotel、Apartment（可选）。
        meal_types: 餐食，如 breakfast（可选）。
        sort_by: 排序：recommended、price、distance、rating（可选）。
        limit: 返回条数上限（可选，默认 7）。

    Returns:
        成功时返回 HotelSearchResponse；缺失或日期无法解析时返回中文说明，
        请据此调整参数后再次调用，勿向用户追问。
    """
    checkin, checkout = _extract_checkin_checkout_from_stay_dates(stay_dates)

    block = _search_hotels_missing_info_message(location, checkin, checkout, persons)
    if block:
        return block

    try:
        request_obj = _build_hotel_search_request(
            location=location or "",
            checkin=checkin or "",
            checkout=checkout or "",
            persons=int(persons),
            radius_meters=radius_meters,
            min_price=min_price,
            max_price=max_price,
            star_rating=star_rating,
            hotel_types=hotel_types,
            meal_types=meal_types,
            sort_by=sort_by,
            limit=limit,
        )
    except ValueError as exc:
        return (
            f"暂时无法搜索酒店：{exc}。"
            "请向用户确认相关信息后再调用 search_hotels，不要猜测。"
        )

    payload = _build_hotelsnl_search_payload(request_obj)
    raw_response = _call_hotelsnl_search_api(payload)
    return _parse_hotelsnl_search_response(raw_response)
