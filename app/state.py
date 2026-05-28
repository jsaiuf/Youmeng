from typing import Optional, List, Annotated, Dict, Any

from langchain_core.messages import BaseMessage
from langgraph.graph import add_messages
from pydantic import Field, BaseModel, ConfigDict


class SubTask(BaseModel):
    task_id: str=Field(..., description="任务唯一ID")
    description: str=Field(..., description="任务描述")
    agent: str=Field(..., description="子agent名称")  # "flight_agent", "hotel_agent", "itinerary_agent" 等
    status: str = "pending"  # pending / in_progress / completed / failed
    result: Optional[Dict[str, Any]] = None
    dependencies: List[str] = Field(default_factory=list)  # 如果有任务依赖
    input_params: Dict[str, Any] = Field(default_factory=dict)

    model_config = ConfigDict(arbitrary_types_allowed=True)  # 增加这行保险

class TravelState(BaseModel):
    # 1. 原始输入和对话历史
    messages: Annotated[list[BaseMessage], add_messages]  # 用户消息 + 所有Agent回复

    # 2. Head Agent的全局规划
    user_query: str=Field(default="")
    travel_context: Dict[str, Any] = Field(default_factory=dict)  # 共享的旅游信息（持续更新）
    overall_plan: Optional[str]=Field(default=None) # Head Agent拆解后的整体方案描述

    # 关键修改：这里存 dict，而不是 SubTask 对象
    subtasks: List[Dict[str, Any]] = Field(default_factory=list)

    # 3. 旅游规划专属的共享上下文（原写法 { "a", "b" } 是 set，不是 dict，且易引发序列化问题）

    current_plan_summary:Optional[str]=Field(default=None) #head agent 对整体方案的理解

    # Head 节点输出后由条件边读取，决定下一个子图（如 recom_agent）
    next_step: str = Field(default="END")

    # 当前正在执行的子任务 ID（子图返回后用于标记完成并选取下一项）
    current_task_id: Optional[str] = Field(default=None)

    # 4. 最终输出
    final_plan: Optional[Dict[str, Any]] = Field(default=None)  # 完整的行程建议

    # 子图 LLM 扁平结构化输出（HotelAgentOutput / ItineraryPlanOutput / TrainAgentOutput）
    last_subagent_output: Optional[Dict[str, Any]] = Field(
        default=None,
        description="最近一次子图解析后的扁平 JSON（含 plan_type/data/days 等，依子图而定）",
    )
    subagent_outputs: List[Dict[str, Any]] = Field(
        default_factory=list,
        description="各子任务完成时的记录：{task_id, agent, output}",
    )

    # 关键修复：增加 model_config
    model_config = ConfigDict(
        arbitrary_types_allowed=True,
        extra='allow'  # 允许额外字段，增加容错
    )


class AgentRunOutput(BaseModel):
    """
    图运行结束后对外返回的唯一结构（Java / Runs API 的 values）。
    完整对话与规划仍保存在 TravelState checkpoint（messages 等），但不作为 run 输出字段。
    """

    last_subagent_output: Optional[Dict[str, Any]] = Field(
        default=None,
        description="最近一次子图结构化 JSON（Hotel / Itinerary / Train / Flight）",
    )

    model_config = ConfigDict(arbitrary_types_allowed=True)