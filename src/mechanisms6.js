import * as THREE from "three";
import { Kit, helix, lathe, cyl, box, tube, rbox, extrude, sm, lerp, clamp, TAU } from "./mechanisms.js";
import { stepIdx, PB_T, PB_STEPS, powerBankState, makePowerBankHud, BS_T, BS_STEPS, butaneState, makeButaneHud } from "./medviz.js";
function mkLabel6(parent, text, color, x, y, z, w = 0.24) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.82)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; let fs = 42; g.font = "bold 42px system-ui, sans-serif"; while (g.measureText(text).width > 226 && fs > 18) { fs -= 2; g.font = "bold " + fs + "px system-ui, sans-serif"; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}
const fadeLb6 = (arr, ph) => arr.forEach((l, i) => { if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18; else l.material.opacity = 0; });

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const S01 = (x) => sm(clamp(x, 0, 1));
function setBar(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = Math.max(1e-4, a.distanceTo(b)); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }
function glowMat(c, o = 0.5) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); }
function glow(parent, geo, c, o) { const m = new THREE.Mesh(geo, glowMat(c, o)); m.renderOrder = 30; m.raycast = () => {}; parent.add(m); return m; }
function setEm(mat, color, k) { if (mat.userData.hl) return; mat.emissive.setRGB(color[0], color[1], color[2]); mat.emissiveIntensity = k; }
function own(K, id, mesh, parent) { mesh.userData.part = id; if (!K.parts[id]) K.group(id); (parent || K.group(id)).add(mesh); K.parts[id].meshes.push(mesh); return mesh; }
function label(parent, text, color, pos, w = 0.16) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.78)"; g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 248, 88, 22); g.fill(); g.stroke();
  g.fillStyle = color; g.font = "bold 50px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 50);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.scale.set(w, w * 0.375, 1); s.position.copy(pos); s.renderOrder = 31; s.raycast = () => {}; parent.add(s); return s;
}

// ── v69 auto-sized, viewport-fitted step labels (same behaviour as v65 mkLabel65 / fitLabels65) ──
const LABEL_CAM69 = { cam: null };
function mkLabel69(parent, text, color, x, y, z, w = 0.24) {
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
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM69.cam = cam; };
  parent.add(s); return s;
}
const _lv69 = new THREE.Vector3(), _lr69 = new THREE.Vector3(), _lu69 = new THREE.Vector3();
function fitLabels69(arr, ph) {
  const cam = LABEL_CAM69.cam;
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
  _lr69.set(e[0], e[1], e[2]).normalize(); _lu69.set(e[4], e[5], e[6]).normalize();
  const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  arr.forEach((l, i) => {
    if (!l.userData.base) l.userData.base = l.position.clone();
    l.position.copy(l.userData.base);
    if (i !== ph) return;
    l.updateWorldMatrix(true, false);
    l.getWorldPosition(_lv69);
    const dist = cam.position.distanceTo(_lv69);
    const wpp = (2 * dist * tanH) / H;
    const aspect = l.userData.aspect || 2.6;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(230, (x1 - x0) * 0.62) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 6) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv69.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wpp < x0) dx = x0 - (sx - hw / wpp);
    if (sx + hw / wpp > x1) dx = x1 - (sx + hw / wpp);
    if (sy - hh / wpp < y0) dy = (sy - hh / wpp) - y0;
    if (sy + hh / wpp > y1) dy = (sy + hh / wpp) - y1;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr69.clone().multiplyScalar(dx * wpp).addScaledVector(_lu69, dy * wpp);
      if (wp) { wp.updateWorldMatrix(true, false); const q = wp.getWorldQuaternion(new THREE.Quaternion()).invert(); a.applyQuaternion(q); const sc = wp.getWorldScale(new THREE.Vector3()); a.divide(sc); }
      l.position.add(a);
    }
  });
}
const toX = (g) => { g.rotateZ(-Math.PI / 2); return g; };
const toZ = (g) => { g.rotateX(Math.PI / 2); return g; };

