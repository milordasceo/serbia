import json, sys, collections
tr = json.load(open(sys.argv[1])); ev = tr["traceEvents"] if isinstance(tr, dict) else tr
# find renderer main thread: thread_name CrRendererMain
names = {(e["pid"], e["tid"]): e["args"]["name"] for e in ev if e.get("ph") == "M" and e.get("name") == "thread_name"}
mains = [k for k, v in names.items() if v == "CrRendererMain"]
nav = [e for e in ev if e.get("name") == "navigationStart"]
best = None
for k in mains:
    n = sum(1 for e in ev if (e.get("pid"), e.get("tid")) == k and e.get("ph") == "X")
    if not best or n > best[1]: best = (k, n)
k = best[0]
X = sorted([e for e in ev if (e.get("pid"), e.get("tid")) == k and e.get("ph") == "X" and "dur" in e], key=lambda e: e["ts"])
t0 = min(e["ts"] for e in X)
tasks = [e for e in X if e["name"] in ("RunTask", "ThreadControllerImpl::RunTask")]
long = [t for t in tasks if t["dur"] > 30000]
print("main thread", k, "tasks", len(tasks), "long>30ms", len(long))
for t in long:
    end = t["ts"] + t["dur"]
    kids = collections.Counter()
    for e in X:
        if e["ts"] >= t["ts"] and e["ts"] + e["dur"] <= end and e is not t and e["name"] not in ("RunTask", "ThreadControllerImpl::RunTask"):
            label = e["name"]
            a = e.get("args", {}).get("data", {})
            if label in ("EvaluateScript", "v8.compile", "FunctionCall", "EventDispatch", "TimerFire", "FireAnimationFrame"):
                label += f"[{a.get('type') or a.get('functionName') or (a.get('url') or '')[-30:]}]"
            kids[label] += e["dur"] / 1000
    print(f"\n@{(t['ts']-t0)/1000:8.1f}ms  dur {t['dur']/1000:6.1f}ms")
    for name, d in kids.most_common(10): print(f"     {d:7.1f}  {name}")
