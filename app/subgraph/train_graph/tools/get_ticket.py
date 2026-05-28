from langchain.chat_models import init_chat_model
from langchain.agents import create_agent
from langchain_mcp_adapters.client import MultiServerMCPClient
from langchain.tools import tool


from app.configuration import settings

llm=init_chat_model(
    model=settings.model_name,
    model_provider=settings.model_provider,
    api_key=settings.openrouter_api_key,
)

@tool
async def get_ticket(from_station:str,to_station:str,date:str):
    """创建模型获取票务信息"""
    client = MultiServerMCPClient(
        {
            "12306-mcp": {
                "url": "https://mcp.api-inference.modelscope.net/24e15797a6c740/mcp",
                "transport": "streamable_http",
            }
        }
    )

    tools = await client.get_tools()
    agent = create_agent(
        model=llm,
        tools=tools,
    )

    ticket_response = await agent.ainvoke(
        {"messages": [{"role": "user", "content": f"帮我查询{date}的{from_station}到{to_station}的车票"}]}
    )
    return ticket_response["messages"][-1].content