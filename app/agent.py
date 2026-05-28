import json
import re
from typing import Any, Dict, List

from langchain.chat_models import init_chat_model
from langchain_core.messages import HumanMessage
from langgraph.graph import END, START, StateGraph

from app.configuration import settings
from app.context_bridge import (
    extract_hotel_recommendations_from_messages,
    merge_hotel_into_travel_context,
)
from app.agent_output import (
    append_subagent_output_record,
    debug_parse_failure_hint,
    parse_flat_output_for_agent,
)
from app.schemas.structured_output import ItineraryPlanOutput
from app.plan_export import extract_itinerary_plan_from_messages
from app.head_prompt import HEAD_AGENT_PROMPT
from app.llm_messages import ensure_ai_message
from app.state import AgentRunOutput, SubTask, TravelState
from app.subgraph.hotel_graph.graph import hotel_agent
from app.subgraph.itinerary_graph.graph import itinerary_agent
from app.subgraph.train_graph.graph import train_agent
from app.subgraph.flight_graph.graph import flight_agent

llm = init_chat_model(
    model=settings.model_name,
    model_provider=settings.model_provider,
    api_key=settings.openrouter_api_key,
    temperature=settings.temperature,
)


def _message_content_to_str(content: Any) -> str:
    if content is None:
        return ""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts: List[str] = []
        for block in content:
            if isinstance(block, str):
                parts.append(block)
            elif isinstance(block, dict) and "text" in block:
                parts.append(str(block["text"]))
            else:
                parts.append(str(block))
        return "".join(parts)
    return str(content)


def _parse_head_json_from_llm(raw: str) -> Dict[str, Any]:
    text = raw.strip()
    fence = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text, re.IGNORECASE)
    if fence:
        text = fence.group(1).strip()
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError("未找到 JSON 对象")
    return json.loads(text[start : end + 1])


def _normalize_subtask_from_head(t: Dict[str, Any]) -> Dict[str, Any]:
    agent = t.get("agent") or t.get("assigned_agent") or ""
    deps = t.get("dependencies") if isinstance(t.get("dependencies"), list) else []
    return {
        "task_id": str(t.get("task_id", "")),
        "description": str(t.get("description", "")),
        "agent": str(agent),
        "status": str(t.get("status", "pending")),
        "result": t.get("result"),
        "dependencies": [str(x) for x in deps],
        "input_params": dict(t.get("input_params") or {}),
    }


def _agent_matches_route(agent: str, route_hint: str) -> bool:
    agent_l = agent.lower().replace(" ", "")
    hint_l = route_hint.lower().replace(" ", "")
    if "train" in hint_l:
        return "train" in agent_l
    if "hotel" in hint_l:
        return "hotel" in agent_l
    if "itin" in hint_l:
        return "itin" in agent_l
    if "flight" in hint_l:
        return "flight" in agent_l
    return agent_l in hint_l or hint_l in agent_l


def _agent_to_graph_node(agent: str) -> str:
    agent_l = agent.lower().replace(" ", "")
    if "train" in agent_l:
        return "train_agent"
    if "hotel" in agent_l:
        return "hotel_agent"
    if "itin" in agent_l:
        return "itinerary_agent"
    if "flight" in agent_l:
        return "flight_agent"
    return "END"


def _completed_task_ids(subtasks: List[Dict[str, Any]]) -> set[str]:
    return {
        str(t["task_id"])
        for t in subtasks
        if t.get("status") in ("completed", "failed") and t.get("task_id")
    }


def _pick_next_pending_subtask(subtasks: List[Dict[str, Any]]) -> Dict[str, Any] | None:
    done = _completed_task_ids(subtasks)
    for task in subtasks:
        if task.get("status") not in (None, "pending"):
            continue
        deps = task.get("dependencies") or []
        if all(str(d) in done for d in deps):
            return task
    return None


def _resolve_task_for_step(
    subtasks: List[Dict[str, Any]], next_step: str
) -> Dict[str, Any] | None:
    for task in subtasks:
        if task.get("status") != "pending":
            continue
        agent = str(task.get("agent") or "")
        if _agent_matches_route(agent, next_step):
            return task
    return _pick_next_pending_subtask(subtasks)


def _mark_task_status(
    subtasks: List[Dict[str, Any]], task_id: str | None, status: str
) -> List[Dict[str, Any]]:
    if not task_id:
        return subtasks
    updated: List[Dict[str, Any]] = []
    for task in subtasks:
        row = dict(task)
        if str(row.get("task_id")) == str(task_id):
            row["status"] = status
        updated.append(row)
    return updated


