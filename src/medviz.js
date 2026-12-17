// v17: live 2D diagram panels (HUD) for the X-ray machine and the ultrasound machine, synced to the 3D loop time tc
const TAU = Math.PI * 2;
const c01 = (x) => Math.max(0, Math.min(1, x));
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
