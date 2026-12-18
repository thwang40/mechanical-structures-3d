import * as THREE from "three";
import { Kit, thread, bar, gear, helix, spiral, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, LP_T, LP_STEPS, lotionState, makeLotionHud, STP_T, STP_STEPS, staplerState, makeStaplerHud, CMB_T, CMB_STEPS, comboLockState, makeComboLockHud, SPK_T, SPK_STEPS, speakerState, makeSpeakerHud, DSC_T, DSC_STEPS, scaleState, makeScaleHud } from "./medviz.js";
function mkLabel10(parent, text, color, x, y, z, w = 0.28) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb10 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.8)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; g.font = "bold 46px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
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


function stripTex(n = 10, bg = "#1d1f24", fg = "#f8f8f4") { const c = document.createElement("canvas"); c.width = 64 * n; c.height = 64; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 64 * n, 64); g.fillStyle = fg; g.font = "bold 46px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i < n; i++) g.fillText(String(i), 64 * i + 32, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const cutZ = (pts, seg = 64) => cutLathe(pts, seg).rotateX(Math.PI / 2);

// =============== Lotion pump ===============
export function buildLotionPump() {
  const K = new Kit();
  const bt = K.group("bottle", K.root, true);
  K.add("bottle", lathe([[0, 0], [0.11, 0], [0.12, 0.02], [0.12, 0.33], [0.1, 0.38], [0.04, 0.4], [0.04, 0.44]], 64), "glass", bt, 0xe8f0f8);
  K.add("bottle", cyl(0.05, 0.04, 40), "white", bt, "cap").position.y = 0.45; K.mat("bottle", "white", "cap").color.set(0xd8dde6);
  const lM = K.mat("bottle", "clearPlastic", "lotion"); lM.color.set(0xf0b8d8); lM.opacity = 0.55;
  const lot = own(K, "bottle", new THREE.Mesh(cyl(0.115, 1, 48).translate(0, 0.5, 0), lM), bt); lot.position.y = 0.006; lot.scale.y = 0.27; lot.renderOrder = 2;
  const ch = K.group("chamber"); const cM = K.mat("chamber", "clearPlastic", "ch"); cM.color.set(0xd8e8f8); cM.opacity = 0.4; cM.side = THREE.DoubleSide;
  own(K, "chamber", new THREE.Mesh(cutLathe([[0.012, 0.29], [0.026, 0.31], [0.026, 0.47]], 48), cM), ch).renderOrder = 2;
  const fillM = K.mat("chamber", "clearPlastic", "fill"); fillM.color.set(0xf0b8d8); fillM.opacity = 0.5;
  const fill = own(K, "chamber", new THREE.Mesh(cyl(0.024, 1, 32).translate(0, 0.5, 0), fillM), ch); fill.position.y = 0.315; fill.renderOrder = 2;
  const dt = K.group("dipTube"); const dM = K.mat("dipTube", "clearPlastic", "dt"); dM.opacity = 0.5; own(K, "dipTube", new THREE.Mesh(cyl(0.007, 0.28, 16, 0.007, true), dM), dt).position.y = 0.155;
  const lv = K.group("lowerValve"); K.add("lowerValve", cyl(0.012, 0.012, 24, 0.007), "white", lv).position.y = 0.302;
  const lBall = K.add("lowerValve", new THREE.SphereGeometry(0.009, 20, 14), "steel", lv); lBall.position.y = 0.31;
  const pi = K.group("piston"); const pG = new THREE.Group(); pi.add(pG);
  K.add("piston", cyl(0.024, 0.012, 32), "white", pG, "pst").position.y = 0.42; K.mat("piston", "white", "pst").color.set(0x8ab0d8);
  const sM = K.mat("piston", "clearPlastic", "stem"); sM.opacity = 0.5; sM.side = THREE.DoubleSide; own(K, "piston", new THREE.Mesh(cyl(0.008, 0.12, 16, 0.008, true), sM), pG).position.y = 0.48;
  const uv = K.group("upperValve"); const uG = new THREE.Group(); uv.add(uG); const uBall = K.add("upperValve", new THREE.SphereGeometry(0.0065, 16, 12), "steel", uG, "ub"); uBall.position.y = 0.43; K.mat("upperValve", "steel", "ub").color.set(0xa8c8e8);
  K.add("upperValve", cyl(0.008, 0.004, 16, 0.005), "white", uG).position.y = 0.424;
  const sp = K.group("spring"); const spr = K.add("spring", helix(0.018, 1, 9, 0.0016), "steel", sp); spr.position.y = 0.315;
  const hd = K.group("head"); const hG = new THREE.Group(); hd.add(hG);
  K.add("head", rbox(0.07, 0.04, 0.07, 0.015).rotateX(Math.PI / 2).rotateX(-Math.PI / 2), "white", hG, "hd").position.y = 0.555;
  K.add("head", tube([[0, 0.56, 0], [0.05, 0.565, 0], [0.11, 0.55, 0]], 0.007, 20), "white", hG, "hd"); K.mat("head", "white", "hd").color.set(0xf0f0f4);
  const st = { push: 0, squirt: 0, refill: 0 };
  const out = new THREE.Group(); hd.add(out);
  K.flow({ parent: out, pts: [[0, 0.43, 0], [0, 0.5, 0], [0.02, 0.555, 0], [0.11, 0.55, 0], [0.16, 0.5, 0], [0.18, 0.42, 0]], c0: 0xf08ac0, c1: 0xffd0e8, n: 8, speed: 0.35, size: 0.012, active: () => st.squirt });
  K.flow({ pts: [[0, 0.03, 0], [0, 0.2, 0], [0, 0.31, 0], [0, 0.38, 0]], c0: 0xe07ab0, c1: 0xf0b8d8, n: 8, speed: 0.2, size: 0.012, active: () => st.refill });
  K.flow({ pts: [[0.05, 0.62, 0], [0.03, 0.59, 0]], c0: 0xff6a3a, n: 2, speed: 0.08, size: 0.016, active: () => st.push });
  const hud = makeLotionHud();
  const lb = [
    mkLabel10(K.root, "1 · PRESS DOWN", "#fb923c", 0.14, 0.58, 0.05, 0.24),
    mkLabel10(K.root, "2 · BALL SEALS", "#38bdf8", -0.14, 0.31, 0.06, 0.24),
    mkLabel10(K.root, "3 · UPPER OPEN", "#3ae07a", -0.14, 0.44, 0.06, 0.24),
    mkLabel10(K.root, "4 · 2 mL DOSE", "#f08ac0", 0.18, 0.50, 0.05, 0.24),
    mkLabel10(K.root, "5 · −VACUUM UP", "#a855f7", 0.15, 0.39, 0.06, 0.24),
    mkLabel10(K.root, "6 · REFILL BALL", "#3ae07a", -0.14, 0.26, 0.06, 0.24),
  ];
  const CAMS = [
    [[0.02, 0.42, 0.0], 0.96, [1.1, 0.35, 1.9]],
    [[0.0, 0.34, 0.0], 0.78, [1.1, 0.3, 1.8]],
    [[0.0, 0.42, 0.0], 0.78, [1.1, 0.35, 1.8]],
    [[0.06, 0.48, 0.0], 0.85, [1.0, 0.35, 1.85]],
    [[0.0, 0.38, 0.0], 0.82, [1.1, 0.35, 1.8]],
    [[0.0, 0.28, 0.0], 0.92, [1.1, 0.3, 1.85]],
  ];
  return { K, closeup: "chamber", closeDir: [1.2, 0.4, 2.0], steps: LP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { bottle: [0, -0.2, -0.1], chamber: [0, 0.05, 0.15], dipTube: [0, -0.1, 0.2], lowerValve: [0.1, 0, 0.2], piston: [0, 0.15, 0.2], upperValve: [0.12, 0.15, 0.22], spring: [-0.12, 0.08, 0.2], head: [0, 0.3, 0] },
    animate(t) {
      const p = ((t % LP_T) + LP_T) % LP_T, ph = stepIdx(LP_STEPS, p);
      const S = lotionState(p);
      st.push = ph <= 2 ? 1 : 0;
      st.squirt = ph === 2 || ph === 3 ? 1 : 0;
      st.refill = ph === 5 || (ph === 4 && S.lowerOpen) ? 1 : 0;
      const d = S.press * 0.06;
      pG.position.y = -d; uG.position.y = -d; hG.position.y = -d; out.position.y = -d;
      spr.scale.y = Math.max(0.03, 0.105 - d);
      uBall.position.y = 0.43 + (S.upperOpen ? 0.007 : 0);
      lBall.position.y = 0.31 + (S.lowerOpen ? 0.009 * (0.65 + 0.35 * Math.sin(t * 8)) : 0);
      fill.scale.y = Math.max(0.015, 0.105 - d - 0.005);
      fadeLb10(lb, ph); hud.draw(p);
    } };
}

