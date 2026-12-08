"""Perf harness for Relocant scenario 1 (first run), web build.
usage: python3 harness.py --url http://localhost:8201 --label base --out DIR --run N [--trace] [--video] [--react]"""
import asyncio, json, argparse, os, time, statistics
from playwright.async_api import async_playwright

INJECT = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'inject.js')).read()
TYPE_DELAY = 50
CLICK_NAMES = ['pick_q1','next_q1','pick_q2','next_q2','pick_q3','show_route','focus_depart','close_depart','focus_passport','close_passport']

async def run(url, out, label, idx, video=True, trace=False, react=False, throttle=4, cpuprof=False):
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--disable-extensions", "--no-default-browser-check"])
        opts = dict(viewport={"width": 393, "height": 886}, device_scale_factor=2.75, is_mobile=True, has_touch=True, locale="ru-RU")
        vdir = os.path.join(out, f"_vid_{label}_{idx}")
        if video: opts.update(record_video_dir=vdir, record_video_size={"width": 393, "height": 886})
        ctx = await b.new_context(**opts)
        await ctx.add_init_script(INJECT)
        if react:
            await ctx.add_init_script(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'react-hook.js')).read())
        page = await ctx.new_page()
        cdp = await ctx.new_cdp_session(page)
        await cdp.send("Network.enable"); await cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
        await cdp.send("Emulation.setCPUThrottlingRate", {"rate": throttle})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        if trace:
            await b.start_tracing(page=page, path=os.path.join(out, f"trace_{label}_{idx}.json"), screenshots=True,
                categories=["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.frame", "v8.execute", "disabled-by-default-v8.cpu_profiler", "blink.user_timing", "loading", "latencyInfo", "disabled-by-default-devtools.timeline.stack"])
        if cpuprof:
            await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", {"interval": 100}); await cdp.send("Profiler.start")
        H = "window.__perf"
        t_wall0 = time.time()
        await page.goto(url, wait_until="commit")
        await page.evaluate(f"{H}.arm('q1', 'Ещё в России')")
        m = {}
        m["first_interactive"] = (await page.evaluate(f"{H}.wait('q1')"))["painted"]
        step_prof = os.environ.get("PROFILE_STEP")
        async def tap_to(btn, mark, txt, gone=None):
            await page.evaluate(f"{H}.arm({json.dumps(mark)}, {json.dumps(txt)}, {json.dumps(gone)})")
            if step_prof == mark:
                await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", {"interval": 50}); await cdp.send("Profiler.start")
            await page.evaluate(f"window.__rphase && window.__rphase({json.dumps(mark)})")
            await page.get_by_role("button", name=btn, exact=True).first.tap()
            r = await page.evaluate(f"{H}.wait({json.dumps(mark)})")
            if step_prof == mark:
                await page.wait_for_timeout(300)
                prof = await cdp.send("Profiler.stop")
                json.dump(prof["profile"], open(os.path.join(out, f"cpu_step_{mark}_{label}_{idx}.cpuprofile"), "w"))
            ts = await page.evaluate(f"(() => {{ const a = {H}.inputs.filter(i => i.type==='click'); return a[a.length-1].ts; }})()")
            m[mark] = r["painted"] - ts
        # Q1
        async def pick(btn):  # option highlight: measured by click->next paint (click_latency)
            await page.get_by_role("button", name=btn, exact=True).first.tap()
            await page.evaluate("new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)))")
        await pick("Ещё в России")
        await tap_to("Дальше", "t_q2_screen", "С ребёнком")
        await pick("С ребёнком")
        await tap_to("Дальше", "t_q3_screen", "Белград")
        await pick("Белград")
        await tap_to("Показать мой маршрут", "t_home_screen", "Дата вылета", "Показать мой маршрут")
        for (d, mo, y), (title_now, title_next) in zip([("05", "01", "2027"), ("15", "06", "2030")], [("Дата вылета", "Срок заграна"), ("Срок заграна", "Папка оригиналов")]):
            await page.evaluate("window.__rphase && window.__rphase('typing_' + " + json.dumps(title_now) + ")")
            await page.get_by_label("День", exact=True).first.tap()
            await page.keyboard.type(d + mo + y, delay=TYPE_DELAY)
            mark = "t_close_depart" if title_now == "Дата вылета" else "t_close_passport"
            # next task becomes the big title; old one is gone from the screen entirely
            await tap_to("Я это сделал", mark, title_next, title_now)
        m["task_total"] = (await page.evaluate(f"{H}.marks"))["t_close_passport"]["painted"]
        data = await page.evaluate(f"({{events:{H}.events, inputs:{H}.inputs, longtasks:{H}.longtasks, paints:{H}.paints, marks:{H}.marks, nav: performance.getEntriesByType('navigation').map(e=>e.toJSON()), res: performance.getEntriesByType('resource').map(e=>({{name:e.name,dur:e.duration,start:e.startTime,end:e.responseEnd,size:e.encodedBodySize}}))}})")
        success = await page.evaluate(f"{H}.has('Папка оригиналов') && !{H}.has('Срок заграна')")
        reactdata = await page.evaluate("window.__rprof || null") if react else None
        if trace: await b.stop_tracing()
        if cpuprof:
            prof = await cdp.send("Profiler.stop")
            json.dump(prof["profile"], open(os.path.join(out, f"cpu_{label}_{idx}.cpuprofile"), "w"))
        await page.wait_for_timeout(300)
        await ctx.close()
        vpath = None
        if video:
            vp = await page.video.path()
            vpath = os.path.join(out, f"{label}_{idx}.webm"); os.replace(vp, vpath)
            try: os.rmdir(vdir)
            except OSError: pass
        await b.close()
    # derived
    clicks = [i for i in data["inputs"] if i["type"] == "click"]
    keys = [i for i in data["inputs"] if i["type"] == "keydown"]
    inter = {}
    for e in data["events"]:
        if e["id"]: inter[e["id"]] = max(inter.get(e["id"], 0), e["dur"])
    lt = data["longtasks"]
    res = dict(label=label, run=idx, success=success, errors=errors, load=os.getloadavg()[0], wall_s=time.time() - t_wall0,
               fcp=data["paints"].get("first-contentful-paint"),
               marks=m,
               click_latency=dict(zip(CLICK_NAMES, [round(c.get("latency", -1), 1) for c in clicks])),
               key_latency=[round(k.get("latency", -1), 1) for k in keys],
               inp=max(inter.values()) if inter else 0, interactions_over16=sorted(inter.values(), reverse=True),
               longtasks_n=len(lt), longtasks_total=sum(x["dur"] for x in lt), longest_task=max([x["dur"] for x in lt] or [0]),
               longtasks=lt, bundle=[r for r in data["res"] if r["name"].endswith(".js")], nav=data["nav"], react=reactdata, video=vpath)
    with open(os.path.join(out, f"run_{label}_{idx}.json"), "w") as f: json.dump(res, f, ensure_ascii=False, indent=1)
    return res

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--url"); ap.add_argument("--label"); ap.add_argument("--out"); ap.add_argument("--run", type=int, default=0)
    ap.add_argument("--trace", action="store_true"); ap.add_argument("--novideo", action="store_true"); ap.add_argument("--react", action="store_true"); ap.add_argument("--cpuprof", action="store_true")
    a = ap.parse_args()
    r = asyncio.run(run(a.url, a.out, a.label, a.run, video=not a.novideo, trace=a.trace, react=a.react, cpuprof=a.cpuprof))
    print(json.dumps({k: r[k] for k in ["success", "fcp", "marks", "inp", "longtasks_n", "longest_task", "click_latency", "key_latency", "errors"]}, ensure_ascii=False))
