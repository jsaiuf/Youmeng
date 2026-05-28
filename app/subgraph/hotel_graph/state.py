from typing import Optional, List, Dict, Any, Annotated

from langchain_core.messages import BaseMessage
from langgraph.graph import add_messages
from pydantic import Field, BaseModel, ConfigDict


class HotelState(BaseModel):
    messages: Annotated[list[BaseMessage], add_messages]

    model_config = ConfigDict(extra="ignore")