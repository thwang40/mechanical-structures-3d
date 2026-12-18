import * as THREE from "three";
import { Kit, thread, bar, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, G_T, G_STEPS, gDrop, gWick, gEnz, gCur, gMcu, makeGlucoseHud } from "./medviz.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.8)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 46; g.font = "bold 46px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 20) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.copy(pos); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fade = (s, on) => (s.material.opacity += ((on ? 1 : 0) - s.material.opacity) * 0.15);
function cutLathe(pts, seg = 72) { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, Math.PI / 4, 1.5 * Math.PI); g.computeVertexNormals(); return g; }
function cutMesh(K, id, pts, key, parent, arg, seg) { const m = K.mat(id, key, arg); m.side = THREE.DoubleSide; const mesh = new THREE.Mesh(cutLathe(pts, seg), m); return own(K, id, mesh, parent); }
// fin block: fins spaced along x, spanning h (y) and d (z), plus copper tubes along x
function finBlock(K, id, parent, { w, h, d, n, tubes = 3, key = "steel", arg, tubeKey = "copper" }) {
  const g = new THREE.Group(); parent.add(g);
  for (let i = 0; i < n; i++) K.add(id, box(0.0025, h, d), key, g, arg).position.set(-w / 2 + (i + 0.5) * (w / n), 0, 0);
  for (let j = 0; j < tubes; j++) for (const dz of [-d * 0.25, d * 0.25]) K.add(id, cyl(0.0045, w + 0.02, 10).rotateZ(Math.PI / 2), tubeKey, g).position.set(0, -h / 2 + (j + 0.5) * (h / tubes), dz);
  for (const s of [-1, 1]) K.add(id, box(0.006, h + 0.01, d + 0.006), "steel", g).position.set(s * (w / 2 + 0.006), 0, 0);
  return g;
}
const flame = (parent, r, n, y, x0 = 0, z0 = 0, tilt = -0.5, big = 1) => { const out = []; const fG = new THREE.ConeGeometry(0.008 * big, 0.045 * big, 10, 1, true).translate(0, 0.0225 * big, 0), fI = new THREE.ConeGeometry(0.0045 * big, 0.024 * big, 8, 1, true).translate(0, 0.012 * big, 0);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const g = new THREE.Group(); g.position.set(x0 + Math.cos(a) * r, y, z0 + Math.sin(a) * r); g.rotation.set(0, -a, tilt); parent.add(g); out.push({ g, o: glow(g, fG, 0x3a6bff, 0), i: glow(g, fI, 0x9fe8ff, 0), ph: Math.random() * 6 }); } return out; };
const setFlames = (fl, t, k) => { for (const f of fl) { const s = 1 + 0.18 * Math.sin(t * 14 + f.ph) + 0.1 * Math.sin(t * 23 + f.ph * 2); f.g.scale.set(1, s * (0.35 + 0.65 * k), 1); f.o.material.opacity = k * 0.55; f.i.material.opacity = k * 0.8; } };


// ---- extra helpers (v6A) ----
function inst(K, id, geo, key, parent, list, arg) { const m = new THREE.InstancedMesh(geo, K.mat(id, key, arg), list.length); const o = new THREE.Object3D();
  list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.instanceMatrix.needsUpdate = true; return own(K, id, m, parent); }
const wavePts = (a, b, amp, n, axis = "y") => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; const p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; const s = Math.sin(t * n * 0.5 * Math.PI) * amp; if (axis === "y") p[1] += s; else p[2] += s; out.push(p); } return out; };
const spiralPts = (r, y0, y1, turns, n = 40, x0 = 0, z0 = 0, dir = 1) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, a = dir * t * turns * TAU; out.push([x0 + Math.cos(a) * r, lerp(y0, y1, t), z0 + Math.sin(a) * r]); } return out; };
function cutLatheX(pts, seg = 64) { const g = cutLathe(pts, seg); g.rotateZ(-Math.PI / 2); return g; }


function stripeTex(c1 = "#2a3a5a", c2 = "#3a4c70") { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"); g.fillStyle = c1; g.fillRect(0, 0, 64, 64); g.fillStyle = c2; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8, 64, 4); g.strokeStyle = "rgba(255,255,255,0.15)"; for (let i = 0; i < 64; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
const zig = (a, b, n, amp) => { const out = [a]; for (let i = 1; i < n; i++) { const u = i / n; out.push([lerp(a[0], b[0], u) + (Math.random() - 0.5) * amp, lerp(a[1], b[1], u) + (Math.random() - 0.5) * amp, lerp(a[2], b[2], u) + (Math.random() - 0.5) * amp]); } out.push(b); return out; };

function lcdPanel(K, id, parent, w, h, draw, cw = 512, ch = 384) {
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const g = c.getContext("2d"); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); const mesh = own(K, id, new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), parent);
  let key = ""; const set = (s) => { const k = JSON.stringify(s); if (k === key) return; key = k; g.clearRect(0, 0, cw, ch); draw(g, cw, ch, s); tex.needsUpdate = true; }; return { mesh, set };
}
const FONT = (px, w = "bold") => w + " " + px + "px 'DejaVu Sans Mono', 'Consolas', ui-monospace, monospace";
function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.35); g.fill(); }
function dropIcon(g, x, y, s) { g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.9, y, x + s * 0.7, y + s * 0.8, x, y + s * 0.8); g.bezierCurveTo(x - s * 0.7, y + s * 0.8, x - s * 0.9, y, x, y - s); g.fill(); }
const LCD_BG = "#c9dcc4", LCD_INK = "#16241a";

