// v17: live 2D diagram panels (HUD) for the X-ray machine and the ultrasound machine, synced to the 3D loop time tc
const TAU = Math.PI * 2;
const c01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (x) => { x = c01(x); return x * x * (3 - 2 * x); };
export const stepIdx = (S, tc) => Math.max(0, S.findIndex(([a, b]) => tc >= a && tc < b));

export function makeHud(key, cls, icon, title, paint) {
  const el = document.createElement("div"); el.className = "mech-hud med-hud " + cls;
  const cv = document.createElement("canvas"); el.appendChild(cv);
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "hud-min"; btn.title = title; btn.setAttribute("aria-label", title); el.appendChild(btn);
  const LS = "ms3d.hudMin." + key; let min = localStorage.getItem(LS) === "1";
  const setMin = () => { el.classList.toggle("min", min); btn.textContent = min ? icon : "–"; }; setMin();
  btn.onclick = (e) => { e.stopPropagation(); min = !min; localStorage.setItem(LS, min ? "1" : "0"); setMin(); };
  const g = cv.getContext("2d"); let W = 0, H = 0;
  function draw(tc) {
    if (min || !el.isConnected) return;
    const cw = el.clientWidth, ch = el.clientHeight; if (!cw || !ch) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cw !== W || ch !== H || cv.width !== Math.round(cw * dpr)) { W = cw; H = ch; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const dark = document.documentElement.dataset.theme === "dark", lg = document.documentElement.lang || "en";
    const C = { dark, ink: dark ? "#e6edf7" : "#1e293b", mute: dark ? "rgba(230,237,247,.62)" : "rgba(30,41,59,.62)", grid: dark ? "rgba(255,255,255,.12)" : "rgba(15,23,42,.12)",
      hl: dark ? "rgba(255,190,90,.8)" : "rgba(217,119,6,.8)", hlBg: dark ? "rgba(255,190,90,.07)" : "rgba(217,119,6,.06)", box: dark ? "rgba(10,16,28,.88)" : "rgba(255,255,255,.94)" };
    const F = (px, b) => (b ? "700 " : "500 ") + px + "px system-ui, -apple-system, 'Noto Sans TC', 'Noto Sans JP', sans-serif";
    const fit = (text, x, y, maxW, px, bold, align = "left", color) => { let p = px; g.font = F(p, bold); while (g.measureText(text).width > maxW && p > 6.5) { p -= 0.5; g.font = F(p, bold); } g.textAlign = align; if (color) g.fillStyle = color; g.textBaseline = "alphabetic"; g.fillText(text, x, y); return g.measureText(text).width; };
    const small = W < 480;
    // three columns with active highlight
    const gap = small ? 5 : 8, cols = [], ws = paint.cols;
    let x = 4; const tot = W - 8 - gap * (ws.length - 1);
    ws.forEach((w) => { cols.push([x, x + tot * w]); x += tot * w + gap; });
    paint(g, W, H, tc, { C, F, fit, lg, small, cols, frame: (i, on, label, fs) => {
      const [a, b] = cols[i]; g.lineWidth = on ? 1.6 : 1; g.strokeStyle = on ? C.hl : C.grid; g.fillStyle = on ? C.hlBg : "transparent";
      g.beginPath(); g.roundRect(a, 3, b - a, H - 6, 8); if (on) g.fill(); g.stroke();
      fit(label, a + 6, small ? 13 : 15, b - a - 12 - (i === cols.length - 1 ? 16 : 0), fs, true, "left", on ? C.hl : C.mute);
    } });
  }
  return { el, draw };
}
const chips = (g, x, y, w, items, fit, C, fs) => { // legend chips [color, text] in a row, inside width w
  const cw = w / items.length; g.fillStyle = C.box; g.fillRect(x, y - fs - 3, w, fs + 7);
  items.forEach(([col, t], i) => { const cx = x + i * cw + 3; g.fillStyle = col; g.strokeStyle = "rgba(128,128,128,.8)"; g.lineWidth = 1; g.fillRect(cx, y - fs + 1, fs - 2, fs - 2); g.strokeRect(cx, y - fs + 1, fs - 2, fs - 2); fit(t, cx + fs + 1, y, cw - fs - 5, fs, true, "left", C.ink); });
};

// ======================= X-ray =======================
export const X_T = 40, X_STEPS = [[0, 6], [6, 12], [12, 19], [19, 25], [25, 32], [32, 40]];
export const xHeat = (tc) => (tc < 0.3 ? 0 : tc < 38.5 ? sm((tc - 0.3) / 3) : 1 - sm((tc - 38.5) / 1.2));
export const xKV = (tc) => (tc < 6.4 ? 0 : tc < 38.5 ? 120 * sm((tc - 6.4) / 3.2) : 120 * (1 - sm((tc - 38.5) / 1)));
export const xRay = (tc) => (tc < 12.6 ? 0 : tc < 38.6 ? sm((tc - 12.6) / 1.2) : 1 - sm((tc - 38.6) / 0.8));
export const xOpen = (tc) => (tc < 19.6 ? 1 : tc < 39 ? 1 - 0.62 * sm((tc - 19.6) / 3.6) : 0.38 + 0.62 * sm((tc - 39) / 0.9));
export const xPass = (tc) => (tc < 25.3 ? 0 : tc < 39 ? sm((tc - 25.3) / 3) : 1 - sm((tc - 39) / 0.9));
export const xImg = (tc) => (tc < 32.4 ? 0 : tc < 39.2 ? sm((tc - 32.4) / 4.6) : 1);
const XL = {
  en: { a: "X-ray tube", b: "Where the energy goes", b2: "How much gets through", c: "Detector image", heat: "Heat", xr: "X-ray", air: "Air", soft: "Soft tissue", bone: "Bone", wait: "No X-rays yet", leg: ["bone", "soft", "air"], col: "collimator", cool: "oil + spin cool it" },
  "zh-TW": { a: "X 光管 Tube", b: "能量去哪裡 Energy", b2: "能穿過多少 Passes", c: "平板影像 Image", heat: "熱 Heat", xr: "X 光", air: "空氣 Air", soft: "軟組織 Soft", bone: "骨頭 Bone", wait: "還沒有 X 光", leg: ["骨＝白", "軟＝灰", "空氣＝黑"], col: "準直器", cool: "油＋旋轉散熱" },
  id: { a: "Tabung sinar-X", b: "Ke mana energinya", b2: "Yang bisa tembus", c: "Gambar detektor", heat: "Panas", xr: "Sinar-X", air: "Udara", soft: "Jaringan lunak", bone: "Tulang", wait: "Belum ada sinar-X", leg: ["tulang", "lunak", "udara"], col: "kolimator", cool: "oli + putaran" },
  ja: { a: "X 線管", b: "エネルギーの行き先", b2: "通り抜ける量", c: "検出器の画像", heat: "熱", xr: "X 線", air: "空気", soft: "軟部組織", bone: "骨", wait: "まだ X 線なし", leg: ["骨＝白", "軟＝灰", "空気＝黒"], col: "コリメータ", cool: "油と回転で冷却" },
  fr: { a: "Tube à rayons X", b: "Où va l’énergie", b2: "Ce qui traverse", c: "Image du détecteur", heat: "Chaleur", xr: "Rayons X", air: "Air", soft: "Tissus mous", bone: "Os", wait: "Pas encore de rayons X", leg: ["os", "mous", "air"], col: "collimateur", cool: "huile + rotation" },
};
let handCache = null;
function handImg(s) { // simplified hand radiograph: black air, gray soft tissue, white bone (normalized 0..1 coords)
  if (handCache && handCache.width === s) return handCache;
  const c = document.createElement("canvas"); c.width = c.height = s; const g = c.getContext("2d"); const P = (x, y) => [x * s, y * s];
  g.fillStyle = "#05070a"; g.fillRect(0, 0, s, s); g.lineCap = "round"; g.lineJoin = "round";
  const F = [[0.2, 0.52, 0.06, 0.36], [0.33, 0.5, 0.34, 0.12], [0.47, 0.5, 0.48, 0.06], [0.6, 0.5, 0.62, 0.1], [0.72, 0.53, 0.78, 0.22]]; // finger base -> tip
  g.strokeStyle = "#6b7684"; g.fillStyle = "#6b7684";
  g.beginPath(); g.ellipse(...P(0.47, 0.64), 0.21 * s, 0.17 * s, 0, 0, TAU); g.fill();
  g.lineWidth = 0.22 * s; g.beginPath(); g.moveTo(...P(0.47, 0.75)); g.lineTo(...P(0.47, 1.02)); g.stroke();
  g.lineWidth = 0.085 * s; for (const f of F) { g.beginPath(); g.moveTo(...P(f[0], f[1])); g.lineTo(...P(f[2], f[3])); g.stroke(); }
  g.strokeStyle = "#f3f6fa"; g.fillStyle = "#f3f6fa"; g.shadowColor = "#fff"; g.shadowBlur = s * 0.02;
  for (const x of [0.41, 0.53]) { g.lineWidth = 0.045 * s; g.beginPath(); g.moveTo(...P(x, 1.02)); g.lineTo(...P(x + (x < 0.47 ? 0.01 : -0.01), 0.82)); g.stroke(); }
  for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(...P(0.39 + (i % 4) * 0.05, 0.75 + Math.floor(i / 4) * 0.045), 0.02 * s, 0, TAU); g.fill(); }
  F.forEach((f, k) => { const bx = 0.38 + k * 0.045 - (k === 0 ? 0.03 : 0), by = 0.72; const lerp = (a, b, u) => a + (b - a) * u;
    g.lineWidth = 0.03 * s; g.beginPath(); g.moveTo(...P(bx, by)); g.lineTo(...P(f[0], f[1] + 0.02)); g.stroke();
    const n = k === 0 ? 2 : 3; for (let j = 0; j < n; j++) { const u0 = (j + 0.12) / n, u1 = (j + 0.88) / n; g.lineWidth = (0.028 - j * 0.004) * s; g.beginPath(); g.moveTo(...P(lerp(f[0], f[2], u0), lerp(f[1], f[3], u0))); g.lineTo(...P(lerp(f[0], f[2], u1), lerp(f[1], f[3], u1))); g.stroke(); } });
  handCache = c; return c;
}
function paintX(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = XL[lg] || XL.en, st = stepIdx(X_STEPS, tc), fs = small ? 9.5 : 11.5, fs2 = small ? 8.5 : 10.5;
  const heat = xHeat(tc), kv = xKV(tc), ray = xRay(tc), open = xOpen(tc), pass = xPass(tc), img = xImg(tc);
  const cE = "#3ab8ff", cH = "#ff8a2a", cX = C.dark ? "#b79bff" : "#7a5af0";
  frame(0, st <= 3, T.a, fs); frame(1, st === 2 || st === 4, st >= 4 ? T.b2 : T.b, fs); frame(2, st === 5, T.c, fs);
  // ---- A: tube ----
  { const [a, b] = cols[0], w = b - a, ty = small ? 20 : 24, th = small ? 30 : 46, my = ty + th / 2;
    g.strokeStyle = C.dark ? "rgba(200,230,255,.55)" : "rgba(60,90,130,.5)"; g.lineWidth = 1.2; g.beginPath(); g.roundRect(a + 6, ty, w - 12, th, th / 2); g.stroke();
    const fx0 = a + 14, fx1 = a + 14 + w * 0.12, ax = b - 6 - w * 0.2;
    const fc = heat > 0.05 ? "rgb(255," + Math.round(140 + 100 * heat) + "," + Math.round(60 + 160 * heat) + ")" : C.mute;
    if (heat > 0.05) { const gr = g.createRadialGradient(fx0 + (fx1 - fx0) / 2, my, 1, fx0 + (fx1 - fx0) / 2, my, th * 0.5); gr.addColorStop(0, "rgba(255,170,60," + 0.55 * heat + ")"); gr.addColorStop(1, "rgba(255,170,60,0)"); g.fillStyle = gr; g.fillRect(fx0 - th / 2, ty, fx1 - fx0 + th, th); }
    g.strokeStyle = fc; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 6; i++) { const x = fx0 + (fx1 - fx0) * i / 6, y = my + (i % 2 ? -th * 0.16 : th * 0.16); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    fit("−", a + 9, my + fs * 0.35, 8, fs, true, "left", C.mute);
    // anode disc (spins)
    const sp = tc * (kv > 5 ? 9 : 1.5); g.fillStyle = C.dark ? "#8c8f96" : "#7a7f88"; g.beginPath(); g.ellipse(ax, my, w * 0.045, th * 0.42, 0, 0, TAU); g.fill();
    g.strokeStyle = C.dark ? "#e6edf7" : "#334155"; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, my); g.lineTo(ax + Math.cos(sp) * w * 0.04, my + Math.sin(sp) * th * 0.38); g.stroke();
    fit("+", ax + w * 0.055, my + fs * 0.35, b - 8 - ax - w * 0.055, fs, true, "left", C.mute);
    if (st >= 2 && ray > 0) { for (let k = 0; k < 3; k++) { const yy = ty - 1 - ((tc * 6 + k * 4) % 10); g.strokeStyle = "rgba(255,138,42," + 0.8 * ray + ")"; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 8; i++) { const x = ax - 8 + k * 6 + Math.sin(i * 1.4 + tc * 8) * 1.5, y = ty + th * 0.3 - i * (th * 0.08); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.globalAlpha = 1; void yy; } }
    // electrons
    if (heat > 0.05) { const n = 12; for (let i = 0; i < n; i++) { let x, y; const ph = i * 1.618;
        if (kv > 5) { const u = ((tc * 0.9 + i / n) % 1); x = fx1 + (ax - w * 0.05 - fx1) * Math.pow(u, 1.6); y = my + Math.sin(ph * 7) * th * 0.12 * (1 - u); }
        else { x = fx1 + 3 + (Math.sin(tc * 3 + ph * 5) * 0.5 + 0.5) * 8 * heat; y = my + Math.sin(tc * 4 + ph * 3) * th * 0.3 * heat; }
        g.fillStyle = cE; g.globalAlpha = Math.min(1, heat * 1.2); g.beginPath(); g.arc(x, y, small ? 1.6 : 2, 0, TAU); g.fill(); } g.globalAlpha = 1;
      if (kv > 5) fit("e⁻ →", fx1 + (ax - fx1) * 0.35, my - th * 0.22, w * 0.3, fs2, true, "left", cE); }
    // focal spot + beam + collimator
    const fy = my + th * 0.25, fxp = ax - w * 0.045;
    if (ray > 0) { const gr = g.createRadialGradient(fxp, fy, 0, fxp, fy, 7); gr.addColorStop(0, "rgba(255,250,200," + ray + ")"); gr.addColorStop(1, "rgba(255,250,200,0)"); g.fillStyle = gr; g.beginPath(); g.arc(fxp, fy, 7, 0, TAU); g.fill(); }
    const by = ty + th + (small ? 10 : 14), bot = H - 7, hwB = Math.min(w * 0.34, fxp - a - 10) * open, hwC = hwB * (by - fy) / (bot - fy);
    if (ray > 0) { g.fillStyle = cX; g.globalAlpha = 0.28 * ray; g.beginPath(); g.moveTo(fxp, fy); g.lineTo(fxp + hwB, bot); g.lineTo(fxp - hwB, bot); g.closePath(); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = cX; g.globalAlpha = 0.6 * ray; g.setLineDash([3, 3]); g.lineWidth = 1; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(fxp, fy); g.lineTo(fxp + k * hwB * 0.6, bot); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1; }
    const bl = small ? 16 : 24; g.fillStyle = C.dark ? "#5b6270" : "#475569"; g.fillRect(fxp - hwC - bl, by - 3, bl, 6); g.fillRect(fxp + hwC, by - 3, Math.min(bl, b - 4 - fxp - hwC), 6);
    if (st === 3) fit(T.col, fxp - hwC - bl - 3, by + 3, fxp - hwC - bl - a - 9, fs2, true, "right", C.hl);
    const ly = H - 8; fit((heat > 0.05 ? Math.round(2000 * heat) : 20) + " °C", a + 7, ly - (small ? 12 : 15), Math.max(20, fxp - hwB - a - 12), fs2, true, "left", heat > 0.05 ? cH : C.mute);
    fit(Math.round(kv) + " kV", a + 7, ly, Math.max(20, fxp - hwB - a - 12), small ? 11 : 13, true, "left", kv > 5 ? cE : C.mute);
  }
  // ---- B: energy split (steps 1-4) / transmission (steps 5-6) ----
  { const [a, b] = cols[1], w = b - a, x0 = a + 7, x1 = b - 7;
    if (st < 4) { const k = st >= 2 ? sm((tc - 12.6) / 2.5) : 0, y0 = small ? 26 : 32, bh = small ? 14 : 20;
      g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, x1 - x0, bh);
      if (k > 0) { const xw = (x1 - x0) * 0.99 * k; g.fillStyle = cH; g.fillRect(x0, y0, xw, bh); g.fillStyle = cX; g.fillRect(x0 + xw, y0, Math.max(2, (x1 - x0) * 0.012) * k, bh);
        const ly = y0 + bh + (small ? 12 : 15); fit(T.heat + " 99%", x0, ly, (x1 - x0) * 0.58, fs, true, "left", cH); fit(T.xr + " 1%", x1, ly, (x1 - x0) * 0.4, fs, true, "right", cX);
        fit("↳ " + T.cool, x0, ly + (small ? 13 : 17), x1 - x0, fs2, false, "left", C.mute);
        if (!small || H > 110) { const yy = ly + (small ? 26 : 36); if (yy < H - 6) fit("e⁻ → " + T.heat + " + " + T.xr, x0, yy, x1 - x0, fs2, false, "left", C.mute); }
      } else fit("…", x0 + 4, y0 + bh - 3, 20, fs, true, "left", C.mute);
    } else {
      const rows = [[T.air, 0.98, "#05070a"], [T.soft, 0.62, "#6b7684"], [T.bone, 0.12, "#f3f6fa"]], top = small ? 22 : 28, rh = (H - 8 - top) / 3;
      rows.forEach(([lab, v, sw], i) => { const y = top + i * rh, k = c01(pass * 1.4 - i * 0.2); const lw = (x1 - x0) * 0.42, bx = x0 + lw + 4, bw = x1 - bx - (small ? 24 : 30);
        g.fillStyle = sw; g.strokeStyle = "rgba(128,128,128,.8)"; g.lineWidth = 1; const sq = small ? 7 : 9; g.fillRect(x0, y + rh / 2 - sq / 2, sq, sq); g.strokeRect(x0, y + rh / 2 - sq / 2, sq, sq);
        fit(lab, x0 + sq + 3, y + rh / 2 + fs * 0.35, lw - sq - 3, fs, true, "left", C.ink);
        g.strokeStyle = C.grid; g.strokeRect(bx, y + rh / 2 - 4, bw, 8); g.fillStyle = cX; g.fillRect(bx, y + rh / 2 - 4, bw * v * k, 8);
        fit(Math.round(v * 100 * k) + "%", x1, y + rh / 2 + fs * 0.35, small ? 22 : 28, fs, true, "right", cX); });
    } }
  // ---- C: detector image ----
  { const [a, b] = cols[2], top = small ? 18 : 22, s = Math.max(10, Math.min(b - a - 12, H - top - 7)), ix = a + (b - a - s) / 2, iy = top;
    g.fillStyle = "#05070a"; g.fillRect(ix, iy, s, s);
    const hi = handImg(Math.round(s * 2));
    if (st === 4 || (st === 5 && img < 1)) { g.globalAlpha = st === 4 ? 0.18 * pass : 0.22; g.drawImage(hi, ix, iy, s, s); g.globalAlpha = 1; }
    if (img > 0) { const rows = s * img; g.drawImage(hi, 0, 0, hi.width, hi.height * img, ix, iy, s, rows); if (img < 1) { g.fillStyle = "rgba(160,220,255,.9)"; g.fillRect(ix, iy + rows - 1, s, 2); } }
    if (st < 4) fit(T.wait, ix + s / 2, iy + s / 2 + 3, s - 8, fs2, true, "center", "rgba(200,210,225,.75)");
    if (st === 5 && img > 0.8) { g.globalAlpha = sm((img - 0.8) / 0.2); chips(g, ix, iy + s - 3, s, [["#f3f6fa", T.leg[0]], ["#6b7684", T.leg[1]], ["#05070a", T.leg[2]]], fit, C, small ? 8 : 9.5); g.globalAlpha = 1; }
  }
}
paintX.cols = [0.38, 0.32, 0.3];
export const makeXrayHud = () => makeHud("xray", "xray-hud", "🩻", "Hide / show diagram", paintX);

// ======================= Ultrasound =======================
export const U_T = 40, U_STEPS = [[0, 6], [6, 12], [12, 19], [19, 25], [25, 32], [32, 40]];
export const uGel = (tc) => (tc < 0.6 ? 0 : tc < 39.2 ? sm((tc - 0.6) / 4) : 1 - sm((tc - 39.2) / 0.7));
export const uSweep = (tc) => (tc < 32.4 ? 0 : sm((tc - 32.4) / 5.6));
const BND = [[0.3, 0.5], [1.2, 0.35], [2.0, 0.95], [3.0, 0.8], [4.2, 0.6]], DMAX = 5, V = 1540, TUS = (d) => (2 * d * 0.01 / V) * 1e6, TMAX = 70; // depth cm, strength; µs
const UL = {
  en: { a: "Probe & body", b: "Echo trace (A-mode)", c: "Picture (B-mode)", gel: "gel", air: "air gap: 99.9% bounces back", skin: "skin", ves: "vessel", tx: "SEND", rx: "LISTEN", mhz: "2+ MHz", wait: "waiting for echoes…", c1: "d = v·t ÷ 2", c2: "= 1540 m/s × 26 µs ÷ 2 ≈ 2 cm", none: "No image yet", leg: ["strong", "weak", "fluid"], line: "1 scan line", t: "time (µs)" },
  "zh-TW": { a: "探頭與身體 Probe", b: "回波訊號 A-mode", c: "灰階影像 B-mode", gel: "凝膠", air: "空氣縫：99.9% 彈回", skin: "皮膚", ves: "血管", tx: "發射", rx: "接收", mhz: "2+ MHz", wait: "等回波中…", c1: "深度 d = v·t ÷ 2", c2: "= 1540 m/s × 26 µs ÷ 2 ≈ 2 cm", none: "還沒有影像", leg: ["強＝白", "弱＝灰", "液體＝黑"], line: "1 條掃描線", t: "時間 (µs)" },
  id: { a: "Probe & tubuh", b: "Jejak gema (A-mode)", c: "Gambar (B-mode)", gel: "gel", air: "celah udara: 99,9% memantul", skin: "kulit", ves: "pembuluh", tx: "KIRIM", rx: "DENGAR", mhz: "2+ MHz", wait: "menunggu gema…", c1: "d = v·t ÷ 2", c2: "= 1540 m/s × 26 µs ÷ 2 ≈ 2 cm", none: "Belum ada gambar", leg: ["kuat", "lemah", "cairan"], line: "1 garis pindai", t: "waktu (µs)" },
  ja: { a: "プローブと体", b: "エコー波形 Aモード", c: "画像 Bモード", gel: "ゼリー", air: "空気のすき間：99.9% 反射", skin: "皮ふ", ves: "血管", tx: "送信", rx: "受信", mhz: "2+ MHz", wait: "エコー待ち…", c1: "深さ d = v·t ÷ 2", c2: "= 1540 m/s × 26 µs ÷ 2 ≈ 2 cm", none: "まだ画像なし", leg: ["強＝白", "弱＝灰", "液体＝黒"], line: "走査線 1 本", t: "時間 (µs)" },
  fr: { a: "Sonde et corps", b: "Trace d’écho (mode A)", c: "Image (mode B)", gel: "gel", air: "lame d’air : 99,9 % renvoyé", skin: "peau", ves: "vaisseau", tx: "ÉMET", rx: "ÉCOUTE", mhz: "2+ MHz", wait: "attente des échos…", c1: "d = v·t ÷ 2", c2: "= 1540 m/s × 26 µs ÷ 2 ≈ 2 cm", none: "Pas encore d’image", leg: ["fort", "faible", "liquide"], line: "1 ligne", t: "temps (µs)" },
};
let sonoCache = null;
export function sonoImg(s) { // B-mode slice: bright skin line, darker fat, bright fascia, speckled muscle, black vessel with bright walls, organ boundary
  if (sonoCache && sonoCache.width === s) return sonoCache;
  const c = document.createElement("canvas"); c.width = c.height = s; const g = c.getContext("2d"); const im = g.createImageData(s, s), d = im.data;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const vx = 0.45, vr = 0.5 / DMAX, vy = 2.5 / DMAX;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const u = x / s, dep = y / s * DMAX; let v;
    if (dep < 0.3) v = 70 + rnd() * 50; else if (dep < 1.2) v = 35 + rnd() * 35; else if (dep < 4.2) v = 70 + rnd() * 70; else v = 95 + rnd() * 60;
    const ln = (dd, w, add) => { if (Math.abs(dep - dd) < w) v += add * (1 - Math.abs(dep - dd) / w); };
    ln(0.3, 0.08, 140); ln(1.2, 0.09, 120); ln(4.2 + 0.25 * Math.sin(u * 5), 0.1, 130);
    const rr = Math.hypot((u - vx) * 1.0, y / s - vy); if (rr < vr * 0.86) v = 4 + rnd() * 10; else if (rr < vr * 1.08) v = 200 + rnd() * 55;
    v *= 1 - 0.25 * dep / DMAX; const k = (y * s + x) * 4; d[k] = d[k + 1] = d[k + 2] = Math.max(0, Math.min(255, v)); d[k + 3] = 255; }
  g.putImageData(im, 0, 0); sonoCache = c; return c;
}
function paintU(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = UL[lg] || UL.en, st = stepIdx(U_STEPS, tc), fs = small ? 9.5 : 11.5, fs2 = small ? 8.5 : 10.5;
  const cT = "#2ad0ff", cR = "#ffb03a", gel = uGel(tc), sw = uSweep(tc);
  frame(0, st <= 3, T.a, fs); frame(1, st === 3 || st === 4, T.b, fs); frame(2, st >= 4, T.c, fs);
  // ---- A: probe, gel and tissue ----
  { const [a, b] = cols[0], w = b - a, pw = w * 0.44, px = a + (w - pw) / 2, py = small ? 18 : 22, ph = small ? 12 : 18, face = py + ph;
    const gy = face + (small ? 4 : 5), y1 = H - 7, D = (dep) => gy + (y1 - gy) * dep / DMAX;
    // tissue layers
    const lay = [[0, 0.3, "#e9a98c"], [0.3, 1.2, "#e8cf7a"], [1.2, 4.2, "#b5524f"], [4.2, DMAX, "#7a2a3a"]];
    g.save(); g.beginPath(); g.roundRect(a + 4, gy, w - 8, y1 - gy, 4); g.clip();
    for (const [d0, d1, col] of lay) { g.fillStyle = col; g.globalAlpha = C.dark ? 0.55 : 0.45; g.fillRect(a + 4, D(d0), w - 8, D(d1) - D(d0)); } g.globalAlpha = 1;
    const vcx = a + w * 0.5, vcy = D(2.5), vr = (D(3.0) - D(2.0)) / 2; g.fillStyle = "#3a0a12"; g.beginPath(); g.arc(vcx, vcy, vr, 0, TAU); g.fill(); g.strokeStyle = "#ff8a8a"; g.lineWidth = 1.5; g.stroke();
    // pulse going down (step 3) / echoes coming up (step 4) / burst at the face (step 2)
    if (st === 2) { const u = ((tc - 12) % 3.5) / 3.5, dep = u * DMAX; g.strokeStyle = cT; g.lineWidth = 2.2; g.globalAlpha = 0.9; g.beginPath(); g.ellipse(vcx, D(dep), pw * 0.5, 3, 0, 0, Math.PI); g.stroke();
      for (const [bd, s] of BND) if (bd < dep) { const k = c01(1 - (dep - bd) / 1.6); if (k <= 0) continue; g.strokeStyle = cR; g.globalAlpha = k * s; g.lineWidth = 1.5; const yy = D(bd) - (dep - bd) / DMAX * (y1 - gy); if (yy > gy) { g.beginPath(); g.ellipse(vcx, yy, pw * 0.35, 2.5, 0, Math.PI, TAU); g.stroke(); } } g.globalAlpha = 1; }
    if (st === 3) { const u = ((tc - 19) % 3) / 3; for (const [bd, s] of BND) { const yy = D(bd) - u * (D(bd) - gy) * 1.2 - 2; if (yy < gy || yy > y1) continue; g.strokeStyle = cR; g.globalAlpha = s; g.lineWidth = 1.8; g.beginPath(); g.ellipse(vcx, yy, pw * 0.42, 2.5, 0, Math.PI, TAU); g.stroke(); } g.globalAlpha = 1; }
    if (st === 5) { const sx = a + 6 + (w - 12) * sw; g.strokeStyle = cT; g.globalAlpha = 0.8; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, gy); g.lineTo(sx, y1); g.stroke(); g.globalAlpha = 1; }
    if (st === 4) { g.strokeStyle = cT; g.setLineDash([3, 3]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(vcx, gy); g.lineTo(vcx, D(2.0)); g.stroke(); g.setLineDash([]); }
    g.restore();
    // depth ticks
    for (const dd of [0, 2, 4]) { g.fillStyle = C.mute; g.fillRect(a + 4, D(dd), 4, 1); fit(dd + (dd ? "" : "") , a + 10, D(dd) + (dd ? 3 : 8), 10, fs2 - 1, false, "left", C.ink); }
    fit("cm", a + 6, y1 - 1, 16, fs2 - 1, false, "left", C.ink);
    if (st >= 1 || gel > 0.6) fit(T.ves, b - 6, vcy + 3, b - 8 - (vcx + vr + 3), fs2, true, "right", C.ink);
    // gel / air
    g.fillStyle = "#8fe0ff"; g.globalAlpha = 0.85; g.fillRect(px - 4, face, (pw + 8) * gel, gy - face); g.globalAlpha = 1;
    if (st === 0 && gel < 0.75) { g.strokeStyle = "#ff5a5a"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px + pw * 0.7, face + 1); g.lineTo(px + pw * 0.8, face + 1 + (gy - face)); g.lineTo(px + pw * 0.9, face + 1); g.stroke(); }
    // probe
    g.fillStyle = C.dark ? "#d8e4f2" : "#94a3b8"; g.beginPath(); g.roundRect(px, py, pw, ph, [4, 4, 1, 1]); g.fill();
    g.fillStyle = "#3a3330"; g.fillRect(px + 3, face - (small ? 6 : 8), pw - 6, small ? 3 : 4);
    const vib = st === 1 ? Math.abs(Math.sin(tc * 40)) * (((tc - 6) % 1.5) < 0.6 ? 1 : 0.15) : st === 2 ? 0.25 : 0; const rx = st === 3 || st === 4;
    g.strokeStyle = rx ? cR : cT; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 12; i++) { const x = px + 3 + (pw - 6) * i / 12, y = face - 2 + (i % 2 ? -1 : 1) * 1.6 * vib; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    const sideW = px - a - 6, rW = b - px - pw - 6;
    if (st === 0) fit(gel < 0.75 ? T.air : T.gel, a + w / 2, gy + (small ? 12 : 15), w - 12, fs2, true, "center", gel < 0.75 ? "#ff5a5a" : "#0e7490");
    if (st === 1) fit(T.mhz, px + pw + 3, py + ph * 0.75, rW, fs2, true, "left", cT);
    if (st >= 1 && st <= 4) fit(rx ? T.rx : T.tx, px - 3, py + ph * 0.75, sideW, fs2, true, "right", rx ? cR : cT);
  }
  // ---- B: A-mode trace ----
  { const [a, b] = cols[1], x0 = a + 8, x1 = b - 8, top = small ? 24 : 30, base = H * (small ? 0.6 : 0.6), X = (t) => x0 + (x1 - x0) * t / TMAX;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, base); g.lineTo(x1, base); g.stroke();
    for (const t of [0, 26, 52]) { g.beginPath(); g.moveTo(X(t), base); g.lineTo(X(t), base + 3); g.stroke(); fit(String(t), X(t), base + (small ? 11 : 13), 18, fs2 - 0.5, false, "center", C.mute); }
    fit("µs", x1, base + (small ? 11 : 13), 16, fs2 - 0.5, false, "right", C.mute);
    const cur = st === 3 ? TMAX * sm((tc - 19.3) / 5) : st >= 4 ? TMAX : -1;
    if (cur < 0) fit(T.wait, (x0 + x1) / 2, (top + base) / 2 + 3, x1 - x0, fs2, true, "center", C.mute);
    else { const amp = base - top; g.strokeStyle = C.dark ? "#3ae07a" : "#119a4a"; g.lineWidth = 1.4; g.beginPath();
      for (let t = 0; t <= cur; t += 0.25) { let v = 0.03 * Math.sin(t * 9 + tc * 30); for (const [bd, s] of BND) { const dt = t - TUS(bd); v += s * Math.exp(-dt * dt / 0.5) * Math.abs(Math.cos(dt * 3)); } const y = base - amp * Math.min(1, Math.max(0, v)); t ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke();
      if (st === 3) { g.strokeStyle = C.hl; g.beginPath(); g.moveTo(X(cur), top); g.lineTo(X(cur), base); g.stroke(); }
      if (st >= 4) { const tv = TUS(2.0), xv = X(tv); g.setLineDash([3, 3]); g.strokeStyle = C.hl; g.beginPath(); g.moveTo(xv, top - 2); g.lineTo(xv, base); g.stroke(); g.setLineDash([]);
        fit("26 µs · " + T.ves, xv + 3, top + 6, x1 - xv - 3, fs2, true, "left", C.hl);
        // brightness dots under the spikes
        for (const [bd, s] of BND) { const v = Math.round(40 + 215 * s); g.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; g.strokeStyle = "rgba(128,128,128,.8)"; g.beginPath(); g.arc(X(TUS(bd)), base - 0, 2.6, 0, TAU); g.fill(); g.stroke(); } } }
    if (st === 4) { fit(T.c1, x0 - 2, H - (small ? 19 : 24), x1 - x0 + 4, fs, true, "left", C.ink); fit(T.c2, x0 - 2, H - (small ? 8 : 10), x1 - x0 + 4, fs2, true, "left", C.hl); }
    else if (st >= 3) fit(T.t, (x0 + x1) / 2, H - (small ? 8 : 10), x1 - x0, fs2, false, "center", C.mute);
  }
  // ---- C: B-mode image ----
  { const [a, b] = cols[2], top = small ? 18 : 22, s = Math.max(10, Math.min(b - a - 12, H - top - 7)), ix = a + (b - a - s) / 2, iy = top;
    g.fillStyle = "#000"; g.fillRect(ix, iy, s, s); const im = sonoImg(Math.round(s * 2));
    if (st === 4) { const lx = 0.45, lw = Math.max(3, s / 22), k = sm((tc - 25.5) / 2.5); g.drawImage(im, im.width * lx - im.width / 44, 0, im.width / 22, im.height * k, ix + s * lx - lw / 2, iy, lw, s * k);
      fit(T.line, ix + s * lx + lw, iy + s - 4, s * (1 - lx) - lw - 2, fs2, true, "left", "#9fe8ff"); }
    if (st === 5) { const wv = s * sw; g.drawImage(im, 0, 0, im.width * sw, im.height, ix, iy, wv, s); if (sw < 1) { g.fillStyle = "rgba(42,208,255,.9)"; g.fillRect(ix + wv - 1, iy, 2, s); } }
    if (st < 4) fit(T.none, ix + s / 2, iy + s / 2 + 3, s - 8, fs2, true, "center", "rgba(200,210,225,.75)");
    if (st === 5 && sw > 0.85) { g.globalAlpha = sm((sw - 0.85) / 0.15); chips(g, ix, iy + s - 3, s, [["#f3f6fa", T.leg[0]], ["#7c7c7c", T.leg[1]], ["#000", T.leg[2]]], fit, C, small ? 8 : 9.5); g.globalAlpha = 1; }
  }
}
paintU.cols = [0.36, 0.34, 0.3];
export const makeUltrasoundHud = () => makeHud("us", "us-hud", "📈", "Hide / show diagram", paintU);

// ======================= v18 Batch 1: Glucose, Bulb, Phone, Lock =======================

// ---- 1. Blood glucose meter ----
export const G_T = 36, G_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export const gDrop = (tc) => (tc < 1.2 ? 0 : tc < 5.8 ? sm((tc - 1.2) / 2.2) : tc < 35 ? 1 : 1 - sm((tc - 35) / 0.8));
export const gWick = (tc) => (tc < 6.4 ? 0 : tc < 11.5 ? sm((tc - 6.4) / 4.2) : tc < 35 ? 1 : 1 - sm((tc - 35) / 0.8));
export const gEnz = (tc) => (tc < 12.4 ? 0 : tc < 17.5 ? sm((tc - 12.4) / 3.5) : tc < 35 ? 1 : 1 - sm((tc - 35) / 0.8));
export const gCur = (tc) => (tc < 18.4 ? 0 : tc < 34.5 ? sm((tc - 18.4) / 3.2) : 1 - sm((tc - 34.5) / 1));
export const gMcu = (tc) => (tc < 24.3 ? 0 : tc < 29.5 ? sm((tc - 24.3) / 4.8) : 1);
const GL = {
  en: { a: "Test strip cutaway", b: "Current (µA) vs time", c: "Meter readout", drop: "Blood drop", cap: "Capillary", enz: "Enzyme", elec: "Electrons e⁻", wait: "Waiting for blood", fast: "Fasting 70–99 ✓", cars: "1 glucose → electrons" },
  "zh-TW": { a: "試紙剖面 Strip", b: "電流曲線 Current (µA)", c: "血糖讀數 Readout", drop: "血滴", cap: "毛細吸液", enz: "酵素層", elec: "電子 e⁻", wait: "等待血滴進入", fast: "空腹正常 70–99 ✓", cars: "每顆糖 → 放電子" },
  id: { a: "Potongan strip", b: "Arus (µA) vs waktu", c: "Hasil alat", drop: "Tetes darah", cap: "Kapiler", enz: "Enzim", elec: "Elektron e⁻", wait: "Menunggu darah", fast: "Puasa 70–99 ✓", cars: "1 glukosa → elektron" },
  ja: { a: "試験紙の断面", b: "電流 (µA) と時間", c: "測定結果", drop: "血液の一滴", cap: "毛細管", enz: "酵素層", elec: "電子 e⁻", wait: "血液を待機中", fast: "空腹時正常 70–99 ✓", cars: "糖 → 電子を放出" },
  fr: { a: "Coupe de bandelette", b: "Courant (µA) vs temps", c: "Lecture", drop: "Goutte", cap: "Capillaire", enz: "Enzyme", elec: "Électrons e⁻", wait: "En attente de sang", fast: "À jeun 70–99 ✓", cars: "1 glucose → électrons" },
};
function paintG(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = GL[lg] || GL.en, st = stepIdx(G_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st === 3 || st === 4, T.b, fs); frame(2, st >= 4, T.c, fs);
  const dr = gDrop(tc), wk = gWick(tc), ez = gEnz(tc), cu = gCur(tc), mc = gMcu(tc);
  // A: capillary strip cutaway + enzyme + electrons
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, cy = H * 0.56, sh = Math.min(34, H * 0.34);
    // strip body
    g.fillStyle = C.dark ? "rgba(210,225,245,.14)" : "rgba(30,50,90,.08)"; g.strokeStyle = C.grid; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0 + 18, cy - sh / 2, w - 20, sh, 4); g.fill(); g.stroke();
    // blood drop at left tip
    if (dr > 0.05) { const r = (small ? 7 : 9) * dr; g.fillStyle = "#d8263b"; g.beginPath(); g.arc(x0 + 10, cy, r, 0, TAU); g.fill(); }
    // wicked blood inside channel
    const bw = (w - 26) * wk;
    if (bw > 1) { g.fillStyle = "rgba(216,38,59,.78)"; g.fillRect(x0 + 20, cy - sh * 0.26, bw, sh * 0.52); }
    // enzyme zone
    const ex = x0 + 20 + (w - 26) * 0.32, ew = (w - 26) * 0.36;
    g.fillStyle = ez > 0.05 ? `rgba(245,190,45,${0.25 + 0.45 * ez})` : "rgba(245,190,45,.18)";
    g.fillRect(ex, cy - sh * 0.44, ew, sh * 0.88);
    g.strokeStyle = "#e0a020"; g.lineWidth = 1; g.strokeRect(ex, cy - sh * 0.44, ew, sh * 0.88);
    // gold electrode traces on right
    g.strokeStyle = cu > 0.1 ? "#ffb03a" : "rgba(200,150,60,.45)"; g.lineWidth = 2;
    for (const dy of [-sh * 0.22, sh * 0.22]) { g.beginPath(); g.moveTo(ex + ew, cy + dy); g.lineTo(x1 - 3, cy + dy); g.stroke(); }
    // moving electrons
    if (ez > 0.2) {
      g.fillStyle = "#ffcf40";
      for (let i = 0; i < 6; i++) {
        const u = ((tc * 0.9 + i / 6) % 1);
        const px = ex + 4 + u * (x1 - ex - 8), py = cy + (i % 2 ? -sh * 0.22 : sh * 0.22);
        g.beginPath(); g.arc(px, py, small ? 2.1 : 2.6, 0, TAU); g.fill();
      }
    }
    fit(st === 0 ? T.drop : st === 1 ? T.cap : st === 2 ? T.enz : T.elec, (x0 + x1) / 2, H - (small ? 7 : 10), w, fs2, true, "center", st >= 2 ? C.hl : C.ink);
    if (st === 2) fit(T.cars, (x0 + x1) / 2, cy - sh / 2 - 4, w, fs2 - 0.5, false, "center", C.mute);
  }
  // B: microamp current vs time graph
  { const [a, b] = cols[1], x0 = a + 10, x1 = b - 8, top = small ? 24 : 30, base = H - (small ? 18 : 22), w = x1 - x0, h = base - top;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, base); g.lineTo(x1, base); g.stroke();
    fit("µA", x0 + 3, top + 7, 24, fs2 - 0.5, false, "left", C.mute); fit("5 s", x1, base + (small ? 10 : 12), 24, fs2 - 0.5, false, "right", C.mute);
    if (st < 3) { fit(T.wait, (x0 + x1) / 2, (top + base) / 2 + 3, w, fs2, true, "center", C.mute); }
    else {
      const prog = st === 3 ? sm((tc - 18.4) / 5.2) : 1;
      g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
      const N = 40;
      for (let i = 0; i <= Math.floor(N * prog); i++) {
        const u = i / N; // Cottrell-like rapid rise then gentle decay
        const v = Math.min(1, 1.35 * (1 - Math.exp(-u * 8)) * (0.55 + 0.45 * Math.exp(-u * 1.4)));
        const px = x0 + u * w, py = base - v * (h - 6);
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
      if (st >= 4) {
        g.fillStyle = "rgba(245,158,11,.16)"; g.lineTo(x0 + prog * w, base); g.lineTo(x0, base); g.closePath(); g.fill();
        const ux = x0 + w * 0.72, uy = base - h * 0.56;
        g.fillStyle = "#3ae07a"; g.beginPath(); g.arc(ux, uy, 3.2, 0, TAU); g.fill();
        fit("14.2 µA", ux, uy - 6, 60, fs2, true, "center", "#3ae07a");
      }
    }
  }
  // C: live readout + fasting bar
  { const [a, b] = cols[2], cx = (a + b) / 2, w = b - a - 12;
    const val = st < 4 ? "---" : st === 4 ? String(Math.round(40 + 56 * mc)) : "96";
    fit(val, cx, H * 0.54, w, small ? 24 : 30, true, "center", st === 5 ? "#3ae07a" : C.ink);
    fit("mg/dL", cx, H * 0.68, w, fs2, true, "center", C.mute);
    // fasting range bar 70-99
    const bx = a + 8, bw = b - a - 16, by = H - (small ? 22 : 26);
    g.fillStyle = C.grid; g.fillRect(bx, by, bw, 5);
    g.fillStyle = "rgba(58,224,122,.55)"; g.fillRect(bx + bw * 0.2, by, bw * 0.4, 5);
    if (st >= 4) { const mx = bx + bw * (st === 5 ? 0.52 : 0.2 + 0.32 * mc); g.fillStyle = C.hl; g.fillRect(mx - 1.5, by - 3, 3, 11); }
    fit(T.fast, cx, H - (small ? 6 : 8), w, fs2 - 0.5, st === 5, "center", st === 5 ? "#3ae07a" : C.mute);
  }
}
paintG.cols = [0.38, 0.34, 0.28];
export const makeGlucoseHud = () => makeHud("glu", "glu-hud", "🩸", "Hide / show diagram", paintG);

// ---- 2. Light bulb & snap-action switch ----
export const BLB_T = 36, BLB_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export const blbClosed = (tc) => (tc >= 6.25 && tc < 33.0 ? 1 : 0);
export const blbTemp = (tc) => {
  if (tc < 12.2) return 25;
  if (tc < 18) return 25 + 675 * sm((tc - 12.2) / 5.5);
  if (tc < 24) return 700 + 1800 * sm((tc - 18) / 5.2);
  if (tc < 33) return 2500;
  return 25 + 2475 * (1 - sm((tc - 33) / 2.2));
};
const BL = {
  en: { a: "Snap toggle spring", b: "Circuit loop", c: "Filament & gas", dc: "Dead center!", on: "CLOSED", off: "OPEN", spark: "Arc quenched", cur: "Current", tmp: "Temp", gas: "Argon gas protects W" },
  "zh-TW": { a: "過死點彈簧開關", b: "電流迴路 Circuit", c: "鎢絲溫度與氣體", dc: "越過死點！", on: "閉合 ON", off: "斷開 OFF", spark: "快斷滅弧", cur: "電流 I", tmp: "鎢絲溫度", gas: "惰性氬氣防燒斷" },
  id: { a: "Pegas sakelar jepret", b: "Lingkaran arus", c: "Filamen & gas", dc: "Titik mati!", on: "TERTUTUP", off: "TERBUKA", spark: "Busur padam", cur: "Arus", tmp: "Suhu", gas: "Gas argon melindungi" },
  ja: { a: "スナップばねスイッチ", b: "電気回路", c: "フィラメントとガス", dc: "死点を通過！", on: "閉 ON", off: "開 OFF", spark: "高速遮断", cur: "電流", tmp: "温度", gas: "アルゴンガスで保護" },
  fr: { a: "Ressort à bascule", b: "Boucle du circuit", c: "Filament et gaz", dc: "Point mort !", on: "FERMÉ", off: "OUVERT", spark: "Arc éteint", cur: "Courant", tmp: "Temp.", gas: "L’argon protège le W" },
};
function paintBlb(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = BL[lg] || BL.en, st = stepIdx(BLB_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 5, T.a, fs); frame(1, st === 2 || st === 3, T.b, fs); frame(2, st === 3 || st === 4, T.c, fs);
  const closed = blbClosed(tc), temp = blbTemp(tc), glowK = Math.max(0, (temp - 500) / 2000);
  // A: over-center spring toggle cutaway
  { const [a, b] = cols[0], cx = (a + b) / 2, cy = H * 0.56, w = b - a - 14;
    // pivot & spring angle
    let ang = -0.55;
    if (tc < 6.0) ang = -0.55 + 0.52 * sm(tc / 5.8);
    else if (tc < 6.4) ang = -0.03 + 0.58 * sm((tc - 6.0) / 0.25);
    else if (tc < 30.2) ang = 0.55;
    else if (tc < 33.0) ang = 0.55 - 0.58 * sm((tc - 30.2) / 2.6);
    else if (tc < 33.4) ang = -0.03 - 0.52 * sm((tc - 33.0) / 0.25);
    const comp = 1 - Math.min(1, Math.abs(ang) / 0.55);
    // dead center dashed vertical
    g.setLineDash([3, 3]); g.strokeStyle = C.grid; g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx, cy + 20); g.stroke(); g.setLineDash([]);
    // rocker arm + compressed spring
    const tx = cx + Math.sin(ang) * 24, ty = cy - Math.cos(ang) * 22;
    g.strokeStyle = comp > 0.6 ? "#ff7a10" : C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(tx, ty); g.stroke();
    // contact leaf below
    g.strokeStyle = closed ? "#3ae07a" : "#e05a5a"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(cx - 22, cy + 16); g.lineTo(cx + 22, cy + (closed ? 16 : 6)); g.stroke();
    g.fillStyle = closed ? "#3ae07a" : C.mute; g.beginPath(); g.arc(cx + 22, cy + 16, 3.5, 0, TAU); g.fill();
    // brief spark at snap
    if ((tc >= 6.1 && tc < 6.9) || (tc >= 32.9 && tc < 33.8)) {
      g.fillStyle = "#ffe866"; g.beginPath(); g.arc(cx + 22, cy + 14, small ? 5 : 6.5, 0, TAU); g.fill();
    }
    const lbl = (tc > 5.0 && tc < 6.8) ? T.dc : (tc >= 32.8 && tc < 35.5) ? T.spark : (closed ? T.on : T.off);
    fit(lbl, cx, H - (small ? 7 : 9), w, fs2, true, "center", closed ? "#3ae07a" : C.hl);
  }
  // B: live circuit loop
  { const [a, b] = cols[1], x0 = a + 12, x1 = b - 12, y0 = small ? 28 : 34, y1 = H - (small ? 18 : 22), cx = (x0 + x1) / 2;
    g.strokeStyle = closed ? "#ffb347" : C.grid; g.lineWidth = closed ? 2.2 : 1.4;
    g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    // bulb circle on top wire
    const br = small ? 10 : 13;
    if (glowK > 0.05) {
      g.fillStyle = `rgba(255,220,90,${0.25 + 0.55 * glowK})`; g.beginPath(); g.arc(cx, y0, br + 6 * glowK, 0, TAU); g.fill();
    }
    g.fillStyle = C.box; g.strokeStyle = glowK > 0.2 ? "#ffcf40" : C.ink; g.lineWidth = 1.6;
    g.beginPath(); g.arc(cx, y0, br, 0, TAU); g.fill(); g.stroke();
    // switch gap on bottom wire
    g.fillStyle = C.box; g.fillRect(cx - 12, y1 - 4, 24, 8);
    g.strokeStyle = closed ? "#3ae07a" : "#e05a5a"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(cx - 12, y1); g.lineTo(cx + 12, closed ? y1 : y1 - 9); g.stroke();
    // moving current dots
    if (closed) {
      g.fillStyle = "#ffe066";
      const perim = 2 * ((x1 - x0) + (y1 - y0));
      for (let i = 0; i < 8; i++) {
        let d = (((tc * 0.45 + i / 8) % 1) * perim), px = x0, py = y0;
        const w = x1 - x0, h = y1 - y0;
        if (d < w) { px = x0 + d; py = y0; }
        else if (d < w + h) { px = x1; py = y0 + (d - w); }
        else if (d < 2 * w + h) { px = x1 - (d - w - h); py = y1; }
        else { px = x0; py = y1 - (d - 2 * w - h); }
        g.beginPath(); g.arc(px, py, 2.4, 0, TAU); g.fill();
      }
    }
    fit(closed ? "0.5 A →" : "0.0 A", cx, (y0 + y1) / 2 + 4, x1 - x0 - 8, fs2, true, "center", closed ? "#ffb347" : C.mute);
  }
  // C: filament temp & light gauges
  { const [a, b] = cols[2], x0 = a + 8, w = b - a - 16, y1 = small ? 34 : 42, y2 = small ? 64 : 78;
    const bar = (y, label, frac, txt, col) => {
      fit(label, x0, y - 4, w * 0.65, fs2 - 0.5, false, "left", C.mute);
      fit(txt, x0 + w, y - 4, w * 0.45, fs2, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(frac), small ? 6 : 8);
    };
    bar(y1, T.cur, closed ? 0.85 : 0, closed ? "ON" : "0 A", closed ? "#3ae07a" : C.mute);
    bar(y2, T.tmp, temp / 2500, Math.round(temp) + " °C", temp > 1200 ? "#ff9820" : C.ink);
    fit(T.gas, (a + b) / 2, H - (small ? 7 : 10), w, fs2 - 0.5, st === 4, "center", st === 4 ? C.hl : C.mute);
  }
}
paintBlb.cols = [0.34, 0.34, 0.32];
export const makeBulbHud = () => makeHud("blb", "blb-hud", "💡", "Hide / show diagram", paintBlb);

// ---- 3. Rotary telephone ----
export const PH_T = 36, PH_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export const phPulses = (tc) => (tc < 18.2 ? 0 : tc < 23.4 ? Math.min(5, Math.floor((tc - 18.2) / 0.95) + 1) : 5);
const PL = {
  en: { a: "Hook & governor", b: "DC pulse train (digit 5)", c: "Voice & ring", loop: "48V Loop CLOSED", wind: "Winding spring", gov: "Governor: 10 pps", cnt: "Pulses counted:", ring: "Ringing AC 20 Hz", talk: "Carbon mic ↔ Earpiece" },
  "zh-TW": { a: "叉簧與調速器", b: "直流脈衝訊號（撥 5）", c: "振鈴與通話聲波", loop: "48V 迴路接通", wind: "拉緊發條中", gov: "調速器勻速 10次/秒", cnt: "交換機計數：", ring: "交流振鈴中 🔔", talk: "炭精麥克風 ↔ 聽筒" },
  id: { a: "Sakelar & governor", b: "Pulsa DC (angka 5)", c: "Dering & suara", loop: "Loop 48V aktif", wind: "Memutar pegas", gov: "Governor: 10/dtk", cnt: "Pulsa terhitung:", ring: "Berdering 🔔", talk: "Mik karbon ↔ Earphone" },
  ja: { a: "フックスイッチ・調速機", b: "直流パルス（数字 5）", c: "呼出音と通話", loop: "48V 回線接続", wind: "ぜんまい巻き上げ", gov: "一定速度 10回/秒", cnt: "カウント数：", ring: "ベル鳴動中 🔔", talk: "炭素マイク ↔ 受話器" },
  fr: { a: "Crochet & régulateur", b: "Impulsions CC (chiffre 5)", c: "Sonnerie & voix", loop: "Boucle 48 V fermée", wind: "Ressort tendu", gov: "Régulateur : 10/s", cnt: "Impulsions :", ring: "Sonnerie 🔔", talk: "Micro charbon ↔ Écouteur" },
};
function paintPh(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PL[lg] || PL.en, st = stepIdx(PH_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st === 3 || st === 4, T.b, fs); frame(2, st >= 4, T.c, fs);
  // A: hook switch + governor speed bar
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, cx = (a + b) / 2;
    const up = tc >= 0.8 && tc < 35.2;
    // hook status pill
    g.fillStyle = up ? "rgba(58,224,122,.18)" : C.grid; g.strokeStyle = up ? "#3ae07a" : C.grid; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 22 : 28, w, small ? 18 : 22, 6); g.fill(); g.stroke();
    fit(T.loop, cx, small ? 34 : 43, w - 8, fs2, true, "center", up ? "#3ae07a" : C.mute);
    // governor speed bar
    const sp = st === 1 ? sm((tc - 6) / 5) * 0.4 : (st === 2 || st === 3) ? 0.82 : 0;
    const by = small ? 56 : 68;
    fit(st === 1 ? T.wind : T.gov, x0, by - 4, w, fs2 - 0.5, false, "left", C.mute);
    g.fillStyle = C.grid; g.fillRect(x0, by, w, small ? 7 : 9);
    g.fillStyle = st === 2 || st === 3 ? "#3a8aff" : "#f59e0b"; g.fillRect(x0, by, w * sp, small ? 7 : 9);
    // target steady line
    g.strokeStyle = "#3ae07a"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + w * 0.82, by - 3); g.lineTo(x0 + w * 0.82, by + (small ? 10 : 12)); g.stroke();
  }
  // B: DC pulse train square wave (5 crisp breaks)
  { const [a, b] = cols[1], x0 = a + 8, x1 = b - 8, w = x1 - x0, hi = small ? 32 : 40, lo = H - (small ? 26 : 30);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, lo); g.lineTo(x1, lo); g.stroke();
    const prog = st < 3 ? 0 : st === 3 ? c01((tc - 18.0) / 5.2) : 1;
    const N = 120;
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= Math.floor(N * Math.max(0.02, prog)); i++) {
      const u = i / N;
      // 5 breaks evenly spaced across u in [0.08 .. 0.92]
      let down = false;
      for (let k = 0; k < 5; k++) { const s = 0.08 + k * 0.17; if (u >= s && u < s + 0.1) down = true; }
      const px = x0 + u * w, py = down ? lo : hi;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    // pulse numbers 1..5
    const cnt = phPulses(tc);
    for (let k = 0; k < cnt; k++) {
      const px = x0 + (0.13 + k * 0.17) * w;
      fit(String(k + 1), px, hi - 4, 16, fs2, true, "center", C.hl);
    }
    fit(T.cnt + " " + cnt, (x0 + x1) / 2, H - (small ? 7 : 9), w, fs2, true, "center", cnt === 5 ? "#3ae07a" : C.ink);
  }
  // C: voice wave / ringing
  { const [a, b] = cols[2], x0 = a + 8, x1 = b - 8, w = x1 - x0, cy = H * 0.54;
    if (st === 4) {
      g.strokeStyle = "#ff8a3a"; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 48; i++) { const u = i / 48, py = cy + Math.sin(u * TAU * 4 + tc * 18) * (small ? 14 : 18); i ? g.lineTo(x0 + u * w, py) : g.moveTo(x0 + u * w, py); }
      g.stroke();
      fit(T.ring, (x0 + x1) / 2, H - (small ? 7 : 9), w, fs2, true, "center", "#ff8a3a");
    } else if (st === 5) {
      g.strokeStyle = "#3ae07a"; g.lineWidth = 1.8; g.beginPath();
      for (let i = 0; i <= 60; i++) { const u = i / 60, env = Math.sin(u * Math.PI), py = cy + env * (Math.sin(u * 26 + tc * 12) * 0.65 + Math.sin(u * 54 - tc * 7) * 0.35) * (small ? 16 : 22); i ? g.lineTo(x0 + u * w, py) : g.moveTo(x0 + u * w, py); }
      g.stroke();
      fit(T.talk, (x0 + x1) / 2, H - (small ? 7 : 9), w, fs2, true, "center", "#3ae07a");
    } else {
      g.strokeStyle = C.grid; g.beginPath(); g.moveTo(x0, cy); g.lineTo(x1, cy); g.stroke();
      fit("48V DC", (x0 + x1) / 2, cy - 6, w, fs2, false, "center", C.mute);
    }
  }
}
paintPh.cols = [0.30, 0.40, 0.30];
export const makePhoneHud = () => makeHud("ph", "ph-hud", "☎️", "Hide / show diagram", paintPh);

// ---- 4. Pin tumbler lock ----
export const LK_T = 36, LK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export const LK_HS = [0.30, 0.65, 0.15, 0.78, 0.45]; // normalized key-pin heights
export const LK_WRONG = [0.55, 0.35, 0.48, 0.40, 0.68]; // wrong key heights (misaligned)
const LL = {
  en: { a: "5-pin shear line cutaway", b: "Alignment & plug", c: "Deadbolt", shear: "SHEAR LINE", nokey: "Blocked (no key)", wrong: "Wrong key — jammed!", right: "All 5 aligned ✓", locked: "LOCKED", open: "UNLOCKED" },
  "zh-TW": { a: "五組彈子與剪切線", b: "對齊度與鎖芯轉角", c: "門栓狀態", shear: "剪切線 Shear line", nokey: "上彈子卡住鎖芯", wrong: "錯誤鑰匙—高度不對！", right: "五組接縫全對齊 ✓", locked: "上鎖 LOCKED", open: "已開鎖 UNLOCKED" },
  id: { a: "5 pin & garis geser", b: "Sejajar & silinder", c: "Gerendel", shear: "GARIS GESER", nokey: "Terkunci (tanpa kunci)", wrong: "Kunci salah — macet!", right: "5 pin sejajar ✓", locked: "TERKUNCI", open: "TERBUKA" },
  ja: { a: "5本ピンとシアライン", b: "一致数と回転角", c: "デッドボルト", shear: "シアライン", nokey: "鍵なし（ブロック）", wrong: "違う鍵—回らない！", right: "5本すべて一致 ✓", locked: "施錠 LOCKED", open: "解錠 UNLOCKED" },
  fr: { a: "5 goupilles & césure", b: "Alignement & rotor", c: "Pêne dormant", shear: "LIGNE DE CÉSURE", nokey: "Bloqué (sans clé)", wrong: "Mauvaise clé — coincé !", right: "5/5 alignées ✓", locked: "VERROUILLÉ", open: "DÉVERROUILLÉ" },
};
function paintLk(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = LL[lg] || LL.en, st = stepIdx(LK_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st === 3 || st === 4, T.b, fs); frame(2, st >= 4, T.c, fs);
  // compute each pin's gap Y relative to shear line (0 = aligned, <0 too low, >0 too high)
  const insRight = st === 2 ? sm((tc - 12.4) / 4.8) : (st >= 3 && tc < 33.8) ? 1 : tc >= 33.8 ? 1 - sm((tc - 33.8) / 1.8) : 0;
  const insWrong = st === 1 ? sm((tc - 6.4) / 2.2) * (1 - sm((tc - 10.8) / 1.0)) : 0;
  const rot = st === 4 ? sm((tc - 24.4) / 4.5) : st === 5 ? (tc < 32.8 ? 1 : 1 - sm((tc - 32.8) / 1.2)) : 0;
  const aligned = (st === 3 || st === 4 || (st === 5 && tc < 33.8));
  let okCnt = 0;
  // A: 5-pin cutaway
  { const [a, b] = cols[0], x0 = a + 10, x1 = b - 10, w = x1 - x0, shearY = H * 0.50;
    // shear line
    g.strokeStyle = aligned ? "#3ae07a" : "#e05a5a"; g.lineWidth = aligned ? 2 : 1.4;
    g.setLineDash(aligned ? [] : [4, 3]); g.beginPath(); g.moveTo(x0 - 4, shearY); g.lineTo(x1 + 4, shearY); g.stroke(); g.setLineDash([]);
    const pw = Math.min(16, w / 8), step = w / 5;
    for (let i = 0; i < 5; i++) {
      const cx = x0 + (i + 0.5) * step;
      let err = -0.35; // no key: driver sits across shear line
      if (st === 1) err = -0.35 + (LK_WRONG[i] - LK_HS[i] + 0.35) * insWrong;
      else if (st >= 2) err = -0.35 * (1 - insRight);
      const isOk = Math.abs(err) < 0.04; if (isOk) okCnt++;
      const gapY = shearY - err * (small ? 26 : 34);
      // driver pin (steel) above gap
      g.fillStyle = isOk ? "#7dd3fc" : "#94a3b8"; g.fillRect(cx - pw / 2, gapY - (small ? 14 : 18), pw, small ? 13 : 17);
      // key pin (brass) below gap
      g.fillStyle = "#eab308"; g.fillRect(cx - pw / 2, gapY + 1, pw, small ? 16 : 20);
      // status mark
      fit(isOk ? "✓" : "✕", cx, small ? 24 : 28, 14, fs2, true, "center", isOk ? "#3ae07a" : "#e05a5a");
    }
    const msg = st === 0 ? T.nokey : st === 1 ? T.wrong : aligned ? T.right : T.shear;
    fit(msg, (x0 + x1) / 2, H - (small ? 6 : 8), w, fs2, true, "center", aligned ? "#3ae07a" : st === 1 ? "#e05a5a" : C.ink);
  }
  // B: alignment meter + plug rotation dial
  { const [a, b] = cols[1], cx = (a + b) / 2, cy = H * 0.52, r = Math.min((b - a) * 0.28, H * 0.26);
    g.strokeStyle = aligned ? "#3ae07a" : C.grid; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
    const ang = -Math.PI / 2 + rot * (Math.PI / 2) + (st === 1 && insWrong > 0.7 ? Math.sin(tc * 22) * 0.08 : 0);
    g.strokeStyle = aligned ? "#3ae07a" : "#f59e0b"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * (r - 3), cy + Math.sin(ang) * (r - 3)); g.stroke();
    fit(okCnt + "/5 · " + Math.round(rot * 90) + "°", cx, H - (small ? 6 : 8), b - a - 8, fs2, true, "center", aligned ? "#3ae07a" : C.ink);
  }
  // C: deadbolt
  { const [a, b] = cols[2], x0 = a + 10, w = b - a - 20, cy = H * 0.52, bh = small ? 16 : 20;
    // door frame socket on right
    g.strokeStyle = C.grid; g.lineWidth = 1.5; g.strokeRect(x0 + w * 0.58, cy - bh * 0.7, w * 0.4, bh * 1.4);
    // sliding steel bolt
    const bx = x0 + (1 - rot) * (w * 0.42);
    g.fillStyle = rot > 0.7 ? "#3ae07a" : "#94a3b8"; g.beginPath(); g.roundRect(bx, cy - bh / 2, w * 0.5, bh, 3); g.fill();
    fit(rot > 0.7 ? T.open : T.locked, (a + b) / 2, H - (small ? 6 : 8), w, fs2, true, "center", rot > 0.7 ? "#3ae07a" : C.mute);
  }
}
paintLk.cols = [0.44, 0.28, 0.28];
export const makeLockHud = () => makeHud("lk", "lk-hud", "🔐", "Hide / show diagram", paintLk);


// ======================= v19 Batch 2: Pen, Clock, Vacuum, Fan =======================

// ---- 5. Retractable ballpoint pen ----
export const PN_T = 36, PN_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const PNL = {
  en: { a: "Unrolled cam track", b: "Tip & return spring", c: "Carbide ball tip", out: "LOCKED OUT", inn: "RETRACTED IN", shallow: "shallow notch", deep: "deep groove", write: "Ball rolls ink film" },
  "zh-TW": { a: "展開鋸齒軌道 Cam track", b: "筆芯位置與彈簧", c: "碳化鎢滾珠筆尖", out: "伸出鎖定 OUT", inn: "縮回收納 IN", shallow: "淺槽（伸出）", deep: "深槽（縮回）", write: "滾珠帶出油墨" },
  id: { a: "Jalur cam terbuka", b: "Ujung & pegas balik", c: "Bola karbida", out: "TERKUNCI KELUAR", inn: "MASUK KEMBALI", shallow: "takik dangkal", deep: "alur dalam", write: "Bola menggulung tinta" },
  ja: { a: "展開カム軌道", b: "ペン先と戻しばね", c: "超硬ボール先端", out: "繰り出し固定", inn: "収納状態", shallow: "浅い溝（出）", deep: "深い溝（収）", write: "ボールがインクを運ぶ" },
  fr: { a: "Piste à came déroulée", b: "Pointe & ressort", c: "Bille en carbure", out: "SORTIE BLOQUÉE", inn: "RENTRÉE", shallow: "cran court", deep: "rainure longue", write: "La bille roule l’encre" },
};
function paintPn(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PNL[lg] || PNL.en, st = stepIdx(PN_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 2 || st >= 4, T.a, fs); frame(1, st === 2 || st === 5, T.b, fs); frame(2, st === 3, T.c, fs);
  // Compute lug position along unrolled track (0 = deep groove 0, 1 = shallow notch 1, 2 = deep groove 2)
  let lugX = 0, lugY = 0, tipOut = 0; // lugY: 0 = deep top, 0.55 = shallow notch, 1 = pressed bottom
  if (st === 0) { const u = sm((tc - 0.5) / 4.5); lugX = 0.1 * u; lugY = u; tipOut = u * 0.9; }
  else if (st === 1) { const u = sm((tc - 6.4) / 4.5); lugX = 0.1 + 0.7 * u; lugY = 1 - 0.1 * u; tipOut = 0.95; }
  else if (st === 2) { const u = sm((tc - 12.4) / 4.0); lugX = 0.8 + 0.2 * u; lugY = 0.9 - 0.38 * u; tipOut = 1 - 0.18 * u; }
  else if (st === 3) { lugX = 1.0; lugY = 0.52; tipOut = 0.82; }
  else if (st === 4) { const u = sm((tc - 24.4) / 4.5); lugX = 1.0 + 0.8 * u; lugY = 0.52 + 0.48 * u; tipOut = 0.82 + 0.15 * u; }
  else { const u = sm((tc - 30.4) / 4.2); lugX = 1.8 + 0.2 * u; lugY = 1.0 * (1 - u); tipOut = 0.97 * (1 - u); }
  // A: unrolled alternating deep/shallow track
  { const [a, b] = cols[0], x0 = a + 10, x1 = b - 10, w = x1 - x0, top = small ? 24 : 30, bot = H - (small ? 22 : 26), h = bot - top;
    // draw 3 alternating slots: deep (0), shallow (1), deep (2)
    const sx = (u) => x0 + (u / 2.2) * w + w * 0.05;
    g.strokeStyle = C.grid; g.lineWidth = 2; g.beginPath();
    // upper barrel rib teeth profile
    g.moveTo(x0, top); g.lineTo(sx(0.25), top); g.lineTo(sx(0.25), top + h * 0.65); g.lineTo(sx(0.65), top + h * 0.52);
    g.lineTo(sx(1.25), top + h * 0.52); g.lineTo(sx(1.25), top + h * 0.65); g.lineTo(sx(1.65), top + h * 0.52);
    g.lineTo(sx(1.75), top); g.lineTo(x1, top); g.stroke();
    // labels for shallow & deep
    fit(T.deep, sx(0.05), top + 10, 48, fs2 - 1, false, "left", C.mute);
    fit(T.shallow, sx(1.0), top + h * 0.45, 58, fs2 - 1, true, "center", C.hl);
    // orange cam lug
    const px = sx(lugX), py = top + 8 + lugY * (h - 14);
    g.fillStyle = "#f97316"; g.strokeStyle = "#fff"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(px - 6, py - 5, 12, 10, 3); g.fill(); g.stroke();
    fit(st === 3 || st === 2 ? T.out : st === 5 ? T.inn : "Click →", (x0 + x1) / 2, H - (small ? 6 : 8), w, fs2, true, "center", st === 2 || st === 3 ? "#3ae07a" : C.ink);
  }
  // B: tip extension & spring bar
  { const [a, b] = cols[1], x0 = a + 10, w = b - a - 20, y = H * 0.52;
    g.fillStyle = C.grid; g.fillRect(x0, y - 5, w, 10);
    g.fillStyle = tipOut > 0.5 ? "#3ae07a" : "#3a8aff"; g.fillRect(x0, y - 5, w * c01(tipOut), 10);
    fit((tipOut * 5.0).toFixed(1) + " mm", (a + b) / 2, y - 10, w, fs, true, "center", tipOut > 0.5 ? "#3ae07a" : C.ink);
    fit(tipOut > 0.5 ? T.out : T.inn, (a + b) / 2, H - (small ? 6 : 8), w, fs2, true, "center", tipOut > 0.5 ? "#3ae07a" : C.mute);
  }
  // C: carbide ball tip writing
  { const [a, b] = cols[2], cx = (a + b) / 2, cy = H * 0.52, r = small ? 10 : 13;
    g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
    // rolling highlight
    const ang = st === 3 ? tc * 5 : 0;
    g.strokeStyle = "#1e293b"; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(cx - Math.cos(ang) * r * 0.6, cy - Math.sin(ang) * r * 0.6); g.lineTo(cx + Math.cos(ang) * r * 0.6, cy + Math.sin(ang) * r * 0.6); g.stroke();
    // paper & ink line when writing
    g.strokeStyle = C.grid; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a + 8, cy + r + 3); g.lineTo(b - 8, cy + r + 3); g.stroke();
    if (st === 3) {
      g.strokeStyle = "#2563eb"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(a + 10, cy + r + 3); g.lineTo(cx, cy + r + 3); g.stroke();
    }
    fit(T.write, cx, H - (small ? 6 : 8), b - a - 10, fs2 - 0.5, st === 3, "center", st === 3 ? "#3a8aff" : C.mute);
  }
}
paintPn.cols = [0.46, 0.28, 0.26];
export const makePenHud = () => makeHud("pen", "pen-hud", "🖊️", "Hide / show diagram", paintPn);

// ---- 6. Clock escapement ----
export const CK_T = 36, CK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const CKL = {
  en: { a: "Balance swing & impulse", b: "Escape wheel step", c: "Torque flow", tick: "TICK!", tock: "TOCK!", imp: "impulse kick", beats: "Beats:", flow: "Spring → Train → Escape" },
  "zh-TW": { a: "擺輪正弦擺動與推力", b: "擒縱輪步進計數", c: "發條動力流向", tick: "滴 TICK!", tock: "答 TOCK!", imp: "瞬間推力", beats: "步進次數：", flow: "發條 → 輪系 → 擒縱輪" },
  id: { a: "Ayunan & dorongan", b: "Langkah roda eskap", c: "Aliran torsi", tick: "TIK!", tock: "TAK!", imp: "dorongan", beats: "Detak:", flow: "Pegas → Gigi → Eskap" },
  ja: { a: "てんぷの振動と衝撃", b: "ガンギ車ステップ", c: "トルクの流れ", tick: "チク！", tock: "タク！", imp: "衝撃パルス", beats: "刻み数：", flow: "ぜんまい→輪列→ガンギ" },
  fr: { a: "Balancier & impulsion", b: "Pas d’échappement", c: "Flux de couple", tick: "TIC !", tock: "TAC !", imp: "impulsion", beats: "Coups :", flow: "Ressort → Rouages → Ancre" },
};
function paintCk(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CKL[lg] || CKL.en, st = stepIdx(CK_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 2 || st === 4, T.a, fs); frame(1, st === 3 || st === 5, T.b, fs); frame(2, st <= 1, T.c, fs);
  const beatT = 1.6; // 1.6 s per full cycle (0.8 s per half-beat)
  // A: live balance sine wave + impulse spikes
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, cy = H * 0.52, amp = H * 0.23;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, cy); g.lineTo(x1, cy); g.stroke();
    g.strokeStyle = "#3a8aff"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 72; i++) {
      const u = i / 72, tt = tc - (1 - u) * 3.2;
      const py = cy - Math.cos((TAU * tt) / beatT) * amp;
      i ? g.lineTo(x0 + u * w, py) : g.moveTo(x0 + u * w, py);
    }
    g.stroke();
    // impulse spikes near zero crossings
    for (let k = -4; k <= 0; k++) {
      const tz = Math.floor(tc / (beatT / 2) + k) * (beatT / 2) + beatT / 4;
      const u = 1 - (tc - tz) / 3.2;
      if (u >= 0.03 && u <= 0.98) {
        const px = x0 + u * w;
        g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath(); g.moveTo(px, cy - amp * 0.85); g.lineTo(px, cy + amp * 0.85); g.stroke();
      }
    }
    // current dot
    const curY = cy - Math.cos((TAU * tc) / beatT) * amp;
    g.fillStyle = "#3ae07a"; g.beginPath(); g.arc(x1, curY, 3.2, 0, TAU); g.fill();
    const isTick = Math.floor(tc / (beatT / 2)) % 2 === 0;
    fit(st === 4 ? T.imp : (isTick ? T.tick : T.tock), (x0 + x1) / 2, H - (small ? 6 : 8), w, fs2, true, "center", C.hl);
  }
  // B: escape wheel step counter
  { const [a, b] = cols[1], cx = (a + b) / 2, cy = H * 0.48, r = Math.min((b - a) * 0.25, H * 0.24);
    const stepN = Math.floor((tc - beatT / 4) / (beatT / 2));
    const ang = stepN * (TAU / 15);
    g.strokeStyle = "#eab308"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r * 0.72, 0, TAU); g.stroke();
    for (let i = 0; i < 15; i++) {
      const ta = ang + (i / 15) * TAU;
      g.beginPath(); g.moveTo(cx + Math.cos(ta) * r * 0.72, cy + Math.sin(ta) * r * 0.72);
      g.lineTo(cx + Math.cos(ta + 0.14) * r, cy + Math.sin(ta + 0.14) * r); g.stroke();
    }
    fit(T.beats + " " + Math.max(0, stepN + 1), cx, H - (small ? 6 : 8), b - a - 8, fs2, true, "center", "#3ae07a");
  }
  // C: torque flow stages
  { const [a, b] = cols[2], x0 = a + 8, w = b - a - 16, y = H * 0.50;
    const prog = st === 0 ? 0.35 : st === 1 ? 0.7 : 1.0;
    g.fillStyle = C.grid; g.fillRect(x0, y - 5, w, 10);
    g.fillStyle = "#f59e0b"; g.fillRect(x0, y - 5, w * prog, 10);
    fit("1.25 Hz", (a + b) / 2, y - 10, w, fs, true, "center", C.ink);
    fit(T.flow, (a + b) / 2, H - (small ? 6 : 8), w, fs2 - 0.5, st <= 1, "center", st <= 1 ? C.hl : C.mute);
  }
}
paintCk.cols = [0.42, 0.30, 0.28];
export const makeClockHud = () => makeHud("clk", "clk-hud", "🕰️", "Hide / show diagram", paintCk);

// ---- 7. Cyclone vacuum cleaner ----
export const VC_T = 36, VC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const VCL = {
  en: { a: "Cyclone vortex cutaway", b: "Suction & G-force", c: "2-stage filtration", outer: "Outer dusty vortex", inner: "Inner clean core", hepa: "HEPA 99.97%", cyc: "Cyclone ~95%" },
  "zh-TW": { a: "氣旋錐筒剖面 Cyclone", b: "負壓吸力與離心力", c: "雙階段過濾效率", outer: "外圈灰塵氣旋↓", inner: "內圈乾淨氣流↑", hepa: "HEPA 99.97%", cyc: "氣旋甩塵 ~95%" },
  id: { a: "Potongan siklon", b: "Hisapan & gaya G", c: "Filtrasi 2 tahap", outer: "Pusaran debu luar", inner: "Inti bersih naik", hepa: "HEPA 99,97%", cyc: "Siklon ~95%" },
  ja: { a: "サイクロン断面", b: "負圧と遠心力", c: "2 段階フィルター", outer: "外側の粉塵渦↓", inner: "中央の清浄流↑", hepa: "HEPA 99.97%", cyc: "サイクロン ~95%" },
  fr: { a: "Coupe du cyclone", b: "Dépression & force G", c: "Filtration 2 étapes", outer: "Vortex externe ↓", inner: "Noyau propre ↑", hepa: "HEPA 99,97 %", cyc: "Cyclone ~95 %" },
};
function paintVc(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = VCL[lg] || VCL.en, st = stepIdx(VC_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2 && st <= 4, T.a, fs); frame(1, st <= 3, T.b, fs); frame(2, st >= 4, T.c, fs);
  const pwr = st === 0 ? sm(tc / 4.5) : 1;
  // A: cyclone cone cutaway
  { const [a, b] = cols[0], cx = (a + b) / 2, top = small ? 22 : 26, bot = H - (small ? 20 : 24), w = Math.min(82, (b - a) * 0.56);
    g.strokeStyle = C.grid; g.lineWidth = 1.5; g.beginPath();
    g.moveTo(cx - w / 2, top); g.lineTo(cx + w / 2, top); g.lineTo(cx + w * 0.22, bot); g.lineTo(cx - w * 0.22, bot); g.closePath(); g.stroke();
    // outer downward dusty vortex (blue/brown)
    if (st >= 2) {
      g.strokeStyle = "#3a8aff"; g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40, rx = (w * 0.44) * (1 - 0.55 * u), py = top + 6 + u * (bot - top - 12);
        const px = cx + Math.sin(u * TAU * 2.5 - tc * 5) * rx;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
      // dust dots flung outward
      g.fillStyle = "#c98a4a";
      for (let i = 0; i < 8; i++) {
        const u = ((tc * 0.35 + i / 8) % 1), rx = (w * 0.46) * (1 - 0.52 * u), py = top + 6 + u * (bot - top - 10);
        g.beginPath(); g.arc(cx + (i % 2 ? 1 : -1) * rx, py, 2.2, 0, TAU); g.fill();
      }
    }
    // inner clean upward core (mint green)
    if (st >= 4) {
      g.strokeStyle = "#3ae07a"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, bot - 6); g.lineTo(cx, top + 2); g.stroke();
      g.fillStyle = "#3ae07a"; g.beginPath(); g.moveTo(cx, top - 1); g.lineTo(cx - 4, top + 6); g.lineTo(cx + 4, top + 6); g.closePath(); g.fill();
    }
    fit(st >= 4 ? T.inner : T.outer, cx, H - (small ? 6 : 8), b - a - 10, fs2, true, "center", st >= 4 ? "#3ae07a" : "#3a8aff");
  }
  // B: suction & G-force bars
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, y1 = small ? 36 : 44, y2 = small ? 68 : 80;
    const bar = (y, lbl, frac, val, col) => {
      fit(lbl, x0, y - 4, w * 0.65, fs2 - 0.5, false, "left", C.mute);
      fit(val, x0 + w, y - 4, w * 0.45, fs2, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(frac), small ? 6 : 8);
    };
    bar(y1, "ΔP", pwr * 0.85, "-" + Math.round(18 * pwr) + " kPa", "#3a8aff");
    const gf = st >= 3 ? 0.92 : st === 2 ? 0.55 : 0.1;
    bar(y2, "G-force", gf, st >= 3 ? "high" : "low", "#f59e0b");
  }
  // C: 2-stage separation bars
  { const [a, b] = cols[2], x0 = a + 8, w = b - a - 16, y1 = small ? 36 : 44, y2 = small ? 68 : 80;
    const bar = (y, lbl, frac, col) => {
      fit(lbl, x0, y - 4, w, fs2 - 0.5, true, "left", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(frac), small ? 6 : 8);
    };
    bar(y1, T.cyc, st >= 3 ? 0.95 : 0.15, "#f59e0b");
    bar(y2, T.hepa, st === 5 ? 0.99 : 0.2, "#3ae07a");
  }
}
paintVc.cols = [0.40, 0.30, 0.30];
export const makeVacuumHud = () => makeHud("vac", "vac-hud", "🧹", "Hide / show diagram", paintVc);

// ---- 8. Oscillating electric fan ----
export const FN_T = 36, FN_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const FNL = {
  en: { a: "Worm gear & clutch", b: "Sweep angle (−45° to +45°)", c: "Head sweep", eng: "Clutch DOWN (ON)", dis: "Clutch UP (FIXED)", ratio: "1200 → 4 RPM" },
  "zh-TW": { a: "蝸桿減速與離合鈕", b: "擺頭角度曲線（-45°~+45°）", c: "俯視擺頭方向", eng: "壓下離合（擺頭 ON）", dis: "拉起離合（定點吹風）", ratio: "1200 → 4 RPM" },
  id: { a: "Roda cacing & kopling", b: "Sudut ayun (−45° ke +45°)", c: "Arah kepala", eng: "Kopling TEKAN (ON)", dis: "Kopling TARIK (DIAM)", ratio: "1200 → 4 RPM" },
  ja: { a: "ウォーム減速とクラッチ", b: "首振り角度（-45°〜+45°）", c: "上面スイング", eng: "押込み（首振り ON）", dis: "引上げ（固定運転）", ratio: "1200 → 4 RPM" },
  fr: { a: "Vis sans fin & embrayage", b: "Angle (−45° à +45°)", c: "Balayage", eng: "Bouton BAS (ON)", dis: "Bouton HAUT (FIXE)", ratio: "1200 → 4 tr/min" },
};
function paintFn(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = FNL[lg] || FNL.en, st = stepIdx(FN_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 2 || st === 5, T.a, fs); frame(1, st === 3 || st === 4, T.b, fs); frame(2, st <= 1 || st >= 4, T.c, fs);
  const oscOn = st >= 3 && st <= 4;
  const curDeg = oscOn ? Math.round(45 * Math.sin((tc - 18) * 1.15)) : 0;
  // A: worm gear ratio & clutch pill
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, cx = (a + b) / 2;
    fit(T.ratio, cx, small ? 34 : 42, w, fs, true, "center", "#3a8aff");
    fit("300 : 1", cx, small ? 48 : 58, w, fs2, false, "center", C.mute);
    const pillY = small ? 60 : 72;
    g.fillStyle = st === 5 ? "rgba(224,90,90,.18)" : "rgba(58,224,122,.16)";
    g.strokeStyle = st === 5 ? "#e05a5a" : "#3ae07a"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, pillY, w, small ? 18 : 22, 6); g.fill(); g.stroke();
    fit(st === 5 ? T.dis : T.eng, cx, pillY + (small ? 12 : 15), w - 6, fs2 - 0.5, true, "center", st === 5 ? "#e05a5a" : "#3ae07a");
  }
  // B: 4-bar sweep angle graph
  { const [a, b] = cols[1], x0 = a + 8, x1 = b - 8, w = x1 - x0, cy = H * 0.54, amp = H * 0.24;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, cy); g.lineTo(x1, cy); g.stroke();
    fit("+45°", x0 + 2, cy - amp - 2, 28, fs2 - 1, false, "left", C.mute);
    fit("-45°", x0 + 2, cy + amp + 9, 28, fs2 - 1, false, "left", C.mute);
    g.strokeStyle = oscOn ? "#3ae07a" : "#94a3b8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, tt = tc - (1 - u) * 5.5;
      const onAt = tt >= 18 && tt < 30;
      const py = cy - (onAt ? Math.sin((tt - 18) * 1.15) * amp : 0);
      i ? g.lineTo(x0 + u * w, py) : g.moveTo(x0 + u * w, py);
    }
    g.stroke();
    const pyNow = cy - (curDeg / 45) * amp;
    g.fillStyle = C.hl; g.beginPath(); g.arc(x1, pyNow, 3.2, 0, TAU); g.fill();
    fit((curDeg >= 0 ? "+" : "") + curDeg + "°", (x0 + x1) / 2, H - (small ? 6 : 8), w, fs2, true, "center", oscOn ? "#3ae07a" : C.mute);
  }
  // C: top-down sweep arc
  { const [a, b] = cols[2], cx = (a + b) / 2, cy = H * 0.64, r = Math.min((b - a) * 0.36, H * 0.34);
    g.strokeStyle = C.grid; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r, -Math.PI * 0.75, -Math.PI * 0.25); g.stroke();
    const rad = -Math.PI / 2 + (curDeg * Math.PI) / 180;
    g.strokeStyle = "#3a8aff"; g.lineWidth = 2.8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(rad) * r, cy + Math.sin(rad) * r); g.stroke();
    g.fillStyle = "#3a8aff"; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill();
    fit("L ← → R", cx, H - (small ? 6 : 8), b - a - 8, fs2, true, "center", C.ink);
  }
}
paintFn.cols = [0.34, 0.40, 0.26];
export const makeFanHud = () => makeHud("fan", "fan-hud", "🌀", "Hide / show diagram", paintFn);


// ---- 9. Hair dryer ----
export const DR_T = 36, DR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const DRL = {
  en: { a: "Barrel airflow & heat", b: "Air temperature (25→95 °C)", c: "Bimetallic cutoff", cool: "Cool air 25 °C", warm: "Hot jet 95 °C", on: "HEATER ON", cut: "OVERHEAT CUT", lim: "105°C limit" },
  "zh-TW": { a: "風道氣流與加熱剖面", b: "出風溫度曲線（25→95 °C）", c: "雙金屬溫控開關", cool: "吸入室溫 25 °C", warm: "集中熱風 95 °C", on: "正常加熱", cut: "過熱斷電！", lim: "105°C 上限" },
  id: { a: "Aliran udara & pemanas", b: "Suhu udara (25→95 °C)", c: "Sakelar bimetal", cool: "Udara 25 °C", warm: "Semburan 95 °C", on: "PEMANAS ON", cut: "PUTUS PANAS!", lim: "Batas 105°C" },
  ja: { a: "風路と加熱プロファイル", b: "吐出温度（25→95 °C）", c: "バイメタル保護", cool: "吸気 25 °C", warm: "集中熱風 95 °C", on: "加熱中", cut: "過熱遮断！", lim: "上限 105°C" },
  fr: { a: "Flux d’air & chauffage", b: "Température (25→95 °C)", c: "Bilame sécurité", cool: "Air frais 25 °C", warm: "Jet chaud 95 °C", on: "CHAUFFE ON", cut: "COUPURE !", lim: "Limite 105°C" },
};
function paintDr(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DRL[lg] || DRL.en, st = stepIdx(DR_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 4, T.a, fs); frame(1, st >= 2 && st <= 4, T.b, fs); frame(2, st === 5, T.c, fs);
  const tempAt = (t) => {
    if (t < 12) return 25;
    if (t < 18) return 25 + 62 * sm((t - 12) / 5);
    if (t < 24) return 87 + 8 * sm((t - 18) / 4);
    if (t < 30) return 95;
    if (t < 32.8) return 95 + 14 * sm((t - 30) / 2.6);
    return 109 - 45 * sm((t - 32.8) / 3.0);
  };
  const cut = st === 5 && tc >= 32.6;
  const curT = Math.round(tempAt(tc));
  // A: barrel profile
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, cy = H * 0.54, bh = small ? 24 : 30;
    g.strokeStyle = C.grid; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x0, cy - bh / 2); g.lineTo(x0 + w * 0.76, cy - bh / 2); g.lineTo(x1, cy - bh * 0.3);
    g.lineTo(x1, cy + bh * 0.3); g.lineTo(x0 + w * 0.76, cy + bh / 2); g.lineTo(x0, cy + bh / 2); g.closePath(); g.stroke();
    // nichrome coils inside
    const hotK = st >= 2 && !cut ? (st === 2 ? sm((tc - 12) / 4) : 1) : (cut ? 0.15 : 0);
    g.strokeStyle = hotK > 0.3 ? `rgba(255, ${Math.round(160 - hotK * 110)}, 40, ${0.45 + 0.55 * hotK})` : C.mute;
    g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 14; i++) {
      const px = x0 + w * 0.32 + (i / 14) * w * 0.38, py = cy + (i % 2 ? -bh * 0.28 : bh * 0.28);
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    // airflow streaks
    const spd = st === 5 ? 0.3 : st >= 4 ? 1.5 : 1;
    for (let i = 0; i < 6; i++) {
      const u = ((tc * 0.55 * spd + i / 6) % 1);
      const px = x0 + 4 + u * (w - 10), py = cy + ((i % 3) - 1) * (bh * 0.22) * (u > 0.75 ? 0.65 : 1);
      g.fillStyle = u > 0.45 && hotK > 0.2 ? "#ff6b35" : "#38bdf8";
      g.beginPath(); g.arc(px, py, 2.3, 0, TAU); g.fill();
    }
    fit(st >= 3 && !cut ? T.warm : T.cool, (x0 + x1) / 2, H - (small ? 6 : 8), w, fs2, true, "center", st >= 3 && !cut ? "#ff6b35" : "#38bdf8");
  }
  // B: temperature curve
  { const [a, b] = cols[1], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (deg) => bot - c01((deg - 15) / 105) * ch;
    const yLim = yOf(105);
    g.setLineDash([3, 3]); g.strokeStyle = "#ef4444"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yLim); g.lineTo(x1, yLim); g.stroke(); g.setLineDash([]);
    fit(T.lim, x1, yLim - 2, w * 0.6, fs2 - 1.5, false, "right", "#ef4444");
    g.strokeStyle = cut ? "#f59e0b" : curT > 70 ? "#ff6b35" : "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, tt = u * DR_T, px = x0 + u * w, py = yOf(tempAt(tt));
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    const pxNow = x0 + (tc / DR_T) * w, pyNow = yOf(curT);
    g.fillStyle = C.hl; g.beginPath(); g.arc(pxNow, pyNow, 3.4, 0, TAU); g.fill();
    fit(curT + " °C", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", curT > 95 ? "#ef4444" : curT > 60 ? "#ff6b35" : "#38bdf8");
  }
  // C: bimetallic switch
  { const [a, b] = cols[2], x0 = a + 8, w = b - a - 16, cx = (a + b) / 2, cy = H * 0.48;
    const bend = cut ? 1 : st === 5 ? sm((tc - 30) / 2.6) * 0.5 : st >= 2 ? 0.15 : 0;
    // fixed contact
    g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(x0 + w * 0.78, cy + 4, 3.5, 0, TAU); g.fill();
    // bimetallic strip (brass + steel)
    g.strokeStyle = "#f59e0b"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 4, cy); g.quadraticCurveTo(cx, cy - bend * 14, x0 + w * 0.78, cy - bend * 16); g.stroke();
    g.strokeStyle = "#94a3b8"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 4, cy + 3); g.quadraticCurveTo(cx, cy + 3 - bend * 14, x0 + w * 0.78, cy + 3 - bend * 16); g.stroke();
    const pillY = H - (small ? 22 : 26);
    g.fillStyle = cut ? "rgba(239,68,68,.18)" : "rgba(58,224,122,.16)";
    g.strokeStyle = cut ? "#ef4444" : "#3ae07a"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, pillY, w, small ? 16 : 19, 5); g.fill(); g.stroke();
    fit(cut ? T.cut : T.on, cx, pillY + (small ? 11 : 13), w - 6, fs2 - 0.8, true, "center", cut ? "#ef4444" : "#3ae07a");
  }
}
paintDr.cols = [0.36, 0.36, 0.28];
export const makeDryerHud = () => makeHud("dryer", "dryer-hud", "💨", "Hide / show diagram", paintDr);

// ---- 10. Toilet flush tank ----
export const TT_T = 36, TT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const TTL = {
  en: { a: "Tank & float level", b: "Water level %", c: "Valve status", flp: "Flapper", fil: "Fill valve", open: "OPEN", shut: "SEALED", full: "Preset line" },
  "zh-TW": { a: "水箱水位與浮球", b: "水位百分比曲線", c: "閥門開關狀態", flp: "止水皮", fil: "進水閥", open: "開啟", shut: "關閉密合", full: "設定水位線" },
  id: { a: "Tangki & pelampung", b: "Level air (%)", c: "Status katup", flp: "Flapper", fil: "Katup isi", open: "BUKA", shut: "TUTUP", full: "Garis penuh" },
  ja: { a: "タンク水位と浮き球", b: "水位グラフ（%）", c: "弁の開閉状態", flp: "フロート弁", fil: "給水弁", open: "開", shut: "閉止", full: "設定水位" },
  fr: { a: "Réservoir & flotteur", b: "Niveau d’eau (%)", c: "État des vannes", flp: "Clapet", fil: "Robinet", open: "OUVERT", shut: "FERMÉ", full: "Niveau cible" },
};
export function toiletLevel(tc) {
  if (tc < 6) return 1.0;
  if (tc < 12) return 1.0 - 0.85 * sm((tc - 6) / 5.5);
  if (tc < 18) return 0.15;
  if (tc < 24) return 0.15 + 0.15 * sm((tc - 18) / 5.5);
  if (tc < 30) return 0.30 + 0.55 * sm((tc - 24) / 5.8);
  return 0.85 + 0.15 * sm((tc - 30) / 4.2);
}
function paintTt(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TTL[lg] || TTL.en, st = stepIdx(TT_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 2 || st === 5, T.a, fs); frame(1, st === 1 || st === 4, T.b, fs); frame(2, st === 0 || st === 2 || st === 3 || st === 5, T.c, fs);
  const lv = toiletLevel(tc);
  const flapOpen = tc >= 2.2 && tc < 14.5;
  const fillOpen = tc >= 18.5 && tc < 34.2;
  // A: tank cutaway
  { const [a, b] = cols[0], x0 = a + 10, x1 = b - 10, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    g.strokeStyle = C.grid; g.lineWidth = 1.5; g.strokeRect(x0, top, w, ch);
    const wy = bot - lv * ch * 0.88;
    g.fillStyle = "rgba(58,160,255,0.28)"; g.fillRect(x0 + 1, wy, w - 2, bot - wy - 1);
    g.strokeStyle = "#3aa0ff"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x0 + 1, wy); g.lineTo(x1 - 1, wy); g.stroke();
    // flapper at bottom-left
    const fx = x0 + w * 0.3;
    g.strokeStyle = "#e05a5a"; g.lineWidth = 3; g.beginPath(); g.moveTo(fx - 10, bot - 2);
    g.lineTo(fx - 10 + (flapOpen ? 10 : 18), bot - 2 - (flapOpen ? 12 : 0)); g.stroke();
    // float ball on right
    const bx = x0 + w * 0.72, by = Math.min(bot - 10, wy + 2);
    g.strokeStyle = "#f59e0b"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x1 - 6, top + 8); g.lineTo(bx, by); g.stroke();
    g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(bx, by, small ? 5 : 6.5, 0, TAU); g.fill();
    fit(Math.round(lv * 100) + "%", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", "#3aa0ff");
  }
  // B: water level % curve
  { const [a, b] = cols[1], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (v) => bot - v * ch * 0.9;
    g.setLineDash([3, 3]); g.strokeStyle = "#3ae07a"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yOf(1)); g.lineTo(x1, yOf(1)); g.stroke(); g.setLineDash([]);
    fit(T.full, x1, yOf(1) - 2, w * 0.65, fs2 - 1.5, false, "right", "#3ae07a");
    g.strokeStyle = "#3aa0ff"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, px = x0 + u * w, py = yOf(toiletLevel(u * TT_T));
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / TT_T) * w, yOf(lv), 3.4, 0, TAU); g.fill();
    fit("15% ↔ 100%", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, false, "center", C.mute);
  }
  // C: valve status pills
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const pill = (y, name, isOpen, openCol) => {
      fit(name, x0, y - 3, w, fs2 - 0.8, false, "left", C.mute);
      g.fillStyle = isOpen ? "rgba(58,160,255,.16)" : "rgba(58,224,122,.14)";
      g.strokeStyle = isOpen ? openCol : "#3ae07a"; g.lineWidth = 1.2;
      g.beginPath(); g.roundRect(x0, y, w, small ? 16 : 19, 5); g.fill(); g.stroke();
      fit(isOpen ? T.open : T.shut, cx, y + (small ? 11 : 13), w - 6, fs2 - 0.8, true, "center", isOpen ? openCol : "#3ae07a");
    };
    pill(small ? 32 : 38, T.flp, flapOpen, "#e05a5a");
    pill(small ? 62 : 74, T.fil, fillOpen, "#3aa0ff");
  }
}
paintTt.cols = [0.36, 0.36, 0.28];
export const makeToiletHud = () => makeHud("toilet", "toilet-hud", "🚽", "Hide / show diagram", paintTt);

// ---- 11. Single-handle mixer faucet ----
export const MF_T = 36, MF_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const MFL = {
  en: { a: "Ceramic disc overlap", b: "Hot / Cold / Flow %", c: "Mixed outlet", hot: "Hot", cold: "Cold", flow: "Flow", off: "OFF (Sealed)" },
  "zh-TW": { a: "陶瓷閥片孔洞對位", b: "冷熱比例與出水量", c: "混合出水溫度", hot: "熱水", cold: "冷水", flow: "總流量", off: "完全止水" },
  id: { a: "Tumpang tindih cakram", b: "Panas / Dingin / Aliran", c: "Suhu campuran", hot: "Panas", cold: "Dingin", flow: "Aliran", off: "MATI (Rapat)" },
  ja: { a: "セラミック円盤の重なり", b: "湯・水・流量バランス", c: "混合湯温", hot: "お湯", cold: "水", flow: "流量", off: "止水（密閉）" },
  fr: { a: "Disques céramique", b: "Chaud / Froid / Débit", c: "Temp. de sortie", hot: "Chaud", cold: "Froid", flow: "Débit", off: "FERMÉ" },
};
export function faucetState(tc) {
  let open = 0, mix = 0; // mix: -1 = full hot, 0 = warm 50/50, +1 = full cold
  if (tc < 12) { open = 0; mix = 0; }
  else if (tc < 18) { open = sm((tc - 12) / 3.8); mix = 0; }
  else if (tc < 21) { open = 1; mix = -sm((tc - 18) / 2.2); }
  else if (tc < 24) { open = 1; mix = -1 + 2 * sm((tc - 21) / 2.5); }
  else if (tc < 30) { open = 1; mix = 1 - sm((tc - 24) / 2.2); }
  else { open = 1 - sm((tc - 30) / 3.6); mix = 0; }
  const hotFrac = open * c01(0.5 - 0.5 * mix), coldFrac = open * c01(0.5 + 0.5 * mix);
  const tempC = Math.round(18 + 38 * c01(0.5 - 0.5 * mix));
  return { open, mix, hotFrac, coldFrac, tempC };
}
function paintMf(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MFL[lg] || MFL.en, st = stepIdx(MF_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 1 || st === 2 || st === 4, T.a, fs); frame(1, st === 0 || st === 2 || st === 3, T.b, fs); frame(2, st >= 3, T.c, fs);
  const S = faucetState(tc);
  // A: top-down ceramic disc overlap
  { const [a, b] = cols[0], cx = (a + b) / 2, cy = H * 0.55, r = Math.min((b - a) * 0.34, H * 0.34);
    // fixed lower disc
    g.fillStyle = C.dark ? "rgba(226,232,240,.14)" : "rgba(148,163,184,.18)";
    g.strokeStyle = C.grid; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.stroke();
    // hot port (top-left, red), cold port (bottom-left, blue), outlet (right, purple/grey)
    g.fillStyle = "rgba(239,68,68,.75)"; g.beginPath(); g.ellipse(cx - r * 0.32, cy - r * 0.38, r * 0.22, r * 0.16, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(58,160,255,.75)"; g.beginPath(); g.ellipse(cx - r * 0.32, cy + r * 0.38, r * 0.22, r * 0.16, 0, 0, TAU); g.fill();
    g.fillStyle = C.mute; g.beginPath(); g.ellipse(cx + r * 0.42, cy, r * 0.18, r * 0.30, 0, 0, TAU); g.fill();
    // moving upper disc kidney slot
    const sx = cx + (1 - S.open) * r * 0.28 - S.open * r * 0.16;
    const sy = cy + S.mix * r * 0.26;
    g.save(); g.translate(sx, sy); g.rotate(S.mix * 0.45);
    g.strokeStyle = "#f59e0b"; g.fillStyle = "rgba(245,158,11,.22)"; g.lineWidth = 2;
    g.beginPath(); g.roundRect(-r * 0.45, -r * 0.34, r * 0.9, r * 0.68, r * 0.28); g.fill(); g.stroke();
    g.restore();
    fit("H / C", cx - r * 0.72, cy + 3, 28, fs2 - 1, true, "center", C.mute);
  }
  // B: Hot / Cold / Total flow bars
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const bar = (y, lbl, frac, col) => {
      fit(lbl, x0, y - 3, w * 0.6, fs2 - 0.8, false, "left", C.mute);
      fit(Math.round(frac * 100) + "%", x0 + w, y - 3, w * 0.4, fs2 - 0.5, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 5 : 7);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(frac), small ? 5 : 7);
    };
    bar(small ? 32 : 38, T.hot, S.hotFrac, "#ef4444");
    bar(small ? 54 : 64, T.cold, S.coldFrac, "#3aa0ff");
    bar(small ? 76 : 90, T.flow, S.open, "#3ae07a");
  }
  // C: Mixed outlet readout
  { const [a, b] = cols[2], cx = (a + b) / 2, w = b - a - 12;
    const col = S.open < 0.05 ? C.mute : S.tempC >= 46 ? "#ef4444" : S.tempC <= 26 ? "#3aa0ff" : "#a855f7";
    g.fillStyle = col; g.beginPath(); g.arc(cx, H * 0.46, small ? 10 : 13, 0, TAU); g.fill();
    fit(S.open < 0.05 ? T.off : S.tempC + " °C", cx, H * 0.78, w, fs, true, "center", col);
  }
}
paintMf.cols = [0.38, 0.34, 0.28];
export const makeFaucetHud = () => makeHud("faucet", "faucet-hud", "🚰", "Hide / show diagram", paintMf);

// ---- 12. Circuit breaker (MCB / NFB) ----
export const CB_T = 36, CB_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const CBL = {
  en: { a: "Current vs trip threshold", b: "Dual trip sensors", c: "Arc chute quench", norm: "12 A Normal", ovl: "28 A Overload", shrt: "180 A SHORT!", off: "0 A TRIPPED", thm: "Thermal bimetal", mag: "Magnetic coil", arc: "Arc split & cooled" },
  "zh-TW": { a: "即時電流與跳脫門檻", b: "雙重跳脫感測", c: "滅弧柵切碎火花", norm: "12 A 正常負載", ovl: "28 A 過載升溫", shrt: "180 A 短路突波！", off: "0 A 已斷電", thm: "雙金屬過載", mag: "電磁鐵瞬斷", arc: "分割冷卻熄滅" },
  id: { a: "Arus vs batas trip", b: "Sensor trip ganda", c: "Pemadam busur api", norm: "12 A Normal", ovl: "28 A Beban lebih", shrt: "180 A KORSLET!", off: "0 A PUTUS", thm: "Bimetal panas", mag: "Kumparan magnet", arc: "Busur dipotong" },
  ja: { a: "電流としきい値", b: "二重トリップ機構", c: "消弧板で火花消滅", norm: "12 A 通常", ovl: "28 A 過負荷", shrt: "180 A 短絡！", off: "0 A 遮断完了", thm: "熱動バイメタル", mag: "電磁引き外し", arc: "分割・冷却消弧" },
  fr: { a: "Courant vs seuil", b: "Double déclenchement", c: "Chambre de coupure", norm: "12 A Normal", ovl: "28 A Surcharge", shrt: "180 A COURT-CIRCUIT", off: "0 A COUPÉ", thm: "Bilame thermique", mag: "Bobine magnétique", arc: "Arc divisé & éteint" },
};
function paintCb(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CBL[lg] || CBL.en, st = stepIdx(CB_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st === 1 || st === 2 || st === 3, T.b, fs); frame(2, st >= 4, T.c, fs);
  const ampAt = (t) => t < 6 ? 12 : t < 18 ? 28 : t < 24 ? 28 + 152 * sm((t - 18) / 2.2) : 0;
  const curA = ampAt(tc);
  // A: current curve vs trip threshold
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (amps) => bot - c01(Math.log10(Math.max(1, amps + 1)) / 2.35) * ch;
    const y20 = yOf(20);
    g.setLineDash([3, 3]); g.strokeStyle = "#f59e0b"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y20); g.lineTo(x1, y20); g.stroke(); g.setLineDash([]);
    fit("20A", x1, y20 - 2, 30, fs2 - 1.5, false, "right", "#f59e0b");
    g.strokeStyle = st === 3 ? "#ef4444" : st >= 1 && st <= 2 ? "#f59e0b" : st >= 4 ? "#94a3b8" : "#3ae07a";
    g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) {
      const u = i / 72, px = x0 + u * w, py = yOf(ampAt(u * CB_T));
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / CB_T) * w, yOf(curA), 3.4, 0, TAU); g.fill();
    const lbl = st === 0 ? T.norm : st <= 2 ? T.ovl : st === 3 ? T.shrt : T.off;
    const col = st === 0 ? "#3ae07a" : st <= 2 ? "#f59e0b" : st === 3 ? "#ef4444" : C.mute;
    fit(lbl, (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", col);
  }
  // B: dual trip sensors
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14;
    const bar = (y, lbl, frac, col) => {
      fit(lbl, x0, y - 3, w, fs2 - 0.8, false, "left", C.mute);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(frac), small ? 6 : 8);
    };
    const thmF = st === 0 ? 0.15 : st === 1 ? 0.3 + 0.4 * sm((tc - 6) / 5.5) : st === 2 ? 0.7 + 0.3 * sm((tc - 12) / 5) : st === 3 ? 0.9 : 0.25;
    const magF = st === 3 ? sm((tc - 18.5) / 1.5) : st === 4 && tc < 25.5 ? 0.6 : 0.05;
    bar(small ? 36 : 44, T.thm, thmF, "#f59e0b");
    bar(small ? 68 : 80, T.mag, magF, "#ef4444");
  }
  // C: arc chute plates & spark quench
  { const [a, b] = cols[2], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 26 : 30, bot = H - (small ? 20 : 24);
    for (let i = 0; i < 6; i++) {
      const py = top + (i / 5) * (bot - top);
      g.strokeStyle = C.grid; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + w * 0.25, py); g.lineTo(x1 - 2, py); g.stroke();
    }
    const arcK = st === 4 ? sm((tc - 24.5) / 1.5) : st === 5 ? Math.max(0, 1 - sm((tc - 30) / 3.8)) : 0;
    if (arcK > 0.04) {
      g.strokeStyle = `rgba(125,216,255,${arcK})`; g.lineWidth = 2.6;
      for (let i = 0; i < 5; i++) {
        const py = top + ((i + 0.5) / 5) * (bot - top);
        const sx = x0 + 6 + (st === 5 ? sm((tc - 30) / 2.2) * w * 0.45 : 0);
        g.beginPath(); g.moveTo(sx, py - 3); g.lineTo(sx + 8, py + 3); g.stroke();
      }
    }
    fit(st === 5 && arcK < 0.2 ? "0 V ✓" : T.arc, (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2 - 0.8, true, "center", st === 5 && arcK < 0.2 ? "#3ae07a" : "#7fd8ff");
  }
}
paintCb.cols = [0.42, 0.30, 0.28];
export const makeBreakerHud = () => makeHud("breaker", "breaker-hud", "⚡", "Hide / show diagram", paintCb);


// ---- 13. Pop-up toaster ----
export const TS_T = 36, TS_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const TSL = {
  en: { a: "Nichrome heat & toast", b: "Electromagnet latch", c: "Spring & switch", hold: "HOLDING DOWN", rel: "RELEASED!", pop: "POPPED UP ✓", down: "LATCHED DOWN", off: "POWER OFF", on: "COILS ON" },
  "zh-TW": { a: "電熱絲溫度與烘烤進度", b: "電磁鐵吸住／釋放", c: "彈簧與開關狀態", hold: "通電吸住", rel: "斷電放開！", pop: "吐司彈起 ✓", down: "壓下鎖住", off: "自動斷電", on: "加熱烘烤中" },
  id: { a: "Panas nikrom & roti", b: "Kait elektromagnet", c: "Pegas & sakelar", hold: "MENAHAN", rel: "DILEPAS!", pop: "MELONTAR ✓", down: "TERKUNCI", off: "LISTRIK MATI", on: "MEMANGGANG" },
  ja: { a: "ニクロム温度と焼き色", b: "電磁石の保持・解除", c: "バネと電源スイッチ", hold: "吸着保持中", rel: "磁力オフ！", pop: "ポップアップ ✓", down: "押し下げ中", off: "自動電源オフ", on: "加熱中" },
  fr: { a: "Chaleur & dorage", b: "Électroaimant", c: "Ressort & contact", hold: "MAINTIEN ON", rel: "RELÂCHÉ !", pop: "ÉJECTÉ ✓", down: "VERROUILLÉ", off: "COUPÉ", on: "CHAUFFE ON" },
};
function paintTs(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TSL[lg] || TSL.en, st = stepIdx(TS_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 2 || st === 3, T.a, fs); frame(1, st === 1 || st === 2 || st === 4, T.b, fs); frame(2, st === 0 || st === 5, T.c, fs);
  const magOn = tc >= 7.0 && tc < 25.5;
  const popped = tc < 2.0 || tc >= 30.8;
  const tempAt = (t) => t < 7 ? 25 : t < 13 ? 25 + 625 * sm((t - 7) / 5.5) : t < 25.5 ? 650 : 650 - 500 * sm((t - 25.5) / 10);
  const brown = c01((tc - 9) / 18);
  const curT = Math.round(tempAt(tc));
  // A: temperature curve + browning bar
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 24 : 28), ch = bot - top;
    const yOf = (deg) => bot - c01((deg - 20) / 680) * ch;
    g.strokeStyle = curT > 200 ? "#ff6b35" : "#94a3b8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 60; i++) { const u = i / 60, px = x0 + u * w, py = yOf(tempAt(u * TS_T)); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / TS_T) * w, yOf(curT), 3.2, 0, TAU); g.fill();
    // browning progress bar
    const by = H - (small ? 14 : 16);
    g.fillStyle = C.grid; g.fillRect(x0, by, w, 5);
    g.fillStyle = brown > 0.7 ? "#b45309" : "#eab308"; g.fillRect(x0, by, w * brown, 5);
    fit(curT + " °C · " + Math.round(brown * 100) + "%", (x0 + x1) / 2, H - 3, w, fs2 - 0.8, true, "center", curT > 200 ? "#ff6b35" : C.mute);
  }
  // B: electromagnet hold / release
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, cx = (a + b) / 2, cy = H * 0.46;
    g.fillStyle = magOn ? "rgba(56,189,248,.22)" : C.grid;
    g.strokeStyle = magOn ? "#38bdf8" : C.mute; g.lineWidth = 1.6;
    g.beginPath(); g.roundRect(cx - 18, cy - 11, 36, 22, 5); g.fill(); g.stroke();
    fit("N  S", cx, cy + 4, 34, fs2, true, "center", magOn ? "#38bdf8" : C.mute);
    const py = H - (small ? 22 : 26);
    g.fillStyle = magOn ? "rgba(56,189,248,.16)" : "rgba(245,158,11,.16)";
    g.strokeStyle = magOn ? "#38bdf8" : "#f59e0b"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, py, w, small ? 16 : 19, 5); g.fill(); g.stroke();
    fit(magOn ? T.hold : T.rel, cx, py + (small ? 11 : 13), w - 6, fs2 - 0.8, true, "center", magOn ? "#38bdf8" : "#f59e0b");
  }
  // C: spring & switch status
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const pill = (y, txt, col) => {
      g.fillStyle = col + "22"; g.strokeStyle = col; g.lineWidth = 1.2;
      g.beginPath(); g.roundRect(x0, y, w, small ? 18 : 21, 5); g.fill(); g.stroke();
      fit(txt, cx, y + (small ? 12 : 14), w - 6, fs2 - 0.8, true, "center", col);
    };
    pill(small ? 30 : 36, popped ? T.pop : T.down, popped ? "#3ae07a" : "#f59e0b");
    pill(small ? 58 : 68, magOn ? T.on : T.off, magOn ? "#ff6b35" : "#94a3b8");
  }
}
paintTs.cols = [0.40, 0.30, 0.30];
export const makeToasterHud = () => makeHud("toaster", "toaster-hud", "🍞", "Hide / show diagram", paintTs);

// ---- 14. Magnetic rice cooker ----
export const RC_T = 36, RC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const RCL = {
  en: { a: "Pot-bottom temp (Curie 103 °C)", b: "Magnetic sensor", c: "Heater mode", magOn: "MAGNETIC HOLD", magOff: "LOST MAGNETISM!", cook: "COOK 700 W", warm: "KEEP WARM 45 W", plat: "100 °C boiling plateau", curie: "103 °C Curie" },
  "zh-TW": { a: "鍋底溫度曲線（居里點 103 °C）", b: "感溫磁鐵吸力", c: "加熱／保溫模式", magOn: "牢牢吸住", magOff: "失去磁性！", cook: "炊飯 700 W", warm: "保溫 45 W", plat: "100 °C 沸騰平台", curie: "103 °C 居里點" },
  id: { a: "Suhu dasar panci (Curie 103 °C)", b: "Sensor magnet", c: "Mode pemanas", magOn: "MENEMPEL KUAT", magOff: "MAGNET HILANG!", cook: "MASAK 700 W", warm: "HANGAT 45 W", plat: "Dataran 100 °C", curie: "Curie 103 °C" },
  ja: { a: "鍋底温度（キュリー点 103 °C）", b: "感温フェライト磁力", c: "加熱モード", magOn: "磁力で吸着中", magOff: "磁力消失！", cook: "炊飯 700 W", warm: "保温 45 W", plat: "100 °C 沸騰維持", curie: "103 °C キュリー点" },
  fr: { a: "Temp. fond (Curie 103 °C)", b: "Capteur magnétique", c: "Mode chauffe", magOn: "AIMANT COLLÉ", magOff: "PERTE MAGNÉTIQUE !", cook: "CUISSON 700 W", warm: "MAINTIEN 45 W", plat: "Palier 100 °C", curie: "Curie 103 °C" },
};
export function riceTemp(tc) {
  if (tc < 6) return 25;
  if (tc < 11) return 25 + 75 * sm((tc - 6) / 4.8);
  if (tc < 18) return 100;
  if (tc < 24) return 100 + 4.5 * sm((tc - 18) / 5.5);
  if (tc < 30) return 104.5 + 0.5 * sm((tc - 24) / 3);
  return 105 - 35 * sm((tc - 30) / 5.5);
}
function paintRc(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = RCL[lg] || RCL.en, st = stepIdx(RC_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1 && st <= 3, T.a, fs); frame(1, st === 0 || st === 2 || st === 4, T.b, fs); frame(2, st === 1 || st === 5, T.c, fs);
  const curT = riceTemp(tc);
  const magPull = tc < 2 ? 0 : tc < 24.5 ? 1 : tc < 27.5 ? 1 - sm((tc - 24.5) / 2.8) : 0;
  const cooking = tc >= 5.5 && tc < 30.2;
  // A: temperature curve with 100°C plateau & 103°C Curie line
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (deg) => bot - c01((deg - 15) / 100) * ch;
    const yCur = yOf(103);
    g.setLineDash([3, 3]); g.strokeStyle = "#ef4444"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yCur); g.lineTo(x1, yCur); g.stroke(); g.setLineDash([]);
    fit(T.curie, x1, yCur - 2, w * 0.65, fs2 - 1.5, false, "right", "#ef4444");
    g.strokeStyle = curT >= 103 ? "#ef4444" : curT >= 98 ? "#f59e0b" : "#3aa0ff"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = yOf(riceTemp(u * RC_T)); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / RC_T) * w, yOf(curT), 3.4, 0, TAU); g.fill();
    fit(Math.round(curT) + " °C" + (st === 2 ? " · " + T.plat : ""), (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2 - 0.5, true, "center", curT >= 103 ? "#ef4444" : "#f59e0b");
  }
  // B: magnetic pull strength
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, cx = (a + b) / 2, yBar = small ? 42 : 50;
    g.fillStyle = C.grid; g.fillRect(x0, yBar, w, small ? 8 : 10);
    g.fillStyle = magPull > 0.3 ? "#38bdf8" : "#ef4444"; g.fillRect(x0, yBar, w * magPull, small ? 8 : 10);
    const py = H - (small ? 22 : 26);
    g.fillStyle = magPull > 0.3 ? "rgba(56,189,248,.16)" : "rgba(239,68,68,.16)";
    g.strokeStyle = magPull > 0.3 ? "#38bdf8" : "#ef4444"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, py, w, small ? 16 : 19, 5); g.fill(); g.stroke();
    fit(magPull > 0.3 ? T.magOn : T.magOff, cx, py + (small ? 11 : 13), w - 6, fs2 - 0.8, true, "center", magPull > 0.3 ? "#38bdf8" : "#ef4444");
  }
  // C: heater mode pill
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2, py = H * 0.42;
    const col = cooking ? "#ef4444" : "#3ae07a";
    g.fillStyle = col + "22"; g.strokeStyle = col; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(x0, py, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(cooking ? T.cook : T.warm, cx, py + (small ? 15 : 18), w - 6, fs2 - 0.5, true, "center", col);
  }
}
paintRc.cols = [0.42, 0.30, 0.28];
export const makeRiceHud = () => makeHud("rice", "rice-hud", "🍚", "Hide / show diagram", paintRc);

// ---- 15. Reciprocating compressor ----
export const CP_T = 36, CP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const CPL = {
  en: { a: "Cylinder pressure vs stroke", b: "One-way reed valves", c: "Storage tank", inv: "Intake reed", dis: "Discharge reed", open: "OPEN", shut: "SEALED", chk: "No backflow ✓" },
  "zh-TW": { a: "汽缸壓力與行程曲線", b: "單向簧片閥狀態", c: "儲氣桶壓力", inv: "進氣簧片閥", dis: "排氣簧片閥", open: "開啟", shut: "緊閉", chk: "單向防倒流 ✓" },
  id: { a: "Tekanan silinder vs langkah", b: "Katup buluh satu arah", c: "Tangki udara", inv: "Katup masuk", dis: "Katup buang", open: "BUKA", shut: "TUTUP", chk: "Anti balik ✓" },
  ja: { a: "シリンダ圧力と行程", b: "一方向リード弁", c: "貯気タンク圧", inv: "吸気リード弁", dis: "吐出リード弁", open: "開", shut: "閉", chk: "逆流防止 ✓" },
  fr: { a: "Pression cylindre vs course", b: "Clapets à lamelles", c: "Réservoir d’air", inv: "Admission", dis: "Refoulement", open: "OUVERT", shut: "FERMÉ", chk: "Anti-retour ✓" },
};
export function compAngle(tc) {
  // Smooth cycle mapped cleanly to the 6 steps:
  // step 0 (0-6): full spin demo (0 -> 2π); step 1-2 (6-18): intake stroke (0 -> π);
  // step 3 (18-24): compression (π -> 1.72π); step 4-5 (24-36): discharge & repeat (1.72π -> 2.3π)
  if (tc < 6) return (tc / 6) * TAU;
  if (tc < 18) return ((tc - 6) / 12) * Math.PI;
  if (tc < 24) return Math.PI + ((tc - 18) / 6) * 0.72 * Math.PI;
  if (tc < 30) return 1.72 * Math.PI + ((tc - 24) / 6) * 0.28 * Math.PI;
  return ((tc - 30) / 6) * TAU;
}
function paintCp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CPL[lg] || CPL.en, st = stepIdx(CP_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 1 || st === 3 || st === 4, T.a, fs); frame(1, st === 2 || st === 4 || st === 5, T.b, fs); frame(2, st >= 4, T.c, fs);
  const a = compAngle(tc) % TAU;
  const intake = a < Math.PI;
  const disch = a >= 1.72 * Math.PI;
  const barAt = (ang) => {
    const u = ((ang % TAU) + TAU) % TAU;
    if (u < Math.PI) return 0.85 - 0.15 * Math.sin(u);
    if (u < 1.72 * Math.PI) return 1.0 + 7.2 * Math.pow((u - Math.PI) / (0.72 * Math.PI), 1.8);
    return 8.2;
  };
  const curBar = barAt(a);
  const tankBar = st < 4 ? 7.2 : st === 4 ? 7.2 + 0.6 * sm((tc - 24) / 5) : 7.8 + 0.2 * sm((tc - 30) / 5);
  // A: cylinder pressure curve
  { const [a0, b0] = cols[0], x0 = a0 + 8, x1 = b0 - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (bar) => bot - c01(bar / 9.2) * ch;
    g.setLineDash([3, 3]); g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yOf(1)); g.lineTo(x1, yOf(1)); g.stroke(); g.setLineDash([]);
    fit("1 bar", x1, yOf(1) - 2, 34, fs2 - 1.5, false, "right", C.mute);
    g.strokeStyle = disch ? "#ef4444" : !intake ? "#f59e0b" : "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 60; i++) { const u = i / 60, px = x0 + u * w, py = yOf(barAt(u * TAU)); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (a / TAU) * w, yOf(curBar), 3.4, 0, TAU); g.fill();
    fit(curBar.toFixed(1) + " bar", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", disch ? "#ef4444" : !intake ? "#f59e0b" : "#38bdf8");
  }
  // B: reed valve pills
  { const [a0, b0] = cols[1], x0 = a0 + 7, w = b0 - a0 - 14, cx = (a0 + b0) / 2;
    const pill = (y, name, isOpen, col) => {
      fit(name, x0, y - 3, w, fs2 - 0.8, false, "left", C.mute);
      g.fillStyle = isOpen ? col + "26" : C.grid; g.strokeStyle = isOpen ? col : C.mute; g.lineWidth = 1.2;
      g.beginPath(); g.roundRect(x0, y, w, small ? 16 : 19, 5); g.fill(); g.stroke();
      fit(isOpen ? T.open : T.shut, cx, y + (small ? 11 : 13), w - 6, fs2 - 0.8, true, "center", isOpen ? col : C.mute);
    };
    pill(small ? 32 : 38, T.inv, intake, "#38bdf8");
    pill(small ? 62 : 74, T.dis, disch, "#ef4444");
  }
  // C: storage tank readout
  { const [a0, b0] = cols[2], x0 = a0 + 8, w = b0 - a0 - 16, cx = (a0 + b0) / 2;
    fit(tankBar.toFixed(1) + " bar", cx, small ? 46 : 54, w, fs + 1, true, "center", "#f59e0b");
    g.fillStyle = C.grid; g.fillRect(x0, small ? 54 : 64, w, small ? 7 : 9);
    g.fillStyle = "#f59e0b"; g.fillRect(x0, small ? 54 : 64, w * c01(tankBar / 10), small ? 7 : 9);
    fit(T.chk, cx, H - (small ? 6 : 8), w, fs2 - 0.8, true, "center", "#3ae07a");
  }
}
paintCp.cols = [0.42, 0.30, 0.28];
export const makeCompressorHud = () => makeHud("compressor", "compressor-hud", "🧊", "Hide / show diagram", paintCp);

// ---- 16. Hydraulic door closer ----
export const DC_T = 36, DC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const DCL = {
  en: { a: "Door angle (90° → 15° → 0°)", b: "Oil valve routing", c: "Closing brake", chk: "Check valve", swp: "Sweep valve", lch: "Latch valve", free: "FREE FLOW", shut: "SHUT", act: "ACTIVE", noslam: "No slam ✓" },
  "zh-TW": { a: "門扇角度曲線（90°→15°→0°）", b: "液壓油閥門路徑", c: "緩衝防甩門", chk: "單向止回閥", swp: "主關門節流閥", lch: "鎖門段微調閥", free: "順暢開啟", shut: "關閉阻擋", act: "節流緩衝中", noslam: "輕聲合門 ✓" },
  id: { a: "Sudut pintu (90° → 15° → 0°)", b: "Jalur katup oli", c: "Rem penutup", chk: "Katup cek", swp: "Katup ayun", lch: "Katup kunci", free: "ALIR BEBAS", shut: "TUTUP", act: "AKTIF", noslam: "Tanpa banting ✓" },
  ja: { a: "ドア角度（90° → 15° → 0°）", b: "油圧バルブ経路", c: "閉扉ブレーキ", chk: "逆止弁", swp: "第 1 速度弁", lch: "ラッチ速度弁", free: "自由通過", shut: "閉止", act: "絞り作動中", noslam: "静かに閉鎖 ✓" },
  fr: { a: "Angle porte (90° → 15° → 0°)", b: "Circuit d’huile", c: "Freinage doux", chk: "Clapet anti-retour", swp: "Vanne balayage", lch: "Vanne verrou", free: "LIBRE", shut: "FERMÉ", act: "ACTIF", noslam: "Sans claquer ✓" },
};
export function doorAngle(tc) {
  // returns radians 0..1.57 (0°..90°)
  if (tc < 6) return 1.57 * sm(tc / 5.2);
  if (tc < 12) return 1.57;
  if (tc < 18) return 1.57 - 0.17 * sm((tc - 12) / 5.5);
  if (tc < 24) return 1.40 - 0.55 * sm((tc - 18) / 5.5);
  if (tc < 30) return 0.85 - 0.59 * sm((tc - 24) / 5.5); // down to 0.26 rad (~15°)
  return 0.26 * (1 - sm((tc - 30) / 5.2));
}
function paintDc(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DCL[lg] || DCL.en, st = stepIdx(DC_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 4 || st === 5, T.a, fs); frame(1, st === 1 || st === 3 || st === 5, T.b, fs); frame(2, st === 2 || st === 4 || st === 5, T.c, fs);
  const rad = doorAngle(tc), deg = Math.round((rad * 180) / Math.PI);
  const opening = tc < 11.5;
  const sweep = tc >= 12 && tc < 30;
  const latch = tc >= 30;
  // A: door angle curve (90 -> 15 -> 0)
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (d) => bot - c01(d / 95) * ch;
    const y15 = yOf(15);
    g.setLineDash([3, 3]); g.strokeStyle = "#f59e0b"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y15); g.lineTo(x1, y15); g.stroke(); g.setLineDash([]);
    fit("15°", x1, y15 - 2, 26, fs2 - 1.5, false, "right", "#f59e0b");
    g.strokeStyle = opening ? "#3ae07a" : latch ? "#a855f7" : "#f59e0b"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = yOf((doorAngle(u * DC_T) * 180) / Math.PI); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / DC_T) * w, yOf(deg), 3.4, 0, TAU); g.fill();
    fit(deg + "°", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", opening ? "#3ae07a" : latch ? "#a855f7" : "#f59e0b");
  }
  // B: valve routing pills
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const row = (y, name, val, col) => {
      fit(name, x0, y, w * 0.58, fs2 - 1, false, "left", C.mute);
      fit(val, x0 + w, y, w * 0.44, fs2 - 0.8, true, "right", col);
    };
    row(small ? 36 : 42, T.chk, opening ? T.free : T.shut, opening ? "#3ae07a" : "#ef4444");
    row(small ? 56 : 64, T.swp, sweep ? T.act : "—", sweep ? "#f59e0b" : C.mute);
    row(small ? 76 : 86, T.lch, latch ? T.act : "—", latch ? "#a855f7" : C.mute);
  }
  // C: damped speed & no-slam badge
  { const [a, b] = cols[2], cx = (a + b) / 2, w = b - a - 12;
    const spd = opening ? 0.85 : sweep ? 0.35 : 0.16;
    const col = opening ? "#3ae07a" : sweep ? "#f59e0b" : "#a855f7";
    g.fillStyle = C.grid; g.fillRect(a + 8, H * 0.44, w - 4, small ? 8 : 10);
    g.fillStyle = col; g.fillRect(a + 8, H * 0.44, (w - 4) * spd, small ? 8 : 10);
    fit(T.noslam, cx, H * 0.78, w, fs2, true, "center", "#3ae07a");
  }
}
paintDc.cols = [0.40, 0.34, 0.26];
export const makeDoorCloserHud = () => makeHud("doorcloser", "doorcloser-hud", "🚪", "Hide / show diagram", paintDc);


// ---- 17. Retractable tape measure ----
export const TM_T = 36, TM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const TML = {
  en: { a: "Extension & spring torque", b: "Floating hook (±1 mm)", c: "Thumb lock & blade", ext: "Out", trq: "Torque", inM: "INSIDE BUTT (-1 mm)", outM: "OUTSIDE HOOK (+1 mm)", zero: "True 0.0 mm ✓", lkd: "LOCKED", fre: "FREE", stiff: "U-curve stiff" },
  "zh-TW": { a: "拉出長度與發條扭力", b: "活動掛鉤 ±1 mm 補償", c: "拇指煞車與挺直度", ext: "拉出", trq: "扭力", inM: "頂住內側（縮 1 mm）", outM: "鉤住外側（伸 1 mm）", zero: "零點精準 0.0 mm ✓", lkd: "已鎖定", fre: "釋放中", stiff: "微彎 U 型挺直" },
  id: { a: "Panjang & torsi pegas", b: "Kait geser (±1 mm)", c: "Kunci & kekakuan", ext: "Keluar", trq: "Torsi", inM: "UKUR DALAM (-1 mm)", outM: "UKUR LUAR (+1 mm)", zero: "Nol akurat 0.0 mm ✓", lkd: "TERKUNCI", fre: "BEBAS", stiff: "Kurva-U kaku" },
  ja: { a: "引き出し長とゼンマイ力", b: "移動フック ±1 mm 補正", c: "ロックと直進性", ext: "長さ", trq: "トルク", inM: "押し当て（-1 mm）", outM: "引っ掛け（+1 mm）", zero: "0.0 mm 誤差なし ✓", lkd: "ロック中", fre: "解除", stiff: "U字断面で自立" },
  fr: { a: "Sortie & couple ressort", b: "Crochet mobile (±1 mm)", c: "Blocage & rigidité", ext: "Sortie", trq: "Couple", inM: "BUTÉE INT. (-1 mm)", outM: "ACCROCHE EXT. (+1 mm)", zero: "Zéro exact 0,0 mm ✓", lkd: "VERROUILLÉ", fre: "LIBRE", stiff: "Profil en U rigide" },
};
export function tapeState(tc) {
  let ext = 0.03, lock = 0, hookShift = 0; // ext in 0.03..0.42 (0.15m..2.50m)
  if (tc < 6) { ext = lerp(0.03, 0.42, sm(tc / 5.4)); }
  else if (tc < 12) { ext = 0.42; }
  else if (tc < 18) { ext = 0.42; lock = sm((tc - 12) / 2.2); }
  else if (tc < 24) { ext = 0.42; lock = 1; hookShift = Math.sin(((tc - 18) / 6) * TAU); } // -1..+1
  else if (tc < 30) { ext = 0.42; lock = 1 - sm((tc - 24) / 2.4); }
  else { ext = lerp(0.42, 0.03, sm((tc - 30) / 5.2)); lock = 0; }
  const meters = 0.15 + ((ext - 0.03) / 0.39) * 2.35;
  const torque = 0.10 + ((ext - 0.03) / 0.39) * 0.78;
  return { ext, lock, hookShift, meters, torque };
}
function paintTm(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TML[lg] || TML.en, st = stepIdx(TM_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 5, T.a, fs); frame(1, st === 3, T.b, fs); frame(2, st === 1 || st === 2 || st === 4, T.c, fs);
  const S = tapeState(tc);
  // A: extension & spring torque curve
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (m) => bot - c01(m / 2.7) * ch;
    g.strokeStyle = "#f5c518"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = yOf(tapeState(u * TM_T).meters); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.setLineDash([3, 2]); g.strokeStyle = "#f97316"; g.lineWidth = 1.4; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = bot - c01(tapeState(u * TM_T).torque) * ch * 0.85; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke(); g.setLineDash([]);
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / TM_T) * w, yOf(S.meters), 3.4, 0, TAU); g.fill();
    fit(S.meters.toFixed(2) + " m · " + S.torque.toFixed(2) + " N·m", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", "#f5c518");
  }
  // B: floating end-hook ±1 mm compensation
  { const [a, b] = cols[1], x0 = a + 8, x1 = b - 8, w = x1 - x0, cy = H * 0.50;
    const dx = S.hookShift * (small ? 5 : 7);
    // yellow blade
    g.fillStyle = "#f5c518"; g.fillRect(x0 + 4, cy - 6, w * 0.58, 12);
    // rivet slot
    g.fillStyle = C.dark ? "#1e293b" : "#475569"; g.fillRect(x0 + w * 0.42, cy - 2.5, 14, 5);
    // L-hook moving horizontally by dx
    const hx = x0 + w * 0.58 + dx;
    g.fillStyle = "#94a3b8"; g.fillRect(hx - 14, cy - 7.5, 18, 3.5); g.fillRect(hx + 2, cy - 7.5, 4, 20);
    // brass rivet
    g.fillStyle = "#d97706"; g.beginPath(); g.arc(x0 + w * 0.49, cy, 2.8, 0, TAU); g.fill();
    const modeTxt = st === 3 ? (S.hookShift >= 0 ? T.outM : T.inM) : T.zero;
    fit(modeTxt, (x0 + x1) / 2, H - (small ? 6 : 8), w, fs2 - 0.8, true, "center", st === 3 ? "#38bdf8" : "#3ae07a");
  }
  // C: thumb lock pill + U-curve badge
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const isLkd = S.lock > 0.5;
    g.fillStyle = isLkd ? "rgba(239,68,68,.18)" : "rgba(58,224,122,.16)";
    g.strokeStyle = isLkd ? "#ef4444" : "#3ae07a"; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 20 : 24, 6); g.fill(); g.stroke();
    fit(isLkd ? T.lkd : T.fre, cx, small ? 42 : 50, w - 6, fs2, true, "center", isLkd ? "#ef4444" : "#3ae07a");
    // U-curve cross section icon
    g.strokeStyle = "#f5c518"; g.lineWidth = 2.4; g.beginPath();
    g.moveTo(cx - 14, small ? 64 : 74); g.quadraticCurveTo(cx, small ? 76 : 88, cx + 14, small ? 64 : 74); g.stroke();
    fit(T.stiff, cx, H - (small ? 5 : 7), w, fs2 - 1, false, "center", C.mute);
  }
}
paintTm.cols = [0.42, 0.30, 0.28];
export const makeTapeHud = () => makeHud("tape", "tape-hud", "📏", "Hide / show diagram", paintTm);

// ---- 18. Folding umbrella ----
export const UM_T = 36, UM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const UML = {
  en: { a: "Runner & canopy span", b: "4-bar rib linkage", c: "Catch & tension", lkd: "CATCH LOCKED", rel: "RELEASED", ten: "Dome tension" },
  "zh-TW": { a: "滑環高度與傘面展開角", b: "四連桿傘骨幾何", c: "頂端卡榫與張力", lkd: "卡榫已扣緊", rel: "按鍵釋放收傘", ten: "圓頂張力" },
  id: { a: "Tinggi runner & bentang", b: "Tautan 4-batang rusuk", c: "Kait & tegangan", lkd: "KAIT TERKUNCI", rel: "DILEPAS", ten: "Tegangan kubah" },
  ja: { a: "ロクロ高さと展開角度", b: "4節リンク親骨機構", c: "ストッパーと張力", lkd: "ロック完了", rel: "解除・収納中", ten: "ドーム張力" },
  fr: { a: "Coulant & ouverture", b: "Biellette 4 barres", c: "Loquet & tension", lkd: "VERROUILLÉ", rel: "RELÂCHÉ", ten: "Tension dôme" },
};
export function umbrellaState(tc) {
  let k = 0, caught = false, btnPress = 0;
  if (tc < 6) { k = 0.45 * sm(tc / 5.4); }
  else if (tc < 12) { k = 0.45 + 0.51 * sm((tc - 6) / 5.4); }
  else if (tc < 18) { k = 0.96 + 0.04 * sm((tc - 12) / 3.0); caught = tc > 14; }
  else if (tc < 24) { k = 1.0; caught = true; }
  else if (tc < 30) { btnPress = tc < 26.5 ? sm((tc - 24) / 1.0) : 1 - sm((tc - 26.5) / 1.5); caught = false; k = 1.0 - 0.45 * sm((tc - 25.2) / 4.4); }
  else { k = 0.55 * (1 - sm((tc - 30) / 5.2)); }
  const spanDeg = Math.round(k * 78);
  const tension = caught ? 1.0 : c01(k * 0.85);
  return { k, caught, btnPress, spanDeg, tension };
}
function paintUm(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = UML[lg] || UML.en, st = stepIdx(UM_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 5, T.a, fs); frame(1, st === 1 || st === 3, T.b, fs); frame(2, st === 2 || st === 3 || st === 4, T.c, fs);
  const S = umbrellaState(tc);
  // A: span angle curve
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (d) => bot - c01(d / 85) * ch;
    g.strokeStyle = "#3b82f6"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = yOf(umbrellaState(u * UM_T).spanDeg); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / UM_T) * w, yOf(S.spanDeg), 3.4, 0, TAU); g.fill();
    fit(S.spanDeg + "° (" + Math.round(S.k * 100) + "%)", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", "#3b82f6");
  }
  // B: 4-bar linkage cutaway
  { const [a, b] = cols[1], cx = (a + b) / 2, topY = small ? 26 : 30, botY = H - (small ? 12 : 14);
    const L = Math.min((b - a) * 0.42, (botY - topY) * 0.85);
    const ang = lerp(0.12, 1.32, S.k);
    // central shaft
    g.strokeStyle = C.mute; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, topY); g.lineTo(cx, botY); g.stroke();
    // runner position along shaft
    const runY = lerp(botY - 10, topY + L * 0.36, S.k);
    g.fillStyle = "#f59e0b"; g.fillRect(cx - 5, runY - 4, 10, 8);
    // left & right ribs + stretchers
    for (const s of [-1, 1]) {
      const rx = cx + s * Math.sin(ang) * L, ry = topY + Math.cos(ang) * L;
      const mx = cx + s * Math.sin(ang) * L * 0.45, my = topY + Math.cos(ang) * L * 0.45;
      g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, topY); g.quadraticCurveTo(mx, my - 5 * S.k, rx, ry); g.stroke();
      g.strokeStyle = "#3ae07a"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx + s * 4, runY); g.lineTo(mx, my); g.stroke();
    }
  }
  // C: top catch lock + dome tension
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    g.fillStyle = S.caught ? "rgba(58,224,122,.16)" : "rgba(245,158,11,.16)";
    g.strokeStyle = S.caught ? "#3ae07a" : "#f59e0b"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 18 : 22, 5); g.fill(); g.stroke();
    fit(S.caught ? T.lkd : T.rel, cx, small ? 41 : 49, w - 6, fs2 - 0.8, true, "center", S.caught ? "#3ae07a" : "#f59e0b");
    fit(T.ten + " " + Math.round(S.tension * 100) + "%", cx, small ? 60 : 70, w, fs2 - 1, false, "center", C.mute);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 66 : 76, w, small ? 6 : 8);
    g.fillStyle = "#3b82f6"; g.fillRect(x0, small ? 66 : 76, w * S.tension, small ? 6 : 8);
  }
}
paintUm.cols = [0.40, 0.34, 0.26];
export const makeUmbrellaHud = () => makeHud("umbrella", "umbrella-hud", "☂️", "Hide / show diagram", paintUm);

// ---- 19. Zipper ----
export const ZP_T = 36, ZP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const ZPL = {
  en: { a: "Y-channel slider cutaway", b: "Mesh & side-pull lock", c: "Slider action", lock: "Side-pull lock", wedge: "Wedge pry", up: "ZIPPING UP ▲", hold: "LOCKED TIGHT ✓", dn: "UNZIPPING ▼", rdy: "STAGGERED" },
  "zh-TW": { a: "拉頭 Y 字導軌剖面", b: "咬合鎖力與分齒楔塊", c: "拉頭動作", lock: "抗橫拉鎖力", wedge: "楔塊分齒力", up: "往上拉咬合 ▲", hold: "拉直鎖死 ✓", dn: "往下拉分開 ▼", rdy: "交錯待命" },
  id: { a: "Potongan saluran-Y slider", b: "Kunci & baji pemisah", c: "Arah slider", lock: "Kunci tarik samping", wedge: "Baji pemisah", up: "MENUTUP ▲", hold: "TERKUNCI RAPAT ✓", dn: "MEMBUKA ▼", rdy: "SELANG-SELING" },
  ja: { a: "Y字スライダー内部断面", b: "噛み合い固定と開離力", c: "スライダー動作", lock: "横引き耐力", wedge: "くさび分離力", up: "引き上げ噛合 ▲", hold: "完全ロック ✓", dn: "引き下げ分離 ▼", rdy: "互い違い待機" },
  fr: { a: "Coupe canal en Y", b: "Verrouillage & coin", c: "Action curseur", lock: "Tenue latérale", wedge: "Coin séparateur", up: "FERMETURE ▲", hold: "VERROUILLÉ ✓", dn: "OUVERTURE ▼", rdy: "EN QUINCONCE" },
};
export function zipperState(tc) {
  let ys = 0.03, dir = 0; // dir: +1 zip up, 0 hold, -1 unzip
  if (tc < 6) { ys = 0.03; dir = 0; }
  else if (tc < 12) { ys = lerp(0.03, 0.29, sm((tc - 6) / 5.5)); dir = 1; }
  else if (tc < 18) { ys = lerp(0.29, 0.56, sm((tc - 12) / 5.5)); dir = 1; }
  else if (tc < 24) { ys = 0.56; dir = 0; }
  else if (tc < 30) { ys = lerp(0.56, 0.29, sm((tc - 24) / 5.5)); dir = -1; }
  else { ys = lerp(0.29, 0.03, sm((tc - 30) / 5.5)); dir = -1; }
  const zippedFrac = c01((ys - 0.03) / 0.53);
  const lockStr = zippedFrac * (dir === -1 ? 0.65 : 1.0);
  const wedgeForce = dir === -1 ? 0.92 : dir === 1 ? 0.25 : 0.05;
  return { ys, dir, zippedFrac, lockStr, wedgeForce };
}
function paintZp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ZPL[lg] || ZPL.en, st = stepIdx(ZP_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 2 || st === 4, T.a, fs); frame(1, st === 2 || st === 3 || st === 5, T.b, fs); frame(2, st === 1 || st === 3 || st === 4 || st === 5, T.c, fs);
  const S = zipperState(tc);
  // A: Y-channel cutaway
  { const [a, b] = cols[0], cx = (a + b) / 2, topY = small ? 24 : 28, botY = H - (small ? 10 : 12), ch = botY - topY;
    // outer Y walls
    g.strokeStyle = "#94a3b8"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx - 22, topY); g.lineTo(cx - 9, topY + ch * 0.55); g.lineTo(cx - 9, botY);
    g.moveTo(cx + 22, topY); g.lineTo(cx + 9, topY + ch * 0.55); g.lineTo(cx + 9, botY); g.stroke();
    // center diamond wedge
    g.fillStyle = S.dir === -1 ? "#ef4444" : "#f59e0b";
    g.beginPath(); g.moveTo(cx, topY + 2); g.lineTo(cx + 7, topY + ch * 0.28); g.lineTo(cx, topY + ch * 0.52); g.lineTo(cx - 7, topY + ch * 0.28); g.closePath(); g.fill();
    // animated teeth moving through throat
    const shift = ((tc * (S.dir === 0 ? 0.3 : S.dir * 2.2)) % 1 + 1) % 1;
    g.fillStyle = "#eab308";
    for (let i = 0; i < 6; i++) {
      const u = ((i + shift) / 6);
      const y = topY + u * ch;
      const spread = u < 0.55 ? (0.55 - u) * 26 : 0;
      g.fillRect(cx - 8 - spread, y - 2, 7, 3.5);
      g.fillRect(cx + 1 + spread, y + 1, 7, 3.5);
    }
  }
  // B: lock strength vs wedge separation bars
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const bar = (y, lbl, frac, col) => {
      fit(lbl, x0, y - 3, w * 0.72, fs2 - 0.8, false, "left", C.mute);
      fit(Math.round(frac * 100) + "%", x0 + w, y - 3, w * 0.28, fs2 - 0.6, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(frac), small ? 6 : 8);
    };
    bar(small ? 36 : 44, T.lock, S.lockStr, "#3ae07a");
    bar(small ? 64 : 76, T.wedge, S.wedgeForce, "#ef4444");
  }
  // C: slider status pill
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const isUp = S.dir > 0, isDn = S.dir < 0, isHold = st === 3;
    const col = isUp ? "#3ae07a" : isDn ? "#ef4444" : isHold ? "#38bdf8" : "#f59e0b";
    const lbl = isUp ? T.up : isDn ? T.dn : isHold ? T.hold : T.rdy;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 34 : 42, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 49 : 59, w - 6, fs2 - 0.5, true, "center", col);
    fit(Math.round(S.zippedFrac * 100) + "% zipped", cx, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", C.mute);
  }
}
paintZp.cols = [0.38, 0.34, 0.28];
export const makeZipperHud = () => makeHud("zipper", "zipper-hud", "🤐", "Hide / show diagram", paintZp);

// ---- 20. Nail clipper (compound lever) ----
export const NC_T = 36, NC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const NCL = {
  en: { a: "Class-2 lever (L1 / L2 = 6.5×)", b: "Force multiplication", c: "Jaw gap & rebound", thb: "Thumb", jaw: "Jaw shear", cut: "CLEAN CUT ✓", reb: "Spring rebound" },
  "zh-TW": { a: "省力槓桿（力臂比 6.5 倍）", b: "剪力放大倍率", c: "刃口間隙與回彈", thb: "拇指施力", jaw: "刀口剪力", cut: "俐落剪斷 ✓", reb: "彈簧鋼自動張開" },
  id: { a: "Tuas kelas-2 (L1/L2 = 6,5×)", b: "Pelipatgandaan gaya", c: "Celah & pantulan", thb: "Jempol", jaw: "Gaya potong", cut: "TERPOTONG ✓", reb: "Baja pegas memantul" },
  ja: { a: "第2種てこ（腕比 6.5倍）", b: "力の増幅倍率", c: "刃の隙間と復帰", thb: "親指の力", jaw: "刃先の剪断力", cut: "スパッと切断 ✓", reb: "バネ鋼が自動復帰" },
  fr: { a: "Levier 2e genre (6,5×)", b: "Amplification de force", c: "Écart & rappel", thb: "Pouce", jaw: "Coupe mâchoire", cut: "COUPE NETTE ✓", reb: "Rappel ressort" },
};
export function clipperState(tc) {
  let flip = 1, k = 0; // flip: 0 folded -> 1 flipped 180° ready; k: 0 open -> 1 closed shear
  if (tc < 6) { flip = sm(tc / 4.6); k = 0; }
  else if (tc < 12) { k = 0.45 * sm((tc - 6) / 5.2); }
  else if (tc < 18) { k = 0.45 + 0.35 * sm((tc - 12) / 5.2); }
  else if (tc < 24) { k = 0.80 + 0.16 * sm((tc - 18) / 5.2); }
  else if (tc < 30) { k = 0.96 + 0.04 * sm((tc - 24) / 2.6); }
  else { k = 1.0 - sm((tc - 30) / 4.8); }
  const thumbN = Math.round(k * 10);
  const jawN = Math.round(k * 65);
  const gapMm = +(2.6 * (1 - k)).toFixed(1);
  return { flip, k, thumbN, jawN, gapMm };
}
function paintNc(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = NCL[lg] || NCL.en, st = stepIdx(NC_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 2, T.a, fs); frame(1, st === 1 || st === 2 || st === 3, T.b, fs); frame(2, st === 3 || st === 4 || st === 5, T.c, fs);
  const S = clipperState(tc);
  // A: Class-2 lever arm diagram
  { const [a, b] = cols[0], x0 = a + 10, x1 = b - 10, w = x1 - x0, cy = H * 0.56;
    const pinX = x1 - 12, saddleX = pinX - w * 0.16, thumbX = x0 + 6;
    const tilt = (1 - S.k) * 14;
    // fulcrum pin
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(pinX, cy - 12); g.lineTo(pinX, cy + 16); g.stroke();
    // upper lever arm
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.beginPath(); g.moveTo(pinX, cy - 10); g.lineTo(thumbX, cy - 10 - tilt); g.stroke();
    // lower jaw line
    g.strokeStyle = "#94a3b8"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 8, cy + 12); g.lineTo(pinX + 6, cy + 12); g.stroke();
    // L1 & L2 markers
    fit("L1 (42mm)", (thumbX + pinX) / 2, cy - 16 - tilt * 0.4, w * 0.6, fs2 - 1.5, false, "center", "#3ae07a");
    fit("L2", (saddleX + pinX) / 2, cy + 6, 26, fs2 - 1.5, true, "center", "#ef4444");
    // thumb arrow & jaw arrow
    g.fillStyle = "#3ae07a"; g.beginPath(); g.arc(thumbX, cy - 10 - tilt, 3.5, 0, TAU); g.fill();
    g.fillStyle = "#ef4444"; g.beginPath(); g.arc(saddleX, cy - 4 + S.k * 6, 3.5, 0, TAU); g.fill();
    fit("6.5× MA", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", "#f59e0b");
  }
  // B: Force multiplication bars
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const bar = (y, lbl, val, maxV, col) => {
      fit(lbl, x0, y - 3, w * 0.62, fs2 - 0.8, false, "left", C.mute);
      fit(val + " N", x0 + w, y - 3, w * 0.38, fs2 - 0.5, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(val / maxV), small ? 6 : 8);
    };
    bar(small ? 36 : 44, T.thb, S.thumbN, 70, "#3ae07a");
    bar(small ? 64 : 76, T.jaw, S.jawN, 70, "#ef4444");
  }
  // C: jaw gap & rebound readout
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const isCut = st === 4 && S.k > 0.96;
    fit(S.gapMm.toFixed(1) + " mm", cx, small ? 44 : 52, w, fs + 1, true, "center", isCut ? "#ef4444" : "#38bdf8");
    fit(isCut ? T.cut : T.reb, cx, H - (small ? 8 : 10), w, fs2 - 0.8, true, "center", isCut ? "#ef4444" : "#3ae07a");
  }
}
paintNc.cols = [0.42, 0.32, 0.26];
export const makeNailClipperHud = () => makeHud("nailclipper", "nailclipper-hud", "✂️", "Hide / show diagram", paintNc);


// ---- 21. Traction elevator ----
export const EL_T = 36, EL_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const ELL = {
  en: { a: "Cab vs counterweight", b: "Travel & overspeed trip", c: "Safety & brake", cab: "Cab", cw: "CW", brk: "EM Brake", gov: "Safety gear", hold: "CLAMPED", open: "RELEASED", arm: "ARMED", trip: "RAIL CLAMPED!" },
  "zh-TW": { a: "車廂與配重塊平衡", b: "高度曲線與超速攔截", c: "煞車與安全鉗", cab: "車廂", cw: "配重", brk: "電磁煞車", gov: "安全鉗", hold: "鎖死停靠", open: "鬆開行駛", arm: "監控待命", trip: "咬死導軌！" },
  id: { a: "Kabin vs penyeimbang", b: "Gerak & uji kecepatan", c: "Rem & pengaman", cab: "Kabin", cw: "Beban", brk: "Rem EM", gov: "Rem darurat", hold: "TERKUNCI", open: "TERBUKA", arm: "SIAGA", trip: "JEPIT REL!" },
  ja: { a: "かごと釣合おもり", b: "昇降と過速テスト", c: "ブレーキ・非常止め", cab: "かご", cw: "おもり", brk: "電磁ブレーキ", gov: "非常止め", hold: "固定中", open: "解放運転", arm: "監視中", trip: "レール挟持！" },
  fr: { a: "Cabine & contrepoids", b: "Trajet & survitesse", c: "Frein & parachute", cab: "Cabine", cw: "Contrep.", brk: "Frein EM", gov: "Parachute", hold: "BLOQUÉ", open: "LIBRE", arm: "ARMÉ", trip: "RAILS SERRÉS !" },
};
export function elevatorState(tc) {
  let y = 0.12, brakeOpen = 0, fall = 0, trip = 0, door = 0;
  if (tc < 6) { y = 0.12; door = tc < 2 ? 1 - sm(tc / 2) : 0; }
  else if (tc < 12) { y = 0.12; }
  else if (tc < 18) { y = lerp(0.12, 1.0, sm((tc - 12) / 5.4)); brakeOpen = 1; }
  else if (tc < 24) { y = 1.0; door = tc < 20.5 ? sm((tc - 18.4) / 1.5) : 1 - sm((tc - 21.8) / 1.6); }
  else if (tc < 30) {
    brakeOpen = 1;
    const u = c01((tc - 24.8) / 4.4);
    y = 1.0 - 0.36 * u * u;
    fall = tc > 25.0 && tc < 29.4 ? 1 : 0;
  } else {
    trip = tc < 33.8 ? sm((tc - 30) / 0.4) * (1 - sm((tc - 33.0) / 0.8)) : 0;
    y = tc < 33.8 ? 0.64 : lerp(0.64, 0.12, sm((tc - 33.8) / 2.0));
    brakeOpen = tc >= 33.8 ? 1 : 0;
  }
  const cwy = 1.15 - (y - 0.12);
  const cabPct = c01((y - 0.12) / 0.88);
  const cwPct = c01((cwy - 0.27) / 0.88);
  return { y, cwy, cabPct, cwPct, brakeOpen, fall, trip, door };
}
function paintEl(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ELL[lg] || ELL.en, st = stepIdx(EL_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 2, T.a, fs); frame(1, st === 2 || st === 4, T.b, fs); frame(2, st === 3 || st === 5, T.c, fs);
  const S = elevatorState(tc);
  // A: Cab vs counterweight twin columns
  { const [a, b] = cols[0], x0 = a + 10, x1 = b - 10, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const bw = Math.min(26, w * 0.28);
    const drawShaft = (cx, frac, col, lbl) => {
      g.strokeStyle = C.grid; g.lineWidth = 1.2; g.strokeRect(cx - bw / 2, top, bw, ch);
      const cy = bot - frac * (ch - 14) - 14;
      g.strokeStyle = "#94a3b8"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, cy); g.stroke();
      g.fillStyle = col; g.fillRect(cx - bw / 2 + 2, cy, bw - 4, 14);
      fit(lbl, cx, H - (small ? 5 : 7), bw + 14, fs2 - 0.8, true, "center", col);
    };
    drawShaft(x0 + w * 0.28, S.cabPct, "#38bdf8", T.cab);
    drawShaft(x0 + w * 0.72, S.cwPct, "#f59e0b", T.cw);
    // top sheave arc
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0 + w * 0.28, top); g.lineTo(x0 + w * 0.72, top); g.stroke();
  }
  // B: Travel & overspeed curve
  { const [a, b] = cols[1], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (v) => bot - v * ch;
    g.strokeStyle = S.trip > 0.3 ? "#ef4444" : "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = yOf(elevatorState(u * EL_T).cabPct); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / EL_T) * w, yOf(S.cabPct), 3.4, 0, TAU); g.fill();
    fit("F" + (1 + Math.round(S.cabPct * 9)) + (S.fall ? " · OVERSPEED!" : ""), (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", S.fall ? "#ef4444" : "#38bdf8");
  }
  // C: EM Brake & Safety gear pills
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const pill = (y, name, txt, col) => {
      fit(name, x0, y - 3, w, fs2 - 0.8, false, "left", C.mute);
      g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.2;
      g.beginPath(); g.roundRect(x0, y, w, small ? 16 : 19, 5); g.fill(); g.stroke();
      fit(txt, cx, y + (small ? 11 : 13), w - 6, fs2 - 0.8, true, "center", col);
    };
    pill(small ? 32 : 38, T.brk, S.brakeOpen ? T.open : T.hold, S.brakeOpen ? "#3ae07a" : "#f59e0b");
    pill(small ? 62 : 74, T.gov, S.trip > 0.3 ? T.trip : T.arm, S.trip > 0.3 ? "#ef4444" : "#38bdf8");
  }
}
paintEl.cols = [0.34, 0.38, 0.28];
export const makeElevatorHud = () => makeHud("elevator", "elevator-hud", "🛗", "Hide / show diagram", paintEl);

// ---- 22. Escalator ----
export const ES_T = 36, ES_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const ESL = {
  en: { a: "Dual-track profile (0°→30°→0°)", b: "Chain & handrail sync", c: "Comb-plate safety", chn: "Step chain", hnd: "Handrail", sync: "100% SYNC ✓", cmb: "MESHED · SAFE ✓" },
  "zh-TW": { a: "雙軌剖面（平地→30°→平地）", b: "踏板鍊條與扶手同步", c: "梳齒板防夾保護", chn: "踏板鍊條", hnd: "橡膠扶手帶", sync: "100% 同速 ✓", cmb: "齒槽密合防夾 ✓" },
  id: { a: "Profil rel ganda (0°→30°→0°)", b: "Sinkron rantai & pegangan", c: "Keamanan pelat sisir", chn: "Rantai anak", hnd: "Pegangan", sync: "SINKRON 100% ✓", cmb: "RAPAT · AMAN ✓" },
  ja: { a: "複線レール（平坦→30°→平坦）", b: "ステップ・手すり同期", c: "くし板安全機構", chn: "踏段チェーン", hnd: "移動手すり", sync: "100% 同速 ✓", cmb: "溝噛合・安全 ✓" },
  fr: { a: "Double rail (plat→30°→plat)", b: "Synchro marches & main", c: "Peigne de sécurité", chn: "Chaîne", hnd: "Main courante", sync: "SYNCHRO 100% ✓", cmb: "ENGRENÉ · SÛR ✓" },
};
function paintEs(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ESL[lg] || ESL.en, st = stepIdx(ES_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 2 || st === 3, T.a, fs); frame(1, st === 0 || st === 4, T.b, fs); frame(2, st === 5, T.c, fs);
  // A: Dual-track elevation profile with moving steps
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 28 : 34, bot = H - (small ? 18 : 22);
    const p = (u) => {
      const x = x0 + u * w;
      const y = u < 0.22 ? bot : u < 0.78 ? lerp(bot, top, (u - 0.22) / 0.56) : top;
      return [x, y];
    };
    // main front track (yellow) & offset rear track (blue)
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 40; i++) { const [px, py] = p(i / 40); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40, [px, py] = p(u), dy = u > 0.22 && u < 0.78 ? 7 : 0; i ? g.lineTo(px, py + dy) : g.moveTo(px, py + dy); }
    g.stroke();
    // animated horizontal steps
    const shift = (tc * 0.14) % 1;
    g.fillStyle = "#eab308";
    for (let i = 0; i < 8; i++) {
      const u = (i / 8 + shift) % 1, [sx, sy] = p(u);
      g.fillRect(sx - 5, sy - 3, 10, 3);
    }
    fit("Flat → 30° Stairs → Flat", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2 - 0.5, false, "center", C.mute);
  }
  // B: Speed sync bars
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const bar = (y, lbl, col) => {
      fit(lbl, x0, y - 3, w * 0.62, fs2 - 0.8, false, "left", C.mute);
      fit("0.50 m/s", x0 + w, y - 3, w * 0.38, fs2 - 0.6, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * 0.78, small ? 6 : 8);
    };
    bar(small ? 36 : 44, T.chn, "#f59e0b");
    bar(small ? 64 : 76, T.hnd, "#3ae07a");
  }
  // C: Comb plate safety
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    g.fillStyle = "rgba(58,224,122,.16)"; g.strokeStyle = "#3ae07a"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(T.cmb, cx, small ? 45 : 53, w - 6, fs2 - 0.8, true, "center", "#3ae07a");
    fit(T.sync, cx, H - (small ? 6 : 8), w, fs2 - 0.8, true, "center", "#38bdf8");
  }
}
paintEs.cols = [0.42, 0.30, 0.28];
export const makeEscalatorHud = () => makeHud("escalator", "escalator-hud", "🛤️", "Hide / show diagram", paintEs);

// ---- 23. Induction cooktop ----
export const IC_T = 36, IC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const ICL = {
  en: { a: "25 kHz field & eddy currents", b: "Pan vs glass temp", c: "Pot & cooling", pan: "Iron pan", gls: "Glass top", ok: "IRON / STEEL ✓", fan: "Fan cooling" },
  "zh-TW": { a: "25 kHz 磁場與鍋底渦電流", b: "鐵鍋與微晶玻璃溫差", c: "導磁鍋與散熱", pan: "鐵鍋鍋底", gls: "微晶玻璃", ok: "導磁鐵鍋 ✓", fan: "底部風扇散熱" },
  id: { a: "Medan 25 kHz & arus pusar", b: "Suhu panci vs kaca", c: "Panci & kipas", pan: "Dasar panci", gls: "Kaca keramik", ok: "BESI / BAJA ✓", fan: "Kipas pendingin" },
  ja: { a: "25 kHz 磁界と渦電流", b: "鍋底 vs ガラストップ温度", c: "磁性鍋・冷却", pan: "鉄鍋底", gls: "ガラストップ", ok: "磁性鍋 OK ✓", fan: "冷却ファン稼働" },
  fr: { a: "Champ 25 kHz & Foucault", b: "Temp. poêle vs verre", c: "Fond & ventilo", pan: "Fond acier", gls: "Vitrocéram.", ok: "FERROMAGN. ✓", fan: "Ventilateur ON" },
};
export function inductionState(tc) {
  const f = sm((tc - 11.0) / 3.5);
  const e = sm((tc - 17.0) / 3.5);
  const h = sm((tc - 23.0) / 4.5);
  const panC = Math.round(25 + h * 195);
  const glassC = Math.round(25 + sm((tc - 28.0) / 5.5) * 50);
  const fanOn = tc >= 28;
  return { f, e, h, panC, glassC, fanOn };
}
function paintIc(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ICL[lg] || ICL.en, st = stepIdx(IC_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st === 4 || st === 5, T.b, fs); frame(2, st === 0 || st === 3 || st === 5, T.c, fs);
  const S = inductionState(tc);
  // A: Coil -> Glass -> Magnetic loops -> Eddy rings in pan
  { const [a, b] = cols[0], cx = (a + b) / 2, w = b - a - 16, yPan = small ? 36 : 42, yGls = small ? 52 : 60, yCoil = small ? 64 : 74;
    // Pan base (heats orange-red)
    g.fillStyle = S.h > 0.1 ? "rgba(239,68,68," + (0.28 + 0.55 * S.h) + ")" : "#64748b";
    g.fillRect(cx - w * 0.36, yPan, w * 0.72, 10);
    // Cool glass layer
    g.fillStyle = "rgba(56,189,248,0.28)"; g.fillRect(cx - w * 0.44, yGls, w * 0.88, 5);
    // Copper coil
    g.fillStyle = "#d97706"; g.fillRect(cx - w * 0.34, yCoil, w * 0.68, 5);
    // Oscillating magnetic loops
    if (S.f > 0.05) {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(tc * 6));
      g.strokeStyle = "rgba(56,189,248," + (S.f * pulse) + ")"; g.lineWidth = 1.6;
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * w * 0.18, yGls, w * 0.15, 18, 0, 0, TAU); g.stroke(); }
    }
    // Eddy current swirls on pan
    if (S.e > 0.05) {
      g.strokeStyle = "rgba(251,191,36," + S.e + ")"; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(cx, yPan + 5, w * 0.24, 3.5, 0, 0, TAU); g.stroke();
    }
    fit("25 kHz AC", cx, H - (small ? 5 : 7), w, fs2 - 0.5, true, "center", "#38bdf8");
  }
  // B: Pan vs Glass temperature bars
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const bar = (y, lbl, val, col) => {
      fit(lbl, x0, y - 3, w * 0.62, fs2 - 0.8, false, "left", C.mute);
      fit(val + " °C", x0 + w, y - 3, w * 0.38, fs2 - 0.5, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(val / 240), small ? 6 : 8);
    };
    bar(small ? 36 : 44, T.pan, S.panC, "#ef4444");
    bar(small ? 64 : 76, T.gls, S.glassC, "#38bdf8");
  }
  // C: Pot check & cooling fan
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    g.fillStyle = "rgba(58,224,122,.16)"; g.strokeStyle = "#3ae07a"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 20 : 24, 5); g.fill(); g.stroke();
    fit(T.ok, cx, small ? 42 : 50, w - 6, fs2 - 0.8, true, "center", "#3ae07a");
    fit(T.fan + (S.fanOn ? " ON" : " ···"), cx, H - (small ? 7 : 9), w, fs2 - 0.8, true, "center", S.fanOn ? "#38bdf8" : C.mute);
  }
}
paintIc.cols = [0.40, 0.34, 0.26];
export const makeInductionHud = () => makeHud("induction", "induction-hud", "🍳", "Hide / show diagram", paintIc);

// ---- 24. Electric convection oven ----
export const OV_T = 36, OV_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const OVL = {
  en: { a: "Cavity temp (180 °C band)", b: "Top / Bottom elements", c: "Convection fan", top: "Top element", bot: "Bottom elem", on: "ON", off: "OFF", fan: "FAN ACTIVE", ins: "Insulated ✓" },
  "zh-TW": { a: "爐腔升溫與 180 °C 恆溫帶", b: "上下電熱管功率", c: "熱風循環與保溫", top: "上火電熱管", bot: "下火電熱管", on: "加熱中", off: "暫停省電", fan: "熱風均勻對流", ins: "雙層隔熱鎖溫 ✓" },
  id: { a: "Suhu rongga (pita 180 °C)", b: "Elemen atas / bawah", c: "Kipas konveksi", top: "Elemen atas", bot: "Elemen bawah", on: "NYALA", off: "MATI", fan: "KIPAS AKTIF", ins: "Terisolasi ✓" },
  ja: { a: "庫内温度（180 °C 恒温帯）", b: "上下ヒーター出力", c: "熱風ファン・断熱", top: "上ヒーター", bot: "下ヒーター", on: "通電 ON", off: "OFF 待機", fan: "熱風循環中", ins: "断熱キープ ✓" },
  fr: { a: "Temp. cavité (bande 180 °C)", b: "Résistances haut / bas", c: "Chaleur tournante", top: "Voûte (haut)", bot: "Sole (bas)", on: "ACTIF", off: "ARRÊT", fan: "VENTILO ACTIF", ins: "Bien isolé ✓" },
};
export function ovenState(tc) {
  let tempC = 25, elemOn = 1, glow = 0, fanOn = 0;
  if (tc < 6) { const u = sm(tc / 5.5); tempC = 25 + u * 35; glow = u * 0.45; elemOn = 1; }
  else if (tc < 12) { const u = sm((tc - 6) / 5.5); tempC = 60 + u * 55; glow = 0.45 + u * 0.55; elemOn = 1; }
  else if (tc < 18) { const u = sm((tc - 12) / 5.5); tempC = 115 + u * 40; glow = 1.0; elemOn = 1; fanOn = 1; }
  else if (tc < 24) { const u = sm((tc - 18) / 5.5); tempC = 155 + u * 21; glow = 0.95; elemOn = 1; fanOn = 1; }
  else if (tc < 30) { const u = sm((tc - 24) / 5.2); tempC = 176 + u * 7; glow = tc < 28 ? 0.9 : 0.4; elemOn = tc < 28 ? 1 : 0; fanOn = 1; }
  else {
    const p = ((tc - 30) % 3) / 3;
    elemOn = p >= 0.5 ? 1 : 0;
    tempC = p < 0.5 ? lerp(183, 176, p * 2) : lerp(176, 183, (p - 0.5) * 2);
    glow = elemOn ? 0.85 : 0.35;
    fanOn = 1;
  }
  return { tempC: Math.round(tempC), elemOn, glow, fanOn };
}
function paintOv(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = OVL[lg] || OVL.en, st = stepIdx(OV_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 3 || st === 4 || st === 5, T.a, fs); frame(1, st === 0 || st === 1 || st === 5, T.b, fs); frame(2, st === 2 || st === 3, T.c, fs);
  const S = ovenState(tc);
  // A: Cavity temp curve with 176-184 C hysteresis band
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (c) => bot - c01((c - 20) / 185) * ch;
    g.fillStyle = "rgba(58,224,122,.16)"; g.fillRect(x0, yOf(184), w, yOf(176) - yOf(184));
    g.setLineDash([3, 2]); g.strokeStyle = "#3ae07a"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yOf(180)); g.lineTo(x1, yOf(180)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#f97316"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = yOf(ovenState(u * OV_T).tempC); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / OV_T) * w, yOf(S.tempC), 3.4, 0, TAU); g.fill();
    fit(S.tempC + " °C / 180 °C", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", "#f97316");
  }
  // B: Top & Bottom element status
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const pill = (y, name) => {
      fit(name, x0, y - 3, w, fs2 - 0.8, false, "left", C.mute);
      const col = S.elemOn ? "#ef4444" : "#64748b";
      g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.2;
      g.beginPath(); g.roundRect(x0, y, w, small ? 16 : 19, 5); g.fill(); g.stroke();
      fit(S.elemOn ? T.on : T.off, cx, y + (small ? 11 : 13), w - 6, fs2 - 0.8, true, "center", col);
    };
    pill(small ? 32 : 38, T.top);
    pill(small ? 62 : 74, T.bot);
  }
  // C: Convection fan & insulation
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.fanOn ? "#f59e0b" : C.mute;
    g.fillStyle = S.fanOn ? "rgba(245,158,11,.16)" : C.grid; g.strokeStyle = col; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 20 : 24, 5); g.fill(); g.stroke();
    fit(S.fanOn ? T.fan : "Standby", cx, small ? 42 : 50, w - 6, fs2 - 0.8, true, "center", col);
    fit(T.ins, cx, H - (small ? 7 : 9), w, fs2 - 0.8, true, "center", "#3ae07a");
  }
}
paintOv.cols = [0.42, 0.30, 0.28];
export const makeOvenHud = () => makeHud("oven", "oven-hud", "🔥", "Hide / show diagram", paintOv);


// ---- 25. Espresso machine (9-bar extraction & 3-way solenoid vent) ----
export const EM_T = 36, EM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const EML = {
  en: { a: "Pressure (bar) & 93 °C brew", b: "3-way solenoid valve", c: "Crema & puck safety", brew: "BREW OPEN", vent: "VENT TO TRAY", stby: "CLOSED", crema: "Golden crema", safe: "SAFE UNLOCK ✓", ext: "Extracting oils" },
  "zh-TW": { a: "壓力（bar）與 93 °C 萃取", b: "三通電磁閥狀態", c: "油脂 Crema 與洩壓", brew: "開啟萃取通路", vent: "洩壓排入水盤", stby: "待機閉合", crema: "金黃 Crema", safe: "已洩壓可安全拆把 ✓", ext: "高壓乳化油脂" },
  id: { a: "Tekanan (bar) & suhu 93 °C", b: "Katup solenoid 3-arah", c: "Krema & buang tekanan", brew: "JALUR SEDUH", vent: "BUANG KE BAKI", stby: "TERTUTUP", crema: "Krema emas", safe: "AMAN DIBUKA ✓", ext: "Ekstraksi minyak" },
  ja: { a: "圧力(bar)と 93 °C 抽出", b: "三方電磁弁", c: "クレマと残圧逃がし", brew: "抽出流路 開", vent: "トレイへ排圧", stby: "閉止", crema: "黄金クレマ", safe: "排圧完了・安全 ✓", ext: "香油を乳化抽出" },
  fr: { a: "Pression (bar) & 93 °C", b: "Électrovanne 3 voies", c: "Crema & décharge", brew: "VOIE EXTRACTION", vent: "PURGE AU BAC", stby: "FERMÉE", crema: "Crema dorée", safe: "DÉVERROUILLAGE SÛR ✓", ext: "Émulsion des huiles" },
};
export function espressoState(tc) {
  let bar = 0, tempC = 25, valve = 0, crema = 0, fill = 0, pumping = 0, vent = 0;
  if (tc < 6) { const u = sm(tc / 5.2); bar = 9 * u; tempC = 25 + 15 * u; pumping = 1; }
  else if (tc < 12) { const u = sm((tc - 6) / 5.2); bar = 9; tempC = 40 + 53 * u; pumping = 1; }
  else if (tc < 18) { bar = 9; tempC = 93; valve = 1; pumping = 1; }
  else if (tc < 24) { const u = sm((tc - 18) / 5.2); bar = 9; tempC = 93; valve = 1; fill = 0.25 * u; crema = 0.2 * u; pumping = 1; }
  else if (tc < 30) { const u = sm((tc - 24) / 5.2); bar = 9; tempC = 93; valve = 1; fill = 0.25 + 0.75 * u; crema = 0.2 + 0.8 * u; pumping = 1; }
  else { const u = sm((tc - 30) / 2.2); bar = 9 * (1 - u); tempC = 93 - 6 * u; valve = 2; fill = 1; crema = 1; vent = tc < 34.8 ? 1 : 0; }
  return { bar: +bar.toFixed(1), tempC: Math.round(tempC), valve, crema, fill, pumping, vent };
}
function paintEm(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = EML[lg] || EML.en, st = stepIdx(EM_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 3, T.a, fs); frame(1, st === 2 || st === 5, T.b, fs); frame(2, st === 4 || st === 5, T.c, fs);
  const S = espressoState(tc);
  // A: Pressure curve (0-10 bar) + 93 °C badge
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (v) => bot - (v / 10.5) * ch;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(x0, yOf(9)); g.lineTo(x1, yOf(9)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = yOf(espressoState(u * EM_T).bar); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / EM_T) * w, yOf(S.bar), 3.4, 0, TAU); g.fill();
    fit(S.bar.toFixed(1) + " bar · " + S.tempC + " °C", (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", S.bar > 7 ? "#f59e0b" : "#38bdf8");
  }
  // B: 3-way solenoid valve status
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.valve === 1 ? "#3ae07a" : S.valve === 2 ? "#38bdf8" : "#64748b";
    const lbl = S.valve === 1 ? T.brew : S.valve === 2 ? T.vent : T.stby;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 45 : 53, w - 6, fs2 - 0.6, true, "center", col);
    fit("Puck: " + S.bar.toFixed(1) + " bar", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  // C: Crema extraction bar & safe unlock
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    fit(T.crema, x0, small ? 32 : 38, w * 0.72, fs2 - 0.8, false, "left", C.mute);
    fit(Math.round(S.crema * 100) + "%", x0 + w, small ? 32 : 38, w * 0.28, fs2 - 0.6, true, "right", "#d97706");
    g.fillStyle = C.grid; g.fillRect(x0, small ? 36 : 43, w, small ? 7 : 9);
    g.fillStyle = "#d97706"; g.fillRect(x0, small ? 36 : 43, w * c01(S.crema), small ? 7 : 9);
    const done = st === 5 && S.bar < 1;
    fit(done ? T.safe : T.ext, cx, H - (small ? 7 : 9), w, fs2 - 0.8, true, "center", done ? "#3ae07a" : "#f59e0b");
  }
}
paintEm.cols = [0.42, 0.30, 0.28];
export const makeEspressoHud = () => makeHud("espresso", "espresso-hud", "☕", "Hide / show diagram", paintEm);

// ---- 26. Power bank (Buck/Boost DC-DC, BMS & USB-PD) ----
export const PB_T = 36, PB_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const PBL = {
  en: { a: "DC-DC Buck ↔ Boost", b: "BMS protection", c: "Fuel gauge (SoC)", buck: "BUCK 20V→4.2V", boost: "BOOST 3.7V→9V", pd: "USB-PD 9V", ok: "OVP·OTP·SCP OK ✓", bal: "Cell balance", chg: "Charging", dis: "Fast output" },
  "zh-TW": { a: "降壓充電 ↔ 升壓快充", b: "BMS 保護系統", c: "電量計（SoC）", buck: "降壓 20V→4.2V", boost: "升壓 3.7V→9V", pd: "PD 協商 9V", ok: "過充/過溫/短路 OK ✓", bal: "電芯均衡中", chg: "蓄電中", dis: "快充輸出中" },
  id: { a: "DC-DC Buck ↔ Boost", b: "Proteksi BMS", c: "Pengukur SoC", buck: "BUCK 20V→4.2V", boost: "BOOST 3.7V→9V", pd: "USB-PD 9V", ok: "OVP·OTP·SCP OK ✓", bal: "Seimbang sel", chg: "Mengisi", dis: "Keluaran cepat" },
  ja: { a: "降圧充電 ↔ 昇圧出力", b: "BMS 保護回路", c: "残量ゲージ (SoC)", buck: "降圧 20V→4.2V", boost: "昇圧 3.7V→9V", pd: "USB-PD 9V", ok: "過充電・過熱保護 ✓", bal: "セル均等化", chg: "充電中", dis: "急速出力中" },
  fr: { a: "DC-DC Buck ↔ Boost", b: "Protection BMS", c: "Jauge SoC", buck: "BUCK 20V→4.2V", boost: "BOOST 3.7V→9V", pd: "USB-PD 9V", ok: "OVP·OTP·SCP OK ✓", bal: "Équilibrage", chg: "Charge", dis: "Sortie rapide" },
};
export function powerBankState(tc) {
  let mode = 0, inV = 0, cellV = 3.7, outV = 0, soc = 45, sw = 0; // mode: 0 buck in, 1 charging, 2 bms, 3 pd, 4 boost, 5 out
  if (tc < 6) { mode = 0; inV = 20; cellV = 3.75 + 0.1 * sm(tc / 5.2); soc = 45 + 15 * sm(tc / 5.2); }
  else if (tc < 12) { mode = 1; inV = 20; cellV = 3.85 + 0.35 * sm((tc - 6) / 5.2); soc = 60 + 35 * sm((tc - 6) / 5.2); }
  else if (tc < 18) { mode = 2; inV = 5; cellV = 4.20; soc = 95 + 5 * sm((tc - 12) / 4.5); }
  else if (tc < 24) { mode = 3; outV = tc < 20.5 ? 5 : 9; cellV = 4.18; soc = 100; }
  else if (tc < 30) { mode = 4; outV = 9; cellV = 4.12 - 0.18 * sm((tc - 24) / 5.2); soc = 100 - 12 * sm((tc - 24) / 5.2); sw = 1; }
  else { mode = 5; outV = 9; cellV = 3.94 - 0.2 * sm((tc - 30) / 5.2); soc = 88 - 20 * sm((tc - 30) / 5.2); sw = 1; }
  return { mode, inV, cellV: +cellV.toFixed(2), outV, soc: Math.round(soc), sw };
}
function paintPb(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PBL[lg] || PBL.en, st = stepIdx(PB_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 3 || st === 4, T.a, fs); frame(1, st === 2, T.b, fs); frame(2, st === 5 || st === 1, T.c, fs);
  const S = powerBankState(tc);
  // A: Buck / Boost converter flow diagram
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, cy = H * 0.54;
    const isIn = st <= 2, col = isIn ? "#ffb030" : "#38bdf8";
    const bx = (x, bw, lbl, sub, active) => {
      g.fillStyle = active ? col + "26" : C.grid; g.strokeStyle = active ? col : C.mute; g.lineWidth = 1.2;
      g.beginPath(); g.roundRect(x, cy - 16, bw, 32, 5); g.fill(); g.stroke();
      fit(lbl, x + bw / 2, cy - 3, bw - 4, fs2 - 0.8, true, "center", active ? col : C.txt);
      fit(sub, x + bw / 2, cy + 10, bw - 4, fs2 - 1.5, false, "center", C.mute);
    };
    const bw = w * 0.42;
    bx(x0, bw, isIn ? S.inV + "V IN" : S.outV + "V PD", isIn ? "USB-C" : "Phone", st === 0 || st === 3 || st === 5);
    bx(x1 - bw, bw, S.cellV.toFixed(2) + "V", "Li-ion", st === 1 || st === 2 || st === 4);
    fit(isIn ? "→" : "←", (x0 + x1) / 2, cy + 2, 18, fs + 2, true, "center", col);
    const foot = st <= 1 ? T.buck : st === 3 ? T.pd : st >= 4 ? T.boost : T.bal;
    fit(foot, (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2 - 0.6, true, "center", col);
  }
  // B: BMS protection pill
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 2 ? "#c084fc" : "#3ae07a";
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(T.ok, cx, small ? 45 : 53, w - 6, fs2 - 0.8, true, "center", col);
    fit("NTC 31 °C · " + T.bal, cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  // C: SoC fuel gauge
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.soc > 70 ? "#3ae07a" : "#38bdf8";
    g.strokeStyle = col; g.lineWidth = 1.4; g.strokeRect(x0, small ? 28 : 34, w - 4, small ? 15 : 18);
    g.fillStyle = col; g.fillRect(x0 + w - 4, small ? 32 : 39, 4, small ? 7 : 8);
    g.fillRect(x0 + 2, (small ? 28 : 34) + 2, (w - 8) * (S.soc / 100), (small ? 15 : 18) - 4);
    fit(S.soc + "%", cx, small ? 56 : 67, w - 4, fs2 + 0.5, true, "center", col);
    fit(st <= 2 ? T.chg : T.dis, cx, H - (small ? 7 : 9), w, fs2 - 0.8, true, "center", col);
  }
}
paintPb.cols = [0.44, 0.30, 0.26];
export const makePowerBankHud = () => makeHud("powerBank", "powerbank-hud", "🔋", "Hide / show diagram", paintPb);

// ---- 28. Split air conditioner (4-stage refrigeration heat-pump loop) ----
export const AC_T = 36, AC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const ACL = {
  en: { a: "4-stage refrigeration loop", b: "Pressure & temp", c: "Heat transfer", cmp: "Comp", cnd: "Cond", exp: "Valve", evp: "Evap", hi: "High 18 bar", lo: "Low 4.5 bar", out: "OUTDOOR: HEAT OUT", inn: "INDOOR: COOL + DRY", ret: "Return loop" },
  "zh-TW": { a: "冷媒四段循環迴路", b: "高低壓與溫度", c: "室內外熱搬運", cmp: "壓縮機", cnd: "冷凝器", exp: "膨脹閥", evp: "蒸發器", hi: "高壓 18 bar", lo: "低壓 4.5 bar", out: "室外：排熱散出", inn: "室內：吸熱除濕", ret: "回流再循環" },
  id: { a: "Siklus pendingin 4-tahap", b: "Tekanan & suhu", c: "Perpindahan panas", cmp: "Komp", cnd: "Kond", exp: "Katup", evp: "Evap", hi: "Tinggi 18 bar", lo: "Rendah 4.5 bar", out: "LUAR: BUANG PANAS", inn: "DALAM: SERAP PANAS", ret: "Sirkulasi ulang" },
  ja: { a: "4段階冷凍サイクル", b: "圧力と温度", c: "熱の移動", cmp: "圧縮機", cnd: "凝縮器", exp: "膨張弁", evp: "蒸発器", hi: "高圧 18 bar", lo: "低圧 4.5 bar", out: "室外：放熱", inn: "室内：吸熱・除湿", ret: "循環ループ" },
  fr: { a: "Cycle frigorifique 4 étapes", b: "Pression & temp.", c: "Transfert thermique", cmp: "Comp", cnd: "Cond", exp: "Dét.", evp: "Évap", hi: "Haute 18 bar", lo: "Basse 4,5 bar", out: "EXT. : REJET CHALEUR", inn: "INT. : FROID + SEC", ret: "Boucle retour" },
};
export function acState(tc) {
  const st = stepIdx(AC_STEPS, tc);
  const temps = [80, 42, 5, 10, 14, 15];
  const highSide = st === 0 || st === 1;
  return { st, tempC: temps[st], highSide, bar: highSide ? 18.0 : 4.5, heatOut: st === 1 ? 1 : 0, heatIn: st === 3 || st === 4 ? 1 : 0, drain: st === 4 ? 1 : 0 };
}
function paintAc(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ACL[lg] || ACL.en, st = stepIdx(AC_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, true, T.a, fs); frame(1, st === 0 || st === 2, T.b, fs); frame(2, st === 1 || st === 3 || st === 4, T.c, fs);
  const S = acState(tc);
  // A: 4-stage loop (Comp -> Cond -> Exp -> Evap)
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 25 : 30, bot = H - (small ? 14 : 17), my = (top + bot) / 2;
    const bw = w * 0.42, bh = small ? 18 : 22;
    const node = (x, y, txt, col, act) => {
      g.fillStyle = act ? col + "33" : C.grid; g.strokeStyle = act ? col : C.mute; g.lineWidth = act ? 1.8 : 1;
      g.beginPath(); g.roundRect(x, y, bw, bh, 4); g.fill(); g.stroke();
      fit(txt, x + bw / 2, y + bh * 0.68, bw - 4, fs2 - 1, true, "center", act ? col : C.txt);
    };
    node(x0, top, T.cmp, "#ef4444", st === 0);
    node(x1 - bw, top, T.cnd, "#f59e0b", st === 1);
    node(x1 - bw, bot - bh, T.exp, "#38bdf8", st === 2);
    node(x0, bot - bh, T.evp, "#38d8ff", st === 3 || st === 4 || st === 5);
    // connecting arrows
    fit("→", (x0 + x1) / 2, top + bh * 0.68, 16, fs2, true, "center", "#ef4444");
    fit("←", (x0 + x1) / 2, bot - bh * 0.32, 16, fs2, true, "center", "#38bdf8");
    fit("↓", x1 - bw / 2, my + 3, 14, fs2, true, "center", "#f59e0b");
    fit("↑", x0 + bw / 2, my + 3, 14, fs2, true, "center", "#38d8ff");
  }
  // B: Pressure & Temp readout
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.highSide ? "#ef4444" : "#38bdf8";
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 20 : 24, 5); g.fill(); g.stroke();
    fit(S.highSide ? T.hi : T.lo, cx, small ? 41 : 50, w - 6, fs2 - 0.6, true, "center", col);
    fit(S.tempC + " °C", cx, H - (small ? 7 : 10), w, fs + 1, true, "center", col);
  }
  // C: Indoor / Outdoor heat transfer
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.heatOut ? "#f59e0b" : S.heatIn ? "#38d8ff" : "#94a3b8";
    const lbl = S.heatOut ? T.out : S.heatIn ? T.inn : T.ret;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 22 : 26, 5); g.fill(); g.stroke();
    fit(lbl, cx, small ? 43 : 51, w - 6, fs2 - 0.8, true, "center", col);
    fit(S.drain ? "💧 Drain OK" : "28°C → 23°C", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
}
paintAc.cols = [0.44, 0.28, 0.28];
export const makeAcHud = () => makeHud("airConditioner", "ac-hud", "❄️", "Hide / show diagram", paintAc);


// ---- 29. Refrigerator (dual-zone −18 °C / +4 °C & 4-stage cooling loop) ----
export const RF_T = 36, RF_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const RFL = {
  en: { a: "Dual-zone temp (−18°C / +4°C)", b: "4-stage cooling loop", c: "Damper & door seal", fz: "Freezer", fr: "Fridge", cmp: "Compress", cnd: "Condense", cap: "Capillary", evp: "Evaporate", open: "DAMPER OPEN", seal: "GASKET SEALED ✓", run: "Comp ON", idle: "Target ✓ OFF" },
  "zh-TW": { a: "雙溫區（冷凍 -18°C / 冷藏 4°C）", b: "四段製冷循環", c: "風門與門條密封", fz: "冷凍室", fr: "冷藏室", cmp: "壓縮", cnd: "散熱液化", cap: "毛細管降壓", evp: "蒸發吸熱", open: "風門導冷中", seal: "磁吸門條鎖冷 ✓", run: "壓縮機運轉", idle: "達溫停機省電 ✓" },
  id: { a: "Suhu 2-zona (−18°C / +4°C)", b: "Siklus pendingin 4-tahap", c: "Damper & segel pintu", fz: "Freezer", fr: "Kulkas", cmp: "Kompresi", cnd: "Kondensasi", cap: "Kapiler", evp: "Evaporasi", open: "DAMPER BUKA", seal: "SEGEL RAPAT ✓", run: "Komp ON", idle: "Target ✓ OFF" },
  ja: { a: "2温度帯（冷凍 -18°C / 冷蔵 4°C）", b: "4段階冷却サイクル", c: "ダンパーと密閉", fz: "冷凍室", fr: "冷蔵室", cmp: "圧縮", cnd: "凝縮放熱", cap: "毛細管減圧", evp: "蒸発吸熱", open: "ダンパー開", seal: "磁石パッキン ✓", run: "圧縮機 ON", idle: "設定温度 OFF ✓" },
  fr: { a: "Double zone (−18 °C / +4 °C)", b: "Cycle 4 étapes", c: "Volet & joint porte", fz: "Congél.", fr: "Frigo", cmp: "Comp.", cnd: "Cond.", cap: "Capill.", evp: "Évap.", open: "VOLET OUVERT", seal: "JOINT ÉTANCHE ✓", run: "Comp. ON", idle: "Cible ✓ OFF" },
};
export function fridgeState(tc) {
  const st = stepIdx(RF_STEPS, tc);
  const fzT = st < 3 ? -12 - st * 1.5 : st === 3 ? -18 : -18;
  const frT = st < 4 ? 7.5 - st * 0.4 : st === 4 ? 4.0 : 4.0;
  const compOn = st < 5 ? 1 : 0;
  const damper = st === 4 ? 1 : 0;
  return { st, fzT: Math.round(fzT), frT: +frT.toFixed(1), compOn, damper };
}
function paintRf(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = RFL[lg] || RFL.en, st = stepIdx(RF_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 3 || st === 4 || st === 5, T.a, fs); frame(1, st <= 3, T.b, fs); frame(2, st === 4 || st === 5, T.c, fs);
  const S = fridgeState(tc);
  // A: Dual-zone temperature bars
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16;
    const bar = (y, lbl, valTxt, frac, col) => {
      fit(lbl, x0, y - 3, w * 0.55, fs2 - 0.6, false, "left", C.mute);
      fit(valTxt, x0 + w, y - 3, w * 0.45, fs2, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 7 : 9);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(frac), small ? 7 : 9);
    };
    bar(small ? 36 : 44, T.fz, S.fzT + " °C", (0 - S.fzT) / 22, "#38bdf8");
    bar(small ? 64 : 76, T.fr, "+" + S.frT.toFixed(0) + " °C", (12 - S.frT) / 10, "#3ae07a");
  }
  // B: 4-stage cooling pill
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const labels = [T.cmp, T.cnd, T.cap, T.evp, T.evp, T.idle];
    const colors = ["#ef4444", "#f59e0b", "#38bdf8", "#38d8ff", "#38d8ff", "#3ae07a"];
    const col = colors[st];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(labels[st], cx, small ? 43 : 51, w - 6, fs2 - 0.6, true, "center", col);
    fit(S.compOn ? T.run : T.idle, cx, H - (small ? 7 : 9), w, fs2 - 0.8, true, "center", S.compOn ? "#f59e0b" : "#3ae07a");
  }
  // C: Damper & gasket seal
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.damper ? "#38d8ff" : "#3ae07a";
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(S.damper ? T.open : T.seal, cx, small ? 43 : 51, w - 6, fs2 - 0.8, true, "center", col);
    fit("PU Foam", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
}
paintRf.cols = [0.42, 0.30, 0.28];
export const makeFridgeHud = () => makeHud("refrigerator", "fridge-hud", "🧊", "Hide / show diagram", paintRf);

// ---- 30. Vacuum thermos flask (3 heat-transfer barriers & 12h retention) ----
export const TF_T = 36, TF_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const TFL = {
  en: { a: "3 heat-blocking barriers", b: "12h retention (95→72°C)", c: "Lid seal", cond: "Conduction", conv: "Convection", rad: "Radiation", mug: "Mug 25°C", seal: "AIRTIGHT ✓", hrs: "12h+ HOT/COLD" },
  "zh-TW": { a: "三層防熱阻隔率", b: "12 小時保溫曲線", c: "瓶口密封", cond: "傳導阻隔", conv: "對流阻隔", rad: "輻射反射", mug: "普通杯 25°C", seal: "矽膠氣密 ✓", hrs: "12 小時保溫保冰" },
  id: { a: "3 penghalang panas", b: "Retensi 12j (95→72°C)", c: "Segel tutup", cond: "Konduksi", conv: "Konveksi", rad: "Radiasi", mug: "Gelas 25°C", seal: "KEDAP ✓", hrs: "12j+ PANAS/DINGIN" },
  ja: { a: "3つの断熱バリア", b: "12時間保温 (95→72°C)", c: "栓の密閉", cond: "伝導遮断", conv: "対流遮断", rad: "放射反射", mug: "マグ 25°C", seal: "密閉 OK ✓", hrs: "12時間キープ" },
  fr: { a: "3 barrières thermiques", b: "Maintien 12h (95→72°C)", c: "Bouchon", cond: "Conduction", conv: "Convection", rad: "Rayonnement", mug: "Tasse 25°C", seal: "ÉTANCHE ✓", hrs: "12h+ CHAUD/FROID" },
};
export function thermosState(tc) {
  const st = stepIdx(TF_STEPS, tc);
  const u = c01(tc / TF_T);
  const flaskT = Math.round(95 - 23 * u);
  const mugT = Math.round(95 - 70 * Math.pow(u, 0.55));
  return { st, u, flaskT, mugT };
}
function paintTf(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TFL[lg] || TFL.en, st = stepIdx(TF_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 2 || st === 5, T.a, fs); frame(1, st === 5 || st === 1 || st === 2, T.b, fs); frame(2, st === 3 || st === 4, T.c, fs);
  const S = thermosState(tc);
  // A: 3 barrier bars
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14;
    const bar = (y, lbl, pct, col) => {
      fit(lbl, x0, y - 2, w * 0.72, fs2 - 1, false, "left", C.mute);
      fit(pct + "%", x0 + w, y - 2, w * 0.28, fs2 - 1, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 5 : 6);
      g.fillStyle = col; g.fillRect(x0, y, w * (pct / 100), small ? 5 : 6);
    };
    bar(small ? 30 : 35, T.cond, 99, "#b48cff");
    bar(small ? 50 : 58, T.conv, 99, "#38bdf8");
    bar(small ? 70 : 81, T.rad, 95, "#f59e0b");
  }
  // B: 12-hour retention curve (Thermos vs regular mug)
  { const [a, b] = cols[1], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (v) => bot - ((v - 20) / 80) * ch;
    // Mug dashed curve
    g.strokeStyle = C.mute; g.lineWidth = 1.4; g.setLineDash([3, 3]); g.beginPath();
    for (let i = 0; i <= 36; i++) { const u = i / 36, px = x0 + u * w, py = yOf(95 - 70 * Math.pow(u, 0.55)); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke(); g.setLineDash([]);
    // Thermos solid curve
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) { const u = i / 36, px = x0 + u * w, py = yOf(95 - 23 * u); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + S.u * w, yOf(S.flaskT), 3.2, 0, TAU); g.fill();
    fit(S.flaskT + "°C vs " + T.mug, (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2 - 0.8, true, "center", "#f59e0b");
  }
  // C: Airtight lid seal
  { const [a, b] = cols[2], x0 = a + 6, w = b - a - 12, cx = (a + b) / 2;
    g.fillStyle = "#3ae07a26"; g.strokeStyle = "#3ae07a"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(T.seal, cx, small ? 43 : 51, w - 4, fs2 - 1, true, "center", "#3ae07a");
    fit(T.hrs, cx, H - (small ? 7 : 9), w, fs2 - 1.2, false, "center", C.mute);
  }
}
paintTf.cols = [0.42, 0.36, 0.22];
export const makeThermosHud = () => makeHud("thermosFlask", "thermos-hud", "🫖", "Hide / show diagram", paintTf);

// ---- 31. Electric kettle (1500W boil, steam chimney & snap-disc shutoff) ----
export const EK_T = 36, EK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const EKL = {
  en: { a: "Water temp (25→100 °C)", b: "Handle steam tube", c: "Bimetallic snap disc", boil: "100 °C BOIL!", steam: "STEAM DOWN ↓", wait: "Heating…", snap: "CLICK! AUTO-OFF ✓", armed: "Dry-boil guard ✓" },
  "zh-TW": { a: "水溫曲線（25→100 °C）", b: "把手蒸氣導管", c: "雙金屬彈片斷電", boil: "100 °C 滾沸！", steam: "熱蒸氣直衝底部 ↓", wait: "1500W 加熱中", snap: "啪！自動跳停 ✓", armed: "防乾燒保護 ✓" },
  id: { a: "Suhu air (25→100 °C)", b: "Pipa uap gagang", c: "Cakram bimetal", boil: "100 °C MENDIDIH!", steam: "UAP TURUN ↓", wait: "Memanaskan…", snap: "KLIK! MATI OTOMATIS ✓", armed: "Anti kering ✓" },
  ja: { a: "水温曲線 (25→100 °C)", b: "取っ手蒸気パイプ", c: "バイメタル反転板", boil: "100 °C 沸騰！", steam: "蒸気が底部へ ↓", wait: "1500W 加熱中", snap: "パチン！自動停止 ✓", armed: "空焚き防止 ✓" },
  fr: { a: "Temp. eau (25→100 °C)", b: "Conduit vapeur", c: "Disque bilame", boil: "100 °C ÉBULLITION !", steam: "VAPEUR ↓", wait: "Chauffe 1500 W", snap: "CLIC ! COUPURE ✓", armed: "Sécurité sec ✓" },
};
export function kettleState(tc) {
  const st = stepIdx(EK_STEPS, tc);
  let tempC = 25, on = 1, steam = 0, snap = 0;
  if (tc < 6) { tempC = 25 + 15 * sm(tc / 5.2); }
  else if (tc < 12) { tempC = 40 + 35 * sm((tc - 6) / 5.2); }
  else if (tc < 18) { tempC = 75 + 25 * sm((tc - 12) / 4.8); }
  else if (tc < 24) { tempC = 100; steam = 1; }
  else if (tc < 30) { tempC = 100; steam = 1; snap = tc > 27.5 ? 1 : 0; on = snap ? 0 : 1; }
  else { tempC = 100 - 4 * sm((tc - 30) / 5.2); on = 0; snap = 1; }
  return { st, tempC: Math.round(tempC), on, steam, snap };
}
function paintEk(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = EKL[lg] || EKL.en, st = stepIdx(EK_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st === 3 || st === 4, T.b, fs); frame(2, st === 4 || st === 5, T.c, fs);
  const S = kettleState(tc);
  // A: Water temperature curve 25 -> 100 C
  { const [a, b] = cols[0], x0 = a + 8, x1 = b - 8, w = x1 - x0, top = small ? 24 : 28, bot = H - (small ? 18 : 22), ch = bot - top;
    const yOf = (v) => bot - ((v - 20) / 88) * ch;
    g.strokeStyle = "#ef4444"; g.lineWidth = 1; g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(x0, yOf(100)); g.lineTo(x1, yOf(100)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = S.tempC >= 98 ? "#ef4444" : "#f59e0b"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 72; i++) { const u = i / 72, px = x0 + u * w, py = yOf(kettleState(u * EK_T).tempC); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    g.fillStyle = C.hl; g.beginPath(); g.arc(x0 + (tc / EK_T) * w, yOf(S.tempC), 3.4, 0, TAU); g.fill();
    fit(S.tempC + " °C · " + (S.on ? "1500 W" : "0 W"), (x0 + x1) / 2, H - (small ? 5 : 7), w, fs2, true, "center", S.on ? "#ef4444" : "#3ae07a");
  }
  // B: Steam chimney status
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.steam ? "#38bdf8" : C.mute;
    g.fillStyle = S.steam ? "#38bdf826" : C.grid; g.strokeStyle = col; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(S.steam ? T.steam : T.wait, cx, small ? 43 : 51, w - 6, fs2 - 0.8, true, "center", col);
    fit(S.tempC >= 99 ? T.boil : "Convection", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  // C: Bimetallic snap disc
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.snap ? "#3ae07a" : "#f59e0b";
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 22 : 26, 6); g.fill(); g.stroke();
    fit(S.snap ? T.snap : "1500 W ON", cx, small ? 43 : 51, w - 6, fs2 - 0.8, true, "center", col);
    fit(T.armed, cx, H - (small ? 7 : 9), w, fs2 - 0.8, true, "center", "#3ae07a");
  }
}
paintEk.cols = [0.44, 0.28, 0.28];
export const makeKettleHud = () => makeHud("electricKettle", "kettle-hud", "♨️", "Hide / show diagram", paintEk);

// ---- 32. Home gas stove (Venturi blue flame & thermocouple flame-failure safety) ----
export const GS_T = 36, GS_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const GSL = {
  en: { a: "Venturi gas + air mix", b: "Thermocouple (mV)", c: "Safety electromagnet", gas: "Gas jet", air: "Primary air", blue: "BLUE ~1900°C ✓", hold: "VALVE HELD OPEN", cut: "FLAME OUT → GAS CUT!", stby: "Ready" },
  "zh-TW": { a: "文氏管瓦斯＋一次空氣", b: "熱電偶感溫發電", c: "安全電磁閥狀態", gas: "瓦斯噴流", air: "一次空氣", blue: "純淨藍焰 ~1900°C ✓", hold: "電磁閥吸合供氣", cut: "熄火自動切斷瓦斯！", stby: "待機" },
  id: { a: "Campuran gas + udara", b: "Termokopel (mV)", c: "Elektromagnet pengaman", gas: "Semburan gas", air: "Udara primer", blue: "API BIRU ~1900°C ✓", hold: "KATUP TERBUKA", cut: "API PADAM → GAS PUTUS!", stby: "Siap" },
  ja: { a: "ベンチュリー混合比", b: "熱電対起電力 (mV)", c: "安全電磁弁", gas: "ガス噴流", air: "一次空気", blue: "完全燃焼 青火 ✓", hold: "電磁弁 保持開", cut: "立消え→ガス遮断！", stby: "待機" },
  fr: { a: "Mélange Venturi gaz + air", b: "Thermocouple (mV)", c: "Électrovanne sécurité", gas: "Jet gaz", air: "Air primaire", blue: "FLAMME BLEUE ✓", hold: "VANNE MAINTENUE", cut: "EXTINCTION → COUPURE !", stby: "Prêt" },
};
export function gasStoveState(tc) {
  const st = stepIdx(GS_STEPS, tc);
  let gas = 0, air = 0, spark = 0, flame = 0, mv = 0, cut = 0;
  if (tc < 6) { gas = 0.55 * sm(tc / 4.5); }
  else if (tc < 12) { gas = 0.55 + 0.45 * sm((tc - 6) / 4.5); air = 0.3 * sm((tc - 8) / 3.5); }
  else if (tc < 18) { gas = 1; air = 0.3 + 0.7 * sm((tc - 12) / 4.5); }
  else if (tc < 24) { gas = 1; air = 1; spark = tc > 21.5 ? 1 : 0; }
  else if (tc < 30) { gas = 1; air = 1; spark = tc < 25.2 ? 1 : 0; flame = sm((tc - 24.2) / 1.4); mv = 28 * sm((tc - 25) / 3.5); }
  else {
    const out = sm((tc - 31.8) / 0.8);
    flame = tc < 31.8 ? 1 : 1 - out;
    mv = 28 * (1 - sm((tc - 31.8) / 2.2));
    cut = tc > 33.4 ? 1 : 0;
    gas = cut ? 0 : 1; air = cut ? 0 : 1;
  }
  return { st, gas, air, spark, flame, mv: Math.round(mv), cut };
}
function paintGs(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = GSL[lg] || GSL.en, st = stepIdx(GS_STEPS, tc), fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st === 4 || st === 5, T.b, fs); frame(2, st === 5, T.c, fs);
  const S = gasStoveState(tc);
  // A: Gas jet & primary air bars
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14;
    const bar = (y, lbl, frac, col) => {
      fit(lbl, x0, y - 3, w * 0.72, fs2 - 0.8, false, "left", C.mute);
      fit(Math.round(frac * 100) + "%", x0 + w, y - 3, w * 0.28, fs2 - 0.8, true, "right", col);
      g.fillStyle = C.grid; g.fillRect(x0, y, w, small ? 6 : 8);
      g.fillStyle = col; g.fillRect(x0, y, w * c01(frac), small ? 6 : 8);
    };
    bar(small ? 34 : 41, T.gas, S.gas, "#f59e0b");
    bar(small ? 58 : 69, T.air, S.air, "#38bdf8");
    if (S.flame > 0.3) fit(T.blue, x0 + w / 2, H - (small ? 5 : 7), w, fs2 - 0.8, true, "center", "#3b82f6");
  }
  // B: Thermocouple mV bar
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.mv > 10 ? "#3ae07a" : "#ef4444";
    fit(S.mv + " mV", cx, small ? 42 : 50, w, fs + 1, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 52 : 62, w, small ? 7 : 9);
    g.fillStyle = col; g.fillRect(x0, small ? 52 : 62, w * c01(S.mv / 30), small ? 7 : 9);
    fit("Flame sensor", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  // C: Safety electromagnet pill
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.cut ? "#ef4444" : S.mv > 10 ? "#3ae07a" : "#64748b";
    const lbl = S.cut ? T.cut : S.mv > 10 ? T.hold : T.stby;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintGs.cols = [0.42, 0.28, 0.30];
export const makeGasStoveHud = () => makeHud("gasStove", "gasstove-hud", "🔥", "Hide / show diagram", paintGs);


// ======================= Dehumidifier (v26) =======================
export const DH_T = 36, DH_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const DHL = {
  en: { a: "Air path (80% → 45% RH)", b: "Water tank & dew point", c: "Float auto-shutoff", hum: "80% RH", cold: "7°C coil", dry: "45% RH", run: "RUNNING", full: "TANK FULL → OFF!" },
  "zh-TW": { a: "氣流路徑（80% → 45% RH）", b: "水箱水位與露點凝結", c: "浮球滿水自動停機", hum: "80% 潮濕", cold: "7°C 冰管", dry: "45% 乾暖", run: "除濕運轉中", full: "滿水→自動停機！" },
  id: { a: "Alur udara (80% → 45% RH)", b: "Tangki air & titik embun", c: "Pelampung mati otomatis", hum: "80% RH", cold: "Koils 7°C", dry: "45% RH", run: "BEROPERASI", full: "PENUH → MATI!" },
  ja: { a: "気流パス（80% → 45% RH）", b: "タンク水位・露点結露", c: "満水フロート自動停止", hum: "80% 湿気", cold: "7°C 冷却", dry: "45% 乾燥", run: "除湿運転中", full: "満水→自動停止！" },
  fr: { a: "Trajet d’air (80% → 45% HR)", b: "Réservoir & point de rosée", c: "Flotteur arrêt auto", hum: "80% HR", cold: "7 °C froid", dry: "45% HR", run: "EN MARCHE", full: "PLEIN → ARRÊT !" },
};
export function dehumidifierState(tc) {
  const st = stepIdx(DH_STEPS, tc);
  const full = tc >= 31.8 ? 1 : 0;
  const run = full ? 0 : 1;
  const rh = st === 0 ? 80 : st === 1 ? Math.round(lerp(80, 66, sm((tc - 6) / 6))) : st === 2 ? Math.round(lerp(66, 52, sm((tc - 12) / 6))) : st === 3 ? Math.round(lerp(52, 48, sm((tc - 18) / 6))) : 45;
  const tank = st === 0 ? 0.16 : st === 1 ? 0.20 : st === 2 ? lerp(0.20, 0.44, sm((tc - 12) / 6)) : st === 3 ? lerp(0.44, 0.72, sm((tc - 18) / 6)) : st === 4 ? lerp(0.72, 0.88, sm((tc - 24) / 6)) : lerp(0.88, 1.0, sm((tc - 30) / 2.2));
  const cond = (st >= 1 && st <= 4) || (st === 5 && !full) ? 1 : 0;
  const drip = (st === 2 || st === 3 || (st === 4 && tc < 29)) ? 1 : 0;
  const warm = (st === 4 || (st === 5 && !full)) ? 1 : 0;
  return { st, run, full, rh, tank, cond, drip, warm };
}
function paintDh(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DHL[lg] || DHL.en, S = dehumidifierState(tc), st = S.st, fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 4, T.a, fs);
  frame(1, st === 2 || st === 3, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, yMid = small ? 44 : 52;
    const boxes = [
      [x0, w * 0.26, "#a855f7", T.hum, st === 0],
      [x0 + w * 0.36, w * 0.26, "#38bdf8", T.cold, st === 1 || st === 2],
      [x0 + w * 0.72, w * 0.28, "#fb923c", T.dry, st === 4],
    ];
    g.strokeStyle = C.grid; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x0 + w * 0.26, yMid); g.lineTo(x0 + w * 0.36, yMid); g.moveTo(x0 + w * 0.62, yMid); g.lineTo(x0 + w * 0.72, yMid); g.stroke();
    for (const [bx, bw, col, lbl, on] of boxes) {
      g.fillStyle = col + (on ? "38" : "18"); g.strokeStyle = on ? col : C.grid; g.lineWidth = on ? 1.6 : 1;
      g.beginPath(); g.roundRect(bx, yMid - (small ? 13 : 16), bw, small ? 26 : 32, 6); g.fill(); g.stroke();
      fit(lbl, bx + bw / 2, yMid + 3, bw - 4, fs2 - 0.8, true, "center", on ? col : C.ink);
    }
    fit(`RH ${S.rh}% · 7°C dew pt`, x0 + w / 2, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const pct = Math.round(S.tank * 100);
    fit(`${pct}%`, cx, small ? 36 : 44, w, small ? 15 : 19, true, "center", S.full ? "#ef4444" : "#38bdf8");
    const bx = x0, by = small ? 48 : 56, bh = small ? 10 : 12;
    g.fillStyle = C.grid; g.fillRect(bx, by, w, bh);
    g.fillStyle = S.full ? "#ef4444" : "#38bdf8"; g.fillRect(bx, by, w * c01(S.tank), bh);
    fit(S.drip ? "💧 Condensing" : "Tank level", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.full ? "#ef4444" : "#3ae07a";
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(S.full ? T.full : T.run, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintDh.cols = [0.44, 0.27, 0.29];
export const makeDehumidifierHud = () => makeHud("dehumidifier", "dehumidifier-hud", "💧", "Hide / show diagram", paintDh);

// ======================= Microwave Oven (v26) =======================
export const MW_T = 36, MW_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const MWL = {
  en: { a: "2.45 GHz wave & H₂O flip", b: "Food heat", c: "Mesh & turntable", hv: "4000 V DC", wave: "2.45 GHz", shield: "MESH BLOCKS 12 cm", turn: "TURNTABLE EVEN ✓" },
  "zh-TW": { a: "2.45 GHz 微波與水分子翻轉", b: "食物內部溫度", c: "金屬網屏蔽與轉盤", hv: "4000 V 高壓", wave: "2.45 GHz", shield: "金屬網完全屏蔽", turn: "旋轉盤均勻受熱 ✓" },
  id: { a: "Gelombang 2,45 GHz & H₂O", b: "Suhu makanan", c: "Jaring & piring putar", hv: "4000 V DC", wave: "2,45 GHz", shield: "JARING MENAHAN", turn: "PUTAR MERATA ✓" },
  ja: { a: "2.45 GHz 波と水分子回転", b: "食品内部温度", c: "金属網・回転皿", hv: "4000 V 高圧", wave: "2.45 GHz", shield: "金属網で完全遮蔽", turn: "回転皿で均一加熱 ✓" },
  fr: { a: "Onde 2,45 GHz & dipôles H₂O", b: "Temp. aliment", c: "Grille & plateau", hv: "4000 V CC", wave: "2,45 GHz", shield: "GRILLE FARADAY OK", turn: "PLATEAU UNIFORME ✓" },
};
export function microwaveState(tc) {
  const st = stepIdx(MW_STEPS, tc);
  const hv = st === 0 ? sm(tc / 3) : 1;
  const wave = st >= 1 ? sm((tc - 6) / 2) : 0;
  const guide = st >= 2 ? 1 : 0;
  const shield = st === 3 ? 1 : 0;
  const flip = st >= 4 ? 1 : st >= 2 ? 0.35 : 0;
  const temp = st < 2 ? 22 : st === 2 ? lerp(22, 34, sm((tc - 12) / 6)) : st === 3 ? lerp(34, 48, sm((tc - 18) / 6)) : st === 4 ? lerp(48, 76, sm((tc - 24) / 6)) : lerp(76, 88, sm((tc - 30) / 5));
  return { st, hv, wave, guide, shield, flip, temp: Math.round(temp) };
}
function paintMw(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MWL[lg] || MWL.en, S = microwaveState(tc), st = S.st, fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 1 || st === 2 || st === 4, T.a, fs);
  frame(1, st === 4, T.b, fs);
  frame(2, st === 3 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, yMid = small ? 44 : 52;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yMid); g.lineTo(x0 + w, yMid); g.stroke();
    g.strokeStyle = st === 0 ? "#fbbf24" : "#f472b6"; g.lineWidth = 2; g.beginPath();
    const amp = (small ? 11 : 14) * Math.max(0.25, S.wave);
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, x = x0 + u * w, y = yMid - Math.sin(u * TAU * 3 - tc * 6) * amp;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    for (let k = 0; k < 3; k++) {
      const dx = x0 + w * (0.22 + k * 0.28), ang = Math.sin(tc * (S.flip > 0.5 ? 14 : 3) + k) * (S.flip > 0.5 ? 1.3 : 0.3);
      g.save(); g.translate(dx, yMid); g.rotate(ang);
      g.fillStyle = "#ef4444"; g.beginPath(); g.arc(0, 0, small ? 3.5 : 4.2, 0, TAU); g.fill();
      g.fillStyle = "#e2e8f0"; g.beginPath(); g.arc(-4.5, -3.5, 2.2, 0, TAU); g.arc(4.5, -3.5, 2.2, 0, TAU); g.fill();
      g.restore();
    }
    fit(st === 0 ? T.hv : `${T.wave} · λ=12.2 cm`, x0 + w / 2, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.temp > 65 ? "#f97316" : S.temp > 40 ? "#fbbf24" : "#38bdf8";
    fit(`${S.temp}°C`, cx, small ? 36 : 44, w, small ? 15 : 19, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 48 : 56, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 48 : 56, w * c01((S.temp - 20) / 70), small ? 9 : 11);
    fit("H₂O friction", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 3 ? "#f472b6" : "#3ae07a";
    const lbl = st === 3 ? T.shield : T.turn;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintMw.cols = [0.44, 0.25, 0.31];
export const makeMicrowaveHud = () => makeHud("microwaveOven", "microwave-hud", "📡", "Hide / show diagram", paintMw);

// ======================= Front-Load Washing Machine (v26) =======================
export const WM_T = 36, WM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const WML = {
  en: { a: "Drum RPM profile", b: "Centrifugal G-force", c: "Counterweight & dampers", tumble: "45 rpm tumble", spin: "1200 rpm SPIN", bal: "BALANCED ✓", damp: "DAMPING VIBRATION" },
  "zh-TW": { a: "滾筒轉速曲線 (rpm)", b: "離心力倍數 (G)", c: "水泥配重與避震器", tumble: "45 rpm 拍打翻滾", spin: "1200 rpm 高速脫水", bal: "機身平穩 ✓", damp: "避震器吸震中！" },
  id: { a: "Profil RPM drum", b: "Gaya sentrifugal (G)", c: "Pemberat & peredam", tumble: "45 rpm putar", spin: "1200 rpm PERAS", bal: "SEIMBANG ✓", damp: "MEREDAM GETAR" },
  ja: { a: "ドラム回転数 (rpm)", b: "遠心力 (G)", c: "おもり・ダンパー", tumble: "45 rpm たたき洗い", spin: "1200 rpm 高速脱水", bal: "バランス安定 ✓", damp: "ダンパー制振中！" },
  fr: { a: "Profil vitesse tambour", b: "Force centrifuge (G)", c: "Contrepoids & amortisseurs", tumble: "45 tr/min brassage", spin: "1200 tr/min ESSORAGE", bal: "ÉQUILIBRÉ ✓", damp: "AMORTISSEMENT ACTIF" },
};
export function washerState(tc) {
  const st = stepIdx(WM_STEPS, tc);
  let rpm = 0, water = 0, gForce = 0;
  if (st === 0) { rpm = 12; water = sm(tc / 5); gForce = 0; }
  else if (st === 1) { rpm = 45; water = 1; gForce = 0.6; }
  else if (st === 2) { rpm = 45; water = 1; gForce = 0.6; }
  else if (st === 3) { rpm = 15; water = 1 - sm((tc - 18) / 5); gForce = 0.1; }
  else if (st === 4) { rpm = 45; water = tc < 27 ? sm((tc - 24) / 2.2) * 0.85 : 0.85 * (1 - sm((tc - 27.5) / 2.5)); gForce = 0.6; }
  else { rpm = Math.round(lerp(60, 1200, sm((tc - 30) / 3.8))); water = 0; gForce = Math.round((rpm / 1200) * (rpm / 1200) * 400); }
  return { st, rpm, water, gForce };
}
function paintWm(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = WML[lg] || WML.en, S = washerState(tc), st = S.st, fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 1 || st === 2 || st === 5, T.a, fs);
  frame(1, st === 5, T.b, fs);
  frame(2, st === 5 || st === 3, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 24 : 28, y1 = H - (small ? 18 : 22), h = y1 - y0;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const s = washerState(i), x = x0 + (i / 36) * w, y = y1 - Math.min(1, s.rpm / 1200) * h;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / WM_T) * w, cy = y1 - Math.min(1, S.rpm / 1200) * h;
    g.fillStyle = st === 5 ? "#f97316" : "#38bdf8"; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill();
    fit(st === 5 ? T.spin : `${S.rpm} rpm · ${T.tumble}`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", st === 5 ? "#f97316" : C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.gForce > 100 ? "#f97316" : "#38bdf8";
    fit(`${S.gForce} G`, cx, small ? 36 : 44, w, small ? 15 : 19, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 48 : 56, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 48 : 56, w * c01(S.gForce / 400), small ? 9 : 11);
    fit("Water flung out", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#f59e0b" : "#3ae07a";
    const lbl = st === 5 ? T.damp : T.bal;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintWm.cols = [0.43, 0.25, 0.32];
export const makeWasherHud = () => makeHud("washingMachine", "washer-hud", "🧺", "Hide / show diagram", paintWm);

// ======================= Dishwasher (v26) =======================
export const DW_T = 36, DW_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const DWL = {
  en: { a: "Sump loop (10 L vs 40 L)", b: "Spray-arm jet", c: "Cycle & filter", fill: "FILL + 65°C", wash: "RECIRCULATING", dry: "HOT RINSE & DRY ✓" },
  "zh-TW": { a: "底部循環省水（10L vs 手洗40L）", b: "灑水臂水壓與自轉", c: "濾網過濾與階段", fill: "進水加熱 65°C", wash: "高壓濾淨循環中", dry: "熱水洗淨＋餘熱烘乾 ✓" },
  id: { a: "Sirkulasi hemat (10L vs 40L)", b: "Tekanan semprot", c: "Filter & tahap", fill: "ISI + 65°C", wash: "SIRKULASI FILTER", dry: "BILAS & KERING ✓" },
  ja: { a: "循環節水（10L vs 手洗い40L）", b: "ノズル水圧・自走", c: "フィルター・工程", fill: "給水・65°C加熱", wash: "ろ過循環洗浄中", dry: "高温すすぎ＋乾燥 ✓" },
  fr: { a: "Recirculation (10 L vs 40 L)", b: "Pression bras", c: "Filtre & phase", fill: "REMPLIR + 65°C", wash: "RECIRCULATION", dry: "RINÇAGE & SÉCHAGE ✓" },
};
export function dishwasherState(tc) {
  const st = stepIdx(DW_STEPS, tc);
  const temp = st === 0 ? Math.round(lerp(22, 65, sm(tc / 5.5))) : st < 5 ? 65 : Math.round(lerp(65, 72, sm((tc - 30) / 3)));
  const jet = (st >= 1 && st <= 4) ? 1 : 0;
  const bar = jet ? (st === 1 ? lerp(0.5, 2.2, sm((tc - 6) / 3)) : 2.2) : 0;
  const filter = st === 4 ? 1 : 0;
  const dry = st === 5 ? 1 : 0;
  return { st, temp, jet, bar: Number(bar.toFixed(1)), filter, dry };
}
function paintDw(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DWL[lg] || DWL.en, S = dishwasherState(tc), st = S.st, fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 0 || st === 4, T.a, fs);
  frame(1, st === 1 || st === 2 || st === 3, T.b, fs);
  frame(2, st === 4 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y1 = small ? 30 : 36, y2 = small ? 48 : 56, bh = small ? 9 : 11;
    g.fillStyle = "#38bdf8"; g.fillRect(x0, y1, w * 0.25, bh);
    fit("10 L", x0 + w * 0.27, y1 + bh - 1, w * 0.7, fs2 - 0.5, true, "left", "#38bdf8");
    g.fillStyle = C.grid; g.fillRect(x0, y2, w, bh);
    g.fillStyle = "#94a3b8"; g.fillRect(x0, y2, w * 0.64, bh);
    fit("40 L hand", x0 + w * 0.67, y2 + bh - 1, w * 0.31, fs2 - 0.8, false, "left", C.mute);
    fit(`Sump ${S.temp}°C · 3–4 L/fill`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", S.temp >= 60 ? "#fb923c" : C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.jet ? "#38bdf8" : "#64748b";
    fit(`${S.bar.toFixed(1)} bar`, cx, small ? 36 : 44, w, small ? 15 : 19, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 48 : 56, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 48 : 56, w * c01(S.bar / 2.5), small ? 9 : 11);
    fit(S.jet ? "Newton 3rd spin ↺" : "Pump idle", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.dry ? "#3ae07a" : S.jet ? "#38bdf8" : "#fb923c";
    const lbl = S.dry ? T.dry : S.jet ? T.wash : T.fill;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintDw.cols = [0.43, 0.25, 0.32];
export const makeDishwasherHud = () => makeHud("dishwasher", "dishwasher-hud", "🍽️", "Hide / show diagram", paintDw);


// ======================= Air Fryer (v27) =======================
export const AF_T = 36, AF_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const AFL = {
  en: { a: "200°C cyclonic hot-air loop", b: "Maillard crisp", c: "Oil drip & steam", heat: "200°C COIL", loop: "CYCLONE 360°", crisp: "GOLDEN CRISP ✓", drip: "GREASE DRIP + VENT" },
  "zh-TW": { a: "200°C 高速旋風對流迴路", b: "梅納反應酥脆度", c: "濾油與排氣狀態", heat: "200°C 電熱管", loop: "360° 旋風對流", crisp: "金黃酥脆 ✓", drip: "滴油濾槽＋排濕氣" },
  id: { a: "Sirkulasi udara panas 200°C", b: "Renyah Maillard", c: "Tetes minyak & uap", heat: "KOIL 200°C", loop: "SIKLON 360°", crisp: "RENYAH EMAS ✓", drip: "MINYAK TURUN + UAP" },
  ja: { a: "200°C 高速サイクロン対流", b: "メイラード焼き色", c: "油落ち・排気", heat: "200°C ヒーター", loop: "360° 旋風対流", crisp: "こんがりサクサク ✓", drip: "余分な油落ち＋排気" },
  fr: { a: "Cyclone d’air chaud 200 °C", b: "Croustillant Maillard", c: "Graisse & vapeur", heat: "RÉSIST. 200 °C", loop: "CYCLONE 360°", crisp: "DORÉ CROUSTILLANT ✓", drip: "ÉGOUTTAGE + VAPEUR" },
};
export function airFryerState(tc) {
  const st = stepIdx(AF_STEPS, tc);
  const temp = st === 0 ? Math.round(lerp(25, 200, sm(tc / 5.2))) : 200;
  const fan = st >= 1 ? 1 : 0.2;
  const vortex = st >= 2 ? 1 : 0;
  const crisp = st < 4 ? Math.round(lerp(0, 35, c01((tc - 12) / 12))) : st === 4 ? Math.round(lerp(35, 92, sm((tc - 24) / 5.5))) : Math.round(lerp(92, 100, sm((tc - 30) / 4)));
  const exhaust = st === 5 ? 1 : st === 4 ? 0.5 : 0;
  return { st, temp, fan, vortex, crisp, exhaust };
}
function paintAf(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = AFL[lg] || AFL.en, S = airFryerState(tc), st = S.st, fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 3, T.a, fs);
  frame(1, st === 4, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, cx = (a + b) / 2, cy = small ? 43 : 51, rx = w * 0.36, ry = small ? 14 : 18;
    g.strokeStyle = S.vortex ? "#fb923c" : "#f59e0b"; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke();
    for (let k = 0; k < 4; k++) {
      const ang = tc * (S.vortex ? 4.5 : 1.8) + (k * TAU) / 4;
      g.fillStyle = k % 2 ? "#f97316" : "#fbbf24";
      g.beginPath(); g.arc(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, small ? 3 : 3.6, 0, TAU); g.fill();
    }
    fit(`${S.temp}°C · ${S.vortex ? T.loop : T.heat}`, cx, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#f97316");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.crisp > 70 ? "#f59e0b" : "#fb923c";
    fit(`${S.crisp}%`, cx, small ? 36 : 44, w, small ? 15 : 19, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 48 : 56, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 48 : 56, w * c01(S.crisp / 100), small ? 9 : 11);
    fit("Maillard browning", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#3ae07a" : st === 4 ? "#f59e0b" : "#fb923c";
    const lbl = st === 5 ? T.drip : st === 4 ? T.crisp : T.loop;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintAf.cols = [0.43, 0.25, 0.32];
export const makeAirFryerHud = () => makeHud("airFryer", "airfryer-hud", "🍟", "Hide / show diagram", paintAf);

// ======================= Pressure Cooker (v27) =======================
export const PC_T = 36, PC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const PCL = {
  en: { a: "Pressure vs boiling point", b: "Boiling temp", c: "Regulator & interlock", seal: "SEALED", hiss: "REGULATOR HISS!", lock: "LID PIN LOCKED ✓" },
  "zh-TW": { a: "壓力與沸點上升曲線", b: "鍋內沸騰溫度", c: "限壓閥與防開蓋銷", seal: "氣密鎖緊", hiss: "配重閥嘶嘶洩壓！", lock: "安全銷鎖定防開蓋 ✓" },
  id: { a: "Tekanan vs titik didih", b: "Suhu didih", c: "Katup & pin pengunci", seal: "TERKUNCI", hiss: "KATUP MENDESIS!", lock: "PIN PENGAMAN AKTIF ✓" },
  ja: { a: "圧力と沸点上昇カーブ", b: "鍋内沸点温度", c: "おもり弁・安全ピン", seal: "密閉ロック", hiss: "おもり弁シュッシュ！", lock: "安全ピン開蓋防止 ✓" },
  fr: { a: "Pression vs point d’ébullition", b: "Temp. ébullition", c: "Soupape & verrou", seal: "HERMÉTIQUE", hiss: "SOUPAPE SIFFLE !", lock: "VERROU COUVERCLE ✓" },
};
export function pressureState(tc) {
  const st = stepIdx(PC_STEPS, tc);
  let kpa = 0, boil = 100, hiss = 0, pin = 0;
  if (st === 0) { kpa = 0; boil = 100; pin = 0; }
  else if (st === 1) { kpa = Math.round(lerp(0, 25, sm((tc - 6) / 5.5))); boil = Math.round(lerp(100, 106, sm((tc - 6) / 5.5))); pin = tc > 8.5 ? 1 : 0; }
  else if (st === 2) { kpa = Math.round(lerp(25, 90, sm((tc - 12) / 5.5))); boil = Math.round(lerp(106, 119, sm((tc - 12) / 5.5))); pin = 1; }
  else if (st === 3) { kpa = 90; boil = 120; pin = 1; }
  else if (st === 4) { kpa = 90 + Math.round(Math.sin(tc * 8) * 3); boil = 120; hiss = 1; pin = 1; }
  else { kpa = Math.round(lerp(90, 0, sm((tc - 30) / 4.8))); boil = Math.round(lerp(120, 100, sm((tc - 30) / 4.8))); pin = kpa > 8 ? 1 : 0; }
  return { st, kpa, boil, hiss, pin };
}
function paintPc(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PCL[lg] || PCL.en, S = pressureState(tc), st = S.st, fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 1 || st === 2 || st === 3, T.a, fs);
  frame(1, st === 2 || st === 3, T.b, fs);
  frame(2, st === 4 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 24 : 28, y1 = H - (small ? 18 : 22), h = y1 - y0;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#f97316"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const s = pressureState(i), x = x0 + (i / 36) * w, y = y1 - c01((s.boil - 100) / 22) * h;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / PC_T) * w, cy = y1 - c01((S.boil - 100) / 22) * h;
    g.fillStyle = "#ef4444"; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill();
    fit(`+${S.kpa} kPa · ${S.boil}°C boil`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#f97316");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.boil >= 115 ? "#ef4444" : "#f59e0b";
    fit(`${S.boil}°C`, cx, small ? 36 : 44, w, small ? 15 : 19, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 48 : 56, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 48 : 56, w * c01(S.kpa / 95), small ? 9 : 11);
    fit("3× faster cooking", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.hiss ? "#38bdf8" : S.pin ? "#ef4444" : "#3ae07a";
    const lbl = S.hiss ? T.hiss : S.pin ? T.lock : T.seal;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintPc.cols = [0.43, 0.25, 0.32];
export const makePressureHud = () => makeHud("pressureCooker", "pressure-hud", "🍲", "Hide / show diagram", paintPc);

// ======================= RO Water Purifier (v27) =======================
export const RO_T = 36, RO_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const ROL = {
  en: { a: "4-stage TDS drop (ppm)", b: "RO pump pressure", c: "Pure vs reject split", pre: "PRE-FILTERING", mem: "0.0001 μm RO ✓", split: "PURE ↑ · BRINE ↓" },
  "zh-TW": { a: "四道過濾 TDS 驟降 (ppm)", b: "加壓逆滲透壓力", c: "純水與濃縮廢水分流", pre: "前置濾除泥沙氯", mem: "0.0001 μm 逆滲透 ✓", split: "純水入桶 · 廢水排出" },
  id: { a: "Penurunan TDS 4 tahap", b: "Tekanan pompa RO", c: "Air murni vs limbah", pre: "PRA-FILTRASI", mem: "MEMBRAN 0,0001 μm ✓", split: "MURNI ↑ · LIMBAH ↓" },
  ja: { a: "4段階ろ過 TDS低下 (ppm)", b: "加圧ポンプ圧力", c: "純水と濃縮排水", pre: "前処理ろ過中", mem: "0.0001 μm RO膜 ✓", split: "純水貯水・排水排出" },
  fr: { a: "Chute TDS 4 étapes (ppm)", b: "Pression pompe OI", c: "Eau pure vs rejet", pre: "PRÉ-FILTRATION", mem: "MEMBRANE 0,0001 μm ✓", split: "PURE ↑ · SAUMURE ↓" },
};
export function roState(tc) {
  const st = stepIdx(RO_STEPS, tc);
  const tds = st === 0 ? 250 : st === 1 ? 230 : st === 2 ? 225 : st === 3 ? Math.round(lerp(225, 18, sm((tc - 18) / 5.5))) : 10;
  const bar = st < 2 ? 1.5 : st === 2 ? lerp(1.5, 5.2, sm((tc - 12) / 4.5)) : 5.2;
  const pure = st >= 4 ? 1 : 0;
  return { st, tds, bar: Number(bar.toFixed(1)), pure };
}
function paintRo(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ROL[lg] || ROL.en, S = roState(tc), st = S.st, fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 1 || st === 4, T.a, fs);
  frame(1, st === 2 || st === 3, T.b, fs);
  frame(2, st === 3 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y1 = small ? 30 : 36, y2 = small ? 48 : 56, bh = small ? 9 : 11;
    g.fillStyle = "#94a3b8"; g.fillRect(x0, y1, w * 0.62, bh);
    fit("Tap 250 ppm", x0 + w * 0.65, y1 + bh - 1, w * 0.34, fs2 - 1, false, "left", C.mute);
    g.fillStyle = C.grid; g.fillRect(x0, y2, w, bh);
    g.fillStyle = "#38bdf8"; g.fillRect(x0, y2, Math.max(4, w * 0.62 * (S.tds / 250)), bh);
    fit(`Now ${S.tds} ppm`, x0 + w * 0.65, y2 + bh - 1, w * 0.34, fs2 - 0.8, true, "left", "#38bdf8");
    fit(">95% salts & metals rejected", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.bar >= 4 ? "#3b82f6" : "#64748b";
    fit(`${S.bar.toFixed(1)} bar`, cx, small ? 36 : 44, w, small ? 15 : 19, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 48 : 56, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 48 : 56, w * c01(S.bar / 6), small ? 9 : 11);
    fit("0.0001 μm pores", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#3ae07a" : st >= 3 ? "#38bdf8" : "#94a3b8";
    const lbl = st === 5 ? T.split : st >= 3 ? T.mem : T.pre;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintRo.cols = [0.43, 0.25, 0.32];
export const makeRoHud = () => makeHud("roPurifier", "ro-hud", "🚰", "Hide / show diagram", paintRo);

// ======================= Smart Bidet Seat (v27) =======================
export const BD_T = 36, BD_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const BDL = {
  en: { a: "Instant ceramic heater", b: "Nozzle & spray", c: "Sensor / self-clean / dry", seat: "SEAT DETECTED ✓", wash: "AERATED SPRAY", clean: "SELF-RINSE ✓", dry: "WARM-AIR DRY ✓" },
  "zh-TW": { a: "瞬熱陶瓷加熱曲線", b: "噴嘴伸出與氣泡水流", c: "感應／自潔／暖風烘乾", seat: "入座感應啟動 ✓", wash: "溫水氣泡脈衝洗淨", clean: "噴嘴自動沖洗 ✓", dry: "暖風烘乾＋除臭 ✓" },
  id: { a: "Pemanas keramik instan", b: "Nosel & semprotan", c: "Sensor / bilas / kering", seat: "TERDETEKSI ✓", wash: "SEMBURAN GELEMBUNG", clean: "BILAS OTOMATIS ✓", dry: "ANGIN HANGAT ✓" },
  ja: { a: "瞬間セラミック加熱", b: "ノズル・気泡水流", c: "着座・自浄・温風乾燥", seat: "着座センサーON ✓", wash: "気泡温水シャワー", clean: "ノズル自動洗浄 ✓", dry: "温風乾燥＋脱臭 ✓" },
  fr: { a: "Chauffe-eau céramique", b: "Buse & jet aéré", c: "Capteur / rinçage / séchage", seat: "PRÉSENCE OK ✓", wash: "JET AÉRÉ 38 °C", clean: "AUTO-RINÇAGE ✓", dry: "AIR CHAUD + FILTRE ✓" },
};
export function bidetState(tc) {
  const st = stepIdx(BD_STEPS, tc);
  const temp = st === 0 ? 18 : st === 1 ? Math.round(lerp(18, 38, sm((tc - 6) / 4.2))) : st <= 4 ? 38 : 38;
  const ext = st === 2 ? sm((tc - 12) / 3.5) : st === 3 ? 1 : st === 4 ? 1 - sm((tc - 24) / 3.0) : 0;
  const spray = st === 3 ? 1 : 0;
  const rinse = st === 4 ? 1 : 0;
  const dry = st === 5 ? 1 : 0;
  return { st, temp, ext, spray, rinse, dry };
}
function paintBd(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = BDL[lg] || BDL.en, S = bidetState(tc), st = S.st, fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 1, T.a, fs);
  frame(1, st === 2 || st === 3, T.b, fs);
  frame(2, st === 0 || st === 4 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 24 : 28, y1 = H - (small ? 18 : 22), h = y1 - y0;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#f97316"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const s = bidetState(i), x = x0 + (i / 36) * w, y = y1 - c01((s.temp - 18) / 22) * h;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / BD_T) * w, cy = y1 - c01((S.temp - 18) / 22) * h;
    g.fillStyle = "#f97316"; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill();
    fit(`18°C → ${S.temp}°C instant`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#f97316");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.spray ? "#38bdf8" : "#60a5fa";
    fit(`${Math.round(S.ext * 100)}%`, cx, small ? 36 : 44, w, small ? 15 : 19, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 48 : 56, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 48 : 56, w * c01(S.ext), small ? 9 : 11);
    fit(S.spray ? "Aerated pulse" : "Nozzle extend", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.dry ? "#fb923c" : S.rinse ? "#38bdf8" : S.spray ? "#38bdf8" : "#3ae07a";
    const lbl = S.dry ? T.dry : S.rinse ? T.clean : S.spray ? T.wash : T.seat;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintBd.cols = [0.43, 0.25, 0.32];
export const makeBidetHud = () => makeHud("bidetSeat", "bidet-hud", "🚽", "Hide / show diagram", paintBd);

// ======================= Thermostatic Shower Mixer (v28) =======================
export const TSF_T = 36, TSF_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function thermostaticState(tc) {
  const ph = stepIdx(TSF_STEPS, tc);
  let coldP = 1, dial = 0, waxExp = 0.2, hotOpen = 0.48, coldOpen = 0.52, temp = 38.0, shutoff = 0;
  if (ph === 0) {
    const u = sm(tc / 5);
    coldP = 1; waxExp = 0.18 + 0.04 * u; hotOpen = 0.48; coldOpen = 0.52; temp = 38.0;
  } else if (ph === 1) {
    dial = Math.sin(((tc - 6) / 6) * Math.PI);
    waxExp = 0.22 + 0.06 * dial; temp = 38.0;
  } else if (ph === 2) {
    waxExp = 0.26 + 0.04 * Math.sin((tc - 12) * 1.6); temp = 38.0;
  } else if (ph === 3) {
    const u = sm((tc - 18) / 2.2), rec = sm((tc - 20.2) / 3.2);
    coldP = lerp(1, 0.28, u);
    temp = 38.0 + 4.2 * u * (1 - 0.65 * rec);
    waxExp = lerp(0.26, 0.86, sm((tc - 18.6) / 3.0));
    hotOpen = lerp(0.48, 0.22, rec);
    coldOpen = lerp(0.52, 0.78, rec);
  } else if (ph === 4) {
    const u = sm((tc - 24) / 2.2);
    coldP = 0.28;
    waxExp = lerp(0.86, 0.90, u);
    hotOpen = lerp(0.22, 0.14, u);
    coldOpen = lerp(0.78, 0.88, u);
    temp = lerp(39.4, 38.0, u);
  } else {
    const u = sm((tc - 31.5) / 2.0);
    coldP = lerp(0.28, 0.0, u);
    shutoff = u > 0.35 ? 1 : 0;
    waxExp = lerp(0.90, 1.0, u);
    hotOpen = lerp(0.14, 0.0, u);
    coldOpen = lerp(0.88, 1.0, u);
    temp = 38.0;
  }
  return { ph, coldP, dial, waxExp, hotOpen, coldOpen, temp, shutoff };
}
const TSFL = {
  en: { a: "38°C lock vs cold drop", b: "Wax & shuttle valve", c: "Anti-scald status", lock: "38°C LOCKED", drop: "COLD DROP!", scald: "SCALD SHUTOFF", dial: "38°C DIAL SET", hot: "Hot", cold: "Cold", wax: "Wax" },
  "zh-TW": { a: "38°C 鎖溫與冷水壓降", b: "蠟丸與滑閥開度", c: "防燙狀態", lock: "38°C 鎖溫穩定", drop: "冷水驟降!", scald: "斷水防燙關閉", dial: "38°C 旋鈕設定", hot: "熱水", cold: "冷水", wax: "蠟丸" },
  id: { a: "Kunci 38°C vs tekanan", b: "Lilin & katup geser", c: "Status anti-lepuh", lock: "38°C TERKUNCI", drop: "DINGIN TURUN!", scald: "TUTUP ANTI-LEPUH", dial: "SETELAN 38°C", hot: "Panas", cold: "Dingin", wax: "Lilin" },
  ja: { a: "38°C維持と冷水圧低下", b: "ワックスと弁開度", c: "やけど防止状態", lock: "38°C 安定ロック", drop: "冷水圧低下!", scald: "お湯自動遮断", dial: "38°C ダイヤル", hot: "お湯", cold: "水", wax: "ワックス" },
  fr: { a: "Maintien 38°C / chute", b: "Cire & tiroir", c: "Sécurité anti-brûlure", lock: "38°C VERROUILLÉ", drop: "CHUTE FROIDE!", scald: "COUPURE CHAUD", dial: "RÉGLAGE 38°C", hot: "Chaud", cold: "Froid", wax: "Cire" },
};
function paintTsf(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TSFL[lg] || TSFL.en, S = thermostaticState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 3 || st === 5, T.a, fs);
  frame(1, st === 1 || st === 2 || st === 4, T.b, fs);
  frame(2, st >= 3, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y1 = H - (small ? 18 : 22), h = y1 - (small ? 22 : 26);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    // Cold pressure curve (blue dashed)
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const s = thermostaticState(i), x = x0 + (i / 36) * w, y = y1 - c01(s.coldP) * h;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke(); g.setLineDash([]);
    // Outlet temp curve (coral solid, 34..44°C)
    g.strokeStyle = "#ff8a6a"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const s = thermostaticState(i), x = x0 + (i / 36) * w, y = y1 - c01((s.temp - 34) / 10) * h;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / TSF_T) * w, cy = y1 - c01((S.temp - 34) / 10) * h;
    g.fillStyle = "#ff8a6a"; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill();
    fit(`${S.temp.toFixed(1)}°C · Cold ${Math.round(S.coldP * 100)}%`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#ff8a6a");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, bh = small ? 7 : 9;
    const rows = [[T.hot, S.hotOpen, "#ef4444"], [T.cold, S.coldOpen, "#38bdf8"], [T.wax, S.waxExp, "#f59e0b"]];
    rows.forEach(([lbl, val, col], idx) => {
      const y = (small ? 24 : 28) + idx * (small ? 15 : 18);
      fit(lbl, x0, y + bh - 1, w * 0.36, fs2 - 1, false, "left", C.mute);
      const bx = x0 + w * 0.38, bw = w * 0.62;
      g.fillStyle = C.grid; g.fillRect(bx, y, bw, bh);
      g.fillStyle = col; g.fillRect(bx, y, bw * c01(val), bh);
    });
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.shutoff ? "#ef4444" : st === 3 ? "#f59e0b" : "#3ae07a";
    const lbl = S.shutoff ? T.scald : st === 3 ? T.drop : st === 1 ? T.dial : T.lock;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintTsf.cols = [0.42, 0.30, 0.28];
export const makeThermostaticHud = () => makeHud("thermostaticFaucet", "thermostatic-hud", "🚿", "Hide / show diagram", paintTsf);

// ======================= Mechanical Water Meter (v28) =======================
export const WMR_T = 36, WMR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function waterMeterState(tc) {
  const ph = stepIdx(WMR_STEPS, tc);
  let flow = 12, rpm = 360, mag = 0, leak = 0;
  if (ph === 0) { const u = sm(tc / 5); flow = 12 * u; rpm = 360 * u; }
  else if (ph === 1) { flow = 12; rpm = 360; }
  else if (ph === 2) { flow = 14; rpm = 420; }
  else if (ph === 3) { flow = 14; rpm = 420; mag = 1; }
  else if (ph === 4) { flow = 14; rpm = 420; mag = 1; }
  else { flow = 0.25; rpm = 18; leak = 1; mag = 1; }
  const m3 = 124.500 + (tc / WMR_T) * 0.085;
  return { ph, flow, rpm, mag, leak, m3 };
}
const WMRL = {
  en: { a: "Flow & impeller RPM", b: "Magnetic dry barrier", c: "Odometer & leak star", wet: "WET", dry: "DRY", drip: "DRIP DETECTED", norm: "COUNTING m³", check: "Check valve OK" },
  "zh-TW": { a: "流量與葉輪轉速", b: "磁耦乾濕隔離壁", c: "度數與漏水紅星", wet: "濕區", dry: "乾區", drip: "微漏偵測中!", norm: "累計度數 m³", check: "止回防倒流" },
  id: { a: "Aliran & RPM kipas", b: "Sekat magnet kering", c: "Odometer & bintang", wet: "BASAH", dry: "KERING", drip: "TETES TERDETEKSI", norm: "HITUNG m³", check: "Anti balik OK" },
  ja: { a: "流量と羽根車RPM", b: "磁気乾式バリア", c: "積算計と漏水星", wet: "湿式", dry: "乾式", drip: "微少漏水検知!", norm: "積算カウント", check: "逆止弁OK" },
  fr: { a: "Débit & tr/min", b: "Barrière magnétique", c: "Compteur & fuite", wet: "EAU", dry: "SEC", drip: "FUITE DÉTECTÉE", norm: "COMPTAGE m³", check: "Clapet OK" },
};
function paintWmr(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = WMRL[lg] || WMRL.en, S = waterMeterState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st <= 2, T.a, fs);
  frame(1, st === 3, T.b, fs);
  frame(2, st >= 4, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, cx = (a + b) / 2;
    const col = S.leak ? "#f59e0b" : "#38bdf8";
    fit(`${S.flow.toFixed(1)} L/min`, cx, small ? 35 : 42, w, small ? 14 : 17, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 46 : 54, Math.max(3, w * c01(S.flow / 16)), small ? 9 : 11);
    fit(`${Math.round(S.rpm)} RPM impeller`, cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2, y = small ? 28 : 34, bh = small ? 26 : 30;
    const half = w * 0.42;
    g.fillStyle = "#38bdf828"; g.strokeStyle = "#38bdf8"; g.lineWidth = 1.1; g.fillRect(x0, y, half, bh); g.strokeRect(x0, y, half, bh);
    fit(T.wet, x0 + half / 2, y + bh * 0.64, half - 4, fs2 - 0.8, true, "center", "#38bdf8");
    g.fillStyle = "#d97706"; g.fillRect(cx - 2, y - 2, 4, bh + 4);
    g.fillStyle = "#f59e0b24"; g.strokeStyle = "#f59e0b"; g.fillRect(x0 + w - half, y, half, bh); g.strokeRect(x0 + w - half, y, half, bh);
    fit(T.dry, x0 + w - half / 2, y + bh * 0.64, half - 4, fs2 - 0.8, true, "center", "#f59e0b");
    fit("N ⇄ S", cx, H - (small ? 7 : 9), w, fs2 - 0.5, true, "center", S.mag ? "#e879f9" : C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    g.fillStyle = C.box; g.strokeStyle = C.grid; g.lineWidth = 1.1;
    g.beginPath(); g.roundRect(x0, small ? 24 : 28, w, small ? 20 : 23, 5); g.fill(); g.stroke();
    fit(`${S.m3.toFixed(3)} m³`, cx, small ? 38 : 44, w - 6, small ? 11.5 : 13.5, true, "center", C.ink);
    const col = S.leak ? "#ef4444" : "#3ae07a";
    fit(S.leak ? `★ ${T.drip}` : T.check, cx, H - (small ? 7 : 9), w, fs2 - 0.8, true, "center", col);
  }
}
paintWmr.cols = [0.35, 0.30, 0.35];
export const makeWaterMeterHud = () => makeHud("waterMeter", "watermeter-hud", "🔢", "Hide / show diagram", paintWmr);

// ======================= Office Chair Gas Lift (v28) =======================
export const OCL_T = 36, OCL_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function chairLiftState(tc) {
  const ph = stepIdx(OCL_STEPS, tc);
  let valve = 0, height = 46, load = 0, bar = 18, bounce = 0;
  if (ph === 0) { valve = 0; height = 46; load = 0; bar = 18; }
  else if (ph === 1) { const u = sm((tc - 6) / 2.0); valve = u; height = 46; load = 0; }
  else if (ph === 2) { const u = sm((tc - 12) / 4.8); valve = 1; height = lerp(46, 56, u); load = 0; bar = lerp(18, 16.5, u); }
  else if (ph === 3) { const u = sm((tc - 18) / 4.8); valve = 1; height = lerp(56, 44, u); load = 70; bar = lerp(16.5, 19.5, u); }
  else if (ph === 4) { const u = sm((tc - 24) / 1.5); valve = 1 - u; height = 44; load = 70; bar = 19.5; }
  else { valve = 0; load = 70; bounce = Math.sin((tc - 30) * 2.2) * Math.exp(-(tc - 30) * 0.45); height = 44 + bounce * 1.2; bar = 19.5; }
  return { ph, valve, height, load, bar, bounce };
}
const OCLL = {
  en: { a: "N₂ chambers & bypass", b: "Height vs body load", c: "Valve & lock", open: "BYPASS OPEN", lock: "LOCKED RIGID", cush: "OIL CUSHION", gas: "18 bar N₂", up: "UP", lo: "LO" },
  "zh-TW": { a: "氮氣上下腔與氣門", b: "座高與受力平衡", c: "氣門狀態", open: "旁通氣門開啟", lock: "氣體鎖定高度", cush: "油壓緩衝減震", gas: "18 bar 氮氣", up: "上腔", lo: "下腔" },
  id: { a: "Ruang N₂ & katup", b: "Tinggi vs beban", c: "Status katup", open: "KATUP TERBUKA", lock: "TERKUNCI KUAT", cush: "REDAMAN OLI", gas: "N₂ 18 bar", up: "ATAS", lo: "BWH" },
  ja: { a: "N₂室とバイパス弁", b: "座面高さと荷重", c: "弁・ロック状態", open: "バイパス開放", lock: "高さロック", cush: "オイル緩衝", gas: "N₂ 18 bar", up: "上室", lo: "下室" },
  fr: { a: "Chambres N₂ & valve", b: "Hauteur / charge", c: "État du vérin", open: "BYPASS OUVERT", lock: "VERROUILLÉ", cush: "AMORTI HUILE", gas: "N₂ 18 bar", up: "HAUT", lo: "BAS" },
};
function paintOcl(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = OCLL[lg] || OCLL.en, S = chairLiftState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 1, T.a, fs);
  frame(1, st === 2 || st === 3, T.b, fs);
  frame(2, st >= 4, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y = small ? 24 : 28, bh = small ? 12 : 14;
    const uFrac = c01((58 - S.height) / 16);
    g.fillStyle = "#38bdf833"; g.strokeStyle = "#38bdf8"; g.lineWidth = 1.1; g.fillRect(x0, y, w * 0.72, bh); g.strokeRect(x0, y, w * 0.72, bh);
    fit(`${T.up} ${S.bar.toFixed(1)} bar`, x0 + 4, y + bh - 2, w * 0.68, fs2 - 1, false, "left", "#38bdf8");
    g.fillStyle = "#3b82f644"; g.strokeStyle = "#3b82f6"; g.fillRect(x0, y + bh + 5, w * 0.72, bh); g.strokeRect(x0, y + bh + 5, w * 0.72, bh);
    fit(`${T.lo} ${S.bar.toFixed(1)} bar`, x0 + 4, y + bh * 2 + 3, w * 0.68, fs2 - 1, false, "left", "#60a5fa");
    // Bypass pipe indicator
    const vx = x0 + w * 0.84, vCol = S.valve > 0.4 ? "#3ae07a" : "#94a3b8";
    g.strokeStyle = vCol; g.lineWidth = 2.5; g.beginPath(); g.moveTo(vx, y + 4); g.lineTo(vx, y + bh * 2 + 1); g.stroke();
    g.fillStyle = vCol; g.beginPath(); g.arc(vx, y + bh + 2.5, 4, 0, TAU); g.fill();
    fit(S.valve > 0.4 ? "OPEN" : "SEAL", vx, H - (small ? 6 : 8), w * 0.34, fs2 - 1.2, true, "center", vCol);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.load > 0 ? "#fb923c" : "#38bdf8";
    fit(`${S.height.toFixed(0)} cm`, cx, small ? 35 : 42, w, small ? 14 : 18, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 46 : 54, w * c01((S.height - 40) / 18), small ? 9 : 11);
    fit(S.load > 0 ? `Load ${S.load} kg ▼` : "Gas lift ▲", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#f59e0b" : S.valve > 0.4 ? "#38bdf8" : "#3ae07a";
    const lbl = st === 5 ? T.cush : S.valve > 0.4 ? T.open : st === 0 ? T.gas : T.lock;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintOcl.cols = [0.38, 0.32, 0.30];
export const makeChairLiftHud = () => makeHud("officeChairLift", "chairlift-hud", "🪑", "Hide / show diagram", paintOcl);

// ======================= Soft-Close Cabinet Hinge (v28) =======================
export const SCH_T = 36, SCH_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function softCloseHingeState(tc) {
  const ph = stepIdx(SCH_STEPS, tc);
  let ang = 0, speed = 0, oilRes = 0, springSnap = 0;
  if (ph === 0) { const u = sm(tc / 5.2); ang = 98 * u; speed = 22 * Math.sin(u * Math.PI); }
  else if (ph === 1) { ang = 98; speed = 0; }
  else if (ph === 2) { const u = sm((tc - 12) / 5.4); ang = lerp(98, 20, u); speed = 42 * Math.sin(u * Math.PI); springSnap = ang < 38 ? 1 : 0; }
  else if (ph === 3) { const u = sm((tc - 18) / 5.4); ang = lerp(20, 10, u); speed = 8; oilRes = lerp(0.25, 0.75, u); springSnap = 1; }
  else if (ph === 4) { const u = sm((tc - 24) / 5.5); ang = lerp(10, 1.5, u); speed = 3; oilRes = lerp(0.75, 1.0, u); springSnap = 1; }
  else { const u = sm((tc - 30) / 2.2); ang = lerp(1.5, 0, u); speed = 0; oilRes = 1 - 0.5 * u; springSnap = 1; }
  return { ph, ang, speed, oilRes, springSnap };
}
const SCHL = {
  en: { a: "Door angle (98°→0°)", b: "Silicone oil brake", c: "Stage", open: "OPEN 98°", snap: "35° SPRING SNAP", damp: "20° OIL BRAKE", shut: "0° SILENT SHUT" },
  "zh-TW": { a: "門片角度 (98°→0°)", b: "矽油阻尼煞車", c: "關門階段", open: "開啟 98°", snap: "35° 彈簧拉回", damp: "20° 矽油減速", shut: "0° 靜音密合" },
  id: { a: "Sudut pintu (98°→0°)", b: "Rem oli silikon", c: "Tahap", open: "BUKA 98°", snap: "35° PEGAS TARIK", damp: "20° REM OLI", shut: "0° TUTUP HALUS" },
  ja: { a: "扉角度 (98°→0°)", b: "シリコーン油制動", c: "動作段階", open: "開放 98°", snap: "35° ばね反転", damp: "20° 油圧ブレーキ", shut: "0° 静音密着" },
  fr: { a: "Angle porte (98°→0°)", b: "Frein huile silicone", c: "Étape", open: "OUVERT 98°", snap: "35° RESSORT", damp: "20° FREIN HUILE", shut: "0° SILENCIEUX" },
};
function paintSch(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SCHL[lg] || SCHL.en, S = softCloseHingeState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st <= 2, T.a, fs);
  frame(1, st === 3 || st === 4, T.b, fs);
  frame(2, st >= 2, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y1 = H - (small ? 18 : 22), h = y1 - (small ? 22 : 26);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    // 20° damper threshold line
    const y20 = y1 - (20 / 100) * h;
    g.strokeStyle = "#f59e0b88"; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x0, y20); g.lineTo(x0 + w, y20); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#f0a030"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const s = softCloseHingeState(i), x = x0 + (i / 36) * w, y = y1 - c01(s.ang / 100) * h;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / SCH_T) * w, cy = y1 - c01(S.ang / 100) * h;
    g.fillStyle = "#f0a030"; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill();
    fit(`${S.ang.toFixed(0)}° · ${S.speed.toFixed(0)}°/s`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#f0a030");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.oilRes > 0.15 ? "#f59e0b" : "#94a3b8";
    fit(`${Math.round(S.oilRes * 100)}%`, cx, small ? 35 : 42, w, small ? 14 : 18, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 46 : 54, w * c01(S.oilRes), small ? 9 : 11);
    fit(S.oilRes > 0.15 ? "Oil throttling" : "Spring ready", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#3ae07a" : st >= 3 ? "#f59e0b" : st === 2 ? "#fb923c" : "#38bdf8";
    const lbl = st === 5 ? T.shut : st >= 3 ? T.damp : st === 2 ? T.snap : T.open;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintSch.cols = [0.42, 0.28, 0.30];
export const makeSoftCloseHingeHud = () => makeHud("softCloseHinge", "hinge-hud", "🚪", "Hide / show diagram", paintSch);

// ======================= Lotion Pump Dispenser (v29) =======================
export const LP_T = 36, LP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function lotionState(tc) {
  const ph = stepIdx(LP_STEPS, tc);
  let press = 0, pressure = 0, lowerOpen = 0, upperOpen = 0, dose = 0, refill = 0;
  if (ph === 0) { const u = sm(tc / 5.2); press = 0.35 * u; pressure = 0.55 * u; }
  else if (ph === 1) { const u = sm((tc - 6) / 5.0); press = lerp(0.35, 0.55, u); pressure = lerp(0.55, 0.95, u); lowerOpen = 0; }
  else if (ph === 2) { const u = sm((tc - 12) / 5.2); press = lerp(0.55, 0.85, u); pressure = 1.0; upperOpen = 1; dose = lerp(0, 1.2, u); }
  else if (ph === 3) { const u = sm((tc - 18) / 5.2); press = lerp(0.85, 1.0, u); pressure = lerp(1.0, 0.4, u); upperOpen = 1; dose = lerp(1.2, 2.0, u); }
  else if (ph === 4) { const u = sm((tc - 24) / 5.2); press = lerp(1.0, 0.35, u); pressure = lerp(0.2, -0.85, u); upperOpen = 0; lowerOpen = u > 0.35 ? 1 : 0; dose = 2.0; refill = u * 0.4; }
  else { const u = sm((tc - 30) / 5.2); press = lerp(0.35, 0, u); pressure = lerp(-0.85, 0, u); upperOpen = 0; lowerOpen = u < 0.8 ? 1 : 0; dose = 2.0; refill = lerp(0.4, 1.0, u); }
  return { ph, press, pressure, lowerOpen, upperOpen, dose, refill };
}
const LPL = {
  en: { a: "Chamber pressure", b: "Dual ball valves", c: "Dose & refill", up: "Upper", lo: "Lower", open: "OPEN", seal: "SEALED", disp: "2.0 mL DOSE", ref: "VACUUM REFILL", push: "+PUSH PRESS" },
  "zh-TW": { a: "泵室壓力（推／吸）", b: "雙球單向閥", c: "定量出液與補液", up: "上閥", lo: "底球", open: "開啟", seal: "密封", disp: "定量 2.0 mL", ref: "負壓吸液補滿", push: "下壓加壓" },
  id: { a: "Tekanan ruang", b: "Katup bola ganda", c: "Dosis & isi ulang", up: "Atas", lo: "Bawah", open: "BUKA", seal: "TUTUP", disp: "DOSIS 2.0 mL", ref: "VAKUM ISI ULANG", push: "TEKAN +DORONG" },
  ja: { a: "室圧（加圧／負圧）", b: "上下逆止ボール弁", c: "吐出と再充填", up: "上弁", lo: "底球", open: "開", seal: "閉", disp: "定量 2.0 mL", ref: "負圧で再吸入", push: "押下げ加圧" },
  fr: { a: "Pression chambre", b: "Clapets à bille", c: "Dose & recharge", up: "Haut", lo: "Bas", open: "OUVERT", seal: "FERMÉ", disp: "DOSE 2,0 mL", ref: "ASPIRATION VIDE", push: "PRESSION +" },
};
function paintLp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = LPL[lg] || LPL.en, S = lotionState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 4, T.a, fs);
  frame(1, st === 1 || st === 2 || st === 5, T.b, fs);
  frame(2, st === 3 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, midY = small ? 40 : 48, amp = small ? 14 : 18;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, midY); g.lineTo(x0 + w, midY); g.stroke();
    g.strokeStyle = "#f08ac0"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const s = lotionState(i), x = x0 + (i / 36) * w, y = midY - s.pressure * amp;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / LP_T) * w, cy = midY - S.pressure * amp;
    g.fillStyle = S.pressure < 0 ? "#a855f7" : "#f08ac0"; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill();
    fit(S.pressure < -0.1 ? "− Vacuum suction" : "+ Chamber push", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", S.pressure < -0.1 ? "#a855f7" : "#f08ac0");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, bh = small ? 16 : 19;
    const rows = [[T.up, S.upperOpen], [T.lo, S.lowerOpen]];
    rows.forEach(([lbl, on], idx) => {
      const y = (small ? 24 : 28) + idx * (bh + 6);
      const col = on ? "#3ae07a" : "#3b82f6";
      g.fillStyle = col + "22"; g.strokeStyle = col; g.lineWidth = 1.1;
      g.beginPath(); g.roundRect(x0, y, w, bh, 5); g.fill(); g.stroke();
      fit(`${lbl}: ${on ? T.open : T.seal}`, x0 + w / 2, y + bh * 0.68, w - 6, fs2 - 0.8, true, "center", col);
    });
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st >= 4 ? "#a855f7" : st === 3 ? "#f08ac0" : "#38bdf8";
    const lbl = st >= 4 ? T.ref : st === 3 ? T.disp : T.push;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 28 : 34, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 44 : 52, w - 6, fs2 - 0.8, true, "center", col);
    fit(`${S.dose.toFixed(1)} mL · ${Math.round(S.refill * 100)}% refill`, cx, H - (small ? 6 : 8), w, fs2 - 1, false, "center", C.mute);
  }
}
paintLp.cols = [0.40, 0.28, 0.32];
export const makeLotionHud = () => makeHud("lotionPump", "lotion-hud", "🧴", "Hide / show diagram", paintLp);

// ======================= Desktop Stapler (v29) =======================
export const STP_T = 36, STP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function staplerState(tc) {
  const ph = stepIdx(STP_STEPS, tc);
  let armDown = 0, blade = 0, bend = 0, feed = 0;
  if (ph === 0) { armDown = 0; blade = 0; bend = 0; feed = sm(tc / 5); }
  else if (ph === 1) { const u = sm((tc - 6) / 5); armDown = u; blade = 0.2 * u; }
  else if (ph === 2) { const u = sm((tc - 12) / 5); armDown = 1; blade = lerp(0.2, 0.55, u); }
  else if (ph === 3) { const u = sm((tc - 18) / 5); armDown = 1; blade = lerp(0.55, 1.0, u); }
  else if (ph === 4) { const u = sm((tc - 24) / 5); armDown = 1; blade = 1.0; bend = 90 * u; }
  else { const u = sm((tc - 30) / 5); armDown = 1 - u; blade = 1 - u; bend = 90; feed = u; }
  return { ph, armDown, blade, bend, feed };
}
const STPL = {
  en: { a: "Blade stroke & clinch", b: "Leg bend angle", c: "Magazine & anvil", ready: "READY FEED", shear: "SHEAR 1 STAPLE", pierce: "PIERCE PAPER", clinch: "90° INWARD CLINCH", next: "SPRING ADVANCE" },
  "zh-TW": { a: "推刀行程與彎腳", b: "針腳折彎角", c: "彈匣與底座砧槽", ready: "彈簧補針就位", shear: "薄鋼推刀切針", pierce: "貫穿紙疊", clinch: "90° 內彎扣牢", next: "回彈補下一針" },
  id: { a: "Langkah bilah & tekuk", b: "Sudut kaki staples", c: "Magasin & landasan", ready: "SIAP DORONG", shear: "POTONG 1 STAPLES", pierce: "TEMBUS KERTAS", clinch: "90° TEKUK DALAM", next: "PEGAS MAJU" },
  ja: { a: "ドライバ行程と曲げ", b: "針足曲げ角度", c: "マガジン＆アンビル", ready: "ばね送り待機", shear: "1本切り出し", pierce: "紙束を貫通", clinch: "90° 内曲げ固定", next: "復帰・次針送り" },
  fr: { a: "Course lame & pliage", b: "Angle des pattes", c: "Magasin & enclume", ready: "PRÊT À AGRAFER", shear: "COUPE 1 AGRAFE", pierce: "PERCE LE PAPIER", clinch: "PLIAGE 90°", next: "AVANCE RESSORT" },
};
function paintStp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = STPL[lg] || STPL.en, S = staplerState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 1 || st === 2 || st === 3, T.a, fs);
  frame(1, st === 4, T.b, fs);
  frame(2, st === 0 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y1 = H - (small ? 18 : 22), h = y1 - (small ? 22 : 26);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#3a5a9a"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const s = staplerState(i), x = x0 + (i / 36) * w, y = y1 - s.blade * h;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / STP_T) * w, cy = y1 - S.blade * h;
    g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill();
    fit(`Blade ${Math.round(S.blade * 100)}% down`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#3a5a9a");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.bend > 10 ? "#f59e0b" : "#64748b";
    fit(`${Math.round(S.bend)}°`, cx, small ? 35 : 42, w, small ? 15 : 19, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 46 : 54, w * c01(S.bend / 90), small ? 9 : 11);
    fit("Permanent / Pin", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 4 ? "#f59e0b" : st === 5 || st === 0 ? "#3ae07a" : "#38bdf8";
    const lbl = st === 0 ? T.ready : st === 1 || st === 2 ? T.shear : st === 3 ? T.pierce : st === 4 ? T.clinch : T.next;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintStp.cols = [0.40, 0.28, 0.32];
export const makeStaplerHud = () => makeHud("stapler", "stapler-hud", "📎", "Hide / show diagram", paintStp);

// ======================= Combination Lock (v29) =======================
export const CMB_T = 36, CMB_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function comboLockState(tc) {
  const ph = stepIdx(CMB_STEPS, tc);
  // 3 dials: start offsets in degrees from 0° gate alignment
  const sOff = [108, 180, 252];
  let offs = [...sOff], fenceIn = 0, unlocked = 0;
  if (ph === 0) { const u = sm(tc / 5.0); offs = [lerp(144, 108, u), 180, 252]; }
  else if (ph === 1) { offs = [108, 180, 252]; }
  else if (ph === 2) {
    const u0 = sm((tc - 12) / 1.8), u1 = sm((tc - 13.8) / 1.8), u2 = sm((tc - 15.6) / 1.8);
    offs = [lerp(108, 0, u0), lerp(180, 0, u1), lerp(252, 0, u2)];
  } else if (ph === 3) { offs = [0, 0, 0]; fenceIn = sm((tc - 18) / 2.2); }
  else if (ph === 4) { offs = [0, 0, 0]; fenceIn = 1; unlocked = sm((tc - 24) / 2.5); }
  else {
    const u = sm((tc - 30.8) / 4.2);
    unlocked = 1 - sm((tc - 30) / 1.2);
    fenceIn = 1 - sm((tc - 30.5) / 1.2);
    offs = [lerp(0, 108, u), lerp(0, 180, u), lerp(0, 252, u)];
  }
  const aligned = offs.every((a) => Math.abs(a) < 3);
  return { ph, offs, aligned, fenceIn, unlocked };
}
const CMBL = {
  en: { a: "3-dial gate alignment", b: "Sidebar / fence", c: "Lock status", lock: "LOCKED", block: "RIM BLOCKED", align: "GATES ALIGNED", open: "UNLOCKED!" },
  "zh-TW": { a: "三輪缺口對齊角度", b: "鎖栓溝槽間隙", c: "鎖體狀態", lock: "已上鎖", block: "凸輪阻擋", align: "缺口成一直線", open: "已解鎖彈開!" },
  id: { a: "Penjajaran 3 celah", b: "Bilah pengunci", c: "Status kunci", lock: "TERKUNCI", block: "TERHALANG", align: "CELAH SEJAJAR", open: "TERBUKA!" },
  ja: { a: "3ダイヤル切欠き整列", b: "ロックバー位置", c: "施錠状態", lock: "施錠中", block: "カム干渉阻止", align: "切欠き一直線", open: "解錠オープン!" },
  fr: { a: "Alignement 3 encoches", b: "Barre de verrou", c: "État serrure", lock: "VERROUILLÉ", block: "BLOQUÉ", align: "ENCOCHES ALIGNÉES", open: "DÉVERROUILLÉ!" },
};
function paintCmb(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CMBL[lg] || CMBL.en, S = comboLockState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 1 || st === 2 || st === 5, T.a, fs);
  frame(1, st === 1 || st === 3, T.b, fs);
  frame(2, st >= 3, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, r = small ? 12 : 15, cy = small ? 42 : 48;
    const digits = [3, 7, 1];
    for (let i = 0; i < 3; i++) {
      const cx = x0 + ((i + 0.5) / 3) * w, ok = Math.abs(S.offs[i]) < 3;
      const col = ok ? "#3ae07a" : "#f59e0b";
      g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
      const ang = -Math.PI / 2 + (S.offs[i] * Math.PI) / 180;
      g.fillStyle = col; g.beginPath(); g.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 3.2, 0, TAU); g.fill();
      fit(ok ? String(digits[i]) : `${Math.round(S.offs[i])}°`, cx, cy + 4, r * 1.8, fs2 - 0.8, true, "center", col);
    }
    fit("Code 3 · 7 · 1 → 0°", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.fenceIn > 0.5 ? "#3ae07a" : "#ef4444";
    fit(S.fenceIn > 0.5 ? "SLID IN" : "BLOCKED", cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * c01(S.fenceIn)), small ? 9 : 11);
    fit("Channel clearance", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.unlocked > 0.4 ? "#3ae07a" : S.aligned ? "#38bdf8" : "#ef4444";
    const lbl = S.unlocked > 0.4 ? T.open : S.aligned ? T.align : st === 1 ? T.block : T.lock;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintCmb.cols = [0.42, 0.28, 0.30];
export const makeComboLockHud = () => makeHud("combinationLock", "combolock-hud", "🔐", "Hide / show diagram", paintCmb);

// ======================= Dynamic Speaker Driver (v29) =======================
export const SPK_T = 36, SPK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function speakerState(tc) {
  const ph = stepIdx(SPK_STEPS, tc);
  const hz = ph < 2 ? 440 : ph < 4 ? 1000 : 1200;
  const amp = ph === 0 ? 0.35 : ph === 1 ? 0.15 : ph === 2 ? 0.85 : ph === 3 ? 1.0 : ph === 4 ? 0.9 : 1.0;
  const sig = Math.sin(tc * 5.5) * amp;
  const exc = sig * 4.5; // mm
  return { ph, hz, amp, sig, exc };
}
const SPKL = {
  en: { a: "AC signal vs cone (mm)", b: "Lorentz F = B·I·L", c: "Sound wave", push: "PUSH (+)", pull: "PULL (−)", comp: "COMPRESSION", rare: "RAREFACTION" },
  "zh-TW": { a: "音訊交流電與紙盆位移", b: "勞倫茲推拉力", c: "空氣聲波", push: "向外推 (+)", pull: "向內拉 (−)", comp: "密部壓縮波", rare: "疏部稀疏波" },
  id: { a: "Sinyal AC vs konus (mm)", b: "Gaya Lorentz", c: "Gelombang suara", push: "DORONG (+)", pull: "TARIK (−)", comp: "RAPATAN", rare: "RENGGANGAN" },
  ja: { a: "音声ACと振動板変位", b: "ローレンツ力", c: "空気の音波", push: "前へ押す (+)", pull: "後ろへ引く (−)", comp: "密（圧縮）", rare: "疎（膨張）" },
  fr: { a: "Signal AC / cône (mm)", b: "Force de Lorentz", c: "Onde sonore", push: "POUSSE (+)", pull: "TIRE (−)", comp: "COMPRESSION", rare: "RARÉFACTION" },
};
function paintSpk(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SPKL[lg] || SPKL.en, S = speakerState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 3 || st === 4, T.a, fs);
  frame(1, st === 1 || st === 2, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, midY = small ? 40 : 48, amp = small ? 13 : 17;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, midY); g.lineTo(x0 + w, midY); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, x = x0 + u * w, y = midY - Math.sin(u * Math.PI * 6 + tc * 4) * amp * S.amp;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    fit(`${S.hz} Hz · ${S.exc >= 0 ? "+" : ""}${S.exc.toFixed(1)} mm`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const pos = S.sig >= 0, col = pos ? "#fb923c" : "#38bdf8";
    fit(pos ? T.push : T.pull, cx, small ? 35 : 42, w, small ? 12 : 14, true, "center", col);
    // Bidirectional bar from center
    const by = small ? 46 : 54, bh = small ? 9 : 11;
    g.fillStyle = C.grid; g.fillRect(x0, by, w, bh);
    const bw = Math.abs(S.sig) * (w / 2);
    g.fillStyle = col; g.fillRect(pos ? cx : cx - bw, by, bw, bh);
    fit("20 Hz – 20 kHz", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const pos = S.sig >= 0, col = st === 5 ? (pos ? "#38bdf8" : "#a855f7") : "#3ae07a";
    const lbl = pos ? T.comp : T.rare;
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbl, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintSpk.cols = [0.40, 0.30, 0.30];
export const makeSpeakerHud = () => makeHud("dynamicSpeaker", "speaker-hud", "🔊", "Hide / show diagram", paintSpk);

// ======================= Digital Bathroom Scale (v30) =======================
export const DSC_T = 36, DSC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function scaleState(tc) {
  const ph = stepIdx(DSC_STEPS, tc);
  const load = ph === 0 ? sm(tc / 5.2) : ph < 5 ? 1 : tc < 35.0 ? 1 : 1 - sm((tc - 35.0) / 0.8);
  const kg = load * 66.6;
  const flex = ph === 0 ? load * 0.45 : ph === 1 ? lerp(0.45, 1, sm((tc - 6) / 4.5)) : load;
  const mv = ph < 2 ? flex * 0.35 : ph === 2 ? lerp(0.35, 0.95, sm((tc - 12) / 4.5)) : ph === 3 ? lerp(0.95, 1.33, sm((tc - 18) / 4.5)) : load * 1.33;
  const disp = ph < 4 ? 0 : ph === 4 ? 66.6 * sm((tc - 24) / 5.0) : kg;
  const locked = ph === 5 && tc < 35.0;
  return { ph, load, kg, flex, mv, disp, locked };
}
const DSCL = {
  en: { a: "Load & beam flex (μm)", b: "Wheatstone bridge (mV)", c: "ADC & LCD", step: "STEP ON", flex: "BEAM FLEX", gauge: "STRAIN ΔR", bridge: "BRIDGE mV", adc: "24-BIT ADC", lock: "LOCK 66.6 kg" },
  "zh-TW": { a: "載重與樑微彎 (μm)", b: "惠斯同電橋輸出 (mV)", c: "ADC 與顯示", step: "站上平台", flex: "鋁樑微彎", gauge: "應變規 ΔR", bridge: "電橋微伏", adc: "24位元轉換", lock: "鎖定 66.6 kg" },
  id: { a: "Beban & lentur (μm)", b: "Jembatan Wheatstone", c: "ADC & LCD", step: "NAIK", flex: "LENTUR", gauge: "REGANGAN ΔR", bridge: "JEMBATAN mV", adc: "ADC 24-BIT", lock: "KUNCI 66,6 kg" },
  ja: { a: "荷重とビームたわみ", b: "ブリッジ出力 (mV)", c: "ADC・液晶", step: "乗る", flex: "ビームたわみ", gauge: "ひずみ ΔR", bridge: "ブリッジ mV", adc: "24bit AD変換", lock: "確定 66.6 kg" },
  fr: { a: "Charge & flexion (μm)", b: "Pont Wheatstone (mV)", c: "ADC & LCD", step: "MONTÉE", flex: "FLEXION", gauge: "JAUGE ΔR", bridge: "PONT mV", adc: "ADC 24-BIT", lock: "FIXÉ 66,6 kg" },
};
function paintDsc(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DSCL[lg] || DSCL.en, S = scaleState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 1 || st === 2, T.a, fs);
  frame(1, st === 3 || st === 4, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#fb923c"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, t2 = u * DSC_T, s2 = scaleState(t2), x = x0 + u * w, y = lerp(y1, y0, s2.flex);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / DSC_T) * w, cy = lerp(y1, y0, S.flex);
    g.fillStyle = "#fb923c"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(`${S.kg.toFixed(1)} kg · ${(S.flex * 80).toFixed(0)} μm`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#fb923c");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st >= 3 ? "#3ae07a" : "#f59e0b";
    fit(`${S.mv.toFixed(2)} mV`, cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(3, w * c01(S.mv / 1.33)), small ? 9 : 11);
    fit("ΔR < 0.1% · 4×Cell", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.locked ? "#22c55e" : st >= 3 ? "#38bdf8" : "#f59e0b";
    const lbls = [T.step, T.flex, T.gauge, T.bridge, T.adc, T.lock];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.lock, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintDsc.cols = [0.42, 0.28, 0.30];
export const makeScaleHud = () => makeHud("digitalScale", "scale-hud", "⚖️", "Hide / show diagram", paintDsc);

// ======================= Kitchen Range Hood (v30) =======================
export const RHD_T = 36, RHD_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function rangeHoodState(tc) {
  const ph = stepIdx(RHD_STEPS, tc);
  const rpm = ph === 0 ? 180 : ph === 1 ? lerp(180, 900, sm((tc - 6) / 5)) : ph < 5 ? 1400 : lerp(1400, 0, sm((tc - 30) / 4.2));
  const damper = ph < 2 ? 0 : ph === 2 ? sm((tc - 12) / 3) * 0.5 : ph < 5 ? 1 : 1 - sm((tc - 30) / 3.8);
  const grease = ph === 0 ? 0.1 : ph === 1 ? lerp(0.1, 0.82, sm((tc - 6) / 5)) : ph < 5 ? 0.88 : 0.88;
  const flow = (rpm / 1400) * 18.5; // m3/min
  return { ph, rpm, damper, grease, flow };
}
const RHDL = {
  en: { a: "Blower RPM & suction", b: "Baffle grease trap", c: "Backdraft damper", rise: "PLUME RISE", trap: "GREASE TRAP", suck: "1400 RPM", scroll: "VOLUTE PUSH", open: "DAMPER OPEN", seal: "SEALED SHUT" },
  "zh-TW": { a: "風輪轉速與負壓吸力", b: "擋油濾網攔截率", c: "逆止風門狀態", rise: "油煙上升", trap: "急轉甩油", suck: "1400 RPM", scroll: "渦殼增壓", open: "風門頂開", seal: "重力閉合" },
  id: { a: "RPM kipas & isapan", b: "Perangkap minyak", c: "Katup anti-balik", rise: "ASAP NAIK", trap: "SARING MINYAK", suck: "1400 RPM", scroll: "VOLUTE DORONG", open: "KATUP BUKA", seal: "TERTUTUP" },
  ja: { a: "回転数と負圧吸引", b: "油滴キャッチ率", c: "逆流防止ダンパー", rise: "油煙上昇", trap: "油滴分離", suck: "1400 RPM", scroll: "渦巻昇圧", open: "ダンパー開", seal: "重力閉鎖" },
  fr: { a: "Vitesse & dépression", b: "Piège à graisse", c: "Clapet anti-retour", rise: "FUMÉE MONTE", trap: "CHICANE GRAS", suck: "1400 tr/min", scroll: "VOLUTE", open: "CLAPET OUVERT", seal: "FERMÉ" },
};
function paintRhd(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = RHDL[lg] || RHDL.en, S = rangeHoodState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 2 || st === 3, T.a, fs);
  frame(1, st === 1, T.b, fs);
  frame(2, st === 4 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = rangeHoodState(u * RHD_T), x = x0 + u * w, y = lerp(y1, y0, s2.rpm / 1400);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / RHD_T) * w, cy = lerp(y1, y0, S.rpm / 1400);
    g.fillStyle = "#38bdf8"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(`${Math.round(S.rpm)} rpm · ${S.flow.toFixed(1)} m³/m`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = "#f59e0b";
    fit(`${Math.round(S.grease * 100)}%`, cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(3, w * S.grease), small ? 9 : 11);
    fit("Inertia → Drip cup", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 4 ? "#3ae07a" : st === 5 ? "#94a3b8" : st === 1 ? "#f59e0b" : "#38bdf8";
    const lbls = [T.rise, T.trap, T.suck, T.scroll, T.open, T.seal];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.open, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintRhd.cols = [0.42, 0.28, 0.30];
export const makeRangeHoodHud = () => makeHud("rangeHood", "hood-hud", "🍳", "Hide / show diagram", paintRhd);

// ======================= Blender (v30) =======================
export const BLD_T = 36, BLD_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function blenderState(tc) {
  const ph = stepIdx(BLD_STEPS, tc);
  const rpm = ph === 0 ? lerp(0, 12000, sm(tc / 5.2)) : ph === 1 ? lerp(12000, 18000, sm((tc - 6) / 4.5)) : ph === 2 ? 20000 : ph < 5 ? 25000 : tc < 34.5 ? 25000 : lerp(25000, 0, sm((tc - 34.5) / 1.4));
  const vortex = ph < 3 ? 0.15 * (rpm / 25000) : ph === 3 ? lerp(0.25, 0.75, sm((tc - 18) / 5)) : ph === 4 ? 1 : tc < 34.5 ? 0.95 : lerp(0.95, 0, sm((tc - 34.5) / 1.4));
  const smooth = ph < 3 ? 0.08 : ph === 3 ? lerp(0.08, 0.58, sm((tc - 18) / 5.5)) : ph === 4 ? lerp(0.58, 0.92, sm((tc - 24) / 5.5)) : 0.98;
  return { ph, rpm, vortex, smooth };
}
const BLDL = {
  en: { a: "Blade RPM & vortex", b: "Emulsion fineness", c: "Blending stage", motor: "MOTOR SPIN", spline: "SPLINE DRIVE", seal: "LIP SEAL", shear: "4-BLADE SHEAR", vortex: "VORTEX LOOP", smooth: "SILKY SMOOTH" },
  "zh-TW": { a: "刀片轉速與漩渦深度", b: "顆粒粉碎細緻度", c: "攪拌階段", motor: "馬達加速", spline: "花鍵傳動", seal: "軸封防水", shear: "高速剪切", vortex: "漩渦回吸", smooth: "均質乳化" },
  id: { a: "RPM pisau & pusaran", b: "Kehalusan emulsi", c: "Tahap blender", motor: "MOTOR PUTAR", spline: "KOPLER SPLINE", seal: "SEGEL POROS", shear: "PISAU GESER", vortex: "PUSARAN VORTEX", smooth: "HALUS RATA" },
  ja: { a: "回転数と渦の深さ", b: "粉砕・乳化の細かさ", c: "撹拌ステージ", motor: "モーター始動", spline: "スプライン伝動", seal: "防水軸シール", shear: "4枚刃せん断", vortex: "中央渦循環", smooth: "滑らか完成" },
  fr: { a: "Vitesse lames & vortex", b: "Finesse émulsion", c: "Phase mixage", motor: "MOTEUR 25k", spline: "CANNELURES", seal: "JOINT ÉTANCHE", shear: "CISAILLEMENT", vortex: "VORTEX CENTRAL", smooth: "VELOUTÉ" },
};
function paintBld(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = BLDL[lg] || BLDL.en, S = blenderState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 1 || st === 4, T.a, fs);
  frame(1, st === 2 || st === 3, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#fb923c"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = blenderState(u * BLD_T), x = x0 + u * w, y = lerp(y1, y0, s2.rpm / 25000);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / BLD_T) * w, cy = lerp(y1, y0, S.rpm / 25000);
    g.fillStyle = "#fb923c"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(`${Math.round(S.rpm / 100) * 100} rpm`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#fb923c");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.smooth > 0.8 ? "#3ae07a" : "#a78bfa";
    fit(`${Math.round(S.smooth * 100)}%`, cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(3, w * S.smooth), small ? 9 : 11);
    fit("Tip > 200 km/h", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#3ae07a" : st === 3 ? "#ef4444" : st === 4 ? "#a78bfa" : "#38bdf8";
    const lbls = [T.motor, T.spline, T.seal, T.shear, T.vortex, T.smooth];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.smooth, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintBld.cols = [0.42, 0.28, 0.30];
export const makeBlenderHud = () => makeHud("blender", "blender-hud", "🥤", "Hide / show diagram", paintBld);

// ======================= Manual Coffee Grinder (v30) =======================
export const CGR_T = 36, CGR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function coffeeGrinderState(tc) {
  const ph = stepIdx(CGR_STEPS, tc);
  const gapMm = ph === 0 ? lerp(0.80, 0.40, sm(tc / 5.0)) : 0.40;
  const clicks = Math.round((gapMm / 0.80) * 36);
  const spinning = ph >= 1 && tc < 35.0;
  const fill = ph < 2 ? 0.12 : lerp(0.12, 1.0, sm((tc - 12) / 22));
  return { ph, gapMm, clicks, spinning, fill };
}
const CGRL = {
  en: { a: "Particle size bell curve", b: "Annular burr gap", c: "Grinding stage", dial: "DIAL 0.4 mm", crank: "CRANK SHAFT", feed: "BEAN FEED", shear: "CONICAL CUT", gap: "GAP CALIBRATE", cup: "UNIFORM CUP" },
  "zh-TW": { a: "咖啡粉粒徑均勻分佈", b: "錐刀環形間隙", c: "研磨階段", dial: "旋鈕 0.4 mm", crank: "雙軸承手搖", feed: "漏斗進豆", shear: "粗齒切裂", gap: "環隙定徑", cup: "均勻落粉" },
  id: { a: "Distribusi ukuran bubuk", b: "Celah burr kerucut", c: "Tahap giling", dial: "CELAH 0,4 mm", crank: "ENGKOL POROS", feed: "MASUK BIJI", shear: "POTONG BURR", gap: "KALIBRASI", cup: "BUBUK RATA" },
  ja: { a: "粒度分布（均一性）", b: "臼の環状ギャップ", c: "挽きステージ", dial: "目盛 0.4 mm", crank: "二軸受ハンドル", feed: "豆の投入", shear: "粗歯カット", gap: "環状篩い", cup: "均一な粉" },
  fr: { a: "Courbe granulométrie", b: "Écart annulaire meule", c: "Étape mouture", dial: "RÉGLAGE 0,4 mm", crank: "MANIVELLE", feed: "TRÉMIE GRAINS", shear: "CISAILLEMENT", gap: "CALIBRAGE", cup: "MOUTURE UNIE" },
};
function paintCgr(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CGRL[lg] || CGRL.en, S = coffeeGrinderState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 3 || st === 4, T.a, fs);
  frame(1, st === 0 || st === 1 || st === 2, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    const peakU = 0.25 + (S.gapMm / 0.80) * 0.55;
    const sigma = st >= 4 ? 0.08 : 0.14;
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = x0 + u * w, z = (u - peakU) / sigma, y = lerp(y1, y0, Math.exp(-0.5 * z * z));
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    fit(`Peak ${Math.round(S.gapMm * 1000)} μm · Uniform`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#f59e0b");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = "#38bdf8";
    fit(`${S.gapMm.toFixed(2)} mm`, cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (S.gapMm / 0.80)), small ? 9 : 11);
    fit(`${S.clicks} clicks · Cup ${Math.round(S.fill * 100)}%`, cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#3ae07a" : st === 3 ? "#ef4444" : st === 4 ? "#38bdf8" : "#f59e0b";
    const lbls = [T.dial, T.crank, T.feed, T.shear, T.gap, T.cup];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.cup, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintCgr.cols = [0.42, 0.28, 0.30];
export const makeCoffeeGrinderHud = () => makeHud("coffeeGrinder", "grinder-hud", "☕", "Hide / show diagram", paintCgr);

// ======================= Wing Corkscrew (v31) =======================
export const WCK_T = 36, WCK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function corkscrewState(tc) {
  const ph = stepIdx(WCK_STEPS, tc);
  const back = tc >= 34.8 ? sm((tc - 34.8) / 1.1) : 0;
  const depth = ph === 0 ? 0.08 * sm(tc / 5) : ph === 1 ? lerp(0.08, 0.55, sm((tc - 6) / 5.5)) : ph === 2 ? lerp(0.55, 1.0, sm((tc - 12) / 5.5)) : (1 - back);
  const lift = ph < 3 ? 0 : ph === 3 ? lerp(0, 0.45, sm((tc - 18) / 5.5)) : ph === 4 ? lerp(0.45, 0.92, sm((tc - 24) / 5.5)) : lerp(0.92, 1.0, sm((tc - 30) / 3.5)) * (1 - back);
  const wingDeg = lerp(-70, 58, c01(depth - lift));
  const forceN = ph < 3 ? 0 : ph === 3 ? 85 : ph === 4 ? 140 : 25;
  return { ph, depth, lift, wingDeg, forceN };
}
const WCKL = {
  en: { a: "Cork extraction & wings", b: "Rack & pinion leverage", c: "Stage", seat: "COLLAR SEAT", bite: "WORM BITE", rise: "WINGS RISE", press: "LEVER PRESS", pull: "CORK LIFT", pop: "CLEAN POP!" },
  "zh-TW": { a: "軟木塞位移與雙翼角度", b: "齒條齒輪省力倍率", c: "開瓶階段", seat: "罩框對準", bite: "螺鑽咬入", rise: "雙翼升起", press: "下壓雙翼", pull: "垂直拔塞", pop: "啵！拔出" },
  id: { a: "Tarikan gabus & sayap", b: "Tuas rak & pinion", c: "Tahap", seat: "DUDUKKAN", bite: "ULIR MASUK", rise: "SAYAP NAIK", press: "TEKAN SAYAP", pull: "TARIK GABUS", pop: "POP! TERBUKA" },
  ja: { a: "コルク移動と両翼角度", b: "ラック＆ピニオン倍率", c: "抜栓段階", seat: "枠を固定", bite: "螺旋ねじ込", rise: "両翼が上昇", press: "両翼を圧下", pull: "垂直引き抜", pop: "ポン！抜栓" },
  fr: { a: "Extraction & ailes", b: "Levier crémaillère", c: "Étape", seat: "COLLIER POSÉ", bite: "VRILLE ENTRE", rise: "AILES MONTENT", press: "APPUI AILES", pull: "EXTRACTION", pop: "POP ! OUVERT" },
};
function paintWck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = WCKL[lg] || WCKL.en, S = corkscrewState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 1 || st === 2 || st === 4, T.a, fs);
  frame(1, st === 0 || st === 3, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = corkscrewState(u * WCK_T), x = x0 + u * w, y = lerp(y1, y0, c01(s2.depth - s2.lift));
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = "#3ae07a"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = corkscrewState(u * WCK_T), x = x0 + u * w, y = lerp(y1, y0, s2.lift);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / WCK_T) * w, cy = lerp(y1, y0, st >= 3 ? S.lift : c01(S.depth - S.lift));
    g.fillStyle = st >= 3 ? "#3ae07a" : "#38bdf8"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(`Lift ${Math.round(S.lift * 48)} mm · Wing ${Math.round(S.wingDeg)}°`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", st >= 3 ? "#3ae07a" : "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st >= 3 ? "#fb923c" : "#38bdf8";
    fit(st >= 3 ? `4.5× · ${S.forceN} N` : "4.5× Lever", cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (st >= 3 ? S.lift : S.depth)), small ? 9 : 11);
    fit("Dual rack & pinion", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#3ae07a" : st >= 3 ? "#fb923c" : "#38bdf8";
    const lbls = [T.seat, T.bite, T.rise, T.press, T.pull, T.pop];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.pop, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintWck.cols = [0.42, 0.28, 0.30];
export const makeCorkscrewHud = () => makeHud("wingCorkscrew", "corkscrew-hud", "🍷", "Hide / show diagram", paintWck);

// ======================= Tankless Gas Water Heater (v31) =======================
export const GWH_T = 36, GWH_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function waterHeaterState(tc) {
  const ph = stepIdx(GWH_STEPS, tc);
  const off = tc >= 34.8 ? sm((tc - 34.8) / 1.1) : 0;
  const flow = ph === 0 ? sm(tc / 4.5) : (1 - off);
  const gasOpen = ph < 1 ? 0 : ph === 1 ? sm((tc - 6) / 3.5) : (1 - off);
  const flame = ph < 2 ? 0 : ph === 2 ? sm((tc - 12) / 3.0) : (1 - off);
  const temp = ph < 3 ? lerp(18, 24, flame) : ph === 3 ? lerp(24, 42, sm((tc - 18) / 5.5)) : ph === 4 ? lerp(42, 45, sm((tc - 24) / 4)) : lerp(45, 22, off);
  return { ph, flow, gasOpen, flame, temp };
}
const GWHL = {
  en: { a: "Outlet water temp (°C)", b: "Water→Gas interlock", c: "Safety & exhaust", tap: "TAP OPEN", link: "GAS OPEN", spark: "SPARK IGNITE", coil: "COPPER FIN", hot: "45°C STEADY", safe: "≤85°C GUARD" },
  "zh-TW": { a: "出水溫度變化 (°C)", b: "水壓連動瓦斯閥", c: "安全與排煙", tap: "開啟熱水", link: "水控開氣", spark: "點火燃燒", coil: "銅管換熱", hot: "恆溫 45°C", safe: "85°C 保護" },
  id: { a: "Suhu air keluar (°C)", b: "Interlock air→gas", c: "Keamanan & asap", tap: "KRAN BUKA", link: "GAS BUKA", spark: "PEMANTIK API", coil: "PIPA TEMBAGA", hot: "45°C STABIL", safe: "BATAS 85°C" },
  ja: { a: "出湯温度の推移 (°C)", b: "水圧連動ガス弁", c: "安全・排気", tap: "給水開始", link: "ガス弁開", spark: "スパーク点火", coil: "銅フィン熱交", hot: "45°C 安定", safe: "85°C 安全" },
  fr: { a: "Température eau (°C)", b: "Couplage eau→gaz", c: "Sécurité & conduit", tap: "EAU OUVERTE", link: "GAZ OUVERT", spark: "ALLUMAGE", coil: "SERPENTIN CU", hot: "45°C STABLE", safe: "SÉCURITÉ 85°C" },
};
function paintGwh(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = GWHL[lg] || GWHL.en, S = waterHeaterState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 3 || st === 4, T.a, fs);
  frame(1, st === 0 || st === 1 || st === 2, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#ef4444"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = waterHeaterState(u * GWH_T), x = x0 + u * w, y = lerp(y1, y0, c01((s2.temp - 15) / 35));
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / GWH_T) * w, cy = lerp(y1, y0, c01((S.temp - 15) / 35));
    g.fillStyle = "#ef4444"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(`${S.temp.toFixed(1)} °C · ${(S.flow * 12).toFixed(1)} L/min`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#ef4444");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.flame > 0.3 ? "#fb923c" : S.gasOpen > 0.3 ? "#f59e0b" : "#38bdf8";
    fit(S.flame > 0.3 ? "BURNER ON" : S.gasOpen > 0.3 ? "VALVE OPEN" : "WATER FLOW", cx, small ? 36 : 43, w, small ? 11.5 : 13, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * Math.max(S.flow * 0.4, S.gasOpen)), small ? 9 : 11);
    fit("No water → Gas shut", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 5 ? "#3ae07a" : st >= 2 ? "#ef4444" : "#38bdf8";
    const lbls = [T.tap, T.link, T.spark, T.coil, T.hot, T.safe];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.safe, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintGwh.cols = [0.42, 0.28, 0.30];
export const makeWaterHeaterHud = () => makeHud("gasWaterHeater", "waterheater-hud", "🔥", "Hide / show diagram", paintGwh);

// ======================= Sink P-Trap (v31) =======================
export const PTR_T = 36, PTR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function pTrapState(tc) {
  const ph = stepIdx(PTR_STEPS, tc);
  const flushing = ph === 2 || ph === 3;
  const sealMm = ph === 2 ? 50 + 4 * Math.sin(tc * 7) : ph === 3 ? 52 + 3 * Math.sin(tc * 6) : 50;
  const gasBlocked = true;
  return { ph, flushing, sealMm, gasBlocked };
}
const PTRL = {
  en: { a: "Hydrostatic seal (mm)", b: "Sewer gas barrier", c: "Trap stage", hold: "50mm SEAL", gas: "GAS BLOCKED", drain: "BASIN DRAIN", scour: "SELF-SCOUR", refill: "WEIR REFILL", clean: "SLIP-NUT ACCESS" },
  "zh-TW": { a: "靜水封高度 (mm)", b: "沼氣阻隔狀態", c: "存水彎階段", hold: "50mm 水封", gas: "阻擋臭氣", drain: "水流沖刷", scour: "帶走沉渣", refill: "溢流復位", clean: "活接清潔" },
  id: { a: "Segel air hidrostatik", b: "Penghalang gas got", c: "Tahap P-trap", hold: "SEGEL 50mm", gas: "GAS TERBLOK", drain: "AIR MENGALIR", scour: "BILAS KOTOR", refill: "ISI ULANG", clean: "MUR BUKA" },
  ja: { a: "静水封深さ (mm)", b: "下水ガス遮断", c: "トラップ段階", hold: "50mm 封水", gas: "臭気遮断", drain: "排水流入", scour: "自掃作用", refill: "堰で復位", clean: "分解清掃" },
  fr: { a: "Garde d’eau (mm)", b: "Barrière gaz d’égout", c: "Phase siphon", hold: "GARDE 50mm", gas: "GAZ BLOQUÉ", drain: "ÉCOULEMENT", scour: "AUTO-CURAGE", refill: "NIVEAU REFAIT", clean: "DÉMONTAGE" },
};
function paintPtr(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PTRL[lg] || PTRL.en, S = pTrapState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 4, T.a, fs);
  frame(1, st === 1 || st === 2 || st === 3, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    // Min code line 50mm
    const yCode = lerp(y1, y0, 0.72);
    g.strokeStyle = "#3ae07a88"; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, yCode); g.lineTo(x0 + w, yCode); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = pTrapState(u * PTR_T), x = x0 + u * w, y = lerp(y1, y0, c01(s2.sealMm / 70));
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / PTR_T) * w, cy = lerp(y1, y0, c01(S.sealMm / 70));
    g.fillStyle = "#38bdf8"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(`${S.sealMm.toFixed(0)} mm seal · 100% air-tight`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 1 ? "#f59e0b" : "#3ae07a";
    fit(st === 1 ? "0% GAS PASS" : "SEAL INTACT", cx, small ? 36 : 43, w, small ? 11.5 : 13, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    fit("H₂S / CH₄ blocked", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 1 ? "#f59e0b" : st === 2 || st === 3 ? "#38bdf8" : "#3ae07a";
    const lbls = [T.hold, T.gas, T.drain, T.scour, T.refill, T.clean];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.hold, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintPtr.cols = [0.42, 0.28, 0.30];
export const makePTrapHud = () => makeHud("pTrap", "ptrap-hud", "🚰", "Hide / show diagram", paintPtr);

// ======================= Robot Vacuum (v31) =======================
export const RVAC_T = 36, RVAC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function robotVacuumState(tc) {
  const ph = stepIdx(RVAC_STEPS, tc);
  const scanPct = ph === 0 ? lerp(15, 98, sm(tc / 5.5)) : 100;
  const pa = ph < 2 ? 400 : ph === 2 ? 1200 : ph === 3 ? 2800 : ph === 4 ? 5000 : 4200;
  const binPct = ph < 3 ? 12 : lerp(12, 85, sm((tc - 18) / 16));
  return { ph, scanPct, pa, binPct };
}
const RVACL = {
  en: { a: "Suction (Pa) & LiDAR", b: "Dustbin & HEPA", c: "Autonomy stage", map: "360° LiDAR", drive: "DIFF DRIVE", edge: "SIDE SWEEP", roll: "MAIN BRUSH", suck: "5000 Pa HEPA", safe: "CLIFF GUARD" },
  "zh-TW": { a: "吸力 (Pa) 與雷達建圖", b: "集塵盒與濾網", c: "自動清掃階段", map: "360° 雷達掃圖", drive: "差速避障", edge: "邊刷掃角", roll: "主滾刷揚塵", suck: "5000 Pa 吸塵", safe: "防墜偵測" },
  id: { a: "Hisapan (Pa) & LiDAR", b: "Wadah debu & HEPA", c: "Tahap otonom", map: "PETA LiDAR", drive: "RODA DIFERENSIAL", edge: "SIKAT SAMPING", roll: "SIKAT UTAMA", suck: "HISAP HEPA", safe: "SENSOR TEBING" },
  ja: { a: "吸引力 (Pa)・LiDAR", b: "ダストボックス", c: "自律清掃段階", map: "360° LiDAR", drive: "差動走行", edge: "サイドブラシ", roll: "メインブラシ", suck: "HEPA 吸引", safe: "落下防止IR" },
  fr: { a: "Aspiration (Pa) & LiDAR", b: "Bac & filtre HEPA", c: "Phase autonome", map: "CARTE LiDAR", drive: "ROUES DIFF.", edge: "BROSSE BORD", roll: "BROSSE CENTR.", suck: "5000 Pa HEPA", safe: "ANTI-CHUTE" },
};
function paintRvac(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = RVACL[lg] || RVACL.en, S = robotVacuumState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 4, T.a, fs);
  frame(1, st === 2 || st === 3, T.b, fs);
  frame(2, st === 1 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = robotVacuumState(u * RVAC_T), x = x0 + u * w, y = lerp(y1, y0, s2.pa / 5500);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / RVAC_T) * w, cy = lerp(y1, y0, S.pa / 5500);
    g.fillStyle = "#38bdf8"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(`${S.pa} Pa · Map ${Math.round(S.scanPct)}%`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = "#f59e0b";
    fit(`Bin ${Math.round(S.binPct)}%`, cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (S.binPct / 100)), small ? 9 : 11);
    fit("HEPA 99.9% trap", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#ef4444" : st === 4 ? "#38bdf8" : st === 5 ? "#fb923c" : "#3ae07a";
    const lbls = [T.map, T.drive, T.edge, T.roll, T.suck, T.safe];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.map, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintRvac.cols = [0.42, 0.28, 0.30];
export const makeRobotVacuumHud = () => makeHud("robotVacuum", "robovac-hud", "🤖", "Hide / show diagram", paintRvac);

// ======================= HEPA Air Purifier (v32) =======================
export const PUR_T = 36, PUR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function airPurifierState(tc) {
  const ph = stepIdx(PUR_STEPS, tc);
  const back = tc >= 34.8 ? sm((tc - 34.8) / 1.1) : 0;
  const clean = ph < 2 ? 0.05 * sm(tc / 12) : ph === 2 ? lerp(0.05, 0.45, sm((tc - 12) / 5.5)) : ph === 3 ? lerp(0.45, 0.72, sm((tc - 18) / 5.5)) : ph === 4 ? lerp(0.72, 0.92, sm((tc - 24) / 5.5)) : lerp(0.92, 1.0, sm((tc - 30) / 3.5)) * (1 - back);
  const pm25 = Math.round(lerp(42, 5, clean));
  const rpm = ph === 0 ? 450 : ph === 1 ? 950 : ph === 2 ? 1200 : ph === 3 ? 1350 : ph === 4 ? 1650 : 900;
  const hepaPct = ph < 2 ? 15 : ph === 2 ? Math.round(lerp(15, 99, sm((tc - 12) / 5.5))) : 99.97;
  return { ph, clean, pm25, rpm, hepaPct };
}
const PURL = {
  en: { a: "Room PM2.5 decay (µg/m³)", b: "HEPA + Carbon capture", c: "Stage", scan: "LASER SCAN", pre: "PRE-FILTER", hepa: "HEPA 99.97%", carb: "CARBON VOC", fan: "BLDC FAN", clean: "CLEAN AIR" },
  "zh-TW": { a: "室內 PM2.5 濃度下降 (µg/m³)", b: "HEPA＋活性碳攔截", c: "淨化階段", scan: "雷射偵測", pre: "初濾擋毛髮", hepa: "HEPA 99.97%", carb: "活性碳除臭", fan: "無刷風機", clean: "清新好空氣" },
  id: { a: "Penurunan PM2.5 (µg/m³)", b: "Tangkap HEPA + Karbon", c: "Tahap", scan: "SCAN LASER", pre: "PRA-FILTER", hepa: "HEPA 99,97%", carb: "KARBON BAU", fan: "KIPAS BLDC", clean: "UDARA BERSIH" },
  ja: { a: "室内PM2.5濃度の推移 (µg/m³)", b: "HEPA＋活性炭捕集", c: "清浄段階", scan: "レーザー検知", pre: "プレフィルタ", hepa: "HEPA 99.97%", carb: "活性炭脱臭", fan: "BLDCファン", clean: "清浄空気" },
  fr: { a: "Baisse PM2,5 (µg/m³)", b: "Capture HEPA + Charbon", c: "Étape", scan: "SCAN LASER", pre: "PRÉFILTRE", hepa: "HEPA 99,97%", carb: "CHARBON COV", fan: "TURBINE BLDC", clean: "AIR PURIFIÉ" },
};
function paintPur(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PURL[lg] || PURL.en, S = airPurifierState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 5, T.a, fs);
  frame(1, st === 1 || st === 2 || st === 3, T.b, fs);
  frame(2, st === 4 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = airPurifierState(u * PUR_T), x = x0 + u * w, y = lerp(y1, y0, s2.pm25 / 48);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / PUR_T) * w, cy = lerp(y1, y0, S.pm25 / 48);
    const dotCol = S.pm25 > 25 ? "#ef4444" : S.pm25 > 12 ? "#f59e0b" : "#3ae07a";
    g.fillStyle = dotCol; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit("PM2.5 " + S.pm25 + " µg/m³ · " + S.rpm + " rpm", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", dotCol);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st >= 3 ? "#3ae07a" : "#38bdf8";
    fit(S.hepaPct + "%", cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (S.hepaPct / 100)), small ? 9 : 11);
    fit("0.3 µm + VOC trap", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#ef4444" : st === 5 ? "#3ae07a" : st === 3 ? "#a78bfa" : "#38bdf8";
    const lbls = [T.scan, T.pre, T.hepa, T.carb, T.fan, T.clean];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.scan, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintPur.cols = [0.42, 0.28, 0.30];
export const makeAirPurifierHud = () => makeHud("airPurifier", "purifier-hud", "🌬️", "Hide / show diagram", paintPur);

// ======================= Steam Iron (v32) =======================
export const IRN_T = 36, IRN_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function steamIronState(tc) {
  const ph = stepIdx(IRN_STEPS, tc);
  const back = tc >= 34.8 ? sm((tc - 34.8) / 1.1) : 0;
  const temp = ph === 0 ? lerp(35, 130, sm(tc / 5.5)) : ph === 1 ? lerp(130, 200, sm((tc - 6) / 5.5)) : ph < 5 ? 200 : lerp(200, 192 + 8 * Math.cos((tc - 30) * 2.2), 1 - back);
  const steamG = ph < 3 ? 0 : ph === 3 ? Math.round(lerp(0, 38, sm((tc - 18) / 5.5))) : ph === 4 ? 45 : Math.round(18 * (1 - back));
  const tankPct = ph < 2 ? 95 : lerp(95, 62, sm((tc - 12) / 22)) * (1 - back) + 95 * back;
  const contactClosed = ph < 5 ? 1 : Math.sin((tc - 30) * 2.2) > 0 ? 1 : 0;
  return { ph, temp, steamG, tankPct, contactClosed };
}
const IRNL = {
  en: { a: "Soleplate temp (°C)", b: "Steam plume & tank", c: "Stage", dial: "DIAL & HEAT", plate: "200°C PLATE", drip: "DRIP VALVE", flash: "FLASH BOIL", plume: "STEAM PLUME", ctrl: "BIMETAL CTL" },
  "zh-TW": { a: "底板溫度變化 (°C)", b: "蒸氣量與水箱", c: "熨燙階段", dial: "調溫預熱", plate: "200°C 均熱", drip: "針閥滴水", flash: "迷宮汽化", plume: "噴氣除皺", ctrl: "雙金屬控溫" },
  id: { a: "Suhu tapak (°C)", b: "Semburan uap & tangki", c: "Tahap", dial: "ATUR SUHU", plate: "TAPAK 200°C", drip: "KATUP TETES", flash: "UAP KILAT", plume: "SEMBUR UAP", ctrl: "BIMETAL" },
  ja: { a: "かけ面温度 (°C)", b: "スチーム量とタンク", c: "動作段階", dial: "温度設定", plate: "200°C到達", drip: "滴下バルブ", flash: "瞬間気化", plume: "スチーム噴射", ctrl: "バイメタル" },
  fr: { a: "Température semelle (°C)", b: "Vapeur & réservoir", c: "Étape", dial: "PRÉCHAUFFE", plate: "SEMELLE 200°C", drip: "GOUTTE-À-GOUTTE", flash: "VAPORISATION", plume: "JET VAPEUR", ctrl: "BIMÉTAL" },
};
function paintIrn(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = IRNL[lg] || IRNL.en, S = steamIronState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 1 || st === 5, T.a, fs);
  frame(1, st === 2 || st === 3 || st === 4, T.b, fs);
  frame(2, st === 4 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#fb923c"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = steamIronState(u * IRN_T), x = x0 + u * w, y = lerp(y1, y0, s2.temp / 225);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / IRN_T) * w, cy = lerp(y1, y0, S.temp / 225);
    g.fillStyle = "#ef4444"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(Math.round(S.temp) + "°C · " + (S.contactClosed ? "Heater ON" : "Bimetal OFF"), x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", S.contactClosed ? "#fb923c" : "#f59e0b");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = "#38bdf8";
    fit(S.steamG + " g/min", cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (S.steamG / 50)), small ? 9 : 11);
    fit("Tank " + Math.round(S.tankPct) + "% · 1600× exp", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st <= 1 ? "#ef4444" : st === 5 ? "#f59e0b" : "#38bdf8";
    const lbls = [T.dial, T.plate, T.drip, T.flash, T.plume, T.ctrl];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.dial, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintIrn.cols = [0.42, 0.28, 0.30];
export const makeSteamIronHud = () => makeHud("steamIron", "iron-hud", "👔", "Hide / show diagram", paintIrn);

// ======================= Sonic Electric Toothbrush (v32) =======================
export const TBR_T = 36, TBR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function electricToothbrushState(tc) {
  const ph = stepIdx(TBR_STEPS, tc);
  const amp = ph === 0 ? 0 : ph === 1 ? 0.25 * sm((tc - 6) / 5) : ph === 2 ? lerp(0.25, 0.72, sm((tc - 12) / 5)) : ph >= 3 ? 1.0 : 0;
  const strokes = Math.round(amp * 31000);
  const freqHz = Math.round(amp * 260);
  const battPct = ph === 0 ? Math.round(lerp(68, 100, sm(tc / 5.5))) : 100;
  return { ph, amp, strokes, freqHz, battPct };
}
const TBRL = {
  en: { a: "260 Hz sonic oscillation", b: "Qi charge / stroke rate", c: "Stage", qi: "QI CHARGE", pcb: "260Hz PCB", mag: "N⇄S COILS", res: "31k RESONATE", sweep: "BRISTLE SWEEP", fluid: "SONIC FLUID" },
  "zh-TW": { a: "260 Hz 聲波共振波形", b: "無線充電／震動頻率", c: "刷牙階段", qi: "無線充電", pcb: "260Hz 驅動", mag: "N⇄S 磁力", res: "3.1萬次共振", sweep: "刷毛掃齒面", fluid: "微氣泡潔牙" },
  id: { a: "Osilasi sonik 260 Hz", b: "Daya Qi / getaran", c: "Tahap", qi: "CAS QI", pcb: "PCB 260Hz", mag: "KUTUB N⇄S", res: "RESONANSI 31k", sweep: "SAPU BULU", fluid: "GELEMBUNG" },
  ja: { a: "260 Hz 音波振動波形", b: "無接点充電／振動数", c: "動作段階", qi: "Qi無接点充電", pcb: "260Hz基板", mag: "N⇄S電磁石", res: "3.1万回共振", sweep: "毛先スイープ", fluid: "音波水流" },
  fr: { a: "Oscillation sonique 260 Hz", b: "Charge Qi / cadence", c: "Étape", qi: "CHARGE QI", pcb: "CARTE 260Hz", mag: "BOBINES N⇄S", res: "RÉSONANCE 31k", sweep: "BROSSAGE", fluid: "FLUIDE SONIQUE" },
};
function paintTbr(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TBRL[lg] || TBRL.en, S = electricToothbrushState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 2 || st === 3 || st === 4, T.a, fs);
  frame(1, st === 0 || st === 1 || st === 5, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22), mid = (y0 + y1) / 2;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, mid); g.lineTo(x0 + w, mid); g.stroke();
    const col = st === 0 ? "#6ac0ff" : st === 5 ? "#3ae07a" : "#38bdf8";
    g.strokeStyle = col; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, x = x0 + u * w;
      const env = Math.max(0.08, S.amp);
      const y = mid - Math.sin(u * TAU * 4.5 + tc * 5) * env * ((y1 - y0) * 0.42);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    fit(S.freqHz + " Hz · " + S.strokes.toLocaleString() + "/min", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", col);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const isQi = st === 0;
    const col = isQi ? "#3ae07a" : "#38bdf8";
    const pct = isQi ? S.battPct : Math.round(S.amp * 100);
    fit(isQi ? "Qi " + S.battPct + "%" : pct + "% Sonic", cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (pct / 100)), small ? 9 : 11);
    fit(isQi ? "Sealed IPX7 5W" : "Micro-bubble flush", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#3ae07a" : st === 1 || st === 2 ? "#fb923c" : "#38bdf8";
    const lbls = [T.qi, T.pcb, T.mag, T.res, T.sweep, T.fluid];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.qi, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintTbr.cols = [0.42, 0.28, 0.30];
export const makeElectricToothbrushHud = () => makeHud("electricToothbrush", "toothbrush-hud", "🪥", "Hide / show diagram", paintTbr);

// ======================= Foil Electric Shaver (v32) =======================
export const SHV_T = 36, SHV_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function electricShaverState(tc) {
  const ph = stepIdx(SHV_STEPS, tc);
  const back = tc >= 34.8 ? sm((tc - 34.8) / 1.1) : 0;
  const speed = ph === 0 ? 0.25 * sm(tc / 5) : ph === 1 ? lerp(0.25, 1.0, sm((tc - 6) / 4.5)) : ph < 5 ? 1.0 : lerp(1.0, 0.3, sm((tc - 30) / 5));
  const cpm = Math.round(speed * 13000);
  const hairMm = ph < 3 ? 1.2 : ph === 3 ? lerp(1.2, 1.15, sm((tc - 18) / 5)) : ph === 4 ? lerp(1.15, 0.08, sm((tc - 24) / 5)) : lerp(0.08, 1.2, back);
  const trimPct = Math.round(c01((1.2 - hairMm) / 1.12) * 100);
  return { ph, speed, cpm, hairMm, trimPct };
}
const SHVL = {
  en: { a: "Linear cutter stroke (cpm)", b: "Stubble trim & foil guard", c: "Stage", pwr: "BATTERY/PCB", mot: "LINEAR 13k", foil: "0.05mm FOIL", enter: "STUBBLE IN", cut: "SCISSOR CUT", smooth: "SMOOTH SKIN" },
  "zh-TW": { a: "線性馬達往復波形 (次/分)", b: "鬍渣修剪與刀網護膚", c: "刮鬍階段", pwr: "電池與控制", mot: "1.3萬次往復", foil: "0.05mm 刀網", enter: "鬍渣進孔", cut: "剪刀式切斷", smooth: "滑順不傷膚" },
  id: { a: "Gerak pisau linear (cpm)", b: "Cukur janggut & pelindung", c: "Tahap", pwr: "BATERAI/PCB", mot: "LINEAR 13k", foil: "FOIL 0,05mm", enter: "RAMBUT MASUK", cut: "POTONG BERSIH", smooth: "KULIT HALUS" },
  ja: { a: "リニア往復波形 (回/分)", b: "ヒゲ剃り進捗と外刃保護", c: "動作段階", pwr: "電池＆制御", mot: "1.3万回往復", foil: "0.05mm外刃", enter: "ヒゲ導入", cut: "ハサミ切断", smooth: "深剃り完了" },
  fr: { a: "Course linéaire (cpm)", b: "Coupe & grille protectrice", c: "Étape", pwr: "BATTERIE/PCB", mot: "LINÉAIRE 13k", foil: "GRILLE 0,05mm", enter: "POILS ENTRENT", cut: "CISAILLEMENT", smooth: "PEAU DOUCE" },
};
function paintShv(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SHVL[lg] || SHVL.en, S = electricShaverState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 1 || st === 4, T.a, fs);
  frame(1, st === 2 || st === 3 || st === 5, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22), mid = (y0 + y1) / 2;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, mid); g.lineTo(x0 + w, mid); g.stroke();
    g.strokeStyle = "#fb923c"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, x = x0 + u * w;
      const y = mid - Math.sin(u * TAU * 4 + tc * 6) * Math.max(0.1, S.speed) * ((y1 - y0) * 0.42);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    fit(S.cpm.toLocaleString() + " /min · Foil 0.05 mm", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#fb923c");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st >= 4 ? "#3ae07a" : "#38bdf8";
    fit(S.hairMm.toFixed(2) + " mm", cx, small ? 36 : 43, w, small ? 12 : 14, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (S.trimPct / 100)), small ? 9 : 11);
    fit("Trim " + S.trimPct + "% · Skin Safe ✓", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st <= 1 ? "#fb923c" : st === 2 || st === 3 ? "#38bdf8" : "#3ae07a";
    const lbls = [T.pwr, T.mot, T.foil, T.enter, T.cut, T.smooth];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.pwr, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintShv.cols = [0.42, 0.28, 0.30];
export const makeElectricShaverHud = () => makeHud("electricShaver", "shaver-hud", "🪒", "Hide / show diagram", paintShv);

// ======================= Trigger Spray Bottle (v33) =======================
export const SPR_T = 36, SPR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function sprayBottleState(tc) {
  const ph = stepIdx(SPR_STEPS, tc);
  const press = ph === 0 ? sm(tc / 5.5) * 0.65 : ph === 1 ? lerp(0.65, 0.85, sm((tc - 6) / 5)) : ph === 2 ? lerp(0.85, 0.96, sm((tc - 12) / 5)) : ph === 3 ? 1.0 : ph === 4 ? lerp(1.0, 0.15, sm((tc - 24) / 5.5)) : lerp(0.15, 0.0, sm((tc - 30) / 5));
  const bar = ph === 0 ? lerp(0, 1.4, sm(tc / 5.5)) : ph === 1 ? lerp(1.4, 2.8, sm((tc - 6) / 5)) : ph === 2 ? lerp(2.8, 3.6, sm((tc - 12) / 5)) : ph === 3 ? 3.8 : ph === 4 ? lerp(3.8, -0.55, sm((tc - 24) / 5.5)) : lerp(-0.55, 0, sm((tc - 30) / 5.5));
  const disOpen = ph === 2 || ph === 3 ? 1 : 0;
  const inOpen = ph === 4 || ph === 5 ? 1 : 0;
  const mist = ph === 3 ? 1 : ph === 2 ? 0.35 : 0;
  return { ph, press, bar, disOpen, inOpen, mist };
}
const SPRL = {
  en: { a: "Cylinder pressure (bar)", b: "Dual check-ball valves", c: "Stage", sq: "PULL TRIGGER", seal: "INTAKE SEAL", out: "OUTLET OPEN", mist: "ATOMIZE MIST", vac: "SPRING VAC", prime: "PRIME REFILL" },
  "zh-TW": { a: "泵室正負壓曲線 (bar)", b: "雙球單向閥開閉", c: "噴霧階段", sq: "扣壓板機", seal: "底球封死", out: "上球頂開", mist: "旋流霧化", vac: "彈簧抽真空", prime: "吸管補液" },
  id: { a: "Tekanan silinder (bar)", b: "Katup bola ganda", c: "Tahap", sq: "TEKAN TUAS", seal: "MASUK TUTUP", out: "KELUAR BUKA", mist: "KABUT HALUS", vac: "VAKUM PEGAS", prime: "ISI ULANG" },
  ja: { a: "ポンプ室内圧力 (bar)", b: "上下ボール逆止弁", c: "噴霧段階", sq: "トリガー圧縮", seal: "下弁密閉", out: "上弁開放", mist: "旋回霧化", vac: "バネ負圧", prime: "吸上げ補充" },
  fr: { a: "Pression cylindre (bar)", b: "Clapets à billes", c: "Étape", sq: "GÂCHETTE", seal: "ENTRÉE CLOSE", out: "SORTIE OUVERTE", mist: "ATOMISATION", vac: "VIDE RESSORT", prime: "AMORÇAGE" },
};
function paintSpr(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SPRL[lg] || SPRL.en, S = sprayBottleState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 3 || st === 4, T.a, fs);
  frame(1, st === 1 || st === 2 || st === 5, T.b, fs);
  frame(2, st === 3 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    const yZero = lerp(y1, y0, 0.8 / 4.8);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yZero); g.lineTo(x0 + w, yZero); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = sprayBottleState(u * SPR_T), x = x0 + u * w, y = lerp(y1, y0, (s2.bar + 0.8) / 4.8);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / SPR_T) * w, cy = lerp(y1, y0, (S.bar + 0.8) / 4.8);
    const col = S.bar < 0 ? "#a78bfa" : "#38bdf8";
    g.fillStyle = col; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit((S.bar >= 0 ? "+" : "") + S.bar.toFixed(1) + " bar · " + (S.mist > 0.5 ? "Swirl Mist" : S.bar < 0 ? "Vacuum" : "Pump"), x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", col);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const topCol = S.disOpen ? "#3ae07a" : "#64748b";
    const botCol = S.inOpen ? "#3ae07a" : "#64748b";
    fit("Out: " + (S.disOpen ? "OPEN" : "SEAL"), cx, small ? 35 : 41, w, small ? 10 : 11.5, true, "center", topCol);
    fit("In: " + (S.inOpen ? "OPEN" : "SEAL"), cx, small ? 52 : 61, w, small ? 10 : 11.5, true, "center", botCol);
    fit("1-way ball valves", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 3 ? "#38bdf8" : st >= 4 ? "#a78bfa" : st === 1 ? "#ef4444" : "#3ae07a";
    const lbls = [T.sq, T.seal, T.out, T.mist, T.vac, T.prime];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.sq, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintSpr.cols = [0.42, 0.28, 0.30];
export const makeSprayBottleHud = () => makeHud("sprayBottle", "spray-hud", "🧴", "Hide / show diagram", paintSpr);

// ======================= Mechanical Pencil (v33) =======================
export const PEN2_T = 36, PEN2_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function mechanicalPencilState(tc) {
  const ph = stepIdx(PEN2_STEPS, tc);
  const stroke = ph === 0 ? lerp(0, 0.45, sm(tc / 5.5)) : ph === 1 ? lerp(0.45, 0.72, sm((tc - 6) / 5.5)) : ph === 2 ? lerp(0.72, 1.0, sm((tc - 12) / 5.5)) : ph === 3 ? 1.0 : ph === 4 ? lerp(1.0, 0.22, sm((tc - 24) / 5.5)) : lerp(0.22, 0.0, sm((tc - 30) / 5));
  const jawsOpen = ph === 2 ? sm((tc - 12) / 4.5) : ph === 3 ? 1.0 : ph === 4 ? lerp(1.0, 0.25, sm((tc - 24) / 5.5)) : 0;
  const leadMm = ph === 0 ? lerp(0, 0.3, sm(tc / 5.5)) : ph === 1 ? lerp(0.3, 0.7, sm((tc - 6) / 5.5)) : 0.7;
  return { ph, stroke, jawsOpen, leadMm };
}
const PEN2L = {
  en: { a: "Chuck stroke & lead advance", b: "3-jaw chuck & retainer", c: "Stage", clk: "THUMB CLICK", clmp: "COLLET CLAMP", open: "JAWS OPEN", hold: "RUBBER HOLD", back: "SPRING BACK", lock: "WRITE LOCK" },
  "zh-TW": { a: "夾頭行程與出芯位移", b: "三爪夾頭與橡膠套", c: "出芯階段", clk: "按壓筆帽", clmp: "束環夾緊", open: "三爪張開", hold: "橡膠套拉住", back: "彈簧拉回", lock: "鎖死書寫" },
  id: { a: "Langkah chuck & isi pensil", b: "Rahang 3 & penahan", c: "Tahap", clk: "TEKAN TUTUP", clmp: "JEPIT CINCIN", open: "RAHANG BUKA", hold: "TAHAN KARET", back: "PEGAS BALIK", lock: "KUNCI TULIS" },
  ja: { a: "チャック移動と芯送り", b: "3爪チャック＆ゴム保持", c: "繰出段階", clk: "ノック押下", clmp: "リング締付", open: "チャック開放", hold: "ゴム芯保持", back: "バネ復帰", lock: "筆記ロック" },
  fr: { a: "Course mandrin & mine", b: "Mors & bague caoutchouc", c: "Étape", clk: "CLIC POUCE", clmp: "BAGUE SERRE", open: "MORS OUVERTS", hold: "MAINTIEN", back: "RETOUR RESSORT", lock: "VERROU ÉCRIT." },
};
function paintPen2(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PEN2L[lg] || PEN2L.en, S = mechanicalPencilState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 0 || st === 1 || st === 4, T.a, fs);
  frame(1, st === 2 || st === 3 || st === 5, T.b, fs);
  frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = mechanicalPencilState(u * PEN2_T), x = x0 + u * w, y = lerp(y1, y0, s2.stroke);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = "#3ae07a"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = mechanicalPencilState(u * PEN2_T), x = x0 + u * w, y = lerp(y1, y0, s2.leadMm / 0.85);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / PEN2_T) * w, cy = lerp(y1, y0, S.stroke);
    g.fillStyle = "#38bdf8"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit("Lead +" + S.leadMm.toFixed(1) + " mm / click", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#3ae07a");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const isOpen = S.jawsOpen > 0.35;
    const col = isOpen ? "#f59e0b" : "#38bdf8";
    fit(isOpen ? "JAWS OPEN" : "CLAMPED", cx, small ? 36 : 43, w, small ? 11 : 13, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (isOpen ? S.jawsOpen : 1 - S.jawsOpen)), small ? 9 : 11);
    fit("Retainer: HOLD ✓", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st <= 1 ? "#38bdf8" : st === 2 || st === 3 ? "#f59e0b" : "#3ae07a";
    const lbls = [T.clk, T.clmp, T.open, T.hold, T.back, T.lock];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.clk, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintPen2.cols = [0.42, 0.28, 0.30];
export const makeMechanicalPencilHud = () => makeHud("mechanicalPencil", "pencil-hud", "✏️", "Hide / show diagram", paintPen2);

// ======================= Piezo Gas Lighter (v33) =======================
export const PZO_T = 36, PZO_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function piezoLighterState(tc) {
  const ph = stepIdx(PZO_STEPS, tc);
  const press = ph === 0 ? lerp(0, 0.55, sm(tc / 5.5)) : ph === 1 ? lerp(0.55, 0.95, sm((tc - 6) / 5.5)) : ph < 5 ? 1.0 : lerp(1.0, 0.0, sm((tc - 30) / 4.5));
  const kv = ph === 3 ? 12.0 * Math.exp(-Math.pow((tc - 20.5) / 1.4, 2)) : ph === 2 && tc > 16.5 ? lerp(0, 4.5, (tc - 16.5) / 1.5) : 0;
  const flameK = ph === 3 && tc > 20.5 ? sm((tc - 20.5) / 2.2) : ph === 4 ? 1.0 : ph === 5 ? lerp(1.0, 0.0, sm((tc - 30) / 3.0)) : 0;
  return { ph, press, kv, flameK };
}
const PZOL = {
  en: { a: "Piezo voltage (kV) & flame", b: "Striker & butane valve", c: "Stage", vlv: "VALVE OPEN", cock: "COCK HAMMER", hit: "STRIKE PZT", spk: "12 kV SPARK", burn: "AIR+GAS BURN", shut: "VALVE SHUT" },
  "zh-TW": { a: "壓電高壓脈衝 (kV) 與火焰", b: "撞錘儲能與丁烷閥", c: "點火階段", vlv: "開啟瓦斯閥", cock: "壓縮撞錘簧", hit: "猛擊壓電晶", spk: "12 kV 跳火", burn: "藍焰燃燒", shut: "鬆手關閥" },
  id: { a: "Tegangan piezo (kV) & api", b: "Pemukul & katup butana", c: "Tahap", vlv: "BUKA GAS", cock: "KOKANG PEGAS", hit: "PUKUL KRISTAL", spk: "PERCIK 12 kV", burn: "API MENYALA", shut: "TUTUP KATUP" },
  ja: { a: "圧電高電圧 (kV) と炎", b: "ハンマー蓄勢＆ガス弁", c: "点火段階", vlv: "ガス弁開放", cock: "バネ圧縮", hit: "素子打撃", spk: "12 kV 火花", burn: "混合燃焼", shut: "ガス遮断" },
  fr: { a: "Tension piézo (kV) & flamme", b: "Percuteur & vanne butane", c: "Étape", vlv: "VANNE OUVERTE", cock: "ARMEMENT", hit: "CHOC CRISTAL", spk: "ARC 12 kV", burn: "FLAMME BLEUE", shut: "EXTINCTION" },
};
function paintPzo(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PZOL[lg] || PZOL.en, S = piezoLighterState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 2 || st === 3 || st === 4, T.a, fs);
  frame(1, st === 0 || st === 1 || st === 5, T.b, fs);
  frame(2, st === 3 || st === 4, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, s2 = piezoLighterState(u * PZO_T), x = x0 + u * w, y = lerp(y1, y0, s2.kv / 13.5);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = "#fb923c"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, s2 = piezoLighterState(u * PZO_T), x = x0 + u * w, y = lerp(y1, y0, s2.flameK * 0.72);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / PZO_T) * w, cy = lerp(y1, y0, st === 3 ? S.kv / 13.5 : S.flameK * 0.72);
    const col = st === 3 ? "#38bdf8" : "#fb923c";
    g.fillStyle = col; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(S.kv > 0.5 ? S.kv.toFixed(1) + " kV Spark!" : S.flameK > 0.2 ? "Flame ON · Butane" : "0 kV · Standby", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", col);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 3 ? "#38bdf8" : st === 4 ? "#fb923c" : "#3ae07a";
    const pct = Math.round(S.press * 100);
    fit("Gas " + (S.press > 0.15 ? "OPEN" : "SHUT"), cx, small ? 36 : 43, w, small ? 11.5 : 13, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (pct / 100)), small ? 9 : 11);
    fit("Zero-battery PZT", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 3 ? "#38bdf8" : st === 4 ? "#ef4444" : st <= 2 ? "#f59e0b" : "#64748b";
    const lbls = [T.vlv, T.cock, T.hit, T.spk, T.burn, T.shut];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.vlv, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintPzo.cols = [0.42, 0.28, 0.30];
export const makePiezoLighterHud = () => makeHud("piezoLighter", "piezo-hud", "🔥", "Hide / show diagram", paintPzo);

// ======================= Mechanical Keyboard Switch (v33) =======================
export const KSW_T = 36, KSW_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function mechKeySwitchState(tc) {
  const ph = stepIdx(KSW_STEPS, tc);
  const mm = ph === 0 ? lerp(0, 1.3, sm(tc / 5.5)) : ph === 1 ? lerp(1.3, 1.85, sm((tc - 6) / 5.5)) : ph === 2 ? lerp(1.85, 2.2, sm((tc - 12) / 5)) : ph === 3 ? lerp(2.2, 3.2, sm((tc - 18) / 5)) : ph === 4 ? lerp(3.2, 4.0, sm((tc - 24) / 4.5)) : lerp(4.0, 0.0, sm((tc - 30) / 5.0));
  // Tactile blue-switch force curve (gf): rises to ~60gf bump around 1.8mm, drops after snap, rises to ~65gf at 4.0mm bottom
  const bump = 22 * Math.exp(-Math.pow((mm - 1.75) / 0.38, 2));
  const gf = Math.round(28 + mm * 8.5 + bump);
  const actuated = mm >= 2.0 ? 1 : 0;
  return { ph, mm, gf, actuated };
}
const KSWL = {
  en: { a: "Tactile force curve (gf)", b: "Travel & gold contact", c: "Stage", prs: "KEY PRESS", bmp: "60gf BUMP", clk: "CLICK SNAP", act: "2.0mm ACT", deb: "DEBOUNCE", up: "SPRING UP" },
  "zh-TW": { a: "青軸手感壓力曲線 (gf)", b: "行程與鍍金觸點", c: "按鍵階段", prs: "下壓鍵帽", bmp: "段落阻力", clk: "喀嚓越點", act: "2.0mm 觸發", deb: "消抖送訊號", up: "彈簧回彈" },
  id: { a: "Kurva gaya taktil (gf)", b: "Jarak & kontak emas", c: "Tahap", prs: "TEKAN TOMBOL", bmp: "TONJOLAN 60gf", clk: "KLIK NYARING", act: "AKTIF 2,0mm", deb: "DEBOUNCE", up: "PEGAS NAIK" },
  ja: { a: "青軸タクタイル荷重 (gf)", b: "ストロークと金接点", c: "打鍵段階", prs: "キー押下", bmp: "60gf段落感", clk: "クリック音", act: "2.0mm作動", deb: "チャタ防止", up: "バネ復帰" },
  fr: { a: "Courbe de force (gf)", b: "Course & contact or", c: "Étape", prs: "PRESSION", bmp: "BOSSE 60gf", clk: "CLIC NET", act: "ACTIF 2,0mm", deb: "ANTI-REBOND", up: "RETOUR" },
};
function paintKsw(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = KSWL[lg] || KSWL.en, S = mechKeySwitchState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st === 1 || st === 2 || st === 4, T.a, fs);
  frame(1, st === 0 || st === 3 || st === 5, T.b, fs);
  frame(2, st === 3 || st === 4, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 22 : 26, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.stroke();
    // Draw actuation 2.0mm vertical guide
    const xAct = x0 + 0.5 * w;
    g.strokeStyle = "#3ae07a55"; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(xAct, y0); g.lineTo(xAct, y1); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const m2 = (i / 40) * 4.0, b2 = 22 * Math.exp(-Math.pow((m2 - 1.75) / 0.38, 2)), f2 = 28 + m2 * 8.5 + b2;
      const x = x0 + (m2 / 4.0) * w, y = lerp(y1, y0, (f2 - 20) / 55);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (S.mm / 4.0) * w, cy = lerp(y1, y0, (S.gf - 20) / 55);
    const col = S.actuated ? "#3ae07a" : "#f59e0b";
    g.fillStyle = col; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(S.mm.toFixed(1) + " mm · " + S.gf + " gf", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", col);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.actuated ? "#3ae07a" : "#38bdf8";
    fit(S.actuated ? "CLOSED ✓" : "OPEN", cx, small ? 36 : 43, w, small ? 11.5 : 13, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * (S.mm / 4.0)), small ? 9 : 11);
    fit("Act 2.0 mm · 5 ms deb.", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 1 || st === 2 ? "#f59e0b" : st === 3 || st === 4 ? "#3ae07a" : "#38bdf8";
    const lbls = [T.prs, T.bmp, T.clk, T.act, T.deb, T.up];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.prs, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintKsw.cols = [0.42, 0.28, 0.30];
export const makeMechKeySwitchHud = () => makeHud("mechKeySwitch", "keyswitch-hud", "⌨️", "Hide / show diagram", paintKsw);

// ======================= Mouse Scroll Wheel & Microswitch (v34) =======================
export const MOU_T = 36, MOU_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function mouseEncoderState(tc) {
  const ph = stepIdx(MOU_STEPS, tc);
  const scrolling = ph < 3;
  const spinSpeed = ph === 0 ? lerp(0.3, 1.0, sm(tc / 4)) : ph === 1 ? 1.0 : ph === 2 ? 1.0 : 0;
  const wheelAngle = scrolling ? tc * 2.2 : 18 * 2.2;
  const chA = scrolling && Math.sin(wheelAngle * 12) > 0 ? 1 : 0;
  const chB = scrolling && Math.sin(wheelAngle * 12 - Math.PI / 2) > 0 ? 1 : 0;
  const press = ph === 3 ? sm((tc - 18) / 4.5) * 0.65 : ph === 4 ? lerp(0.65, 1.0, sm((tc - 24) / 1.8)) : ph === 5 ? lerp(1.0, 0.0, sm((tc - 30) / 3.5)) : 0;
  const snapped = ph === 4 || (ph === 5 && tc < 31.2);
  const gf = Math.round(press * 70);
  return { ph, scrolling, spinSpeed, wheelAngle, chA, chB, press, snapped, gf };
}
const MOUL = {
  en: { a: "Quadrature IR pulses (A / B)", b: "Microswitch leaf", c: "Stage", scr: "WHEEL TURN", ir: "IR SLOT CHOP", qd: "90° QUADRATURE", prs: "PLUNGER PUSH", snp: "SNAP CLICK!", rel: "LEAF REBOUND" },
  "zh-TW": { a: "紅外線正交雙脈衝 (A / B)", b: "微動開關彈片", c: "運作階段", scr: "轉動滾輪軸", ir: "光柵遮斷紅外", qd: "90° 正交判向", prs: "下壓微動柱塞", snp: "翻越瞬斷喀嚓", rel: "鬆手彈片復位" },
  id: { a: "Pulsa IR kuadratur (A / B)", b: "Pegas mikrosakelar", c: "Tahap", scr: "PUTAR RODA", ir: "POTONG SINAR IR", qd: "KUADRATUR 90°", prs: "TEKAN PLUNYER", snp: "KLIK CEPAT!", rel: "PEGAS BALIK" },
  ja: { a: "赤外線直交パルス (A / B)", b: "マイクロスイッチ", c: "作動段階", scr: "ホイール回転", ir: "スリット遮光", qd: "90° 位相差判別", prs: "プランジャ押下", snp: "スナップ反転", rel: "板バネ復帰" },
  fr: { a: "Impulsions IR quadrature (A/B)", b: "Lame micro-rupteur", c: "Étape", scr: "ROTATION ROUE", ir: "HACHAGE IR", qd: "QUADRATURE 90°", prs: "POUSSOIR BAS", snp: "CLIC BRUSQUE !", rel: "RETOUR LAME" },
};
function paintMou(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MOUL[lg] || MOUL.en, S = mouseEncoderState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st <= 2, T.a, fs);
  frame(1, st >= 3, T.b, fs);
  frame(2, true, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 28 : 34, y1 = H - (small ? 18 : 22);
    const mid = (y0 + y1) / 2, hA = (mid - y0) * 0.72, hB = (y1 - mid) * 0.72;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, mid); g.lineTo(x0 + w, mid); g.stroke();
    const phaseShift = S.scrolling ? tc * 3.5 : 18 * 3.5;
    g.strokeStyle = "#ff3a6a"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, x = x0 + u * w, hi = Math.sin(u * TAU * 3 + phaseShift) > 0 ? 1 : 0;
      const y = mid - 2 - (hi ? hA : 2);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, x = x0 + u * w, hi = Math.sin(u * TAU * 3 + phaseShift - Math.PI / 2) > 0 ? 1 : 0;
      const y = y1 - 1 - (hi ? hB : 2);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    fit("A:" + S.chA + "  B:" + S.chB + "  (90° phase)", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", S.scrolling ? "#ff3a6a" : C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.snapped ? "#3ae07a" : S.press > 0.1 ? "#f59e0b" : "#38bdf8";
    fit(S.snapped ? "CLICK! NO" : "REST NC", cx, small ? 36 : 43, w, small ? 11 : 13, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * S.press), small ? 9 : 11);
    fit("Force: " + S.gf + " gf", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st <= 2 ? "#ff3a6a" : st === 4 ? "#3ae07a" : "#38bdf8";
    const lbls = [T.scr, T.ir, T.qd, T.prs, T.snp, T.rel];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.scr, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintMou.cols = [0.42, 0.28, 0.30];
export const makeMouseEncoderHud = () => makeHud("mouseEncoder", "mouse-hud", "🖱️", "Hide / show diagram", paintMou);

// ======================= Ball-Bearing Drawer Slide (v34) =======================
export const DRW_T = 36, DRW_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function drawerSlideState(tc) {
  const ph = stepIdx(DRW_STEPS, tc);
  const ext = ph === 0 ? lerp(0, 0.08, sm(tc / 5.5))
    : ph === 1 ? lerp(0.08, 0.72, sm((tc - 6) / 5.6))
    : ph === 2 ? lerp(0.72, 1.0, sm((tc - 12) / 3.8))
    : ph === 3 ? lerp(1.0, 0.16, sm((tc - 18) / 5.6))
    : ph === 4 ? lerp(0.16, 0.11, sm((tc - 24) / 5.2))
    : lerp(0.11, 0.0, sm((tc - 30) / 5.4));
  const cage = ext * 0.5;
  const hooked = ext <= 0.14;
  const damping = ph === 5 || (ph === 4 && tc > 26);
  const mm = Math.round(ext * 420);
  return { ph, ext, cage, hooked, damping, mm };
}
const DRWL = {
  en: { a: "Rail (100%) vs ball cage (½)", b: "Soft-close damper", c: "Stage", nst: "3 NESTED RAILS", rol: "½-SPEED BALLS", ful: "100% EXTENDED", psh: "RETURN GLIDE", hok: "HOOK CATCHES", sft: "OIL SOFT-CLOSE" },
  "zh-TW": { a: "內軌行程 (100%) 與珠架 (½)", b: "油壓緩衝器狀態", c: "滑軌階段", nst: "三節收合嵌套", rol: "滾珠半速滾動", ful: "100% 全展承重", psh: "推回順滑滾動", hok: "尾端掛鉤扣入", sft: "油壓慢速靜關" },
  id: { a: "Rel dalam (100%) vs bola (½)", b: "Peredam soft-close", c: "Tahap", nst: "3 REL TERSUSUN", rol: "BOLA ½ KECEPATAN", ful: "BUKA 100% PENUH", psh: "DORONG KEMBALI", hok: "KAIT MENANGKAP", sft: "TUTUP HALUS" },
  ja: { a: "内レール (100%) ＆ 玉保持器 (½)", b: "オイルダンパー", c: "動作段階", nst: "3段入れ子収納", rol: "鋼球 1/2 速転動", ful: "100% フル展開", psh: "滑らか押戻し", hok: "フック捕捉", sft: "静音ソフト閉" },
  fr: { a: "Rail (100%) vs cage billes (½)", b: "Amortisseur doux", c: "Étape", nst: "3 RAILS EMBOÎTÉS", rol: "BILLES ½ VITESSE", ful: "EXTENSION 100%", psh: "RETOUR FLUIDE", hok: "CROCHET CAPTE", sft: "FERMETURE DOUCE" },
};
function paintDrw(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DRWL[lg] || DRWL.en, S = drawerSlideState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st <= 3, T.a, fs);
  frame(1, st >= 4, T.b, fs);
  frame(2, true, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 28 : 34, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + w, y1); g.moveTo(x0, (y0 + y1) / 2); g.lineTo(x0 + w, (y0 + y1) / 2); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = drawerSlideState(u * DRW_T), x = x0 + u * w, y = lerp(y1, y0, s2.ext);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = "#3ae07a"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = drawerSlideState(u * DRW_T), x = x0 + u * w, y = lerp(y1, y0, s2.cage);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / DRW_T) * w, cy = lerp(y1, y0, S.ext);
    g.fillStyle = "#f06a3a"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit("Rail " + S.mm + " mm · Cage " + Math.round(S.mm / 2) + " mm", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.damping ? "#3ae07a" : S.hooked ? "#f59e0b" : "#38bdf8";
    fit(S.damping ? "SOFT-CLOSE" : S.hooked ? "HOOKED" : "FREE ROLL", cx, small ? 36 : 43, w, small ? 11 : 13, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    const pct = S.damping ? Math.max(0.1, Math.min(1, (0.14 - S.ext) / 0.14)) : S.ext;
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * pct), small ? 9 : 11);
    fit("Last 40 mm oil cushion", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 2 ? "#f06a3a" : st >= 4 ? "#3ae07a" : "#38bdf8";
    const lbls = [T.nst, T.rol, T.ful, T.psh, T.hok, T.sft];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.nst, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintDrw.cols = [0.42, 0.28, 0.30];
export const makeDrawerSlideHud = () => makeHud("drawerSlide", "drawer-hud", "🗄️", "Hide / show diagram", paintDrw);

// ======================= Seatbelt Inertia Retractor (v34) =======================
export const SBT_T = 36, SBT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function seatbeltRetractorState(tc) {
  const ph = stepIdx(SBT_STEPS, tc);
  const pay = ph === 0 ? lerp(0.05, 0.85, sm(tc / 5.4))
    : ph === 1 ? lerp(0.85, 0.95, sm((tc - 6) / 5.0))
    : ph === 2 ? lerp(0.95, 0.42, sm((tc - 12) / 5.4))
    : ph === 3 ? lerp(0.42, 0.47, sm((tc - 18) / 2.2))
    : ph === 4 ? 0.47
    : lerp(0.47, 0.05, sm((tc - 32.5) / 3.2));
  const decelG = ph === 3 ? lerp(0.05, 0.85, sm((tc - 18.5) / 3.0))
    : ph === 4 ? 0.85
    : ph === 5 ? lerp(0.85, 0.0, sm((tc - 30.2) / 2.4))
    : 0.05;
  const locked = decelG >= 0.45;
  const tilt = Math.max(0, Math.min(1, (decelG - 0.1) / 0.75));
  return { ph, pay, decelG, locked, tilt };
}
const SBTL = {
  en: { a: "Deceleration (g) & lock 0.45g", b: "Ratchet & pawl lock", c: "Stage", pul: "GENTLE PULL", spr: "CLOCK SPRING", rew: "SLACK REWIND", jlt: "0.85g BRAKE!", pwl: "PAWL JAMS TEETH", rel: "SETTLE & UNLOCK" },
  "zh-TW": { a: "煞車減速度 (g) 與 0.45g 鎖止線", b: "棘輪與棘爪狀態", c: "守護階段", pul: "輕拉順暢出帶", spr: "蝸形簧蓄力貼身", rew: "放手自動回捲", jlt: "0.85g 急煞甩錘", pwl: "棘爪瞬咬棘輪", rel: "平穩自動解鎖" },
  id: { a: "Perlambatan (g) & batas 0,45g", b: "Kunci ratchet & pawl", c: "Tahap", pul: "TARIK HALUS", spr: "PEGAS SPIRAL", rew: "GULUNG OTOMATIS", jlt: "REM 0,85g!", pwl: "PAWL KUNCI GIGI", rel: "STABIL & BUKA" },
  ja: { a: "減速度 (g) と 0.45g ロック線", b: "ラチェット＆ロック爪", c: "作動段階", pul: "ゆっくり引出し", spr: "渦巻きバネ蓄力", rew: "たるみ自動巻取", jlt: "0.85g 急減速!", pwl: "爪が瞬時噛合", rel: "安定・自動解除" },
  fr: { a: "Décélération (g) & seuil 0,45g", b: "Rochet & cliquet", c: "Étape", pul: "TIRAGE DOUX", spr: "RESSORT SPIRAL", rew: "ENROULEMENT", jlt: "FREINAGE 0,85g!", pwl: "CLIQUET BLOQUÉ", rel: "DÉVERROUILLAGE" },
};
function paintSbt(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SBTL[lg] || SBTL.en, S = seatbeltRetractorState(tc), st = S.ph;
  const fs = small ? 8.5 : 10, fs2 = small ? 8 : 9.5;
  frame(0, st >= 3, T.a, fs);
  frame(1, S.locked, T.b, fs);
  frame(2, true, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, y0 = small ? 28 : 34, y1 = H - (small ? 18 : 22);
    const yTh = lerp(y1, y0, 0.45 / 1.0);
    g.strokeStyle = "#ff3a3a88"; g.lineWidth = 1; g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(x0, yTh); g.lineTo(x0 + w, yTh); g.stroke();
    g.setLineDash([]);
    g.strokeStyle = "#ff3a3a"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = seatbeltRetractorState(u * SBT_T), x = x0 + u * w, y = lerp(y1, y0, s2.decelG);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, s2 = seatbeltRetractorState(u * SBT_T), x = x0 + u * w, y = lerp(y1, y0, s2.pay * 0.9);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    const cx = x0 + (tc / SBT_T) * w, cy = lerp(y1, y0, S.decelG);
    g.fillStyle = S.locked ? "#ff3a3a" : "#38bdf8"; g.beginPath(); g.arc(cx, cy, small ? 3.2 : 4, 0, TAU); g.fill();
    fit(S.decelG.toFixed(2) + " g  (lock ≥ 0.45 g)", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, false, "center", S.locked ? "#ff3a3a" : "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = S.locked ? "#ff3a3a" : "#3ae07a";
    fit(S.locked ? "LOCKED!" : "FREE SPOOL", cx, small ? 36 : 43, w, small ? 11 : 13, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * S.tilt), small ? 9 : 11);
    fit(S.locked ? "Pawl jammed in <15 ms" : "Clock spring snug", cx, H - (small ? 7 : 9), w, fs2 - 0.8, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 3 || st === 4 ? "#ff3a3a" : st === 5 ? "#3ae07a" : "#38bdf8";
    const lbls = [T.pul, T.spr, T.rew, T.jlt, T.pwl, T.rel];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.pul, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintSbt.cols = [0.42, 0.28, 0.30];
export const makeSeatbeltRetractorHud = () => makeHud("seatbeltRetractor", "seatbelt-hud", "🚗", "Hide / show diagram", paintSbt);


// ======================= Tri-Temperature Water Dispenser (v35) =======================
export const WDP_T = 36, WDP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function waterDispenserState(tc) {
  const ph = stepIdx(WDP_STEPS, tc);
  const u = (tc % 6) / 6;
  const hotT = ph === 0 ? lerp(94, 91, sm(u))
    : ph === 1 ? lerp(91, 100, sm(u))
    : ph === 2 ? lerp(100, 98.5, sm(u))
    : ph === 3 ? 98.5
    : ph === 4 ? 98.2
    : 98.0;
  const warmT = ph === 0 ? 42.5
    : ph === 1 ? 42.2
    : ph === 2 ? lerp(42.2, 44.5, Math.sin(u * Math.PI))
    : ph === 3 ? lerp(44.0, 42.0, sm(u))
    : ph === 4 ? 42.0
    : 42.0;
  const coldT = ph === 0 ? 9.2
    : ph === 1 ? 9.4
    : ph === 2 ? 9.6
    : ph === 3 ? lerp(9.6, 11.6, sm(u))
    : ph === 4 ? lerp(11.6, 7.8, sm(u))
    : lerp(7.8, 8.2, sm(u));
  const intakeFlow = ph === 0 ? Math.sin(u * Math.PI) : 0;
  const boilGlow = ph === 1 ? 0.35 + 0.65 * Math.sin(u * Math.PI) : ph === 2 ? 0.25 : 0.08;
  const hxFlow = ph === 2 ? 0.25 + 0.75 * Math.sin(u * Math.PI) : 0;
  const warmFill = ph === 3 ? Math.sin(u * Math.PI) : 0;
  const chillOn = ph === 4 ? 0.35 + 0.65 * Math.sin(u * Math.PI) : 0;
  const pourMode = ph === 5 ? (u < 0.36 ? 1 : u < 0.68 ? 2 : 3) : 0;
  return { ph, u, hotT, warmT, coldT, intakeFlow, boilGlow, hxFlow, warmFill, chillOn, pourMode };
}
const WDPL = {
  en: { a: "3-Tank Temps (°C): Hot · Warm · Cold", b: "Thermal & Safety", c: "Stage", s0: "FLOAT REFILL", s1: "100°C STERILIZE", s2: "HX 98→42°C", s3: "BOILED FEED", s4: "CHILL TO 8°C", s5: "3-TEMP + LOCK", note: "100% boiled first" },
  "zh-TW": { a: "三膽即時溫度 (°C)：熱 · 溫 · 冰", b: "熱交換與製冷狀態", c: "運作階段", s0: "浮球自動補水", s1: "100°C 煮沸殺菌", s2: "熱交換降溫 42°C", s3: "熟水送溫冰膽", s4: "壓縮機冷至 8°C", s5: "三溫出水＋童鎖", note: "100% 先煮沸・不喝生水" },
  id: { a: "Suhu 3 Tangki (°C): Panas·Hangat·Dingin", b: "Termal & Keamanan", c: "Tahap", s0: "ISI PELAMPUNG", s1: "DIDIH 100°C", s2: "HX 98→42°C", s3: "PASOK MATANG", s4: "DINGIN 8°C", s5: "3 SUHU + KUNCI", note: "100% dididihkan dulu" },
  ja: { a: "3タンク温度 (°C)：熱湯・温水・冷水", b: "熱交換＆冷却状態", c: "作動段階", s0: "フロート自動給水", s1: "100°C 沸騰殺菌", s2: "熱交換 98→42°C", s3: "沸騰水のみ分配", s4: "コンプレッサ 8°C", s5: "3温度＋安全ロック", note: "全量沸騰後・生水ゼロ" },
  fr: { a: "Temp. 3 cuves (°C) : Chaude·Tiède·Froide", b: "Thermique & Sûreté", c: "Étape", s0: "APPOINT FLOTTEUR", s1: "ÉBULLITION 100°C", s2: "ÉCH. 98→42°C", s3: "EAU BOUILLIE", s4: "FROID 8°C", s5: "3 TEMP. + SÉCU", note: "100 % bouillie d’abord" },
};
function paintWdp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = WDPL[lg] || WDPL.en, S = waterDispenserState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 4, T.a, fs); frame(1, st >= 1 && st <= 4, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const yOf = (t) => lerp(y1, y0, Math.max(0, Math.min(1, t / 108)));
    const drawCurve = (fn, col, lw) => {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (let i = 0; i <= 36; i++) {
        const u = i / 36, s2 = waterDispenserState(u * WDP_T), x = x0 + u * w, y = yOf(fn(s2));
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    };
    drawCurve((s) => s.hotT, "#ef4444", 1.9);
    drawCurve((s) => s.warmT, "#f59e0b", 1.7);
    drawCurve((s) => s.coldT, "#38bdf8", 1.8);
    const cx = x0 + (tc / WDP_T) * w;
    for (const [val, col] of [[S.hotT, "#ef4444"], [S.warmT, "#f59e0b"], [S.coldT, "#38bdf8"]]) {
      g.fillStyle = col; g.beginPath(); g.arc(cx, yOf(val), small ? 2.8 : 3.5, 0, TAU); g.fill();
    }
    fit(`${Math.round(S.hotT)}°C · ${Math.round(S.warmT)}°C · ${S.coldT.toFixed(1)}°C`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.6, true, "center", C.ink);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const modeCol = st === 1 ? "#ef4444" : st === 2 || st === 3 ? "#f59e0b" : st === 4 ? "#38bdf8" : st === 5 ? "#3ae07a" : "#60a5fa";
    const modeTxt = st === 0 ? "INLET OPEN" : st === 1 ? "HEATER 800W" : st === 2 ? "COUNTERFLOW" : st === 3 ? "BOILED ONLY" : st === 4 ? "EVAP -12°C" : "CHILD LOCK";
    const pct = st === 0 ? 0.35 + 0.55 * S.intakeFlow : st === 1 ? S.boilGlow : st === 2 ? S.hxFlow : st === 3 ? 0.35 + 0.55 * S.warmFill : st === 4 ? S.chillOn : 0.88;
    fit(modeTxt, cx, small ? 36 : 43, w, small ? 10.5 : 12.5, true, "center", modeCol);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = modeCol; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * pct), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 7 : 9), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 1 ? "#ef4444" : st === 2 || st === 3 ? "#f59e0b" : st === 4 || st === 0 ? "#38bdf8" : "#3ae07a";
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintWdp.cols = [0.46, 0.26, 0.28];
export const makeWaterDispenserHud = () => makeHud("waterDispenser", "dispenser-hud", "🚰", "Hide / show diagram", paintWdp);
// ── DLP Digital Projector (v36, #72) ──
export const DLP_T = 36, DLP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function dlpProjectorState(tc) {
  const ph = stepIdx(DLP_STEPS, tc), u = (tc - DLP_STEPS[ph][0]) / 6;
  const wheelAngle = (tc * 2.4 * TAU) % TAU;
  const seg = Math.floor(((wheelAngle / TAU) * 6) % 6);
  const rgbIdx = seg % 3; // 0=R, 1=G, 2=B
  const lampOn = ph === 0 ? 0.45 + 0.55 * sm(u) : 1.0;
  const tunnelOn = ph >= 1 ? 1.0 : 0.25;
  const wheelActive = ph >= 2 ? 1.0 : 0.2;
  const dmdActive = ph >= 3 ? 1.0 : 0.15;
  const lensActive = ph >= 4 ? 1.0 : 0.12;
  const screenActive = ph === 5 ? 0.55 + 0.45 * sm(u) : ph === 4 ? 0.4 : 0.1;
  // Duty cycle (0..1) for PWM waveform display
  const duty = ph === 3 ? 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(u * TAU * 2)) : ph >= 4 ? 0.78 : 0.25;
  return { ph, u, wheelAngle, rgbIdx, lampOn, tunnelOn, wheelActive, dmdActive, lensActive, screenActive, duty };
}
const DLPL = {
  en: { a: "Color Wheel & DMD PWM (±12°)", b: "Optical Sync", c: "Stage", s0: "ARC LAMP BEAM", s1: "HOMOGENIZE", s2: "RGB COLOR WHEEL", s3: "DMD ±12° TILT", s4: "ZOOM PROJ LENS", s5: "EYE RGB BLEND", note: "RGB Sequential · 7200 RPM" },
  "zh-TW": { a: "色輪相位與 DMD 微鏡 (±12°)", b: "光路同步狀態", c: "運作階段", s0: "高亮度燈泡聚光", s1: "光積分柱均光", s2: "RGB 色輪分色", s3: "DMD 微鏡翻轉", s4: "多鏡片變焦投射", s5: "視覺暫留合色", note: "RGB 分時序列・7200 RPM" },
  id: { a: "Roda Warna & PWM DMD (±12°)", b: "Sinkron Optik", c: "Tahap", s0: "LAMPU PARABOLA", s1: "HOMOGENISASI", s2: "RODA WARNA RGB", s3: "MIRING DMD ±12°", s4: "LENSA PROYEKSI", s5: "PADU RGB MATA", note: "Sekuensial RGB · 7200 RPM" },
  ja: { a: "カラーホイール & DMD (±12°)", b: "光学同期状態", c: "作動段階", s0: "高輝度ランプ集光", s1: "光均一化トンネル", s2: "RGB色輪切替", s3: "DMD ±12°反転", s4: "投射ズームレンズ", s5: "残像フルカラー", note: "RGB時分割・7200 RPM" },
  fr: { a: "Roue RGB & PWM DMD (±12°)", b: "Synchro optique", c: "Étape", s0: "LAMPE PARABOLE", s1: "HOMOGÉNÉISER", s2: "ROUE COULEUR", s3: "DMD ±12° ON/OFF", s4: "OBJECTIF ZOOM", s5: "FUSION RÉTINE", note: "RGB séquentiel · 7200 tr/min" },
};
function paintDlp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DLPL[lg] || DLPL.en, S = dlpProjectorState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 2 && st <= 4, T.a, fs); frame(1, st >= 1 && st <= 5, T.b, fs); frame(2, st === 5, T.c, fs);
  const rgbCols = ["#ef4444", "#22c55e", "#3b82f6"];
  const curCol = st < 2 ? "#f8fafc" : rgbCols[S.rgbIdx];
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    // Draw RGB sequential bands across top & DMD PWM square wave below
    const midY = (y0 + y1) * 0.5;
    const bandH = small ? 8 : 10;
    for (let i = 0; i < 6; i++) {
      const bx = x0 + (i / 6) * w, bw = w / 6;
      g.fillStyle = rgbCols[i % 3] + (st >= 2 ? "55" : "22");
      g.fillRect(bx, y0 + 2, bw - 1, bandH);
    }
    // DMD PWM waveform (±12° ON / OFF)
    g.strokeStyle = curCol; g.lineWidth = 1.8; g.beginPath();
    const pulses = 6;
    for (let i = 0; i < pulses; i++) {
      const px0 = x0 + (i / pulses) * w, pw = w / pulses;
      const hiW = pw * S.duty;
      const yHi = y0 + bandH + 5, yLo = y1 - 4;
      if (i === 0) g.moveTo(px0, yLo);
      g.lineTo(px0, yHi); g.lineTo(px0 + hiW, yHi); g.lineTo(px0 + hiW, yLo); g.lineTo(px0 + pw, yLo);
    }
    g.stroke();
    // Moving phase marker
    const cx = x0 + ((S.wheelAngle / TAU) * w);
    g.strokeStyle = "#fde047"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, y1); g.stroke();
    const tiltTxt = st === 3 ? (S.duty > 0.5 ? "+12° ON → LENS" : "-12° OFF → DUMP") : st >= 2 ? ["RED", "GREEN", "BLUE"][S.rgbIdx] + " · " + Math.round(S.duty * 100) + "% PWM" : "WHITE BEAM";
    fit(tiltTxt, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.6, true, "center", C.ink);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const modeTxt = st === 0 ? "UHP 240W" : st === 1 ? "UNIFORM ROD" : st === 2 ? "6-SEG RGB" : st === 3 ? "±12° · 5 kHz" : st === 4 ? "ZOOM 1.3x" : "240 Hz BLEND";
    const pct = st === 0 ? S.lampOn : st === 1 ? 0.65 : st === 2 ? 0.78 : st === 3 ? S.duty : st === 4 ? 0.88 : 0.96;
    fit(modeTxt, cx, small ? 36 : 43, w, small ? 10.5 : 12.5, true, "center", curCol);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = curCol; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * pct), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 7 : 9), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st < 2 ? "#f59e0b" : st === 5 ? "#3ae07a" : curCol;
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintDlp.cols = [0.46, 0.26, 0.28];
export const makeDlpProjectorHud = () => makeHud("dlpProjector", "dlp-hud", "📽️", "Hide / show diagram", paintDlp);

// ── 3LCD Prism Projector (v36, #73) ──
export const LCD_T = 36, LCD_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function lcdProjectorState(tc) {
  const ph = stepIdx(LCD_STEPS, tc), u = (tc - LCD_STEPS[ph][0]) / 6;
  const lampOn = ph === 0 ? 0.45 + 0.55 * sm(u) : 1.0;
  const splitOn = ph >= 1 ? (ph === 1 ? sm(u) : 1.0) : 0.15;
  const relayOn = ph >= 2 ? (ph === 2 ? sm(u) : 1.0) : 0.12;
  const lcdMod = ph >= 3 ? 1.0 : 0.15;
  const prismOn = ph >= 4 ? (ph === 4 ? sm(u) : 1.0) : 0.12;
  const projOn = ph === 5 ? 0.5 + 0.5 * sm(u) : ph === 4 ? 0.35 : 0.1;
  // Simultaneous R/G/B transmission levels (0..1) modulated smoothly
  const rLvl = ph >= 3 ? 0.55 + 0.38 * Math.sin(tc * 1.1) : splitOn * 0.7;
  const gLvl = ph >= 3 ? 0.60 + 0.35 * Math.sin(tc * 1.1 + 2.1) : splitOn * 0.7;
  const bLvl = ph >= 3 ? 0.58 + 0.37 * Math.sin(tc * 1.1 + 4.2) : splitOn * 0.7;
  return { ph, u, lampOn, splitOn, relayOn, lcdMod, prismOn, projOn, rLvl, gLvl, bLvl };
}
const LCDL = {
  en: { a: "Simultaneous R · G · B LCD + X-Cube", b: "Color Gamut", c: "Stage", s0: "FLY-EYE UNIFORM", s1: "DICHROIC SPLIT", s2: "RELAY STEERING", s3: "3× LCD SHUTTERS", s4: "X-CUBE RECOMBINE", s5: "FULL-COLOR PROJ", note: "3-Channel · No Rainbow" },
  "zh-TW": { a: "R·G·B 三液晶同步調光與合光稜鏡", b: "色彩亮度狀態", c: "運作階段", s0: "複眼均勻白光", s1: "分光鏡拆三原色", s2: "中繼反射鏡導光", s3: "三片 LCD 顯像", s4: "X 型稜鏡合光", s5: "無彩虹全彩投射", note: "三色同步・無彩虹現象" },
  id: { a: "LCD R·G·B Simultan + Prisma X-Cube", b: "Gamut Warna", c: "Tahap", s0: "LENSA MATA LALAT", s1: "PISAH DIKROIK", s2: "CERMIN RELAY", s3: "3× PANEL LCD", s4: "GABUNG X-CUBE", s5: "PROYEKSI PENUH", note: "3-Kanal · Bebas Pelangi" },
  ja: { a: "R・G・B同時LCD透過 & Xプリズム", b: "色再現・輝度", c: "作動段階", s0: "フライアイ均一光", s1: "ダイクロイック分光", s2: "リレー反射導光", s3: "3枚LCD変調", s4: "Xプリズム合成", s5: "同時フルカラー投射", note: "3原色同時・虹割れゼロ" },
  fr: { a: "LCD R·V·B simultanés + Prisme X", b: "Gamut couleur", c: "Étape", s0: "LENTILLE ŒIL", s1: "MIROIR DICHROÏQUE", s2: "MIROIRS RELAIS", s3: "3× PANNEAUX LCD", s4: "PRISME EN X", s5: "PROJECTION RVB", note: "3 canaux · Sans arc-en-ciel" },
};
function paintLcd(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = LCDL[lg] || LCDL.en, S = lcdProjectorState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 1 && st <= 4, T.a, fs); frame(1, st >= 3 && st <= 5, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 22);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    // 3 horizontal simultaneous R, G, B transmission bars + combined X-Cube bar on right
    const barW = w * 0.68, bh = (y1 - y0 - 12) / 3;
    const chans = [["R", S.rLvl, "#ef4444"], ["G", S.gLvl, "#22c55e"], ["B", S.bLvl, "#3b82f6"]];
    chans.forEach(([ch, val, col], idx) => {
      const by = y0 + 3 + idx * (bh + 3);
      g.fillStyle = C.grid; g.fillRect(x0 + 16, by, barW - 18, bh);
      g.fillStyle = col; g.fillRect(x0 + 16, by, Math.max(3, (barW - 18) * val), bh);
      fit(ch, x0 + 8, by + bh * 0.78, 12, fs2 - 1, true, "center", col);
    });
    // X-Cube combined color preview swatch on right side of panel 0
    const sx = x0 + barW + 4, sw = w - barW - 8, sy = y0 + 4, sh = y1 - y0 - 8;
    const rr = Math.round(S.rLvl * 255), gg = Math.round(S.gLvl * 255), bb = Math.round(S.bLvl * 255);
    g.fillStyle = st >= 4 ? `rgb(${rr},${gg},${bb})` : "#334155";
    g.fillRect(sx, sy, sw, sh);
    g.strokeStyle = "#e2e8f0"; g.lineWidth = 1; g.strokeRect(sx, sy, sw, sh);
    fit("X", sx + sw / 2, sy + sh * 0.62, sw - 4, fs2, true, "center", st >= 4 ? "#0f172a" : "#94a3b8");
    fit(`R ${Math.round(S.rLvl * 100)}% · G ${Math.round(S.gLvl * 100)}% · B ${Math.round(S.bLvl * 100)}%`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 0.8, true, "center", C.ink);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const modeCol = st === 1 ? "#ec4899" : st === 2 ? "#38bdf8" : st === 3 ? "#22c55e" : st === 4 ? "#a855f7" : st === 5 ? "#3ae07a" : "#f59e0b";
    const modeTxt = st === 0 ? "FLY-EYE 100%" : st === 1 ? "R / G / B SPLIT" : st === 2 ? "3-PATH RELAY" : st === 3 ? "100% COLOR CLO" : st === 4 ? "X-CUBE MERGE" : "0% RAINBOW";
    const pct = st === 0 ? S.lampOn : st === 1 ? S.splitOn : st === 2 ? S.relayOn : st === 3 ? 0.85 : st === 4 ? S.prismOn : 0.98;
    fit(modeTxt, cx, small ? 36 : 43, w, small ? 10.5 : 12.5, true, "center", modeCol);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 47 : 55, w, small ? 9 : 11);
    g.fillStyle = modeCol; g.fillRect(x0, small ? 47 : 55, Math.max(4, w * pct), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 7 : 9), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#f59e0b" : st === 1 ? "#ec4899" : st === 2 ? "#38bdf8" : st === 3 ? "#22c55e" : st === 4 ? "#a855f7" : "#3ae07a";
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintLcd.cols = [0.46, 0.26, 0.28];
export const makeLcdProjectorHud = () => makeHud("lcdProjector", "lcd-hud", "🌈", "Hide / show diagram", paintLcd);



// ── Windows Laptop (v37, #74) ──
export const WINLAP_T = 36, WINLAP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function windowsLaptopState(tc) {
  const ph = stepIdx(WINLAP_STEPS, tc), u = (tc - WINLAP_STEPS[ph][0]) / 6;
  const vrmOn = ph === 0 ? 0.35 + 0.65 * sm(u) : 1.0;
  const ssdLoad = ph === 1 ? 0.3 + 0.7 * sm(u) : ph > 1 ? 0.45 : 0.08;
  const cpuLoad = ph === 2 ? 0.35 + 0.65 * sm(u) : ph >= 3 && ph <= 4 ? 0.92 : ph === 5 ? 0.72 : 0.18;
  const gpuLoad = ph === 2 ? 0.25 + 0.6 * sm(u) : ph >= 3 && ph <= 4 ? 0.88 : ph === 5 ? 0.8 : 0.12;
  const dieTemp = ph < 2 ? 42 + 8 * ph : ph === 2 ? 58 + 22 * sm(u) : ph === 3 ? 80 + 8 * Math.sin(u * Math.PI) : ph === 4 ? 86 - 18 * sm(u) : 68 - 4 * sm(u);
  const fanRpm = ph < 3 ? 1600 + ph * 400 : ph === 3 ? 2800 + 2000 * sm(u) : ph === 4 ? 4800 + 400 * Math.sin(u * TAU) : 3400;
  const dispOn = ph === 5 ? 0.4 + 0.6 * sm(u) : ph >= 2 ? 0.55 : 0.25;
  return { ph, u, vrmOn, ssdLoad, cpuLoad, gpuLoad, dieTemp, fanRpm, dispOn };
}
const WINLAPL = {
  en: { a: "CPU/GPU Thermal & Fan RPM", b: "Modularity & TDP", c: "Active Stage", s0: "VRM POWER RAIL", s1: "NVMe SSD LOAD", s2: "SO-DIMM + x86", s3: "HEAT PIPES", s4: "DUAL BLOWERS", s5: "HINGE DISPLAY", note: "x86 + dGPU · Dual Fan" },
  "zh-TW": { a: "CPU/GPU 溫度與風扇轉速", b: "模組化與功耗", c: "運作階段", s0: "電池與 VRM 穩壓", s1: "NVMe SSD 載入", s2: "記憶體與雙晶片", s3: "銅熱導管傳熱", s4: "雙離心風扇排熱", s5: "轉軸螢幕與天線", note: "x86 + 獨顯 · 雙風扇" },
  id: { a: "Suhu CPU/GPU & RPM Kipas", b: "Modularitas & TDP", c: "Tahap Aktif", s0: "DAYA VRM", s1: "MUAT NVMe SSD", s2: "SO-DIMM + x86", s3: "PIPA PANAS", s4: "KIPAS GANDA", s5: "LAYAR ENGSEL", note: "x86 + dGPU · Kipas Ganda" },
  ja: { a: "CPU/GPU温度 & ファン回転", b: "拡張性とTDP", c: "作動段階", s0: "電源とVRM制御", s1: "NVMe SSD読込", s2: "メモリ＆x86", s3: "銅ヒートパイプ", s4: "デュアルファン", s5: "液晶＆Wi-Fi", note: "x86 + dGPU・2基ファン" },
  fr: { a: "Thermique CPU/GPU & Ventil.", b: "Modularité & TDP", c: "Étape active", s0: "ALIM. & VRM", s1: "CHARG. NVMe", s2: "SO-DIMM + x86", s3: "CALODUCS CU", s4: "DOUBLE SOUFFL.", s5: "ÉCRAN & WI-FI", note: "x86 + dGPU · Double ventil." },
};
function paintWinLap(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = WINLAPL[lg] || WINLAPL.en, S = windowsLaptopState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 2 && st <= 4, T.a, fs); frame(1, st <= 2 || st === 4, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 21);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    // Thermal curve (orange-red)
    g.strokeStyle = "#f97316"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const f = i / 36, tSample = f * WINLAP_T, ss = windowsLaptopState(tSample);
      const px = x0 + f * w, py = y1 - ((ss.dieTemp - 35) / 60) * (y1 - y0 - 4) - 2;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    // Fan RPM curve (cyan)
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const f = i / 36, tSample = f * WINLAP_T, ss = windowsLaptopState(tSample);
      const px = x0 + f * w, py = y1 - ((ss.fanRpm - 1200) / 4400) * (y1 - y0 - 4) - 2;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    // Current time cursor
    const cx = x0 + (tc / WINLAP_T) * w;
    g.strokeStyle = "#e2e8f088"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, y1); g.stroke();
    fit(`${Math.round(S.dieTemp)}°C`, x0 + 3, H - (small ? 6 : 8), w * 0.45, fs2 - 0.8, true, "left", "#f97316");
    fit(`${Math.round(S.fanRpm)} RPM`, x0 + w - 3, H - (small ? 6 : 8), w * 0.52, fs2 - 0.8, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const tdp = Math.round(18 + S.cpuLoad * 45 + S.gpuLoad * 52);
    const barCol = tdp > 85 ? "#f97316" : tdp > 55 ? "#38bdf8" : "#22c55e";
    fit(`${tdp} W TDP`, cx, small ? 35 : 42, w, small ? 10.5 : 12.5, true, "center", barCol);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = barCol; g.fillRect(x0, small ? 46 : 54, Math.max(4, w * Math.max(0.08, Math.min(1, tdp / 120))), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#22c55e" : st === 1 ? "#a855f7" : st === 2 ? "#3b82f6" : st === 3 ? "#f97316" : st === 4 ? "#38bdf8" : "#3ae07a";
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintWinLap.cols = [0.46, 0.26, 0.28];
export const makeWindowsLaptopHud = () => makeHud("windowsLaptop", "winlaptop-hud", "💻", "Hide / show diagram", paintWinLap);

// ── MacBook Laptop (v37, #75) ──
export const MACBOOK_T = 36, MACBOOK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function macbookLaptopState(tc) {
  const ph = stepIdx(MACBOOK_STEPS, tc), u = (tc - MACBOOK_STEPS[ph][0]) / 6;
  const battOn = ph === 0 ? 0.35 + 0.65 * sm(u) : 1.0;
  const socOn = ph >= 1 ? (ph === 1 ? 0.35 + 0.65 * sm(u) : 1.0) : 0.25;
  const umaCpu = ph === 2 ? 0.4 + 0.55 * sm(u) : ph >= 1 ? 0.55 : 0.2;
  const umaGpu = ph === 2 ? 0.35 + 0.6 * sm(u) : ph === 5 ? 0.8 : 0.22;
  const umaNpu = ph === 2 ? 0.3 + 0.55 * Math.sin(u * Math.PI) : ph >= 1 ? 0.38 : 0.15;
  const tempC = ph < 2 ? 34 + ph * 4 : ph === 2 ? 42 + 10 * sm(u) : ph === 3 ? 52 - 11 * sm(u) : 41;
  const watt = Math.round(6 + umaCpu * 8 + umaGpu * 10 + umaNpu * 5);
  const hapticPulse = ph === 4 ? Math.abs(Math.sin(u * 3 * Math.PI)) : 0;
  const avOn = ph === 5 ? 0.4 + 0.6 * sm(u) : ph >= 2 ? 0.5 : 0.25;
  return { ph, u, battOn, socOn, umaCpu, umaGpu, umaNpu, tempC, watt, hapticPulse, avOn };
}
const MACBOOKL = {
  en: { a: "Unified Memory Pool & Thermal", b: "Architecture", c: "Active Stage", s0: "TERRACED BATT", s1: "APPLE SILICON", s2: "ZERO-COPY UMA", s3: "HEAT SPREADER", s4: "FORCE TOUCH", s5: "RETINA + AUDIO", note: "Apple Silicon · Unibody" },
  "zh-TW": { a: "統一記憶體頻寬與低功耗散熱", b: "一體架構", c: "運作階段", s0: "階梯高密電池", s1: "Apple Silicon", s2: "零複製統一記憶體", s3: "低功耗均熱散熱", s4: "壓感觸控與馬達", s5: "對消喇叭與螢幕", note: "Apple Silicon · 一體鋁殼" },
  id: { a: "Memori Terpadu & Termal", b: "Arsitektur", c: "Tahap Aktif", s0: "BATERAI BERTINGKAT", s1: "APPLE SILICON", s2: "MEMORI TERPADU", s3: "PENYEBAR PANAS", s4: "FORCE TOUCH", s5: "RETINA + AUDIO", note: "Apple Silicon · Unibody" },
  ja: { a: "ユニファイドメモリ & 放熱", b: "設計構造", c: "作動段階", s0: "段差大容量電池", s1: "Apple Silicon", s2: "ゼロコピー共有", s3: "静音放熱ダクト", s4: "感圧トラックパッド", s5: "Retina＆音響", note: "Apple Silicon・一体筐体" },
  fr: { a: "Mémoire unifiée & Thermique", b: "Architecture", c: "Étape active", s0: "BATT. ÉTAGÉE", s1: "APPLE SILICON", s2: "MÉMOIRE UNIFIÉE", s3: "DISSIPATEUR ALU", s4: "FORCE TOUCH", s5: "RETINA + AUDIO", note: "Apple Silicon · Unibody" },
};
function paintMacBook(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MACBOOKL[lg] || MACBOOKL.en, S = macbookLaptopState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 1 && st <= 3, T.a, fs); frame(1, st === 0 || st === 1 || st === 4, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 23 : 26, bh = small ? 8 : 10, gap = small ? 4 : 5;
    const rows = [
      ["CPU", S.umaCpu, "#38bdf8"],
      ["GPU", S.umaGpu, "#a855f7"],
      ["NPU", S.umaNpu, "#22c55e"],
    ];
    const lblW = small ? 26 : 30, bw = w - lblW - 4;
    rows.forEach(([lbl, val, col], i) => {
      const ry = y0 + i * (bh + gap);
      fit(lbl, x0, ry + bh - 1, lblW, fs2 - 1.0, true, "left", col);
      g.fillStyle = C.grid; g.fillRect(x0 + lblW + 2, ry, bw, bh);
      g.fillStyle = col; g.fillRect(x0 + lblW + 2, ry, Math.max(4, bw * val), bh);
    });
    fit("CPU/GPU/NPU Shared Pool", x0 + 2, H - (small ? 6 : 8), w * 0.68, fs2 - 1.2, false, "left", C.mute);
    fit(`${Math.round(S.tempC)}°C`, x0 + w - 2, H - (small ? 6 : 8), w * 0.28, fs2 - 0.8, true, "right", "#22c55e");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 4 ? "#f59e0b" : "#38bdf8";
    const effPct = Math.max(0.35, Math.min(0.96, 1 - (S.watt - 8) / 40));
    fit(`${S.watt} W · 150 GB/s`, cx, small ? 35 : 42, w, small ? 10 : 12, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = "#22c55e"; g.fillRect(x0, small ? 46 : 54, Math.max(4, w * effPct), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#22c55e" : st === 1 ? "#38bdf8" : st === 2 ? "#a855f7" : st === 3 ? "#14b8a6" : st === 4 ? "#f59e0b" : "#3ae07a";
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintMacBook.cols = [0.46, 0.26, 0.28];
export const makeMacbookLaptopHud = () => makeHud("macbookLaptop", "macbook-hud", "🍎", "Hide / show diagram", paintMacBook);

// ── iPad Air Tablet (v37, #76) ──
export const IPADAIR_T = 36, IPADAIR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function ipadAirState(tc) {
  const ph = stepIdx(IPADAIR_STEPS, tc), u = (tc - IPADAIR_STEPS[ph][0]) / 6;
  const battL = 0.86 + 0.04 * Math.sin(tc * 0.4);
  const battR = 0.86 - 0.03 * Math.sin(tc * 0.4);
  const touchActive = ph === 1 ? 1.0 : ph >= 2 ? 0.35 : 0.1;
  const touchX = 0.5 + 0.32 * Math.cos(u * TAU * 1.2);
  const touchY = 0.5 + 0.28 * Math.sin(u * TAU * 1.2);
  const pencilPct = ph === 2 ? Math.round(62 + 36 * sm(u)) : ph > 2 ? 98 : 62;
  const socLoad = ph === 3 ? 0.35 + 0.6 * sm(u) : ph === 4 ? 0.65 : 0.28;
  const spkOn = ph === 4 ? 0.4 + 0.6 * sm(u) : 0.15;
  const usbOn = ph === 5 ? 0.4 + 0.6 * sm(u) : 0.15;
  return { ph, u, battL, battR, touchActive, touchX, touchY, pencilPct, socLoad, spkOn, usbOn };
}
const IPADAIRL = {
  en: { a: "Touch Grid · Pencil & Dual Batt", b: "Ultra-Thin Profile", c: "Active Stage", s0: "DUAL BATTERY", s1: "LAMINATED TOUCH", s2: "PENCIL COIL", s3: "M-SERIES SoC", s4: "STEREO + CAM", s5: "USB-C + PINS", note: "~6.1 mm · Laminated Glass" },
  "zh-TW": { a: "觸控網格・磁吸充電與雙電池", b: "超薄機身結構", c: "運作階段", s0: "雙翼薄型電池", s1: "全貼合電容觸控", s2: "磁吸感應充電", s3: "居中 M 晶片散熱", s4: "四喇叭與鏡頭", s5: "USB-C 與接點", note: "~6.1 mm · 全貼合玻璃" },
  id: { a: "Sentuh · Pencil & Baterai Ganda", b: "Profil Ultra-Tipis", c: "Tahap Aktif", s0: "BATERAI GANDA", s1: "SENTUH LAMINASI", s2: "KOIL PENCIL", s3: "CHIP M-SERIES", s4: "STEREO + KAMERA", s5: "USB-C + PIN", note: "~6.1 mm · Kaca Laminasi" },
  ja: { a: "タッチ網・Pencil充電＆2セル", b: "極薄ボディ構造", c: "作動段階", s0: "両翼薄型電池", s1: "フルラミ触控", s2: "磁気ワイヤレス", s3: "中央Mチップ", s4: "ステレオ＆カメラ", s5: "USB-C＆接点", note: "約6.1mm・フルラミ" },
  fr: { a: "Grille tactile · Pencil & Batt.", b: "Profil ultra-fin", c: "Étape active", s0: "DOUBLE BATTERIE", s1: "TACTILE LAMINÉ", s2: "BOBINE PENCIL", s3: "PUCE M-SERIES", s4: "STÉRÉO + CAM", s5: "USB-C + PINS", note: "~6,1 mm · Verre laminé" },
};
function paintIpadAir(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = IPADAIRL[lg] || IPADAIRL.en, S = ipadAirState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 0 && st <= 2, T.a, fs); frame(1, st === 0 || st === 1 || st === 3, T.b, fs); frame(2, st >= 4, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    // Left half: capacitive touch grid
    const gw = w * 0.42, gh = y1 - y0;
    g.strokeStyle = C.grid; g.lineWidth = 0.8; g.strokeRect(x0, y0, gw, gh);
    for (let i = 1; i < 4; i++) {
      g.beginPath(); g.moveTo(x0 + (gw * i) / 4, y0); g.lineTo(x0 + (gw * i) / 4, y1); g.stroke();
      g.beginPath(); g.moveTo(x0, y0 + (gh * i) / 4); g.lineTo(x0 + gw, y0 + (gh * i) / 4); g.stroke();
    }
    const tx = x0 + S.touchX * gw, ty = y0 + S.touchY * gh;
    g.fillStyle = st === 1 ? "#38bdf8" : "#38bdf866";
    g.beginPath(); g.arc(tx, ty, small ? 3.2 : 4, 0, TAU); g.fill();
    // Right half: Pencil charge % + L/R battery bars
    const rx = x0 + gw + 7, rw = w - gw - 7, bh = small ? 7 : 8.5, gap = small ? 4 : 5;
    const bars = [
      ["Pen", S.pencilPct / 100, "#a855f7"],
      ["L%", S.battL, "#22c55e"],
      ["R%", S.battR, "#22c55e"],
    ];
    const lw = small ? 22 : 25;
    bars.forEach(([lbl, val, col], i) => {
      const ry = y0 + i * (bh + gap);
      fit(lbl, rx, ry + bh - 0.5, lw, fs2 - 1.2, true, "left", col);
      g.fillStyle = C.grid; g.fillRect(rx + lw + 2, ry, rw - lw - 2, bh);
      g.fillStyle = col; g.fillRect(rx + lw + 2, ry, Math.max(3, (rw - lw - 2) * val), bh);
    });
    fit(`Pencil ${S.pencilPct}%`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 1.0, true, "center", "#a855f7");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 2 ? "#a855f7" : st === 3 ? "#38bdf8" : "#22c55e";
    const pct = st === 2 ? S.pencilPct / 100 : st === 3 ? S.socLoad : 0.88;
    fit(st === 2 ? `Coil ${S.pencilPct}%` : "6.1 mm Thin", cx, small ? 35 : 42, w, small ? 10 : 12, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 46 : 54, Math.max(4, w * pct), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#22c55e" : st === 1 ? "#38bdf8" : st === 2 ? "#a855f7" : st === 3 ? "#f59e0b" : st === 4 ? "#ec4899" : "#3ae07a";
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintIpadAir.cols = [0.46, 0.26, 0.28];
export const makeIpadAirHud = () => makeHud("ipadAir", "ipadair-hud", "📱", "Hide / show diagram", paintIpadAir);


// ── #77 iPhone Pro Max (v38) ──
export const IPHONEPM_T = 36, IPHONEPM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function iphoneProMaxState(tc) {
  const ph = stepIdx(IPHONEPM_STEPS, tc), u = (tc - IPHONEPM_STEPS[ph][0]) / 6;
  const battPct = ph === 1 ? Math.round(78 + 20 * sm(u)) : ph > 1 ? 98 : 78;
  const magW = ph === 1 ? 15 * sm(u) : ph > 1 ? 7.5 : 0;
  const socLoad = ph === 2 ? 0.35 + 0.6 * sm(u) : ph === 4 ? 0.92 : 0.3;
  const zoomRay = ph === 3 ? sm(u) : ph > 3 ? 1 : 0.15;
  const tempC = ph === 4 ? 41 - 7 * sm(u) : ph === 2 ? 32 + 9 * sm(u) : 33;
  const taptic = ph === 5 ? Math.abs(Math.sin(u * TAU * 4)) : 0.08;
  return { ph, u, battPct, magW, socLoad, zoomRay, tempC, taptic };
}
const IPHONEPML = {
  en: { a: "4-Bounce Tetraprism & Thermal", b: "Stacked PCB & MagSafe", c: "Active Stage", s0: "TI FRAME + L-BATT", s1: "MAGSAFE QI2 COIL", s2: "STACKED A-PRO PCB", s3: "5× TETRAPRISM", s4: "VAPOR THERMAL", s5: "TAPTIC + 120Hz", note: "5× Tetraprism · A-Pro" },
  "zh-TW": { a: "四重稜鏡光路與散熱振動", b: "雙層主板與 MagSafe", c: "運作階段", s0: "鈦金屬框與L型電池", s1: "MagSafe 磁吸充電", s2: "雙層堆疊主板", s3: "5倍四重稜鏡長焦", s4: "均溫板石墨散熱", s5: "線性馬達與120Hz", note: "5× Tetraprism · A-Pro" },
  id: { a: "Tetraprism 4-Pantul & Termal", b: "PCB Tumpuk & MagSafe", c: "Tahap Aktif", s0: "RANGKA TI + BATERAI L", s1: "KOIL MAGSAFE QI2", s2: "PCB TUMPUK A-PRO", s3: "5× TETRAPRISM", s4: "SEBARAN PANAS", s5: "TAPTIC + 120Hz", note: "5× Tetraprism · A-Pro" },
  ja: { a: "4回反射プリズム＆放熱振動", b: "2層基板＆MagSafe", c: "作動段階", s0: "チタン枠＆L型電池", s1: "MagSafe磁気充電", s2: "2層積層A-Pro基板", s3: "5倍テトラプリズム", s4: "放熱シート拡散", s5: "Taptic＆120Hz", note: "5× Tetraprism · A-Pro" },
  fr: { a: "Tétraprisme 4× & Thermique", b: "Carte empilée & MagSafe", c: "Étape active", s0: "CADRE TI + BATT. L", s1: "BOBINE MAGSAFE QI2", s2: "CARTE A-PRO 2 COUCHES", s3: "TÉTRAPRISME 5×", s4: "CHAMBRE VAPEUR", s5: "TAPTIC + 120 Hz", note: "5× Tetraprism · A-Pro" },
};
function paintIphoneProMax(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = IPHONEPML[lg] || IPHONEPML.en, S = iphoneProMaxState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 3 || st === 4 || st === 5, T.a, fs); frame(1, st <= 2 || st === 3, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const pw = w * 0.54, phH = y1 - y0;
    // Tetraprism trapezoid outline
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, pw, phH);
    const p1 = [x0 + 6, y0 + 5], p2 = [x0 + pw - 8, y0 + 5], p3 = [x0 + pw - 4, y1 - 5], p4 = [x0 + 12, y1 - 5];
    g.strokeStyle = "#38bdf888"; g.lineWidth = 1.2; g.beginPath();
    g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.lineTo(p4[0], p4[1]); g.closePath(); g.stroke();
    // 4-bounce optical ray inside tetraprism
    const pts = [
      [x0 + 8, y0 + 2],
      [x0 + pw * 0.24, y1 - 7],
      [x0 + pw * 0.44, y0 + 7],
      [x0 + pw * 0.64, y1 - 7],
      [x0 + pw * 0.82, y0 + 7],
      [x0 + pw - 5, y1 - 6],
    ];
    const segs = pts.length - 1, prog = Math.max(0.15, S.zoomRay) * segs;
    g.strokeStyle = st === 3 ? "#f59e0b" : "#38bdf8"; g.lineWidth = st === 3 ? 2.0 : 1.4; g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < segs; i++) {
      const k = Math.max(0, Math.min(1, prog - i));
      if (k <= 0) break;
      const nx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k;
      const ny = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
      g.lineTo(nx, ny);
    }
    g.stroke();
    // Right side: Thermal & Taptic bars
    const rx = x0 + pw + 7, rw = w - pw - 7, bh = small ? 7 : 8.5, gap = small ? 5 : 6;
    const lw = small ? 24 : 28;
    const bars = [
      ["°C", Math.max(0.1, Math.min(1, (S.tempC - 24) / 22)), "#f97316"],
      ["Hz", Math.max(0.12, S.taptic), "#a855f7"],
    ];
    bars.forEach(([lbl, val, col], i) => {
      const ry = y0 + 3 + i * (bh + gap);
      fit(lbl, rx, ry + bh - 0.5, lw, fs2 - 1.2, true, "left", col);
      g.fillStyle = C.grid; g.fillRect(rx + lw, ry, rw - lw, bh);
      g.fillStyle = col; g.fillRect(rx + lw, ry, Math.max(3, (rw - lw) * val), bh);
    });
    fit(`5× Ray · ${Math.round(S.tempC)}°C`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 1.0, true, "center", st === 3 ? "#f59e0b" : "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 1 ? "#22c55e" : st === 2 ? "#38bdf8" : st === 3 ? "#f59e0b" : "#a855f7";
    const pct = st === 1 ? S.battPct / 100 : st === 2 ? S.socLoad : st === 3 ? S.zoomRay : 0.88;
    const valTxt = st === 1 ? `Qi2 ${S.magW.toFixed(0)}W · ${S.battPct}%` : st === 3 ? "5× 120mm Zoom" : "Dual-Layer PCB";
    fit(valTxt, cx, small ? 35 : 42, w, small ? 10 : 11.5, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 46 : 54, Math.max(4, w * Math.max(0.08, Math.min(1, pct))), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#22c55e" : st === 1 ? "#38bdf8" : st === 2 ? "#a855f7" : st === 3 ? "#f59e0b" : st === 4 ? "#f97316" : "#ec4899";
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintIphoneProMax.cols = [0.46, 0.26, 0.28];
export const makeIphoneProMaxHud = () => makeHud("iphoneProMax", "iphonepromax-hud", "📱", "Hide / show diagram", paintIphoneProMax);

// ── #78 iPhone Duo Foldable (v38) ──
export const IPHONEDUO_T = 36, IPHONEDUO_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function iphoneDuoState(tc) {
  const ph = stepIdx(IPHONEDUO_STEPS, tc), u = (tc - IPHONEDUO_STEPS[ph][0]) / 6;
  let foldDeg = 0;
  if (ph === 0) foldDeg = 0;
  else if (ph === 1) foldDeg = 120 * sm(u);
  else if (ph === 2) foldDeg = 120 + 60 * sm(u);
  else if (ph === 3 || ph === 4) foldDeg = 180;
  else foldDeg = u < 0.72 ? 180 : 180 * (1 - sm((u - 0.72) / 0.28));
  const utgR = 2.2 + 2.8 * (foldDeg / 180); // mm teardrop bend radius
  const battL = 0.86 + 0.03 * Math.sin(tc * 0.5);
  const battR = 0.86 - 0.03 * Math.sin(tc * 0.5);
  const flexFlow = ph === 3 ? sm(u) : ph > 3 ? 0.8 : 0.2;
  return { ph, u, foldDeg, utgR, battL, battR, flexFlow };
}
const IPHONEDUOL = {
  en: { a: "Fold Angle · UTG Radius & Batt", b: "Hinge & Flex Spine", c: "Active Stage", s0: "COVER DISPLAY 0°", s1: "TWIN-GEAR HINGE", s2: "UTG TEARDROP CURVE", s3: "CROSS-HINGE FPC", s4: "SPLIT BATTERIES", s5: "180° TABLET MODE", note: "Teardrop Hinge · UTG OLED" },
  "zh-TW": { a: "展開角度・水滴曲率與雙電池", b: "水滴鉸鏈與排線", c: "運作階段", s0: "0° 外螢幕單手看", s1: "雙齒輪同步展開", s2: "UTG 水滴零摺痕", s3: "跨軸軟排線傳輸", s4: "左右雙電池配重", s5: "180° 雙頁大螢幕", note: "Teardrop Hinge · UTG OLED" },
  id: { a: "Sudut Lipat · Radius UTG & Bat.", b: "Engsel & Kabel Fleks.", c: "Tahap Aktif", s0: "LAYAR LUAR 0°", s1: "ENGSEL GIGI KEMBAR", s2: "KURVA TETES AIR UTG", s3: "KABEL FPC LINTAS", s4: "BATERAI BELAH L/R", s5: "MODE TABLET 180°", note: "Teardrop Hinge · UTG OLED" },
  ja: { a: "開閉角度・水滴R＆分割電池", b: "水滴ヒンジ＆配線", c: "作動段階", s0: "0° カバー画面", s1: "連動ギア展開", s2: "UTG水滴カーブ", s3: "跨軸FPCケーブル", s4: "左右分割バッテリー", s5: "180° タブレット", note: "Teardrop Hinge · UTG OLED" },
  fr: { a: "Angle · Rayon UTG & Batteries", b: "Charnière & Nappe", c: "Étape active", s0: "ÉCRAN EXTERNE 0°", s1: "CHARNIÈRE ENGREN.", s2: "GOUTTE D'EAU UTG", s3: "NAPPES FPC AXE", s4: "BATTERIES DIVISÉES", s5: "TABLETTE 180°", note: "Teardrop Hinge · UTG OLED" },
};
function paintIphoneDuo(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = IPHONEDUOL[lg] || IPHONEDUOL.en, S = iphoneDuoState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 2 || st === 4, T.a, fs); frame(1, st === 1 || st === 2 || st === 3, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    // Left half: live fold angle arc gauge (0° to 180°)
    const gw = w * 0.44, cx = x0 + gw * 0.5, cy = y1 - 3, R = Math.min(gw * 0.44, (y1 - y0) * 0.85);
    g.strokeStyle = C.grid; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.stroke();
    const ang = Math.PI - (S.foldDeg / 180) * Math.PI;
    g.strokeStyle = "#38bdf8"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, Math.PI, Math.PI + (S.foldDeg / 180) * Math.PI); g.stroke();
    // Moving arm needle
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    g.moveTo(cx, cy); g.lineTo(cx + Math.cos(Math.PI + (S.foldDeg / 180) * Math.PI) * (R - 2), cy + Math.sin(Math.PI + (S.foldDeg / 180) * Math.PI) * (R - 2)); g.stroke();
    fit(`${Math.round(S.foldDeg)}°`, cx, cy - R * 0.22, gw - 4, small ? 9.5 : 11, true, "center", "#38bdf8");
    // Right half: UTG radius + L/R split battery balance
    const rx = x0 + gw + 6, rw = w - gw - 6, bh = small ? 6.5 : 8, gap = small ? 3.5 : 4.5, lw = small ? 22 : 25;
    const bars = [
      ["UTG", Math.max(0.15, Math.min(1, S.utgR / 5.2)), "#a855f7"],
      ["L%", S.battL, "#22c55e"],
      ["R%", S.battR, "#22c55e"],
    ];
    bars.forEach(([lbl, val, col], i) => {
      const ry = y0 + i * (bh + gap);
      fit(lbl, rx, ry + bh - 0.5, lw, fs2 - 1.2, true, "left", col);
      g.fillStyle = C.grid; g.fillRect(rx + lw, ry, rw - lw, bh);
      g.fillStyle = col; g.fillRect(rx + lw, ry, Math.max(3, (rw - lw) * val), bh);
    });
    fit(`Fold ${Math.round(S.foldDeg)}° · R${S.utgR.toFixed(1)}mm`, x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 1.0, true, "center", "#a855f7");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 1 || st === 2 ? "#a855f7" : st === 3 ? "#38bdf8" : "#22c55e";
    const pct = Math.max(0.08, Math.min(1, st === 3 ? S.flexFlow : S.foldDeg / 180));
    fit(st === 0 ? "0° Compact" : st === 5 ? "180° Dual-Pane" : `Open ${Math.round(S.foldDeg)}°`, cx, small ? 35 : 42, w, small ? 10 : 12, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 46 : 54, Math.max(4, w * pct), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#38bdf8" : st === 1 ? "#f59e0b" : st === 2 ? "#a855f7" : st === 3 ? "#06b6d4" : st === 4 ? "#22c55e" : "#ec4899";
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintIphoneDuo.cols = [0.46, 0.26, 0.28];
export const makeIphoneDuoHud = () => makeHud("iphoneDuo", "iphoneduo-hud", "📖", "Hide / show diagram", paintIphoneDuo);

// ── #79 AirPods Pro ANC Earbuds (v38) ──
export const AIRPODS_T = 36, AIRPODS_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function airpodsProState(tc) {
  const ph = stepIdx(AIRPODS_STEPS, tc), u = (tc - AIRPODS_STEPS[ph][0]) / 6;
  const lidOpen = ph === 0 ? sm(u) : ph === 5 ? 1 - 0.35 * sm(u) : 0.85;
  const noiseAmp = ph >= 1 && ph <= 4 ? 0.9 : 0.35;
  const antiAmp = ph === 2 ? sm(u) * 0.9 : ph === 3 || ph === 4 ? 0.9 : 0.0;
  const cancelPct = ph === 2 ? Math.round(40 * sm(u)) : ph === 3 ? Math.round(40 + 52 * sm(u)) : ph === 4 ? 95 : ph === 5 ? 88 : 10;
  const dbDrop = Math.round(cancelPct * 0.42);
  return { ph, u, lidOpen, noiseAmp, antiAmp, cancelPct, dbDrop };
}
const AIRPODSL = {
  en: { a: "ANC Waves: Noise + Anti = Quiet", b: "ANC Noise Reduction", c: "Active Stage", s0: "HALL LID PAIR", s1: "OUTWARD MIC", s2: "H2 180° INVERT", s3: "WAVE CANCEL", s4: "INWARD EQ FEEDB.", s5: "FORCE STEM + CASE", note: "H2 DSP · 48 kHz ANC" },
  "zh-TW": { a: "降噪波形：噪音+反相=靜音", b: "主動降噪抑制量", c: "運作階段", s0: "開蓋霍爾秒連", s1: "外向麥克風收噪", s2: "H2 算出反相波", s3: "動圈相消靜音", s4: "內向麥克風微調", s5: "壓感柄與磁吸充電", note: "H2 DSP · 48 kHz ANC" },
  id: { a: "Gelombang ANC: Bising + Anti", b: "Redam Bising ANC", c: "Tahap Aktif", s0: "TUTUP HALL PAIR", s1: "MIK LUAR BISING", s2: "H2 INVERSI 180°", s3: "BATAL GELOMBANG", s4: "MIK DALAM EQ", s5: "BATANG SENTUH", note: "H2 DSP · 48 kHz ANC" },
  ja: { a: "ANC波形：騒音＋逆位相＝静寂", b: "アクティブ消音量", c: "作動段階", s0: "開蓋ホール接続", s1: "外向マイク集音", s2: "H2逆位相演算", s3: "干渉で騒音相殺", s4: "内向マイク補正", s5: "感圧軸＆充電ケース", note: "H2 DSP · 48 kHz ANC" },
  fr: { a: "Ondes ANC : Bruit + Anti = Calme", b: "Réduction ANC", c: "Étape active", s0: "CAPTEUR HALL", s1: "MICRO EXTERNE", s2: "H2 INVERSION 180°", s3: "ANNULATION ONDE", s4: "MICRO INTERNE EQ", s5: "TIGE & BOÎTIER", note: "H2 DSP · 48 kHz ANC" },
};
function paintAirpodsPro(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = AIRPODSL[lg] || AIRPODSL.en, S = airpodsProState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 1 && st <= 4, T.a, fs); frame(1, st >= 2 && st <= 4, T.b, fs); frame(2, st === 0 || st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) * 0.5, amp = (y1 - y0) * 0.36;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    g.beginPath(); g.moveTo(x0, cy); g.lineTo(x0 + w, cy); g.stroke();
    const phase = tc * 5.2;
    // Ambient noise (red)
    g.strokeStyle = "#ef4444"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = i / 40, px = x0 + f * w, py = cy - Math.sin(f * TAU * 2.2 + phase) * amp * S.noiseAmp;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    // Inverted anti-noise (cyan)
    if (S.antiAmp > 0.05) {
      g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const f = i / 40, px = x0 + f * w, py = cy + Math.sin(f * TAU * 2.2 + phase) * amp * S.antiAmp;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
    }
    // Resultant cancelled wave (green near-flatline)
    const rem = Math.max(0.06, S.noiseAmp - S.antiAmp);
    g.strokeStyle = "#22c55e"; g.lineWidth = 2.0; g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = i / 40, px = x0 + f * w, py = cy - Math.sin(f * TAU * 2.2 + phase) * amp * rem;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    fit("Red: Noise · Cyan: Anti · Green: Sum", x0 + w / 2, H - (small ? 6 : 8), w, fs2 - 1.2, true, "center", "#22c55e");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st >= 3 ? "#22c55e" : st === 2 ? "#38bdf8" : "#f59e0b";
    fit(`-${S.dbDrop} dB (${S.cancelPct}%)`, cx, small ? 35 : 42, w, small ? 10 : 12, true, "center", col);
    g.fillStyle = C.grid; g.fillRect(x0, small ? 46 : 54, w, small ? 9 : 11);
    g.fillStyle = col; g.fillRect(x0, small ? 46 : 54, Math.max(4, w * (S.cancelPct / 100)), small ? 9 : 11);
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = st === 0 ? "#a855f7" : st === 1 ? "#ef4444" : st === 2 ? "#38bdf8" : st === 3 ? "#22c55e" : st === 4 ? "#f59e0b" : "#ec4899";
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintAirpodsPro.cols = [0.46, 0.26, 0.28];
export const makeAirpodsProHud = () => makeHud("airpodsPro", "airpodspro-hud", "🎧", "Hide / show diagram", paintAirpodsPro);



// ── #80 Grand Piano Action (v39) ──
export const GPIANO_T = 36, GPIANO_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function grandPianoState(tc) {
  const ph = stepIdx(GPIANO_STEPS, tc), u = (tc - GPIANO_STEPS[ph][0]) / 6;
  const keyDown = ph === 0 ? sm(u) : ph < 5 ? 1 : 1 - sm(Math.max(0, (u - 0.35) / 0.4));
  const wipLift = ph === 0 ? 0.35 * sm(u) : ph === 5 ? keyDown : 1;
  const hammerUp = ph === 0 ? 0 : ph === 1 ? sm(u) : ph === 2 ? (u < 0.25 ? 1 : 1 - 0.55 * sm((u - 0.25) / 0.5)) : ph === 3 ? 0.45 : ph === 4 ? 0.45 - 0.45 * sm(Math.max(0, (u - 0.6) / 0.4)) * keyDown : 0.0;
  const jackTrip = ph === 1 ? sm(Math.max(0, (u - 0.7) / 0.3)) : ph === 2 || ph === 3 ? 1 : ph === 4 ? 1 - sm(Math.max(0, (u - 0.5) / 0.5)) : 0;
  const damperUp = ph === 3 ? sm(u) : ph === 4 ? 1 : ph === 5 ? (u < 0.75 ? 1 : sm(u)) : ph === 2 ? 0.5 * sm(u) : 0;
  const stringVib = ph === 2 ? sm(Math.max(0, (u - 0.2) / 0.3)) : ph === 3 || ph === 4 ? 1 : ph === 5 ? (u < 0.85 ? 0.9 : 0.9 * (1 - sm((u - 0.85) / 0.15))) : 0;
  const pedal = ph === 5 ? (u < 0.3 ? sm(u / 0.3) : u < 0.8 ? 1 : 1 - sm((u - 0.8) / 0.2)) : 0;
  const damperAll = ph === 5 ? pedal : damperUp;
  return { ph, u, keyDown, wipLift, hammerUp: Math.max(0, hammerUp), jackTrip, damperUp: ph === 5 ? damperAll : damperUp, stringVib, pedal };
}
const GPIANOL = {
  en: { a: "Hammer Height & String Wave", b: "Damper / Escapement", c: "Active Stage", dUp: "DAMPER UP", dDn: "DAMPER ON", esc: "ESCAPED", set: "JACK SET", s0: "KEY SEESAW", s1: "WIPPEN + JACK", s2: "ESCAPEMENT", s3: "DAMPER & BOARD", s4: "BACKCHECK", s5: "SUSTAIN PEDAL", note: "Double Escapement · 88 Keys" },
  "zh-TW": { a: "琴槌高度與琴弦波形", b: "制音器／擒縱狀態", c: "運作階段", dUp: "制音器升起", dDn: "制音器壓弦", esc: "已脫離", set: "頂桿就位", s0: "琴鍵蹺蹺板", s1: "槓桿頂起頂桿", s2: "擒縱脫離", s3: "制音器與響板", s4: "制動木承接", s5: "延音踏板", note: "雙擒縱擊弦機 · 88 鍵" },
  id: { a: "Tinggi Palu & Gelombang Dawai", b: "Peredam / Pelepasan", c: "Tahap Aktif", dUp: "PEREDAM NAIK", dDn: "PEREDAM TURUN", esc: "TERLEPAS", set: "JACK SIAP", s0: "TUTS JUNGCAT", s1: "WIPPEN + JACK", s2: "PELEPASAN", s3: "PEREDAM & PAPAN", s4: "PENANGKAP", s5: "PEDAL TAHAN", note: "Double Escapement · 88 Tuts" },
  ja: { a: "ハンマー高さと弦の波形", b: "ダンパー／脱進状態", c: "作動段階", dUp: "ダンパー上昇", dDn: "ダンパー接触", esc: "ジャック離脱", set: "ジャック待機", s0: "鍵盤シーソー", s1: "ウィッペン上昇", s2: "脱進・解放", s3: "ダンパーと響板", s4: "バックチェック", s5: "サスティンペダル", note: "ダブルエスケープメント · 88鍵" },
  fr: { a: "Hauteur marteau & onde corde", b: "Étouffoir / échappement", c: "Étape active", dUp: "ÉTOUFFOIR LEVÉ", dDn: "ÉTOUFFOIR POSÉ", esc: "ÉCHAPPÉ", set: "ATTRAPE PRÊT", s0: "TOUCHE BASCULE", s1: "LEVIER + ATTRAPE", s2: "ÉCHAPPEMENT", s3: "ÉTOUFFOIR & TABLE", s4: "ATTRAPE-MARTEAU", s5: "PÉDALE FORTE", note: "Double échappement · 88 touches" },
};
function paintGrandPiano(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = GPIANOL[lg] || GPIANOL.en, S = grandPianoState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 1 && st <= 3, T.a, fs); frame(1, st === 0 || st === 4 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const split = x0 + w * 0.42, cy = (y0 + y1) * 0.5;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    // hammer height trace
    const hw = split - x0 - 8, base = y1 - 5;
    g.strokeStyle = "#f59e0b"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 30; i++) {
      const f = i / 30, ss = grandPianoState(f * GPIANO_T);
      const px = x0 + 4 + f * hw, py = base - ss.hammerUp * (y1 - y0 - 10);
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    const hx = x0 + 4 + (tc / GPIANO_T) * hw, hy = base - S.hammerUp * (y1 - y0 - 10);
    g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(hx, hy, 2.6, 0, TAU); g.fill();
    // strings line (top) and vibrating waveform
    g.strokeStyle = C.grid; g.beginPath(); g.moveTo(split, y0); g.lineTo(split, y1); g.stroke();
    const sx0 = split + 6, sw = x0 + w - sx0 - 4;
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const f = i / 48, px = sx0 + f * sw;
      const py = cy - Math.sin(f * Math.PI) * Math.sin(f * TAU * 3 + tc * 16) * (y1 - y0) * 0.34 * S.stringVib;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    fit("Hammer", x0 + 4, H - (small ? 6 : 8), hw, fs2 - 1.2, true, "left", "#f59e0b");
    fit("String " + Math.round(S.stringVib * 100) + "%", x0 + w - 3, H - (small ? 6 : 8), sw, fs2 - 1.2, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const up = S.damperUp > 0.5, trip = S.jackTrip > 0.5;
    const c1 = up ? "#22c55e" : "#ef4444", c2 = trip ? "#a855f7" : "#f59e0b";
    g.fillStyle = c1 + "26"; g.strokeStyle = c1; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x0, small ? 22 : 25, w, small ? 15 : 18, 5); g.fill(); g.stroke();
    fit(up ? T.dUp : T.dDn, cx, small ? 33 : 38, w - 6, fs2 - 0.6, true, "center", c1);
    g.fillStyle = c2 + "26"; g.strokeStyle = c2;
    g.beginPath(); g.roundRect(x0, small ? 40 : 46, w, small ? 15 : 18, 5); g.fill(); g.stroke();
    fit(trip ? T.esc : T.set, cx, small ? 51 : 59, w - 6, fs2 - 0.6, true, "center", c2);
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#fb923c", "#ef4444", "#38bdf8", "#a855f7", "#22c55e"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintGrandPiano.cols = [0.46, 0.26, 0.28];
export const makeGrandPianoHud = () => makeHud("grandPiano", "grandpiano-hud", "🎹", "Hide / show diagram", paintGrandPiano);

// ── #81 Saxophone (v39) ──
export const SAX_T = 36, SAX_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function saxophoneState(tc) {
  const ph = stepIdx(SAX_STEPS, tc), u = (tc - SAX_STEPS[ph][0]) / 6;
  const reed = ph === 0 ? 0.3 + 0.7 * sm(u) : 1;
  const wave = ph === 0 ? 0.2 * sm(u) : ph === 1 ? 0.4 + 0.6 * sm(u) : 1;
  const closed = ph < 2 ? 0 : ph === 2 ? Math.round(4 * sm(u)) : ph === 3 ? 4 - Math.round(3 * sm(u)) : ph === 4 ? 1 : 2;
  const octave = ph === 4 ? sm(Math.min(1, u * 1.6)) : ph === 5 ? 1 - sm(Math.max(0, (u - 0.5) / 0.5)) * 0 : 0;
  const openLen = ph >= 3 ? 1 - 0.45 * (ph === 3 ? sm(u) : 1) : 1; // effective column length fraction
  const radiate = ph === 5 ? sm(u) : 0.15;
  return { ph, u, reed, wave, closed, octave, openLen, radiate };
}
const SAXL = {
  en: { a: "Conical Air-Column Standing Wave", b: "Tone Holes", c: "Active Stage", fund: "Fundamental", oct: "2nd harmonic · octave", s0: "REED VIBRATES", s1: "CONICAL BORE", s2: "KEYS & PADS", s3: "HOLES SET PITCH", s4: "OCTAVE KEY", s5: "BELL RADIATES", note: "Single Reed · Conical Bore" },
  "zh-TW": { a: "錐形空氣柱駐波", b: "音孔開閉", c: "運作階段", fund: "基音", oct: "第二諧波 · 高八度", s0: "簧片振動", s1: "錐形管身", s2: "按鍵與音墊", s3: "音孔決定音高", s4: "八度鍵", s5: "喇叭口放音", note: "單簧片 · 錐形管身" },
  id: { a: "Gelombang Berdiri Kolom Udara", b: "Lubang Nada", c: "Tahap Aktif", fund: "Fundamental", oct: "Harmonik ke-2 · oktaf", s0: "REED BERGETAR", s1: "PIPA KERUCUT", s2: "TUTS & BANTALAN", s3: "LUBANG NADA", s4: "KUNCI OKTAF", s5: "CORONG BERSUARA", note: "Reed Tunggal · Pipa Kerucut" },
  ja: { a: "円錐管の気柱定常波", b: "トーンホール", c: "作動段階", fund: "基音", oct: "第2倍音 · オクターブ上", s0: "リード振動", s1: "円錐管", s2: "キーとタンポ", s3: "音孔で音高決定", s4: "オクターブキー", s5: "ベルから放音", note: "シングルリード · 円錐管" },
  fr: { a: "Onde stationnaire colonne d’air", b: "Cheminées", c: "Étape active", fund: "Fondamentale", oct: "2e harmonique · octave", s0: "ANCHE VIBRE", s1: "PERCE CONIQUE", s2: "CLÉS & TAMPONS", s3: "TROUS & HAUTEUR", s4: "CLÉ D’OCTAVE", s5: "PAVILLON RAYONNE", note: "Anche simple · Perce conique" },
};
function paintSaxophone(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SAXL[lg] || SAXL.en, S = saxophoneState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 1 || st === 4 || st === 5, T.a, fs); frame(1, st === 2 || st === 3, T.b, fs); frame(2, st === 0, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) * 0.5 + 2, amp = (y1 - y0) * 0.3;
    // conical bore outline
    g.strokeStyle = "#d6a94e"; g.lineWidth = 1.2; g.beginPath();
    g.moveTo(x0 + 4, cy - 4); g.lineTo(x0 + w - 4, cy - (y1 - y0) * 0.4); g.moveTo(x0 + 4, cy + 4); g.lineTo(x0 + w - 4, cy + (y1 - y0) * 0.4); g.stroke();
    const mode = S.octave > 0.5 ? 2 : 1, eff = Math.max(0.3, S.openLen);
    g.strokeStyle = mode === 2 ? "#a855f7" : "#38bdf8"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const f = i / 60, px = x0 + 4 + f * (w - 8);
      const env = f <= eff ? Math.sin((f / eff) * Math.PI * mode) : 0;
      const py = cy - env * Math.cos(tc * 9) * amp * S.wave;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    if (mode === 2) { const nx = x0 + 4 + eff * 0.5 * (w - 8); g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(nx, cy, 2.5, 0, TAU); g.fill(); }
    fit(mode === 2 ? T.oct : T.fund, x0 + w / 2, H - (small ? 6 : 8), w - 8, fs2 - 1.2, true, "center", mode === 2 ? "#a855f7" : "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const n = 6, sp = w / n, r = Math.min(sp * 0.32, small ? 4 : 5.5), hy = small ? 36 : 43;
    for (let i = 0; i < n; i++) {
      const closed = i < S.closed, hx = x0 + sp * (i + 0.5);
      g.beginPath(); g.arc(hx, hy, r, 0, TAU);
      g.fillStyle = closed ? "#b3262e" : (document.documentElement.dataset.theme === "dark" ? "#0b1220" : "#ffffff"); g.fill();
      g.strokeStyle = closed ? "#ef4444" : "#22c55e"; g.lineWidth = 1.5; g.stroke();
    }
    const oc = S.octave > 0.5;
    fit(oc ? "Octave vent OPEN" : S.closed + " closed · " + (n - S.closed) + " open", cx, small ? 52 : 60, w, fs2 - 0.8, true, "center", oc ? "#a855f7" : C.ink);
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#38bdf8", "#ef4444", "#22c55e", "#a855f7", "#fb923c"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintSaxophone.cols = [0.46, 0.26, 0.28];
export const makeSaxophoneHud = () => makeHud("saxophone", "saxophone-hud", "🎷", "Hide / show diagram", paintSaxophone);

// ── #82 Piston-Valve Trumpet (v39) ──
export const TRUMPET_T = 36, TRUMPET_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function trumpetState(tc) {
  const ph = stepIdx(TRUMPET_STEPS, tc), u = (tc - TRUMPET_STEPS[ph][0]) / 6;
  let v = [0, 0, 0];
  if (ph === 2) v = [0, u > 0.15 ? 1 : 0, 0];
  else if (ph === 3) v = u < 0.5 ? [1, 0, 0] : [0, 0, 1];
  else if (ph === 4) { const k = Math.min(6, Math.floor(u * 7)); const combos = [[1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 0]]; v = combos[k]; }
  else if (ph === 5) v = [0, 0, 0];
  const semis = v[0] * 2 + v[1] * 1 + v[2] * 3;
  const buzz = ph === 0 ? 0.3 + 0.7 * sm(u) : 1;
  return { ph, u, v, semis, buzz };
}
const TRUMPETL = {
  en: { a: "Valve State & Tube Length", b: "Harmonic Standing Wave", c: "Active Stage", s0: "LIPS BUZZ", s1: "OPEN HARMONICS", s2: "VALVE 2 · −1", s3: "VALVES 1 & 3", s4: "7 COMBINATIONS", s5: "BELL PROJECTS", note: "3 Piston Valves · 7 Combos" },
  "zh-TW": { a: "活塞狀態與管長", b: "諧波駐波", c: "運作階段", s0: "嘴唇嗡鳴", s1: "開放泛音列", s2: "第 2 活塞 −1", s3: "第 1、3 活塞", s4: "7 種組合", s5: "喇叭口投射", note: "三活塞閥 · 7 種組合" },
  id: { a: "Status Katup & Panjang Pipa", b: "Gelombang Harmonik", c: "Tahap Aktif", s0: "BIBIR BERGETAR", s1: "HARMONIK TERBUKA", s2: "KATUP 2 · −1", s3: "KATUP 1 & 3", s4: "7 KOMBINASI", s5: "CORONG MEMANCAR", note: "3 Katup Piston · 7 Kombo" },
  ja: { a: "ピストン状態と管長", b: "倍音の定常波", c: "作動段階", s0: "唇のバズ音", s1: "開放倍音列", s2: "第2ピストン −1", s3: "第1・第3ピストン", s4: "7通りの組合せ", s5: "ベルから放射", note: "3ピストンバルブ · 7組合せ" },
  fr: { a: "Pistons & longueur du tube", b: "Onde stationnaire harmonique", c: "Étape active", s0: "LÈVRES VIBRENT", s1: "HARMONIQUES", s2: "PISTON 2 · −1", s3: "PISTONS 1 & 3", s4: "7 COMBINAISONS", s5: "PAVILLON PROJETTE", note: "3 pistons · 7 combinaisons" },
};
function paintTrumpet(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TRUMPETL[lg] || TRUMPETL.en, S = trumpetState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 2 && st <= 4, T.a, fs); frame(1, st <= 1 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const names = ["V1", "V2", "V3"], semis = [2, 1, 3], cols3 = ["#f59e0b", "#22c55e", "#38bdf8"];
    const bw = Math.min(16, w / 5), gap = (w - bw * 3) / 4, top = small ? 22 : 25, bh = small ? 22 : 27;
    for (let i = 0; i < 3; i++) {
      const x = x0 + gap + i * (bw + gap), down = S.v[i];
      g.strokeStyle = cols3[i]; g.lineWidth = 1.2; g.strokeRect(x, top, bw, bh);
      const ph2 = bh * 0.42;
      g.fillStyle = down ? cols3[i] : cols3[i] + "55";
      g.fillRect(x + 2, down ? top + bh - ph2 - 2 : top + 2, bw - 4, ph2);
      fit(names[i] + (down ? "↓" : "↑"), x + bw / 2, top + bh + (small ? 9 : 10), bw + gap, fs2 - 1.2, true, "center", cols3[i]);
    }
    fit("+" + S.semis + " semitones", cx, H - (small ? 6 : 8), w, fs2 - 0.6, true, "center", S.semis ? "#f97316" : C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) / 2, amp = (y1 - y0) * 0.36;
    const nHalf = 3; // harmonic mode
    g.strokeStyle = "#fbbf24"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const f = i / 60, px = x0 + 3 + f * (w - 6);
      const py = cy - Math.sin(f * Math.PI * nHalf) * Math.cos(tc * 10) * amp * S.buzz * (1 + 0.08 * S.semis);
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.0, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#fb923c", "#22c55e", "#38bdf8", "#a855f7", "#ef4444"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintTrumpet.cols = [0.46, 0.26, 0.28];
export const makeTrumpetHud = () => makeHud("trumpet", "trumpet-hud", "🎺", "Hide / show diagram", paintTrumpet);

// ── #83 Mechanical Music Box (v40) ──
export const MBOX_T = 36, MBOX_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function musicBoxState(tc) {
  const ph = stepIdx(MBOX_STEPS, tc), u = (tc - MBOX_STEPS[ph][0]) / 6;
  const wind = ph === 0 ? sm(u) : 1 - sm(Math.min(1, (tc - 6) / 24)) * 0.6;
  const run = ph === 0 ? 0 : ph === 1 ? sm(Math.min(1, u * 2)) : 1;
  const gov = ph === 0 ? 0 : ph === 1 ? 0.5 * sm(u) : ph === 2 ? 0.5 + 0.5 * sm(u) : 1;
  const pluck = ph < 3 ? 0 : ph === 3 ? sm(u) : 1;
  const res = ph === 5 ? 0.4 + 0.6 * sm(u) : ph >= 3 ? 0.3 : 0;
  const brake = ph === 0 ? 1 : 0;
  const rpm = gov * 2400 * (ph === 2 ? 0.85 + 0.15 * Math.sin(tc * 3) * (1 - sm(u)) : 1);
  return { ph, u, wind, run, gov, pluck, res, brake, rpm };
}
const MBOXL = {
  en: { a: "Tuned Comb Teeth · Bass → Treble", b: "Air Governor", c: "Active Stage", bass: "bass", treble: "treble", s0: "WIND SPRING", s1: "GEAR TRAIN", s2: "GOVERNOR", s3: "PINS LIFT TEETH", s4: "TEETH SNAP & RING", s5: "BOX RESONATES", note: "Pinned Cylinder · Air Governor" },
  "zh-TW": { a: "調音音梳齒 · 低音 → 高音", b: "空氣調速器", c: "運作階段", bass: "低音", treble: "高音", s0: "上緊發條", s1: "減速齒輪", s2: "調速飛輪", s3: "凸點撥齒", s4: "梳齒彈回發聲", s5: "木箱共鳴", note: "凸點音筒 · 空氣調速器" },
  id: { a: "Gigi Sisir Bernada · Bas → Trebel", b: "Governor Udara", c: "Tahap Aktif", bass: "bas", treble: "trebel", s0: "PUTAR PER", s1: "RODA GIGI", s2: "GOVERNOR", s3: "PIN MENGANGKAT", s4: "GIGI BERDENTING", s5: "KOTAK BERGEMA", note: "Silinder Berpin · Governor Udara" },
  ja: { a: "音階付き櫛歯 · 低音 → 高音", b: "空気ガバナー", c: "作動段階", bass: "低音", treble: "高音", s0: "ぜんまい巻き上げ", s1: "減速歯車", s2: "ガバナー", s3: "ピンが歯を弾く", s4: "歯が戻って発音", s5: "木箱が共鳴", note: "ピン付きシリンダー · 空気ガバナー" },
  fr: { a: "Dents du peigne · grave → aigu", b: "Régulateur à ailettes", c: "Étape active", bass: "grave", treble: "aigu", s0: "REMONTAGE", s1: "ENGRENAGES", s2: "RÉGULATEUR", s3: "PICOTS SOULÈVENT", s4: "DENTS VIBRENT", s5: "CAISSE RÉSONNE", note: "Cylindre à picots · Régulateur" },
};
function paintMusicBox(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MBOXL[lg] || MBOXL.en, S = musicBoxState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 3 || st === 4, T.a, fs); frame(1, st === 0 || st === 1 || st === 2, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const n = 18, sp = (w - 8) / n, base = y1 - 3;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), len = (y1 - y0 - 8) * (0.95 - f * 0.5);
      const phase = (tc * 1.7 + i * 0.37) % 1;
      const hit = S.pluck * (phase < 0.3 ? 1 - phase / 0.3 : 0);
      const x = x0 + 4 + sp * i + sp * 0.2, bw = sp * 0.6;
      const col = f < 0.5 ? "#f59e0b" : "#38bdf8";
      g.fillStyle = hit > 0.05 ? col : col + "55";
      g.fillRect(x, base - len, bw, len);
      if (hit > 0.05) { g.strokeStyle = col; g.lineWidth = 1; for (let k = 1; k <= 2; k++) { g.beginPath(); g.arc(x + bw / 2, base - len - 2, 2 + k * 2.5 * hit, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } }
    }
    fit(T.bass, x0 + 4, H - (small ? 6 : 8), w * 0.4, fs2 - 1.4, true, "left", "#f59e0b");
    fit(T.treble, x0 + w - 3, H - (small ? 6 : 8), w * 0.4, fs2 - 1.4, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const by = small ? 26 : 30, bh = small ? 9 : 11;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, by, w, bh);
    const k = Math.max(0, Math.min(1, S.rpm / 2600));
    g.fillStyle = "#22d3ee"; g.fillRect(x0 + 1, by + 1, (w - 2) * k, bh - 2);
    fit(Math.round(S.rpm) + " rpm", cx, by + bh + (small ? 11 : 13), w, fs2 - 0.6, true, "center", "#0891b2");
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.4, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#fb923c", "#22d3ee", "#ef4444", "#38bdf8", "#22c55e"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintMusicBox.cols = [0.46, 0.26, 0.28];
export const makeMusicBoxHud = () => makeHud("musicBox", "musicbox-hud", "🎶", "Hide / show diagram", paintMusicBox);

// ── #84 Acoustic Guitar (v40) ──
export const GUITAR_T = 36, GUITAR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function guitarState(tc) {
  const ph = stepIdx(GUITAR_STEPS, tc), u = (tc - GUITAR_STEPS[ph][0]) / 6;
  const tune = ph === 0 ? 1 - sm(Math.max(0, (u - 0.7) / 0.3)) : 0;
  const finger = ph === 1 ? sm(Math.min(1, u * 2)) : ph === 2 ? 1 - sm(Math.max(0, (u - 0.5) / 0.5)) : 0;
  const pluck = ph === 2 ? 1 : ph >= 3 ? 0.6 : 0;
  const vib = ph === 2 ? sm(Math.min(1, u * 2.5)) : ph >= 3 ? 1 : ph === 1 ? 0.3 : 0.1;
  const bridge = ph === 3 ? sm(u) : ph >= 4 ? 1 : ph === 2 ? 0.3 * sm(u) : 0;
  const top = ph === 3 ? 0.4 * sm(u) : ph === 4 ? 0.4 + 0.6 * sm(u) : ph === 5 ? 1 : 0;
  const brace = ph === 4 ? sm(u) : ph === 5 ? 1 : 0;
  const helm = ph === 5 ? sm(u) : 0;
  return { ph, u, tune, finger, pluck, vib, bridge, top, brace, helm };
}
const GUITARL = {
  en: { a: "String Wave & Soundhole Air", b: "Bridge · X-Bracing", c: "Active Stage", str: "string", air: "air", br: "BRIDGE", xb: "X-BRACE", s0: "TUNE TENSION", s1: "FRET LENGTH", s2: "PLUCKED WAVE", s3: "BRIDGE DRIVES TOP", s4: "X-BRACING FLEX", s5: "HELMHOLTZ BASS", note: "X-Bracing · Helmholtz Cavity" },
  "zh-TW": { a: "琴弦波形與音孔空氣", b: "琴橋 · X 型音樑", c: "運作階段", str: "弦", air: "空氣", br: "琴橋", xb: "X 音樑", s0: "旋鈕調張力", s1: "琴格定弦長", s2: "撥弦駐波", s3: "琴橋推動面板", s4: "X 音樑彈性", s5: "共鳴腔低音", note: "X 型音樑 · 赫姆霍茲共鳴腔" },
  id: { a: "Gelombang Senar & Udara Lubang", b: "Bridge · X-Bracing", c: "Tahap Aktif", str: "senar", air: "udara", br: "BRIDGE", xb: "X-BRACE", s0: "SETEL TEGANGAN", s1: "FRET ATUR PANJANG", s2: "GELOMBANG PETIK", s3: "BRIDGE GERAKKAN", s4: "X-BRACING LENTUR", s5: "BASS HELMHOLTZ", note: "X-Bracing · Rongga Helmholtz" },
  ja: { a: "弦の波形とサウンドホールの空気", b: "ブリッジ · X ブレーシング", c: "作動段階", str: "弦", air: "空気", br: "ブリッジ", xb: "X 支柱", s0: "ペグで張力調整", s1: "フレットで弦長", s2: "弾いた弦の波", s3: "ブリッジが響板へ", s4: "X 支柱がたわむ", s5: "ヘルムホルツ低音", note: "X ブレーシング · ヘルムホルツ共鳴" },
  fr: { a: "Onde de corde & air de la rosace", b: "Chevalet · barrage en X", c: "Étape active", str: "corde", air: "air", br: "CHEVALET", xb: "BARRAGE X", s0: "TENSION", s1: "FRETTE & LONGUEUR", s2: "CORDE PINCÉE", s3: "CHEVALET → TABLE", s4: "BARRAGE EN X", s5: "BASSE HELMHOLTZ", note: "Barrage en X · Cavité de Helmholtz" },
};
function paintGuitar(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = GUITARL[lg] || GUITARL.en, S = guitarState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 1 || st === 2 || st === 5, T.a, fs); frame(1, st === 0 || st === 3 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const split = x0 + w * 0.6, cy = (y0 + y1) * 0.5;
    const sw = split - x0 - 10, node = S.finger > 0.5 ? 0.3 : 0;
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const f = i / 60, px = x0 + 5 + f * sw;
      const env = f < node ? 0 : Math.sin(((f - node) / (1 - node)) * Math.PI);
      const py = cy - env * Math.sin(tc * 14) * (y1 - y0) * 0.36 * S.vib;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    if (node > 0) { g.fillStyle = "#ef4444"; g.beginPath(); g.arc(x0 + 5 + node * sw, cy, 2.6, 0, TAU); g.fill(); }
    g.strokeStyle = C.grid; g.beginPath(); g.moveTo(split, y0); g.lineTo(split, y1); g.stroke();
    // soundhole air: plug oscillation
    const ax0 = split + 6, aw = x0 + w - ax0 - 5, acx = ax0 + aw / 2;
    g.strokeStyle = "#8a5a2b"; g.lineWidth = 1.4; g.beginPath(); g.arc(acx, cy, Math.min(aw, y1 - y0) * 0.36, 0, TAU); g.stroke();
    const puff = S.helm * (0.5 + 0.5 * Math.sin(tc * 10));
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6;
    for (let k = 1; k <= 3; k++) { g.globalAlpha = S.helm * (1 - k * 0.22); g.beginPath(); g.arc(acx, cy, Math.min(aw, y1 - y0) * (0.36 + k * 0.07 + puff * 0.05), Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    g.globalAlpha = 1;
    fit(T.str + " " + Math.round(S.vib * 100) + "%", split - 4, H - (small ? 6 : 8), sw, fs2 - 1.4, true, "right", "#f59e0b");
    fit(T.air, x0 + w - 3, H - (small ? 6 : 8), aw, fs2 - 1.4, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    [[T.br, S.bridge, "#fb923c", small ? 23 : 26], [T.xb, S.brace, "#a855f7", small ? 40 : 46]].forEach(([lab, val, col, yy]) => {
      fit(lab, x0, yy + (small ? 7 : 8), w * 0.45, fs2 - 1.2, true, "left", col);
      const bx = x0 + w * 0.46, bw = w * 0.54;
      g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(bx, yy, bw, small ? 8 : 9);
      g.fillStyle = col; g.fillRect(bx + 1, yy + 1, (bw - 2) * Math.max(0, Math.min(1, val)), (small ? 8 : 9) - 2);
    });
    fit(T.note, cx, H - (small ? 6 : 8), w, fs2 - 1.4, false, "center", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#fb923c", "#38bdf8", "#ef4444", "#a855f7", "#22c55e"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintGuitar.cols = [0.42, 0.29, 0.29];
export const makeGuitarHud = () => makeHud("acousticGuitar", "guitar-hud", "🎸", "Hide / show diagram", paintGuitar);

// ── #85 Violin (v40) ──
export const VIOLIN_T = 36, VIOLIN_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function violinState(tc) {
  const ph = stepIdx(VIOLIN_STEPS, tc), u = (tc - VIOLIN_STEPS[ph][0]) / 6;
  const bow = ph === 0 ? 0.3 + 0.7 * sm(u) : 1;
  const finger = ph === 1 ? sm(Math.min(1, u * 2)) : ph >= 2 ? 0.6 : 0;
  const vibrato = ph === 1 ? sm(Math.max(0, (u - 0.4) / 0.3)) : 0;
  const vib = ph === 0 ? 0.3 + 0.7 * sm(u) : 1;
  const bridge = ph === 2 ? sm(u) : ph >= 3 ? 1 : ph <= 1 ? 0.3 : 0;
  const post = ph === 3 ? sm(u) : ph >= 4 ? 1 : 0;
  const bar = ph === 4 ? sm(u) : ph === 5 ? 1 : 0;
  const res = ph === 5 ? 0.4 + 0.6 * sm(u) : ph >= 3 ? 0.25 : 0;
  return { ph, u, bow, finger, vibrato, vib, bridge, post, bar, res };
}
const VIOLINL = {
  en: { a: "Bow Stick-Slip Sawtooth", b: "Soundpost · Bass Bar", c: "Active Stage", stick: "stick", slip: "slip", top: "TOP", back: "BACK", sp: "post", bb: "bar", s0: "STICK-SLIP BOW", s1: "FINGER & VIBRATO", s2: "BRIDGE ROCKS", s3: "SOUNDPOST", s4: "BASS BAR", s5: "F-HOLES RADIATE", note: "Stick-Slip Bow · Soundpost" },
  "zh-TW": { a: "弓弦黏滑鋸齒波", b: "音柱 · 低音樑", c: "運作階段", stick: "黏住", slip: "滑開", top: "面板", back: "背板", sp: "音柱", bb: "低音樑", s0: "弓弦黏滑", s1: "按弦與揉弦", s2: "琴橋搖動", s3: "音柱傳振", s4: "低音樑分散", s5: "F 孔放音", note: "黏滑運弓 · 音柱" },
  id: { a: "Gergaji Stick-Slip Busur", b: "Soundpost · Bass Bar", c: "Tahap Aktif", stick: "lengket", slip: "lepas", top: "ATAS", back: "BELAKANG", sp: "tiang", bb: "balok", s0: "BUSUR STICK-SLIP", s1: "JARI & VIBRATO", s2: "BRIDGE BERGOYANG", s3: "SOUNDPOST", s4: "BASS BAR", s5: "LUBANG-F", note: "Busur Stick-Slip · Soundpost" },
  ja: { a: "弓のスティックスリップ鋸歯波", b: "魂柱 · バスバー", c: "作動段階", stick: "固着", slip: "滑り", top: "表板", back: "裏板", sp: "魂柱", bb: "バスバー", s0: "弓のスティックスリップ", s1: "押弦とビブラート", s2: "駒が揺れる", s3: "魂柱が伝える", s4: "バスバーが分散", s5: "F 字孔から放音", note: "スティックスリップ · 魂柱" },
  fr: { a: "Dent de scie adhérence-glissement", b: "Âme · barre d’harmonie", c: "Étape active", stick: "adhère", slip: "glisse", top: "TABLE", back: "FOND", sp: "âme", bb: "barre", s0: "ARCHET STICK-SLIP", s1: "DOIGT & VIBRATO", s2: "CHEVALET OSCILLE", s3: "ÂME", s4: "BARRE", s5: "OUÏES RAYONNENT", note: "Archet stick-slip · Âme" },
};
function paintViolin(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = VIOLINL[lg] || VIOLINL.en, S = violinState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1, T.a, fs); frame(1, st === 2 || st === 3 || st === 4, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) * 0.5, amp = (y1 - y0) * 0.34 * S.vib, cycles = 3;
    g.strokeStyle = "#ef4444"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const f = i / 120, phs = ((f * cycles - tc * 1.2) % 1 + 1) % 1;
      const saw = phs < 0.78 ? phs / 0.78 * 2 - 1 : 1 - (phs - 0.78) / 0.22 * 2;
      const px = x0 + 4 + f * (w - 8), py = cy - saw * amp;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    fit(T.stick + " / " + T.slip, x0 + w / 2, H - (small ? 6 : 8), w - 8, fs2 - 1.4, true, "center", "#ef4444");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const topV = Math.max(S.bridge * 0.6, S.bar, S.res), backV = Math.max(S.post, S.res * 0.9);
    const bw = w * 0.3, yb = H - (small ? 19 : 22), yt = small ? 24 : 28, mh = yb - yt;
    [[x0 + w * 0.14, topV, "#f59e0b", T.top], [x0 + w * 0.56, backV, "#fb923c", T.back]].forEach(([x, v, col, lab]) => {
      g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x, yt, bw, mh);
      g.fillStyle = col; const hh = mh * Math.max(0, Math.min(1, v)); g.fillRect(x + 1, yb - hh + 0.5, bw - 2, Math.max(0, hh - 1));
      fit(lab, x + bw / 2, H - (small ? 6 : 8), bw + 8, fs2 - 1.6, true, "center", col);
    });
    // coupling posts between plates
    g.strokeStyle = S.post > 0.1 ? "#ef4444" : C.grid; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + w * 0.14 + bw + 2, yt + mh * 0.35); g.lineTo(x0 + w * 0.56 - 2, yt + mh * 0.35); g.stroke();
    fit(T.sp, cx, yt + mh * 0.35 - 3, w * 0.14, fs2 - 2, true, "center", S.post > 0.1 ? "#ef4444" : C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#ef4444", "#fb923c", "#f59e0b", "#ef4444", "#a855f7", "#22c55e"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintViolin.cols = [0.44, 0.27, 0.29];
export const makeViolinHud = () => makeHud("violin", "violin-hud", "🎻", "Hide / show diagram", paintViolin);


// ── #86 Pipe Organ (v41) ──
export const ORGAN_T = 36, ORGAN_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function pipeOrganState(tc) {
  const ph = stepIdx(ORGAN_STEPS, tc), u = (tc - ORGAN_STEPS[ph][0]) / 6;
  const fill = ph === 0 ? 0.25 + 0.75 * sm(u) : 1 - 0.15 * sm(Math.min(1, (tc - 6) / 30));
  const wind = ph === 0 ? 0.3 * sm(u) : 1;
  const stop2 = ph < 2 ? 0 : ph === 2 ? sm(Math.min(1, u * 1.5)) : ph === 5 ? 1 : 0.0;
  const stop3 = ph < 2 ? 0 : ph === 2 ? sm(Math.max(0, (u - 0.4) * 1.6)) : ph === 5 ? 1 : 0;
  const key = ph === 3 ? sm(Math.min(1, u * 2.5)) : ph >= 4 ? 1 : 0;
  const speak = ph === 3 ? 0.3 * sm(Math.max(0, (u - 0.4) * 1.6)) : ph === 4 ? 0.3 + 0.7 * sm(u) : ph === 5 ? 1 : 0;
  const pressure = wind * (0.9 + 0.1 * Math.sin(tc * 2.5)) * (ph >= 3 ? 0.92 : 1);
  return { ph, u, fill, wind, stop2, stop3, key, speak, pressure };
}
const ORGANL = {
  en: { a: "Wind Pressure in Chest", b: "Stop Sliders & Ranks", c: "Active Stage", pr: "pressure", fl: "flue", rd: "reed", s0: "PUMP BELLOWS", s1: "WIND TO CHEST", s2: "DRAW STOPS", s3: "KEY → PALLET", s4: "FLUE PIPE SPEAKS", s5: "FULL ORGAN CHORUS" },
  "zh-TW": { a: "風箱內風壓", b: "音栓滑板與音管列", c: "運作階段", pr: "風壓", fl: "唇管", rd: "簧管", s0: "踩風箱送風", s1: "風進入風箱", s2: "拉出音栓", s3: "琴鍵→音閥", s4: "唇管發聲", s5: "全管風琴齊鳴" },
  id: { a: "Tekanan Angin di Peti", b: "Slider Register & Deret", c: "Tahap Aktif", pr: "tekanan", fl: "flue", rd: "reed", s0: "POMPA BELLOWS", s1: "ANGIN KE PETI", s2: "TARIK REGISTER", s3: "TUTS → PALET", s4: "PIPA FLUE BUNYI", s5: "ORGEL PENUH" },
  ja: { a: "ウィンドチェストの風圧", b: "ストップスライダーとパイプ列", c: "作動段階", pr: "風圧", fl: "フルー管", rd: "リード管", s0: "ふいごで送風", s1: "風がチェストへ", s2: "ストップを引く", s3: "鍵→パレット", s4: "フルー管が鳴る", s5: "全パイプ斉鳴" },
  fr: { a: "Pression dans le sommier", b: "Registres & jeux", c: "Étape active", pr: "pression", fl: "bouche", rd: "anche", s0: "SOUFFLETS", s1: "VENT → SOMMIER", s2: "TIRER REGISTRES", s3: "TOUCHE → SOUPAPE", s4: "TUYAU À BOUCHE", s5: "GRAND CHŒUR" },
};
function paintPipeOrgan(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ORGANL[lg] || ORGANL.en, S = pipeOrganState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1, T.a, fs); frame(1, st === 2 || st === 4 || st === 5, T.b, fs); frame(2, st === 3, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    // pressure trace
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const f = i / 60, tt = tc - (1 - f) * 6;
      const ps = tt < 0 ? 0 : pipeOrganState(((tt % 36) + 36) % 36).pressure;
      const wob = ps * (st === 0 ? 0.06 * Math.sin(f * 30) : 0.015 * Math.sin(f * 40));
      const py = y1 - 3 - (y1 - y0 - 6) * c01(ps * 0.85 + wob);
      i ? g.lineTo(x0 + 3 + f * (w - 6), py) : g.moveTo(x0 + 3, py);
    }
    g.stroke();
    fit(T.pr + " " + Math.round(S.pressure * 100) + "%", x0 + w - 3, H - (small ? 6 : 8), w, fs2 - 1.4, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14;
    const rows = [[T.fl + " I", 1, "#c9ced6"], [T.fl + " II", S.stop2, "#94a3b8"], [T.rd, S.stop3, "#d6a94e"]];
    rows.forEach(([lab, on, col], i) => {
      const yy = (small ? 22 : 25) + i * (small ? 12 : 14);
      fit(lab, x0, yy + 7, w * 0.42, fs2 - 1.4, true, "left", col);
      const bx = x0 + w * 0.44, bw = w * 0.56;
      g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(bx, yy + 1, bw, small ? 7 : 8);
      // slider with holes
      const n = 6, off = (1 - on) * 0.5 / n;
      for (let k = 0; k < n; k++) { const hx = bx + bw * ((k + 0.5) / n); g.fillStyle = C.grid; g.beginPath(); g.arc(hx, yy + 1 + (small ? 3.5 : 4), 2, 0, TAU); g.fill();
        g.fillStyle = on > 0.5 ? col : col + "55"; g.beginPath(); g.arc(hx + bw * off - (1 - on) * bw * 0.08, yy + 1 + (small ? 3.5 : 4), 1.6, 0, TAU); g.fill(); }
    });
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#38bdf8", "#a855f7", "#ef4444", "#fbbf24", "#22c55e"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintPipeOrgan.cols = [0.4, 0.32, 0.28];
export const makePipeOrganHud = () => makeHud("pipeOrgan", "pipeorgan-hud", "⛪", "Hide / show diagram", paintPipeOrgan);

// ── #87 Accordion (v41) ──
export const ACC_T = 36, ACC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function accordionState(tc) {
  const ph = stepIdx(ACC_STEPS, tc), u = (tc - ACC_STEPS[ph][0]) / 6;
  const open = ph === 0 ? sm(u) : ph === 1 ? 1 - sm(u) : 0.35 + 0.25 * Math.sin((tc - 12) * 0.8) ** 2;
  const intake = ph === 0 ? 1 : 0;
  const press = ph === 0 ? 0.2 : ph === 1 ? 0.3 + 0.7 * sm(u) : 0.85;
  const treble = ph === 2 ? sm(Math.min(1, u * 2.5)) : ph >= 3 ? 1 : 0;
  const bass = ph === 4 ? sm(Math.min(1, u * 2.5)) : ph === 5 ? 1 : 0;
  const reed = ph === 2 ? 0.3 * sm(u) : ph >= 3 ? 1 : 0;
  const reg = ph === 5 ? sm(Math.min(1, u * 2)) : 0;
  const sound = ph >= 3 ? (ph === 5 ? 1 : 0.8) : 0;
  return { ph, u, open, intake, press, treble, bass, reed, reg, sound };
}
const ACCL = {
  en: { a: "Bellows Opening & Pressure", b: "Free Reed Vibration", c: "Active Stage", op: "open", reed: "reed", s0: "DRAW BELLOWS", s1: "SQUEEZE · PRESSURE", s2: "TREBLE KEY", s3: "REED SINGS", s4: "STRADELLA BASS", s5: "REGISTERS" },
  "zh-TW": { a: "風箱開合與氣壓", b: "自由簧片振動", c: "運作階段", op: "開度", reed: "簧片", s0: "拉開風箱", s1: "壓回·增壓", s2: "右手琴鍵", s3: "簧片發聲", s4: "斯特拉代拉低音", s5: "音栓變換" },
  id: { a: "Bukaan Bellow & Tekanan", b: "Getaran Lidah Bebas", c: "Tahap Aktif", op: "buka", reed: "lidah", s0: "TARIK BELLOW", s1: "TEKAN · TEKANAN", s2: "TUTS TREBEL", s3: "LIDAH BERBUNYI", s4: "BAS STRADELLA", s5: "REGISTER" },
  ja: { a: "蛇腹の開閉と圧力", b: "フリーリードの振動", c: "作動段階", op: "開き", reed: "リード", s0: "蛇腹を開く", s1: "押して加圧", s2: "右手の鍵盤", s3: "リードが鳴る", s4: "ストラデッラ低音", s5: "レジスター" },
  fr: { a: "Ouverture du soufflet & pression", b: "Vibration de l’anche libre", c: "Étape active", op: "ouvert.", reed: "anche", s0: "TIRER SOUFFLET", s1: "PRESSER", s2: "TOUCHE MAIN DROITE", s3: "ANCHE VIBRE", s4: "BASSES STRADELLA", s5: "REGISTRES" },
};
function paintAccordion(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ACCL[lg] || ACCL.en, S = accordionState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1, T.a, fs); frame(1, st === 2 || st === 3 || st === 4, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2, mid = x0 + w / 2, half = 6 + (w / 2 - 14) * (0.25 + 0.75 * S.open);
    const n = 8;
    g.strokeStyle = "#94a3b8"; g.lineWidth = 1.4;
    for (const side of [-1, 1]) {
      g.beginPath();
      for (let k = 0; k <= n; k++) { const f = k / n, x = mid + side * half * f, yy = cy + (k % 2 ? 1 : -1) * (y1 - y0) * 0.3; k ? g.lineTo(x, yy) : g.moveTo(x, yy); }
      g.stroke();
      g.fillStyle = side < 0 ? "#1f2937" : "#b3122b"; g.fillRect(mid + side * half + (side < 0 ? -6 : 0), cy - (y1 - y0) * 0.38, 6, (y1 - y0) * 0.76);
    }
    fit(T.op + " " + Math.round(S.open * 100) + "%", x0 + 3, H - (small ? 6 : 8), w * 0.5, fs2 - 1.4, true, "left", "#94a3b8");
    fit(Math.round(S.press * 100) + "%", x0 + w - 3, H - (small ? 6 : 8), w * 0.45, fs2 - 1.4, true, "right", "#f59e0b");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2, px0 = x0 + 4, pw = w - 8;
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.beginPath(); g.moveTo(px0, cy); g.lineTo(px0 + pw, cy); g.stroke();
    const amp = S.reed * Math.max(S.treble, S.bass);
    g.strokeStyle = "#e6c15a"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 30; i++) { const f = i / 30, x = px0 + f * pw * 0.92; const yy = cy + f * f * Math.sin(tc * 22) * (y1 - y0) * 0.32 * amp; i ? g.lineTo(x, yy) : g.moveTo(x, yy); }
    g.stroke();
    g.fillStyle = "#64748b"; g.fillRect(px0 - 2, cy - 4, 3, 8);
    fit(T.reed + " " + Math.round(amp * 100) + "%", x0 + w - 3, H - (small ? 6 : 8), w, fs2 - 1.4, true, "right", "#e6c15a");
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#38bdf8", "#f59e0b", "#ef4444", "#fbbf24", "#fb923c", "#22c55e"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintAccordion.cols = [0.4, 0.32, 0.28];
export const makeAccordionHud = () => makeHud("accordion", "accordion-hud", "🪗", "Hide / show diagram", paintAccordion);

// ── #88 Drum Kit (v41) ──
export const DRUM_T = 36, DRUM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function drumKitState(tc) {
  const ph = stepIdx(DRUM_STEPS, tc), u = (tc - DRUM_STEPS[ph][0]) / 6;
  const kick = ph === 0 ? sm(Math.min(1, u * 2)) : ph >= 1 ? 1 : 0;
  const bass = ph === 1 ? sm(u) : ph >= 2 ? 0.6 : 0;
  const snares = ph === 2 ? sm(Math.min(1, u * 1.5)) : ph >= 3 ? 1 : 0;
  const stick = ph === 3 ? sm(Math.min(1, u * 2)) : ph >= 4 ? 0.6 : 0;
  const buzz = stick * snares;
  const hh = ph === 4 ? 0.5 + 0.5 * Math.sin(u * TAU * 1.5 - Math.PI / 2) : ph === 5 ? 0.5 + 0.5 * Math.sin(tc * 3) : 0;
  const hhSound = ph === 4 ? sm(u) : ph === 5 ? 0.7 : 0;
  const toms = ph === 5 ? sm(u) : 0;
  return { ph, u, kick, bass, snares, stick, buzz, hh, hhSound, toms };
}
const DRUML = {
  en: { a: "Bass Pedal Cam & Beater", b: "Snare Wires & Hi-Hat", c: "Active Stage", cam: "cam", bt: "beater", sn: "snares", hh: "hi-hat", s0: "PEDAL TURNS CAM", s1: "BEATER → BASS DRUM", s2: "THROW-OFF ON", s3: "SNARE BUZZ", s4: "HI-HAT LINKAGE", s5: "FULL KIT GROOVE" },
  "zh-TW": { a: "大鼓踏板凸輪與鼓槌", b: "響弦與腳踏鈸", c: "運作階段", cam: "凸輪", bt: "鼓槌", sn: "響弦", hh: "腳踏鈸", s0: "踏板轉動凸輪", s1: "鼓槌擊大鼓", s2: "響弦開關開啟", s3: "響弦沙沙聲", s4: "腳踏鈸連桿", s5: "全鼓組合奏" },
  id: { a: "Cam Pedal Bass & Pemukul", b: "Senar Snare & Hi-Hat", c: "Tahap Aktif", cam: "cam", bt: "pemukul", sn: "snare", hh: "hi-hat", s0: "PEDAL PUTAR CAM", s1: "PEMUKUL → BASS", s2: "TUAS SNARE ON", s3: "SNARE BERDESIS", s4: "LINK HI-HAT", s5: "GROOVE LENGKAP" },
  ja: { a: "バスドラムペダルのカムとビーター", b: "スナッピーとハイハット", c: "作動段階", cam: "カム", bt: "ビーター", sn: "スナッピー", hh: "ハイハット", s0: "ペダルがカムを回す", s1: "ビーターが打つ", s2: "スナッピーON", s3: "スネアの響き", s4: "ハイハット連動", s5: "フルキット" },
  fr: { a: "Came de pédale & batte", b: "Timbres & charleston", c: "Étape active", cam: "came", bt: "batte", sn: "timbres", hh: "charl.", s0: "PÉDALE → CAME", s1: "BATTE → GROSSE CAISSE", s2: "DÉCLENCHEUR ON", s3: "CAISSE CLAIRE", s4: "TRINGLERIE CHARLESTON", s5: "GROOVE COMPLET" },
};
function paintDrumKit(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DRUML[lg] || DRUML.en, S = drumKitState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1, T.a, fs); frame(1, st === 2 || st === 3 || st === 4, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const k = S.kick * Math.max(0, Math.sin(tc * 3.2)) ** 3;
    const cx = x0 + w * 0.28, cy = y0 + (y1 - y0) * 0.38, r = Math.min(w * 0.14, (y1 - y0) * 0.28);
    g.strokeStyle = "#94a3b8"; g.lineWidth = 1.6; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
    const ang = -Math.PI / 2 + 0.9 * k;
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ang + 0.6) * r * 2.2, cy + Math.cos(ang + 0.6) * r * 2.2); g.stroke();
    g.fillStyle = "#e8e2d4"; g.beginPath(); g.arc(cx + Math.sin(ang + 0.6) * r * 2.2, cy + Math.cos(ang + 0.6) * r * 2.2, 3.2, 0, TAU); g.fill();
    // bass drum head
    const hx = x0 + w * 0.82;
    g.strokeStyle = "#9e1b2e"; g.lineWidth = 2; g.beginPath(); g.moveTo(hx + 3 * k, y0 + 3); g.lineTo(hx - 2 * k, y1 - 3); g.stroke();
    fit(T.cam + " " + Math.round(k * 100) + "%", x0 + 3, H - (small ? 6 : 8), w * 0.5, fs2 - 1.4, true, "left", "#f59e0b");
    fit(T.bt, x0 + w - 3, H - (small ? 6 : 8), w * 0.45, fs2 - 1.4, true, "right", "#fb923c");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 23 : 26;
    [[T.sn, S.buzz, "#fb7185", y0], [T.hh, S.hh, "#fde047", y0 + (small ? 16 : 19)]].forEach(([lab, val, col, yy]) => {
      fit(lab, x0, yy + (small ? 7 : 8), w * 0.42, fs2 - 1.2, true, "left", col);
      const bx = x0 + w * 0.44, bw = w * 0.56;
      g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(bx, yy, bw, small ? 8 : 9);
      g.fillStyle = col; g.fillRect(bx + 1, yy + 1, (bw - 2) * c01(val), (small ? 8 : 9) - 2);
    });
    fit(S.snares > 0.5 ? "ON" : "OFF", x0 + w - 3, H - (small ? 6 : 8), w * 0.4, fs2 - 1.4, true, "right", S.snares > 0.5 ? "#22c55e" : C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#fb923c", "#fb7185", "#ef4444", "#fde047", "#22c55e"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintDrumKit.cols = [0.4, 0.32, 0.28];
export const makeDrumKitHud = () => makeHud("drumKit", "drumkit-hud", "🥁", "Hide / show diagram", paintDrumKit);


// ── #89 Concert Pedal Harp (v42) ──
export const HARP_T = 36, HARP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function concertHarpState(tc) {
  const ph = stepIdx(HARP_STEPS, tc), u = (tc - HARP_STEPS[ph][0]) / 6;
  const pluck = ph === 0 ? sm(Math.min(1, u * 3)) : 1;
  const vib = ph === 0 ? sm(Math.min(1, u * 3)) * (1 - 0.3 * u) : ph === 5 ? 1 : 0.55;
  // pedal position 0 (flat, top notch) -> 1 (natural) -> 2 (sharp, bottom notch)
  const pedal = ph <= 1 ? 0 : ph === 2 ? sm(Math.min(1, u * 1.6)) : ph === 3 ? 1 : ph === 4 ? 1 + sm(Math.min(1, u * 1.6)) : 2;
  const rod = pedal / 2;
  const discLo = Math.min(1, pedal), discHi = Math.max(0, pedal - 1);
  const shorten = discLo * 0.5 + discHi * 0.5;
  const pitch = shorten; // 0 flat .. 1 natural .. 2 sharp
  const board = ph === 5 ? sm(Math.min(1, u * 2)) : ph >= 1 ? 0.4 : 0.5 * pluck;
  return { ph, u, pluck, vib, pedal, rod, discLo, discHi, shorten, pitch, board };
}
const HARPL = {
  en: { a: "String Pitch (3 pedal positions)", b: "Double-Action Discs", c: "Active Stage", fl: "♭", na: "♮", sh: "♯", lo: "lower", hi: "upper", s0: "PLUCK OPEN STRING", s1: "PRESS 3-POSITION PEDAL", s2: "RODS MOVE IN COLUMN", s3: "LOWER DISC → NATURAL", s4: "UPPER DISC → SHARP", s5: "SOUNDBOARD RESONATES" },
  "zh-TW": { a: "弦的音高（踏板三段）", b: "雙動轉盤", c: "運作階段", fl: "♭", na: "♮", sh: "♯", lo: "下盤", hi: "上盤", s0: "撥動空弦", s1: "踩三段踏板", s2: "柱內連桿傳動", s3: "下轉盤→本位音", s4: "上轉盤→升半音", s5: "響板共鳴" },
  id: { a: "Nada Senar (3 posisi pedal)", b: "Cakram Aksi Ganda", c: "Tahap Aktif", fl: "♭", na: "♮", sh: "♯", lo: "bawah", hi: "atas", s0: "PETIK SENAR", s1: "TEKAN PEDAL", s2: "BATANG DI TIANG", s3: "CAKRAM BAWAH → NADA", s4: "CAKRAM ATAS → KRES", s5: "PAPAN SUARA BERGEMA" },
  ja: { a: "弦の音高（ペダル3段）", b: "ダブルアクション・ディスク", c: "作動段階", fl: "♭", na: "♮", sh: "♯", lo: "下", hi: "上", s0: "開放弦をはじく", s1: "3段ペダルを踏む", s2: "柱のロッドが動く", s3: "下ディスク→本位音", s4: "上ディスク→半音上げ", s5: "響板が共鳴" },
  fr: { a: "Hauteur (3 positions)", b: "Disques à double mouvement", c: "Étape active", fl: "♭", na: "♮", sh: "♯", lo: "bas", hi: "haut", s0: "PINCER LA CORDE", s1: "PÉDALE 3 POSITIONS", s2: "TRINGLES DE COLONNE", s3: "DISQUE BAS → BÉCARRE", s4: "DISQUE HAUT → DIÈSE", s5: "TABLE D’HARMONIE" },
};
function paintConcertHarp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = HARPL[lg] || HARPL.en, S = concertHarpState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 5, T.a, fs); frame(1, st === 2 || st === 3 || st === 4, T.b, fs); frame(2, st === 1, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) / 2 + 2, amp = (y1 - y0) * 0.3 * Math.max(0.15, S.vib);
    const freq = 3 + S.pitch * 1.1;
    g.strokeStyle = "#f59e0b"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const f = i / 80, xx = x0 + 3 + f * (w - 6);
      const env = Math.sin(f * Math.PI);
      const yy = cy - amp * env * Math.sin(f * TAU * freq - tc * 9);
      i ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
    }
    g.stroke();
    // pitch ladder on the right
    const syms = [T.fl, T.na, T.sh], colsP = ["#38bdf8", "#22c55e", "#ef4444"];
    syms.forEach((sy, i) => { const yy = y1 - 3 - i * ((y1 - y0 - 8) / 2.3); fit(sy, x0 + 3, yy, 12, fs2, true, "left", Math.round(S.pitch) === i ? colsP[i] : C.mute); });
    fit(["♭", "♮", "♯"][Math.max(0, Math.min(2, Math.round(S.pitch)))], x0 + w - 3, H - (small ? 6 : 8), 14, fs2, true, "right", "#f59e0b");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14;
    const rows = [[T.hi, S.discHi, "#ef4444"], [T.lo, S.discLo, "#22c55e"]];
    rows.forEach(([lab, on, col], i) => {
      const yy = (small ? 24 : 28) + i * (small ? 17 : 20);
      fit(lab, x0, yy + 6, w * 0.36, fs2 - 1.2, true, "left", col);
      const cx = x0 + w * 0.66, R = small ? 6.5 : 8;
      g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.arc(cx, yy + 3, R, 0, TAU); g.stroke();
      g.save(); g.translate(cx, yy + 3); g.rotate(on * 0.9);
      g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(-R + 1, 0); g.lineTo(R - 1, 0); g.stroke();
      [[-1, 0], [1, 0]].forEach(([s]) => { g.fillStyle = col; g.beginPath(); g.arc(s * (R - 2), 0, 1.8, 0, TAU); g.fill(); });
      g.restore();
      // string through the disc
      g.strokeStyle = "#f5efe0"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, yy - R - 2); g.lineTo(cx, yy + R + 8); g.stroke();
    });
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#38bdf8", "#a855f7", "#22c55e", "#ef4444", "#fbbf24"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintConcertHarp.cols = [0.4, 0.3, 0.3];
export const makeConcertHarpHud = () => makeHud("concertHarp", "concertharp-hud", "🎵", "Hide / show diagram", paintConcertHarp);

// ── #90 Electric Guitar (v42) ──
export const EGUITAR_T = 36, EGUITAR_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function electricGuitarState(tc) {
  const ph = stepIdx(EGUITAR_STEPS, tc), u = (tc - EGUITAR_STEPS[ph][0]) / 6;
  const vib = ph === 0 ? sm(Math.min(1, u * 3)) : 1;
  const flux = ph >= 1 ? 0.5 + 0.5 * sm(Math.min(1, ph === 1 ? u * 2 : 1)) : 0.2;
  const induce = ph >= 2 ? 1 : 0;
  const sel = ph === 3 ? Math.floor(u * 3) % 3 : ph > 3 ? 2 : 1; // 0 neck, 1 both, 2 bridge
  const tone = ph === 4 ? 0.15 + 0.85 * (0.5 + 0.5 * Math.cos(u * TAU)) : ph === 5 ? 0.8 : 0.6;
  const trem = ph === 5 ? Math.sin(u * TAU * 1.5) * sm(Math.min(1, u * 3)) : 0;
  return { ph, u, vib, flux, induce, sel, tone, trem };
}
const EGL = {
  en: { a: "String & Magnetic Flux", b: "Pickup Signal & Tone", c: "Active Stage", sg: "signal", tn: "tone", s0: "PLUCK STEEL STRING", s1: "FLUX CHANGES AT POLE", s2: "COIL INDUCES CURRENT", s3: "PICKUP SELECTOR", s4: "VOLUME & TONE POTS", s5: "TREMOLO ARM DIPS PITCH" },
  "zh-TW": { a: "琴弦與磁場", b: "拾音訊號與音色", c: "運作階段", sg: "訊號", tn: "音色", s0: "撥動鋼弦", s1: "磁極磁通改變", s2: "線圈感應電流", s3: "拾音器選擇", s4: "音量與音色電位器", s5: "搖桿顫音改變音高" },
  id: { a: "Senar & Fluks Magnet", b: "Sinyal Pickup & Nada", c: "Tahap Aktif", sg: "sinyal", tn: "nada", s0: "PETIK SENAR BAJA", s1: "FLUKS BERUBAH", s2: "KOIL INDUKSI", s3: "PEMILIH PICKUP", s4: "POTENSIO VOLUME/NADA", s5: "TREMOLO MENGUBAH NADA" },
  ja: { a: "弦と磁束", b: "ピックアップ信号と音色", c: "作動段階", sg: "信号", tn: "トーン", s0: "スチール弦を弾く", s1: "磁極の磁束が変化", s2: "コイルが電流を誘導", s3: "ピックアップ切替", s4: "ボリューム・トーン", s5: "トレモロで音程変化" },
  fr: { a: "Corde & flux magnétique", b: "Signal & tonalité", c: "Étape active", sg: "signal", tn: "tonalité", s0: "PINCER LA CORDE", s1: "LE FLUX CHANGE", s2: "LA BOBINE INDUIT", s3: "SÉLECTEUR", s4: "POTENTIOMÈTRES", s5: "VIBRATO AU LEVIER" },
};
function paintElectricGuitar(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = EGL[lg] || EGL.en, S = electricGuitarState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1, T.a, fs); frame(1, st >= 2 && st <= 4, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const sy = y0 + (y1 - y0) * 0.3, amp = (y1 - y0) * 0.16 * S.vib;
    g.strokeStyle = "#e5e7eb"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 60; i++) { const f = i / 60, xx = x0 + 3 + f * (w - 6), yy = sy - amp * Math.sin(f * Math.PI) * Math.sin(f * TAU * 3 - tc * 14); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
    // pole piece + field lines
    const px = (x0 + x0 + w) / 2, py = y1 - 6;
    g.fillStyle = "#94a3b8"; g.fillRect(px - 3, py - 12, 6, 12);
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1;
    for (let k = -2; k <= 2; k++) { if (!k) continue; g.globalAlpha = 0.35 + 0.6 * S.flux * (0.7 + 0.3 * Math.sin(tc * 14 + k)); g.beginPath(); g.moveTo(px + k * 1.5, py - 12); g.quadraticCurveTo(px + k * 12, (sy + py) / 2, px + k * 3, sy + 2); g.stroke(); }
    g.globalAlpha = 1;
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) / 2 + 2, amp = (y1 - y0) * 0.32 * S.induce * (0.35 + 0.65 * S.tone);
    g.strokeStyle = "#22c55e"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 80; i++) { const f = i / 80, xx = x0 + 3 + f * (w - 6); const yy = cy - amp * (Math.sin(f * TAU * 3 - tc * 10) * 0.8 + Math.sin(f * TAU * 9 - tc * 17) * 0.2 * S.tone); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
    // selector dots
    for (let k = 0; k < 3; k++) { g.fillStyle = S.sel === k ? "#f59e0b" : C.grid; g.beginPath(); g.arc(x0 + 6 + k * 7, y0 + 5, 2.2, 0, TAU); g.fill(); }
    fit(T.tn + " " + Math.round(S.tone * 100) + "%", x0 + w - 3, H - (small ? 6 : 8), w * 0.6, fs2 - 1.4, true, "right", "#22c55e");
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#38bdf8", "#22c55e", "#a855f7", "#fb923c", "#ef4444"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintElectricGuitar.cols = [0.36, 0.34, 0.3];
export const makeElectricGuitarHud = () => makeHud("electricGuitar", "electricguitar-hud", "🎸", "Hide / show diagram", paintElectricGuitar);

// ── #91 Harpsichord (v42) ──
export const HSC_T = 36, HSC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function harpsichordState(tc) {
  const ph = stepIdx(HSC_STEPS, tc), u = (tc - HSC_STEPS[ph][0]) / 6;
  // key press cycle within steps 0..4: press in step 0/1, pluck in step 2, release in step 3, damp in step 4
  const cyc = (tc * 0.0);
  const key = ph === 0 ? sm(Math.min(1, u * 2)) : ph <= 2 ? 1 : ph === 3 ? 1 - sm(Math.min(1, u * 2)) : 0;
  const jack = key;
  const pluck = ph === 2 ? sm(Math.min(1, u * 2.5)) : ph > 2 ? 1 : 0;
  const tongue = ph === 3 ? sm(Math.min(1, u * 2)) : 0; // tongue pivots aside on the way down
  const sound = ph === 2 ? sm(Math.min(1, u * 2)) : ph === 3 ? 1 - 0.3 * u : ph === 4 ? 1 - sm(Math.min(1, u * 1.5)) : 0;
  const damp = ph === 4 ? sm(Math.min(1, u * 2)) : ph === 3 ? 0 : 1 - key;
  const couple = ph === 5 ? sm(Math.min(1, u * 2)) : 0;
  void cyc;
  return { ph, u, key, jack, pluck, tongue, sound, damp, couple };
}
const HSCL = {
  en: { a: "Jack, Plectrum & String", b: "Sound & Damper", c: "Active Stage", dm: "damper", so: "sound", s0: "PRESS KEY: JACK RISES", s1: "JACK LIFTS PLECTRUM", s2: "PLECTRUM PLUCKS", s3: "TONGUE PIVOTS BACK", s4: "DAMPER STOPS STRING", s5: "COUPLER LINKS MANUALS" },
  "zh-TW": { a: "頂桿、撥弦爪與琴弦", b: "聲音與制音氈", c: "運作階段", dm: "制音", so: "聲音", s0: "按鍵：頂桿上升", s1: "頂桿抬起撥弦爪", s2: "撥弦爪撥弦", s3: "舌片回彈讓路", s4: "制音氈止弦", s5: "耦合器連動雙鍵盤" },
  id: { a: "Jack, Plektrum & Senar", b: "Suara & Peredam", c: "Tahap Aktif", dm: "peredam", so: "suara", s0: "TEKAN TUTS: JACK NAIK", s1: "JACK ANGKAT PLEKTRUM", s2: "PLEKTRUM MEMETIK", s3: "LIDAH BERPUTAR", s4: "PEREDAM HENTIKAN", s5: "KOPLER HUBUNGKAN" },
  ja: { a: "ジャック・爪・弦", b: "音とダンパー", c: "作動段階", dm: "止音", so: "音", s0: "鍵を押す：ジャック上昇", s1: "ジャックが爪を上げる", s2: "爪が弦をはじく", s3: "タングが逃げる", s4: "ダンパーが止音", s5: "カプラーで二段鍵盤連動" },
  fr: { a: "Sautereau, bec & corde", b: "Son & étouffoir", c: "Étape active", dm: "étouffoir", so: "son", s0: "TOUCHE : SAUTEREAU", s1: "LE BEC MONTE", s2: "LE BEC PINCE", s3: "LA LANGUETTE PIVOTE", s4: "L’ÉTOUFFOIR ARRÊTE", s5: "ACCOUPLEMENT" },
};
function paintHarpsichord(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = HSCL[lg] || HSCL.en, S = harpsichordState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st === 4 || st === 2, T.b, fs); frame(2, st === 5, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const strY = y0 + (y1 - y0) * 0.28;
    // string
    g.strokeStyle = "#f5d38a"; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i <= 40; i++) { const f = i / 40; const yy = strY - S.sound * 3 * Math.sin(f * Math.PI) * Math.sin(f * TAU * 4 - tc * 16); const xx = x0 + 3 + f * (w - 6); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
    // jack body rising
    const jx = (x0 + x0 + w) / 2 + 4, jTop0 = y1 - 4, rise = S.jack * (y1 - strY - 16);
    const jTop = jTop0 - rise - (y1 - y0) * 0.3;
    g.fillStyle = "#b58a55"; g.fillRect(jx - 3, jTop, 6, jTop0 - jTop);
    // tongue + plectrum
    g.save(); g.translate(jx, jTop + 5); g.rotate(-S.tongue * 0.7);
    g.fillStyle = "#e7c27a"; g.beginPath(); g.moveTo(0, -5); g.lineTo(-9, -1); g.lineTo(0, 3); g.closePath(); g.fill();
    g.restore();
    // damper pad on top
    g.fillStyle = S.damp > 0.5 ? "#ef4444" : "#7f1d1d"; g.fillRect(jx - 5, jTop - 5, 10, 4);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const bw = (w - 16) / 2, bh = y1 - y0 - 16;
    [[S.sound, "#fbbf24", T.so], [S.damp, "#ef4444", T.dm]].forEach(([v, col, lab], i) => {
      const bx = x0 + 5 + i * (bw + 6);
      g.strokeStyle = C.grid; g.strokeRect(bx, y0 + 4, bw, bh);
      g.fillStyle = col + "aa"; const hh = bh * c01(v); g.fillRect(bx, y0 + 4 + bh - hh, bw, hh);
      fit(lab, bx + bw / 2, y1 - 3, bw, fs2 - 1.6, true, "center", col);
    });
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#38bdf8", "#fbbf24", "#a855f7", "#ef4444", "#22c55e"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintHarpsichord.cols = [0.4, 0.3, 0.3];
export const makeHarpsichordHud = () => makeHud("harpsichord", "harpsichord-hud", "🎼", "Hide / show diagram", paintHarpsichord);

// ── #92 Erhu (v43) ──
export const ERHU_T = 36, ERHU_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function erhuState(tc) {
  const ph = stepIdx(ERHU_STEPS, tc), u = (tc - ERHU_STEPS[ph][0]) / 6;
  const bow = ph === 0 ? sm(Math.min(1, u * 2)) : 1;
  const vib = ph === 0 ? sm(Math.max(0, (u - 0.3) * 1.5)) : 1;
  const stop = ph === 2 ? sm(Math.min(1, u * 2)) : ph > 2 ? 1 : 0;
  const qian = ph === 3 ? 1 : 0.3;
  const bridge = ph >= 4 ? 1 : vib * 0.4;
  const skin = ph === 4 ? sm(u) * 0.6 : ph === 5 ? 1 : vib * 0.25;
  return { ph, u, bow, vib, stop, qian, bridge, skin };
}
const ERHUL = {
  en: { a: "Bow Hair & Stick-Slip", b: "String Length & Pitch", c: "Active Stage", st: "stick", sl: "slip", s0: "BOW BETWEEN STRINGS", s1: "STICK-SLIP VIBRATION", s2: "FINGER SHORTENS STRING", s3: "QIANJIN = STRING END", s4: "BRIDGE → PYTHON SKIN", s5: "SKIN & BODY RESONATE" },
  "zh-TW": { a: "弓毛與黏滑振動", b: "弦長與音高", c: "運作階段", st: "黏", sl: "滑", s0: "弓毛穿在兩弦間", s1: "黏滑循環振動", s2: "手指按弦縮短", s3: "千斤＝弦的上端", s4: "琴碼→蟒皮", s5: "蟒皮與琴筒共鳴" },
  id: { a: "Rambut Busur & Lengket-Lepas", b: "Panjang Senar & Nada", c: "Tahap Aktif", st: "lengket", sl: "lepas", s0: "BUSUR DI ANTARA SENAR", s1: "GETARAN LENGKET-LEPAS", s2: "JARI MEMPENDEK SENAR", s3: "QIANJIN = UJUNG SENAR", s4: "JEMBATAN → KULIT", s5: "KULIT & BADAN BERGEMA" },
  ja: { a: "弓の毛とスティックスリップ", b: "弦の長さと音高", c: "作動段階", st: "付着", sl: "滑り", s0: "弓毛は2本の弦の間", s1: "付着と滑りの振動", s2: "指で弦を短くする", s3: "千斤＝弦の上端", s4: "駒→ニシキヘビ皮", s5: "皮と胴が共鳴" },
  fr: { a: "Crin & adhérence-glissement", b: "Longueur & hauteur", c: "Étape active", st: "adhère", sl: "glisse", s0: "CRIN ENTRE LES CORDES", s1: "VIBRATION ACCROCHE-GLISSE", s2: "LE DOIGT RACCOURCIT", s3: "QIANJIN = BOUT DE CORDE", s4: "CHEVALET → PEAU", s5: "PEAU ET CORPS RÉSONNENT" },
};
function paintErhu(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ERHUL[lg] || ERHUL.en, S = erhuState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1, T.a, fs); frame(1, st === 2 || st === 3, T.b, fs); frame(2, st >= 4, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const mid = (y0 + y1) / 2 - 4;
    g.strokeStyle = "#f59e0b"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const f = i / 60, q = (f * 3 + tc * 1.5) % 1;
      const tri = q < 0.75 ? q / 0.75 * 2 - 1 : 1 - (q - 0.75) / 0.25 * 2;
      const yy = mid - tri * (y1 - y0) * 0.26 * S.vib;
      i ? g.lineTo(x0 + 3 + f * (w - 6), yy) : g.moveTo(x0 + 3, yy);
    }
    g.stroke();
    // bow hair band moving
    const bx = x0 + 3 + ((tc * 0.25) % 1) * (w - 6);
    g.fillStyle = "#f4efe2aa"; g.fillRect(bx - 2, y1 - 9, 4, 6);
    fit(T.st + " / " + T.sl, x0 + w - 3, y0 + 9, w * 0.6, fs2 - 1.4, false, "right", C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const sy = (y0 + y1) / 2 - 3, xa = x0 + 6, xb = x0 + w - 6;
    // qianjin end and bridge end
    g.fillStyle = "#22c55e"; g.fillRect(xa - 2, sy - 10, 4, 20);
    g.fillStyle = "#fb923c"; g.fillRect(xb - 2, sy - 10, 4, 20);
    const fx = xa + (xb - xa) * 0.38 * S.stop;
    g.strokeStyle = "#e2e8f0"; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i <= 40; i++) { const f = i / 40; const xx = fx + (xb - fx) * f; const yy = sy - Math.sin(f * Math.PI) * Math.sin(tc * 14) * 6 * S.vib; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
    if (S.stop > 0.05) { g.fillStyle = "#ef4444"; g.beginPath(); g.arc(fx, sy - 9, 4, 0, TAU); g.fill(); }
    const pitch = Math.round(294 * Math.pow(2, (S.stop * 0.38 * 7) / 12));
    fit(pitch + " Hz", x0 + w - 3, y1 - 3, w * 0.5, fs2 - 1.2, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#ef4444", "#fb923c", "#22c55e", "#fb923c", "#fbbf24"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintErhu.cols = [0.38, 0.32, 0.3];
export const makeErhuHud = () => makeHud("erhu", "erhu-hud", "🎻", "Hide / show diagram", paintErhu);

// ── #93 Concert Flute (v43) ──
export const FLUTE_T = 36, FLUTE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function fluteState(tc) {
  const ph = stepIdx(FLUTE_STEPS, tc), u = (tc - FLUTE_STEPS[ph][0]) / 6;
  const jet = ph === 0 ? sm(Math.min(1, u * 2)) : 1;
  const edge = ph === 0 ? 0.3 * sm(u) : 1;
  const air = ph <= 1 ? (ph === 1 ? sm(u) : 0.2 * jet) : 1;
  const openHole = ph === 3 ? sm(Math.min(1, u * 2)) : ph > 3 ? 0.6 : 0;
  const link = ph === 4 ? sm(Math.min(1, u * 2)) : ph > 4 ? 1 : 0;
  const over = ph === 5 ? sm(Math.min(1, u * 2)) : 0;
  return { ph, u, jet, edge, air, openHole, link, over };
}
const FLUTEL = {
  en: { a: "Embouchure Jet & Edge", b: "Open-Pipe Standing Wave", c: "Active Stage", o1: "1st mode", o2: "2nd mode (octave)", s0: "BREATH JET ACROSS HOLE", s1: "EDGE-TONE OSCILLATES", s2: "OPEN PIPE RESONATES", s3: "OPEN HOLE SHORTENS AIR", s4: "BOEHM LINKAGE CLOSES", s5: "OVERBLOW → OCTAVE" },
  "zh-TW": { a: "吹口氣流與邊稜", b: "開管駐波", c: "運作階段", o1: "第一模態", o2: "第二模態（八度）", s0: "氣息吹過吹口", s1: "邊稜音來回擺動", s2: "開管共鳴", s3: "開孔縮短空氣柱", s4: "伯姆連桿閉孔", s5: "超吹→八度" },
  id: { a: "Aliran & Tepi Embouchure", b: "Gelombang Tegak Pipa Terbuka", c: "Tahap Aktif", o1: "mode 1", o2: "mode 2 (oktaf)", s0: "EMBUSAN MELINTASI LUBANG", s1: "NADA TEPI BEROSILASI", s2: "PIPA TERBUKA BERGEMA", s3: "LUBANG BUKA PERPENDEK", s4: "TUAS BOEHM MENUTUP", s5: "TIUP KUAT → OKTAF" },
  ja: { a: "歌口の気流とエッジ", b: "開管の定常波", c: "作動段階", o1: "基本モード", o2: "第2モード（オクターブ）", s0: "息が歌口を横切る", s1: "エッジトーンが振動", s2: "開管が共鳴", s3: "音孔を開け短く", s4: "ベーム機構で閉じる", s5: "強く吹く→オクターブ" },
  fr: { a: "Jet & biseau de l’embouchure", b: "Onde stationnaire (tuyau ouvert)", c: "Étape active", o1: "1er mode", o2: "2e mode (octave)", s0: "SOUFFLE SUR LE TROU", s1: "LE BISEAU OSCILLE", s2: "TUYAU OUVERT RÉSONNE", s3: "TROU OUVERT RACCOURCIT", s4: "TRINGLERIE BOEHM", s5: "OCTAVIER → OCTAVE" },
};
function paintFlute(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = FLUTEL[lg] || FLUTEL.en, S = fluteState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1, T.a, fs); frame(1, st >= 2, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const mid = (y0 + y1) / 2 + 2;
    // lip plate with hole, edge on the right
    g.fillStyle = "#cbd5e1"; g.fillRect(x0 + w * 0.3, mid + 4, w * 0.16, 5); g.fillRect(x0 + w * 0.56, mid + 4, w * 0.2, 5);
    // lips
    g.fillStyle = "#d97a78"; g.beginPath(); g.ellipse(x0 + w * 0.14, mid - 4, w * 0.1, 6, 0, 0, TAU); g.fill();
    // jet oscillating around edge
    const flip = S.edge * Math.sin(tc * 22);
    g.strokeStyle = "#7dd3fc"; g.lineWidth = 2.2; g.globalAlpha = 0.3 + 0.7 * S.jet; g.beginPath();
    g.moveTo(x0 + w * 0.2, mid - 3); g.quadraticCurveTo(x0 + w * 0.45, mid - 2 + flip * 5, x0 + w * 0.57, mid + 3 + flip * 6); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = "#fbbf24"; g.beginPath(); g.moveTo(x0 + w * 0.56, mid + 4); g.lineTo(x0 + w * 0.6, mid + 4); g.lineTo(x0 + w * 0.575, mid - 1); g.closePath(); g.fill();
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const mid = (y0 + y1) / 2 + 1, xa = x0 + 5, xb = x0 + w - 5;
    g.strokeStyle = C.mute; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(xa, mid); g.lineTo(xb, mid); g.stroke(); g.setLineDash([]);
    const n = S.over > 0.5 ? 2 : 1, short = phShort(S);
    g.strokeStyle = n === 2 ? "#ef4444" : "#38bdf8"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 60; i++) { const f = i / 60; const env = f < short ? Math.sin((f / short) * Math.PI * n) : 0; const yy = mid - env * Math.cos(tc * 10 * n) * (y1 - y0) * 0.3 * S.air; i ? g.lineTo(xa + f * (xb - xa), yy) : g.moveTo(xa + f * (xb - xa), yy); }
    g.stroke();
    fit(n === 2 ? T.o2 : T.o1, x0 + w - 3, y1 - 3, w * 0.7, fs2 - 1.4, true, "right", n === 2 ? "#ef4444" : "#38bdf8");
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#7dd3fc", "#fbbf24", "#38bdf8", "#22c55e", "#a855f7", "#ef4444"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
function phShort(S) { return 1 - 0.3 * S.openHole; }
paintFlute.cols = [0.36, 0.36, 0.28];
export const makeFluteHud = () => makeHud("flute", "flute-hud", "🎶", "Hide / show diagram", paintFlute);

// ── #94 Double French Horn (v43) ──
export const HORN_T = 36, HORN_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function frenchHornState(tc) {
  const ph = stepIdx(HORN_STEPS, tc), u = (tc - HORN_STEPS[ph][0]) / 6;
  const buzz = ph === 0 ? sm(Math.min(1, u * 2)) : 1;
  const air = ph === 0 ? 0.4 * buzz : 1;
  const lever = ph === 2 ? sm(Math.min(1, u * 2)) : ph > 2 ? 1 : 0;
  const valve = ph === 2 ? sm(Math.max(0, (u - 0.2) * 1.5)) : ph === 3 ? 1 : ph === 4 ? 0.5 : 0;
  const thumb = ph === 4 ? sm(Math.min(1, u * 2)) : 0;
  const hand = ph === 5 ? sm(Math.min(1, u * 2)) : 0;
  return { ph, u, buzz, air, lever, valve, thumb, hand };
}
const HORNL = {
  en: { a: "Lip Buzz & Harmonic Series", b: "Rotary Valve Path", c: "Active Stage", op: "open", dv: "diverted", F: "F side", B: "B♭ side", s0: "LIPS BUZZ", s1: "LONG COILS RESONATE", s2: "LEVER TURNS ROTOR", s3: "VALVE ADDS TUBING", s4: "THUMB: F → B♭", s5: "HAND IN BELL" },
  "zh-TW": { a: "嘴唇振動與泛音列", b: "旋轉閥氣路", c: "運作階段", op: "直通", dv: "改道", F: "F 調側", B: "B♭ 調側", s0: "嘴唇嗡鳴", s1: "長號管共鳴", s2: "撥鍵轉動閥芯", s3: "閥門加入附加管", s4: "拇指鍵：F→B♭", s5: "手伸入喇叭口" },
  id: { a: "Dengung Bibir & Deret Harmonik", b: "Jalur Katup Putar", c: "Tahap Aktif", op: "lurus", dv: "dibelokkan", F: "sisi F", B: "sisi B♭", s0: "BIBIR BERDENGUNG", s1: "PIPA PANJANG BERGEMA", s2: "TUAS MEMUTAR ROTOR", s3: "KATUP TAMBAH PIPA", s4: "JEMPOL: F → B♭", s5: "TANGAN DI CORONG" },
  ja: { a: "唇の振動と倍音列", b: "ロータリーバルブの経路", c: "作動段階", op: "直進", dv: "迂回", F: "F 管側", B: "B♭ 管側", s0: "唇が震える", s1: "長い管が共鳴", s2: "レバーがローターを回す", s3: "バルブが管を追加", s4: "親指：F→B♭", s5: "ベルに手を入れる" },
  fr: { a: "Vibration des lèvres & harmoniques", b: "Trajet du barillet", c: "Étape active", op: "direct", dv: "dévié", F: "côté fa", B: "côté si♭", s0: "LES LÈVRES VIBRENT", s1: "LONGS TUBES RÉSONNENT", s2: "LA CLÉ TOURNE LE BARILLET", s3: "LE BARILLET AJOUTE UN TUBE", s4: "POUCE : FA → SI♭", s5: "MAIN DANS LE PAVILLON" },
};
function paintFrenchHorn(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = HORNL[lg] || HORNL.en, S = frenchHornState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1, T.a, fs); frame(1, st >= 2 && st <= 4, T.b, fs); frame(2, st === 5 || st === 3, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const base = y1 - 4, n = 8;
    const sel = st === 5 ? 5 : st >= 2 ? 3 + Math.round(S.valve) : 2 + Math.floor(((tc % 6) / 6) * 3);
    for (let k = 0; k < n; k++) {
      const bx = x0 + 4 + k * ((w - 8) / n), bw = (w - 8) / n - 3;
      const h = (base - y0 - 12) * (1 - k * 0.07);
      g.fillStyle = k + 1 === sel && S.buzz > 0.3 ? "#fbbf24" : "#d6a94e55";
      g.fillRect(bx, base - h * S.buzz, bw, h * S.buzz);
    }
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = (x0 + x0 + w) / 2, cy = (y0 + y1) / 2 - 4, r = Math.min(w, y1 - y0) * 0.28;
    g.strokeStyle = "#d6a94e"; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
    const on = S.valve;
    g.save(); g.translate(cx, cy); g.rotate(-on * Math.PI / 2);
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke();
    g.strokeStyle = "#22c55e"; g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
    g.restore();
    // main path and loop
    g.strokeStyle = on > 0.5 ? "#22c55e" : "#38bdf8"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x0 + 3, cy); g.lineTo(cx - r, cy); g.moveTo(cx + r, cy); g.lineTo(x0 + w - 3, cy); g.stroke();
    if (on > 0.5) { g.strokeStyle = "#22c55e"; g.beginPath(); g.moveTo(cx, cy + r); g.lineTo(cx - 6, cy + r + 8); g.lineTo(cx + 6, cy + r + 8); g.stroke(); }
    fit(on > 0.5 ? T.dv : T.op, x0 + w - 3, y0 + 9, w * 0.5, fs2 - 1.4, true, "right", on > 0.5 ? "#22c55e" : "#38bdf8");
    fit(S.thumb > 0.5 ? T.B : T.F, x0 + 3, y1 - 3, w * 0.5, fs2 - 1.4, true, "left", S.thumb > 0.5 ? "#38bdf8" : "#f59e0b");
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#fb7185", "#fbbf24", "#38bdf8", "#22c55e", "#a855f7", "#ef4444"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintFrenchHorn.cols = [0.34, 0.36, 0.3];
export const makeFrenchHornHud = () => makeHud("frenchHorn", "frenchhorn-hud", "📯", "Hide / show diagram", paintFrenchHorn);

// ── #95 Tenor Trombone (v44) ──
export const TROMBONE_T = 36, TROMBONE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export const TROMBONE_POS = [0, 0.036, 0.074, 0.114, 0.156, 0.2, 0.246];
export function tromboneState(tc) {
  const ph = stepIdx(TROMBONE_STEPS, tc), u = (tc - TROMBONE_STEPS[ph][0]) / 6;
  const buzz = ph === 0 ? sm(Math.min(1, u * 2)) : 1;
  const air = ph === 0 ? 0.4 * buzz : 1;
  let ext = 0, pos = 1;
  if (ph === 2) { const k = Math.min(6, Math.floor(u * 6.999)); pos = k + 1; const f = u * 7 - k; ext = TROMBONE_POS[k] + (k < 6 ? (TROMBONE_POS[k + 1] - TROMBONE_POS[k]) * sm(Math.max(0, (f - 0.5) * 2)) : 0); }
  if (ph === 3) { const seq = [0, 2, 4, 6, 3, 1]; const k = Math.min(5, Math.floor(u * 6)); pos = seq[k] + 1; ext = TROMBONE_POS[seq[k]]; }
  if (ph >= 4) { pos = 1; ext = 0; }
  const rotor = ph === 4 ? sm(Math.min(1, u * 2)) : 0;
  const water = ph === 5 ? Math.max(0, Math.sin(u * Math.PI * 2)) : 0;
  return { ph, u, buzz, air, ext, pos, rotor, water };
}
const TROMBONEL = {
  en: { a: "Lip Buzz & Harmonic Series", b: "Slide Position → Pitch", c: "Active Stage", pos: "pos.", F: "F rotor on: −4th", off: "B♭ tenor", s0: "LIPS BUZZ", s1: "AIR ROUNDS THE U-BOW", s2: "SLIDE OUT = LOWER", s3: "7 CONTINUOUS POSITIONS", s4: "F ROTOR ADDS TUBE", s5: "BELL RADIATES" },
  "zh-TW": { a: "嘴唇振動與泛音列", b: "拉管把位→音高", c: "運作階段", pos: "把位", F: "F 調閥開：降四度", off: "B♭ 次中音", s0: "嘴唇嗡鳴", s1: "空氣繞過 U 形彎管", s2: "拉管推出＝音變低", s3: "七個連續把位", s4: "F 調旋轉閥加管長", s5: "喇叭口傳出聲音" },
  id: { a: "Dengung Bibir & Deret Harmonik", b: "Posisi Slide → Nada", c: "Tahap Aktif", pos: "pos.", F: "rotor F aktif: −kuart", off: "tenor B♭", s0: "BIBIR BERDENGUNG", s1: "UDARA MEMUTARI TEKUKAN U", s2: "SLIDE KELUAR = LEBIH RENDAH", s3: "7 POSISI MENERUS", s4: "ROTOR F TAMBAH PIPA", s5: "CORONG MEMANCARKAN" },
  ja: { a: "唇の振動と倍音列", b: "スライド位置→音高", c: "作動段階", pos: "ポジション", F: "F ローター作動：4度下", off: "B♭ テナー", s0: "唇が震える", s1: "空気が U 字管を回る", s2: "伸ばすと低くなる", s3: "連続する 7 ポジション", s4: "F ローターが管を追加", s5: "ベルから放射" },
  fr: { a: "Vibration des lèvres & harmoniques", b: "Position → hauteur", c: "Étape active", pos: "pos.", F: "barillet fa : −quarte", off: "ténor si♭", s0: "LES LÈVRES VIBRENT", s1: "L’AIR CONTOURNE LE U", s2: "COULISSE SORTIE = PLUS GRAVE", s3: "7 POSITIONS CONTINUES", s4: "BARILLET FA : TUBE EN PLUS", s5: "LE PAVILLON RAYONNE" },
};
function paintTrombone(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TROMBONEL[lg] || TROMBONEL.en, S = tromboneState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1, T.a, fs); frame(1, st >= 2 && st <= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const base = y1 - 4, n = 8;
    const sel = 2 + Math.floor(((tc % 6) / 6) * 3) - (S.pos - 1 > 3 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const bx = x0 + 4 + k * ((w - 8) / n), bw = (w - 8) / n - 3;
      const h = (base - y0 - 12) * (1 - k * 0.07);
      g.fillStyle = k + 1 === sel && S.buzz > 0.3 ? "#fbbf24" : "#d6a94e55";
      g.fillRect(bx, base - h * S.buzz, bw, h * S.buzz);
    }
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const ty = y0 + (y1 - y0) * 0.32, xa = x0 + 8, xb = x0 + w - 22;
    // slide drawing: outer tubes and U bow moving left
    const extPx = (S.ext / 0.246) * (w * 0.28);
    g.strokeStyle = "#c9ced6"; g.lineWidth = 2; g.beginPath(); g.moveTo(xa + w * 0.3, ty - 5); g.lineTo(xb, ty - 5); g.moveTo(xa + w * 0.3, ty + 5); g.lineTo(xb, ty + 5); g.stroke();
    const bx = xa + w * 0.3 - extPx;
    g.strokeStyle = "#d6a94e"; g.lineWidth = 3; g.beginPath(); g.moveTo(xb - 4, ty - 5); g.lineTo(bx, ty - 5); g.arc(bx, ty, 5, Math.PI / 2, Math.PI * 1.5); g.lineTo(xb - 4, ty + 5); g.stroke();
    // position ticks
    const py = y1 - 12;
    for (let i = 0; i < 7; i++) {
      const px = xa + (TROMBONE_POS[i] / 0.246) * (xb - xa - 10);
      const on = i + 1 === S.pos;
      g.strokeStyle = on ? "#22c55e" : C.mute; g.lineWidth = on ? 2.2 : 1; g.beginPath(); g.moveTo(px, py - (on ? 7 : 4)); g.lineTo(px, py + 4); g.stroke();
      fit(String(i + 1), px, py + 10, 10, fs2 - 2, on, "center", on ? "#22c55e" : C.mute);
    }
    fit(T.pos + " " + S.pos, x0 + w - 3, y0 + 9, w * 0.45, fs2 - 1.4, true, "right", "#22c55e");
    fit(S.rotor > 0.5 ? T.F : T.off, x0 + 3, y0 + 9, w * 0.55, fs2 - 1.6, true, "left", S.rotor > 0.5 ? "#a855f7" : C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#fb7185", "#7dd3fc", "#38bdf8", "#22c55e", "#a855f7", "#fbbf24"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintTrombone.cols = [0.32, 0.4, 0.28];
export const makeTromboneHud = () => makeHud("trombone", "trombone-hud", "🎺", "Hide / show diagram", paintTrombone);

// ── #96 Chromatic Harmonica (v44) ──
export const HARMONICA_T = 36, HARMONICA_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function harmonicaState(tc) {
  const ph = stepIdx(HARMONICA_STEPS, tc), u = (tc - HARMONICA_STEPS[ph][0]) / 6;
  const cyc = Math.sin(tc * 1.2) >= 0;
  const blow = ph === 0 ? sm(Math.min(1, u * 2)) : ph === 1 ? 0 : ph >= 2 ? (ph === 5 ? (cyc ? 1 : 0) : 1) : 0;
  const draw = ph === 1 ? sm(Math.min(1, u * 2)) : ph === 5 ? (cyc ? 0 : 1) : 0;
  const slide = ph === 3 ? sm(Math.min(1, u * 2)) * (u > 0.75 ? 1 - sm((u - 0.75) * 4) : 1) : ph === 4 ? 1 - sm(Math.min(1, u * 1.5)) : 0;
  return { ph, u, blow, draw, slide };
}
const HARMONICAL = {
  en: { a: "Blow & Draw Reeds", b: "Chromatic Slide", c: "Active Stage", bl: "blow", dr: "draw", nat: "natural", sharp: "slide: +½ step", s0: "BLOW: OUTER REEDS", s1: "DRAW: INNER REEDS", s2: "COMB CHANNELS", s3: "SLIDE RAISES SEMITONE", s4: "SPRING RETURNS SLIDE", s5: "COVERS SHAPE TONE" },
  "zh-TW": { a: "吹氣與吸氣簧片", b: "半音階推桿", c: "運作階段", bl: "吹", dr: "吸", nat: "原音", sharp: "推桿：升半音", s0: "吹：外側簧片", s1: "吸：內側簧片", s2: "琴格氣道", s3: "推桿升高半音", s4: "彈簧推回推桿", s5: "蓋板塑造音色" },
  id: { a: "Lidah Tiup & Hisap", b: "Slide Kromatik", c: "Tahap Aktif", bl: "tiup", dr: "hisap", nat: "asli", sharp: "slide: +½ nada", s0: "TIUP: LIDAH LUAR", s1: "HISAP: LIDAH DALAM", s2: "SALURAN SISIR", s3: "SLIDE NAIK SEMITON", s4: "PEGAS MENGEMBALIKAN", s5: "PENUTUP MEMBENTUK NADA" },
  ja: { a: "吹きと吸いのリード", b: "半音スライド", c: "作動段階", bl: "吹く", dr: "吸う", nat: "元の音", sharp: "スライド：半音上", s0: "吹く：外側リード", s1: "吸う：内側リード", s2: "櫛の空気路", s3: "スライドで半音上", s4: "ばねが戻す", s5: "カバーが音色を作る" },
  fr: { a: "Anches soufflées & aspirées", b: "Coulisseau chromatique", c: "Étape active", bl: "soufflé", dr: "aspiré", nat: "naturel", sharp: "poussoir : +½ ton", s0: "SOUFFLER : ANCHES EXT.", s1: "ASPIRER : ANCHES INT.", s2: "CANAUX DU SOM mier".replace(" ", ""), s3: "LE POUSSOIR MONTE D’UN ½ TON", s4: "LE RESSORT RAPPELLE", s5: "CAPOTS ET TIMBRE" },
};
function paintHarmonica(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = HARMONICAL[lg] || HARMONICAL.en, S = harmonicaState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1, T.a, fs); frame(1, st === 3 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const mid = (y0 + y1) / 2 + 2, xa = x0 + 6, xb = x0 + w * 0.62;
    // reed plate
    g.fillStyle = "#e6c46a"; g.fillRect(xa, mid - 1.5, xb - xa, 3);
    // blow reed above, draw reed below
    const vb = S.blow * Math.sin(tc * 26) * 6, vd = S.draw * Math.sin(tc * 22) * 6;
    g.strokeStyle = "#7dd3fc"; g.lineWidth = 2.2; g.globalAlpha = S.blow > 0.1 ? 1 : 0.45; g.beginPath(); g.moveTo(xa + 3, mid - 3); g.lineTo(xb - 3, mid - 3 - vb); g.stroke(); g.globalAlpha = 1;
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2.2; g.globalAlpha = S.draw > 0.1 ? 1 : 0.45; g.beginPath(); g.moveTo(xa + 3, mid + 3); g.lineTo(xb - 3, mid + 3 + vd); g.stroke(); g.globalAlpha = 1;
    // airflow arrow
    const dir = S.blow > 0.2 ? 1 : S.draw > 0.2 ? -1 : 0;
    if (dir) { const ax = x0 + w * 0.8; g.strokeStyle = dir > 0 ? "#7dd3fc" : "#38bdf8"; g.fillStyle = g.strokeStyle; g.lineWidth = 2; g.beginPath(); g.moveTo(ax + dir * 10, mid); g.lineTo(ax - dir * 10, mid); g.stroke(); g.beginPath(); g.moveTo(ax - dir * 12, mid); g.lineTo(ax - dir * 6, mid - 4); g.lineTo(ax - dir * 6, mid + 4); g.closePath(); g.fill(); }
    fit(S.draw > 0.2 ? T.dr : T.bl, x0 + w - 3, y1 - 3, w * 0.4, fs2 - 1.4, true, "right", S.draw > 0.2 ? "#38bdf8" : "#7dd3fc");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const my = y0 + (y1 - y0) * 0.42, mh = (y1 - y0) * 0.36;
    // mouthpiece with two rows of holes
    g.fillStyle = "#94a3b855"; g.fillRect(x0 + 6, my - mh / 2, w - 12, mh);
    const n = 6, hw = (w - 20) / n;
    for (let i = 0; i < n; i++) { const hx = x0 + 10 + i * hw; g.fillStyle = "#0f172a"; g.fillRect(hx, my - mh / 2 + 2, hw - 4, mh / 2 - 3); g.fillRect(hx, my + 1, hw - 4, mh / 2 - 3); }
    // slide bar holes, shifted when pressed
    const sh = S.slide * hw * 0.5;
    g.fillStyle = S.slide > 0.5 ? "#a855f7cc" : "#e2e8f0aa";
    for (let i = 0; i < n; i++) { const hx = x0 + 10 + i * hw + hw * 0.45 - sh; g.fillRect(hx, my - mh / 2 - 4, 2.5, mh + 8); }
    // spring
    const sx0 = x0 + w - 6, sl = 10 * (1 - 0.4 * S.slide);
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 1; g.beginPath(); for (let k = 0; k <= 10; k++) { const yy = my - sl / 2 + (k / 10) * sl; k ? g.lineTo(sx0 - 3 + (k % 2) * 3, yy) : g.moveTo(sx0, yy); } g.stroke();
    fit(S.slide > 0.5 ? T.sharp : T.nat, x0 + w - 3, y1 - 3, w * 0.8, fs2 - 1.4, true, "right", S.slide > 0.5 ? "#a855f7" : C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#7dd3fc", "#38bdf8", "#22c55e", "#a855f7", "#fb923c", "#fbbf24"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintHarmonica.cols = [0.36, 0.36, 0.28];
export const makeHarmonicaHud = () => makeHud("harmonica", "harmonica-hud", "🎵", "Hide / show diagram", paintHarmonica);

// ── #97 Great Highland Bagpipe (v44) ──
export const BAGPIPE_T = 36, BAGPIPE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function bagpipeState(tc) {
  const ph = stepIdx(BAGPIPE_STEPS, tc), u = (tc - BAGPIPE_STEPS[ph][0]) / 6;
  const blow = ph === 0 ? sm(Math.min(1, u * 2)) : ph === 1 ? (Math.sin(u * Math.PI * 2) > 0 ? 1 : 0) * 0.9 : ph === 3 ? (Math.sin(tc * 1.5) > 0.3 ? 0.8 : 0) : 0.3;
  const valve = ph === 0 ? 1 : ph === 1 ? (blow > 0.3 ? 1 : 0) : blow > 0.3 ? 1 : 0;
  const pressure = ph <= 1 ? (ph === 1 ? 0.7 : 0.5 * blow) : 1;
  const squeeze = ph === 3 ? 0.5 + 0.5 * Math.sin(tc * 1.6) : ph > 3 ? 0.6 : 0;
  const drones = ph >= 4 ? 1 : ph === 3 ? 0.6 : 0;
  const chanter = ph === 5 ? 1 : ph === 4 ? 0.3 : 0;
  return { ph, u, blow, valve, pressure, squeeze, drones, chanter };
}
const BAGPIPEL = {
  en: { a: "Blowpipe & Check Valve", b: "Bag Pressure", c: "Active Stage", op: "valve open", cl: "valve shut", pr: "pressure", s0: "BREATH ENTERS BLOWPIPE", s1: "CHECK VALVE CLOSES", s2: "BAG STORES AIR", s3: "ARM KEEPS PRESSURE", s4: "DRONES SOUND ON", s5: "CHANTER PLAYS MELODY" },
  "zh-TW": { a: "吹管與止回閥", b: "氣囊壓力", c: "運作階段", op: "閥門打開", cl: "閥門關閉", pr: "壓力", s0: "氣息進入吹管", s1: "止回閥關閉", s2: "氣囊儲存空氣", s3: "手臂維持壓力", s4: "低音管持續發聲", s5: "旋律管吹奏曲調" },
  id: { a: "Pipa Tiup & Katup Searah", b: "Tekanan Kantung", c: "Tahap Aktif", op: "katup terbuka", cl: "katup tertutup", pr: "tekanan", s0: "NAPAS MASUK PIPA TIUP", s1: "KATUP SEARAH MENUTUP", s2: "KANTUNG MENYIMPAN UDARA", s3: "LENGAN MENJAGA TEKANAN", s4: "DRONE TERUS BERBUNYI", s5: "CHANTER MEMAINKAN MELODI" },
  ja: { a: "ブローパイプと逆止弁", b: "バッグの圧力", c: "作動段階", op: "弁が開く", cl: "弁が閉じる", pr: "圧力", s0: "息がブローパイプへ", s1: "逆止弁が閉じる", s2: "バッグが空気を蓄える", s3: "腕で圧力を保つ", s4: "ドローンが鳴り続ける", s5: "チャンターが旋律を奏でる" },
  fr: { a: "Porte-vent & clapet", b: "Pression de la poche", c: "Étape active", op: "clapet ouvert", cl: "clapet fermé", pr: "pression", s0: "LE SOUFFLE ENTRE", s1: "LE CLAPET SE FERME", s2: "LA POCHE STOCKE L’AIR", s3: "LE BRAS GARDE LA PRESSION", s4: "BOURDONS CONTINUS", s5: "LE LEVRIAD JOUE LA MÉLODIE".replace("LEVRIAD", "CHALUMEAU") },
};
function paintBagpipe(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = BAGPIPEL[lg] || BAGPIPEL.en, S = bagpipeState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1, T.a, fs); frame(1, st === 2 || st === 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const mid = (y0 + y1) / 2 - 3, xa = x0 + 5, xb = x0 + w - 5;
    g.strokeStyle = "#8a5a34"; g.lineWidth = 2; g.strokeRect(xa, mid - 9, xb - xa, 18);
    // flap hinged at top
    const open = S.valve;
    g.save(); g.translate(xa + (xb - xa) * 0.45, mid - 8); g.rotate(open * 0.9);
    g.strokeStyle = open > 0.5 ? "#22c55e" : "#ef4444"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 16); g.stroke(); g.restore();
    // airflow dots
    if (S.blow > 0.2) for (let i = 0; i < 4; i++) { const k = ((tc * 0.8 + i / 4) % 1); g.fillStyle = "#7dd3fc"; g.beginPath(); g.arc(xa + 3 + k * (xb - xa) * 0.4, mid + 2, 1.8, 0, TAU); g.fill(); }
    fit(open > 0.5 ? T.op : T.cl, x0 + w - 3, y1 - 3, w * 0.8, fs2 - 1.4, true, "right", open > 0.5 ? "#22c55e" : "#ef4444");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const gx0 = x0 + 5, gx1 = x0 + w - 5, gy0 = y0 + 6, gy1 = y1 - 14;
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 50; i++) {
      const f = i / 50, tt = tc - (1 - f) * 6;
      const SS = bagpipeState(Math.max(0, Math.min(35.99, tt)));
      const pr = Math.min(1, SS.pressure * 0.75 + SS.squeeze * 0.25 + (SS.blow > 0.3 ? 0.05 : 0));
      const yy = gy1 - pr * (gy1 - gy0) + Math.sin(tt * 9) * 1.2 * SS.squeeze;
      i ? g.lineTo(gx0 + f * (gx1 - gx0), yy) : g.moveTo(gx0 + f * (gx1 - gx0), yy);
    }
    g.stroke();
    fit(T.pr, x0 + w - 3, y0 + 9, w * 0.5, fs2 - 1.6, false, "right", C.mute);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#7dd3fc", "#22c55e", "#38bdf8", "#fb923c", "#fbbf24", "#fb7185"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintBagpipe.cols = [0.34, 0.36, 0.3];
export const makeBagpipeHud = () => makeHud("bagpipe", "bagpipe-hud", "🎶", "Hide / show diagram", paintBagpipe);


// ═══════════════════════════════════════════════════════════════════════════════
// v46: cncSpindleAtc, cncLatheChuck & surfaceGrinder (Industrial Machinery Batch 1)
// ═══════════════════════════════════════════════════════════════════════════════
function stagePanel26(g, cols, H, small, st, col, label, fs2, fit) {
  const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
  g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
  g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
  fit(label, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  for (let i = 0; i < 6; i++) {
    const dx = x0 + (i + 0.5) * (w / 6), dy = small ? 66 : 78;
    g.beginPath(); g.arc(dx, dy, small ? 3 : 3.6, 0, TAU);
    g.fillStyle = i === st ? col : "rgba(148,163,184,.35)"; g.fill();
  }
}

export const CNCSPINDLE_T = 36, CNCSPINDLE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function cncSpindleState(tc) {
  const ph = stepIdx(CNCSPINDLE_STEPS, tc), u = (tc - CNCSPINDLE_STEPS[ph][0]) / 6;
  let rpm = 0, drawbar = 0, armRot = 0, armDown = 0, holderDrop = 0, carry = 0, magRot = 0, cutting = 0;
  if (ph === 0) { rpm = 8000 * sm(u * 1.5); cutting = sm(u); }
  if (ph === 1) { rpm = 8000 * (1 - sm(u)); }
  if (ph === 2) { drawbar = sm(u); }
  if (ph === 3) {
    drawbar = 1; carry = 1;
    armRot = Math.PI * 0.0 + sm(Math.min(1, u * 4)) * (Math.PI / 2) * 0; // arm starts aligned spindle↔magazine
    armDown = u < 0.25 ? sm(u * 4) : u < 0.75 ? 1 : 1 - sm((u - 0.75) * 4);
    armRot = u < 0.25 ? 0 : u < 0.75 ? Math.PI * sm((u - 0.25) * 2) : Math.PI;
    holderDrop = armDown * 0.05;
  }
  if (ph === 4) { drawbar = 1 - sm(u); armRot = Math.PI * (1 - sm(u)); }
  if (ph === 5) { rpm = 8000 * sm(u); cutting = sm(u); magRot = sm(u) * (TAU / 10); }
  const unclamp = drawbar;
  const clampForce = 1 - drawbar;
  return { ph, u, rpm, drawbar, unclamp, clampForce, armRot, armDown, holderDrop, carry, magRot, cutting, spin: tc * (rpm / 8000) * 14 };
}
const CNCSPINDLEL = {
  en: { a: "Drawbar & Belleville Clamp Force", b: "ATC Arm & Magazine", c: "Active Stage", f: "clamp", s0: "SPINDLE CUTS", s1: "SPINDLE STOPS", s2: "DRAWBAR UNCLAMPS", s3: "ARM SWAPS TOOLS", s4: "SPRINGS RE-CLAMP", s5: "MAGAZINE INDEXES" },
  "zh-TW": { a: "拉桿與碟形彈簧夾持力", b: "換刀臂與刀倉", c: "運作階段", f: "夾持", s0: "主軸切削", s1: "主軸停止", s2: "拉桿鬆刀", s3: "換刀臂換刀", s4: "彈簧重新夾緊", s5: "刀倉分度" },
  id: { a: "Gaya Jepit Drawbar & Pegas Cakram", b: "Lengan ATC & Magasin", c: "Tahap Aktif", f: "jepit", s0: "SPINDLE MEMOTONG", s1: "SPINDLE BERHENTI", s2: "DRAWBAR MELEPAS", s3: "LENGAN MENUKAR PAHAT", s4: "PEGAS MENJEPIT LAGI", s5: "MAGASIN BERPUTAR" },
  ja: { a: "ドローバーと皿ばねのクランプ力", b: "ATC アームとマガジン", c: "作動段階", f: "クランプ", s0: "主軸が切削", s1: "主軸が停止", s2: "ドローバーがアンクランプ", s3: "アームが工具交換", s4: "皿ばねが再クランプ", s5: "マガジンが割出し" },
  fr: { a: "Force de serrage (tirant et rondelles)", b: "Bras ATC et magasin", c: "Étape active", f: "serrage", s0: "LA BROCHE USINE", s1: "LA BROCHE S’ARRÊTE", s2: "LE TIRANT DESSERRE", s3: "LE BRAS CHANGE L’OUTIL", s4: "LES RONDELLES RESSERRENT", s5: "LE MAGASIN INDEXE" },
};
function paintCncSpindle(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CNCSPINDLEL[lg] || CNCSPINDLEL.en, S = cncSpindleState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 2 || st === 4 || st === 1, T.a, fs); frame(1, st === 3 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    // spindle section: drawbar, disc springs, collet
    const cx = x0 + w * 0.3, top = y0 + 6, bot = y1 - 8;
    g.strokeStyle = C.mute; g.lineWidth = 1.2; g.strokeRect(cx - 16, top, 32, bot - top);
    const dy = S.drawbar * 5;
    g.fillStyle = "#e2e8f0"; g.fillRect(cx - 2.5, top + 4 + dy, 5, (bot - top) * 0.72);
    for (let i = 0; i < 8; i++) {
      const yy = top + 10 + i * ((bot - top) * 0.3 / 8) * (1 - S.drawbar * 0.2);
      g.strokeStyle = "#94a3b8"; g.lineWidth = 1.6; g.beginPath();
      const tilt = 3 * (1 - S.drawbar * 0.5);
      if (i % 2) { g.moveTo(cx - 12, yy); g.lineTo(cx + 12, yy + tilt); } else { g.moveTo(cx - 12, yy + tilt); g.lineTo(cx + 12, yy); }
      g.stroke();
    }
    const open = S.unclamp;
    g.strokeStyle = open > 0.5 ? "#fb7185" : "#22c55e"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx - 5 - open * 3, bot - 16); g.lineTo(cx - 3, bot - 4); g.moveTo(cx + 5 + open * 3, bot - 16); g.lineTo(cx + 3, bot - 4); g.stroke();
    g.fillStyle = "#d4a72c"; g.beginPath(); g.arc(cx, bot - 12 + S.holderDrop * 60, 3, 0, TAU); g.fill();
    // clamp force bar
    const bx = x0 + w * 0.62, bw = w * 0.14, by0 = y0 + 8, by1 = y1 - 16;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.strokeRect(bx, by0, bw, by1 - by0);
    g.fillStyle = "#22c55eaa"; const fh = (by1 - by0) * S.clampForce; g.fillRect(bx + 1, by1 - fh, bw - 2, fh);
    fit(T.f, bx + bw / 2, y1 - 6, bw + 22, fs2 - 1.8, false, "center", C.mute);
    fit(Math.round(S.rpm) + " rpm", x0 + w - 4, y0 + 12, w * 0.26, fs2 - 0.8, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) / 2 + 2, sx = x0 + w * 0.24, mx = x0 + w * 0.76, ax = (sx + mx) / 2;
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 2; g.beginPath(); g.arc(sx, cy, 9, 0, TAU); g.stroke();
    g.save(); g.translate(mx, cy); g.rotate(S.magRot);
    g.strokeStyle = "#a855f7"; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.stroke();
    for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU; g.fillStyle = i === 0 ? "#f97316" : "#94a3b8"; g.beginPath(); g.arc(Math.cos(an) * 14, Math.sin(an) * 14, 2.2, 0, TAU); g.fill(); }
    g.restore();
    g.save(); g.translate(ax, cy); g.rotate(S.armRot);
    g.strokeStyle = "#f97316"; g.lineWidth = 3; g.beginPath(); g.moveTo(-(mx - sx) / 2 + 4, 0); g.lineTo((mx - sx) / 2 - 4, 0); g.stroke();
    g.restore();
    g.fillStyle = "#f97316"; g.beginPath(); g.arc(ax, cy, 3, 0, TAU); g.fill();
    fit(st === 3 ? "180°" : "", ax, y0 + 10, w * 0.3, fs2 - 0.6, true, "center", "#f97316");
  }
  const col = ["#38bdf8", "#94a3b8", "#f59e0b", "#f97316", "#22c55e", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCncSpindle.cols = [0.38, 0.34, 0.28];
export const makeCncSpindleHud = () => makeHud("cncSpindleAtc", "cncspindle-hud", "🏭", "Hide / show diagram", paintCncSpindle);

export const CNCLATHE_T = 36, CNCLATHE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function cncLatheState(tc) {
  const ph = stepIdx(CNCLATHE_STEPS, tc), u = (tc - CNCLATHE_STEPS[ph][0]) / 6;
  let spinRate = 0, grip = 0.15, scroll = 0, cut = 0, cutting = 0, turretBack = 0, turretRot = 0, locked = 1;
  if (ph === 0) { spinRate = sm(u); grip = 0.15; }
  if (ph === 1) { spinRate = 1; grip = 0.15 + 0.85 * sm(u); scroll = sm(u); }
  if (ph === 2) { spinRate = 1; grip = 1; cut = sm(u); cutting = u < 0.95 ? 1 : 0; }
  if (ph === 3) { spinRate = 1; grip = 1; cut = 1; turretBack = u < 0.5 ? sm(u * 2) : 1 - sm((u - 0.5) * 2); locked = turretBack > 0.3 ? 0 : 1; turretRot = (Math.PI / 3) * sm(u); }
  if (ph === 4) { spinRate = 1; grip = 1; cut = 1; turretRot = Math.PI / 3; cutting = 0.6; }
  if (ph === 5) { spinRate = 1 - sm(u); grip = 1 - 0.85 * sm(u); scroll = 1 - sm(u); cut = 1; turretRot = Math.PI / 3; }
  return { ph, u, spinRate, grip, scroll, cut, cutting, turretBack, turretRot, locked, spin: tc * spinRate * 6, rpm: Math.round(spinRate * 2400) };
}
const CNCLATHEL = {
  en: { a: "Scroll Plate & 3 Jaws (front)", b: "Turret Index & Lock", c: "Active Stage", s0: "CHUCK ROTATES", s1: "JAWS GRIP TOGETHER", s2: "TOOL TURNS THE BAR", s3: "TURRET INDEXES", s4: "NEXT TOOL CUTS", s5: "JAWS OPEN" },
  "zh-TW": { a: "平面螺紋盤與三爪（正面）", b: "刀塔分度與鎖緊", c: "運作階段", s0: "卡盤旋轉", s1: "三爪同步夾緊", s2: "刀具車削棒料", s3: "刀塔分度", s4: "下一把刀切削", s5: "夾爪打開" },
  id: { a: "Pelat Spiral & 3 Rahang (depan)", b: "Indeks & Kunci Turret", c: "Tahap Aktif", s0: "CEKAM BERPUTAR", s1: "RAHANG MENJEPIT BERSAMA", s2: "PAHAT MEMBUBUT BATANG", s3: "TURRET BERINDEKS", s4: "PAHAT BERIKUTNYA", s5: "RAHANG MEMBUKA" },
  ja: { a: "スクロールと三つ爪（正面）", b: "タレットの割出しとロック", c: "作動段階", s0: "チャックが回転", s1: "三つ爪が同時に締まる", s2: "バイトが棒材を削る", s3: "タレットが割出し", s4: "次の工具で切削", s5: "爪が開く" },
  fr: { a: "Spirale et 3 mors (vue de face)", b: "Indexation et blocage tourelle", c: "Étape active", s0: "LE MANDRIN TOURNE", s1: "LES MORS SERRENT ENSEMBLE", s2: "L’OUTIL TOURNE LA BARRE", s3: "LA TOURELLE S’INDEXE", s4: "L’OUTIL SUIVANT COUPE", s5: "LES MORS S’OUVRENT" },
};
function paintCncLathe(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CNCLATHEL[lg] || CNCLATHEL.en, S = cncLatheState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1 || st === 5, T.a, fs); frame(1, st >= 2 && st <= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = (x0 + x0 + w) / 2, cy = (y0 + y1) / 2, R = Math.min(w, y1 - y0) * 0.42;
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    g.save(); g.translate(cx, cy); g.rotate(S.spin * 0.3 + S.scroll * 0.6);
    g.strokeStyle = "#d6a94e"; g.lineWidth = 1.2; g.beginPath();
    for (let i = 0; i <= 90; i++) { const f = i / 90, an = f * TAU * 3, r = R * (0.22 + f * 0.68); i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); }
    g.stroke(); g.restore();
    const jr = R * (0.2 + (1 - S.grip) * 0.42);
    for (let i = 0; i < 3; i++) {
      const an = (i / 3) * TAU - Math.PI / 2 + S.spin * 0.3;
      g.save(); g.translate(cx + Math.cos(an) * (jr + R * 0.2), cy + Math.sin(an) * (jr + R * 0.2)); g.rotate(an);
      g.fillStyle = "#e2e8f0"; g.fillRect(-R * 0.2, -R * 0.13, R * 0.4, R * 0.26); g.restore();
    }
    g.fillStyle = "#d6a94e"; g.beginPath(); g.arc(cx, cy, Math.max(3, jr * 0.8), 0, TAU); g.fill();
    fit(S.rpm + " rpm", x0 + w - 4, y0 + 10, w * 0.4, fs2 - 1, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = (x0 + x0 + w) / 2, cy = (y0 + y1) / 2 + 2, R = Math.min(w, y1 - y0) * 0.34;
    g.save(); g.translate(cx, cy); g.rotate(S.turretRot);
    g.fillStyle = "#334155"; g.beginPath(); for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU; i ? g.lineTo(Math.cos(an) * R, Math.sin(an) * R) : g.moveTo(Math.cos(an) * R, Math.sin(an) * R); } g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU + Math.PI / 6; g.fillStyle = i === 0 ? "#fbbf24" : "#94a3b8"; g.fillRect(Math.cos(an) * (R + 3) - 3, Math.sin(an) * (R + 3) - 3, 6, 6); }
    g.restore();
    const lc = S.locked ? "#22c55e" : "#fb7185";
    g.strokeStyle = lc; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + 11 + S.turretBack * 3, 0, TAU); g.stroke();
    fit(S.locked ? "LOCKED" : "UNLOCKED", cx, y1 - 6, w - 8, fs2 - 1.2, true, "center", lc);
  }
  const col = ["#38bdf8", "#f59e0b", "#fbbf24", "#a855f7", "#22c55e", "#fb7185"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCncLathe.cols = [0.36, 0.36, 0.28];
export const makeCncLatheHud = () => makeHud("cncLatheChuck", "cnclathe-hud", "🏭", "Hide / show diagram", paintCncLathe);

export const GRINDER_T = 36, GRINDER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function grinderState(tc) {
  const ph = stepIdx(GRINDER_STEPS, tc), u = (tc - GRINDER_STEPS[ph][0]) / 6;
  const wheelRot = tc * 9;
  let tableX = 0, down = 0, film = 0.3, grind = 0, dress = 0, removed = 0;
  const recip = (k) => Math.sin(k * Math.PI * 2) * 0.16;
  if (ph === 0) { film = 0.3 + 0.7 * sm(u); }
  if (ph === 1) { film = 1; tableX = recip(u * 2); }
  if (ph === 2) { film = 1; tableX = recip(u * 2); down = 0.6 * sm(u); grind = sm(u); removed = 0.3 * sm(u); }
  if (ph === 3) { film = 1; tableX = recip(u * 2); down = 0.6; grind = 1; removed = 0.3 + 0.3 * u; }
  if (ph === 4) { film = 1; tableX = 0.12 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2)) + 0.02; down = 0.6 + 0.1 * sm(u); dress = 1; removed = 0.6; }
  if (ph === 5) { film = 1; tableX = recip(u * 2) * (1 - sm(Math.max(0, u - 0.6) / 0.4)); down = 0.7 * (1 - sm(u)); grind = 1 - sm(u); removed = 1; }
  return { ph, u, wheelRot, tableX, down, film, grind, dress, removed, rpm: 2800 };
}
const GRINDERL = {
  en: { a: "Table Travel (Hydraulic)", b: "Wheel Down-feed & Oil Film", c: "Active Stage", s0: "WHEEL STARTS", s1: "TABLE RECIPROCATES", s2: "WHEEL FEEDS DOWN", s3: "HYDROSTATIC BEARINGS", s4: "DIAMOND DRESSING", s5: "SURFACE FINISHED" },
  "zh-TW": { a: "工作台行程（液壓）", b: "砂輪進給與油膜", c: "運作階段", s0: "砂輪啟動", s1: "工作台往復", s2: "砂輪向下進給", s3: "動靜壓軸承", s4: "金剛石修整", s5: "表面完成" },
  id: { a: "Gerak Meja (Hidrolik)", b: "Pemakanan Roda & Lapisan Oli", c: "Tahap Aktif", s0: "RODA MULAI", s1: "MEJA BOLAK-BALIK", s2: "RODA TURUN", s3: "BANTALAN HIDROSTATIK", s4: "PENGASAHAN INTAN", s5: "PERMUKAAN SELESAI" },
  ja: { a: "テーブルの行程（油圧）", b: "砥石の切込みと油膜", c: "作動段階", s0: "砥石が始動", s1: "テーブルが往復", s2: "砥石が下降", s3: "ハイブリッド軸受", s4: "ダイヤモンドで目直し", s5: "仕上げ完了" },
  fr: { a: "Course de la table (hydraulique)", b: "Descente de meule et film d’huile", c: "Étape active", s0: "LA MEULE DÉMARRE", s1: "LA TABLE VA ET VIENT", s2: "LA MEULE DESCEND", s3: "PALIERS HYDROSTATIQUES", s4: "DRESSAGE AU DIAMANT", s5: "SURFACE FINIE" },
};
function paintGrinder(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = GRINDERL[lg] || GRINDERL.en, S = grinderState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 1 || st === 0, T.a, fs); frame(1, st >= 2, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const gx0 = x0 + 8, gx1 = x0 + w - 8, mid = (y0 + y1) / 2 + 4;
    g.strokeStyle = C.grid; g.beginPath(); g.moveTo(gx0, mid); g.lineTo(gx1, mid); g.stroke();
    g.strokeStyle = "#f59e0b"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 80; i++) { const f = i / 80; const yy = mid - Math.sin(f * Math.PI * 4) * (y1 - y0) * 0.28; i ? g.lineTo(gx0 + f * (gx1 - gx0), yy) : g.moveTo(gx0 + f * (gx1 - gx0), yy); }
    g.stroke();
    const fx = gx0 + ((tc % 6) / 6) * (gx1 - gx0);
    const px = (gx0 + gx1) / 2 + (S.tableX / 0.16) * (gx1 - gx0) * 0.42;
    g.fillStyle = "#38bdf8"; g.fillRect(px - 12, y1 - 12, 24, 6);
    g.fillStyle = "#94a3b8"; g.fillRect(px - 5, y1 - 17, 10, 5);
    void fx;
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = x0 + w * 0.32, cy = y0 + (y1 - y0) * 0.38 + S.down * 8, R = Math.min(w, y1 - y0) * 0.24;
    g.save(); g.translate(cx, cy); g.rotate(S.wheelRot * 0.2);
    g.fillStyle = "#d8cfc0"; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    g.strokeStyle = "#78716c"; g.lineWidth = 1; for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * R, Math.sin(an) * R); g.stroke(); }
    g.restore();
    g.fillStyle = "#94a3b8"; g.fillRect(x0 + 8, y1 - 12 - S.removed * 2, w * 0.5, 6);
    if (S.dress) { g.fillStyle = "#e0f2fe"; g.beginPath(); g.moveTo(cx + R + 2, cy + R - 2); g.lineTo(cx + R + 8, cy + R + 6); g.lineTo(cx + R - 2, cy + R + 6); g.closePath(); g.fill(); }
    // oil film ring (bearing)
    const bx = x0 + w * 0.76, by = (y0 + y1) / 2;
    g.strokeStyle = "#b8860b"; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 11, 0, TAU); g.stroke();
    g.strokeStyle = "rgba(56,189,248," + (0.25 + 0.7 * S.film).toFixed(2) + ")"; g.lineWidth = 2.5; g.beginPath(); g.arc(bx, by, 7.5, 0, TAU); g.stroke();
    g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(bx, by, 5, 0, TAU); g.fill();
  }
  const col = ["#38bdf8", "#f59e0b", "#fb7185", "#0ea5e9", "#e0f2fe", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintGrinder.cols = [0.36, 0.36, 0.28];
export const makeGrinderHud = () => makeHud("surfaceGrinder", "grinder-hud", "🏭", "Hide / show diagram", paintGrinder);

// ═══════════════════════════════════════════════════════════════════════════════
// v45: timpani, marimba & metronome
// ═══════════════════════════════════════════════════════════════════════════════
export const TIMPANI_T = 36, TIMPANI_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function timpaniState(tc) {
  const ph = stepIdx(TIMPANI_STEPS, tc), u = (tc - TIMPANI_STEPS[ph][0]) / 6;
  const strike = ph === 0 ? Math.max(0, Math.sin(u * Math.PI * 4)) : ph >= 1 ? 0.3 * Math.max(0, Math.sin(tc * 2.2)) : 0;
  const since = (tc * 2.2) % 1;
  const vib = ph === 0 ? Math.max(0, Math.sin(u * Math.PI * 4)) : Math.exp(-since * 2.2) * (0.6 + 0.4 * Math.min(1, tc / 12));
  let tension = 0.25;
  if (ph === 2) tension = 0.25 + 0.5 * sm(u);
  if (ph === 3) tension = 0.75;
  if (ph === 4) tension = 0.75 - 0.35 * sm(u);
  if (ph === 5) tension = 0.4 + 0.45 * (0.5 + 0.5 * Math.sin(u * Math.PI * 2 - Math.PI / 2));
  const pitch = 110 * Math.pow(2, tension * 0.6);
  return { ph, u, strike, vib, tension, pitch };
}
const TIMPANIL = {
  en: { a: "Head Vibration (Strike)", b: "Head Tension → Pitch", c: "Active Stage", ten: "tension", s0: "MALLET STRIKES", s1: "HEAD & AIR RESONATE", s2: "TOE PRESSES PEDAL", s3: "SPRING BALANCES", s4: "SPIDER PULLS RODS", s5: "PITCH CHANGES" },
  "zh-TW": { a: "鼓面振動（敲擊）", b: "鼓面張力→音高", c: "運作階段", ten: "張力", s0: "鼓槌敲擊", s1: "鼓面與空氣共鳴", s2: "腳尖踩下踏板", s3: "彈簧平衡張力", s4: "蜘蛛拉條拉動", s5: "音高改變" },
  id: { a: "Getaran Membran (Pukulan)", b: "Tegangan → Nada", c: "Tahap Aktif", ten: "tegangan", s0: "PEMukul MEMUKUL", s1: "MEMBRAN & UDARA BERESONANSI", s2: "Ujung KAKI MENEKAN PEDAL", s3: "PEGAS MENYEIMBANGKAN", s4: "SPIDER MENARIK BATANG", s5: "NADA BERUBAH" },
  ja: { a: "ヘッドの振動（打撃）", b: "張力→音高", c: "作動段階", ten: "張力", s0: "マレットで打つ", s1: "ヘッドと空気が共鳴", s2: "ペダルをつま先で踏む", s3: "ばねが張力と釣り合う", s4: "スパイダーがロッドを引く", s5: "音高が変わる" },
  fr: { a: "Vibration de la peau (frappe)", b: "Tension → hauteur", c: "Étape active", ten: "tension", s0: "LA MAILLOCHE FRAPPE", s1: "PEAU ET AIR RÉSONNENT", s2: "LA POINTE PRESSE LA PÉDALE", s3: "LE RESSORT ÉQUILIBRE", s4: "L’ARAIGNÉE TIRE LES TIGES", s5: "LA HAUTEUR CHANGE" },
};
function paintTimpani(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TIMPANIL[lg] || TIMPANIL.en, S = timpaniState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1, T.a, fs); frame(1, st >= 2, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const mid = (y0 + y1) / 2 - 2, gx0 = x0 + 5, gx1 = x0 + w - 5;
    g.strokeStyle = C.grid; g.beginPath(); g.moveTo(gx0, mid); g.lineTo(gx1, mid); g.stroke();
    g.strokeStyle = "#fbbf24"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const f = i / 80, env = Math.exp(-f * 2.4) * S.vib;
      const yy = mid - env * (y1 - y0) * 0.42 * Math.sin(f * 34 - tc * 6);
      i ? g.lineTo(gx0 + f * (gx1 - gx0), yy) : g.moveTo(gx0 + f * (gx1 - gx0), yy);
    }
    g.stroke();
    // head profile bending
    g.strokeStyle = "#f1e6cf"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 30; i++) { const f = i / 30; const yy = y1 - 5 - Math.cos((f - 0.5) * Math.PI) * 0 * 0 - S.vib * 3 * Math.sin(tc * 20) * Math.sin(f * Math.PI); i ? g.lineTo(gx0 + f * (gx1 - gx0), yy) : g.moveTo(gx0 + f * (gx1 - gx0), yy); }
    g.stroke();
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const bx = x0 + 8, bw = w * 0.22, by0 = y0 + 8, by1 = y1 - 14;
    g.strokeStyle = C.mute; g.strokeRect(bx, by0, bw, by1 - by0);
    const fh = (by1 - by0) * S.tension;
    g.fillStyle = "#a855f7aa"; g.fillRect(bx + 1, by1 - fh, bw - 2, fh);
    fit(T.ten, bx + bw / 2, y1 - 4, bw + 10, fs2 - 1.6, false, "center", C.mute);
    // pedal sketch
    const px = x0 + w * 0.5, py = y1 - 16;
    g.save(); g.translate(px + 14, py); g.rotate(0.25 - S.tension * 0.5);
    g.fillStyle = "#d9dde3"; g.fillRect(-4, -3, 30, 5); g.restore();
    g.strokeStyle = "#22c55e"; g.lineWidth = 1.5; g.beginPath();
    const sx = x0 + w * 0.72; for (let i = 0; i <= 24; i++) { const yy = by0 + 4 + i * ((by1 - by0 - 8) / 24) * (1 - S.tension * 0.15); const xx = sx + (i % 2 ? 5 : -5) * (i === 0 || i === 24 ? 0 : 1); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
    fit(Math.round(S.pitch) + " Hz", x0 + w - 4, y0 + 12, w * 0.3, fs2 - 0.6, true, "right", "#fbbf24");
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#fb7185", "#38bdf8", "#f59e0b", "#22c55e", "#a855f7", "#fbbf24"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintTimpani.cols = [0.36, 0.36, 0.28];
export const makeTimpaniHud = () => makeHud("timpani", "timpani-hud", "🥁", "Hide / show diagram", paintTimpani);

export const MARIMBA_T = 36, MARIMBA_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function marimbaState(tc) {
  const ph = stepIdx(MARIMBA_STEPS, tc), u = (tc - MARIMBA_STEPS[ph][0]) / 6;
  const strike = ph === 0 ? Math.max(0, Math.sin(u * Math.PI * 3)) : 0.25 * Math.max(0, Math.sin(tc * 1.8));
  const vib = ph === 0 ? Math.max(0.2, Math.sin(u * Math.PI * 3)) : Math.exp(-((tc * 1.8) % 1) * 1.8);
  const bar = ph === 5 ? 2 + Math.floor(u * 6) % 7 : ph === 2 ? 4 : 4;
  const res = ph >= 4 || ph === 1 ? 1 : 0.4 + 0.6 * vib;
  const strike2 = ph === 5 ? Math.max(0, Math.sin(tc * 3)) : 0;
  const vib2 = ph === 5 ? Math.exp(-((tc * 3) % 1) * 2) : 0;
  return { ph, u, strike, vib, bar, res, strike2, vib2 };
}
const MARIMBAL = {
  en: { a: "Bar Bending & Nodes", b: "Closed Resonator (¼ wave)", c: "Active Stage", nd: "node", s0: "MALLET STRIKES", s1: "BAR VIBRATES", s2: "UNDERCUT TUNES", s3: "CORD AT NODES", s4: "RESONATOR AMPLIFIES", s5: "TWO-ROW KEYBOARD" },
  "zh-TW": { a: "琴鍵彎曲與節點", b: "閉管共鳴筒（1/4 波長）", c: "運作階段", nd: "節點", s0: "琴槌敲擊", s1: "琴鍵振動", s2: "削底調整泛音", s3: "繩穿過節點", s4: "共鳴筒放大", s5: "雙排琴鍵" },
  id: { a: "Lenturan Bilah & Simpul", b: "Resonator Tertutup (¼ gelombang)", c: "Tahap Aktif", nd: "simpul", s0: "MALLET MEMUKUL", s1: "BILAH BERGETAR", s2: "LENGKUNGAN MENYETEL", s3: "TALI DI SIMPUL", s4: "RESONATOR MEMPERKUAT", s5: "PAPAN DUA BARIS" },
  ja: { a: "音板のたわみと節", b: "閉管共鳴筒（1/4 波長）", c: "作動段階", nd: "節", s0: "マレットで打つ", s1: "音板が振動", s2: "アーチで倍音調整", s3: "節を紐が通る", s4: "共鳴筒が増幅", s5: "2 段の鍵盤" },
  fr: { a: "Flexion de la lame & nœuds", b: "Résonateur fermé (¼ d’onde)", c: "Étape active", nd: "nœud", s0: "LA MAILLOCHE FRAPPE", s1: "LA LAME VIBRE", s2: "L’ARCHE ACCORDE", s3: "CORDE AUX NŒUDS", s4: "LE RÉSONATEUR AMPLIFIE", s5: "CLAVIER À DEUX RANGÉES" },
};
function paintMarimba(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MARIMBAL[lg] || MARIMBAL.en, S = marimbaState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st === 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const bx0 = x0 + 8, bx1 = x0 + w - 8, mid = y0 + (y1 - y0) * 0.42;
    const amp = (st === 2 ? 0.6 : 1) * S.vib * (y1 - y0) * 0.22 * Math.sin(tc * 14);
    // bar outline with arch undercut
    g.fillStyle = "#7d3a2466"; g.beginPath();
    for (let i = 0; i <= 40; i++) { const f = i / 40; const yy = mid + amp * Math.cos((f - 0.5) * Math.PI * 1.0) * (0.4 + 0.6 * Math.cos((f - 0.5) * Math.PI)); i ? g.lineTo(bx0 + f * (bx1 - bx0), yy - 5) : g.moveTo(bx0 + f * (bx1 - bx0), yy - 5); }
    for (let i = 40; i >= 0; i--) { const f = i / 40; const arch = f > 0.2 && f < 0.8 ? Math.sin(((f - 0.2) / 0.6) * Math.PI) * 7 : 0; const yy = mid + amp * Math.cos((f - 0.5) * Math.PI) * (0.4 + 0.6 * Math.cos((f - 0.5) * Math.PI)); g.lineTo(bx0 + f * (bx1 - bx0), yy + 5 - arch); }
    g.closePath(); g.fill(); g.strokeStyle = "#c2704a"; g.lineWidth = 1.2; g.stroke();
    [0.224, 0.776].forEach((f) => { const x = bx0 + f * (bx1 - bx0); g.fillStyle = "#22c55e"; g.beginPath(); g.arc(x, mid, 3, 0, TAU); g.fill(); });
    fit(T.nd, bx0 + 0.224 * (bx1 - bx0), y1 - 4, w * 0.3, fs2 - 1.6, false, "center", "#22c55e");
    fit(T.nd, bx0 + 0.776 * (bx1 - bx0), y1 - 4, w * 0.3, fs2 - 1.6, false, "center", "#22c55e");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const tx = (a + b) / 2, tw = Math.min(26, w * 0.22), ty0 = y0 + 8, ty1 = y1 - 8;
    g.strokeStyle = "#d3d7dd"; g.lineWidth = 2; g.beginPath(); g.moveTo(tx - tw / 2, ty0); g.lineTo(tx - tw / 2, ty1); g.lineTo(tx + tw / 2, ty1); g.lineTo(tx + tw / 2, ty0); g.stroke();
    // quarter-wave pressure: max at closed bottom, zero at open top
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 30; i++) { const f = i / 30; const yy = ty0 + f * (ty1 - ty0); const pr = Math.sin(f * Math.PI / 2) * Math.sin(tc * 12) * S.res; const xx = tx + pr * tw * 0.9; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
    g.strokeStyle = C.mute; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(tx, ty0); g.lineTo(tx, ty1); g.stroke(); g.setLineDash([]);
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#fb7185", "#c2704a", "#f59e0b", "#22c55e", "#38bdf8", "#fbbf24"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintMarimba.cols = [0.38, 0.34, 0.28];
export const makeMarimbaHud = () => makeHud("marimba", "marimba-hud", "🎶", "Hide / show diagram", paintMarimba);

export const METRONOME_T = 36, METRONOME_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function metronomeState(tc) {
  const ph = stepIdx(METRONOME_STEPS, tc), u = (tc - METRONOME_STEPS[ph][0]) / 6;
  const wind = ph === 0 ? 1 : 0;
  const run = ph === 0 ? sm(Math.min(1, u * 1.5)) : 1;
  let weightPos = 0.45; // 0 = low (fast), 1 = high (slow)
  if (ph === 4) weightPos = 0.45 + 0.5 * sm(u) * (u < 0.6 ? 1 : 1) - (u > 0.7 ? 0.8 * sm((u - 0.7) / 0.3) : 0);
  if (ph === 5) weightPos = 0.3;
  const bpm = 208 - weightPos * 160;
  const rate = bpm / 60 / 1.6;
  const amp = 0.32;
  return { ph, u, wind, run, weightPos, bpm, rate, amp };
}
const METRONOMEL = {
  en: { a: "Escapement: Lock & Release", b: "Weight Position → Tempo", c: "Active Stage", fast: "fast", slow: "slow", s0: "WIND THE SPRING", s1: "GEARS TURN", s2: "ESCAPE WHEEL STEPS", s3: "PENDULUM SWINGS", s4: "SLIDE THE WEIGHT", s5: "STEADY TICK-TOCK" },
  "zh-TW": { a: "擒縱：鎖住與釋放", b: "配重位置→速度", c: "運作階段", fast: "快", slow: "慢", s0: "上緊發條", s1: "齒輪轉動", s2: "擒縱輪步進", s3: "擺桿擺動", s4: "滑動配重", s5: "穩定滴答" },
  id: { a: "Eskapemen: Kunci & Lepas", b: "Posisi Beban → Tempo", c: "Tahap Aktif", fast: "cepat", slow: "lambat", s0: "PUTAR PEGAS", s1: "RODA GIGI BERPUTAR", s2: "RODA ESKAPEMEN MELANGKAH", s3: "BANDUL BERAYUN", s4: "GESER BEBAN", s5: "TIK-TOK STABIL" },
  ja: { a: "脱進機：止めと解放", b: "おもりの位置→テンポ", c: "作動段階", fast: "速い", slow: "遅い", s0: "ぜんまいを巻く", s1: "歯車が回る", s2: "がんぎ車が進む", s3: "振り子が振れる", s4: "おもりを滑らせる", s5: "一定のチックタック" },
  fr: { a: "Échappement : blocage & libération", b: "Position du poids → tempo", c: "Étape active", fast: "rapide", slow: "lent", s0: "REMONTAGE DU RESSORT", s1: "LES ROUES TOURNENT", s2: "LA ROUE D’ÉCHAPPEMENT AVANCE", s3: "LE PENDULE OSCILLE", s4: "GLISSER LE POIDS", s5: "TIC-TAC RÉGULIER" },
};
function paintMetronome(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = METRONOMEL[lg] || METRONOMEL.en, S = metronomeState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st >= 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = (a + b) / 2, cy = y1 - 12 - (y1 - y0) * 0.0 - 4, R = Math.min(w * 0.34, (y1 - y0) * 0.5);
    const rot = S.run * Math.floor(tc * S.rate) * (TAU / 30) * 0.5;
    g.save(); g.translate(cx, cy - R * 0.55); g.rotate(rot);
    g.strokeStyle = "#d6a94e"; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i < 30; i++) { const a0 = (i / 30) * TAU, a1 = ((i + 0.55) / 30) * TAU, a2 = ((i + 0.72) / 30) * TAU; g.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); g.lineTo(Math.cos(a1) * R, Math.sin(a1) * R); g.lineTo(Math.cos(a2) * R * 1.18, Math.sin(a2) * R * 1.18); }
    g.closePath(); g.stroke(); g.restore();
    const beat = S.run * tc * S.rate * Math.PI, sw = Math.sin(beat);
    g.save(); g.translate(cx, cy - R * 1.95); g.rotate(sw * 0.14);
    g.strokeStyle = "#fb7185"; g.lineWidth = 2.2;
    [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(s * R * 0.95, R * 1.25); g.stroke(); });
    g.restore();
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const px = x0 + w * 0.3, top = y0 + 8, bot = y1 - 16;
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 2;
    const ang = Math.sin(S.run * tc * S.rate * Math.PI) * S.amp;
    const pivY = bot + 4;
    g.save(); g.translate(px, pivY); g.rotate(-ang);
    g.beginPath(); g.moveTo(0, 6); g.lineTo(0, -(pivY - top)); g.stroke();
    const wy = -(pivY - bot) - (bot - top) * (0.25 + S.weightPos * 0.65) + 0;
    g.fillStyle = "#d6a94e"; g.fillRect(-9, wy - 5, 18, 10);
    g.restore();
    fit(T.slow, x0 + w - 4, top + 4, w * 0.4, fs2 - 1.6, false, "right", C.mute);
    fit(T.fast, x0 + w - 4, bot - 2, w * 0.4, fs2 - 1.6, false, "right", C.mute);
    fit(Math.round(S.bpm) + " BPM", x0 + w - 4, (top + bot) / 2 + 4, w * 0.45, fs2 - 0.4, true, "right", "#22c55e");
    // tick marks along bottom
    const ticks = Math.floor(tc * S.rate) % 8;
    for (let i = 0; i < 8; i++) { g.fillStyle = i <= ticks ? "#fb7185" : C.grid; g.fillRect(x0 + 6 + i * ((w - 12) / 8), y1 - 6, (w - 12) / 8 - 3, 3); }
  }
  { const [a, b] = cols[2], x0 = a + 7, w = b - a - 14, cx = (a + b) / 2;
    const col = ["#f59e0b", "#fb923c", "#fb7185", "#38bdf8", "#22c55e", "#fbbf24"][st];
    const lbls = [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5];
    g.fillStyle = col + "26"; g.strokeStyle = col; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(x0, small ? 30 : 36, w, small ? 24 : 28, 6); g.fill(); g.stroke();
    fit(lbls[st] || T.s0, cx, small ? 46 : 54, w - 6, fs2 - 0.8, true, "center", col);
  }
}
paintMetronome.cols = [0.34, 0.38, 0.28];
export const makeMetronomeHud = () => makeHud("metronome", "metronome-hud", "⏱️", "Hide / show diagram", paintMetronome);



// ═══════════════════════════════════════════════════════════════════════════════
// v47: injectionMolder, crankPress & pressBrake (Industrial Machinery Batch 2)
// ═══════════════════════════════════════════════════════════════════════════════
export const MOLDER_T = 36, MOLDER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function molderState(tc) {
  const ph = stepIdx(MOLDER_STEPS, tc), u = (tc - MOLDER_STEPS[ph][0]) / 6;
  let clamp = 0, screwBack = 0, shot = 0, fill = 0, eject = 0, ejectDrop = 0, rpm = 0, heat = 1, feeding = 0, hold = 0;
  if (ph === 0) { rpm = 120 * sm(u * 2); screwBack = sm(u); shot = sm(u); feeding = 1; }
  if (ph === 1) { screwBack = 1; shot = 1; clamp = sm(u); }
  if (ph === 2) { clamp = 1; screwBack = 1 - sm(u); shot = 1 - sm(u); fill = sm(u); }
  if (ph === 3) { clamp = 1; fill = 1; hold = 1; rpm = 120 * sm(Math.max(0, u - 0.4) * 2.5); screwBack = sm(Math.max(0, u - 0.4) / 0.6); shot = screwBack; feeding = u > 0.4 ? 1 : 0; }
  if (ph === 4) { clamp = 1 - sm(u); fill = 1; screwBack = 1; shot = 1; }
  if (ph === 5) { fill = 1; screwBack = 1; shot = 1; eject = u < 0.5 ? sm(u * 2) : 1 - sm((u - 0.5) * 2); ejectDrop = sm(Math.max(0, u - 0.25) / 0.6); }
  return { ph, u, clamp, screwBack, shot, fill, eject, ejectDrop, rpm, heat, feeding, hold, screwRot: tc * 5 };
}
const MOLDERL = {
  en: { a: "Screw Position & Shot", b: "Toggle Clamp & Mold", c: "Active Stage", s0: "PLASTICIZING", s1: "MOLD CLOSES", s2: "INJECTION", s3: "HOLD & COOL", s4: "MOLD OPENS", s5: "EJECTION" },
  "zh-TW": { a: "螺桿位置與射出量", b: "肘節鎖模與模具", c: "運作階段", s0: "熔膠計量", s1: "模具閉合", s2: "射出充填", s3: "保壓冷卻", s4: "模具開啟", s5: "頂出成品" },
  id: { a: "Posisi Sekrup & Takaran", b: "Penjepit Toggle & Cetakan", c: "Tahap Aktif", s0: "PLASTISASI", s1: "CETAKAN MENUTUP", s2: "INJEKSI", s3: "TAHAN & DINGINKAN", s4: "CETAKAN MEMBUKA", s5: "EJEKSI" },
  ja: { a: "スクリュー位置と計量", b: "トグル型締めと金型", c: "作動段階", s0: "可塑化・計量", s1: "型閉じ", s2: "射出", s3: "保圧・冷却", s4: "型開き", s5: "突き出し" },
  fr: { a: "Position de la vis et dose", b: "Fermeture à genouillère et moule", c: "Étape active", s0: "PLASTIFICATION", s1: "LE MOULE SE FERME", s2: "INJECTION", s3: "MAINTIEN ET REFROIDISSEMENT", s4: "LE MOULE S’OUVRE", s5: "ÉJECTION" },
};
function paintMolder(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MOLDERL[lg] || MOLDERL.en, S = molderState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 2 || st === 3, T.a, fs); frame(1, st === 1 || st === 4 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) / 2 + 3, bx0 = x0 + 8, bx1 = x0 + w * 0.78;
    g.strokeStyle = C.mute; g.lineWidth = 1.2; g.strokeRect(bx0, cy - 9, bx1 - bx0, 18);
    g.beginPath(); g.moveTo(bx0, cy - 9); g.lineTo(bx0 - 5, cy - 2); g.lineTo(bx0 - 5, cy + 2); g.lineTo(bx0, cy + 9); g.stroke();
    // heater bands
    g.fillStyle = "rgba(239,68,68,.55)"; for (let i = 0; i < 3; i++) { const hx = bx0 + 8 + i * (bx1 - bx0) * 0.28; g.fillRect(hx, cy - 12, (bx1 - bx0) * 0.16, 3); g.fillRect(hx, cy + 9, (bx1 - bx0) * 0.16, 3); }
    const sx = bx0 + 6 + S.screwBack * (bx1 - bx0) * 0.22;
    const shotW = Math.max(0, sx - bx0);
    g.fillStyle = "rgba(251,146,60," + (0.25 + 0.6 * S.shot).toFixed(2) + ")"; g.fillRect(bx0, cy - 7, shotW, 14);
    g.strokeStyle = "#d6a94e"; g.lineWidth = 1.4; g.beginPath();
    for (let i = 0; i <= 40; i++) { const f = i / 40; const xx = sx + f * (bx1 - sx); const yy = cy + Math.sin(f * 22 + S.screwRot) * 6; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
    g.fillStyle = "#e2e8f0"; g.fillRect(sx, cy - 1.5, bx1 - sx, 3);
    fit(Math.round(S.rpm) + " rpm", x0 + w - 3, y1 - 5, w * 0.24, fs2 - 1.2, true, "right", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) / 2 + 3, tail = x0 + 8, fixed = x0 + w - 10;
    g.fillStyle = "#94a3b8"; g.fillRect(tail - 3, cy - 16, 4, 32); g.fillRect(fixed, cy - 16, 4, 32);
    const mv = fixed - 8 - 14 * S.clamp - 12 * (1 - S.clamp) - 0;
    const mvx = fixed - 22 + 12 * S.clamp;
    g.fillStyle = "#cbd5e1"; g.fillRect(mvx - 4, cy - 14, 4, 28);
    g.fillStyle = S.fill > 0.05 ? "#fb923c" : "#64748b"; g.fillRect(mvx, cy - 9, Math.max(1, fixed - 4 - mvx - 5), 18);
    g.fillStyle = "#94a3b8"; g.fillRect(fixed - 5, cy - 11, 5, 22);
    // toggle links
    const kx = (tail + mvx - 4) / 2, ky = cy - (4 + (1 - S.clamp) * 10);
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(tail + 1, cy - 8); g.lineTo(kx, ky); g.lineTo(mvx - 4, cy - 8); g.stroke();
    g.beginPath(); g.moveTo(tail + 1, cy + 8); g.lineTo(kx, cy + (cy - ky)); g.lineTo(mvx - 4, cy + 8); g.stroke();
    void mv;
    if (st === 5) { g.fillStyle = "#22c55e"; g.fillRect(mvx + 1 + S.ejectDrop * 6, cy - 6 + S.ejectDrop * 14, 3, 12); }
  }
  const col = ["#38bdf8", "#f59e0b", "#fb923c", "#ef4444", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintMolder.cols = [0.38, 0.34, 0.28];
export const makeMolderHud = () => makeHud("injectionMolder", "molder-hud", "🏭", "Hide / show diagram", paintMolder);

export const CRANKPRESS_T = 36, CRANKPRESS_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function crankPressState(tc) {
  const ph = stepIdx(CRANKPRESS_STEPS, tc), u = (tc - CRANKPRESS_STEPS[ph][0]) / 6;
  const flyRot = tc * 7;
  let theta = 0, clutch = 0, punch = 0, feed = 0;
  if (ph === 1) { clutch = sm(u * 2); theta = TAU * sm(u) * 0.5; }
  if (ph === 2) { clutch = 1; theta = TAU * 0.5 + TAU * 0.5 * sm(u); }
  if (ph === 3) { clutch = 1; theta = TAU; punch = 1; feed = 0; }
  if (ph === 4) { clutch = 1; theta = TAU + TAU * sm(u); feed = sm(u); }
  if (ph === 5) { clutch = 1 - sm(u); theta = TAU * 2; feed = 1; punch = 1 - sm(u); }
  if (ph === 2) punch = sm(Math.max(0, u - 0.7) / 0.3);
  if (ph === 3) feed = 0;
  // blanks punched so far: one per stroke; the strip advances by one pitch on the up-stroke
  let holesMade = 0, slugFall = 0;
  if (ph === 2) { slugFall = 0; }
  if (ph === 3) { holesMade = 1; slugFall = sm(u * 1.5); }
  if (ph === 4) { holesMade = 1; slugFall = 1; }
  if (ph === 5) { holesMade = 1; slugFall = 1; }
  return { ph, u, flyRot, flySpeed: 1, theta, clutch, punch, feed, holesMade, slugFall, punched: punch > 0.5, spm: clutch > 0.5 && ph !== 5 ? 60 : 0 };
}
const CRANKPRESSL = {
  en: { a: "Flywheel & Clutch-Brake", b: "Crank Angle & Ram Stroke", c: "Active Stage", s0: "FLYWHEEL STORES ENERGY", s1: "CLUTCH ENGAGES", s2: "RAM STROKES DOWN", s3: "PUNCH BLANKS SHEET", s4: "RAM RETURNS UP", s5: "BRAKE STOPS AT TOP" },
  "zh-TW": { a: "飛輪與離合器煞車", b: "曲軸角度與滑塊行程", c: "運作階段", s0: "飛輪儲存能量", s1: "離合器接合", s2: "滑塊向下行程", s3: "沖頭沖切板材", s4: "滑塊回到上死點", s5: "煞車停在上死點" },
  id: { a: "Roda Gila & Kopling-Rem", b: "Sudut Engkol & Langkah Ram", c: "Tahap Aktif", s0: "RODA GILA MENYIMPAN ENERGI", s1: "KOPLING TERHUBUNG", s2: "RAM TURUN", s3: "PUNCH MEMOTONG PELAT", s4: "RAM KEMBALI NAIK", s5: "REM BERHENTI DI ATAS" },
  ja: { a: "フライホイールとクラッチ・ブレーキ", b: "クランク角とスライド行程", c: "作動段階", s0: "フライホイールが蓄勢", s1: "クラッチがつながる", s2: "スライドが下降", s3: "パンチが板を打ち抜く", s4: "スライドが上昇", s5: "ブレーキが上死点で停止" },
  fr: { a: "Volant et embrayage-frein", b: "Angle de manivelle et course", c: "Étape active", s0: "LE VOLANT STOCKE L’ÉNERGIE", s1: "L’EMBRAYAGE S’ENGAGE", s2: "LE COULISSEAU DESCEND", s3: "LE POINÇON DÉCOUPE", s4: "LE COULISSEAU REMONTE", s5: "LE FREIN ARRÊTE EN HAUT" },
};
function paintCrankPress(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CRANKPRESSL[lg] || CRANKPRESSL.en, S = crankPressState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1 || st === 5, T.a, fs); frame(1, st === 2 || st === 3 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = x0 + w * 0.32, cy = (y0 + y1) / 2 + 3, R = Math.min(w * 0.24, (y1 - y0) * 0.36);
    g.save(); g.translate(cx, cy); g.rotate(S.flyRot * 0.3);
    g.strokeStyle = "#d9a441"; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
    g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const an = (i / 5) * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * R, Math.sin(an) * R); g.stroke(); }
    g.restore();
    // clutch / brake discs
    const dx = x0 + w * 0.74;
    g.fillStyle = S.clutch > 0.5 ? "#22c55e" : "rgba(34,197,94,.25)"; g.beginPath(); g.arc(dx, cy - 9, 7, 0, TAU); g.fill();
    g.fillStyle = S.clutch > 0.5 ? "rgba(239,68,68,.25)" : "#ef4444"; g.beginPath(); g.arc(dx, cy + 9, 7, 0, TAU); g.fill();
    fit("C", dx, cy - 6, 12, fs2 - 1.5, true, "center", "#0f172a");
    fit("B", dx, cy + 12, 12, fs2 - 1.5, true, "center", "#0f172a");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = x0 + w * 0.36, cy = y0 + (y1 - y0) * 0.3, R = Math.min(w * 0.16, (y1 - y0) * 0.18);
    const th = S.theta;
    const px = cx + Math.sin(th) * R, py = cy - Math.cos(th) * R;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, py); g.stroke();
    const L = (y1 - y0) * 0.42;
    const wy = py + Math.sqrt(Math.max(1, L * L - (px - cx) * (px - cx)));
    g.strokeStyle = "#d6a94e"; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(cx, wy); g.stroke();
    g.fillStyle = "#94a3b8"; g.fillRect(cx - 10, wy, 20, 7);
    g.fillStyle = "#cbd5e1"; g.fillRect(cx - 3, wy + 7, 6, 6);
    g.fillStyle = "#64748b"; g.fillRect(cx - 14, y1 - 6, 28, 3);
    if (S.punch > 0.5) { g.fillStyle = "#fb7185"; g.fillRect(cx - 3, y1 - 10, 6, 3); }
    fit(Math.round(((th % TAU) / TAU) * 360) + "°", x0 + w - 4, y0 + 12, w * 0.3, fs2 - 0.6, true, "right", "#38bdf8");
  }
  const col = ["#f59e0b", "#22c55e", "#38bdf8", "#fb7185", "#a855f7", "#ef4444"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCrankPress.cols = [0.36, 0.36, 0.28];
export const makeCrankPressHud = () => makeHud("crankPress", "crankpress-hud", "🏭", "Hide / show diagram", paintCrankPress);

export const PRESSBRAKE_T = 36, PRESSBRAKE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function pressBrakeState(tc) {
  const ph = stepIdx(PRESSBRAKE_STEPS, tc), u = (tc - PRESSBRAKE_STEPS[ph][0]) / 6;
  let down = 0, bend = 0, gauge = 0, remove = 0;
  if (ph === 0) { gauge = sm(u); }
  if (ph === 1) { gauge = 1; down = 0.55 * sm(u); }
  if (ph === 2) { gauge = 1; down = 0.55 + 0.45 * sm(u); bend = sm(u); }
  if (ph === 3) { gauge = 1; down = 1; bend = 1; }
  if (ph === 4) { gauge = 1; down = 1 - sm(u); bend = 1 - 0.08 * sm(u); }
  if (ph === 5) { gauge = 1 - sm(u) * 0.3; bend = 0.92; remove = sm(u); }
  return { ph, u, down, bend, gauge, remove, angle: Math.round(180 - bend * 90), sync: 0.01 };
}
const PRESSBRAKEL = {
  en: { a: "Ram Depth & Bend Angle", b: "Left / Right Cylinder Sync", c: "Active Stage", s0: "BACKGAUGE POSITIONS", s1: "FAST APPROACH", s2: "BENDING", s3: "SYNC AT BOTTOM", s4: "RAM RETURNS", s5: "PART REMOVED" },
  "zh-TW": { a: "滑塊深度與折彎角度", b: "左右油缸同步", c: "運作階段", s0: "後擋料定位", s1: "快速下降", s2: "折彎成形", s3: "下死點同步", s4: "滑塊回升", s5: "取出成品" },
  id: { a: "Kedalaman Ram & Sudut Tekuk", b: "Sinkron Silinder Kiri/Kanan", c: "Tahap Aktif", s0: "BACKGAUGE MEMPOSISIKAN", s1: "TURUN CEPAT", s2: "PENEKUKAN", s3: "SINKRON DI BAWAH", s4: "RAM KEMBALI", s5: "BENDA DIAMBIL" },
  ja: { a: "ラム深さと曲げ角度", b: "左右シリンダの同期", c: "作動段階", s0: "バックゲージ位置決め", s1: "高速接近", s2: "曲げ加工", s3: "下死点で同期", s4: "ラムが上昇", s5: "製品を取り出す" },
  fr: { a: "Profondeur et angle de pliage", b: "Synchro vérins gauche/droit", c: "Étape active", s0: "LA BUTÉE POSITIONNE", s1: "DESCENTE RAPIDE", s2: "PLIAGE", s3: "SYNCHRO EN BAS", s4: "LE COULISSEAU REMONTE", s5: "PIÈCE RETIRÉE" },
};
function paintPressBrake(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PRESSBRAKEL[lg] || PRESSBRAKEL.en, S = pressBrakeState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 2 || st === 4 || st === 5, T.a, fs); frame(1, st === 1 || st === 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = x0 + w * 0.42, dy = y1 - 12;
    // V die
    g.strokeStyle = "#94a3b8"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 22, dy - 12); g.lineTo(cx, dy); g.lineTo(cx + 22, dy - 12); g.stroke();
    g.strokeRect(cx - 24, dy - 12, 48, 14);
    // sheet
    const ang = S.bend * 0.7;
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2.2; g.beginPath();
    const tipY = dy - 2 - S.bend * 0;
    g.moveTo(cx - Math.cos(ang) * 26, dy - 13 + 11 * (1 - S.bend) - Math.sin(ang) * 26 + (S.bend > 0 ? 0 : 0));
    g.lineTo(cx, dy - 2 + (1 - Math.min(1, S.down * 1.6)) * 0);
    g.lineTo(cx + Math.cos(ang) * 26, dy - 13 + 11 * (1 - S.bend) - Math.sin(ang) * 26);
    g.stroke();
    // punch
    const py = dy - 16 - (1 - S.down) * (y1 - y0) * 0.42;
    g.fillStyle = "#e2e8f0"; g.beginPath(); g.moveTo(cx - 5, py - 16); g.lineTo(cx + 5, py - 16); g.lineTo(cx + 5, py - 5); g.lineTo(cx, py); g.lineTo(cx - 5, py - 5); g.closePath(); g.fill();
    // backgauge
    g.fillStyle = "#f97316"; g.fillRect(cx + 26 + (1 - S.gauge) * 8, dy - 18, 4, 8);
    fit(S.angle + "°", x0 + w - 4, y0 + 12, w * 0.3, fs2 - 0.4, true, "right", "#fbbf24");
    void tipY;
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    [0.3, 0.7].forEach((f, i) => {
      const cx = x0 + w * f, top = y0 + 8, bot = y1 - 14;
      g.strokeStyle = C.mute; g.lineWidth = 1.2; g.strokeRect(cx - 8, top, 16, (bot - top) * 0.7);
      const pistonY = top + 4 + S.down * ((bot - top) * 0.7 - 12);
      g.fillStyle = "rgba(56,189,248,.55)"; g.fillRect(cx - 7, top + 1, 14, Math.max(1, pistonY - top));
      g.fillStyle = "#f59e0b"; g.fillRect(cx - 7, pistonY, 14, 4);
      g.fillStyle = "#e2e8f0"; g.fillRect(cx - 2, pistonY + 4, 4, bot - pistonY - 4);
      fit(i === 0 ? "L" : "R", cx, y1 - 4, 14, fs2 - 1.2, true, "center", C.mute);
    });
    g.strokeStyle = "#22c55e"; g.lineWidth = 1.5; g.setLineDash([3, 2]);
    const lvl = y0 + 12 + S.down * ((y1 - 14 - y0 - 8) * 0.7 - 12);
    g.beginPath(); g.moveTo(x0 + w * 0.3 + 9, lvl); g.lineTo(x0 + w * 0.7 - 9, lvl); g.stroke(); g.setLineDash([]);
    fit("Δ 0.01 mm", (x0 + x0 + w) / 2, y0 + 10, w * 0.4, fs2 - 1.4, true, "center", "#22c55e");
  }
  const col = ["#a855f7", "#38bdf8", "#fb7185", "#22c55e", "#f59e0b", "#fbbf24"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintPressBrake.cols = [0.36, 0.36, 0.28];
export const makePressBrakeHud = () => makeHud("pressBrake", "pressbrake-hud", "🏭", "Hide / show diagram", paintPressBrake);

// ═══════════════════════════════════════════════════════════════════════════════
// v48: fiberLaserCutter, wireEdm & industrial3dPrinter (Industrial Machinery Batch 3)
// ═══════════════════════════════════════════════════════════════════════════════
export const FIBERLASER_T = 36, FIBERLASER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
// outline path of the cut part (a rounded plate with a hole), u in 0..1 -> [x, z] in -1..1
export function laserPath(u) {
  u = c01(u);
  const pts = [[-0.8, -0.6], [0.8, -0.6], [0.8, 0.25], [0.45, 0.6], [-0.8, 0.6]];
  const seg = [1.6, 0.85, 0.495, 1.25, 1.2]; const L = seg.reduce((a, b) => a + b, 0);
  let d = u * L;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) { const f = Math.min(1, d / seg[i]); const a = pts[i], b = pts[(i + 1) % pts.length]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; }
    d -= seg[i];
  }
  return pts[0];
}
export function fiberLaserState(tc) {
  const ph = stepIdx(FIBERLASER_STEPS, tc), u = (tc - FIBERLASER_STEPS[ph][0]) / 6;
  let power = 0, beam = 0, height = 0, gas = 0, pierce = 0, cut = 0, lift = 0, fumes = 0, move = 0;
  if (ph === 0) { power = sm(u * 1.5); beam = power; move = sm(u); }
  if (ph === 1) { power = 1; beam = 0.25; height = sm(u); move = 1; }
  if (ph === 2) { power = 1; gas = sm(u * 2); beam = sm(Math.max(0, u - 0.2) * 2); pierce = sm(Math.max(0, u - 0.3) / 0.7); height = 1; move = 1; }
  if (ph === 3) { power = 1; gas = 1; beam = 1; pierce = 1; cut = sm(u); height = 1; move = 1; }
  if (ph === 4) { power = 1 - sm(u); gas = 1 - sm(u * 1.5); beam = 0; pierce = 1; cut = 1; lift = sm(u); height = 1 - sm(u); move = 1; }
  if (ph === 5) { pierce = 1; cut = 1; lift = 1; fumes = 1; move = 1 - sm(u) * 0.6; }
  return { ph, u, power, beam, height, gas, pierce, cut, lift, fumes, move, kw: Math.round(power * 6 * 10) / 10 };
}
const FIBERLASERL = {
  en: { a: "Laser Power & Assist Gas", b: "Gantry Path & Cut Outline", c: "Active Stage", s0: "SOURCE ON · GANTRY POSITIONS", s1: "HEIGHT SENSOR SETS GAP", s2: "GAS ON · BEAM PIERCES", s3: "CUTTING THE OUTLINE", s4: "LASER OFF · HEAD LIFTS", s5: "FUMES EXTRACTED" },
  "zh-TW": { a: "雷射功率與輔助氣體", b: "龍門路徑與切割輪廓", c: "運作階段", s0: "光源啟動・龍門定位", s1: "調高感測設定間隙", s2: "氣體開啟・光束穿孔", s3: "沿輪廓切割", s4: "雷射關閉・切割頭上升", s5: "抽除煙塵" },
  id: { a: "Daya Laser & Gas Bantu", b: "Jalur Gantry & Garis Potong", c: "Tahap Aktif", s0: "SUMBER MENYALA · GANTRY MEMPOSISI", s1: "SENSOR TINGGI MENGATUR JARAK", s2: "GAS MENYALA · SINAR MENEMBUS", s3: "MEMOTONG GARIS LUAR", s4: "LASER MATI · KEPALA NAIK", s5: "ASAP DIHISAP" },
  ja: { a: "レーザー出力とアシストガス", b: "ガントリー経路と切断輪郭", c: "作動段階", s0: "発振器オン・ガントリー位置決め", s1: "高さセンサーが隙間を設定", s2: "ガス供給・ビームがピアス", s3: "輪郭に沿って切断", s4: "レーザー停止・ヘッド上昇", s5: "ヒュームを吸引" },
  fr: { a: "Puissance laser et gaz d’assistance", b: "Trajet du portique et contour", c: "Étape active", s0: "SOURCE EN MARCHE · POSITIONNEMENT", s1: "LE CAPTEUR RÈGLE L’ÉCART", s2: "GAZ OUVERT · PERÇAGE", s3: "DÉCOUPE DU CONTOUR", s4: "LASER COUPÉ · TÊTE RELEVÉE", s5: "FUMÉES ASPIRÉES" },
};
function paintFiberLaser(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = FIBERLASERL[lg] || FIBERLASERL.en, S = fiberLaserState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 2 || st === 4, T.a, fs); frame(1, st === 1 || st === 3 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const bx = x0 + 8, bw = w * 0.42, by = y1 - 14, bh = y1 - y0 - 26;
    g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(bx, by - bh, bw, bh);
    g.fillStyle = "#f97316"; g.fillRect(bx, by - bh * S.power, bw, bh * S.power);
    fit(S.kw.toFixed(1) + " kW", bx + bw / 2, by - 4, bw - 2, fs2 - 1.2, true, "center", S.power > 0.5 ? "#fff7ed" : C.mute);
    // gas flow bars
    const gx = bx + bw + 10, gw = x0 + w - 6 - gx;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.strokeRect(gx, by - bh, gw, bh);
    g.fillStyle = "rgba(56,189,248,.7)"; g.fillRect(gx, by - bh * S.gas, gw, bh * S.gas);
    fit("N₂/O₂", gx + gw / 2, by - 4, gw - 2, fs2 - 1.6, true, "center", S.gas > 0.5 ? "#f0f9ff" : C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = (x0 + x0 + w) / 2, cy = (y0 + y1) / 2 + 3, sx = (w - 16) / 2.2, sy = (y1 - y0 - 10) / 1.6;
    g.fillStyle = "rgba(148,163,184,.22)"; g.fillRect(cx - sx, cy - sy * 0.7, sx * 2, sy * 1.4);
    g.strokeStyle = C.mute; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath();
    for (let i = 0; i <= 60; i++) { const [px, pz] = laserPath(i / 60); const X = cx + px * sx, Y = cy + pz * sy; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
    g.stroke(); g.setLineDash([]);
    if (S.pierce > 0.5) { g.strokeStyle = "#fb923c"; g.lineWidth = 2; g.beginPath();
      const n = Math.max(1, Math.round(60 * S.cut));
      for (let i = 0; i <= n; i++) { const [px, pz] = laserPath((i / 60)); const X = cx + px * sx, Y = cy + pz * sy; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
      g.stroke(); }
    const [hx, hz] = st === 0 ? [lerp(0, -0.8, S.move), lerp(-0.1, -0.6, S.move)] : laserPath(S.cut);
    g.fillStyle = S.beam > 0.5 ? "#f43f5e" : "#38bdf8"; g.beginPath(); g.arc(cx + hx * sx, cy + hz * sy, 3, 0, TAU); g.fill();
    fit(Math.round(S.cut * 100) + "%", x0 + w - 3, y0 + 11, w * 0.3, fs2 - 1.2, true, "right", "#fb923c");
  }
  const col = ["#f97316", "#38bdf8", "#f43f5e", "#fb923c", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintFiberLaser.cols = [0.34, 0.38, 0.28];
export const makeFiberLaserHud = () => makeHud("fiberLaserCutter", "fiberlaser-hud", "🏭", "Hide / show diagram", paintFiberLaser);

export const WIREEDM_T = 36, WIREEDM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function wireEdmState(tc) {
  const ph = stepIdx(WIREEDM_STEPS, tc), u = (tc - WIREEDM_STEPS[ph][0]) / 6;
  let feed = 0, threaded = 0, flush = 0, spark = 0, cut = 0, done = 0;
  if (ph === 0) { feed = sm(u); }
  if (ph === 1) { feed = 1; threaded = sm(u); }
  if (ph === 2) { feed = 1; threaded = 1; flush = sm(u); }
  if (ph === 3) { feed = 1; threaded = 1; flush = 1; spark = sm(u * 3); cut = 0.5 * sm(u); }
  if (ph === 4) { feed = 1; threaded = 1; flush = 1; spark = 1; cut = 0.5 + 0.5 * sm(u); }
  if (ph === 5) { feed = 1 - sm(u) * 0.8; threaded = 1; flush = 1 - sm(u); spark = 1 - sm(u * 2); cut = 1; done = sm(u); }
  return { ph, u, feed, threaded, flush, spark, cut, done, tension: 8 + 4 * feed, speed: Math.round(feed * 10) };
}
const WIREEDML = {
  en: { a: "Wire Feed & Tension", b: "Spark Gap & Cut Path", c: "Active Stage", s0: "WIRE FED & TENSIONED", s1: "THREADED THROUGH GUIDES", s2: "DIELECTRIC FLUSHING", s3: "PULSED SPARKS ERODE", s4: "CNC PATH CUTS CONTOUR", s5: "SLUG FREE · WIRE COLLECTED" },
  "zh-TW": { a: "走絲與張力", b: "放電間隙與切割路徑", c: "運作階段", s0: "送絲並施加張力", s1: "穿過上下導絲器", s2: "去離子水沖液", s3: "脈衝火花蝕除", s4: "CNC 路徑切割輪廓", s5: "廢料分離・捲絲回收" },
  id: { a: "Umpan & Tegangan Kawat", b: "Celah Bunga Api & Jalur Potong", c: "Tahap Aktif", s0: "KAWAT DIUMPAN & DIREGANGKAN", s1: "DIMASUKKAN LEWAT PEMANDU", s2: "PEMBILASAN DIELEKTRIK", s3: "BUNGA API BERPULSA MENGIKIS", s4: "JALUR CNC MEMOTONG KONTUR", s5: "POTONGAN LEPAS · KAWAT DIGULUNG" },
  ja: { a: "ワイヤ送りと張力", b: "放電ギャップと切断経路", c: "作動段階", s0: "ワイヤ送りと張力付与", s1: "上下ガイドに通す", s2: "加工液を噴流", s3: "パルス放電で除去", s4: "CNC 経路で輪郭切断", s5: "抜きかす分離・ワイヤ回収" },
  fr: { a: "Défilement et tension du fil", b: "Écart d’étincelle et trajet", c: "Étape active", s0: "FIL DÉVIDÉ ET TENDU", s1: "FIL ENFILÉ DANS LES GUIDES", s2: "ARROSAGE DIÉLECTRIQUE", s3: "ÉTINCELLES PULSÉES ÉRODENT", s4: "LE TRAJET CNC DÉCOUPE", s5: "CHUTE LIBÉRÉE · FIL RÉCUPÉRÉ" },
};
function paintWireEdm(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = WIREEDML[lg] || WIREEDML.en, S = wireEdmState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1 || st === 5, T.a, fs); frame(1, st === 2 || st === 3 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cy = (y0 + y1) / 2 + 3, sx = x0 + w * 0.2, tx = x0 + w * 0.8, R = Math.min(w * 0.12, (y1 - y0) * 0.22);
    [sx, tx].forEach((x, i) => {
      g.save(); g.translate(x, cy); g.rotate(tc * (1.5 + i) * S.feed * (i ? 1 : -1));
      g.strokeStyle = "#d6a94e"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
      g.lineWidth = 1; for (let k = 0; k < 4; k++) { const an = (k / 4) * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * R, Math.sin(an) * R); g.stroke(); }
      g.restore();
    });
    g.strokeStyle = "#fbbf24"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(sx, cy - R); g.lineTo(x0 + w * 0.5, cy - R - 6); g.lineTo(x0 + w * 0.5, cy + R + 4); g.lineTo(tx, cy + R); g.stroke();
    // tension rollers
    g.fillStyle = "#94a3b8"; [0.38, 0.62].forEach((f) => { g.beginPath(); g.arc(x0 + w * f, cy - R - 6 + (f > 0.5 ? 0 : 0), 3, 0, TAU); g.fill(); });
    fit(S.tension.toFixed(0) + " N", x0 + w - 3, y0 + 11, w * 0.3, fs2 - 1.2, true, "right", "#fbbf24");
    fit(S.speed + " m/min", x0 + 3, y0 + 11, w * 0.36, fs2 - 1.4, true, "left", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = (x0 + x0 + w) / 2, cy = (y0 + y1) / 2 + 3, s = Math.min(w * 0.3, (y1 - y0) * 0.34);
    g.fillStyle = "rgba(148,163,184,.3)"; g.fillRect(cx - s * 1.3, cy - s, s * 2.6, s * 2);
    // contour: start hole at left, cut around a square slug
    const path = [[-1.3, 0], [-0.6, 0], [-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6], [-0.6, 0]];
    const segL = [0.7, 0.6, 1.2, 1.2, 1.2, 0.6]; const tot = segL.reduce((p, q) => p + q, 0);
    const at = (uu) => { let d = c01(uu) * tot; for (let i = 0; i < segL.length; i++) { if (d <= segL[i] || i === segL.length - 1) { const f = Math.min(1, d / segL[i]); return [lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)]; } d -= segL[i]; } return path[0]; };
    g.strokeStyle = C.mute; g.setLineDash([2, 2]); g.lineWidth = 1; g.beginPath(); path.forEach(([px, py], i) => { const X = cx + px * s, Y = cy + py * s; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); g.setLineDash([]);
    if (S.cut > 0) { g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath(); const n = 50; for (let i = 0; i <= n * S.cut; i++) { const [px, py] = at(i / n); const X = cx + px * s, Y = cy + py * s; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
    const [wx, wy] = at(S.cut);
    const WX = cx + wx * s, WY = cy + wy * s;
    g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(WX, WY, 2.2, 0, TAU); g.fill();
    if (S.spark > 0.1) { g.strokeStyle = "rgba(191,219,254," + (0.5 + 0.5 * Math.abs(Math.sin(tc * 20))).toFixed(2) + ")"; g.lineWidth = 1; for (let k = 0; k < 5; k++) { const an = tc * 9 + k * 1.26; g.beginPath(); g.moveTo(WX + Math.cos(an) * 3, WY + Math.sin(an) * 3); g.lineTo(WX + Math.cos(an) * 6.5, WY + Math.sin(an) * 6.5); g.stroke(); } }
    if (S.flush > 0.1) { g.fillStyle = "rgba(56,189,248," + (0.5 * S.flush).toFixed(2) + ")"; g.fillRect(WX - 5, y0 + 3, 10, Math.max(0, WY - y0 - 8)); g.fillRect(WX - 5, WY + 5, 10, Math.max(0, y1 - WY - 8)); }
    fit("Ø0.25", x0 + w - 3, y0 + 11, w * 0.3, fs2 - 1.4, true, "right", "#fbbf24");
  }
  const col = ["#fbbf24", "#38bdf8", "#0ea5e9", "#bfdbfe", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintWireEdm.cols = [0.36, 0.36, 0.28];
export const makeWireEdmHud = () => makeHud("wireEdm", "wireedm-hud", "🏭", "Hide / show diagram", paintWireEdm);

export const METAL3DP_T = 36, METAL3DP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function metal3dpState(tc) {
  const ph = stepIdx(METAL3DP_STEPS, tc), u = (tc - METAL3DP_STEPS[ph][0]) / 6;
  let feed = 0, reco = 0, scan = 0, lower = 0, gas = 1, layers = 0;
  if (ph === 0) { feed = sm(u); layers = 0; }
  if (ph === 1) { feed = 1; reco = sm(u); }
  if (ph === 2) { feed = 1; reco = 1; scan = sm(u); }
  if (ph === 3) { feed = 1; reco = 1; scan = 1; lower = sm(u); }
  if (ph === 4) { feed = 1; reco = 1 - sm(u); scan = 1; lower = 1; }
  if (ph === 5) { feed = 1; scan = 1; lower = 1; layers = sm(u); }
  return { ph, u, feed, reco, scan, lower, gas, layers, o2: (0.08 + 0.02 * (1 - gas)).toFixed(2) };
}
const METAL3DPL = {
  en: { a: "Pistons & Recoater", b: "Galvo Scan of the Layer", c: "Active Stage", s0: "FEED PISTON RAISES POWDER", s1: "RECOATER SPREADS LAYER", s2: "LASER MELTS THE SECTION", s3: "BUILD PISTON LOWERS", s4: "RECOATER RETURNS", s5: "LAYER BY LAYER · PART GROWS" },
  "zh-TW": { a: "活塞與刮刀鋪粉", b: "振鏡掃描該層截面", c: "運作階段", s0: "供粉活塞上升送粉", s1: "刮刀鋪平粉層", s2: "雷射熔化截面", s3: "成型活塞下降", s4: "刮刀返回", s5: "逐層堆疊・零件成長" },
  id: { a: "Piston & Pelapis Serbuk", b: "Pemindaian Galvo Lapisan", c: "Tahap Aktif", s0: "PISTON SUPLAI MENAIKKAN SERBUK", s1: "PELAPIS MENYEBAR LAPISAN", s2: "LASER MELELEHKAN PENAMPANG", s3: "PISTON BANGUN TURUN", s4: "PELAPIS KEMBALI", s5: "LAPIS DEMI LAPIS · BENDA TUMBUH" },
  ja: { a: "ピストンとリコータ", b: "ガルバノによる層の走査", c: "作動段階", s0: "供給ピストンが粉末を上げる", s1: "リコータが層を敷く", s2: "レーザーが断面を溶融", s3: "造形ピストンが下降", s4: "リコータが戻る", s5: "一層ずつ・部品が成長" },
  fr: { a: "Pistons et racleur", b: "Balayage galvo de la couche", c: "Étape active", s0: "LE PISTON D’ALIMENTATION MONTE", s1: "LE RACLEUR ÉTALE LA COUCHE", s2: "LE LASER FOND LA SECTION", s3: "LE PISTON DE FABRICATION DESCEND", s4: "LE RACLEUR REVIENT", s5: "COUCHE PAR COUCHE · LA PIÈCE GRANDIT" },
};
function paintMetal3dp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = METAL3DPL[lg] || METAL3DPL.en, S = metal3dpState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1 || st === 3 || st === 4, T.a, fs); frame(1, st === 2 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const top = y0 + (y1 - y0) * 0.38, bot = y1 - 6;
    const fw = w * 0.2, bw = w * 0.3, ow = w * 0.12;
    const fx = x0 + 6, bx = fx + fw + 6, ox = bx + bw + 6;
    // feed cylinder
    g.strokeStyle = C.mute; g.lineWidth = 1; g.strokeRect(fx, top, fw, bot - top);
    const fp = bot - (bot - top) * (0.55 + 0.12 * S.feed);
    g.fillStyle = "#94a3b8"; g.fillRect(fx + 1, fp, fw - 2, 4);
    g.fillStyle = "rgba(203,213,225,.75)"; g.fillRect(fx + 1, top - 3 * S.feed, fw - 2, Math.max(0, fp - top + 3 * S.feed));
    // build cylinder
    g.strokeRect(bx, top, bw, bot - top);
    const bp = top + 6 + (bot - top - 12) * 0.35 * S.lower + (bot - top) * 0.12 * S.layers;
    g.fillStyle = "#94a3b8"; g.fillRect(bx + 1, bp, bw - 2, 4);
    g.fillStyle = "rgba(203,213,225,.75)"; g.fillRect(bx + 1, top, bw - 2, Math.max(0, bp - top));
    const ph2 = Math.min(bp - top, 4 + 10 * S.layers + 3);
    g.fillStyle = "#cbd5e1"; g.fillRect(bx + bw * 0.3, bp - ph2, bw * 0.4, ph2);
    // overflow
    g.strokeRect(ox, top, ow, bot - top); g.fillStyle = "rgba(203,213,225,.6)"; g.fillRect(ox + 1, bot - 6 - 4 * S.reco, ow - 2, 5 + 4 * S.reco);
    // recoater
    const rx = lerp(fx + fw * 0.5, ox + ow * 0.5, S.reco);
    g.fillStyle = "#f59e0b"; g.fillRect(rx - 2, top - 12, 4, 12);
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0 + 4, top - 12); g.lineTo(x0 + w - 4, top - 12); g.stroke();
    fit("O₂ " + S.o2 + "%", x0 + w - 3, y0 + 11, w * 0.36, fs2 - 1.4, true, "right", "#22c55e");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, y0, w, y1 - y0);
    const cx = (x0 + x0 + w) / 2, cy = (y0 + y1) / 2 + 4, R = Math.min(w * 0.3, (y1 - y0) * 0.34);
    g.fillStyle = "rgba(203,213,225,.25)"; g.beginPath(); g.arc(cx, cy, R * 1.15, 0, TAU); g.fill();
    // gear outline with teeth, scanned progressively
    const N = 12, pts = [];
    for (let i = 0; i < N; i++) { const a0 = (i / N) * TAU; [[0.78, 0.0], [1.0, 0.12], [1.0, 0.38], [0.78, 0.5]].forEach(([rr, f]) => { const an = a0 + f * TAU / N; pts.push([cx + Math.cos(an) * R * rr, cy + Math.sin(an) * R * rr]); }); }
    g.strokeStyle = C.mute; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(cx, cy, R * 0.3, 0, TAU); g.stroke();
    const prog = st >= 5 ? 1 : S.scan;
    if (prog > 0) {
      g.strokeStyle = "#fb923c"; g.lineWidth = 1.8; g.beginPath(); const n = Math.max(1, Math.round(pts.length * prog));
      for (let i = 0; i < n; i++) { const [x, y] = pts[i]; i ? g.lineTo(x, y) : g.moveTo(x, y); } if (prog >= 1) g.closePath(); g.stroke();
      const [lx, ly] = pts[Math.min(pts.length - 1, n - 1)];
      if (st === 2) { g.strokeStyle = "rgba(244,63,94,.8)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, y0 + 4); g.lineTo(lx, ly); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(lx, ly, 2, 0, TAU); g.fill(); }
    }
    fit(Math.round(prog * 100) + "%", x0 + w - 3, y0 + 11, w * 0.3, fs2 - 1.2, true, "right", "#fb923c");
  }
  const col = ["#cbd5e1", "#f59e0b", "#f43f5e", "#38bdf8", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintMetal3dp.cols = [0.38, 0.34, 0.28];
export const makeMetal3dpHud = () => makeHud("industrial3dPrinter", "metal3dp-hud", "🏭", "Hide / show diagram", paintMetal3dp);



// ═══════════════════════════════════════════════════════════════════════════════
// v49: sixAxisRobot, ballScrewLinear & planetaryGearbox (Industrial Machinery Batch 4)
// ═══════════════════════════════════════════════════════════════════════════════
export const ROBOT_T = 36, ROBOT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
// planar 2-link IK in the yaw frame: target (x, y) relative to shoulder, returns [a2, a3] (from +Y toward +X)
export function robotIK(x, y) {
  const L2 = 0.25, L3 = 0.2;
  let d = Math.hypot(x, y); d = Math.min(d, L2 + L3 - 0.002); d = Math.max(d, Math.abs(L2 - L3) + 0.002);
  const phi = Math.atan2(x, y);
  const ca = Math.max(-1, Math.min(1, (L2 * L2 + d * d - L3 * L3) / (2 * L2 * d)));
  const a2 = phi - Math.acos(ca);
  const a3 = Math.atan2(x - L2 * Math.sin(a2), y - L2 * Math.cos(a2));
  return [a2, a3];
}
const RB_SH_Y = -0.162 + 0.15;
const RB_TIP = 0.128; // wrist origin to workpiece centre along tool axis
function rbWristTarget(st, lift) {
  // station positions
  const r = Math.hypot(st[0], st[1]);
  const wpC = -0.24 + 0.01 + 0.018;
  return [r, wpC + RB_TIP + lift - RB_SH_Y];
}
const RB_A = [0.33, 0.12], RB_B = [0.47, -0.12];
const RB_YAW_A = Math.atan2(-RB_A[1], RB_A[0]), RB_YAW_B = Math.atan2(-RB_B[1], RB_B[0]);
const RB_HOME = [-0.3, 0.9];
export function robotState(tc) {
  const ph = stepIdx(ROBOT_STEPS, tc), u = (tc - ROBOT_STEPS[ph][0]) / 6;
  const pickHigh = robotIK(...rbWristTarget(RB_A, 0.09)), pickLow = robotIK(...rbWristTarget(RB_A, 0.0));
  const placeHigh = robotIK(...rbWristTarget(RB_B, 0.09)), placeLow = robotIK(...rbWristTarget(RB_B, 0.0));
  let yaw = 0, a2 = RB_HOME[0], a3 = RB_HOME[1], grip = 1, carry = 0, atB = 0, j4 = 0, j6 = 0, lift = 0;
  const mix = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
  if (ph === 0) { yaw = lerp(0, RB_YAW_A, sm(u)); [a2, a3] = mix(RB_HOME, pickHigh, sm(u)); }
  if (ph === 1) { yaw = RB_YAW_A; [a2, a3] = mix(pickHigh, pickLow, sm(u)); }
  if (ph === 2) { yaw = RB_YAW_A; const k = sm(Math.max(0, u - 0.35) / 0.65); [a2, a3] = mix(pickLow, pickHigh, k); grip = 1 - sm(Math.min(1, u / 0.35)); carry = u > 0.3 ? 1 : 0; }
  if (ph === 3) { const k = sm(u); yaw = lerp(RB_YAW_A, RB_YAW_B, k); [a2, a3] = mix(pickHigh, placeHigh, k); grip = 0; carry = 1; j4 = Math.sin(k * Math.PI) * 0.6; j6 = k * Math.PI; }
  if (ph === 4) { yaw = RB_YAW_B; const k = sm(Math.min(1, u / 0.55)); [a2, a3] = mix(placeHigh, placeLow, k); const rel = sm(Math.max(0, u - 0.55) / 0.3); grip = rel; carry = rel > 0.5 ? 0 : 1; atB = rel > 0.5 ? 1 : 0; j6 = Math.PI; if (u > 0.85) { [a2, a3] = mix(placeLow, placeHigh, sm((u - 0.85) / 0.15)); } }
  if (ph === 5) { const k = sm(u); yaw = lerp(RB_YAW_B, 0, k); [a2, a3] = mix(u < 0.0 ? placeHigh : placeHigh, RB_HOME, k); grip = 1; atB = 1; j6 = Math.PI * (1 - k); }
  const j5 = Math.PI - a3; // tool points straight down
  return { ph, u, yaw, a2, a3, j4, j5, j6, grip, carry, atB, lift };
}

export const BALLSCREW_T = 36, BALLSCREW_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function ballScrewState(tc) {
  const ph = stepIdx(BALLSCREW_STEPS, tc), u = (tc - BALLSCREW_STEPS[ph][0]) / 6;
  const X0 = -0.17, X1 = 0.17, LEAD = 0.02;
  let x = X0, rpm = 0, dir = 1;
  if (ph === 0) { rpm = 600 * sm(u); x = X0; }
  if (ph === 1) { rpm = 600; x = lerp(X0, -0.05, sm(u)); }
  if (ph === 2) { rpm = 600; x = lerp(-0.05, 0.06, u); }
  if (ph === 3) { rpm = 600; x = lerp(0.06, X1, sm(u)); }
  if (ph === 4) { rpm = 600 * (1 - 2 * sm(u)); x = X1 - 0.01 * Math.sin(Math.PI * u) * 0; dir = rpm >= 0 ? 1 : -1; }
  if (ph === 5) { rpm = -600; x = lerp(X1, X0, sm(u)); dir = -1; }
  // integrate rotation approximately proportional to travel plus idle spin
  let rot = ((x - X0) / LEAD) * TAU;
  if (ph === 0) rot = sm(u) * 0; 
  const idle = ph === 0 ? u * 6 : 0;
  rot += idle;
  if (ph === 4) rot = ((X1 - X0) / LEAD) * TAU + (u - sm(u) * 0) * 0;
  const ballPhase = (rot / TAU) * 0.5 + tc * 0.15;
  return { ph, u, x, rpm, dir, rot: rot + (ph >= 1 ? 0 : 0), ballPhase, pos: (x - X0) / (X1 - X0) };
}

export const PLANETARY_T = 36, PLANETARY_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function planetaryState(tc) {
  const ph = stepIdx(PLANETARY_STEPS, tc), u = (tc - PLANETARY_STEPS[ph][0]) / 6;
  // continuous input angle: speed ramps in step 0, constant after, slows at end
  let speed; // rev per second factor
  const base = 1.2;
  let sun;
  if (ph === 0) { sun = base * 3 * u * u; speed = base * u; }
  else { sun = base * 3 + (tc - 6) * base; speed = base; }
  if (ph === 5) { const tt = tc - 30; sun = base * 3 + 24 * base + base * (tt - tt * tt / 12); speed = base * (1 - tt / 6); }
  const ang = sun * TAU * 0.5;
  const ratio = 4;
  return { ph, u, sun: ang, carrier: ang / ratio, rpmIn: Math.round(speed * 1500), rpmOut: Math.round(speed * 1500 / ratio), torqueOut: Math.round(speed * 4 * 10) / 10 };
}

const SIXAXISL = {
  en: { a: "Joint Angles J1–J6", b: "Gripper Path · Pick & Place", c: "Active Stage", s0: "J1 WAIST TURNS TO PICK", s1: "J2 · J3 LOWER THE ARM", s2: "GRIPPER CLOSES · LIFTS", s3: "J1 SWINGS · WRIST ORIENTS", s4: "PLACES PART · GRIPPER OPENS", s5: "ARM RETURNS HOME" },
  "zh-TW": { a: "關節角度 J1–J6", b: "夾爪路徑・取放工件", c: "運作階段", s0: "J1 腰部轉向取料位", s1: "J2・J3 降下手臂", s2: "夾爪閉合・抬起", s3: "J1 擺動・手腕定向", s4: "放置工件・夾爪打開", s5: "手臂回到原點" },
  id: { a: "Sudut Sendi J1–J6", b: "Jalur Gripper · Ambil & Letak", c: "Tahap Aktif", s0: "PINGGANG J1 BERPUTAR", s1: "J2 · J3 MENURUNKAN LENGAN", s2: "GRIPPER MENUTUP · MENGANGKAT", s3: "J1 BERAYUN · PERGELANGAN", s4: "MELETAKKAN · GRIPPER MEMBUKA", s5: "LENGAN KEMBALI KE AWAL" },
  ja: { a: "関節角度 J1–J6", b: "グリッパー経路・ピック＆プレース", c: "作動段階", s0: "J1 旋回軸が取出し位置へ", s1: "J2・J3 がアームを下げる", s2: "グリッパー閉・持ち上げ", s3: "J1 旋回・手首が姿勢決め", s4: "部品を置きグリッパー開", s5: "アームが原点へ戻る" },
  fr: { a: "Angles des axes J1–J6", b: "Trajet de la pince · prise et dépose", c: "Étape active", s0: "L’AXE J1 TOURNE VERS LA PRISE", s1: "J2 · J3 ABAISSENT LE BRAS", s2: "LA PINCE SE FERME · LEVAGE", s3: "J1 PIVOTE · POIGNET ORIENTÉ", s4: "DÉPOSE · LA PINCE S’OUVRE", s5: "LE BRAS REVIENT À L’ORIGINE" },
};
function paintSixAxis(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SIXAXISL[lg] || SIXAXISL.en, S = robotState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 3, T.a, fs); frame(1, st === 1 || st === 2 || st === 4 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const vals = [S.yaw, S.a2, S.a3 - S.a2, S.j4, S.j5, S.j6];
    const bh = (y1 - y0 - 6) / 6;
    vals.forEach((v, i) => {
      const y = y0 + 3 + i * bh + bh / 2, cx = x0 + w * 0.55, half = w * 0.36;
      g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(cx - half, y - 2.5, half * 2, 5);
      const k = Math.max(-1, Math.min(1, v / Math.PI));
      g.fillStyle = ["#f97316", "#38bdf8", "#a855f7", "#fbbf24", "#f43f5e", "#22c55e"][i];
      g.fillRect(Math.min(cx, cx + k * half), y - 2.5, Math.abs(k * half), 5);
      fit("J" + (i + 1), x0 + 1, y + 3, w * 0.16, fs2 - 1, true, "left", C.ink);
      fit(Math.round(v * 180 / Math.PI) + "°", x0 + w, y + 3, w * 0.2, fs2 - 1.5, false, "right", C.mute);
    });
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    // top view: robot base, two stations, path arc
    const cx = x0 + w * 0.28, cy = (y0 + y1) / 2, sc = Math.min(w * 0.62, (y1 - y0) * 0.9) / 0.62;
    g.fillStyle = "rgba(148,163,184,.25)"; g.beginPath(); g.arc(cx, cy, 0.08 * sc, 0, TAU); g.fill();
    const stA = [cx + RB_A[0] * sc, cy + RB_A[1] * sc], stB = [cx + RB_B[0] * sc, cy + RB_B[1] * sc];
    g.strokeStyle = C.mute; g.setLineDash([2, 2]); g.lineWidth = 1; g.beginPath(); g.moveTo(stA[0], stA[1]);
    const rA = Math.hypot(RB_A[0], RB_A[1]);
    for (let i = 0; i <= 20; i++) { const yw = lerp(RB_YAW_A, RB_YAW_B, i / 20); g.lineTo(cx + Math.cos(yw) * rA * sc, cy - Math.sin(yw) * rA * sc); }
    g.lineTo(stB[0], stB[1]); g.stroke(); g.setLineDash([]);
    [[stA, "#f59e0b", "A"], [stB, "#22c55e", "B"]].forEach(([p, col, n]) => { g.strokeStyle = col; g.lineWidth = 1.5; g.strokeRect(p[0] - 6, p[1] - 5, 12, 10); fit(n, p[0], p[1] + 3, 10, fs2 - 1.5, true, "center", col); });
    const rr = S.carry > 0.5 ? rA : (S.atB > 0.5 ? Math.hypot(RB_B[0], RB_B[1]) : rA);
    const gx = cx + Math.cos(S.yaw) * rr * sc * (st === 0 || st === 5 ? 0.8 : 1), gy = cy - Math.sin(S.yaw) * rr * sc * (st === 0 || st === 5 ? 0.8 : 1);
    g.strokeStyle = "#f97316"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(gx, gy); g.stroke();
    g.fillStyle = S.grip < 0.5 ? "#f43f5e" : "#38bdf8"; g.beginPath(); g.arc(gx, gy, 3.5, 0, TAU); g.fill();
    fit(S.grip < 0.5 ? (lg === "zh-TW" ? "夾緊" : "GRIP") : (lg === "zh-TW" ? "張開" : "OPEN"), x0 + w - 2, y1 - 3, w * 0.3, fs2 - 1.2, true, "right", S.grip < 0.5 ? "#f43f5e" : "#38bdf8");
  }
  const col = ["#f97316", "#38bdf8", "#f43f5e", "#a855f7", "#fbbf24", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintSixAxis.cols = [0.34, 0.38, 0.28];
export const makeSixAxisHud = () => makeHud("sixAxisRobot", "sixaxis-hud", "🏭", "Hide / show diagram", paintSixAxis);

const BALLSCREWL = {
  en: { a: "Servo Speed & Table Position", b: "Ball Circulation in Nut", c: "Active Stage", s0: "SERVO STARTS · SCREW TURNS", s1: "BALLS ROLL IN GROOVE", s2: "BALLS RETURN VIA TUBES", s3: "CARRIAGE GLIDES ON RAILS", s4: "END STOP · REVERSES", s5: "TABLE RETURNS" },
  "zh-TW": { a: "伺服轉速與工作台位置", b: "螺帽內鋼珠循環", c: "運作階段", s0: "伺服啟動・螺桿旋轉", s1: "鋼珠在溝槽中滾動", s2: "鋼珠經迴流管返回", s3: "滑塊沿滑軌滑動", s4: "到達末端・反轉", s5: "工作台返回" },
  id: { a: "Kecepatan Servo & Posisi Meja", b: "Sirkulasi Bola di Mur", c: "Tahap Aktif", s0: "SERVO MULAI · SEKRUP BERPUTAR", s1: "BOLA MENGGELINDING DI ALUR", s2: "BOLA KEMBALI LEWAT TABUNG", s3: "KERETA MELUNCUR DI REL", s4: "UJUNG · BERBALIK ARAH", s5: "MEJA KEMBALI" },
  ja: { a: "サーボ速度とテーブル位置", b: "ナット内のボール循環", c: "作動段階", s0: "サーボ始動・ねじ回転", s1: "ボールが溝を転がる", s2: "ボールがチューブで戻る", s3: "キャリッジがレール上を移動", s4: "ストローク端・反転", s5: "テーブルが戻る" },
  fr: { a: "Vitesse servo et position de table", b: "Circulation des billes dans l’écrou", c: "Étape active", s0: "SERVO DÉMARRE · VIS TOURNE", s1: "BILLES ROULENT DANS LA GORGE", s2: "RETOUR PAR LES TUBES", s3: "CHARIOT GLISSE SUR LES RAILS", s4: "FIN DE COURSE · INVERSION", s5: "LA TABLE REVIENT" },
};
function paintBallScrew(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = BALLSCREWL[lg] || BALLSCREWL.en, S = ballScrewState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 4 || st === 5, T.a, fs); frame(1, st === 1 || st === 2 || st === 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const mid = (y0 + y1) / 2 - 4;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 4, mid); g.lineTo(x0 + w - 4, mid); g.stroke();
    const bh = (y1 - y0) * 0.32, k = S.rpm / 600;
    g.fillStyle = k >= 0 ? "#f97316" : "#38bdf8"; g.fillRect(x0 + w * 0.12, Math.min(mid, mid - k * bh), w * 0.2, Math.abs(k * bh));
    fit(Math.round(S.rpm) + " rpm", x0 + w * 0.22, y1 - 3, w * 0.4, fs2 - 1.2, true, "center", C.mute);
    // position track
    const tx = x0 + w * 0.46, tw = w * 0.5, ty = mid;
    g.fillStyle = "rgba(148,163,184,.3)"; g.fillRect(tx, ty - 3, tw, 6);
    g.fillStyle = "#a855f7"; g.fillRect(tx, ty - 7, 3, 14); g.fillRect(tx + tw - 3, ty - 7, 3, 14);
    g.fillStyle = "#fbbf24"; g.fillRect(tx + S.pos * (tw - 8), ty - 6, 8, 12);
    fit(Math.round(S.pos * 340) + " mm", tx + tw / 2, y1 - 3, tw, fs2 - 1.2, true, "center", C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = (x0 + x0 + w) / 2, cy = (y0 + y1) / 2 + 6, rx = w * 0.36, ry = (y1 - y0) * 0.26;
    // screw side view with helical groove lines
    g.fillStyle = "rgba(203,213,225,.55)"; g.fillRect(x0 + 4, cy - ry * 0.45, w - 8, ry * 0.9);
    g.strokeStyle = "#64748b"; g.lineWidth = 1.2;
    for (let i = -1; i < 9; i++) { const xx = x0 + 6 + ((i + ((S.rot / TAU) % 1)) / 8) * (w - 12); g.beginPath(); g.moveTo(xx, cy - ry * 0.45); g.lineTo(xx + 6, cy + ry * 0.45); g.stroke(); }
    // nut outline
    g.strokeStyle = "#94a3b8"; g.lineWidth = 1.5; g.strokeRect(cx - rx * 0.55, cy - ry * 1.0, rx * 1.1, ry * 2.0);
    // return tube S on top
    g.strokeStyle = "#f43f5e"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - rx * 0.35, cy - ry * 0.6); g.bezierCurveTo(cx - rx * 0.5, cy - ry * 1.9, cx + rx * 0.5, cy - ry * 1.9, cx + rx * 0.35, cy - ry * 0.6); g.stroke();
    for (let i = 0; i < 10; i++) { const u = ((i / 10) + S.ballPhase * 0.3) % 1; const xx = cx - rx * 0.45 + u * rx * 0.9; g.fillStyle = "#e0f2fe"; g.beginPath(); g.arc(xx, cy + ry * 0.5, 2.2, 0, TAU); g.fill(); }
    for (let i = 0; i < 4; i++) { const u = ((i / 4) + S.ballPhase * 0.3) % 1; const xx = cx - rx * 0.35 + u * rx * 0.7, yy = cy - ry * 1.35 - Math.sin(u * Math.PI) * ry * 0.25; g.fillStyle = "#fda4af"; g.beginPath(); g.arc(xx, yy, 2, 0, TAU); g.fill(); }
  }
  const col = ["#f97316", "#38bdf8", "#f43f5e", "#a855f7", "#fbbf24", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintBallScrew.cols = [0.36, 0.36, 0.28];
export const makeBallScrewHud = () => makeHud("ballScrewLinear", "ballscrew-hud", "🏭", "Hide / show diagram", paintBallScrew);

const PLANETARYL = {
  en: { a: "Speed: Input vs Output", b: "Planetary Gear Set (Zs 18 · Zp 18 · Zr 54)", c: "Active Stage", s0: "MOTOR DRIVES INPUT", s1: "SUN GEAR SPINS FAST", s2: "PLANETS SPIN & ORBIT", s3: "RING GEAR FIXED", s4: "CARRIER TURNS AT 1/4", s5: "OUTPUT · HIGH TORQUE" },
  "zh-TW": { a: "轉速：輸入與輸出", b: "行星齒輪組（Zs 18・Zp 18・Zr 54）", c: "運作階段", s0: "馬達驅動輸入軸", s1: "太陽齒輪快速旋轉", s2: "行星齒輪自轉並公轉", s3: "內齒環固定不動", s4: "行星架以 1/4 轉速轉動", s5: "輸出軸・高扭矩" },
  id: { a: "Kecepatan: Input vs Output", b: "Roda Gigi Planet (Zs 18 · Zp 18 · Zr 54)", c: "Tahap Aktif", s0: "MOTOR MENGGERAKKAN INPUT", s1: "RODA GIGI MATAHARI CEPAT", s2: "PLANET BERPUTAR & MENGORBIT", s3: "RODA GIGI CINCIN DIAM", s4: "PEMBAWA BERPUTAR 1/4", s5: "OUTPUT · TORSI TINGGI" },
  ja: { a: "速度：入力と出力", b: "遊星歯車組（Zs 18・Zp 18・Zr 54）", c: "作動段階", s0: "モーターが入力軸を駆動", s1: "太陽歯車が高速回転", s2: "遊星歯車が自転し公転", s3: "内歯車は固定", s4: "キャリアは 1/4 で回転", s5: "出力軸・高トルク" },
  fr: { a: "Vitesse : entrée et sortie", b: "Train planétaire (Zs 18 · Zp 18 · Zr 54)", c: "Étape active", s0: "LE MOTEUR ENTRAÎNE L’ENTRÉE", s1: "LE PLANÉTAIRE TOURNE VITE", s2: "SATELLITES TOURNENT ET ORBITENT", s3: "COURONNE FIXE", s4: "PORTE-SATELLITES À 1/4", s5: "SORTIE · COUPLE ÉLEVÉ" },
};
function paintPlanetary(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PLANETARYL[lg] || PLANETARYL.en, S = planetaryState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 4 || st === 5, T.a, fs); frame(1, st === 1 || st === 2 || st === 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const by = y1 - 14, bh = y1 - y0 - 26, bw = w * 0.26;
    [[x0 + w * 0.16, S.rpmIn / 1800, "#f59e0b", S.rpmIn, "in"], [x0 + w * 0.58, S.rpmOut / 1800, "#22c55e", S.rpmOut, "out"]].forEach(([x, k, col, v]) => {
      g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(x, by - bh, bw, bh);
      g.fillStyle = col; g.fillRect(x, by - bh * k, bw, bh * k);
      fit(v + " rpm", x + bw / 2, by + 11, bw + 14, fs2 - 1.4, true, "center", col);
    });
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = (x0 + x0 + w) / 2, cy = (y0 + y1) / 2, R = Math.min(w, y1 - y0) * 0.42;
    const gearC = (x, y, r, col, rot, teeth) => {
      g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(rot) * r * 0.8, y + Math.sin(rot) * r * 0.8); g.stroke();
      for (let i = 0; i < teeth; i++) { const t = rot + (i / teeth) * TAU; g.beginPath(); g.moveTo(x + Math.cos(t) * r, y + Math.sin(t) * r); g.lineTo(x + Math.cos(t) * (r + 2.5), y + Math.sin(t) * (r + 2.5)); g.stroke(); }
    };
    g.strokeStyle = st === 3 ? "#f43f5e" : "#94a3b8"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    const thC = S.carrier, thP = thC - (S.sun - thC);
    g.strokeStyle = "rgba(37,99,235,.8)"; g.lineWidth = 2;
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + Math.PI / 2 + thC; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.5); g.stroke(); }
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + Math.PI / 2 + thC; gearC(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.5, R * 0.25, "#cbd5e1", thP, 8); }
    gearC(cx, cy, R * 0.25, "#f59e0b", S.sun, 8);
    fit("4:1", x0 + w - 2, y0 + 10, w * 0.25, fs2 - 1, true, "right", "#a855f7");
  }
  const col = ["#f97316", "#fbbf24", "#38bdf8", "#f43f5e", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintPlanetary.cols = [0.32, 0.4, 0.28];
export const makePlanetaryHud = () => makeHud("planetaryGearbox", "planetary-hud", "🏭", "Hide / show diagram", paintPlanetary);


// ═══════════════════════════════════════════════════════════════════════════════
// v50: screwCompressor, axialPistonPump & centrifugalPump (Industrial Machinery Batch 5)
// ═══════════════════════════════════════════════════════════════════════════════
export const SCREW_T = 36, SCREW_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function screwState(tc) {
  const ph = stepIdx(SCREW_STEPS, tc), u = (tc - SCREW_STEPS[ph][0]) / 6;
  const base = 1.6; // rev/s of male rotor at full speed
  let rev, speed;
  if (ph === 0) { rev = base * 3 * u * u; speed = base * u; }
  else { rev = base * 3 + (tc - 6) * base; speed = base; }
  if (ph === 5) { const tt = tc - 30; rev = base * 3 + 24 * base + base * (tt - tt * tt / 12); speed = base * (1 - tt / 6); }
  const unload = ph === 0 ? 0.15 : ph === 5 ? 1 - 0.85 * sm(u) : 1;
  const press = ph < 2 ? 0.2 * speed / base : ph === 2 ? 0.2 + 0.3 * u : ph === 3 ? 0.5 + 0.45 * sm(u) : ph === 4 ? 0.95 : 0.95 - 0.6 * sm(u);
  return { ph, u, theta: rev * TAU * 0.5, speed, unload, press, rpm: Math.round(speed * 1800) };
}

export const PISTONPUMP_T = 36, PISTONPUMP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function pistonPumpState(tc) {
  const ph = stepIdx(PISTONPUMP_STEPS, tc), u = (tc - PISTONPUMP_STEPS[ph][0]) / 6;
  const w = 2.2; // rad/s
  let theta;
  if (ph === 0) theta = w * 3 * u * u;
  else theta = w * 3 + (tc - 6) * w;
  if (ph === 5) { const tt = tc - 30; theta = w * 3 + 24 * w + w * (tt - tt * tt / 12); }
  let beta = 0.3;
  if (ph === 4) beta = 0.3 - 0.2 * sm(Math.min(1, u * 1.4)) + (u > 0.7 ? 0.2 * sm((u - 0.7) / 0.3) : 0);
  // spool: step 5 shifts right (extend), then left (retract), then centre
  let spool = 0;
  if (ph === 5) spool = u < 0.4 ? sm(u / 0.15) : u < 0.8 ? 1 - 2 * sm((u - 0.4) / 0.15) : -1 + sm((u - 0.8) / 0.2);
  let cyl = 0;
  if (ph === 5) cyl = u < 0.4 ? sm(u / 0.4) : u < 0.8 ? 1 - 2 * sm((u - 0.4) / 0.4) : -1 + sm((u - 0.8) / 0.2);
  const flow = Math.abs(Math.tan(beta) / Math.tan(0.3));
  return { ph, u, theta, beta, spool, cyl, flow, rpm: ph === 0 ? Math.round(1450 * u) : ph === 5 ? Math.round(1450 * (1 - u)) : 1450 };
}

export const CENTRIF_T = 36, CENTRIF_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function centrifState(tc) {
  const ph = stepIdx(CENTRIF_STEPS, tc), u = (tc - CENTRIF_STEPS[ph][0]) / 6;
  const w = 3.0;
  let theta, speed;
  if (ph === 0) { theta = w * 3 * u * u; speed = u; }
  else { theta = w * 3 + (tc - 6) * w; speed = 1; }
  if (ph === 5) { const tt = tc - 30; theta = w * 3 + 24 * w + w * (tt - tt * tt / 12); speed = 1 - tt / 6; }
  return { ph, u, theta, speed, rpm: Math.round(speed * 2900), head: Math.round(speed * speed * 32 * 10) / 10, flowQ: Math.round(speed * 120) };
}

const SCREWL = {
  en: { a: "Rotor Speed & Discharge Pressure", b: "Rotors in Mesh (5 lobes · 6 flutes)", c: "Active Stage", s0: "MOTOR DRIVES MALE ROTOR", s1: "AIR ENTERS · UNLOADER OPENS", s2: "LOBES & FLUTES TRAP AIR", s3: "AIR COMPRESSED ALONG HELIX", s4: "OIL SEPARATED IN TANK", s5: "CLEAN AIR · AFTERCOOLER" },
  "zh-TW": { a: "轉子轉速與排氣壓力", b: "轉子嚙合（5 齒・6 槽）", c: "運作階段", s0: "馬達驅動陽轉子", s1: "空氣進入・卸載閥打開", s2: "齒與槽咬合困住空氣", s3: "空氣沿螺旋被壓縮", s4: "油氣在桶內分離", s5: "乾淨空氣・後冷卻器" },
  id: { a: "Kecepatan Rotor & Tekanan Keluar", b: "Rotor Bertaut (5 cuping · 6 alur)", c: "Tahap Aktif", s0: "MOTOR MEMUTAR ROTOR JANTAN", s1: "UDARA MASUK · KATUP BUKA", s2: "CUPING & ALUR MENJEBAK UDARA", s3: "UDARA DIMAMPATKAN", s4: "OLI DIPISAHKAN DI TANGKI", s5: "UDARA BERSIH · PENDINGIN" },
  ja: { a: "ローター速度と吐出圧力", b: "ローターのかみ合い（5葉・6溝）", c: "作動段階", s0: "モーターが雄ローターを駆動", s1: "空気流入・アンローダ開", s2: "葉と溝が空気を閉じ込める", s3: "らせんに沿って圧縮", s4: "タンクでオイル分離", s5: "清浄空気・アフタークーラー" },
  fr: { a: "Vitesse des rotors et pression", b: "Rotors en prise (5 lobes · 6 cannelures)", c: "Étape active", s0: "LE MOTEUR ENTRAÎNE LE ROTOR MÂLE", s1: "L’AIR ENTRE · SOUPAPE OUVERTE", s2: "LOBES ET CANNELURES EMPRISONNENT", s3: "AIR COMPRIMÉ LE LONG DE L’HÉLICE", s4: "HUILE SÉPARÉE DANS LE RÉSERVOIR", s5: "AIR PROPRE · RÉFRIGÉRANT" },
};
function paintScrew(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SCREWL[lg] || SCREWL.en, S = screwState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 3 || st === 5, T.a, fs); frame(1, st === 1 || st === 2 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const by = y1 - 14, bh = y1 - y0 - 26, bw = w * 0.26;
    [[x0 + w * 0.16, S.rpm / 3200, "#f59e0b", S.rpm + " rpm"], [x0 + w * 0.58, S.press, "#22c55e", (S.press * 8).toFixed(1) + " bar"]].forEach(([x, k, col, v]) => {
      g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(x, by - bh, bw, bh);
      g.fillStyle = col; g.fillRect(x, by - bh * Math.max(0, Math.min(1, k)), bw, bh * Math.max(0, Math.min(1, k)));
      fit(v, x + bw / 2, by + 11, bw + 16, fs2 - 1.4, true, "center", col);
    });
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2, R = Math.min(w * 0.24, (y1 - y0) * 0.42);
    const cxM = x0 + w * 0.5 - R * 0.78, cxF = x0 + w * 0.5 + R * 0.78;
    const lobed = (cx, n, rot, col, amp, dir) => {
      g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i <= 120; i++) { const t = (i / 120) * TAU; const rr = R * (1 - amp + amp * Math.pow(Math.max(0, Math.cos(n * (t - rot))), 0.7)); const x = cx + Math.cos(t) * rr, y = cy + Math.sin(t) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(rot) * R * 0.5, cy + Math.sin(rot) * R * 0.5); g.stroke();
    };
    lobed(cxM, 5, S.theta, "#d9a441", 0.32);
    lobed(cxF, 6, -S.theta * 5 / 6 + Math.PI / 6, "#cbd5e1", 0.25);
    fit("5", cxM, y1 - 2, 14, fs2 - 1, true, "center", "#d9a441");
    fit("6", cxF, y1 - 2, 14, fs2 - 1, true, "center", "#cbd5e1");
  }
  const col = ["#f97316", "#38bdf8", "#fbbf24", "#f43f5e", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintScrew.cols = [0.32, 0.4, 0.28];
export const makeScrewHud = () => makeHud("screwCompressor", "screw-hud", "🏭", "Hide / show diagram", paintScrew);

const PISTONL = {
  en: { a: "Swashplate Angle & Flow", b: "Pistons · Valve Plate · 4/3 Spool", c: "Active Stage", s0: "SHAFT TURNS THE BARREL", s1: "SLIPPERS FOLLOW SWASHPLATE", s2: "PISTONS DRAW OIL IN", s3: "PISTONS PUSH OIL OUT", s4: "SERVO TILTS SWASHPLATE", s5: "4/3 VALVE REVERSES FLOW" },
  "zh-TW": { a: "斜盤傾角與流量", b: "柱塞・配流盤・4/3 閥芯", c: "運作階段", s0: "驅動軸帶動缸體", s1: "滑靴貼著斜盤滑動", s2: "柱塞吸入液壓油", s3: "柱塞推出高壓油", s4: "伺服活塞傾斜斜盤", s5: "4/3 閥改變流向" },
  id: { a: "Sudut Pelat Miring & Aliran", b: "Piston · Pelat Katup · Spul 4/3", c: "Tahap Aktif", s0: "POROS MEMUTAR BLOK SILINDER", s1: "SEPATU MENGIKUTI PELAT MIRING", s2: "PISTON MENGHISAP OLI", s3: "PISTON MENDORONG OLI", s4: "SERVO MEMIRINGKAN PELAT", s5: "KATUP 4/3 MEMBALIK ALIRAN" },
  ja: { a: "斜板角と流量", b: "ピストン・弁板・4/3 スプール", c: "作動段階", s0: "軸がシリンダブロックを回す", s1: "シューが斜板に沿う", s2: "ピストンが油を吸う", s3: "ピストンが油を押し出す", s4: "サーボが斜板を傾ける", s5: "4/3 弁が流れを逆転" },
  fr: { a: "Angle du plateau et débit", b: "Pistons · glace · tiroir 4/3", c: "Étape active", s0: "L’ARBRE ENTRAÎNE LE BARILLET", s1: "PATINS SUIVENT LE PLATEAU", s2: "LES PISTONS ASPIRENT L’HUILE", s3: "LES PISTONS REFOULENT L’HUILE", s4: "LE SERVO INCLINE LE PLATEAU", s5: "LA VALVE 4/3 INVERSE LE FLUX" },
};
function paintPistonPump(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PISTONL[lg] || PISTONL.en, S = pistonPumpState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 4, T.a, fs); frame(1, st === 1 || st === 2 || st === 3 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    // swashplate side view
    const cx = x0 + w * 0.42, cy = (y0 + y1) / 2 + 4, L = Math.min(w * 0.36, (y1 - y0) * 0.42);
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - L - 8, cy); g.lineTo(cx + L + 8, cy); g.stroke();
    g.save(); g.translate(cx, cy); g.rotate(-S.beta * 2.2); g.strokeStyle = st === 4 ? "#a855f7" : "#94a3b8"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -L); g.lineTo(0, L); g.stroke(); g.restore();
    g.strokeStyle = "#e2e8f0"; g.lineWidth = 3;
    [-1, 1].forEach((s) => { const yy = cy + s * L * 0.7; const xs = cx - (yy - cy) * Math.tan(S.beta * 2.2) * 0 + Math.tan(S.beta * 2.2) * (yy - cy) * -1; g.beginPath(); g.moveTo(xs, yy); g.lineTo(cx + L + 14, yy); g.stroke(); });
    fit(Math.round(S.beta * 180 / Math.PI) + "°", x0 + w - 2, y0 + 11, w * 0.3, fs2 - 0.5, true, "right", "#a855f7");
    fit(Math.round(S.flow * 100) + "% Q", x0 + w - 2, y1 - 3, w * 0.4, fs2 - 1, true, "right", "#22c55e");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = x0 + w * 0.3, cy = (y0 + y1) / 2, R = Math.min(w * 0.26, (y1 - y0) * 0.4);
    g.strokeStyle = "#b08d57"; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R * 1.25, 0, TAU); g.stroke();
    // kidney ports
    g.lineWidth = 4; g.strokeStyle = "#38bdf8"; g.beginPath(); g.arc(cx, cy, R, Math.PI * 0.58, Math.PI * 1.42); g.stroke();
    g.strokeStyle = "#f97316"; g.beginPath(); g.arc(cx, cy, R, -Math.PI * 0.42, Math.PI * 0.42); g.stroke();
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + S.theta; const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R; const side = Math.cos(a) >= 0; g.fillStyle = side ? "#fdba74" : "#7dd3fc"; g.beginPath(); g.arc(px, py, 3, 0, TAU); g.fill(); }
    // 4/3 spool symbol
    const sx = x0 + w * 0.74, sw = w * 0.22, sh = (y1 - y0) * 0.3, sy = cy - sh / 2;
    for (let k = -1; k <= 1; k++) { g.strokeStyle = Math.round(S.spool) === k ? "#22c55e" : C.mute; g.lineWidth = Math.round(S.spool) === k ? 1.8 : 1; g.strokeRect(sx + k * sw, sy, sw, sh); }
    fit("4/3", sx, y1 - 3, sw * 1.5, fs2 - 1, true, "center", "#22c55e");
  }
  const col = ["#f97316", "#fbbf24", "#38bdf8", "#f43f5e", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintPistonPump.cols = [0.32, 0.4, 0.28];
export const makePistonPumpHud = () => makeHud("axialPistonPump", "pistonpump-hud", "🏭", "Hide / show diagram", paintPistonPump);

const CENTRIFL = {
  en: { a: "Speed, Flow & Head", b: "Impeller & Volute (top view)", c: "Active Stage", s0: "MOTOR TURNS THE IMPELLER", s1: "WATER ENTERS THE EYE", s2: "VANES FLING WATER OUT", s3: "VOLUTE BUILDS PRESSURE", s4: "MECHANICAL SEAL SEALS", s5: "WATER LEAVES DISCHARGE" },
  "zh-TW": { a: "轉速、流量與揚程", b: "葉輪與蝸殼（俯視）", c: "運作階段", s0: "馬達帶動葉輪", s1: "水進入葉輪入口", s2: "葉片把水往外甩", s3: "蝸殼把速度轉成壓力", s4: "機械軸封防止漏水", s5: "水從出口流出" },
  id: { a: "Kecepatan, Aliran & Head", b: "Impeler & Rumah Spiral", c: "Tahap Aktif", s0: "MOTOR MEMUTAR IMPELER", s1: "AIR MASUK KE MATA IMPELER", s2: "SUDU MELEMPAR AIR KELUAR", s3: "RUMAH SPIRAL MENAIKKAN TEKANAN", s4: "SEAL MEKANIS MENUTUP", s5: "AIR KELUAR DARI BUANGAN" },
  ja: { a: "回転数・流量・揚程", b: "羽根車とボリュート", c: "作動段階", s0: "モーターが羽根車を回す", s1: "水が羽根車入口へ", s2: "羽根が水を外へ飛ばす", s3: "ボリュートで圧力上昇", s4: "メカニカルシールが密封", s5: "水が吐出し口へ" },
  fr: { a: "Vitesse, débit et hauteur", b: "Roue et volute (vue de dessus)", c: "Étape active", s0: "LE MOTEUR ENTRAÎNE LA ROUE", s1: "L’EAU ENTRE PAR L’OUÏE", s2: "LES AUBES PROJETTENT L’EAU", s3: "LA VOLUTE CRÉE LA PRESSION", s4: "LA GARNITURE ÉTANCHE", s5: "L’EAU SORT AU REFOULEMENT" },
};
function paintCentrif(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CENTRIFL[lg] || CENTRIFL.en, S = centrifState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 5, T.a, fs); frame(1, st >= 1 && st <= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const by = y1 - 14, bh = y1 - y0 - 26, bw = w * 0.2;
    [[x0 + w * 0.08, S.speed, "#f59e0b", S.rpm + ""], [x0 + w * 0.4, S.flowQ / 120, "#38bdf8", S.flowQ + ""], [x0 + w * 0.72, S.head / 32, "#22c55e", S.head + " m"]].forEach(([x, k, col, v]) => {
      g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(x, by - bh, bw, bh);
      g.fillStyle = col; g.fillRect(x, by - bh * Math.max(0, Math.min(1, k)), bw, bh * Math.max(0, Math.min(1, k)));
      fit(v, x + bw / 2, by + 11, bw + 10, fs2 - 1.6, true, "center", col);
    });
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = x0 + w * 0.46, cy = (y0 + y1) / 2 + 3, R = Math.min(w * 0.3, (y1 - y0) * 0.34);
    const tongue = Math.PI * 0.5 + 0.35;
    g.strokeStyle = st === 3 ? "#f43f5e" : "#3d7565"; g.lineWidth = 2.2; g.beginPath();
    for (let i = 0; i <= 80; i++) { const aa = tongue - (i / 80) * TAU * 0.985; const r = R * 1.15 + R * 0.6 * (i / 80); const x = cx + Math.cos(aa) * r, y = cy - Math.sin(aa) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.lineTo(cx + R * 1.75, cy - R * 2.0); g.stroke();
    g.strokeStyle = "#c9973f"; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    g.beginPath(); g.arc(cx, cy, R * 0.38, 0, TAU); g.stroke();
    for (let i = 0; i < 6; i++) { const a0 = (i / 6) * TAU + S.theta; g.beginPath(); for (let k = 0; k <= 8; k++) { const t = k / 8; const r = R * (0.38 + t * 0.62); const aa = a0 - t * t * 1.1; const x = cx + Math.cos(aa) * r, y = cy - Math.sin(aa) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    if (st >= 1) { g.fillStyle = "#38bdf8"; for (let i = 0; i < 5; i++) { const t = ((tc * 0.6 + i / 5) % 1); const ang = t * TAU * 0.8 + 0.5; const r = R * (0.2 + t * 0.8); g.beginPath(); g.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 1.8, 0, TAU); g.fill(); } }
  }
  const col = ["#f97316", "#38bdf8", "#fbbf24", "#f43f5e", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCentrif.cols = [0.32, 0.4, 0.28];
export const makeCentrifHud = () => makeHud("centrifugalPump", "centrif-hud", "🏭", "Hide / show diagram", paintCentrif);


// v51: overheadCrane, sortingConveyor & rotaryPackaging (Industrial Machinery Batch 6)
// ═════════════════════════════════════════════════════════════════════════
export const CRANE_T = 36, CRANE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function craneState(tc) {
  const ph = stepIdx(CRANE_STEPS, tc), u = (tc - CRANE_STEPS[ph][0]) / 6;
  let bz = -0.26, tx = -0.16, drop = 0, brake = 0;
  if (ph === 0) bz = lerp(-0.26, 0.12, sm(u));
  else if (ph < 5) bz = 0.12;
  else bz = lerp(0.12, -0.18, sm(u));
  if (ph === 0) tx = -0.16;
  else if (ph === 1) tx = lerp(-0.16, 0.1, sm(u));
  else tx = 0.1;
  if (ph === 2) drop = 0.06 * sm(u);
  else if (ph === 3) drop = lerp(0.06, 1, sm(u));
  else if (ph === 4) drop = 1 - sm(u);
  // brake: 1 = released
  if (ph === 2) brake = sm(u / 0.3);
  else if (ph === 3) brake = 1;
  else if (ph === 4) brake = 1 - sm((u - 0.85) / 0.15);
  const attached = ph === 4 || ph === 5 || (ph === 3 && u > 0.97);
  const hookY = -0.02 - drop * 0.2;
  return { ph, u, bz, tx, drop, brake, attached, hookY, drum: -drop * 9, loadH: attached ? -drop * 0.2 : -0.2 };
}

export const SORT_T = 36, SORT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
// carton routing: 0 = chute A (pusher), 1 = chute B (diverter arm), 2 = straight
const SORT_ROUTE = [0, 1, 2, 0, 1, 2];
export function sortState(tc) {
  const ph = stepIdx(SORT_STEPS, tc), u = (tc - SORT_STEPS[ph][0]) / 6;
  const v = 0.075; // m/s belt speed (model units)
  const belt = tc * v;
  const AX = -0.06, BX = 0.18, X_IN = -0.5, X_END = 0.56;
  const spacing = 0.2;
  const cartons = [];
  let push = 0, divert = 0, scan = 0, photo = 0;
  for (let i = 0; i < 6; i++) {
    // position along belt before diversion
    let s = -0.62 + ((belt + i * spacing) % (spacing * 6));
    const route = SORT_ROUTE[i];
    let x = s, z = 0, y = 0, rot = 0, on = s > -0.56 && s < 0.8;
    if (Math.abs(s - (-0.3)) < 0.04) scan = 1;
    if (Math.abs(s - (-0.19)) < 0.035) photo = 1;
    if (route === 0 && s > AX - 0.035) {
      const d = s - (AX - 0.035);
      const lat = Math.min(0.3, d * 1.1);
      z = lat; x = AX - 0.035 + Math.min(d, 0.05);
      if (lat > 0.1) { const dd = lat - 0.1; y = -dd * 0.42; }
      rot = -Math.min(0.5, d) * 0.6;
      if (lat >= 0.3) on = false;
      if (d < 0.2 && d > -0.02) push = Math.max(push, Math.sin(Math.PI * c01((d + 0.02) / 0.22)));
    } else if (route === 1 && s > BX - 0.05) {
      const d = s - (BX - 0.05);
      const lat = Math.min(0.3, d * 1.0);
      z = -lat; x = BX - 0.05 + Math.min(d, 0.06);
      if (lat > 0.1) { const dd = lat - 0.1; y = -dd * 0.42; }
      rot = Math.min(0.5, d) * 0.6;
      if (lat >= 0.3) on = false;
      if (d < 0.22 && d > -0.03) divert = Math.max(divert, Math.sin(Math.PI * c01((d + 0.03) / 0.25)));
    } else if (s > 0.53) {
      const d = s - 0.53; x = 0.53 + d * 0.8; y = -d * 0.4;
      if (d > 0.24) on = false;
    }
    cartons.push({ x, y, z, rot, on, route });
  }
  return { ph, u, belt, cartons, push, divert, scan, photo, speed: ph === 0 ? Math.min(1, u * 2) : 1 };
}

export const PACK_T = 36, PACK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
// Geneva wheel angle for crank angle alpha (alpha = 0 at mid-index), 6 slots
export function genevaAngle31(alpha) {
  const n = 6, beta = Math.PI / 2 - Math.PI / n, step = TAU / n;
  const rev = Math.floor((alpha + Math.PI) / TAU);
  let th = alpha - rev * TAU; // -PI..PI within this revolution
  const rc = Math.sin(Math.PI / n);
  let psi;
  if (th <= -beta) psi = -Math.PI / n;
  else if (th >= beta) psi = Math.PI / n;
  else psi = Math.atan2(rc * Math.sin(th), 1 - rc * Math.cos(th));
  return { wheel: rev * step + psi + Math.PI / n, rev, th, engaged: Math.abs(th) < beta };
}
export function packState(tc) {
  const ph = stepIdx(PACK_STEPS, tc), u = (tc - PACK_STEPS[ph][0]) / 6;
  // crank: one revolution per 6 s; the index (pin engaged) is centred at the start of each step, dwell fills the middle
  const alpha = (tc / 6) * TAU;
  const G = genevaAngle31(alpha);
  const dwell = !G.engaged;
  const STEP = TAU / 6;
  // station angle (world) of station j: PI/2 + j*60deg ; gripper k local angle k*60deg
  const pouches = [];
  for (let k = 0; k < 6; k++) {
    const wa = k * STEP - G.wheel + Math.PI / 6;
    let st = Math.round((wa - Math.PI / 2) / STEP) % 6; st = (st + 6) % 6; // 0 = station 1
    // progress of this gripper through the machine: station index reached
    let open = 0, fill = 0, sealed = false, present = true;
    if (st === 0) present = dwell ? G.th > 0 || true : true;
    if (st === 1) open = dwell ? sm(c01((Math.abs(G.th) - Math.PI / 3) / (Math.PI * 0.5))) : 1;
    if (st === 2) { open = 1; fill = dwell ? c01((Math.abs(G.th) - Math.PI / 3) / (Math.PI * 0.55)) : 1; }
    if (st === 3) { open = 0.3; fill = 1; sealed = dwell && Math.abs(G.th) > Math.PI * 0.75; }
    if (st === 4) { fill = 1; sealed = true; }
    if (st === 5) { fill = 1; sealed = true; present = !(dwell && Math.abs(G.th) > Math.PI * 0.7); }
    pouches.push({ present, open, fill, sealed, st });
  }
  // continuous station activity pulses (for jaws / cups), based on dwell
  const dw = dwell ? c01((Math.abs(G.th) - Math.PI / 3) / (Math.PI * 2 / 3)) : 0;
  const act = dwell ? Math.sin(Math.PI * dw) : 0;
  // pick arm: swings from magazine to station 1 during dwell
  const pick = dwell ? Math.sin(Math.PI * dw) : 0;
  return { ph, u, crank: alpha, wheel: G.wheel, engaged: G.engaged, dwell, dw, act, pouches, auger: tc * 5, pick, pickCarry: dwell && dw < 0.6, th: G.th, idx: Math.round(G.wheel / STEP) };
}

const CRANEL = {
  en: { a: "Hook Height & Brake", b: "4-Part Reeving", c: "Active Stage", rel: "RELEASED", eng: "ENGAGED", s0: "BRIDGE TRAVELS ON RUNWAY", s1: "TROLLEY CROSSES BRIDGE", s2: "BRAKE RELEASES · DRUM TURNS", s3: "4-PART REEVING LOWERS HOOK", s4: "HOOK LIFTS THE LOAD", s5: "BRAKE HOLDS · CRANE TRAVELS" },
  "zh-TW": { a: "吊鉤高度與煞車", b: "四倍率鋼索繞法", c: "運作階段", rel: "釋放", eng: "煞住", s0: "橋架在跑道軌上行駛", s1: "小車橫越橋架", s2: "煞車釋放・捲筒轉動", s3: "四倍率鋼索放下吊鉤", s4: "吊鉤吊起負載", s5: "煞車保持・天車移動" },
  id: { a: "Tinggi Kait & Rem", b: "Reeving 4 Bagian", c: "Tahap Aktif", rel: "LEPAS", eng: "MENGEREM", s0: "JEMBATAN DI REL RUNWAY", s1: "TROLI MELINTASI JEMBATAN", s2: "REM LEPAS · DRUM BERPUTAR", s3: "REEVING 4 BAGIAN MENURUNKAN KAIT", s4: "KAIT MENGANGKAT BEBAN", s5: "REM MENAHAN · CRANE BERGERAK" },
  ja: { a: "フック高さとブレーキ", b: "4本掛けロープ", c: "作動段階", rel: "解放", eng: "作動", s0: "ブリッジがランウェイを走行", s1: "トロリがブリッジを横切る", s2: "ブレーキ解放・ドラム回転", s3: "4本掛けでフック下降", s4: "フックが荷を持ち上げる", s5: "ブレーキ保持・クレーン移動" },
  fr: { a: "Hauteur du crochet et frein", b: "Mouflage à 4 brins", c: "Étape active", rel: "DESSERRÉ", eng: "SERRÉ", s0: "LE PONT ROULE SUR LES RAILS", s1: "LE CHARIOT TRAVERSE LE PONT", s2: "FREIN DESSERRÉ · TAMBOUR", s3: "MOUFLAGE DESCEND LE CROCHET", s4: "LE CROCHET LÈVE LA CHARGE", s5: "FREIN SERRÉ · PONT EN MARCHE" },
};
function paintCrane(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CRANEL[lg] || CRANEL.en, S = craneState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 1 || st === 5, T.a, fs); frame(1, st >= 2 && st <= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const bx = x0 + w * 0.25, bw = w * 0.16, top = y0 + 4, bot = y1 - 14;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.strokeRect(bx, top, bw, bot - top);
    const hy = top + S.drop * (bot - top - 10);
    g.strokeStyle = "#94a3b8"; g.beginPath(); g.moveTo(bx + bw / 2, top); g.lineTo(bx + bw / 2, hy); g.stroke();
    g.fillStyle = "#e0a526"; g.fillRect(bx + bw / 2 - 5, hy, 10, 6);
    if (S.attached) { g.fillStyle = "#8b95a3"; g.fillRect(bx + bw / 2 - 9, hy + 6, 18, 8); }
    const dx = x0 + w * 0.62, dw = w * 0.3;
    g.fillStyle = S.brake > 0.5 ? "#22c55e" : "#ef4444"; g.fillRect(dx, top + 6, dw, 16);
    fit(S.brake > 0.5 ? T.rel : T.eng, dx + dw / 2, top + 14, dw - 4, fs2 - 1, true, "center", "#ffffff");
    fit(Math.round((1 - S.drop) * 6) + " m", dx + dw / 2, top + 36, dw, fs2, true, "center", C.ink);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = x0 + w * 0.5, topY = y0 + 8, hookY = topY + 14 + S.drop * (y1 - topY - 36);
    g.fillStyle = "#6b7280"; g.fillRect(cx - w * 0.28, topY - 5, w * 0.56, 8);
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.4;
    [-15, -5, 5, 15].forEach((dx) => { g.beginPath(); g.moveTo(cx + dx * 0.8, topY + 3); g.lineTo(cx + dx * 0.8, hookY); g.stroke(); });
    [-10, 10].forEach((dx) => { g.beginPath(); g.arc(cx + dx * 0.8, hookY, 5, 0, Math.PI); g.stroke(); });
    g.beginPath(); g.arc(cx, topY + 3, 5, Math.PI, TAU); g.stroke();
    g.strokeStyle = "#e0a526"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, hookY + 5); g.lineTo(cx, hookY + 12); g.arc(cx + 4, hookY + 12, 4, Math.PI, Math.PI * 0.1, true); g.stroke();
    fit("4×", x0 + w - 10, y1 - 4, 20, fs2, true, "center", "#fbbf24");
  }
  const col = ["#f97316", "#38bdf8", "#fbbf24", "#f43f5e", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCrane.cols = [0.32, 0.4, 0.28];
export const makeCraneHud = () => makeHud("overheadCrane", "crane-hud", "🏭", "Hide / show diagram", paintCrane);

const SORTL = {
  en: { a: "Top View · Sorting", b: "Diverter Actuation", c: "Active Stage", s0: "MOTOR DRIVES THE BELT", s1: "SCANNER READS BARCODE", s2: "PHOTOELECTRIC SENSOR", s3: "PUSHER TO CHUTE A", s4: "DIVERTER ARM TO CHUTE B", s5: "OTHER CARTONS STRAIGHT" },
  "zh-TW": { a: "俯視・分揀", b: "分流器動作", c: "運作階段", s0: "馬達驅動皮帶", s1: "掃描器讀取條碼", s2: "光電感測器觸發", s3: "推桿推向滑道 A", s4: "擺臂導向滑道 B", s5: "其他紙箱直行" },
  id: { a: "Tampak Atas · Sortir", b: "Gerak Pembelok", c: "Tahap Aktif", s0: "MOTOR MENGERAKKAN SABUK", s1: "PEMINDAI MEMBACA BARCODE", s2: "SENSOR FOTOELEKTRIK", s3: "PENDORONG KE SALURAN A", s4: "LENGAN KE SALURAN B", s5: "KARTON LAIN LURUS" },
  ja: { a: "上面図・仕分け", b: "分岐装置の動作", c: "作動段階", s0: "モーターがベルトを駆動", s1: "スキャナーがバーコード読取", s2: "光電センサー作動", s3: "プッシャーでシュートAへ", s4: "アームでシュートBへ", s5: "他の箱はそのまま直進" },
  fr: { a: "Vue de dessus · tri", b: "Action des déviateurs", c: "Étape active", s0: "LE MOTEUR ENTRAÎNE LA BANDE", s1: "LECTURE DU CODE-BARRES", s2: "CAPTEUR PHOTOÉLECTRIQUE", s3: "POUSSOIR VERS GOULOTTE A", s4: "BRAS VERS GOULOTTE B", s5: "AUTRES CARTONS TOUT DROIT" },
};
function paintSort(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SORTL[lg] || SORTL.en, S = sortState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st >= 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2, bh = Math.min(16, (y1 - y0) * 0.22), xa = x0 + 2, xb = x0 + w - 2;
    const mx = (x) => xa + ((x + 0.56) / 1.2) * (xb - xa);
    g.fillStyle = "#1f3b2d"; g.fillRect(xa, cy - bh / 2, xb - xa, bh);
    g.fillStyle = "#94a3b8";
    g.fillRect(mx(-0.06) - 8, cy + bh / 2, 16, (y1 - cy - bh / 2) - 8);
    g.fillRect(mx(0.18) - 8, cy - bh / 2 - ((cy - bh / 2) - y0 - 8), 16, (cy - bh / 2) - y0 - 8);
    g.fillRect(xb - 6, cy - 8, 6, 16);
    fit("A", mx(-0.06), y1 - 4, 14, fs2 - 1, true, "center", "#f43f5e");
    fit("B", mx(0.18), y0 + 4, 14, fs2 - 1, true, "center", "#a855f7");
    g.strokeStyle = "#ef4444"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(mx(-0.3), cy - bh / 2 - 2); g.lineTo(mx(-0.3), cy + bh / 2 + 2); g.stroke();
    S.cartons.forEach((c) => { if (!c.on) return; g.fillStyle = ["#3b82f6", "#ef4444", "#22c55e"][c.route]; g.fillRect(mx(c.x) - 4, cy - c.z * 60 - 3.5, 8, 7); });
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const by = y1 - 14, bhh = y1 - y0 - 26, bw = w * 0.24;
    [[x0 + w * 0.2, S.push, "#f43f5e", "A"], [x0 + w * 0.58, S.divert, "#a855f7", "B"]].forEach(([x, k, col, lab]) => {
      g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(x, by - bhh, bw, bhh);
      g.fillStyle = col; g.fillRect(x, by - bhh * c01(k), bw, bhh * c01(k));
      fit(lab, x + bw / 2, by + 10, bw, fs2 - 1, true, "center", col);
    });
  }
  const col = ["#f97316", "#38bdf8", "#fbbf24", "#f43f5e", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintSort.cols = [0.4, 0.32, 0.28];
export const makeSortHud = () => makeHud("sortingConveyor", "sort-hud", "🏭", "Hide / show diagram", paintSort);

const PACKL = {
  en: { a: "Geneva Wheel · Crank Angle", b: "6 Stations (top view)", c: "Active Stage", dw: "DWELL", ix: "INDEX", s0: "GENEVA: DWELL & INDEX", s1: "VACUUM ARM PICKS POUCH", s2: "SUCTION CUPS OPEN POUCH", s3: "AUGER DOSES PRODUCT", s4: "HEATED JAWS SEAL TOP", s5: "SEALED POUCHES OUT" },
  "zh-TW": { a: "馬爾他槽輪・曲柄角", b: "六工位（俯視）", c: "運作階段", dw: "停留", ix: "分度", s0: "槽輪：停留與分度", s1: "真空手臂取袋", s2: "吸盤撐開袋口", s3: "螺桿計量充填", s4: "加熱顎板封口", s5: "封好的袋子出料" },
  id: { a: "Roda Geneva · Sudut Engkol", b: "6 Stasiun (atas)", c: "Tahap Aktif", dw: "JEDA", ix: "INDEKS", s0: "GENEVA: JEDA & INDEKS", s1: "LENGAN VAKUM AMBIL KANTONG", s2: "CANGKIR HISAP BUKA KANTONG", s3: "AUGER MENAKAR PRODUK", s4: "RAHANG PANAS MENYEGEL", s5: "KANTONG TERSEGEL KELUAR" },
  ja: { a: "ゼネバ歯車・クランク角", b: "6ステーション（上面）", c: "作動段階", dw: "停留", ix: "割り出し", s0: "ゼネバ：停留と割り出し", s1: "真空アームが袋を取る", s2: "吸着カップが袋を開く", s3: "オーガーで計量充填", s4: "加熱ジョーでシール", s5: "シール済み袋を排出" },
  fr: { a: "Croix de Malte · angle", b: "6 postes (vue de dessus)", c: "Étape active", dw: "ARRÊT", ix: "INDEXAGE", s0: "GENÈVE : ARRÊT ET INDEXAGE", s1: "LE BRAS PREND UN SACHET", s2: "LES VENTOUSES OUVRENT", s3: "LA VIS DOSE LE PRODUIT", s4: "MÂCHOIRES CHAUFFANTES", s5: "SACHETS SCELLÉS EN SORTIE" },
};
function paintPack(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PACKL[lg] || PACKL.en, S = packState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0, T.a, fs); frame(1, st >= 1, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2 - 2, R = Math.min(w * 0.2, (y1 - y0) * 0.36);
    const gx = x0 + w * 0.62, kx = gx - R * 1.85;
    g.save(); g.translate(gx, cy); g.rotate(-S.wheel);
    g.strokeStyle = "#d9a441"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
    for (let k = 0; k < 6; k++) { const an = (k / 6) * TAU; g.beginPath(); g.moveTo(Math.cos(an) * R * 0.35, Math.sin(an) * R * 0.35); g.lineTo(Math.cos(an) * R, Math.sin(an) * R); g.stroke(); }
    g.restore();
    g.strokeStyle = "#b87333"; g.beginPath(); g.arc(kx, cy, R * 0.8, 0, TAU); g.stroke();
    const pa = -S.crank; const px = kx + Math.cos(pa) * R * 0.85, py = cy + Math.sin(pa) * R * 0.85;
    g.strokeStyle = "#e2e8f0"; g.beginPath(); g.moveTo(kx, cy); g.lineTo(px, py); g.stroke();
    g.fillStyle = "#f8fafc"; g.beginPath(); g.arc(px, py, 2.5, 0, TAU); g.fill();
    fit(S.dwell ? T.dw : T.ix, x0 + w * 0.5, y1 - 3, w - 8, fs2 - 1, true, "center", S.dwell ? "#22c55e" : "#f97316");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = x0 + w / 2, cy = (y0 + y1) / 2, R = Math.min(w * 0.3, (y1 - y0) * 0.36);
    g.strokeStyle = C.mute; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    for (let j = 0; j < 6; j++) { const an = Math.PI / 2 + (j / 6) * TAU; const sx = cx + Math.cos(an) * (R + 8), sy = cy + Math.sin(an) * (R + 8); fit(String(j + 1), sx, sy, 12, fs2 - 1, true, "center", "#fbbf24"); }
    S.pouches.forEach((p, k) => { const an = k * TAU / 6 - S.wheel + Math.PI / 6; const x = cx + Math.cos(an) * R * 0.8, y = cy + Math.sin(an) * R * 0.8; g.fillStyle = p.present ? (p.sealed ? "#22c55e" : "#e2e8f0") : "rgba(148,163,184,.3)"; g.fillRect(x - 4, y - 3, 8, 6); });
  }
  const col = ["#f97316", "#38bdf8", "#fbbf24", "#f43f5e", "#a855f7", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintPack.cols = [0.34, 0.38, 0.28];
export const makePackHud = () => makeHud("rotaryPackaging", "pack-hud", "🏭", "Hide / show diagram", paintPack);


// ═══════════════ v59 Transportation Batch 1: four-stroke engine, manual transmission & clutch, open differential ═══════════════

export const ENGINE_T = 36, ENGINE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const bump = (x, a, b) => { if (x <= a || x >= b) return 0; const u = (x - a) / (b - a); return Math.sin(Math.PI * u); };
export function engineState(tc) {
  const ph = stepIdx(ENGINE_STEPS, tc), u = (tc - ENGINE_STEPS[ph][0]) / 6;
  // crank angle: steps 1-4 each show one stroke (half turn); steps 5-6 run two full cycles
  let theta;
  if (ph < 4) theta = (ph + u) * Math.PI;
  else theta = (tc - 24) / 12 * 4 * Math.PI * 2;
  const cyc = ((theta % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI); // 0..4π
  const sub = Math.min(3, Math.floor(cyc / Math.PI));
  const liftIn = 0.016 * bump(cyc, -0.3, Math.PI + 0.3) + 0.016 * bump(cyc - 4 * Math.PI, -0.3, Math.PI + 0.3);
  const liftEx = 0.016 * bump(cyc, 3 * Math.PI - 0.3, 4 * Math.PI + 0.3);
  const ds = Math.min(Math.abs(cyc - 2 * Math.PI), Math.abs(cyc - 6 * Math.PI));
  const spark = Math.exp(-ds * ds / 0.02);
  const burn = cyc >= 2 * Math.PI && cyc < 3 * Math.PI ? 1 - (cyc - 2 * Math.PI) / Math.PI * 0.6 : (cyc >= 3 * Math.PI && cyc < 3.6 * Math.PI ? 0.4 * (1 - (cyc - 3 * Math.PI) / (0.6 * Math.PI)) : 0);
  const burnGrow = cyc >= 2 * Math.PI ? c01((cyc - 2 * Math.PI) / Math.PI) : 0;
  return { ph, u, theta, cyc, sub, liftIn, liftEx, spark, burn, burnGrow, inNose: 0.0, exNose: Math.PI * 1.5 };
}
export const TRANS_T = 36, TRANS_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function transState(tc) {
  const ph = stepIdx(TRANS_STEPS, tc), u = (tc - TRANS_STEPS[ph][0]) / 6;
  const w = 5.0; // engine rad/s
  const engA = tc * w;
  // clutch: 1 = disengaged
  let clutch = 0;
  if (ph === 0) clutch = sm(u / 0.5);
  else if (ph === 1) clutch = 1;
  else if (ph === 2) clutch = 1 - sm(u / 0.5);
  else if (ph === 3) clutch = u < 0.15 ? sm(u / 0.15) : u < 0.45 ? 1 : u < 0.6 ? 1 - sm((u - 0.45) / 0.15) : u < 0.7 ? sm((u - 0.6) / 0.1) : u < 0.9 ? 1 : 1 - sm((u - 0.9) / 0.1);
  else if (ph === 4) clutch = u < 0.3 ? sm(u / 0.15) * (u < 0.15 ? 1 : 1) : u < 0.5 ? 1 - sm((u - 0.3) / 0.2) : 0;
  else if (ph === 5) clutch = u < 0.25 ? sm(u / 0.2) : u < 0.7 ? 1 : 1 - sm((u - 0.7) / 0.25);
  if (ph === 4 && u < 0.15) clutch = sm(u / 0.15);
  // gear selection: s12 (+1 → 1st, -1 → 2nd), s34 (+1 → 3rd, -1 → 4th), rev
  let s12 = 0, s34 = 0, rev = 0, levX = 0, levZ = 0, gear = "N";
  if (ph === 1) { s12 = sm((u - 0.2) / 0.6); levX = -sm((u - 0.1) / 0.3); levZ = sm((u - 0.4) / 0.4); gear = s12 > 0.9 ? "1" : "N"; }
  else if (ph === 2) { s12 = 1; levX = -1; levZ = 1; gear = "1"; }
  else if (ph === 3) {
    if (u < 0.4) { s12 = 1 - 2 * sm((u - 0.1) / 0.3); levX = -1; levZ = 1 - 2 * sm((u - 0.1) / 0.3); gear = u < 0.25 ? "1" : u < 0.4 ? "N" : "2"; }
    else if (u < 0.6) { s12 = -1; levX = -1 + sm((u - 0.45) / 0.15); levZ = -1; gear = "2"; }
    else { s12 = -1 + sm((u - 0.62) / 0.1); s34 = sm((u - 0.72) / 0.2); levX = 0; levZ = -1 + 2 * sm((u - 0.7) / 0.25); gear = s34 > 0.9 ? "3" : "2"; }
  } else if (ph === 4) {
    s34 = u < 0.45 ? 1 - 2 * sm((u - 0.15) / 0.3) : -1; levZ = u < 0.45 ? 1 - 2 * sm((u - 0.15) / 0.3) : -1; gear = s34 < -0.9 ? "4" : "3";
  } else if (ph === 5) {
    if (u < 0.3) { s34 = -1 + sm(u / 0.3); levZ = -1 + sm(u / 0.3); gear = "N"; }
    else { rev = sm((u - 0.35) / 0.3); levX = sm((u - 0.3) / 0.15); levZ = -sm((u - 0.45) / 0.25); gear = rev > 0.9 ? "R" : "N"; }
  }
  const ratio = { N: 0, "1": 3.4, "2": 2.0, "3": 1.35, "4": 1.0, R: -3.2 }[gear];
  // shafts: input follows clutch disc; integrate simply using time proportions (visual)
  const inA = engA * (1 - 0.0);
  const layA = -inA * (20 / 32);
  const freeA = { g4: -layA * (30 / 22) * -1, g3: layA * (26 / 26), g2: layA * (21 / 31), g1: layA * (15 / 37), rev: -layA * (14 / 30) };
  freeA.g4 = layA * (30 / 22);
  const outA = gear === "N" ? 0 : tc * w / ratio * (gear === "R" ? -1 : 1) * (gear === "R" ? -1 : 1);
  const discA = clutch > 0.5 ? inA * (1 - clutch) + engA * 0 : engA;
  return { ph, u, engA, discA: engA, clutch, s12, s34, rev, levX, levZ, gear, ratio, inA: engA, layA, freeA, outA: gear === "N" ? tc * 0.0 : (tc * w) / Math.abs(ratio) * (gear === "R" ? -1 : 1) };
}
export const DIFF_T = 36, DIFF_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function diffState(tc) {
  const ph = stepIdx(DIFF_STEPS, tc), u = (tc - DIFF_STEPS[ph][0]) / 6;
  const drvA = tc * 9;
  const carA = drvA * (10 / 43);
  // turn: -1 left turn (right wheel outer faster), +1 right turn
  let turn = 0;
  if (ph === 3) turn = -sm(u / 0.4);
  else if (ph === 4) turn = sm(u / 0.4);
  else if (ph === 5) turn = Math.sin(((tc - 30) / 6) * Math.PI * 2) * 0.9;
  const d = turn * 0.35; // fractional speed difference
  // integrate wheel angles approximately: base carA plus accumulated difference
  const leftA = carA * (1 + d), rightA = carA * (1 - d);
  const spiA = (rightA - leftA) * 0.8;
  return { ph, u, drvA, carA, turn, leftA, rightA, spiA, leftRpm: 1 + d, rightRpm: 1 - d };
}

const ENGL = {
  en: { a: "Piston & Valves", b: "Crank Angle · 720° Cycle", c: "Active Stage", s0: "INTAKE STROKE", s1: "COMPRESSION STROKE", s2: "POWER STROKE · SPARK", s3: "EXHAUST STROKE", s4: "TIMING BELT 2:1", s5: "FOUR-STROKE CYCLE" },
  "zh-TW": { a: "活塞與氣門", b: "曲軸角度・720° 循環", c: "運作階段", s0: "進氣行程", s1: "壓縮行程", s2: "動力行程・點火", s3: "排氣行程", s4: "正時皮帶 2:1", s5: "四行程循環" },
  id: { a: "Piston & Katup", b: "Sudut Poros Engkol · 720°", c: "Tahap Aktif", s0: "LANGKAH HISAP", s1: "LANGKAH KOMPRESI", s2: "LANGKAH USAHA · BUSI", s3: "LANGKAH BUANG", s4: "SABUK TIMING 2:1", s5: "SIKLUS EMPAT LANGKAH" },
  ja: { a: "ピストンとバルブ", b: "クランク角・720°サイクル", c: "作動段階", s0: "吸気行程", s1: "圧縮行程", s2: "膨張行程・点火", s3: "排気行程", s4: "タイミングベルト 2:1", s5: "4ストロークサイクル" },
  fr: { a: "Piston et soupapes", b: "Angle vilebrequin · 720°", c: "Étape active", s0: "ADMISSION", s1: "COMPRESSION", s2: "COMBUSTION · ÉTINCELLE", s3: "ÉCHAPPEMENT", s4: "COURROIE 2:1", s5: "CYCLE À QUATRE TEMPS" },
};
function paintEngine(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ENGL[lg] || ENGL.en, S = engineState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st >= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = (x0 + a + b - 7) / 2 - 0, cw = Math.min(w * 0.42, 46), top = y0 + 12, bot = y1 - 4;
    const R = 0.046, L = 0.15;
    const th = S.theta, py = R * Math.cos(th) + Math.sqrt(L * L - R * R * Math.sin(th) ** 2);
    const tdc = L + R, bdc = L - R;
    const yy = (v) => top + 10 + (tdc - v) / (tdc - bdc) * (bot - top - 34);
    g.strokeStyle = C.mute; g.lineWidth = 1.2; g.strokeRect(cx - cw / 2, top, cw, bot - top - 22);
    const gas = ["#38bdf8", "#a3e635", "#fb923c", "#9ca3af"][S.sub];
    g.fillStyle = gas + "55"; g.fillRect(cx - cw / 2 + 1, top + 1, cw - 2, Math.max(0, yy(py) - 6 - top));
    g.fillStyle = "#cbd5e1"; g.fillRect(cx - cw / 2 + 2, yy(py) - 6, cw - 4, 12);
    const ccy = bot - 10, r = 9;
    const px = cx + Math.sin(th) * r, pyy = ccy - Math.cos(th) * r;
    g.strokeStyle = "#94a3b8"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px, pyy); g.lineTo(cx, yy(py)); g.stroke();
    g.fillStyle = "#64748b"; g.beginPath(); g.arc(cx, ccy, 3, 0, TAU); g.fill();
    g.fillStyle = "#f43f5e"; g.beginPath(); g.arc(px, pyy, 2.5, 0, TAU); g.fill();
    // valves
    [[cx - cw / 2 - 7, S.liftIn, "#38bdf8"], [cx + cw / 2 + 7, S.liftEx, "#9ca3af"]].forEach(([x, lf, col]) => {
      g.strokeStyle = col; g.lineWidth = 2; const d = lf / 0.016 * 6;
      g.beginPath(); g.moveTo(x, top - 6); g.lineTo(x, top + 3 + d); g.stroke();
      g.beginPath(); g.moveTo(x - 4, top + 3 + d); g.lineTo(x + 4, top + 3 + d); g.stroke();
    });
    if (S.spark > 0.05) { g.fillStyle = "#fde047"; g.beginPath(); g.arc(cx, top + 4, 3 + 3 * S.spark, 0, TAU); g.fill(); }
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const bx0 = x0 + 2, bw = w - 4, by = (y0 + y1) / 2 - 4, bh = Math.min(16, (y1 - y0) * 0.25);
    const cols4 = ["#38bdf8", "#a3e635", "#fb923c", "#9ca3af"];
    for (let i = 0; i < 4; i++) { g.fillStyle = cols4[i] + (i === S.sub ? "cc" : "44"); g.fillRect(bx0 + (i * bw) / 4, by - bh / 2, bw / 4 - 1.5, bh); }
    const mx = bx0 + (S.cyc / (4 * Math.PI)) * bw;
    g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(mx, by - bh / 2 - 5); g.lineTo(mx, by + bh / 2 + 5); g.stroke();
    fit(Math.round((S.cyc * 180) / Math.PI) + "°", bx0 + bw / 2, by + bh / 2 + 16, bw, fs2, true, "center", C.ink);
    fit("crank 2× · cam 1×", bx0 + bw / 2, y0 + 8, bw, fs2 - 1, false, "center", C.mute);
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#9ca3af", "#f472b6", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintEngine.cols = [0.36, 0.36, 0.28];
export const makeEngineHud = () => makeHud("fourStrokeEngine", "engine-hud", "🚲", "Hide / show diagram", paintEngine);

const TRL = {
  en: { a: "Clutch", b: "Gear & Ratio", c: "Active Stage", s0: "CLUTCH DISENGAGED", s1: "SELECT 1ST GEAR", s2: "TORQUE FLOWS IN 1ST", s3: "SYNCHRO SHIFTS 2ND/3RD", s4: "4TH DIRECT DRIVE", s5: "REVERSE VIA IDLER" },
  "zh-TW": { a: "離合器", b: "檔位與齒比", c: "運作階段", s0: "離合器分離", s1: "排入一檔", s2: "一檔傳遞扭力", s3: "同步器換二三檔", s4: "四檔直接傳動", s5: "倒檔惰輪反向" },
  id: { a: "Kopling", b: "Gigi & Rasio", c: "Tahap Aktif", s0: "KOPLING DILEPAS", s1: "PILIH GIGI 1", s2: "TORSI MENGALIR DI GIGI 1", s3: "SINKRONISASI GIGI 2/3", s4: "GIGI 4 LANGSUNG", s5: "MUNDUR LEWAT IDLER" },
  ja: { a: "クラッチ", b: "ギアと変速比", c: "作動段階", s0: "クラッチ切断", s1: "1速を選択", s2: "1速でトルク伝達", s3: "シンクロで2・3速へ", s4: "4速ダイレクト", s5: "後退はアイドラ経由" },
  fr: { a: "Embrayage", b: "Rapport & démultiplication", c: "Étape active", s0: "EMBRAYAGE DÉBRAYÉ", s1: "SÉLECTION 1re", s2: "COUPLE EN 1re", s3: "SYNCHRO 2e/3e", s4: "4e PRISE DIRECTE", s5: "MARCHE ARRIÈRE" },
};
function paintTrans(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TRL[lg] || TRL.en, S = transState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 2, T.a, fs); frame(1, st !== 0 && st !== 2, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2 + 2, gap = S.clutch * 5;
    const fw = x0 + w * 0.25;
    g.fillStyle = "#64748b"; g.fillRect(fw - 4, cy - 24, 7, 48);
    g.fillStyle = "#78350f"; g.fillRect(fw + 5 + gap, cy - 20, 4, 40);
    g.fillStyle = "#94a3b8"; g.fillRect(fw + 12 + gap * 2, cy - 22, 6, 44);
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fw + 18 + gap * 2, cy - 14); g.lineTo(fw + 30, cy); g.lineTo(fw + 18 + gap * 2, cy + 14); g.stroke();
    g.fillStyle = "#475569"; g.fillRect(fw + 30, cy - 4, 6, 8);
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath(); g.moveTo(fw + 36, cy - 22); g.lineTo(fw + 30 - S.clutch * 4, cy + 22); g.stroke();
    fit(S.clutch > 0.5 ? "OPEN" : "LOCKED", x0 + w / 2, y1 - 2, w, fs2 - 1, true, "center", S.clutch > 0.5 ? "#38bdf8" : "#22c55e");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gears = ["1", "2", "3", "4", "R"], ratios = ["3.4", "2.0", "1.35", "1.0", "-3.2"];
    const bw = (w - 8) / 5;
    gears.forEach((gr, i) => {
      const on = S.gear === gr; const x = x0 + 4 + i * bw;
      g.fillStyle = on ? (gr === "R" ? "#f43f5e" : "#fb923c") : "rgba(148,163,184,.25)";
      g.fillRect(x, y0 + 6, bw - 3, 18);
      fit(gr, x + (bw - 3) / 2, y0 + 19, bw - 4, fs2, true, "center", on ? "#0b1220" : C.ink);
      fit(ratios[i], x + (bw - 3) / 2, y0 + 36, bw - 2, fs2 - 1.5, false, "center", C.mute);
    });
    // H pattern
    const hx = x0 + w / 2, hy = y1 - 16, hw = Math.min(26, w * 0.3);
    g.strokeStyle = C.mute; g.lineWidth = 1.2;
    [-1, 0, 1].forEach((k) => { g.beginPath(); g.moveTo(hx + k * hw / 2 * 1.6, hy - 9); g.lineTo(hx + k * hw / 2 * 1.6, hy + 9); g.stroke(); });
    g.beginPath(); g.moveTo(hx - hw * 0.8, hy); g.lineTo(hx + hw * 0.8, hy); g.stroke();
    g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(hx + S.levX * hw * 0.8, hy - S.levZ * 9, 3, 0, TAU); g.fill();
  }
  const col = ["#38bdf8", "#f472b6", "#fb923c", "#fbbf24", "#a3e635", "#f43f5e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintTrans.cols = [0.34, 0.38, 0.28];
export const makeTransHud = () => makeHud("manualTransmission", "trans-hud", "🚲", "Hide / show diagram", paintTrans);

const DFL = {
  en: { a: "Top View · Axle", b: "Wheel Speeds", c: "Active Stage", s0: "DRIVESHAFT TURNS PINION", s1: "PINION DRIVES RING GEAR", s2: "STRAIGHT: EQUAL SPEEDS", s3: "LEFT TURN: RIGHT FASTER", s4: "RIGHT TURN: LEFT FASTER", s5: "OUTER WHEEL FASTER" },
  "zh-TW": { a: "俯視・車軸", b: "車輪轉速", c: "運作階段", s0: "傳動軸轉動小齒輪", s1: "小齒輪驅動環齒輪", s2: "直行：兩輪同速", s3: "左轉：右輪較快", s4: "右轉：左輪較快", s5: "外側車輪較快" },
  id: { a: "Tampak Atas · As", b: "Kecepatan Roda", c: "Tahap Aktif", s0: "POROS MEMUTAR PINION", s1: "PINION MEMUTAR RING GEAR", s2: "LURUS: KECEPATAN SAMA", s3: "BELOK KIRI: KANAN CEPAT", s4: "BELOK KANAN: KIRI CEPAT", s5: "RODA LUAR LEBIH CEPAT" },
  ja: { a: "上面図・車軸", b: "車輪速度", c: "作動段階", s0: "プロペラシャフトがピニオンを回す", s1: "ピニオンがリングギアを駆動", s2: "直進：左右同速", s3: "左折：右輪が速い", s4: "右折：左輪が速い", s5: "外側の車輪が速い" },
  fr: { a: "Vue de dessus · pont", b: "Vitesses des roues", c: "Étape active", s0: "L'ARBRE ENTRAÎNE LE PIGNON", s1: "PIGNON → COURONNE", s2: "LIGNE DROITE : VITESSES ÉGALES", s3: "VIRAGE À GAUCHE", s4: "VIRAGE À DROITE", s5: "ROUE EXTÉRIEURE PLUS RAPIDE" },
};
function paintDiff(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DFL[lg] || DFL.en, S = diffState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 1, T.a, fs); frame(1, st >= 2, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = x0 + w / 2, cy = (y0 + y1) / 2 - 2;
    g.strokeStyle = "#64748b"; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 8, cy); g.lineTo(x0 + w - 8, cy); g.stroke();
    g.fillStyle = "#1f2937"; g.fillRect(x0 + 2, cy - 12, 8, 24); g.fillRect(x0 + w - 10, cy - 12, 8, 24);
    g.strokeStyle = "#94a3b8"; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, 16, 0, TAU); g.stroke();
    g.strokeStyle = "#f472b6"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy + 16); g.lineTo(cx, Math.min(y1 - 4, cy + 30)); g.stroke();
    g.fillStyle = "#fbbf24"; const sa = S.spiA; [-1, 1].forEach((s) => { g.beginPath(); g.arc(cx + Math.cos(sa) * 0 + s * 0, cy + s * 7, 3, 0, TAU); g.fill(); });
    fit("L", x0 + 6, y0 + 8, 12, fs2 - 1, true, "center", S.leftRpm > S.rightRpm + 0.01 ? "#fb923c" : C.ink);
    fit("R", x0 + w - 6, y0 + 8, 12, fs2 - 1, true, "center", S.rightRpm > S.leftRpm + 0.01 ? "#fb923c" : C.ink);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const base = y1 - 14, hmax = y1 - y0 - 30, bw = w * 0.22;
    [["L", S.leftRpm, x0 + w * 0.22], ["R", S.rightRpm, x0 + w * 0.58]].forEach(([lab, v, x]) => {
      const hh = hmax * c01(v / 1.4);
      g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(x, base - hmax, bw, hmax);
      g.fillStyle = Math.abs(v - 1) > 0.01 ? "#fb923c" : "#22c55e"; g.fillRect(x, base - hh, bw, hh);
      fit(lab, x + bw / 2, base + 10, bw, fs2 - 1, true, "center", C.ink);
      fit(Math.round(v * 100) + "%", x + bw / 2, base - hh - 3, bw + 8, fs2 - 1.5, true, "center", C.ink);
    });
  }
  const col = ["#38bdf8", "#f472b6", "#22c55e", "#fb923c", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintDiff.cols = [0.38, 0.34, 0.28];
export const makeDiffHud = () => makeHud("automotiveDifferential", "diff-hud", "🚲", "Hide / show diagram", paintDiff);

export const HUD_REGISTRY = {
  xrayMachine: makeXrayHud,
  ultrasoundMachine: makeUltrasoundHud,
  bloodGlucoseMeter: makeGlucoseHud,
  bulb: makeBulbHud,
  phone: makePhoneHud,
  lock: makeLockHud,
  pen: makePenHud,
  clock: makeClockHud,
  vacuum: makeVacuumHud,
  fan: makeFanHud,
  dryer: makeDryerHud,
  toiletTank: makeToiletHud,
  mixerFaucet: makeFaucetHud,
  circuitBreaker: makeBreakerHud,
  toaster: makeToasterHud,
  riceCooker: makeRiceHud,
  compressor: makeCompressorHud,
  doorCloser: makeDoorCloserHud,
  tapeMeasure: makeTapeHud,
  foldingUmbrella: makeUmbrellaHud,
  zipper: makeZipperHud,
  nailClipper: makeNailClipperHud,
  elevator: makeElevatorHud,
  escalator: makeEscalatorHud,
  inductionCooktop: makeInductionHud,
  electricOven: makeOvenHud,
  espressoMachine: makeEspressoHud,
  powerBank: makePowerBankHud,
  airConditioner: makeAcHud,
  refrigerator: makeFridgeHud,
  thermosFlask: makeThermosHud,
  electricKettle: makeKettleHud,
  gasStove: makeGasStoveHud,
  dehumidifier: makeDehumidifierHud,
  microwaveOven: makeMicrowaveHud,
  washingMachine: makeWasherHud,
  dishwasher: makeDishwasherHud,
  airFryer: makeAirFryerHud,
  pressureCooker: makePressureHud,
  roPurifier: makeRoHud,
  bidetSeat: makeBidetHud,
  thermostaticFaucet: makeThermostaticHud,
  waterMeter: makeWaterMeterHud,
  officeChairLift: makeChairLiftHud,
  softCloseHinge: makeSoftCloseHingeHud,
  lotionPump: makeLotionHud,
  stapler: makeStaplerHud,
  combinationLock: makeComboLockHud,
  dynamicSpeaker: makeSpeakerHud,
  digitalScale: makeScaleHud,
  rangeHood: makeRangeHoodHud,
  blender: makeBlenderHud,
  coffeeGrinder: makeCoffeeGrinderHud,
  wingCorkscrew: makeCorkscrewHud,
  gasWaterHeater: makeWaterHeaterHud,
  pTrap: makePTrapHud,
  robotVacuum: makeRobotVacuumHud,
  airPurifier: makeAirPurifierHud,
  steamIron: makeSteamIronHud,
  electricToothbrush: makeElectricToothbrushHud,
  electricShaver: makeElectricShaverHud,
  sprayBottle: makeSprayBottleHud,
  mechanicalPencil: makeMechanicalPencilHud,
  piezoLighter: makePiezoLighterHud,
  mechKeySwitch: makeMechKeySwitchHud,
  mouseEncoder: makeMouseEncoderHud,
  drawerSlide: makeDrawerSlideHud,
  seatbeltRetractor: makeSeatbeltRetractorHud,
  waterDispenser: makeWaterDispenserHud,
  dlpProjector: makeDlpProjectorHud,
  lcdProjector: makeLcdProjectorHud,
  windowsLaptop: makeWindowsLaptopHud,
  macbookLaptop: makeMacbookLaptopHud,
  ipadAir: makeIpadAirHud,
  iphoneProMax: makeIphoneProMaxHud,
  iphoneDuo: makeIphoneDuoHud,
  airpodsPro: makeAirpodsProHud,
  grandPiano: makeGrandPianoHud,
  saxophone: makeSaxophoneHud,
  trumpet: makeTrumpetHud,
  musicBox: makeMusicBoxHud,
  acousticGuitar: makeGuitarHud,
  violin: makeViolinHud,
  pipeOrgan: makePipeOrganHud,
  accordion: makeAccordionHud,
  drumKit: makeDrumKitHud,
  concertHarp: makeConcertHarpHud,
  electricGuitar: makeElectricGuitarHud,
  harpsichord: makeHarpsichordHud,
  erhu: makeErhuHud,
  flute: makeFluteHud,
  frenchHorn: makeFrenchHornHud,
  trombone: makeTromboneHud,
  harmonica: makeHarmonicaHud,
  bagpipe: makeBagpipeHud,
  timpani: makeTimpaniHud,
  marimba: makeMarimbaHud,
  metronome: makeMetronomeHud,
  cncSpindleAtc: makeCncSpindleHud,
  cncLatheChuck: makeCncLatheHud,
  surfaceGrinder: makeGrinderHud,
  injectionMolder: makeMolderHud,
  crankPress: makeCrankPressHud,
  pressBrake: makePressBrakeHud,
  fiberLaserCutter: makeFiberLaserHud,
  wireEdm: makeWireEdmHud,
  industrial3dPrinter: makeMetal3dpHud,
  sixAxisRobot: makeSixAxisHud,
  ballScrewLinear: makeBallScrewHud,
  planetaryGearbox: makePlanetaryHud,
  screwCompressor: makeScrewHud,
  axialPistonPump: makePistonPumpHud,
  centrifugalPump: makeCentrifHud,
  overheadCrane: makeCraneHud,
  sortingConveyor: makeSortHud,
  rotaryPackaging: makePackHud,
  fourStrokeEngine: makeEngineHud,
  manualTransmission: makeTransHud,
  automotiveDifferential: makeDiffHud,
  discBrakeAbs: makeBrakeHud,
  rackPinionEps: makeSteerHud,
  macphersonStrut: makeStrutHud,
  evPermanentMagnetMotor: makeEvmHud,
  scooterCvt: makeCvtHud,
  bicycleDerailleur: makeDerHud,
  turbochargerWastegate: makeTurboHud,
  dualClutchDct: makeDctHud,
  cvConstantVelocityJoint: makeCvjHud,
  highSpeedPantograph: makePantoHud,
  trainBogieAirBrake: makeBogieHud,
  railwayPointMachine: makePointHud,
  turbofanJetEngine: makeTfjHud,
  helicopterSwashplate: makeHeliHud,
  controllablePitchPropeller: makeCppHud,
  mokaPot: makeMokaHud,
  cassetteStove: makeStoveHud,
  garbageTruck: makeTruckHud,
  skidSteer: makeSkidHud,
  truckCrane: makeMCraneHud,
  mixerTruck: makeMixerHud,
  excavator: makeExcavatorHud,
  bulldozer: makeDozerHud,
  forklift: makeForkliftHud,
  dumpTruck: makeDumpHud,
  ladderTruck: makeLadderHud,
  boomPump: makeBoomPumpHud,
  towerCrane: makeTowerCraneHud,
  articulatingLadder: makeArticLadderHud, roadRoller: makeRoadRollerHud, motorGrader: makeMotorGraderHud, towTruck: makeTowTruckHud, carCarrier: makeCarCarrierHud, rescueTruck: makeRescueTruckHud, airportFireTruck: makeAirportFireTruckHud, smokeExhaustTruck: makeSmokeExhaustTruckHud, amphibiousVehicle: makeAmphibiousVehicleHud, amphibiousBus: makeAmphibiousBusHud, aircraftTug: makeAircraftTugHud, farmTractor: makeFarmTractorHud, reeferTruck: makeReeferTruckHud, wingBodyTruck: makeWingBodyTruckHud, containerTruck: makeContainerTruckHud, extendableTrailer: makeExtendableTrailerHud, tankerTruck: makeTankerTruckHud, pumperFireEngine: makePumperFireEngineHud, communityPatrolCar: makeCommunityPatrolCarHud, unmarkedPoliceCar: makeUnmarkedPoliceCarHud,
  mobilePoliceStation: makeMobilePoliceStationHud,
  ledSignPoliceCar: makeLedSignPoliceCarHud,
  postalTruck: makePostalTruckHud,
  tourCoach: makeTourCoachHud,
  camperVan: makeCamperVanHud,
  electricPalletTruck: makeElectricPalletTruckHud,
  baggageTractor: makeBaggageTractorHud,
};

// ═══════════════ v60 Transportation Batch 2: disc brake & ABS, rack-and-pinion EPS steering, MacPherson strut ═══════════════

export const BRAKE_T = 36, BRAKE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function brakeState(tc) {
  const ph = stepIdx(BRAKE_STEPS, tc), u = (tc - BRAKE_STEPS[ph][0]) / 6;
  const pulse = (f) => 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * f);
  let pedal = 0, press = 0, clamp = 0, speed = 1, absMode = 0, inlet = 1, outlet = 0, pump = 0, lock = 0;
  if (ph === 0) { pedal = sm(u / 0.8); press = pedal * 0.35; clamp = press * 0.4; speed = 1; }
  else if (ph === 1) { pedal = 1; press = 0.35 + 0.65 * sm(u / 0.7); clamp = 0.14 + 0.86 * sm(u / 0.7); speed = 1 - 0.08 * u; }
  else if (ph === 2) { pedal = 1; press = 1; clamp = 1; speed = 0.92 - 0.32 * u; }
  else if (ph === 3) { pedal = 1; press = 1; clamp = 1; speed = Math.max(0.02, 0.6 - 0.75 * u); lock = speed < 0.08 ? 1 : 0; absMode = u > 0.75 ? 1 : 0; }
  else if (ph === 4) { pedal = 1; absMode = 1; const d = u < 0.5 ? 1 - 0.75 * sm(u / 0.5) : 0.25; press = d; clamp = d; inlet = 0; outlet = u < 0.55 ? 1 : 0; pump = 1; speed = 0.05 + 0.4 * sm(u); }
  else { pedal = 1; absMode = 1; pump = 1; const w = pulse(3); press = 0.35 + 0.5 * w; clamp = press; inlet = w > 0.5 ? 1 : 0; outlet = w > 0.5 ? 0 : 0.6; speed = 0.45 + 0.15 * u; }
  return { ph, u, pedal, press, clamp, speed, absMode, inlet, outlet, pump, lock };
}

export const STEER_T = 36, STEER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function steerState(tc) {
  const ph = stepIdx(STEER_STEPS, tc), u = (tc - STEER_STEPS[ph][0]) / 6;
  const tri = (x) => { const v = ((x % 1) + 1) % 1; return v < 0.5 ? v * 4 - 1 : 3 - v * 4; };
  let wheel = 0; // steering-wheel angle, rad (positive = left turn)
  if (ph === 0) wheel = 1.25 * sm(u);
  else if (ph === 1) wheel = 1.25;
  else if (ph === 2) wheel = 1.25 + 0.35 * sm(u);
  else if (ph === 3) wheel = 1.6;
  else if (ph === 4) wheel = 1.6 - 1.6 * sm(u);
  else wheel = 1.5 * tri(u * 0.5 + 0.0) * (u < 0.0 ? 1 : 1) * Math.sin(u * Math.PI * 2) / Math.max(0.3, Math.abs(Math.sin(u * Math.PI * 2))) * Math.abs(Math.sin(u * Math.PI * 2));
  if (ph === 5) wheel = 1.5 * Math.sin(u * Math.PI * 2);
  // driver torque follows the change of wheel angle (effort), torsion bar twist ∝ torque
  let torque = 0;
  if (ph === 0) torque = 0.9 * Math.sin(Math.PI * c01(u));
  else if (ph === 1) torque = 0.25;
  else if (ph === 2) torque = 0.35 + 0.55 * sm(u);
  else if (ph === 3) torque = 0.9 - 0.45 * sm(u / 0.6);
  else if (ph === 4) torque = -0.5 * Math.sin(Math.PI * u);
  else torque = 0.8 * Math.cos(u * Math.PI * 2);
  const assist = ph >= 3 || ph === 2 ? Math.abs(torque) * (ph === 2 ? 0.6 * sm(u) : 1) : Math.abs(torque) * 0.15;
  const twist = torque * 0.12; // rad of torsion-bar twist
  const rack = wheel / 1.6; // -1..1 rack travel
  const road = rack * 0.5; // road-wheel steer angle
  return { ph, u, wheel, torque, assist, twist, rack, road };
}

export const STRUT_T = 36, STRUT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function strutState(tc) {
  const ph = stepIdx(STRUT_STEPS, tc), u = (tc - STRUT_STEPS[ph][0]) / 6;
  // travel: + = compression (bump), − = rebound (droop); units: fraction of full travel
  let travel = 0, roll = 0;
  if (ph === 0) travel = 0.02 * Math.sin(u * Math.PI * 4);
  else if (ph === 1) travel = 0.75 * sm(u / 0.6) - 0.1 * sm((u - 0.7) / 0.3);
  else if (ph === 2) travel = 0.65 - 0.1 * u;
  else if (ph === 3) travel = 0.55 + 0.45 * sm(u / 0.7);
  else if (ph === 4) travel = 1.0 - 1.55 * sm(u / 0.8);
  else { travel = -0.55 * Math.cos(u * Math.PI * 2) * Math.exp(-u * 1.2) * (u < 0.5 ? 1 : 1) ; travel = 0.45 * Math.sin(u * Math.PI * 4) * (1 - 0.8 * u); roll = Math.sin(u * Math.PI * 2); }
  const vel = 0; // filled by caller via finite difference if needed
  return { ph, u, travel, roll, bump: travel > 0.92 ? 1 : 0, vel };
}

const BRKL = {
  en: { a: "Hydraulic Circuit", b: "Wheel Speed & Pressure", c: "Active Stage", s0: "PEDAL PRESSED", s1: "PISTONS CLAMP PADS", s2: "FRICTION BRAKES ROTOR", s3: "WHEEL LOCKS · ABS DETECTS", s4: "ABS RELEASES PRESSURE", s5: "ABS PULSES PRESSURE" },
  "zh-TW": { a: "液壓迴路", b: "輪速與壓力", c: "運作階段", s0: "踩下煞車踏板", s1: "活塞夾緊來令片", s2: "摩擦力制動碟盤", s3: "車輪鎖死・ABS 偵測", s4: "ABS 釋放壓力", s5: "ABS 脈衝調壓" },
  id: { a: "Sirkuit Hidrolik", b: "Kecepatan Roda & Tekanan", c: "Tahap Aktif", s0: "PEDAL DIINJAK", s1: "PISTON MENJEPIT KAMPAS", s2: "GESEKAN MENGEREM CAKRAM", s3: "RODA TERKUNCI · ABS MENDETEKSI", s4: "ABS MELEPAS TEKANAN", s5: "ABS MEMBERI TEKANAN BERDENYUT" },
  ja: { a: "油圧回路", b: "車輪速度と圧力", c: "作動段階", s0: "ブレーキペダルを踏む", s1: "ピストンがパッドを挟む", s2: "摩擦でローターを制動", s3: "車輪ロック・ABS検知", s4: "ABSが圧力を解放", s5: "ABSが圧力を脈動制御" },
  fr: { a: "Circuit hydraulique", b: "Vitesse de roue et pression", c: "Étape active", s0: "PÉDALE ENFONCÉE", s1: "LES PISTONS SERRENT LES PLAQUETTES", s2: "LE FROTTEMENT FREINE LE DISQUE", s3: "ROUE BLOQUÉE · L’ABS DÉTECTE", s4: "L’ABS RELÂCHE LA PRESSION", s5: "L’ABS MODULE LA PRESSION" },
};
function paintBrake(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = BRKL[lg] || BRKL.en, S = brakeState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st >= 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2, R = Math.min(w * 0.2, (y1 - y0) * 0.34);
    const rcx = x0 + w * 0.66;
    // rotor
    g.save(); g.translate(rcx, cy); g.rotate(tc * 2.2 * S.speed);
    g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    g.fillStyle = "#475569"; g.beginPath(); g.arc(0, 0, R * 0.42, 0, TAU); g.fill();
    g.strokeStyle = "#334155"; g.lineWidth = 1.2;
    for (let k = 0; k < 8; k++) { const an = (k / 8) * TAU; g.beginPath(); g.moveTo(Math.cos(an) * R * 0.5, Math.sin(an) * R * 0.5); g.lineTo(Math.cos(an) * R * 0.95, Math.sin(an) * R * 0.95); g.stroke(); }
    g.restore();
    // caliper + pads
    const gap = (1 - S.clamp) * 4;
    g.fillStyle = "#dc2626"; g.beginPath(); g.roundRect(rcx - R * 0.55, cy - R - 9, R * 1.1, 7, 2); g.fill();
    g.fillStyle = S.clamp > 0.2 ? "#f97316" : "#78350f";
    g.fillRect(rcx - R * 0.45, cy - R - 2 - gap * 0 + 0, R * 0.9, 3);
    g.fillStyle = "#1e293b"; g.fillRect(rcx - R * 0.3, cy - R - 8, R * 0.18, 5); g.fillRect(rcx + R * 0.12, cy - R - 8, R * 0.18, 5);
    // master cylinder + ABS block on the left
    const mx = x0 + 2, my = y0 + 4;
    g.fillStyle = "#cbd5e1"; g.fillRect(mx, my, w * 0.22, 8);
    g.fillStyle = "#334155"; g.fillRect(mx + w * 0.22 * (0.2 + 0.5 * S.pedal), my + 1, 3, 6);
    g.fillStyle = "#475569"; g.fillRect(mx, cy + 2, w * 0.24, 14);
    g.fillStyle = S.inlet ? "#22c55e" : "#64748b"; g.fillRect(mx + 2, cy + 4, 5, 5);
    g.fillStyle = S.outlet ? "#f43f5e" : "#64748b"; g.fillRect(mx + 9, cy + 4, 5, 5);
    if (S.pump) { g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(mx + w * 0.2, cy + 18, 3, 0, TAU); g.fill(); }
    // line
    g.strokeStyle = S.press > 0.1 ? "#f97316" : "#94a3b8"; g.lineWidth = 1.5 + 2 * S.press;
    g.beginPath(); g.moveTo(mx + w * 0.11, my + 8); g.lineTo(mx + w * 0.11, cy + 2); g.moveTo(mx + w * 0.24, cy + 9); g.lineTo(rcx, cy + 9); g.lineTo(rcx, cy - R + 2); g.stroke();
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 16, gw = w - 20, gy0 = y0 + 4, gy1 = y1 - 12;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy0); g.lineTo(gx, gy1); g.lineTo(gx + gw, gy1); g.stroke();
    const N = 60, pts = [];
    for (let i = 0; i <= N; i++) { const t = (i / N) * 36; const s = brakeState(Math.min(35.999, t)); pts.push([t, s.speed, s.press]); }
    const X = (t) => gx + (t / 36) * gw, Y = (v) => gy1 - v * (gy1 - gy0);
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6; g.beginPath(); pts.forEach(([t, s], i) => (i ? g.lineTo(X(t), Y(s)) : g.moveTo(X(t), Y(s)))); g.stroke();
    g.strokeStyle = "#f97316"; g.lineWidth = 1.4; g.beginPath(); pts.forEach(([t, s, p], i) => (i ? g.lineTo(X(t), Y(p)) : g.moveTo(X(t), Y(p)))); g.stroke();
    for (let k = 1; k < 6; k++) { g.strokeStyle = C.mute + "66"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(X(k * 6), gy0); g.lineTo(X(k * 6), gy1); g.stroke(); }
    g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(tc), gy0); g.lineTo(X(tc), gy1); g.stroke();
    g.fillStyle = "#38bdf8"; g.fillRect(gx, gy1 + 3, 6, 3); fit("wheel", gx + 9, gy1 + 8, 30, fs2 - 1.5, false, "left", C.mute);
    g.fillStyle = "#f97316"; g.fillRect(gx + gw * 0.45, gy1 + 3, 6, 3); fit("pressure", gx + gw * 0.45 + 9, gy1 + 8, 40, fs2 - 1.5, false, "left", C.mute);
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#22c55e"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintBrake.cols = [0.36, 0.38, 0.26];
export const makeBrakeHud = () => makeHud("discBrakeAbs", "brake-hud", "🚲", "Hide / show diagram", paintBrake);

const STRL = {
  en: { a: "Top View · Rack & Wheels", b: "Driver Torque & EPS Assist", c: "Active Stage", s0: "DRIVER TURNS WHEEL", s1: "COLUMN & U-JOINTS", s2: "TORSION BAR TWISTS", s3: "EPS MOTOR ASSISTS", s4: "PINION MOVES RACK", s5: "TIE RODS STEER WHEELS" },
  "zh-TW": { a: "俯視・齒條與車輪", b: "駕駛扭力與 EPS 輔助", c: "運作階段", s0: "駕駛轉動方向盤", s1: "轉向柱與萬向接頭", s2: "扭力桿扭轉", s3: "EPS 馬達輔助", s4: "小齒輪推動齒條", s5: "拉桿帶動車輪轉向" },
  id: { a: "Tampak Atas · Rak & Roda", b: "Torsi Pengemudi & Bantuan EPS", c: "Tahap Aktif", s0: "PENGEMUDI MEMUTAR SETIR", s1: "KOLOM & SAMBUNGAN UNIVERSAL", s2: "BATANG TORSI TERPUNTIR", s3: "MOTOR EPS MEMBANTU", s4: "PINION MENGGESER RAK", s5: "TIE ROD MEMBELOKKAN RODA" },
  ja: { a: "上面図・ラックと車輪", b: "操舵トルクとEPSアシスト", c: "作動段階", s0: "ハンドルを回す", s1: "コラムとユニバーサルジョイント", s2: "トーションバーがねじれる", s3: "EPSモーターがアシスト", s4: "ピニオンがラックを動かす", s5: "タイロッドが車輪を操舵" },
  fr: { a: "Vue de dessus · crémaillère", b: "Couple conducteur et assistance EPS", c: "Étape active", s0: "LE CONDUCTEUR TOURNE LE VOLANT", s1: "COLONNE ET CARDANS", s2: "LA BARRE DE TORSION SE TORD", s3: "LE MOTEUR EPS ASSISTE", s4: "LE PIGNON DÉPLACE LA CRÉMAILLÈRE", s5: "LES BIELLETTES BRAQUENT LES ROUES" },
};
function paintSteer(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = STRL[lg] || STRL.en, S = steerState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st >= 4, T.a, fs); frame(1, st >= 1 && st <= 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2 + 4, rw = w * 0.34;
    // rack
    g.fillStyle = "#94a3b8"; g.fillRect(x0 + w * 0.2, cy - 3, w * 0.6, 6);
    g.fillStyle = "#475569"; g.fillRect(x0 + w * 0.5 + S.rack * w * 0.06 - 3, cy - 6, 6, 12);
    // steering wheel symbol
    g.save(); g.translate(x0 + w * 0.5, y0 + 9); g.rotate(S.wheel);
    g.strokeStyle = "#1e293b"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.moveTo(0, 0); g.lineTo(0, 7); g.stroke(); g.restore();
    // wheels
    [-1, 1].forEach((s) => {
      const wx = x0 + w * (s < 0 ? 0.1 : 0.9);
      g.save(); g.translate(wx, cy); g.rotate(-S.road * (s < 0 ? 1.15 : 0.88));
      g.fillStyle = "#1f2937"; g.beginPath(); g.roundRect(-4, -rw * 0.32, 8, rw * 0.64, 3); g.fill(); g.restore();
      g.strokeStyle = "#cbd5e1"; g.lineWidth = 2;
      const ix = x0 + w * 0.5 + s * w * 0.3 + S.rack * w * 0.06;
      g.beginPath(); g.moveTo(ix, cy); g.lineTo(wx + s * -2, cy + 2); g.stroke();
    });
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const bw = Math.min(18, w * 0.2), base = y1 - 14, top = y0 + 8, hmax = base - top;
    const d = Math.min(1, Math.abs(S.torque)), as = Math.min(1, S.assist);
    [[x0 + w * 0.28, d, "#38bdf8", "driver"], [x0 + w * 0.68, as, "#22c55e", "EPS"]].forEach(([x, v, col, lab]) => {
      g.fillStyle = C.mute + "33"; g.fillRect(x - bw / 2, top, bw, hmax);
      g.fillStyle = col; g.fillRect(x - bw / 2, base - v * hmax, bw, v * hmax);
      fit(Math.round(v * 100) + "%", x, base - v * hmax - 5, bw + 14, fs2 - 1, true, "center", C.ink);
      fit(lab, x, base + 8, bw + 18, fs2 - 1, false, "center", C.mute);
    });
    // torsion twist indicator
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + w * 0.5, top + 4); g.lineTo(x0 + w * 0.5 + S.twist * 60, base - 4); g.stroke();
  }
  const col = ["#38bdf8", "#a3e635", "#f59e0b", "#22c55e", "#fb923c", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintSteer.cols = [0.38, 0.36, 0.26];
export const makeSteerHud = () => makeHud("rackPinionEps", "steer-hud", "🚲", "Hide / show diagram", paintSteer);

const SUSL = {
  en: { a: "Strut Travel", b: "Spring & Damper Force", c: "Active Stage", s0: "SMOOTH ROAD · STATIC", s1: "BUMP: SPRING COMPRESSES", s2: "DAMPER CONTROLS OIL FLOW", s3: "FULL BUMP: BUMP STOP", s4: "REBOUND: SPRING EXTENDS", s5: "CORNERING: SWAY BAR" },
  "zh-TW": { a: "避震器行程", b: "彈簧與阻尼力", c: "運作階段", s0: "平路・靜止高度", s1: "遇凸起：彈簧壓縮", s2: "避震器控制油液流動", s3: "最大壓縮：緩衝塊", s4: "回彈：彈簧伸長", s5: "過彎：防傾桿作用" },
  id: { a: "Langkah Strut", b: "Gaya Pegas & Peredam", c: "Tahap Aktif", s0: "JALAN RATA · STATIS", s1: "GUNDUKAN: PEGAS TERTEKAN", s2: "PEREDAM MENGATUR ALIRAN OLI", s3: "TEKANAN PENUH: BUMP STOP", s4: "PANTULAN: PEGAS MEMANJANG", s5: "MENIKUNG: STABILIZER" },
  ja: { a: "ストラットの動き", b: "ばねと減衰力", c: "作動段階", s0: "平坦路・静止", s1: "段差：ばねが縮む", s2: "ダンパーが油の流れを制御", s3: "最大圧縮：バンプストッパー", s4: "伸び行程：ばねが伸びる", s5: "コーナリング：スタビライザー" },
  fr: { a: "Course de la jambe", b: "Force ressort et amortisseur", c: "Étape active", s0: "ROUTE PLATE · STATIQUE", s1: "BOSSE : LE RESSORT SE COMPRIME", s2: "L’AMORTISSEUR FREINE L’HUILE", s3: "BUTÉE DE CHOC", s4: "DÉTENTE : LE RESSORT S’ALLONGE", s5: "VIRAGE : BARRE STABILISATRICE" },
};
function paintStrut(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SUSL[lg] || SUSL.en, S = strutState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, true, T.a, fs); frame(1, st === 2 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = (x0 + b - 7) / 2, top = y0 + 4, bot = y1 - 6, mid = (top + bot) / 2;
    const tr = S.travel * (bot - top) * 0.16;
    g.strokeStyle = C.mute; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 22, top); g.lineTo(cx + 22, top); g.stroke();
    // spring zigzag
    const sTop = top + 8, sBot = mid + 10 - tr, n = 7;
    g.strokeStyle = "#2563eb"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(cx, sTop);
    for (let i = 0; i <= n * 2; i++) { const y = sTop + ((sBot - sTop) * i) / (n * 2); g.lineTo(cx + (i === 0 || i === n * 2 ? 0 : i % 2 ? 12 : -12), y); }
    g.stroke();
    // damper
    g.fillStyle = "#475569"; g.fillRect(cx - 5, mid - 4 - tr * 0.2, 10, bot - mid - 8);
    g.strokeStyle = "#e2e8f0"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, top + 2); g.lineTo(cx, mid - 2 - tr * 0.2); g.stroke();
    if (S.bump) { g.fillStyle = "#f43f5e"; g.fillRect(cx - 7, top + 4, 14, 5); }
    // wheel
    g.fillStyle = "#1f2937"; g.beginPath(); g.roundRect(cx + 16, bot - 26 - tr, 9, 24, 3); g.fill();
    g.strokeStyle = "#94a3b8"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 26, bot - 4); g.lineTo(cx + 14, bot - 12 - tr); g.stroke();
    fit((S.travel >= 0 ? "+" : "") + Math.round(S.travel * 100) + "%", cx - 26, top + 12, 26, fs2 - 1, true, "center", S.travel >= 0 ? "#f97316" : "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 4, gw = w - 8, gy1 = y1 - 12, gy0 = y0 + 6, mid = (gy0 + gy1) / 2;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, mid); g.lineTo(gx + gw, mid); g.stroke();
    const N = 60; let prev = strutState(0).travel;
    g.strokeStyle = "#2563eb"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= N; i++) { const t = (i / N) * 36; const s = strutState(Math.min(35.999, t)).travel; const x = gx + (i / N) * gw, y = mid - s * (gy1 - gy0) * 0.45; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.strokeStyle = "#f97316"; g.lineWidth = 1.3; g.beginPath();
    for (let i = 0; i <= N; i++) { const t = (i / N) * 36, t2 = Math.min(35.999, t + 0.3); const v = (strutState(t2).travel - strutState(Math.min(35.999, t)).travel) / 0.3; const x = gx + (i / N) * gw, y = mid - Math.max(-1, Math.min(1, v * 0.6)) * (gy1 - gy0) * 0.45; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.strokeStyle = C.ink; g.lineWidth = 1.2; const mx = gx + (tc / 36) * gw; g.beginPath(); g.moveTo(mx, gy0); g.lineTo(mx, gy1); g.stroke();
    g.fillStyle = "#2563eb"; g.fillRect(gx, gy1 + 3, 6, 3); fit("travel", gx + 9, gy1 + 8, 30, fs2 - 1.5, false, "left", C.mute);
    g.fillStyle = "#f97316"; g.fillRect(gx + gw * 0.5, gy1 + 3, 6, 3); fit("damping", gx + gw * 0.5 + 9, gy1 + 8, 40, fs2 - 1.5, false, "left", C.mute);
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintStrut.cols = [0.34, 0.4, 0.26];
export const makeStrutHud = () => makeHud("macphersonStrut", "strut-hud", "🚲", "Hide / show diagram", paintStrut);

// ═══════════════ v61 Transportation Batch 3: EV PMSM & reducer, scooter CVT, bicycle rear derailleur & freehub ═══════════════

export const EVM_T = 36, EVM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function evmState(tc) {
  const ph = stepIdx(EVM_STEPS, tc), u = (tc - EVM_STEPS[ph][0]) / 6;
  let speed = 0, field = 0, torque = 0, regen = 0, diff = 0, freq = 0;
  if (ph === 0) { speed = 0.15 * sm(u); field = 0.3 + 0.4 * sm(u); torque = 0.3 * sm(u); freq = 0.2 * sm(u); }
  else if (ph === 1) { speed = 0.15 + 0.35 * sm(u); field = 0.8; torque = 0.5; freq = 0.2 + 0.35 * sm(u); }
  else if (ph === 2) { speed = 0.5 + 0.4 * sm(u); field = 1; torque = 0.8; freq = 0.55 + 0.4 * sm(u); }
  else if (ph === 3) { speed = 0.9; field = 1; torque = 0.7; freq = 0.95; }
  else if (ph === 4) { speed = 0.9 + 0.1 * u; field = 1; torque = 0.75; freq = 1; }
  else { speed = 1 - 0.5 * sm(u); field = 0.9; torque = -0.6 * Math.sin(Math.PI * u) - 0.1; regen = u > 0.15 && u < 0.9 ? 1 : 0; diff = Math.sin(u * Math.PI * 2); freq = speed; }
  return { ph, u, speed, field, torque, regen, diff, freq };
}

export const CVT_T = 36, CVT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function cvtState(tc) {
  const ph = stepIdx(CVT_STEPS, tc), u = (tc - CVT_STEPS[ph][0]) / 6;
  let engine = 0.25, ratio = 0, clutch = 0, wheel = 0, rollers = 0, cam = 0;
  if (ph === 0) { engine = 0.25; ratio = 0; clutch = 0; wheel = 0; rollers = 0.05; }
  else if (ph === 1) { engine = 0.25 + 0.55 * sm(u); rollers = 0.05 + 0.35 * sm(u); ratio = 0.05 * sm(u); clutch = sm((u - 0.4) / 0.6) * 0.6; wheel = clutch * 0.3; }
  else if (ph === 2) { engine = 0.8 + 0.1 * u; rollers = 0.4 + 0.35 * sm(u); ratio = 0.05 + 0.4 * sm(u); clutch = 1; wheel = 0.3 + 0.25 * u; }
  else if (ph === 3) { engine = 0.9 + 0.1 * u; rollers = 0.75 + 0.25 * sm(u); ratio = 0.45 + 0.55 * sm(u); clutch = 1; wheel = 0.55 + 0.45 * sm(u); }
  else if (ph === 4) { engine = 0.95; rollers = 0.8; ratio = 1 - 0.35 * sm(u / 0.7); cam = Math.sin(Math.PI * c01(u)); clutch = 1; wheel = 1 - 0.3 * sm(u / 0.7); }
  else { engine = 0.9; rollers = 0.85; ratio = 0.65 + 0.3 * sm(u); cam = 0.2; clutch = 1; wheel = 0.7 + 0.3 * sm(u); }
  return { ph, u, engine, ratio, clutch, wheel, rollers, cam };
}

export const DER_T = 36, DER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function derState(tc) {
  const ph = stepIdx(DER_STEPS, tc), u = (tc - DER_STEPS[ph][0]) / 6;
  let gear = 2, pedal = 1, wheel = 1, coast = 0, cable = 0.3, tension = 0;
  if (ph === 0) { gear = 2; pedal = 1; wheel = 1; cable = 0.3; }
  else if (ph === 1) { gear = 2; pedal = 0; coast = 1; wheel = 1; cable = 0.3; }
  else if (ph === 2) { gear = 2; pedal = 1; cable = 0.3 + 0.25 * sm(u); }
  else if (ph === 3) { gear = 2 + 1 * sm(u); pedal = 1; cable = 0.55 + 0.1 * sm(u); }
  else if (ph === 4) { gear = 3 + 2 * sm(u); pedal = 1; cable = 0.65 + 0.2 * sm(u); tension = Math.sin(Math.PI * u); }
  else { gear = u < 0.5 ? 5 - 3 * sm(u / 0.5) : 2; pedal = 1; cable = u < 0.5 ? 0.85 - 0.55 * sm(u / 0.5) : 0.3; tension = u < 0.5 ? Math.sin(Math.PI * u * 2) : 0; }
  return { ph, u, gear, pedal, wheel, coast, cable, tension };
}
const EVML = {
  en: { a: "3-Phase Currents & Field", b: "Motor → Wheels Speed", c: "Active Stage", s0: "INVERTER MAKES 3-PHASE AC", s1: "ROTATING MAGNETIC FIELD", s2: "IPM ROTOR SPINS IN SYNC", s3: "RESOLVER READS ROTOR ANGLE", s4: "2-STAGE GEARS REDUCE SPEED", s5: "DIFFERENTIAL & REGENERATION" },
  "zh-TW": { a: "三相電流與磁場", b: "馬達→車輪轉速", c: "運作階段", s0: "逆變器產生三相交流電", s1: "產生旋轉磁場", s2: "IPM 轉子同步旋轉", s3: "解角器讀取轉子角度", s4: "兩級齒輪減速", s5: "差速器與動能回收" },
  id: { a: "Arus 3 Fasa & Medan", b: "Kecepatan Motor → Roda", c: "Tahap Aktif", s0: "INVERTER MEMBUAT AC 3 FASA", s1: "MEDAN MAGNET BERPUTAR", s2: "ROTOR IPM BERPUTAR SINKRON", s3: "RESOLVER MEMBACA SUDUT ROTOR", s4: "GIGI 2 TINGKAT MEREDUKSI", s5: "DIFERENSIAL & REGENERASI" },
  ja: { a: "三相電流と磁界", b: "モーター→車輪の回転数", c: "作動段階", s0: "インバーターが三相交流を作る", s1: "回転磁界が発生", s2: "IPMローターが同期回転", s3: "レゾルバが回転子角度を検出", s4: "2段ギアで減速", s5: "デファレンシャルと回生" },
  fr: { a: "Courants triphasés et champ", b: "Vitesse moteur → roues", c: "Étape active", s0: "L’ONDULEUR PRODUIT DU TRIPHASÉ", s1: "CHAMP MAGNÉTIQUE TOURNANT", s2: "LE ROTOR IPM TOURNE EN SYNCHRONISME", s3: "LE RÉSOLVEUR LIT L’ANGLE DU ROTOR", s4: "RÉDUCTION À 2 ÉTAGES", s5: "DIFFÉRENTIEL ET RÉCUPÉRATION" },
};
function paintEvm(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = EVML[lg] || EVML.en, S = evmState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st >= 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 2, gw = w * 0.56, gy0 = y0 + 2, gy1 = y1 - 4, mid = (gy0 + gy1) / 2, amp = (gy1 - gy0) * 0.42;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, mid); g.lineTo(gx + gw, mid); g.stroke();
    ["#f43f5e", "#22c55e", "#3b82f6"].forEach((col, k) => {
      g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i <= 60; i++) { const x = gx + (i / 60) * gw; const y = mid - Math.sin((i / 60) * TAU * 1.5 - tc * 3 - (k * TAU) / 3) * amp * Math.max(0.15, S.field); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    });
    const cx = x0 + w * 0.8, cy = (y0 + y1) / 2, R = Math.min(w * 0.17, (y1 - y0) * 0.42);
    g.strokeStyle = "#94a3b8"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    const fa = tc * 2.5 * Math.max(0.1, S.freq) * (S.regen ? -1 : 1);
    for (let k = 0; k < 6; k++) { const an = (k / 6) * TAU + fa; g.fillStyle = ["#f43f5e", "#22c55e", "#3b82f6"][k % 3]; g.beginPath(); g.arc(cx + Math.cos(an) * R, cy + Math.sin(an) * R, 2.4, 0, TAU); g.fill(); }
    g.save(); g.translate(cx, cy); g.rotate(fa);
    for (let k = 0; k < 4; k++) { g.save(); g.rotate((k / 4) * TAU); g.fillStyle = k % 2 ? "#2563eb" : "#dc2626"; g.fillRect(R * 0.3, -2, R * 0.32, 4); g.restore(); }
    g.strokeStyle = "#fbbf24"; g.lineWidth = 2; g.beginPath(); g.moveTo(-R * 0.7, 0); g.lineTo(R * 0.7, 0); g.stroke();
    g.restore();
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const rows = [["motor", S.speed * 12000, "#f97316"], ["wheels", (S.speed * 12000) / 9.1, "#38bdf8"]];
    rows.forEach(([nm, v, col], i) => {
      const y = y0 + 8 + i * ((y1 - y0) / 2.3);
      fit(nm, x0, y, 40, fs2 - 1, false, "left", C.mute);
      g.fillStyle = C.grid; g.fillRect(x0 + 38, y - 7, w - 80, 8);
      g.fillStyle = col; g.fillRect(x0 + 38, y - 7, (w - 80) * Math.min(1, v / 12000), 8);
      fit(Math.round(v) + " rpm", x0 + w - 40, y, 40, fs2 - 1, true, "left", C.ink);
    });
    fit((S.regen ? "regen " : "torque ") + Math.round(Math.abs(S.torque) * 100) + "%", x0, y1 - 2, w, fs2 - 1, true, "left", S.regen ? "#22c55e" : "#f97316");
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintEvm.cols = [0.38, 0.36, 0.26];
export const makeEvmHud = () => makeHud("evPermanentMagnetMotor", "evm-hud", "🚲", "Hide / show diagram", paintEvm);
const CVTL = {
  en: { a: "Belt Position on Pulleys", b: "Ratio vs Engine Speed", c: "Active Stage", s0: "IDLE · CLUTCH OPEN", s1: "ROLLERS FLY OUTWARD", s2: "BELT CLIMBS FRONT PULLEY", s3: "REAR PULLEY OPENS · HIGH GEAR", s4: "TORQUE CAM ON HILL", s5: "CLUTCH DRIVES FINAL GEARS" },
  "zh-TW": { a: "皮帶在普利盤上的位置", b: "齒比與引擎轉速", c: "運作階段", s0: "怠速・離合器分離", s1: "滾子向外飛出", s2: "皮帶爬上前普利盤", s3: "後普利盤打開・高速比", s4: "爬坡時扭力凸輪作用", s5: "離合器驅動最終齒輪" },
  id: { a: "Posisi Sabuk pada Puli", b: "Rasio vs Kecepatan Mesin", c: "Tahap Aktif", s0: "IDLE · KOPLING TERBUKA", s1: "ROLLER TERLEMPAR KELUAR", s2: "SABUK NAIK DI PULI DEPAN", s3: "PULI BELAKANG MEMBUKA", s4: "KAM TORSI DI TANJAKAN", s5: "KOPLING MEMUTAR GIGI AKHIR" },
  ja: { a: "プーリー上のベルト位置", b: "変速比とエンジン回転数", c: "作動段階", s0: "アイドリング・クラッチ切断", s1: "ローラーが外側へ飛ぶ", s2: "ベルトが前プーリーを上がる", s3: "後プーリーが開く・高速側", s4: "坂道でトルクカム作動", s5: "クラッチが最終ギアを駆動" },
  fr: { a: "Position de la courroie", b: "Rapport selon régime moteur", c: "Étape active", s0: "RALENTI · EMBRAYAGE OUVERT", s1: "LES GALETS S’ÉCARTENT", s2: "LA COURROIE MONTE À L’AVANT", s3: "POULIE ARRIÈRE OUVERTE", s4: "CAME DE COUPLE EN CÔTE", s5: "L’EMBRAYAGE ENTRAÎNE LA RÉDUCTION" },
};
function paintCvt(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CVTL[lg] || CVTL.en, S = cvtState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st >= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2 + 4, fx = x0 + w * 0.24, rx = x0 + w * 0.76, R = Math.min(w * 0.2, (y1 - y0) * 0.42);
    const rf = lerp(0.42, 0.95, S.ratio) * R, rr = lerp(0.95, 0.45, S.ratio) * R;
    [[fx, rf, S.engine], [rx, rr, S.engine * rf / rr]].forEach(([cx, r, sp]) => {
      g.save(); g.translate(cx, cy); g.rotate(tc * 3 * sp);
      g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.fillStyle = "#1f2937"; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
      g.strokeStyle = "#e5e7eb"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * 0.9, 0); g.stroke();
      g.restore();
    });
    g.strokeStyle = "#111827"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(fx, cy - rf); g.lineTo(rx, cy - rr); g.moveTo(fx, cy + rf); g.lineTo(rx, cy + rr); g.stroke();
    fit("front", fx - 14, y0 + 6, 30, fs2 - 1.5, false, "left", C.mute);
    fit("rear", rx - 10, y0 + 6, 30, fs2 - 1.5, false, "left", C.mute);
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 14, gw = w - 18, gy0 = y0 + 4, gy1 = y1 - 12;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy0); g.lineTo(gx, gy1); g.lineTo(gx + gw, gy1); g.stroke();
    const X = (t) => gx + (t / 36) * gw;
    [["ratio", "#f97316"], ["engine", "#38bdf8"]].forEach(([k, col]) => {
      g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i <= 72; i++) { const t = (i / 72) * 35.999; const s = cvtState(t); const v = k === "ratio" ? s.ratio : s.engine; const y = gy1 - v * (gy1 - gy0); i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
      g.stroke();
    });
    g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(tc), gy0); g.lineTo(X(tc), gy1); g.stroke();
    g.fillStyle = "#f97316"; g.fillRect(gx, gy1 + 3, 6, 3); fit("ratio", gx + 9, gy1 + 8, 30, fs2 - 1.5, false, "left", C.mute);
    g.fillStyle = "#38bdf8"; g.fillRect(gx + gw * 0.45, gy1 + 3, 6, 3); fit("engine", gx + gw * 0.45 + 9, gy1 + 8, 40, fs2 - 1.5, false, "left", C.mute);
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCvt.cols = [0.38, 0.36, 0.26];
export const makeCvtHud = () => makeHud("scooterCvt", "cvt-hud", "🚲", "Hide / show diagram", paintCvt);
const DERL = {
  en: { a: "Cassette & Chain Line", b: "Freehub Pawls & Gear", c: "Active Stage", s0: "PEDALLING · PAWLS LOCKED", s1: "COASTING · PAWLS CLICK", s2: "SHIFTER PULLS CABLE", s3: "PARALLELOGRAM SHIFTS CAGE", s4: "CHAIN CLIMBS SPROCKET", s5: "TENSION PULLEY TAKES SLACK" },
  "zh-TW": { a: "飛輪片與鏈線", b: "棘輪爪與檔位", c: "運作階段", s0: "踩踏・棘爪鎖定", s1: "滑行・棘爪喀喀跳過", s2: "變速把手拉動鋼索", s3: "平行四邊形移動導鏈架", s4: "鏈條爬上下一個飛輪片", s5: "張力導輪收緊鏈條" },
  id: { a: "Kaset & Garis Rantai", b: "Pawl Freehub & Gigi", c: "Tahap Aktif", s0: "MENGOCAYUH · PAWL TERKUNCI", s1: "MELUNCUR · PAWL BERBUNYI KLIK", s2: "SHIFTER MENARIK KABEL", s3: "JAJAR GENJANG MENGGESER SANGKAR", s4: "RANTAI NAIK KE SPROKET", s5: "PULI PENEGANG MENGAMBIL KEKENDORAN" },
  ja: { a: "カセットとチェーンライン", b: "フリーハブの爪とギア", c: "作動段階", s0: "ペダルを漕ぐ・爪がロック", s1: "惰性走行・爪がカチカチ", s2: "シフターがケーブルを引く", s3: "パンタグラフがケージを横移動", s4: "チェーンが次のスプロケットへ", s5: "テンションプーリーがたるみを取る" },
  fr: { a: "Cassette et ligne de chaîne", b: "Cliets du corps de roue libre", c: "Étape active", s0: "PÉDALAGE · CLIQUETS ENGAGÉS", s1: "ROUE LIBRE · CLIQUETS CLIQUETTENT", s2: "LA MANETTE TIRE LE CÂBLE", s3: "LE PARALLÉLOGRAMME DÉPLACE LA CHAPE", s4: "LA CHAÎNE MONTE SUR LE PIGNON", s5: "LE GALET TENDEUR REPREND LE MOU" },
};
function paintDer(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DERL[lg] || DERL.en, S = derState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 2, T.a, fs); frame(1, st <= 1, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    // side view of 8 sprockets as vertical bars of increasing radius, chain line on active one
    const teeth = [11, 13, 15, 17, 20, 23, 26, 30];
    const bx0 = x0 + 4, bw = (w * 0.5) / 8;
    const base = y1 - 4;
    teeth.forEach((n, i) => {
      const h = (n / 30) * (y1 - y0 - 14);
      const active = Math.abs(S.gear - i) < 0.5;
      g.fillStyle = active ? "#f59e0b" : "#94a3b8";
      g.fillRect(bx0 + i * bw + 1, base - h, bw - 2, h);
    });
    fit("small", bx0, y0 + 6, 30, fs2 - 2, false, "left", C.mute);
    fit("large", bx0 + w * 0.5 - 26, y0 + 6, 30, fs2 - 2, false, "left", C.mute);
    // rear view: derailleur cage under cassette, shifted laterally
    const cx = x0 + w * 0.76, top = y0 + 8;
    for (let i = 0; i < 8; i++) { const x = cx - 16 + i * 4; g.strokeStyle = Math.abs(S.gear - i) < 0.5 ? "#f59e0b" : "#94a3b8"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + 10 + i * 2.2); g.stroke(); }
    const dx = cx - 16 + S.gear * 4;
    g.strokeStyle = "#111827"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(dx, top + 22); g.lineTo(dx, top + 34); g.stroke();
    g.fillStyle = "#1f2937"; g.beginPath(); g.arc(dx, top + 24, 4, 0, TAU); g.fill(); g.beginPath(); g.arc(dx, top + 36, 4, 0, TAU); g.fill();
    g.strokeStyle = "#f97316"; g.lineWidth = 1.2 + 2 * S.cable; g.beginPath(); g.moveTo(cx + 22, top + 30); g.lineTo(dx + 6, top + 30); g.stroke();
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = x0 + w * 0.3, cy = (y0 + y1) / 2 + 2, R = Math.min(w * 0.24, (y1 - y0) * 0.4);
    g.save(); g.translate(cx, cy); g.rotate(tc * (S.coast ? 1.6 : 1.2));
    g.strokeStyle = "#64748b"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
    for (let k = 0; k < 24; k++) { const an = (k / 24) * TAU; g.strokeStyle = "#475569"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(Math.cos(an) * R * 0.82, Math.sin(an) * R * 0.82); g.lineTo(Math.cos(an) * R, Math.sin(an) * R); g.stroke(); }
    g.restore();
    g.save(); g.translate(cx, cy); g.rotate(tc * 1.2);
    for (let k = 0; k < 3; k++) { g.save(); g.rotate((k / 3) * TAU); g.fillStyle = S.coast ? "#fbbf24" : "#d4a24a"; g.beginPath(); g.moveTo(R * 0.45, -2); g.lineTo(R * 0.8, S.coast ? 1 : -4); g.lineTo(R * 0.8, 3); g.lineTo(R * 0.45, 3); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(0, 0, R * 0.4, 0, TAU); g.fill();
    g.restore();
    const tx = x0 + w * 0.6;
    fit(S.coast ? "coasting" : "drive", tx, cy - 10, w * 0.38, fs2, true, "left", S.coast ? "#fbbf24" : "#22c55e");
    fit("gear " + (Math.round(S.gear) + 1) + "/8", tx, cy + 4, w * 0.38, fs2, true, "left", C.ink);
    fit("cable " + Math.round(S.cable * 100) + "%", tx, cy + 18, w * 0.38, fs2 - 1, false, "left", "#f97316");
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintDer.cols = [0.38, 0.36, 0.26];
export const makeDerHud = () => makeHud("bicycleDerailleur", "der-hud", "🚲", "Hide / show diagram", paintDer);

// ═══════════════ v62 Transportation Batch 4: turbocharger & wastegate, dual-clutch transmission, Rzeppa CV joint ═══════════════

export const TB_T = 36, TB_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function tbState(tc) {
  const ph = stepIdx(TB_STEPS, tc), u = (tc - TB_STEPS[ph][0]) / 6;
  let speed = 0.2, exh = 0.5, air = 0.4, oil = 0.6, boost = 0.1, wg = 0;
  if (ph === 0) { speed = 0.2 + 0.15 * sm(u); exh = 0.5 + 0.3 * sm(u); air = 0.4; boost = 0.1; }
  else if (ph === 1) { speed = 0.35 + 0.3 * sm(u); exh = 0.8 + 0.2 * sm(u); air = 0.6; boost = 0.1 + 0.2 * sm(u); }
  else if (ph === 2) { speed = 0.65 + 0.2 * sm(u); exh = 1; air = 0.8; boost = 0.3 + 0.2 * sm(u); oil = 1; }
  else if (ph === 3) { speed = 0.85 + 0.15 * sm(u); exh = 1; air = 1; boost = 0.5 + 0.35 * sm(u); oil = 1; }
  else if (ph === 4) { speed = 1; exh = 1; air = 1; boost = 0.85 + 0.15 * sm(u); wg = 0.25 * sm(u); oil = 1; }
  else { speed = 1 - 0.1 * sm(u); exh = 1; air = 0.95; boost = 1 - 0.08 * Math.sin(u * TAU); wg = 0.25 + 0.75 * sm(u); oil = 1; }
  return { ph, u, speed, exh, air, oil, boost, wg };
}
export const DCT_T = 36, DCT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function dctState(tc) {
  const ph = stepIdx(DCT_STEPS, tc), u = (tc - DCT_STEPS[ph][0]) / 6;
  let k1 = 1, k2 = 0, gear = 1, selOdd = 1, selEven = 0, torque = 1;
  if (ph === 0) { k1 = 1; k2 = 0; gear = 1; selOdd = 1; selEven = 0; }
  else if (ph === 1) { k1 = 1; k2 = 0; gear = 1; selOdd = 1; selEven = sm(u); }
  else if (ph === 2) { k1 = 1 - sm(u); k2 = sm(u); gear = u < 0.5 ? 1 : 2; selOdd = 1; selEven = 1; torque = 1 - 0.15 * Math.sin(Math.PI * u); }
  else if (ph === 3) { k1 = 0; k2 = 1; gear = 2; selEven = 1; selOdd = -sm(u); }
  else if (ph === 4) { k2 = 1 - sm(u); k1 = sm(u); gear = u < 0.5 ? 2 : 3; selEven = 1; selOdd = -1; torque = 1 - 0.15 * Math.sin(Math.PI * u); }
  else { k1 = 1; k2 = 0; gear = 3; selOdd = -1; selEven = 1; }
  return { ph, u, k1, k2, gear, selOdd, selEven, torque };
}
export const CVJ_T = 36, CVJ_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function cvjState(tc) {
  const ph = stepIdx(CVJ_STEPS, tc), u = (tc - CVJ_STEPS[ph][0]) / 6;
  let angle = 0, speed = 1, plane = 0, boot = 0;
  if (ph === 0) { angle = 0; }
  else if (ph === 1) { angle = 0.42 * sm(u); }
  else if (ph === 2) { angle = 0.42; plane = sm(u); }
  else if (ph === 3) { angle = 0.42 - 0.84 * sm(u); plane = 1; }
  else if (ph === 4) { angle = -0.42 + 0.2 * Math.sin(u * TAU); plane = 1; speed = 1; }
  else { angle = -0.22 + 0.22 * sm(u); plane = 0.6; boot = 1; }
  return { ph, u, angle, speed, plane, boot };
}
const TBL = {
  en: { a: "Exhaust & Boost Flow", b: "Boost Pressure & Wastegate", c: "Active Stage", s0: "EXHAUST ENTERS TURBINE SCROLL", s1: "TURBINE WHEEL SPINS", s2: "SHAFT DRIVES COMPRESSOR", s3: "IMPELLER MAKES BOOST", s4: "BOOST PUSHES DIAPHRAGM", s5: "WASTEGATE BYPASSES EXHAUST" },
  "zh-TW": { a: "排氣與增壓氣流", b: "增壓壓力與洩壓閥", c: "運作階段", s0: "排氣進入渦輪蝸殼", s1: "渦輪葉輪旋轉", s2: "轉軸帶動壓縮機", s3: "壓縮葉輪產生增壓", s4: "增壓推動膜片", s5: "洩壓閥讓排氣旁通" },
  id: { a: "Aliran Knalpot & Boost", b: "Tekanan Boost & Wastegate", c: "Tahap Aktif", s0: "GAS BUANG MASUK RUMAH TURBIN", s1: "RODA TURBIN BERPUTAR", s2: "POROS MEMUTAR KOMPRESOR", s3: "IMPELER MEMBUAT BOOST", s4: "BOOST MENDORONG DIAFRAGMA", s5: "WASTEGATE MEM-BYPASS GAS BUANG" },
  ja: { a: "排気と過給の流れ", b: "過給圧とウェイストゲート", c: "作動段階", s0: "排気がタービンスクロールへ", s1: "タービンホイールが回転", s2: "シャフトがコンプレッサーを駆動", s3: "インペラーが過給圧を作る", s4: "過給圧がダイヤフラムを押す", s5: "ウェイストゲートが排気を逃がす" },
  fr: { a: "Flux d’échappement et suralimentation", b: "Pression de suralimentation et wastegate", c: "Étape active", s0: "L’ÉCHAPPEMENT ENTRE DANS LA VOLUTE", s1: "LA ROUE DE TURBINE TOURNE", s2: "L’ARBRE ENTRAÎNE LE COMPRESSEUR", s3: "LA ROUE COMPRESSEUR SURALIMENTE", s4: "LA PRESSION POUSSE LA MEMBRANE", s5: "LA WASTEGATE DÉRIVE L’ÉCHAPPEMENT" },
};
function paintTurbo(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TBL[lg] || TBL.en, S = tbState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st >= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2 + 2, R = Math.min(w * 0.17, (y1 - y0) * 0.4);
    const tx = x0 + w * 0.25, cx = x0 + w * 0.75;
    // turbine scroll
    g.strokeStyle = "#a16207"; g.lineWidth = 3; g.beginPath(); g.arc(tx, cy, R * 1.25, 0.4, TAU - 0.2); g.stroke();
    g.save(); g.translate(tx, cy); g.rotate(tc * 6 * S.speed);
    g.fillStyle = "#b9a37a"; g.beginPath(); g.arc(0, 0, R * 0.8, 0, TAU); g.fill();
    for (let k = 0; k < 9; k++) { g.save(); g.rotate((k / 9) * TAU); g.strokeStyle = "#78350f"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(R * 0.2, 0); g.quadraticCurveTo(R * 0.5, R * 0.2, R * 0.78, R * 0.1); g.stroke(); g.restore(); }
    g.restore();
    // compressor
    g.strokeStyle = "#94a3b8"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R * 1.25, 0.4, TAU - 0.2); g.stroke();
    g.save(); g.translate(cx, cy); g.rotate(tc * 6 * S.speed);
    g.fillStyle = "#e2e8f0"; g.beginPath(); g.arc(0, 0, R * 0.8, 0, TAU); g.fill();
    for (let k = 0; k < 6; k++) { g.save(); g.rotate((k / 6) * TAU); g.strokeStyle = "#475569"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(R * 0.15, 0); g.quadraticCurveTo(R * 0.5, -R * 0.2, R * 0.78, -R * 0.12); g.stroke(); g.restore(); }
    g.restore();
    // shaft
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.beginPath(); g.moveTo(tx + R * 0.8, cy); g.lineTo(cx - R * 0.8, cy); g.stroke();
    // flows
    g.fillStyle = "#f97316"; for (let k = 0; k < 3; k++) { const u = ((tc * 0.6 * S.exh + k / 3) % 1); g.beginPath(); g.arc(tx - R * 1.5 + u * R * 0.5, cy + R * 1.3 - u * R * 0.5, 2, 0, TAU); g.fill(); }
    g.fillStyle = "#38bdf8"; for (let k = 0; k < 3; k++) { const u = ((tc * 0.6 * S.air + k / 3) % 1); g.beginPath(); g.arc(cx + R * 1.1 + u * R * 0.5, cy - R * 1.0 - u * R * 0.4, 2, 0, TAU); g.fill(); }
    fit("turbine", tx - 16, y1 - 2, 36, fs2 - 1.5, false, "left", "#f97316");
    fit("compressor", cx - 22, y1 - 2, 46, fs2 - 1.5, false, "left", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 6, gw = w - 40, gy0 = y0 + 4, gy1 = y1 - 6;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy0); g.lineTo(gx, gy1); g.lineTo(gx + gw, gy1); g.stroke();
    const X = (t) => gx + (t / 36) * gw;
    [["boost", "#38bdf8"], ["wg", "#f43f5e"]].forEach(([k, col]) => {
      g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i <= 72; i++) { const t = (i / 72) * 35.999; const s = tbState(t); const v = k === "boost" ? s.boost : s.wg; const y = gy1 - v * (gy1 - gy0); i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
      g.stroke();
    });
    g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(tc), gy0); g.lineTo(X(tc), gy1); g.stroke();
    fit("boost " + Math.round(S.boost * 100) + "%", gx + gw + 3, gy0 + 8, 38, fs2 - 1.5, true, "left", "#38bdf8");
    fit("wg " + Math.round(S.wg * 100) + "%", gx + gw + 3, gy0 + 22, 38, fs2 - 1.5, true, "left", "#f43f5e");
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintTurbo.cols = [0.38, 0.36, 0.26];
export const makeTurboHud = () => makeHud("turbochargerWastegate", "turbo-hud", "🚲", "Hide / show diagram", paintTurbo);
const DCTL = {
  en: { a: "Clutch K1 / K2 & Power Path", b: "Gear & Pre-selection", c: "Active Stage", s0: "K1 DRIVES 1ST (ODD SHAFT)", s1: "2ND PRE-SELECTED (EVEN SHAFT)", s2: "K1 → K2: SHIFT TO 2ND", s3: "3RD PRE-SELECTED (ODD SHAFT)", s4: "K2 → K1: SHIFT TO 3RD", s5: "OUTPUT SHAFTS → DIFFERENTIAL" },
  "zh-TW": { a: "離合器 K1／K2 與動力路徑", b: "檔位與預選", c: "運作階段", s0: "K1 驅動 1 檔（奇數軸）", s1: "預選 2 檔（偶數軸）", s2: "K1→K2：換入 2 檔", s3: "預選 3 檔（奇數軸）", s4: "K2→K1：換入 3 檔", s5: "輸出軸→差速器" },
  id: { a: "Kopling K1 / K2 & Jalur Daya", b: "Gigi & Pra-pemilihan", c: "Tahap Aktif", s0: "K1 MENGGERAKKAN GIGI 1", s1: "GIGI 2 DIPILIH DULU", s2: "K1 → K2: PINDAH KE GIGI 2", s3: "GIGI 3 DIPILIH DULU", s4: "K2 → K1: PINDAH KE GIGI 3", s5: "POROS OUTPUT → DIFERENSIAL" },
  ja: { a: "クラッチK1／K2と動力経路", b: "ギアと事前選択", c: "作動段階", s0: "K1が1速を駆動（奇数軸）", s1: "2速を事前選択（偶数軸）", s2: "K1→K2：2速へ変速", s3: "3速を事前選択（奇数軸）", s4: "K2→K1：3速へ変速", s5: "出力軸→デファレンシャル" },
  fr: { a: "Embrayages K1 / K2 et chemin de puissance", b: "Rapport et présélection", c: "Étape active", s0: "K1 ENTRAÎNE LA 1re (ARBRE IMPAIR)", s1: "2e PRÉSÉLECTIONNÉE (ARBRE PAIR)", s2: "K1 → K2 : PASSAGE EN 2e", s3: "3e PRÉSÉLECTIONNÉE (ARBRE IMPAIR)", s4: "K2 → K1 : PASSAGE EN 3e", s5: "ARBRES DE SORTIE → DIFFÉRENTIEL" },
};
function paintDct(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DCTL[lg] || DCTL.en, S = dctState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, true, T.a, fs); frame(1, st === 1 || st === 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2;
    // engine -> two clutches -> two shafts -> output
    const ex = x0 + 8;
    g.fillStyle = "#64748b"; g.fillRect(ex, cy - 14, 8, 28);
    fit("engine", ex - 2, y1 - 2, 34, fs2 - 2, false, "left", C.mute);
    const kx = x0 + w * 0.3;
    [["K1", S.k1, cy - 13, "#60a5fa"], ["K2", S.k2, cy + 13, "#f59e0b"]].forEach(([nm, v, y, col]) => {
      g.strokeStyle = col; g.lineWidth = 1.5; g.strokeRect(kx, y - 8, 26, 16);
      g.fillStyle = col; g.globalAlpha = 0.25 + 0.7 * v; g.fillRect(kx + 2 + (1 - v) * 3, y - 6, 22 - (1 - v) * 6, 12); g.globalAlpha = 1;
      fit(nm, kx + 7, y + 3, 16, fs2 - 1, true, "left", "#0f172a");
      g.strokeStyle = v > 0.5 ? col : C.grid; g.lineWidth = v > 0.5 ? 3 : 1.2;
      g.beginPath(); g.moveTo(ex + 8, cy); g.lineTo(kx, y); g.stroke();
      g.beginPath(); g.moveTo(kx + 26, y); g.lineTo(x0 + w * 0.62, y); g.stroke();
    });
    // gears on shafts
    const gx = x0 + w * 0.64;
    [1, 2, 3].forEach((n, i) => {
      const y = cy - 18 + i * 18;
      const on = Math.round(S.gear) === n;
      g.fillStyle = on ? "#22c55e" : "#94a3b8"; g.fillRect(gx + i * 12, y - 5, 9, 10);
      fit(String(n), gx + i * 12 + 2, y + 3, 8, fs2 - 2, true, "left", "#0f172a");
    });
    g.strokeStyle = "#a855f7"; g.lineWidth = 2; g.beginPath(); g.moveTo(gx + 40, cy); g.lineTo(x0 + w - 12, cy); g.stroke();
    g.strokeStyle = "#a855f7"; g.beginPath(); g.arc(x0 + w - 8, cy, 6, 0, TAU); g.stroke();
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const labels = ["1st", "2nd", "3rd", "4th", "5th", "6th"];
    const bw = (w - 8) / 6;
    labels.forEach((nm, i) => {
      const n = i + 1, x = x0 + 4 + i * bw;
      const active = Math.round(S.gear) === n;
      const pre = (st === 1 && n === 2) || (st === 3 && n === 3) || (st >= 4 && n === 3 && !active) || (st === 5 && n === 4);
      g.fillStyle = active ? "#22c55e" : pre ? "#fbbf24" : (n % 2 ? "#93c5fd" : "#fcd34d");
      g.fillRect(x + 2, y0 + 10, bw - 4, (y1 - y0) * 0.45);
      fit(nm, x + 2, y1 - 8, bw - 2, fs2 - 1.5, active, "left", C.ink);
    });
    fit("K1 " + Math.round(S.k1 * 100) + "%   K2 " + Math.round(S.k2 * 100) + "%", x0 + 4, y1 - 0, w - 8, fs2 - 1, false, "left", C.mute);
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintDct.cols = [0.4, 0.34, 0.26];
export const makeDctHud = () => makeHud("dualClutchDct", "dct-hud", "🚲", "Hide / show diagram", paintDct);
const CVJL = {
  en: { a: "Joint Angle & Ball Plane", b: "Input vs Output Speed", c: "Active Stage", s0: "STRAIGHT AHEAD · IN LINE", s1: "STEERING ARTICULATES JOINT", s2: "BALLS IN BISECTING PLANE", s3: "SUSPENSION CHANGES ANGLE", s4: "OUTPUT SPEED = INPUT SPEED", s5: "BOOT FLEXES, GREASE SEALED" },
  "zh-TW": { a: "接頭角度與鋼珠平面", b: "輸入與輸出轉速", c: "運作階段", s0: "直線行駛・兩軸同線", s1: "轉向使接頭彎折", s2: "鋼珠位於等分平面", s3: "懸吊行程改變角度", s4: "輸出轉速＝輸入轉速", s5: "防塵套彎曲、潤滑脂密封" },
  id: { a: "Sudut Joint & Bidang Bola", b: "Kecepatan Input vs Output", c: "Tahap Aktif", s0: "LURUS · SEJAJAR", s1: "KEMUDI MEMBENGKOKKAN JOINT", s2: "BOLA DI BIDANG BAGI", s3: "SUSPENSI MENGUBAH SUDUT", s4: "KECEPATAN OUTPUT = INPUT", s5: "BOOT MELENTUR, GEMUK TERTUTUP" },
  ja: { a: "ジョイント角とボールの平面", b: "入力と出力の回転数", c: "作動段階", s0: "直進・一直線", s1: "操舵でジョイントが曲がる", s2: "ボールは二等分面上", s3: "サスペンションで角度変化", s4: "出力回転数＝入力回転数", s5: "ブーツが曲がりグリスを保持" },
  fr: { a: "Angle du joint et plan des billes", b: "Vitesse entrée / sortie", c: "Étape active", s0: "EN LIGNE DROITE · ALIGNÉ", s1: "LE BRAQUAGE ARTICULE LE JOINT", s2: "BILLES DANS LE PLAN BISECTEUR", s3: "LA SUSPENSION CHANGE L’ANGLE", s4: "VITESSE SORTIE = ENTRÉE", s5: "LE SOUFFLET PLIE, GRAISSE RETENUE" },
};
function paintCvj(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CVJL[lg] || CVJL.en, S = cvjState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st >= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = x0 + w * 0.48, cy = (y0 + y1) / 2 + 2, L = w * 0.4;
    const beta = S.angle;
    // input shaft
    g.strokeStyle = "#94a3b8"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - L, cy); g.lineTo(cx - 8, cy); g.stroke();
    // output stub
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 8 * Math.cos(beta), cy + 8 * Math.sin(beta)); g.lineTo(cx + L * Math.cos(beta), cy + L * Math.sin(beta)); g.stroke();
    // bell
    g.strokeStyle = "#64748b"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 16, 0, TAU); g.stroke();
    // bisecting plane
    const pb = beta / 2 + Math.PI / 2;
    g.strokeStyle = S.plane > 0.2 ? "#22d3ee" : "#64748b"; g.lineWidth = 1.5; g.setLineDash([3, 2]);
    g.beginPath(); g.moveTo(cx - Math.cos(pb) * 22, cy - Math.sin(pb) * 22); g.lineTo(cx + Math.cos(pb) * 22, cy + Math.sin(pb) * 22); g.stroke(); g.setLineDash([]);
    // balls on the plane
    [-1, 1].forEach((s) => { g.fillStyle = "#f8fafc"; g.strokeStyle = "#334155"; g.lineWidth = 1; g.beginPath(); g.arc(cx + s * Math.cos(pb) * 12, cy + s * Math.sin(pb) * 12, 3.5, 0, TAU); g.fill(); g.stroke(); });
    fit(Math.round(Math.abs(beta) * 180 / Math.PI) + "°", cx - 8, y0 + 8, 30, fs2, true, "left", "#f59e0b");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 8, gw = w - 14, gy0 = y0 + 6, gy1 = y1 - 14, mid = (gy0 + gy1) / 2;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, mid); g.lineTo(gx + gw, mid); g.stroke();
    // CV: output speed ripple is zero; a Hooke joint would ripple — show both
    g.strokeStyle = "#22c55e"; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, mid - (gy1 - gy0) * 0.28); g.lineTo(gx + gw, mid - (gy1 - gy0) * 0.28); g.stroke();
    g.strokeStyle = "#f43f5e"; g.lineWidth = 1.4; g.setLineDash([3, 2]); g.beginPath();
    const amp = Math.abs(S.angle);
    for (let i = 0; i <= 60; i++) { const u = i / 60; const y = mid + (gy1 - gy0) * 0.25 + Math.sin(u * TAU * 2 + tc) * (gy1 - gy0) * 0.18 * amp / 0.42; i ? g.lineTo(gx + u * gw, y) : g.moveTo(gx + u * gw, y); }
    g.stroke(); g.setLineDash([]);
    fit("CV joint", gx, gy1 + 9, 40, fs2 - 1.5, true, "left", "#22c55e");
    fit("Hooke joint", gx + gw * 0.5, gy1 + 9, 50, fs2 - 1.5, false, "left", "#f43f5e");
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCvj.cols = [0.38, 0.36, 0.26];
export const makeCvjHud = () => makeHud("cvConstantVelocityJoint", "cvj-hud", "🚲", "Hide / show diagram", paintCvj);

// ═══════════════ v63 Transportation Batch 5: high-speed pantograph, bogie & fail-safe air brake, turnout point machine ═══════════════

export const PG_T = 36, PG_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function pgState(tc) {
  const ph = stepIdx(PG_STEPS, tc), u = (tc - PG_STEPS[ph][0]) / 6;
  let lift = 0, press = 0, wire = 0, cur = 0;
  if (ph === 0) { lift = 0; }
  else if (ph === 1) { lift = 0.55 * sm(u); }
  else if (ph === 2) { lift = 0.55 + 0.3 * sm(u); }
  else if (ph === 3) { lift = 0.85 + 0.15 * sm(u); press = sm(u); }
  else if (ph === 4) { const w = Math.sin(u * TAU); wire = 0.012 * w; lift = 1 + 0.025 * w; press = 0.75 + 0.2 * Math.sin(u * TAU + 1); }
  else { lift = 1; press = 0.8; cur = sm(Math.min(1, u * 2)); }
  const alpha = lerp(0.25, 0.98, lift);
  return { ph, u, lift, press, wire, cur, alpha, tilt: 0 };
}
export const BG_T = 36, BG_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function bgState(tc) {
  const ph = stepIdx(BG_STEPS, tc), u = (tc - BG_STEPS[ph][0]) / 6;
  let speed = 1, pipe = 1, res = 1, cyl = 0, brk = 0, emerg = 0;
  if (ph === 0) { speed = 1; }
  else if (ph === 1) { pipe = 1 - 0.3 * sm(u); speed = 1; }
  else if (ph === 2) { pipe = 0.7; cyl = 0.6 * sm(u); brk = 0.6 * sm(u); speed = 1 - 0.2 * sm(u); }
  else if (ph === 3) { pipe = 0.7; cyl = 0.6 + 0.1 * sm(u); brk = 0.6 + 0.1 * sm(u); speed = 0.8 - 0.35 * sm(u); }
  else if (ph === 4) { pipe = 0.7 - 0.7 * sm(Math.min(1, u * 2)); cyl = 0.7 + 0.3 * sm(u); brk = 1; emerg = 1; speed = 0.45 * (1 - sm(u)); }
  else { pipe = sm(u); cyl = 1 - sm(u); brk = 1 - sm(u); speed = 0.1 + 0.6 * sm(u); res = 0.8 + 0.2 * sm(u); }
  return { ph, u, speed, pipe, res, cyl, brk, emerg };
}
export const PT_T = 36, PT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function ptState(tc) {
  const ph = stepIdx(PT_STEPS, tc), u = (tc - PT_STEPS[ph][0]) / 6;
  let pos = -1, motor = 0, unlock = 0, detect = 1;
  if (ph === 0) { pos = -1; }
  else if (ph === 1) { motor = 0.3 * sm(u); unlock = sm(u); detect = 1 - sm(u); }
  else if (ph === 2) { motor = 0.3 + u * 3; unlock = 1; pos = -1 + 2 * sm(u); detect = 0; }
  else if (ph === 3) { motor = 3.3 + 0.3 * (1 - u); unlock = 1; pos = 1; detect = 0; }
  else if (ph === 4) { motor = 3.6; unlock = 1 - sm(u); pos = 1; detect = 0.3 * sm(u); }
  else { motor = 3.6; pos = 1; detect = 1; }
  return { ph, u, pos, motor, unlock, detect };
}
const PGL = {
  en: { a: "Pantograph Lift & Head Height", b: "Contact Force & Current", c: "Active Stage", s0: "LOWERED & LATCHED", s1: "AIR BELLOWS LIFTS ARM", s2: "PARALLEL ROD KEEPS HEAD LEVEL", s3: "CARBON STRIPS TOUCH WIRE", s4: "HEAD SPRINGS TRACK WIRE", s5: "CURRENT VIA BRAIDED SHUNTS" },
  "zh-TW": { a: "集電弓升降與弓頭高度", b: "接觸壓力與電流", c: "運作階段", s0: "降下並鎖定", s1: "空氣彈簧升起下臂", s2: "平行桿保持弓頭水平", s3: "碳滑板接觸電車線", s4: "弓頭彈簧跟隨線高", s5: "電流經編織分流線" },
  id: { a: "Angkat Pantograf & Tinggi Kepala", b: "Gaya Kontak & Arus", c: "Tahap Aktif", s0: "DITURUNKAN & DIKUNCI", s1: "BELLOW UDARA MENGANGKAT LENGAN", s2: "BATANG PARALEL MENJAGA KEPALA RATA", s3: "PELAT KARBON MENYENTUH KAWAT", s4: "PEGAS KEPALA MENGIKUTI KAWAT", s5: "ARUS LEWAT KAWAT ANYAM" },
  ja: { a: "パンタグラフの上昇と舟体の高さ", b: "接触圧力と電流", c: "作動段階", s0: "下降してロック", s1: "空気ばねが下枠を上げる", s2: "平行リンクが舟体を水平に保つ", s3: "すり板がトロリ線に接触", s4: "舟支えばねが線の高さに追従", s5: "編み導線を電流が流れる" },
  fr: { a: "Levée du pantographe et hauteur de l’archet", b: "Force de contact et courant", c: "Étape active", s0: "ABAISSÉ ET VERROUILLÉ", s1: "LE SOUFFLET SOULÈVE LE BRAS", s2: "LA BIELLE PARALLÈLE GARDE L’ARCHET HORIZONTAL", s3: "LES BANDES CARBONE TOUCHENT LE FIL", s4: "LES RESSORTS SUIVENT LE FIL", s5: "COURANT PAR LES SHUNTS TRESSÉS" },
};
function paintPanto(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PGL[lg] || PGL.en, S = pgState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st >= 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const baseY = y1 - 6, topY = y0 + 8, px = x0 + w * 0.42;
    // wire
    g.strokeStyle = "#c87533"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, topY + 2); g.lineTo(x0 + w, topY + 2); g.stroke();
    // roof
    g.strokeStyle = C.mute; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, baseY); g.lineTo(x0 + w, baseY); g.stroke();
    const al = S.alpha, Ll = (baseY - topY - 8) / (2 * Math.sin(0.98));
    const ax = px - Ll * 0.0, ay = baseY - 8;
    const bx = ax + Ll * Math.cos(al), by = ay - Ll * Math.sin(al);
    const be = Math.PI - al; const cx = bx + Ll * Math.cos(be), cy = by - Ll * Math.sin(be);
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    g.strokeStyle = "#94a3b8"; g.beginPath(); g.moveTo(bx, by); g.lineTo(cx, cy); g.stroke();
    g.strokeStyle = "#fbbf24"; g.lineWidth = 1.2; g.setLineDash([3, 2]); g.beginPath(); g.moveTo(ax - 8, ay + 4); g.lineTo(ax - 8 + Ll * Math.cos(al), ay + 4 - Ll * Math.sin(al)); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#2b2b2e"; g.fillRect(cx - 10, cy - 5, 20, 4);
    g.fillStyle = "#64748b"; [[-16, 0], [16, 0]].forEach(([dx]) => g.fillRect(ax + dx - 3, baseY - 8, 6, 8));
    fit("head " + Math.round(S.lift * 100) + "%", x0 + w - 58, y1 - 2, 56, fs2 - 1.5, true, "left", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 6, gw = w - 44, gy0 = y0 + 4, gy1 = y1 - 6;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy0); g.lineTo(gx, gy1); g.lineTo(gx + gw, gy1); g.stroke();
    const X = (t) => gx + (t / 36) * gw;
    [["press", "#f43f5e"], ["cur", "#fbbf24"]].forEach(([k, col]) => {
      g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i <= 72; i++) { const t = (i / 72) * 35.999; const s = pgState(t); const v = s[k]; const y = gy1 - v * (gy1 - gy0); i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
      g.stroke();
    });
    g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(tc), gy0); g.lineTo(X(tc), gy1); g.stroke();
    fit("F " + Math.round(S.press * 70) + " N", gx + gw + 3, gy0 + 8, 42, fs2 - 1.5, true, "left", "#f43f5e");
    fit("I " + Math.round(S.cur * 100) + "%", gx + gw + 3, gy0 + 22, 42, fs2 - 1.5, true, "left", "#fbbf24");
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintPanto.cols = [0.38, 0.36, 0.26];
export const makePantoHud = () => makeHud("highSpeedPantograph", "panto-hud", "🚲", "Hide / show diagram", paintPanto);
const BGL = {
  en: { a: "Bogie, Wheels & Brake Discs", b: "Brake-Pipe & Cylinder Pressure", c: "Active Stage", s0: "RUNNING: PIPE CHARGED", s1: "BRAKE-PIPE PRESSURE DROPS", s2: "VALVE SENDS RESERVOIR AIR", s3: "CYLINDER PRESSES CALIPERS", s4: "PIPE BREAK: EMERGENCY BRAKE", s5: "PIPE RECHARGED: RELEASE" },
  "zh-TW": { a: "轉向架、車輪與煞車碟", b: "煞車管與煞車缸壓力", c: "運作階段", s0: "行駛中：煞車管充氣", s1: "煞車管壓力下降", s2: "分配閥送出副風缸空氣", s3: "煞車缸壓緊卡鉗", s4: "管路斷裂：緊急煞車", s5: "煞車管再充氣：緩解" },
  id: { a: "Bogie, Roda & Cakram Rem", b: "Tekanan Pipa Rem & Silinder", c: "Tahap Aktif", s0: "BERJALAN: PIPA TERISI", s1: "TEKANAN PIPA REM TURUN", s2: "KATUP MENGIRIM UDARA RESERVOIR", s3: "SILINDER MENEKAN KALIPER", s4: "PIPA PUTUS: REM DARURAT", s5: "PIPA DIISI ULANG: LEPAS" },
  ja: { a: "台車・車輪とブレーキディスク", b: "ブレーキ管とブレーキシリンダの圧力", c: "作動段階", s0: "走行中：ブレーキ管は充気", s1: "ブレーキ管の圧力が下がる", s2: "制御弁が補助空気だめの空気を送る", s3: "シリンダがキャリパを押す", s4: "管の破断：非常ブレーキ", s5: "再充気：ブレーキ緩め" },
  fr: { a: "Bogie, roues et disques de frein", b: "Pression de conduite et de cylindre", c: "Étape active", s0: "EN MARCHE : CONDUITE REMPLIE", s1: "LA PRESSION DE CONDUITE BAISSE", s2: "LE DISTRIBUTEUR ENVOIE L’AIR DU RÉSERVOIR", s3: "LE CYLINDRE SERRE LES ÉTRIERS", s4: "RUPTURE : FREINAGE D’URGENCE", s5: "CONDUITE REMPLIE : DESSERRAGE" },
};
function paintBogie(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = BGL[lg] || BGL.en, S = bgState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 3, T.a, fs); frame(1, st === 1 || st === 2 || st >= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const railY = y1 - 6, R = Math.min(w * 0.11, (railY - y0) * 0.3);
    g.strokeStyle = "#8d949b"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, railY); g.lineTo(x0 + w, railY); g.stroke();
    const wx = [x0 + w * 0.27, x0 + w * 0.73], wy = railY - R;
    wx.forEach((x) => {
      g.save(); g.translate(x, wy); g.rotate(tc * 3 * S.speed);
      g.fillStyle = "#9aa1a8"; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.strokeStyle = "#475569"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-R * 0.8, 0); g.lineTo(R * 0.8, 0); g.moveTo(0, -R * 0.8); g.lineTo(0, R * 0.8); g.stroke();
      g.fillStyle = S.brk > 0.05 ? "#ef4444" : "#cbd5e1"; g.beginPath(); g.arc(0, 0, R * 0.55, 0, TAU); g.fill();
      g.restore();
      // caliper
      g.fillStyle = "#b23a2e"; g.fillRect(x - 4, wy - R * 0.75 - 5, 8, 6 + 3 * S.brk);
    });
    // frame & bolster
    g.fillStyle = "#3b4a5a"; g.fillRect(wx[0] - R, wy - R - 12, wx[1] - wx[0] + 2 * R, 5);
    g.fillStyle = "#1f2429"; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(x0 + w * 0.5 + s * w * 0.0, wy - R - 16, 9, 4, 0, 0, TAU); g.fill(); });
    g.fillStyle = "#64748b"; g.fillRect(x0 + w * 0.5 - w * 0.2, y0 + 2, w * 0.4, 4);
    fit("v " + Math.round(S.speed * 100) + "%", x0 + 2, y0 + 10, 44, fs2 - 1.5, true, "left", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 6, gw = w - 46, gy0 = y0 + 4, gy1 = y1 - 6;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy0); g.lineTo(gx, gy1); g.lineTo(gx + gw, gy1); g.stroke();
    const X = (t) => gx + (t / 36) * gw;
    [["pipe", "#38bdf8"], ["cyl", "#f43f5e"]].forEach(([k, col]) => {
      g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i <= 72; i++) { const t = (i / 72) * 35.999; const s = bgState(t); const v = s[k]; const y = gy1 - v * (gy1 - gy0); i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
      g.stroke();
    });
    g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(tc), gy0); g.lineTo(X(tc), gy1); g.stroke();
    fit("pipe " + (S.pipe * 5).toFixed(1), gx + gw + 3, gy0 + 8, 44, fs2 - 1.5, true, "left", "#38bdf8");
    fit("cyl " + (S.cyl * 3.8).toFixed(1), gx + gw + 3, gy0 + 22, 44, fs2 - 1.5, true, "left", "#f43f5e");
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintBogie.cols = [0.38, 0.36, 0.26];
export const makeBogieHud = () => makeHud("trainBogieAirBrake", "bogie-hud", "🚲", "Hide / show diagram", paintBogie);
const PTL = {
  en: { a: "Switch Blades: Normal ↔ Diverging", b: "Motor, Lock & Detection", c: "Active Stage", s0: "NORMAL: BLADE LOCKED", s1: "MOTOR STARTS, LOCK RELEASES", s2: "THROW BAR MOVES BLADES", s3: "OTHER BLADE CLOSES", s4: "CLAMP LOCK HOLDS BLADE", s5: "DETECTION CONFIRMS ROUTE" },
  "zh-TW": { a: "尖軌：定位↔反位", b: "馬達、鎖閉與表示", c: "運作階段", s0: "定位：尖軌鎖閉", s1: "馬達啟動，解鎖", s2: "動作桿移動尖軌", s3: "另一尖軌密貼", s4: "鎖閉裝置固定尖軌", s5: "表示桿確認進路" },
  id: { a: "Lidah Wesel: Lurus ↔ Belok", b: "Motor, Kunci & Deteksi", c: "Tahap Aktif", s0: "LURUS: LIDAH TERKUNCI", s1: "MOTOR MULAI, KUNCI LEPAS", s2: "BATANG PENGGERAK MEMINDAH LIDAH", s3: "LIDAH LAIN MENUTUP", s4: "KUNCI MENAHAN LIDAH", s5: "BATANG DETEKSI KONFIRMASI" },
  ja: { a: "トングレール：定位↔反位", b: "モーター・鎖錠・表示", c: "作動段階", s0: "定位：トングレール鎖錠", s1: "モーター始動、鎖錠解除", s2: "転換ロッドがトングレールを動かす", s3: "反対側のトングレールが密着", s4: "鎖錠装置が固定", s5: "表示桿が進路を確認" },
  fr: { a: "Aiguilles : voie directe ↔ déviée", b: "Moteur, verrou et contrôle", c: "Étape active", s0: "DIRECTE : AIGUILLE VERROUILLÉE", s1: "MOTEUR DÉMARRE, DÉVERROUILLAGE", s2: "LA TRINGLE DÉPLACE LES AIGUILLES", s3: "L’AUTRE AIGUILLE SE FERME", s4: "LE VERROU BLOQUE L’AIGUILLE", s5: "LES TRINGLES CONFIRMENT LA VOIE" },
};
function paintPoint(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = PTL[lg] || PTL.en, S = ptState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st === 0 || st === 2 || st === 3, T.a, fs); frame(1, st === 1 || st >= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const yA = y0 + (y1 - y0) * 0.32, yB = y0 + (y1 - y0) * 0.68, gap = (yB - yA);
    // stock rails
    g.strokeStyle = "#8d949b"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x0, yA); g.lineTo(x0 + w, yA); g.stroke();
    g.beginPath(); g.moveTo(x0, yB); g.lineTo(x0 + w, yB); g.stroke();
    // switch blades: heel at right, toe at left; pos -1 → upper blade closed (toe touches upper rail)
    const off = (S.pos + 1) / 2; // 0 normal, 1 diverging
    g.strokeStyle = "#e2e8f0"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x0 + w, yA + 4); g.lineTo(x0 + w * 0.12, yA + 4 + off * gap * 0.22); g.stroke();
    g.beginPath(); g.moveTo(x0 + w, yB - 4); g.lineTo(x0 + w * 0.12, yB - 4 - (1 - off) * gap * 0.22); g.stroke();
    // stretcher bar
    g.strokeStyle = "#fbbf24"; g.lineWidth = 2; const sx = x0 + w * 0.3; g.beginPath(); g.moveTo(sx, yA + 5 + off * gap * 0.17); g.lineTo(sx, yB - 5 - (1 - off) * gap * 0.17); g.stroke();
    fit(S.pos < 0 ? "normal" : S.pos > 0.99 ? "diverging" : "moving", x0 + 2, y1 - 1, 60, fs2 - 1.5, true, "left", "#a3e635");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const rows = [["motor", Math.min(1, Math.abs(S.motor) > 0 && st >= 1 && st <= 3 ? 1 : 0), "#38bdf8"], ["unlock", S.unlock, "#f43f5e"], ["detect", S.detect, "#a3e635"]];
    rows.forEach(([nm, v, col], i) => {
      const y = y0 + 8 + i * ((y1 - y0 - 10) / 3);
      fit(nm, x0 + 2, y + 4, 40, fs2 - 1.5, false, "left", col);
      g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(x0 + 44, y - 3, w - 50, 7);
      g.fillStyle = col; g.fillRect(x0 + 44, y - 3, (w - 50) * Math.max(0, Math.min(1, v)), 7);
    });
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintPoint.cols = [0.38, 0.36, 0.26];
export const makePointHud = () => makeHud("railwayPointMachine", "point-hud", "🚲", "Hide / show diagram", paintPoint);

// ═══════════════ v64 Transportation Batch 6: high-bypass turbofan, helicopter swashplate, controllable-pitch propeller ═══════════════

export const TFJ_T = 36, TFJ_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function tfjState(tc) {
  const ph = stepIdx(TFJ_STEPS, tc), u = (tc - TFJ_STEPS[ph][0]) / 6;
  let n1 = 0.25, n2 = 0.3, fuel = 0.35, air = 0.4, bpr = 0;
  if (ph === 0) { n1 = 0.25 + 0.1 * u; n2 = 0.3 + 0.1 * u; fuel = 0.35; air = 0.45; }
  else if (ph === 1) { n1 = 0.35 + 0.15 * sm(u); n2 = 0.4 + 0.15 * sm(u); fuel = 0.4; air = 0.6; }
  else if (ph === 2) { n1 = 0.5 + 0.15 * sm(u); n2 = 0.55 + 0.2 * sm(u); fuel = 0.45; air = 0.7; }
  else if (ph === 3) { n1 = 0.65 + 0.1 * sm(u); n2 = 0.75 + 0.1 * sm(u); fuel = 0.45 + 0.55 * sm(u); air = 0.8; }
  else if (ph === 4) { n1 = 0.75 + 0.15 * sm(u); n2 = 0.85 + 0.1 * sm(u); fuel = 1; air = 0.9; }
  else { n1 = 0.9 + 0.1 * sm(u); n2 = 0.95 + 0.05 * sm(u); fuel = 1; air = 1; }
  bpr = 0.75 + 0.1 * n1;
  return { ph, u, n1, n2, fuel, air, bpr, thrust: air * (0.3 + 0.7 * n1) };
}
export const HELI_T = 36, HELI_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function heliState(tc) {
  const ph = stepIdx(HELI_STEPS, tc), u = (tc - HELI_STEPS[ph][0]) / 6;
  let coll = 0.15, cyc = 0, tilt = 0, flap = 0;
  if (ph === 0) { coll = 0.15; }
  else if (ph === 1) { coll = 0.15 + 0.7 * sm(u); }
  else if (ph === 2) { coll = 0.85; }
  else if (ph === 3) { coll = 0.85; cyc = sm(u); tilt = sm(u); }
  else if (ph === 4) { coll = 0.85; cyc = 1; tilt = 1; flap = sm(u); }
  else { coll = 0.8; cyc = 1; tilt = 1; flap = 1; }
  return { ph, u, coll, cyc, tilt, flap, lift: 0.2 + 0.8 * coll };
}
export const CPP_T = 36, CPP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function cppState(tc) {
  const ph = stepIdx(CPP_STEPS, tc), u = (tc - CPP_STEPS[ph][0]) / 6;
  let pitch = 1, oil = 0, rpm = 1;
  if (ph === 0) { pitch = 1; }
  else if (ph === 1) { pitch = 1; oil = sm(Math.min(1, u * 2)); }
  else if (ph === 2) { oil = 1; pitch = 1 - 0.5 * sm(u); }
  else if (ph === 3) { oil = 1 - 0.5 * sm(u); pitch = 0.5 - 0.5 * sm(u); }
  else if (ph === 4) { oil = 0.5; pitch = -sm(u); }
  else { oil = 0.5 * (1 - sm(u)); pitch = -1 + 2 * sm(u); }
  return { ph, u, pitch, oil, rpm, thrust: pitch };
}
const TFJL = {
  en: { a: "Airflow Through Fan & Core", b: "Spool Speeds & Thrust", c: "Active Stage", s0: "AIR DRAWN IN", s1: "FAN SPLITS THE FLOW", s2: "COMPRESSORS SQUEEZE AIR", s3: "FUEL BURNS", s4: "TURBINES DRIVE SPOOLS", s5: "BYPASS + CORE THRUST" },
  "zh-TW": { a: "氣流通過風扇與核心", b: "轉軸轉速與推力", c: "運作階段", s0: "吸入空氣", s1: "風扇分流", s2: "壓縮機壓縮空氣", s3: "燃油燃燒", s4: "渦輪驅動轉軸", s5: "旁通＋核心推力" },
  id: { a: "Aliran Udara Lewat Kipas & Inti", b: "Kecepatan Spul & Daya Dorong", c: "Tahap Aktif", s0: "UDARA DIHISAP", s1: "KIPAS MEMBAGI ALIRAN", s2: "KOMPRESOR MEMAMPATKAN UDARA", s3: "BAHAN BAKAR TERBAKAR", s4: "TURBIN MEMUTAR SPUL", s5: "DORONGAN BYPASS + INTI" },
  ja: { a: "ファンとコアを通る空気の流れ", b: "スプール回転数と推力", c: "動作段階", s0: "空気を吸い込む", s1: "ファンが流れを分ける", s2: "圧縮機が空気を圧縮", s3: "燃料が燃焼", s4: "タービンがスプールを駆動", s5: "バイパス＋コア推力" },
  fr: { a: "Flux d’air par la soufflante et le cœur", b: "Régimes des arbres et poussée", c: "Étape active", s0: "ASPIRATION DE L’AIR", s1: "LA SOUFFLANTE DIVISE LE FLUX", s2: "LES COMPRESSEURS COMPRIMENT", s3: "COMBUSTION DU CARBURANT", s4: "LES TURBINES ENTRAÎNENT LES ARBRES", s5: "POUSSÉE FLUX FROID + CŒUR" },
};
function paintTfj(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TFJL[lg] || TFJL.en, S = tfjState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 2, T.a, fs); frame(1, st >= 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2, R = (y1 - y0) / 2 - 4, rc = R * 0.48;
    const xa = x0 + 4, xb = x0 + w - 4;
    // nacelle outline
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(xa + 6, cy - R); g.lineTo(xb - 14, cy - R * 0.86); g.stroke();
    g.beginPath(); g.moveTo(xa + 6, cy + R); g.lineTo(xb - 14, cy + R * 0.86); g.stroke();
    g.beginPath(); g.ellipse(xa + 6, cy, 4, R, 0, 0, TAU); g.stroke();
    // core cowl
    g.strokeStyle = "#94a3b8"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(xa + w * 0.2, cy - rc); g.lineTo(xb - 22, cy - rc * 0.8); g.stroke();
    g.beginPath(); g.moveTo(xa + w * 0.2, cy + rc); g.lineTo(xb - 22, cy + rc * 0.8); g.stroke();
    // fan
    g.strokeStyle = "#e2e8f0"; g.lineWidth = 3; g.beginPath(); g.moveTo(xa + w * 0.16, cy - R * 0.92); g.lineTo(xa + w * 0.16, cy + R * 0.92); g.stroke();
    // compressors
    g.fillStyle = "#7dd3fc"; g.fillRect(xa + w * 0.28, cy - rc * 0.9, w * 0.2, rc * 1.8);
    // combustor glow
    g.fillStyle = S.fuel > 0.5 ? "#fb923c" : "#9a5a2a"; g.fillRect(xa + w * 0.5, cy - rc * 0.85, w * 0.1, rc * 1.7);
    // turbines
    g.fillStyle = "#d6a15a"; g.fillRect(xa + w * 0.62, cy - rc * 0.9, w * 0.16, rc * 1.8);
    // shafts
    g.strokeStyle = "#4b5563"; g.lineWidth = 2; g.beginPath(); g.moveTo(xa + w * 0.14, cy); g.lineTo(xb - 24, cy); g.stroke();
    // flow arrows
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.5;
    [-1, 1].forEach((s) => { const y = cy + s * (R + rc) / 2; g.beginPath(); g.moveTo(xa + w * 0.2, y); g.lineTo(xb - 6, y); g.lineTo(xb - 11, y - 3); g.moveTo(xb - 6, y); g.lineTo(xb - 11, y + 3); g.stroke(); });
    fit("bypass " + Math.round(S.bpr * 100) + "%", x0 + 2, y1 - 1, 70, fs2 - 1.5, true, "left", "#38bdf8");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const rows = [["N1", S.n1, "#38bdf8"], ["N2", S.n2, "#a3e635"], ["fuel", S.fuel, "#fb923c"], ["thrust", S.thrust, "#f43f5e"]];
    rows.forEach(([nm, v, col], i) => {
      const y = y0 + 6 + i * ((y1 - y0 - 8) / 4);
      fit(nm, x0 + 2, y + 4, 36, fs2 - 1.5, false, "left", col);
      g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(x0 + 40, y - 3, w - 46, 7);
      g.fillStyle = col; g.fillRect(x0 + 40, y - 3, (w - 46) * Math.max(0, Math.min(1, v)), 7);
    });
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintTfj.cols = [0.4, 0.34, 0.26];
export const makeTfjHud = () => makeHud("turbofanJetEngine", "tfj-hud", "🚲", "Hide / show diagram", paintTfj);

const HELIL = {
  en: { a: "Swashplate: Collective & Cyclic", b: "Blade Pitch Around One Turn", c: "Active Stage", s0: "NEUTRAL, LEVEL PLATE", s1: "COLLECTIVE LIFTS PLATE", s2: "ALL BLADES PITCH UP", s3: "CYCLIC TILTS PLATE", s4: "PITCH VARIES PER TURN", s5: "TILTED DISC PULLS FORWARD" },
  "zh-TW": { a: "傾斜盤：總距與週期距", b: "一圈中的槳葉槳距", c: "運作階段", s0: "中立、盤面水平", s1: "總距升起傾斜盤", s2: "所有槳葉增大槳距", s3: "週期距傾斜盤面", s4: "每轉一圈槳距變化", s5: "傾斜的旋翼面向前拉" },
  id: { a: "Pelat Swash: Kolektif & Siklik", b: "Pitch Bilah dalam Satu Putaran", c: "Tahap Aktif", s0: "NETRAL, PELAT RATA", s1: "KOLEKTIF MENGANGKAT PELAT", s2: "SEMUA BILAH NAIK PITCH", s3: "SIKLIK MEMIRINGKAN PELAT", s4: "PITCH BERUBAH TIAP PUTARAN", s5: "CAKRAM MIRING MENARIK MAJU" },
  ja: { a: "スワッシュプレート：コレクティブとサイクリック", b: "1回転中のブレードピッチ", c: "動作段階", s0: "中立・プレート水平", s1: "コレクティブでプレート上昇", s2: "全ブレードのピッチ増加", s3: "サイクリックでプレート傾斜", s4: "1回転ごとにピッチ変化", s5: "傾いた回転面が前へ引く" },
  fr: { a: "Plateau cyclique : collectif et cyclique", b: "Pas des pales sur un tour", c: "Étape active", s0: "NEUTRE, PLATEAU HORIZONTAL", s1: "LE COLLECTIF LÈVE LE PLATEAU", s2: "TOUTES LES PALES PRENNENT DU PAS", s3: "LE CYCLIQUE INCLINE LE PLATEAU", s4: "LE PAS VARIE À CHAQUE TOUR", s5: "LE DISQUE INCLINÉ TIRE EN AVANT" },
};
function paintHeli(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = HELIL[lg] || HELIL.en, S = heliState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st >= 4, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cx = x0 + w * 0.5, base = y1 - 4, top = y0 + 6;
    // mast
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, base); g.lineTo(cx, top); g.stroke();
    // gearbox
    g.fillStyle = "#5f6b78"; g.fillRect(cx - 22, base - 10, 44, 10);
    const py = base - 22 - S.coll * 16, tl = S.tilt * 0.28;
    const plate = (dy, col, len) => { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - len, py + dy + tl * len); g.lineTo(cx + len, py + dy - tl * len); g.stroke(); };
    plate(4, "#d97706", 30); plate(-2, "#2563eb", 28);
    // servos
    [-1, 1].forEach((s) => { g.strokeStyle = "#2f6f4f"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + s * 34, base - 10); g.lineTo(cx + s * 34, base - 24); g.stroke(); g.strokeStyle = "#d1d5db"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + s * 34, base - 24); g.lineTo(cx + s * 30, py + 4 + (s < 0 ? tl * 30 : -tl * 30)); g.stroke(); });
    // blades
    const bp = 0.05 + 0.28 * S.coll;
    g.strokeStyle = "#9ca3af"; g.lineWidth = 3;
    [-1, 1].forEach((s) => { const yy = top + 4; g.save(); g.translate(cx + s * 26, yy); g.rotate(s * -(bp + s * S.cyc * 0.2) * 0.8); g.beginPath(); g.moveTo(-16, 0); g.lineTo(16, 0); g.stroke(); g.restore(); });
    fit("coll " + Math.round(S.coll * 100) + "%", x0 + 2, y0 + 8, 56, fs2 - 1.5, true, "left", "#a3e635");
    fit("cyc " + Math.round(S.cyc * 100) + "%", x0 + w - 50, y0 + 8, 50, fs2 - 1.5, true, "left", "#f43f5e");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 6, gw = w - 40, gy0 = y0 + 4, gy1 = y1 - 6;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy0); g.lineTo(gx, gy1); g.lineTo(gx + gw, gy1); g.stroke();
    const pitchAt = (psi) => 0.05 + 0.28 * S.coll + S.cyc * 0.2 * Math.cos(psi - 0.3);
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 60; i++) { const psi = (i / 60) * TAU; const v = pitchAt(psi) / 0.6; const x = gx + (i / 60) * gw, y = gy1 - v * (gy1 - gy0); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    const psi = (tc * 2.4) % TAU; g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(gx + (psi / TAU) * gw, gy1 - (pitchAt(psi) / 0.6) * (gy1 - gy0), 3, 0, TAU); g.fill();
    fit(Math.round((pitchAt(psi) * 180) / Math.PI) + "°", gx + gw + 3, gy0 + 10, 36, fs2 - 1.5, true, "left", "#fbbf24");
    fit("lift " + Math.round(S.lift * 100) + "%", gx + gw + 3, gy0 + 24, 38, fs2 - 1.5, true, "left", "#a3e635");
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintHeli.cols = [0.38, 0.36, 0.26];
export const makeHeliHud = () => makeHud("helicopterSwashplate", "heli-hud", "🚲", "Hide / show diagram", paintHeli);

const CPPL = {
  en: { a: "Hub Servo, Crosshead & Crank Pin", b: "Blade Pitch & Thrust", c: "Active Stage", s0: "FULL AHEAD PITCH", s1: "OD BOX SENDS OIL", s2: "PISTON SLIDES AFT", s3: "ZERO PITCH (FEATHER)", s4: "ASTERN PITCH", s5: "BACK TO AHEAD PITCH" },
  "zh-TW": { a: "轂內伺服、十字頭與曲柄銷", b: "槳葉螺距與推力", c: "運作階段", s0: "全速前進螺距", s1: "配油箱送油", s2: "活塞向後滑動", s3: "零螺距（順槳）", s4: "倒俥螺距", s5: "回到前進螺距" },
  id: { a: "Servo Hub, Crosshead & Pin Engkol", b: "Pitch Bilah & Daya Dorong", c: "Tahap Aktif", s0: "PITCH MAJU PENUH", s1: "KOTAK OD MENGIRIM OLI", s2: "PISTON BERGESER KE BELAKANG", s3: "PITCH NOL (FEATHER)", s4: "PITCH MUNDUR", s5: "KEMBALI KE PITCH MAJU" },
  ja: { a: "ハブサーボ・クロスヘッド・クランクピン", b: "ブレードピッチと推力", c: "動作段階", s0: "前進全速ピッチ", s1: "OD箱が油を送る", s2: "ピストンが後方へ移動", s3: "ピッチゼロ（フェザー）", s4: "後進ピッチ", s5: "前進ピッチへ戻る" },
  fr: { a: "Servo du moyeu, croisillon et maneton", b: "Pas des pales et poussée", c: "Étape active", s0: "PAS AVANT TOUTE", s1: "LA BOÎTE OD ENVOIE L’HUILE", s2: "LE PISTON RECULE", s3: "PAS NUL (DRAPEAU)", s4: "PAS ARRIÈRE", s5: "RETOUR AU PAS AVANT" },
};
function paintCpp(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CPPL[lg] || CPPL.en, S = cppState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st <= 3, T.a, fs); frame(1, st >= 3, T.b, fs); frame(2, false, T.c, fs);
  { const [a, b] = cols[0], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const cy = (y0 + y1) / 2 + 2, hx = x0 + w * 0.62, hw = w * 0.3, hh = (y1 - y0) * 0.34;
    // shaft
    g.fillStyle = "#94a3b8"; g.fillRect(x0 + 2, cy - 5, hx - hw - x0, 10);
    // hub
    g.strokeStyle = "#c6a15b"; g.lineWidth = 2; g.beginPath(); g.roundRect(hx - hw, cy - hh, hw * 2, hh * 2, 8); g.stroke();
    const travel = -S.pitch * hw * 0.3;
    // rod & piston
    g.strokeStyle = "#e5e7eb"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 2, cy); g.lineTo(hx + travel, cy); g.stroke();
    g.fillStyle = "#64748b"; g.fillRect(hx - hw * 0.55 + travel, cy - hh * 0.8, 6, hh * 1.6);
    g.fillStyle = "#cbd5e1"; g.fillRect(hx + travel - 4, cy - hh * 0.45, 12, hh * 0.9);
    // blades: pitch angle shown
    const ang = -S.pitch * 0.6;
    [-1, 1].forEach((s) => { g.save(); g.translate(hx, cy + s * hh); g.rotate(s < 0 ? ang : ang); g.fillStyle = "#c6a15b"; g.fillRect(-4, s < 0 ? -hh * 1.3 : 0, 8, hh * 1.3); g.restore(); });
    fit(S.pitch > 0.15 ? "ahead" : S.pitch < -0.15 ? "astern" : "zero", x0 + 2, y1 - 1, 50, fs2 - 1.5, true, "left", "#fbbf24");
  }
  { const [a, b] = cols[1], x0 = a + 7, w = b - a - 14, y0 = small ? 22 : 25, y1 = H - (small ? 18 : 20);
    const gx = x0 + 6, gw = w - 46, gy0 = y0 + 4, gy1 = y1 - 6, mid = (gy0 + gy1) / 2;
    g.strokeStyle = C.mute; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy0); g.lineTo(gx, gy1); g.lineTo(gx + gw, gy1); g.stroke();
    g.setLineDash([3, 3]); g.beginPath(); g.moveTo(gx, mid); g.lineTo(gx + gw, mid); g.stroke(); g.setLineDash([]);
    const X = (t) => gx + (t / 36) * gw;
    g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 72; i++) { const t = (i / 72) * 35.999; const v = cppState(t).pitch; const y = mid - v * (mid - gy0); i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(tc), gy0); g.lineTo(X(tc), gy1); g.stroke();
    fit("pitch " + Math.round(S.pitch * 100) + "%", gx + gw + 3, gy0 + 10, 44, fs2 - 1.5, true, "left", "#38bdf8");
    fit("oil " + Math.round(S.oil * 100) + "%", gx + gw + 3, gy0 + 24, 44, fs2 - 1.5, true, "left", "#f59e0b");
  }
  const col = ["#38bdf8", "#a3e635", "#fb923c", "#f43f5e", "#fbbf24", "#a855f7"][st];
  stagePanel26(g, cols, H, small, st, col, [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCpp.cols = [0.38, 0.36, 0.26];
export const makeCppHud = () => makeHud("controllablePitchPropeller", "cpp-hud", "🚲", "Hide / show diagram", paintCpp);

// ═══════════════ v80 Everyday Life: stovetop moka pot ═══════════════

export const MOKA_T = 36, MOKA_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
// one state for both the 3D model and the diagram. level / tube / pool are heights in model units; bar is gauge pressure
export function mokaState(tc) {
  const ph = stepIdx(MOKA_STEPS, tc), u = (tc - MOKA_STEPS[ph][0]) / 6;
  const L0 = 0.138, TE = 0.036, P0 = 0.3632;
  const o = { ph, u, flame: 1, temp: 95, bar: 1, boil: 0.9, level: L0, tube: L0, cone: 0, wet: 0, plenum: 0, col: 0, pour: 0, pool: 0, gurgle: 0, sputter: 0, steamPush: 0, lift: 0, extract: 0, rise: 0 };
  if (ph === 0) { o.flame = sm(u * 5); o.temp = 25 + 45 * u; o.bar = 0.08 * sm(u); o.boil = 0.35 * sm((u - 0.25) / 0.75); }
  else if (ph === 1) { o.temp = 70 + 18 * u; o.bar = 0.08 + 0.82 * sm(u); o.boil = 0.35 + 0.45 * u; o.tube = L0 + (0.19 - L0) * sm(u); o.level = L0 - 0.002 * sm(u); o.steamPush = sm(u * 3); }
  else if (ph === 2) { o.temp = 88 + 4 * u; o.bar = 0.9 + 0.2 * u; o.boil = 0.8; o.level = L0 - 0.002 - 0.026 * sm(u); o.tube = 0.19 + 0.014 * sm(u * 5); o.cone = u > 0.16 ? 1 : 0; o.wet = sm((u - 0.22) / 0.78); o.steamPush = 1; o.lift = 1; o.extract = 0; }
  else if (ph === 3) { o.temp = 92 + 2 * u; o.bar = 1.1 + 0.1 * u; o.level = 0.11 - 0.02 * u; o.tube = 0.204; o.cone = 1; o.wet = 1; o.plenum = u > 0.45 ? 1 : 0; o.col = 0.35 * sm((u - 0.5) / 0.5); o.steamPush = 1; o.lift = 1; o.extract = 1; }
  else if (ph === 4) { o.temp = 95; o.bar = 1.2; o.level = 0.09 - 0.053 * u; o.tube = 0.204; o.cone = 1; o.wet = 1; o.plenum = 1; o.col = 0.35 + 0.65 * sm(u / 0.18); o.pour = sm((u - 0.16) / 0.1); o.pool = P0 + 0.082 * c01((u - 0.24) / 0.76); o.steamPush = 1; o.lift = 1; o.extract = 0.6; o.rise = 1; }
  else { const off = sm((u - 0.45) / 0.12); o.flame = 1 - off; o.temp = 95 + 3 * sm(u * 2.5) - 6 * off * u; o.bar = 1.2 * (1 - sm(u / 0.75)); o.boil = 1 - 0.9 * sm((u - 0.5) / 0.4); o.level = 0.037 - 0.004 * sm(u * 3); o.tube = 0.204 - 0.05 * sm(u * 2); o.cone = u < 0.3 ? 1 : 0; o.wet = 1; o.plenum = 1; o.gurgle = sm(u * 6) * (1 - sm((u - 0.72) / 0.2)); o.sputter = o.gurgle; o.col = 1 - 0.6 * sm((u - 0.65) / 0.3); o.pour = 0.85 * (1 - sm((u - 0.6) / 0.2)); o.pool = P0 + 0.082 + 0.014 * sm(u / 0.75); o.steamPush = 0; o.rise = 0; }
  return o;
}
const MOKAL = {
  en: { a: "Inside the Pot", b: "Pressure & Temperature", c: "Active Stage", s0: "HEATING THE WATER", s1: "PRESSURE BUILDS", s2: "WATER CLIMBS THE TUBE", s3: "EXTRACTING FLAVOUR", s4: "COFFEE POURS OUT", s5: "GURGLE: HEAT OFF", w: "water", k: "coffee" },
  "zh-TW": { a: "壺內剖面", b: "壓力與溫度", c: "運作階段", s0: "加熱下壺的水", s1: "壓力上升", s2: "熱水沿漏斗管上升", s3: "萃取咖啡風味", s4: "咖啡流入上壺", s5: "咕嚕聲：關火", w: "水", k: "咖啡" },
  id: { a: "Bagian Dalam Teko", b: "Tekanan & Suhu", c: "Tahap Aktif", s0: "MEMANASKAN AIR", s1: "TEKANAN NAIK", s2: "AIR NAIK LEWAT TABUNG", s3: "EKSTRAKSI RASA KOPI", s4: "KOPI MENGALIR KELUAR", s5: "BERDEGUK: MATIKAN API", w: "air", k: "kopi" },
  ja: { a: "ポットの内部", b: "圧力と温度", c: "動作段階", s0: "水を加熱", s1: "圧力が上がる", s2: "湯が管を上る", s3: "コーヒーを抽出", s4: "コーヒーが流れ出る", s5: "ゴボゴボ：火を止める", w: "水", k: "コーヒー" },
  fr: { a: "L’intérieur de la cafetière", b: "Pression et température", c: "Étape active", s0: "L’EAU CHAUFFE", s1: "LA PRESSION MONTE", s2: "L’EAU MONTE DANS LE TUBE", s3: "EXTRACTION DU CAFÉ", s4: "LE CAFÉ SE DÉVERSE", s5: "GARGOUILLIS : COUPER LE FEU", w: "eau", k: "café" },
};
function paintMoka(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MOKAL[lg] || MOKAL.en, S = mokaState(tc), st = S.ph, fs = small ? 9.5 : 11, fs2 = small ? 8.8 : 10;
  frame(0, st >= 2 && st <= 4, T.a, fs); frame(1, st < 2 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  { // section drawing: same heights as the 3D model (y 0 … 0.6)
    const [a, b] = cols[0], y0 = small ? 19 : 22, y1 = H - 9, k = Math.min((y1 - y0) / 0.66, (b - a - 60) / 0.36), cx = (a + b) / 2 - (small ? 8 : 14), X = (v) => cx + v * k, Y = (v) => y1 - 5 - v * k;
    const poly = (pts, fill, stroke, lw = 1.4) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
    const met = C.dark ? "#cbd5e1" : "#64748b", rl = (y) => 0.156 - (y / 0.23) * 0.031, ru = (y) => 0.1165 + ((y - 0.37) / 0.195) * 0.027;
    if (S.steamPush > 0 || S.bar > 0.2) poly([[-rl(S.level), S.level], [rl(S.level), S.level], [0.125, 0.23], [-0.125, 0.23]], "rgba(245,158,11," + (0.06 + 0.26 * Math.min(1, S.bar)).toFixed(2) + ")");
    poly([[-0.156, 0.005], [0.156, 0.005], [rl(S.level), S.level], [-rl(S.level), S.level]], "rgba(56,150,230,.55)");
    poly([[-0.018, 0.034], [0.018, 0.034], [0.018, S.tube], [-0.018, S.tube]], "rgba(14,116,205,.8)");
    if (S.cone) poly([[-0.02, 0.2], [0.02, 0.2], [0.083, 0.246], [-0.083, 0.246]], "rgba(56,150,230,.6)");
    poly([[-0.085, 0.248], [0.085, 0.248], [0.085, 0.314], [-0.085, 0.314]], "#8a5a34");
    if (S.wet > 0) poly([[-0.085, 0.248], [0.085, 0.248], [0.085, 0.248 + 0.066 * S.wet], [-0.085, 0.248 + 0.066 * S.wet]], "#3f1f0e");
    if (S.plenum) poly([[-0.075, 0.33], [0.075, 0.33], [0.02, 0.38], [-0.02, 0.38]], "#6b3415");
    if (S.col > 0) poly([[-0.016, 0.375], [0.016, 0.375], [0.016, 0.375 + 0.15 * S.col], [-0.016, 0.375 + 0.15 * S.col]], "#6b3415");
    if (S.pool > 0.364) [-1, 1].forEach((d) => poly([[d * 0.03, 0.363], [d * 0.108, 0.363], [d * ru(S.pool), S.pool], [d * 0.026, S.pool]], "#4a230f"));
    if (S.pour > 0.05) [-1, 1].forEach((d) => { g.strokeStyle = "#8a4a1f"; g.lineWidth = Math.max(1.4, 0.012 * k); g.beginPath(); g.moveTo(X(d * 0.018), Y(0.52)); g.quadraticCurveTo(X(d * 0.075), Y(0.53), X(d * 0.082), Y(Math.max(0.364, S.pool))); g.stroke(); });
    if (S.gurgle > 0.1) for (let i = 0; i < 5; i++) { const v = (i / 5 + tc * 0.8) % 1; g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(X(0.008 * Math.sin(i * 9 + tc * 7)), Y(0.03 + 0.18 * v), 1.5, 0, TAU); g.fill(); }
    poly([[-0.1, 0.318], [-0.1, 0.265], [-0.13, 0.236], [-0.16, 0], [0.16, 0], [0.13, 0.236], [0.1, 0.265], [0.1, 0.318]], null, met, 1.8);
    poly([[-0.018, 0.034], [-0.018, 0.2], [-0.086, 0.243], [-0.086, 0.318]], null, met, 1.1); poly([[0.018, 0.034], [0.018, 0.2], [0.086, 0.243], [0.086, 0.318]], null, met, 1.1);
    poly([[-0.112, 0.27], [-0.112, 0.34], [-0.148, 0.566], [0.148, 0.566], [0.112, 0.34], [0.112, 0.27]], null, met, 1.8);
    [-1, 1].forEach((d) => poly([[d * 0.108, 0.36], [d * 0.045, 0.36], [d * 0.021, 0.39], [d * 0.021, 0.505]], null, met, 1.1));
    g.setLineDash([2, 2]); poly([[-0.084, 0.247], [0.084, 0.247]], null, C.ink, 1.3); poly([[-0.08, 0.327], [0.08, 0.327]], null, C.ink, 1.3); g.setLineDash([]);
    poly([[-0.156, 0.566], [0, 0.625], [0.156, 0.566]], null, met, 1.6); g.fillStyle = "#1f2937"; g.fillRect(X(-0.02), Y(0.67), 0.04 * k, 0.045 * k);
    g.fillStyle = "#c99a45"; g.fillRect(X(-0.155), Y(0.2), 0.026 * k, 0.018 * k); // safety valve
    if (S.flame > 0.1) for (let i = -3; i <= 3; i++) { g.fillStyle = "#3b82f6"; g.beginPath(); g.moveTo(X(i * 0.04) - 2, y1 + 1); g.lineTo(X(i * 0.04), y1 - 5 + (Math.sin(tc * 14 + i) + 1) * 0.8); g.lineTo(X(i * 0.04) + 2, y1 + 1); g.fill(); }
    fit(T.w, X(0.17), Y(0.05), b - X(0.17) - 4, fs2 - 1, true, "left", "#0ea5e9"); fit(T.k, X(0.17), Y(0.42), b - X(0.17) - 4, fs2 - 1, true, "left", "#b45309");
  }
  { const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top, X = (t) => x0 + (t / MOKA_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.9; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - f(mokaState(t)) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => (s.temp / 100) * 0.92, "#ef4444"); line((s) => (s.bar / 1.5) * 0.92, "#f59e0b");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit("+" + S.bar.toFixed(1) + " bar", x0, H - 6, w * 0.5, fs2, true, "left", "#d97706"); fit(Math.round(S.temp) + " °C", x0 + w, H - 6, w * 0.45, fs2, true, "right", "#ef4444");
  }
  stagePanel26(g, cols, H, small, st, ["#38bdf8", "#eab308", "#3b82f6", "#fb923c", "#d97706", "#a855f7"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintMoka.cols = [0.38, 0.34, 0.28];
export const makeMokaHud = () => makeHud("mokaPot", "moka-hud", "☕", "Hide / show diagram", paintMoka);

// ── v81: Cassette Stove (卡式爐) live 2D schematic + pressure/temp curve ──
export const STOVE_T = 36;
export const STOVE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const _sc01 = (x) => Math.max(0, Math.min(1, x));
const _sstep = (a, b, x) => { const u = _sc01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export function stoveState(p) {
  const ph = Math.min(5, Math.floor(p / 6));
  // 0..6: canister slides into bay (notch up)
  // 6..12: lever pushes down, canister seats into regulator & magnet locks
  // 12..18: knob turns to IGNITE, valve opens, piezo sparks, initial flame lights
  // 18..24: nozzle jets gas, venturi draws air and mixes
  // 24..30: steady blue flame + heat-feedback plate glows warm & conducts heat back
  // 30..36: overheat! pressure spikes -> diaphragm flexes -> latch trips -> canister ejects & flame cuts off
  const insert = _sstep(0.6, 4.6, p);
  const lever = _sstep(6.6, 10.2, p) * (1 - _sstep(33.2, 34.0, p));
  const seated = _sstep(7.2, 10.5, p) * (1 - _sstep(33.2, 34.1, p));
  const eject = _sstep(33.2, 34.5, p);
  const knob = _sstep(12.5, 15.5, p) * (1 - _sstep(33.4, 34.4, p));
  const spark = p >= 14.4 && p <= 16.8 ? Math.pow(Math.max(0, Math.sin((p - 14.4) * Math.PI * 3.5)), 2) : 0;
  const gasFlow = _sstep(14.8, 17.2, p) * (1 - _sstep(33.2, 33.7, p));
  const airMix = _sstep(18.2, 21.0, p) * (1 - _sstep(33.2, 33.7, p));
  const flame = _sstep(15.2, 17.6, p) * (1 - _sstep(33.2, 33.7, p));
  const heatBack = _sstep(24.5, 28.5, p) * (1 - _sstep(33.3, 35.0, p));
  const overheat = _sstep(30.4, 33.3, p);
  const diaph = _sstep(31.2, 33.4, p) * (1 - _sstep(34.6, 35.8, p) * 0.5);
  // Canister pressure (bar) & temperature (°C)
  const bar = 2.4 + 0.3 * _sstep(14, 24, p) - 0.25 * _sstep(20, 25, p) + 0.35 * heatBack + 3.4 * overheat * (1 - 0.45 * eject);
  const temp = 22 - 4 * _sstep(16, 24.5, p) + 6 * heatBack + 34 * overheat * (1 - 0.2 * eject);
  return { ph, insert, lever, seated, eject, knob, spark, gasFlow, airMix, flame, heatBack, overheat, diaph, bar, temp };
}
const STOVE_TXT = {
  en: { a: "Gas · Venturi · Safety", b: "Pressure & Temp", c: "Active Stage", s0: "NOTCH UP", s1: "MAGNET LOCK", s2: "PIEZO SPARK", s3: "VENTURI MIX", s4: "HEAT FEEDBACK", s5: "SAFETY EJECT", can: "Canister", burn: "Burner", safe: "EJECT!" },
  "zh-TW": { a: "供氣・混氣・防爆", b: "壓力與溫度", c: "運作階段", s0: "缺口朝上裝罐", s1: "壓桿磁吸鎖定", s2: "開閥壓電點火", s3: "文氏管混氣", s4: "藍焰與熱回饋", s5: "過熱感壓彈罐", can: "瓦斯罐", burn: "爐頭", safe: "彈開!" },
  id: { a: "Gas · Venturi · Aman", b: "Tekanan & Suhu", c: "Tahap Aktif", s0: "CELAH ATAS", s1: "KUNCI MAGNET", s2: "PERCIK PIEZO", s3: "CAMPUR UDARA", s4: "UMPAN PANAS", s5: "LEPAS AMAN", can: "Kaleng", burn: "Tungku", safe: "LEPAS!" },
  ja: { a: "ガス・混合・安全", b: "圧力と温度", c: "動作段階", s0: "切り欠き上", s1: "マグネット固定", s2: "圧電点火", s3: "空気混合", s4: "ヒートパネル", s5: "過熱自動脱着", can: "ボンベ", burn: "バーナー", safe: "遮断!" },
  fr: { a: "Gaz · Venturi · Sécurité", b: "Pression & Temp.", c: "Étape active", s0: "ENCOCHE HAUT", s1: "AIMANT", s2: "ÉTINCELLE", s3: "VENTURI", s4: "RETOUR CHAUD", s5: "ÉJECTION", can: "Cartouche", burn: "Brûleur", safe: "COUPÉ!" },
};
function paintStove(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = STOVE_TXT[lg] || STOVE_TXT.en, S = stoveState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2 && st <= 4, T.a, fs); frame(1, st >= 4, T.b, fs); frame(2, false, T.c, fs);
  // Col 0: live 2D schematic (Burner -> Venturi -> Regulator/Safety <- Canister + Heat Plate)
  {
    const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, cy = H * 0.56;
    const bx = x0 + w * 0.16, bw = w * 0.22, bh = H * 0.17;
    g.fillStyle = "#334155"; g.strokeStyle = C.mute; g.lineWidth = 1.2;
    g.fillRect(bx - bw / 2, cy - bh * 0.5, bw, bh); g.strokeRect(bx - bw / 2, cy - bh * 0.5, bw, bh);
    if (S.flame > 0.05) {
      g.fillStyle = "#38bdf8";
      for (let i = -2; i <= 2; i++) {
        const fx = bx + i * (bw * 0.19), fh = (8 + 3.5 * Math.sin(tc * 18 + i)) * S.flame;
        g.beginPath(); g.moveTo(fx - 2.4, cy - bh * 0.5); g.lineTo(fx, cy - bh * 0.5 - fh); g.lineTo(fx + 2.4, cy - bh * 0.5); g.closePath(); g.fill();
      }
    }
    if (S.spark > 0.15) {
      g.strokeStyle = "#38bdf8"; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(bx + bw * 0.5 + 3, cy - bh * 0.4); g.lineTo(bx + bw * 0.42, cy - bh * 0.85); g.lineTo(bx + bw * 0.54, cy - bh * 1.15); g.stroke();
    }
    const vx0 = bx + bw * 0.5, vx1 = x0 + w * 0.50;
    g.fillStyle = S.airMix > 0.05 ? "rgba(56,189,248,0.28)" : "rgba(148,163,184,0.22)";
    g.strokeStyle = "#64748b"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(vx0, cy - 4.5); g.lineTo(vx1, cy - 2.8); g.lineTo(vx1, cy + 2.8); g.lineTo(vx0, cy + 4.5); g.closePath(); g.fill(); g.stroke();
    const rx = vx1 + 2, rw = w * 0.13;
    g.fillStyle = S.diaph > 0.25 ? "#ef4444" : "#64748b";
    g.fillRect(rx, cy - 7, rw, 14); g.strokeStyle = C.ink; g.lineWidth = 1; g.strokeRect(rx, cy - 7, rw, 14);
    const cx = rx + rw + 4 + (1 - S.seated) * 6 + S.eject * 9, cw = Math.max(18, x0 + w - cx - 2), ch = H * 0.30;
    g.fillStyle = S.overheat > 0.25 ? "rgba(239,68,68,0.28)" : "rgba(220,38,38,0.16)";
    g.strokeStyle = S.overheat > 0.25 ? "#ef4444" : "#dc2626"; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx, cy - ch / 2, cw, ch, 4); g.fill(); g.stroke();
    g.fillStyle = "rgba(56,189,248,0.5)";
    g.fillRect(cx + 1.5, cy + 1, cw - 3, ch / 2 - 2.5);
    g.strokeStyle = S.heatBack > 0.1 ? "#f59e0b" : "#94a3b8"; g.lineWidth = S.heatBack > 0.1 ? 2.2 : 1.3;
    g.beginPath(); g.moveTo(bx, cy + bh * 0.5 + 2); g.lineTo(bx, cy + ch * 0.5 + 5); g.lineTo(cx + cw * 0.45, cy + ch * 0.5 + 5); g.lineTo(cx + cw * 0.45, cy + ch * 0.5); g.stroke();
    if (S.eject > 0.2) fit(T.safe, rx + rw * 0.5, cy - 13, 46, fs2 - 1, true, "center", "#ef4444");
    fit(T.burn, bx, H - 7, bw + 12, fs2 - 1, false, "center", C.mute);
    fit(T.can, cx + cw / 2, H - 7, cw + 8, fs2 - 1, false, "center", C.mute);
  }
  // Col 1: Canister pressure (bar) & temperature (°C) curve across 36 s
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top;
    const X = (t) => x0 + (t / STOVE_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const yLim = bot - (5.0 / 6.5) * h;
    g.strokeStyle = "rgba(239,68,68,0.45)"; g.setLineDash([3, 3]); g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, yLim); g.lineTo(x0 + w, yLim); g.stroke(); g.setLineDash([]);
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _sc01(f(stoveState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.bar / 6.5, "#f59e0b");
    line((s) => s.temp / 65, "#ef4444");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit(S.bar.toFixed(1) + " bar", x0, H - 6, w * 0.5, fs2, true, "left", "#d97706");
    fit(Math.round(S.temp) + " °C", x0 + w, H - 6, w * 0.45, fs2, true, "right", "#ef4444");
  }
  stagePanel26(g, cols, H, small, st, ["#38bdf8", "#f97316", "#60a5fa", "#14b8a6", "#f59e0b", "#ef4444"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintStove.cols = [0.40, 0.32, 0.28];
export const makeStoveHud = () => makeHud("cassetteStove", "stove-hud", "🔥", "Hide / show diagram", paintStove);

// ── v82: Rear-Loader Garbage Truck (垃圾車) live 2D side schematic + compaction/pressure curve ──
export const TRUCK_T = 36;
export const TRUCK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const _tc01 = (x) => Math.max(0, Math.min(1, x));
const _tstep = (a, b, x) => { const u = _tc01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export function truckState(p) {
  const ph = Math.min(5, Math.floor(p / 6));
  // 0..6: bin tips into rear hopper
  // 6..12: sweep panel swings down & scoops waste
  // 12..18: slide plate pulls up & forward along angled guide rails
  // 18..24: waste pushed & compressed into body against ejector blade
  // 24..30: ejector holds backpressure & retreats as body fills to full
  // 30..36: tailgate lifts open & telescopic ejector pushes load out
  const binTip = _tstep(0.7, 3.2, p) * (1 - _tstep(4.6, 5.8, p));
  const hopperFill = _tstep(1.8, 4.2, p) * (1 - _tstep(14.5, 21.0, p));
  const sweep = _tstep(6.6, 10.8, p) * (1 - _tstep(22.5, 24.5, p));
  const slide = _tstep(12.5, 17.4, p) * (1 - _tstep(23.0, 25.0, p));
  const packPush = _tstep(18.2, 22.4, p) * (1 - _tstep(23.5, 25.2, p));
  const fill = _tc01(0.32 + 0.24 * _tstep(18.5, 23.0, p) + 0.44 * _tstep(24.2, 29.0, p)) * (1 - _tstep(32.5, 35.4, p));
  // Ejector position u in [0..1]: 0 = front bulkhead, 1 = rear unload edge
  const ej = (0.55 - 0.50 * _tstep(18.5, 29.0, p)) * (1 - _tstep(31.8, 32.2, p)) + _tstep(32.2, 35.4, p) * 0.96;
  const tailLift = _tstep(30.3, 32.4, p);
  const unload = _tstep(32.4, 35.5, p);
  // Hydraulic system pressure (bar) & compaction ratio (x)
  const hydBar = Math.min(220, 35 + 45 * binTip + Math.max(115 * sweep, 145 * slide, 180 * packPush, 145 * _tstep(24.5, 28.5, p) * (1 - tailLift), 160 * tailLift * (1 - unload * 0.25)));
  const ratio = (1.0 + 3.2 * _tc01(0.35 + 0.28 * _tstep(18.5, 23.0, p) + 0.37 * _tstep(24.2, 29.0, p))) * (1 - 0.65 * unload);
  return { ph, binTip, hopperFill, sweep, slide, packPush, fill, ej, tailLift, unload, hydBar, ratio };
}
const TRUCK_TXT = {
  en: { a: "Body · Packer · Tailgate", b: "Hydraulics & Ratio", c: "Active Stage", s0: "TIP INTO HOPPER", s1: "SWEEP SCOOPS", s2: "SLIDE PULLS UP", s3: "PACK IN LAYERS", s4: "BACKPRESSURE", s5: "LIFT & EJECT", body: "Body", hop: "Hopper" },
  "zh-TW": { a: "車廂・壓縮・尾門", b: "油壓與壓縮比", c: "運作階段", s0: "倒進進料斗", s1: "刮板下擺舀起", s2: "滑板沿軌上拉", s3: "分層壓縮進廂", s4: "推料板背壓滿載", s5: "舉尾門推料卸載", body: "主車廂", hop: "進料斗" },
  id: { a: "Bak · Pemadat · Pintu", b: "Hidrolik & Rasio", c: "Tahap Aktif", s0: "TUANG KE CORONG", s1: "SAPU MENYENDOK", s2: "GESER KE ATAS", s3: "PADAT BERLAPIS", s4: "TEKANAN BALIK", s5: "ANGKAT & DORONG", body: "Bak", hop: "Corong" },
  ja: { a: "荷箱・圧縮・尾門", b: "油圧と圧縮比", c: "動作段階", s0: "ホッパーへ投入", s1: "回転板かき込み", s2: "スライド引上げ", s3: "層状に圧縮", s4: "排出板背圧", s5: "開門し排出", body: "荷箱", hop: "ホッパー" },
  fr: { a: "Caisse · Compacteur", b: "Hydraulique & Taux", c: "Étape active", s0: "VIDAGE TRÉMIE", s1: "PELLE RAMASSE", s2: "CHARIOT MONTE", s3: "TASSAGE COUCHES", s4: "CONTRE-PRESSION", s5: "OUVRIR & ÉJECTER", body: "Caisse", hop: "Trémie" },
};
function paintTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TRUCK_TXT[lg] || TRUCK_TXT.en, S = truckState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1 && st <= 3 || st === 5, T.a, fs); frame(1, st === 3 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  // Col 0: live 2D side cross-section (Cab | Body + Ejector + Layers | Hinged Tailgate + Packer)
  {
    const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, yB = H - 18, hB = H * 0.44;
    const cabW = w * 0.16, bodyX = x0 + cabW + 3, bodyW = w * 0.50, tgX = bodyX + bodyW, tgW = w * 0.25;
    // Cab
    g.fillStyle = "#eab308"; g.strokeStyle = C.mute; g.lineWidth = 1.1;
    g.fillRect(x0, yB - hB * 0.72, cabW, hB * 0.72); g.strokeRect(x0, yB - hB * 0.72, cabW, hB * 0.72);
    // Body box
    g.fillStyle = "rgba(148,163,184,0.16)"; g.fillRect(bodyX, yB - hB, bodyW, hB); g.strokeRect(bodyX, yB - hB, bodyW, hB);
    // Compacted waste layers inside body (from ejector to rear of body, sliding out during unload)
    const ejX = bodyX + 3 + S.ej * (bodyW - 8);
    if (S.fill > 0.03) {
      const loadW = Math.max(4, (bodyX + bodyW - ejX) + S.unload * tgW * 0.65);
      g.fillStyle = "rgba(234,179,8,0.45)";
      g.fillRect(ejX + 3, yB - hB * (0.25 + 0.68 * S.fill), loadW, hB * (0.25 + 0.68 * S.fill) - 1);
    }
    // Telescopic cylinder + Ejector blade
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(bodyX + 2, yB - hB * 0.35); g.lineTo(ejX, yB - hB * 0.35); g.stroke();
    g.fillStyle = "#f97316"; g.fillRect(ejX - 2, yB - hB + 2, 4, hB - 3);
    // Top-hinged tailgate (rotates around top-left corner tgX, yB - hB)
    g.save();
    g.translate(tgX, yB - hB);
    g.rotate(-S.tailLift * 0.95);
    g.fillStyle = "rgba(245,158,11,0.22)"; g.strokeStyle = "#d97706"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(tgW * 0.85, hB * 0.38); g.lineTo(tgW, hB); g.lineTo(0, hB); g.closePath(); g.fill(); g.stroke();
    // Packer slide plate + sweep panel inside tailgate
    const py = hB * (0.58 - S.slide * 0.38);
    g.strokeStyle = "#ea580c"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(tgW * 0.15, py); g.lineTo(tgW * (0.65 - S.sweep * 0.25), py + hB * (0.18 + S.sweep * 0.18)); g.stroke();
    g.restore();
    // Wheels
    g.fillStyle = "#1f2937";
    for (const wx of [x0 + cabW * 0.55, bodyX + bodyW * 0.72, bodyX + bodyW * 0.88]) {
      g.beginPath(); g.arc(wx, yB + 3, 4.5, 0, Math.PI * 2); g.fill();
    }
    fit(T.body, bodyX + bodyW / 2, H - 6, bodyW, fs2 - 1, false, "center", C.mute);
    fit(T.hop, tgX + tgW / 2, H - 6, tgW + 8, fs2 - 1, false, "center", C.mute);
  }
  // Col 1: Hydraulic pressure (bar) & compaction ratio (x) across 36 s
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top;
    const X = (t) => x0 + (t / TRUCK_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(truckState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.hydBar / 240, "#0ea5e9");
    line((s) => s.ratio / 4.8, "#f59e0b");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit(Math.round(S.hydBar) + " bar", x0, H - 6, w * 0.52, fs2, true, "left", "#0284c7");
    fit(S.ratio.toFixed(1) + "×", x0 + w, H - 6, w * 0.42, fs2, true, "right", "#d97706");
  }
  stagePanel26(g, cols, H, small, st, ["#22c55e", "#f97316", "#38bdf8", "#eab308", "#a855f7", "#ef4444"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintTruck.cols = [0.40, 0.32, 0.28];
export const makeTruckHud = () => makeHud("garbageTruck", "truck-hud", "🚛", "Hide / show diagram", paintTruck);


// ── v83: Skid Steer Loader (山貓車) live 2D schematic + drive/pressure curve ──
export const SKID_T = 36;
export const SKID_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function skidState(p) {
  const ph = Math.min(5, Math.floor(p / 6));
  // 0..6: engine ramps tandem hydrostatic pumps
  // 6..12: L/R motors & chain cases drive forward together
  // 12..18: skid steer counter-rotation (L forward, R reverse -> spin in place)
  // 18..24: drive into pile, tilt cylinders curl bucket up with soil
  // 24..30: lift cylinders raise twin arms high with loaded bucket
  // 30..36: tilt cylinders tip bucket forward to dump & quick-attach swap
  const pumpRpm = 0.35 + 0.65 * _tstep(0.5, 4.5, p);
  const fwd2 = _tstep(6.4, 7.6, p) * (1 - _tstep(11.0, 12.0, p));
  const spin = _tstep(12.4, 13.6, p) * (1 - _tstep(17.0, 18.0, p));
  const digDrive = _tstep(18.2, 19.6, p) * (1 - _tstep(20.6, 21.8, p));
  const leftSpd = fwd2 * 0.9 + spin * 0.95 + digDrive * 0.55;
  const rightSpd = fwd2 * 0.9 - spin * 0.95 + digDrive * 0.55;
  // Yaw angle during Step 3 counter-rotation (full clean 360 deg spin and back to 0)
  const yaw = _tstep(12.6, 17.4, p) * Math.PI * 2;
  // Bucket curl: 0 = level, +1 = curled back holding load, -1 = dumped forward
  const curl = _tstep(19.2, 23.2, p) * (1 - _tstep(30.4, 32.0, p)) - _tstep(31.2, 34.4, p) * 1.05;
  // Lift arm raise: 0 = down, 1 = raised high
  const lift = _tstep(24.4, 29.0, p) * (1 - _tstep(34.8, 35.9, p));
  const load = _tstep(19.8, 22.8, p) * (1 - _tstep(31.8, 33.8, p));
  const dump = _tstep(31.6, 34.2, p) * (1 - _tstep(34.6, 35.8, p));
  const hydBar = Math.min(230, 40 + 55 * pumpRpm + Math.max(
    80 * fwd2,
    125 * spin,
    130 * _tstep(19.0, 23.2, p) * (1 - _tstep(23.5, 24.4, p)),
    140 * _tstep(24.4, 29.0, p) * (1 - _tstep(29.2, 30.2, p)),
    110 * _tstep(30.6, 34.4, p)
  ));
  return { ph, pumpRpm, leftSpd, rightSpd, spin, yaw, curl, lift, load, dump, hydBar };
}
const SKID_TXT = {
  en: { a: "Drive · Lift Arms · Bucket", b: "Hydraulics & L/R Speed", c: "Active Stage", s0: "HYDROSTATIC PUMP", s1: "CHAIN-CASE DRIVE", s2: "SKID COUNTER-SPIN", s3: "DIG & CURL LOAD", s4: "RAISE LIFT ARMS", s5: "DUMP & QUICK-ATTACH", L: "L", R: "R" },
  "zh-TW": { a: "驅動・舉臂・鏟斗", b: "油壓與左右轉速", c: "運作階段", s0: "雙聯靜液壓泵", s1: "鏈條箱獨立傳動", s2: "左右反轉原地旋", s3: "切入收斗鏟土", s4: "舉升缸頂起雙臂", s5: "前傾倒料快換板", L: "左", R: "右" },
  id: { a: "Penggerak · Lengan · Bucket", b: "Hidrolik & Laju L/R", c: "Tahap Aktif", s0: "POMPA HIDROSTATIK", s1: "RANTAI KIRI/KANAN", s2: "PUTAR DI TEMPAT", s3: "GALI & GULUNG", s4: "ANGKAT LENGAN", s5: "TUANG & CEPAT GANTI", L: "Ki", R: "Ka" },
  ja: { a: "駆動・アーム・バケット", b: "油圧と左右速度", c: "動作段階", s0: "静油圧ポンプ", s1: "チェーンケース駆動", s2: "超信地旋回", s3: "掘削とチルト", s4: "アーム上昇", s5: "排土とアタッチ", L: "左", R: "右" },
  fr: { a: "Chaînes · Bras · Godet", b: "Hydraulique & G/D", c: "Étape active", s0: "POMPE HYDROSTAT.", s1: "CHAÎNES G / D", s2: "PIVOT SUR PLACE", s3: "CAVAGE GODET", s4: "LEVAGE BRAS", s5: "BENNAGE & ATTACHE", L: "G", R: "D" },
};
function paintSkid(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SKID_TXT[lg] || SKID_TXT.en, S = skidState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2 && st <= 5, T.a, fs); frame(1, st <= 2 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  // Col 0: live 2D side profile (Chassis, Cab, Rear Pivot Lift Arm, Bucket + L/R indicator)
  {
    const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, yG = H - 18, sc = Math.min(w * 0.011, (H - 36) * 0.017);
    const cx = x0 + w * 0.38;
    // Lower chassis tub
    g.fillStyle = "#f97316"; g.strokeStyle = C.mute; g.lineWidth = 1.1;
    g.fillRect(cx - 22 * sc, yG - 17 * sc, 42 * sc, 12 * sc); g.strokeRect(cx - 22 * sc, yG - 17 * sc, 42 * sc, 12 * sc);
    // ROPS Cab cage
    g.fillStyle = "rgba(148,163,184,0.18)"; g.strokeStyle = "#334155"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(cx - 10 * sc, yG - 17 * sc); g.lineTo(cx - 8 * sc, yG - 36 * sc); g.lineTo(cx + 12 * sc, yG - 36 * sc); g.lineTo(cx + 16 * sc, yG - 17 * sc); g.closePath(); g.fill(); g.stroke();
    // Rear tower pivot + Lift arm
    const px = cx - 18 * sc, py = yG - 32 * sc;
    const armAng = -0.34 + S.lift * 0.92;
    const tipX = px + Math.cos(armAng) * 44 * sc, tipY = py - Math.sin(armAng) * 44 * sc;
    g.strokeStyle = "#0ea5e9"; g.lineWidth = 2.0;
    g.beginPath(); g.moveTo(cx - 16 * sc, yG - 12 * sc); g.lineTo(px + Math.cos(armAng) * 24 * sc, py - Math.sin(armAng) * 24 * sc); g.stroke();
    g.strokeStyle = "#f8fafc"; g.lineWidth = 4.2; g.lineCap = "round";
    g.beginPath(); g.moveTo(px, py); g.lineTo(tipX, tipY); g.stroke();
    g.strokeStyle = "#475569"; g.lineWidth = 1.2; g.stroke();
    // Bucket at tip
    g.save(); g.translate(tipX, tipY); g.rotate(-S.curl * 0.65);
    g.fillStyle = "#334155"; g.strokeStyle = C.ink; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(0, -6 * sc); g.lineTo(0, 8 * sc); g.lineTo(17 * sc, 8 * sc); g.lineTo(11 * sc, -2 * sc); g.closePath(); g.fill(); g.stroke();
    if (S.load > 0.05) {
      g.fillStyle = "#b45309";
      g.beginPath(); g.arc(7 * sc, 2 * sc, (4 + 4 * S.load) * sc, Math.PI, 0); g.fill();
    }
    g.restore();
    // Fixed-axle wheels
    g.fillStyle = "#1f2937";
    for (const wx of [cx - 13 * sc, cx + 12 * sc]) {
      g.beginPath(); g.arc(wx, yG - 3 * sc, 6.5 * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f97316"; g.beginPath(); g.arc(wx, yG - 3 * sc, 2.4 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = "#1f2937";
    }
    // L/R drive indicators
    const dirTxt = (s) => s > 0.15 ? "▲" : s < -0.15 ? "▼" : "•";
    fit(T.L + ":" + dirTxt(S.leftSpd) + "  " + T.R + ":" + dirTxt(S.rightSpd), x0 + w * 0.5, H - 5, w, fs2 - 0.5, true, "center", S.spin > 0.1 ? "#ea580c" : C.mute);
  }
  // Col 1: Hydraulic pressure (bar) & L/R drive speed across 36 s
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top;
    const X = (t) => x0 + (t / SKID_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.7; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(skidState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.hydBar / 250, "#0ea5e9");
    line((s) => 0.5 + 0.45 * s.leftSpd, "#22c55e");
    line((s) => 0.5 + 0.45 * s.rightSpd, "#f97316");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit(Math.round(S.hydBar) + " bar", x0, H - 6, w * 0.55, fs2, true, "left", "#0284c7");
    fit(S.spin > 0.1 ? "360°" : Math.round(S.lift * 100) + "%", x0 + w, H - 6, w * 0.40, fs2, true, "right", "#ea580c");
  }
  stagePanel26(g, cols, H, small, st, ["#22c55e", "#38bdf8", "#f97316", "#eab308", "#a855f7", "#ef4444"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintSkid.cols = [0.40, 0.32, 0.28];
export const makeSkidHud = () => makeHud("skidSteer", "skid-hud", "🚜", "Hide / show diagram", paintSkid);


// ── v84: Truck-Mounted Mobile Crane (吊車 / 汽車起重機) live 2D schematic + load-moment chart ──
export const MCRANE_T = 36;
export const MCRANE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function mcraneState(p) {
  const ph = Math.min(5, Math.floor(p / 6));
  // 0..6: outrigger beams slide out, jacks extend down & lift carrier level
  // 6..12: luffing cylinder raises boom from travel (6 deg) to 54 deg
  // 12..18: telescoping cylinder extends 3 nested boom sections
  // 18..24: winch pays out hook then hoists load cleanly off ground
  // 24..30: slewing ring rotates superstructure 105 deg swinging the load
  // 30..36: winch lowers load onto target & stability check (moment vs counterweight)
  const outBeam = _tstep(0.4, 2.6, p);
  const outJack = _tstep(2.4, 5.2, p);
  const luff = _tstep(6.4, 11.4, p);
  const tele = _tstep(12.4, 17.4, p);
  // Hook drop (0 = tucked near boom head, 1 = ground level)
  const hookDown = 0.25 + 0.68 * _tstep(18.2, 20.4, p) - 0.56 * _tstep(20.8, 23.6, p) + 0.56 * _tstep(30.4, 33.8, p);
  const hasLoad = _tstep(20.5, 20.9, p) * (1 - _tstep(33.9, 34.4, p));
  const slew = _tstep(24.4, 29.4, p) * (Math.PI * 0.58);
  // Working radius (m) & Load Moment (% of safe tipping capacity)
  const boomLenM = 10.5 + 19.5 * tele;
  const angRad = (6 + 48 * luff) * (Math.PI / 180);
  const radiusM = Math.max(4.5, boomLenM * Math.cos(angRad));
  const loadTons = hasLoad > 0.2 ? 12.0 : 0.0;
  const ratedTons = Math.max(14, 48 - radiusM * 1.45);
  const momentPct = Math.min(82, (loadTons / ratedTons) * 100 + (0.08 + 0.14 * tele) * 100 * (1 - 0.45 * luff));
  return { ph, outBeam, outJack, luff, tele, hookDown, hasLoad, slew, boomLenM, radiusM, loadTons, ratedTons, momentPct };
}
const MMCRANE_TXT = {
  en: { a: "Boom · Outriggers · Hook", b: "Load Moment & Safe Limit", c: "Active Stage", s0: "EXTEND OUTRIGGERS", s1: "LUFF BOOM UP", s2: "TELESCOPE SECTIONS", s3: "WINCH HOIST LOAD", s4: "SLEW SUPERSTRUCTURE", s5: "PLACE & STABILITY", lim: "85% safe" },
  "zh-TW": { a: "吊臂・支腿・吊鉤", b: "載重力矩與安全線", c: "運作階段", s0: "展開外伸支腿", s1: "變幅缸舉起吊臂", s2: "多節吊臂伸縮", s3: "捲揚機起吊重物", s4: "迴轉支承擺臂", s5: "定位與配重平衡", lim: "85%安全" },
  id: { a: "Boom · Penopang · Kait", b: "Momen Beban & Batas", c: "Tahap Aktif", s0: "RENTANG PENOPANG", s1: "ANGKAT BOOM", s2: "PANJANGKAN BOOM", s3: "WINCH ANGKAT BEBAN", s4: "PUTAR SUPERSTRUKTUR", s5: "LETAKKAN & STABIL", lim: "85% aman" },
  ja: { a: "ブーム・アウトリガー", b: "荷重モーメント安全線", c: "動作段階", s0: "アウトリガー張出", s1: "ブーム起伏上昇", s2: "伸縮ブーム伸長", s3: "ウインチ巻上げ", s4: "旋回体スイング", s5: "荷下ろし安定釣合", lim: "85%安全" },
  fr: { a: "Flèche · Stabilisateurs", b: "Moment de charge", c: "Étape active", s0: "STABILISATEURS", s1: "RELEVAGE FLÈCHE", s2: "TÉLESCOPAGE", s3: "LEVAGE TREUIL", s4: "ORIENTATION", s5: "POSE & ÉQUILIBRE", lim: "85% sûr" },
};
function paintMCrane(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MMCRANE_TXT[lg] || MMCRANE_TXT.en, S = mcraneState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st <= 4, T.a, fs); frame(1, st === 3 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  // Col 0: live 2D side schematic
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, yG = H - 17, sc = Math.min(w * 0.0085, (H - 34) * 0.013);
    const cx = x0 + w * 0.36;
    const liftY = S.outJack * 3 * sc;
    // Carrier deck + front cab
    g.fillStyle = "#eab308"; g.strokeStyle = C.mute; g.lineWidth = 1.1;
    g.fillRect(cx - 26 * sc, yG - 14 * sc - liftY, 54 * sc, 7 * sc); g.strokeRect(cx - 26 * sc, yG - 14 * sc - liftY, 54 * sc, 7 * sc);
    g.fillStyle = "#f59e0b"; g.fillRect(cx + 22 * sc, yG - 22 * sc - liftY, 12 * sc, 14 * sc);
    // Outrigger jacks & pads
    if (S.outBeam > 0.05) {
      g.strokeStyle = "#334155"; g.lineWidth = 2;
      for (const ox of [cx - 22 * sc, cx + 18 * sc]) {
        g.beginPath(); g.moveTo(ox, yG - 10 * sc - liftY); g.lineTo(ox, yG - 10 * sc - liftY + (4 + 6 * S.outJack) * sc); g.stroke();
        g.fillStyle = "#facc15"; g.fillRect(ox - 4 * sc, yG - (10 - 4 - 6 * S.outJack) * sc - liftY, 8 * sc, 2.5 * sc);
      }
    }
    // Wheels
    g.fillStyle = "#1f2937";
    for (const wx of [-17, -9, 10, 18]) { g.beginPath(); g.arc(cx + wx * sc, yG - 4 * sc - liftY * 0.5, 3.8 * sc, 0, Math.PI * 2); g.fill(); }
    // Turntable + Counterweight
    const ty = yG - 17 * sc - liftY;
    g.fillStyle = "#475569"; g.fillRect(cx - 22 * sc, ty - 7 * sc, 11 * sc, 7 * sc);
    g.fillStyle = "#eab308"; g.fillRect(cx - 12 * sc, ty - 9 * sc, 18 * sc, 9 * sc);
    // Telescopic boom
    const px = cx - 10 * sc, py = ty - 7 * sc;
    const ang = (6 + 48 * S.luff) * (Math.PI / 180);
    const bLen = (32 + 24 * S.tele) * sc;
    const tx = px + Math.cos(ang) * bLen, ty2 = py - Math.sin(ang) * bLen;
    g.strokeStyle = "#0ea5e9"; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(cx + 2 * sc, ty - 2 * sc); g.lineTo(px + Math.cos(ang) * 16 * sc, py - Math.sin(ang) * 16 * sc); g.stroke();
    g.strokeStyle = "#eab308"; g.lineWidth = 4.2; g.lineCap = "round";
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(ang) * 32 * sc, py - Math.sin(ang) * 32 * sc); g.stroke();
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(px + Math.cos(ang) * 30 * sc, py - Math.sin(ang) * 30 * sc); g.lineTo(tx, ty2); g.stroke();
    // Wire rope & hook + load
    const ropeLen = Math.max(6 * sc, S.hookDown * (yG - ty2 - 7 * sc));
    g.strokeStyle = "#334155"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(tx, ty2); g.lineTo(tx, ty2 + ropeLen); g.stroke();
    g.fillStyle = "#facc15"; g.fillRect(tx - 2.5 * sc, ty2 + ropeLen - 2 * sc, 5 * sc, 4 * sc);
    if (S.hasLoad > 0.1) {
      g.fillStyle = "#ef4444"; g.fillRect(tx - 5 * sc, ty2 + ropeLen + 2 * sc, 10 * sc, 6 * sc);
    }
    fit(S.boomLenM.toFixed(0) + " m · R " + S.radiusM.toFixed(0) + " m", x0 + w * 0.5, H - 5, w, fs2 - 0.5, true, "center", C.mute);
  }
  // Col 1: Load Moment (% of tipping limit) & Boom Length across 36 s
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top;
    const X = (t) => x0 + (t / MCRANE_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const yLim = bot - 0.85 * h;
    g.strokeStyle = "rgba(239,68,68,0.5)"; g.setLineDash([3, 3]); g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, yLim); g.lineTo(x0 + w, yLim); g.stroke(); g.setLineDash([]);
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(mcraneState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.momentPct / 100, "#ef4444");
    line((s) => (s.boomLenM - 10) / 22, "#0ea5e9");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit(Math.round(S.momentPct) + "% LMI", x0, H - 6, w * 0.52, fs2, true, "left", "#dc2626");
    fit(T.lim, x0 + w, H - 6, w * 0.45, fs2 - 0.5, false, "right", C.mute);
  }
  stagePanel26(g, cols, H, small, st, ["#22c55e", "#0ea5e9", "#f59e0b", "#a855f7", "#f97316", "#ef4444"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintMCrane.cols = [0.40, 0.32, 0.28];
export const makeMCraneHud = () => makeHud("truckCrane", "mcrane-hud", "🏗️", "Hide / show diagram", paintMCrane);


// ── v85: Ready-Mix Concrete Mixer Truck (水泥車 / 預拌混凝土車) live 2D cross-section + RPM/pressure HUD ──
export const MIXER_T = 36;
export const MIXER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function mixerState(p) {
  const ph = Math.min(5, Math.floor(p / 6));
  // 0..6: charging concrete into rear hopper at +12 rpm (forward)
  // 6..12: PTO -> pump -> motor -> planetary gearbox drive highlight (+8 rpm)
  // 12..18: transit agitation (+4 rpm forward, folding concrete inward)
  // 18..24: water tank sprays water into drum (+6 rpm forward)
  // 24..30: reverse rotation (-10 rpm, spiral fins screw concrete up toward rear mouth)
  // 30..36: full discharge (-12 rpm, concrete pours down swinging chute!)
  const loadIn = _tstep(0.6, 4.8, p) * (1 - _tstep(5.2, 6.0, p));
  const waterAdd = _tstep(18.5, 22.8, p) * (1 - _tstep(23.2, 24.0, p));
  const rev = _tstep(24.2, 25.4, p);
  const pour = _tstep(29.8, 31.2, p) * (1 - _tstep(35.0, 35.9, p));
  const chuteSwing = Math.sin(_tstep(30.4, 35.2, p) * Math.PI * 2) * 0.42;
  const chuteTilt = _tstep(29.6, 31.2, p) * 0.22;
  let rpm = 12 * (1 - _tstep(5.4, 6.4, p)) + 8 * _tstep(5.4, 6.4, p) * (1 - _tstep(11.4, 12.4, p))
    + 4 * _tstep(11.4, 12.4, p) * (1 - _tstep(17.6, 18.4, p))
    + 6 * _tstep(17.6, 18.4, p) * (1 - _tstep(23.6, 24.4, p))
    - 10 * _tstep(24.2, 25.2, p) * (1 - _tstep(29.6, 30.4, p))
    - 12 * _tstep(29.6, 30.4, p);
  const fill = _tc01(0.35 + 0.50 * _tstep(0.8, 5.2, p) - 0.52 * _tstep(30.4, 35.5, p));
  const hydBar = Math.min(220, 45 + Math.abs(rpm) * 12.5 + 25 * loadIn + 20 * pour);
  return { ph, loadIn, waterAdd, rev, pour, chuteSwing, chuteTilt, rpm, fill, hydBar };
}
const MIXER_TXT = {
  en: { a: "Drum · Spiral Fins · Chute", b: "Drum RPM & Hyd. Pressure", c: "Active Stage", s0: "CHARGE HOPPER", s1: "PTO HYDRO DRIVE", s2: "AGITATE INWARD", s3: "ADD WATER / RINSE", s4: "REVERSE SCREW OUT", s5: "POUR DOWN CHUTE", fwd: "◀ INWARD", rev: "OUTWARD ▶" },
  "zh-TW": { a: "攪拌鼓・螺旋葉・卸料槽", b: "鼓筒轉速與油壓", c: "運作階段", s0: "後斗灌入裝料", s1: "PTO液壓驅動", s2: "正轉向內翻攪", s3: "水箱補水沖洗", s4: "反轉螺推出口", s5: "擺動卸料槽澆置", fwd: "◀ 向內拌合", rev: "向外螺推 ▶" },
  id: { a: "Drum · Sirip Spiral · Talang", b: "RPM Drum & Tekanan", c: "Tahap Aktif", s0: "ISI CORONG", s1: "PENGGERAK PTO", s2: "ADUK KE DALAM", s3: "TAMBAH AIR / BILAS", s4: "PUTAR BALIK KELUAR", s5: "TUANG KE TALANG", fwd: "◀ MASUK", rev: "KELUAR ▶" },
  ja: { a: "ドラム・螺旋羽根・シュート", b: "ドラム回転数と油圧", c: "動作段階", s0: "ホッパー投入", s1: "PTO油圧駆動", s2: "正転で撹拌", s3: "給水と洗浄", s4: "逆転で排出", s5: "シュート打設", fwd: "◀ 内側撹拌", rev: "外側排出 ▶" },
  fr: { a: "Tambour · Hélices · Goulotte", b: "Tr/min & Pression hyd.", c: "Étape active", s0: "CHARGEMENT", s1: "ENTRAÎNEMENT PTO", s2: "MALAXAGE AVANT", s3: "EAU & RINÇAGE", s4: "ROTATION INVERSE", s5: "COULAGE GOULOTTE", fwd: "◀ MALAXE", rev: "VIDANGE ▶" },
};
function paintMixer(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = MIXER_TXT[lg] || MIXER_TXT.en, S = mixerState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st !== 1, T.a, fs); frame(1, st === 1 || st === 2 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  // Col 0: live 2D side cross-section (Cab | Tilted Pear Drum + Spiral Fins + Flow Arrows | Swinging Chute)
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, yB = H - 18, sc = Math.min(w * 0.009, (H - 36) * 0.015);
    const cx = x0 + w * 0.44;
    // Cab (left) + chassis
    g.fillStyle = "#0ea5e9"; g.strokeStyle = C.mute; g.lineWidth = 1.1;
    g.fillRect(cx - 34 * sc, yB - 20 * sc, 13 * sc, 15 * sc); g.strokeRect(cx - 34 * sc, yB - 20 * sc, 13 * sc, 15 * sc);
    g.fillStyle = "#334155"; g.fillRect(cx - 34 * sc, yB - 6 * sc, 64 * sc, 3.5 * sc);
    // Pear-shaped tilted drum
    g.save(); g.translate(cx - 16 * sc, yB - 12 * sc); g.rotate(-0.22);
    g.fillStyle = "rgba(148,163,184,0.22)"; g.strokeStyle = "#475569"; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(0, -6 * sc); g.lineTo(14 * sc, -13 * sc); g.lineTo(36 * sc, -11 * sc); g.lineTo(44 * sc, -5 * sc);
    g.lineTo(44 * sc, 5 * sc); g.lineTo(36 * sc, 11 * sc); g.lineTo(14 * sc, 13 * sc); g.lineTo(0, 6 * sc); g.closePath(); g.fill(); g.stroke();
    // Wet concrete level inside drum
    g.fillStyle = "rgba(100,116,139,0.55)";
    g.fillRect(4 * sc, (10 - 14 * S.fill) * sc, 36 * sc, (14 * S.fill - 1) * sc);
    // Animated Archimedean spiral fin marks shifting left (forward) or right (reverse)
    const phase = ((tc * (S.rpm >= 0 ? -1.4 : 1.4)) % 1 + 1) % 1;
    g.strokeStyle = "#0284c7"; g.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      const fx = (6 + ((i + phase) / 4) * 32) * sc;
      g.beginPath(); g.moveTo(fx, -9 * sc); g.lineTo(fx + 4 * sc, 9 * sc); g.stroke();
    }
    g.restore();
    // Water spray in Step 4
    if (S.waterAdd > 0.05) {
      g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6; g.setLineDash([2, 2]);
      g.beginPath(); g.moveTo(cx - 18 * sc, yB - 24 * sc); g.lineTo(cx + 26 * sc, yB - 24 * sc); g.lineTo(cx + 26 * sc, yB - 18 * sc); g.stroke();
      g.setLineDash([]);
    }
    // Rear discharge chute + pour stream
    g.strokeStyle = "#f97316"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(cx + 27 * sc, yB - 14 * sc); g.lineTo(cx + 42 * sc, yB - 4 * sc); g.stroke();
    if (S.pour > 0.05) {
      g.strokeStyle = "#64748b"; g.lineWidth = 3.0;
      g.beginPath(); g.moveTo(cx + 28 * sc, yB - 15 * sc); g.lineTo(cx + 43 * sc, yB - 3 * sc); g.lineTo(cx + 45 * sc, yB + 2 * sc); g.stroke();
    }
    // Wheels
    g.fillStyle = "#1f2937";
    for (const wx of [-27, -19, 12, 20]) { g.beginPath(); g.arc(cx + wx * sc, yB - 1 * sc, 3.8 * sc, 0, Math.PI * 2); g.fill(); }
    fit(S.rpm >= 0 ? T.fwd : T.rev, x0 + w * 0.5, H - 5, w, fs2 - 0.5, true, "center", S.rpm >= 0 ? "#0284c7" : "#ea580c");
  }
  // Col 1: Drum RPM (+fwd / -rev) & Hydraulic Pressure (bar) across 36 s
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top;
    const X = (t) => x0 + (t / MIXER_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    // Zero-RPM dashed line at mid-height
    g.strokeStyle = "rgba(100,116,139,0.45)"; g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(x0, top + h * 0.5); g.lineTo(x0 + w, top + h * 0.5); g.stroke(); g.setLineDash([]);
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(mixerState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => 0.5 + (s.rpm / 28), "#f97316");
    line((s) => s.hydBar / 240, "#0ea5e9");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit((S.rpm >= 0 ? "+" : "") + Math.round(S.rpm) + " rpm", x0, H - 6, w * 0.52, fs2, true, "left", "#ea580c");
    fit(Math.round(S.hydBar) + " bar", x0 + w, H - 6, w * 0.45, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#22c55e", "#0ea5e9", "#f59e0b", "#38bdf8", "#a855f7", "#ef4444"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintMixer.cols = [0.40, 0.32, 0.28];
export const makeMixerHud = () => makeHud("mixerTruck", "mixer-hud", "🚚", "Hide / show diagram", paintMixer);


// ═══ HYDRAULIC CRAWLER EXCAVATOR HUD (v86) ═════════════════════════════════
export const EXC_T = 36;
export const EXC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function excState(t) {
  const p = ((t % EXC_T) + EXC_T) % EXC_T;
  const ph = Math.min(5, Math.floor(p / 6));
  const u = (p - ph * 6) / 6;
  const s = u * u * (3 - 2 * u);
  let boomA = 0.28, stickA = 0.35, buckA = 0.20, swingRad = 0, baseX = 0;
  let press = 120, soil = 0, dump = 0, trackSpd = 0;
  if (ph === 0) {
    boomA = 0.28 + 0.03 * Math.sin(u * Math.PI * 2);
    press = 90 + 115 * s;
  } else if (ph === 1) {
    boomA = 0.34; stickA = 0.22; buckA = 0.15;
    baseX = Math.sin(u * Math.PI) * 0.10;
    trackSpd = Math.cos(u * Math.PI) * 0.38;
    press = 215 + 35 * Math.sin(u * Math.PI);
  } else if (ph === 2) {
    boomA = 0.34 - 0.34 * Math.sin(u * Math.PI);
    stickA = 0.22 + 0.42 * s;
    buckA = 0.15 + 0.45 * s;
    press = 245 + 45 * Math.sin(u * Math.PI);
  } else if (ph === 3) {
    boomA = 0.04 + 0.20 * s;
    stickA = 0.64 - 0.92 * s;
    buckA = 0.60 - 1.38 * s;
    soil = Math.min(1, s * 1.15);
    press = 290 + 55 * Math.sin(u * Math.PI);
  } else if (ph === 4) {
    boomA = 0.24 + 0.22 * s;
    stickA = -0.28 + 0.32 * s;
    buckA = -0.78 + 0.08 * s;
    swingRad = 1.25 * s;
    soil = 1;
    press = 235 + 30 * Math.sin(u * Math.PI);
  } else {
    boomA = 0.46 - 0.08 * s;
    stickA = 0.04 + 0.48 * s;
    buckA = -0.70 + 1.45 * s;
    swingRad = 1.25 * (1 - 0.08 * s);
    soil = Math.max(0, 1 - s * 1.45);
    dump = Math.sin(Math.min(1, u * 1.25) * Math.PI);
    press = 195 + 45 * dump;
  }
  return { p, ph, u, s, boomA, stickA, buckA, swingRad, swingDeg: swingRad * 180 / Math.PI, baseX, press, soil, dump, trackSpd };
}
const EXC_TXT = {
  en: { a: "Boom · Stick · H-Link Bucket", b: "Manifold Pressure & Swing", c: "Active Stage", s0: "PUMP PRESSURIZE", s1: "TRACKS DRIVE", s2: "BOOM LIFT / LOWER", s3: "DIG & CURL BUCKET", s4: "SWING 360° HOUSE", s5: "DUMP & BALANCE" },
  "zh-TW": { a: "大小臂・H連桿・鏟斗", b: "閥塊油壓與迴轉角", c: "運作階段", s0: "油壓泵加壓", s1: "履帶驅動行走", s2: "雙缸舉升大臂", s3: "小臂挖掘收斗", s4: "轉台迴轉對位", s5: "張斗卸土平衡" },
  id: { a: "Boom · Lengan · Bucket", b: "Tekanan & Putaran", c: "Tahap Aktif", s0: "POMPA BERTEKANAN", s1: "RANTAI BERGERAK", s2: "ANGKAT BOOM", s3: "GALI & GULUNG", s4: "PUTAR RUMAH ATAS", s5: "TUANG & SEIMBANG" },
  ja: { a: "ブーム・アーム・バケット", b: "油圧圧力・旋回角", c: "動作段階", s0: "ポンプ加圧", s1: "履帯走行", s2: "ブーム昇降", s3: "アーム掘削", s4: "上部旋回", s5: "バケット排土" },
  fr: { a: "Flèche · Balancier · Godet", b: "Pression & Orientation", c: "Étape active", s0: "PRESSION POMPE", s1: "CHENILLES", s2: "LEVAGE FLÈCHE", s3: "EXCAVATION", s4: "ROTATION 360°", s5: "DÉVERSEMENT" },
};
function paintExcavator(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = EXC_TXT[lg] || EXC_TXT.en, S = excState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2, T.a, fs); frame(1, st === 0 || st === 3 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  // Col 0: live 2D side-profile kinematic excavator diagram
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, yB = H - 17, sc = Math.min(w * 0.0086, (H - 36) * 0.0155);
    const cx = x0 + w * 0.34 + S.baseX * 36 * sc;
    // Ground line + dirt mound
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, yB + 2); g.lineTo(x0 + w, yB + 2); g.stroke();
    g.fillStyle = "rgba(146,64,14,0.45)";
    g.beginPath(); g.moveTo(x0 + w * 0.64, yB + 2); g.quadraticCurveTo(x0 + w * 0.78, yB - 10 * sc, x0 + w * 0.94, yB + 2); g.closePath(); g.fill();
    // Crawler track
    g.fillStyle = "#1e293b"; g.strokeStyle = "#475569"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(cx - 22 * sc, yB - 9 * sc, 44 * sc, 10 * sc, 5 * sc); g.fill(); g.stroke();
    g.fillStyle = "#eab308"; g.beginPath(); g.arc(cx - 16 * sc, yB - 4 * sc, 3.2 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(cx + 16 * sc, yB - 4 * sc, 3.2 * sc, 0, Math.PI * 2); g.fill();
    // Swing bearing + Counterweight + House + Cab
    g.fillStyle = "#64748b"; g.fillRect(cx - 7 * sc, yB - 12.5 * sc, 14 * sc, 3.5 * sc);
    g.fillStyle = "#334155"; g.fillRect(cx - 23 * sc, yB - 24 * sc, 10 * sc, 11.5 * sc);
    g.fillStyle = "#eab308"; g.fillRect(cx - 13 * sc, yB - 24 * sc, 25 * sc, 11.5 * sc);
    g.fillStyle = "rgba(56,189,248,0.62)"; g.strokeStyle = "#1e293b"; g.lineWidth = 1;
    g.fillRect(cx + 1 * sc, yB - 33 * sc, 12 * sc, 11 * sc); g.strokeRect(cx + 1 * sc, yB - 33 * sc, 12 * sc, 11 * sc);
    // Articulated Boom -> Stick -> Bucket
    const bx = cx + 12 * sc, by = yB - 19 * sc;
    const bAng = 0.45 + S.boomA;
    const j1x = bx + Math.cos(bAng) * 32 * sc, j1y = by - Math.sin(bAng) * 32 * sc;
    const sAng = bAng - 1.55 + S.stickA;
    const j2x = j1x + Math.cos(sAng) * 24 * sc, j2y = j1y - Math.sin(sAng) * 24 * sc;
    const kAng = sAng - 0.55 + S.buckA;
    const j3x = j2x + Math.cos(kAng) * 11 * sc, j3y = j2y - Math.sin(kAng) * 11 * sc;
    const tpx = j3x + Math.cos(kAng - 1.1) * 9 * sc, tpy = j3y - Math.sin(kAng - 1.1) * 9 * sc;
    g.strokeStyle = "#eab308"; g.lineWidth = 4.2; g.lineCap = "round";
    g.beginPath(); g.moveTo(bx, by); g.lineTo(j1x, j1y); g.stroke();
    g.strokeStyle = "#0284c7"; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(bx + 2 * sc, by + 5 * sc); g.lineTo(bx + (j1x - bx) * 0.55, by + (j1y - by) * 0.55); g.stroke();
    g.strokeStyle = "#f59e0b"; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(j1x, j1y); g.lineTo(j2x, j2y); g.stroke();
    g.fillStyle = "#334155"; g.strokeStyle = "#0f172a"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(j2x, j2y); g.lineTo(j3x, j3y); g.lineTo(tpx, tpy); g.closePath(); g.fill(); g.stroke();
    if (S.soil > 0.1) {
      g.fillStyle = "#78350f"; g.beginPath(); g.arc((j2x + j3x + tpx) / 3, (j2y + j3y + tpy) / 3, 3.2 * S.soil * sc, 0, Math.PI * 2); g.fill();
    }
    if (S.dump > 0.1) {
      g.fillStyle = "#92400e";
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(tpx + (i - 1) * 3, tpy + 6 + i * 5 * S.dump, 2.0, 0, Math.PI * 2); g.fill(); }
    }
    fit("SWING " + Math.round(S.swingDeg) + "°", x0 + w * 0.5, H - 5, w, fs2 - 0.5, true, "center", st >= 4 ? "#7c3aed" : "#d97706");
  }
  // Col 1: Manifold Hydraulic Pressure (bar) & Upper House Swing Angle (deg) across 36 s
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top;
    const X = (t) => x0 + (t / EXC_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(excState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => (s.press - 60) / 300, "#ea580c");
    line((s) => s.swingDeg / 85, "#0284c7");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit(Math.round(S.press) + " bar", x0, H - 6, w * 0.52, fs2, true, "left", "#ea580c");
    fit(Math.round(S.swingDeg) + "°", x0 + w, H - 6, w * 0.45, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#0284c7", "#16a34a", "#d97706", "#ea580c", "#7c3aed", "#dc2626"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintExcavator.cols = [0.40, 0.32, 0.28];
export const makeExcavatorHud = () => makeHud("excavator", "excavator-hud", "🚜", "Hide / show diagram", paintExcavator);


// ═══ CRAWLER BULLDOZER HUD (v87) ═══════════════════════════════════════════
export const DOZER_T = 36;
export const DOZER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function dozerState(t) {
  const p = ((t % DOZER_T) + DOZER_T) % DOZER_T;
  const ph = Math.min(5, Math.floor(p / 6));
  const u = (p - ph * 6) / 6;
  const s = u * u * (3 - 2 * u);
  let bladeY = 0.06, bladeTilt = 0, ripDrop = 0, driveX = 0, yaw = 0;
  let trackL = 0, trackR = 0, pull = 40, soilRoll = 0, ripCrack = 0;
  if (ph === 0) { // Engine -> torque converter -> powershift
    bladeY = 0.07; pull = 35 + 45 * s;
  } else if (ph === 1) { // Elevated sprockets drive tracks
    bladeY = 0.07; driveX = -0.05 + 0.14 * s;
    trackL = 0.45; trackR = 0.45; pull = 95 + 30 * Math.sin(u * Math.PI);
  } else if (ph === 2) { // Lift cylinders lower semi-U blade to cut
    bladeY = 0.07 - 0.085 * s; driveX = 0.09 - 0.12 * s;
    trackL = 0.25; trackR = 0.25; pull = 125 + 65 * s;
  } else if (ph === 3) { // Dozer pushes soil — moldboard rolls the load
    bladeY = -0.015; driveX = -0.03 + 0.18 * s;
    trackL = 0.55; trackR = 0.55; soilRoll = Math.min(1, s * 1.15);
    pull = 210 + 75 * Math.sin(u * Math.PI);
  } else if (ph === 4) { // Tilt cylinder angles blade & differential steer
    bladeY = 0.005; bladeTilt = Math.sin(u * Math.PI * 2) * 0.22;
    yaw = Math.sin(u * Math.PI) * 0.28;
    driveX = 0.10 * (1 - s);
    trackL = 0.55; trackR = 0.15; soilRoll = 0.65 * (1 - s);
    pull = 165 + 40 * Math.sin(u * Math.PI);
  } else { // Rear ripper shank drops and fractures hard ground
    bladeY = 0.075; ripDrop = Math.sin(Math.min(1, u * 1.15) * Math.PI);
    driveX = -0.04 + 0.16 * s;
    trackL = 0.48; trackR = 0.48; ripCrack = ripDrop;
    pull = 190 + 95 * ripDrop;
  }
  return { p, ph, u, s, bladeY, bladeTilt, ripDrop, driveX, yaw, trackL, trackR, pull, soilRoll, ripCrack };
}
const DOZER_TXT = {
  en: { a: "High-Drive · Blade · Ripper", b: "Drawbar Pull & Blade/Ripper", c: "Active Stage", s0: "POWERSHIFT DRIVE", s1: "TRACKS & GROUSERS", s2: "LOWER SEMI-U BLADE", s3: "PUSH & ROLL SOIL", s4: "TILT & DIFF STEER", s5: "REAR RIPPER BREAK" },
  "zh-TW": { a: "高驅動履帶・鏟刀・鬆土器", b: "牽引推力與切土深度", c: "運作階段", s0: "動力換檔傳動", s1: "履帶抓地前進", s2: "下放半U鏟切土", s3: "前推翻滾土方", s4: "傾鏟與差速轉向", s5: "後鬆土器破硬地" },
  id: { a: "High-Drive · Bilah · Ripper", b: "Gaya Dorong & Kedalaman", c: "Tahap Aktif", s0: "TRANSMISI POWERSHIFT", s1: "RANTAI & GROUSER", s2: "TURUNKAN BILAH", s3: "DORONG & GULUNG", s4: "MIRING & KEMUDI", s5: "RIPPER PECAH TANAH" },
  ja: { a: "高駆動・ブレード・リッパー", b: "牽引力・切土深度", c: "動作段階", s0: "パワーシフト駆動", s1: "履帯グリップ走行", s2: "ブレード降下切土", s3: "押土ローリング", s4: "チルト＆差動操向", s5: "後部リッパー破砕" },
  fr: { a: "High-Drive · Lame · Ripper", b: "Effort & Profondeur", c: "Étape active", s0: "BOÎTE POWERSHIFT", s1: "CHENILLES EN PRISE", s2: "DESCENTE LAME", s3: "POUSSÉE TERRE", s4: "INCLINAISON & VIRAGE", s5: "RIPPER ARRIÈRE" },
};
function paintDozer(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DOZER_TXT[lg] || DOZER_TXT.en, S = dozerState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2, T.a, fs); frame(1, st === 0 || st === 3 || st === 5, T.b, fs); frame(2, false, T.c, fs);
  // Col 0: live 2D side profile of high-drive bulldozer (triangular track + blade + rolling dirt + ripper)
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, yB = H - 17, sc = Math.min(w * 0.0088, (H - 36) * 0.0155);
    const cx = x0 + w * 0.46 + S.driveX * 26 * sc;
    // Ground line
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, yB + 2); g.lineTo(x0 + w, yB + 2); g.stroke();
    // Triangular high-drive crawler track
    g.fillStyle = "#1e293b"; g.strokeStyle = "#475569"; g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(cx - 22 * sc, yB);
    g.lineTo(cx + 22 * sc, yB);
    g.lineTo(cx - 6 * sc, yB - 20 * sc);
    g.closePath(); g.fill(); g.stroke();
    // Elevated sprocket (top apex) + front/rear idlers
    g.fillStyle = "#eab308"; g.beginPath(); g.arc(cx - 6 * sc, yB - 16 * sc, 4.5 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(cx + 19 * sc, yB - 3.5 * sc, 3.2 * sc, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx - 19 * sc, yB - 3.5 * sc, 3.2 * sc, 0, Math.PI * 2); g.fill();
    // Engine hood (front right) + ROPS cab (center-back)
    g.fillStyle = "#f59e0b"; g.fillRect(cx + 2 * sc, yB - 26 * sc, 22 * sc, 15 * sc);
    g.fillStyle = "#334155"; g.fillRect(cx + 21 * sc, yB - 26 * sc, 4 * sc, 15 * sc);
    g.fillStyle = "rgba(56,189,248,0.60)"; g.strokeStyle = "#1e293b"; g.lineWidth = 1.1;
    g.fillRect(cx - 14 * sc, yB - 36 * sc, 16 * sc, 15 * sc); g.strokeRect(cx - 14 * sc, yB - 36 * sc, 16 * sc, 15 * sc);
    // Push arm + semi-U curved blade (front right)
    const by = yB - 2 * sc - S.bladeY * 95 * sc;
    g.strokeStyle = "#334155"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(cx + 3 * sc, yB - 6 * sc); g.lineTo(cx + 33 * sc, by - 4 * sc); g.stroke();
    g.strokeStyle = "#d97706"; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(cx + 31 * sc, by - 19 * sc); g.quadraticCurveTo(cx + 35 * sc, by - 9 * sc, cx + 38 * sc, by + 2 * sc); g.stroke();
    // Rolling soil wave in front of blade
    if (S.soilRoll > 0.08) {
      g.fillStyle = "rgba(146,64,14,0.82)";
      g.beginPath(); g.arc(cx + (42 + S.soilRoll * 4) * sc, yB - 4 * sc * S.soilRoll, (6 + 5 * S.soilRoll) * sc, Math.PI, 0); g.fill();
    }
    // Rear parallelogram ripper + shank
    const ry = yB - 12 * sc + S.ripDrop * 16 * sc;
    g.strokeStyle = "#ea580c"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(cx - 22 * sc, yB - 14 * sc); g.lineTo(cx - 33 * sc, ry); g.lineTo(cx - 36 * sc, ry + 11 * sc); g.stroke();
    if (S.ripCrack > 0.15) {
      g.strokeStyle = "#dc2626"; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(cx - 36 * sc, yB + 2); g.lineTo(cx - 42 * sc, yB + 6); g.moveTo(cx - 36 * sc, yB + 2); g.lineTo(cx - 30 * sc, yB + 6); g.stroke();
    }
    fit(st === 5 ? "RIPPER DOWN" : st === 4 ? "TILT & STEER" : "PULL " + Math.round(S.pull) + " kN", x0 + w * 0.5, H - 5, w, fs2 - 0.5, true, "center", st === 5 ? "#dc2626" : "#d97706");
  }
  // Col 1: Drawbar Pull (kN) & Blade/Ripper Engagement across 36 s
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top;
    const X = (t) => x0 + (t / DOZER_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(dozerState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.pull / 310, "#ea580c");
    line((s) => Math.max(0, 0.5 - s.bladeY * 5 + s.ripDrop * 0.5), "#0284c7");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit(Math.round(S.pull) + " kN", x0, H - 6, w * 0.52, fs2, true, "left", "#ea580c");
    fit(S.ripDrop > 0.2 ? "RIP " + Math.round(S.ripDrop * 100) + "%" : "CUT", x0 + w, H - 6, w * 0.45, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#0284c7", "#16a34a", "#d97706", "#ea580c", "#7c3aed", "#dc2626"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintDozer.cols = [0.40, 0.32, 0.28];
export const makeDozerHud = () => makeHud("bulldozer", "dozer-hud", "🚧", "Hide / show diagram", paintDozer);


// ═══ COUNTERBALANCE FORKLIFT HUD (v88) ═════════════════════════════════════
export const FORK_T = 36;
export const FORK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function forkState(t) {
  const p = ((t % FORK_T) + FORK_T) % FORK_T;
  const ph = Math.min(5, Math.floor(p / 6));
  const u = (p - ph * 6) / 6;
  const s = u * u * (3 - 2 * u);
  let driveX = -0.14, lift = 0, mastExt = 0, tilt = 0, steerAng = 0, yaw = 0, hasLoad = 0, momentPct = 18;
  if (ph === 0) { // Pump pressurizes oil
    driveX = -0.14; lift = 0.02; tilt = 0; momentPct = 16 + 8 * Math.sin(u * Math.PI);
  } else if (ph === 1) { // Forks slide into pallet
    driveX = -0.14 + 0.16 * s; lift = 0.02; hasLoad = s > 0.55 ? 1 : 0;
    momentPct = 18 + 38 * s;
  } else if (ph === 2) { // Lift cylinder + 2:1 chains lift carriage at 2x speed
    driveX = 0.02; lift = 0.02 + 0.44 * s; hasLoad = 1;
    momentPct = 56 + 18 * s;
  } else if (ph === 3) { // Inner mast telescopes up for high stacking
    driveX = 0.02; lift = 0.46 + 0.48 * s; mastExt = s; hasLoad = 1;
    momentPct = 74 + 10 * s;
  } else if (ph === 4) { // Tilt cylinders cradle load back; counterweight balances around front-axle fulcrum
    driveX = 0.02; lift = 0.94 - 0.52 * s; mastExt = 1 - 0.65 * s;
    tilt = 0.15 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5); // tilt back (+Z = lean back toward cab)
    hasLoad = 1;
    momentPct = 84 - 16 * s; // tilting back shortens load arm & improves stability!
  } else { // Rear-wheel steering turns tightly & lowers pallet onto rack
    driveX = 0.02 - 0.06 * s;
    lift = 0.42 * (1 - s) + 0.04;
    mastExt = 0.35 * (1 - s);
    tilt = 0.15 * (1 - s);
    steerAng = Math.sin(u * Math.PI) * 0.92;
    yaw = Math.sin(u * Math.PI) * 0.40;
    hasLoad = s < 0.88 ? 1 : 0;
    momentPct = 68 * (1 - 0.65 * s);
  }
  return { p, ph, u, s, driveX, lift, mastExt, tilt, steerAng, yaw, hasLoad, momentPct };
}
const FORK_TXT = {
  en: { a: "Fulcrum · 2:1 Mast · Balance", b: "Fork Height (2×) & Load Moment", c: "Active Stage", s0: "PUMP PRESSURIZE", s1: "FORKS INTO PALLET", s2: "2:1 CHAIN LIFT", s3: "INNER MAST EXTEND", s4: "TILT BACK & BALANCE", s5: "REAR STEER & LOWER", fulc: "▲ FULCRUM" },
  "zh-TW": { a: "前軸支點・2:1門架・配重平衡", b: "貨叉高度(2×)與載重力矩", c: "運作階段", s0: "油壓泵加壓", s1: "貨叉插入棧板", s2: "2:1鏈條倍速升", s3: "內門架高架伸縮", s4: "後傾穩托與平衡", s5: "後輪轉向降放", fulc: "▲ 前軸支點" },
  id: { a: "Tumpuan · Tiang 2:1 · Seimbang", b: "Tinggi Garpu (2×) & Momen", c: "Tahap Aktif", s0: "POMPA BERTEKANAN", s1: "GARPU MASUK PALET", s2: "ANGKAT RANTAI 2:1", s3: "TIANG MEMANJANG", s4: "MIRING & SEIMBANG", s5: "KEMUDI & TURUN", fulc: "▲ TUMPUAN" },
  ja: { a: "前輪支点・2:1マスト・釣合い", b: "揚高(2×)と荷重モーメント", c: "動作段階", s0: "ポンプ加圧", s1: "パレット差込み", s2: "2:1チェーン上昇", s3: "内マスト伸縮", s4: "後傾保持・釣合い", s5: "後輪操舵・降下", fulc: "▲ 前輪支点" },
  fr: { a: "Pivot · Mât 2:1 · Équilibre", b: "Hauteur (2×) & Moment", c: "Étape active", s0: "PRESSION POMPE", s1: "PRISE PALETTE", s2: "LEVAGE CHAÎNE 2:1", s3: "MÂT TÉLESCOPIQUE", s4: "INCLINAISON & ÉQUIL.", s5: "BRAQUAGE & DÉPÔT", fulc: "▲ PIVOT" },
};
function paintForklift(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = FORK_TXT[lg] || FORK_TXT.en, S = forkState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2, T.a, fs); frame(1, st === 2 || st === 3 || st === 4, T.b, fs); frame(2, false, T.c, fs);
  // Col 0: live 2D seesaw fulcrum + telescoping 2:1 mast + tilting load diagram
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, yB = H - 18, sc = Math.min(w * 0.0086, (H - 36) * 0.0155);
    const cx = x0 + w * 0.44;
    // Floor line
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, yB + 2); g.lineTo(x0 + w, yB + 2); g.stroke();
    // Rear counterweight (left) + chassis + FOPS overhead guard
    g.fillStyle = "#1e293b"; g.fillRect(cx - 28 * sc, yB - 19 * sc, 11 * sc, 13 * sc);
    g.fillStyle = "#ea580c"; g.fillRect(cx - 17 * sc, yB - 16 * sc, 28 * sc, 10 * sc);
    g.strokeStyle = "#334155"; g.lineWidth = 1.6;
    g.strokeRect(cx - 16 * sc, yB - 34 * sc, 20 * sc, 18 * sc);
    // Front drive wheel (FULCRUM!) & smaller rear steer wheel
    const fx = cx + 8 * sc;
    g.fillStyle = "#18181b";
    g.beginPath(); g.arc(fx, yB - 5.5 * sc, 6.2 * sc, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx - 20 * sc, yB - 4 * sc, 4.4 * sc, 0, Math.PI * 2); g.fill();
    // Explicit orange fulcrum triangle under front axle!
    g.fillStyle = "#dc2626";
    g.beginPath(); g.moveTo(fx, yB + 1); g.lineTo(fx - 4.5 * sc, yB + 7 * sc); g.lineTo(fx + 4.5 * sc, yB + 7 * sc); g.closePath(); g.fill();
    // Tilting mast + inner telescoping mast + 2:1 carriage & pallet
    g.save();
    g.translate(fx + 6 * sc, yB - 7 * sc);
    g.rotate(-S.tilt);
    g.strokeStyle = "#475569"; g.lineWidth = 3.0;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -32 * sc); g.stroke();
    // Inner mast telescoping upward
    const mExt = S.mastExt * 16 * sc;
    g.strokeStyle = "#ea580c"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(2 * sc, -mExt); g.lineTo(2 * sc, -32 * sc - mExt); g.stroke();
    // Fork carriage + tines + pallet (rises 2x cylinder speed!)
    const fY = -S.lift * 34 * sc;
    g.strokeStyle = "#f97316"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(4 * sc, fY - 9 * sc); g.lineTo(4 * sc, fY); g.lineTo(20 * sc, fY); g.stroke();
    if (S.hasLoad > 0.5) {
      g.fillStyle = "#b45309"; g.fillRect(6 * sc, fY - 12 * sc, 13 * sc, 11 * sc);
    }
    g.restore();
    // Opposing CW vs Load downward arrows in Step 4/5
    if (st === 4 || st === 3) {
      g.strokeStyle = "#0284c7"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(cx - 23 * sc, yB - 28 * sc); g.lineTo(cx - 23 * sc, yB - 21 * sc); g.stroke();
    }
    fit(T.fulc + " · " + Math.round(S.momentPct) + "%", x0 + w * 0.5, H - 5, w, fs2 - 0.5, true, "center", st === 4 ? "#dc2626" : "#ea580c");
  }
  // Col 1: Fork Height (2x cylinder speed) & Load Moment Ratio (%) across 36 s
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = small ? 22 : 26, bot = H - (small ? 17 : 21), h = bot - top;
    const X = (t) => x0 + (t / FORK_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(forkState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.lift, "#ea580c");
    line((s) => s.momentPct / 100, "#0284c7");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(tc), top); g.lineTo(X(tc), bot); g.stroke();
    fit((S.lift * 4.2).toFixed(1) + " m", x0, H - 6, w * 0.48, fs2, true, "left", "#ea580c");
    fit(Math.round(S.momentPct) + "% mom", x0 + w, H - 6, w * 0.50, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#0284c7", "#16a34a", "#d97706", "#ea580c", "#7c3aed", "#dc2626"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintForklift.cols = [0.40, 0.32, 0.28];
export const makeForkliftHud = () => makeHud("forklift", "forklift-hud", "🏗️", "Hide / show diagram", paintForklift);


// ═══════════════ v89: Dump Truck / Rear Tipper (傾卸車・砂石車) HUD ═══════════════
export const DUMP_T = 36, DUMP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function dumpState(t) {
  const tc = ((t % DUMP_T) + DUMP_T) % DUMP_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
  let tip = 0, pressure = 12, latchOpen = 0, gravelIn = 1, gravelOut = 0, tarpClosed = 0, ptoSpin = 0, loadFill = 1;
  if (ph === 0) {
    // Step 1: tarp retracts open, gravel fills into body
    tarpClosed = 0.25 * (1 - sm(u * 2));
    loadFill = 0.18 + 0.82 * sm(u);
    gravelIn = loadFill;
    pressure = 12;
  } else if (ph === 1) {
    // Step 2: PTO engages & pump pressurizes hoist circuit up to 165 bar
    ptoSpin = 1;
    pressure = 12 + 153 * sm(u);
    tip = 0.04 * sm(Math.max(0, (u - 0.65) / 0.35));
    gravelIn = 1;
  } else if (ph === 2) {
    // Step 3: 4-stage telescopic hoist extends sequentially (0.04 -> 0.56 of 48 deg)
    ptoSpin = 1;
    tip = 0.04 + 0.52 * sm(u);
    pressure = 165 + 24 * Math.sin(u * Math.PI);
    gravelIn = 1;
  } else if (ph === 3) {
    // Step 4: body pivots at rear hinge to 48 deg, tailgate unlatches & swings open
    ptoSpin = 1;
    tip = 0.56 + 0.44 * sm(u);
    latchOpen = sm((u - 0.15) / 0.65);
    pressure = 185 - 28 * sm(u);
    gravelIn = 1 - 0.14 * sm(Math.max(0, (u - 0.6) / 0.4));
    gravelOut = 0.14 * sm(Math.max(0, (u - 0.6) / 0.4));
  } else if (ph === 4) {
    // Step 5: peak 48 deg angle — gravel slides out onto ground pile
    ptoSpin = 0.4;
    tip = 1;
    latchOpen = 1;
    pressure = 157 - 72 * sm(u);
    const slide = sm(u);
    gravelIn = Math.max(0.02, 0.86 * (1 - slide));
    gravelOut = 0.14 + 0.86 * slide;
  } else {
    // Step 6: valve returns oil, body lowers smoothly, tailgate latches, tarp closes
    ptoSpin = 0;
    tip = 1 - sm(u / 0.78);
    latchOpen = Math.max(0, 1 - sm((u - 0.55) / 0.25));
    pressure = 85 * (1 - sm(u / 0.5)) + 12;
    gravelIn = 0.02;
    gravelOut = Math.max(0, 1 - sm((u - 0.65) / 0.35));
    tarpClosed = sm(Math.max(0, (u - 0.76) / 0.24));
  }
  const tipDeg = tip * 48;
  return { tc, ph, u, tip, tipDeg, pressure, latchOpen, gravelIn, gravelOut, tarpClosed, ptoSpin, loadFill };
}
const DUMP_TXT = {
  en: {
    t0: "Rear Hinge · 4-Stage Hoist", t1: "Tip Angle & Hoist Pressure",
    s0: "LOAD GRAVEL", s1: "PTO PRESSURIZE", s2: "TELESCOPIC EXTEND", s3: "PIVOT & UNLATCH", s4: "48° DUMP SLIDE", s5: "LOWER & LATCH",
  },
  "zh-TW": {
    t0: "車尾樞軸・四節舉升缸", t1: "舉斗傾角與液壓壓力",
    s0: "裝載砂石入斗", s1: "PTO 泵浦加壓", s2: "四節伸縮頂升", s3: "樞軸翻揚開門", s4: "48° 砂石滑落", s5: "回油降斗鎖門",
  },
  id: {
    t0: "Engsel · Silinder 4 Tahap", t1: "Sudut Jungkit & Tekanan Oli",
    s0: "MUAT KERIKIL", s1: "PTO TEKAN OLI", s2: "TELESKOPIK NAIK", s3: "PUTAR & BUKA", s4: "48° TUANG BATU", s5: "TURUN & KUNCI",
  },
  ja: {
    t0: "後端ヒンジ・4段ホイスト", t1: "ダンプ角・油圧圧力",
    s0: "砕石積込", s1: "PTO加圧", s2: "4段伸縮上昇", s3: "傾倒・尾門開放", s4: "48° 排出滑落", s5: "戻油下降・施錠",
  },
  fr: {
    t0: "Pivot arrière · Vérin 4 étages", t1: "Angle benne & Pression huile",
    s0: "CHARGER GRAVIER", s1: "PTO PRESSION", s2: "VÉRIN 4 ÉTAGES", s3: "PIVOT & PORTE", s4: "48° DÉCHARGE", s5: "DESCENTE & VERROU",
  },
};
function paintDumpTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = DUMP_TXT[lg] || DUMP_TXT.en, S = dumpState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2 && st <= 4, T.t0, fs);
  frame(1, st === 1 || st === 2 || st === 3 || st === 4, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);

  // Col 0: Live side-view schematic of 3-axle dump truck, rear hinge, 4-stage hoist, swinging gate
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, cx = a + (b - a) * 0.50, gy = H - 20;
    const sc = Math.min(w / 165, (H - 42) / 86);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke();
    const fx0 = cx - 56 * sc, fx1 = cx + 62 * sc, fy = gy - 15 * sc;
    g.fillStyle = "#334155"; g.fillRect(fx0, fy, fx1 - fx0, 5.2 * sc);
    // Cab (right side, +X)
    g.fillStyle = "#1d4ed8"; g.fillRect(cx + 28 * sc, fy - 27 * sc, 31 * sc, 27 * sc);
    g.fillStyle = "#bae6fd"; g.fillRect(cx + 44 * sc, fy - 22 * sc, 12 * sc, 11 * sc);
    // 3 axles
    for (const x of [cx - 40 * sc, cx - 19 * sc, cx + 44 * sc]) {
      g.fillStyle = "#111827"; g.beginPath(); g.arc(x, gy - 8.5 * sc, 8.5 * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(x, gy - 8.5 * sc, 3.4 * sc, 0, Math.PI * 2); g.fill();
    }
    const px = cx - 50 * sc, py = fy;
    const ang = -(S.tipDeg * Math.PI) / 180;
    const bx = cx + 21 * sc, by = fy + 2 * sc;
    const ux = px + 72 * sc * Math.cos(ang) - (-21 * sc) * Math.sin(ang);
    const uy = py + 72 * sc * Math.sin(ang) + (-21 * sc) * Math.cos(ang);
    g.strokeStyle = "#0ea5e9"; g.lineWidth = Math.max(2.2, 3.4 * sc);
    g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (ux - bx) * 0.45, by + (uy - by) * 0.45); g.stroke();
    g.strokeStyle = "#94a3b8"; g.lineWidth = Math.max(1.5, 2.0 * sc);
    g.beginPath(); g.moveTo(bx + (ux - bx) * 0.42, by + (uy - by) * 0.42); g.lineTo(ux, uy); g.stroke();
    g.save(); g.translate(px, py); g.rotate(ang);
    if (S.gravelIn > 0.04) {
      g.fillStyle = "#a8a29e";
      g.beginPath();
      g.moveTo(4 * sc, -3 * sc);
      g.lineTo(72 * sc, -3 * sc);
      g.lineTo(64 * sc, -(6 + 22 * S.gravelIn) * sc);
      g.lineTo(20 * sc, -(8 + 24 * S.gravelIn) * sc);
      g.closePath(); g.fill();
    }
    g.fillStyle = "#f59e0b"; g.fillRect(0, -23 * sc, 76 * sc, 21 * sc);
    g.fillStyle = "#d97706"; g.fillRect(72 * sc, -29 * sc, 19 * sc, 4 * sc);
    g.save(); g.translate(2 * sc, -23 * sc); g.rotate(-ang * S.latchOpen);
    g.fillStyle = "#ea580c"; g.fillRect(-3.4 * sc, 0, 3.4 * sc, 21 * sc);
    g.restore();
    g.restore();
    if (S.gravelOut > 0.03) {
      g.fillStyle = "#a8a29e";
      g.beginPath();
      g.moveTo(px - 32 * sc, gy);
      g.quadraticCurveTo(px - 13 * sc, gy - 20 * S.gravelOut * sc, px + 4 * sc, gy);
      g.closePath(); g.fill();
    }
    g.fillStyle = "#dc2626"; g.beginPath(); g.arc(px, py, 3.2 * sc, 0, Math.PI * 2); g.fill();
    fit("● HINGE · " + Math.round(S.tipDeg) + "°", cx, H - 6, w, fs2 - 0.5, true, "center", "#d97706");
  }

  // Col 1: 36 s Dual Chart — Tip Angle & Hoist Pressure
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = bot - top;
    const X = (t) => x0 + (t / DUMP_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(dumpState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.tip, "#d97706");
    line((s) => s.pressure / 210, "#0284c7");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(S.tc), top); g.lineTo(X(S.tc), bot); g.stroke();
    fit(Math.round(S.tipDeg) + "° tip", x0, H - 6, w * 0.48, fs2, true, "left", "#d97706");
    fit(Math.round(S.pressure) + " bar", x0 + w, H - 6, w * 0.50, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#16a34a", "#0284c7", "#0ea5e9", "#d97706", "#ea580c", "#dc2626"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintDumpTruck.cols = [0.40, 0.32, 0.28];
export const makeDumpHud = () => makeHud("dumpTruck", "dump-hud", "🚚", "Hide / show diagram", paintDumpTruck);


// ═══════════════ v90: Aerial Ladder Fire Truck (雲梯消防車) HUD ═══════════════
export const LADDER_T = 36, LADDER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function ladderState(t) {
  const tc = ((t % LADDER_T) + LADDER_T) % LADDER_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
  let outrig = 0, jack = 0, elev = 0, slew = 0, ext = 0, spray = 0, pumpBar = 0;
  if (ph === 0) {
    // Step 1: H-outriggers extend out, jacks lower & level truck
    outrig = sm(u / 0.55);
    jack = sm((u - 0.45) / 0.50);
  } else if (ph === 1) {
    // Step 2: twin elevation cylinders raise ladder from 0 -> 50 deg
    outrig = 1; jack = 1;
    elev = sm(u);
  } else if (ph === 2) {
    // Step 3: turntable slews smoothly toward building (-34 deg yaw)
    outrig = 1; jack = 1; elev = 1;
    slew = sm(u);
  } else if (ph === 3) {
    // Step 4: hydraulic winch pulls cables & 3 nested sections telescope out
    outrig = 1; jack = 1; elev = 1; slew = 1;
    ext = sm(u);
  } else if (ph === 4) {
    // Step 5: subtle elevation trim while cage auto-levels for rescue
    outrig = 1; jack = 1; slew = 1; ext = 1;
    elev = 1 - 0.16 * Math.sin(u * Math.PI);
  } else {
    // Step 6: PTO fire pump ramps to 10 bar & waterway monitor sprays water jet
    outrig = 1; jack = 1; elev = 1; slew = 1; ext = 1;
    pumpBar = 10.5 * sm(u / 0.25) * (1 - 0.15 * sm((u - 0.85) / 0.15));
    spray = sm((u - 0.12) / 0.18) * (1 - sm((u - 0.90) / 0.10));
  }
  const elevDeg = elev * 46;
  const reachM = 11 + ext * 21; // 11 m stowed -> 32 m extended
  const tipH = 3.6 + reachM * Math.sin((elevDeg * Math.PI) / 180);
  return { tc, ph, u, outrig, jack, elev, elevDeg, slew, ext, spray, pumpBar, reachM, tipH };
}
const LADDER_TXT = {
  en: {
    t0: "Outriggers · 4-Sec Truss · Cage", t1: "Tip Height (m) & Water Pump",
    s0: "OUTRIGGERS LEVEL", s1: "RAISE LADDER", s2: "SLEW TURNTABLE", s3: "WINCH TELESCOPE", s4: "CAGE AUTO-LEVEL", s5: "WATERWAY SPRAY",
  },
  "zh-TW": {
    t0: "支腳調平・四節雲梯・水平籃", t1: "梯頂高度 (m) 與消防泵壓",
    s0: "支腳展開調平", s1: "雙缸仰角舉升", s2: "轉盤迴轉對準", s3: "鋼索同步伸長", s4: "吊籃自動水平", s5: "水砲高壓射水",
  },
  id: {
    t0: "Penopang · Tangga 4 Seksi", t1: "Tinggi Ujung (m) & Pompa Air",
    s0: "KAKI PENOPANG", s1: "ANGKAT TANGGA", s2: "PUTAR MEJA", s3: "PANJANGKAN KABEL", s4: "KERANJANG RATA", s5: "SEMPROT AIR",
  },
  ja: {
    t0: "アウトリガー・4段トラス・水平籃", t1: "先端高さ (m) ・ポンプ圧",
    s0: "アウトリガー接地", s1: "はしご起立", s2: "ターンテーブル旋回", s3: "ウインチ伸長", s4: "バスケット水平", s5: "先端モニター放水",
  },
  fr: {
    t0: "Stabilisateurs · Échelle · Nacelle", t1: "Hauteur (m) & Pompe eau",
    s0: "STABILISATEURS", s1: "DRESSAGE ÉCHELLE", s2: "ROTATION TOURELLE", s3: "TREUIL TÉLESCOPE", s4: "NACELLE NIVEAU", s5: "JET MONITOR",
  },
};
function paintLadderTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = LADDER_TXT[lg] || LADDER_TXT.en, S = ladderState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st === 1 || st === 3 || st === 5, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);

  // Col 0: Live side-view schematic of fire truck + outriggers + 4-sec ladder + auto-leveling cage + water arc
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, cx = a + (b - a) * 0.44, gy = H - 19;
    const sc = Math.min(w / 185, (H - 42) / 92);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke();
    // Truck body + crimson cab
    const bx = cx - 44 * sc, by = gy - 26 * sc;
    g.fillStyle = "#dc2626"; g.fillRect(bx, by, 72 * sc, 16 * sc);
    g.fillStyle = "#f8fafc"; g.fillRect(bx, by + 7 * sc, 72 * sc, 3 * sc);
    g.fillStyle = "#cbd5e1"; g.fillRect(bx + 12 * sc, by + 2 * sc, 34 * sc, 12 * sc);
    g.fillStyle = "#bae6fd"; g.fillRect(bx + 56 * sc, by + 2 * sc, 13 * sc, 7 * sc);
    // Outrigger jack legs
    if (S.outrig > 0.05) {
      g.fillStyle = "#f59e0b";
      for (const ox of [bx + 8 * sc, bx + 48 * sc]) {
        g.fillRect(ox, gy - 11 * sc, 4 * sc, 11 * sc * S.jack);
      }
    }
    // 3 axles
    for (const wx of [bx + 10 * sc, bx + 25 * sc, bx + 58 * sc]) {
      g.fillStyle = "#111827"; g.beginPath(); g.arc(wx, gy - 6.5 * sc, 6.5 * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(wx, gy - 6.5 * sc, 2.5 * sc, 0, Math.PI * 2); g.fill();
    }
    // Rear turntable + telescoping lattice ladder
    const px = bx + 11 * sc, py = by - 2 * sc;
    const ang = -(S.elevDeg * Math.PI) / 180;
    const len = (50 + 48 * S.ext) * sc;
    const tx = px + len * Math.cos(ang), ty = py + len * Math.sin(ang);
    // Elevation cylinder
    g.strokeStyle = "#0ea5e9"; g.lineWidth = Math.max(1.8, 2.5 * sc);
    g.beginPath(); g.moveTo(px + 12 * sc, py + 3 * sc); g.lineTo(px + 24 * sc * Math.cos(ang), py + 24 * sc * Math.sin(ang)); g.stroke();
    // Ladder truss
    g.strokeStyle = "#64748b"; g.lineWidth = Math.max(3, 5.5 * sc);
    g.beginPath(); g.moveTo(px, py); g.lineTo(tx, ty); g.stroke();
    g.strokeStyle = "#e2e8f0"; g.lineWidth = Math.max(1.4, 2.5 * sc);
    g.beginPath(); g.moveTo(px, py); g.lineTo(tx, ty); g.stroke();
    // Auto-leveling rescue cage (ALWAYS horizontal!)
    g.fillStyle = "#ea580c"; g.fillRect(tx - 4 * sc, ty - 7 * sc, 11 * sc, 8 * sc);
    // Water jet arc in Step 6
    if (S.spray > 0.05) {
      g.strokeStyle = "#06b6d4"; g.lineWidth = Math.max(1.8, 2.4 * sc);
      g.beginPath();
      g.moveTo(tx + 7 * sc, ty - 4 * sc);
      g.quadraticCurveTo(tx + 24 * sc, ty - 14 * sc, tx + 38 * sc, ty + 6 * sc);
      g.stroke();
    }
    fit(Math.round(S.elevDeg) + "° · " + S.tipH.toFixed(0) + " m", a + (b - a) * 0.5, H - 6, w, fs2 - 0.5, true, "center", "#dc2626");
  }

  // Col 1: 36 s Dual Chart — Tip Height (red) & Pump Pressure (blue)
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = bot - top;
    const X = (t) => x0 + (t / LADDER_T) * w;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(i * 6), top); g.lineTo(X(i * 6), bot); g.stroke(); }
    g.strokeStyle = C.mute; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(ladderState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => (s.tipH - 3) / 28, "#dc2626");
    line((s) => s.pumpBar / 12, "#0284c7");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(S.tc), top); g.lineTo(X(S.tc), bot); g.stroke();
    fit(S.tipH.toFixed(1) + " m", x0, H - 6, w * 0.48, fs2, true, "left", "#dc2626");
    fit(S.pumpBar.toFixed(1) + " bar", x0 + w, H - 6, w * 0.50, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#f59e0b", "#dc2626", "#475569", "#0ea5e9", "#ea580c", "#06b6d4"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintLadderTruck.cols = [0.40, 0.32, 0.28];
export const makeLadderHud = () => makeHud("ladderTruck", "ladder-hud", "🚒", "Hide / show diagram", paintLadderTruck);

// ── v91: Truck-Mounted Concrete Boom Pump (混凝土泵浦車) live 2D schematic + twin-piston S-tube & flow HUD ──
export const BOOM_T = 36;
export const BOOM_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function boomState(t) {
  const tc = ((t % BOOM_T) + BOOM_T) % BOOM_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
  let outrig = 0, jack = 0, unfold = 0, slew = 0, hopFill = 0, agSpin = 0, pumpOn = 0, flow = 0;
  if (ph === 0) {
    outrig = sm(u / 0.55);
    jack = sm((u - 0.45) / 0.50);
  } else if (ph === 1) {
    outrig = 1; jack = 1;
    unfold = sm(u);
  } else if (ph === 2) {
    outrig = 1; jack = 1; unfold = 1;
    slew = sm(u);
  } else if (ph === 3) {
    outrig = 1; jack = 1; unfold = 1; slew = 1;
    hopFill = sm(u / 0.70);
    agSpin = 1;
  } else if (ph === 4) {
    outrig = 1; jack = 1; unfold = 1; slew = 1; hopFill = 1; agSpin = 1;
    pumpOn = sm(u / 0.15);
    flow = 0.35 * sm((u - 0.30) / 0.50);
  } else {
    outrig = 1; jack = 1; unfold = 1; slew = 1; hopFill = 1; agSpin = 1;
    pumpOn = 1;
    flow = 0.35 + 0.65 * sm(u / 0.25) * (1 - 0.10 * sm((u - 0.90) / 0.10));
  }
  const strokePhase = pumpOn > 0.05 ? (tc * 1.6) % 2 : 0;
  const sSide = strokePhase < 1 ? -1 : 1;
  const strokeU = strokePhase < 1 ? strokePhase : strokePhase - 1;
  const pA = pumpOn > 0.05 ? (strokePhase < 1 ? strokeU : 1 - strokeU) : 0.2;
  const pB = pumpOn > 0.05 ? (strokePhase < 1 ? 1 - strokeU : strokeU) : 0.8;
  const pressBar = pumpOn * (68 + 14 * Math.sin(strokeU * Math.PI));
  const rateM3h = flow * 145;
  return { tc, ph, u, outrig, jack, unfold, slew, hopFill, agSpin, pumpOn, flow, sSide, pA, pB, pressBar, rateM3h };
}
const BOOM_TXT = {
  "zh-TW": {
    t0: "Z 型折臂・S 閥雙缸", t1: "泵壓 (bar) & 排量",
    s0: "支腿展開調平", s1: "Z 型折臂展開", s2: "轉台迴轉定位", s3: "料斗進料攪拌", s4: "雙缸 S 閥交替", s5: "管路壓送澆置",
  },
  en: {
    t0: "Z-Boom · S-Tube Pump", t1: "Pressure (bar) & Flow",
    s0: "OUTRIGGERS LEVEL", s1: "Z-BOOM UNFOLD", s2: "TURRET SLEW", s3: "HOPPER AGITATE", s4: "S-TUBE & PISTONS", s5: "END HOSE POUR",
  },
  id: {
    t0: "Lengan Z · Katup S", t1: "Tekanan & Aliran",
    s0: "KAKI PENSTABIL", s1: "BUKA LENGAN Z", s2: "PUTAR MENARA", s3: "ADUK CORONG", s4: "PISTON & KATUP S", s5: "TUANG SELANG",
  },
  ja: {
    t0: "Z型ブーム・Sチューブ", t1: "圧送圧 & 吐出量",
    s0: "アウトリガー水平", s1: "Z型ブーム展開", s2: "ターレット旋回", s3: "ホッパー撹拌", s4: "2連ピストン/S弁", s5: "先端ホース打設",
  },
  fr: {
    t0: "Flèche Z · Tube en S", t1: "Pression & Débit",
    s0: "STABILISATEURS", s1: "DÉPLIAGE EN Z", s2: "ORIENTATION", s3: "TRÉMIE & BRASSAGE", s4: "PISTONS & TUBE S", s5: "COULAGE TUYAU",
  },
};
function paintBoomPump(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = BOOM_TXT[lg] || BOOM_TXT.en, S = boomState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st === 4 || st === 5, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);

  // Col 0: Live side-view Z-fold boom + 4-axle truck + hopper + end hose concrete pour
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, cx = a + (b - a) * 0.42, gy = H - 19;
    const sc = Math.min(w / 185, (H - 42) / 92);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke();
    const bx = cx - 44 * sc, by = gy - 25 * sc;
    // 4-axle chassis + cab + rear hopper
    g.fillStyle = "#f59e0b"; g.fillRect(bx, by, 72 * sc, 13 * sc);
    g.fillStyle = "#ea580c"; g.fillRect(bx + 54 * sc, by - 9 * sc, 18 * sc, 21 * sc);
    g.fillStyle = "#bae6fd"; g.fillRect(bx + 60 * sc, by - 6 * sc, 10 * sc, 8 * sc);
    g.fillStyle = "#64748b"; g.fillRect(bx - 12 * sc, by - 2 * sc, 13 * sc, 15 * sc);
    if (S.hopFill > 0.05) {
      g.fillStyle = "#94a3b8"; g.fillRect(bx - 10 * sc, by + (11 - 10 * S.hopFill) * sc, 9 * sc, 10 * S.hopFill * sc);
    }
    if (S.outrig > 0.05) {
      g.fillStyle = "#eab308";
      for (const ox of [bx + 6 * sc, bx + 48 * sc]) g.fillRect(ox, gy - 11 * sc, 4 * sc, 11 * sc * S.jack);
    }
    for (const wx of [bx + 8 * sc, bx + 20 * sc, bx + 46 * sc, bx + 58 * sc]) {
      g.fillStyle = "#111827"; g.beginPath(); g.arc(wx, gy - 6 * sc, 6 * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(wx, gy - 6 * sc, 2.2 * sc, 0, Math.PI * 2); g.fill();
    }
    // 4-section Z-fold articulated boom
    const px0 = bx + 42 * sc, py0 = by - 4 * sc, u = S.unfold;
    const th1 = -Math.PI + 0.08 + 1.92 * u; // stowed pointing left (-PI) -> raised up-right (-1.14)
    const L1 = 36 * sc, L2 = 30 * sc, L3 = 26 * sc, L4 = 22 * sc;
    const x1 = px0 + L1 * Math.cos(th1), y1 = py0 + L1 * Math.sin(th1);
    const th2 = th1 + Math.PI * (0.96 - 0.72 * u);
    const x2 = x1 + L2 * Math.cos(th2), y2 = y1 + L2 * Math.sin(th2);
    const th3 = th2 - Math.PI * (0.94 - 0.76 * u);
    const x3 = x2 + L3 * Math.cos(th3), y3 = y2 + L3 * Math.sin(th3);
    const th4 = th3 + Math.PI * (0.86 - 0.58 * u);
    const x4 = x3 + L4 * Math.cos(th4), y4 = y3 + L4 * Math.sin(th4);
    g.strokeStyle = "#f97316"; g.lineWidth = Math.max(2.2, 3.6 * sc); g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(px0, py0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.stroke();
    g.strokeStyle = S.flow > 0.1 ? "#0ea5e9" : "#cbd5e1"; g.lineWidth = Math.max(1.1, 1.5 * sc);
    g.beginPath(); g.moveTo(px0, py0 + 2 * sc); g.lineTo(x1, y1 + 2 * sc); g.lineTo(x2, y2 + 2 * sc); g.lineTo(x3, y3 + 2 * sc); g.lineTo(x4, y4 + 2 * sc); g.stroke();
    // End hose & concrete pour stream
    g.strokeStyle = "#334155"; g.lineWidth = Math.max(1.8, 2.5 * sc);
    g.beginPath(); g.moveTo(x4, y4); g.lineTo(x4, Math.min(gy - 2, y4 + 14 * sc)); g.stroke();
    if (S.flow > 0.1) {
      g.strokeStyle = "#64748b"; g.lineWidth = Math.max(2.2, 3.2 * sc);
      g.beginPath(); g.moveTo(x4, y4 + 14 * sc); g.lineTo(x4, Math.min(gy - 1, y4 + (14 + 24 * S.flow) * sc)); g.stroke();
    }
    fit(`S-Tube: ${S.sSide < 0 ? "Cyl A" : "Cyl B"} · ${Math.round(S.rateM3h)} m³/h`, cx, H - 6, w, fs2, true, "center", "#f97316");
  }

  // Col 1: 36 s Pumping Pressure (bar) & Flow Rate (m³/h)
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = Math.max(24, bot - top);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const X = (t) => x0 + (t / 36) * w;
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(boomState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.pressBar / 95, "#dc2626");
    line((s) => s.rateM3h / 160, "#0284c7");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(S.tc), top); g.lineTo(X(S.tc), bot); g.stroke();
    fit(S.pressBar.toFixed(0) + " bar", x0, H - 6, w * 0.48, fs2, true, "left", "#dc2626");
    fit(S.rateM3h.toFixed(0) + " m³/h", x0 + w, H - 6, w * 0.50, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#eab308", "#f97316", "#475569", "#64748b", "#dc2626", "#0ea5e9"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintBoomPump.cols = [0.40, 0.32, 0.28];
export const makeBoomPumpHud = () => makeHud("boomPump", "boom-hud", "🏗️", "Hide / show diagram", paintBoomPump);

// ── v92: Hammerhead Tower Crane (塔式起重機) live 2D elevation + Load-Radius Capacity Chart HUD ──
export const TOWER_T = 36;
export const TOWER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function towerState(t) {
  const tc = ((t % TOWER_T) + TOWER_T) % TOWER_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
  let hoist = 0, trolley = 0.28, slew = 0, climb = 0, insert = 0, balPulse = 0;
  if (ph === 0) {
    // Step 1: Foundation & mast carry static load at inner radius
    hoist = 0.12 * sm(u);
    trolley = 0.28;
  } else if (ph === 1) {
    // Step 2: Hoist winch raises hook block & steel beam
    hoist = 0.12 + 0.68 * sm(u);
    trolley = 0.28;
  } else if (ph === 2) {
    // Step 3: Trolley traverses outward along jib rails (radius 18m -> 52m)
    hoist = 0.80;
    trolley = 0.28 + 0.62 * sm(u);
  } else if (ph === 3) {
    // Step 4: Slewing ring rotates jib + counter-jib smoothly (+52 deg)
    hoist = 0.80;
    trolley = 0.90;
    slew = sm(u);
  } else if (ph === 4) {
    // Step 5: Counterweight balances load moment; trolley sweeps to show capacity vs radius
    hoist = 0.78 - 0.12 * Math.sin(u * Math.PI);
    trolley = 0.90 - 0.42 * Math.sin(u * Math.PI);
    slew = 1;
    balPulse = Math.sin(u * Math.PI);
  } else {
    // Step 6: Climbing frame jacks upper crane up 1 bay & new mast section slides in!
    hoist = 0.85;
    trolley = 0.34;
    slew = 1 - 0.35 * sm(u / 0.3);
    climb = sm(u / 0.45);
    insert = sm((u - 0.40) / 0.45);
  }
  const radiusM = 12 + trolley * 48; // 12 m .. 60 m
  const maxCapT = Math.min(16, 240 / radiusM); // Load-moment hyperbola: M_max = 240 t·m, capped at 16 t
  const loadT = 4.2;
  const momentTm = loadT * radiusM;
  return { tc, ph, u, hoist, trolley, slew, climb, insert, balPulse, radiusM, maxCapT, loadT, momentTm };
}
const TOWER_TXT = {
  "zh-TW": {
    t0: "塔吊・小車・頂升", t1: "載重曲線 (t vs m)",
    s0: "基礎錨固承重", s1: "捲揚起升重物", s2: "小車外移變幅", s3: "360° 轉台迴轉", s4: "配重力矩平衡", s5: "液壓頂升加節",
  },
  en: {
    t0: "Jib · Trolley · Climb", t1: "Load Chart (t vs m)",
    s0: "MAST & ANCHORAGE", s1: "HOIST LOAD", s2: "TROLLEY OUT", s3: "360° SLEW", s4: "MOMENT BALANCE", s5: "HYDRAULIC CLIMB",
  },
  id: {
    t0: "Lengan · Troli · Panjat", t1: "Kurva Beban (t vs m)",
    s0: "PONDASI & MENARA", s1: "ANGKAT BEBAN", s2: "TROLI KELUAR", s3: "PUTAR 360°", s4: "SEIMBANG MOMEN", s5: "PANJAT HIDROLIK",
  },
  ja: {
    t0: "ジブ・トロリー・頂昇", t1: "定格荷重曲線 (t-m)",
    s0: "基礎アンカー支持", s1: "巻上揚重", s2: "トロリー横行", s3: "360° 旋回", s4: "モーメント釣合", s5: "油圧クライミング",
  },
  fr: {
    t0: "Flèche · Chariot · Mât", t1: "Courbe de charge",
    s0: "MASSIF & MÂT", s1: "LEVAGE CHARGE", s2: "CHARIOT AVANT", s3: "ORIENTATION 360°", s4: "ÉQUILIBRE MOMENT", s5: "TÉLESCOPAGE",
  },
};
function paintTowerCrane(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TOWER_TXT[lg] || TOWER_TXT.en, S = towerState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st === 2 || st === 4, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);

  // Col 0: Live side-view tower crane elevation + trolley + hoist + climbing cage
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, gy = H - 19;
    const sc = Math.min(w / 168, (H - 42) / 96);
    const mx = a + (b - a) * 0.36;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke();
    // Foundation pad
    g.fillStyle = "#64748b"; g.fillRect(mx - 16 * sc, gy - 7 * sc, 32 * sc, 7 * sc);
    // Lattice mast + jacking lift
    const liftY = S.climb * 12 * sc;
    const topY = gy - 62 * sc - liftY;
    g.strokeStyle = "#eab308"; g.lineWidth = Math.max(1.8, 2.4 * sc);
    g.strokeRect(mx - 5 * sc, topY, 10 * sc, gy - 7 * sc - topY);
    // Climbing cage (orange)
    g.strokeStyle = "#f97316"; g.lineWidth = 1.8;
    g.strokeRect(mx - 8 * sc, topY + 6 * sc, 16 * sc, 16 * sc);
    // New mast section sliding in during Step 6
    if (S.climb > 0.25) {
      g.fillStyle = "#facc15";
      const nx = mx + (1 - S.insert) * 26 * sc - 4 * sc;
      g.fillRect(nx, topY + 10 * sc, 8 * sc, 10 * sc);
    }
    // Tower head A-frame + pendants
    const headY = topY - 14 * sc;
    g.strokeStyle = "#dc2626"; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(mx - 4 * sc, topY); g.lineTo(mx, headY); g.lineTo(mx + 4 * sc, topY); g.stroke();
    g.beginPath(); g.moveTo(mx, headY); g.lineTo(mx + 74 * sc, topY); g.moveTo(mx, headY); g.lineTo(mx - 34 * sc, topY); g.stroke();
    // Horizontal jib + counter-jib + counterweights
    g.fillStyle = "#f59e0b"; g.fillRect(mx - 36 * sc, topY - 4 * sc, 118 * sc, 5 * sc);
    g.fillStyle = "#334155"; g.fillRect(mx - 36 * sc, topY - 11 * sc, 16 * sc, 10 * sc);
    // Trolley + hoist ropes + hook + load
    const trx = mx + (14 + S.trolley * 62) * sc;
    g.fillStyle = "#2563eb"; g.fillRect(trx - 4 * sc, topY + 1 * sc, 8 * sc, 4 * sc);
    const hookY = topY + (48 - S.hoist * 30) * sc;
    g.strokeStyle = "#06b6d4"; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(trx - 1.5 * sc, topY + 5 * sc); g.lineTo(trx - 1.5 * sc, hookY); g.moveTo(trx + 1.5 * sc, topY + 5 * sc); g.lineTo(trx + 1.5 * sc, hookY); g.stroke();
    g.fillStyle = "#ef4444"; g.fillRect(trx - 8 * sc, hookY + 2 * sc, 16 * sc, 4 * sc);
    fit(`R: ${S.radiusM.toFixed(0)} m · Max ${S.maxCapT.toFixed(1)} t`, a + (b - a) * 0.5, H - 6, w, fs2, true, "center", "#d97706");
  }

  // Col 1: Load Chart — Capacity (t) vs Radius (m) hyperbola with live trolley operating point!
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = Math.max(24, bot - top);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const X = (r) => x0 + ((r - 10) / 52) * w;
    const Y = (cap) => bot - _tc01(cap / 17) * h;
    // Safe capacity envelope hyperbola
    g.strokeStyle = "#dc2626"; g.lineWidth = 1.8; g.beginPath();
    for (let i = 0; i <= 50; i++) {
      const r = 12 + (i / 50) * 48;
      const cap = Math.min(16, 240 / r);
      i ? g.lineTo(X(r), Y(cap)) : g.moveTo(X(r), Y(cap));
    }
    g.stroke();
    // Actual load line (4.2 t) & live operating dot
    g.strokeStyle = "#0ea5e9"; g.setLineDash([3, 2]); g.beginPath();
    g.moveTo(x0, Y(S.loadT)); g.lineTo(x0 + w, Y(S.loadT)); g.stroke(); g.setLineDash([]);
    const px = X(S.radiusM), pyCap = Y(S.maxCapT), pyLoad = Y(S.loadT);
    g.strokeStyle = C.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(px, top); g.lineTo(px, bot); g.stroke();
    g.fillStyle = "#dc2626"; g.beginPath(); g.arc(px, pyCap, 3.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0ea5e9"; g.beginPath(); g.arc(px, pyLoad, 3.2, 0, Math.PI * 2); g.fill();
    fit(`${S.loadT.toFixed(1)}t / ${S.maxCapT.toFixed(1)}t`, x0, H - 6, w * 0.56, fs2, true, "left", "#dc2626");
    fit(`${S.momentTm.toFixed(0)} t·m`, x0 + w, H - 6, w * 0.44, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#64748b", "#16a34a", "#2563eb", "#475569", "#dc2626", "#f97316"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintTowerCrane.cols = [0.40, 0.32, 0.28];
export const makeTowerCraneHud = () => makeHud("towerCrane", "tower-hud", "🏗️", "Hide / show diagram", paintTowerCrane);

// ── v93: Articulating Aerial Ladder Truck (曲折雲梯消防車) live 2D schematic + Knuckle Bend & Pump HUD ──
export const ARTIC_T = 36;
export const ARTIC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function articState(t) {
  const tc = ((t % ARTIC_T) + ARTIC_T) % ARTIC_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
  let outrig = 0, jack = 0, elev = 0, slew = 0, ext = 0, bend = 0, pumpBar = 0, spray = 0;
  if (ph === 0) {
    outrig = sm(u / 0.55);
    jack = sm((u - 0.45) / 0.50);
  } else if (ph === 1) {
    outrig = 1; jack = 1;
    elev = sm(u);
  } else if (ph === 2) {
    outrig = 1; jack = 1; elev = 1;
    slew = sm(u * 0.9);
    ext = sm(u);
  } else if (ph === 3) {
    // Step 4: Articulation cylinder bends the upper ladder arm downward up to 72°!
    outrig = 1; jack = 1; elev = 1; slew = 1; ext = 1;
    bend = sm(u);
  } else if (ph === 4) {
    // Step 5: Cage auto-levels while upper arm trims slightly over roof parapet into courtyard
    outrig = 1; jack = 1; elev = 1; slew = 1; ext = 1;
    bend = 1 - 0.14 * Math.sin(u * Math.PI);
  } else {
    // Step 6: Mid-ship PTO fire pump ramps to 10 bar & cage monitor sprays downward over parapet!
    outrig = 1; jack = 1; elev = 1; slew = 1; ext = 1; bend = 1;
    pumpBar = 10.5 * sm(u / 0.25) * (1 - 0.12 * sm((u - 0.88) / 0.12));
    spray = sm((u - 0.12) / 0.18) * (1 - sm((u - 0.90) / 0.10));
  }
  const elevDeg = elev * 50;
  const bendDeg = bend * 72; // downward articulation relative to main ladder!
  return { tc, ph, u, outrig, jack, elev, slew, ext, bend, pumpBar, spray, elevDeg, bendDeg };
}
const ARTIC_TXT = {
  "zh-TW": {
    t0: "曲折關節・越牆救援", t1: "曲折角 (°) & 水壓",
    s0: "Vario 支腿調平", s1: "雙缸舉升主梯", s2: "迴轉並伸展主梯", s3: "曲折臂下彎 72°", s4: "吊籃自動水平", s5: "曲折幹管射水",
  },
  en: {
    t0: "Knuckle Bend · Parapet", t1: "Bend (°) & Pump (bar)",
    s0: "VARIO OUTRIGGERS", s1: "RAISE MAIN TRUSS", s2: "SLEW & TELESCOPE", s3: "BEND UPPER ARM", s4: "CAGE AUTO-LEVEL", s5: "MONITOR SPRAY",
  },
  id: {
    t0: "Sendi Tekuk · Atap", t1: "Sudut Tekuk & Tekanan",
    s0: "KAKI PENSTABIL", s1: "ANGKAT TANGGA", s2: "PUTAR & ULUR", s3: "TEKUK LENGAN ATAS", s4: "RATA OTOMATIS", s5: "SEMPROT NOSEL",
  },
  ja: {
    t0: "屈折関節・屋上越え", t1: "屈折角 (°) & 放水圧",
    s0: "アウトリガー水平", s1: "主はしご起立", s2: "旋回・伸長", s3: "先端アーム屈折", s4: "バスケット水平", s5: "モニター放水",
  },
  fr: {
    t0: "Bras brisé · Acrotère", t1: "Angle (°) & Pression",
    s0: "STABILISATEURS", s1: "DRESSAGE ÉCHELLE", s2: "ORIENT. & TÉLESC.", s3: "PLIAGE BRAS SUP.", s4: "NIVEAU NACELLE", s5: "LANCE MONITOR",
  },
};
function paintArticLadder(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ARTIC_TXT[lg] || ARTIC_TXT.en, S = articState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st === 3 || st === 5, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);

  // Col 0: Side-view fire truck + main ladder + bending orange upper arm clearing a roof parapet + auto-level cage!
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, cx = a + (b - a) * 0.40, gy = H - 19;
    const sc = Math.min(w / 185, (H - 42) / 96);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke();
    // Building parapet silhouette on right to illustrate clearing the roof barrier!
    const wallX = cx + 52 * sc;
    g.fillStyle = C.grid; g.fillRect(wallX, gy - 48 * sc, 7 * sc, 48 * sc);
    // Truck body
    const bx = cx - 54 * sc, by = gy - 25 * sc;
    g.fillStyle = "#dc2626"; g.fillRect(bx, by, 70 * sc, 15 * sc);
    g.fillStyle = "#f8fafc"; g.fillRect(bx, by + 6 * sc, 70 * sc, 3 * sc);
    g.fillStyle = "#bae6fd"; g.fillRect(bx + 54 * sc, by + 2 * sc, 13 * sc, 7 * sc);
    if (S.outrig > 0.05) {
      g.fillStyle = "#eab308";
      for (const ox of [bx + 8 * sc, bx + 46 * sc]) g.fillRect(ox, gy - 10 * sc, 4 * sc, 10 * sc * S.jack);
    }
    for (const wx of [bx + 10 * sc, bx + 24 * sc, bx + 56 * sc]) {
      g.fillStyle = "#111827"; g.beginPath(); g.arc(wx, gy - 6 * sc, 6 * sc, 0, Math.PI * 2); g.fill();
    }
    // Main telescoping ladder from rear turntable
    const px = bx + 12 * sc, py = by - 2 * sc;
    const a1 = -(S.elevDeg * Math.PI) / 180;
    const L1 = (46 + 44 * S.ext) * sc;
    const kx = px + L1 * Math.cos(a1), ky = py + L1 * Math.sin(a1);
    g.strokeStyle = "#94a3b8"; g.lineWidth = Math.max(2.2, 3.6 * sc); g.lineCap = "round";
    g.beginPath(); g.moveTo(px, py); g.lineTo(kx, ky); g.stroke();
    // Knuckle joint dot (amber)
    g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(kx, ky, 3.2 * sc, 0, Math.PI * 2); g.fill();
    // Articulating upper arm bending downward by bendDeg!
    const a2 = a1 + (S.bendDeg * Math.PI) / 180;
    const L2 = 26 * sc;
    const tx = kx + L2 * Math.cos(a2), ty = ky + L2 * Math.sin(a2);
    g.strokeStyle = "#f97316"; g.lineWidth = Math.max(2.2, 3.4 * sc);
    g.beginPath(); g.moveTo(kx, ky); g.lineTo(tx, ty); g.stroke();
    // Auto-leveled rescue cage (stays 0° flat!)
    g.fillStyle = "#ea580c"; g.fillRect(tx - 4 * sc, ty - 6 * sc, 10 * sc, 8 * sc);
    // Water spray arc in Step 6
    if (S.spray > 0.08) {
      g.strokeStyle = "#06b6d4"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(tx + 6 * sc, ty - 3 * sc);
      g.quadraticCurveTo(tx + 18 * sc, ty - 6 * sc, tx + 24 * sc, Math.min(gy - 2, ty + 18 * sc));
      g.stroke();
    }
    fit(`Elev ${S.elevDeg.toFixed(0)}° · Bend -${S.bendDeg.toFixed(0)}°`, a + (b - a) * 0.5, H - 6, w, fs2, true, "center", "#ea580c");
  }

  // Col 1: 36 s Articulation Bend Angle (°) & Water Pump Pressure (bar)
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = Math.max(24, bot - top);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const X = (t) => x0 + (t / 36) * w;
    const line = (f, col) => { g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - _tc01(f(articState(t))) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke(); };
    line((s) => s.bendDeg / 80, "#f97316");
    line((s) => s.pumpBar / 12, "#0284c7");
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(S.tc), top); g.lineTo(X(S.tc), bot); g.stroke();
    fit("-" + S.bendDeg.toFixed(0) + "°", x0, H - 6, w * 0.48, fs2, true, "left", "#f97316");
    fit(S.pumpBar.toFixed(1) + " bar", x0 + w, H - 6, w * 0.50, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#eab308", "#0284c7", "#475569", "#f97316", "#ea580c", "#06b6d4"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintArticLadder.cols = [0.40, 0.32, 0.28];
export const makeArticLadderHud = () => makeHud("articulatingLadder", "artic-hud", "🚒", "Hide / show diagram", paintArticLadder);

// ── v94: Tandem Vibratory Road Roller (壓路機) live 2D schematic + vibration / compaction HUD ──
export const ROLLER_T = 36;
export const ROLLER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function rollerState(t) {
  const tc = ((t % ROLLER_T) + ROLLER_T) % ROLLER_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const engine = ph === 0 ? sm(0.1, 0.8, u) : 1;
  const travel = Math.max(0, tc - 6) * 0.55 * (ph >= 1 ? 1 : 0);
  const steer = ph === 2 ? Math.sin(u * Math.PI * 2) : 0;
  const vib = ph >= 3 ? (ph === 3 ? sm(0.05, 0.5, u) : 1) : 0;
  const spray = ph === 4 ? sm(0.05, 0.4, u) : ph === 5 ? 1 : 0;
  const passes = ph === 5 ? 1 + Math.floor(u * 4) : ph > 5 ? 4 : 0;
  const density = 90 + (ph >= 3 ? 3 * vib : 0) + (ph === 5 ? 5 * sm(0, 1, u) : 0);
  const freq = vib * 50, amp = vib * 0.8;
  return { tc, ph, u, engine, travel, steer, vib, spray, passes, density, freq, amp };
}
const ROLLER_TXT = {
  "zh-TW": { t0: "雙鋼輪・鉸接轉向", t1: "振幅・頻率與壓實度", s0: "柴油引擎驅動泵", s1: "靜液壓驅動鋼輪", s2: "鉸接轉向", s3: "偏心軸起振", s4: "灑水與刮泥板", s5: "多遍壓實密實" },
  en: { t0: "Tandem Drums · Articulated", t1: "Amplitude · Frequency · Density", s0: "ENGINE & PUMPS", s1: "DRUM DRIVE", s2: "ARTICULATED STEER", s3: "ECCENTRIC VIBRATION", s4: "SPRAY & SCRAPERS", s5: "COMPACTION PASSES" },
  id: { t0: "Drum Ganda · Artikulasi", t1: "Amplitudo · Frekuensi · Kepadatan", s0: "MESIN & POMPA", s1: "PENGGERAK DRUM", s2: "KEMUDI ARTIKULASI", s3: "GETARAN EKSENTRIK", s4: "SEMPROT & PENGIKIS", s5: "LINTASAN PEMADATAN" },
  ja: { t0: "タンデム・中折れ操舵", t1: "振幅・振動数と締固め度", s0: "エンジンとポンプ", s1: "ドラム駆動", s2: "中折れステアリング", s3: "偏心軸の起振", s4: "散水とスクレーパ", s5: "転圧パス" },
  fr: { t0: "Tandem · Articulé", t1: "Amplitude · Fréquence · Densité", s0: "MOTEUR & POMPES", s1: "ENTRAÎNEMENT", s2: "DIRECTION ARTICULÉE", s3: "VIBRATION EXCENTRIQUE", s4: "ARROSAGE & RACLEURS", s5: "PASSES DE COMPACTAGE" },
};
function paintRoadRoller(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ROLLER_TXT[lg] || ROLLER_TXT.en, S = rollerState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 2 || st === 3, T.t0, fs);
  frame(1, st >= 3, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  // Col 0: side view of tandem roller with articulated joint, eccentric weight and asphalt layers
  {
    const [a, b] = cols[0], x0 = a + 6, w = b - a - 12, cx = a + (b - a) * 0.5, gy = H - 22;
    const sc = Math.min(w / 200, (H - 44) / 90);
    // asphalt: loose layer, compacted darker after roller passes
    g.fillStyle = "#9ca3af"; g.fillRect(x0, gy, w, 5);
    g.fillStyle = S.ph >= 5 ? "#1f2937" : "#4b5563"; g.fillRect(x0, gy, w * (S.ph >= 5 ? 0.5 + 0.5 * S.u : S.ph >= 3 ? 0.45 : 0.2), 5);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    const drum = (x, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, gy - 17 * sc, 17 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = "#374151"; g.beginPath(); g.arc(x, gy - 17 * sc, 4 * sc, 0, Math.PI * 2); g.fill(); };
    const steer = S.steer * 6 * sc;
    drum(cx - 44 * sc, "#b8c0c9"); drum(cx + 44 * sc + steer, "#cbd5e1");
    // frames
    g.fillStyle = "#f2b705";
    g.fillRect(cx - 70 * sc, gy - 50 * sc, 58 * sc, 16 * sc);
    g.fillRect(cx + 14 * sc + steer, gy - 46 * sc, 52 * sc, 12 * sc);
    g.fillRect(cx - 40 * sc, gy - 70 * sc, 40 * sc, 22 * sc);   // cab
    g.strokeStyle = "#f2b705"; g.lineWidth = Math.max(1.5, 3 * sc);
    g.beginPath(); g.moveTo(cx - 36 * sc, gy - 70 * sc); g.lineTo(cx - 36 * sc, gy - 92 * sc); g.lineTo(cx - 6 * sc, gy - 92 * sc); g.lineTo(cx - 6 * sc, gy - 70 * sc); g.stroke();
    // joint
    g.fillStyle = "#e5e7eb"; g.fillRect(cx - 2 * sc, gy - 52 * sc, 4 * sc, 22 * sc);
    g.fillStyle = "#2563eb"; g.fillRect(cx - 14 * sc, gy - 40 * sc, 28 * sc, 3 * sc);
    // eccentric weight inside front drum
    const ang = S.tc * (S.vib > 0.05 ? 14 : 1);
    const ex = cx + 44 * sc + steer + Math.cos(ang) * 8 * sc, ey = gy - 17 * sc + Math.sin(ang) * 8 * sc;
    g.fillStyle = S.vib > 0.05 ? "#ea580c" : "#6b7280"; g.beginPath(); g.arc(ex, ey, 4.5 * sc, 0, Math.PI * 2); g.fill();
    if (S.vib > 0.05) { g.strokeStyle = "#ea580c"; g.lineWidth = 1.2; for (const k of [-1, 1]) { g.beginPath(); g.arc(cx + 44 * sc + steer, gy - 17 * sc, (20 + k * 0) * sc + 3, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } }
    // spray
    if (S.spray > 0.05) { g.fillStyle = "#0ea5e9"; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(cx + 44 * sc + steer + i * 4 * sc, gy - 38 * sc + ((S.tc * 20 + i * 3) % 8) * sc, 1.3 * sc, 0, Math.PI * 2); g.fill(); } }
    fit(S.steer ? "steer " + (S.steer * 32).toFixed(0) + "°" : (S.vib > 0.05 ? S.freq.toFixed(0) + " Hz" : "static"), cx, H - 6, w, fs2, true, "center", "#b45309");
  }
  // Col 1: density vs passes + vibration wave
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = Math.max(24, bot - top);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const X = (t) => x0 + (t / 36) * w;
    g.strokeStyle = "#16a34a"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - ((rollerState(t).density - 88) / 12) * h; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = "#ea580c"; g.lineWidth = 1.2; g.beginPath();
    for (let i = 0; i <= 180; i++) { const t = (i / 180) * 35.99, s = rollerState(t), y = bot - (0.5 + 0.42 * s.vib * Math.sin(t * 9)) * h * 0.5 - h * 0.0; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(S.tc), top); g.lineTo(X(S.tc), bot); g.stroke();
    fit(S.density.toFixed(1) + " %", x0, H - 6, w * 0.48, fs2, true, "left", "#16a34a");
    fit(S.amp.toFixed(2) + " mm", x0 + w, H - 6, w * 0.5, fs2, true, "right", "#ea580c");
  }
  stagePanel26(g, cols, H, small, st, ["#0284c7", "#16a34a", "#eab308", "#ea580c", "#0ea5e9", "#dc2626"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintRoadRoller.cols = [0.40, 0.32, 0.28];
export const makeRoadRollerHud = () => makeHud("roadRoller", "roller-hud", "🚧", "Hide / show diagram", paintRoadRoller);

// ── v95: Motor Grader HUD ──
export const GRADER_T = 36;
export const GRADER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function graderState(t) {
  const tc = ((t % GRADER_T) + GRADER_T) % GRADER_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const travel = Math.max(0, tc - 1.5) * 0.5;
  const steer = ph === 1 ? Math.sin(u * Math.PI * 2) : 0;
  const lean = ph === 1 ? Math.sin(u * Math.PI * 2) : 0;
  const artic = ph === 2 ? Math.sin(u * Math.PI * 2) : ph > 2 ? 0 : 0;
  const circle = ph === 3 ? sm(0.05, 0.9, u) : ph > 3 ? 1 : 0;
  const lift = ph === 4 ? Math.sin(u * Math.PI) : 0;
  const sideshift = ph === 4 ? Math.sin(u * Math.PI * 2) : 0;
  const pitch = ph === 4 ? Math.sin(u * Math.PI * 2) : 0;
  const scar = ph === 5 ? sm(0.02, 0.3, u) * (1 - sm(0.55, 0.75, u)) : 0;
  const rip = ph === 5 ? sm(0.35, 0.6, u) : 0;
  const bladeAngle = 90 - circle * 35;            // angle between blade and travel direction
  const crossSlope = ph >= 4 ? (ph === 4 ? 6 * Math.sin(u * Math.PI) : 4) : 0;
  return { tc, ph, u, travel, steer, lean, artic, circle, lift, sideshift, pitch, scar, rip, bladeAngle, crossSlope };
}
const GRADER_TXT = {
  "zh-TW": { t0: "俯視：刀板角度與鉸接", t1: "正視：橫坡與刀板升降", s0: "引擎驅動串聯輪", s1: "前輪轉向與傾斜", s2: "鉸接車架轉向", s3: "迴轉圈調整刀板角度", s4: "升降、側移與俯仰", s5: "耙土、翻土與整平" },
  en: { t0: "Top View · Blade Angle & Articulation", t1: "Front View · Cross Slope & Lift", s0: "TANDEM DRIVE", s1: "STEER & LEAN", s2: "ARTICULATION", s3: "CIRCLE DRIVE", s4: "LIFT · SHIFT · PITCH", s5: "SCARIFY & GRADE" },
  id: { t0: "Tampak Atas · Sudut Bilah", t1: "Tampak Depan · Kemiringan Melintang", s0: "PENGGERAK TANDEM", s1: "BELOK & MIRING", s2: "ARTIKULASI", s3: "PENGGERAK LINGKARAN", s4: "ANGKAT · GESER", s5: "GARU & MERATAKAN" },
  ja: { t0: "上面図・ブレード角度とアーティキュレート", t1: "正面図・横断勾配と昇降", s0: "タンデム駆動", s1: "前輪操舵と傾斜", s2: "アーティキュレート", s3: "サークル駆動", s4: "昇降・横送り・ピッチ", s5: "スカリファイと整地" },
  fr: { t0: "Vue de dessus · Angle de lame", t1: "Vue de face · Dévers et levage", s0: "ENTRAÎNEMENT TANDEM", s1: "DIRECTION & INCLINAISON", s2: "ARTICULATION", s3: "COURONNE", s4: "LEVAGE · DÉPORT", s5: "SCARIFIER & NIVELER" },
};
function paintMotorGrader(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = GRADER_TXT[lg] || GRADER_TXT.en, S = graderState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st === 2 || st === 3, T.t0, fs);
  frame(1, st === 1 || st === 4, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  // Col 0: top view — rear frame, articulation, gooseneck, circle and angled moldboard
  {
    const [a, b] = cols[0], w = b - a - 12, cx = a + (b - a) * 0.5, cy = 26 + (H - 48) * 0.5;
    const sc = Math.min(w / 230, (H - 50) / 80);
    g.save(); g.translate(cx, cy);
    const art = S.artic * 0.36;
    // rear frame
    g.fillStyle = "#d99a04"; g.fillRect(-95 * sc, -16 * sc, 80 * sc, 32 * sc);
    for (const s of [-1, 1]) for (const e of [-1, 1]) { g.fillStyle = "#27272a"; g.fillRect((-75 + e * 18) * sc - 12 * sc, s * 22 * sc - 5 * sc, 24 * sc, 10 * sc); }
    g.fillStyle = "#e5e7eb"; g.beginPath(); g.arc(-15 * sc, 0, 4 * sc, 0, Math.PI * 2); g.fill();
    // front frame rotated by articulation
    g.save(); g.rotate(-art);
    g.fillStyle = "#f2b705"; g.fillRect(-15 * sc, -7 * sc, 120 * sc, 14 * sc);
    for (const s of [-1, 1]) { g.fillStyle = "#27272a"; g.fillRect(92 * sc, s * 20 * sc - 5 * sc, 22 * sc, 10 * sc); }
    g.strokeStyle = "#f2b705"; g.lineWidth = 2 * sc; g.beginPath(); g.moveTo(100 * sc, -22 * sc); g.lineTo(100 * sc, 22 * sc); g.stroke();
    // circle
    g.strokeStyle = "#b45309"; g.lineWidth = 2.2 * sc; g.beginPath(); g.arc(35 * sc, 0, 20 * sc, 0, Math.PI * 2); g.stroke();
    // moldboard angled
    g.save(); g.translate(35 * sc, 0); g.rotate(Math.PI / 2 - (S.bladeAngle * Math.PI) / 180 + Math.PI / 2 * 0);
    g.fillStyle = "#94a3b8"; g.fillRect(-3 * sc, -40 * sc, 6 * sc, 80 * sc);
    g.restore();
    g.restore();
    g.restore();
    fit(S.bladeAngle.toFixed(0) + "°", cx, H - 6, w, fs2, true, "center", "#b45309");
  }
  // Col 1: front view — leaning front wheels and moldboard cross slope
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, gy = H - 22;
    const sc = Math.min(w / 150, (H - 50) / 70);
    const cx = a + (b - a) * 0.5;
    g.strokeStyle = "#a8895c"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke();
    // graded surface with cross slope
    const slope = Math.tan((S.crossSlope * Math.PI) / 180);
    g.strokeStyle = "#16a34a"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 60 * sc, gy - 2 - slope * 60 * sc * 3); g.lineTo(cx + 60 * sc, gy - 2 + slope * 60 * sc * 3); g.stroke();
    // front wheels leaning
    for (const s of [-1, 1]) {
      g.save(); g.translate(cx + s * 34 * sc, gy - 16 * sc); g.rotate(S.lean * 0.30);
      g.fillStyle = "#27272a"; g.fillRect(-5 * sc, -16 * sc, 10 * sc, 32 * sc);
      g.restore();
    }
    g.fillStyle = "#d99a04"; g.fillRect(cx - 34 * sc, gy - 36 * sc, 68 * sc, 5 * sc);
    // moldboard seen from front, tilted by cross slope and lifted
    g.save(); g.translate(cx + S.sideshift * 14 * sc, gy - 8 * sc - S.lift * 14 * sc); g.rotate(slope * 3);
    g.fillStyle = "#94a3b8"; g.fillRect(-58 * sc, -4 * sc, 116 * sc, 7 * sc);
    g.restore();
    fit(S.crossSlope.toFixed(1) + " %", cx, H - 6, w, fs2, true, "center", "#16a34a");
  }
  stagePanel26(g, cols, H, small, st, ["#0284c7", "#16a34a", "#eab308", "#ea580c", "#0ea5e9", "#dc2626"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintMotorGrader.cols = [0.40, 0.32, 0.28];
export const makeMotorGraderHud = () => makeHud("motorGrader", "grader-hud", "🚜", "Hide / show diagram", paintMotorGrader);

// ── v96: Tow Truck HUD ──
export const TOW_T = 36;
export const TOW_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function towState(t) {
  const tc = ((t % TOW_T) + TOW_T) % TOW_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const lights = ph === 0 ? sm(0.05, 0.3, u) : 1;
  const spade = ph === 1 ? sm(0.1, 0.85, u) : ph > 1 ? 1 : 0;
  const ulDown = ph === 2 ? sm(0.05, 0.45, u) : ph > 2 ? 1 : 0;
  const ulExt = ph === 2 ? sm(0.4, 0.95, u) : ph > 2 ? 1 : 0;
  const arms = ph === 3 ? sm(0.1, 0.85, u) : ph > 3 ? 1 : 0;
  const ulLift = ph === 4 ? sm(0.1, 0.9, u) : ph > 4 ? 1 : 0;
  const carLift = ulLift;
  const boom = ph === 5 ? sm(0.05, 0.6, u) : 0;
  const boomExt = ph === 5 ? sm(0.4, 0.9, u) : 0;
  const hookUp = ph === 5 ? 1 - sm(0.3, 0.9, u) * 0.0 : 1;
  const load = ulLift * 0.9;
  return { tc, ph, u, lights, spade, ulDown, ulExt, arms, ulLift, carLift, boom, boomExt, hookUp, load };
}
const TOW_TXT = {
  "zh-TW": { t0: "側視：托臂與故障車", t1: "托舉高度與負荷", s0: "抵達並開啟警示燈", s1: "後支撐腳撐地", s2: "托臂伸出並放下", s3: "L 型輪架托住前輪", s4: "托臂抬起故障車", s5: "吊臂、絞盤與吊鉤" },
  en: { t0: "Side View · Underlift & Car", t1: "Lift Height & Load", s0: "LIGHT BAR ON", s1: "SPADES DOWN", s2: "UNDERLIFT OUT", s3: "L-ARMS CRADLE", s4: "CAR LIFTED", s5: "BOOM & WINCH" },
  id: { t0: "Tampak Samping · Lengan & Mobil", t1: "Tinggi Angkat & Beban", s0: "LAMPU PERINGATAN", s1: "KAKI PENOPANG", s2: "LENGAN KELUAR", s3: "LENGAN-L", s4: "MOBIL TERANGKAT", s5: "BOOM & WINCH" },
  ja: { t0: "側面図・アンダーリフトと故障車", t1: "持ち上げ高さと荷重", s0: "警告灯を点灯", s1: "後部スパッツ接地", s2: "アンダーリフト伸長", s3: "L アームで前輪保持", s4: "故障車を持ち上げ", s5: "ブームとウインチ" },
  fr: { t0: "Vue de côté · Bras & voiture", t1: "Hauteur de levage & charge", s0: "GYROPHARES", s1: "BÊCHES AU SOL", s2: "BRAS SORTI", s3: "BRAS EN L", s4: "VOITURE LEVÉE", s5: "FLÈCHE & TREUIL" },
};
function paintTowTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = TOW_TXT[lg] || TOW_TXT.en, S = towState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2 && st <= 4, T.t0, fs);
  frame(1, st === 4 || st === 5, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  // Col 0: side view of wrecker and towed car
  {
    const [a, b] = cols[0], w = b - a - 12, gy = H - 22;
    const sc = Math.min(w / 250, (H - 50) / 90);
    const cx = a + (b - a) * 0.5 + 40 * sc;
    g.fillStyle = "#9ca3af"; g.fillRect(a + 6, gy, w, 3);
    // truck
    g.fillStyle = "#d62828"; g.fillRect(cx - 10 * sc, gy - 62 * sc, 40 * sc, 34 * sc);   // cab
    g.fillStyle = "#bae6fd"; g.fillRect(cx + 14 * sc, gy - 58 * sc, 14 * sc, 14 * sc);
    g.fillStyle = "#b91c1c"; g.fillRect(cx - 80 * sc, gy - 50 * sc, 70 * sc, 22 * sc);  // body
    g.fillStyle = "#f59e0b"; if (S.lights > 0.1) g.fillRect(cx + 2 * sc, gy - 68 * sc, 20 * sc, 5 * sc);
    for (const x of [cx + 12 * sc, cx - 62 * sc]) { g.fillStyle = "#27272a"; g.beginPath(); g.arc(x, gy - 13 * sc, 13 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = "#9ca3af"; g.beginPath(); g.arc(x, gy - 13 * sc, 6 * sc, 0, Math.PI * 2); g.fill(); }
    // spades
    g.fillStyle = S.spade > 0.1 ? "#f2b705" : "#a16207"; g.fillRect(cx - 80 * sc, gy - 30 * sc, 6 * sc, (12 + 18 * S.spade) * sc);
    // boom
    g.save(); g.translate(cx - 40 * sc, gy - 62 * sc); g.rotate(-(0.1 + S.boom * 0.55));
    g.fillStyle = "#f2b705"; g.fillRect(-(60 + S.boomExt * 18) * sc, -4 * sc, (60 + S.boomExt * 18) * sc, 8 * sc);
    g.restore();
    // underlift
    const tilt = -0.20 * S.ulDown + 0.16 * S.ulLift;
    g.save(); g.translate(cx - 84 * sc, gy - 22 * sc); g.rotate(-tilt);
    g.fillStyle = "#ea580c"; g.fillRect(-(50 + S.ulExt * 14) * sc, -3 * sc, (50 + S.ulExt * 14) * sc, 6 * sc);
    g.restore();
    // towed car
    const carRear = cx - 190 * sc;
    g.save(); g.translate(carRear, gy - 8 * sc); g.rotate(S.carLift * 0.13);
    g.fillStyle = "#2563eb"; g.fillRect(0, -18 * sc, 86 * sc, 14 * sc);
    g.fillRect(18 * sc, -32 * sc, 42 * sc, 14 * sc);
    for (const x of [12 * sc, 72 * sc]) { g.fillStyle = "#27272a"; g.beginPath(); g.arc(x, -7 * sc + 0, 7 * sc, 0, Math.PI * 2); g.fill(); }
    g.restore();
    fit(st >= 4 ? "lift " + (S.ulLift * 0.45).toFixed(2) + " m" : "ready", cx - 40 * sc, H - 6, w, fs2, true, "center", "#b45309");
  }
  // Col 1: lift height curve
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = Math.max(24, bot - top);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const X = (t) => x0 + (t / 36) * w;
    g.strokeStyle = "#0ea5e9"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - towState(t).carLift * 0.8 * h - 2; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = "#ea580c"; g.lineWidth = 1.2; g.beginPath();
    for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - towState(t).load * 0.6 * h - 2; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(S.tc), top); g.lineTo(X(S.tc), bot); g.stroke();
    fit((S.carLift * 0.45).toFixed(2) + " m", x0, H - 6, w * 0.48, fs2, true, "left", "#0ea5e9");
    fit((S.load * 1.4).toFixed(1) + " t", x0 + w, H - 6, w * 0.5, fs2, true, "right", "#ea580c");
  }
  stagePanel26(g, cols, H, small, st, ["#f59e0b", "#0284c7", "#16a34a", "#ea580c", "#0ea5e9", "#dc2626"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintTowTruck.cols = [0.40, 0.32, 0.28];
export const makeTowTruckHud = () => makeHud("towTruck", "tow-hud", "🛻", "Hide / show diagram", paintTowTruck);

export const CARRIER_T = 36;
export const CARRIER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function carrierState(t) {
  const tc = ((t % CARRIER_T) + CARRIER_T) % CARRIER_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const ramp = ph === 1 ? sm(0.1, 0.9, u) : ph >= 2 && ph <= 4 ? 1 : ph === 5 ? 1 - sm(0.45, 0.95, u) : 0;
  const unlock = ph === 2 ? sm(0.0, 0.2, u) : ph === 3 || ph === 4 ? 1 : ph === 5 ? 1 - sm(0.3, 0.45, u) : 0;
  const tilt = ph === 2 ? sm(0.15, 0.95, u) : ph === 3 || ph === 4 ? 1 : ph === 5 ? 1 - sm(0.0, 0.4, u) : 0;
  const drive = ph === 3 ? sm(0.05, 0.95, u) : ph > 3 ? 1 : 0;
  const secure = ph === 4 ? sm(0.1, 0.9, u) : ph > 4 ? 1 : 0;
  return { tc, ph, u, ramp, unlock, tilt, drive, secure };
}
const CARRIER_TXT = {
  "zh-TW": { t0: "側視：雙層甲板與跳板", t1: "上層甲板傾角", s0: "雙層載車", s1: "後跳板放下", s2: "上層甲板傾斜", s3: "車輛駛上甲板", s4: "輪擋與綁帶固定", s5: "甲板回平、跳板收起" },
  en: { t0: "Side View · Decks & Ramps", t1: "Upper Deck Tilt", s0: "TWO DECKS", s1: "RAMPS DOWN", s2: "DECK TILTS", s3: "CAR DRIVES UP", s4: "CHOCKS & STRAPS", s5: "LEVEL & STOW" },
  id: { t0: "Tampak Samping · Dek & Ramp", t1: "Kemiringan Dek Atas", s0: "DUA DEK", s1: "RAMP TURUN", s2: "DEK MIRING", s3: "MOBIL NAIK", s4: "GANJAL & TALI", s5: "RATA & DISIMPAN" },
  ja: { t0: "側面図・デッキとランプ", t1: "上段デッキの傾き", s0: "2段デッキ", s1: "後部ランプ降下", s2: "上段デッキ傾斜", s3: "車が乗り込む", s4: "輪止めとベルト", s5: "水平に戻し収納" },
  fr: { t0: "Vue de côté · Ponts & rampes", t1: "Inclinaison du pont supérieur", s0: "DEUX PONTS", s1: "RAMPES BAISSÉES", s2: "PONT INCLINÉ", s3: "VOITURE MONTE", s4: "CALES & SANGLES", s5: "À PLAT & RANGÉ" },
};
function paintCarCarrier(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = CARRIER_TXT[lg] || CARRIER_TXT.en, S = carrierState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1 && st <= 4, T.t0, fs);
  frame(1, st === 2 || st === 5, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  {
    const [a, b] = cols[0], w = b - a - 12, gy = H - 22;
    const sc = Math.min(w / 230, (H - 50) / 80);
    const cx = a + (b - a) * 0.5 + 20 * sc;
    g.fillStyle = "#9ca3af"; g.fillRect(a + 6, gy, w, 3);
    const X = (m) => cx + m * 10 * sc, Y = (m) => gy - m * 10 * sc;
    // tractor cab
    g.fillStyle = "#f8fafc"; g.fillRect(X(6.6), Y(2.7), 1.9 * 10 * sc, 1.7 * 10 * sc);
    g.strokeStyle = "#64748b"; g.strokeRect(X(6.6), Y(2.7), 1.9 * 10 * sc, 1.7 * 10 * sc);
    g.fillStyle = "#bae6fd"; g.fillRect(X(8.1), Y(2.5), 0.3 * 10 * sc, 0.8 * 10 * sc);
    // over-cab deck
    g.fillStyle = "#64748b"; g.fillRect(X(6.4), Y(3.34), 2.9 * 10 * sc, 0.08 * 10 * sc);
    // lower deck
    g.fillRect(X(-7.2), Y(1.14), 11.4 * 10 * sc, 0.08 * 10 * sc);
    for (const x of [7.55, 3.55, -5.3, -6.5]) { g.fillStyle = "#27272a"; g.beginPath(); g.arc(X(x), Y(0.48), 0.48 * 10 * sc, 0, Math.PI * 2); g.fill(); }
    // posts
    g.fillStyle = "#334155"; for (const x of [-6.9, -3.4, 0.2, 3.1]) g.fillRect(X(x) - 1, Y(3.6), 2, (3.6 - 1.0) * 10 * sc);
    // upper deck tilted about x=3.1
    const th = 0.19 * S.tilt;
    g.save(); g.translate(X(3.1), Y(3.3)); g.rotate(th);
    g.fillStyle = "#475569"; g.fillRect(-10.3 * 10 * sc, -0.04 * 10 * sc, 13.5 * 10 * sc, 0.08 * 10 * sc);
    g.fillStyle = "#16a34a"; g.fillRect((-4.6 - 2.1) * 10 * sc, -1.4 * 10 * sc, 4.2 * 10 * sc, 1.3 * 10 * sc);
    g.fillStyle = "#f59e0b"; g.fillRect((0.4 - 2.1) * 10 * sc, -1.4 * 10 * sc, 4.2 * 10 * sc, 1.3 * 10 * sc);
    g.restore();
    g.fillStyle = "#7c3aed"; g.fillRect(X(7.85 - 2.1), Y(3.34 + 1.4), 4.2 * 10 * sc, 1.3 * 10 * sc);
    g.fillStyle = "#dc2626"; g.fillRect(X(-4.6 - 2.1), Y(1.14 + 1.4), 4.2 * 10 * sc, 1.3 * 10 * sc);
    g.fillStyle = "#0ea5e9"; g.fillRect(X(0.4 - 2.1), Y(1.14 + 1.4), 4.2 * 10 * sc, 1.3 * 10 * sc);
    // ramps
    const down = -Math.asin(1.12 / 2.6);
    const ra = 1.45 * (1 - S.ramp) + down * S.ramp;
    g.save(); g.translate(X(-7.2), Y(1.12)); g.rotate(ra);
    g.fillStyle = "#94a3b8"; g.fillRect(-2.6 * 10 * sc, -0.03 * 10 * sc, 2.6 * 10 * sc, 0.06 * 10 * sc);
    g.restore();
    // loading car
    const u = S.drive;
    let lx = -10.3, ly = 0.0;
    if (u > 0 && u < 0.5) { const k = u / 0.5; lx = -10.3 + 3.1 * k; ly = 1.14 * k; }
    else if (u >= 0.5) { const k = (u - 0.5) / 0.5; lx = -7.2 + 2.6 * k; ly = 1.14 + (3.34 - 2.6 * Math.sin(0.19) * 0 - 1.14) * k * 0 + (1.3) * k; }
    if (u < 1) { g.fillStyle = "#e2e8f0"; g.fillRect(X(lx - 2.1), Y(ly + 1.4), 4.2 * 10 * sc, 1.3 * 10 * sc); g.strokeStyle = "#475569"; g.strokeRect(X(lx - 2.1), Y(ly + 1.4), 4.2 * 10 * sc, 1.3 * 10 * sc); }
    fit(Math.round(S.tilt * 11) + "°", X(-2), H - 6, w, fs2, true, "center", "#b45309");
  }
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = Math.max(24, bot - top);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const X = (t) => x0 + (t / 36) * w;
    g.strokeStyle = "#16a34a"; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - carrierState(t).tilt * 0.8 * h - 2; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = "#0284c7"; g.lineWidth = 1.2; g.beginPath();
    for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - carrierState(t).ramp * 0.6 * h - 2; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(S.tc), top); g.lineTo(X(S.tc), bot); g.stroke();
    fit(Math.round(S.tilt * 11) + "°", x0, H - 6, w * 0.48, fs2, true, "left", "#16a34a");
    fit(Math.round(S.ramp * 100) + " %", x0 + w, H - 6, w * 0.5, fs2, true, "right", "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#f59e0b", "#0284c7", "#16a34a", "#ea580c", "#0ea5e9", "#dc2626"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintCarCarrier.cols = [0.40, 0.32, 0.28];
export const makeCarCarrierHud = () => makeHud("carCarrier", "carrier-hud", "🚛", "Hide / show diagram", paintCarCarrier);

export const RESCUE_T = 36;
export const RESCUE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function rescueState(t) {
  const tc = ((t % RESCUE_T) + RESCUE_T) % RESCUE_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const lights = ph <= 4 ? 1 : 1 - sm(0.7, 1.0, u);
  const out = ph === 1 ? sm(0.05, 0.55, u) : ph >= 2 && ph <= 4 ? 1 : ph === 5 ? 1 - sm(0.55, 0.95, u) : 0;
  const mast = ph === 1 ? sm(0.35, 0.95, u) : ph >= 2 && ph <= 4 ? 1 : ph === 5 ? 1 - sm(0.40, 0.85, u) : 0;
  const shutter = ph === 2 ? sm(0.05, 0.50, u) : ph === 3 || ph === 4 ? 1 : ph === 5 ? 1 - sm(0.30, 0.70, u) : 0;
  const tray = ph === 2 ? sm(0.45, 0.95, u) : ph === 3 || ph === 4 ? 1 : ph === 5 ? 1 - sm(0.15, 0.50, u) : 0;
  const tool = ph === 3 ? sm(0.05, 0.35, u) : ph === 4 ? 1 : ph === 5 ? 1 - sm(0.0, 0.30, u) : 0;
  const jaw = ph === 3 ? 0.5 + 0.5 * Math.sin(u * Math.PI * 4 - Math.PI / 2) : 0;
  const crane = ph === 4 ? sm(0.05, 0.85, u) : ph === 5 ? 1 - sm(0.0, 0.45, u) : 0;
  const winch = ph === 4 ? sm(0.15, 0.90, u) : ph === 5 ? 1 - sm(0.05, 0.45, u) : 0;
  const bar = ph === 3 ? 700 * sm(0.05, 0.25, u) : ph === 4 ? 520 * sm(0.05, 0.25, u) : ph === 1 ? 260 * out : ph === 5 ? 180 * (1 - u) : 0;
  return { tc, ph, u, lights, out, mast, shutter, tray, tool, jaw, crane, winch, bar };
}
const RESCUE_TXT = {
  "zh-TW": { t0: "側視：燈塔、捲門與吊臂", t1: "展開度與液壓", s0: "警示燈抵達", s1: "支腳與燈塔升起", s2: "捲門開啟與抽盤", s3: "液壓撐開破拆", s4: "絞盤與折臂吊掛", s5: "器材收合返隊" },
  en: { t0: "Side View · Mast, Shutters & Crane", t1: "Deploy & Hydraulic Bar", s0: "ARRIVE & LIGHTS", s1: "OUTRIGGERS & MAST", s2: "SHUTTERS & TRAYS", s3: "HYDRAULIC SPREADER", s4: "WINCH & CRANE", s5: "STOW & DEPART" },
  id: { t0: "Tampak Samping · Menara & Derek", t1: "Bukaaan & Tekanan", s0: "TIBA & LAMPU", s1: "KAKI & MENARA", s2: "PINTU & BAKI", s3: "ALAT HIDROLIK", s4: "WINCH & DEREK", s5: "SIMPAN & PERGI" },
  ja: { t0: "側面図・照明塔とクレーン", t1: "展開と油圧", s0: "到着・警光灯", s1: "アウトリガー・照明塔", s2: "シャッター・引出棚", s3: "油圧スプレッダー", s4: "ウインチ・クレーン", s5: "収納・撤収" },
  fr: { t0: "Vue de côté · Mât, rideaux & grue", t1: "Déploiement & pression", s0: "ARRIVÉE & GYRO", s1: "STABILISATEURS & MÂT", s2: "RIDEAUX & PLATEAUX", s3: "ÉCARTEUR HYDRAULIQUE", s4: "TREUIL & GRUE", s5: "RANGEMENT" },
};
function paintRescueTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = RESCUE_TXT[lg] || RESCUE_TXT.en, S = rescueState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1 && st <= 4, T.t0, fs);
  frame(1, st === 3 || st === 4, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  {
    const [a, b] = cols[0], w = b - a - 12, gy = H - 20;
    const sc = Math.min(w / 105, (H - 46) / 62);
    const cx = a + (b - a) * 0.5;
    g.fillStyle = "#9ca3af"; g.fillRect(a + 6, gy, w, 3);
    const X = (m) => cx + m * 10 * sc, Y = (m) => gy - m * 10 * sc;
    // chassis frame
    g.fillStyle = "#334155"; g.fillRect(X(-3.6), Y(1.05), 7.2 * 10 * sc, 0.25 * 10 * sc);
    // crew cab (front right)
    g.fillStyle = "#dc2626"; g.fillRect(X(1.35), Y(2.85), 2.15 * 10 * sc, 1.80 * 10 * sc);
    g.fillStyle = "#bae6fd"; g.fillRect(X(2.90), Y(2.65), 0.52 * 10 * sc, 0.72 * 10 * sc);
    g.fillRect(X(1.65), Y(2.65), 0.95 * 10 * sc, 0.65 * 10 * sc);
    // light bar
    const flash = S.lights > 0.2 && Math.sin(S.tc * 14) > 0;
    g.fillStyle = flash ? "#ef4444" : "#f59e0b"; g.fillRect(X(2.20), Y(3.06), 0.75 * 10 * sc, 0.20 * 10 * sc);
    // equipment body
    g.fillStyle = "#dc2626"; g.fillRect(X(-2.55), Y(2.95), 3.75 * 10 * sc, 1.90 * 10 * sc);
    g.fillStyle = "#f8fafc"; g.fillRect(X(-2.55), Y(1.58), 3.75 * 10 * sc, 0.14 * 10 * sc);
    // 3 shutter bays
    for (const bx of [-2.35, -1.15, 0.05]) {
      g.fillStyle = "#1e293b"; g.fillRect(X(bx), Y(2.70), 0.98 * 10 * sc, 1.35 * 10 * sc);
      const shH = 1.35 * (1 - 0.85 * S.shutter);
      g.fillStyle = "#cbd5e1"; g.fillRect(X(bx), Y(2.70), 0.98 * 10 * sc, shH * 10 * sc);
    }
    // pull-out tray + spreader indicator
    if (S.tray > 0.05) {
      g.fillStyle = "#f59e0b"; g.fillRect(X(-1.10), Y(1.62), 0.90 * 10 * sc, 0.16 * 10 * sc);
      if (S.tool > 0.05) {
        const j = 0.08 + 0.16 * S.jaw;
        g.strokeStyle = "#facc15"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(X(-0.65), Y(1.85)); g.lineTo(X(-0.65 + j), Y(2.15));
        g.moveTo(X(-0.65), Y(1.85)); g.lineTo(X(-0.65 - j), Y(2.15)); g.stroke();
      }
    }
    // wheels
    for (const wx of [-1.75, 2.35]) {
      g.fillStyle = "#18181b"; g.beginPath(); g.arc(X(wx), Y(0.54), 0.54 * 10 * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(X(wx), Y(0.54), 0.24 * 10 * sc, 0, Math.PI * 2); g.fill();
    }
    // outriggers
    if (S.out > 0.02) {
      const oy = 0.95 * (1 - S.out);
      g.fillStyle = "#f59e0b"; g.fillRect(X(-2.90), Y(1.00), 0.24 * 10 * sc, (1.00 - oy) * 10 * sc);
      g.fillRect(X(-3.02), Y(oy + 0.10), 0.48 * 10 * sc, 0.10 * 10 * sc);
    }
    // light tower mast
    const mH = 2.95 + 2.25 * S.mast;
    g.fillStyle = "#94a3b8"; g.fillRect(X(0.65), Y(mH), 0.16 * 10 * sc, (mH - 2.95) * 10 * sc);
    g.fillStyle = S.mast > 0.6 ? "#fef08a" : "#475569"; g.fillRect(X(0.50), Y(mH + 0.22), 0.48 * 10 * sc, 0.24 * 10 * sc);
    if (S.mast > 0.65) {
      g.fillStyle = "rgba(254,240,138,0.22)";
      g.beginPath(); g.moveTo(X(0.95), Y(mH + 0.10)); g.lineTo(X(3.9), Y(mH + 0.7)); g.lineTo(X(3.9), Y(0.3)); g.closePath(); g.fill();
    }
    // rear knuckle crane
    const cAng = -0.15 - 0.85 * S.crane;
    const bx0 = X(-3.10), by0 = Y(1.75);
    const bx1 = bx0 + Math.cos(cAng - 1.1) * 1.35 * 10 * sc, by1 = by0 + Math.sin(cAng - 1.1) * 1.35 * 10 * sc;
    const bx2 = bx1 + Math.cos(cAng - 0.15) * 1.15 * 10 * sc, by2 = by1 + Math.sin(cAng - 0.15) * 1.15 * 10 * sc;
    g.strokeStyle = "#ea580c"; g.lineWidth = Math.max(2, 3 * sc);
    g.beginPath(); g.moveTo(bx0, by0); g.lineTo(bx1, by1); g.lineTo(bx2, by2); g.stroke();
    // front winch cable
    g.fillStyle = "#475569"; g.fillRect(X(3.50), Y(1.08), 0.30 * 10 * sc, 0.30 * 10 * sc);
    if (S.winch > 0.05) {
      g.strokeStyle = "#64748b"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(X(3.80), Y(0.93)); g.lineTo(X(3.80 + 1.2 * S.winch), Y(0.55)); g.stroke();
    }
    fit((2.95 + 2.35 * S.mast).toFixed(1) + " m", X(0), H - 5, w, fs2, true, "center", "#b45309");
  }
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, top = 26, bot = H - 20, h = Math.max(24, bot - top);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.stroke();
    const X = (t) => x0 + (t / 36) * w;
    g.strokeStyle = "#0284c7"; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - rescueState(t).mast * 0.78 * h - 2; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = "#ea580c"; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i <= 90; i++) { const t = (i / 90) * 35.99, y = bot - (rescueState(t).bar / 700) * 0.85 * h - 2; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }
    g.stroke();
    g.strokeStyle = C.ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(S.tc), top); g.lineTo(X(S.tc), bot); g.stroke();
    fit(Math.round(S.mast * 100) + " %", x0, H - 5, w * 0.48, fs2, true, "left", "#0284c7");
    fit(Math.round(S.bar) + " bar", x0 + w, H - 5, w * 0.5, fs2, true, "right", "#ea580c");
  }
  stagePanel26(g, cols, H, small, st, ["#dc2626", "#0284c7", "#16a34a", "#ea580c", "#0ea5e9", "#64748b"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintRescueTruck.cols = [0.40, 0.32, 0.28];
export const makeRescueTruckHud = () => makeHud("rescueTruck", "rescue-hud", "🚒", "Hide / show diagram", paintRescueTruck);

export const ARFF_T = 36;
export const ARFF_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function arffState(t) {
  const tc = ((t % ARFF_T) + ARFF_T) % ARFF_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const lights = 1;
  const dash = ph === 0 ? sm(0.05, 0.85, u) : ph === 1 ? 1 - sm(0.0, 0.45, u) : 0;
  const pump = ph === 1 ? sm(0.08, 0.75, u) : ph >= 2 && ph <= 4 ? 1 : ph === 5 ? 1 - sm(0.55, 0.95, u) : 0;
  const prop = ph === 2 ? sm(0.10, 0.80, u) : ph === 3 || ph === 4 ? 1 : ph === 5 ? 1 - sm(0.50, 0.90, u) : 0;
  const turretSpray = ph === 3 ? sm(0.05, 0.25, u) * (1 - sm(0.85, 1.0, u)) : 0;
  const turretPan = ph === 3 ? Math.sin(u * Math.PI * 2) * 0.42 : 0;
  const hret = ph === 4 ? sm(0.05, 0.48, u) : ph === 5 ? 1 - sm(0.30, 0.85, u) : 0;
  const hretSpray = ph === 4 ? sm(0.45, 0.62, u) * (1 - sm(0.88, 1.0, u)) : 0;
  const deluge = ph === 5 ? sm(0.05, 0.25, u) * (1 - sm(0.65, 0.88, u)) : 0;
  const shutter = ph === 1 ? sm(0.25, 0.80, u) : ph >= 2 && ph <= 4 ? 1 : ph === 5 ? 1 - sm(0.45, 0.85, u) : 0;
  const waterPct = ph < 3 ? 100 : ph === 3 ? 100 - 38 * u : ph === 4 ? 62 - 20 * u : 42 - 12 * Math.min(1, u / 0.75);
  const foamPct = ph < 2 ? 100 : ph === 2 ? 100 - 6 * u : ph === 3 ? 94 - 36 * u : ph === 4 ? 58 - 18 * u : 40 - 8 * Math.min(1, u / 0.75);
  const flowLpm = Math.round(turretSpray * 7500 + hretSpray * 3800 + deluge * 1800);
  const bar = +(pump * 12.5 + (turretSpray + hretSpray) * 1.5).toFixed(1);
  const ratio = prop > 0.15 ? (ph === 3 ? 6 : 3) : 0;
  return { tc, ph, u, lights, dash, pump, prop, turretSpray, turretPan, hret, hretSpray, deluge, shutter, waterPct, foamPct, flowLpm, bar, ratio };
}
const ARFF_TXT = {
  "zh-TW": { t0: "側視：雙槽、砲塔與穿刺臂", t1: "流量、配比與存量", s0: "緊急出動 0–80 km/h", s1: "消防幫浦加壓", s2: "泡沫比例混合", s3: "車頂與前砲噴覆", s4: "高空穿刺臂注沫", s5: "車底自衛噴淋收合" },
  en: { t0: "Side View · Tanks, Turrets & HRET", t1: "Flow, Foam Ratio & Tanks", s0: "RUNWAY SCRAMBLE", s1: "ENGAGE FIRE PUMP", s2: "FOAM PROPORTIONING", s3: "TURRET FOAM BLANKET", s4: "HRET FUSELAGE PIERCE", s5: "UNDER-TRUCK DELUGE" },
  id: { t0: "Tampak Samping · Tangki & Meriam", t1: "Aliran, Rasio Busa & Tangki", s0: "MELAJU KE LANDASAN", s1: "POMPA AKTIF", s2: "CAMPUR BUSA 3-6%", s3: "SEMPROT BUSA", s4: "LENGAN PENUSUK HRET", s5: "SEMPROT BAWAH TRUK" },
  ja: { t0: "側面図・タンク・放水銃・HRET", t1: "流量・泡混合比・残量", s0: "滑走路へ緊急急行", s1: "消防ポンプ加圧", s2: "泡原液比例混合", s3: "放水銃で泡被覆", s4: "HRET機体穿孔放水", s5: "車体下部散水・収納" },
  fr: { t0: "Vue de côté · Cuves, lances & HRET", t1: "Débit, dosage & niveaux", s0: "ALERTE PISTE 0-80", s1: "MISE EN PRESSION", s2: "DOSAGE MOUSSE", s3: "TAPIS DE MOUSSE", s4: "PERFORATION HRET", s5: "DÉLUGE SOUS CHÂSSIS" },
};
function paintAirportFireTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ARFF_TXT[lg] || ARFF_TXT.en, S = arffState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 2 && st <= 5, T.t0, fs);
  frame(1, st >= 1 && st <= 5, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  {
    const [a0, b0] = cols[0], x0 = a0 + 6, w = b0 - a0 - 12, gnd = H - 18;
    // Runway ground
    g.strokeStyle = "#64748b"; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(x0, gnd); g.lineTo(x0 + w, gnd); g.stroke();
    // 6x6 wheels
    const bx = x0 + w * 0.14, bw = w * 0.62, bh = Math.min(34, H * 0.36);
    const wy = gnd - 6.5;
    for (const fx of [0.16, 0.34, 0.80]) {
      g.fillStyle = "#1e293b"; g.beginPath(); g.arc(bx + bw * fx, wy, 6.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(bx + bw * fx, wy, 2.7, 0, Math.PI * 2); g.fill();
    }
    // ARFF lime-yellow body + sloped nose cab
    g.fillStyle = "#a3e635"; g.strokeStyle = "#3f6212"; g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(bx, gnd - 8); g.lineTo(bx + bw * 0.94, gnd - 8); g.lineTo(bx + bw, gnd - 15);
    g.lineTo(bx + bw * 0.86, gnd - 8 - bh); g.lineTo(bx, gnd - 8 - bh); g.closePath();
    g.fill(); g.stroke();
    // Panoramic windshield
    g.fillStyle = "#38bdf8";
    g.beginPath();
    g.moveTo(bx + bw * 0.78, gnd - 8 - bh + 3); g.lineTo(bx + bw * 0.86, gnd - 8 - bh + 3);
    g.lineTo(bx + bw * 0.95, gnd - 17); g.lineTo(bx + bw * 0.78, gnd - 17); g.closePath();
    g.fill();
    // Water tank (blue) + Foam tank (amber) inside body
    const wtX = bx + bw * 0.25, wtW = bw * 0.32, wtH = bh * 0.68, wtY = gnd - 11 - wtH;
    g.fillStyle = "#e2e8f0"; g.fillRect(wtX, wtY, wtW, wtH);
    const wFill = wtH * (S.waterPct / 100);
    g.fillStyle = "#0284c7"; g.fillRect(wtX, wtY + wtH - wFill, wtW, wFill);
    const ftX = bx + bw * 0.10, ftW = bw * 0.13;
    g.fillStyle = "#e2e8f0"; g.fillRect(ftX, wtY, ftW, wtH);
    const fFill = wtH * (S.foamPct / 100);
    g.fillStyle = "#f59e0b"; g.fillRect(ftX, wtY + wtH - fFill, ftW, fFill);
    // Roof turret & foam jet
    const rtX = bx + bw * 0.68, rtY = gnd - 8 - bh;
    g.strokeStyle = "#dc2626"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(rtX, rtY); g.lineTo(rtX + 9, rtY - 5); g.stroke();
    if (S.turretSpray > 0.05) {
      g.strokeStyle = "#38bdf8"; g.lineWidth = 2.2; g.setLineDash([4, 2]);
      g.beginPath(); g.moveTo(rtX + 9, rtY - 5);
      g.quadraticCurveTo(bx + bw * 1.12, rtY - 12, x0 + w - 2, gnd - 4); g.stroke();
      // Bumper turret spray
      g.beginPath(); g.moveTo(bx + bw + 1, gnd - 12);
      g.lineTo(x0 + w - 2, gnd - 4); g.stroke();
      g.setLineDash([]);
    }
    // HRET articulated boom
    const hbX = bx + bw * 0.34, hbY = gnd - 8 - bh;
    const hAng = -0.05 - S.hret * 0.72;
    const jx = hbX + Math.cos(hAng) * bw * 0.34, jy = hbY + Math.sin(hAng) * bw * 0.34;
    const tx = jx + Math.cos(hAng + 0.55 * S.hret) * bw * (0.24 + 0.22 * S.hret);
    const ty = jy + Math.sin(hAng + 0.55 * S.hret) * bw * (0.24 + 0.22 * S.hret);
    g.strokeStyle = "#ea580c"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(hbX, hbY); g.lineTo(jx, jy); g.lineTo(tx, ty); g.stroke();
    if (S.hretSpray > 0.05) {
      g.fillStyle = "rgba(56,189,248,0.45)";
      g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + 16, ty - 5); g.lineTo(tx + 16, ty + 6); g.closePath(); g.fill();
    }
    // Under-truck deluge spray
    if (S.deluge > 0.05) {
      g.fillStyle = "rgba(14,165,233,0.42)";
      for (const fx of [0.18, 0.50, 0.84]) {
        const dx = bx + bw * fx;
        g.beginPath(); g.moveTo(dx, gnd - 8); g.lineTo(dx - 8, gnd); g.lineTo(dx + 8, gnd); g.closePath(); g.fill();
      }
    }
    fit(S.ratio > 0 ? S.ratio + "% AFFF" : (S.dash > 0.1 ? Math.round(S.dash * 80) + " km/h" : "STANDBY"), x0, H - 5, w * 0.5, fs2, true, "left", S.ratio > 0 ? "#ea580c" : "#0284c7");
    fit(S.flowLpm > 0 ? S.flowLpm + " L/m" : S.bar + " bar", x0 + w, H - 5, w * 0.5, fs2, true, "right", "#0284c7");
  }
  {
    const [a1, b1] = cols[1], x0 = a1 + 8, w = b1 - a1 - 16, top = 26, bot = H - 22, h = bot - top;
    const bars = [
      { lbl: lg === "zh-TW" ? "主水箱" : "Water", v: S.waterPct / 100, val: Math.round(S.waterPct) + "%", col: "#0284c7" },
      { lbl: lg === "zh-TW" ? "泡沫槽" : "Foam", v: S.foamPct / 100, val: Math.round(S.foamPct) + "%", col: "#f59e0b" },
      { lbl: lg === "zh-TW" ? "幫浦壓力" : "Pump", v: Math.min(1, S.bar / 14), val: S.bar + " bar", col: "#dc2626" },
      { lbl: lg === "zh-TW" ? "泡沫流量" : "Flow", v: Math.min(1, S.flowLpm / 8000), val: S.flowLpm + " L/m", col: "#16a34a" },
    ];
    const rowH = Math.max(12, h / bars.length);
    bars.forEach((b, i) => {
      const y = top + i * rowH + 2, bh = Math.max(6, rowH - 7);
      fit(b.lbl, x0, y + bh * 0.85, w * 0.34, fs2 - 0.5, false, "left", C.muted);
      const bx = x0 + w * 0.36, bw = w * 0.38;
      g.fillStyle = "rgba(148,163,184,0.28)"; g.fillRect(bx, y, bw, bh);
      g.fillStyle = b.col; g.fillRect(bx, y, bw * Math.max(0.02, b.v), bh);
      fit(b.val, x0 + w, y + bh * 0.85, w * 0.25, fs2 - 0.5, true, "right", b.col);
    });
    fit(lg === "zh-TW" ? "配比 " + S.ratio + "%" : "Mix " + S.ratio + "%", x0, H - 5, w * 0.5, fs2, true, "left", "#ea580c");
    fit(lg === "zh-TW" ? "穿刺臂 " + Math.round(S.hret * 100) + "%" : "HRET " + Math.round(S.hret * 100) + "%", x0 + w, H - 5, w * 0.5, fs2, true, "right", "#0ea5e9");
  }
  stagePanel26(g, cols, H, small, st, ["#dc2626", "#0284c7", "#f59e0b", "#16a34a", "#ea580c", "#0ea5e9"][st], [T.s0, T.s1, T.s2, T.s3, T.s4, T.s5][st], fs2, fit);
}
paintAirportFireTruck.cols = [0.42, 0.30, 0.28];
export const makeAirportFireTruckHud = () => makeHud("airportFireTruck", "arff-hud", "🚒", "Hide / show diagram", paintAirportFireTruck);

// ── v100: Smoke Exhaust Truck HUD (排煙車 — smokeExhaustTruck) ──
export const SMOKE_T = 36;
export const SMOKE_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function smokeState(t) {
  const tc = ((t % SMOKE_T) + SMOKE_T) % SMOKE_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const drive = ph === 0 ? sm(0.05, 0.55, u) * (1 - sm(0.6, 0.95, u)) : 0;
  const outrig = ph === 0 ? sm(0.35, 0.95, u) : ph === 5 ? 1 - sm(0.70, 1.0, u) : 1;
  const shutter = ph === 1 ? sm(0.05, 0.45, u) : ph >= 2 && ph <= 4 ? 1 : ph === 5 ? 1 - sm(0.55, 0.9, u) : 0;
  const lift = ph === 1 ? sm(0.15, 0.90, u) : ph >= 2 && ph <= 4 ? 1 : ph === 5 ? 1 - sm(0.35, 0.80, u) : 0;
  const slew = ph === 2 ? sm(0.08, 0.60, u) : ph === 3 || ph === 4 ? 1 : ph === 5 ? 1 - sm(0.10, 0.45, u) : 0;
  const tilt = ph === 2 ? sm(0.45, 0.95, u) : ph === 3 || ph === 4 ? 1 : ph === 5 ? 1 - sm(0.05, 0.35, u) : 0;
  const fan = ph === 3 ? sm(0.08, 0.70, u) : ph === 4 ? 1 : ph === 5 ? 1 - sm(0.05, 0.45, u) : 0;
  const mist = ph === 4 ? sm(0.08, 0.35, u) * (1 - sm(0.85, 1.0, u)) : 0;
  const duct = ph === 5 ? sm(0.05, 0.40, u) * (1 - sm(0.62, 0.92, u)) : 0;
  const smoke = ph === 0 ? 0 : ph === 5 ? 1 - sm(0.30, 0.75, u) : Math.min(1, 0.4 + ph * 0.15);
  const rpm = Math.round(fan * 1450);
  const flow = Math.round(fan * 3200 * (duct > 0.3 ? 0.82 : 1));
  const boomDeg = Math.round(lift * 29);
  const slewDeg = Math.round(slew * 54);
  const waterPct = ph < 4 ? 100 : ph === 4 ? 100 - 34 * u : 66 + 0 * u;
  return { tc, ph, u, drive, outrig, shutter, lift, slew, tilt, fan, mist, duct, smoke, rpm, flow, boomDeg, slewDeg, waterPct };
}
const SMOKE_TXT = {
  "zh-TW": { t0: "側視：風機、升降臂與風管", t1: "風量、轉速與水箱", on: "開", off: "關" },
  en: { t0: "Side View · Fan, Lift Arms & Duct", t1: "Airflow, Fan rpm & Tank", on: "ON", off: "OFF" },
  id: { t0: "Tampak Samping · Kipas & Selang", t1: "Aliran, rpm & Tangki", on: "ON", off: "OFF" },
  ja: { t0: "側面図・排煙機・ブーム・ダクト", t1: "風量・回転数・水槽", on: "ON", off: "OFF" },
  fr: { t0: "Vue de côté · Ventilateur & gaine", t1: "Débit, tr/min & cuve", on: "ON", off: "OFF" },
};
const SMOKE_STAGE = {
  "zh-TW": ["抵達並放下支撐腳", "升降臂升起風機", "轉盤迴轉、風機俯仰", "風機高速運轉排煙", "水霧環噴霧降溫", "展開柔性風管後收合"],
  en: ["ARRIVE & SET OUTRIGGERS", "LIFT ARMS RAISE FAN", "SLEW & TILT TO AIM", "FAN EXHAUSTS SMOKE", "MIST RING COOLS SMOKE", "DEPLOY DUCT & STOW"],
  id: ["PASANG KAKI PENOPANG", "LENGAN ANGKAT KIPAS", "PUTAR & MIRINGKAN", "KIPAS MEMBUANG ASAP", "CINCIN KABUT AIR", "GELAR SELANG & SIMPAN"],
  ja: ["到着・アウトリガー設置", "リフトアームで上昇", "旋回・俯仰で照準", "排煙機で排煙", "噴霧リングで冷却", "ダクト展張と収納"],
  fr: ["ARRIVÉE ET STABILISATEURS", "LEVAGE DU VENTILATEUR", "ORIENTATION ET INCLINAISON", "EXTRACTION DES FUMÉES", "BRUMISATION", "GAINE DÉPLOYÉE PUIS REPLI"],
};
function paintSmokeExhaustTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = SMOKE_TXT[lg] || SMOKE_TXT.en, S = smokeState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st >= 1, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  {
    const [a0, b0] = cols[0], x0 = a0 + 6, w = b0 - a0 - 12, gnd = H - 18;
    g.strokeStyle = "#64748b"; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(x0, gnd); g.lineTo(x0 + w, gnd); g.stroke();
    const bx = x0 + w * 0.30, bw = w * 0.62, bh = Math.min(30, H * 0.32), wy = gnd - 6;
    // outriggers
    if (S.outrig > 0.05) {
      g.strokeStyle = "#f97316"; g.lineWidth = 2;
      for (const fx of [0.12, 0.80]) { const ox = bx + bw * fx; g.beginPath(); g.moveTo(ox, gnd - 9); g.lineTo(ox - 5 * S.outrig, gnd); g.stroke(); }
    }
    for (const fx of [0.18, 0.78]) {
      g.fillStyle = "#1e293b"; g.beginPath(); g.arc(bx + bw * fx, wy, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(bx + bw * fx, wy, 2.5, 0, Math.PI * 2); g.fill();
    }
    // red body + cab at right
    g.fillStyle = "#d21f1f"; g.strokeStyle = "#7f1d1d"; g.lineWidth = 1.1;
    g.fillRect(bx, gnd - 9 - bh * 0.62, bw * 0.66, bh * 0.62); g.strokeRect(bx, gnd - 9 - bh * 0.62, bw * 0.66, bh * 0.62);
    g.beginPath(); g.moveTo(bx + bw * 0.68, gnd - 9); g.lineTo(bx + bw, gnd - 9); g.lineTo(bx + bw, gnd - 9 - bh); g.lineTo(bx + bw * 0.68, gnd - 9 - bh); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#7dd3fc"; g.fillRect(bx + bw * 0.84, gnd - 7 - bh, bw * 0.14, bh * 0.34);
    // water tank
    const wtX = bx + bw * 0.36, wtW = bw * 0.18, wtH = bh * 0.42, wtY = gnd - 11 - wtH;
    g.fillStyle = "#e2e8f0"; g.fillRect(wtX, wtY, wtW, wtH);
    g.fillStyle = "#0284c7"; const wf = wtH * S.waterPct / 100; g.fillRect(wtX, wtY + wtH - wf, wtW, wf);
    // lift arms + fan
    const deckY = gnd - 9 - bh * 0.62;
    const px = bx + bw * 0.30, py = deckY - 3;
    const ang = Math.PI + 0.06 + S.lift * 0.50;
    const ex = px + Math.cos(ang) * bw * 0.26, ey = py + Math.sin(ang) * bw * 0.26;
    g.strokeStyle = "#f97316"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = "#334155"; g.beginPath(); g.arc(px, py, 3, 0, Math.PI * 2); g.fill();
    const fr = Math.min(15, bh * 0.50);
    g.save(); g.translate(ex - fr * 0.55, ey - fr * 0.75); g.rotate(-S.tilt * 0.38);
    g.fillStyle = "#e2e8f0"; g.strokeStyle = "#dc2626"; g.lineWidth = 1.6;
    g.fillRect(-fr * 0.55, -fr, fr * 1.1, fr * 2); g.strokeRect(-fr * 0.55, -fr, fr * 1.1, fr * 2);
    g.strokeStyle = "#eab308"; g.lineWidth = 1.4;
    const spin = S.tc * 6 * S.fan;
    for (let k = 0; k < 4; k++) { const a = spin + k * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * fr * 0.45, Math.sin(a) * fr * 0.85); g.stroke(); }
    if (S.mist > 0.05) { g.fillStyle = "rgba(59,130,246,0.55)"; for (const yy of [-fr, fr]) { g.beginPath(); g.arc(-fr * 0.62, yy, 2.2, 0, Math.PI * 2); g.fill(); } }
    g.restore();
    if (S.fan > 0.08) {
      g.strokeStyle = "rgba(14,165,233," + (0.35 + 0.5 * S.fan).toFixed(2) + ")"; g.lineWidth = 1.6; g.setLineDash([4, 3]);
      const fx0 = ex - fr * 1.2;
      for (const dy of [-6, 0, 6]) { g.beginPath(); g.moveTo(fx0, ey - fr * 0.75 + dy); g.lineTo(Math.max(x0 + 1, fx0 - w * 0.22), ey - fr * 0.75 + dy - 2); g.stroke(); }
      g.setLineDash([]);
    }
    if (S.smoke > 0.05) {
      g.fillStyle = "rgba(75,85,99," + (0.55 * S.smoke).toFixed(2) + ")";
      for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x0 + 6 + (k % 2) * 7, gnd - 8 - k * 6, 5.5, 0, Math.PI * 2); g.fill(); }
    }
    if (S.duct > 0.05) {
      g.strokeStyle = "#f59e0b"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(bx + 2, deckY - 4); g.lineTo(bx - w * 0.20 * S.duct, deckY + 2); g.stroke();
    }
    fit(S.slewDeg + "° slew", x0, H - 5, w * 0.5, fs2, true, "left", "#0284c7");
    fit(S.flow + " m³/min", x0 + w, H - 5, w * 0.5, fs2, true, "right", "#16a34a");
  }
  {
    const [a1, b1] = cols[1], x0 = a1 + 8, w = b1 - a1 - 16, top = 26, bot = H - 22, h = bot - top;
    const bars = [
      { lbl: lg === "zh-TW" ? "風量" : "Airflow", v: S.flow / 3200, val: S.flow + " m³/min", col: "#16a34a" },
      { lbl: lg === "zh-TW" ? "風機轉速" : "Fan rpm", v: S.rpm / 1450, val: S.rpm + " rpm", col: "#f59e0b" },
      { lbl: lg === "zh-TW" ? "升降臂角" : "Boom", v: S.boomDeg / 29, val: S.boomDeg + "°", col: "#f97316" },
      { lbl: lg === "zh-TW" ? "水霧水箱" : "Water", v: S.waterPct / 100, val: Math.round(S.waterPct) + "%", col: "#0284c7" },
    ];
    const rowH = Math.max(12, h / bars.length);
    bars.forEach((b, i) => {
      const y = top + i * rowH + 2, bh = Math.max(6, rowH - 7);
      fit(b.lbl, x0, y + bh * 0.85, w * 0.34, fs2 - 0.5, false, "left", C.muted);
      const bx = x0 + w * 0.36, bw = w * 0.38;
      g.fillStyle = "rgba(148,163,184,0.28)"; g.fillRect(bx, y, bw, bh);
      g.fillStyle = b.col; g.fillRect(bx, y, bw * Math.max(0.02, Math.min(1, b.v)), bh);
      fit(b.val, x0 + w, y + bh * 0.85, w * 0.25, fs2 - 0.5, true, "right", b.col);
    });
    fit((lg === "zh-TW" ? "水霧 " : "Mist ") + (S.mist > 0.05 ? T.on : T.off), x0, H - 5, w * 0.5, fs2, true, "left", S.mist > 0.05 ? "#0ea5e9" : "#64748b");
    fit((lg === "zh-TW" ? "迴轉 " : "Slew ") + S.slewDeg + "°", x0 + w, H - 5, w * 0.5, fs2, true, "right", "#0ea5e9");
  }
  stagePanel26(g, cols, H, small, st, ["#dc2626", "#f97316", "#0284c7", "#16a34a", "#0ea5e9", "#a16207"][st], (SMOKE_STAGE[lg] || SMOKE_STAGE.en)[st], fs2, fit);
}
paintSmokeExhaustTruck.cols = [0.42, 0.30, 0.28];
export const makeSmokeExhaustTruckHud = () => makeHud("smokeExhaustTruck", "smoke-hud", "🚒", "Hide / show diagram", paintSmokeExhaustTruck);
// ── v101: Amphibious Vehicle HUD (水陸兩用車 — amphibiousVehicle) ──
export const AMPH_T = 36;
export const AMPH_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function amphState(t) {
  const tc = ((t % AMPH_T) + AMPH_T) % AMPH_T;
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const inWater = ph === 0 ? 0 : ph === 1 ? sm(0.18, 0.88, u) : ph >= 2 && ph <= 4 ? 1 : 1 - sm(0.18, 0.86, u);
  const posX = ph === 0 ? -0.62 + 0.14 * sm(0.05, 0.90, u)
    : ph === 1 ? -0.48 + 0.44 * sm(0.08, 0.92, u)
    : ph === 2 ? -0.04 + 0.04 * Math.sin(u * Math.PI * 2)
    : ph === 3 ? -0.04 + 0.22 * sm(0.10, 0.90, u)
    : ph === 4 ? 0.18 + 0.04 * Math.sin(u * Math.PI * 2)
    : 0.18 + 0.48 * sm(0.12, 0.92, u);
  const bob = inWater * (0.04 * Math.sin(tc * 3.2) + 0.015 * Math.cos(tc * 5.1));
  const posY = (1 - inWater) * 0.34 - inWater * 0.04 + bob;
  const pitch = ph === 0 ? 0.02 * Math.sin(u * Math.PI * 4)
    : ph === 1 ? -0.21 * Math.sin(u * Math.PI)
    : ph >= 2 && ph <= 4 ? 0.028 * Math.sin(tc * 2.6) + (ph === 3 ? 0.045 * sm(0.15, 0.8, u) : 0)
    : 0.20 * Math.sin(u * Math.PI);
  const yaw = ph === 4 ? 0.22 * Math.sin(u * Math.PI * 2) : 0;
  const jetThrust = ph === 0 ? 0 : ph === 1 ? 0.12 * sm(0.55, 0.95, u)
    : ph === 2 ? 0.18
    : ph === 3 ? 0.18 + 0.82 * sm(0.10, 0.72, u)
    : ph === 4 ? 0.78
    : 0.35 * (1 - sm(0.15, 0.65, u));
  const nozzleDeg = ph === 4 ? 28 * Math.sin(u * Math.PI * 2) : 0;
  const bilgeOn = ph === 5 ? sm(0.06, 0.24, u) * (1 - sm(0.78, 0.96, u)) : ph === 2 ? 0.35 * sm(0.55, 0.75, u) * (1 - sm(0.82, 0.98, u)) : 0;
  const landSpd = ph === 0 ? 26 * (0.65 + 0.35 * Math.sin(u * Math.PI))
    : ph === 1 ? 12 * (1 - inWater)
    : ph === 5 ? 16 * (1 - inWater) : 0;
  const waterSpd = ph === 1 ? 4 * inWater
    : ph === 2 ? 3.5
    : ph === 3 ? 3.5 + 12.5 * sm(0.10, 0.75, u)
    : ph === 4 ? 11.5
    : ph === 5 ? 5 * inWater : 0;
  const speed = landSpd + waterSpd;
  const draft = +(inWater * 0.44).toFixed(2);
  const freeboard = +(0.78 - draft).toFixed(2);
  const thrustKn = +(jetThrust * 2.4).toFixed(1);
  const wheelL = ph === 4 ? (1.0 - 0.55 * Math.sin(u * Math.PI * 2)) : ph === 0 ? 1.8 : ph === 3 ? 1.6 : ph === 5 ? 1.3 : 0.8;
  const wheelR = ph === 4 ? (1.0 + 0.55 * Math.sin(u * Math.PI * 2)) : wheelL;
  return { tc, ph, u, inWater, posX, posY, pitch, yaw, jetThrust, nozzleDeg, bilgeOn, landSpd, waterSpd, speed, draft, freeboard, thrustKn, wheelL, wheelR };
}
const AMPH_TXT = {
  "zh-TW": { t0: "側視 · 船體、吃水與噴水", t1: "車速、吃水、推力與噴嘴" },
  en: { t0: "Side View · Hull, Waterline & Jet", t1: "Speed, Draft, Jet & Nozzle" },
  id: { t0: "Samping · Lambung & Jet Air", t1: "Laju, Sarat, Jet & Nosel" },
  ja: { t0: "側面図・船体・喫水・ジェット", t1: "速度・喫水・推力・ノズル" },
  fr: { t0: "Profil · Coque, Flottaison & Jet", t1: "Vitesse, Tirant & Tuyère" },
};
const AMPH_STAGE = {
  "zh-TW": ["陸地 8×8 氣球胎行駛", "斜坡緩降入水", "密封船體浮航", "輪胎划水＋噴水推進", "噴嘴轉向與差速舵控", "自動抽水與爬坡上岸"],
  en: ["LAND DRIVE · 8×8 TYRES", "WATER ENTRY DOWN RAMP", "HULL FLOATS · BUOYANCY", "PADDLE + WATER-JET THRUST", "JET NOZZLE STEERING", "BILGE PUMP & BANK EXIT"],
  id: ["DARAT · BAN BALON 8×8", "TURUN RAM MASUK AIR", "LAMBUNG MENGAPUNG", "DAYUNG + JET AIR", "KEMUDI NOSEL JET", "POMPA BILGA & NAIK"],
  ja: ["陸上 8×8 タイヤ走行", "スロープ降下・入水", "密閉船体で浮航", "水かき＋ジェット推進", "ノズル操舵・左右制御", "自動排水・対岸上陸"],
  fr: ["SOL · PNEUS 8×8", "MISE À L'EAU RAMPE", "FLOTTAISON COQUE", "AUBES + HYDROJET", "DIRECTION PAR TUYÈRE", "POMPE CALE & SORTIE"],
};
function paintAmphibiousVehicle(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = AMPH_TXT[lg] || AMPH_TXT.en, S = amphState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st >= 1, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  {
    const [a0, b0] = cols[0], x0 = a0 + 6, w = b0 - a0 - 12, top = small ? 20 : 24, bot = H - 18;
    const waterY = top + (bot - top) * 0.62;
    g.fillStyle = "#cbd5e1"; g.strokeStyle = "#64748b"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, bot); g.lineTo(x0, waterY - 8); g.lineTo(x0 + w * 0.22, waterY - 8); g.lineTo(x0 + w * 0.34, bot); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x0 + w * 0.68, bot); g.lineTo(x0 + w * 0.80, waterY - 8); g.lineTo(x0 + w, waterY - 8); g.lineTo(x0 + w, bot); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(14,165,233,0.28)"; g.fillRect(x0 + w * 0.23, waterY, w * 0.56, bot - waterY);
    g.strokeStyle = "#0284c7"; g.lineWidth = 1.4;
    g.beginPath();
    for (let x = x0 + w * 0.23; x <= x0 + w * 0.79; x += 6) {
      const wy = waterY + Math.sin(x * 0.14 + S.tc * 4.5) * 1.5;
      if (x === x0 + w * 0.23) g.moveTo(x, wy); else g.lineTo(x, wy);
    }
    g.stroke();
    const vx = x0 + w * (0.48 + S.posX * 0.34);
    const vy = waterY - 6 - (1 - S.inWater) * 10 + S.inWater * 4 + Math.sin(S.tc * 3.2) * S.inWater * 1.4;
    const bw = Math.min(w * 0.40, small ? 52 : 68), bh = small ? 16 : 21;
    g.save(); g.translate(vx, vy); g.rotate(-S.pitch * 0.9);
    g.fillStyle = "#334155"; g.strokeStyle = "#0f172a"; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(-bw * 0.50, 0); g.lineTo(bw * 0.44, 0); g.lineTo(bw * 0.54, -bh * 0.50); g.lineTo(-bw * 0.50, -bh * 0.50); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#dc2626"; g.strokeStyle = "#7f1d1d";
    g.fillRect(-bw * 0.48, -bh * 0.95, bw * 0.96, bh * 0.48); g.strokeRect(-bw * 0.48, -bh * 0.95, bw * 0.96, bh * 0.48);
    g.strokeStyle = "#1e293b"; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-bw * 0.24, -bh * 0.95); g.lineTo(-bw * 0.16, -bh * 1.48); g.lineTo(bw * 0.20, -bh * 1.48); g.lineTo(bw * 0.26, -bh * 0.95); g.stroke();
    g.fillStyle = "#ef4444"; g.fillRect(-bw * 0.04, -bh * 1.62, bw * 0.16, 3);
    const wr = small ? 4.8 : 6.0;
    for (let i = 0; i < 4; i++) {
      const wx = -bw * 0.36 + i * (bw * 0.24);
      g.fillStyle = "#111827"; g.beginPath(); g.arc(wx, 1, wr, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#94a3b8"; g.beginPath(); g.arc(wx, 1, wr * 0.42, 0, Math.PI * 2); g.fill();
      const ang = S.tc * 4.5 + i;
      g.strokeStyle = "#facc15"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(wx, 1); g.lineTo(wx + Math.cos(ang) * wr * 0.85, 1 + Math.sin(ang) * wr * 0.85); g.stroke();
    }
    if (S.jetThrust > 0.08) {
      g.strokeStyle = "rgba(14,165,233," + (0.45 + 0.5 * S.jetThrust).toFixed(2) + ")"; g.lineWidth = 2.0; g.setLineDash([4, 3]);
      for (const dy of [-3, 0, 3]) { g.beginPath(); g.moveTo(-bw * 0.52, -bh * 0.25 + dy); g.lineTo(-bw * 0.52 - 12 - S.jetThrust * 16, -bh * 0.25 + dy + S.nozzleDeg * 0.12); g.stroke(); }
      g.setLineDash([]);
    }
    if (S.bilgeOn > 0.08) {
      g.strokeStyle = "#38bdf8"; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(bw * 0.08, -bh * 0.72); g.quadraticCurveTo(bw * 0.22, -bh * 1.15, bw * 0.34, 4); g.stroke();
    }
    g.restore();
    g.font = "700 " + fs2 + "px system-ui,sans-serif";
    g.fillStyle = "#0284c7"; g.textAlign = "left"; g.fillText("Draft " + S.draft.toFixed(2) + "m", x0, H - 5);
    g.fillStyle = S.inWater > 0.5 ? "#0284c7" : "#16a34a"; g.textAlign = "right";
    g.fillText(S.inWater > 0.5 ? "Afloat" : "Land 8×8", x0 + w, H - 5);
  }
  {
    const [a1, b1] = cols[1], x0 = a1 + 6, w = b1 - a1 - 12;
    const top = small ? 24 : 30, rowH = small ? 18 : 24;
    const lblW = Math.min(44, w * 0.32), valW = Math.min(48, w * 0.34);
    const bx = x0 + lblW, bw = Math.max(18, w - lblW - valW - 4);
    const bar = (idx, label, frac, col, valTxt) => {
      const y = top + idx * rowH;
      g.font = "700 " + fs2 + "px system-ui,sans-serif"; g.fillStyle = col; g.textAlign = "left";
      g.fillText(label, x0, y + 8);
      g.fillStyle = "rgba(148,163,184,0.22)"; g.fillRect(bx, y, bw, small ? 8 : 10);
      g.fillStyle = col; g.fillRect(bx, y, Math.max(0, Math.min(1, frac)) * bw, small ? 8 : 10);
      g.fillStyle = col; g.textAlign = "right"; g.fillText(valTxt, x0 + w, y + 8);
    };
    bar(0, "Speed", S.speed / 30, "#16a34a", Math.round(S.speed) + " km/h");
    bar(1, "Draft", S.draft / 0.60, "#0284c7", S.draft.toFixed(2) + " m");
    bar(2, "Jet", S.jetThrust, "#0ea5e9", S.thrustKn.toFixed(1) + " kN");
    bar(3, "Nozzle", 0.5 + S.nozzleDeg / 60, "#7c3aed", (S.nozzleDeg >= 0 ? "+" : "") + Math.round(S.nozzleDeg) + "°");
    g.font = "700 " + fs2 + "px system-ui,sans-serif";
    g.fillStyle = S.bilgeOn > 0.1 ? "#0284c7" : "#64748b"; g.textAlign = "left";
    g.fillText(S.bilgeOn > 0.1 ? "Bilge ON" : "Bilge OFF", x0, H - 5);
    g.fillStyle = "#475569"; g.textAlign = "right";
    g.fillText("Freeb " + S.freeboard.toFixed(2) + "m", x0 + w, H - 5);
  }
  stagePanel26(g, cols, H, small, st, ["#dc2626", "#f97316", "#0284c7", "#0ea5e9", "#7c3aed", "#16a34a"][st], (AMPH_STAGE[lg] || AMPH_STAGE.en)[st], fs2, fit);
}
paintAmphibiousVehicle.cols = [0.42, 0.30, 0.28];
export const makeAmphibiousVehicleHud = () => makeHud("amphibiousVehicle", "amph-hud", "🚤", "Hide / show diagram", paintAmphibiousVehicle);

// ── v102: Amphibious Bus HUD (水陸兩用巴士 — amphibiousBus) ──
export const ABUS_T = 36;
export const ABUS_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const ABUS_TXT = {
  "zh-TW": { t0: "側面剖視 · 船體·擋浪板·PTO", t1: "車速·吃水·槳速·舵角" },
  en: { t0: "Profile · Hull, Deflector & PTO", t1: "Speed, Draft, Prop & Rudder" },
  id: { t0: "Profil · Lambung, Pelat & PTO", t1: "Kecepatan, Sarat & Kemudi" },
  ja: { t0: "側面図 · 船体・波除板・PTO", t1: "速度・喫水・回転・舵角" },
  fr: { t0: "Profil · Coque, Déflecteur & PTO", t1: "Vitesse, Tirant, Hélice & Safran" },
};
const ABUS_STAGE = {
  "zh-TW": ["道路六輪行駛", "放下擋浪板破浪入水", "密封船體浮航", "PTO 切往船尾螺旋槳", "雙片方向舵轉向＋排水", "爬回坡道與放登車梯"],
  en: ["ROAD DRIVE · 6 WHEELS", "DEFLECTOR & SPLASHDOWN", "HULL FLOATS · FREEBOARD", "PTO DRIVES STERN PROP", "TWIN RUDDERS & BILGE", "RAMP EXIT & STAIRS"],
  id: ["JALAN DARAT · 6 RODA", "PELAT & MASUK AIR", "LAMBUNG MENGAPUNG", "PTO & BALING BURITAN", "KEMUDI GANDA & BILGA", "NAIK & BUKA TANGGA"],
  ja: ["陸上 6輪走行", "波除板・スプラッシュイン", "密閉船体で浮航", "PTO・船尾プロペラ", "双舵操舵・ビルジ排水", "上陸・タラップ展開"],
  fr: ["ROUTE · 6 ROUES", "DÉFLECTEUR & MISE À L'EAU", "FLOTTAISON COQUE", "PTO & HÉLICE ARRIÈRE", "DOUBLES SAFRANS & CALE", "REMONTÉE & ESCALIER"],
};
export function abusState(t) {
  const tc = ((t % ABUS_T) + ABUS_T) % ABUS_T;
  const sm = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  let posX = -0.48, posY = 0, pitch = 0, yaw = 0;
  let defFold = 0, wheelSpd = 0, propRpm = 0, rudderDeg = 0, bilgeOn = 0, stairsOut = 0;
  let ptoMode = 0, splash = 0, draft = 0.0, speed = 0;
  if (ph === 0) {
    posX = -0.58 + 0.16 * sm(u); posY = 0; wheelSpd = 1.0; speed = 38 + 6 * Math.sin(u * Math.PI); draft = 0.0;
  } else if (ph === 1) {
    defFold = sm(u / 0.35);
    const dive = sm((u - 0.15) / 0.70);
    posX = -0.42 + 0.66 * dive;
    posY = -0.14 * dive - 0.08 * Math.sin(dive * Math.PI);
    pitch = -0.17 * Math.sin(dive * Math.PI);
    wheelSpd = 0.85 * (1 - 0.6 * dive);
    speed = 24 - 12 * dive; draft = 0.92 * dive;
    splash = Math.sin(Math.max(0, Math.min(1, (u - 0.30) / 0.55)) * Math.PI);
  } else if (ph === 2) {
    defFold = 1.0; posX = 0.24 + 0.05 * Math.sin(u * Math.PI);
    posY = -0.10 + 0.025 * Math.sin(tc * 2.6); pitch = 0.02 * Math.sin(tc * 2.2);
    wheelSpd = Math.max(0, 0.3 * (1 - sm(u * 2))); ptoMode = sm((u - 0.55) / 0.45);
    propRpm = 220 * ptoMode; speed = 4 + 3 * ptoMode; draft = 0.95 + 0.03 * Math.sin(tc * 2.6);
  } else if (ph === 3) {
    defFold = 1.0; ptoMode = 1.0; const ramp = sm(u / 0.35);
    posX = 0.26 + 0.10 * Math.sin(u * Math.PI); posY = -0.10 + 0.024 * Math.sin(tc * 3.0);
    pitch = 0.035 * ramp + 0.015 * Math.sin(tc * 2.5);
    propRpm = 450 + 1350 * ramp; speed = 7 + 9 * ramp; draft = 0.96;
  } else if (ph === 4) {
    defFold = 1.0; ptoMode = 1.0; posX = 0.26;
    posY = -0.10 + 0.024 * Math.sin(tc * 2.8); pitch = 0.022 + 0.015 * Math.sin(tc * 2.3);
    rudderDeg = 28 * Math.sin(u * Math.PI * 2); yaw = 0.13 * Math.sin(u * Math.PI * 2);
    propRpm = 1450; speed = 13; draft = 0.94; bilgeOn = Math.sin(Math.min(1, u / 0.92) * Math.PI);
  } else {
    const climb = sm(u / 0.58); ptoMode = 1 - sm(u / 0.25); propRpm = 1200 * ptoMode;
    posX = 0.26 - 0.84 * climb; posY = -0.10 * (1 - climb); pitch = 0.15 * Math.sin(climb * Math.PI);
    wheelSpd = climb < 0.95 ? 0.78 * sm(u / 0.20) : 0; defFold = 1 - sm((u - 0.45) / 0.30);
    stairsOut = sm((u - 0.62) / 0.30); speed = climb < 0.95 ? 12 * (1 - 0.5 * climb) : 0; draft = 0.94 * (1 - climb);
  }
  const freeboard = Math.max(0.55, 1.52 - draft);
  return { tc, ph, u, posX, posY, pitch, yaw, defFold, wheelSpd, propRpm, rudderDeg, bilgeOn, stairsOut, ptoMode, splash, draft, freeboard, speed };
}
function paintAmphibiousBus(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ABUS_TXT[lg] || ABUS_TXT.en, S = abusState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st >= 1, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  // Col 0: Live side-profile schematic
  {
    const [a0, b0] = cols[0], x0 = a0 + 6, w = b0 - a0 - 12, top = small ? 20 : 24, bot = H - 18;
    const waterY = top + (bot - top) * 0.60;
    // Water basin on right
    g.fillStyle = "rgba(14,165,233,0.22)"; g.fillRect(x0 + w * 0.26, waterY, w * 0.74, bot - waterY);
    g.strokeStyle = "#0284c7"; g.lineWidth = 1.4;
    g.beginPath();
    for (let i = 0; i <= 18; i++) {
      const wx = x0 + w * 0.26 + (w * 0.74 * i) / 18;
      const wy = waterY + Math.sin(S.tc * 3.8 + i * 0.8) * 1.5;
      if (i === 0) g.moveTo(wx, wy); else g.lineTo(wx, wy);
    }
    g.stroke();
    // Concrete road + slipway ramp on left
    g.fillStyle = "#cbd5e1"; g.strokeStyle = "#64748b"; g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0, bot); g.lineTo(x0, waterY - 8); g.lineTo(x0 + w * 0.20, waterY - 8);
    g.lineTo(x0 + w * 0.40, bot); g.closePath(); g.fill(); g.stroke();
    // Bus center
    const cx = x0 + w * (0.48 + S.posX * 0.26);
    const cy = waterY - 6 - S.posY * 32;
    const sc = small ? 0.78 : 0.96;
    g.save();
    g.translate(cx, cy);
    g.scale(sc, sc);
    g.rotate(-S.pitch * 0.85);
    // Boat hull lower
    g.fillStyle = "#1e3a5f";
    g.beginPath(); g.moveTo(-34, 0); g.lineTo(26, 0); g.lineTo(38, -10); g.lineTo(-34, -10); g.closePath(); g.fill();
    g.fillStyle = "#ef4444"; g.fillRect(-34, -7, 68, 2.2);
    // Tour bus upper body
    g.fillStyle = "#0ea5e9"; g.fillRect(-33, -24, 62, 14);
    g.fillStyle = "#f8fafc"; g.fillRect(-33, -27, 62, 3.5);
    g.fillStyle = "#bae6fd";
    for (let i = 0; i < 5; i++) g.fillRect(-29 + i * 11, -22, 8.5, 7);
    // Raised snorkel
    g.strokeStyle = "#334155"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-32, -10); g.lineTo(-32, -31); g.stroke();
    // Bow wave deflector
    g.save(); g.translate(34, -10); g.rotate(S.defFold * 0.95);
    g.strokeStyle = "#facc15"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(2, -12); g.stroke();
    g.restore();
    // Truck wheels
    for (const wx of [-22, -12, 18]) {
      g.fillStyle = "#1e293b"; g.beginPath(); g.arc(wx, 2, 5.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(wx, 2, 2.1, 0, Math.PI * 2); g.fill();
    }
    // PTO line indicator
    g.strokeStyle = S.ptoMode > 0.5 ? "#0284c7" : "#ef4444"; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-4, -5); g.lineTo(S.ptoMode > 0.5 ? -36 : 18, S.ptoMode > 0.5 ? -2 : 2); g.stroke();
    // Stern propeller & wake
    g.fillStyle = "#d97706"; g.fillRect(-38, -5, 4, 7);
    if (S.propRpm > 300) {
      g.strokeStyle = "rgba(14,165,233,0.85)"; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(-39, -2); g.lineTo(-39 - 14 * (S.propRpm / 1800), -2); g.stroke();
    }
    // Bilge discharge arc
    if (S.bilgeOn > 0.08) {
      g.strokeStyle = "#38bdf8"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(4, -9); g.quadraticCurveTo(10, -15, 16, 2); g.stroke();
    }
    if (S.stairsOut > 0.1) {
      g.strokeStyle = "#f59e0b"; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(-32, -8); g.lineTo(-32 - 8 * S.stairsOut, 6 * S.stairsOut); g.stroke();
    }
    g.restore();
    g.font = "700 " + fs2 + "px system-ui,sans-serif";
    g.fillStyle = S.ptoMode > 0.5 ? "#0284c7" : "#dc2626"; g.textAlign = "right";
    g.fillText(S.ptoMode > 0.5 ? "PTO → PROP" : "GEAR → WHEELS", x0 + w, H - 5);
  }
  // Col 1: 4 live telemetry bars
  {
    const [a1, b1] = cols[1], x0 = a1 + 6, w = b1 - a1 - 12, yT = small ? 22 : 26;
    const bar = (idx, lbl, frac, col, valTxt) => {
      const y = yT + idx * (small ? 18 : 22);
      g.font = "600 " + fs2 + "px system-ui,sans-serif"; g.fillStyle = "#334155"; g.textAlign = "left";
      g.fillText(lbl, x0, y + 8);
      const bx = x0 + (small ? 36 : 44), bw = Math.max(20, w - (small ? 82 : 98));
      g.fillStyle = "#e2e8f0"; g.fillRect(bx, y, bw, small ? 8 : 10);
      g.fillStyle = col; g.fillRect(bx, y, Math.max(0, Math.min(1, frac)) * bw, small ? 8 : 10);
      g.fillStyle = col; g.textAlign = "right"; g.fillText(valTxt, x0 + w, y + 8);
    };
    bar(0, "Speed", S.speed / 45, "#16a34a", Math.round(S.speed) + " km/h");
    bar(1, "Draft", S.draft / 1.20, "#0284c7", S.draft.toFixed(2) + " m");
    bar(2, "Prop", S.propRpm / 1800, "#d97706", Math.round(S.propRpm) + " rpm");
    bar(3, "Rudder", 0.5 + S.rudderDeg / 60, "#7c3aed", (S.rudderDeg >= 0 ? "+" : "") + Math.round(S.rudderDeg) + "°");
    g.font = "700 " + fs2 + "px system-ui,sans-serif";
    g.fillStyle = S.bilgeOn > 0.1 ? "#0284c7" : "#64748b"; g.textAlign = "left";
    g.fillText(S.bilgeOn > 0.1 ? "Bilge ON" : "Bilge OFF", x0, H - 5);
    g.fillStyle = "#475569"; g.textAlign = "right";
    g.fillText("Freeb " + S.freeboard.toFixed(2) + "m", x0 + w, H - 5);
  }
  stagePanel26(g, cols, H, small, st, ["#dc2626", "#f97316", "#0284c7", "#d97706", "#7c3aed", "#16a34a"][st], (ABUS_STAGE[lg] || ABUS_STAGE.en)[st], fs2, fit);
}
paintAmphibiousBus.cols = [0.42, 0.30, 0.28];
export const makeAmphibiousBusHud = () => makeHud("amphibiousBus", "abus-hud", "🚌", "Hide / show diagram", paintAmphibiousBus);

// ── v103: Aircraft Pushback Tug (飛機牽引車 — aircraftTug) ──
export const ATUG_T = 36;
export const ATUG_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const ATUG_TXT = {
  "zh-TW": { t0: "側面剖視 · U型車架·夾緊·舉升", t1: "推力·車速·舉升·轉向角" },
  en: { t0: "Profile · Cradle, Clamp & Lift", t1: "Pull, Speed, Lift & Steer" },
  id: { t0: "Profil · Penjepit & Angkat", t1: "Dorong, Laju, Angkat & Kemudi" },
  ja: { t0: "側面図 · クレードル・クランプ", t1: "牽引力・速度・揚程・舵角" },
  fr: { t0: "Profil · Berceau, Pinces & Levage", t1: "Effort, Vitesse, Levée & Angle" },
};
const ATUG_STAGE = {
  "zh-TW": ["倒車接近機鼻輪", "插入轉向旁通插銷", "關門並夾緊鼻輪", "液壓托架舉升離地", "四輪轉向後推滑行", "放下脫離並拔銷示清"],
  en: ["REVERSE APPROACH", "INSERT BYPASS PIN", "CLOSE GATE & CLAMP", "HYDRAULIC LIFT · 26 cm", "STEERED PUSHBACK", "LOWER, RELEASE & CLEAR"],
  id: ["MUNDUR DEKATI RODA", "PASANG PIN BYPASS", "TUTUP PINTU & JEPIT", "ANGKAT HIDROLIK · 26 cm", "DORONG BELOK KE TAXIWAY", "TURUNKAN & CABUT PIN"],
  ja: ["後退接近・ゲート開放", "バイパスピン挿入", "ゲート閉鎖・タイヤ把持", "油圧リフト 26 cm", "4輪操舵プッシュバック", "降下解放・ピン抜去確認"],
  fr: ["APPROCHE EN MARCHE AR", "BROCHE BY-PASS INSÉRÉE", "PORTE & SERRAGE ROUES", "LEVAGE HYDRAULIQUE 26 cm", "REPOUSSAGE DIRIGÉ", "DESCENTE & PIN RETIRÉE"],
};
export function atugState(t) {
  const tc = ((t % ATUG_T) + ATUG_T) % ATUG_T;
  const sm = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  let tugX = 0, planeX = 0, planeYaw = 0, cabLift = 0;
  let gateOpen = 0, pinIn = 0, pinShow = 0, clamp = 0, lift = 0;
  let steerDeg = 0, wheelSpd = 0, pullKN = 0, speed = 0;
  if (ph === 0) {
    // Reverse approach toward parked airliner nose gear
    const app = sm(u / 0.85);
    tugX = -0.92 + 0.92 * app;
    planeX = 0;
    gateOpen = 0.35 + 0.65 * sm(u / 0.45);
    cabLift = 0.55 * sm(u / 0.50);
    wheelSpd = app < 0.98 ? 0.75 * Math.sin(Math.min(1, u / 0.85) * Math.PI) : 0;
    speed = 9.5 * Math.sin(Math.min(1, u / 0.85) * Math.PI);
    pullKN = 18 * Math.sin(Math.min(1, u / 0.85) * Math.PI);
  } else if (ph === 1) {
    // Insert red-streamer steering bypass pin
    tugX = 0; planeX = 0; gateOpen = 1.0; cabLift = 0.55;
    pinIn = sm((u - 0.12) / 0.65);
    speed = 0; pullKN = 0;
  } else if (ph === 2) {
    // Close rear capture gate and clamp twin nose wheels
    tugX = 0; planeX = 0; pinIn = 1.0; cabLift = 0.65;
    gateOpen = 1.0 - sm(u / 0.45);
    clamp = sm((u - 0.35) / 0.55);
    pullKN = 35 * clamp;
  } else if (ph === 3) {
    // Hydraulic cradle lifts nose wheels 26 cm off tarmac
    tugX = 0; planeX = 0; pinIn = 1.0; gateOpen = 0; clamp = 1.0;
    cabLift = 0.65 + 0.35 * sm(u / 0.6);
    lift = sm((u - 0.08) / 0.78);
    pullKN = 45 + 65 * lift;
  } else if (ph === 4) {
    // Steered pushback onto taxiway
    pinIn = 1.0; gateOpen = 0; clamp = 1.0; lift = 1.0; cabLift = 1.0;
    const push = sm(u / 0.92);
    tugX = 0.56 * push;
    planeX = 0.56 * push;
    steerDeg = 20 * Math.sin(u * Math.PI * 1.45);
    planeYaw = 0.085 * Math.sin(u * Math.PI);
    wheelSpd = 0.85 * Math.sin(Math.min(1, u / 0.95) * Math.PI);
    speed = 8.4 * Math.sin(Math.min(1, u / 0.95) * Math.PI);
    pullKN = 95 + 185 * Math.sin(Math.min(1, u / 0.95) * Math.PI);
  } else {
    // Lower cradle, release clamp & gate, pull clear, remove bypass pin & show clear
    const low = sm(u / 0.30);
    const rel = sm((u - 0.25) / 0.28);
    const exit = sm((u - 0.44) / 0.40);
    const pullPin = sm((u - 0.52) / 0.32);
    lift = 1.0 - low;
    clamp = 1.0 - rel;
    gateOpen = rel;
    cabLift = 1.0 - 0.75 * exit;
    planeX = 0.56;
    tugX = 0.56 - 1.38 * exit;
    pinIn = 1.0 - pullPin;
    pinShow = sm((u - 0.72) / 0.24);
    wheelSpd = exit > 0.02 && exit < 0.98 ? -0.82 : 0;
    speed = exit > 0.02 && exit < 0.98 ? 10.2 : 0;
    pullKN = 30 * (1 - low);
  }
  const liftCm = lift * 26;
  const beaconPulse = 0.5 + 0.5 * Math.sin(tc * 11);
  return { tc, ph, u, tugX, planeX, planeYaw, cabLift, gateOpen, pinIn, pinShow, clamp, lift, steerDeg, wheelSpd, pullKN, speed, liftCm, beaconPulse };
}
function paintAircraftTug(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = ATUG_TXT[lg] || ATUG_TXT.en, S = atugState(tc), st = S.ph;
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st >= 1, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);
  // Col 0: Live side-profile schematic
  {
    const [a0, b0] = cols[0], x0 = a0 + 6, w = b0 - a0 - 12, top = small ? 20 : 24, bot = H - 18;
    const gndY = top + (bot - top) * 0.80;
    // Tarmac apron & yellow lead-in line
    g.fillStyle = "#cbd5e1"; g.fillRect(x0, gndY, w, bot - gndY);
    g.strokeStyle = "#eab308"; g.lineWidth = 1.8;
    g.setLineDash([6, 4]);
    g.beginPath(); g.moveTo(x0 + 4, gndY + 3); g.lineTo(x0 + w - 4, gndY + 3); g.stroke();
    g.setLineDash([]);
    const sc = small ? 0.72 : 0.92;
    const baseCx = x0 + w * 0.46;
    const planeCx = baseCx + S.planeX * 26 * sc;
    const tugCx = baseCx + S.tugX * 26 * sc;
    const liftPx = S.lift * 9 * sc;
    // Airliner partial nose fuselage + nose gear
    g.save();
    g.translate(planeCx, gndY - liftPx);
    g.scale(sc, sc);
    // Nose fuselage curve
    g.fillStyle = "#f8fafc"; g.strokeStyle = "#475569"; g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(64, -56); g.lineTo(14, -56); g.quadraticCurveTo(-8, -50, -10, -40);
    g.quadraticCurveTo(-8, -32, 16, -32); g.lineTo(64, -32); g.closePath();
    g.fill(); g.stroke();
    // Airline blue stripe & cockpit window
    g.fillStyle = "#0284c7"; g.fillRect(10, -44, 54, 4);
    g.fillStyle = "#0f172a"; g.fillRect(4, -53, 12, 5);
    // Nose gear strut & twin tire
    g.strokeStyle = "#64748b"; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(22, -32); g.lineTo(22, -8); g.stroke();
    g.fillStyle = "#18181b"; g.beginPath(); g.arc(22, -6.5, 6.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(22, -6.5, 2.8, 0, Math.PI * 2); g.fill();
    // Red bypass pin indicator
    if (S.pinIn > 0.1) {
      g.strokeStyle = "#dc2626"; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(22, -21); g.lineTo(22 - 9 * S.pinIn, -17); g.stroke();
    }
    g.restore();
    // Towbarless pushback tug
    g.save();
    g.translate(tugCx, gndY);
    g.scale(sc, sc);
    // U-shaped ballast chassis
    g.fillStyle = "#facc15"; g.strokeStyle = "#334155"; g.lineWidth = 1.1;
    g.fillRect(-52, -18, 86, 11); g.strokeRect(-52, -18, 86, 11);
    g.fillStyle = "#1e293b"; g.fillRect(-52, -10, 86, 4);
    // Elevating low cab
    const cabY = -28 - S.cabLift * 7;
    g.fillStyle = "#f8fafc"; g.fillRect(-48, cabY, 24, 11); g.strokeRect(-48, cabY, 24, 11);
    g.fillStyle = "#38bdf8"; g.fillRect(-46, cabY + 2, 16, 6);
    // Hydraulic lift cradle + clamp
    g.fillStyle = S.clamp > 0.5 ? "#dc2626" : "#f97316";
    g.fillRect(10, -10 - liftPx / sc, 24, 5);
    // Rear capture gate
    g.save(); g.translate(34, -12); g.rotate(-S.gateOpen * 1.15);
    g.strokeStyle = "#ea580c"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 10); g.stroke();
    g.restore();
    // 4WD tug wheels
    for (const wx of [-38, 12]) {
      g.fillStyle = "#18181b"; g.beginPath(); g.arc(wx, -6.5, 6.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#facc15"; g.beginPath(); g.arc(wx, -6.5, 2.8, 0, Math.PI * 2); g.fill();
    }
    // Pushback force arrow in Step 4
    if (S.pullKN > 110) {
      g.strokeStyle = "#dc2626"; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(-12, -24); g.lineTo(14, -24); g.stroke();
      g.fillStyle = "#dc2626"; g.beginPath(); g.moveTo(18, -24); g.lineTo(11, -28); g.lineTo(11, -20); g.closePath(); g.fill();
    }
    g.restore();
    g.font = "700 " + fs2 + "px system-ui,sans-serif";
    g.fillStyle = S.lift > 0.5 ? "#dc2626" : "#0284c7"; g.textAlign = "right";
    g.fillText(S.lift > 0.5 ? "NOSE LIFTED" : S.clamp > 0.5 ? "CLAMPED" : "STANDBY", x0 + w, H - 5);
  }
  // Col 1: 4 live telemetry bars
  {
    const [a1, b1] = cols[1], x0 = a1 + 6, w = b1 - a1 - 12, yT = small ? 22 : 26;
    const bar = (idx, lbl, frac, col, valTxt) => {
      const y = yT + idx * (small ? 18 : 22);
      g.font = "600 " + fs2 + "px system-ui,sans-serif"; g.fillStyle = "#334155"; g.textAlign = "left";
      g.fillText(lbl, x0, y + 8);
      const bx = x0 + (small ? 36 : 44), bw = Math.max(20, w - (small ? 82 : 98));
      g.fillStyle = "#e2e8f0"; g.fillRect(bx, y, bw, small ? 8 : 10);
      g.fillStyle = col; g.fillRect(bx, y, Math.max(0, Math.min(1, frac)) * bw, small ? 8 : 10);
      g.fillStyle = col; g.textAlign = "right"; g.fillText(valTxt, x0 + w, y + 8);
    };
    bar(0, "Pull", S.pullKN / 300, "#dc2626", Math.round(S.pullKN) + " kN");
    bar(1, "Speed", S.speed / 15, "#16a34a", S.speed.toFixed(1) + " km/h");
    bar(2, "Lift", S.liftCm / 30, "#d97706", Math.round(S.liftCm) + " cm");
    bar(3, "Steer", 0.5 + S.steerDeg / 50, "#7c3aed", (S.steerDeg >= 0 ? "+" : "") + Math.round(S.steerDeg) + "°");
    g.font = "700 " + fs2 + "px system-ui,sans-serif";
    g.fillStyle = S.pinIn > 0.5 ? "#dc2626" : "#16a34a"; g.textAlign = "left";
    g.fillText(S.pinIn > 0.5 ? "Pin IN" : "Pin OUT", x0, H - 5);
    g.fillStyle = S.gateOpen < 0.2 ? "#0284c7" : "#64748b"; g.textAlign = "right";
    g.fillText(S.gateOpen < 0.2 ? "Gate LOCK" : "Gate OPEN", x0 + w, H - 5);
  }
  stagePanel26(g, cols, H, small, st, ["#0284c7", "#dc2626", "#f97316", "#d97706", "#7c3aed", "#16a34a"][st], (ATUG_STAGE[lg] || ATUG_STAGE.en)[st], fs2, fit);
}
paintAircraftTug.cols = [0.42, 0.30, 0.28];
export const makeAircraftTugHud = () => makeHud("aircraftTug", "atug-hud", "✈️", "Hide / show diagram", paintAircraftTug);

// ── v104: Agricultural Farm Tractor (曳引機 — farmTractor) ──
export const FTRAC_T = 36;
export const FTRAC_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const FTRAC_TXT = {
  "zh-TW": { t0: "側面剖視 · 三點懸掛·PTO·耕耘機", t1: "轉速·PTO·懸掛·耕阻·打滑" },
  en: { t0: "3-Pt Hitch, PTO & Tiller", t1: "Engine, PTO & Traction" },
  id: { t0: "Hitch 3-Titik, PTO & Tiller", t1: "Mesin, PTO & Traksi" },
  ja: { t0: "側面図 · 3点リンク・PTO・ロータリー", t1: "回転数・PTO・昇降・牽引・スリップ" },
  fr: { t0: "Attelage, PDF & Fraise", t1: "Moteur, PDF & Traction" },
};
const FTRAC_STAGE = {
  "zh-TW": ["啟動柴油引擎與選檔", "田間行駛·前軸擺動貼地", "三點懸掛降下耕耘機具", "PTO 540 rpm 驅動翻土", "泥地打滑·鎖定後差速鎖", "田頭舉升機具並轉向掉頭"],
  en: ["ENGINE START", "FIELD TRAVEL", "LOWER TILLER", "ROTARY TILLAGE", "DIFF LOCK", "RAISE & TURN"],
  id: ["MULAI MESIN", "JALAN LADANG", "TURUNKAN ALAT", "OLAH TANAH", "KUNCI DIFF", "ANGKAT & BELOK"],
  ja: ["エンジン始動", "圃場走行", "ロータリー降下", "ロータリー耕うん", "デフロック", "上昇・旋回"],
  fr: ["DÉMARRAGE", "EN CHAMP", "ABAISSEMENT", "LABOURAGE", "BLOCAGE DIFF.", "DEMI-TOUR"],
};

export function ftracState(t) {
  const tc = ((t % FTRAC_T) + FTRAC_T) % FTRAC_T;
  const sm = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  let rpm = 850, ptoRpm = 0, hitch = 0.88, draftKN = 0, slipPct = 0;
  let diffLock = 0, axleRoll = 0, steerDeg = 0, tracX = 0, wheelSpd = 0, tillDepth = 0, exhaustFlap = 0.2;
  if (ph === 0) {
    // Engine start & gear selection
    const rev = sm(u / 0.7);
    rpm = 850 + 850 * rev;
    exhaustFlap = 0.25 + 0.55 * rev;
    hitch = 0.88;
    tracX = -0.38;
  } else if (ph === 1) {
    // Drive over uneven ground with front-axle oscillation
    rpm = 1750;
    exhaustFlap = 0.8;
    hitch = 0.86;
    const travel = sm(u);
    tracX = -0.38 + 0.42 * travel;
    wheelSpd = 0.95 * Math.sin(u * Math.PI);
    axleRoll = 0.19 * Math.sin(u * Math.PI * 2);
    draftKN = 4;
    slipPct = 3;
  } else if (ph === 2) {
    // Three-point hitch lowers rotary tiller to soil surface
    rpm = 1650;
    exhaustFlap = 0.75;
    const dn = sm(u / 0.82);
    hitch = 0.86 - 0.76 * dn;
    tillDepth = 0.35 * sm((u - 0.45) / 0.5);
    tracX = 0.04;
    draftKN = 5 + 9 * tillDepth;
    slipPct = 4;
  } else if (ph === 3) {
    // 540 rpm PTO engages rotary tiller & cuts dark tilled furrow
    const ramp = sm(u / 0.32);
    rpm = 1700 + 480 * ramp;
    ptoRpm = 540 * ramp;
    exhaustFlap = 0.95;
    hitch = 0.10;
    tillDepth = 0.65 + 0.35 * ramp;
    tracX = 0.04 + 0.34 * sm(u);
    wheelSpd = 0.78 * ramp;
    draftKN = 14 + 14 * ramp;
    slipPct = 6 + 3 * Math.sin(u * Math.PI);
  } else if (ph === 4) {
    // Slippery mud patch: wheel slip spikes, diff lock engages, traction recovers
    rpm = 2150;
    ptoRpm = 540;
    exhaustFlap = 0.98;
    hitch = 0.10;
    tillDepth = 1.0;
    const lockIn = sm((u - 0.36) / 0.22);
    diffLock = lockIn;
    const slipSpike = Math.sin(Math.min(1, u / 0.5) * Math.PI);
    slipPct = 7 + 23 * slipSpike * (1 - lockIn * 0.85);
    draftKN = 28 + 8 * Math.sin(u * Math.PI);
    tracX = 0.38 + 0.22 * sm((u - 0.15) / 0.85);
    wheelSpd = 0.55 + 0.35 * lockIn;
  } else {
    // Headland raise & sharp turnaround steer
    const liftUp = sm(u / 0.48);
    rpm = 2050 - 550 * liftUp;
    ptoRpm = 540 * (1 - sm(u / 0.35));
    exhaustFlap = 0.85 - 0.3 * liftUp;
    hitch = 0.10 + 0.78 * liftUp;
    tillDepth = 1.0 * (1 - liftUp);
    steerDeg = 28 * sm((u - 0.32) / 0.52);
    tracX = 0.60 - 0.22 * sm((u - 0.35) / 0.65);
    wheelSpd = 0.68 * Math.sin(Math.min(1, Math.max(0, (u - 0.25) / 0.75)) * Math.PI);
    draftKN = 18 * (1 - liftUp);
    slipPct = 4;
  }
  return {
    tc, ph, u, rpm, ptoRpm, hitch, draftKN, slipPct,
    diffLock, axleRoll, steerDeg, tracX, wheelSpd, tillDepth, exhaustFlap,
    beaconPulse: 0.5 + 0.5 * Math.sin(tc * 7.2),
  };
}

function paintFarmTractor(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = FTRAC_TXT[lg] || FTRAC_TXT.en, S = ftracState(tc), st = S.ph;
  g.save();
  g.textBaseline = "alphabetic";
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st >= 1, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);

  // Col 0: Side profile schematic of tractor, 3-point hitch, PTO & rotary tiller
  {
    const [a0, b0] = cols[0], x0 = a0 + 6, w = b0 - a0 - 12, yTop = small ? 20 : 24, yBot = H - 8;
    const gY = yBot - 10;
    // Soil layer + tilled furrow strip
    g.fillStyle = "rgba(180,83,9,0.22)";
    g.fillRect(x0 + 2, gY, w - 4, 8);
    g.strokeStyle = "#92400e"; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x0 + 2, gY); g.lineTo(x0 + w - 2, gY); g.stroke();
    // Mud patch indicator in step 4
    if (st === 4) {
      g.fillStyle = "rgba(37,99,235,0.28)";
      g.fillRect(x0 + w * 0.28, gY, w * 0.34, 6);
    }
    const sc = Math.min(small ? 0.86 : 1.35, (w - 8) / 96, (gY - yTop - 24) / 45); const tx = x0 + (w - 95.5 * sc) / 2 + 38 * sc, ty = gY - 2;

    // Engine hood & stressed chassis
    g.fillStyle = "#16a34a"; g.fillRect(tx - 38 * sc, ty - 26 * sc, 36 * sc, 15 * sc);
    g.fillStyle = "#334155"; g.fillRect(tx - 36 * sc, ty - 13 * sc, 52 * sc, 7.5 * sc);
    // Exhaust stack
    g.fillStyle = "#1e293b"; g.fillRect(tx - 15 * sc, ty - 39 * sc, 3.2 * sc, 14 * sc);
    // ROPS Cab
    g.strokeStyle = "#15803d"; g.lineWidth = 1.8;
    g.strokeRect(tx - 2 * sc, ty - 41 * sc, 23 * sc, 22 * sc);
    g.fillStyle = "rgba(125,211,252,0.35)"; g.fillRect(tx, ty - 39 * sc, 19 * sc, 13 * sc);
    // Front wheel (smaller, oscillates slightly vertically)
    const fy = ty - 8.5 * sc - Math.sin(S.axleRoll * 3) * 2.5;
    g.fillStyle = "#18181b"; g.beginPath(); g.arc(tx - 30 * sc, fy, 8.5 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#eab308"; g.beginPath(); g.arc(tx - 30 * sc, fy, 4.2 * sc, 0, Math.PI * 2); g.fill();
    // Rear big lugged wheel
    g.fillStyle = "#18181b"; g.beginPath(); g.arc(tx + 12 * sc, ty - 14 * sc, 14 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = S.diffLock > 0.5 ? "#dc2626" : "#eab308";
    g.beginPath(); g.arc(tx + 12 * sc, ty - 14 * sc, 7 * sc, 0, Math.PI * 2); g.fill();

    // 3-Point Hitch & Rotary Tiller (lifts with S.hitch)
    const liftPx = S.hitch * 13 * sc;
    const impX = tx + 42 * sc, impY = gY - 8 * sc - liftPx;
    g.strokeStyle = "#475569"; g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(tx + 19 * sc, ty - 22 * sc); g.lineTo(impX - 4 * sc, impY - 11 * sc);
    g.moveTo(tx + 19 * sc, ty - 10 * sc); g.lineTo(impX - 4 * sc, impY - 1 * sc);
    g.stroke();
    // PTO shaft (orange when spinning)
    g.strokeStyle = S.ptoRpm > 50 ? "#f97316" : "#64748b"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(tx + 20 * sc, ty - 14 * sc); g.lineTo(impX, impY - 4 * sc); g.stroke();
    // Tiller hood & spinning L-tines
    g.fillStyle = "#dc2626";
    g.beginPath(); g.arc(impX + 6 * sc, impY, 9.5 * sc, Math.PI, 0);
    g.lineTo(impX + 15.5 * sc, impY + 2); g.lineTo(impX - 3.5 * sc, impY + 2); g.closePath(); g.fill();
    const rAng = S.tc * (S.ptoRpm > 20 ? 12 : 0.2);
    g.strokeStyle = "#1e293b"; g.lineWidth = 1.6;
    for (let k = 0; k < 4; k++) {
      const a = rAng + k * Math.PI * 0.5;
      g.beginPath();
      g.moveTo(impX + 6 * sc, impY + 1);
      g.lineTo(impX + 6 * sc + Math.cos(a) * 7.5 * sc, impY + 1 + Math.sin(a) * 7.5 * sc);
      g.stroke();
    }
    if (S.tillDepth > 0.2) {
      g.fillStyle = "#78350f";
      g.fillRect(impX + 2, gY - 1, Math.max(8, x0 + w - impX - 6), 5);
    }
    fit("Hitch " + Math.round(S.hitch * 100) + "%", x0 + 2, yTop + 10, (w - 8) * 0.48, fs2, true, "left", C.dark ? "#86efac" : "#15803d");
    fit("PTO " + Math.round(S.ptoRpm), x0 + w - 2, yTop + 10, (w - 8) * 0.46, fs2, true, "right", S.ptoRpm > 50 ? (C.dark ? "#fdba74" : "#ea580c") : C.mute);
  }

  // Col 1: Engine RPM, PTO, Hitch, Draft Force, Wheel Slip bars
  {
    const [a1, b1] = cols[1], x0 = a1 + 5, w = b1 - a1 - 10, yTop = small ? 20 : 24;
    const rowH = Math.max(12, Math.min(24, (H - yTop - 25) / 5));
    g.font = "600 " + fs2 + "px system-ui,sans-serif";
    const labelW = Math.max(...["RPM", "PTO", "Hitch", "Draft", "Slip"].map(t => g.measureText(t).width));
    const valueW = Math.max(...["2400", "100%", "36kN", "88%"].map(t => g.measureText(t).width));
    const bar = (row, lbl, frac, col, valTxt) => {
      const y = yTop + 4 + row * rowH;
      g.font = "600 " + fs2 + "px system-ui,sans-serif";
      g.fillStyle = C.ink; g.textAlign = "left";
      g.fillText(lbl, x0, y + 7);
      const bx = x0 + labelW + 3, right = x0 + w - valueW - 3, bw = Math.max(2, right - bx);
      const bh = small ? 6.5 : 8;
      g.fillStyle = C.dark ? "rgba(148,163,184,0.3)" : "#e2e8f0"; g.fillRect(bx, y, bw, bh);
      g.fillStyle = col; g.fillRect(bx, y, Math.max(0, Math.min(1, frac)) * bw, bh);
      g.fillStyle = C.dark ? C.ink : col; g.textAlign = "right"; g.fillText(valTxt, x0 + w, y + 7);
    };
    bar(0, "RPM", S.rpm / 2400, "#16a34a", Math.round(S.rpm) + "");
    bar(1, "PTO", S.ptoRpm / 540, "#ea580c", Math.round(S.ptoRpm) + "");
    bar(2, "Hitch", S.hitch, "#0284c7", Math.round(S.hitch * 100) + "%");
    bar(3, "Draft", S.draftKN / 40, "#7c3aed", Math.round(S.draftKN) + (small ? "kN" : " kN"));
    bar(4, "Slip", S.slipPct / 35, S.slipPct > 15 ? "#dc2626" : "#d97706", Math.round(S.slipPct) + "%");
    const lock = S.diffLock > 0.5 ? (small ? "LOCKED" : "Diff LOCK") : (small ? "OPEN" : "Diff OPEN");
    fit(lock, x0, H - 8, w * 0.52, fs2, true, "left", S.diffLock > 0.5 ? "#dc2626" : C.mute);
    fit(S.ptoRpm > 50 ? "PTO ON" : "PTO OFF", x0 + w, H - 8, w * 0.45, fs2, true, "right", S.ptoRpm > 50 ? "#ea580c" : C.mute);
  }
  stagePanel26(g, cols, H, small, st, ["#16a34a", "#0284c7", "#d97706", "#ea580c", "#dc2626", "#7c3aed"][st], (FTRAC_STAGE[lg] || FTRAC_STAGE.en)[st], fs2, fit);
  g.restore();
}
paintFarmTractor.cols = [0.34, 0.37, 0.29];
export const makeFarmTractorHud = () => makeHud("farmTractor", "ftrac-hud", "🚜", "Hide / show diagram", paintFarmTractor);


// ── v105: Refrigerated Truck (冷凍冷藏車 — reeferTruck) ──
export const REEFER_T = 36;
export const REEFER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const REEFER_TXT = {
  "zh-TW": { t0: "冷凍循環與廂內氣流", t1: "廂溫·高壓·低壓·風量" },
  en: { t0: "Cycle & Box Airflow", t1: "Box Temp, Pressure & Flow" },
  id: { t0: "Siklus & Aliran Udara", t1: "Suhu, Tekanan & Aliran" },
  ja: { t0: "冷凍サイクル・庫内気流", t1: "庫内温度・圧力・風量" },
  fr: { t0: "Cycle & Flux d'air", t1: "Temp., Pression & Débit" },
};
const REEFER_STAGE = {
  "zh-TW": ["壓縮冷媒升壓", "冷凝器散熱液化", "膨脹閥降壓節流", "蒸發器吸熱降溫", "導風槽與地板循環", "開門門簾保冷"],
  en: ["COMPRESS GAS", "CONDENSE HEAT", "TXV EXPAND", "EVAPORATE", "AIRFLOW LOOP", "DOOR CURTAIN"],
  id: ["KOMPRESI GAS", "KONDENSASI", "EKSPANSI TXV", "EVAPORASI", "SIRKULASI", "TIRAI PINTU"],
  ja: ["冷媒圧縮", "凝縮放熱", "膨張弁減圧", "蒸発吸熱", "庫内循環", "カーテン保冷"],
  fr: ["COMPRESSION", "CONDENSATION", "DÉTENTE TXV", "ÉVAPORATION", "CIRCULATION", "RIDEAU FROID"],
};

export function reeferState(t) {
  const tc = ((t % REEFER_T) + REEFER_T) % REEFER_T;
  const sm = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  let compRpm = 1450, condFan = 0.65, evapFan = 0.70;
  let highBar = 14.5, lowBar = 1.6, boxTemp = -18.0, txvOpen = 0.55;
  let doorOpen = 0, curtainSway = 0, airflow = 0.72, heatReject = 0.55;

  if (ph === 0) {
    const r = sm(u / 0.7);
    compRpm = 900 + 1300 * r;
    highBar = 10.5 + 6.5 * r;
    lowBar = 2.1 - 0.5 * r;
    boxTemp = -15.2 - 0.6 * r;
    condFan = 0.45 + 0.35 * r;
    evapFan = 0.55;
    txvOpen = 0.45;
    airflow = 0.50;
    heatReject = 0.40 + 0.25 * r;
  } else if (ph === 1) {
    const r = sm(u / 0.6);
    compRpm = 2200;
    highBar = 17.0 - 0.8 * r;
    lowBar = 1.6;
    boxTemp = -15.8 - 0.6 * r;
    condFan = 0.80 + 0.20 * r;
    evapFan = 0.65;
    txvOpen = 0.55;
    airflow = 0.60;
    heatReject = 0.75 + 0.25 * Math.sin(u * Math.PI);
  } else if (ph === 2) {
    const r = sm(u / 0.65);
    compRpm = 2100;
    highBar = 16.2;
    lowBar = 1.6 - 0.45 * r;
    boxTemp = -16.4 - 0.7 * r;
    condFan = 0.88;
    evapFan = 0.78;
    txvOpen = 0.50 + 0.38 * r;
    airflow = 0.72;
    heatReject = 0.78;
  } else if (ph === 3) {
    const r = sm(u / 0.75);
    compRpm = 2050;
    highBar = 15.8;
    lowBar = 1.15;
    boxTemp = -17.1 - 0.9 * r;
    condFan = 0.85;
    evapFan = 0.92;
    txvOpen = 0.82;
    airflow = 0.88;
    heatReject = 0.72;
  } else if (ph === 4) {
    compRpm = 1850;
    highBar = 14.8;
    lowBar = 1.25;
    boxTemp = -18.0 - 0.2 * Math.sin(u * Math.PI);
    condFan = 0.75;
    evapFan = 1.0;
    txvOpen = 0.68;
    airflow = 1.0;
    heatReject = 0.62;
  } else {
    const op = sm(u / 0.35) * (1 - sm((u - 0.74) / 0.24));
    doorOpen = op;
    curtainSway = op * Math.sin(tc * 5.2);
    compRpm = 2250;
    highBar = 16.4;
    lowBar = 1.45 + 0.25 * op;
    boxTemp = -18.0 + 2.1 * op;
    condFan = 0.95;
    evapFan = 0.95;
    txvOpen = 0.88;
    airflow = 0.92;
    heatReject = 0.85;
  }
  return {
    tc, ph, u, compRpm, condFan, evapFan, highBar, lowBar, boxTemp,
    txvOpen, doorOpen, curtainSway, airflow, heatReject,
  };
}

function paintReeferTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = REEFER_TXT[lg] || REEFER_TXT.en, S = reeferState(tc), st = S.ph;
  g.save();
  g.textBaseline = "alphabetic";
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st >= 1, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);

  // Col 0: Side cutaway schematic of reefer truck, refrigeration loop & cold airflow
  {
    const [a0, b0] = cols[0], x0 = a0 + 6, w = b0 - a0 - 12, yTop = small ? 20 : 24, yBot = H - 8;
    const gY = yBot - 8;
    const sc = Math.min(small ? 0.84 : 1.32, (w - 6) / 106, (gY - yTop - 22) / 48);
    const bx = x0 + (w - 104 * sc) / 2, by = gY - 2;

    // Road line
    g.strokeStyle = C.mute; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x0 + 2, gY); g.lineTo(x0 + w - 2, gY); g.stroke();

    // Cab & chassis
    g.fillStyle = "#e2e8f0"; g.strokeStyle = "#475569"; g.lineWidth = 1.1;
    g.fillRect(bx + 2 * sc, by - 25 * sc, 21 * sc, 18 * sc);
    g.strokeRect(bx + 2 * sc, by - 25 * sc, 21 * sc, 18 * sc);
    g.fillStyle = "#38bdf8"; g.fillRect(bx + 3.5 * sc, by - 23 * sc, 9 * sc, 8 * sc);
    g.fillStyle = "#334155"; g.fillRect(bx + 4 * sc, by - 8 * sc, 94 * sc, 3.5 * sc);

    // Nose-mount reefer unit
    g.fillStyle = st <= 1 ? "#fef2f2" : "#f1f5f9";
    g.strokeStyle = st <= 1 ? "#dc2626" : "#64748b"; g.lineWidth = 1.2;
    g.fillRect(bx + 15 * sc, by - 42 * sc, 11 * sc, 16 * sc);
    g.strokeRect(bx + 15 * sc, by - 42 * sc, 11 * sc, 16 * sc);
    // Condenser heat arrows in steps 1-2
    if (st === 1 || st === 0) {
      g.strokeStyle = "#ef4444"; g.lineWidth = 1.3;
      const off = ((tc * 10) % 6) * sc * 0.4;
      for (let k = 0; k < 2; k++) {
        const ax = bx + 11 * sc - off, ay = by - (38 - k * 5) * sc;
        g.beginPath(); g.moveTo(ax + 4 * sc, ay); g.lineTo(ax, ay); g.stroke();
      }
    }

    // Insulated box body (cutaway)
    g.fillStyle = "rgba(186,230,253,0.22)";
    g.strokeStyle = "#0284c7"; g.lineWidth = 1.6;
    g.fillRect(bx + 26 * sc, by - 43 * sc, 72 * sc, 35 * sc);
    g.strokeRect(bx + 26 * sc, by - 43 * sc, 72 * sc, 35 * sc);

    // Evaporator inside front-top
    g.fillStyle = st === 3 ? "#06b6d4" : "#0284c7";
    g.fillRect(bx + 28 * sc, by - 40.5 * sc, 13 * sc, 7 * sc);

    // Ceiling air chute & T-rail floor
    g.fillStyle = "#38bdf8"; g.fillRect(bx + 41 * sc, by - 40.5 * sc, 52 * sc, 2.5 * sc);
    g.fillStyle = "#64748b"; g.fillRect(bx + 28 * sc, by - 10.5 * sc, 68 * sc, 2.2 * sc);

    // Cargo pallets
    g.fillStyle = "#d97706";
    for (let i = 0; i < 3; i++) g.fillRect(bx + (36 + i * 19) * sc, by - 27 * sc, 14 * sc, 15.5 * sc);

    // Animated cold airflow loop arrows
    g.strokeStyle = "#0ea5e9"; g.lineWidth = 1.4;
    const phase = (tc * 18) % 18;
    for (let i = 0; i < 3; i++) {
      const lx = bx + 42 * sc + ((i * 18 + phase) % 50) * sc;
      g.beginPath(); g.moveTo(lx, by - 36 * sc); g.lineTo(lx + 5 * sc, by - 36 * sc); g.stroke();
      const rx = bx + 92 * sc - ((i * 18 + phase) % 58) * sc;
      g.beginPath(); g.moveTo(rx, by - 12 * sc); g.lineTo(rx - 5 * sc, by - 12 * sc); g.stroke();
    }

    // Rear door & PVC strip curtain
    if (S.doorOpen > 0.05) {
      g.strokeStyle = "#06b6d4"; g.lineWidth = 1.6;
      const sw = S.curtainSway * 3 * sc;
      g.beginPath(); g.moveTo(bx + 97 * sc, by - 40 * sc); g.lineTo(bx + 97 * sc + sw, by - 11 * sc); g.stroke();
      g.strokeStyle = "#f97316"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(bx + 98 * sc, by - 42 * sc); g.lineTo(bx + 98 * sc + 6 * sc * S.doorOpen, by - 10 * sc); g.stroke();
    }

    // Wheels
    for (const wx of [14, 78, 88]) {
      g.fillStyle = "#18181b"; g.beginPath(); g.arc(bx + wx * sc, by - 4.5 * sc, 4.8 * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(bx + wx * sc, by - 4.5 * sc, 2.1 * sc, 0, Math.PI * 2); g.fill();
    }

    fit("Box " + S.boxTemp.toFixed(1) + "°C", x0 + 2, yTop + 10, (w - 8) * 0.50, fs2, true, "left", C.dark ? "#7dd3fc" : "#0284c7");
    fit(S.doorOpen > 0.1 ? "CURTAIN" : "SEALED", x0 + w - 2, yTop + 10, (w - 8) * 0.46, fs2, true, "right", S.doorOpen > 0.1 ? "#ea580c" : (C.dark ? "#86efac" : "#15803d"));
  }

  // Col 1: Box temp, High/Low refrigerant pressure, TXV & Airflow bars
  {
    const [a1, b1] = cols[1], x0 = a1 + 5, w = b1 - a1 - 10, yTop = small ? 20 : 24;
    const rowH = Math.max(12, Math.min(24, (H - yTop - 25) / 5));
    g.font = "600 " + fs2 + "px system-ui,sans-serif";
    const labelW = Math.max(...["Temp", "Hi-P", "Lo-P", "TXV", "Flow"].map((t) => g.measureText(t).width));
    const valueW = Math.max(...["-18.0°C", "17.0b", "100%"].map((t) => g.measureText(t).width));
    const bar = (row, lbl, frac, col, valTxt) => {
      const y = yTop + 4 + row * rowH;
      g.font = "600 " + fs2 + "px system-ui,sans-serif";
      g.fillStyle = C.ink; g.textAlign = "left";
      g.fillText(lbl, x0, y + 7);
      const bx = x0 + labelW + 3, right = x0 + w - valueW - 3, bw = Math.max(2, right - bx);
      const bh = small ? 6.5 : 8;
      g.fillStyle = C.dark ? "rgba(148,163,184,0.3)" : "#e2e8f0"; g.fillRect(bx, y, bw, bh);
      g.fillStyle = col; g.fillRect(bx, y, Math.max(0, Math.min(1, frac)) * bw, bh);
      g.fillStyle = C.dark ? C.ink : col; g.textAlign = "right"; g.fillText(valTxt, x0 + w, y + 7);
    };
    const coldFrac = Math.max(0, Math.min(1, (-S.boxTemp) / 22));
    bar(0, "Temp", coldFrac, "#0284c7", S.boxTemp.toFixed(1) + "°C");
    bar(1, "Hi-P", S.highBar / 20, "#dc2626", S.highBar.toFixed(1) + "b");
    bar(2, "Lo-P", S.lowBar / 4, "#06b6d4", S.lowBar.toFixed(1) + "b");
    bar(3, "TXV", S.txvOpen, "#d97706", Math.round(S.txvOpen * 100) + "%");
    bar(4, "Flow", S.airflow, "#16a34a", Math.round(S.airflow * 100) + "%");
    fit("RPM " + Math.round(S.compRpm), x0, H - 8, w * 0.50, fs2, true, "left", C.mute);
    fit(S.doorOpen > 0.1 ? "DOOR OPEN" : "DOOR SHUT", x0 + w, H - 8, w * 0.48, fs2, true, "right", S.doorOpen > 0.1 ? "#ea580c" : "#0284c7");
  }
  stagePanel26(g, cols, H, small, st, ["#dc2626", "#ea580c", "#d97706", "#06b6d4", "#0284c7", "#7c3aed"][st], (REEFER_STAGE[lg] || REEFER_STAGE.en)[st], fs2, fit);
  g.restore();
}
paintReeferTruck.cols = [0.35, 0.36, 0.29];
export const makeReeferTruckHud = () => makeHud("reeferTruck", "reefer-hud", "❄️", "Hide / show diagram", paintReeferTruck);


// ── v106: Wing-Body Truck (翼開式貨車 — wingBodyTruck) ──
export const WING_T = 36;
export const WING_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const WING_TXT = {
  "zh-TW": { t0: "後視剖面 · 歐翼舉升與側門", t1: "油壓·開翼角·側門·鎖定" },
  en: { t0: "Rear Profile · Wings & Gates", t1: "Pressure, Angle & Gates" },
  id: { t0: "Profil · Sayap & Pintu Samping", t1: "Tekanan, Sudut & Pintu" },
  ja: { t0: "背面図 · ウイング開閉・あおり", t1: "油圧・開度・あおり・施錠" },
  fr: { t0: "Vue arrière · Ailes & Ridelles", t1: "Pression, Angle & Ridelles" },
};
const WING_STAGE = {
  "zh-TW": ["解除歐翼鎖鉤", "液壓動力站加壓", "油缸舉起雙側歐翼", "放下側欄板", "堆高機側向裝載", "關閉並鎖定防雨"],
  en: ["UNLATCH WINGS", "PUMP PRESSURE", "LIFT WINGS", "DROP GATES", "SIDE-LOAD", "CLOSE & LOCK"],
  id: ["BUKA KUNCI", "POMPA TEKANAN", "ANGKAT SAYAP", "TURUN PINTU", "MUAT PALET", "TUTUP & KUNCI"],
  ja: ["ロック解除", "油圧ポンプ昇圧", "ウイング上昇", "あおり開放", "横積み荷役", "閉鎖・ロック"],
  fr: ["DÉVERROUILLER", "MISE EN PRESSION", "LEVAGE AILES", "RIDELLES BAS", "CHARGEMENT", "FERMER & VERROU"],
};

export function wingState(t) {
  const tc = ((t % WING_T) + WING_T) % WING_T;
  const sm = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
  const ph = Math.min(5, Math.floor(tc / 6));
  const u = (tc - ph * 6) / 6;
  let unlocked = 0, pumpOn = 0, bar = 0, wingOpen = 0, gateDrop = 0, stayLock = 0, palletIn = 0, forkIn = 0;

  if (ph === 0) {
    unlocked = sm(u / 0.72);
    bar = 12 * unlocked;
  } else if (ph === 1) {
    unlocked = 1;
    pumpOn = sm(u / 0.35);
    bar = 12 + 168 * sm(u / 0.85);
  } else if (ph === 2) {
    unlocked = 1;
    pumpOn = 1 - 0.3 * sm((u - 0.75) / 0.25);
    wingOpen = sm(u / 0.84);
    bar = 180 - 20 * wingOpen;
    stayLock = sm((u - 0.72) / 0.24);
  } else if (ph === 3) {
    unlocked = 1;
    wingOpen = 1;
    stayLock = 1;
    bar = 155;
    gateDrop = sm(u / 0.78);
  } else if (ph === 4) {
    unlocked = 1;
    wingOpen = 1;
    stayLock = 1;
    gateDrop = 1;
    bar = 150;
    const goIn = sm(u / 0.48);
    const goOut = sm((u - 0.60) / 0.35);
    palletIn = goIn;
    forkIn = goIn * (1 - goOut);
  } else {
    palletIn = 1;
    const gUp = sm(u / 0.28);
    const wDn = sm((u - 0.26) / 0.48);
    const lk = sm((u - 0.76) / 0.20);
    gateDrop = 1 - gUp;
    wingOpen = 1 - wDn;
    stayLock = 1 - sm((u - 0.20) / 0.14);
    unlocked = 1 - lk;
    pumpOn = wDn > 0.02 && wDn < 0.98 ? 0.65 : 0;
    bar = 145 * (1 - wDn);
  }
  return {
    tc, ph, u, unlocked, pumpOn, bar, wingOpen, gateDrop, stayLock, palletIn, forkIn,
    wingDeg: wingOpen * 82,
    gateDeg: gateDrop * 150,
  };
}

function paintWingBodyTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const T = WING_TXT[lg] || WING_TXT.en, S = wingState(tc), st = S.ph;
  g.save();
  g.textBaseline = "alphabetic";
  const fs = small ? 9.5 : 11, fs2 = small ? 8.5 : 10;
  frame(0, st >= 1, T.t0, fs);
  frame(1, st >= 1, T.t1, fs);
  frame(2, false, lg === "zh-TW" ? "運作階段" : lg === "id" ? "Tahap Aktif" : lg === "ja" ? "動作段階" : lg === "fr" ? "Étape active" : "Active Stage", fs);

  // Col 0: Rear cross-section showing center roof ridge spine, gull-wings, cylinders & drop gates
  {
    const [a0, b0] = cols[0], x0 = a0 + 6, w = b0 - a0 - 12, yTop = small ? 20 : 24, yBot = H - 8;
    const gY = yBot - 8;
    const sc = Math.min(small ? 0.76 : 1.08, (w - 8) / 118, (gY - yTop - 22) / 62);
    const cx = x0 + w * 0.5, by = gY - 2;

    // Ground line
    g.strokeStyle = C.mute; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x0 + 2, gY); g.lineTo(x0 + w - 2, gY); g.stroke();

    // Rear dual tires & chassis deck
    for (const sx of [-1, 1]) {
      g.fillStyle = "#18181b";
      g.fillRect(cx + sx * 19 * sc - 4.5 * sc, by - 12 * sc, 9 * sc, 12 * sc);
    }
    g.fillStyle = "#334155"; g.fillRect(cx - 24 * sc, by - 15 * sc, 48 * sc, 4 * sc);
    // Cargo deck
    const deckY = by - 16 * sc;
    g.fillStyle = "#64748b"; g.fillRect(cx - 26 * sc, deckY - 2 * sc, 52 * sc, 3 * sc);

    // Center roof ridge spine post
    const ridgeY = deckY - 38 * sc;
    g.strokeStyle = "#475569"; g.lineWidth = 2.0;
    g.beginPath(); g.moveTo(cx, deckY - 2 * sc); g.lineTo(cx, ridgeY); g.stroke();
    g.fillStyle = "#0284c7"; g.beginPath(); g.arc(cx, ridgeY, 3 * sc, 0, Math.PI * 2); g.fill();

    // Cargo pallet inside
    if (S.palletIn > 0.05) {
      const px = cx + (1 - S.palletIn) * 32 * sc;
      g.fillStyle = "#d97706"; g.fillRect(px - 10 * sc, deckY - 17 * sc, 20 * sc, 15 * sc);
    }

    // Left & Right Gull-Wings pivoting around (cx, ridgeY)
    const ang = (S.wingDeg * Math.PI) / 180;
    for (const s of [-1, 1]) {
      g.save();
      g.translate(cx, ridgeY);
      g.rotate(-s * ang);
      g.strokeStyle = "#0284c7"; g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(s * 25 * sc, 0);
      g.lineTo(s * 25 * sc, 24 * sc);
      g.stroke();
      g.restore();

      // Hydraulic cylinder from lower center to wing roof midpoint
      const wx = cx + s * Math.cos(ang) * 15 * sc;
      const wy = ridgeY - Math.sin(ang) * 15 * sc;
      g.strokeStyle = S.bar > 80 ? "#f97316" : "#64748b"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(cx + s * 4 * sc, deckY - 14 * sc); g.lineTo(wx, wy); g.stroke();

      // Drop-down lower side gate pivoting at (cx + s*25*sc, deckY)
      const gAng = (S.gateDeg * Math.PI) / 180;
      g.save();
      g.translate(cx + s * 25 * sc, deckY - 1 * sc);
      g.rotate(s * gAng);
      g.strokeStyle = "#ea580c"; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -13 * sc); g.stroke();
      g.restore();
    }

    fit("Wing " + Math.round(S.wingDeg) + "°", x0 + 2, yTop + 10, (w - 8) * 0.48, fs2, true, "left", C.dark ? "#7dd3fc" : "#0284c7");
    fit(S.unlocked > 0.5 ? "OPEN" : "LOCKED", x0 + w - 2, yTop + 10, (w - 8) * 0.46, fs2, true, "right", S.unlocked > 0.5 ? "#16a34a" : "#dc2626");
  }

  // Col 1: Hydraulic Pressure, Wing Angle, Side Gate, Safety Stay, Pallet Load bars
  {
    const [a1, b1] = cols[1], x0 = a1 + 5, w = b1 - a1 - 10, yTop = small ? 20 : 24;
    const rowH = Math.max(12, Math.min(24, (H - yTop - 25) / 5));
    g.font = "600 " + fs2 + "px system-ui,sans-serif";
    const labelW = Math.max(...["Hyd", "Wing", "Gate", "Stay", "Load"].map((t) => g.measureText(t).width));
    const valueW = Math.max(...["180b", "150°", "100%"].map((t) => g.measureText(t).width));
    const bar = (row, lbl, frac, col, valTxt) => {
      const y = yTop + 4 + row * rowH;
      g.font = "600 " + fs2 + "px system-ui,sans-serif";
      g.fillStyle = C.ink; g.textAlign = "left";
      g.fillText(lbl, x0, y + 7);
      const bx = x0 + labelW + 3, right = x0 + w - valueW - 3, bw = Math.max(2, right - bx);
      const bh = small ? 6.5 : 8;
      g.fillStyle = C.dark ? "rgba(148,163,184,0.3)" : "#e2e8f0"; g.fillRect(bx, y, bw, bh);
      g.fillStyle = col; g.fillRect(bx, y, Math.max(0, Math.min(1, frac)) * bw, bh);
      g.fillStyle = C.dark ? C.ink : col; g.textAlign = "right"; g.fillText(valTxt, x0 + w, y + 7);
    };
    bar(0, "Hyd", S.bar / 200, "#ea580c", Math.round(S.bar) + "b");
    bar(1, "Wing", S.wingOpen, "#0284c7", Math.round(S.wingDeg) + "°");
    bar(2, "Gate", S.gateDrop, "#d97706", Math.round(S.gateDeg) + "°");
    bar(3, "Stay", S.stayLock, "#16a34a", Math.round(S.stayLock * 100) + "%");
    bar(4, "Load", S.palletIn, "#7c3aed", Math.round(S.palletIn * 100) + "%");
    fit(S.pumpOn > 0.1 ? "PUMP ON" : "PUMP OFF", x0, H - 8, w * 0.50, fs2, true, "left", S.pumpOn > 0.1 ? "#ea580c" : C.mute);
    fit(S.unlocked > 0.5 ? "UNLATCHED" : "LATCHED", x0 + w, H - 8, w * 0.48, fs2, true, "right", S.unlocked > 0.5 ? "#16a34a" : "#dc2626");
  }
  stagePanel26(g, cols, H, small, st, ["#d97706", "#ea580c", "#0284c7", "#f97316", "#7c3aed", "#16a34a"][st], (WING_STAGE[lg] || WING_STAGE.en)[st], fs2, fit);
  g.restore();
}
paintWingBodyTruck.cols = [0.35, 0.36, 0.29];
export const makeWingBodyTruckHud = () => makeHud("wingBodyTruck", "wing-hud", "🪽", "Hide / show diagram", paintWingBodyTruck);


// ═══ CONTAINER TRUCK (SEMI-TRACTOR + 40 FT ISO CONTAINER CHASSIS) ═══
export const CONT_T = 36;
export const CONT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function contState(t) {
  const p = ((t % CONT_T) + CONT_T) % CONT_T;
  const sm = (u) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
  let ph = 0, reverseP = 0, jawLock = 0, linesConn = 0, airBar = 0, gearUp = 0, twistDeg = 0, brakeRel = 0, speedKmh = 0;
  if (p < 6) {
    ph = 0;
    reverseP = sm(p / 5.4);
  } else if (p < 12) {
    ph = 1;
    reverseP = 1;
    jawLock = sm((p - 6.6) / 3.8);
  } else if (p < 18) {
    ph = 2;
    reverseP = 1; jawLock = 1;
    linesConn = sm((p - 12.4) / 3.6);
    airBar = 8.5 * sm((p - 13.8) / 3.6);
  } else if (p < 24) {
    ph = 3;
    reverseP = 1; jawLock = 1; linesConn = 1; airBar = 8.5;
    gearUp = sm((p - 18.4) / 4.8);
  } else if (p < 30) {
    ph = 4;
    reverseP = 1; jawLock = 1; linesConn = 1; airBar = 8.5; gearUp = 1;
    twistDeg = 90 * sm((p - 24.4) / 4.4);
  } else {
    ph = 5;
    reverseP = 1; jawLock = 1; linesConn = 1; airBar = 8.5; gearUp = 1; twistDeg = 90;
    brakeRel = sm((p - 30.2) / 1.4);
    speedKmh = 65 * sm((p - 31.0) / 3.8);
  }
  return { ph, reverseP, jawLock, linesConn, airBar, gearUp, twistDeg, brakeRel, speedKmh, p };
}

function paintContainerTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const S = contState(tc), st = S.ph;
  const T = {
    en: { h: ["Coupling & Twist-Lock", "Air, Locks & Gear", "Active Stage"],
      lbl: ["Air", "Jaw", "Gear", "Twist", "Speed"],
      st: ["REVERSE", "JAW LOCK", "AIR LINES", "CRANK GEAR", "TWIST-LOCK", "DRIVE AWAY"],
      coupled: "COUPLED", open: "OPEN", free: "BRAKES FREE", set: "BRAKES SET" },
    "zh-TW": { h: ["第五輪與旋轉鎖", "氣壓、鎖定與腳架", "動作階段"],
      lbl: ["氣壓", "鎖爪", "腳架", "旋鎖", "車速"],
      st: ["倒車入位", "鎖爪扣合", "接通氣電", "搖起腳架", "旋轉鎖固", "釋煞出發"],
      coupled: "已聯結", open: "未聯結", free: "煞車釋放", set: "駐車煞車" },
    id: { h: ["Kopling & Twist-Lock", "Udara, Kunci & Kaki", "Tahap Aktif"],
      lbl: ["Udara", "Rahang", "Kaki", "Putar", "Laju"],
      st: ["MUNDUR", "KUNCI", "SELANG", "NAIK KAKI", "TWIST-LOCK", "MELAJU"],
      coupled: "TERKOPEL", open: "TERBUKA", free: "REM BEBAS", set: "REM AKTIF" },
    ja: { h: ["カプラ・ツイストロック", "空気圧・ロック・脚", "動作段階"],
      lbl: ["気圧", "ロック", "脚収納", "旋回鎖", "車速"],
      st: ["後退連結", "ロック締結", "配管接続", "脚巻上げ", "旋回ロック", "発進走行"],
      coupled: "連結済", open: "未連結", free: "ブレーキ解除", set: "駐車ブレーキ" },
    fr: { h: ["Sellette & Verrous", "Air, Verrous & Béquilles", "Étape active"],
      lbl: ["Air", "Mâch.", "Béquil.", "Verrou", "Vit."],
      st: ["RECUL", "VERROU", "FLEXIBLES", "BÉQUILLES", "TWIST-LOCK", "DÉPART"],
      coupled: "ATTELÉ", open: "OUVERT", free: "FREINS LIBRES", set: "FREINS SERRÉS" },
  }[lg] || {
    h: ["Coupling & Twist-Lock", "Air, Locks & Gear", "Active Stage"],
    lbl: ["Air", "Jaw", "Gear", "Twist", "Speed"],
    st: ["REVERSE", "JAW LOCK", "AIR LINES", "CRANK GEAR", "TWIST-LOCK", "DRIVE AWAY"],
    coupled: "COUPLED", open: "OPEN", free: "BRAKES FREE", set: "BRAKES SET"
  };

  g.save();
  g.textBaseline = "alphabetic";
  const fs = small ? 9.5 : 11, fs2 = small ? 8.2 : 9.6;
  const accent = ["#0284c7", "#d97706", "#2563eb", "#ea580c", "#7c3aed", "#16a34a"][st];
  frame(0, st >= 1, T.h[0], fs);
  frame(1, st >= 1, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Side Schematic of Fifth Wheel + Kingpin + Landing Gear + ISO Container
  {
    const [a, b] = cols[0], w = b - a, gy = H - 14;
    g.strokeStyle = C.mute; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(a + 8, gy); g.lineTo(b - 8, gy); g.stroke();

    const tx = a + w * 0.42, tw = w * 0.50, trY = gy - 20;
    g.fillStyle = "#1d4ed8"; g.fillRect(tx + 2, trY - 26, tw - 4, 24);
    g.fillStyle = "#334155"; g.fillRect(tx, trY - 2, tw, 4);
    g.fillStyle = S.jawLock > 0.5 ? "#16a34a" : "#f59e0b"; g.fillRect(tx + 5, trY + 2, 4, 7);
    const legH = 17 * (1 - S.gearUp * 0.65);
    g.strokeStyle = "#ea580c"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(tx + tw * 0.28, trY + 2); g.lineTo(tx + tw * 0.28, trY + 2 + legH); g.stroke();
    g.fillStyle = "#1e293b";
    g.beginPath(); g.arc(tx + tw * 0.72, gy - 5, 4.5, 0, Math.PI * 2); g.arc(tx + tw * 0.86, gy - 5, 4.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = S.twistDeg > 45 ? "#16a34a" : "#dc2626";
    g.fillRect(tx + 2, trY - 4, 4, 4); g.fillRect(tx + tw - 6, trY - 4, 4, 4);

    const dx = (1 - S.reverseP) * (w * 0.22);
    const cx0 = tx - w * 0.28 - dx;
    g.fillStyle = "#0284c7"; g.fillRect(cx0, trY - 18, w * 0.20, 20);
    g.fillStyle = "#475569"; g.fillRect(cx0 + w * 0.16, trY + 4, w * 0.22, 4);
    g.fillStyle = S.jawLock > 0.5 ? "#16a34a" : "#d97706"; g.fillRect(cx0 + w * 0.26, trY + 1, 10, 4);
    g.fillStyle = "#1e293b";
    g.beginPath(); g.arc(cx0 + 6, gy - 5, 4.5, 0, Math.PI * 2); g.arc(cx0 + w * 0.26, gy - 5, 4.5, 0, Math.PI * 2); g.arc(cx0 + w * 0.34, gy - 5, 4.5, 0, Math.PI * 2); g.fill();
    if (S.linesConn > 0.2) {
      g.strokeStyle = "#ef4444"; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(cx0 + w * 0.20, trY - 8); g.lineTo(tx, trY - 6); g.stroke();
    }
    fit("Twist " + Math.round(S.twistDeg) + "°", a + 6, small ? 28 : 32, w * 0.52, fs2, true, "left", S.twistDeg > 45 ? "#16a34a" : "#0284c7");
    fit(S.jawLock > 0.5 ? T.coupled : T.open, b - 6, small ? 28 : 32, w * 0.44, fs2, true, "right", S.jawLock > 0.5 ? "#16a34a" : C.mute);
  }

  // Col 1: 5 Telemetry Bars
  {
    const [a, b] = cols[1], x0 = a + 7, w = b - a - 14;
    const rows = [
      [T.lbl[0], S.airBar / 8.5, S.airBar.toFixed(1) + "b", "#2563eb"],
      [T.lbl[1], S.jawLock, Math.round(S.jawLock * 100) + "%", "#d97706"],
      [T.lbl[2], S.gearUp, Math.round(S.gearUp * 100) + "%", "#ea580c"],
      [T.lbl[3], S.twistDeg / 90, Math.round(S.twistDeg) + "°", "#7c3aed"],
      [T.lbl[4], S.speedKmh / 65, Math.round(S.speedKmh) + "k", "#16a34a"],
    ];
    const topY = small ? 26 : 30, stepY = (H - topY - 18) / 5;
    rows.forEach(([nm, frac, val, col], idx) => {
      const ry = topY + idx * stepY;
      fit(nm, x0, ry + 5, 34, fs2 - 0.5, false, "left", C.mute);
      const bx = x0 + 36, bw = Math.max(24, w - 70);
      g.fillStyle = "rgba(100,116,139,0.18)";
      g.fillRect(bx, ry, bw, 5.5);
      g.fillStyle = col;
      g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5.5);
      fit(val, x0 + w, ry + 5, 32, fs2 - 0.5, true, "right", col);
    });
    fit(S.brakeRel > 0.5 ? T.free : T.set, x0, H - 7, w * 0.52, fs2 - 0.5, true, "left", S.brakeRel > 0.5 ? "#16a34a" : "#dc2626");
    fit(S.jawLock > 0.5 ? T.coupled : T.open, x0 + w, H - 7, w * 0.46, fs2 - 0.5, true, "right", S.jawLock > 0.5 ? "#16a34a" : C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}

paintContainerTruck.cols = [0.36, 0.38, 0.26];
export const makeContainerTruckHud = () => makeHud("containerTruck", "cont-hud", "🚛", "Hide / show diagram", paintContainerTruck);


// ═══ EXTENDABLE FLATBED TRAILER (TELESCOPIC HEAVY-HAUL SEMI-TRAILER) ═══
export const EXT_T = 36;
export const EXT_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function extState(t) {
  const p = ((t % EXT_T) + EXT_T) % EXT_T;
  const sm = (u) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
  let ph = 0, brakesSet = 1, pinOut = 0, extFrac = 0, loadFrac = 0, bindFrac = 0, steerDeg = 0, speedKmh = 0, flash = 0;
  if (p < 6) {
    ph = 0;
    brakesSet = 1;
    pinOut = sm((p - 0.8) / 4.2);
  } else if (p < 12) {
    ph = 1;
    brakesSet = 1; pinOut = 1;
    extFrac = sm((p - 6.3) / 5.0);
  } else if (p < 18) {
    ph = 2;
    brakesSet = 1; extFrac = 1;
    pinOut = 1 - sm((p - 12.6) / 4.2);
  } else if (p < 24) {
    ph = 3;
    brakesSet = 1; extFrac = 1; pinOut = 0;
    loadFrac = sm((p - 18.4) / 4.8);
  } else if (p < 30) {
    ph = 4;
    brakesSet = 1; extFrac = 1; pinOut = 0; loadFrac = 1;
    bindFrac = sm((p - 24.4) / 4.6);
  } else {
    ph = 5;
    brakesSet = 0; extFrac = 1; pinOut = 0; loadFrac = 1; bindFrac = 1;
    const u = (p - 30) / 6;
    speedKmh = 48 * sm(u * 2.5);
    steerDeg = 20 * Math.sin(u * Math.PI * 2);
    flash = Math.sin(p * 12) > 0 ? 1 : 0;
  }
  const lenM = 13.6 + extFrac * 7.4; // 13.6 m retracted -> 21.0 m extended
  const tensionKn = bindFrac * 45;
  return { ph, brakesSet, pinOut, extFrac, loadFrac, bindFrac, steerDeg, speedKmh, flash, lenM, tensionKn, p };
}

function paintExtendableTrailer(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const S = extState(tc), st = S.ph;
  const T = {
    en: { h: ["Telescope & Rear Steer", "Length, Pins & Steer", "Active Stage"],
      lbl: ["Len", "Pins", "Load", "Chain", "Steer"],
      st: ["PULL PINS", "EXTEND BEAM", "LOCK PINS", "LOAD GIRDER", "BIND CHAINS", "REAR STEER"],
      locked: "PIN LOCKED", unpinned: "UNPINNED", warn: "OVERSIZE ON", park: "BRAKES SET" },
    "zh-TW": { h: ["伸縮主樑與後軸轉向", "車長、插銷與轉向", "動作階段"],
      lbl: ["車長", "插銷", "吊載", "緊鍊", "後轉"],
      st: ["拔出插銷", "伸展主樑", "插回鎖定", "吊裝鋼樑", "棘輪緊固", "後軸轉向"],
      locked: "插銷鎖定", unpinned: "已拔銷", warn: "超長警示", park: "拖車駐煞" },
    id: { h: ["Teleskop & Kemudi Belakang", "Panjang, Pin & Kemudi", "Tahap Aktif"],
      lbl: ["Pnjg", "Pin", "Beban", "Rantai", "Belok"],
      st: ["CABUT PIN", "PANJANGKAN", "KUNCI PIN", "MUAT BALOK", "IKAT RANTAI", "KEMUDI BLK"],
      locked: "TERKUNCI", unpinned: "TERBUKA", warn: "OVERSIZE AKTIF", park: "REM AKTIF" },
    ja: { h: ["伸縮フレーム・後軸操舵", "全長・ピン・操舵角", "動作段階"],
      lbl: ["全長", "ピン", "積載", "締付", "後舵"],
      st: ["ピン抜去", "主桁伸長", "ピン固定", "鋼桁積載", "鎖緊締", "後軸操舵"],
      locked: "ロック済", unpinned: "抜去中", warn: "長尺警告", park: "ブレーキ保持" },
    fr: { h: ["Télescopage & Essieu Dir.", "Long., Broches & Braq.", "Étape active"],
      lbl: ["Long.", "Broch.", "Charge", "Chaîne", "Braq."],
      st: ["DÉBROCHER", "ALLONGER", "VERROUILLER", "CHARGER", "ARRIMER", "BRAQUAGE"],
      locked: "VERROUILLÉ", unpinned: "DÉBROCHÉ", warn: "CONVOI EXC.", park: "FREINS SERRÉS" },
  }[lg] || {
    h: ["Telescope & Rear Steer", "Length, Pins & Steer", "Active Stage"],
    lbl: ["Len", "Pins", "Load", "Chain", "Steer"],
    st: ["PULL PINS", "EXTEND BEAM", "LOCK PINS", "LOAD GIRDER", "BIND CHAINS", "REAR STEER"],
    locked: "PIN LOCKED", unpinned: "UNPINNED", warn: "OVERSIZE ON", park: "BRAKES SET"
  };

  g.save();
  g.textBaseline = "alphabetic";
  const fs = small ? 9.5 : 11, fs2 = small ? 8.2 : 9.6;
  const accent = ["#ef4444", "#f59e0b", "#16a34a", "#0284c7", "#ea580c", "#7c3aed"][st];
  frame(0, st >= 1, T.h[0], fs);
  frame(1, st >= 1, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Top-down schematic showing telescoping inner/outer beam + rear counter-steering axle
  {
    const [a, b] = cols[0], w = b - a, cy = H * 0.62;
    const xRear = b - 16;
    const outerW = w * 0.34;
    const innerSpan = w * (0.14 + S.extFrac * 0.24);
    const xFront = xRear - outerW - innerSpan;
    // Tractor cab top-down
    g.fillStyle = "#f59e0b";
    g.fillRect(xFront - 18, cy - 9, 16, 18);
    // Inner telescoping beam (yellow)
    g.fillStyle = "#eab308";
    g.fillRect(xFront - 2, cy - 4, innerSpan + 10, 8);
    // Outer main frame (dark steel)
    g.fillStyle = "#334155";
    g.fillRect(xRear - outerW, cy - 7, outerW, 14);
    // Locking pin indicator dot
    g.fillStyle = S.pinOut > 0.5 ? "#ef4444" : "#16a34a";
    g.beginPath(); g.arc(xRear - outerW + 6, cy, 3.2, 0, Math.PI * 2); g.fill();
    // Long steel girder load (red-oxide) when lowered
    if (S.loadFrac > 0.1) {
      g.fillStyle = "rgba(185,28,28," + (0.35 + 0.65 * S.loadFrac) + ")";
      g.fillRect(xFront + 2, cy - 2.5, outerW + innerSpan - 4, 5);
    }
    // 2 fixed rear bogie axles + 1 counter-steering rear axle
    g.strokeStyle = "#1e293b"; g.lineWidth = 2.2;
    for (const dx of [-18, -10]) {
      g.beginPath(); g.moveTo(xRear + dx, cy - 11); g.lineTo(xRear + dx, cy + 11); g.stroke();
    }
    // Counter-steering rearmost axle wheels
    const rad = (S.steerDeg * Math.PI) / 180;
    for (const sy of [-10, 10]) {
      g.save(); g.translate(xRear - 2, cy + sy); g.rotate(rad);
      g.fillStyle = "#7c3aed"; g.fillRect(-4, -2, 8, 4); g.restore();
    }
    fit(S.lenM.toFixed(1) + " m", a + 6, small ? 28 : 32, w * 0.46, fs2, true, "left", "#0284c7");
    fit((S.steerDeg >= 0 ? "+" : "") + Math.round(S.steerDeg) + "°", b - 6, small ? 28 : 32, w * 0.46, fs2, true, "right", Math.abs(S.steerDeg) > 1 ? "#7c3aed" : C.mute);
  }

  // Col 1: 5 Telemetry Bars
  {
    const [a, b] = cols[1], x0 = a + 7, w = b - a - 14;
    const rows = [
      [T.lbl[0], S.extFrac, S.lenM.toFixed(1) + "m", "#f59e0b"],
      [T.lbl[1], 1 - S.pinOut, S.pinOut > 0.5 ? "OUT" : "IN", S.pinOut > 0.5 ? "#ef4444" : "#16a34a"],
      [T.lbl[2], S.loadFrac, Math.round(S.loadFrac * 100) + "%", "#0284c7"],
      [T.lbl[3], S.bindFrac, Math.round(S.tensionKn) + "kN", "#ea580c"],
      [T.lbl[4], Math.abs(S.steerDeg) / 20, Math.round(S.steerDeg) + "°", "#7c3aed"],
    ];
    const topY = small ? 26 : 30, stepY = (H - topY - 18) / 5;
    rows.forEach(([nm, frac, val, col], idx) => {
      const ry = topY + idx * stepY;
      fit(nm, x0, ry + 5, 34, fs2 - 0.5, false, "left", C.mute);
      const bx = x0 + 36, bw = Math.max(24, w - 70);
      g.fillStyle = "rgba(100,116,139,0.18)";
      g.fillRect(bx, ry, bw, 5.5);
      g.fillStyle = col;
      g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5.5);
      fit(val, x0 + w, ry + 5, 32, fs2 - 0.5, true, "right", col);
    });
    fit(S.brakesSet ? T.park : T.warn, x0, H - 7, w * 0.52, fs2 - 0.5, true, "left", S.brakesSet ? "#dc2626" : "#d97706");
    fit(S.pinOut > 0.5 ? T.unpinned : T.locked, x0 + w, H - 7, w * 0.46, fs2 - 0.5, true, "right", S.pinOut > 0.5 ? "#ef4444" : "#16a34a");
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintExtendableTrailer.cols = [0.36, 0.38, 0.26];
export const makeExtendableTrailerHud = () => makeHud("extendableTrailer", "ext-hud", "📏", "Hide / show diagram", paintExtendableTrailer);


// ═══ LIQUID TANKER TRUCK (COMPARTMENTALIZED FUEL / CHEMICAL TANKER) ═══
export const TANK_T = 36;
export const TANK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
export function tankState(t) {
  const p = ((t % TANK_T) + TANK_T) % TANK_T;
  const sm = (u) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
  let ph = 0, grounded = 0, railUp = 0, apiConn = 0, vapConn = 0, valveOpen = 0, fillFrac = 0.14, sloshDeg = 0, pumpOn = 0, hoseOut = 0, speedKmh = 0, flowLpm = 0, vaporFlow = 0;
  if (p < 6) {
    ph = 0;
    grounded = sm((p - 0.8) / 3.8);
    railUp = sm((p - 1.4) / 3.6);
    fillFrac = 0.14;
  } else if (p < 12) {
    ph = 1;
    grounded = 1; railUp = 1; fillFrac = 0.14;
    apiConn = sm((p - 6.4) / 3.8);
    vapConn = sm((p - 7.4) / 3.6);
  } else if (p < 18) {
    ph = 2;
    grounded = 1; railUp = 1; apiConn = 1; vapConn = 1;
    valveOpen = sm((p - 12.2) / 1.4);
    const f = sm((p - 12.8) / 4.8);
    fillFrac = 0.14 + f * 0.72;
    flowLpm = Math.sin(f * Math.PI) * 1800;
    vaporFlow = valveOpen * (f < 0.98 ? 1 : 0);
  } else if (p < 24) {
    ph = 3;
    grounded = 0; railUp = 0; apiConn = 0; vapConn = 0; valveOpen = 0;
    fillFrac = 0.86;
    const u = (p - 18) / 6;
    speedKmh = 62 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.85);
    // Damped liquid surge slosh wave across baffles
    sloshDeg = 14 * Math.sin(u * Math.PI * 4) * Math.exp(-u * 1.2);
  } else if (p < 30) {
    ph = 4;
    grounded = 1;
    hoseOut = sm((p - 24.2) / 1.6);
    valveOpen = sm((p - 24.8) / 1.0);
    const d = sm((p - 25.0) / 4.6);
    pumpOn = d > 0.02 && d < 0.98 ? 1 : 0;
    fillFrac = 0.86 - d * 0.64;
    flowLpm = pumpOn ? 950 : 0;
  } else {
    ph = 5;
    fillFrac = 0.22;
    valveOpen = 1 - sm((p - 30.2) / 1.4);
    hoseOut = 1 - sm((p - 31.2) / 2.2);
    grounded = 1 - sm((p - 32.8) / 2.2);
  }
  const staticKv = (1 - grounded) * (ph === 3 ? 6.5 : 4.2);
  const volL = Math.round(fillFrac * 24000);
  return { ph, grounded, railUp, apiConn, vapConn, valveOpen, fillFrac, sloshDeg, pumpOn, hoseOut, speedKmh, flowLpm, vaporFlow, staticKv, volL, p };
}

function paintTankerTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const S = tankState(tc), st = S.ph;
  const T = {
    en: { h: ["Compartments & Baffles", "Level, Valves & Flow", "Active Stage"],
      lbl: ["Level", "Valve", "Flow", "Vapor", "Surge"],
      st: ["GROUNDING", "API HOSES", "BOTTOM FILL", "BAFFLE DAMP", "PTO PUMP", "REEL & STOW"],
      gnd: "GROUNDED", ungd: "UNGROUNDED", vOpen: "VALVES OPEN", vShut: "VALVES SHUT" },
    "zh-TW": { h: ["槽內隔艙與防浪板", "液位、底閥與流量", "動作階段"],
      lbl: ["液位", "底閥", "流量", "油氣", "晃動"],
      st: ["靜電接地", "接裝油管", "底部裝載", "擋板抑浪", "泵浦卸油", "收管啟程"],
      gnd: "已接地 0kV", ungd: "未接地", vOpen: "底閥開啟", vShut: "底閥關閉" },
    id: { h: ["Kompartemen & Penyekat", "Level, Katup & Aliran", "Tahap Aktif"],
      lbl: ["Level", "Katup", "Alir", "Uap", "Gunc."],
      st: ["GROUNDING", "SELANG API", "ISI BAWAH", "REDAM OMBAK", "POMPA PTO", "GULUNG RAPAT"],
      gnd: "TERBUMI", ungd: "BELUM", vOpen: "KATUP BUKA", vShut: "KATUP TUTUP" },
    ja: { h: ["隔壁・防波バッフル", "液面・底弁・流量", "動作段階"],
      lbl: ["液面", "底弁", "流量", "蒸気", "揺れ"],
      st: ["静電接地", "配管接続", "底部積込", "波抑走行", "PTO荷卸", "閉弁収納"],
      gnd: "接地済", ungd: "未接地", vOpen: "底弁開", vShut: "底弁閉" },
    fr: { h: ["Compartiments & Brise-Flots", "Niveau, Vannes & Débit", "Étape active"],
      lbl: ["Niv.", "Vanne", "Débit", "Vap.", "Ballot"],
      st: ["TERRE", "FLEXIBLES", "REMPLISSAGE", "BRISE-FLOTS", "POMPE PTO", "RANGEMENT"],
      gnd: "À LA TERRE", ungd: "NON RELIÉ", vOpen: "OUVERTES", vShut: "FERMÉES" },
  }[lg] || {
    h: ["Compartments & Baffles", "Level, Valves & Flow", "Active Stage"],
    lbl: ["Level", "Valve", "Flow", "Vapor", "Surge"],
    st: ["GROUNDING", "API HOSES", "BOTTOM FILL", "BAFFLE DAMP", "PTO PUMP", "REEL & STOW"],
    gnd: "GROUNDED", ungd: "UNGROUNDED", vOpen: "VALVES OPEN", vShut: "VALVES SHUT"
  };

  g.save();
  g.textBaseline = "alphabetic";
  const fs = small ? 9.5 : 11, fs2 = small ? 8.2 : 9.6;
  const accent = ["#16a34a", "#0284c7", "#d97706", "#7c3aed", "#ea580c", "#475569"][st];
  frame(0, st >= 1, T.h[0], fs);
  frame(1, st >= 1, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Side cutaway of 3 compartments, perforated baffles, sloshing fuel & vapor return line
  {
    const [a, b] = cols[0], w = b - a;
    const tx = a + 10, tw = w - 20, ty = small ? 36 : 42, th = H - ty - 14;
    // Tank outer shell rounded rect
    g.strokeStyle = "#64748b"; g.lineWidth = 1.6;
    g.beginPath(); g.roundRect(tx, ty, tw, th, 8); g.stroke();
    // Clip inside tank for sloshing liquid
    g.save();
    g.beginPath(); g.roundRect(tx + 1, ty + 1, tw - 2, th - 2, 7); g.clip();
    const ly = ty + th * (1 - S.fillFrac);
    const tilt = Math.tan((S.sloshDeg * Math.PI) / 180) * (tw * 0.25);
    g.fillStyle = "rgba(245,158,11,0.78)";
    g.beginPath();
    g.moveTo(tx, ty + th);
    g.lineTo(tx, ly - tilt);
    g.lineTo(tx + tw, ly + tilt);
    g.lineTo(tx + tw, ty + th);
    g.closePath(); g.fill();
    // 2 solid bulkheads + 3 dashed perforated anti-surge baffles
    g.strokeStyle = "#334155"; g.lineWidth = 1.6;
    for (const f of [0.333, 0.666]) {
      g.beginPath(); g.moveTo(tx + tw * f, ty); g.lineTo(tx + tw * f, ty + th); g.stroke();
    }
    g.strokeStyle = "#475569"; g.lineWidth = 1.1; g.setLineDash([3, 3]);
    for (const f of [0.166, 0.5, 0.833]) {
      g.beginPath(); g.moveTo(tx + tw * f, ty + 2); g.lineTo(tx + tw * f, ty + th - 2); g.stroke();
    }
    g.setLineDash([]);
    g.restore();
    // Top vapor return line indicator
    if (S.vaporFlow > 0.2) {
      g.strokeStyle = "#16a34a"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(tx + 8, ty - 4); g.lineTo(tx + tw - 8, ty - 4); g.stroke();
    }
    fit(Math.round(S.fillFrac * 100) + "% · " + (S.volL / 1000).toFixed(1) + "kL", a + 6, small ? 28 : 32, w * 0.62, fs2, true, "left", "#d97706");
    fit(S.grounded > 0.5 ? "0 kV" : S.staticKv.toFixed(1) + "kV", b - 6, small ? 28 : 32, w * 0.36, fs2, true, "right", S.grounded > 0.5 ? "#16a34a" : "#dc2626");
  }

  // Col 1: 5 Telemetry Bars
  {
    const [a, b] = cols[1], x0 = a + 7, w = b - a - 14;
    const rows = [
      [T.lbl[0], S.fillFrac, Math.round(S.fillFrac * 100) + "%", "#d97706"],
      [T.lbl[1], S.valveOpen, S.valveOpen > 0.5 ? "OPEN" : "SHUT", S.valveOpen > 0.5 ? "#16a34a" : "#64748b"],
      [T.lbl[2], S.flowLpm / 1800, Math.round(S.flowLpm) + "L/m", "#0284c7"],
      [T.lbl[3], S.vaporFlow, S.vaporFlow > 0.5 ? "RET" : "0%", "#16a34a"],
      [T.lbl[4], Math.abs(S.sloshDeg) / 14, Math.abs(S.sloshDeg).toFixed(0) + "°", "#7c3aed"],
    ];
    const topY = small ? 26 : 30, stepY = (H - topY - 18) / 5;
    rows.forEach(([nm, frac, val, col], idx) => {
      const ry = topY + idx * stepY;
      fit(nm, x0, ry + 5, 34, fs2 - 0.5, false, "left", C.mute);
      const bx = x0 + 36, bw = Math.max(24, w - 74);
      g.fillStyle = "rgba(100,116,139,0.18)";
      g.fillRect(bx, ry, bw, 5.5);
      g.fillStyle = col;
      g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5.5);
      fit(val, x0 + w, ry + 5, 36, fs2 - 0.5, true, "right", col);
    });
    fit(S.grounded > 0.5 ? T.gnd : T.ungd, x0, H - 7, w * 0.50, fs2 - 0.5, true, "left", S.grounded > 0.5 ? "#16a34a" : "#dc2626");
    fit(S.valveOpen > 0.5 ? T.vOpen : T.vShut, x0 + w, H - 7, w * 0.48, fs2 - 0.5, true, "right", S.valveOpen > 0.5 ? "#16a34a" : C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintTankerTruck.cols = [0.36, 0.38, 0.26];
export const makeTankerTruckHud = () => makeHud("tankerTruck", "tank-hud", "⛽", "Hide / show diagram", paintTankerTruck);


/* ── v110: Municipal Type-1 Pumper Fire Engine (水箱消防車) HUD ── */
export const PUMP_T = 36;
export const PUMP_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const PUMP_COLS = ["#dc2626", "#0284c7", "#ea580c", "#059669", "#7c3aed", "#475569"];

export function pumpState(t) {
  const cyc = ((t % PUMP_T) + PUMP_T) % PUMP_T;
  const st = Math.min(5, Math.floor(cyc / 6));
  const u = (cyc - st * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

  let drive = 0, pto = 0, tankVal = 0, prime = 0, impellerRpm = 0;
  let crosslay = 0, crossFlow = 0, hydrant = 0, tankFill = 0;
  let deckElev = 0, deckSweep = 0, deckFlow = 0, drain = 0;
  let level = 0.92, intakeBar = 0, dischBar = 0, flowLpm = 0;

  if (st === 0) {
    drive = Math.max(0, 1 - u * 1.9);
    pto = sm((u - 0.5) / 0.35);
    impellerRpm = pto * 0.25;
    level = 0.92;
  } else if (st === 1) {
    pto = 1;
    tankVal = sm(u / 0.35);
    prime = u < 0.72 ? sm(u / 0.2) * (1 - sm((u - 0.55) / 0.2)) : 0;
    impellerRpm = 0.25 + 0.65 * sm((u - 0.15) / 0.65);
    dischBar = 10.2 * sm((u - 0.25) / 0.6);
    level = 0.92;
  } else if (st === 2) {
    pto = 1; tankVal = 1; impellerRpm = 0.92;
    crosslay = sm(u / 0.32);
    crossFlow = sm((u - 0.22) / 0.2);
    dischBar = 10.5;
    flowLpm = Math.round(950 * crossFlow);
    level = 0.92 - 0.36 * sm((u - 0.2) / 0.8);
  } else if (st === 3) {
    pto = 1; tankVal = 1; impellerRpm = 0.95;
    crosslay = 1; crossFlow = 0.55;
    hydrant = sm(u / 0.32);
    tankFill = sm((u - 0.25) / 0.22);
    intakeBar = 4.2 * hydrant;
    dischBar = 10.8;
    flowLpm = Math.round(520 + 1800 * tankFill);
    level = 0.56 + 0.38 * sm((u - 0.28) / 0.7);
  } else if (st === 4) {
    pto = 1; tankVal = 1; impellerRpm = 1.0;
    crosslay = 1 - sm(u / 0.25);
    crossFlow = 0;
    hydrant = 1; tankFill = 0.2;
    deckElev = sm(u / 0.28);
    deckSweep = Math.sin(u * Math.PI * 2.2) * 0.38;
    deckFlow = sm((u - 0.18) / 0.18);
    intakeBar = 4.4;
    dischBar = 12.0;
    flowLpm = Math.round(3800 * deckFlow);
    level = 0.94 - 0.10 * deckFlow;
  } else {
    pto = 1 - sm((u - 0.55) / 0.35);
    tankVal = 1 - sm(u / 0.35);
    impellerRpm = (1 - sm(u / 0.5)) * 0.85;
    hydrant = 1 - sm((u - 0.25) / 0.45);
    deckElev = 1 - sm(u / 0.35);
    drain = sm((u - 0.15) / 0.2) * (1 - sm((u - 0.6) / 0.25));
    intakeBar = 4.0 * hydrant * (1 - sm(u / 0.3));
    dischBar = 11.5 * (1 - sm(u / 0.42));
    flowLpm = Math.round(280 * drain);
    level = 0.84 + 0.08 * sm((u - 0.5) / 0.45);
  }

  return {
    cyc, st, u, drive, pto, tankVal, prime, impellerRpm,
    crosslay, crossFlow, hydrant, tankFill, deckElev, deckSweep, deckFlow, drain,
    level, intakeBar, dischBar, flowLpm
  };
}

function paintPumperFireEngine(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = pumpState(tc);
  const accent = PUMP_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.5 : 9.2;
  const l0 = lg === "zh-TW" ? "水箱與葉輪" : lg === "ja" ? "水槽・インペラ" : lg === "fr" ? "Cuve & Roue" : lg === "id" ? "Tangki & Impeler" : "Tank & Impeller";
  const l1 = lg === "zh-TW" ? "泵浦面板與流量" : lg === "ja" ? "ポンプ盤・流量" : lg === "fr" ? "Panneau & Débit" : lg === "id" ? "Panel Pompa" : "Pump Panel & Flow";
  const l2 = lg === "zh-TW" ? "目前步驟" : lg === "ja" ? "作動段階" : lg === "fr" ? "Étape active" : lg === "id" ? "Tahap Aktif" : "Active Stage";

  g.save();
  frame(0, s.st >= 1, l0, fs);
  frame(1, s.st >= 1, l1, fs);
  frame(2, false, l2, fs);

  // Col 0: Baffled polypropylene tank + spinning impeller indicator
  {
    const [a, b] = cols[0], x0 = a + 8, w0 = b - a - 16;
    const pct = Math.round(s.level * 100);
    const liters = Math.round(s.level * 2800);
    fit(pct + "% · " + liters + "L", x0, small ? 28 : 31, w0 * 0.62, fs2, true, "left", "#0284c7");
    fit(s.pto > 0.5 ? "PTO ON" : "DRIVE", x0 + w0, small ? 28 : 31, w0 * 0.36, fs2, true, "right", s.pto > 0.5 ? "#dc2626" : C.mute);

    const tx = x0, ty = small ? 35 : 39, tw = w0 * 0.60, th = H - ty - 10;
    const fillH = Math.max(2, (th - 4) * s.level);
    g.save();
    g.beginPath(); g.roundRect(tx, ty, tw, th, 5); g.clip();
    g.fillStyle = "rgba(148,163,184,0.14)"; g.fillRect(tx, ty, tw, th);
    g.fillStyle = "#0ea5e9"; g.fillRect(tx, ty + th - fillH, tw, fillH);
    g.strokeStyle = "#334155"; g.lineWidth = 1.1; g.setLineDash([3, 3]);
    for (let i = 1; i <= 2; i++) {
      const bx = tx + tw * (i / 3);
      g.beginPath(); g.moveTo(bx, ty + 3); g.lineTo(bx, ty + th - 3); g.stroke();
    }
    g.setLineDash([]);
    g.restore();
    g.strokeStyle = "#475569"; g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(tx, ty, tw, th, 5); g.stroke();

    const ix = tx + tw + (w0 - tw) * 0.54, iy = ty + th * 0.5, ir = Math.min((w0 - tw) * 0.38, th * 0.42);
    g.strokeStyle = s.dischBar > 2 ? "#dc2626" : "#64748b"; g.lineWidth = 1.8;
    g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.stroke();
    const ang = tc * (1.2 + s.impellerRpm * 10);
    g.strokeStyle = "#d97706"; g.lineWidth = 1.8;
    for (let k = 0; k < 6; k++) {
      const al = ang + (k * Math.PI) / 3;
      g.beginPath(); g.moveTo(ix, iy); g.lineTo(ix + Math.cos(al) * (ir - 3), iy + Math.sin(al) * (ir - 3)); g.stroke();
    }
    g.fillStyle = "#b45309"; g.beginPath(); g.arc(ix, iy, 2.8, 0, Math.PI * 2); g.fill();
  }

  // Col 1: 5 Pump Panel bars
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const pct = Math.round(s.level * 100);
    const rows = [
      ["Tank", s.level, pct + "%", "#0284c7"],
      ["Intake", Math.min(1, s.intakeBar / 6), s.intakeBar.toFixed(1) + "b", "#059669"],
      ["Disch.", Math.min(1, s.dischBar / 14), s.dischBar.toFixed(1) + "b", "#dc2626"],
      ["Flow", Math.min(1, s.flowLpm / 4000), s.flowLpm + "L/m", "#ea580c"],
      ["Prime", s.prime > 0.1 ? 0.9 : (s.dischBar > 2 ? 1 : 0), s.prime > 0.1 ? "AIR OUT" : (s.dischBar > 2 ? "PRIMED" : "IDLE"), "#7c3aed"],
    ];
    const topY = small ? 26 : 30, stepY = (H - topY - 18) / 5;
    rows.forEach(([nm, frac, val, col], idx) => {
      const ry = topY + idx * stepY;
      fit(nm, x0, ry + 5, 34, fs2 - 0.5, false, "left", C.mute);
      const bx = x0 + 36, bw = Math.max(24, w - 76);
      g.fillStyle = "rgba(100,116,139,0.18)";
      g.fillRect(bx, ry, bw, 5.5);
      g.fillStyle = col;
      g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5.5);
      fit(val, x0 + w, ry + 5, 38, fs2 - 0.5, true, "right", col);
    });
    fit(s.hydrant > 0.5 ? "HYDRANT ON" : "TANK SUPPLY", x0, H - 7, w * 0.52, fs2 - 0.5, true, "left", s.hydrant > 0.5 ? "#059669" : C.mute);
    fit(s.dischBar > 2 ? "GOV LOCK" : "STANDBY", x0 + w, H - 7, w * 0.46, fs2 - 0.5, true, "right", s.dischBar > 2 ? "#dc2626" : C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    const pills = ["PTO ENGAGE", "PRIME PUMP", "CROSSLAY", "HYDRANT FILL", "DECK GUN", "DRAIN/STOW"];
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(pills[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintPumperFireEngine.cols = [0.36, 0.38, 0.26];
export const makePumperFireEngineHud = () => makeHud("pumperFireEngine", "pump-hud", "🚒", "Hide / show diagram", paintPumperFireEngine);


// ═══ v111: COMMUNITY PATROL CAR (守望相助巡邏車) ═══
export const PATROL_T = 36;
export const PATROL_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const PATROL_COLS = ["#16a34a", "#0284c7", "#d97706", "#ea580c", "#7c3aed", "#0d9488"];

export function patrolState(t) {
  const cyc = ((t % PATROL_T) + PATROL_T) % PATROL_T;
  const st = Math.min(5, Math.floor(cyc / 6));
  const u = (cyc - st * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

  let engRpm = 0, volts = 12.4, auxOn = 0, speed = 0, suspBounce = 0;
  let steerAng = 0, beaconOn = 0, paOn = 0, spotOn = 0, spotPan = 0, radioTx = 0;

  if (st === 0) {
    engRpm = sm((u - 0.15) / 0.45) * 0.45;
    volts = 12.4 + 1.9 * sm((u - 0.28) / 0.50);
    auxOn = sm((u - 0.48) / 0.35);
  } else if (st === 1) {
    engRpm = 0.78; volts = 14.3; auxOn = 1;
    speed = 32 * sm(u / 0.25);
    suspBounce = Math.sin(u * Math.PI * 6) * 0.85;
    steerAng = Math.sin(u * Math.PI * 2) * 0.22;
  } else if (st === 2) {
    engRpm = 0.68; volts = 14.2; auxOn = 1;
    speed = 26;
    suspBounce = Math.sin(u * Math.PI * 4) * 0.45;
    beaconOn = sm(u / 0.25);
  } else if (st === 3) {
    engRpm = 0.52; volts = 14.1; auxOn = 1;
    speed = 12 * (1 - 0.5 * sm(u / 0.4));
    beaconOn = 1;
    paOn = sm((u - 0.12) / 0.18) * (1 - sm((u - 0.82) / 0.16));
  } else if (st === 4) {
    engRpm = 0.42; volts = 14.0; auxOn = 1;
    speed = 0;
    beaconOn = 1;
    spotOn = sm(u / 0.22);
    spotPan = Math.sin(u * Math.PI * 2.4) * 0.68;
  } else {
    engRpm = 0.48 + 0.24 * sm((u - 0.55) / 0.35);
    volts = 14.2; auxOn = 1;
    speed = 24 * sm((u - 0.55) / 0.38);
    beaconOn = 1 - sm((u - 0.75) / 0.22);
    spotOn = 1 - sm(u / 0.22);
    radioTx = sm((u - 0.12) / 0.16) * (1 - sm((u - 0.60) / 0.18));
  }

  return { cyc, st, u, engRpm, volts, auxOn, speed, suspBounce, steerAng, beaconOn, paOn, spotOn, spotPan, radioTx };
}

function paintCommunityPatrolCar(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = patrolState(tc);
  const accent = PATROL_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.2 : 9.2;
  const T = {
    en: { h: ["Power & Suspension", "Patrol Systems", "Active Stage"],
      lbl: ["Batt.", "Speed", "Beacon", "PA dB", "Spot/RF"],
      st: ["AUX POWER", "PATROL DRIVE", "BEACON ON", "PA ANNOUNCE", "SPOTLIGHT", "RADIO TX"] },
    "zh-TW": { h: ["電力與懸吊系統", "巡邏裝備狀態", "目前步驟"],
      lbl: ["電壓", "車速", "警示燈", "廣播", "探照/無線"],
      st: ["啟動充電", "巡邏行駛", "開啟警示燈", "社區廣播", "暗巷探照", "無線電回報"] },
    id: { h: ["Daya & Suspensi", "Sistem Patroli", "Tahap Aktif"],
      lbl: ["Aki", "Laju", "Suar", "PA dB", "Sorot/RF"],
      st: ["DAYA AUX", "PATROLI", "SUAR NYALA", "SIARAN PA", "SOROT GANG", "LAPOR RADIO"] },
    ja: { h: ["電源・サスペンション", "巡回装備状態", "作動段階"],
      lbl: ["電圧", "車速", "回転灯", "拡声", "投光/無線"],
      st: ["始動充電", "巡回走行", "回転灯点灯", "広報放送", "路地投光", "無線報告"] },
    fr: { h: ["Énergie & Suspension", "Équipements", "Étape active"],
      lbl: ["Batt.", "Vit.", "Gyroph.", "Sono", "Proj/RF"],
      st: ["ALIM. AUX", "PATROUILLE", "GYROPHARE", "ANNONCE PA", "PROJECTEUR", "RADIO TX"] },
  }[lg] || {
    h: ["Power & Suspension", "Patrol Systems", "Active Stage"],
    lbl: ["Batt.", "Speed", "Beacon", "PA dB", "Spot/RF"],
    st: ["AUX POWER", "PATROL DRIVE", "BEACON ON", "PA ANNOUNCE", "SPOTLIGHT", "RADIO TX"]
  };

  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st >= 0, T.h[0], fs);
  frame(1, s.st >= 1, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Alternator + 12V Battery + Aux Power + Suspension travel diagram
  {
    const [a, b] = cols[0], x0 = a + 8, w0 = b - a - 16;
    fit(s.volts.toFixed(1) + "V", x0, small ? 28 : 31, w0 * 0.45, fs2, true, "left", s.volts > 13.5 ? "#16a34a" : "#d97706");
    fit(s.auxOn > 0.5 ? "AUX ON" : "STANDBY", x0 + w0, small ? 28 : 31, w0 * 0.52, fs2, true, "right", s.auxOn > 0.5 ? "#0284c7" : C.mute);

    const by = small ? 37 : 42, bh = H - by - 12;
    // Left box: Battery + Alternator circle
    const rx = x0 + 18, ry = by + bh * 0.5, rr = Math.min(15, bh * 0.36);
    g.strokeStyle = s.engRpm > 0.1 ? "#16a34a" : "#64748b"; g.lineWidth = 1.8;
    g.beginPath(); g.arc(rx, ry, rr, 0, Math.PI * 2); g.stroke();
    const ang = tc * (1 + s.engRpm * 12);
    g.strokeStyle = "#0284c7"; g.lineWidth = 1.6;
    for (let k = 0; k < 4; k++) {
      const al = ang + (k * Math.PI) / 2;
      g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(al) * (rr - 3), ry + Math.sin(al) * (rr - 3)); g.stroke();
    }
    // Middle-right: Front & Rear suspension travel zig-zag springs
    const sx1 = x0 + w0 * 0.52, sx2 = x0 + w0 * 0.84;
    const drawSpring = (cx, offset, col) => {
      const topY = by + 4 + offset * 4, botY = by + bh - 4;
      g.strokeStyle = col; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(cx, topY);
      const segs = 5;
      for (let i = 1; i <= segs; i++) {
        const yy = topY + ((botY - topY) * i) / segs;
        const xx = cx + (i % 2 === 0 ? -5 : 5);
        g.lineTo(i === segs ? cx : xx, yy);
      }
      g.stroke();
      g.fillStyle = col; g.beginPath(); g.arc(cx, botY, 3, 0, Math.PI * 2); g.fill();
    };
    drawSpring(sx1, s.suspBounce, "#0284c7");
    drawSpring(sx2, -s.suspBounce * 0.7, "#ea580c");
    fit("F", sx1, H - 5, 14, fs2 - 1, true, "center", "#0284c7");
    fit("R", sx2, H - 5, 14, fs2 - 1, true, "center", "#ea580c");
  }

  // Col 1: 5 Patrol Systems bars
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const rows = [
      [T.lbl[0], Math.max(0, (s.volts - 11.5) / 3.2), s.volts.toFixed(1) + "V", "#16a34a"],
      [T.lbl[1], s.speed / 40, Math.round(s.speed) + "km/h", "#0284c7"],
      [T.lbl[2], s.beaconOn, s.beaconOn > 0.5 ? "FLASH" : "OFF", "#d97706"],
      [T.lbl[3], s.paOn, s.paOn > 0.2 ? "92dB" : "IDLE", "#ea580c"],
      [T.lbl[4], Math.max(s.spotOn, s.radioTx), s.radioTx > 0.2 ? "TX" : (s.spotOn > 0.2 ? "SPOT" : "OFF"), "#7c3aed"],
    ];
    const topY = small ? 26 : 30, stepY = (H - topY - 18) / 5;
    rows.forEach(([nm, frac, val, col], idx) => {
      const ry = topY + idx * stepY;
      fit(nm, x0, ry + 5, 38, fs2 - 0.5, false, "left", C.mute);
      const bx = x0 + 40, bw = Math.max(22, w - 78);
      g.fillStyle = "rgba(100,116,139,0.18)";
      g.fillRect(bx, ry, bw, 5.5);
      g.fillStyle = col;
      g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5.5);
      fit(val, x0 + w, ry + 5, 36, fs2 - 0.5, true, "right", col);
    });
    fit(s.volts > 13.5 ? "ALT CHARGE" : "BATT ONLY", x0, H - 7, w * 0.50, fs2 - 0.5, true, "left", s.volts > 13.5 ? "#16a34a" : C.mute);
    fit(s.radioTx > 0.2 ? "CH-04 TX" : (s.spotOn > 0.2 ? "ALLEY SCAN" : "PATROL OK"), x0 + w, H - 7, w * 0.48, fs2 - 0.5, true, "right", accent);
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintCommunityPatrolCar.cols = [0.36, 0.38, 0.26];
export const makeCommunityPatrolCarHud = () => makeHud("communityPatrolCar", "patrol-hud", "🚨", "Hide / show diagram", paintCommunityPatrolCar);


// ═══ v112: UNMARKED POLICE CAR (便衣巡邏車) ═══
export const UNMARK_T = 36;
export const UNMARK_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const UNMARK_COLS = ["#475569", "#2563eb", "#dc2626", "#ea580c", "#b91c1c", "#059669"];

export function unmarkState(t) {
  const cyc = ((t % UNMARK_T) + UNMARK_T) % UNMARK_T;
  const st = Math.min(5, Math.floor(cyc / 6));
  const u = (cyc - st * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

  let speed = 60, hiddenLed = 0, kojakOut = 0, sirenOn = 0, brakeGlow = 0, pitch = 0, mdtRec = 0;

  if (st === 0) {
    speed = 62;
  } else if (st === 1) {
    speed = 74;
    hiddenLed = sm(u / 0.22);
  } else if (st === 2) {
    speed = 82;
    hiddenLed = 1;
    kojakOut = sm(u / 0.45);
  } else if (st === 3) {
    speed = 98;
    hiddenLed = 1; kojakOut = 1;
    sirenOn = sm(u / 0.20);
  } else if (st === 4) {
    hiddenLed = 1; kojakOut = 1; sirenOn = 1;
    if (u < 0.55) {
      const a = sm(u / 0.55);
      speed = 98 + 52 * a;
      pitch = -0.028 * Math.sin(a * Math.PI);
    } else {
      const b = sm((u - 0.55) / 0.45);
      speed = 150 * (1 - 0.88 * b);
      brakeGlow = Math.sin(b * Math.PI) * 0.95 + b * 0.35;
      pitch = 0.042 * Math.sin(b * Math.PI);
    }
  } else {
    speed = 0;
    hiddenLed = 1; kojakOut = 1; sirenOn = 0;
    brakeGlow = Math.max(0, 0.35 * (1 - u * 1.6));
    mdtRec = sm(u / 0.25);
  }

  return { cyc, st, u, speed, hiddenLed, kojakOut, sirenOn, brakeGlow, pitch, mdtRec };
}

function paintUnmarkedPoliceCar(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = unmarkState(tc);
  const accent = UNMARK_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.2 : 9.2;
  const T = {
    en: { h: ["RWD Drivetrain & Brakes", "Stealth Pursuit Systems", "Active Stage"],
      lbl: ["Speed", "LEDs", "Siren", "Rotor°C", "MDT/Cam"],
      st: ["INCOGNITO", "STEALTH LED", "KOJAK ROOF", "SIREN ON", "PURSUIT", "MDT & REC"] },
    "zh-TW": { h: ["後驅傳動與煞車溫度", "隱蔽警用裝備", "目前步驟"],
      lbl: ["車速", "隱藏燈", "警笛", "碟盤溫", "終端/錄影"],
      st: ["便衣巡航", "隱藏爆閃", "磁吸警燈", "鳴笛警示", "追緝加減速", "停車查詢"] },
    id: { h: ["RWD & Suhu Rem", "Sistem Kejar Senyap", "Tahap Aktif"],
      lbl: ["Laju", "LED", "Sirene", "Rem°C", "MDT/Kam"],
      st: ["MENYAMAR", "LED SEMBUNYI", "SUAR MAGNET", "SIRENE ON", "KEJAR & REM", "CEK MDT"] },
    ja: { h: ["後輪駆動・ブレーキ温度", "秘匿緊急装備", "作動段階"],
      lbl: ["車速", "秘匿灯", "サイレン", "盤温", "端末/録画"],
      st: ["秘匿巡回", "秘匿LED", "脱着赤灯", "サイレン", "追跡制動", "照会録画"] },
    fr: { h: ["Propulsion & Freins", "Systèmes discrets", "Étape active"],
      lbl: ["Vit.", "LED", "Sirène", "Disq°C", "MDT/Cam"],
      st: ["INCOGNITO", "LED CACHÉS", "GYRO MAGN.", "SIRÈNE ON", "POURSUITE", "MDT & REC"] },
  }[lg] || {
    h: ["RWD Drivetrain & Brakes", "Stealth Pursuit Systems", "Active Stage"],
    lbl: ["Speed", "LEDs", "Siren", "Rotor°C", "MDT/Cam"],
    st: ["INCOGNITO", "STEALTH LED", "KOJAK ROOF", "SIREN ON", "PURSUIT", "MDT & REC"]
  };

  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st >= 1, T.h[0], fs);
  frame(1, s.st >= 1, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Top-down longitudinal RWD schematic (Engine -> Gearbox -> Propshaft -> Rear Diff + Glowing Brake Discs)
  {
    const [a, b] = cols[0], x0 = a + 8, w0 = b - a - 16;
    fit(Math.round(s.speed) + " km/h", x0, small ? 28 : 31, w0 * 0.52, fs2, true, "left", s.speed > 100 ? "#dc2626" : "#2563eb");
    fit(s.hiddenLed > 0.5 ? "CODE 3" : "STEALTH", x0 + w0, small ? 28 : 31, w0 * 0.46, fs2, true, "right", s.hiddenLed > 0.5 ? "#dc2626" : C.mute);

    const cy = small ? 58 : 66, fx = x0 + w0 * 0.20, rx = x0 + w0 * 0.80, wy = small ? 16 : 20;
    // Longitudinal engine + gearbox
    g.fillStyle = "#475569"; g.fillRect(fx - 10, cy - 8, 22, 16);
    g.fillStyle = "#64748b"; g.fillRect(fx + 12, cy - 5, 12, 10);
    // Spinning propshaft + rear differential
    g.strokeStyle = s.speed > 5 ? "#0284c7" : "#94a3b8"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(fx + 24, cy); g.lineTo(rx - 6, cy); g.stroke();
    g.fillStyle = "#334155"; g.beginPath(); g.arc(rx, cy, 7, 0, Math.PI * 2); g.fill();
    // Rear half-shafts
    g.strokeStyle = "#475569"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(rx, cy - wy); g.lineTo(rx, cy + wy); g.stroke();
    // 4 wheels with brake heat glow
    const rotCol = s.brakeGlow > 0.15 ? "#ef4444" : "#1e293b";
    for (const wx of [fx, rx]) {
      for (const sgn of [-1, 1]) {
        g.fillStyle = rotCol;
        g.fillRect(wx - 7, cy + sgn * wy - 3.5, 14, 7);
      }
    }
    fit("RWD", (fx + rx) / 2, H - 6, 36, fs2 - 0.5, true, "center", C.mute);
  }

  // Col 1: 5 Stealth Pursuit Systems bars
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const rotorC = Math.round(75 + s.brakeGlow * 365);
    const rows = [
      [T.lbl[0], s.speed / 160, Math.round(s.speed) + "km/h", "#2563eb"],
      [T.lbl[1], s.hiddenLed, s.kojakOut > 0.5 ? "ALL+ROOF" : (s.hiddenLed > 0.5 ? "HIDDEN" : "OFF"), "#dc2626"],
      [T.lbl[2], s.sirenOn, s.sirenOn > 0.5 ? "118dB" : "MUTE", "#ea580c"],
      [T.lbl[3], Math.min(1, (rotorC - 60) / 400), rotorC + "°C", rotorC > 220 ? "#dc2626" : "#64748b"],
      [T.lbl[4], s.mdtRec, s.mdtRec > 0.5 ? "REC+CHK" : "STBY", "#059669"],
    ];
    const topY = small ? 26 : 30, stepY = (H - topY - 18) / 5;
    rows.forEach(([nm, frac, val, col], idx) => {
      const ry = topY + idx * stepY;
      fit(nm, x0, ry + 5, 40, fs2 - 0.5, false, "left", C.mute);
      const bx = x0 + 42, bw = Math.max(20, w - 86);
      g.fillStyle = "rgba(100,116,139,0.18)";
      g.fillRect(bx, ry, bw, 5.5);
      g.fillStyle = col;
      g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5.5);
      fit(val, x0 + w, ry + 5, 42, fs2 - 0.5, true, "right", col);
    });
    fit(s.kojakOut > 0.5 ? "KOJAK ON" : "NO ROOF BAR", x0, H - 7, w * 0.50, fs2 - 0.5, true, "left", s.kojakOut > 0.5 ? "#dc2626" : C.mute);
    fit(s.mdtRec > 0.5 ? "CAM REC ●" : "ALT 14.4V", x0 + w, H - 7, w * 0.48, fs2 - 0.5, true, "right", s.mdtRec > 0.5 ? "#dc2626" : "#059669");
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintUnmarkedPoliceCar.cols = [0.36, 0.38, 0.26];
export const makeUnmarkedPoliceCarHud = () => makeHud("unmarkedPoliceCar", "unmark-hud", "🚓", "Hide / show diagram", paintUnmarkedPoliceCar);

// ═══ v113: MOBILE POLICE STATION VEHICLE (機動派出所警用車) — 2D HUD ═══
export const MOBPOL_T = 36;
export const MOBPOL_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const MOBPOL_COLS = ["#0284c7", "#d97706", "#2563eb", "#ca8a04", "#dc2626", "#16a34a"];

export function mobpolState(t) {
  const cyc = ((t % MOBPOL_T) + MOBPOL_T) % MOBPOL_T;
  const st = Math.min(5, Math.floor(cyc / 6));
  const u = (cyc - st * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

  const jacks  = st === 0 ? sm(u * 1.4) : st < 5 ? 1 : 1 - sm(u * 1.5);
  const genOn  = st === 1 ? sm(u * 1.5) : (st >= 2 && st <= 4) ? 1 : st === 5 ? 1 - sm(u * 1.6) : 0;
  const invAc  = st === 1 ? sm((u - 0.3) * 1.6) : (st >= 2 && st <= 4) ? 1 : st === 5 ? 1 - sm(u * 1.6) : 0;
  const awning = st === 2 ? sm(u * 1.4) : (st === 3 || st === 4) ? 1 : st === 5 ? 1 - sm(u * 1.5) : 0;
  const mast   = st === 3 ? sm(u * 1.4) : st === 4 ? 1 : st === 5 ? 1 - sm(u * 1.5) : 0;
  const flood  = st === 3 ? sm((u - 0.35) * 1.8) : st === 4 ? 1 : 0;
  const cctvOn = st === 4 ? 1 : 0;
  const barOn  = st === 4 ? 1 : (st === 3 ? 0.5 : 0);
  const drive  = st === 0 ? (1 - sm(u * 1.8)) : st === 5 ? sm((u - 0.45) * 1.9) : 0;
  const speed  = st === 0 ? Math.round(drive * 28) : st === 5 ? Math.round(drive * 42) : 0;
  return { st, u, jacks, genOn, invAc, awning, mast, flood, cctvOn, barOn, drive, speed };
}

function paintMobilePoliceStation(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = mobpolState(tc);
  const accent = MOBPOL_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.2 : 9.2;
  const T = {
    en: { h: ["Outpost Deployment", "Power & Field Systems", "Active Stage"],
      lbl: ["Gen/Inv", "Awning", "Mast", "CCTV", "Lightbar"],
      st: ["LEVEL JACKS", "GEN + INV", "AWNING OPEN", "MAST LIGHTS", "CCTV + BAR", "PACK & GO"] },
    "zh-TW": { h: ["機動駐點展開圖", "電力與現場設備", "目前步驟"],
      lbl: ["發電/逆變", "遮陽棚", "照明燈桿", "監視鏡頭", "警燈排"],
      st: ["撐腳調平", "發電供電", "開棚開窗", "升燈照明", "監控警示", "收撤出發"] },
    id: { h: ["Skema Pos Keliling", "Daya & Sistem Pos", "Tahap Aktif"],
      lbl: ["Gen/Inv", "Kanopi", "Tiang", "CCTV", "Rotator"],
      st: ["DONGKRAK", "GEN + INV", "KANOPI BUKA", "TIANG LED", "CCTV + BAR", "BERANGKAT"] },
    ja: { h: ["移動交番展開図", "電源・現場装備", "作動段階"],
      lbl: ["発電/変換", "オーニング", "照明マスト", "監視カメラ", "警光灯"],
      st: ["ジャッキ固定", "発電給電", "窓口開放", "マスト点灯", "監視・警戒", "撤収出発"] },
    fr: { h: ["Déploiement du Poste", "Énergie & Équipements", "Étape active"],
      lbl: ["Gén/Ond", "Auvent", "Mât", "CCTV", "Rampe"],
      st: ["VÉRINS POSÉS", "GÉN + OND", "AUVENT OUV.", "MÂT LED", "CCTV + RAMPE", "REPLIAGE"] },
  }[lg] || {
    h: ["Outpost Deployment", "Power & Field Systems", "Active Stage"],
    lbl: ["Gen/Inv", "Awning", "Mast", "CCTV", "Lightbar"],
    st: ["LEVEL JACKS", "GEN + INV", "AWNING OPEN", "MAST LIGHTS", "CCTV + BAR", "PACK & GO"]
  };

  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st >= 1, T.h[0], fs);
  frame(1, s.st >= 1, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Side-profile mobile police outpost schematic
  {
    const [a, b] = cols[0], sx = a + 8, sw = b - a - 16, gy = H - 18;
    fit(s.speed > 0 ? s.speed + " km/h" : "POST ACTIVE", sx, small ? 28 : 31, sw * 0.52, fs2, true, "left", "#0284c7");
    fit("MAST " + (s.mast * 4.2).toFixed(1) + "m", sx + sw, small ? 28 : 31, sw * 0.46, fs2, true, "right", s.mast > 0.1 ? "#ca8a04" : C.mute);

    g.strokeStyle = "rgba(100,116,139,0.32)"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(sx, gy); g.lineTo(sx + sw, gy); g.stroke();

    const bx = sx + sw * 0.30, bw = sw * 0.54, bh = small ? 24 : 28, by = gy - bh - 7;
    const cw = sw * 0.18, cx = bx - cw - 2;

    // Telescoping mast + floodlight cone
    const mx = bx + bw * 0.62, my = by - s.mast * (small ? 18 : 22);
    g.strokeStyle = "#64748b"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(mx, by); g.lineTo(mx, my); g.stroke();
    if (s.flood > 0.15) {
      g.fillStyle = "rgba(250,204,21,0.28)";
      g.beginPath(); g.moveTo(mx, my); g.lineTo(mx - 18, gy); g.lineTo(mx + 18, gy); g.closePath(); g.fill();
      g.fillStyle = "#eab308"; g.fillRect(mx - 4, my - 3, 8, 4);
    }

    // Cab + Box
    g.fillStyle = "#f1f5f9"; g.strokeStyle = "#1e3a8a"; g.lineWidth = 1.2;
    g.fillRect(cx, by + 5, cw, bh - 5); g.strokeRect(cx, by + 5, cw, bh - 5);
    g.fillRect(bx, by, bw, bh); g.strokeRect(bx, by, bw, bh);
    g.fillStyle = "#1d4ed8"; g.fillRect(bx, by + bh * 0.58, bw, bh * 0.22);
    g.fillStyle = "#38bdf8"; g.fillRect(cx + 2, by + 8, cw * 0.55, bh * 0.34);

    // Lightbar
    g.fillStyle = s.barOn > 0.2 ? ((Math.floor(tc * 9) % 2) ? "#ef4444" : "#2563eb") : "#94a3b8";
    g.fillRect(cx + cw * 0.22, by + 1, cw * 0.56, 4);

    // Awning + open window
    if (s.awning > 0.05) {
      g.fillStyle = "#2563eb"; g.fillRect(bx + bw * 0.14, by + 2, bw * 0.58 * s.awning, 4);
      g.fillStyle = "#0ea5e9"; g.fillRect(bx + bw * 0.18, by + 9, bw * 0.48 * s.awning, bh * 0.34);
    }

    // Wheels + Jacks
    g.fillStyle = "#1e293b";
    g.beginPath(); g.arc(cx + cw * 0.5, gy - 4, 4.8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(bx + bw * 0.78, gy - 4, 4.8, 0, Math.PI * 2); g.fill();
    if (s.jacks > 0.05) {
      g.strokeStyle = "#eab308"; g.lineWidth = 2.2;
      const jy = by + bh + s.jacks * 7;
      g.beginPath(); g.moveTo(bx + 5, by + bh); g.lineTo(bx + 5, jy); g.moveTo(bx + bw - 5, by + bh); g.lineTo(bx + bw - 5, jy); g.stroke();
    }
    fit("LADDER-FRAME POST", sx + sw * 0.5, H - 7, sw, fs2 - 0.6, false, "center", C.mute);
  }

  // Col 1: Power & Field Systems bars
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, yStart = small ? 26 : 30, rowH = small ? 13.5 : 15;
    const rows = [
      [T.lbl[0], s.invAc,  s.invAc > 0.5 ? "220V AC" : (s.genOn > 0.2 ? "START" : "OFF"), "#d97706"],
      [T.lbl[1], s.awning, s.awning > 0.8 ? "OPEN" : (s.awning > 0.1 ? "MOVE" : "SHUT"),  "#2563eb"],
      [T.lbl[2], s.mast,   s.flood > 0.5 ? "LED ON" : (s.mast > 0.1 ? "LIFT" : "STOW"),   "#ca8a04"],
      [T.lbl[3], s.cctvOn, s.cctvOn ? "PAN REC" : "STBY",                                 "#059669"],
      [T.lbl[4], s.barOn,  s.barOn > 0.5 ? "CODE 3" : (s.barOn > 0 ? "WARN" : "OFF"),     "#dc2626"],
    ];
    rows.forEach(([lbl, frac, val, col], i) => {
      const ry = yStart + i * rowH;
      fit(lbl, x0, ry + 5, w * 0.34, fs2 - 0.4, false, "left", C.mute);
      const bx = x0 + w * 0.35, bw = w * 0.38;
      g.fillStyle = "rgba(100,116,139,0.20)"; g.fillRect(bx, ry, bw, 5);
      g.fillStyle = col; g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5);
      fit(val, x0 + w, ry + 5, 44, fs2 - 0.5, true, "right", frac > 0.1 ? col : C.mute);
    });
    fit("JACKS " + Math.round(s.jacks * 100) + "%", x0, H - 7, w * 0.48, fs2 - 0.5, true, "left", "#0284c7");
    fit(s.invAc > 0.5 ? "BATT 98%" : "ENGINE ALT", x0 + w, H - 7, w * 0.48, fs2 - 0.5, true, "right", s.invAc > 0.5 ? "#059669" : C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintMobilePoliceStation.cols = [0.36, 0.38, 0.26];
export const makeMobilePoliceStationHud = () => makeHud("mobilePoliceStation", "mobpol-hud", "🚐", "Hide / show diagram", paintMobilePoliceStation);

// ═══ v114: LED SIGN POLICE CAR (LED標誌警車) — 2D HUD ═══
export const LEDPOL_T = 36;
export const LEDPOL_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const LEDPOL_COLS = ["#2563eb", "#16a34a", "#0284c7", "#ca8a04", "#ea580c", "#059669"];

export function ledpolState(t) {
  const cyc = ((t % LEDPOL_T) + LEDPOL_T) % LEDPOL_T;
  const st = Math.min(5, Math.floor(cyc / 6));
  const u = (cyc - st * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

  const drive   = st === 0 ? 1 : st === 1 ? (1 - sm(u * 1.9)) : st === 5 ? sm((u - 0.45) * 1.9) : 0;
  const speed   = st === 0 ? 84 : st === 1 ? Math.round(drive * 52) : st === 5 ? Math.round(drive * 64) : 0;
  const lightOn = st <= 4 ? 1 : (1 - sm(u * 1.8));
  const auxOn   = st === 1 ? sm((u - 0.2) * 1.7) : (st >= 2 && st <= 4) ? 1 : st === 5 ? (1 - sm(u * 1.8)) : 0;
  const lift    = st === 2 ? sm(u * 1.35) : (st === 3 || st === 4) ? 1 : st === 5 ? (1 - sm(u * 1.6)) : 0;
  const msgMode = st === 3 ? 1 : 0;
  const arrMode = st === 4 ? 1 : 0;
  const cones   = st === 4 ? sm(u * 1.5) : st === 5 ? (1 - sm(u * 2.1)) : 0;
  return { st, u, drive, speed, lightOn, auxOn, lift, msgMode, arrMode, cones };
}

function paintLedSignPoliceCar(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = ledpolState(tc);
  const accent = LEDPOL_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.2 : 9.2;
  const T = {
    en: { h: ["Roof Sign & Lift Angle", "Sign, Power & Cones", "Active Stage"],
      lbl: ["Lightbar", "Aux Batt", "Actuator", "LED Text", "Chevrons"],
      st: ["RESPONDING", "AUX POWER", "SIGN LIFT", "LED SCROLL", "ARROW+CONES", "STOW & GO"] },
    "zh-TW": { h: ["車頂標誌板舉升圖", "標誌、供電與交通錐", "目前步驟"],
      lbl: ["警示燈排", "輔助電池", "電動推桿", "跑馬字幕", "方向箭頭"],
      st: ["趕赴現場", "切輔助電", "舉升標誌", "跑馬警示", "箭頭擺錐", "收折駛離"] },
    id: { h: ["Sudut Papan LED Atap", "Papan, Daya & Kerucut", "Tahap Aktif"],
      lbl: ["Rotator", "Aki Aux", "Aktuator", "Teks LED", "Panah"],
      st: ["MENUJU TKP", "AKI AUX ON", "ANGKAT LED", "TEKS JALAN", "PANAH+CONE", "LIPAT PERGI"] },
    ja: { h: ["屋根LED表示板昇降図", "表示板・電源・コーン", "作動段階"],
      lbl: ["警光灯", "補助電池", "昇降装置", "電光文字", "矢印誘導"],
      st: ["現場急行", "補助電源", "表示板起立", "文字スクロール", "矢印・コーン", "格納出発"] },
    fr: { h: ["Panneau LED & Vérin", "Panneau, Énergie & Cônes", "Étape active"],
      lbl: ["Rampe", "Batt. Aux", "Vérin", "Texte LED", "Chevrons"],
      st: ["INTERVENT.", "BATT. AUX", "LEVÉE LED", "TEXTE LED", "FLÈCHE+CÔNE", "REPLIAGE"] },
  }[lg] || {
    h: ["Roof Sign & Lift Angle", "Sign, Power & Cones", "Active Stage"],
    lbl: ["Lightbar", "Aux Batt", "Actuator", "LED Text", "Chevrons"],
    st: ["RESPONDING", "AUX POWER", "SIGN LIFT", "LED SCROLL", "ARROW+CONES", "STOW & GO"]
  };

  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st >= 1, T.h[0], fs);
  frame(1, s.st >= 1, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Side-profile marked police car + pivoting roof LED sign board
  {
    const [a, b] = cols[0], sx = a + 8, sw = b - a - 16, gy = H - 18;
    fit(s.speed > 0 ? s.speed + " km/h" : "UPSTREAM PARK", sx, small ? 28 : 31, sw * 0.56, fs2, true, "left", "#0284c7");
    fit("TILT " + Math.round(s.lift * 90) + "°", sx + sw, small ? 28 : 31, sw * 0.42, fs2, true, "right", s.lift > 0.1 ? "#ca8a04" : C.mute);

    g.strokeStyle = "rgba(100,116,139,0.32)"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(sx, gy); g.lineTo(sx + sw, gy); g.stroke();

    const cx = sx + sw * 0.16, cw = sw * 0.60, ch = small ? 20 : 24, cy = gy - ch - 6;
    // Marked blue-white patrol body
    g.fillStyle = "#f8fafc"; g.strokeStyle = "#1e3a8a"; g.lineWidth = 1.2;
    g.fillRect(cx, cy + 7, cw, ch - 7); g.strokeRect(cx, cy + 7, cw, ch - 7);
    g.fillRect(cx + cw * 0.22, cy, cw * 0.54, 10); g.strokeRect(cx + cw * 0.22, cy, cw * 0.54, 10);
    g.fillStyle = "#1d4ed8"; g.fillRect(cx, cy + ch - 7, cw, 6);
    // Push bumper
    g.fillStyle = "#1e293b"; g.fillRect(cx - 4, cy + 10, 4, ch - 11);
    // Light bar
    g.fillStyle = s.lightOn > 0.2 ? ((Math.floor(tc * 10) % 2) ? "#ef4444" : "#2563eb") : "#94a3b8";
    g.fillRect(cx + cw * 0.28, cy - 4, cw * 0.18, 4);
    // Pivoting LED sign panel on rear roof rack
    const px = cx + cw * 0.68, py = cy - 2;
    const ang = -s.lift * (Math.PI * 0.48);
    g.save();
    g.translate(px, py);
    g.rotate(ang);
    g.fillStyle = s.msgMode ? "#facc15" : (s.arrMode ? "#fb923c" : "#334155");
    g.fillRect(-20, -4, 22, 5);
    g.restore();
    // Wheels
    g.fillStyle = "#0f172a";
    g.beginPath(); g.arc(cx + cw * 0.20, gy - 4, 4.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + cw * 0.78, gy - 4, 4.6, 0, Math.PI * 2); g.fill();
    // Deployed traffic cones behind car
    if (s.cones > 0.1) {
      g.fillStyle = "#f97316";
      for (let i = 0; i < 3; i++) {
        const kx = cx + cw + 5 + i * 7 * s.cones;
        g.beginPath(); g.moveTo(kx, gy); g.lineTo(kx + 2.5, gy - 7); g.lineTo(kx + 5, gy); g.closePath(); g.fill();
      }
    }
    fit(s.msgMode ? "前方事故 請減速" : (s.arrMode ? "<<< CHEVRONS <<<" : "MARKED AWD PATROL"), sx + sw * 0.5, H - 7, sw, fs2 - 0.5, true, "center", s.msgMode ? "#ca8a04" : (s.arrMode ? "#ea580c" : C.mute));
  }

  // Col 1: Sign, Power & Cones bars
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, yStart = small ? 26 : 30, rowH = small ? 13.5 : 15;
    const rows = [
      [T.lbl[0], s.lightOn, s.lightOn > 0.4 ? "CODE 3" : "OFF",                     "#dc2626"],
      [T.lbl[1], s.auxOn,   s.auxOn > 0.5 ? "13.8V" : "STBY",                        "#16a34a"],
      [T.lbl[2], s.lift,    s.lift > 0.85 ? "90° UP" : (s.lift > 0.05 ? "LIFT" : "FLAT"), "#0284c7"],
      [T.lbl[3], s.msgMode, s.msgMode ? "SCROLL" : "OFF",                            "#ca8a04"],
      [T.lbl[4], s.arrMode, s.arrMode ? "<<< ON" : "OFF",                            "#ea580c"],
    ];
    rows.forEach(([lbl, frac, val, col], i) => {
      const ry = yStart + i * rowH;
      fit(lbl, x0, ry + 5, w * 0.34, fs2 - 0.4, false, "left", C.mute);
      const bx = x0 + w * 0.35, bw = w * 0.38;
      g.fillStyle = "rgba(100,116,139,0.20)"; g.fillRect(bx, ry, bw, 5);
      g.fillStyle = col; g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5);
      fit(val, x0 + w, ry + 5, 44, fs2 - 0.5, true, "right", frac > 0.1 ? col : C.mute);
    });
    fit(s.cones > 0.4 ? "CONES OUT" : "CONES TRUNK", x0, H - 7, w * 0.50, fs2 - 0.5, true, "left", s.cones > 0.4 ? "#ea580c" : C.mute);
    fit(s.auxOn > 0.5 ? "ISO + DC-DC" : "ALT CHARGE", x0 + w, H - 7, w * 0.48, fs2 - 0.5, true, "right", s.auxOn > 0.5 ? "#059669" : C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintLedSignPoliceCar.cols = [0.36, 0.38, 0.26];
export const makeLedSignPoliceCarHud = () => makeHud("ledSignPoliceCar", "ledpol-hud", "🚨", "Hide / show diagram", paintLedSignPoliceCar);

// ═══ v115: POSTAL DELIVERY TRUCK — CHUNGHWA POST (中華郵政郵務車) — 2D HUD ═══
export const POSTAL_T = 36;
export const POSTAL_STEPS = [[0, 6], [6, 12], [12, 18], [18, 24], [24, 30], [30, 36]];
const POSTAL_COLS = ["#15803d", "#ca8a04", "#0284c7", "#2563eb", "#ea580c", "#059669"];

export function postalState(t) {
  const cyc = ((t % POSTAL_T) + POSTAL_T) % POSTAL_T;
  const st = Math.min(5, Math.floor(cyc / 6));
  const u = (cyc - st * 6) / 6;
  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

  const liftUp   = st === 0 ? sm(u * 1.35) : st === 1 ? (1 - sm(u * 1.8)) : 0;
  const liftOpen = st === 0 ? 1 : st === 1 ? (1 - sm((u - 0.35) * 1.8)) : 0;
  const sortP    = st === 1 ? sm(u * 1.35) : st >= 2 ? 1 : 0;
  const drive    = st === 2 ? 1 : st === 5 ? sm((u - 0.55) * 2.2) : 0;
  const reverse  = st === 5 ? (u < 0.48 ? sm(u * 2.4) * (1 - sm((u - 0.32) * 5)) : 0) : 0;
  const speed    = st === 2 ? 54 : st === 5 ? (reverse > 0.1 ? -8 : Math.round(drive * 36)) : 0;
  const sideOpen = st === 3 ? sm(u * 1.6) : 0;
  const pdaScan  = st === 3 ? sm((u - 0.3) * 1.8) : 0;
  const shutter  = st === 4 ? sm(u * 1.45) : 0;
  const unload   = st === 4 ? sm((u - 0.32) * 1.6) : 0;
  const locked   = st === 5 ? 1 : (st >= 2 ? 1 : 0);
  const revCam   = st === 5 ? (u < 0.52 ? 1 : 0) : 0;
  return { st, u, liftUp, liftOpen, sortP, drive, reverse, speed, sideOpen, pdaScan, shutter, unload, locked, revCam };
}

function paintPostalTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = postalState(tc);
  const accent = POSTAL_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.2 : 9.2;
  const T = {
    en: { h: ["Postal Cargo & Lift", "Route & Delivery Ops", "Active Stage"],
      lbl: ["Tail-Lift", "Shelves", "Side/PDA", "Shutter", "Rev Cam"],
      st: ["LOAD CAGE", "ROUTE SORT", "DRIVE RWD", "PDA SCAN", "SHUTTER OUT", "LOCK & REV"] },
    "zh-TW": { h: ["郵務車廂與尾門圖", "理貨與投遞系統", "目前步驟"],
      lbl: ["油壓尾門", "分區貨架", "側門/PDA", "捲門卸貨", "倒車鏡頭"],
      st: ["尾門裝載", "依線理貨", "後驅巡迴", "側門掃碼", "捲門卸件", "上鎖倒車"] },
    id: { h: ["Kargo Pos & Lift", "Operasi Pengiriman", "Tahap Aktif"],
      lbl: ["Tail-Lift", "Rak Pos", "Pintu/PDA", "Shutter", "Kamera"],
      st: ["MUAT TROL", "SORTIR RAK", "JALAN RWD", "PINDAI PDA", "BUKA ROLL", "KUNCI MUNDUR"] },
    ja: { h: ["郵便荷室・リフト図", "仕分け・配達システム", "作動段階"],
      lbl: ["リフト", "仕分棚", "側扉/PDA", "シャッター", "後方カメラ"],
      st: ["カゴ積込", "ルート仕分", "後輪走行", "PDA読取", "シャッター", "施錠後退"] },
    fr: { h: ["Fourgon & Hayon", "Tournée & Livraison", "Étape active"],
      lbl: ["Hayon", "Étagères", "Porte/PDA", "Rideau", "Caméra"],
      st: ["CHARGEM.", "TRI ROUTE", "CONDUITE", "SCAN PDA", "RIDEAU AR", "VERR. RECUL"] },
  }[lg] || {
    h: ["Postal Cargo & Lift", "Route & Delivery Ops", "Active Stage"],
    lbl: ["Tail-Lift", "Shelves", "Side/PDA", "Shutter", "Rev Cam"],
    st: ["LOAD CAGE", "ROUTE SORT", "DRIVE RWD", "PDA SCAN", "SHUTTER OUT", "LOCK & REV"]
  };

  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st >= 1, T.h[0], fs);
  frame(1, s.st >= 1, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Side-profile green Chunghwa Post truck + tail-lift + roll-up shutter
  {
    const [a, b] = cols[0], sx = a + 8, sw = b - a - 16, gy = H - 18;
    const spTxt = s.speed < 0 ? "REV " + Math.abs(s.speed) + " km/h" : (s.speed > 0 ? s.speed + " km/h" : "POSTAL STOP");
    fit(spTxt, sx, small ? 28 : 31, sw * 0.56, fs2, true, "left", s.speed < 0 ? "#ea580c" : "#15803d");
    fit(s.locked ? "BOX LOCKED" : "LOAD BAY", sx + sw, small ? 28 : 31, sw * 0.42, fs2, true, "right", s.locked ? "#059669" : "#ca8a04");

    g.strokeStyle = "rgba(100,116,139,0.32)"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(sx, gy); g.lineTo(sx + sw, gy); g.stroke();

    const bx = sx + sw * 0.28, bw = sw * 0.48, bh = small ? 24 : 28, by = gy - bh - 7;
    const cw = sw * 0.17, cx = bx - cw - 2;
    // Green Chunghwa Post cab + aluminum/green box
    g.fillStyle = "#15803d"; g.strokeStyle = "#14532d"; g.lineWidth = 1.2;
    g.fillRect(cx, by + 6, cw, bh - 6); g.strokeRect(cx, by + 6, cw, bh - 6);
    g.fillRect(bx, by, bw, bh); g.strokeRect(bx, by, bw, bh);
    g.fillStyle = "#f8fafc"; g.fillRect(bx, by + bh * 0.58, bw, 4); // white post stripe
    g.fillStyle = "#38bdf8"; g.fillRect(cx + 2, by + 9, cw * 0.55, bh * 0.34);

    // Side sliding door indicator
    if (s.sideOpen > 0.1) {
      g.fillStyle = "#fde047";
      g.fillRect(bx + 6, by + 5, bw * 0.32 * s.sideOpen, bh - 9);
    }
    // Roll-up shutter & spring drum at rear
    if (s.shutter > 0.05) {
      g.fillStyle = "#cbd5e1";
      g.fillRect(bx + bw - 4, by + 2, 4, bh * (1 - s.shutter * 0.85));
    }
    // Hydraulic tail-lift + cage trolley
    if (s.liftOpen > 0.05) {
      const ly = gy - 3 - s.liftUp * (bh * 0.45);
      g.fillStyle = "#64748b"; g.fillRect(bx + bw + 1, ly, 16, 3);
      g.fillStyle = "#d97706"; g.fillRect(bx + bw + 3, ly - 10, 11, 10);
    }
    // Reversing camera cone
    if (s.revCam > 0.5) {
      g.fillStyle = "rgba(52,211,153,0.32)";
      g.beginPath(); g.moveTo(bx + bw, by + 4); g.lineTo(bx + bw + 20, gy); g.lineTo(bx + bw + 6, gy); g.closePath(); g.fill();
    }
    // Wheels
    g.fillStyle = "#0f172a";
    g.beginPath(); g.arc(cx + cw * 0.5, gy - 4, 4.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(bx + bw * 0.72, gy - 4, 4.6, 0, Math.PI * 2); g.fill();
    fit("中華郵政 · CHUNGHWA POST", sx + sw * 0.5, H - 7, sw, fs2 - 0.5, true, "center", "#15803d");
  }

  // Col 1: Route & Delivery Ops bars
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, yStart = small ? 26 : 30, rowH = small ? 13.5 : 15;
    const rows = [
      [T.lbl[0], s.liftUp,   s.liftUp > 0.6 ? "DECK" : (s.liftOpen > 0.1 ? "LIFT" : "STOW"), "#15803d"],
      [T.lbl[1], s.sortP,    s.sortP > 0.8 ? "SORTED" : (s.sortP > 0.1 ? "SORT" : "LOAD"),    "#ca8a04"],
      [T.lbl[2], s.sideOpen, s.pdaScan > 0.4 ? "SCAN OK" : (s.sideOpen > 0.1 ? "OPEN" : "SHUT"), "#2563eb"],
      [T.lbl[3], s.shutter,  s.shutter > 0.7 ? "DRUM UP" : (s.shutter > 0.1 ? "ROLL" : "SHUT"), "#ea580c"],
      [T.lbl[4], s.revCam,   s.revCam ? "BEEP ●" : "STBY",                                      "#059669"],
    ];
    rows.forEach(([lbl, frac, val, col], i) => {
      const ry = yStart + i * rowH;
      fit(lbl, x0, ry + 5, w * 0.34, fs2 - 0.4, false, "left", C.mute);
      const bx = x0 + w * 0.35, bw = w * 0.38;
      g.fillStyle = "rgba(100,116,139,0.20)"; g.fillRect(bx, ry, bw, 5);
      g.fillStyle = col; g.fillRect(bx, ry, bw * Math.max(0, Math.min(1, frac)), 5);
      fit(val, x0 + w, ry + 5, 46, fs2 - 0.5, true, "right", frac > 0.1 ? col : C.mute);
    });
    fit(s.locked ? "REG SAFE: LOCK" : "REG SAFE: OPEN", x0, H - 7, w * 0.54, fs2 - 0.5, true, "left", s.locked ? "#059669" : "#d97706");
    fit("RWD DIESEL", x0 + w, H - 7, w * 0.44, fs2 - 0.5, true, "right", C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintPostalTruck.cols = [0.36, 0.38, 0.26];
export const makePostalTruckHud = () => makeHud("postalTruck", "postal-hud", "📮", "Hide / show diagram", paintPostalTruck);

// ── v116: Tour Coach / Highway Motorcoach (遊覽車 — tourCoach) ──
export const COACH_T = 24;
export const COACH_STEPS = [[0, 4], [4, 8], [8, 12], [12, 16], [16, 20], [20, 24]];
const COACH_COLS = ["#0284c7", "#2563eb", "#0891b2", "#16a34a", "#d97706", "#7c3aed"];
const _cc = (v) => Math.max(0, Math.min(1, v));
const _cs = (x) => { const c = _cc(x); return c * c * (3 - 2 * c); };
export function coachState(t) {
  const p = ((t % COACH_T) + COACH_T) % COACH_T;
  const st = Math.min(5, Math.floor(p / 4));
  const u = (p - st * 4) / 4;
  let kneel = 0, plugDoor = 0, pax = 0, lugDoor = 0, bags = 0, ac = 0.25, speed = 0, retarder = 0, grade = 0, unload = 0;
  if (st === 0) {
    kneel = _cs(u / 0.35); plugDoor = _cs((u - 0.15) / 0.30); pax = _cs((u - 0.35) / 0.60); ac = 0.35;
  } else if (st === 1) {
    kneel = 1; plugDoor = 1; pax = 1; lugDoor = _cs(u / 0.32); bags = _cs((u - 0.25) / 0.65); ac = 0.4;
  } else if (st === 2) {
    lugDoor = 1 - _cs(u / 0.32); plugDoor = 1 - _cs(u / 0.32); kneel = 1 - _cs((u - 0.25) / 0.38);
    pax = 1; bags = 1; ac = 0.4 + 0.6 * _cs((u - 0.35) / 0.55);
  } else if (st === 3) {
    pax = 1; bags = 1; ac = 0.9; speed = _cs(u / 0.25);
  } else if (st === 4) {
    pax = 1; bags = 1; ac = 0.85;
    grade = _cs(u / 0.22) * (1 - 0.2 * _cs((u - 0.82) / 0.18));
    retarder = _cs((u - 0.12) / 0.25); speed = 0.95 - 0.38 * retarder;
  } else {
    speed = (1 - _cs(u / 0.22)) * 0.4; kneel = _cs((u - 0.16) / 0.26);
    plugDoor = _cs((u - 0.28) / 0.24); lugDoor = _cs((u - 0.32) / 0.24);
    unload = _cs((u - 0.48) / 0.48); pax = 1 - unload; bags = 1 - unload; ac = 0.5 - 0.25 * unload;
  }
  return { p, st, u, kneel, plugDoor, pax, lugDoor, bags, ac, speed, retarder, grade, unload };
}

function paintTourCoach(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = coachState(tc);
  const accent = COACH_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.2 : 9.2;
  const T = {
    en: { h: ["Coach & Air Susp", "Coach Systems", "Active Stage"],
      lbl: ["Air Susp", "Door/Bay", "Roof A/C", "Driveline", "Retarder"],
      st: ["KNEEL BOARD", "LUGGAGE BAY", "LEVEL & A/C", "HWY CRUISE", "RETARDER", "ARRIVE DROP"] },
    "zh-TW": { h: ["遊覽車與氣壓懸吊", "車體與動力系統", "目前步驟"],
      lbl: ["氣壓懸吊", "塞門/行李", "車頂空調", "後置傳動", "減速器"],
      st: ["降高上車", "行李裝載", "回復與空調", "高速巡航", "下坡減速器", "抵達卸客"] },
    id: { h: ["Coach & Susp Udara", "Sistem Bus", "Tahap Aktif"],
      lbl: ["Susp Udara", "Pintu/Bay", "AC Atap", "Penggerak", "Retarder"],
      st: ["KNEEL NAIK", "MUAT BAGASI", "AC DINGIN", "CRUISE TOL", "RETARDER", "TIBA TURUN"] },
    ja: { h: ["車体とエアサス", "主要システム", "現在の工程"],
      lbl: ["エアサス", "扉/荷室", "屋根AC", "リア駆動", "リターダー"],
      st: ["降下・乗車", "荷物積載", "復帰・冷房", "高速巡航", "下坂減速", "到着・降車"] },
    fr: { h: ["Autocar & Air", "Systèmes", "Étape Active"],
      lbl: ["Susp. Air", "Portes", "Clim Toit", "Moteur", "Ralent."],
      st: ["EMBARQUER", "BAGAGES", "CLIMAT.", "CROISIÈRE", "RALENT.", "ARRIVÉE"] },
  }[lg] || {
    h: ["Coach & Air Susp", "Coach Systems", "Active Stage"],
    lbl: ["Air Susp", "Door/Bay", "Roof A/C", "Driveline", "Retarder"],
    st: ["KNEEL BOARD", "LUGGAGE BAY", "LEVEL & A/C", "HWY CRUISE", "RETARDER", "ARRIVE DROP"]
  };

  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st === 0 || s.st === 1 || s.st === 5, T.h[0], fs);
  frame(1, s.st === 2 || s.st === 3 || s.st === 4, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Side-profile high-deck tour coach + kneeling/grade posture
  {
    const [a, b] = cols[0], sx = a + 8, sw = b - a - 16, gy = H - 18;
    const status = s.grade > 0.2 ? "GRADE -6%" : (s.kneel > 0.4 ? "KNEELING" : (s.speed > 0.3 ? "95 km/h" : "LEVEL RIDE"));
    fit(status, sx, small ? 28 : 31, sw * 0.56, fs2, true, "left", accent);
    fit(s.retarder > 0.3 ? "RETARDER" : (s.lugDoor > 0.3 ? "BAYS OPEN" : "8.5 BAR"), sx + sw, small ? 28 : 31, sw * 0.42, fs2, true, "right", s.retarder > 0.3 ? "#d97706" : C.mute);

    g.strokeStyle = "rgba(100,116,139,0.32)"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(sx, gy); g.lineTo(sx + sw, gy); g.stroke();

    const cx = sx + sw * 0.5, cw = Math.min(sw * 0.78, 92), ch = small ? 20 : 23;
    g.save();
    g.translate(cx, gy - 5 + s.kneel * 2.6);
    g.rotate(s.grade * 0.08);
    g.fillStyle = "#1e3a8a"; g.strokeStyle = "#172554"; g.lineWidth = 1.1;
    g.beginPath(); g.roundRect(-cw / 2, -ch, cw, ch - 2, 3.5); g.fill(); g.stroke();
    g.fillStyle = "#38bdf8"; g.fillRect(-cw / 2 + 4, -ch + 3, cw - 8, ch * 0.36);
    g.fillStyle = "#dc2626"; g.fillRect(-cw / 2 + 1, -ch * 0.46, cw - 2, 2.5);
    g.fillStyle = s.ac > 0.6 ? "#22d3ee" : "#94a3b8"; g.fillRect(-cw * 0.18, -ch - 3.5, cw * 0.36, 3.5);
    if (s.lugDoor > 0.2) { g.fillStyle = "#fbbf24"; g.fillRect(-cw * 0.24, -ch * 0.36, cw * 0.44, ch * 0.26); }
    g.fillStyle = "#0f172a";
    g.beginPath(); g.arc(-cw * 0.30, -1, 4.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc( cw * 0.28, -1, 4.4, 0, Math.PI * 2); g.fill();
    g.restore();

    fit("HIGH-DECK MOTORCOACH", sx + sw * 0.5, H - 7, sw, fs2 - 0.5, true, "center", "#1d4ed8");
  }

  // Col 1: Coach Systems telemetry bars (exact postalTruck spacing)
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, yStart = small ? 26 : 30, rowH = small ? 13.5 : 15;
    const rows = [
      [T.lbl[0], 1 - s.kneel * 0.65, s.kneel > 0.4 ? "KNEEL" : "RIDE", "#0284c7"],
      [T.lbl[1], Math.max(s.plugDoor, s.lugDoor), s.lugDoor > 0.3 ? "BAYS" : (s.plugDoor > 0.3 ? "OPEN" : "SHUT"), "#2563eb"],
      [T.lbl[2], s.ac, s.ac > 0.7 ? "COOL" : "ECO", "#0891b2"],
      [T.lbl[3], s.speed, s.speed > 0.2 ? "AMT D" : "IDLE", "#16a34a"],
      [T.lbl[4], s.retarder, s.retarder > 0.3 ? "STG 3" : "OFF", "#d97706"],
    ];
    rows.forEach(([lbl, frac, val, col], i) => {
      const ry = yStart + i * rowH;
      fit(lbl, x0, ry + 5, w * 0.34, fs2 - 0.4, false, "left", C.mute);
      const bx = x0 + w * 0.35, bw = w * 0.38;
      g.fillStyle = "rgba(100,116,139,0.20)"; g.fillRect(bx, ry, bw, 5);
      g.fillStyle = col; g.fillRect(bx, ry, bw * _cc(frac), 5);
      fit(val, x0 + w, ry + 5, 44, fs2 - 0.5, true, "right", frac > 0.25 ? col : C.mute);
    });
    fit(s.retarder > 0.3 ? "RETARDER ON" : "AIR: 8.5 BAR", x0, H - 7, w * 0.54, fs2 - 0.5, true, "left", s.retarder > 0.3 ? "#d97706" : C.mute);
    fit("REAR DIESEL", x0 + w, H - 7, w * 0.44, fs2 - 0.5, true, "right", C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots (exact postalTruck geometry)
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintTourCoach.cols = [0.36, 0.38, 0.26];
export const makeTourCoachHud = () => makeHud("tourCoach", "coach-hud", "🚌", "Hide / show diagram", paintTourCoach);

// ── v117: Class C Camper Van / Motorhome (露營車 — camperVan) ──
export const CAMPER_T = 24;
export const CAMPER_STEPS = [[0, 4], [4, 8], [8, 12], [12, 16], [16, 20], [20, 24]];
const CAMPER_COLS = ["#0d9488", "#eab308", "#0284c7", "#06b6d4", "#ea580c", "#6366f1"];
const _cv = (v) => Math.max(0, Math.min(1, v));
const _cvS = (x) => { const c = _cv(x); return c * c * (3 - 2 * c); };
export function camperState(t) {
  const p = ((t % CAMPER_T) + CAMPER_T) % CAMPER_T;
  const st = Math.min(5, Math.floor(p / 4));
  const u = (p - st * 4) / 4;
  let jacks = 0, solar = 0.25, inv = 0, awning = 0, step = 0, popup = 0, water = 0, lpg = 0, bed = 0, drive = 0;
  if (st === 0) {
    drive = (1 - _cvS(u / 0.28)) * 0.45;
    jacks = _cvS((u - 0.30) / 0.55);
  } else if (st === 1) {
    jacks = 1;
    solar = 0.25 + 0.75 * _cvS(u / 0.45);
    inv = _cvS((u - 0.35) / 0.50);
  } else if (st === 2) {
    jacks = 1; solar = 0.9; inv = 1;
    awning = _cvS(u / 0.55);
    step = _cvS((u - 0.15) / 0.38);
    popup = _cvS((u - 0.28) / 0.52);
  } else if (st === 3) {
    jacks = 1; solar = 0.85; inv = 1; awning = 1; step = 1; popup = 1;
    water = _cvS(u / 0.30) * (1 - 0.15 * _cvS((u - 0.85) / 0.15));
  } else if (st === 4) {
    jacks = 1; solar = 0.75; inv = 1; awning = 1; step = 1; popup = 1;
    lpg = _cvS(u / 0.28);
  } else {
    solar = 0.15; inv = 1 - _cvS((u - 0.45) / 0.25);
    bed = _cvS(u / 0.26) * (1 - _cvS((u - 0.42) / 0.22));
    const stow = _cvS((u - 0.46) / 0.28);
    awning = 1 - stow; step = 1 - stow; popup = 1 - stow; jacks = 1 - stow;
    drive = _cvS((u - 0.72) / 0.26);
  }
  return { p, st, u, jacks, solar, inv, awning, step, popup, water, lpg, bed, drive };
}

function paintCamperVan(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = camperState(tc);
  const accent = CAMPER_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.2 : 9.2;
  const T = {
    en: { h: ["Camper & Camp Ops", "Habitation Systems", "Active Stage"],
      lbl: ["Leveling", "Solar/Inv", "Awning", "Water", "LPG Hob"],
      st: ["LEVEL JACKS", "SOLAR & INV", "AWNING POP", "WATER TAP", "LPG COOK", "BED & DRIVE"] },
    "zh-TW": { h: ["露營車與駐紮姿態", "起居水電系統", "目前步驟"],
      lbl: ["駐紮千斤頂", "太陽能逆變", "車邊帳/掀頂", "水泵熱水", "瓦斯爐具"],
      st: ["駐紮調平", "太陽能供電", "車邊帳掀頂", "供水加熱", "瓦斯烹飪", "變床收合"] },
    id: { h: ["Camper & Kemah", "Sistem Hunian", "Tahap Aktif"],
      lbl: ["Dongkrak", "Surya/Inv", "Awning", "Air/Panas", "Kompor LPG"],
      st: ["RATABODI", "SURYA INV", "AWNING ATAP", "POMPA AIR", "MASAK LPG", "TIDUR JALAN"] },
    ja: { h: ["キャンパーと設営", "居住インフラ", "現在の工程"],
      lbl: ["ジャッキ", "ソーラー", "オーニング", "給水給湯", "LPGコンロ"],
      st: ["水平設営", "太陽光充電", "展開・ポップ", "給水・給湯", "ガス調理", "就寝・出発"] },
    fr: { h: ["Camping-Car", "Systèmes Vie", "Étape Active"],
      lbl: ["Vérins", "Solaire", "Auvent", "Eau/Chaud", "Gaz GPL"],
      st: ["NIVELER", "SOLAIRE", "AUVENT/TOIT", "EAU CHAUDE", "CUISSON", "NUIT/DÉPART"] },
  }[lg] || {
    h: ["Camper & Camp Ops", "Habitation Systems", "Active Stage"],
    lbl: ["Leveling", "Solar/Inv", "Awning", "Water", "LPG Hob"],
    st: ["LEVEL JACKS", "SOLAR & INV", "AWNING POP", "WATER TAP", "LPG COOK", "BED & DRIVE"]
  };

  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st === 0 || s.st === 2 || s.st === 5, T.h[0], fs);
  frame(1, s.st === 1 || s.st === 3 || s.st === 4, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Side-profile Class C motorhome with Luton alcove, pop-up roof, jacks & awning
  {
    const [a, b] = cols[0], sx = a + 8, sw = b - a - 16, gy = H - 18;
    const status = s.drive > 0.3 ? "DEPARTING" : (s.bed > 0.4 ? "NIGHT BED" : (s.jacks > 0.5 ? "LEVEL CAMP" : "ARRIVING"));
    fit(status, sx, small ? 28 : 31, sw * 0.56, fs2, true, "left", accent);
    fit(s.inv > 0.4 ? "220V AC ON" : "12V DC", sx + sw, small ? 28 : 31, sw * 0.42, fs2, true, "right", s.inv > 0.4 ? "#eab308" : C.mute);

    g.strokeStyle = "rgba(100,116,139,0.32)"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(sx, gy); g.lineTo(sx + sw, gy); g.stroke();

    const bx = sx + sw * 0.28, bw = sw * 0.56, bh = small ? 22 : 25, by = gy - bh - 6;
    const cw = sw * 0.18, cx = bx - cw;
    // Cab + Class C Luton overhang + GRP box
    g.fillStyle = "#f8fafc"; g.strokeStyle = "#0f766e"; g.lineWidth = 1.2;
    g.fillRect(cx, by + 8, cw, bh - 8); g.strokeRect(cx, by + 8, cw, bh - 8);
    g.fillRect(bx, by, bw, bh); g.strokeRect(bx, by, bw, bh);
    // Luton over-cab bed hump
    g.beginPath(); g.roundRect(cx + 2, by, cw + 4, 9, 3); g.fill(); g.stroke();
    g.fillStyle = "#0d9488"; g.fillRect(bx + 1, by + bh * 0.56, bw - 2, 3.5);
    g.fillStyle = "#38bdf8"; g.fillRect(cx + 2, by + 10, cw * 0.55, 6);
    // Pop-up roof indicator
    if (s.popup > 0.08) {
      g.fillStyle = "#fde047";
      g.fillRect(bx + bw * 0.18, by - s.popup * 7, bw * 0.52, s.popup * 7);
    }
    // Solar panel glow
    g.fillStyle = s.solar > 0.5 ? "#eab308" : "#1e3a8a";
    g.fillRect(bx + bw * 0.24, by - 3 - s.popup * 7, bw * 0.36, 2.5);
    // Leveling jacks
    if (s.jacks > 0.15) {
      g.fillStyle = "#475569";
      g.fillRect(bx + 4, gy - 5 * s.jacks, 3, 5 * s.jacks);
      g.fillRect(bx + bw - 8, gy - 5 * s.jacks, 3, 5 * s.jacks);
    }
    // Wheels
    g.fillStyle = "#0f172a";
    g.beginPath(); g.arc(cx + cw * 0.5, gy - 4, 4.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(bx + bw * 0.68, gy - 4, 4.4, 0, Math.PI * 2); g.fill();
    fit("CLASS C MOTORHOME", sx + sw * 0.5, H - 7, sw, fs2 - 0.5, true, "center", "#0f766e");
  }

  // Col 1: Habitation Systems telemetry bars (exact postalTruck spacing)
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, yStart = small ? 26 : 30, rowH = small ? 13.5 : 15;
    const rows = [
      [T.lbl[0], s.jacks,  s.jacks > 0.6 ? "LEVEL" : "STOW", "#0d9488"],
      [T.lbl[1], s.solar,  s.inv > 0.5 ? "INV ON" : (s.solar > 0.5 ? "MPPT" : "STBY"), "#ca8a04"],
      [T.lbl[2], s.awning, s.popup > 0.5 ? "POP UP" : (s.awning > 0.2 ? "OPEN" : "SHUT"), "#0284c7"],
      [T.lbl[3], s.water,  s.water > 0.3 ? "HOT TAP" : "TANK", "#06b6d4"],
      [T.lbl[4], s.lpg,    s.lpg > 0.3 ? "FLAME" : "OFF", "#ea580c"],
    ];
    rows.forEach(([lbl, frac, val, col], i) => {
      const ry = yStart + i * rowH;
      fit(lbl, x0, ry + 5, w * 0.34, fs2 - 0.4, false, "left", C.mute);
      const bx = x0 + w * 0.35, bw = w * 0.38;
      g.fillStyle = "rgba(100,116,139,0.20)"; g.fillRect(bx, ry, bw, 5);
      g.fillStyle = col; g.fillRect(bx, ry, bw * _cv(frac), 5);
      fit(val, x0 + w, ry + 5, 44, fs2 - 0.5, true, "right", frac > 0.2 ? col : C.mute);
    });
    fit(s.bed > 0.4 ? "DINETTE: BED" : "FRESH / GREY", x0, H - 7, w * 0.54, fs2 - 0.5, true, "left", s.bed > 0.4 ? "#6366f1" : C.mute);
    fit("GRP LUTON", x0 + w, H - 7, w * 0.44, fs2 - 0.5, true, "right", C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots (exact postalTruck geometry)
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintCamperVan.cols = [0.36, 0.38, 0.26];
export const makeCamperVanHud = () => makeHud("camperVan", "camper-hud", "🚐", "Hide / show diagram", paintCamperVan);

// ── v118: Electric Pallet Truck (電動搬運車 — electricPalletTruck) ──
export const PALLET_T = 24;
export const PALLET_STEPS = [[0, 4], [4, 8], [8, 12], [12, 16], [16, 20], [20, 24]];
const PALLET_COLS = ["#2563eb", "#0d9488", "#ea580c", "#16a34a", "#dc2626", "#7c3aed"];
const _ep = (v) => Math.max(0, Math.min(1, v));
const _epS = (x) => { const c = _ep(x); return c * c * (3 - 2 * c); };
export function palletState(t) {
  const p = ((t % PALLET_T) + PALLET_T) % PALLET_T;
  const st = Math.min(5, Math.floor(p / 4));
  const u = (p - st * 4) / 4;
  let power = 0, tiller = 0, brakeOff = 0, enter = 0, lift = 0, drive = 0, steer = 0, regen = 0, belly = 0, charge = 0;
  if (st === 0) {
    power = _epS(u / 0.45);
  } else if (st === 1) {
    power = 1;
    tiller = _epS(u / 0.35);
    brakeOff = _epS((u - 0.12) / 0.25);
    enter = _epS((u - 0.30) / 0.65);
    drive = enter > 0.02 && enter < 0.98 ? 0.55 : 0;
  } else if (st === 2) {
    power = 1; tiller = 1; brakeOff = 1; enter = 1;
    lift = _epS(u / 0.72);
  } else if (st === 3) {
    power = 1; tiller = 1; brakeOff = 1; enter = 1; lift = 1;
    drive = _epS(u / 0.25) * (1 - 0.35 * _epS((u - 0.68) / 0.30));
    steer = Math.sin(u * Math.PI * 2) * 0.42;
    regen = _epS((u - 0.58) / 0.25);
  } else if (st === 4) {
    power = 1; tiller = 1; brakeOff = 1; enter = 1; lift = 1;
    belly = _epS((u - 0.25) / 0.18) * (1 - _epS((u - 0.82) / 0.18));
    drive = belly > 0.2 ? 0.5 : -0.35;
  } else {
    power = 1 - _epS((u - 0.55) / 0.25);
    lift = 1 - _epS(u / 0.32);
    enter = 1 - _epS((u - 0.28) / 0.25);
    tiller = 1 - _epS((u - 0.45) / 0.22);
    brakeOff = tiller > 0.25 ? 1 : 0;
    charge = _epS((u - 0.62) / 0.30);
  }
  return { p, st, u, power, tiller, brakeOff, enter, lift, drive, steer, regen, belly, charge };
}

function paintElectricPalletTruck(g, W, H, tc, { C, fit, lg, small, cols, frame }) {
  const s = palletState(tc);
  const accent = PALLET_COLS[s.st];
  const fs = small ? 9.5 : 10.5, fs2 = small ? 8.2 : 9.2;
  const T = {
    en: { h: ["Pallet Truck & Forks", "Drive & Lift Systems", "Active Stage"],
      lbl: ["Controller", "EM Brake", "Hyd Lift", "Regen", "Safety"],
      st: ["KEY ON PWR", "ENTER LOAD", "HYD LIFT", "STEER REGEN", "BELLY STOP", "LOWER CHG"] },
    "zh-TW": { h: ["電動搬運車與牙叉", "驅動與油壓系統", "目前步驟"],
      lbl: ["控制器", "電磁煞車", "油壓舉升", "動能回充", "防撞安全"],
      st: ["開電啟動", "下壓進叉", "油壓舉升", "轉向回充", "防撞反轉", "降叉充電"] },
    id: { h: ["Truk Palet & Garpu", "Sistem Penggerak", "Tahap Aktif"],
      lbl: ["Kontroler", "Rem EM", "Angkat Hyd", "Regen", "Pengaman"],
      st: ["NYALA DAYA", "MASUK PALET", "ANGKAT HYD", "BELOK REGEN", "TOMBOL PERUT", "TURUN CAS"] },
    ja: { h: ["電動パレットとフォーク", "駆動・油圧系統", "現在の工程"],
      lbl: ["コントローラ", "電磁ブレーキ", "油圧リフト", "回生制動", "安全反転"],
      st: ["電源オン", "パレット進入", "油圧上昇", "走行・回生", "ベリー安全", "下降・充電"] },
    fr: { h: ["Transpalette & Fourches", "Systèmes Traction", "Étape Active"],
      lbl: ["Variateur", "Frein EM", "Levage", "Régén.", "Sécurité"],
      st: ["MISE SOUS", "ENTRÉE", "LEVAGE HYD", "ROULAGE", "ANTI-ÉCRAS.", "CHARGE"] },
  }[lg] || {
    h: ["Pallet Truck & Forks", "Drive & Lift Systems", "Active Stage"],
    lbl: ["Controller", "EM Brake", "Hyd Lift", "Regen", "Safety"],
    st: ["KEY ON PWR", "ENTER LOAD", "HYD LIFT", "STEER REGEN", "BELLY STOP", "LOWER CHG"]
  };

  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st === 1 || s.st === 2 || s.st === 4, T.h[0], fs);
  frame(1, s.st === 0 || s.st === 3 || s.st === 5, T.h[1], fs);
  frame(2, false, T.h[2], fs);

  // Col 0: Side-profile stand-on electric pallet truck + forks + pallet load
  {
    const [a, b] = cols[0], sx = a + 8, sw = b - a - 16, gy = H - 18;
    const status = s.belly > 0.3 ? "BELLY REV!" : (s.charge > 0.4 ? "CHARGING" : (s.regen > 0.3 ? "REGEN ON" : (s.lift > 0.5 ? "FORKS UP" : "READY")));
    fit(status, sx, small ? 28 : 31, sw * 0.56, fs2, true, "left", s.belly > 0.3 ? "#dc2626" : accent);
    fit(s.charge > 0.4 ? "24V CHG" : (s.power > 0.3 ? "BDI 88%" : "KEY OFF"), sx + sw, small ? 28 : 31, sw * 0.42, fs2, true, "right", s.charge > 0.4 ? "#7c3aed" : C.mute);

    g.strokeStyle = "rgba(100,116,139,0.32)"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(sx, gy); g.lineTo(sx + sw, gy); g.stroke();

    const ux = sx + sw * 0.24, uw = sw * 0.22, uh = small ? 22 : 26, uy = gy - uh - 4;
    const fx = ux + uw, fw = sw * 0.46, fy = gy - 6 - s.lift * 7;
    // Stand-on platform behind drive unit
    g.fillStyle = "#334155"; g.fillRect(ux - 14, gy - 6, 14, 3);
    // Orange power unit housing
    g.fillStyle = "#ea580c"; g.strokeStyle = "#9a3412"; g.lineWidth = 1.1;
    g.fillRect(ux, uy, uw, uh); g.strokeRect(ux, uy, uw, uh);
    // Tiller arm tilting
    g.strokeStyle = "#1e293b"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(ux + 4, uy + 6); g.lineTo(ux - 8 - s.tiller * 8, uy - 10 + s.tiller * 8); g.stroke();
    // Forks + load rollers + wooden pallet + box
    g.fillStyle = "#475569"; g.fillRect(fx, fy, fw, 4);
    g.fillStyle = "#b45309"; g.fillRect(fx + 6, fy - 5, fw - 10, 5);
    g.fillStyle = "#d97706"; g.fillRect(fx + 10, fy - 18, fw - 18, 13);
    // Wheels
    g.fillStyle = "#0f172a";
    g.beginPath(); g.arc(ux + uw * 0.45, gy - 4, 4.5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(fx + fw - 8, gy - 3, 3.0, 0, Math.PI * 2); g.fill();
    fit("24V ELECTRIC PALLET TRUCK", sx + sw * 0.5, H - 7, sw, fs2 - 0.5, true, "center", "#ea580c");
  }

  // Col 1: Drive & Lift telemetry bars (exact postalTruck spacing)
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16, yStart = small ? 26 : 30, rowH = small ? 13.5 : 15;
    const rows = [
      [T.lbl[0], s.power,    s.power > 0.5 ? "MOSFET" : "OFF", "#2563eb"],
      [T.lbl[1], s.brakeOff, s.brakeOff > 0.5 ? "OPEN" : "LOCK", "#0d9488"],
      [T.lbl[2], s.lift,     s.lift > 0.7 ? "RAISED" : (s.lift > 0.1 ? "LIFT" : "LOW"), "#ea580c"],
      [T.lbl[3], s.regen,    s.regen > 0.3 ? "CHARGE" : "STBY", "#16a34a"],
      [T.lbl[4], s.belly,    s.belly > 0.3 ? "REV!" : "SAFE", "#dc2626"],
    ];
    rows.forEach(([lbl, frac, val, col], i) => {
      const ry = yStart + i * rowH;
      fit(lbl, x0, ry + 5, w * 0.34, fs2 - 0.4, false, "left", C.mute);
      const bx = x0 + w * 0.35, bw = w * 0.38;
      g.fillStyle = "rgba(100,116,139,0.20)"; g.fillRect(bx, ry, bw, 5);
      g.fillStyle = col; g.fillRect(bx, ry, bw * _ep(frac), 5);
      fit(val, x0 + w, ry + 5, 44, fs2 - 0.5, true, "right", frac > 0.2 ? col : C.mute);
    });
    fit(s.charge > 0.4 ? "ANDERSON: CHG" : "AC TRACTION", x0, H - 7, w * 0.54, fs2 - 0.5, true, "left", s.charge > 0.4 ? "#7c3aed" : C.mute);
    fit("NO MAST · LOW", x0 + w, H - 7, w * 0.44, fs2 - 0.5, true, "right", C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots (exact postalTruck geometry)
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintElectricPalletTruck.cols = [0.36, 0.38, 0.26];
export const makeElectricPalletTruckHud = () => makeHud("electricPalletTruck", "pallet-hud", "🔋", "Hide / show diagram", paintElectricPalletTruck);


// ═══ v119: AIRPORT BAGGAGE TRACTOR & 3-DOLLY TRAIN (行李牽引車) ═══
export const BAGGAGE_T = 30.0;
export const BAGGAGE_STEPS = [[0, 5], [5, 10], [10, 15], [15, 20], [20, 25], [25, 30]];

export function baggageState(t) {
  const u = ((t % BAGGAGE_T) + BAGGAGE_T) % BAGGAGE_T;
  const st = Math.min(5, Math.floor(u / 5));
  const f = (u - st * 5) / 5;
  const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  let beacon = 0, drive = 0, reverse = 0, hitch1 = 0, chain23 = 0, steer = 0, brake = 1, curtain = 0, unload = 0, batt = 92;
  if (st === 0) {
    // 1. Start tractor; beacon & tow lights illuminate
    beacon = sm(0.08, 0.45, f);
    brake = 1;
    batt = 92;
  } else if (st === 1) {
    // 2. Reverse to dolly 1; lower drawbar onto pintle & insert pin (brake releases)
    beacon = 1;
    reverse = sm(0.05, 0.45, f);
    hitch1 = sm(0.42, 0.85, f);
    brake = 1 - sm(0.55, 0.90, f);
    batt = 91;
  } else if (st === 2) {
    // 3. Chain dollies 2 & 3 together via rear coupling hooks & pins
    beacon = 1;
    reverse = 1;
    hitch1 = 1;
    chain23 = sm(0.10, 0.85, f);
    brake = 0;
    batt = 90;
  } else if (st === 3) {
    // 4. Tow 3-dolly train on apron with turntable fifth-wheel steering turn
    beacon = 1;
    reverse = 1;
    hitch1 = 1;
    chain23 = 1;
    brake = 0;
    drive = sm(0.05, 0.25, f) * (1 - 0.15 * sm(0.85, 1.0, f));
    steer = Math.sin(f * Math.PI * 2) * 0.42;
    batt = Math.round(90 - f * 4);
  } else if (st === 4) {
    // 5. Park at aircraft; raise drawbar to engage parking brake & roll up side curtains
    beacon = 1;
    reverse = 1;
    hitch1 = 1 - sm(0.15, 0.55, f);
    chain23 = 1;
    brake = sm(0.25, 0.60, f);
    curtain = sm(0.45, 0.92, f);
    batt = 86;
  } else {
    // 6. Unload bags across deck rollers, close curtains & prepare to return
    beacon = 1;
    reverse = 1;
    hitch1 = sm(0.75, 0.96, f);
    chain23 = 1;
    brake = 1 - sm(0.78, 0.96, f);
    curtain = 1 - sm(0.68, 0.92, f);
    unload = sm(0.08, 0.62, f);
    drive = sm(0.82, 0.98, f) * 0.45;
    batt = 85;
  }
  return { st, f, beacon, drive, reverse, hitch1, chain23, steer, brake, curtain, unload, batt };
}

const BAGGAGE_TR = {
  en: {
    t: ["Baggage Train", "Tractor & Dolly Systems", "Active Stage"],
    st: ["START BEACON", "PINTLE HITCH", "CHAIN DOLLIES", "APRON TURN", "BRAKE & OPEN", "ROLLER UNLOAD"],
    lbl: ["Drive", "Beacon", "Pintle", "Brake", "Unload"],
  },
  "zh-TW": {
    t: ["行李拖車列車", "牽引車與拖車系統", "當前階段"],
    st: ["啟動警示燈", "倒車掛鉤", "串聯三節車", "機坪轉彎", "煞車開簾", "滾輪卸貨"],
    lbl: ["電動驅動", "警示燈", "牽引掛鉤", "拖桿煞車", "滾輪卸載"],
  },
  id: {
    t: ["Rangkaian Bagasi", "Sistem Traktor & Dolly", "Tahap Aktif"],
    st: ["NYALAKAN SUAR", "KAIT PINTLE", "SAMBUNG DOLLY", "BELOK APRON", "REM & BUKA", "BONGKAR ROL"],
    lbl: ["Penggerak", "Suar", "Pintle", "Rem", "Bongkar"],
  },
  ja: {
    t: ["手荷物列車", "トラクター＆ドリー", "稼働段階"],
    st: ["始動・警告灯", "連結ピン装着", "3台連結", "エプロン旋回", "駐車ブレーキ", "ローラー荷降"],
    lbl: ["電動駆動", "警告灯", "連結器", "ブレーキ", "荷降ろし"],
  },
  fr: {
    t: ["Train à bagages", "Tracteur & chariots", "Phase active"],
    st: ["GYROPHARE", "ATTELAGE", "CHAÎNAGE x3", "VIRAGE PISTE", "FREIN & BÂCHE", "DÉCHARGEMENT"],
    lbl: ["Traction", "Gyrophare", "Attelage", "Frein", "Décharge"],
  },
};

const _bg = (v) => Math.max(0, Math.min(1, v));

function paintBaggageTractor(g, W, H, t, { C, fit, lg, small, cols, frame }) {
  const T = BAGGAGE_TR[lg] || BAGGAGE_TR.en;
  const s = baggageState(t);
  const fs = small ? 8.8 : 9.8, fs2 = small ? 8.0 : 8.8;
  g.save();
  g.textBaseline = "alphabetic";
  frame(0, s.st === 1 || s.st === 2 || s.st === 4, T.t[0], fs);
  frame(1, s.st === 0 || s.st === 3 || s.st === 5, T.t[1], fs);
  frame(2, false, T.t[2], fs);
  g.restore();
  const accent = ["#d97706", "#0284c7", "#0d9488", "#16a34a", "#ea580c", "#7c3aed"][s.st];
  g.save();

  // Col 0: Side-profile mini diagram of Tractor + 3 Baggage Dollies
  {
    const [a, b] = cols[0], x0 = a + 8, w = b - a - 16, yBase = H - 22;
    const statusTxt = s.unload > 0.2 ? "UNLOADING" : s.curtain > 0.3 ? "CURTAINS OPEN" : s.drive > 0.2 ? "TOWING x3" : s.hitch1 > 0.5 ? "COUPLED" : "STANDBY";
    const statusCol = s.unload > 0.2 ? "#7c3aed" : s.drive > 0.2 ? "#16a34a" : "#d97706";
    fit(statusTxt, x0, small ? 30 : 34, w * 0.58, fs2, true, "left", statusCol);
    fit("BATT " + s.batt + "%", x0 + w, small ? 30 : 34, w * 0.42, fs2, true, "right", C.mute);
    // Apron line
    g.strokeStyle = C.grid; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x0, yBase); g.lineTo(x0 + w, yBase); g.stroke();
    // Tractor (left)
    const tx = x0 + 4 + (1 - s.reverse) * 8;
    const tw = Math.min(26, w * 0.22);
    g.fillStyle = "#f59e0b"; g.fillRect(tx, yBase - 12, tw, 9);
    g.strokeStyle = "#334155"; g.lineWidth = 1.2;
    g.strokeRect(tx + 5, yBase - 21, tw - 9, 9); // ROPS canopy
    if (s.beacon > 0.2) { g.fillStyle = "#f97316"; g.beginPath(); g.arc(tx + tw * 0.5, yBase - 23, 2.5, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#0f172a";
    g.beginPath(); g.arc(tx + 5, yBase - 2, 2.8, 0, Math.PI * 2); g.arc(tx + tw - 5, yBase - 2, 3.2, 0, Math.PI * 2); g.fill();
    // 3 Dollies (right)
    const dGap = 4;
    const dw = Math.max(14, Math.min(22, (w - tw - 24) / 3));
    const dStart = x0 + tw + 18;
    for (let i = 0; i < 3; i++) {
      const dx = dStart + i * (dw + dGap);
      // Drawbar
      g.strokeStyle = (i === 0 ? s.hitch1 : s.chain23) > 0.5 ? "#16a34a" : "#94a3b8";
      g.lineWidth = 1.4;
      g.beginPath();
      if (i === 0 && s.brake > 0.5) { g.moveTo(dx, yBase - 6); g.lineTo(dx - 5, yBase - 16); }
      else { g.moveTo(dx, yBase - 5); g.lineTo(dx - dGap - 1, yBase - 5); }
      g.stroke();
      // Dolly deck & curtains
      g.fillStyle = "#64748b"; g.fillRect(dx, yBase - 6, dw, 3);
      const curtH = Math.max(2, 11 * (1 - s.curtain * 0.78));
      g.fillStyle = "rgba(14,165,233,0.45)"; g.fillRect(dx + 1, yBase - 17, dw - 2, curtH);
      g.strokeStyle = "#334155"; g.lineWidth = 0.9; g.strokeRect(dx + 1, yBase - 17, dw - 2, 11);
      // Bags inside / unloading
      if (s.unload < 0.75) {
        g.fillStyle = i === 0 ? "#ef4444" : i === 1 ? "#2563eb" : "#10b981";
        g.fillRect(dx + 3 + s.unload * 4, yBase - 11, dw - 6, 4.5);
      }
      g.fillStyle = "#0f172a";
      g.beginPath(); g.arc(dx + 4, yBase - 1.8, 2.0, 0, Math.PI * 2); g.arc(dx + dw - 4, yBase - 1.8, 2.0, 0, Math.PI * 2); g.fill();
    }
    fit("2-SEAT TUG + 3 DOLLIES", x0 + w / 2, H - 7, w, fs2 - 0.6, true, "center", "#d97706");
  }

  // Col 1: Tractor & Dolly Telemetry Bars
  {
    const [a, b] = cols[1], x0 = a + 8, w = b - a - 16;
    const rows = [
      [T.lbl[0], s.drive > 0.05 ? s.drive : s.reverse * 0.35, s.drive > 0.15 ? "TOW" : s.reverse > 0.1 && s.st === 1 ? "REV" : "IDLE", "#16a34a"],
      [T.lbl[1], s.beacon, s.beacon > 0.4 ? "FLASH" : "OFF", "#f59e0b"],
      [T.lbl[2], (s.hitch1 + s.chain23) * 0.5, s.chain23 > 0.6 ? "3x PIN" : s.hitch1 > 0.6 ? "1x PIN" : "OPEN", "#0284c7"],
      [T.lbl[3], s.brake, s.brake > 0.5 ? "LOCK" : "FREE", s.brake > 0.5 ? "#dc2626" : "#0d9488"],
      [T.lbl[4], s.unload > 0.05 ? s.unload : s.curtain * 0.4, s.unload > 0.2 ? "ROLL" : s.curtain > 0.3 ? "OPEN" : "SHUT", "#7c3aed"],
    ];
    const topY = small ? 28 : 30, rowH = small ? 13.5 : 15;
    rows.forEach(([name, frac, val, col], idx) => {
      const ry = topY + idx * rowH;
      fit(name, x0, ry + 5, w * 0.33, fs2 - 0.5, false, "left", C.mute);
      const bx = x0 + w * 0.35, bw = w * 0.38;
      g.fillStyle = "rgba(100,116,139,0.20)"; g.fillRect(bx, ry, bw, 5);
      g.fillStyle = col; g.fillRect(bx, ry, bw * _bg(frac), 5);
      fit(val, x0 + w, ry + 5, 44, fs2 - 0.5, true, "right", frac > 0.2 ? col : C.mute);
    });
    fit(Math.abs(s.steer) > 0.05 ? "5TH-WHEEL TURN" : "BALLAST TRACTION", x0, H - 7, w * 0.56, fs2 - 0.5, true, "left", Math.abs(s.steer) > 0.05 ? "#16a34a" : C.mute);
    fit("48V GSE · APRON", x0 + w, H - 7, w * 0.42, fs2 - 0.5, true, "right", C.mute);
  }

  // Col 2: Active Stage Pill & 6 Dots
  {
    const [a, b] = cols[2], cx = (a + b) / 2, pw = b - a - 14;
    g.strokeStyle = accent; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(cx - pw / 2, small ? 36 : 42, pw, 24, 6); g.stroke();
    fit(T.st[s.st], cx, (small ? 36 : 42) + 16, pw - 8, fs - 0.8, true, "center", accent);
    const dotSpan = Math.min(pw - 8, 80), dx = dotSpan / 5;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i === s.st ? accent : "rgba(100,116,139,0.28)";
      g.beginPath(); g.arc(cx - dotSpan / 2 + i * dx, small ? 74 : 82, i === s.st ? 3.2 : 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}
paintBaggageTractor.cols = [0.36, 0.38, 0.26];
export const makeBaggageTractorHud = () => makeHud("baggageTractor", "baggage-hud", "🧳", "Hide / show diagram", paintBaggageTractor);
