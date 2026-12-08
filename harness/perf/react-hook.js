// Harness-only render counter via React DevTools global hook (works with production react-dom).
(() => {
  const R = (window.__rprof = { commits: [], phase: 'boot' });
  window.__rphase = (p) => { R.phase = p; };
  const nameOf = (f) => { const t = f.type; if (!t) return null; if (typeof t === 'function') return t.displayName || t.name || 'anon'; if (t.render) return t.displayName || t.render.displayName || t.render.name || 'fwd'; if (t.type) return (t.type.displayName || t.type.name || 'memo'); return null; };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    renderers: new Map(), supportsFiber: true, isDisabled: false, checkDCE() {},
    inject(r) { const id = this.renderers.size + 1; this.renderers.set(id, r); return id; },
    onScheduleFiberRoot() {}, onPostCommitFiberRoot() {}, onCommitFiberUnmount() {}, setStrictMode() {},
    onCommitFiberRoot(id, root) {
      const counts = {}; let total = 0;
      const stack = [root.current];
      while (stack.length) {
        const f = stack.pop();
        if ((f.tag === 0 || f.tag === 1 || f.tag === 11 || f.tag === 14 || f.tag === 15) && (f.flags & 1)) {
          // PerformedWork: component function ran in this commit
          const n = nameOf(f); counts[n] = (counts[n] || 0) + 1; total++;
        }
        // descend only into subtrees that were re-cloned in this commit (bailed-out subtrees keep stale fibers)
        if (f.child && (!f.alternate || f.child !== f.alternate.child)) stack.push(f.child);
        if (f.sibling) stack.push(f.sibling);
      }
      R.commits.push({ phase: R.phase, t: performance.now(), total, counts });
    },
  };
})();