// =============== Digital blood pressure monitor (v16: 6-step oscillometric animation + live chart HUD) ===============
// timeline (40 s loop): 1 inflate [0,5] · 2 slow release [5,11] · 3 oscillometric wiggles [11,23] · 4 envelope [23,29] · 5 calculate [29,35] · 6 display [35,40]
const BPT = 40, BSTEPS = [[0, 5], [5, 11], [11, 23], [23, 29], [29, 35], [35, 40]], BEAT = 1 / 1.5, SYS = 113, DIA = 66, MAP = 82;
function bpP(t) { // cuff pressure (mmHg)
  if (t < 0.5) return 0; if (t < 4.5) { const u = (t - 0.5) / 4; return 170 * (1 - Math.pow(1 - u, 1.6)); } if (t < 5) return 170;
  if (t < 11) return 170 - 35 * (t - 5) / 6; if (t < 23) return 135 - 85 * (t - 11) / 12; if (t < 35) return 50 - 12 * (t - 23) / 12;
  if (t < 36.5) return 38 * (1 - S01((t - 35) / 1.5)); return 0;
}
const tAtP = (p) => 11 + (135 - p) / 85 * 12; // in step 3 window
function bpA(p) { const d = p - MAP; return Math.exp(-0.5 * Math.pow(d / (d > 0 ? 28.35 : 21.09), 2)); } // envelope (1 at MAP; 0.55 at SYS; 0.75 at DIA)
const beatShape = (u) => (u < 0 ? 0 : u < 0.09 ? Math.sin((u / 0.09) * Math.PI / 2) : Math.exp(-(u - 0.09) / 0.16));
const beatK = (t) => Math.floor((t - 0.2) / BEAT), beatT = (k) => 0.2 + k * BEAT;
function bpAmpAt(k) { const tb = beatT(k); return tb < 5 || tb > 35 ? 0 : bpA(bpP(tb)); }
function bpOsc(t) { const k = beatK(t); return k < 0 ? 0 : bpAmpAt(k) * beatShape(t - beatT(k)); }
function bpOpen(t) { const p = bpP(t), k = beatK(t), b = k < 0 ? 0 : beatShape(t - beatT(k)), part = DIA + (SYS - DIA) * b; return S01((part - p + 4) / 16); }
const HUDL = { // per-language HUD labels (zh-TW / en show both)
  en: { cp: "Cuff pressure (mmHg)", wg: "Wiggles only (zoomed)", env: "Amplitude & envelope", xs: "Arm cross-section", art: "artery", cuff: "cuff", bone: "bone", fl: ["Blood: STOPPED", "Blood: SPURTS", "Blood: FLOWING"], ph: ["1 Inflate", "2 Slow release", "3 Oscillometric", "4 Envelope", "5 Calculate", "6 Result"], x4: "wiggles ×4", map: "peak = MAP", pul: "PUL" },
  "zh-TW": { cp: "袖帶壓力 Cuff pressure", wg: "只看小波動（放大）Wiggles", env: "振幅與包絡線 Envelope", xs: "手臂截面 Cross-section", art: "動脈", cuff: "袖帶", bone: "骨", fl: ["血流：停止 Stopped", "血流：一陣陣 Spurts", "血流：順暢 Flowing"], ph: ["1 加壓 Inflate", "2 慢慢洩氣 Release", "3 示波法 Oscillometric", "4 包絡線 Envelope", "5 算出血壓 Calculate", "6 顯示 Result"], x4: "波動×4", map: "最高點＝平均動脈壓 MAP", pul: "脈搏" },
  id: { cp: "Tekanan manset (mmHg)", wg: "Riak saja (diperbesar)", env: "Amplitudo & amplop", xs: "Penampang lengan", art: "arteri", cuff: "manset", bone: "tulang", fl: ["Darah: BERHENTI", "Darah: MENYEMBUR", "Darah: MENGALIR"], ph: ["1 Pompa", "2 Buang perlahan", "3 Osilometrik", "4 Amplop", "5 Hitung", "6 Hasil"], x4: "riak ×4", map: "puncak = MAP", pul: "NADI" },
  ja: { cp: "カフ圧 (mmHg)", wg: "揺れだけ（拡大）", env: "振幅と包絡線", xs: "腕の断面", art: "動脈", cuff: "カフ", bone: "骨", fl: ["血流：停止", "血流：断続", "血流：流れる"], ph: ["1 加圧", "2 ゆっくり排気", "3 オシロメトリック", "4 包絡線", "5 計算", "6 結果"], x4: "揺れ×4", map: "頂点＝平均血圧", pul: "脈拍" },
  fr: { cp: "Pression du brassard (mmHg)", wg: "Oscillations seules (zoom)", env: "Amplitude et enveloppe", xs: "Coupe du bras", art: "artère", cuff: "brassard", bone: "os", fl: ["Sang : ARRÊTÉ", "Sang : PAR JETS", "Sang : CIRCULE"], ph: ["1 Gonfler", "2 Dégonfler", "3 Oscillométrie", "4 Enveloppe", "5 Calcul", "6 Résultat"], x4: "oscill. ×4", map: "sommet = PAM", pul: "POULS" },
};
function makeBpHud() {
  const el = document.createElement("div"); el.className = "mech-hud bp-hud";
  const cv = document.createElement("canvas"); el.appendChild(cv);
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "hud-min"; btn.textContent = "–"; btn.title = "Hide / show chart"; el.appendChild(btn);
  let min = localStorage.getItem("ms3d.bpHudMin") === "1"; const setMin = () => { el.classList.toggle("min", min); btn.textContent = min ? "📈" : "–"; }; setMin();
  btn.onclick = (e) => { e.stopPropagation(); min = !min; localStorage.setItem("ms3d.bpHudMin", min ? "1" : "0"); setMin(); };
  const g = cv.getContext("2d"); let W = 0, H = 0, dpr = 1;
  function draw(tc) {
    if (min || !el.isConnected) return;
    const cw = el.clientWidth, ch = el.clientHeight; if (!cw || !ch) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); if (cw !== W || ch !== H || cv.width !== Math.round(cw * dpr)) { W = cw; H = ch; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const dark = document.documentElement.dataset.theme === "dark", lg = document.documentElement.lang || "en", T = HUDL[lg] || HUDL.en;
    const ink = dark ? "#e6edf7" : "#1e293b", mute = dark ? "rgba(230,237,247,.55)" : "rgba(30,41,59,.55)", grid = dark ? "rgba(255,255,255,.09)" : "rgba(15,23,42,.08)";
    const cP = dark ? "#5fb8ff" : "#1d6fd8", cO = dark ? "#3ae07a" : "#119a4a", cE = dark ? "#ffb347" : "#d97706", cR = "#e0405a";
    const sm_ = W < 480, fs = sm_ ? 10 : 11.5, F = (px, b) => (b ? "700 " : "500 ") + px + "px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
    const p = bpP(tc), step = BSTEPS.findIndex(([a, b]) => tc >= a && tc < b);
    // ---- left: arm cross-section ----
    const LW = Math.min(H * 0.82, W * 0.3), cx = LW / 2 + 4, cy = H * 0.42, R = Math.min(LW * 0.34, H * 0.27);
    g.font = F(fs - 1, 1); g.fillStyle = mute; g.textAlign = "center"; g.fillText(T.xs, cx, 12);
    const ring = 3 + 9 * p / 170; g.strokeStyle = "#3a5a9a"; g.globalAlpha = 0.85; g.lineWidth = ring; g.beginPath(); g.arc(cx, cy, R + ring / 2 + 1, 0, TAU); g.stroke(); g.globalAlpha = 1;
    const Rs = R * (1 - 0.06 * p / 170); g.fillStyle = dark ? "#c98e74" : "#f2b89a"; g.beginPath(); g.arc(cx, cy, Rs, 0, TAU); g.fill();
    g.fillStyle = "#f4efe6"; g.beginPath(); g.arc(cx, cy + Rs * 0.08, Rs * 0.26, 0, TAU); g.fill();
    const f = bpOpen(tc), ra = Rs * 0.2, ax = cx, ay = cy - Rs * 0.52;
    g.fillStyle = "#7a1020"; g.beginPath(); g.ellipse(ax, ay, ra * (1 + 0.45 * (1 - f)), ra * (0.1 + 0.9 * f), 0, 0, TAU); g.fill();
    g.fillStyle = "#ff3b4e"; g.beginPath(); g.ellipse(ax, ay, ra * (0.8 + 0.4 * (1 - f)), Math.max(0.3, ra * 0.78 * f), 0, 0, TAU); g.fill();
    if (p > 30) { g.strokeStyle = "#3a8aff"; g.lineWidth = 1.6; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.5, r1 = R + ring + 9, r0 = R + ring + 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.stroke(); } }
    g.font = F(fs - 2); g.fillStyle = ink; g.textAlign = "left"; g.fillText(T.art, ax + ra * 1.5 + 2, ay - 2);
    const fl = p < 1 || p < DIA - 4 ? 2 : p > SYS + 6 ? 0 : 1; g.font = F(fs - 1, 1); g.textAlign = "center"; g.fillStyle = fl === 0 ? cR : fl === 1 ? cE : cO; g.fillText(T.fl[fl], cx, H - 30);
    g.font = F(sm_ ? 20 : 24, 1); g.fillStyle = ink; g.fillText(String(Math.round(p)), cx - 10, H - 8); g.font = F(fs - 1); g.fillStyle = mute; g.textAlign = "left"; g.fillText("mmHg", cx + (sm_ ? 10 : 14), H - 8);
    if (bpOsc(tc) > 0.25 && tc < 35) { g.fillStyle = cR; heart(g, cx + R + 4, H - 16, 7); }
    // ---- right: charts ----
    const x0 = LW + 30, x1 = W - 8, top0 = 22, top1 = H * 0.52, bot0 = H * 0.6, bot1 = H - 14, TX = 38;
    const X = (t) => x0 + (x1 - x0) * t / TX, YP = (v) => top1 - (top1 - top0) * v / 180;
    g.strokeStyle = grid; g.lineWidth = 1; g.font = F(fs - 2); g.fillStyle = mute; g.textAlign = "right";
    for (const v of [0, 60, 120, 180]) { g.beginPath(); g.moveTo(x0, YP(v)); g.lineTo(x1, YP(v)); g.stroke(); g.fillText(String(v), x0 - 3, YP(v) + 3); }
    g.beginPath(); g.moveTo(x0, bot1); g.lineTo(x1, bot1); g.stroke();
    g.textAlign = "left"; g.font = F(fs - 1, 1); g.fillStyle = cP; g.fillText(T.cp, x0 + 2, 11);
    g.textAlign = "right"; g.fillStyle = cR; g.fillText(T.ph[Math.max(0, step)], x1, 11);
    const tEnd = Math.min(tc, TX);
    g.strokeStyle = cP; g.lineWidth = 1.8; g.beginPath(); for (let t = 0; t <= tEnd; t += 0.03) { const y = YP(bpP(t) + 4 * 3 * bpOsc(t)); t === 0 ? g.moveTo(X(t), y) : g.lineTo(X(t), y); } g.stroke();
    g.fillStyle = cP; g.beginPath(); g.arc(X(tEnd), YP(p), 3.2, 0, TAU); g.fill();
    if (tc > 11 && tc < 35) { g.font = F(fs - 2); g.fillStyle = mute; g.textAlign = "left"; g.fillText(T.x4, X(5.3), YP(170) + 9); }
    // bottom: wiggles / bars / envelope
    const BH = bot1 - bot0, YO = (a) => bot1 - BH * a;
    g.textAlign = "left"; g.font = F(fs - 1, 1); g.fillStyle = tc >= 23 ? cE : cO; if (tc >= 5) g.fillText(tc >= 23 ? T.env : T.wg, x0 + 2, bot0 - 3);
    if (tc >= 5) { g.globalAlpha = tc >= 23 ? 0.3 : 1; g.strokeStyle = cO; g.lineWidth = 1.4; g.beginPath(); let st = false; for (let t = 5; t <= Math.min(tEnd, 35); t += 0.02) { const y = YO(0.92 * bpOsc(t)); st ? g.lineTo(X(t), y) : (g.moveTo(X(t), y), (st = true)); } g.stroke(); g.globalAlpha = 1; }
    if (tc >= 23) {
      const reveal = 5 + S01((tc - 23) / 3.5) * (Math.min(tc, 35) - 5), bw = Math.max(2, (x1 - x0) / TX * BEAT * 0.5);
      g.fillStyle = cE; for (let k = beatK(5) + 1; beatT(k) <= Math.min(reveal, 35); k++) { const a = bpAmpAt(k); if (a < 0.02) continue; const x = X(beatT(k) + 0.09); g.globalAlpha = 0.75; g.fillRect(x - bw / 2, YO(0.92 * a), bw, BH * 0.92 * a); } g.globalAlpha = 1;
      if (tc >= 26.5) { const te = 5 + S01((tc - 26.5) / 2) * (Math.min(tc, 35) - 5); g.strokeStyle = cE; g.lineWidth = 2.4; g.beginPath(); for (let t = 5; t <= te; t += 0.05) { const y = YO(0.92 * bpA(bpP(t))); t === 5 ? g.moveTo(X(t + 0.09), y) : g.lineTo(X(t + 0.09), y); } g.stroke(); }
    }
    if (tc >= 29) {
      const mk = [[MAP, 1, "MAP " + MAP, 29], [SYS, 0.55, "SYS " + SYS, 30.6], [DIA, 0.75, "DIA " + DIA, 32.2]];
      const xm = X(tAtP(MAP) + 0.09);
      for (const [pv, frac, lab, t0] of mk) { if (tc < t0) continue; const k = S01((tc - t0) / 0.6), x = X(tAtP(pv) + 0.09), y = YO(0.92 * frac);
        g.globalAlpha = k; g.setLineDash([4, 3]); g.strokeStyle = pv === MAP ? cE : cR; g.lineWidth = 1.3;
        if (pv !== MAP) { g.beginPath(); g.moveTo(xm, y); g.lineTo(x, y); g.stroke(); }
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, YP(pv)); g.stroke(); g.setLineDash([]);
        g.fillStyle = pv === MAP ? cE : cR; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); g.beginPath(); g.arc(x, YP(pv), 3.5, 0, TAU); g.fill();
        g.font = F(fs, 1); g.textAlign = pv === SYS ? "right" : "left"; const tw = g.measureText(lab).width, bx = pv === SYS ? x - 6 - tw : x + 6, by = YP(pv) - (pv === MAP ? 14 : pv === DIA ? -14 : 6);
        g.fillStyle = dark ? "rgba(10,16,28,.85)" : "rgba(255,255,255,.9)"; g.fillRect(bx - 3, by - fs, tw + 6, fs + 4); g.fillStyle = pv === MAP ? cE : cR; g.textAlign = "left"; g.fillText(lab, bx, by);
        if (pv !== MAP) { g.font = F(fs - 2, 1); g.textAlign = pv === SYS ? "right" : "left"; g.fillText(Math.round(frac * 100) + "%", pv === SYS ? x - 5 : x + 5, y - 4); }
        else { g.font = F(fs - 2, 1); g.textAlign = "center"; g.fillText(T.map, x, YO(0.92) - 4 < bot0 + 2 ? bot0 + 9 : YO(0.92) - 4); }
        g.globalAlpha = 1; }
    }
    if (tc >= 35.3) { const k = S01((tc - 35.3) / 0.6); g.globalAlpha = k; const bw = sm_ ? 118 : 150, bh = sm_ ? 50 : 58, bx = x1 - bw, by = top0 + 2;
      g.fillStyle = dark ? "rgba(10,16,28,.92)" : "rgba(255,255,255,.95)"; g.strokeStyle = cR; g.lineWidth = 1.5; g.beginPath(); g.roundRect(bx, by, bw, bh, 8); g.fill(); g.stroke();
      g.fillStyle = ink; g.textAlign = "left"; g.font = F(sm_ ? 13 : 15, 1); g.fillText("SYS " + SYS + "  DIA " + DIA, bx + 8, by + bh * 0.45); g.font = F(sm_ ? 11 : 12.5, 1); g.fillStyle = cR; g.fillText(T.pul + " 73 /min", bx + 8, by + bh * 0.82); g.globalAlpha = 1; }
  }
  return { el, draw };
}
export function buildBloodPressureMonitor() {
  const K = new Kit(); const AX = -0.13, AY = 0.1;
  const ar = K.group("arm"); const sk = K.mat("arm", "clearPlastic", "s"); sk.color.set(0xf2b89a); sk.opacity = 0.32; sk.side = THREE.DoubleSide;
  own(K, "arm", new THREE.Mesh(cutLatheX([[0, -0.14], [0.058, -0.14], [0.064, 0], [0.06, 0.14], [0, 0.14]], 64), sk), ar).position.set(AX, AY, 0);
  K.add("arm", cyl(0.014, 0.28, 20).rotateZ(Math.PI / 2), "white", ar).position.set(AX, AY - 0.012, -0.012);
  const mu = K.mat("arm", "clearPlastic", "m"); mu.color.set(0xc05050); mu.opacity = 0.18; own(K, "arm", new THREE.Mesh(cyl(0.045, 0.27, 32).rotateZ(Math.PI / 2), mu), ar).position.set(AX, AY - 0.005, -0.012);
  const aG = new THREE.Group(); aG.position.set(AX, AY + 0.024, 0.026); ar.add(aG); K.add("arm", cyl(0.0095, 0.29, 24).rotateZ(Math.PI / 2), "clearPlastic", aG, "a"); { const am = K.mat("arm", "clearPlastic", "a"); am.color.set(0xd01828); am.opacity = 0.62; }
  const aGlow = glow(aG, cyl(0.013, 0.29, 20).rotateZ(Math.PI / 2), 0xff3040, 0);
  const cf = K.group("cuff"); const cM = K.mat("cuff", "clearPlastic", "c"); cM.color.set(0x3a5a9a); cM.opacity = 0.42; cM.side = THREE.DoubleSide;
  own(K, "cuff", new THREE.Mesh(cutLatheX([[0.078, -0.085], [0.094, -0.085], [0.096, 0.0], [0.094, 0.085], [0.078, 0.085], [0.078, -0.085]], 64), cM), cf).position.set(AX, AY, 0);
  const bM = K.mat("cuff", "clearPlastic", "b"); bM.color.set(0x8fd0ff); bM.opacity = 0.5; bM.side = THREE.DoubleSide; const bG = new THREE.Group(); bG.position.set(AX, AY, 0); cf.add(bG);
  own(K, "cuff", new THREE.Mesh(cutLatheX([[0.062, -0.072], [0.077, -0.072], [0.077, 0.072], [0.062, 0.072], [0.062, -0.072]], 64), bM), bG);
  const MG = new THREE.Group(); MG.position.set(0.15, 0, 0.0); MG.rotation.y = 0.42; MG.scale.setScalar(1.3); K.root.add(MG); MG.updateMatrixWorld(true);
  const pE = MG.localToWorld(V(-0.1, 0.04, 0.02)); const tubePts = [[AX + 0.03, AY + 0.096, 0.02], [AX + 0.05, AY + 0.15, 0.03], [-0.01, 0.16, 0.06], [pE.x - 0.05, 0.08, pE.z + 0.03], [pE.x, pE.y, pE.z]];
  K.add("cuff", tube(tubePts, 0.0048, 64), "white", cf, "t"); K.mat("cuff", "white", "t").color.set(0xb8c0cc);
  const hs = K.group("housing", MG, true); K.add("housing", rbox(0.2, 0.07, 0.16, 0.02), "glass", hs, 0xdfe8f4).position.set(0, 0.035, 0);
  for (const x of [-0.04, 0.04]) K.add("housing", cyl(0.007, 0.004, 20), "blue", hs).position.set(x, 0.071, 0.06);
  const pb = K.group("pcb", MG); K.add("pcb", box(0.18, 0.004, 0.14), "white", pb, "g").position.set(0, 0.006, 0); K.mat("pcb", "white", "g").color.set(0x1a7a40);
  const chip = K.add("pcb", box(0.026, 0.004, 0.026), "black", pb); chip.position.set(0.03, 0.01, 0.035); for (let i = 0; i < 4; i++) K.add("pcb", box(0.008, 0.003, 0.005), "black", pb).position.set(-0.02 + i * 0.012, 0.0095, 0.05);
  const cGlow = glow(pb, new THREE.BoxGeometry(0.034, 0.008, 0.034), 0xffb347, 0); cGlow.position.set(0.03, 0.011, 0.035);
  K.add("pcb", cyl(0.006, 0.012, 16), "dark", pb).position.set(0.07, 0.014, 0.04);
  const pu = K.group("pump", MG); const PX = -0.055; K.add("pump", cyl(0.014, 0.032, 24).rotateZ(Math.PI / 2), "dark", pu).position.set(PX, 0.03, -0.025);
  K.add("pump", cyl(0.018, 0.014, 32).rotateZ(Math.PI / 2), "white", pu).position.set(PX + 0.023, 0.03, -0.025); const dia = K.add("pump", cyl(0.015, 0.003, 32).rotateZ(Math.PI / 2), "black", pu); dia.position.set(PX + 0.032, 0.03, -0.025);
  K.add("pump", tube([[PX + 0.03, 0.045, -0.025], [PX - 0.01, 0.05, 0.0], [-0.1, 0.04, 0.02]], 0.003, 24), "white", pu, "h"); K.mat("pump", "white", "h").color.set(0xb8c0cc);
  const va = K.group("valve", MG); const vX = 0.005; K.add("valve", cyl(0.011, 0.026, 24).rotateZ(Math.PI / 2), "copper", va).position.set(vX, 0.03, -0.03);
  const plg = K.add("valve", cyl(0.0042, 0.04, 12).rotateZ(Math.PI / 2), "steel", va); plg.position.set(vX, 0.03, -0.03); K.add("valve", cyl(0.005, 0.012, 12), "white", va).position.set(vX + 0.018, 0.04, -0.03);
  const vGlow = glow(va, new THREE.SphereGeometry(0.008, 12, 8), 0x9fe0ff, 0); vGlow.position.set(vX + 0.018, 0.05, -0.03);
  const se = K.group("sensor", MG); const sX = 0.055; K.add("sensor", box(0.018, 0.008, 0.018), "black", se).position.set(sX, 0.012, -0.025); K.add("sensor", cyl(0.0032, 0.016, 12), "steel", se).position.set(sX, 0.022, -0.025);
  K.add("sensor", box(0.008, 0.0012, 0.008), "brass", se).position.set(sX, 0.0168, -0.025);
  K.add("sensor", tube([[sX, 0.03, -0.025], [sX - 0.02, 0.05, -0.01], [vX, 0.045, -0.03]], 0.0025, 20), "white", se, "h"); K.mat("sensor", "white", "h").color.set(0xb8c0cc);
  const sGlow = glow(se, new THREE.SphereGeometry(0.013, 14, 10), 0x3ae07a, 0); sGlow.position.set(sX, 0.014, -0.025);
  const lc = K.group("lcd", MG); const LG = new THREE.Group(); LG.position.set(0, 0.11, 0.035); LG.rotation.set(-0.36, 0.14, 0, "YXZ"); lc.add(LG);
  K.add("lcd", rbox(0.17, 0.115, 0.014, 0.012), "white", LG, "z").position.z = -0.008; K.add("lcd", box(0.06, 0.05, 0.03), "white", lc, "z").position.set(0, 0.075, 0.025);
  const L1 = lcdPanel(K, "lcd", LG, 0.15, 0.095, (g, w, h, s) => {
    g.fillStyle = LCD_BG; g.fillRect(0, 0, w, h); g.fillStyle = LCD_INK; g.textBaseline = "alphabetic";
    if (s.m === "res") { const rows = [["SYS", s.sys, "mmHg"], ["DIA", s.dia, "mmHg"], ["PUL", s.pul, "/min"]];
      rows.forEach((r, i) => { const y = 112 + i * 112; g.font = FONT(34); g.textAlign = "left"; g.fillText(r[0], 22, y - 40); g.font = FONT(22, "normal"); g.fillText(r[2], 22, y - 10); g.font = FONT(104); g.textAlign = "right"; g.fillText(String(r[1]), w - 70, y); });
      heart(g, w - 36, 330, 20);
    } else { g.font = FONT(30); g.textAlign = "left"; g.fillText(s.m === "inf" ? "INFLATING" : s.m === "calc" ? "CALCULATING" : "MEASURING", 22, 52); g.font = FONT(170); g.textAlign = "right"; g.fillText(String(s.p), w - 30, 250); g.font = FONT(30, "normal"); g.fillText("mmHg", w - 30, 300); if (s.b) heart(g, 60, 320, 26); g.fillRect(22, 352, Math.max(4, (w - 44) * s.p / 180), 14); }
    g.strokeStyle = "rgba(22,36,26,0.25)"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  }); L1.mesh.position.z = 0.0065;
  let tcNow = 0; const phase = () => BSTEPS.findIndex(([a, b]) => tcNow >= a && tcNow < b);
  K.flow({ pts: [...tubePts].reverse(), c0: 0x3a8aff, n: 10, speed: 0.14, size: 0.012, active: () => (tcNow > 0.5 && tcNow < 4.6 ? 1 : 0) });
  K.flow({ pts: [[vX + 0.018, 0.05, -0.03], [vX + 0.018, 0.12, -0.03]], parent: MG, c0: 0x9fe0ff, n: 4, speed: 0.05, size: 0.01, active: () => (tcNow >= 5 && tcNow < 35 ? 1 : 0) });
  K.flow({ pts: [[vX + 0.018, 0.05, -0.03], [vX + 0.03, 0.16, -0.03]], parent: MG, c0: 0xcff2ff, n: 12, speed: 0.3, size: 0.014, active: () => (tcNow >= 35 && tcNow < 36.6 ? 1 : 0) });
  K.flow({ pts: tubePts, c0: 0x3ae07a, n: 6, speed: 0.16, size: 0.012, active: () => (tcNow >= 11 && tcNow < 35 ? Math.min(1, bpOsc(tcNow) * 3) : 0) });
  K.flow({ pts: [[AX - 0.15, AY + 0.024, 0.026], [AX, AY + 0.024, 0.026], [AX + 0.15, AY + 0.024, 0.026]], c0: 0xffd6dc, n: 16, speed: 0.12, size: 0.008, active: () => bpOpen(tcNow) });
  const lb = [label(K.root, "1 INFLATE ↑", "#3a8aff", V(-0.1, 0.27, 0.06), 0.15), label(K.root, "2 SLOW RELEASE", "#2aa0d0", V(0.12, 0.2, -0.08), 0.17), label(K.root, "3 PULSE WIGGLES", "#2ab85a", V(AX, AY + 0.16, 0.08), 0.17), label(K.root, "4 ENVELOPE", "#d97706", V(0.2, 0.08, 0.14), 0.15), label(K.root, "5 SYS · MAP · DIA", "#d97706", V(0.2, 0.08, 0.14), 0.17), label(K.root, "SYS 113 / DIA 66", "#e0405a", V(0.2, 0.27, 0.08), 0.2)];
  const hud = makeBpHud();
  // step camera targets (world): [target, radius, dir]
  const CAMS = [[[-0.11, 0.11, 0.0], 0.17, [0.55, 0.45, 1.0]], [[0.13, 0.05, -0.02], 0.13, [0.35, 0.95, 0.9]], [[-0.02, 0.1, 0.0], 0.25, [0.35, 0.5, 1.0]], [[0.16, 0.05, 0.03], 0.16, [0.3, 0.9, 1.0]], [[0.16, 0.06, 0.03], 0.16, [0.3, 0.9, 1.0]], [[0.168, 0.14, 0.04], 0.11, [0.25, 0.4, 1.0]]];
  return { K, closeup: "valve", closeDir: [0.7, 0.9, 2.0], steps: BSTEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { arm: [-0.08, 0, 0], cuff: [-0.04, 0.1, 0.08], housing: [0.06, 0.16, 0], pcb: [0.05, -0.08, 0], pump: [-0.02, 0.06, -0.12], valve: [0.04, 0.09, -0.14], sensor: [0.1, 0.05, -0.1], lcd: [0.08, 0.14, 0.12] },
    animate(t) { const tc = ((t % BPT) + BPT) % BPT; tcNow = tc; const ph = phase(), p = bpP(tc);
      const f = bpOpen(tc), osc = bpOsc(tc), sy = 0.12 + 0.88 * f;
      aG.scale.set(1, sy, 1 + 0.35 * (1 - f)); aGlow.material.opacity = f > 0.05 && p > 1 ? f * 0.45 * (0.4 + 0.6 * osc) : 0;
      const s = 1 - 0.1 * p / 170; bG.scale.set(1, s, s); bM.opacity = 0.3 + 0.4 * p / 170;
      dia.position.x = PX + 0.032 + (tc > 0.5 && tc < 4.6 ? 0.002 * Math.sin(t * 90) : 0);
      plg.position.x = vX + (tc >= 5 && tc < 36.6 ? (tc >= 35 ? 0.008 : 0.004) : 0); vGlow.material.opacity = tc >= 5 && tc < 36.6 ? (tc >= 35 ? 0.9 : 0.35 + 0.15 * Math.sin(t * 20)) : 0;
      sGlow.material.opacity = tc >= 5 && tc < 35 ? Math.min(1, osc * 1.4) : 0; cGlow.material.opacity = tc >= 23 && tc < 35.3 ? 0.35 + 0.25 * Math.sin(t * 9) : 0;
      if (tc >= 35.3) L1.set({ m: "res", sys: SYS, dia: DIA, pul: 73 }); else L1.set({ m: tc < 5 ? "inf" : tc >= 23 ? "calc" : "meas", p: Math.round(p), b: osc > 0.25 });
      lb.forEach((l, i) => fade(l, i === ph));
      hud.draw(tc);
    } };
}