// =============== Stapler ===============
export function buildStapler() {
  const K = new Kit(); const HX = -0.23, HY = 0.065;
  const bs = K.group("base"); K.add("base", rbox(0.52, 0.025, 0.08, 0.012).rotateX(Math.PI / 2).rotateX(-Math.PI / 2), "black", bs).position.set(0, 0.0125, 0);
  K.add("base", rbox(0.44, 0.012, 0.075, 0.01), "dark", bs).position.set(0.02, 0.0, 0);
  const an = K.group("anvil"); K.add("anvil", box(0.04, 0.006, 0.05), "steel", an).position.set(0.2, 0.028, 0);
  for (const z of [-0.008, 0.008]) K.add("anvil", cyl(0.005, 0.016, 16, 0.005, false).rotateZ(Math.PI / 2), "dark", an).position.set(0.2, 0.031, z);
  const pp = K.group("paper"); for (let i = 0; i < 6; i++) { const p = K.add("paper", box(0.24, 0.0018, 0.16), "white", pp, "pp"); p.position.set(0.24, 0.033 + i * 0.002, 0.03); }
  K.mat("paper", "white", "pp").color.set(0xfafaf6);
  const hg = K.group("hinge"); K.add("hinge", cyl(0.008, 0.07, 16).rotateX(Math.PI / 2), "steel", hg).position.set(HX, HY, 0);
  K.add("hinge", box(0.03, 0.04, 0.06), "black", hg).position.set(HX, 0.04, 0);
  const leaf = K.add("hinge", box(0.1, 0.002, 0.02), "blued", hg); leaf.position.set(HX + 0.06, 0.085, 0); leaf.rotation.z = 0.15;
  // magazine (pivoted at hinge)
  const mag = new THREE.Group(); mag.position.set(HX, HY, 0); K.root.add(mag);
  const mg = K.group("magazine", mag); for (const z of [-0.012, 0.012]) K.add("magazine", box(0.43, 0.022, 0.002), "steel", mg).position.set(0.22, 0.0, z); K.add("magazine", box(0.43, 0.002, 0.026), "steel", mg).position.set(0.22, -0.011, 0);
  const staples = []; const row = new THREE.Group(); mg.add(row);
  for (let i = 0; i < 14; i++) { const s = new THREE.Group(); s.position.set(0.43 - i * 0.0055, 0.004, 0); row.add(s); K.add("magazine", box(0.005, 0.0015, 0.0125), "wire", s, "sw").position.y = 0.006; for (const z of [-0.006, 0.006]) K.add("magazine", box(0.005, 0.012, 0.0012), "wire", s, "sw").position.set(0, 0, z); staples.push(s); }
  // driven staple (world)
  const ds = new THREE.Group(); K.root.add(ds); K.add("magazine", box(0.005, 0.0015, 0.0125), "wire", ds, "sw").position.y = 0.006; const legs = [];
  for (const z of [-0.006, 0.006]) { const lg = new THREE.Group(); lg.position.set(0, -0.006, z); ds.add(lg); K.add("magazine", box(0.005, 0.012, 0.0012), "wire", lg, "sw").position.y = 0.006; const tip = new THREE.Group(); tip.position.y = 0; lg.add(tip); K.add("magazine", box(0.005, 0.006, 0.0012), "wire", tip, "sw").position.y = -0.003; legs.push([tip, Math.sign(z)]); }
  const fd = K.group("feeder", mag); const pusher = K.add("feeder", box(0.02, 0.016, 0.02), "red", fd); const fspr = K.add("feeder", helix(0.006, 1, 14, 0.0009).rotateZ(Math.PI / 2), "steel", fd); fspr.position.set(0.02, 0, 0);
  // arm (pivoted at hinge)
  const arm = new THREE.Group(); arm.position.set(HX, HY, 0); K.root.add(arm);
  const ar = K.group("arm", arm, true); K.add("arm", rbox(0.47, 0.03, 0.06, 0.014), "glass", ar, 0x3a5a9a).position.set(0.235, 0.045, 0);
  K.add("arm", rbox(0.1, 0.012, 0.062, 0.006), "black", ar).position.set(0.38, 0.064, 0);
  const dr = K.group("driver", arm); K.add("driver", box(0.004, 0.035, 0.014), "steel", dr, "blade").position.set(0.43, 0.02, 0); K.mat("driver", "steel", "blade").color.set(0xe0e6ee);
  const st = { press: 0, clinch: 0, feed: 0 }; const AX = HX + 0.43;
  K.flow({ pts: [[AX, 0.18, 0.04], [AX, 0.1, 0.04]], c0: 0xff6a3a, n: 3, speed: 0.12, size: 0.02, active: () => st.press });
  for (const s of [-1, 1]) K.flow({ pts: [[AX, 0.03, s * 0.008], [AX, 0.024, s * 0.004], [AX, 0.028, 0]], c0: 0xffd23a, n: 2, speed: 0.05, size: 0.008, active: () => st.clinch });
  K.flow({ pts: [[HX + 0.15, HY + 0.03, 0.03], [HX + 0.3, HY + 0.03, 0.03]], c0: 0x3ac46a, n: 3, speed: 0.1, size: 0.014, active: () => st.feed });
  const hud = makeStaplerHud();
  const lb = [
    mkLabel10(K.root, "1 · SPRING FEED", "#3ae07a", HX + 0.20, HY + 0.09, 0.06, 0.24),
    mkLabel10(K.root, "2 · DRIVER DOWN", "#fb923c", AX, 0.17, 0.06, 0.24),
    mkLabel10(K.root, "3 · SHEAR ONE", "#38bdf8", AX, 0.12, 0.07, 0.24),
    mkLabel10(K.root, "4 · PIERCE PAPER", "#38bdf8", AX + 0.04, 0.09, 0.08, 0.24),
    mkLabel10(K.root, "5 · 90° CLINCH", "#f59e0b", AX + 0.04, 0.04, 0.09, 0.24),
    mkLabel10(K.root, "6 · NEXT STAPLE", "#3ae07a", HX + 0.24, HY + 0.10, 0.06, 0.24),
  ];
  const CAMS = [
    [[0.0, 0.06, 0.0], 0.92, [0.5, 0.55, 1.9]],
    [[0.12, 0.08, 0.0], 0.85, [0.65, 0.5, 1.85]],
    [[0.18, 0.06, 0.0], 0.72, [0.7, 0.45, 1.8]],
    [[0.18, 0.05, 0.0], 0.70, [0.75, 0.4, 1.8]],
    [[0.20, 0.04, 0.0], 0.68, [0.8, 0.45, 1.8]],
    [[0.05, 0.07, 0.0], 0.90, [0.55, 0.55, 1.9]],
  ];
  return { K, closeup: "anvil", closeDir: [0.8, 0.5, 2.2], steps: STP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { base: [0, -0.08, 0], anvil: [0, -0.04, 0.1], paper: [0.05, -0.02, 0.15], hinge: [-0.1, 0, 0], magazine: [0, 0.06, 0.1], feeder: [-0.05, 0.08, 0.15], arm: [0, 0.2, 0], driver: [0, 0.14, 0.12] },
    animate(t) {
      const p = ((t % STP_T) + STP_T) % STP_T, ph = stepIdx(STP_STEPS, p);
      const S = staplerState(p);
      st.press = ph >= 1 && ph <= 3 ? 1 : 0;
      st.clinch = ph === 4 ? 1 : 0;
      st.feed = ph === 0 || ph === 5 ? 1 : 0;
      const magA = -0.068 * S.armDown;
      const extra = -0.06 * S.blade;
      mag.rotation.z = magA; arm.rotation.z = magA * 1.05 + extra; leaf.rotation.z = 0.15 + (magA + extra) * 0.8;
      const sy0 = HY + Math.sin(magA) * 0.43 + 0.004;
      const y = lerp(sy0, 0.032, S.blade);
      ds.position.set(AX, y, 0); ds.visible = ph >= 2 && ph <= 4; ds.rotation.z = 0;
      const curl = S.bend / 90; legs.forEach(([tip, s]) => (tip.rotation.x = s * curl * 1.6));
      row.position.x = ph >= 2 && ph < 5 ? -0.0055 : -0.0055 * (1 - S.feed);
      staples[0].visible = ph < 2 || ph === 5;
      pusher.position.set(0.43 - 14 * 0.0055 - 0.01 + row.position.x, 0, 0);
      fspr.scale.x = Math.max(0.05, 0.43 - 14 * 0.0055 - 0.03 + row.position.x);
      fspr.position.x = pusher.position.x - 0.01;
      fadeLb10(lb, ph); hud.draw(p);
    } };
}

