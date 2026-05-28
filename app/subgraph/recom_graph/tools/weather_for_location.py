import requests
from langchain.tools import tool


@tool
def weather_for_location(city: str) -> str:
    """获取指定城市未来三天的天气预报（包括日期、天气状况、最高/最低温）"""
    url = f"https://wttr.in/{city}?format=j1"

    try:
        response = requests.get(url)
        # 返回状态码
        response.raise_for_status()
        data = response.json()

        future_weather = data["weather"]
        lines = [f"{city} 未来三天天气："]

        for single_day in future_weather:
            # 获取日期
            date = single_day["date"]  # 格式如 "2024-12-25"
            print(f"日期: {date}")

            # 获取当天的最高和最低气温 (摄氏度)
            max_temp_c = single_day["maxtempC"]
            min_temp_c = single_day["mintempC"]
            # print(f"温度: {max_temp_c}°C / {min_temp_c}°C")

            # 获取当天的天气状况描述
            weather_desc = single_day["hourly"][0]["weatherDesc"][0]["value"]
            # print(f"天气: {weather_desc}")

            # (可选) 获取日出和日落时间
            astronomy_info = single_day["astronomy"][0]
            sunrise = astronomy_info["sunrise"]
            sunset = astronomy_info["sunset"]
            # print(f"日出: {sunrise}, 日落: {sunset}\n")
            lines.append(f"{date}: {weather_desc} {min_temp_c}°C~{max_temp_c}°C")

        return "\n".join(lines)

    except requests.exceptions.RequestException as e:
        return f"错误：查询天气时遇到网络问题-{e}"
    except (KeyError, IndexError) as e:
        return f"错误：解析天气数据失败，可能是城市名无效-{e}"