// =============== Blood glucose meter (v18: 6-step 36s loop + 2D diagram) ===============
export function buildBloodGlucoseMeter() {
  const K = new Kit(); const M = new THREE.Group(); M.position.set(0, 0.21, 0); M.rotation.set(-0.3, 0.5, 0, "YXZ"); K.root.add(M);
  const hs = K.group("housing", M, true); K.add("housing", rbox(0.12, 0.2, 0.032, 0.03), "glass", hs, 0xdfe8f4);
  for (const x of [-0.025, 0.025]) K.add("housing", cyl(0.009, 0.004, 24).rotateX(Math.PI / 2), "blue", hs).position.set(x, -0.045, 0.016);
  for (const x of [-0.022, 0.022]) K.add("housing", box(0.012, 0.01, 0.026), "black", hs).position.set(x, -0.097, 0);
  const pb = K.group("pcb", M); K.add("pcb", box(0.1, 0.17, 0.003), "white", pb, "g").position.set(0, -0.003, -0.004); K.mat("pcb", "white", "g").color.set(0x1a7a40);
  K.add("pcb", box(0.016, 0.016, 0.003), "black", pb).position.set(0.022, -0.06, -0.001); K.add("pcb", box(0.024, 0.024, 0.003), "black", pb).position.set(-0.02, -0.06, -0.001);
  for (let i = 0; i < 3; i++) K.add("pcb", box(0.005, 0.003, 0.002), "dark", pb).position.set(-0.03 + i * 0.012, -0.035, -0.001);
  const ampGlow = glow(pb, box(0.02, 0.02, 0.004), 0x3ae07a, 0); ampGlow.position.set(0.022, -0.06, -0.001);
  const mcuGlow = glow(pb, box(0.028, 0.028, 0.004), 0x5fb8ff, 0); mcuGlow.position.set(-0.02, -0.06, -0.001);
  const bt = K.group("battery", M); K.add("battery", cyl(0.02, 0.0064, 48).rotateX(Math.PI / 2), "steel", bt).position.set(0.022, 0.05, -0.0095); K.add("battery", cyl(0.016, 0.0066, 48).rotateX(Math.PI / 2), "dark", bt).position.set(0.022, 0.05, -0.0095);
  K.add("battery", box(0.006, 0.03, 0.002), "brass", bt).position.set(0.0, 0.05, -0.0063);
  const ct = K.group("contacts", M); for (const x of [-0.009, 0, 0.009]) { K.add("contacts", box(0.0032, 0.022, 0.0015).rotateX(0.25), "brass", ct).position.set(x, -0.083, 0.003); K.add("contacts", new THREE.SphereGeometry(0.0022, 10, 8), "brass", ct).position.set(x, -0.092, 0.0018); }
  K.add("contacts", box(0.04, 0.006, 0.006), "black", ct).position.set(0, -0.072, 0.002);
  const lc = K.group("lcd", M); K.add("lcd", box(0.1, 0.086, 0.002), "black", lc).position.set(0, 0.035, 0.0158);
  const L2 = lcdPanel(K, "lcd", lc, 0.09, 0.075, (g, w, h, s) => {
    if (s.m === "off") { g.fillStyle = "#4a5a52"; g.fillRect(0, 0, w, h); return; }
    g.fillStyle = LCD_BG; g.fillRect(0, 0, w, h); g.fillStyle = LCD_INK; g.font = FONT(30); g.textAlign = "left"; g.fillText("07:20", 22, 46); g.textAlign = "right"; g.fillText("12/18", w - 22, 46);
    g.textAlign = "center";
    if (s.m === "ready") { g.fillStyle = "#b0182a"; dropIcon(g, w / 2, 190, 60); g.fillStyle = LCD_INK; g.font = FONT(34); g.fillText("APPLY BLOOD", w / 2, 330); }
    else if (s.m === "cnt") { g.font = FONT(200); g.fillText(String(s.n), w / 2, 270); g.font = FONT(30); g.fillText("ANALYZING", w / 2, 340); }
    else { g.font = FONT(200); g.fillText("96", w / 2 - 30, 270); g.font = FONT(40); g.textAlign = "left"; g.fillText("mg/dL", w / 2 + 110, 270); g.textAlign = "center"; g.font = FONT(30); g.fillText("FASTING  ✓", w / 2, 340); }
    g.strokeStyle = "rgba(22,36,26,0.25)"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  }); L2.mesh.position.set(0, 0.035, 0.0170);
  const sgs = {}; for (const id of ["strip", "enzyme", "electrodes"]) { const g = new THREE.Group(); K.group(id, M).add(g); sgs[id] = g; }
  const S = sgs.strip, E = sgs.enzyme, R = sgs.electrodes;
  K.add("strip", box(0.036, 0.14, 0.0016), "white", S).position.set(0, -0.145, 0);
  const cv = K.mat("strip", "clearPlastic", "c"); cv.color.set(0xe8f4ff); cv.opacity = 0.35; own(K, "strip", new THREE.Mesh(box(0.036, 0.034, 0.0012), cv), S).position.set(0, -0.197, 0.0024);
  K.add("strip", box(0.036, 0.04, 0.0006), "blue", S, "l").position.set(0, -0.118, 0.0011); K.mat("strip", "blue", "l").color.set(0x3a6ad0);
  const drop = K.add("strip", new THREE.SphereGeometry(0.0085, 24, 16), "ruby", S); drop.position.set(0, -0.217, 0.003);
  const fill = K.add("strip", box(0.012, 0.03, 0.0009).translate(0, 0.015, 0), "ruby", S); fill.position.set(0, -0.214, 0.0019);
  const eM = K.mat("enzyme", "clearPlastic", "e"); eM.color.set(0xf0d040); eM.opacity = 0.6; own(K, "enzyme", new THREE.Mesh(box(0.02, 0.016, 0.0008), eM), E).position.set(0, -0.2, 0.0014);
  const eGlow = glow(E, box(0.024, 0.02, 0.003), 0xffe060, 0); eGlow.position.set(0, -0.2, 0.0016);
  [[-0.009, "brass"], [0, "dark"], [0.009, "brass"]].forEach(([x, k]) => { K.add("electrodes", box(0.0035, 0.125, 0.0004), k, R).position.set(x, -0.145, 0.001); K.add("electrodes", box(0.007, 0.012, 0.0005), k, R).position.set(x, -0.088, 0.001); });
  let curActive = 0;
  K.flow({ pts: [[-0.009, -0.2, 0.0035], [-0.009, -0.14, 0.0035], [-0.009, -0.088, 0.0035]], parent: R, c0: 0xffb03a, n: 6, speed: 0.06, size: 0.007, active: () => curActive });
  K.flow({ pts: [[0.009, -0.088, 0.0035], [0.009, -0.14, 0.0035], [0.009, -0.2, 0.0035]], parent: R, c0: 0xffb03a, n: 6, speed: 0.06, size: 0.007, active: () => curActive });
  K.flow({ pts: [[0.0, -0.075, 0.004], [0.02, -0.065, 0.002], [-0.02, -0.06, 0.002]], parent: M, c0: 0x3ae07a, n: 5, speed: 0.05, size: 0.006, active: () => curActive });
  const lb = [
    label(M, "1 BLOOD DROP", "#e0405a", V(-0.085, -0.215, 0.025), 0.13),
    label(M, "2 CAPILLARY", "#e0405a", V(-0.085, -0.195, 0.025), 0.13),
    label(M, "3 ENZYME → e⁻", "#f0b020", V(0.085, -0.195, 0.025), 0.14),
    label(M, "4 µA CURRENT", "#f09a20", V(0.088, -0.13, 0.025), 0.14),
    label(M, "5 MCU CONVERT", "#5fb8ff", V(-0.085, -0.06, 0.025), 0.14),
    label(M, "6 96 mg/dL ✓", "#3ae07a", V(0.0, 0.105, 0.025), 0.14),
  ];
  const hud = makeGlucoseHud();
  const CAMS = [
    [[0, 0.02, 0], 0.11, [0.45, 0.15, 1.0]],
    [[0, 0.03, 0], 0.11, [0.45, 0.15, 1.0]],
    [[0, 0.03, 0], 0.11, [0.55, 0.15, 1.0]],
    [[0, 0.09, 0], 0.13, [0.55, 0.15, 1.0]],
    [[0, 0.16, 0], 0.13, [0.4, 0.15, 1.0]],
    [[0, 0.24, 0], 0.12, [0.35, 0.15, 1.0]],
  ];
  return { K, closeup: "electrodes", closeDir: [0.4, 0.15, 1.7], steps: G_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0, -0.06], lcd: [0, 0.03, 0.06], pcb: [0, 0, -0.03], battery: [0.04, 0.06, -0.09], contacts: [0, -0.01, 0.04], strip: [0, -0.04, 0.02], enzyme: [0, -0.06, 0.05], electrodes: [0, -0.05, 0.035] },
    animate(t) {
      const tc = ((t % G_T) + G_T) % G_T, ph = stepIdx(G_STEPS, tc);
      const ins = tc < 1.2 ? S01(tc / 1.1) : tc > 35.2 ? 1 - S01((tc - 35.2) / 0.7) : 1;
      S.position.y = E.position.y = R.position.y = -0.065 * (1 - ins);
      const dr = gDrop(tc), wk = gWick(tc), ez = gEnz(tc), cu = gCur(tc);
      drop.scale.setScalar(Math.max(0.001, dr * (1 - 0.55 * wk)));
      fill.scale.y = Math.max(0.001, wk);
      eGlow.material.opacity = ez > 0.05 && tc < 34.5 ? ez * (0.35 + 0.25 * Math.sin(t * 9)) : 0;
      curActive = ph === 3 || ph === 4 ? cu : 0;
      ampGlow.material.opacity = ph === 3 || ph === 4 ? 0.35 + 0.25 * Math.sin(t * 12) : 0;
      mcuGlow.material.opacity = ph === 4 ? 0.4 + 0.25 * Math.sin(t * 10) : 0;
      if (tc < 0.8) L2.set({ m: "off" });
      else if (ph < 4) L2.set({ m: "ready" });
      else if (ph === 4) L2.set({ m: "cnt", n: Math.max(1, 5 - Math.floor((tc - 24) / 1.15)) });
      else L2.set({ m: "res" });
      lb.forEach((l, i) => (i === ph ? fade(l, true) : (l.material.opacity = 0)));
      hud.draw(tc);
    } };
}
