from .book_hotel import book_hotel
from .search_hotels import search_hotels

# 为 Agent 准备的统一工具列表
TOOL_SET = [
    book_hotel,
    search_hotels,
]

# 控制 from tools import * 的内容
__all__ = ["book_hotel","search_hotels","TOOL_SET"]