# recom_graph/tools/__init__.py
from .weather_for_location import weather_for_location

# 为 Agent 准备的统一工具列表
TOOL_SET = [
    weather_for_location,
]

# 控制 from tools import * 的内容
__all__ = ["weather_for_location",  "TOOL_SET"]