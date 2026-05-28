from typing import List, Annotated,Optional,Dict,Any

from langchain_core.messages import BaseMessage
from pydantic import BaseModel, Field
from langgraph.graph.message import add_messages

class TrainState(BaseModel):
    #messages对话消息历史
    messages: Annotated[List[BaseMessage], add_messages]

    #票务日期
    data:str=Field(default="",description="车票日期")

    #from_station
    from_station_code:str=Field(default="",description="出发站")

    # to_station
    to_station_code:str=Field(default="",description="到达站")

    #错误
    error:str=Field(default="",description="错误信息")
