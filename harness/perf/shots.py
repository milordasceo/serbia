"""Screenshots of every screen in scenario 1 (390x844 @3x, ru-RU, mobile) + pixel diff vs a reference set.
usage: python3 shots.py URL OUTDIR [REFDIR]   -> prints per-screen diff % (0.0 = identical)"""
import asyncio, sys, os
from playwright.async_api import async_playwright
async def main(url, out, ref):
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 393, "height": 886}, device_scale_factor=2.75, is_mobile=True, has_touch=True, locale="ru-RU")
        page = await ctx.new_page(); await page.goto(url); await page.get_by_role("button", name="Ещё в России", exact=True).wait_for()
        await page.add_style_tag(content="*{caret-color:transparent!important}")
        async def shot(n, full=False):
            await page.wait_for_timeout(700); await page.screenshot(path=f"{out}/{n}.png", full_page=full)
        btn = lambda n: page.get_by_role("button", name=n, exact=True).first
        await shot("01_q1_empty"); await btn("Ещё в России").tap(); await shot("02_q1_picked")
        # pressed state of primary button (press feedback)
        box = await btn("Дальше").bounding_box()
        await page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2); await page.mouse.down(); await shot("03_q1_next_pressed"); await page.mouse.up()
        await page.wait_for_timeout(300)
        if await page.get_by_role("button", name="С ребёнком", exact=True).count() == 0: await btn("Дальше").tap()
        await btn("С ребёнком").tap(); await shot("04_q2_picked"); await btn("Дальше").tap()
        await btn("Белград").tap(); await shot("05_q3_picked"); await btn("Показать мой маршрут").tap()
        await page.get_by_text("Дата вылета", exact=True).first.wait_for(); await shot("06_home_depart", True)
        await page.get_by_label("День", exact=True).first.tap(); await page.keyboard.type("05012027", delay=50); await page.locator("input").first.blur(); await shot("07_home_depart_filled", True)
        await btn("Я это сделал").tap(); await page.get_by_text("Срок заграна", exact=True).first.wait_for(); await shot("08_home_passport", True)
        await page.get_by_label("День", exact=True).first.tap(); await page.keyboard.type("15062030", delay=50); await page.locator("input").first.blur()
        await btn("Я это сделал").tap(); await page.get_by_text("Папка оригиналов", exact=True).first.wait_for(); await shot("09_home_next_task", True)
        await b.close()
    if ref:
        from PIL import Image, ImageChops
        for f in sorted(os.listdir(out)):
            if not f.endswith(".png") or f.startswith("diff_"): continue
            a = Image.open(f"{ref}/{f}").convert("RGB"); c = Image.open(f"{out}/{f}").convert("RGB")
            if a.size != c.size: print(f"{f}: SIZE DIFF {a.size} vs {c.size}"); continue
            d = ImageChops.difference(a, c); bbox = d.getbbox()
            n = sum(1 for px in d.getdata() if px != (0, 0, 0)) if bbox else 0
            print(f"{f}: {100 * n / (a.size[0] * a.size[1]):.3f}% pixels differ" + (f" bbox={bbox}" if bbox else ""))
            if bbox: d.point(lambda v: 255 if v else 0).save(f"{out}/diff_{f}")
asyncio.run(main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None))
