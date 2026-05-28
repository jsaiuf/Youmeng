import json

from langchain.chat_models import init_chat_model
from langchain_core.messages import SystemMessage
from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode

from app.configuration import settings
from app.llm_messages import ensure_ai_message
from app.subgraph.itinerary_graph.state import ItineraryState
from app.subgraph.itinerary_graph.tools import TOOL_SET
from app.subgraph.itinerary_graph.itinerary_prompt import ITINERARY_PROMPT

llm = init_chat_model(
    model=settings.model_name,
    model_provider=settings.model_provider,
    temperature=settings.temperature,
    api_key=settings.openrouter_api_key,
)

def _build_itinerary_system_prompt(state: ItineraryState) -> str:
    parts = [ITINERARY_PROMPT]
    ctx = state.travel_context or {}
    if ctx:
        parts.append(
            "\n\n## travel_context\n```json\n"
            + json.dumps(ctx, ensure_ascii=False, indent=2, default=str)
            + "\n```"
        )
    if state.final_plan:
        parts.append(
            "\n\n## 已有行程（追问时必须在此基础上修改/补充，不要当作全新规划）\n```json\n"
            + json.dumps(state.final_plan, ensure_ascii=False, indent=2, default=str)
            + "\n```"
        )
    return "".join(parts)


def call_model(state: ItineraryState) -> dict:
    """LLM 节点（支持 tool calling）"""
    llm_with_tools = llm.bind_tools(TOOL_SET)

    msgs = [m for m in state.messages if m is not None]
    messages = [SystemMessage(content=_build_itinerary_system_prompt(state))] + msgs

    response = ensure_ai_message(llm_with_tools.invoke(messages))

    return {"messages": [response]}

def route_after_model(state: ItineraryState):
    """判断是否调用工具"""
    msgs = state.messages
    if not msgs:
        return END

    last = msgs[-1]
    tool_calls = getattr(last, "tool_calls", None)

    return "tools_node" if tool_calls else END

tools_node = ToolNode(TOOL_SET)

itinerary_agent_builder = StateGraph(ItineraryState)

itinerary_agent_builder.add_node("call_model", call_model)
itinerary_agent_builder.add_node("tools_node", tools_node)

itinerary_agent_builder.add_edge(START, "call_model")

itinerary_agent_builder.add_conditional_edges(
    "call_model",
    route_after_model,
    {
        "tools_node": "tools_node",
        END: END,
    },
)

itinerary_agent_builder.add_edge("tools_node", "call_model")

itinerary_agent = itinerary_agent_builder.compile()