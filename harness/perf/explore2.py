import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=3, is_mobile=True, has_touch=True, locale="ru-RU")
        page = await ctx.new_page()
        page.on("console", lambda m: print("CONSOLE", m.type, m.text[:200]))
        page.on("pageerror", lambda e: print("ERR", e))
        await page.goto("http://localhost:8201/")
        await page.wait_for_timeout(3000)
        print(page.url); print((await page.inner_text("body"))[:800])
        await page.screenshot(path="s0.png")
        for lbl in ["Ещё в России","Дальше","С ребёнком","Дальше","Белград","Показать мой маршрут"]:
            await page.get_by_role("button", name=lbl).first.tap(); await page.wait_for_timeout(500)
        await page.wait_for_timeout(1500)
        print(page.url); print((await page.inner_text("body"))[:1500])
        for d,m,y in [("05","01","2027"),("15","06","2030")]:
            await page.get_by_label("День").first.tap(); await page.keyboard.type(d+m+y, delay=120)
            await page.wait_for_timeout(300)
            await page.get_by_role("button", name="Я это сделал").tap(); await page.wait_for_timeout(1500)
            print("----", page.url); print((await page.inner_text("body"))[:400])
        await page.screenshot(path="s2.png", full_page=True)
        await b.close()
asyncio.run(main())
