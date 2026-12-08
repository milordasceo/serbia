"""Startup-only ABAB: cold load (cache off, CPU 4x, 393x886@2.75) until Q1 options are painted. usage: startup.py OUTDIR BASE FIX N"""
import asyncio, sys, os, json, statistics, random
from playwright.async_api import async_playwright
INJECT = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'inject.js')).read()
async def one(p, url):
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport={"width": 393, "height": 886}, device_scale_factor=2.75, is_mobile=True, has_touch=True, locale="ru-RU")
    await ctx.add_init_script(INJECT); page = await ctx.new_page(); cdp = await ctx.new_cdp_session(page)
    await cdp.send("Network.enable"); await cdp.send("Network.setCacheDisabled", {"cacheDisabled": True}); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    await page.goto(url, wait_until="commit"); await page.evaluate("window.__perf.arm('q1','Ещё в России')")
    fi = (await page.evaluate("window.__perf.wait('q1')"))["painted"]
    await page.wait_for_timeout(200)
    d = await page.evaluate("({fcp: window.__perf.paints['first-contentful-paint'], lt: window.__perf.longtasks.reduce((a,x)=>a+x.dur,0), longest: Math.max(0,...window.__perf.longtasks.map(x=>x.dur))})")
    await b.close(); return dict(first_interactive=fi, **d)
async def main(out, ua, ub, n):
    os.makedirs(out, exist_ok=True); R = {"base": [], "fix": []}
    async with async_playwright() as p:
        for i in range(n):
            for lab, u in ([("base", ua), ("fix", ub)] if i % 2 == 0 else [("fix", ub), ("base", ua)]):
                R[lab].append(await one(p, u))
    random.seed(2); res = {}
    for k in ["first_interactive", "fcp", "lt", "longest"]:
        a = [r[k] for r in R["base"]]; b = [r[k] for r in R["fix"]]; ma, mb = statistics.median(a), statistics.median(b)
        boots = sorted(statistics.median(random.choices(b, k=n)) - statistics.median(random.choices(a, k=n)) for _ in range(4000))
        p90 = lambda xs: sorted(xs)[int(round(0.9 * (len(xs) - 1)))]
        res[k] = dict(base_median=round(ma, 1), base_p90=round(p90(a), 1), fix_median=round(mb, 1), fix_p90=round(p90(b), 1), delta_pct=round(100 * (mb - ma) / ma, 1), ci95=[round(boots[100], 1), round(boots[3899], 1)], verdict="faster" if boots[3899] < 0 else "slower" if boots[100] > 0 else "noise")
        print(k, res[k])
    json.dump(dict(runs_each=n, raw=R, comparison=res), open(f"{out}/startup.json", "w"), indent=1)
asyncio.run(main(sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])))