def _agent_name_for_task_id(
    subtasks: List[Dict[str, Any]], task_id: str | None
) -> str:
    if not task_id:
        return ""
    for task in subtasks:
        if str(task.get("task_id")) == str(task_id):
            return str(task.get("agent") or "")
    return ""


def _format_recent_messages_for_head(
    messages: list[Any], limit: int = 12
) -> str:
    """供 Head 阅读多轮对话（避免只看最后一句导致丢失行程）。"""
    lines: List[str] = []
    for msg in (messages or [])[-limit:]:
        role = getattr(msg, "type", None) or ""
        if not role and isinstance(msg, HumanMessage):
            role = "human"
        elif not role:
            role = "ai"
        text = _message_content_to_str(getattr(msg, "content", None))
        if not text.strip():
            continue
        if len(text) > 2500:
            text = text[:2500] + "\n…(已截断)"
        lines.append(f"[{role}]\n{text}")
    return "\n\n---\n\n".join(lines) if lines else "（无）"


def _is_follow_up_turn(state: TravelState) -> bool:
    """
    是否为用户在已有行程基础上的追问（如「第1天顺路餐厅」）。
    此类请求应跳过 Head 重规划，直接进入 itinerary，并依赖 messages + final_plan。
    """
    msgs = state.messages or []
    if len(msgs) < 2:
        return False
    if not isinstance(msgs[-1], HumanMessage):
        return False
    if state.final_plan and isinstance(state.final_plan, dict):
        if state.final_plan.get("days"):
            return True
    prior_plan = extract_itinerary_plan_from_messages(
        msgs[:-1], state.travel_context
    )
    return prior_plan is not None


def route_start(state: TravelState) -> str:
    if _is_follow_up_turn(state):
        return "itinerary_agent"
    return "head_model"


def _set_task_result(
    subtasks: List[Dict[str, Any]], task_id: str | None, result: Dict[str, Any]
) -> List[Dict[str, Any]]:
    if not task_id:
        return subtasks
    updated: List[Dict[str, Any]] = []
    for task in subtasks:
        row = dict(task)
        if str(row.get("task_id")) == str(task_id):
            prev = row.get("result")
            merged = dict(prev) if isinstance(prev, dict) else {}
            merged.update(result)
            row["result"] = merged
        updated.append(row)
    return updated


def _try_itinerary_flat_from_messages(state: TravelState) -> Dict[str, Any] | None:
    """与 final_plan 相同来源，返回 ItineraryPlanOutput 扁平 JSON。"""
    plan_dict = extract_itinerary_plan_from_messages(
        state.messages, state.travel_context
    )
    if not plan_dict:
        return None
    try:
        return ItineraryPlanOutput.model_validate(plan_dict).model_dump(mode="json")
    except Exception:
        return None


def _apply_subagent_output(
    state: TravelState,
    *,
    finished_task_id: str | None,
    finished_agent: str,
) -> Dict[str, Any]:
    """从子图 AI 回复解析扁平 JSON，写入 last_subagent_output / subagent_outputs。"""
    agent_hint = finished_agent.strip() or "itinerary_agent"
    flat = parse_flat_output_for_agent(state.messages, agent_hint)
    if not flat:
        flat = _try_itinerary_flat_from_messages(state)
        if flat and settings.debug:
            print("[agent_output] itinerary 由 final_plan 解析路径补全")
    if not flat:
        if settings.debug:
            print(
                f"[agent_output] 解析失败 agent={finished_agent!r} "
                f"task_id={finished_task_id!r}\n"
                + debug_parse_failure_hint(finished_agent, state.messages)
            )
        return {}
    if settings.debug:
        print(
            f"\n[agent_output] 子图扁平输出 "
            f"(agent={finished_agent!r}, task_id={finished_task_id!r}):\n"
            + json.dumps(flat, ensure_ascii=False, indent=2)
            + "\n"
        )
    return {
        "last_subagent_output": flat,
        "subagent_outputs": append_subagent_output_record(
            state.subagent_outputs,
            task_id=finished_task_id,
            agent_name=finished_agent or agent_hint,
            output=flat,
        ),
    }