// =============== Combination lock ===============
export function buildCombinationLock() {
  const K = new Kit(); const Y = 0.1, DR = 0.045, XS = [-0.07, 0, 0.07];
  const hs = K.group("housing", K.root, true); K.add("housing", rbox(0.3, 0.14, 0.09, 0.02), "glass", hs, 0x3a4250).position.set(0, Y, 0);
  const dTex = stripTex(10); dTex.wrapS = THREE.RepeatWrapping;
  const dl = K.group("dials"); const dials = []; const cams = [];
  const cmG = K.group("cams");
  const notch = new THREE.Shape(); { const r = 0.037, gw = 0.009, gd = 0.01; const a0 = -Math.PI / 2 + Math.asin(gw / 2 / r); notch.moveTo(gw / 2, -r + gd); notch.lineTo(gw / 2, -r * Math.cos(Math.asin(gw / 2 / r))); notch.absarc(0, 0, r, a0, a0 + TAU - 2 * Math.asin(gw / 2 / r), false); notch.lineTo(-gw / 2, -r + gd); notch.lineTo(gw / 2, -r + gd); }
  const camGeo = extrude(notch, 0.01).rotateY(Math.PI / 2);
  XS.forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, Y, 0); dl.add(g); const m = new THREE.MeshPhysicalMaterial({ map: dTex, roughness: 0.4 }); own(K, "dials", new THREE.Mesh(new THREE.CylinderGeometry(DR, DR, 0.035, 40, 1, true).rotateZ(Math.PI / 2), m), g);
    for (const s of [-1, 1]) K.add("dials", cyl(DR, 0.002, 40).rotateZ(Math.PI / 2), "dark", g).position.x = s * 0.018; dials.push(g);
    const c = new THREE.Group(); c.position.set(x + 0.026, Y, 0); cmG.add(c); K.add("cams", camGeo, "brass", c); cams.push(c); });
  K.add("cams", cyl(0.006, 0.26, 16).rotateZ(Math.PI / 2), "steel", cmG).position.set(0, Y, 0);
  // fence bar with teeth
  const fc = K.group("fence"); const fG = new THREE.Group(); fc.add(fG); K.add("fence", box(0.24, 0.01, 0.02), "steel", fG, "f").position.set(0.01, Y - 0.06, 0);
  XS.forEach((x) => K.add("fence", box(0.008, 0.016, 0.014), "steel", fG, "f").position.set(x + 0.026, Y - 0.047, 0)); K.mat("fence", "steel", "f").color.set(0xd8a040);
  const sp = K.group("spring"); const springs = []; for (const x of [-0.09, 0.11]) { const s = K.add("spring", helix(0.006, 1, 7, 0.0012), "steel", sp); s.position.set(x, Y - 0.08, 0); springs.push(s); }
  const bt = K.group("button"); const btn = K.add("button", rbox(0.04, 0.02, 0.03, 0.008), "red", bt); btn.position.set(0.17, Y + 0.02, 0);
  const lt = K.group("latch"); const hook = new THREE.Group(); hook.position.set(0.13, Y - 0.04, 0); lt.add(hook);
  K.add("latch", box(0.06, 0.012, 0.02), "steel", hook).position.set(0.03, 0, 0); K.add("latch", box(0.012, 0.03, 0.02), "steel", hook).position.set(0.055, -0.018, 0);
  const zl = K.add("latch", new THREE.TorusGeometry(0.015, 0.004, 8, 24), "dark", lt); zl.position.set(0.19, Y - 0.07, 0);
  const st = { blocked: 0, align: 0, open: 0 };
  K.flow({ pts: [[0.21, Y + 0.08, 0.05], [0.19, Y + 0.035, 0.03]], c0: 0xff4a3a, n: 2, speed: 0.08, size: 0.016, active: () => st.open + st.blocked * 0.6 });
  for (const x of XS) K.flow({ pts: [[x + 0.026, Y - 0.085, 0.03], [x + 0.026, Y - 0.05, 0.03]], c0: 0x3ac46a, n: 2, speed: 0.06, size: 0.012, active: () => st.align });
  const hud = makeComboLockHud();
  const lb = [
    mkLabel10(K.root, "1 · CAM WHEELS", "#f59e0b", 0, Y + 0.13, 0.05, 0.24),
    mkLabel10(K.root, "2 · RIM BLOCKED", "#ef4444", 0, Y + 0.13, 0.05, 0.24),
    mkLabel10(K.root, "3 · CODE 3·7·1", "#38bdf8", 0, Y + 0.13, 0.05, 0.24),
    mkLabel10(K.root, "4 · FENCE SLIDES", "#3ae07a", 0, Y - 0.11, 0.06, 0.24),
    mkLabel10(K.root, "5 · 🔓 UNLOCKED", "#3ae07a", 0.12, Y + 0.13, 0.05, 0.24),
    mkLabel10(K.root, "6 · 🔒 SCRAMBLE", "#ef4444", 0, Y + 0.13, 0.05, 0.24),
  ];
  const CAMS = [
    [[0.0, Y, 0.0], 0.72, [0.9, 0.35, 1.8]],
    [[0.0, Y - 0.02, 0.0], 0.68, [0.9, 0.25, 1.8]],
    [[0.0, Y, 0.0], 0.70, [0.7, 0.35, 1.8]],
    [[0.0, Y - 0.03, 0.0], 0.66, [0.95, 0.2, 1.8]],
    [[0.08, Y - 0.01, 0.0], 0.74, [0.8, 0.3, 1.8]],
    [[0.0, Y, 0.0], 0.72, [0.9, 0.35, 1.8]],
  ];
  return { K, closeup: "cams", closeDir: [1.0, 0.3, 2.0], steps: CMB_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0.2, -0.1], dials: [0, 0.1, 0.12], cams: [0, 0, 0.2], fence: [0, -0.08, 0.15], spring: [0, -0.14, 0.12], button: [0.1, 0.08, 0.05], latch: [0.12, -0.08, 0.05] },
    animate(t) {
      const p = ((t % CMB_T) + CMB_T) % CMB_T, ph = stepIdx(CMB_STEPS, p);
      const S = comboLockState(p);
      st.blocked = ph === 1 ? 1 : 0;
      st.align = ph === 3 ? 1 : 0;
      st.open = ph === 4 ? 1 : 0;
      dials.forEach((g, i) => {
        const a = -(S.offs[i] * Math.PI) / 180;
        g.rotation.x = a; cams[i].rotation.x = a;
      });
      fG.position.y = S.fenceIn * 0.011;
      springs.forEach((s) => (s.scale.y = 0.02 + S.fenceIn * 0.011));
      btn.position.x = 0.17 + S.unlocked * 0.02 - (st.blocked ? 0.004 * Math.max(0, Math.sin(t * 6)) : 0);
      hook.rotation.z = S.unlocked * 0.6;
      zl.position.y = Y - 0.07 - S.unlocked * 0.04;
      fadeLb10(lb, ph); hud.draw(p);
    } };
}

