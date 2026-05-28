from pathlib import Path

from playwright.sync_api import sync_playwright
from pypinyin import lazy_pinyin

# 与 save_login / buy_ticket 共用，避免因工作目录不同找不到文件
STATE_PATH = Path(__file__).resolve().parent / "state.json"


def need_login(page):
    el = page.locator("#login_user")

    if el.count() == 0:
        return True

    class_name = el.get_attribute("class") or ""
    return "colorA" not in class_name

def ensure_login(page):
    if not need_login(page):
        return True

    page.locator("#login_user").click()
    page.locator("#toolbar_Div > div.login-panel > div.login-box > ul > li.login-hd-account > a").click()
    page.goto("https://kyfw.12306.cn/otn/leftTicket/init")

def save_login():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome",headless=False)

        context = browser.new_context()

        page = context.new_page()

        page.goto("https://kyfw.12306.cn/otn/leftTicket/init?linktypeid=dc")

        page.locator("#login_user").click()
        page.locator("#toolbar_Div > div.login-panel > div.login-box > ul > li.login-hd-account").click()

        # 真实场景一般是手动扫码，不要用截屏
        # page.locator("#J-qrImg").screenshot()
        # 看看当前 cookie
        page.wait_for_url(
            "**/otn/view/index.html"
        )

        context.storage_state(
            path="state.json"
        )

        print("登录状态已保存")

        browser.close()

def buy_ticket(fromStation,toStation,date,trainID):
    fromStation_pinyin="".join(lazy_pinyin(fromStation))
    toStation_pinyin="".join(lazy_pinyin(toStation))
    save_login()
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=False)
        context = browser.new_context(
            storage_state="state.json"
        )
        page = context.new_page()
        page.goto("https://kyfw.12306.cn/otn/leftTicket/init?linktypeid=dc")
        page.wait_for_timeout(5000)
        # 输入出发城市code
        from_input = page.locator("#fromStationText")

        from_input.click()
        from_input.press_sequentially(fromStation_pinyin)
        page.wait_for_timeout(500)
        from_input.press("Enter")

        #输入到达城市code
        to_input = page.locator("#toStationText")
        to_input.click()

        page.keyboard.type(toStation_pinyin)
        page.wait_for_timeout(500)
        page.keyboard.press("Enter")

        #输入日期
        page.locator("input#train_date").fill(date)

        page.locator("#query_ticket").click()
        page.wait_for_timeout(5000)

        els=page.locator('#queryLeftTable tr[id^="ticket_"]')

        rows=els.count()
        for i in range(rows):
            row=els.nth(i)
            text=row.inner_text()
            if trainID in text:
                btn=row.locator('td[class^="no-br"]')
                print(btn.inner_text())
                btn.click()
                break
        page.wait_for_timeout(10000)
    return {"messages":"Done"}




