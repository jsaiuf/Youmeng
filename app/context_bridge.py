"""主图与子图之间的结构化上下文同步（如酒店 → 行程）。"""

from __future__ import annotations

import json
from typing import Any

from langchain_core.messages import ToolMessage


def _content_to_str(content: Any) -> str:
    if content is None:
        return ""
    if isinstance(content, str):
        return content
    if isinstance(content, dict):
        return json.dumps(content, ensure_ascii=False, default=str)
    if hasattr(content, "model_dump"):
        return json.dumps(content.model_dump(mode="json"), ensure_ascii=False, default=str)
    return str(content)


def _normalize_hotel_row(raw: dict[str, Any]) -> dict[str, Any]:
    return {
        "hotel_id": raw.get("hotel_id"),
        "name": raw.get("name", ""),
        "star_rating": raw.get("star_rating"),
        "review_score": raw.get("review_score"),
        "total_price": raw.get("total_price"),
        "currency": raw.get("currency", "CNY"),
        "distance_meters": raw.get("distance_meters"),
        "latitude": raw.get("latitude"),
        "longitude": raw.get("longitude"),
        "room_name": raw.get("room_name", ""),
        "breakfast": raw.get("breakfast"),
        "refundable": raw.get("refundable"),
        "highlight_amenities": raw.get("highlight_amenities") or [],
    }


def _hotels_from_payload(payload: Any) -> list[dict[str, Any]]:
    if payload is None:
        return []
    if hasattr(payload, "model_dump"):
        payload = payload.model_dump(mode="json")
    if isinstance(payload, str):
        text = payload.strip()
        if not text:
            return []
        try:
            payload = json.loads(text)
        except json.JSONDecodeError:
            return []
    if not isinstance(payload, dict):
        return []
    hotels_raw = payload.get("hotels")
    if not isinstance(hotels_raw, list):
        return []
    return [_normalize_hotel_row(h) for h in hotels_raw if isinstance(h, dict)]


def extract_hotel_recommendations_from_messages(messages: list[Any]) -> list[dict[str, Any]]:
    """从对话中的 search_hotels 工具结果提取酒店列表（取最后一次成功结果）。"""
    found: list[dict[str, Any]] = []
    for msg in messages or []:
        if not isinstance(msg, ToolMessage):
            continue
        tool_name = (getattr(msg, "name", None) or "").lower()
        if tool_name and "search_hotels" not in tool_name and "hotel" not in tool_name:
            continue
        content = getattr(msg, "content", None)
        if isinstance(content, dict):
            batch = _hotels_from_payload(content)
        else:
            batch = _hotels_from_payload(_content_to_str(content))
        if batch:
            found = batch
    return found


def merge_hotel_into_travel_context(
    travel_context: dict[str, Any] | None, hotels: list[dict[str, Any]]
) -> dict[str, Any]:
    ctx = dict(travel_context or {})
    if hotels:
        ctx["hotel_recommendations"] = hotels
    return ctx
