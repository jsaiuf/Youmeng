"""从对话消息中解析行程 JSON，供写入 TravelState.final_plan。"""

from __future__ import annotations

import json
import re
from typing import Any

from langchain_core.messages import AIMessage, BaseMessage

from app.schemas.structured_output import ItineraryPlanOutput

PLAN_TYPE = "travel_itinerary"
PLAN_VERSION = "1.0"


def message_content_to_str(content: Any) -> str:
    if content is None:
        return ""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts: list[str] = []
        for block in content:
            if isinstance(block, str):
                parts.append(block)
            elif isinstance(block, dict) and "text" in block:
                parts.append(str(block["text"]))
            else:
                parts.append(str(block))
        return "".join(parts)
    return str(content)


def parse_json_object_from_text(raw: str) -> dict[str, Any] | None:
    text = (raw or "").strip()
    if not text:
        return None

    blocks = re.findall(r"```(?:json)?\s*([\s\S]*?)\s*```", text, re.IGNORECASE)
    candidates: list[str] = blocks if blocks else [text]

    for candidate in reversed(candidates):
        chunk = candidate.strip()
        start, end = chunk.find("{"), chunk.rfind("}")
        if start == -1 or end == -1 or end <= start:
            continue
        try:
            obj = json.loads(chunk[start : end + 1])
        except json.JSONDecodeError:
            continue
        if isinstance(obj, dict):
            return obj
    return None


def _has_days(payload: dict[str, Any]) -> bool:
    days = payload.get("days")
    return isinstance(days, list) and len(days) > 0


def is_itinerary_plan(payload: dict[str, Any]) -> bool:
    if payload.get("plan_type") == PLAN_TYPE and _has_days(payload):
        return True
    return _has_days(payload)


def wrap_itinerary_plan(
    inner: dict[str, Any],
    travel_context: dict[str, Any] | None = None,
) -> dict[str, Any]:
    ctx = dict(travel_context or inner.get("travel_context") or {})
    hotels = inner.get("hotel_recommendations")
    if hotels is None:
        hotels = ctx.pop("hotel_recommendations", None) or []
    if "hotel_recommendations" in ctx:
        ctx = {k: v for k, v in ctx.items() if k != "hotel_recommendations"}

    return {
        "plan_type": PLAN_TYPE,
        "version": inner.get("version") or PLAN_VERSION,
        "title": inner.get("title") or "",
        "summary": inner.get("summary") or "",
        "narrative": inner.get("narrative") or "",
        "travel_context": ctx,
        "hotel_recommendations": hotels if isinstance(hotels, list) else [],
        "days": inner.get("days") or [],
    }


def normalize_final_plan(
    payload: dict[str, Any] | None,
    travel_context: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
    if not payload or not is_itinerary_plan(payload):
        return None
    try:
        if travel_context:
            base = dict(travel_context)
            hotels = base.pop("hotel_recommendations", None)
            payload = dict(payload)
            payload.setdefault("travel_context", {})
            payload["travel_context"] = {
                **base,
                **payload.get("travel_context", {}),
            }
            if hotels and not payload.get("hotel_recommendations"):
                payload["hotel_recommendations"] = hotels
        model = ItineraryPlanOutput.model_validate(payload)
        return model.model_dump(mode="json")
    except Exception:
        if payload.get("plan_type") == PLAN_TYPE:
            merged = dict(payload)
            merged.setdefault("version", PLAN_VERSION)
            merged.setdefault("narrative", "")
            return merged
        return wrap_itinerary_plan(payload, travel_context)


def extract_itinerary_plan_from_messages(
    messages: list[BaseMessage] | None,
    travel_context: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
    for msg in reversed(messages or []):
        if not isinstance(msg, AIMessage):
            continue
        text = message_content_to_str(getattr(msg, "content", None))
        payload = parse_json_object_from_text(text)
        if payload:
            normalized = normalize_final_plan(payload, travel_context)
            if normalized:
                return normalized
    return None
