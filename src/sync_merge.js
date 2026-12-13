// v9: time-bookmark cloud merge — mirrors 撿角日語 sync-merge.js (packMarks / applyMarks / mergeMarks):
// per-key last-writer-wins on updatedAt, deletions travel as tombstones { deleted: true, updatedAt }.
export function pickNewer(a, b) {
  if (!a) return b ? { ...b } : undefined;
  if (!b) return { ...a };
  const ta = +a.updatedAt || 0, tb = +b.updatedAt || 0;
  if (ta !== tb) return ta > tb ? { ...a } : { ...b };
  if (!!a.deleted !== !!b.deleted) return a.deleted ? { ...a } : { ...b }; // same instant: deletion wins (like nh-study tombstones)
  return { ...a };
}
export function mergeMarks(a, b) {
  const out = {}; a = a || {}; b = b || {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const v = pickNewer(a[k], b[k]); if (v) out[k] = v; }
  return out;
}
const clean = (o) => { const e = {}; for (const [k, v] of Object.entries(o)) if (v !== undefined && typeof v !== "function") e[k] = v; return e; };
export function packMarks(store, now = Date.now()) {
  const out = {}, items = (store && store.items) || {}, tombs = (store && store.tomb) || {};
  for (const k of Object.keys(items)) {
    const v = items[k]; if (!v) continue;
    const { u, ...rest } = v; const e = clean(rest);
    e.updatedAt = +u || +v.t || now; out[k] = e;
  }
  for (const k of Object.keys(tombs)) {
    if (out[k] && out[k].updatedAt >= (+tombs[k] || 0)) continue;
    out[k] = { deleted: true, updatedAt: +tombs[k] || now };
  }
  return out;
}
export function applyMarks(store, packed) {
  const items = {}, tomb = {};
  for (const k of Object.keys(packed || {})) {
    const v = packed[k]; if (!v) continue;
    if (v.deleted) { tomb[k] = +v.updatedAt || 0; continue; }
    const { updatedAt, deleted, ...rest } = v;
    items[k] = { ...rest, u: +updatedAt || 0 };
  }
  store.items = items; store.tomb = tomb; return store;
}
export function marksSig(store) {
  const it = (store && store.items) || {}, tb = (store && store.tomb) || {};
  return Object.keys(it).sort().map((k) => k + "@" + (it[k].u || 0)).join("|") + "#" + Object.keys(tb).sort().map((k) => k + "@" + tb[k]).join("|");
}
