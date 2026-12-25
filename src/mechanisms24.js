import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  TROMBONE_T, TROMBONE_STEPS, tromboneState, HARMONICA_T, HARMONICA_STEPS, harmonicaState, BAGPIPE_T, BAGPIPE_STEPS, bagpipeState,
  makeTromboneHud, makeHarmonicaHud, makeBagpipeHud,
} from "./medviz.js";

// ── v57: auto-sized, non-clipping step labels (same helper as mechanisms23.js v56) ──
const LABEL_CAM = { cam: null };
function mkLabel24(parent, text, color, x, y, z, w = 0.22) {
  const m = document.createElement("canvas").getContext("2d"); m.font = "bold 44px system-ui, sans-serif";
  const tw = m.measureText(text).width;
  const cw = Math.ceil(tw + 64), ch = 104;
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.84)"; g.strokeStyle = color; g.lineWidth = 6;
  g.beginPath(); g.roundRect(4, 4, cw - 8, ch - 8, 26); g.fill(); g.stroke();
  g.fillStyle = color; g.font = "bold 44px system-ui, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, cw / 2, ch / 2 + 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  const ww = w * (cw / 256) * 0.92;
  s.scale.set(ww, ww * ch / cw, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {};
  s.userData.aspect = cw / ch;
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM.cam = cam; };
  parent.add(s); return s;
}
const fadeLb24 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels24(arr, ph) {
  const cam = LABEL_CAM.cam;
  if (!cam || typeof window === "undefined") return;
  const W = window.innerWidth, H = window.innerHeight, mob = W <= 860;
  let x0 = 8, x1 = W - 8, y0 = 8, y1 = H - 8;
  if (mob) {
    const mb = document.getElementById("mechbar"), sb = document.getElementById("stepbar");
    if (mb) { const r = mb.getBoundingClientRect(); if (r.height > 0 && r.bottom > 0 && r.bottom < H * 0.5) y0 = r.bottom + 6; }
    if (sb) { const r = sb.getBoundingClientRect(); if (r.height > 0 && r.top > H * 0.4) y1 = r.top - 6; }
  }
  for (const sel of [".topbar", "#mechbar"]) {
    const el = document.querySelector(sel); if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.bottom > 0 && r.bottom < H * 0.45 && r.width > W * 0.3) y0 = Math.max(y0, r.bottom + 6);
  }
  if (!mob) {
    for (const sel of ["#sidebar", "#info"]) {
      const el = document.querySelector(sel); if (!el) continue;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (r.width < 20 || r.height < 20 || cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
      if (r.left < W * 0.3 && r.right < W * 0.5) x0 = Math.max(x0, r.right + 8);
      if (r.right > W * 0.7 && r.left > W * 0.5) x1 = Math.min(x1, r.left - 8);
    }
    const sb = document.getElementById("stepbar");
    if (sb) { const r = sb.getBoundingClientRect(); if (r.height > 0 && r.top > H * 0.4) y1 = Math.min(y1, r.top - 6); }
  }
  cam.updateMatrixWorld();
  const e = cam.matrixWorld.elements;
  _lr.set(e[0], e[1], e[2]).normalize(); _lu.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv);
    const dist = cam.position.distanceTo(_lv);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr.clone().multiplyScalar(dx * wpp).addScaledVector(_lu, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}
