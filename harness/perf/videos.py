import json, glob, statistics, subprocess, sys, os
for d in sys.argv[1:]:
    picks = {}
    for lab in ["base", "fix"]:
        runs = [json.load(open(f)) for f in glob.glob(f"{d}/run_{lab}_*.json")]
        if not runs: continue
        med = statistics.median(r["marks"]["task_total"] for r in runs)
        r = min(runs, key=lambda r: abs(r["marks"]["task_total"] - med)); picks[lab] = r["video"]
        out = f"{d}/{'before' if lab == 'base' else 'after'}.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", r["video"], "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], check=True)
    if len(picks) == 2:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/before.mp4", "-i", f"{d}/after.mp4", "-filter_complex",
            "[0:v]drawtext=text='before':x=10:y=10:fontsize=24:fontcolor=red[a];[1:v]drawtext=text='after':x=10:y=10:fontsize=24:fontcolor=green[b];[a][b]hstack=inputs=2:shortest=0",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", f"{d}/side_by_side.mp4"], check=False)
    print(d, picks)
