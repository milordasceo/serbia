"""Scenario 1 'first run' for Relocant web export. Usage: scenario.py URL OUTDIR [--video]"""
import json, sys, time, os
from playwright.sync_api import sync_playwright

URL, OUT = sys.argv[1], sys.argv[2]
VIDEO = "--video" in sys.argv
os.makedirs(OUT, exist_ok=True)
DATA = {"depart": ("05", "01", "2027"), "passport": ("15", "06", "2030")}

m = {"taps": 0, "keystrokes": 0, "field_focus_taps": 0, "scroll_gestures": 0, "scroll_px": 0, "events": [], "snapshots": {}, "ok": False, "after_close": []}
VH = 886
t0 = None

def ev(name, **kw):
    m["events"].append({"t_ms": round((time.perf_counter() - t0) * 1000), "ev": name, **kw})

def snap(pg, name):
    pg.screenshot(path=f"{OUT}/{name}.png")
    m["snapshots"][name] = pg.inner_text("body")

def reach(loc, what):
    """A person must scroll to anything not fully on screen. Count it, then bring it into view."""
    r = loc.evaluate("e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom]}")
    need = r[1] - VH if r[1] > VH else (-r[0] if r[0] < 0 else 0)
    if need > 0:
        m["scroll_gestures"] += 1; m["scroll_px"] += round(need); ev("scroll", to=what, px=round(need))
        loc.scroll_into_view_if_needed()

def tap(pg, label, exact=True):
    loc = pg.get_by_role("button", name=label, exact=exact)
    if loc.count() == 0:
        loc = pg.get_by_text(label, exact=exact)
    loc = loc.first
    reach(loc, label)
    loc.tap(); m["taps"] += 1; ev("tap", label=label)

def preview(pg):
    t = pg.inner_text("body")
    for line in t.splitlines():
        if line.startswith("Дальше: "):
            return line[len("Дальше: "):].strip()
    return None

def after_close(pg, closed_title, promised, expect_title):
    """What the person sees right after 'Я это сделал': is the new task's title on screen, is there a confirmation, did the preview hold."""
    pg.get_by_text(expect_title, exact=True).first.wait_for(timeout=10000)
    pg.wait_for_timeout(400)
    r = pg.get_by_text(expect_title, exact=True).first.evaluate("e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom]}")
    body = pg.inner_text("body")
    m["after_close"].append({
        "closed": closed_title, "new_title": expect_title,
        "new_title_on_screen": r[0] >= 0 and r[1] <= VH, "new_title_top_px": round(r[0]),
        "confirmation_shown": closed_title in body and expect_title != closed_title and any(w in body for w in ("Готово", "Закрыто", "закрыто", "Сохранено")),
        "preview_promised": promised, "preview_matched": promised == expect_title,
    })

def title_is(pg, text, timeout=5000):
    pg.get_by_text(text, exact=True).first.wait_for(timeout=timeout)

def enter_date(pg, parts):
    # Human behaviour: tap the day cell, type digits; only re-tap a cell if focus did not auto-advance.
    names = ["День", "Месяц", "Год"]
    for i, (name, val) in enumerate(zip(names, parts)):
        field = pg.get_by_label(name, exact=True).first
        reach(field, name)
        focused = field.evaluate("e => e === document.activeElement")
        if not focused:
            field.tap(); m["taps"] += 1; m["field_focus_taps"] += 1; ev("focus_tap", field=name)
        pg.keyboard.type(val, delay=60); m["keystrokes"] += len(val); ev("type", field=name, value=val)

with sync_playwright() as p:
    b = p.chromium.launch()
    kw = dict(viewport={"width": 393, "height": 886}, device_scale_factor=2.75, is_mobile=True, has_touch=True, locale="ru-RU")
    if VIDEO:
        kw["record_video_dir"] = OUT; kw["record_video_size"] = {"width": 393, "height": 886}
    c = b.new_context(**kw)
    pg = c.new_page()
    pg.on("framenavigated", lambda f: ev("nav", url=f.url) if f == pg.main_frame else None)
    t0 = time.perf_counter()
    pg.goto(URL)
    title_is(pg, "Где ты сейчас", 15000); ev("q1_visible"); snap(pg, "01_q1")
    tap(pg, "Ещё в России"); tap(pg, "Дальше")
    title_is(pg, "Кто едет"); ev("q2_visible")
    tap(pg, "С ребёнком"); tap(pg, "Дальше")
    title_is(pg, "Куда летишь"); ev("q3_visible"); snap(pg, "02_q3")
    tap(pg, "Белград"); tap(pg, "Показать мой маршрут")
    title_is(pg, "Дата вылета", 10000); ev("home_depart_visible"); pg.wait_for_timeout(300); snap(pg, "03_home_depart")
    m["landing"] = pg.evaluate("""()=>{const q=s=>document.querySelector(s);const d=q('[aria-label="День"]');const b=[...document.querySelectorAll('[role=button]')].find(e=>e.innerText.trim()==='Я это сделал');
      return {day_input_top_px:Math.round(d.getBoundingClientRect().top), submit_bottom_px:Math.round(b.getBoundingClientRect().bottom), input_on_screen:d.getBoundingClientRect().bottom<=886, submit_on_screen:b.getBoundingClientRect().bottom<=886,
              placeholders:[...document.querySelectorAll('input[aria-label="День"],input[aria-label="Месяц"],input[aria-label="Год"]')].map(e=>e.placeholder)}}""")
    enter_date(pg, DATA["depart"]); pg.wait_for_timeout(300); snap(pg, "04_depart_filled")
    promised = preview(pg)
    tap(pg, "Я это сделал"); ev("depart_submit")
    pg.wait_for_timeout(150); snap(pg, "05_after_depart_150ms")
    after_close(pg, "Дата вылета", promised, "Срок заграна")
    ev("home_passport_visible"); snap(pg, "06_home_passport")
    enter_date(pg, DATA["passport"]); pg.wait_for_timeout(300); snap(pg, "07_passport_filled")
    promised = preview(pg)
    tap(pg, "Я это сделал"); ev("passport_submit")
    pg.wait_for_timeout(150); snap(pg, "08_after_passport_150ms")
    after_close(pg, "Срок заграна", promised, "Папка оригиналов")
    snap(pg, "09_home_next")
    body = m["snapshots"]["09_home_next"]
    first = [l for l in body.splitlines() if l.strip()]
    m["next_task_title"] = "Папка оригиналов" if "Папка оригиналов" in first else None
    m["ok"] = ("Дата вылета" not in first[:4]) and ("Срок заграна" not in first[:4]) and "Сделай так" in body
    ev("done")
    m["total_ms"] = m["events"][-1]["t_ms"]
    m["placeholders"] = None
    vid = pg.video
    c.close(); b.close()
    if VIDEO and vid:
        os.replace(vid.path(), f"{OUT}/run.webm")
json.dump(m, open(f"{OUT}/metrics.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps({k: m[k] for k in ("ok", "taps", "keystrokes", "field_focus_taps", "scroll_gestures", "scroll_px", "total_ms", "next_task_title", "after_close", "landing")}, ensure_ascii=False))
