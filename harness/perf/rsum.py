import json, collections, sys
r=json.load(open(sys.argv[1]))['react']
by=collections.defaultdict(lambda:[0,0,collections.Counter()])
for c in r['commits']:
    b=by[c['phase']]; b[0]+=1; b[1]+=c['total']; b[2].update(c['counts'])
for ph,(n,tot,cnt) in by.items():
    print(f"{ph:24s} commits={n:3d} renders={tot:5d}  top: "+", ".join(f"{k}×{v}" for k,v in cnt.most_common(10)))
if len(sys.argv)>2:
  for c in r['commits']:
    if c['phase'].startswith(sys.argv[2]):
        print(round(c['t']), c['total'], [k for k in c['counts'] if k not in ('Text','View','Pressable','LocaleProvider','anon','fwd','memo')][:12])
