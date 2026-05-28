import requests
from langchain.tools import tool
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

AMAP_URL = "https://restapi.amap.com/v3/place/text"


@tool
def search_poi(
    city: str,
    keyword: str = "景点",
    types: Optional[str] = None,
    page: int = 1
) -> str:
    """
    使用高德地图 API 获取 POI（景点/餐厅/商圈等）

    参数：
    - city: 城市名（如：北京 / 上海 / 台北）
    - keyword: 搜索关键词（夜市 / 博物馆 / 火锅）
    - types: POI类型编码（可选）
    - page: 页码
    """

    API_KEY = os.getenv("AMAP_KEY")

    try:
        params = {
            "key": API_KEY,
            "city": city,
            "keywords": keyword,
            "offset": 5,
            "page": page,
            "extensions": "all"
        }

        if types:
            params["types"] = types

        response = requests.get(AMAP_URL, params=params, timeout=5)
        response.raise_for_status()
        data = response.json()

        if data.get("status") != "1":
            return f"错误：高德API返回异常 - {data.get('info')}"

        pois = data.get("pois", [])

        if not pois:
            return f"{city} 未找到相关POI（{keyword}）"

        lines = [f"{city} 推荐POI（{keyword}）："]

        for i, poi in enumerate(pois, 1):
            name = poi.get("name", "未知")
            address = poi.get("address", "")
            location = poi.get("location", "")
            tel = poi.get("tel", "暂无")#电话
            rating = poi.get("biz_ext", {}).get("rating", "暂无")      # 评分
            cost = poi.get("biz_ext", {}).get("cost", "暂无")          # 门票/人均价格
            opentime = poi.get("biz_ext", {}).get("opentime_today", "暂无")  # 今日营业时间
            opentime_week = poi.get("biz_ext", {}).get("opentime_week", "")

            lines.append(f"{i}. {name}")
            if address:
                lines.append(f"   📍 {address}")
            if location:
                lines.append(f"   🧭 {location}")
            if tel and tel != "暂无":
                lines.append(f"   📞 {tel}")
            
            # 评分
            if rating and rating != "暂无":
                lines.append(f"   ⭐ 评分: {rating}")
            
            # 价格（门票/人均）
            if cost and cost != "暂无":
                lines.append(f"   💰 参考价格: {cost}元")
            
            # 营业时间
            if opentime and opentime != "暂无":
                lines.append(f"   🕒 今日营业: {opentime}")
            elif opentime_week:
                lines.append(f"   🕒 营业时间: {opentime_week[:100]}...")  # 避免过长

            photos = poi.get("photos") or []
            if photos:
                urls = [
                    p.get("url")
                    for p in photos
                    if isinstance(p, dict) and p.get("url")
                ]
                if urls:
                    lines.append(f"   🖼 图片: {', '.join(urls[:3])}")

            lines.append("")  # 空行分隔

        return "\n".join(lines)

    except requests.exceptions.RequestException as e:
        return f"错误：网络请求失败 - {e}"

    except Exception as e:
        return f"错误：POI解析失败 - {e}"
