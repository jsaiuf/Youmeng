"""子图 LLM 回复 → 各子图扁平结构化 JSON（写入 TravelState）。"""

from __future__ import annotations

from typing import Any, Literal

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage

from app.plan_export import message_content_to_str
from app.schemas.structured_output import parse_subagent_flat_output

SubAgentKind = Literal["hotel", "itinerary", "train", "flight"]


def subagent_kind_from_agent_name(agent: str) -> SubAgentKind | None:
    agent_l = (agent or "").lower().replace(" ", "")
    if "hotel" in agent_l:
        return "hotel"
    if "itin" in agent_l:
        return "itinerary"
    if "train" in agent_l:
        return "train"
    if "flight" in agent_l:
        return "flight"
    return None


def _ai_has_tool_calls(msg: AIMessage) -> bool:
    tool_calls = getattr(msg, "tool_calls", None) or []
    return bool(tool_calls)


def _messages_since_last_human(messages: list[BaseMessage]) -> list[BaseMessage]:
    last_human_idx = -1
    for i, msg in enumerate(messages):
        if isinstance(msg, HumanMessage):
            last_human_idx = i
    if last_human_idx < 0:
        return messages
    return messages[last_human_idx + 1 :]


def iter_subagent_ai_texts(messages: list[BaseMessage] | None) -> list[str]:
    """本轮用户输入之后、不含 tool_calls 的 AI 正文（新→旧）。"""
    scope = _messages_since_last_human(list(messages or []))
    texts: list[str] = []
    for msg in reversed(scope):
        if not isinstance(msg, AIMessage):
            continue
        if _ai_has_tool_calls(msg):
            continue
        text = message_content_to_str(getattr(msg, "content", None)).strip()
        if text:
            texts.append(text)
    return texts


def extract_last_ai_message_text(messages: list[BaseMessage] | None) -> str:
    texts = iter_subagent_ai_texts(messages)
    return texts[0] if texts else ""


def parse_flat_output_from_text(
    text: str, kind: SubAgentKind
) -> dict[str, Any] | None:
    return parse_subagent_flat_output(text, kind)


def parse_flat_output_for_agent(
    messages: list[BaseMessage] | None,
    agent_name: str,
) -> dict[str, Any] | None:
    kind = subagent_kind_from_agent_name(agent_name)
    candidates = iter_subagent_ai_texts(messages)
    if not candidates:
        return None
    if kind:
        for text in candidates:
            flat = parse_flat_output_from_text(text, kind)
            if flat:
                return flat
        return None
    for text in candidates:
        for try_kind in ("itinerary", "hotel", "train", "flight"):
            flat = parse_flat_output_from_text(text, try_kind)
            if flat:
                return flat
    return None


def debug_parse_failure_hint(agent_name: str, messages: list[BaseMessage] | None) -> str:
    kind = subagent_kind_from_agent_name(agent_name) or "?"
    candidates = iter_subagent_ai_texts(messages)
    if not candidates:
        return "本轮用户消息后未找到带正文的 AI 回复（可能子图未输出最终 JSON）。"
    preview = candidates[0][:400].replace("\n", "\\n")
    extra = ""
    if kind == "itinerary" and '"days"' not in candidates[0]:
        extra = "；正文里缺少 days 数组（须输出 ItineraryPlanOutput）。"
    elif kind == "hotel" and '"message"' not in candidates[0]:
        extra = "；正文里缺少 message 字段（须输出 HotelAgentOutput）。"
    elif kind == "flight" and '"message"' not in candidates[0]:
        extra = "；正文里缺少 message 字段（须输出 FlightAgentOutput：data + message）。"
    return f"最近候选 AI 正文前 400 字: {preview!r}{extra}"


def append_subagent_output_record(
    records: list[dict[str, Any]] | None,
    *,
    task_id: str | None,
    agent_name: str,
    output: dict[str, Any],
) -> list[dict[str, Any]]:
    return list(records or []) + [
        {
            "task_id": task_id,
            "agent": agent_name,
            "output": output,
        }
    ]
