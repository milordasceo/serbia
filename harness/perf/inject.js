(() => {
  const H = (window.__perf = { events: [], inputs: [], longtasks: [], marks: {}, paints: {}, lcp: null });
  const afterPaint = (cb) => requestAnimationFrame(() => { const ch = new MessageChannel(); ch.port1.onmessage = () => cb(performance.now()); ch.port2.postMessage(0); });
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) H.events.push({ name: e.name, start: e.startTime, dur: e.duration, pst: e.processingStart, pend: e.processingEnd, id: e.interactionId || 0 }); })
      .observe({ type: 'event', buffered: true, durationThreshold: 16 });
  } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) H.longtasks.push({ start: e.startTime, dur: e.duration }); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) H.paints[e.name] = e.startTime; }).observe({ type: 'paint', buffered: true }); } catch (e) {}
  for (const type of ['click', 'keydown']) {
    window.addEventListener(type, (ev) => {
      const rec = { type, key: ev.key || null, ts: ev.timeStamp, label: (ev.target && ev.target.getAttribute && (ev.target.getAttribute('aria-label') || '')) || '' };
      H.inputs.push(rec);
      afterPaint((t) => { rec.paint = t; rec.latency = t - rec.ts; });
    }, true);
  }
  // text finder over RN-web Text nodes (div/span dir=auto) + aria-labels
  H.has = (txt) => {
    if (document.querySelector(`[aria-label="${txt}"]`)) return true;
    const els = document.querySelectorAll('[dir="auto"]');
    for (let i = 0; i < els.length; i++) if (els[i].textContent === txt) return true;
    return false;
  };
  H.lastInputTs = () => (H.inputs.length ? H.inputs[H.inputs.length - 1].ts : null);
  // arm watcher: resolves at first frame where predicate holds, then after paint
  H.watch = (name, txt, gone) => new Promise((res) => {
    const tick = () => {
      const ok = H.has(txt) && (!gone || !H.has(gone));
      if (ok) { const seenAt = performance.now(); const ch = new MessageChannel(); ch.port1.onmessage = () => { H.marks[name] = { seen: seenAt, painted: performance.now() }; res(H.marks[name]); }; ch.port2.postMessage(0); }
      else requestAnimationFrame(tick);
    };
    tick();
  });
  H.watchP = {};
  H.arm = (name, txt, gone) => { H.watchP[name] = H.watch(name, txt, gone); return true; };
  H.wait = (name) => H.watchP[name];
})();