def head_model(state: TravelState) -> TravelState:
    context_str = json.dumps(
        dict(state.travel_context or {}),
        ensure_ascii=False,
        indent=2,
        default=str,
    )

    msgs = state.messages
    last = msgs[-1] if msgs else None
    last_message = _message_content_to_str(getattr(last, "content", last) if last else "")
    history_str = _format_recent_messages_for_head(msgs)
    final_plan_str = ""
    if state.final_plan:
        final_plan_str = json.dumps(
            state.final_plan, ensure_ascii=False, indent=2, default=str
        )

    input_messages = [
        ("system", HEAD_AGENT_PROMPT),
        (
            "user",
            f"""
当前已知信息（travel_context）：
{context_str}

已有行程规划（final_plan，若为空表示尚未生成）：
{final_plan_str or "（无）"}

近期对话记录：
{history_str}

用户最新需求：{last_message}

请分析并严格按照指定的JSON格式输出。
若用户是在已有行程上追问（改景点、加餐厅、调整第N天），next_step 填 itinerary_agent，
subtasks 可只列一条针对追问的任务，不要清空已有行程上下文。
""",
        ),
    ]

    response = ensure_ai_message(llm.invoke(input_messages))
    raw_text = _message_content_to_str(response.content)

    try:
        result: Dict[str, Any] = _parse_head_json_from_llm(raw_text)
    except Exception as e:
        if settings.debug:
            print(f"[head_model] JSON 解析失败: {e}; 原始前 400 字: {raw_text[:400]!r}")
        result = {
            "thought": "解析失败",
            "updated_context": {},
            "subtasks": [],
            "next_step": "END",
        }

    travel_context = dict(state.travel_context or {})
    travel_context.update(result.get("updated_context") or {})

    new_subtasks: List[Dict[str, Any]] = []
    for t in result.get("subtasks") or []:
        if not isinstance(t, dict):
            continue
        try:
            normalized = _normalize_subtask_from_head(t)
            new_subtasks.append(SubTask(**normalized).model_dump(mode="json"))
        except Exception as e:
            if settings.debug:
                print(f"[head_model] SubTask 解析失败: {e}, 数据: {t}")

    # 追问场景：Head 若未返回 subtasks，保留上一轮任务列表
    if not new_subtasks and state.subtasks:
        new_subtasks = list(state.subtasks)

    next_step = str(result.get("next_step") or "END").strip()
    current_task = _resolve_task_for_step(new_subtasks, next_step)
    current_task_id = str(current_task["task_id"]) if current_task else None
    if current_task_id:
        new_subtasks = _mark_task_status(new_subtasks, current_task_id, "in_progress")

    update: Dict[str, Any] = {
        "travel_context": travel_context,
        "subtasks": new_subtasks,
        "current_plan_summary": result.get("thought"),
        "overall_plan": result.get("execution_plan"),
        "next_step": next_step,
        "current_task_id": current_task_id,
        "messages": [response],
    }
    # 保留已有 final_plan，除非本轮 itinerary 之后会覆盖
    if state.final_plan and "itin" not in str(next_step).lower():
        update["final_plan"] = state.final_plan

    return state.model_copy(update=update)


def advance_subtasks(state: TravelState) -> TravelState:
    """子图执行完毕后：标记当前任务完成，按 subtasks 顺序选取下一项（不再调用 LLM 重规划）。"""
    finished_task_id = state.current_task_id
    finished_agent = _agent_name_for_task_id(
        list(state.subtasks or []), finished_task_id
    )

    subtasks = _mark_task_status(
        list(state.subtasks or []),
        finished_task_id,
        "completed",
    )

    travel_context = dict(state.travel_context or {})

    # START 直连子图（追问）时无 current_task_id，勿再调度队列里未完成的旧任务
    if not finished_task_id and not finished_agent:
        output_update = _apply_subagent_output(
            state,
            finished_task_id=None,
            finished_agent="itinerary_agent",
        )
        final_plan = state.final_plan
        parsed = extract_itinerary_plan_from_messages(
            state.messages, state.travel_context
        )
        if parsed:
            final_plan = parsed
        return state.model_copy(
            update={
                "subtasks": subtasks,
                "travel_context": travel_context,
                "final_plan": final_plan,
                "next_step": "END",
                "current_task_id": None,
                **output_update,
            }
        )

    output_update = _apply_subagent_output(
        state,
        finished_task_id=finished_task_id,
        finished_agent=finished_agent,
    )
    if output_update.get("last_subagent_output"):
        subtasks = _set_task_result(
            subtasks,
            finished_task_id,
            {"output": output_update["last_subagent_output"]},
        )

    if "hotel" in finished_agent.lower():
        hotels = extract_hotel_recommendations_from_messages(state.messages)
        if hotels:
            travel_context = merge_hotel_into_travel_context(travel_context, hotels)
            subtasks = _set_task_result(
                subtasks,
                finished_task_id,
                {"hotel_recommendations": hotels},
            )

    final_plan = state.final_plan
    if "itin" in finished_agent.lower():
        parsed = extract_itinerary_plan_from_messages(
            state.messages, state.travel_context
        )
        if parsed:
            final_plan = parsed
            subtasks = _set_task_result(
                subtasks,
                finished_task_id,
                {"final_plan": final_plan},
            )

    next_task = _pick_next_pending_subtask(subtasks)
    if not next_task:
        if final_plan is None:
            parsed = extract_itinerary_plan_from_messages(
                state.messages, travel_context
            )
            if parsed:
                final_plan = parsed
        return state.model_copy(
            update={
                "subtasks": subtasks,
                "travel_context": travel_context,
                "final_plan": final_plan,
                "next_step": "END",
                "current_task_id": None,
                **output_update,
            }
        )

    next_step = _agent_to_graph_node(str(next_task.get("agent") or ""))
    next_task_id = str(next_task["task_id"])
    subtasks = _mark_task_status(subtasks, next_task_id, "in_progress")

    return state.model_copy(
        update={
            "subtasks": subtasks,
            "travel_context": travel_context,
            "final_plan": final_plan,
            "next_step": next_step,
            "current_task_id": next_task_id,
            **output_update,
        }
    )


