// usage: node symb.js profile.cpuprofile bundle.js.map
const fs = require('fs');
const { SourceMapConsumer } = require('/workspace/serbia-perf/app/node_modules/source-map');
const prof = JSON.parse(fs.readFileSync(process.argv[2]));
const map = JSON.parse(fs.readFileSync(process.argv[3]));
(async () => {
  const smc = await new SourceMapConsumer(map);
  const byId = new Map(prof.nodes.map(n => [n.id, n]));
  const parent = new Map(); for (const n of prof.nodes) for (const c of (n.children || [])) parent.set(c, n.id);
  const self = new Map();
  const ts = prof.timeDeltas; let t = prof.startTime; const samples = prof.samples;
  // sample time attribution
  const times = [];
  for (let i = 0; i < samples.length; i++) { t += ts[i]; times.push(t); }
  for (let i = 0; i < samples.length; i++) { const dt = (i + 1 < samples.length ? times[i + 1] - times[i] : 0) / 1000; self.set(samples[i], (self.get(samples[i]) || 0) + dt); }
  const orig = (cf) => {
    if (!cf.url || !cf.url.includes('entry-')) return { src: cf.url ? cf.url.split('/').pop() : '(native)', name: cf.functionName || '(anon)' };
    const p = smc.originalPositionFor({ line: cf.lineNumber + 1, column: cf.columnNumber });
    return { src: (p.source || '?').replace(/.*node_modules\//, 'nm/').replace(/.*\/app\//, ''), name: p.name || cf.functionName || '(anon)', line: p.line };
  };
  const cache = new Map(); const O = (id) => { if (!cache.has(id)) cache.set(id, orig(byId.get(id).callFrame)); return cache.get(id); };
  const fileSelf = {}, fnSelf = {}, fileIncl = {};
  for (const [id, ms] of self) {
    const o = O(id); const key = byId.get(id).callFrame.functionName;
    if (['(idle)', '(program)', '(garbage collector)', '(root)'].includes(key)) { fileSelf[key] = (fileSelf[key] || 0) + ms; continue; }
    fileSelf[o.src] = (fileSelf[o.src] || 0) + ms; const f = `${o.src}:${o.line} ${o.name}`; fnSelf[f] = (fnSelf[f] || 0) + ms;
    // inclusive by app source file (count once per stack)
    const seen = new Set(); let cur = id; while (cur) { const s = O(cur).src; if (s.startsWith('/src/') && !seen.has(s)) { seen.add(s); fileIncl[s] = (fileIncl[s] || 0) + ms; } cur = parent.get(cur); }
  }
  // module init cost: inclusive time of module factory frames (children of loadModuleImplementation) excluding nested module loads
  const incl = new Map();
  const inclOf = (id) => { if (incl.has(id)) return incl.get(id); const n = byId.get(id); let v = self.get(id) || 0; for (const c of (n.children||[])) v += inclOf(c); incl.set(id, v); return v; };
  const modInit = {};
  const isLoad = (id) => O(id).name === 'loadModuleImplementation' || byId.get(id).callFrame.functionName === 'loadModuleImplementation';
  const exclNested = (id) => { let v = self.get(id) || 0; for (const c of (byId.get(id).children||[])) { if (isLoad(c)) continue; v += exclNested(c); } return v; };
  for (const n of prof.nodes) { const p = parent.get(n.id); if (p && isLoad(p) && !isLoad(n.id)) { const s = O(n.id).src; modInit[s] = (modInit[s]||0) + exclNested(n.id); } }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${v.toFixed(1).padStart(8)}  ${k}`).join('\n');
  console.log('== self time by file (ms) =='); console.log(top(fileSelf, 30));
  console.log('\n== self time by function =='); console.log(top(fnSelf, 40));
  console.log('\n== module init (top-level eval) by module ==');  console.log(top(modInit, 30)); console.log('total', Object.values(modInit).reduce((a,b)=>a+b,0).toFixed(1));
  const fnIncl={}; for (const n of prof.nodes){ const o=O(n.id); if(!o.src.startsWith('/src/')&&!process.env.ALLINCL) continue; const k=`${o.src}:${o.line} ${o.name}`; /* avoid recursion double count: only count if no ancestor has same key */ let p=parent.get(n.id),dup=false; while(p){const q=O(p); if(`${q.src}:${q.line} ${q.name}`===k){dup=true;break;} p=parent.get(p);} if(!dup) fnIncl[k]=(fnIncl[k]||0)+inclOf(n.id);} console.log('\n== inclusive by function =='); console.log(top(fnIncl, 40));
  console.log('\n== inclusive time by app file (src/) =='); console.log(top(fileIncl, 25));
})();
