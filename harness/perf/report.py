import json, glob, sys, random, statistics
sys.path.insert(0, '.')
from stats import metrics, KEYS
d = sys.argv[1]
A = [metrics(json.load(open(f))) for f in sorted(glob.glob(f"{d}/run_base_*.json"))]
B = [metrics(json.load(open(f))) for f in sorted(glob.glob(f"{d}/run_fix_*.json"))]
okA = sum(json.load(open(f))["success"] for f in glob.glob(f"{d}/run_base_*.json")); okB = sum(json.load(open(f))["success"] for f in glob.glob(f"{d}/run_fix_*.json"))
random.seed(1); out = {}
print(f"{d.split('/')[-1]}: base n={len(A)} ok={okA}, fix n={len(B)} ok={okB}")
print(f"{'metric':18s} {'base med':>9s} {'p90':>7s} {'fix med':>9s} {'p90':>7s} {'Δ%':>7s}  95% CI of Δmedian (ms)  verdict")
for k in KEYS:
    a = [m[k] for m in A if m.get(k) is not None]; b = [m[k] for m in B if m.get(k) is not None]
    if not a: continue
    ma, mb = statistics.median(a), statistics.median(b)
    boots = sorted(statistics.median(random.choices(b, k=len(b))) - statistics.median(random.choices(a, k=len(a))) for _ in range(4000))
    lo, hi = boots[100], boots[3899]
    p90 = lambda xs: sorted(xs)[min(len(xs) - 1, int(round(0.9 * (len(xs) - 1))))]
    verdict = "faster" if hi < 0 else ("slower" if lo > 0 else "noise")
    out[k] = dict(base_median=round(ma, 1), base_p90=round(p90(a), 1), fix_median=round(mb, 1), fix_p90=round(p90(b), 1), delta_pct=round(100 * (mb - ma) / ma, 1) if ma else None, ci95=[round(lo, 1), round(hi, 1)], verdict=verdict)
    print(f"{k:18s} {ma:9.1f} {p90(a):7.1f} {mb:9.1f} {p90(b):7.1f} {100*(mb-ma)/ma if ma else 0:7.1f}  [{lo:7.1f}, {hi:7.1f}]  {verdict}")
nj = f"{d}/numbers.json"
try: N = json.load(open(nj))
except Exception: N = {}
N["comparison"] = out; N["runs"] = dict(base=len(A), fix=len(B), base_success=okA, fix_success=okB)
N.setdefault("conditions", {}).update(viewport="393x886 CSS px @2.75 (=1080x2436, Infinix NOTE 50 Pro)", cpu_throttle="4x (stand-in for Helio G100)", cache="disabled", order="ABAB interleaved, fresh browser context per run")
json.dump(N, open(nj, "w"), ensure_ascii=False, indent=1)