// =============== Power bank (v69 realistic) ===============
export function buildPowerBank() {
  const K = new Kit(); const LX = 0.74, LZ = 0.38, TY = 0.13;
  // ── housing: aluminium unibody shell (kept translucent), chamfered edges, end caps with screws, rubber feet ──
  const hg = K.group("housing", K.root, true);
  const shell = K.add("housing", rbox(LX, LZ, TY, 0.05), "glass", hg, 0x9fb4d0); shell.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) {
    const cap69 = K.add("housing", rbox(0.012, TY - 0.02, LZ - 0.02, 0.02), "dark", hg); cap69.rotation.y = Math.PI / 2; hg.children[hg.children.length - 1].position.set(s * (LX / 2 - 0.004), 0, 0);
    for (const z of [-0.13, 0.13]) { const sc = K.add("housing", toX(cyl(0.005, 0.003, 12)), "steel", hg); sc.position.set(s * (LX / 2 + 0.002), -0.035, z); }
  }
  K.add("housing", box(0.05, 0.004, 0.012), "glass", hg, 0x9fb4d0).position.set(0.2, TY / 2 + 0.001, 0.14);
  for (const [x, z] of [[-0.3, -0.14], [0.3, -0.14], [-0.3, 0.14], [0.3, 0.14]]) K.add("housing", rbox(0.05, 0.03, 0.004, 0.004), "black", hg).rotation.x = -Math.PI / 2, hg.children[hg.children.length - 1].position.set(x, -TY / 2 - 0.002, z);
  // ── cells: two Li-Po pouches with foil wrap, sealed edges, kapton tape and nickel tabs joined by a bus strip ──
  const cg = K.group("cells"); const pouchM = K.mat("cells", "steel", "foil"); pouchM.color.set(0xd9dde3); pouchM.roughness = 0.35;
  for (const z of [-0.088, 0.088]) {
    const p = K.add("cells", rbox(0.46, 0.155, 0.07, 0.012), "steel", cg, "foil"); p.rotation.x = -Math.PI / 2; p.position.set(-0.1, 0, z);
    K.add("cells", box(0.47, 0.012, 0.16), "steel", cg, "foil").position.set(-0.1, -0.008, z);
    for (const zz of [-0.08, 0.08]) K.add("cells", box(0.46, 0.004, 0.006), "steel", cg, "foil").position.set(-0.1, 0.0, z + zz);
    K.add("cells", box(0.006, 0.07, 0.16), "steel", cg, "foil").position.set(-0.333, 0, z);
    for (const x of [-0.26, 0.06]) { const t = K.add("cells", box(0.05, 0.074, 0.158), "orange", cg, "kapton"); t.position.set(x, 0, z); }
    for (const [dz, key] of [[-0.035, "copper"], [0.035, "steel"]]) { K.add("cells", box(0.05, 0.004, 0.024), key, cg).position.set(0.155, -0.004, z + dz); K.add("cells", box(0.012, 0.001, 0.024), "dark", cg).position.set(0.15, -0.0015, z + dz); }
    // foam pad under each cell
    K.add("cells", box(0.44, 0.004, 0.15), "black", cg).position.set(-0.1, -0.04, z);
  }
  const kap = K.mat("cells", "orange", "kapton"); kap.color.set(0xe0901c); kap.transparent = true; kap.opacity = 0.7; kap.depthWrite = false;
  K.add("cells", box(0.012, 0.004, 0.25), "steel", cg).position.set(0.18, -0.004, 0);
  K.add("cells", box(0.03, 0.003, 0.012), "steel", cg).position.set(0.2, -0.004, -0.035);
  // ── PCB: green FR4 board with mounting holes, BMS IC, MOSFETs, PD controller, MLCC caps, electrolytic caps, USB connectors' solder joints ──
  const pg = K.group("pcb"); const pcbM = K.mat("pcb", "blue", "board"); pcbM.color.set(0x15603a);
  K.add("pcb", rbox(0.17, 0.33, 0.008, 0.004), "blue", pg, "board").rotation.x = -Math.PI / 2; pg.children[pg.children.length - 1].position.set(0.265, -0.03, 0);
  for (const [x, z] of [[0.19, -0.15], [0.34, -0.15], [0.19, 0.15], [0.34, 0.15]]) { const h = K.add("pcb", cyl(0.004, 0.009, 12), "brass", pg); h.position.set(x, -0.03, z); }
  K.add("pcb", rbox(0.04, 0.04, 0.008, 0.004), "black", pg).position.set(0.27, -0.022, 0.06);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) K.add("pcb", box(0.006, 0.002, 0.003), "steel", pg).position.set(0.27 - 0.012 + i * 0.008, -0.025, 0.06 + s * 0.022);
  for (let i = 0; i < 4; i++) K.add("pcb", box(0.022, 0.006, 0.018), "black", pg).position.set(0.235 + (i % 2) * 0.03, -0.023, -0.005 + Math.floor(i / 2) * 0.025 - 0.12);
  K.add("pcb", rbox(0.03, 0.03, 0.005, 0.002), "black", pg).position.set(0.3, -0.023, -0.02);
  for (let i = 0; i < 6; i++) K.add("pcb", box(0.008, 0.006, 0.014), i % 2 ? "orange" : "dark", pg, i % 2 ? "cap" : undefined).position.set(0.2 + (i % 3) * 0.012, -0.023, 0.12 + Math.floor(i / 3) * 0.02);
  for (const [x, z] of [[0.315, 0.12], [0.315, 0.155]]) { K.add("pcb", lathe([[0, 0], [0.01, 0], [0.0105, 0.002], [0.0105, 0.022], [0.009, 0.025], [0, 0.025]], 20), "dark", pg).position.set(x, -0.026, z); K.add("pcb", cyl(0.0106, 0.004, 20), "steel", pg).position.set(x, -0.003, z); }
  // copper traces (thin strips) on the board
  for (const [x, z, l] of [[0.22, 0.02, 0.1], [0.31, -0.06, 0.08], [0.25, -0.14, 0.06]]) K.add("pcb", box(0.003, 0.001, l), "copper", pg).position.set(x, -0.0255, z);
  // ── inductor: shielded power inductor with ferrite drum core, copper winding and solder tabs ──
  const ig = K.group("inductor"); const IP = V(0.24, -0.008, -0.03);
  K.add("inductor", lathe([[0.02, -0.018], [0.038, -0.018], [0.038, 0.018], [0.033, 0.018], [0.033, -0.013], [0.012, -0.013], [0.012, 0.018], [0.0, 0.018], [0.0, -0.018]], 48), "black", ig).position.copy(IP);
  const coil = K.add("inductor", helix(0.023, 0.026, 7, 0.0032), "copper", ig); coil.position.set(IP.x, IP.y - 0.012, IP.z); const coilM = coil.material;
  for (const s of [-1, 1]) K.add("inductor", box(0.012, 0.003, 0.01), "steel", ig).position.set(IP.x + s * 0.042, IP.y - 0.02, IP.z);
  const ring = glow(ig, new THREE.TorusGeometry(0.045, 0.004, 8, 48).rotateX(Math.PI / 2), 0x38d8ff, 0); ring.position.copy(IP);
  // ── NTC thermistor: bead bonded to the cell with kapton, twin leads to the BMS ──
  const ng = K.group("ntc");
  K.add("ntc", new THREE.SphereGeometry(0.008, 16, 12), "black", ng).position.set(-0.02, 0.04, 0.088);
  const tp = K.add("ntc", box(0.04, 0.002, 0.03), "orange", ng, "tape"); tp.position.set(-0.02, 0.0365, 0.088); tp.material.color.set(0xe0901c);
  K.add("ntc", tube([[-0.01, 0.04, 0.088], [0.1, 0.045, 0.09], [0.19, 0.03, 0.1], [0.24, -0.02, 0.1]], 0.0018, 40), "red", ng);
  K.add("ntc", tube([[-0.012, 0.038, 0.084], [0.1, 0.043, 0.084], [0.19, 0.028, 0.094], [0.245, -0.02, 0.094]], 0.0018, 40), "black", ng);
  const ntcGlow = glow(ng, new THREE.SphereGeometry(0.016, 16, 12), 0xb06aff, 0); ntcGlow.position.set(-0.02, 0.04, 0.088);
  // ── ports: USB-C receptacle with tongue & contacts, USB-A receptacle, moulded plugs and strain-relief cables ──
  const pt = K.group("ports");
  const usbc = K.add("ports", rbox(0.085, 0.026, 0.04, 0.012), "steel", pt); usbc.rotation.y = Math.PI / 2; usbc.position.set(0.345, -0.005, -0.08);
  K.add("ports", box(0.042, 0.008, 0.05), "dark", pt).position.set(0.35, -0.005, -0.08);
  for (let i = 0; i < 6; i++) K.add("ports", box(0.03, 0.001, 0.003), "brass", pt).position.set(0.35, -0.0005, -0.095 + i * 0.006);
  for (const s of [-1, 1]) K.add("ports", box(0.02, 0.002, 0.006), "steel", pt).position.set(0.325, -0.01, -0.08 + s * 0.018);
  K.add("ports", box(0.045, 0.04, 0.115), "steel", pt).position.set(0.343, -0.002, 0.08);
  K.add("ports", box(0.046, 0.026, 0.1), "dark", pt).position.set(0.347, -0.002, 0.08);
  K.add("ports", box(0.046, 0.008, 0.08), "blue", pt).position.set(0.348, -0.008, 0.08);
  for (let i = 0; i < 4; i++) K.add("ports", box(0.03, 0.001, 0.006), "brass", pt).position.set(0.35, -0.0035, 0.05 + i * 0.02);
  const plugC = new THREE.Group(); pt.add(plugC);
  K.add("ports", rbox(0.075, 0.02, 0.05, 0.01), "steel", plugC).rotation.y = Math.PI / 2;
  const pb = K.add("ports", rbox(0.1, 0.04, 0.1, 0.02), "black", plugC); pb.rotation.y = Math.PI / 2; pb.position.x = 0.07;
  K.add("ports", lathe([[0.0, 0], [0.014, 0], [0.012, 0.03], [0.013, 0.035], [0, 0.035]], 16).rotateZ(-Math.PI / 2), "black", plugC).position.x = 0.12;
  K.add("ports", tube([[0.15, 0, 0], [0.22, 0, 0], [0.3, 0.02, -0.04]], 0.012, 30), "black", plugC);
  const plugA = new THREE.Group(); pt.add(plugA);
  K.add("ports", box(0.05, 0.035, 0.1), "steel", plugA); for (const dz of [-0.025, 0.025]) K.add("ports", box(0.02, 0.002, 0.012), "dark", plugA).position.set(-0.005, 0.0175, dz);
  const pa = K.add("ports", rbox(0.09, 0.05, 0.13, 0.01), "white", plugA); pa.position.x = 0.07;
  K.add("ports", lathe([[0.0, 0], [0.014, 0], [0.012, 0.03], [0.013, 0.035], [0, 0.035]], 16).rotateZ(-Math.PI / 2), "white", plugA).position.x = 0.115;
  K.add("ports", tube([[0.145, 0, 0], [0.22, 0, 0], [0.3, 0.02, 0.04]], 0.012, 30), "white", plugA);
  // ── LEDs + button: four SMD fuel-gauge LEDs behind light pipes, tactile switch with cap ──
  const lg = K.group("leds"); const ledM = [];
  for (let i = 0; i < 4; i++) { const m = new THREE.MeshPhysicalMaterial({ color: 0x1a3a50, emissive: 0x38d8ff, emissiveIntensity: 0, roughness: 0.25, clearcoat: 1 }); const mesh = own(K, "leds", new THREE.Mesh(box(0.022, 0.006, 0.01), m), lg); mesh.position.set(0.12 + i * 0.03, TY / 2 + 0.002, 0.16); ledM.push(m);
    const smd = own(K, "leds", new THREE.Mesh(box(0.012, 0.004, 0.008), new THREE.MeshPhysicalMaterial({ color: 0xe8e8e0, roughness: 0.4 })), lg); smd.position.set(0.12 + i * 0.03, TY / 2 - 0.006, 0.16); }
  K.add("leds", box(0.13, 0.004, 0.02), "black", lg).position.set(0.165, TY / 2 - 0.001, 0.16);
  const bg = K.group("button"); const btn = new THREE.Group(); bg.add(btn);
  K.add("button", lathe([[0, 0], [0.013, 0], [0.0135, 0.002], [0.012, 0.01], [0.009, 0.012], [0, 0.012]], 24), "dark", btn).position.set(0.29, TY / 2 - 0.002, 0.16);
  K.add("button", rbox(0.014, 0.014, 0.008, 0.002), "black", bg).position.set(0.29, -0.02, 0.16);
  K.add("button", cyl(0.003, 0.004, 10), "red", bg).position.set(0.29, -0.014, 0.16);
  // flows + labels
  const st = { inn: 0, mon: 0, boost: 0, out: 0 };
  K.flow({ pts: [[0.62, -0.005, -0.08], [0.36, -0.005, -0.08], [0.28, -0.015, -0.03], [0.2, -0.004, -0.06], [0.155, 0.0, -0.088], [-0.1, 0.045, -0.088]], c0: 0x4dff9a, c1: 0xffb030, n: 12, speed: 0.15, size: 0.02, active: () => st.inn });
  K.flow({ pts: [[0.155, 0.0, 0.088], [-0.1, 0.045, 0.088]], c0: 0xffb030, n: 5, speed: 0.12, size: 0.018, active: () => st.inn });
  for (const [a, b] of [[[-0.02, 0.05, 0.088], [0.26, 0.0, 0.06]], [[0.15, 0.01, -0.088], [0.26, 0.0, 0.05]], [[0.15, 0.01, 0.088], [0.27, 0.0, 0.06]]]) K.flow({ pts: [a, [(a[0] + b[0]) / 2, 0.06, (a[2] + b[2]) / 2], b], c0: 0xb06aff, n: 4, speed: 0.15, size: 0.014, active: () => st.mon });
  K.flow({ pts: [[-0.1, 0.045, -0.088], [0.155, 0.0, -0.088], [0.24, 0.02, -0.03]], c0: 0xffb030, n: 7, speed: 0.15, size: 0.018, active: () => st.boost + st.out });
  K.flow({ pts: [[0.24, 0.02, -0.03], [0.3, 0.0, -0.08], [0.36, -0.005, -0.08], [0.62, -0.005, -0.08]], c0: 0x38d8ff, n: 8, speed: 0.22, size: 0.022, active: () => st.out });
  K.flow({ pts: [[0.24, 0.02, -0.03], [0.3, 0.0, 0.08], [0.36, -0.002, 0.08], [0.62, -0.002, 0.08]], c0: 0x4dff9a, n: 8, speed: 0.22, size: 0.022, active: () => st.out });
  const hud = makePowerBankHud();
  const lb = [
    mkLabel69(K.root, "1 · USB-C 20V IN", "#ffb030", 0.1, 0.26, 0.0, 0.25),
    mkLabel69(K.root, "2 · BUCK → 4.2V", "#ffb030", 0.1, 0.26, 0.0, 0.25),
    mkLabel69(K.root, "3 · BMS GUARD", "#c084fc", 0.1, 0.26, 0.0, 0.24),
    mkLabel69(K.root, "4 · USB-PD 9V", "#38bdf8", 0.1, 0.26, 0.0, 0.24),
    mkLabel69(K.root, "5 · BOOST COIL", "#38d8ff", 0.1, 0.26, 0.0, 0.24),
    mkLabel69(K.root, "6 · FUEL GAUGE", "#4dff9a", 0.1, 0.26, 0.0, 0.24),
  ];
  const CAMS = [
    [[0.18, 0.02, 0], 1.10, [0.55, 0.55, 1.35]],
    [[-0.04, 0.02, 0], 1.08, [0.35, 0.65, 1.35]],
    [[0.06, 0.02, 0.04], 1.02, [0.35, 0.65, 1.35]],
    [[0.26, 0.02, 0], 1.05, [0.65, 0.50, 1.30]],
    [[0.22, 0.02, -0.02], 0.96, [0.45, 0.62, 1.30]],
    [[0.16, 0.03, 0.08], 1.08, [0.45, 0.60, 1.35]],
  ];
  return { K, closeup: "inductor", steps: PB_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { housing: [0, 0.32, 0], cells: [-0.12, -0.1, 0], pcb: [0.18, -0.12, 0], inductor: [0.18, 0.12, -0.12], ntc: [-0.05, 0.22, 0.15], ports: [0.32, 0, 0], leds: [0.05, 0.25, 0.2], button: [0.15, 0.25, 0.25] },
    animate(t) {
      const p = ((t % PB_T) + PB_T) % PB_T, ph = stepIdx(PB_STEPS, p);
      const S = powerBankState(p);
      const charging = ph <= 2;
      plugC.position.set(
        ph === 0 ? lerp(0.62, 0.36, S01(p / 2.2))
        : ph === 1 || ph === 2 ? 0.36
        : ph === 3 ? lerp(0.62, 0.36, S01((p - 18) / 2.0))
        : 0.36, -0.005, -0.08
      );
      plugA.position.set(ph >= 4 ? lerp(0.62, 0.36, S01((p - 24) / 2.2)) : 0.62, -0.002, 0.08);
      plugA.visible = ph >= 4; plugC.visible = plugC.position.x < 0.61;
      btn.position.y = ph === 5 && (p % 3) < 0.6 ? -0.004 : 0;
      st.inn = ph === 0 || ph === 1 ? 1 : 0;
      st.mon = ph === 2 ? 1 : 0;
      st.boost = ph === 3 || ph === 4 ? 1 : 0;
      st.out = ph === 4 || ph === 5 ? 1 : 0;
      setEm(coilM, [0.3, 0.85, 1], S.sw ? 0.3 + 0.3 * Math.abs(Math.sin(t * 28)) : (ph === 1 ? 0.22 : 0));
      ring.material.opacity = S.sw ? 0.28 + 0.3 * Math.abs(Math.sin(t * 22)) : 0;
      ntcGlow.material.opacity = ph === 2 ? 0.4 + 0.3 * Math.sin(t * 8) : 0;
      const lvl = Math.max(1, Math.min(4, Math.ceil(S.soc / 25)));
      const blink = charging ? lvl - 1 : -1;
      ledM.forEach((m, i) => { const on = i < lvl ? (i === blink ? (Math.sin(t * 6) > 0 ? 1 : 0.15) : 1) : 0.03; if (!m.userData.hl) m.emissiveIntensity = on * 2.2; });
      fadeLb6(lb, ph); fitLabels69(lb, ph); hud.draw(p);
    } };
}

