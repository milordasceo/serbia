#!/bin/bash
# measure.sh <url> <outdir> [runs]  -> 1 video run + N headless runs, summary.json
url=$1; out=$2; n=${3:-5}
mkdir -p $out
python3 scenario.py $url $out/video --video > $out/video.log 2>&1 || { echo VIDEO_FAIL; cat $out/video.log; }
ffmpeg -loglevel error -y -i $out/video/run.webm -c:v libx264 -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" $out/run.mp4
for i in $(seq 1 $n); do python3 scenario.py $url $out/r$i > $out/r$i.log 2>&1 || echo "RUN $i FAIL"; done
python3 - $out $n <<'PY'
import json,sys,statistics as st
out,n=sys.argv[1],int(sys.argv[2])
runs=[json.load(open(f"{out}/r{i}/metrics.json")) for i in range(1,n+1)]
v=json.load(open(f"{out}/video/metrics.json"))
def ev(r,name): return next(e["t_ms"] for e in r["events"] if e["ev"]==name)
s={"runs":n,"all_ok":all(r["ok"] for r in runs) and v["ok"],
 "taps":[r["taps"] for r in runs],"keystrokes":[r["keystrokes"] for r in runs],
 "field_focus_taps":[r["field_focus_taps"] for r in runs],"scroll_gestures":[r["scroll_gestures"] for r in runs],"scroll_px":[r["scroll_px"] for r in runs],
 "total_ms":[r["total_ms"] for r in runs],"median_total_ms":st.median(r["total_ms"] for r in runs),
 "median_home_to_done_ms":st.median(ev(r,"done")-ev(r,"home_depart_visible") for r in runs),
 "after_close":v["after_close"],"landing":v["landing"],"next_task_title":v["next_task_title"]}
json.dump(s,open(f"{out}/summary.json","w"),ensure_ascii=False,indent=1)
print(json.dumps(s,ensure_ascii=False))
PY
