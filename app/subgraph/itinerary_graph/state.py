from typing import Annotated, Any, Dict, List, Optional

from langchain_core.messages import BaseMessage
from langgraph.graph import add_messages
from pydantic import BaseModel, ConfigDict, Field


class ItineraryState(BaseModel):
    """行程子图状态：与父图 TravelState 对齐的字段会由 LangGraph 自动合并。"""

    messages: Annotated[list[BaseMessage], add_messages]
    travel_context: Dict[str, Any] = Field(default_factory=dict)
    final_plan: Optional[Dict[str, Any]] = None

    model_config = ConfigDict(extra="ignore")