def finalize_plan(state: TravelState) -> TravelState:
    """图结束前：补全 final_plan / last_subagent_output。"""
    update: Dict[str, Any] = {}

    if not state.final_plan:
        parsed = extract_itinerary_plan_from_messages(
            state.messages, state.travel_context
        )
        if parsed:
            update["final_plan"] = parsed

    if not state.last_subagent_output:
        flat = parse_flat_output_for_agent(state.messages, "itinerary_agent")
        if not flat:
            flat = _try_itinerary_flat_from_messages(state)
        if not flat and state.subtasks:
            for task in reversed(state.subtasks):
                if task.get("status") != "completed":
                    continue
                agent_name = str(task.get("agent") or "")
                flat = parse_flat_output_for_agent(state.messages, agent_name)
                if flat:
                    break
        if flat:
            update["last_subagent_output"] = flat

    if not update:
        return state
    return state.model_copy(update=update)


def route_after_head(state: TravelState) -> str:
    raw = getattr(state, "next_step", None)
    if not raw or str(raw).upper() == "END":
        print("→ routing to END")
        return END
    lowered = str(raw).lower().replace(" ", "")
    if "train"in lowered:
        return "train_agent"
    elif "itin" in lowered:
        return "itinerary_agent"
    elif "hotel" in lowered:
        return "hotel_agent"
    elif "flight" in lowered:
        return "flight_agent"
    return END


def route_after_advance(state: TravelState) -> str:
    """advance_subtasks 之后：直接进下一个子图，全部完成则结束。"""
    raw = getattr(state, "next_step", None)
    if not raw or str(raw).upper() == "END":
        return END
    return route_after_head(state)


agent_builder = StateGraph(TravelState, output_schema=AgentRunOutput)
agent_builder.add_node("head_model", head_model)
agent_builder.add_node("advance_subtasks", advance_subtasks)
agent_builder.add_node("finalize_plan", finalize_plan)
agent_builder.add_node("train_agent",train_agent)
agent_builder.add_node("hotel_agent",hotel_agent)
agent_builder.add_node("itinerary_agent", itinerary_agent)
agent_builder.add_node("flight_agent", flight_agent)


agent_builder.add_conditional_edges(
    START,
    route_start,
    {
        "head_model": "head_model",
        "itinerary_agent": "itinerary_agent",
    },
)
agent_builder.add_conditional_edges(
    "head_model",
    route_after_head,
    {"train_agent":"train_agent",
     "hotel_agent":"hotel_agent",
     "itinerary_agent":"itinerary_agent",
     "flight_agent": "flight_agent",
     END: "finalize_plan"},
)

# 子 agent 执行完后由代码推进任务队列，避免再次进入 head_model 重规划
agent_builder.add_edge("train_agent", "advance_subtasks")
agent_builder.add_edge("hotel_agent", "advance_subtasks")
agent_builder.add_edge("itinerary_agent", "advance_subtasks")
agent_builder.add_edge("flight_agent", "advance_subtasks")
agent_builder.add_conditional_edges(
    "advance_subtasks",
    route_after_advance,
    {
        "train_agent": "train_agent",
        "hotel_agent": "hotel_agent",
        "itinerary_agent": "itinerary_agent",
        "flight_agent": "flight_agent",
        END: "finalize_plan",
    },
)

agent_builder.add_edge("finalize_plan", END)

agent = agent_builder.compile()
