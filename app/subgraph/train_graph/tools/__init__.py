from .get_ticket import get_ticket

# 为 Agent 准备的统一工具列表
TOOL_SET = [
    get_ticket,
]

# 控制 from tools import * 的内容
__all__ = ["get_ticket",  "TOOL_SET"]