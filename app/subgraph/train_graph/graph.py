from langchain.chat_models import init_chat_model
from langchain_core.messages import SystemMessage
from langgraph.constants import START, END
from langgraph.graph import StateGraph
from langgraph.prebuilt import ToolNode

from app.configuration import settings
from app.llm_messages import ensure_ai_message
from app.subgraph.train_graph.prompts import train_prompt
from app.subgraph.train_graph.state import TrainState
from app.subgraph.train_graph.tools import TOOL_SET

llm=init_chat_model(
    model=settings.model_name,
    model_provider=settings.model_provider,
    temperature=settings.temperature,
    api_key=settings.openrouter_api_key,
)

tools_node=ToolNode(TOOL_SET)

def call_model(state: TrainState):
    """调用 LLM 节点。"""
    llm_with_tools = llm.bind_tools(TOOL_SET)
    msgs = list(state.messages)
    messages = [SystemMessage(content=train_prompt)] + list(msgs)
    response = ensure_ai_message(llm_with_tools.invoke(messages))
    return {"messages": [response]}

def route_after_model(state: TrainState):
    """如果模型触发工具调用则进入 tools，否则结束。"""
    msgs = state.messages
    if not msgs:
        return END
    last = msgs[-1]
    tool_calls = getattr(last, "tool_calls", None)
    return "tools_node" if tool_calls else END


train_agent_builder=StateGraph(TrainState)
train_agent_builder.add_node("call_model",call_model)
train_agent_builder.add_node("tools_node",tools_node)

train_agent_builder.add_edge(START,"call_model")
train_agent_builder.add_conditional_edges("call_model", route_after_model,
                                          {"tools_node": "tools_node", END: END},)
train_agent_builder.add_edge("tools_node","call_model")



train_agent=train_agent_builder.compile()