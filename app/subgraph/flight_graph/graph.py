from langchain.chat_models import init_chat_model
from langchain_core.messages import SystemMessage
from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode

from app.configuration import settings
from app.llm_messages import ensure_ai_message
from app.subgraph.flight_graph.flight_prompt import build_flight_system_prompt
from app.subgraph.flight_graph.state import FlightState
from app.subgraph.flight_graph.tools import TOOL_SET

llm = init_chat_model(
    model=settings.model_name,
    model_provider=settings.model_provider,
    temperature=settings.temperature,
    api_key=settings.openrouter_api_key
)

def call_model(state: FlightState) -> dict:
    """子图的 LLM 调用节点"""
    llm_with_tools = llm.bind_tools(TOOL_SET)
    msgs = [m for m in state.messages if m is not None]
    messages = [SystemMessage(content=build_flight_system_prompt())] + msgs
    response = ensure_ai_message(llm_with_tools.invoke(messages))
    return {"messages": [response]}

def route_after_model(state: FlightState):
    """如果模型触发工具调用则进入 tools，否则结束。"""
    msgs = state.messages
    if not msgs:
        return END
    last = msgs[-1]
    tool_calls = getattr(last, "tool_calls", None)
    return "tools_node" if tool_calls else END

tools_node=ToolNode(TOOL_SET)


flight_agent_builder=StateGraph(FlightState)
flight_agent_builder.add_node("call_model",call_model)
flight_agent_builder.add_node("tools_node",tools_node)

flight_agent_builder.add_edge(START,"call_model")
flight_agent_builder.add_conditional_edges("call_model", route_after_model,
                                          {"tools_node": "tools_node", END: END},)
flight_agent_builder.add_edge("tools_node","call_model")
flight_agent=flight_agent_builder.compile()