function glowMat(c, o = 0.45) {
  return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
}
function glow(parent, geo, c, o) {
  const m = new THREE.Mesh(geo, glowMat(c, o));
  m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m;
}
function setEm(mat, color, k) {
  if (!mat || !mat.emissive || mat.userData.hl) return;
  mat.emissive.setRGB(color[0], color[1], color[2]);
  mat.emissiveIntensity = k;
}
function own(K, id, mesh, parent) {
  mesh.userData.part = id;
  if (!K.parts[id]) K.group(id);
  (parent || K.group(id)).add(mesh);
  K.parts[id].meshes.push(mesh);
  return mesh;
}
const V3 = (p) => new THREE.Vector3(...p);
function alignY(mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(dir).normalize());
  return mesh;
}
function rod(parent, K, id, a, b, r, mat, seg = 10, r2 = r) {
  const A = V3(a), B = V3(b), d = new THREE.Vector3().subVectors(B, A);
  const m = own(K, id, new THREE.Mesh(cyl(r, d.length(), seg, r2), mat), parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  return m;
}
function waveRibbon(parent, pts, color, halfW = 0.003) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3));
  const N = 90, pos = new Float32Array((N + 1) * 2 * 3), idx = [];
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, glowMat(color, 0.0));
  mesh.renderOrder = 30; mesh.raycast = () => {}; mesh.frustumCulled = false; parent.add(mesh);
  const tan = new THREE.Vector3(), nrm = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
  return {
    mesh, curve,
    update(fn) {
      for (let i = 0; i <= N; i++) {
        const u = i / N, p = curve.getPointAt(u);
        curve.getTangentAt(u, tan); nrm.crossVectors(tan, up).normalize();
        const o = fn(u);
        pos[i * 6] = p.x + nrm.x * o; pos[i * 6 + 1] = p.y + nrm.y * o; pos[i * 6 + 2] = p.z + nrm.z * o;
        pos[i * 6 + 3] = p.x - nrm.x * o; pos[i * 6 + 4] = p.y - nrm.y * o; pos[i * 6 + 5] = p.z - nrm.z * o;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
function slabZ(shape, d, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g;
}
function polyShape(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }

// ═══════════════════════════════════════════════════════════════════════════════
// #95 長號 Tenor Trombone (telescoping U-slide, 7 positions & F-attachment rotor) — v57 authentic rebuild
// Layout (real tenor trombone): mouthpiece at the LEFT end of the upper tube, slide bow at the RIGHT end,
// bell section returning from the lower tube on the left and flaring to the RIGHT above the slide.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildTrombone() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.0, 0); rootG.rotation.x = -0.2; rootG.scale.setScalar(1.15); K.root.add(rootG);

  const brassSolid = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.95, roughness: 0.22, clearcoat: 0.4 });
  const brassDark = new THREE.MeshPhysicalMaterial({ color: 0xb98c36, metalness: 0.95, roughness: 0.3, clearcoat: 0.3 });
  const brassCut = new THREE.MeshPhysicalMaterial({ color: 0xe0b657, metalness: 0.9, roughness: 0.28, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide });
  const nickel = new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.1, clearcoat: 0.5 });
  const nickelDark = new THREE.MeshPhysicalMaterial({ color: 0xaeb5be, metalness: 1, roughness: 0.22 });
  const cork = new THREE.MeshPhysicalMaterial({ color: 0xc9a36a, roughness: 0.9 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const tb = (pts, r, parent, id, mat, seg = 48) => own(K, id, new THREE.Mesh(tube(pts, r, seg), mat), parent);
  const xTube = (parent, id, x0, x1, y, z, r, mat, open = true) => { const m = own(K, id, new THREE.Mesh(cyl(r, Math.abs(x1 - x0), 24, r, open), mat), parent); m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2, y, z); return m; };
  const ringX = (parent, id, x, y, z, r, t, mat) => { const m = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 28), mat), parent); m.rotation.y = Math.PI / 2; m.position.set(x, y, z); return m; };
  const ball = (parent, id, x, y, z, r, mat) => { const m = own(K, id, new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat), parent); m.position.set(x, y, z); return m; };
  const collarX = (parent, id, x, y, z, r, len, mat) => xTube(parent, id, x - len / 2, x + len / 2, y, z, r, mat, false);
  const arcXY = (cx, cy, R, a0, a1, n, z = 0) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z]); } return p; };
  // turned brace profile (baluster) between two tubes
  const turnedBrace = (parent, id, x, y0, y1, z, mat) => {
    const L = y1 - y0;
    const m = own(K, id, new THREE.Mesh(lathe([[0, 0], [0.0042, 0], [0.0042, L * 0.07], [0.0027, L * 0.15], [0.0027, L * 0.38], [0.0038, L * 0.45], [0.0038, L * 0.55], [0.0027, L * 0.62], [0.0027, L * 0.85], [0.0042, L * 0.93], [0.0042, L], [0, L]], 16), mat), parent);
    m.position.set(x, y0, z); return m;
  };

  const YU = 0.034, YL = -0.034, RB = 0.034;
  const RI = 0.0062;          // chrome inner slide tube radius
  const RO = 0.0080;          // outer slide tube radius
  const XL = -0.20;           // left end of the slide section (mouthpiece / bell-section end)
  const XR = 0.30;            // right (open) end of the inner slide tubes, inside the outer slide
  const XS = 0.355;           // centre of the outer-slide U-bow when closed (bow moves RIGHT as the slide extends)

  // ── 1. mouthpiece: cup mouthpiece with shank, buzzing lips ──
  const mpG = K.group("mouthpiece"); rootG.add(mpG);
  {
    // profile along +Y → rotate so it runs toward −X; rim at the left
    const prof = [[0.0022, 0], [0.0042, 0.004], [0.0046, 0.022], [0.0052, 0.03], [0.0062, 0.036], [0.0105, 0.043], [0.0148, 0.049], [0.0152, 0.0535],
      [0.0138, 0.0552], [0.0104, 0.0548], [0.0092, 0.051], [0.0072, 0.044], [0.0052, 0.036], [0.0036, 0.02], [0.0032, 0.0]];
    const cup = own(K, "mouthpiece", new THREE.Mesh(lathe(prof, 40), brassSolid), mpG);
    cup.rotation.z = Math.PI / 2; cup.position.set(-0.392, YU, 0);
    ringX(mpG, "mouthpiece", -0.4465, YU, 0, 0.0146, 0.0011, brassDark);
    collarX(mpG, "mouthpiece", -0.398, YU, 0, 0.0056, 0.006, brassDark);
  }
  [0.0058, -0.0058].forEach((dy) => { const l = own(K, "mouthpiece", new THREE.Mesh(rbox(0.007, 0.0095, 0.027, 0.003), lipMat), mpG); l.position.set(-0.451, YU + dy, 0); });
  const lipGlow = glow(mpG, new THREE.RingGeometry(0.012, 0.018, 28), 0xfb7185, 0); lipGlow.rotation.y = Math.PI / 2; lipGlow.position.set(-0.449, YU, 0);

  // ── 2. innerSlides: receiver, tapered leadpipe, chrome inner tubes with stockings, first (hand) brace ──
  const isG = K.group("innerSlides"); rootG.add(isG);
  {
    const rcv = own(K, "innerSlides", new THREE.Mesh(lathe([[0.0046, 0], [0.0074, 0.0], [0.0078, 0.028], [0.0069, 0.034], [0.0046, 0.034]], 28), brassSolid), isG);
    rcv.rotation.z = Math.PI / 2; rcv.position.set(-0.392, YU, 0);
    collarX(isG, "innerSlides", -0.39, YU, 0, 0.0084, 0.005, brassDark);
  }
  // leadpipe: gently tapered brass tube from the receiver to the upper inner slide
  { const lp = own(K, "innerSlides", new THREE.Mesh(cyl(0.0062, 0.2, 24, 0.0070), brassSolid), isG); lp.rotation.z = -Math.PI / 2; lp.position.set(-0.292, YU, 0); }
  collarX(isG, "innerSlides", XL + 0.002, YU, 0, 0.0076, 0.008, brassDark);
  // chrome-plated inner slide tubes (fixed)
  xTube(isG, "innerSlides", XL, XR, YU, 0, RI, nickel);
  xTube(isG, "innerSlides", XL, XR, YL, 0, RI, nickel);
  // stockings: slightly enlarged chrome sleeves at the open (right) ends of the inner tubes
  [YU, YL].forEach((y) => {
    xTube(isG, "innerSlides", XR - 0.036, XR, y, 0, RI + 0.0009, nickel, false);
    ringX(isG, "innerSlides", XR - 0.036, y, 0, RI + 0.0009, 0.0006, nickelDark);
    ringX(isG, "innerSlides", XR - 0.0005, y, 0, RI + 0.0004, 0.0007, nickelDark);
  });
  // first slide brace (left hand) with finger hook
  turnedBrace(isG, "innerSlides", XL + 0.035, YL, YU, 0, brassSolid);
  { const hook = own(K, "innerSlides", new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0016, 8, 24, Math.PI * 1.5), brassSolid), isG); hook.position.set(XL + 0.04, 0.004, 0.004); hook.rotation.y = 0.2; }

  // ── 3. outerSlide: moving outer brass tubes with end ferrules ──
  const osG = K.group("outerSlide"); rootG.add(osG);
  xTube(osG, "outerSlide", XL + 0.012, XS, YU, 0, RO, brassSolid);
  xTube(osG, "outerSlide", XL + 0.012, XS, YL, 0, RO, brassSolid);
  [YU, YL].forEach((y) => {
    collarX(osG, "outerSlide", XL + 0.014, y, 0, RO + 0.0016, 0.005, brassDark);
    collarX(osG, "outerSlide", XS - 0.004, y, 0, RO + 0.0009, 0.006, brassDark);
  });

  // ── 4. slideBow: U-bow at the right end, bow brace, slide lock ring & lever, lever water key ──
  const sbG = K.group("slideBow"); osG.add(sbG);
  tb([[XS - 0.006, YU, 0], ...arcXY(XS, 0, RB, Math.PI / 2, -Math.PI / 2, 36), [XS - 0.006, YL, 0]], RO, sbG, "slideBow", brassSolid, 56);
  // slide end knob / bumper on the outside of the bow
  { const kb = own(K, "slideBow", new THREE.Mesh(lathe([[0, 0], [0.004, 0], [0.0055, 0.003], [0.004, 0.006], [0, 0.006]], 16), brassDark), sbG); kb.rotation.z = -Math.PI / 2; kb.position.set(XS + RB - 0.001, 0, 0); }
  turnedBrace(sbG, "slideBow", XS - 0.024, YL + 0.004, YU - 0.004, 0, brassSolid);
  // slide lock: ring clamp on the bow brace with thumb lever
  { const lr = own(K, "slideBow", new THREE.Mesh(new THREE.TorusGeometry(0.0046, 0.0014, 8, 22), nickel), sbG); lr.rotation.x = Math.PI / 2; lr.position.set(XS - 0.024, 0.012, 0); }
  rod(sbG, K, "slideBow", [XS - 0.024, 0.012, 0.004], [XS - 0.036, 0.02, 0.012], 0.0013, nickel, 8);
  ball(sbG, "slideBow", XS - 0.037, 0.0205, 0.0125, 0.0024, nickel);
  // lever water key at the bow, on the lower outside of the crook
  const wkPiv = new THREE.Group(); wkPiv.position.set(XS + RB - 0.004, YL + 0.012, 0.0075); sbG.add(wkPiv);
  {
    const saddle = own(K, "slideBow", new THREE.Mesh(cyl(0.0034, 0.007, 14), brassDark), sbG); saddle.rotation.z = Math.PI / 2; saddle.position.set(XS + RB + 0.001, YL + 0.004, 0.0045);
    rod(wkPiv, K, "slideBow", [0, 0, 0], [0.006, -0.009, 0], 0.0014, brassSolid, 8);
    const pad = own(K, "slideBow", new THREE.Mesh(cyl(0.0046, 0.0022, 16), brassSolid), wkPiv); pad.rotation.z = Math.PI / 2; pad.position.set(0.0075, -0.0095, 0);
    const corkPad = own(K, "slideBow", new THREE.Mesh(cyl(0.0038, 0.0014, 16), cork), wkPiv); corkPad.rotation.z = Math.PI / 2; corkPad.position.set(0.0058, -0.0095, 0);
    const lever = own(K, "slideBow", new THREE.Mesh(rbox(0.004, 0.016, 0.005, 0.0015), brassSolid), wkPiv); lever.position.set(-0.001, 0.008, 0); lever.rotation.z = 0.25;
    const spr = own(K, "slideBow", new THREE.Mesh(helix(0.0026, 0.005, 3, 0.0005), K.mat("slideBow", "steel")), sbG); spr.rotation.x = Math.PI / 2; spr.position.set(XS + RB - 0.004, YL + 0.012, 0.0105);
  }

  // ── 5. slideBrace: second slide brace gripped by the right hand ──
  const sbrG = K.group("slideBrace"); osG.add(sbrG);
  {
    const hx = XL + 0.075;
    turnedBrace(sbrG, "slideBrace", hx, YL, YU, 0, brassSolid);
    [YU, YL].forEach((y) => { const f = own(K, "slideBrace", new THREE.Mesh(cyl(RO + 0.0008, 0.006, 18, RO + 0.0008, true), brassDark), sbrG); f.position.set(hx, y, 0); });
    const fr = own(K, "slideBrace", new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0016, 8, 24), brassSolid), sbrG); fr.position.set(hx + 0.009, -0.004, 0.003);
  }

  // position marks 1..7 along the slide path (bow moves right)
  const marks = [];
  const POS = [0, 0.036, 0.074, 0.114, 0.156, 0.2, 0.246];
  for (let i = 0; i < 7; i++) {
    const mk = glow(rootG, new THREE.SphereGeometry(0.004, 10, 10), 0x38bdf8, 0);
    mk.userData.x0 = XS + RB + 0.022 + POS[i];
    mk.position.set(mk.userData.x0, YL - 0.03, 0.0);
    marks.push(mk);
  }

  // ── 6. fAttachment: cutaway rotary valve, thumb trigger, linkage and auxiliary F loop ──
  const faG = K.group("fAttachment"); rootG.add(faG);
  const RX = -0.245, RY = YL, RZ = -0.012;
  const casing = own(K, "fAttachment", new THREE.Mesh(cyl(0.0195, 0.04, 32, 0.0195, true), brassCut), faG); casing.rotation.x = Math.PI / 2; casing.position.set(RX, RY, RZ);
  [1, -1].forEach((s) => { const cap = own(K, "fAttachment", new THREE.Mesh(lathe([[0, 0], [0.0205, 0], [0.0205, 0.003], [0.012, 0.0055], [0.004, 0.0065], [0, 0.0065]], 32), brassSolid), faG); cap.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; cap.position.set(RX, RY, RZ + s * 0.02); });
  { const sp = own(K, "fAttachment", new THREE.Mesh(cyl(0.0026, 0.012, 12), nickel), faG); sp.rotation.x = Math.PI / 2; sp.position.set(RX, RY, RZ - 0.028); }
  const rotor = new THREE.Group(); rotor.position.set(RX, RY, RZ); faG.add(rotor);
  { const rot = own(K, "fAttachment", new THREE.Mesh(cyl(0.0175, 0.034, 32), new THREE.MeshPhysicalMaterial({ color: 0xe8c56a, metalness: 1, roughness: 0.2 })), rotor); rot.rotation.x = Math.PI / 2; }
  tb([[-0.0175, 0.0, 0.012], [-0.008, 0.0, 0.004], [0.008, 0.0, -0.004], [0.0175, 0.0, -0.012]], 0.0052, rotor, "fAttachment", brassDark, 20);
  tb([[-0.0175, 0.0, -0.012], [-0.006, 0.006, -0.004], [0.006, 0.006, 0.004], [0.0175, 0.0, 0.012]], 0.0052, rotor, "fAttachment", brassDark, 20);
  { const crank = own(K, "fAttachment", new THREE.Mesh(rbox(0.005, 0.016, 0.003, 0.001), nickel), rotor); crank.position.set(0, 0.009, -0.024); }
  ball(rotor, "fAttachment", 0, 0.016, -0.024, 0.0026, nickel);
  rod(faG, K, "fAttachment", [RX + 0.017, RY, RZ], [RX + 0.034, RY, RZ * 0.5], 0.0066, brassSolid, 18);
  rod(faG, K, "fAttachment", [RX - 0.017, RY, RZ], [RX - 0.034, RY, RZ], 0.0066, brassSolid, 18);
  rod(faG, K, "fAttachment", [RX, RY + 0.017, RZ - 0.012], [RX, RY + 0.03, RZ - 0.014], 0.0066, brassSolid, 18);
  rod(faG, K, "fAttachment", [RX, RY - 0.017, RZ - 0.012], [RX, RY - 0.03, RZ - 0.014], 0.0066, brassSolid, 18);
  // F loop behind the bell section with its own tuning crook
  const fPts = [[RX, RY + 0.028, RZ - 0.014], [RX - 0.004, RY + 0.06, -0.05], [RX + 0.01, RY + 0.1, -0.075], [RX + 0.05, RY + 0.118, -0.085],
    [RX + 0.095, RY + 0.1, -0.085], [RX + 0.118, RY + 0.06, -0.08], [RX + 0.118, RY + 0.012, -0.075], [RX + 0.1, RY - 0.03, -0.07],
    [RX + 0.06, RY - 0.05, -0.06], [RX + 0.02, RY - 0.042, -0.045], [RX, RY - 0.028, RZ - 0.014]];
  tb(fPts, 0.0064, faG, "fAttachment", brassSolid, 80);
  {
    const cx = RX + 0.118;
    xTube(faG, "fAttachment", cx - 0.004, cx + 0.03, RY + 0.06, -0.08, 0.0074, brassSolid);
    xTube(faG, "fAttachment", cx - 0.004, cx + 0.03, RY + 0.012, -0.075, 0.0074, brassSolid);
    tb([[cx + 0.028, RY + 0.06, -0.08], ...arcXY(cx + 0.028, RY + 0.036, 0.024, Math.PI / 2, -Math.PI / 2, 24, -0.0775), [cx + 0.028, RY + 0.012, -0.075]], 0.0074, faG, "fAttachment", brassSolid, 32);
    collarX(faG, "fAttachment", cx + 0.004, RY + 0.06, -0.08, 0.0082, 0.005, brassDark);
    collarX(faG, "fAttachment", cx + 0.004, RY + 0.012, -0.075, 0.0082, 0.005, brassDark);
  }
  const fGlow = glow(faG, tube(fPts, 0.0034, 64), 0xa855f7, 0);
  // thumb trigger beside the first slide brace, linkage rod running back to the rotor crank
  const trigPiv = new THREE.Group(); trigPiv.position.set(XL + 0.012, 0.012, 0.012); faG.add(trigPiv);
  {
    const post = own(K, "fAttachment", new THREE.Mesh(cyl(0.0024, 0.014, 10), brassDark), faG); post.rotation.x = Math.PI / 2; post.position.set(XL + 0.012, 0.012, 0.006);
    rod(faG, K, "fAttachment", [XL + 0.035, 0.0, 0.0], [XL + 0.035, 0.012, 0.006], 0.0018, brassDark, 8);
    const lever = own(K, "fAttachment", new THREE.Mesh(rbox(0.03, 0.005, 0.009, 0.002), brassSolid), trigPiv); lever.position.set(0.014, 0.002, 0.002); lever.rotation.z = -0.12;
    const paddle = own(K, "fAttachment", new THREE.Mesh(lathe([[0, 0], [0.006, 0], [0.0075, 0.002], [0.006, 0.004], [0, 0.004]], 20), brassSolid), trigPiv); paddle.rotation.x = Math.PI / 2; paddle.position.set(0.029, 0.004, 0.004);
    const armL = own(K, "fAttachment", new THREE.Mesh(rbox(0.004, 0.014, 0.003, 0.001), nickel), trigPiv); armL.position.set(-0.002, -0.006, -0.004);
  }
  rod(faG, K, "fAttachment", [XL + 0.01, 0.0, 0.008], [RX + 0.004, RY + 0.016, RZ - 0.024], 0.0012, nickel, 8);
  { const rs = own(K, "fAttachment", new THREE.Mesh(helix(0.005, 0.006, 3, 0.0006), K.mat("fAttachment", "steel")), faG); rs.rotation.x = Math.PI / 2; rs.position.set(RX, RY, RZ - 0.03); }

  // ── 7. bellSection: lower-tube joint & bell lock, gooseneck, main tuning slide, bell stem ──
  const bsG = K.group("bellSection"); rootG.add(bsG);
  // bell lock collar joining the lower outer/inner slide end to the bell section
  collarX(bsG, "bellSection", XL + 0.004, YL, 0, RO + 0.0026, 0.009, nickel);
  xTube(bsG, "bellSection", XL + 0.006, RX + 0.03, YL, 0, 0.0072, brassSolid);
  tb([[RX + 0.032, YL, RZ * 0.5], [RX + 0.03, RY, RZ * 0.6]], 0.007, bsG, "bellSection", brassSolid, 8);
  // rotor → gooseneck curving left and up to the tuning slide
  tb([[RX - 0.032, RY, RZ], [RX - 0.06, RY + 0.004, -0.006], [RX - 0.076, RY + 0.02, 0.0], [RX - 0.08, RY + 0.04, 0.0]], 0.0072, bsG, "bellSection", brassSolid, 32);
  // main tuning slide: U lying on its side, opening to the right, sitting above the slide tubes
  const TY1 = 0.05, TY2 = -0.018, TXB = -0.40, TXR = -0.30;
  tb([[RX - 0.08, RY + 0.04, 0], [RX - 0.08, TY2 - 0.004, 0], [RX - 0.1, TY2, 0], [TXR, TY2, 0]], 0.0078, bsG, "bellSection", brassSolid, 32);
  xTube(bsG, "bellSection", TXB, TXR, TY1, 0, 0.0078, brassSolid);
  xTube(bsG, "bellSection", TXB, TXR, TY2, 0, 0.0078, brassSolid);
  tb([[TXB + 0.004, TY1, 0], ...arcXY(TXB, (TY1 + TY2) / 2, (TY1 - TY2) / 2, Math.PI / 2, Math.PI * 1.5, 32), [TXB + 0.004, TY2, 0]], 0.0078, bsG, "bellSection", brassSolid, 48);
  collarX(bsG, "bellSection", TXR - 0.004, TY1, 0, 0.0088, 0.006, brassDark);
  collarX(bsG, "bellSection", TXR - 0.004, TY2, 0, 0.0088, 0.006, brassDark);
  rod(bsG, K, "bellSection", [TXB + 0.03, TY1 - 0.006, 0], [TXB + 0.03, TY2 + 0.006, 0], 0.0024, brassSolid, 10);
  // upper leg of tuning slide → curves right and up into the bell stem
  const BY = 0.118;
  tb([[TXR - 0.002, TY1, 0], [TXR + 0.03, TY1 + 0.004, 0], [TXR + 0.05, TY1 + 0.02, 0], [TXR + 0.045, TY1 + 0.045, 0], [TXR + 0.02, BY, 0], [TXR + 0.05, BY, 0]], 0.0084, bsG, "bellSection", brassSolid, 40);
  xTube(bsG, "bellSection", TXR + 0.045, -0.12, BY, 0, 0.0088, brassSolid);

  // ── 8. bell: flared spun-brass bell with rim wire & bell brace ──
  const blG = K.group("bell"); rootG.add(blG);
  {
    const prof = [[0.0088, 0], [0.0096, 0.04], [0.0112, 0.08], [0.0145, 0.11], [0.0205, 0.135], [0.030, 0.156], [0.042, 0.173], [0.056, 0.186], [0.069, 0.195], [0.077, 0.2], [0.0795, 0.2025], [0.078, 0.205], [0.073, 0.2045]];
    const bell = own(K, "bell", new THREE.Mesh(lathe(prof, 64), brassSolid), blG);
    bell.rotation.z = -Math.PI / 2; bell.position.set(-0.125, BY, 0);
    const inner = own(K, "bell", new THREE.Mesh(lathe([[0.0084, 0.002], [0.0094, 0.04], [0.011, 0.08], [0.0142, 0.11], [0.0202, 0.135], [0.0296, 0.156], [0.0416, 0.173], [0.0556, 0.186], [0.0686, 0.195], [0.0766, 0.2], [0.0775, 0.202]], 64), brassDark), blG);
    inner.rotation.z = -Math.PI / 2; inner.position.set(-0.125, BY, 0);
  }
  const bellRim = own(K, "bell", new THREE.Mesh(new THREE.TorusGeometry(0.0788, 0.0026, 10, 64), brassDark), blG); bellRim.rotation.y = Math.PI / 2; bellRim.position.set(0.0795, BY, 0);
  // bell brace: vertical stay from the bell throat down to the slide's upper tube / leadpipe area
  rod(blG, K, "bell", [-0.08, BY - 0.011, 0], [-0.08, YU + 0.006, 0], 0.0026, brassSolid, 10);
  collarX(blG, "bell", -0.08, BY, 0, 0.0122, 0.004, brassDark);
  collarX(blG, "bell", -0.08, YU, 0, 0.0082, 0.004, brassDark);
  const bellWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(blG, new THREE.RingGeometry(0.04, 0.045, 36), 0xfbbf24, 0); w.rotation.y = Math.PI / 2; bellWaves.push(w); }

  const airGlow = waveRibbon(osG, [[XS, YU, 0], [XL + 0.012, YU, 0]], 0x7dd3fc, 0.002);

  const lb = [
    mkLabel24(K.root, "LIPS BUZZ IN CUP", "#fb7185", -0.3, 0.27, 0.04, 0.19),
    mkLabel24(K.root, "AIR GOES ROUND THE U-BOW", "#7dd3fc", 0.1, 0.27, 0.04, 0.23),
    mkLabel24(K.root, "SLIDE OUT = LONGER TUBE", "#38bdf8", 0.1, 0.27, 0.04, 0.23),
    mkLabel24(K.root, "7 POSITIONS, NO FRETS", "#22c55e", 0.08, 0.27, 0.04, 0.22),
    mkLabel24(K.root, "F ROTOR ADDS TUBING", "#a855f7", -0.12, 0.28, 0.04, 0.21),
    mkLabel24(K.root, "BELL FLARES THE SOUND", "#fbbf24", 0.0, 0.28, 0.04, 0.21),
  ];

  const hud = makeTromboneHud();
  const CAMS = [
    [[-0.02, 0.03, 0.0], 0.427, [0.1, 0.25, 0.96]],
    [[-0.02, 0.03, 0.0], 0.427, [0.1, 0.3, 0.95]],
    [[0.0, 0.03, 0.0], 0.458, [0.1, 0.3, 0.95]],
    [[0.0, 0.03, 0.0], 0.470, [0.05, 0.35, 0.93]],
    [[-0.02, 0.03, -0.02], 0.437, [0.2, 0.3, 0.93]],
    [[-0.02, 0.03, 0.0], 0.437, [-0.1, 0.25, 0.96]],
  ];

  return {
    K, closeup: "slideBow", closeDir: [0.6, 0.3, 2.4], steps: TROMBONE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      mouthpiece: [-0.07, 0.02, 0], innerSlides: [0, 0.0, -0.05], outerSlide: [0.03, 0, 0.05], slideBow: [0.07, 0, 0],
      slideBrace: [0, 0.05, 0.03], fAttachment: [-0.03, 0.05, -0.05], bellSection: [-0.03, 0.05, 0], bell: [0.07, 0.03, 0],
    },
    animate(t) {
      const p = t % TROMBONE_T, S = tromboneState(p), ph = S.ph;
      lipGlow.material.opacity = S.buzz * (0.4 + 0.4 * Math.abs(Math.sin(t * 20)));
      osG.position.x = S.ext;
      rotor.rotation.z = -S.rotor * Math.PI / 2;
      trigPiv.rotation.z = -S.rotor * 0.35;
      fGlow.material.opacity = S.rotor * 0.85;
      wkPiv.rotation.z = -S.water * 0.5;
      airGlow.mesh.material.opacity = S.air * 0.7;
      airGlow.update((u) => Math.sin(u * 40 - t * 12) * 0.002 * S.air);
      marks.forEach((m, i) => {
        m.position.x = m.userData.x0;
        const show = ph === 3 ? 1 : 0;
        const cur = Math.abs(POS[i] - S.ext) < 0.012;
        m.material.opacity = show * (cur ? 1 : 0.45);
        m.scale.setScalar(cur && show ? 1.6 : 1);
      });
      bellWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.set(0.084 + k * 0.06, BY, 0); w.material.opacity = S.air * (1 - k) * 0.7; w.scale.setScalar(1 + k * 1.6); });
      fadeLb24(lb, ph); fitLabels24(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #96 口琴 Chromatic Harmonica (blow/draw free reeds, comb channels & semitone slide bar) — v57 authentic rebuild
// ═══════════════════════════════════════════════════════════════════════════════
function coverTexture(top) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const g = c.getContext("2d");
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, "#eef1f5"); grd.addColorStop(0.5, "#c9d0d8"); grd.addColorStop(1, "#eef1f5");
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "rgba(90,100,112,0.35)"; g.lineWidth = 2;
  for (let y = 6; y < 256; y += 7) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  if (top) {
    // stamped hole numbers 1..12 along the mouth edge
    g.fillStyle = "#3b4350"; g.font = "bold 40px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    for (let i = 0; i < 12; i++) g.fillText(String(i + 1), 70 + i * (884 / 11), 196);
    g.fillStyle = "#2d3440"; g.font = "bold 34px system-ui, sans-serif"; g.fillText("CHROMATIC  ·  12 HOLE", 512, 70);
  }
  // side vents: rows of punched slots along the back edge
  g.fillStyle = "#1b2028";
  for (let i = 0; i < 24; i++) { const x = 60 + i * 38; g.beginPath(); g.roundRect(x, 14, 22, 12, 5); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function pearwoodTexture() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d");
  g.fillStyle = "#b9824f"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(90,50,20," + (0.08 + (i % 5) * 0.03) + ")"; g.lineWidth = 1 + (i % 3); g.beginPath(); const y = i * 3.3; g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 1.6); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildHarmonica() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.02, 0); rootG.rotation.x = -0.5; rootG.rotation.y = -0.2; rootG.scale.setScalar(1.5); K.root.add(rootG);

  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xd8dde4, metalness: 1, roughness: 0.18, clearcoat: 0.4 });
  const steelPlate = new THREE.MeshPhysicalMaterial({ color: 0xe2c36a, metalness: 1, roughness: 0.26 });
  const coverTopMat = new THREE.MeshPhysicalMaterial({ map: coverTexture(true), color: 0xffffff, metalness: 0.85, roughness: 0.28, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  const coverBotMat = new THREE.MeshPhysicalMaterial({ map: coverTexture(false), color: 0xffffff, metalness: 0.9, roughness: 0.26 });
  const combMat = new THREE.MeshPhysicalMaterial({ map: pearwoodTexture(), color: 0xffffff, roughness: 0.55, clearcoat: 0.25 });
  const reedMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a85a, metalness: 1, roughness: 0.22 });
  const slotDark = new THREE.MeshPhysicalMaterial({ color: 0x2a2216, roughness: 0.8 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const LW = 0.34, CH = 0.022, CD = 0.075, N = 12;
  const holeX = (i) => -LW / 2 + 0.02 + i * ((LW - 0.04) / (N - 1));
  const pitch = (LW - 0.04) / (N - 1);
  const screw = (parent, id, x, y, z, axis = "y") => {
    const s = own(K, id, new THREE.Mesh(lathe([[0, 0], [0.0026, 0], [0.0026, 0.0012], [0.0014, 0.0014], [0.0014, 0.0032], [0, 0.0032]], 12), K.mat(id, "steel")), parent);
    if (axis === "y") { if (y < 0) s.rotation.x = Math.PI; } 
    s.position.set(x, y, z);
    const slot = own(K, id, new THREE.Mesh(box(0.0036, 0.0004, 0.0006), K.mat(id, "dark")), s); slot.position.y = 0.0013;
    return s;
  };

  // ── 4. comb: pearwood body divided into 12 separate air chambers by slotted walls ──
  const cbG = K.group("comb"); rootG.add(cbG);
  // comb built from divider walls + back spine + front mouthpiece rail so each chamber is a real open slot
  const wallT = pitch - 0.0175;
  own(K, "comb", new THREE.Mesh(box(LW, CH, 0.012), combMat), cbG).position.z = -CD / 2 + 0.006;          // back spine
  own(K, "comb", new THREE.Mesh(box(LW, CH, 0.006), combMat), cbG).position.z = CD / 2 - 0.003;           // front rail
  [-1, 1].forEach((s) => { own(K, "comb", new THREE.Mesh(box(0.02 - wallT / 2 + 0.0, CH, CD), combMat), cbG).position.x = s * (LW / 2 - (0.02 - wallT / 2) / 2); });
  for (let i = 0; i < N - 1; i++) {
    const x = (holeX(i) + holeX(i + 1)) / 2;
    own(K, "comb", new THREE.Mesh(box(wallT, CH, CD - 0.018), combMat), cbG).position.set(x, 0, 0.0);
  }
  // chamber floors are open top & bottom (slots) — dark shadow strips inside each chamber
  for (let i = 0; i < N; i++) {
    const d = own(K, "comb", new THREE.Mesh(box(0.0175, CH - 0.003, 0.001), slotDark), cbG); d.position.set(holeX(i), 0, -CD / 2 + 0.0125);
  }
  const chanGlow = [];
  for (let i = 0; i < N; i++) { const cgl = glow(cbG, box(0.014, CH - 0.004, CD - 0.02), 0x7dd3fc, 0); cgl.position.set(holeX(i), 0, 0.0); chanGlow.push(cgl); }

  // ── 2. reedPlates: upper (blow) and lower (draw) brass reed plates screwed to the comb ──
  const rpG = K.group("reedPlates"); rootG.add(rpG);
  [1, -1].forEach((s) => {
    const pl = own(K, "reedPlates", new THREE.Mesh(box(LW, 0.0022, CD), steelPlate), rpG); pl.position.set(0, s * (CH / 2 + 0.0012), 0);
    // precision milled reed slots: dark slot outlines beside each reed position
    for (let i = 0; i < N; i++) {
      const sl = own(K, "reedPlates", new THREE.Mesh(box(0.0136, 0.0004, 0.052 - i * 0.0015), slotDark), rpG);
      sl.position.set(holeX(i), s * (CH / 2 + 0.0024), CD / 2 - 0.009 - (0.052 - i * 0.0015) / 2);
    }
    for (let k = 0; k < 7; k++) screw(rpG, "reedPlates", -LW / 2 + 0.012 + k * (LW - 0.024) / 6, s * (CH / 2 + 0.0023), -CD / 2 + 0.006);
  });

  // ── 1. blowReeds: phosphor-bronze free reeds riveted on the outside of the top plate ──
  const brG = K.group("blowReeds"); rootG.add(brG);
  const blowReeds = [];
  const rivet = (parent, id, x, y, z) => { const r = own(K, id, new THREE.Mesh(lathe([[0, 0], [0.0022, 0], [0.0024, 0.0008], [0.0016, 0.0016], [0, 0.0018]], 12), K.mat(id, "brass")), parent); r.position.set(x, y, z); return r; };
  for (let i = 0; i < N; i++) {
    const x = holeX(i), L = 0.05 - i * 0.0015;
    const piv = new THREE.Group(); piv.position.set(x, CH / 2 + 0.0024, CD / 2 - 0.009); brG.add(piv);
    const rd = own(K, "blowReeds", new THREE.Mesh(rbox(0.0118, 0.0007, L - 0.003, 0.0003), reedMat), piv); rd.position.set(0, 0.0006, -(L - 0.003) / 2 - 0.002);
    rivet(piv, "blowReeds", 0, 0.0003, -0.0005);
    blowReeds.push({ piv, s: 1 });
    // chromatic: second blow reed on the inside of the bottom plate (sharp row)
    const piv2 = new THREE.Group(); piv2.position.set(x, -CH / 2 - 0.0001, CD / 2 - 0.009); brG.add(piv2);
    const rd2 = own(K, "blowReeds", new THREE.Mesh(rbox(0.0118, 0.0007, L - 0.003, 0.0003), reedMat), piv2); rd2.position.set(0, -0.0006, -(L - 0.003) / 2 - 0.002);
    rivet(piv2, "blowReeds", 0, -0.0003, -0.0005).rotation.x = Math.PI;
    blowReeds.push({ piv: piv2, s: -1 });
  }

  // ── 3. drawReeds: free reeds that sound when drawing (inhaling) ──
  const drG = K.group("drawReeds"); rootG.add(drG);
  const drawReeds = [];
  for (let i = 0; i < N; i++) {
    const x = holeX(i), L = 0.052 - i * 0.0015;
    const piv = new THREE.Group(); piv.position.set(x, CH / 2 + 0.0001, CD / 2 - 0.009); drG.add(piv);
    const rd = own(K, "drawReeds", new THREE.Mesh(rbox(0.0118, 0.0007, L - 0.003, 0.0003), reedMat), piv); rd.position.set(0, -0.0006, -(L - 0.003) / 2 - 0.002);
    rivet(piv, "drawReeds", 0, -0.0003, -0.0005).rotation.x = Math.PI;
    drawReeds.push({ piv, s: -1 });
    const piv2 = new THREE.Group(); piv2.position.set(x, -CH / 2 - 0.0024, CD / 2 - 0.009); drG.add(piv2);
    const rd2 = own(K, "drawReeds", new THREE.Mesh(rbox(0.0118, 0.0007, L - 0.003, 0.0003), reedMat), piv2); rd2.position.set(0, 0.0006, -(L - 0.003) / 2 - 0.002);
    rivet(piv2, "drawReeds", 0, 0.0003, -0.0005);
    drawReeds.push({ piv: piv2, s: 1 });
  }

  // ── 5. mouthpiece: stainless front mouthpiece plate with two rows of holes ──
  const mhG = K.group("mouthpiece"); rootG.add(mhG);
  const mp = own(K, "mouthpiece", new THREE.Mesh(rbox(LW + 0.006, CH + 0.014, 0.006, 0.002), chrome), mhG); mp.position.set(0, 0, CD / 2 + 0.003);
  for (let i = 0; i < N; i++) {
    [1, -1].forEach((s) => { const h = own(K, "mouthpiece", new THREE.Mesh(rbox(0.016, 0.0085, 0.002, 0.0008), new THREE.MeshPhysicalMaterial({ color: 0x0d1117, roughness: 0.9 })), mhG); h.position.set(holeX(i), s * 0.0085, CD / 2 + 0.0062); });
  }
  // mouthpiece end caps wrapping the comb ends
  [-1, 1].forEach((s) => { const e = own(K, "mouthpiece", new THREE.Mesh(box(0.003, CH + 0.014, 0.012), chrome), mhG); e.position.set(s * (LW / 2 + 0.0035), 0, CD / 2 - 0.002); });
  const lips = new THREE.Group(); mhG.add(lips);
  [0.012, -0.012].forEach((dy) => { const l = own(K, "mouthpiece", new THREE.Mesh(rbox(0.07, 0.016, 0.012, 0.006), lipMat), lips); l.position.set(holeX(4), dy, CD / 2 + 0.024); });
  const breath = [];
  for (let i = 0; i < 8; i++) { const d = glow(mhG, new THREE.SphereGeometry(0.0022, 8, 8), 0x7dd3fc, 0); breath.push(d); }

  // ── 6. slideBar: chromatic slide bar with holes, moved by the button ──
  const slG = K.group("slideBar"); rootG.add(slG);
  const slide = new THREE.Group(); slG.add(slide);
  const bar = own(K, "slideBar", new THREE.Mesh(box(LW + 0.03, CH + 0.012, 0.0014), K.mat("slideBar", "steel")), slide); bar.position.set(0.0, 0, CD / 2 + 0.0072);
  for (let i = 0; i < N; i++) {
    [1, -1].forEach((s) => { const h = own(K, "slideBar", new THREE.Mesh(box(0.0042, 0.008, 0.0018), new THREE.MeshPhysicalMaterial({ color: 0x0d1117, roughness: 0.9 })), slide); h.position.set(holeX(i) + 0.006, s * 0.0085, CD / 2 + 0.0072); });
  }
  // slide guide rails on the mouthpiece (top & bottom lips holding the slide)
  [1, -1].forEach((s) => { const r = own(K, "slideBar", new THREE.Mesh(box(LW + 0.006, 0.0022, 0.003), chrome), slG); r.position.set(0, s * (CH / 2 + 0.0062), CD / 2 + 0.0072); });

  // ── 7. slideButton: button and return spring on the right end ──
  const btG = K.group("slideButton"); rootG.add(btG);
  const btn = new THREE.Group(); btG.add(btn);
  const bstem = own(K, "slideButton", new THREE.Mesh(box(0.02, 0.006, 0.0016), K.mat("slideButton", "steel")), btn); bstem.position.set(LW / 2 + 0.022, 0, CD / 2 + 0.0072);
  const bcap = own(K, "slideButton", new THREE.Mesh(lathe([[0, 0], [0.009, 0], [0.0105, 0.003], [0.0105, 0.009], [0.008, 0.012], [0, 0.0125]], 24), K.mat("slideButton", "black")), btn);
  bcap.rotation.z = -Math.PI / 2; bcap.position.set(LW / 2 + 0.031, 0, CD / 2 + 0.0072);
  const bspring = own(K, "slideButton", new THREE.Mesh(helix(0.004, 0.016, 6, 0.0007), K.mat("slideButton", "steel")), btG); bspring.rotation.z = Math.PI / 2; bspring.position.set(LW / 2 + 0.012, 0, CD / 2 + 0.0072);
  // spring housing cup fixed to the right end
  { const cup = own(K, "slideButton", new THREE.Mesh(cyl(0.0062, 0.012, 18, 0.0062, true), chrome), btG); cup.rotation.z = Math.PI / 2; cup.position.set(LW / 2 + 0.008, 0, CD / 2 + 0.0072); }

  // ── 8. coverPlates: stainless covers with stamped numbers, side vents & corner bolts ──
  const cpG = K.group("coverPlates"); rootG.add(cpG);
  const covers = [];
  [1, -1].forEach((s) => {
    const cv = new THREE.Group(); cv.position.set(0, s * (CH / 2 + 0.009), -0.002); cpG.add(cv);
    // domed cover: top shell + front/back skirts + end skirts
    const shell = own(K, "coverPlates", new THREE.Mesh(rbox(LW + 0.004, 0.0022, CD + 0.002, 0.001), s > 0 ? coverTopMat : coverBotMat), cv); shell.position.set(0, s * 0.005, 0);
    const back = own(K, "coverPlates", new THREE.Mesh(box(LW + 0.004, 0.011, 0.002), chrome), cv); back.position.set(0, 0, -CD / 2);
    const front = own(K, "coverPlates", new THREE.Mesh(box(LW + 0.004, 0.006, 0.0016), chrome), cv); front.position.set(0, s * 0.0025, CD / 2);
    [-1, 1].forEach((e) => { const es = own(K, "coverPlates", new THREE.Mesh(box(0.002, 0.011, CD + 0.002), chrome), cv); es.position.set(e * (LW / 2 + 0.001), 0, 0); });
    // side vents punched in the back skirt
    for (let k = 0; k < 12; k++) { const v = own(K, "coverPlates", new THREE.Mesh(box(0.012, 0.003, 0.0008), slotDark), cv); v.position.set(-LW / 2 + 0.02 + k * (LW - 0.04) / 11, -s * 0.001, -CD / 2 - 0.0012); }
    // corner bolts fastening the cover to the comb
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
      const bx = a * (LW / 2 - 0.007), bz = b * (CD / 2 - 0.007);
      const bolt = own(K, "coverPlates", new THREE.Mesh(cyl(0.0028, 0.0022, 12), K.mat("coverPlates", "steel")), cv); bolt.position.set(bx, s * 0.007, bz);
      const post = own(K, "coverPlates", new THREE.Mesh(cyl(0.0014, 0.012, 8), K.mat("coverPlates", "steel")), cv); post.position.set(bx, -s * 0.0, bz);
    });
    covers.push({ cv, s });
  });
  const outWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(cpG, new THREE.RingGeometry(0.03, 0.034, 32), 0xfbbf24, 0); w.rotation.x = Math.PI / 2; outWaves.push(w); }

  const lb = [
    mkLabel24(K.root, "BLOW: OUTER REEDS SING", "#7dd3fc", -0.06, 0.24, 0.06, 0.22),
    mkLabel24(K.root, "DRAW: INNER REEDS SING", "#38bdf8", -0.04, 0.24, 0.06, 0.22),
    mkLabel24(K.root, "EACH HOLE HAS A CHANNEL", "#22c55e", 0.0, 0.25, 0.06, 0.23),
    mkLabel24(K.root, "SLIDE IN: +1 SEMITONE", "#a855f7", 0.08, 0.24, 0.06, 0.22),
    mkLabel24(K.root, "SPRING RETURNS SLIDE", "#fb923c", 0.16, 0.22, 0.06, 0.21),
    mkLabel24(K.root, "COVERS SHAPE THE TONE", "#fbbf24", -0.06, 0.24, 0.06, 0.21),
  ];

  const hud = makeHarmonicaHud();
  const CAMS = [
    [[-0.02, 0.04, 0.06], 0.281, [0.15, 0.3, 0.94]],
    [[-0.02, 0.04, 0.06], 0.281, [-0.15, 0.3, 0.94]],
    [[0.0, 0.06, 0.0], 0.328, [0.1, 0.55, 0.83]],
    [[0.04, 0.03, 0.06], 0.296, [0.2, 0.25, 0.95]],
    [[0.12, 0.02, 0.05], 0.250, [0.45, 0.3, 0.84]],
    [[0.0, 0.05, 0.0], 0.343, [0.1, 0.3, 0.95]],
  ];

  return {
    K, closeup: "blowReeds", closeDir: [0.3, 1.4, 1.8], steps: HARMONICA_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      blowReeds: [0, 0.05, 0], reedPlates: [0, 0.03, -0.02], drawReeds: [0, -0.05, 0], comb: [0, 0, -0.05],
      mouthpiece: [0, 0, 0.05], slideBar: [0, 0, 0.08], slideButton: [0.06, 0, 0.04], coverPlates: [0, 0.07, -0.03],
    },
    animate(t) {
      const p = t % HARMONICA_T, S = harmonicaState(p), ph = S.ph;
      covers.forEach(({ cv, s }) => { cv.position.y = s * (CH / 2 + 0.009 + (ph >= 2 ? 0.035 : 0.0) + (ph === 5 ? 0.01 * Math.sin(t * 2) : 0)); });
      blowReeds.forEach(({ piv, s }, i) => { piv.rotation.x = s * S.blow * Math.sin(t * 38 + i) * 0.12; });
      drawReeds.forEach(({ piv, s }, i) => { piv.rotation.x = s * S.draw * Math.sin(t * 34 + i) * 0.12; });
      const dir = S.blow > 0.2 && S.draw < 0.2 ? 1 : S.draw > 0.2 ? -1 : 0;
      breath.forEach((d, i) => {
        const k = (t * 0.9 + i / 8) % 1;
        const z = dir >= 0 ? CD / 2 + 0.06 - k * 0.05 : CD / 2 + 0.012 + k * 0.05;
        d.position.set(holeX(4) + (i % 2 ? 0.012 : -0.012), (i % 4 < 2 ? 1 : -1) * 0.008, z);
        d.material.opacity = Math.abs(dir) * (1 - Math.abs(k - 0.5)) * 1.5;
      });
      lips.position.z = 0;
      chanGlow.forEach((c, i) => { const sel = i >= 3 && i <= 5; c.material.opacity = sel ? (S.blow + S.draw) * (0.25 + 0.2 * Math.abs(Math.sin(t * 8))) : (ph === 2 ? 0.12 : 0); });
      slide.position.x = -S.slide * 0.012;
      btn.position.x = -S.slide * 0.012;
      bspring.scale.x = 1 - S.slide * 0.35;
      outWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.set(0, CH / 2 + 0.03 + k * 0.05, -CD / 2 - 0.01 - k * 0.03); w.material.opacity = (S.blow + S.draw) * (1 - k) * 0.6; w.scale.setScalar(1 + k * 1.5); });
      fadeLb24(lb, ph); fitLabels24(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #97 蘇格蘭風笛 Great Highland Bagpipe (blowpipe check valve, air bag, drones & chanter) — v57 authentic rebuild
// ═══════════════════════════════════════════════════════════════════════════════
function tartanTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#1f4d2e"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#173a6b"; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 20, 0, 22, 256); g.fillRect(0, i * 64 + 20, 256, 22); }
  g.fillStyle = "#b91c1c"; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 50, 0, 5, 256); g.fillRect(0, i * 64 + 50, 256, 5); }
  g.fillStyle = "#f5e7b0"; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 8, 0, 2, 256); g.fillRect(0, i * 64 + 8, 256, 2); }
  g.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < 256; i += 4) { g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function buildBagpipe() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, -0.02, 0); rootG.rotation.y = -0.3; rootG.scale.setScalar(1.1); K.root.add(rootG);

  const wood = new THREE.MeshPhysicalMaterial({ color: 0x1c120c, roughness: 0.28, clearcoat: 0.8 });
  const woodCut = new THREE.MeshPhysicalMaterial({ color: 0x2a1c12, roughness: 0.35, clearcoat: 0.5, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xf1e6c8, roughness: 0.32, clearcoat: 0.45 });
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xd8dde4, metalness: 1, roughness: 0.16 });
  const tartan = new THREE.MeshPhysicalMaterial({ map: tartanTexture(), roughness: 0.88 });
  const leather = new THREE.MeshPhysicalMaterial({ color: 0x8a5a34, roughness: 0.8 });
  const hemp = new THREE.MeshPhysicalMaterial({ color: 0xd9c38c, roughness: 0.95 });
  const cordMat = new THREE.MeshPhysicalMaterial({ color: 0x8e1f2f, roughness: 0.85 });
  const cane = new THREE.MeshPhysicalMaterial({ color: 0xd8b46a, roughness: 0.7 });
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xd9a07a, roughness: 0.55 });
  const holeDark = new THREE.MeshPhysicalMaterial({ color: 0x070504, roughness: 0.9 });
  const tb = (pts, r, parent, id, mat, seg = 40) => own(K, id, new THREE.Mesh(tube(pts, r, seg), mat), parent);
  // turned profile along a direction: profile [[r, y]...] in local units
  const turned = (parent, id, prof, pos, dir, mat, seg = 28) => { const m = own(K, id, new THREE.Mesh(lathe(prof, seg), mat), parent); alignY(m, dir); m.position.copy(V3(pos instanceof THREE.Vector3 ? pos.toArray() : pos)); return m; };
  const ringAt = (parent, id, pos, dir, r, t, mat) => { const m = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 24), mat), parent); alignY(m, dir); m.rotateX(Math.PI / 2); m.position.copy(pos); return m; };

  // ── 3. bag: contoured tartan-covered sheepskin bag ──
  const bgG = K.group("bag"); rootG.add(bgG);
  const bagProf = [[0.0, -0.2], [0.05, -0.19], [0.085, -0.16], [0.105, -0.11], [0.112, -0.04], [0.11, 0.03], [0.098, 0.09], [0.075, 0.135], [0.04, 0.16], [0.0, 0.168]];
  const bag = own(K, "bag", new THREE.Mesh(lathe(bagProf, 48), tartan), bgG);
  bag.rotation.z = Math.PI / 2; bag.scale.set(1.25 * 0.82, 1.0, 0.8); bag.position.set(-0.02, 0.0, 0);
  // (lathe axis is local Y; after rotation.z=90° local Y → −X, so scale.x is the bag's vertical thickness)
  const bagAir = glow(bgG, new THREE.SphereGeometry(0.1, 24, 16), 0x7dd3fc, 0); bagAir.scale.set(1.2, 0.8, 0.8); bagAir.position.set(-0.02, 0, 0);
  // leather binding seam around the bag edge
  { const seam = own(K, "bag", new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.004, 8, 64), leather), bgG); seam.rotation.x = Math.PI / 2; seam.scale.set(1.0, 0.56, 1); seam.position.set(-0.02, -0.005, 0); }
  const arm = own(K, "bag", new THREE.Mesh(lathe([[0.0, 0], [0.024, 0.0], [0.027, 0.03], [0.026, 0.09], [0.03, 0.12], [0.022, 0.135], [0, 0.14]], 20), skin), bgG);
  arm.position.set(-0.02, 0.1, 0.06); arm.rotation.x = 0.9; arm.rotation.z = 0.2;

  // ── 4. stocks: turned wooden sockets tied into the bag with hemp ──
  const skG = K.group("stocks"); rootG.add(skG);
  const stockAt = (pos, dir, r, len) => {
    const L = V3(dir).normalize(), P = V3(pos);
    const prof = [[0, 0], [r * 1.05, 0], [r * 1.35, len * 0.12], [r * 1.42, len * 0.3], [r * 1.25, len * 0.42], [r * 1.25, len * 0.55], [r * 1.5, len * 0.66], [r * 1.5, len * 0.78], [r * 1.2, len * 0.86], [r * 1.15, len], [r * 0.8, len], [r * 0.8, 0]];
    const s = turned(skG, "stocks", prof, P.clone().addScaledVector(L, -len * 0.45), dir, wood);
    // hemp whipping where the bag neck is tied on
    for (let k = 0; k < 4; k++) ringAt(skG, "stocks", P.clone().addScaledVector(L, -len * 0.3 + k * 0.004), dir, r * 1.5, 0.0018, hemp);
    return s;
  };
  const CH_DIR = [-0.45, -0.85, 0.28];
  stockAt([-0.12, -0.06, 0.07], CH_DIR, 0.016, 0.05);                 // chanter stock
  stockAt([-0.1, 0.07, -0.03], [-0.28, 1, -0.18], 0.015, 0.05);       // tenor 1
  stockAt([-0.04, 0.085, -0.04], [-0.04, 1, -0.22], 0.015, 0.05);     // tenor 2
  stockAt([0.03, 0.08, -0.04], [0.18, 1, -0.22], 0.018, 0.055);       // bass
  stockAt([0.1, -0.02, 0.07], [0.8, -0.3, 0.6], 0.014, 0.045);        // blowpipe

  // ── 1. blowpipe: turned mouthpiece tube the player blows into ──
  const bpG = K.group("blowpipe"); rootG.add(bpG);
  const BP0 = [0.11, -0.025, 0.078], BP1 = [0.27, -0.1, 0.2];
  const BPD = V3(BP1).sub(V3(BP0)).normalize();
  {
    const len = V3(BP1).distanceTo(V3(BP0));
    turned(bpG, "blowpipe", [[0.0045, 0], [0.0105, 0], [0.0115, 0.012], [0.0098, 0.03], [0.0092, len * 0.55], [0.0105, len * 0.62], [0.0105, len * 0.7], [0.0082, len * 0.78], [0.0078, len], [0.0045, len]], BP0, BPD.toArray(), wood);
  }
  turned(bpG, "blowpipe", [[0.0038, 0], [0.0088, 0], [0.0092, 0.006], [0.0078, 0.014], [0.0072, 0.018], [0.0038, 0.018]], V3(BP1).addScaledVector(BPD, -0.004).toArray(), BPD.toArray(), ivory);
  const blowDots = [];
  for (let i = 0; i < 6; i++) { const d = glow(bpG, new THREE.SphereGeometry(0.0026, 8, 8), 0x7dd3fc, 0); blowDots.push(d); }

  // ── 2. checkValve: cutaway blowpipe stock showing the leather flap non-return valve ──
  const cvG = K.group("checkValve"); rootG.add(cvG);
  const BLD = [0.8, -0.3, 0.6];
  const valveHousing = turned(cvG, "checkValve", [[0.0095, 0], [0.0135, 0], [0.0135, 0.032], [0.0095, 0.032]], [0.104, -0.024, 0.072], BLD, woodCut, 24);
  // valve seat: small tube end inside the stock on which the leather flap rests
  { const seat = turned(cvG, "checkValve", [[0.005, 0], [0.0092, 0], [0.0092, 0.004], [0.005, 0.004]], [0.112, -0.027, 0.078], BLD, wood, 18); }
  const flapPiv = new THREE.Group(); flapPiv.position.set(0.112, -0.02, 0.078); cvG.add(flapPiv);
  alignY(flapPiv, BLD);
  const flap = own(K, "checkValve", new THREE.Mesh(new THREE.CircleGeometry(0.0088, 20), leather), flapPiv); flap.rotation.x = -Math.PI / 2; flap.position.set(0, -0.012, 0);
  // hinge thread holding the flap
  { const h = own(K, "checkValve", new THREE.Mesh(box(0.004, 0.0012, 0.0012), hemp), flapPiv); h.position.set(0, -0.012, -0.008); }
  const flapGlow = glow(cvG, new THREE.RingGeometry(0.012, 0.016, 20), 0x22c55e, 0); flapGlow.position.set(0.112, -0.02, 0.078); flapGlow.lookAt(0.4, -0.12, 0.3);

  // ── 5. drones: two tenor drones + one bass drone, turned African blackwood with ferrules & tuning slides ──
  const drG = K.group("drones"); rootG.add(drG);
  const droneSpec = [
    { base: [-0.1, 0.09, -0.035], dir: [-0.28, 1, -0.18], len: 0.27, r: 0.009 },
    { base: [-0.04, 0.105, -0.045], dir: [-0.04, 1, -0.22], len: 0.28, r: 0.009 },
    { base: [0.03, 0.1, -0.045], dir: [0.18, 1, -0.22], len: 0.40, r: 0.011 },
  ];
  const droneGlow = [];
  const dronePts = [];
  droneSpec.forEach((d, di) => {
    const L = V3(d.dir).normalize();
    const b = V3(d.base);
    const r = d.r, Ln = d.len;
    const P = (f) => b.clone().addScaledVector(L, Ln * f).toArray();
    const bass = di === 2;
    // bottom joint (with cutaway reed chamber at its foot)
    turned(drG, "drones", [[r * 0.55, 0], [r * 1.0, 0], [r * 1.25, Ln * 0.03], [r * 1.25, Ln * 0.08], [r * 0.95, Ln * 0.12], [r * 0.92, Ln * 0.36], [r * 1.05, Ln * 0.40], [r * 0.55, Ln * 0.40]], P(0), d.dir, wood);
    turned(drG, "drones", [[r * 0.6, 0], [r * 1.3, 0], [r * 1.32, Ln * 0.035], [r * 1.2, Ln * 0.05], [r * 0.6, Ln * 0.05]], P(0.40), d.dir, ivory);
    // middle joint (sliding tuning joint)
    turned(drG, "drones", [[r * 0.6, 0], [r * 0.98, 0], [r * 0.98, Ln * 0.26], [r * 1.12, Ln * 0.28], [r * 0.6, Ln * 0.28]], P(0.43), d.dir, wood);
    // hemp tuning wrap at the slide joint
    for (let k = 0; k < 3; k++) ringAt(drG, "drones", b.clone().addScaledVector(L, Ln * (0.425 + k * 0.012)), d.dir, r * 1.02, 0.0014, hemp);
    turned(drG, "drones", [[r * 0.62, 0], [r * 1.22, 0], [r * 1.24, Ln * 0.03], [r * 0.62, Ln * 0.03]], P(0.71), d.dir, bass ? silver : ivory);
    // top joint flaring to the bell
    turned(drG, "drones", [[r * 0.64, 0], [r * 1.0, 0], [r * 1.02, Ln * 0.12], [r * 1.15, Ln * 0.18], [r * 1.2, Ln * 0.2], [r * 1.45, Ln * 0.235], [r * 1.75, Ln * 0.26], [r * 1.78, Ln * 0.27], [r * 1.5, Ln * 0.27], [r * 0.64, Ln * 0.25]], P(0.73), d.dir, wood);
    turned(drG, "drones", [[r * 1.5, 0], [r * 1.82, 0], [r * 1.84, Ln * 0.018], [r * 1.5, Ln * 0.018]], P(0.955), d.dir, ivory);
    dronePts.push({ b, L, Ln });
    const gl = glow(drG, cyl(r * 0.5, Ln * 0.9, 8), 0xfbbf24, 0); alignY(gl, d.dir); gl.position.copy(b).addScaledVector(L, Ln * 0.5); droneGlow.push(gl);
  });
  // drone cords: braided cord tying the three drones together, with tassels
  {
    const at = (i, f) => dronePts[i].b.clone().addScaledVector(dronePts[i].L, dronePts[i].Ln * f);
    const a1 = at(0, 0.62), a2 = at(1, 0.64), a3 = at(2, 0.5);
    tb([a1.toArray(), a1.clone().lerp(a2, 0.5).add(new THREE.Vector3(0, -0.012, 0.004)).toArray(), a2.toArray()], 0.0026, drG, "drones", cordMat, 16);
    tb([a2.toArray(), a2.clone().lerp(a3, 0.5).add(new THREE.Vector3(0, -0.012, 0.004)).toArray(), a3.toArray()], 0.0026, drG, "drones", cordMat, 16);
    [a1, a2, a3].forEach((p, i) => ringAt(drG, "drones", p, droneSpec[i].dir, droneSpec[i].r * 1.08, 0.0028, cordMat));
    const knot = a2.clone().add(new THREE.Vector3(0.0, -0.004, 0.012));
    own(K, "drones", new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 10), cordMat), drG).position.copy(knot);
    for (let k = 0; k < 5; k++) {
      const e = knot.clone().add(new THREE.Vector3((k - 2) * 0.004, -0.045, 0.012 + (k % 2) * 0.004));
      rod(drG, K, "drones", knot.toArray(), e.toArray(), 0.0014, cordMat, 6);
    }
  }

  // ── 6. droneReeds: single cane reeds inside cutaway drone reed chambers ──
  const dreG = K.group("droneReeds"); rootG.add(dreG);
  const droneTongues = [];
  droneSpec.forEach((d) => {
    const L = V3(d.dir).normalize(); const b = V3(d.base);
    // cutaway chamber sleeve (transparent) around the reed
    const ch = own(K, "droneReeds", new THREE.Mesh(cyl(d.r * 0.92, 0.036, 18, d.r * 0.92, true), woodCut), dreG); alignY(ch, d.dir); ch.position.copy(b).addScaledVector(L, 0.004);
    const body = turned(dreG, "droneReeds", [[0.0022, 0], [0.0042, 0], [0.0042, 0.012], [0.0036, 0.03], [0.0032, 0.032], [0.0022, 0.032]], b.clone().addScaledVector(L, -0.02).toArray(), d.dir, cane, 14);
    const piv = new THREE.Group(); piv.position.copy(b).addScaledVector(L, 0.01); dreG.add(piv);
    alignY(piv, d.dir);
    const tongue = own(K, "droneReeds", new THREE.Mesh(box(0.0032, 0.022, 0.0007), cane), piv); tongue.position.set(0.0039, -0.009, 0);
    // bridle (tuning band) around the reed
    const br = own(K, "droneReeds", new THREE.Mesh(new THREE.TorusGeometry(0.0044, 0.0006, 6, 16), hemp), dreG); alignY(br, d.dir); br.rotateX(Math.PI / 2); br.position.copy(b).addScaledVector(L, 0.004);
    droneTongues.push(piv);
  });

  // ── 7. chanter: tapered melody pipe with sole, ferrule and 8 finger holes ──
  const chG = K.group("chanter"); rootG.add(chG);
  const CB = V3([-0.13, -0.075, 0.08]), CD = V3(CH_DIR).normalize();
  {
    const prof = [[0.004, 0.0], [0.0072, 0.0], [0.0076, 0.012], [0.0082, 0.05], [0.009, 0.1], [0.0102, 0.15], [0.0122, 0.185], [0.0165, 0.205], [0.0185, 0.214], [0.0185, 0.224], [0.013, 0.228], [0.004, 0.228]];
    const chanter = own(K, "chanter", new THREE.Mesh(lathe(prof, 36), wood), chG);
    alignY(chanter, CD.toArray()); chanter.position.copy(CB);
  }
  turned(chG, "chanter", [[0.0045, 0], [0.0108, 0], [0.0112, 0.006], [0.0104, 0.01], [0.0045, 0.01]], CB.clone().addScaledVector(CD, 0.0).toArray(), CD.toArray(), ivory);
  // projecting mounts (beads) — small turned rings
  [0.035, 0.17].forEach((f) => ringAt(chG, "chanter", CB.clone().addScaledVector(CD, 0.228 * f), CD.toArray(), 0.0082 + f * 0.004, 0.0012, ivory));
  const holes = [];
  const side = new THREE.Vector3().crossVectors(CD, new THREE.Vector3(0, 0, 1)).normalize();
  for (let i = 0; i < 8; i++) {
    const f = 0.22 + i * 0.08;
    const rr = 0.0076 + f * 0.004;
    const p = CB.clone().addScaledVector(CD, 0.228 * f).addScaledVector(side, rr - 0.0006);
    const h = own(K, "chanter", new THREE.Mesh(cyl(0.0032, 0.0022, 14), holeDark), chG); alignY(h, side.toArray()); h.position.copy(p);
    holes.push(h);
  }
  // thumb hole on the back
  { const p = CB.clone().addScaledVector(CD, 0.228 * 0.2).addScaledVector(side, -0.0072); const h = own(K, "chanter", new THREE.Mesh(cyl(0.003, 0.0022, 14), holeDark), chG); alignY(h, side.clone().negate().toArray()); h.position.copy(p); }
  const fingers = [];
  for (let i = 0; i < 4; i++) { const fg = own(K, "chanter", new THREE.Mesh(lathe([[0, 0], [0.006, 0.002], [0.0065, 0.012], [0.006, 0.026], [0.004, 0.03], [0, 0.031]], 14), skin), chG); fingers.push(fg); }
  const chanterWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(chG, new THREE.RingGeometry(0.012, 0.015, 24), 0xfb7185, 0); chanterWaves.push(w); }

  // ── 8. chanterReed: double reed on a brass staple, seated in the cutaway top of the chanter ──
  const crG = K.group("chanterReed"); rootG.add(crG);
  // cutaway reed seat at the top of the chanter
  { const seat = own(K, "chanterReed", new THREE.Mesh(cyl(0.0085, 0.022, 20, 0.0085, true), woodCut), crG); alignY(seat, CD.toArray()); seat.position.copy(CB).addScaledVector(CD, -0.004); }
  const staple = turned(crG, "chanterReed", [[0.0014, 0], [0.0022, 0], [0.0026, 0.014], [0.0018, 0.014]], CB.clone().addScaledVector(CD, -0.012).toArray(), CD.toArray(), K.mat("chanterReed", "brass"), 12);
  // hemp seat wrapping on the staple
  ringAt(crG, "chanterReed", CB.clone().addScaledVector(CD, -0.002), CD.toArray(), 0.0034, 0.0012, hemp);
  const blades = [];
  [1, -1].forEach((s) => {
    const piv = new THREE.Group(); piv.position.copy(CB).addScaledVector(CD, -0.012); crG.add(piv);
    alignY(piv, CD.toArray());
    const bl = own(K, "chanterReed", new THREE.Mesh(rbox(0.0085, 0.017, 0.0008, 0.0003), cane), piv);
    bl.position.copy(new THREE.Vector3(0, -1, 0)).multiplyScalar(0.0085).add(side.clone().multiplyScalar(s * 0.0011));
    // binding thread at the base of the blades
    blades.push({ piv, s });
  });
  ringAt(crG, "chanterReed", CB.clone().addScaledVector(CD, -0.014), CD.toArray(), 0.0032, 0.0009, hemp);
  const reedGlow = glow(crG, new THREE.SphereGeometry(0.006, 10, 10), 0xfb7185, 0); reedGlow.position.copy(CB).addScaledVector(CD, -0.024);

  const lb = [
    mkLabel24(K.root, "BLOW INTO BLOWPIPE", "#7dd3fc", 0.34, -0.2, 0.22, 0.19),
    mkLabel24(K.root, "CHECK VALVE HOLDS AIR", "#22c55e", 0.18, 0.22, 0.06, 0.21),
    mkLabel24(K.root, "BAG STORES THE AIR", "#38bdf8", -0.04, -0.27, 0.1, 0.19),
    mkLabel24(K.root, "ARM SQUEEZES STEADY PRESSURE", "#fb923c", -0.06, 0.25, 0.08, 0.25),
    mkLabel24(K.root, "DRONES HUM CONTINUOUSLY", "#fbbf24", 0.04, 0.5, -0.05, 0.23),
    mkLabel24(K.root, "CHANTER PLAYS THE TUNE", "#fb7185", -0.26, 0.22, 0.12, 0.22),
  ];

  const hud = makeBagpipeHud();
  const CAMS = [
    [[-0.02, 0.16, 0.0], 0.435, [0.3, 0.2, 0.93]],
    [[-0.02, 0.16, 0.0], 0.423, [0.4, 0.25, 0.88]],
    [[-0.02, 0.16, 0.0], 0.435, [0.15, 0.25, 0.96]],
    [[-0.02, 0.16, 0.0], 0.435, [-0.2, 0.3, 0.93]],
    [[-0.02, 0.18, -0.02], 0.447, [0.1, 0.2, 0.97]],
    [[-0.04, 0.16, 0.0], 0.447, [0.1, 0.25, 0.96]],
  ];

  return {
    K, closeup: "bag", closeDir: [0.3, 0.4, 2.4], steps: BAGPIPE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      blowpipe: [0.06, -0.02, 0.05], checkValve: [0.04, 0.0, 0.06], bag: [0, -0.04, 0], stocks: [0, 0.0, -0.04],
      drones: [0, 0.07, -0.03], droneReeds: [-0.04, 0.03, -0.05], chanter: [-0.06, -0.05, 0.04], chanterReed: [-0.03, 0.02, 0.05],
    },
    animate(t) {
      const p = t % BAGPIPE_T, S = bagpipeState(p), ph = S.ph;
      const A = V3(BP1), B = V3(BP0);
      blowDots.forEach((d, i) => { const k = (t * 0.8 + i / 6) % 1; d.position.copy(A).lerp(B, k); d.material.opacity = S.blow * (1 - Math.abs(k - 0.5)) * 1.6; });
      flapPiv.rotation.x = S.valve * 0.9;
      flapGlow.material.opacity = (1 - S.valve) * S.pressure * 0.8;
      const infl = 1 + S.pressure * 0.06 - S.squeeze * 0.05;
      bag.scale.set(1.025 * infl, infl, 0.8 * infl);
      bagAir.material.opacity = S.pressure * 0.25;
      arm.position.y = 0.1 - S.squeeze * 0.025;
      droneTongues.forEach((pv, i) => { pv.rotation.x = S.drones * Math.sin(t * (26 + i * 3)) * 0.1; });
      droneGlow.forEach((gl) => { gl.material.opacity = S.drones * (0.35 + 0.2 * Math.abs(Math.sin(t * 6))); });
      blades.forEach(({ piv, s }) => { piv.rotation.x = s * S.chanter * Math.sin(t * 40) * 0.08; });
      reedGlow.material.opacity = S.chanter * (0.4 + 0.4 * Math.abs(Math.sin(t * 20)));
      fingers.forEach((fg, i) => {
        const h = holes[i + 1]; fg.position.copy(h.position).addScaledVector(side, 0.012 + (ph === 5 ? 0.006 * (0.5 + 0.5 * Math.sin(t * 3 + i)) : 0));
        alignY(fg, side.toArray());
        fg.visible = ph === 5;
      });
      const tip = CB.clone().addScaledVector(CD, 0.228);
      chanterWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.copy(tip).addScaledVector(CD, 0.01 + k * 0.05); alignY(w, CD.toArray()); w.rotateX(Math.PI / 2); w.material.opacity = S.chanter * (1 - k) * 0.7; w.scale.setScalar(1 + k * 1.6); });
      fadeLb24(lb, ph); fitLabels24(lb, ph);
      hud.draw(p);
    },
  };
}
