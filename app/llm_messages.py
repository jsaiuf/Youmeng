"""将 LLM 返回值统一转为 LangChain BaseMessage（避免 MESSAGE_COERCION_FAILURE）。"""

from __future__ import annotations

from typing import Any

from langchain_core.messages import AIMessage, BaseMessage


def ensure_ai_message(response: Any) -> BaseMessage:
    """
    with_structured_output().invoke() 返回 Pydantic 模型，不能直接进 state.messages。
    普通 llm.invoke() 一般已是 AIMessage。
    """
    if response is None:
        return AIMessage(content="")
    if isinstance(response, BaseMessage):
        return response
    if hasattr(response, "model_dump_json"):
        return AIMessage(content=response.model_dump_json(ensure_ascii=False))
    if hasattr(response, "model_dump"):
        import json

        return AIMessage(
            content=json.dumps(response.model_dump(mode="json"), ensure_ascii=False)
        )
    return AIMessage(content=str(response))
