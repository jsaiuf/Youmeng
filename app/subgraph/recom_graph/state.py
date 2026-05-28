from typing import Optional, List, Dict, Any, Annotated

from langchain_core.messages import BaseMessage
from langgraph.graph import add_messages
from pydantic import Field, BaseModel, ConfigDict


class RecomState(BaseModel):
    messages: Annotated[list[BaseMessage], add_messages]
    city:str=Field(default="",description="城市名称")
    date:str=Field(default="",description="今天日期")
    result: Dict[str, Any] =Field(default_factory=dict)

    model_config = ConfigDict(extra="ignore")
