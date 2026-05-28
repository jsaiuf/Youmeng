from playwright.sync_api import sync_playwright
from pypinyin import lazy_pinyin


def get_ticket(fromStation,toStation,date):
    fromStation_pinyin = "".join(lazy_pinyin(fromStation))
    toStation_pinyin = "".join(lazy_pinyin(toStation))
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome",headless=False)

        context = browser.new_context()

        page = context.new_page()

        page.goto("https://kyfw.12306.cn/otn/leftTicket/init?linktypeid=dc")

        from_input = page.locator("#fromStationText")

        # 输入出发城市
        from_input.click()
        from_input.press_sequentially(fromStation_pinyin)
        page.wait_for_timeout(500)
        from_input.press("Enter")

        # 输入到达城市
        to_input = page.locator("#toStationText")
        to_input.click()

        page.keyboard.type(toStation_pinyin)
        page.wait_for_timeout(500)
        page.keyboard.press("Enter")

        # 输入日期
        page.locator("input#train_date").fill(date)

        page.locator("#query_ticket").click()
        page.wait_for_timeout(500)

        els = page.locator('#queryLeftTable tr[id^="ticket_"]')

        rows = els.count()

        result=[]

        for i in range(rows-1):
            els=page.locator(f"#train_num_{i}")
            cell_texts = [cell.inner_text().strip() for cell in els.all()]
            parts = cell_texts[0].split('\n')
            train_number = parts[0]  # 车次：T182
            departure_station = parts[2]  # 出发站：武昌
            arrival_station = parts[3]  # 到达站：北京丰台
            departure_time = parts[4]  # 出发时间：00:42
            arrival_time = parts[5]
            result.append([train_number, departure_station,arrival_station, departure_time, arrival_time])

        return result




# if __name__ == '__main__':
#     get_ticket(fromStation="武汉",toStation="北京",date="2026-05-20")