// =============== Dynamic speaker driver ===============
export function buildDynamicSpeaker() {
  const K = new Kit(); const Y = 0.32; const root = new THREE.Group(); root.position.y = Y; root.rotation.y = -0.55; K.root.add(root);
  const mg = K.group("magnet", root); const mM = K.mat("magnet", "dark", "fer"); mM.color.set(0x3a3a40); mM.metalness = 0.2; mM.side = THREE.DoubleSide;
  own(K, "magnet", new THREE.Mesh(cutZ([[0.065, 0.015], [0.15, 0.015], [0.15, 0.06], [0.065, 0.06], [0.065, 0.015]]), mM), mg);
  const pl = K.group("pole", root); const pM = K.mat("pole", "steel", "p"); pM.side = THREE.DoubleSide;
  own(K, "pole", new THREE.Mesh(cutZ([[0, 0], [0.155, 0], [0.155, 0.015], [0.04, 0.015], [0.04, 0.078], [0, 0.078]]), pM), pl);
  own(K, "pole", new THREE.Mesh(cutZ([[0.047, 0.06], [0.155, 0.06], [0.155, 0.075], [0.047, 0.075], [0.047, 0.06]]), pM), pl);
  const field = []; for (let i = 0; i < 8; i++) { const a = Math.PI / 4 + 0.15 + (i / 7) * 1.3 * Math.PI; field.push(a); }
  const mov = new THREE.Group(); root.add(mov);
  const cl = K.group("coil", mov); const fM = K.mat("coil", "white", "former"); fM.color.set(0xe8d8a8); fM.side = THREE.DoubleSide;
  own(K, "coil", new THREE.Mesh(cutZ([[0.0425, 0.05], [0.0425, 0.112]], 48), fM), cl);
  const cM = K.mat("coil", "copper", "w"); cM.side = THREE.DoubleSide; own(K, "coil", new THREE.Mesh(cutZ([[0.0435, 0.056], [0.0455, 0.056], [0.0455, 0.08], [0.0435, 0.08], [0.0435, 0.056]], 48), cM), cl);
  for (let i = 0; i < 6; i++) { const r = own(K, "coil", new THREE.Mesh(new THREE.TorusGeometry(0.0457, 0.0009, 4, 48, 1.5 * Math.PI).rotateZ(Math.PI / 4 + 0.0), cM), cl); r.position.z = 0.058 + i * 0.004; }
  const spd = K.group("spider", mov); const spM = K.mat("spider", "orange", "sp"); spM.color.set(0xd8b878); spM.side = THREE.DoubleSide;
  const spPts = []; for (let i = 0; i <= 24; i++) { const r = lerp(0.046, 0.13, i / 24); spPts.push([r, 0.1 + 0.005 * Math.sin(i * Math.PI / 2)]); }
  own(K, "spider", new THREE.Mesh(cutZ(spPts, 64), spM), spd);
  const sr = K.group("surround", mov); const srM = K.mat("surround", "black", "rub"); srM.side = THREE.DoubleSide;
  own(K, "surround", new THREE.Mesh(cutZ([[0.235, 0.2], [0.245, 0.212], [0.258, 0.214], [0.268, 0.206], [0.272, 0.2]]), srM), sr);
  const cn = K.group("cone", mov); const coM = K.mat("cone", "white", "cone"); coM.color.set(0x2a2e36); coM.side = THREE.DoubleSide;
  own(K, "cone", new THREE.Mesh(cutZ([[0.044, 0.11], [0.12, 0.15], [0.237, 0.2]], 72), coM), cn);
  const capM = K.mat("cone", "white", "cap"); capM.color.set(0x1d1f24); capM.side = THREE.DoubleSide;
  own(K, "cone", new THREE.Mesh(new THREE.SphereGeometry(0.05, 32, 12, Math.PI / 4, 1.5 * Math.PI, 0, 0.9).rotateX(Math.PI / 2).translate(0, 0, 0.08), capM), cn);
  const bk = K.group("basket", root);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; if (a > Math.PI / 4 - 0.2 && a < Math.PI / 4 + 1.5 * Math.PI + 0.2) K.add("basket", bar(V(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.075), V(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.2), 0.02, 0.004), "dark", bk); }
  K.add("basket", new THREE.TorusGeometry(0.28, 0.008, 8, 72, 1.5 * Math.PI).rotateZ(Math.PI / 4), "dark", bk).position.z = 0.2;
  K.add("basket", new THREE.TorusGeometry(0.15, 0.006, 8, 72, 1.5 * Math.PI).rotateZ(Math.PI / 4), "dark", bk).position.z = 0.075;
  K.add("basket", box(0.03, 0.02, 0.01), "red", bk).position.set(0.0, -0.27, 0.19); K.add("basket", box(0.03, 0.02, 0.01), "black", bk).position.set(0.05, -0.265, 0.19);
  // waves
  const waves = []; for (let i = 0; i < 5; i++) { const w = glow(root, new THREE.TorusGeometry(0.2, 0.004, 6, 72), 0x3aa8ff, 0); waves.push(w); }
  const st = { field: 0, signal: 0, force: 0 };
  field.forEach((a) => K.flow({ parent: root, pts: [[Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.068], [Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.068]], c0: 0xff4ad8, n: 1, speed: 0.04, size: 0.008, active: () => st.field }));
  let sig = 0;
  K.flow({ parent: root, pts: [[0.0, -0.27, 0.2], [0.02, -0.18, 0.16], [0.03, -0.1, 0.12], [0.0, -0.046, 0.085]], c0: 0xff4a3a, c1: 0x3a8aff, n: 7, speed: 0.3, size: 0.012, active: () => st.signal, colorAt: (u, c) => c.setHSL(sig > 0 ? 0.0 : 0.6, 0.9, 0.55) });
  K.flow({ parent: root, pts: [[0.0, 0.0, 0.22], [0, 0, 0.3]], c0: 0xff6a3a, n: 3, speed: 0.1, size: 0.02, active: () => st.force });
  const hud = makeSpeakerHud();
  const lb = [
    mkLabel10(root, "1 · AC SIGNAL", "#fb923c", 0.10, -0.20, 0.20, 0.24),
    mkLabel10(root, "2 · RADIAL B GAP", "#e879f9", 0.14, 0.12, 0.08, 0.26),
    mkLabel10(root, "3 · F = B·I·L", "#f59e0b", -0.16, 0.16, 0.14, 0.24),
    mkLabel10(root, "4 · CONE PUMP", "#38bdf8", 0.0, 0.22, 0.22, 0.24),
    mkLabel10(root, "5 · SPIDER CENTER", "#3ae07a", 0.16, 0.10, 0.18, 0.26),
    mkLabel10(root, "6 · SOUND WAVES", "#38bdf8", 0.0, 0.24, 0.40, 0.26),
  ];
  const CAMS = [
    [[0.0, Y - 0.04, 0.08], 1.10, [1.5, 0.45, 1.4]],
    [[0.0, Y, 0.04], 0.92, [1.6, 0.5, 1.3]],
    [[0.0, Y, 0.08], 0.96, [1.5, 0.55, 1.4]],
    [[0.0, Y, 0.12], 1.08, [1.4, 0.5, 1.5]],
    [[0.0, Y, 0.12], 1.02, [1.5, 0.5, 1.4]],
    [[0.0, Y, 0.18], 1.25, [1.4, 0.55, 1.6]],
  ];
  return { K, closeup: "coil", closeDir: [1.6, 0.6, 1.4], steps: SPK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { magnet: [0, 0, -0.2], pole: [0, 0, -0.35], coil: [0.0, 0.15, 0.05], spider: [0, 0, 0.12], surround: [0, 0, 0.32], cone: [0, 0, 0.24], basket: [0, -0.1, 0.0] },
    animate(t) {
      const p = ((t % SPK_T) + SPK_T) % SPK_T, ph = stepIdx(SPK_STEPS, p);
      const S = speakerState(p);
      st.field = ph === 1 || ph === 2 ? 1 : 0.35;
      st.signal = ph === 0 || ph === 2 || ph >= 3 ? 1 : 0.25;
      st.force = ph >= 2 ? 1 : 0;
      sig = S.sig;
      mov.position.z = S.sig * 0.014;
      setEm(cM, [1, 0.5, 0.2], st.signal ? 0.25 + 0.35 * Math.abs(S.sig) : 0);
      waves.forEach((w, i) => {
        const wp = ((t * 0.5 + i / waves.length) % 1);
        w.position.z = 0.22 + wp * 0.45;
        const s = 1 + wp * 0.8; w.scale.set(s, s, 1);
        w.material.opacity = (ph >= 3 ? 1 : 0) * (1 - wp) * 0.72;
      });
      fadeLb10(lb, ph); hud.draw(p);
    } };
}