// =============== Portable butane stove (v70 realistic) ===============
export function buildButaneStove() {
  const K = new Kit(); const BC = V(-0.12, 0.1, 0); const CAN = { x: 0.285, y: 0.052, r: 0.034, len: 0.29 };
  const bd = K.group("body", K.root, true); const eT = 0xd8dde6;
  // ── pressed-steel chassis: rolled top rim, drip tray, folded side skirts with louvres, rubber feet, corner screws ──
  K.add("body", rbox(0.8, 0.42, 0.012, 0.03), "glass", bd, eT).rotation.x = -Math.PI / 2; K.parts.body.meshes[0].position.set(0, 0.1, 0);
  for (const s of [-1, 1]) {
    K.add("body", cyl(0.006, 0.8, 12).rotateZ(Math.PI / 2), "steel", bd).position.set(0, 0.1, s * 0.21);
    K.add("body", cyl(0.006, 0.42, 12).rotateX(Math.PI / 2), "steel", bd).position.set(s * 0.4, 0.1, 0);
  }
  K.add("body", box(0.8, 0.008, 0.42), "glass", bd, eT).position.set(0, 0.004, 0);
  for (const s of [-1, 1]) {
    K.add("body", box(0.8, 0.1, 0.008), "glass", bd, eT).position.set(0, 0.05, s * 0.21);
    K.add("body", box(0.008, 0.1, 0.42), "glass", bd, eT).position.set(s * 0.4, 0.05, 0);
    K.add("body", box(0.79, 0.008, 0.012), "steel", bd).position.set(0, 0.004, s * 0.204); // folded bottom hem
    for (let i = 0; i < 6; i++) K.add("body", rbox(0.05, 0.012, 0.003, 0.004), "dark", bd).position.set(-0.34 + i * 0.07, 0.05, s * 0.215); // skirt louvres
  }
  K.add("body", box(0.008, 0.1, 0.42), "glass", bd, eT).position.set(0.19, 0.05, 0);
  for (const z of [-0.12, 0, 0.12]) K.add("body", box(0.012, 0.07, 0.02), "steel", bd).position.set(0.19, 0.05, z); // partition stiffening ribs
  for (const [x, z] of [[-0.36, -0.18], [0.36, -0.18], [-0.36, 0.18], [0.36, 0.18]]) {
    K.add("body", lathe([[0, 0], [0.016, 0], [0.018, 0.004], [0.014, 0.012], [0, 0.012]], 20), "black", bd).position.set(x, -0.012, z); // rubber feet
    K.add("body", cyl(0.005, 0.003, 12), "steel", bd).position.set(x, 0.1075, z); // deck screws
  }
  // burner well: pressed recess ring + enamelled drip pan under the burner
  K.add("body", cyl(0.13, 0.004, 64), "black", bd).position.set(BC.x, 0.104, 0);
  K.add("body", new THREE.TorusGeometry(0.128, 0.004, 8, 64).rotateX(Math.PI / 2), "steel", bd).position.set(BC.x, 0.106, 0);
  K.add("body", lathe([[0.03, 0], [0.118, 0], [0.122, 0.012], [0.118, 0.012], [0.114, 0.004], [0.03, 0.004]], 64), "steel", bd).position.set(BC.x, 0.086, 0);
  // canister bay: two formed cradle rails + rear stop bracket that the can slides on
  for (const s of [-1, 1]) { K.add("body", box(0.2, 0.006, 0.012), "steel", bd).position.set(CAN.x, 0.012, s * 0.026); K.add("body", box(0.2, 0.012, 0.004), "steel", bd).position.set(CAN.x, 0.018, s * 0.033); }
  K.add("body", box(0.004, 0.05, 0.07), "steel", bd).position.set(CAN.x, 0.035, -0.155);
  const lidP = new THREE.Group(); lidP.position.set(0.4, 0.106, 0); bd.add(lidP); K.add("body", box(0.21, 0.008, 0.42), "glass", lidP, 0xc04030).position.set(-0.105, 0, 0);
  K.add("body", box(0.2, 0.03, 0.006), "glass", lidP, 0xc04030).position.set(-0.105, -0.012, 0.207);
  K.add("body", box(0.2, 0.03, 0.006), "glass", lidP, 0xc04030).position.set(-0.105, -0.012, -0.207);
  for (const z of [-0.15, 0.15]) { K.add("body", cyl(0.007, 0.03, 12).rotateX(Math.PI / 2), "steel", lidP).position.set(0, 0, z); K.add("body", cyl(0.004, 0.034, 10).rotateX(Math.PI / 2), "dark", lidP).position.set(0, 0, z); }
  K.add("body", rbox(0.05, 0.012, 0.01, 0.004), "dark", lidP).position.set(-0.2, 0.006, 0);
  // ── butane cartridge: rolled top/bottom seams, printed label band, valve cup, keyed collar notch, brass valve stem ──
  const cn = K.group("canister"); const can = new THREE.Group(); cn.add(can); can.position.set(CAN.x, CAN.y, 0);
  const canM = K.mat("canister", "clearPlastic", "can"); canM.color.set(0xd8dde6); canM.opacity = 0.32;
  const prof = [[0, -CAN.len / 2], [CAN.r * 0.6, -CAN.len / 2 - 0.004], [CAN.r, -CAN.len / 2 + 0.012], [CAN.r, CAN.len / 2 - 0.012], [CAN.r * 0.6, CAN.len / 2 + 0.004], [0, CAN.len / 2]];
  K.add("canister", lathe(prof, 48).rotateX(Math.PI / 2), "clearPlastic", can, "can");
  for (const z of [-CAN.len / 2 + 0.004, CAN.len / 2 - 0.004]) K.add("canister", new THREE.TorusGeometry(CAN.r - 0.001, 0.0025, 8, 48), "steel", can).position.z = z; // double-seam chimes
  const band = K.add("canister", cyl(CAN.r + 0.0008, 0.12, 48, CAN.r + 0.0008, true).rotateX(Math.PI / 2), "red", can); band.position.z = 0.04;
  K.add("canister", cyl(CAN.r + 0.001, 0.012, 48, CAN.r + 0.001, true).rotateX(Math.PI / 2), "white", can).position.z = -0.05;
  const b = Math.asin(0.008 / CAN.r); const seg = new THREE.Shape(); seg.absarc(0, 0, CAN.r - 0.002, Math.PI + b, 2 * Math.PI - b, false); seg.closePath();
  const liqM = K.mat("canister", "clearPlastic", "liq"); liqM.color.set(0xf5c868); liqM.opacity = 0.55;
  const liq = K.add("canister", extrude(seg, CAN.len - 0.03, 0), "clearPlastic", can, "liq"); liq.position.z = 0.005;
  K.add("canister", lathe([[0.012, -0.004], [0.026, -0.004], [0.027, 0.0], [0.026, 0.006], [0.012, 0.006]], 32).rotateX(Math.PI / 2), "steel", can).position.z = -CAN.len / 2 - 0.006;
  K.add("canister", box(0.008, 0.008, 0.012), "dark", can).position.set(0, 0.024, -CAN.len / 2 - 0.006);
  K.add("canister", cyl(0.005, 0.016, 16).rotateX(Math.PI / 2), "brass", can).position.z = -CAN.len / 2 - 0.016;
  K.add("canister", cyl(0.0075, 0.003, 16).rotateX(Math.PI / 2), "brass", can).position.z = -CAN.len / 2 - 0.012; // stem collar
  K.add("canister", new THREE.TorusGeometry(0.0052, 0.0012, 6, 16), "black", can).position.z = -CAN.len / 2 - 0.02; // stem O-ring
  // ── lock lever: pivot bracket, stamped lever with grip pad, torsion return spring, magnetic safety catch ──
  const lk = K.group("lock"); const lev = new THREE.Group(); lev.position.set(CAN.x + 0.05, 0.1, -0.17); lk.add(lev);
  K.add("lock", box(0.012, 0.012, 0.09), "black", lev).position.set(0, 0, 0.04); K.add("lock", box(0.03, 0.016, 0.02), "black", lev).position.set(0, 0.006, 0.085);
  K.add("lock", rbox(0.034, 0.006, 0.024, 0.003), "red", lev).position.set(0, 0.016, 0.085);
  K.add("lock", cyl(0.004, 0.03, 10).rotateZ(Math.PI / 2), "steel", lev); // lever pivot pin
  for (const s of [-1, 1]) K.add("lock", box(0.004, 0.022, 0.018), "steel", lk).position.set(CAN.x + 0.05 + s * 0.009, 0.094, -0.17);
  K.add("lock", helix(0.007, 0.014, 4, 0.0012).rotateZ(Math.PI / 2), "steel", lk).position.set(CAN.x + 0.066, 0.1, -0.17);
  K.add("lock", cyl(0.016, 0.01, 24).rotateX(Math.PI / 2), "dark", lk).position.set(CAN.x, CAN.y, -0.172);
  K.add("lock", box(0.05, 0.02, 0.01), "red", lk, "mag").position.set(CAN.x, CAN.y + 0.03, -0.17);
  K.add("lock", box(0.056, 0.026, 0.004), "steel", lk).position.set(CAN.x, CAN.y + 0.03, -0.177); // magnet yoke plate
  // ── governor: brass regulator body, diaphragm cover with screws, rubber diaphragm, spring, adjustment cap, safety plunger ──
  const rg = K.group("regulator"); const RP = V(CAN.x, CAN.y, -0.19);
  K.add("regulator", lathe([[0, -0.015], [0.028, -0.015], [0.03, -0.012], [0.03, 0.012], [0.028, 0.015], [0, 0.015]], 40).rotateZ(Math.PI / 2), "brass", rg).position.copy(RP);
  K.add("regulator", cyl(0.009, 0.026, 16).rotateX(Math.PI / 2), "brass", rg).position.set(RP.x, RP.y, RP.z + 0.026); // inlet socket to the cartridge valve
  const dia = K.add("regulator", cyl(0.024, 0.004, 32).rotateZ(Math.PI / 2), "black", rg); dia.position.set(RP.x - 0.034, RP.y, RP.z);
  K.add("regulator", new THREE.TorusGeometry(0.027, 0.003, 8, 40).rotateZ(Math.PI / 2), "steel", rg).position.set(RP.x - 0.034, RP.y, RP.z); // diaphragm clamping ring
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("regulator", cyl(0.0028, 0.006, 8).rotateZ(Math.PI / 2), "steel", rg).position.set(RP.x - 0.037, RP.y + Math.cos(a) * 0.027, RP.z + Math.sin(a) * 0.027); }
  const spr = K.add("regulator", helix(0.012, 0.03, 5, 0.002).rotateZ(Math.PI / 2), "steel", rg); spr.position.set(RP.x - 0.036, RP.y, RP.z);
  K.add("regulator", cyl(0.016, 0.006, 24).rotateZ(Math.PI / 2), "steel", rg).position.set(RP.x - 0.07, RP.y, RP.z);
  K.add("regulator", lathe([[0, 0], [0.012, 0], [0.012, 0.012], [0.008, 0.016], [0, 0.016]], 20), "brass", rg).position.set(RP.x, RP.y + 0.015, RP.z); // over-pressure safety cap
  K.add("regulator", cyl(0.003, 0.012, 8), "steel", rg).position.set(RP.x, RP.y + 0.034, RP.z);
  // ── control knob + needle valve: fluted knob, brass valve body with bonnet nut, copper feed pipe with compression nuts ──
  const kn = K.group("knob"); const knob = new THREE.Group(); knob.position.set(0.1, 0.05, 0.215); kn.add(knob);
  K.add("knob", cyl(0.03, 0.025, 32).rotateX(Math.PI / 2), "black", knob);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const f = K.add("knob", box(0.004, 0.004, 0.024), "dark", knob); f.position.set(Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0); f.rotation.z = a; }
  K.add("knob", box(0.008, 0.04, 0.012), "dark", knob).position.z = 0.014; K.add("knob", box(0.004, 0.012, 0.004), "red", knob).position.set(0, 0.022, 0.02);
  K.add("knob", cyl(0.006, 0.03, 12).rotateX(Math.PI / 2), "steel", knob).position.z = -0.02; // knob spindle
  K.add("knob", box(0.04, 0.035, 0.05), "brass", kn).position.set(0.1, 0.05, 0.17);
  K.add("knob", lathe([[0.006, 0], [0.012, 0], [0.012, 0.012], [0.009, 0.014], [0.006, 0.014]], 6).rotateX(Math.PI / 2), "brass", kn).position.set(0.1, 0.05, 0.196); // bonnet nut
  for (const z of [0.146, 0.194]) K.add("knob", cyl(0.008, 0.008, 6).rotateX(Math.PI / 2), "brass", kn).position.set(0.1, 0.05, z);
  const gas = [[RP.x - 0.03, RP.y, RP.z], [0.15, 0.05, -0.19], [0.1, 0.05, -0.1], [0.1, 0.05, 0.145]];
  K.add("knob", tube(gas, 0.005, 60), "copper", kn);
  for (const [x, z] of [[0.15, -0.19], [0.1, -0.1]]) K.add("knob", new THREE.SphereGeometry(0.0065, 10, 8), "copper", kn).position.set(x, 0.05, z);
  // ── piezo igniter: moulded housing, spring-loaded hammer, piezo crystal, HV lead, ceramic-insulated electrode ──
  const ig = K.group("igniter");
  K.add("igniter", cyl(0.014, 0.07, 20).rotateZ(Math.PI / 2), "white", ig).position.set(0.04, 0.05, 0.17);
  for (const x of [0.008, 0.072]) K.add("igniter", cyl(0.0155, 0.004, 20).rotateZ(Math.PI / 2), "dark", ig).position.set(x, 0.05, 0.17);
  K.add("igniter", box(0.05, 0.004, 0.02), "steel", ig).position.set(0.04, 0.032, 0.17); // mounting clip to chassis floor
  const ham = K.add("igniter", box(0.014, 0.014, 0.014), "steel", ig); ham.position.set(0.075, 0.05, 0.17);
  K.add("igniter", box(0.008, 0.01, 0.01), "orange", ig, "crystal").position.set(0.01, 0.05, 0.17);
  K.add("igniter", tube([[0.0, 0.05, 0.17], [-0.05, 0.06, 0.12], [BC.x + 0.07, 0.085, 0.05], [BC.x + 0.06, 0.11, 0.03]], 0.002, 50), "red", ig);
  K.add("igniter", cyl(0.0025, 0.03, 10), "steel", ig).position.set(BC.x + 0.06, 0.12, 0.03);
  K.add("igniter", cyl(0.006, 0.012, 12), "white", ig).position.set(BC.x + 0.06, 0.104, 0.03);
  K.add("igniter", cyl(0.0075, 0.003, 12), "steel", ig).position.set(BC.x + 0.06, 0.099, 0.03); // electrode retaining nut
  const spark = glow(ig, tube([[BC.x + 0.06, 0.135, 0.03], [BC.x + 0.055, 0.14, 0.022], [BC.x + 0.058, 0.138, 0.012], [BC.x + 0.05, 0.142, 0.004]], 0.0022, 20), 0xd8f0ff, 0);
  // ── Venturi mixer: injector jet, bell-mouth inlet with air-shutter ports, throat, diffuser and burner feed elbow ──
  const vg = K.group("venturi");
  K.add("venturi", cyl(0.005, 0.02, 16).rotateZ(Math.PI / 2), "brass", vg).position.set(0.08, 0.05, 0.0);
  K.add("venturi", lathe([[0.002, 0], [0.006, 0], [0.006, 0.008], [0.003, 0.012], [0.002, 0.012]], 16).rotateZ(-Math.PI / 2), "brass", vg).position.set(0.07, 0.05, 0);
  K.add("venturi", tube([[0.1, 0.05, 0.145], [0.11, 0.05, 0.05], [0.09, 0.05, 0.0]], 0.004, 30), "copper", vg);
  K.add("venturi", lathe([[0.016, 0], [0.008, 0.04], [0.01, 0.1], [0.016, 0.15]], 32).rotateZ(Math.PI / 2), "brass", vg).position.set(0.06, 0.05, 0);
  K.add("venturi", new THREE.TorusGeometry(0.0165, 0.002, 6, 32).rotateZ(Math.PI / 2), "steel", vg).position.set(0.06, 0.05, 0);
  for (const s of [-1, 1]) K.add("venturi", box(0.018, 0.008, 0.004), "black", vg).position.set(0.052, 0.05, s * 0.016);
  K.add("venturi", cyl(0.019, 0.012, 32, 0.019, true).rotateZ(Math.PI / 2), "steel", vg).position.set(0.052, 0.05, 0); // rotary air shutter sleeve
  K.add("venturi", box(0.004, 0.012, 0.006), "steel", vg).position.set(0.052, 0.07, 0);
  K.add("venturi", tube([[-0.09, 0.05, 0], [BC.x + 0.01, 0.05, 0], [BC.x, 0.07, 0]], 0.016, 30), "brass", vg);
  K.add("venturi", box(0.03, 0.004, 0.03), "steel", vg).position.set(-0.02, 0.03, 0); // mixer support bracket
  // ── burner: bowl, spreader cap with flame-port slots, port ring, grate ring on four pressed legs with feet ──
  const bn = K.group("burner"); const BY = 0.112;
  K.add("burner", lathe([[0.02, -0.04], [0.025, -0.01], [0.07, 0.0], [0.072, 0.014], [0.0, 0.014]], 64), "steel", bn).position.set(BC.x, BY - 0.012, 0);
  K.add("burner", cyl(0.06, 0.008, 64), "dark", bn).position.set(BC.x, BY + 0.006, 0);
  K.add("burner", lathe([[0, 0.004], [0.05, 0.004], [0.062, 0.0], [0.062, -0.002], [0, -0.002]], 64), "dark", bn).position.set(BC.x, BY + 0.01, 0); // domed cap top
  K.add("burner", cyl(0.008, 0.006, 12), "steel", bn).position.set(BC.x, BY + 0.014, 0); // cap centre screw
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; const sl = K.add("burner", box(0.006, 0.006, 0.003), "black", bn); sl.position.set(BC.x + Math.cos(a) * 0.071, BY - 0.002, Math.sin(a) * 0.071); sl.rotation.y = -a; }
  K.add("burner", new THREE.TorusGeometry(0.15, 0.006, 8, 64).rotateX(Math.PI / 2), "black", bn).position.set(BC.x, BY + 0.01, 0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4;
    const p = K.add("burner", box(0.07, 0.035, 0.008), "black", bn); p.position.set(BC.x + Math.cos(a) * 0.13, BY + 0.025, Math.sin(a) * 0.13); p.rotation.y = -a;
    const leg = K.add("burner", box(0.03, 0.006, 0.01), "black", bn); leg.position.set(BC.x + Math.cos(a) * 0.165, BY + 0.0, Math.sin(a) * 0.165); leg.rotation.y = -a; // grate foot on the deck
    const arm = K.add("burner", box(0.05, 0.005, 0.012), "black", bn); arm.position.set(BC.x + Math.cos(a) * 0.085, BY + 0.042, Math.sin(a) * 0.085); arm.rotation.y = -a; // inward pan-support finger
  }
  const flames = []; const fG = new THREE.ConeGeometry(0.009, 0.05, 10, 1, true).translate(0, 0.025, 0), fI = new THREE.ConeGeometry(0.005, 0.026, 8, 1, true).translate(0, 0.013, 0);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; const g = new THREE.Group(); g.position.set(BC.x + Math.cos(a) * 0.074, BY, Math.sin(a) * 0.074); g.rotation.set(0, -a, -0.5); bn.add(g); const o = glow(g, fG, 0x3a6bff, 0), inr = glow(g, fI, 0x9fe8ff, 0); flames.push({ g, o, inr, ph: Math.random() * 6 }); }
  // flows + labels
  const st = { seat: 0, gas: 0, air: 0, spark: 0, heat: 0, pop: 0 };
  K.flow({ pts: [[CAN.x, CAN.y + 0.06, 0.12], [CAN.x, CAN.y + 0.06, -0.08]], c0: 0x4dff9a, n: 5, speed: 0.15, size: 0.022, active: () => st.seat });
  K.flow({ pts: [[CAN.x, CAN.y, -0.15], ...gas, [0.1, 0.05, 0.145], [0.11, 0.05, 0.05], [0.09, 0.05, 0.0], [0.0, 0.05, 0], [-0.1, 0.05, 0], [BC.x, 0.08, 0], [BC.x + 0.05, 0.11, 0.0]], c0: 0xffd24a, c1: 0x7ab8ff, n: 18, speed: 0.1, size: 0.016, active: () => st.gas });
  for (const s of [-1, 1]) K.flow({ pts: [[0.052, 0.05, s * 0.08], [0.052, 0.05, s * 0.02]], c0: 0x9fd8ff, n: 3, speed: 0.1, size: 0.016, active: () => st.air });
  K.flow({ pts: [[0.0, 0.05, 0.17], [-0.05, 0.06, 0.12], [BC.x + 0.07, 0.085, 0.05], [BC.x + 0.06, 0.12, 0.03]], c0: 0xd8f0ff, n: 6, speed: 0.4, size: 0.014, active: () => st.spark });
  K.flow({ pts: [[BC.x + 0.12, 0.16, 0], [0.18, 0.13, 0], [CAN.x, CAN.y + 0.05, 0]], c0: 0xff4a2a, n: 6, speed: 0.15, size: 0.022, active: () => st.heat });
  K.flow({ pts: [[CAN.x, CAN.y + 0.06, -0.05], [CAN.x, CAN.y + 0.06, 0.15]], c0: 0xff4a2a, n: 5, speed: 0.25, size: 0.024, active: () => st.pop });
  const hud = makeButaneHud();
  const lb = [
    mkLabel69(K.root, "1 · LOCK & SEAL", "#3ae07a", 0.0, 0.62, 0.0, 0.26),
    mkLabel69(K.root, "2 · EVAPORATE", "#f59e0b", 0.0, 0.62, 0.0, 0.25),
    mkLabel69(K.root, "3 · REGULATOR", "#ffb030", 0.0, 0.62, 0.0, 0.26),
    mkLabel69(K.root, "4 · VENTURI AIR", "#38bdf8", 0.0, 0.62, 0.0, 0.26),
    mkLabel69(K.root, "5 · PIEZO FLAME", "#60a5fa", 0.0, 0.62, 0.0, 0.26),
    mkLabel69(K.root, "6 · AUTO-EJECT!", "#ef4444", 0.0, 0.62, 0.0, 0.26),
  ];
  const CAMS = [
    [[0.22, 0.08, -0.04], 1.05, [0.70, 0.60, 1.25]],
    [[0.26, 0.08, 0.0], 1.00, [0.65, 0.55, 1.30]],
    [[0.18, 0.08, -0.10], 0.98, [0.45, 0.60, 1.30]],
    [[0.02, 0.08, 0.02], 1.02, [0.30, 0.65, 1.35]],
    [[-0.08, 0.12, 0.02], 1.05, [-0.25, 0.55, 1.45]],
    [[0.20, 0.10, 0.0], 1.12, [0.60, 0.58, 1.30]],
  ];
  return { K, closeup: "regulator", closeDir: [0.6, 0.6, -0.5], steps: BS_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: { body: [0, -0.28, 0], canister: [0.32, 0.05, 0.1], lock: [0.25, 0.2, -0.2], regulator: [0.18, 0.08, -0.3], knob: [0.05, 0, 0.3], igniter: [-0.05, 0.12, 0.3], venturi: [0, -0.1, 0.15], burner: [-0.05, 0.3, 0] },
    animate(t) {
      const p = ((t % BS_T) + BS_T) % BS_T, ph = stepIdx(BS_STEPS, p);
      const S = butaneState(p);
      lidP.rotation.z = -(ph === 0 ? lerp(1.1, 0, S01((p - 3.0) / 2.2)) : ph === 5 && S.eject > 0.2 ? lerp(0, 0.7, S.eject) : 0);
      can.position.z = lerp(0.032, 0, S.seat) + S.eject * 0.048;
      lev.rotation.x = S.eject > 0.05 ? -0.9 * S.eject : lerp(-0.9, 0, S01((p - 2.0) / 2.5));
      const kang = ph < 3 ? 0 : ph === 3 ? lerp(0, 1.5, S01((p - 18) / 4.5)) : ph === 4 ? lerp(1.5, 2.0, S01((p - 24) / 1.8)) : lerp(2.0, 0, S.eject);
      knob.rotation.z = -kang;
      ham.position.x = S.spark ? lerp(0.075, 0.05, S01((p - 24) / 0.8)) : 0.075;
      spark.material.opacity = S.spark && Math.sin(t * 50) > 0 ? 0.95 : 0;
      const over = ph === 5 ? S01((p - 30) / 2.5) : 0;
      dia.scale.set(1, 1 + over * 0.65, 1 + over * 0.65); dia.position.x = CAN.x - 0.034 - over * 0.006; spr.scale.x = 1 - over * 0.35;
      for (const f of flames) { const k = 1 + 0.18 * Math.sin(t * 14 + f.ph) + 0.1 * Math.sin(t * 23 + f.ph * 2); f.g.scale.set(1, k * (0.4 + 0.6 * S.flame), 1); f.o.material.opacity = S.flame * 0.55; f.inr.material.opacity = S.flame * 0.8; }
      st.seat = ph === 0 ? 1 : 0;
      st.gas = (ph >= 2 && ph <= 4) || (ph === 5 && S.eject < 0.2) ? 1 : 0;
      st.air = (ph === 3 || ph === 4) ? 1 : 0;
      st.spark = S.spark;
      st.heat = ph === 5 && S.eject < 0.4 ? 1 : 0;
      st.pop = ph === 5 && S.eject > 0.1 ? 1 : 0;
      fadeLb6(lb, ph); fitLabels69(lb, ph); hud.draw(p);
    } };
}
