from .book_flight import book_flight
from .search_flights import search_flights

# 为 Agent 准备的统一工具列表
TOOL_SET = [
    book_flight,
    search_flights,
]

# 控制 from tools import * 的内容
__all__ = ["book_flight","search_flights","TOOL_SET"]