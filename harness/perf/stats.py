import json, glob, statistics, sys, os
def pct(xs, p):
    xs = sorted(xs); k = (len(xs) - 1) * p; f = int(k); c = min(f + 1, len(xs) - 1)
    return xs[f] + (xs[c] - xs[f]) * (k - f)
def metrics(r):
    m = dict(r["marks"]); m["fcp"] = r["fcp"]; m["inp"] = r["inp"]; m["longest_task"] = r["longest_task"]; m["longtasks_total"] = r["longtasks_total"]
    cl = r["click_latency"]; m["pick_avg"] = statistics.mean([cl["pick_q1"], cl["pick_q2"], cl["pick_q3"]])
    m["key_median"] = statistics.median(r["key_latency"]); m["key_max"] = max(r["key_latency"])
    m["bundle_kb"] = sum(b["size"] for b in r["bundle"]) / 1024 if r.get("bundle") else None
    return m
KEYS = ["first_interactive", "fcp", "t_q2_screen", "t_q3_screen", "t_home_screen", "t_close_depart", "t_close_passport", "task_total", "pick_avg", "key_median", "key_max", "inp", "longest_task", "longtasks_total", "bundle_kb"]
def summarize(files):
    runs = [json.load(open(f)) for f in files]
    ok = [r for r in runs if r["success"]]
    out = {"n": len(runs), "success": len(ok)}
    for k in KEYS:
        xs = [metrics(r)[k] for r in ok if metrics(r)[k] is not None]
        if not xs: continue
        out[k] = dict(median=round(statistics.median(xs), 1), p90=round(pct(xs, 0.9), 1), min=round(min(xs), 1), max=round(max(xs), 1), stdev=round(statistics.pstdev(xs), 1))
    return out
def compare(a, b):
    res = {}
    for k in KEYS:
        if k in a and k in b and a[k]["median"]:
            res[k] = dict(base=a[k]["median"], fix=b[k]["median"], base_p90=a[k]["p90"], fix_p90=b[k]["p90"], delta_pct=round(100 * (b[k]["median"] - a[k]["median"]) / a[k]["median"], 1))
    return res
if __name__ == "__main__":
    d = sys.argv[1]
    a = summarize(sorted(glob.glob(f"{d}/run_base_*.json")))
    print(json.dumps(a, indent=1))
