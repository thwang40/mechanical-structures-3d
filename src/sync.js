// v9: Google sign-in cloud sync for time bookmarks — same Firebase project and flow as 撿角日語 (nh-study),
// stored ONLY at users/{uid}/apps/ms3d (like the Indonesian app's users/{uid}/apps/indonesian), never the users/{uid} doc.
import { FB_CONFIG } from "./firebase_config.js";
import { packMarks, applyMarks, mergeMarks, marksSig } from "./sync_merge.js";
const FB_BASE = "https://www.gstatic.com/firebasejs/12.4.0";
const DEBOUNCE_MS = 1200;
let m = null, app = null, auth = null, db = null, user = null, initP = null, unsub = null;
let syncing = false, pending = false, timer = null, gen = 0;
const S = { ready: false, failed: false, user: null, syncing: false, lastSynced: +(localStorage.getItem("ms3d.syncAt") || 0) || 0, err: "", initErr: "" };
let hooks = { getStore: () => ({ items: {}, tomb: {} }), applyStore: () => {}, onStatus: () => {} };
const emit = () => { S.user = user ? { email: user.email || "", name: user.displayName || "", photo: user.photoURL || "" } : null; S.syncing = syncing; try { hooks.onStatus({ ...S }); } catch (e) {} };
export const syncState = () => ({ ...S, user: user ? { email: user.email || "", name: user.displayName || "", photo: user.photoURL || "" } : null });
const ref = () => (db && user ? m.doc(db, "users", user.uid, "apps", "ms3d") : null);

export function initSync(h) { hooks = { ...hooks, ...h }; emit(); return loadFirebase(); }
function loadFirebase() {
  if (initP) return initP;
  initP = (async () => {
    try {
      const [a, b, c] = await Promise.all([import(/* @vite-ignore */ FB_BASE + "/firebase-app.js"), import(/* @vite-ignore */ FB_BASE + "/firebase-auth.js"), import(/* @vite-ignore */ FB_BASE + "/firebase-firestore.js")]);
      m = { ...a, ...b, ...c };
      app = m.initializeApp(FB_CONFIG, "ms3d");
      try { auth = m.initializeAuth(app, { persistence: [m.indexedDBLocalPersistence, m.browserLocalPersistence], popupRedirectResolver: m.browserPopupRedirectResolver }); }
      catch (e) { auth = m.getAuth(app); }
      db = m.getFirestore(app);
      S.ready = true; S.failed = false; emit();
      m.getRedirectResult(auth).catch((e) => { S.err = code(e); emit(); });
      m.onAuthStateChanged(auth, (u) => onAuth(u));
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncNow("visible"); });
      window.addEventListener("online", () => syncNow("online"));
    } catch (e) {
      S.failed = true; S.initErr = String((e && e.message) || e); initP = null; emit();   // offline / blocked: bookmarks stay in localStorage
    }
  })();
  return initP;
}
const code = (e) => String((e && (e.code || e.message)) || e || "").replace(/^auth\//, "");
function onAuth(u) {
  user = u || null; S.err = "";
  if (unsub) { unsub(); unsub = null; }
  emit();
  if (!user) return;
  syncNow("signin");
  // real-time: another device changed the cloud copy -> merge it in
  unsub = m.onSnapshot(ref(), (snap) => {
    if (snap.metadata.hasPendingWrites || syncing || !snap.exists()) return;
    const cloud = (snap.data() || {}).marks || {}, local = hooks.getStore();
    const merged = mergeMarks(packMarks(local), cloud), next = applyMarks({ items: {}, tomb: {} }, merged);
    if (marksSig(next) !== marksSig(local)) { hooks.applyStore(next); }
    if (JSON.stringify(Object.keys(merged).sort()) !== JSON.stringify(Object.keys(cloud).sort()) || Object.keys(merged).some((k) => (merged[k].updatedAt || 0) !== (cloud[k]?.updatedAt || 0))) schedule();
  }, (e) => { S.err = code(e); emit(); });
}
export async function syncNow(reason = "") {
  if (!user || !db) return;
  if (syncing) { pending = true; return; }
  syncing = true; S.err = ""; emit();
  const g0 = gen;
  try {
    const r = ref();
    const merged = await m.runTransaction(db, async (tx) => {
      const snap = await tx.get(r);
      const cloud = snap.exists() ? (snap.data() || {}).marks || {} : {};
      const out = mergeMarks(packMarks(hooks.getStore()), cloud);
      tx.set(r, { marks: out, app: "mechanical-structures-3d", updatedAt: Date.now() });
      return out;
    });
    const local = hooks.getStore();
    const finalPacked = gen !== g0 ? mergeMarks(packMarks(local), merged) : merged;   // keep taps made during the transaction
    const next = applyMarks({ items: {}, tomb: {} }, finalPacked);
    if (marksSig(next) !== marksSig(local)) hooks.applyStore(next);
    S.lastSynced = Date.now(); try { localStorage.setItem("ms3d.syncAt", String(S.lastSynced)); } catch (e) {}
    pending = pending || gen !== g0;
  } catch (e) {
    S.err = navigator.onLine ? code(e) : "offline"; pending = navigator.onLine;
  } finally {
    syncing = false; emit();
    if (pending && navigator.onLine) { pending = false; setTimeout(() => syncNow("retry"), 900); }
  }
}
function schedule() { clearTimeout(timer); timer = setTimeout(() => syncNow("change"), DEBOUNCE_MS); }
export function notifyLocalChange() { gen++; if (user) schedule(); }
/** Must run synchronously inside the click handler (no await before the popup), as in 撿角日語. */
export function signIn() {
  S.err = "";
  if (!auth || !m) { S.err = "not-ready"; emit(); loadFirebase().then(emit); return false; }
  const p = new m.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
  let pr;
  try { pr = m.signInWithPopup(auth, p, m.browserPopupRedirectResolver); }
  catch (e) { m.signInWithRedirect(auth, p, m.browserPopupRedirectResolver).catch((x) => { S.err = code(x); emit(); }); return true; }
  pr.catch((e) => {
    const c = code(e);
    if (c === "popup-closed-by-user" || c === "cancelled-popup-request") { emit(); return; }
    if (c === "popup-blocked" || c === "operation-not-supported-in-this-environment" || /popup|storage/i.test(c)) { m.signInWithRedirect(auth, p, m.browserPopupRedirectResolver).catch((x) => { S.err = code(x); emit(); }); return; }
    S.err = c; emit();
  });
  return true;
}
export async function signOutSync() { if (!auth) return; if (unsub) { unsub(); unsub = null; } await m.signOut(auth); }