// =============== Digital bathroom scale ===============
export function buildDigitalScale() {
  const K = new Kit(); const PY = 0.075, C = 0.22;
  const pf = K.group("platform", K.root, true); const plat = new THREE.Group(); pf.add(plat);
  K.add("platform", rbox(0.6, 0.6, 0.012, 0.06).rotateX(Math.PI / 2), "glass", plat, 0xd8e8f8).position.y = PY;
  K.add("platform", rbox(0.58, 0.58, 0.03, 0.055).rotateX(Math.PI / 2), "glass", plat, 0xe8eef4).position.y = PY - 0.022;
  // LCD
  const lc = K.group("lcd"); const lcdG = new THREE.Group(); plat.add(lcdG);
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 96; const g2 = cv.getContext("2d"); const lt = new THREE.CanvasTexture(cv); lt.colorSpace = THREE.SRGBColorSpace;
  const draw = (v) => { g2.fillStyle = "#a8e8ff"; g2.fillRect(0, 0, 256, 96); g2.fillStyle = "#0a2a3a"; g2.font = "bold 62px monospace"; g2.textAlign = "right"; g2.textBaseline = "middle"; g2.fillText(v.toFixed(1), 190, 52); g2.font = "bold 28px system-ui"; g2.fillText("kg", 246, 62); lt.needsUpdate = true; };
  draw(0); const lcdM = new THREE.MeshBasicMaterial({ map: lt, toneMapped: false }); const lcd = own(K, "lcd", new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06).rotateX(-Math.PI / 2), lcdM), lcdG); lcd.position.set(0, PY + 0.0065, 0.21); lcd.renderOrder = 11;
  K.add("lcd", box(0.17, 0.006, 0.07), "black", lcdG).position.set(0, PY - 0.012, 0.21);
  // feet, load cells, gauges
  const ft = K.group("feet"); const lcG = K.group("loadCells"); const gg = K.group("gauges"); const cells = []; const gMs = [];
  const eS = new THREE.Shape(); eS.moveTo(-0.05, -0.012); eS.lineTo(0.05, -0.012); eS.lineTo(0.05, 0.012); eS.lineTo(-0.05, 0.012); eS.lineTo(-0.05, -0.012);
  const hole = new THREE.Path(); hole.moveTo(-0.03, -0.005); hole.lineTo(0.03, -0.005); hole.lineTo(0.03, 0.005); hole.lineTo(-0.03, 0.005); hole.lineTo(-0.03, -0.005); eS.holes.push(hole);
  const eGeo = extrude(eS, 0.02);
  [[-C, -C], [C, -C], [-C, C], [C, C]].forEach(([x, z], i) => {
    K.add("feet", cyl(0.035, 0.022, 32, 0.04), "black", ft).position.set(x, 0.011, z);
    const cg = new THREE.Group(); cg.position.set(x, 0.035, z); cg.rotation.y = Math.atan2(-x, -z) - Math.PI / 2; lcG.add(cg); K.add("loadCells", eGeo, "steel", cg, "al"); cells.push(cg);
    const gm = K.mat("gauges", "orange", "g" + i); gm.color.set(0xd8883a); gMs.push(gm);
    for (const s of [-1, 1]) { const gz = K.add("gauges", box(0.018, 0.002, 0.014), "orange", gg, "g" + i); const p = V(s * 0.015, 0.0125, 0).applyAxisAngle(V(0, 1, 0), cg.rotation.y); gz.position.set(x + p.x, 0.035 + 0.0125, z + p.z); gz.rotation.y = cg.rotation.y; }
  });
  K.mat("loadCells", "steel", "al").color.set(0xd8dde4);
  // wiring & pcb
  const wr = K.group("wiring"); const cols = [0xc8352e, 0x1d1f24, 0x3ac46a, 0xf2efe8];
  [[-C, -C], [C, -C], [-C, C], [C, C]].forEach(([x, z], i) => cols.forEach((c, j) => { const m = K.mat("wiring", "white", "w" + j); m.color.set(c); K.add("wiring", tube([[x * 0.85, 0.04, z * 0.85], [x * 0.5, 0.036 + j * 0.002, z * 0.5 + j * 0.004], [x * 0.15, 0.035, z * 0.15 + j * 0.004]], 0.0012, 20), "white", wr, "w" + j); }));
  const pc = K.group("pcb"); K.add("pcb", box(0.12, 0.004, 0.08), "green", pc, "b").position.set(0, 0.034, 0); const pbM = K.mat("pcb", "green", "b"); pbM.opacity = 0.9; pbM.color.set(0x1a7a3a);
  K.add("pcb", box(0.025, 0.004, 0.025), "black", pc).position.set(-0.02, 0.038, 0); K.add("pcb", box(0.02, 0.004, 0.015), "black", pc).position.set(0.03, 0.038, 0.01);
  for (const x of [-0.05, 0.05]) K.add("pcb", cyl(0.012, 0.004, 24), "steel", pc).position.set(x, 0.034, -0.035);
  const st = { load: 0, flex: 0, signal: 0, read: 0 }; let w = 0;
  for (const [x, z] of [[-0.12, -0.08], [0.12, -0.08], [0, 0.02], [-0.08, 0.1], [0.08, 0.1]]) K.flow({ pts: [[x, PY + 0.2, z], [x, PY + 0.03, z]], c0: 0xff6a3a, n: 3, speed: 0.12, size: 0.02, active: () => st.load + st.flex * 0.6 });
  [[-C, -C], [C, -C], [-C, C], [C, C]].forEach(([x, z]) => K.flow({ pts: [[x * 0.85, 0.045, z * 0.85], [x * 0.5, 0.045, z * 0.5], [x * 0.15, 0.045, z * 0.15]], c0: 0x3ac46a, c1: 0x9fe8ff, n: 4, speed: 0.15, size: 0.01, active: () => st.signal }));
  K.flow({ pts: [[0, 0.045, 0.04], [0, 0.05, 0.12], [0, PY - 0.01, 0.2]], c0: 0x9fe8ff, n: 3, speed: 0.12, size: 0.01, active: () => st.read + st.signal * 0.5 });
  const hud = makeScaleHud();
  const lb = [
    mkLabel10(K.root, "1 · 4-CORNER LOAD", "#fb923c", 0.0, PY + 0.15, 0.0, 0.28),
    mkLabel10(K.root, "2 · BEAM FLEX 0.08mm", "#f59e0b", C + 0.04, 0.12, -C, 0.30),
    mkLabel10(K.root, "3 · STRAIN ΔR <0.1%", "#e879f9", C + 0.04, 0.12, C, 0.28),
    mkLabel10(K.root, "4 · WHEATSTONE BRIDGE", "#3ae07a", -0.14, 0.13, 0.0, 0.30),
    mkLabel10(K.root, "5 · 24-BIT ADC", "#38bdf8", 0.0, 0.14, -0.06, 0.24),
    mkLabel10(K.root, "6 · LOCK 66.6 kg", "#22c55e", 0.0, PY + 0.13, 0.24, 0.26),
  ];
  const CAMS = [
    [[0.0, 0.06, 0.0], 1.12, [1.2, 0.95, 1.4]],
    [[C * 0.65, 0.04, -C * 0.65], 0.85, [1.4, 0.8, 1.3]],
    [[C * 0.65, 0.04, C * 0.65], 0.82, [1.3, 0.85, 1.3]],
    [[0.0, 0.04, 0.0], 0.92, [1.1, 1.05, 1.3]],
    [[0.0, 0.04, 0.0], 0.86, [0.9, 1.1, 1.3]],
    [[0.0, 0.06, 0.14], 0.96, [0.5, 0.95, 1.5]],
  ];
  let shown = -1;
  return { K, closeup: "loadCells", closeDir: [1.4, 0.9, 1.6], steps: DSC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { platform: [0, 0.28, 0], lcd: [0, 0.38, 0.1], feet: [0, -0.1, 0], loadCells: [0, 0.0, 0], gauges: [0, 0.08, 0], wiring: [0, 0.12, 0], pcb: [0, 0.18, -0.05] },
    animate(t) {
      const p = ((t % DSC_T) + DSC_T) % DSC_T, ph = stepIdx(DSC_STEPS, p);
      const S = scaleState(p);
      st.load = ph === 0 || ph === 1 ? 1 : 0.2;
      st.flex = ph === 1 || ph === 2 ? 1 : 0.2;
      st.signal = ph === 3 || ph === 4 ? 1 : 0;
      st.read = ph === 4 || ph === 5 ? 1 : 0;
      plat.position.y = -S.load * 0.005;
      cells.forEach((c) => (c.rotation.z = -S.flex * 0.036));
      gMs.forEach((m) => setEm(m, [1, 0.6, 0.1], S.flex * (ph === 2 || ph === 3 ? 0.85 + 0.3 * Math.sin(t * 7) : 0.28)));
      const v = Math.round(S.disp * 10) / 10;
      if (v !== shown) { shown = v; draw(v); }
      fadeLb10(lb, ph); hud.draw(p);
    } };
}
