"""ABAB interleaved comparison. usage: python3 ab.py OUTDIR BASE_URL FIX_URL N"""
import asyncio, sys, json, os, glob, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import run
from stats import summarize, compare
out, ua, ub, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
os.makedirs(out, exist_ok=True)
for i in range(n):
    order = [("base", ua), ("fix", ub)] if i % 2 == 0 else [("fix", ub), ("base", ua)]
    for label, url in order:
        r = asyncio.run(run(url, out, label, i, video=True))
        print(label, i, r["success"], r["marks"]["first_interactive"], r["marks"]["t_home_screen"], r["marks"]["task_total"], flush=True)
A = summarize(sorted(glob.glob(f"{out}/run_base_*.json"))); B = summarize(sorted(glob.glob(f"{out}/run_fix_*.json")))
json.dump(dict(base=A, fix=B, compare=compare(A, B), conditions=dict(viewport="393x886@2.75", cpu_throttle=4, cache="disabled", runs_each=n, order="ABAB interleaved", browser="Playwright Chromium headless shell 1.64")), open(f"{out}/numbers.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(compare(A, B), indent=1))
