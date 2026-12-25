import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, gear, extrude, sm, TAU } from "./mechanisms.js";
import {
  ERHU_T, ERHU_STEPS, erhuState, FLUTE_T, FLUTE_STEPS, fluteState, HORN_T, HORN_STEPS, frenchHornState,
  makeErhuHud, makeFluteHud, makeFrenchHornHud,
} from "./medviz.js";

// ── v56: auto-sized, non-clipping step labels (same helper as mechanisms22.js v55) ──
const LABEL_CAM = { cam: null };
function mkLabel23(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb23 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels23(arr, ph) {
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
// #92 二胡 Erhu (qianjin loop, bow hair threaded between the strings & python-skin hexagonal resonator)
function skinTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#c9a46a"; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 14; r++) for (let k = 0; k < 12; k++) {
    const x = k * 22 + (r % 2) * 11, y = r * 19;
    g.fillStyle = (r + k) % 3 === 0 ? "#5a3a1c" : (r + k) % 3 === 1 ? "#8a5a2b" : "#b98a4a";
    g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.closePath(); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ═══════════════════════════════════════════════════════════════════════════════
// #92 二胡 Erhu (qianjin loop, bow hair threaded between the strings & python-skin hexagonal resonator)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildErhu() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.05, 0); rootG.rotation.y = -0.55; rootG.scale.setScalar(0.86); K.root.add(rootG);

  const hongmu = new THREE.MeshPhysicalMaterial({ color: 0x5a2a14, roughness: 0.32, clearcoat: 0.75 });
  const hongmuDark = new THREE.MeshPhysicalMaterial({ color: 0x3a1a0b, roughness: 0.38, clearcoat: 0.55 });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x1a120d, roughness: 0.3, clearcoat: 0.6 });
  const skin = new THREE.MeshPhysicalMaterial({ map: skinTexture(), roughness: 0.55, clearcoat: 0.3 });
  const hairMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.6 });
  const silk = new THREE.MeshPhysicalMaterial({ color: 0xd9c27a, roughness: 0.7 });
  const felt = new THREE.MeshPhysicalMaterial({ color: 0x8e2f2a, roughness: 0.95 });
  const bone = new THREE.MeshPhysicalMaterial({ color: 0xefe6cf, roughness: 0.4 });
  const bamboo = new THREE.MeshPhysicalMaterial({ color: 0xc9a24e, roughness: 0.38, clearcoat: 0.55 });
  const wrap = new THREE.MeshPhysicalMaterial({ color: 0x2b2118, roughness: 0.6 });

  const CY = -0.24, CR = 0.072, DEP = 0.1; // resonator centre, circumradius, depth
  const skinZ = DEP / 2, backZ = -DEP / 2;
  const NZ = -0.028; // neck axis z (neck runs behind the strings, through the soundbox)
  const hexPts = (r) => Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const hexShape = (r, holeR = 0) => {
    const s = polyShape(hexPts(r));
    if (holeR > 0) { const h = new THREE.Path(); hexPts(holeR).reverse().forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath(); s.holes.push(h); }
    return s;
  };
  const AP = CR * Math.cos(Math.PI / 6); // apothem (flat-to-flat / 2)

  // ── 8. resonator (qin tong): hexagonal hardwood soundbox, six mitred panels, carved rear lattice window ──
  const rsG = K.group("resonator"); rootG.add(rsG);
  {
    // six side panels (slightly tapered toward the back is typical; keep straight walls with bevelled edges)
    const walls = own(K, "resonator", new THREE.Mesh(slabZ(hexShape(CR, CR - 0.009), DEP, 0.0012), hongmu), rsG);
    walls.position.set(0, CY, 0);
    // panel seam lines on the six arrises
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const seam = own(K, "resonator", new THREE.Mesh(box(0.0012, 0.0012, DEP - 0.004), hongmuDark), rsG);
      seam.position.set(Math.cos(a) * CR, CY + Math.sin(a) * CR, 0);
    }
    // front rim ring that the python skin is glued over
    const frim = own(K, "resonator", new THREE.Mesh(slabZ(hexShape(CR + 0.001, CR - 0.012), 0.004), hongmuDark), rsG);
    frim.position.set(0, CY, skinZ + 0.001);
    // back rim + carved lattice sound window (yin chuang)
    const brim = own(K, "resonator", new THREE.Mesh(slabZ(hexShape(CR - 0.004, CR - 0.014), 0.006), hongmuDark), rsG);
    brim.position.set(0, CY, backZ + 0.003);
    const lattice = new THREE.Group(); lattice.position.set(0, CY, backZ + 0.004); rsG.add(lattice);
    const RW = CR - 0.014;
    // outer lattice frame (hex ring) and inner ring
    own(K, "resonator", new THREE.Mesh(slabZ(hexShape(RW, RW - 0.004), 0.004), ebony), lattice);
    own(K, "resonator", new THREE.Mesh(slabZ(hexShape(RW * 0.42, RW * 0.42 - 0.0035), 0.004), ebony), lattice);
    // radial spokes and diagonal lattice bars between the rings
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const r0 = RW * 0.42, r1 = RW - 0.002;
      const bar = own(K, "resonator", new THREE.Mesh(box(r1 - r0, 0.0026, 0.0035), ebony), lattice);
      bar.position.set(Math.cos(a) * (r0 + r1) / 2, Math.sin(a) * (r0 + r1) / 2, 0); bar.rotation.z = a;
    }
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + Math.PI / 6;
      const r0 = RW * 0.55, r1 = RW * 0.86;
      for (const s of [-1, 1]) {
        const b = own(K, "resonator", new THREE.Mesh(box(0.012, 0.002, 0.003), hongmuDark), lattice);
        b.position.set(Math.cos(a) * (r0 + r1) / 2, Math.sin(a) * (r0 + r1) / 2, 0); b.rotation.z = a + s * 0.9;
      }
    }
    // centre carved boss
    const boss = own(K, "resonator", new THREE.Mesh(cyl(0.006, 0.005, 12), hongmuDark), lattice); boss.rotation.x = Math.PI / 2;
    // neck passes through the top and bottom panels: collars where the neck enters / leaves the box
    const topCollar = own(K, "resonator", new THREE.Mesh(cyl(0.0165, 0.008, 16, 0.015), hongmuDark), rsG); topCollar.position.set(0, CY + AP + 0.002, NZ);
    const botCollar = own(K, "resonator", new THREE.Mesh(cyl(0.016, 0.008, 16, 0.017), hongmuDark), rsG); botCollar.position.set(0, CY - AP - 0.002, NZ);
  }
  const backWaves = [];
  for (let i = 0; i < 3; i++) { const r = glow(rsG, new THREE.RingGeometry(0.03, 0.034, 6), 0xfbbf24, 0); r.position.set(0, CY, backZ - 0.004 - i * 0.001); backWaves.push(r); }

  // ── 3. neck (qin gan): slender round hardwood neck from the scroll, through the soundbox, into the base foot ──
  const nkG = K.group("neck"); rootG.add(nkG);
  const NECK_TOP = 0.455, FOOT_BOT = -0.385;
  own(K, "neck", new THREE.Mesh(cyl(0.0105, NECK_TOP - (CY - AP), 20, 0.0125), hongmu), nkG).position.set(0, (NECK_TOP + CY - AP) / 2, NZ);
  // neck continues inside / below the soundbox down into the foot
  own(K, "neck", new THREE.Mesh(cyl(0.0125, (CY - AP) - (FOOT_BOT + 0.02), 20, 0.0135), hongmu), nkG).position.set(0, ((CY - AP) + FOOT_BOT + 0.02) / 2, NZ);
  // head block (peg box) carrying the two pegs
  const headBlk = own(K, "neck", new THREE.Mesh(lathe([[0.0, 0.0], [0.014, 0.0], [0.0165, 0.012], [0.0165, 0.07], [0.014, 0.082], [0.011, 0.088], [0.0, 0.09]], 24), hongmuDark), nkG);
  headBlk.position.set(0, NECK_TOP - 0.004, NZ);
  // curved scroll headstock (qin tou): backward-curling scroll carved on top of the head
  {
    const pts = [];
    const sy = NECK_TOP + 0.082;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, a = -Math.PI / 2 + t * Math.PI * 2.3, rr = 0.03 * (1 - t * 0.72);
      pts.push([0, sy + 0.03 + Math.sin(a) * rr, NZ - 0.004 - rr * 0.0 - (Math.cos(a) + 1) * rr * 0.55 - t * 0.004]);
    }
    const scroll = own(K, "neck", new THREE.Mesh(tube(pts, 0.0105, 80), hongmuDark), nkG);
    scroll.scale.x = 0.8;
    // scroll eye
    const eye = own(K, "neck", new THREE.Mesh(cyl(0.0045, 0.02, 12), ebony), nkG); eye.rotation.z = Math.PI / 2;
    const last = pts[pts.length - 1]; eye.position.set(0, last[1], last[2]);
    // carved collar under the scroll
    const col = own(K, "neck", new THREE.Mesh(new THREE.TorusGeometry(0.0135, 0.0028, 8, 24), hongmu), nkG); col.rotation.x = Math.PI / 2; col.position.set(0, sy + 0.002, NZ);
  }
  // base foot (qin tuo): carved wooden foot the neck is socketed into, with a flat bottom
  {
    const foot = own(K, "neck", new THREE.Mesh(lathe([[0.0, 0.0], [0.03, 0.0], [0.034, 0.006], [0.033, 0.018], [0.026, 0.03], [0.02, 0.04], [0.016, 0.046], [0.0, 0.047]], 28), hongmuDark), nkG);
    foot.position.set(0, FOOT_BOT, NZ);
    foot.scale.z = 1.25;
    const socket = own(K, "neck", new THREE.Mesh(cyl(0.0165, 0.012, 16, 0.015), hongmu), nkG); socket.position.set(0, FOOT_BOT + 0.05, NZ);
    // string-tie hole / tail pin at the front of the foot where both strings are anchored
    const pin = own(K, "neck", new THREE.Mesh(cyl(0.0022, 0.012, 8), bone), nkG); pin.rotation.x = Math.PI / 2; pin.position.set(0, FOOT_BOT + 0.03, NZ + 0.036);
  }

  // ── 7. pythonSkin: python skin membrane stretched over the front, with edge binding ──
  const skG = K.group("pythonSkin"); rootG.add(skG);
  const mem = own(K, "pythonSkin", new THREE.Mesh(new THREE.ExtrudeGeometry(hexShape(CR - 0.001), { depth: 0.0016, bevelEnabled: false }), skin), skG);
  mem.position.set(0, CY, skinZ + 0.0028);
  // skin folded over the rim edges: thin darker border band
  const fold = own(K, "pythonSkin", new THREE.Mesh(slabZ(hexShape(CR + 0.0005, CR - 0.006), 0.0022), new THREE.MeshPhysicalMaterial({ color: 0x7a5428, roughness: 0.6 })), skG);
  fold.position.set(0, CY, skinZ + 0.0038);
  const skinGlow = glow(skG, new THREE.CircleGeometry(CR * 0.95, 6), 0xfbbf24, 0); skinGlow.position.set(0, CY, skinZ + 0.0048);
  const SKZ = skinZ + 0.0044; // skin surface

  // ── 2. tuningPegs: two tapered wooden friction pegs through the head, with string windings ──
  const pgG = K.group("tuningPegs"); rootG.add(pgG);
  const pegs = [];
  const PEG = [[0.515, 1, 0.0035], [0.472, -1, -0.0035]];
  PEG.forEach(([y, s, zo], i) => {
    const pg = new THREE.Group(); pg.position.set(0, y, NZ + zo); pgG.add(pg);
    // tapered shaft passing through the head block
    const shaft = own(K, "tuningPegs", new THREE.Mesh(cyl(0.0052, 0.078, 14, 0.0072), hongmuDark), pg); shaft.rotation.z = Math.PI / 2;
    // octagonal handle on the thick end, with a turned collar
    const knob = own(K, "tuningPegs", new THREE.Mesh(cyl(0.0105, 0.026, 8, 0.0125), hongmu), pg); knob.rotation.z = Math.PI / 2; knob.position.x = s * 0.046;
    const kcap = own(K, "tuningPegs", new THREE.Mesh(cyl(0.0075, 0.005, 8, 0.0105), hongmuDark), pg); kcap.rotation.z = Math.PI / 2; kcap.position.x = s * 0.061;
    const collar = own(K, "tuningPegs", new THREE.Mesh(cyl(0.0085, 0.003, 14), ebony), pg); collar.rotation.z = Math.PI / 2; collar.position.x = s * 0.031;
    // thin end tip on the far side
    const tip = own(K, "tuningPegs", new THREE.Mesh(cyl(0.0042, 0.004, 12, 0.0052), hongmuDark), pg); tip.rotation.z = Math.PI / 2; tip.position.x = -s * 0.0405;
    // string winding on the shaft beside the head
    const wind = own(K, "tuningPegs", new THREE.Mesh(helix(0.0072, 0.011, 4, 0.0009), K.mat("strings", "steel")), pg); wind.rotation.z = Math.PI / 2; wind.position.x = s * 0.0175;
    pegs.push({ pg, s });
  });

  // ── 5. strings: inner (D4) and outer (A4) steel strings ──
  const stG = K.group("strings"); rootG.add(stG);
  const BR_Y = CY + 0.005, BRZ_IN = SKZ + 0.0105, BRZ_OUT = SKZ + 0.03;
  const QY = 0.2; // qianjin height
  const STR_Z = NZ + 0.0145; // strings touch the front of the neck at the qianjin
  const zAt = (y, zb) => STR_Z + (zb - STR_Z) * (QY - y) / (QY - BR_Y);
  const strings = [
    { zb: BRZ_IN, top: 0.515, r: 0.0009, x: 0.0035 },
    { zb: BRZ_OUT, top: 0.472, r: 0.0007, x: -0.0035 },
  ];
  const TAIL_Y = FOOT_BOT + 0.03;
  strings.forEach((s) => {
    rod(stG, K, "strings", [s.x, s.top, NZ + 0.0075], [s.x * 0.6, QY, STR_Z + 0.0012], s.r, K.mat("strings", "steel"), 6);
    rod(stG, K, "strings", [s.x * 0.6, QY, STR_Z + 0.0012], [s.x * 0.4, BR_Y, s.zb], s.r, K.mat("strings", "steel"), 6);
    rod(stG, K, "strings", [s.x * 0.4, BR_Y, s.zb], [s.x * 0.3, CY - AP + 0.004, SKZ + 0.004], s.r, K.mat("strings", "steel"), 6);
    rod(stG, K, "strings", [s.x * 0.3, CY - AP + 0.004, SKZ + 0.004], [0, TAIL_Y, NZ + 0.036], s.r, K.mat("strings", "steel"), 6);
  });
  const ribUp = waveRibbon(stG, [[0.002, QY, STR_Z + 0.0012], [0.0014, BR_Y, BRZ_IN]], 0xf59e0b, 0.0022);
  const ribOut = waveRibbon(stG, [[-0.002, QY, STR_Z + 0.0012], [-0.0014, BR_Y, BRZ_OUT]], 0x38bdf8, 0.0022);

  // ── 4. qianjin: silk/cotton cord loop binding both strings to the neck (movable nut) ──
  const qjG = K.group("qianjin"); rootG.add(qjG);
  for (let k = 0; k < 3; k++) {
    const qLoop = own(K, "qianjin", new THREE.Mesh(new THREE.TorusGeometry(0.0142, 0.0016, 8, 32), silk), qjG);
    qLoop.rotation.x = Math.PI / 2; qLoop.scale.set(1, 1.12, 1); qLoop.position.set(0.0, QY + (k - 1) * 0.0034, NZ + 0.0015);
  }
  // cord passing over the strings on the front and the knot at the side
  const qFront = own(K, "qianjin", new THREE.Mesh(box(0.012, 0.0095, 0.0022), silk), qjG); qFront.position.set(0, QY, STR_Z + 0.0026);
  const knot = own(K, "qianjin", new THREE.Mesh(new THREE.SphereGeometry(0.0038, 10, 10), silk), qjG); knot.position.set(0.0145, QY - 0.004, NZ + 0.004);
  const qGlow = glow(qjG, new THREE.TorusGeometry(0.019, 0.0016, 8, 28), 0x22c55e, 0); qGlow.rotation.x = Math.PI / 2; qGlow.position.set(0, QY, NZ + 0.0015);

  // ── 6. bridge (qin ma): small wooden bridge on the skin + felt sound damper pad under the strings ──
  const brG = K.group("bridge"); rootG.add(brG);
  const bridge = new THREE.Group(); brG.add(bridge);
  {
    const b = own(K, "bridge", new THREE.Mesh(lathe([[0.0, 0.0], [0.0085, 0.0], [0.008, 0.003], [0.0055, 0.0075], [0.0045, 0.0095], [0.0, 0.01]], 18), new THREE.MeshPhysicalMaterial({ color: 0xd9b27a, roughness: 0.55 })), bridge);
    b.rotation.x = Math.PI / 2; b.position.set(0.0005, BR_Y, SKZ);
    // two string notches on the bridge top
    [-0.0014, 0.0014].forEach((dx) => { const n = own(K, "bridge", new THREE.Mesh(box(0.0008, 0.0012, 0.0012), ebony), bridge); n.position.set(dx, BR_Y, SKZ + 0.0098); });
  }
  // felt damper pad (qin dian) slipped between the strings and the skin below the bridge
  const pad = own(K, "bridge", new THREE.Mesh(rbox(0.026, 0.02, 0.0035, 0.0012), felt), brG); pad.position.set(0, BR_Y - 0.03, SKZ + 0.0018);
  const brGlow = glow(brG, new THREE.SphereGeometry(0.012, 12, 12), 0xfb923c, 0); brGlow.position.set(0.0005, BR_Y, SKZ + 0.012);

  // ── 1. bow (qin gong): bamboo bow, horsehair threaded BETWEEN the inner and outer strings ──
  const bwG = K.group("bow"); rootG.add(bwG);
  const bowMove = new THREE.Group(); bwG.add(bowMove);
  const BY = -0.05;
  const HZ = (zAt(BY, BRZ_IN) + zAt(BY, BRZ_OUT)) / 2;
  const STICK_Y = BY + 0.042;
  {
    // bamboo stick with node rings, slightly tapered toward the tip
    const stick = own(K, "bow", new THREE.Mesh(cyl(0.0042, 0.66, 12, 0.0034), bamboo), bowMove); stick.rotation.z = Math.PI / 2; stick.position.set(0.0, STICK_Y, HZ);
    for (let k = 0; k < 7; k++) { const nd = own(K, "bow", new THREE.Mesh(new THREE.TorusGeometry(0.0041 - k * 0.0001, 0.0006, 6, 14), wrap), bowMove); nd.rotation.y = Math.PI / 2; nd.position.set(-0.27 + k * 0.09, STICK_Y, HZ); }
    // horsehair ribbon (flat band) running frog → tip
    const hair = own(K, "bow", new THREE.Mesh(box(0.6, 0.0062, 0.0011), hairMat), bowMove); hair.position.set(0.0, BY, HZ);
    // frog (ebony) clamping the hair at the heel, with tension screw
    const frog = own(K, "bow", new THREE.Mesh(rbox(0.026, 0.04, 0.011, 0.0025), ebony), bowMove); frog.position.set(-0.3, BY + 0.021, HZ);
    const frogSlide = own(K, "bow", new THREE.Mesh(box(0.02, 0.004, 0.009), hongmuDark), bowMove); frogSlide.position.set(-0.3, BY + 0.0025, HZ);
    const screw = own(K, "bow", new THREE.Mesh(cyl(0.0016, 0.03, 8), K.mat("bow", "steel")), bowMove); screw.rotation.z = Math.PI / 2; screw.position.set(-0.318, BY + 0.03, HZ);
    const screwBtn = own(K, "bow", new THREE.Mesh(cyl(0.0055, 0.008, 12, 0.0045), ebony), bowMove); screwBtn.rotation.z = Math.PI / 2; screwBtn.position.set(-0.335, BY + 0.03, HZ);
    // heel plug connecting the stick end into the frog top
    rod(bowMove, K, "bow", [-0.3, STICK_Y, HZ], [-0.3, BY + 0.038, HZ], 0.004, ebony, 8);
    // tip: stick bent down to hold the hair
    rod(bowMove, K, "bow", [0.318, STICK_Y, HZ], [0.3, BY + 0.002, HZ], 0.0032, bamboo, 8);
    const tipCap = own(K, "bow", new THREE.Mesh(rbox(0.008, 0.012, 0.008, 0.002), ebony), bowMove); tipCap.position.set(0.3, BY + 0.001, HZ);
    // grip winding near the frog
    const grip = own(K, "bow", new THREE.Mesh(cyl(0.0048, 0.05, 12), wrap), bowMove); grip.rotation.z = Math.PI / 2; grip.position.set(-0.25, STICK_Y, HZ);
  }
  const ssGlow = glow(bowMove, new THREE.SphereGeometry(0.007, 12, 12), 0xef4444, 0); ssGlow.position.set(0, BY, HZ);
  // finger pressing the inner string (appears in step 3)
  const finger = glow(stG, new THREE.SphereGeometry(0.009, 12, 12), 0xef4444, 0);

  const lb = [
    mkLabel23(K.root, "BOW HAIR BETWEEN STRINGS", "#f59e0b", -0.22, 0.1, 0.1, 0.24),
    mkLabel23(K.root, "ROSIN GRIPS · STICK-SLIP", "#ef4444", -0.22, 0.1, 0.1, 0.23),
    mkLabel23(K.root, "FINGER STOPS THE STRING", "#fb923c", -0.2, 0.2, 0.08, 0.22),
    mkLabel23(K.root, "QIANJIN SETS STRING LENGTH", "#22c55e", -0.22, 0.3, 0.06, 0.24),
    mkLabel23(K.root, "BRIDGE DRIVES THE SKIN", "#fb923c", -0.2, -0.12, 0.12, 0.22),
    mkLabel23(K.root, "PYTHON SKIN RESONATES", "#fbbf24", -0.2, -0.24, 0.12, 0.22),
  ];

  const hud = makeErhuHud();
  const CAMS = [
    [[0.0, 0.12, 0.0], 0.56, [0.5, 0.14, 0.85]],
    [[0.0, 0.12, 0.02], 0.54, [0.55, 0.22, 0.8]],
    [[0.0, 0.12, 0.0], 0.54, [0.6, 0.12, 0.79]],
    [[0.0, 0.12, 0.0], 0.54, [0.55, 0.12, 0.83]],
    [[0.0, 0.1, 0.06], 0.54, [0.5, 0.2, 0.84]],
    [[0.0, 0.04, 0.0], 0.56, [-0.55, 0.18, 0.81]],
  ];
  // desktop: pull back and re-centre so the scroll and the soundbox both sit between the top bar and the HUD
  const CAMS_D = [
    [[0.0, 0.22, 0.0], 0.72, [0.5, 0.14, 0.85]],
    [[0.0, 0.22, 0.02], 0.70, [0.55, 0.22, 0.8]],
    [[0.0, 0.22, 0.0], 0.70, [0.6, 0.12, 0.79]],
    [[0.0, 0.22, 0.0], 0.70, [0.55, 0.12, 0.83]],
    [[0.0, 0.21, 0.06], 0.70, [0.5, 0.2, 0.84]],
    [[0.0, 0.26, 0.0], 0.74, [-0.55, 0.18, 0.81]],
  ];

  return {
    K, closeup: "pythonSkin", closeDir: [0.4, 0.2, 2.6], steps: ERHU_STEPS, hud: hud.el,
    stepCam: (i) => { const mob = typeof window !== "undefined" && window.innerWidth <= 860; const c = (mob ? CAMS : CAMS_D)[i]; return c && { target: c[0], r: mob ? c[1] * 0.68 : c[1], dir: c[2] }; },
    explode: {
      bow: [0.0, 0.0, 0.12], tuningPegs: [0.06, 0.02, 0], neck: [0, 0.03, -0.06], qianjin: [0, 0.0, 0.05],
      strings: [0, 0, 0.07], bridge: [0, 0, 0.05], pythonSkin: [0, 0, 0.04], resonator: [0, -0.03, -0.07],
    },
    animate(t) {
      const p = t % ERHU_T, S = erhuState(p), ph = S.ph;
      bowMove.position.x = Math.sin(t * 1.2) * 0.14 * (S.bow > 0.05 ? 1 : 0.15);
      const slip = (t * 8) % 1;
      ssGlow.material.opacity = S.bow * (0.35 + 0.55 * (slip > 0.8 ? 1 : 0.15));
      pegs.forEach(({ pg }, i) => { pg.rotation.x = ph === 3 && i === 1 ? Math.sin(t * 2) * 0.25 : 0; });
      const saw = (u, phs) => { const q = (u + phs) % 1; return q < 0.75 ? q / 0.75 * 2 - 1 : 1 - (q - 0.75) / 0.25 * 2; };
      ribUp.mesh.material.opacity = S.vib * 0.85;
      ribUp.update((u) => { const len = 1 - S.stop * 0.35; if (u < S.stop * 0.35) return 0; return saw((u - S.stop * 0.35) / len, slip) * Math.sin(((u - S.stop * 0.35) / len) * Math.PI) * 0.004 * S.vib; });
      ribOut.mesh.material.opacity = S.vib * (ph >= 5 ? 0.5 : 0.15);
      ribOut.update((u) => saw(u, slip + 0.3) * Math.sin(u * Math.PI) * 0.003 * S.vib * (ph >= 5 ? 1 : 0.2));
      const fy = QY - 0.12; finger.position.set(0.004, fy, zAt(fy, BRZ_IN) + 0.009); finger.material.opacity = S.stop * 0.8;
      qGlow.material.opacity = S.qian * (0.5 + 0.3 * Math.sin(t * 6));
      brGlow.material.opacity = S.bridge * (0.45 + 0.3 * Math.sin(t * 9));
      bridge.position.z = Math.sin(t * 30) * 0.0008 * S.bridge;
      skinGlow.material.opacity = S.skin * (0.16 + 0.1 * Math.abs(Math.sin(t * 12)));
      mem.scale.z = 1;
      backWaves.forEach((r, i) => { const k = (t * 0.9 + i * 0.33) % 1; r.material.opacity = S.skin * (1 - k) * 0.7; r.scale.setScalar(1 + k * 1.6); r.position.z = backZ - 0.004 - k * 0.05; });
      fadeLb23(lb, ph); fitLabels23(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #93 長笛 Concert Flute (embouchure edge-tone, Boehm key linkage & open-pipe harmonics)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildFlute() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.12, 0); rootG.rotation.x = -0.55; rootG.rotation.z = 0.08; rootG.scale.setScalar(1.25); K.root.add(rootG);

  const silver = new THREE.MeshPhysicalMaterial({ color: 0xdfe3ea, metalness: 1, roughness: 0.16, clearcoat: 0.5 });
  const silverDark = new THREE.MeshPhysicalMaterial({ color: 0xaeb5c0, metalness: 1, roughness: 0.28 });
  const silverCut = new THREE.MeshPhysicalMaterial({ color: 0xdfe3ea, metalness: 0.9, roughness: 0.2, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const padMat = new THREE.MeshPhysicalMaterial({ color: 0xf3ead2, roughness: 0.8 });
  const corkMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a36b, roughness: 0.9 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const R = 0.011;

  // proportions of a C concert flute (~670 mm): headjoint ~175, body ~300, foot ~160 (scaled to scene units)
  const X_HEAD = -0.40, X_BODY = -0.215, X_FOOT = 0.165, X_END = 0.325;

  // tube along X helper
  const xtube = (parent, id, x0, x1, r, mat, seg = 32, open = true, r2 = r) => {
    const m = own(K, id, new THREE.Mesh(cyl(r, x1 - x0, seg, r2, open), mat), parent); m.rotation.z = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, 0); return m;
  };
  const ring = (parent, id, x, r, t, mat) => { const m = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 32), mat), parent); m.rotation.y = Math.PI / 2; m.position.set(x, 0, 0); return m; };

  // ── 2. headjoint: tube, crown & cork screw, internal cork stopper (cutaway), tenon into the body ──
  const hjG = K.group("headjoint"); rootG.add(hjG);
  {
    // main headjoint tube: solid from the lip plate to the tenon
    xtube(hjG, "headjoint", -0.30, X_BODY, R, silver);
    // crown end shown as a cutaway (upper half removed) so the cork stopper and cork plate are visible
    const cut = own(K, "headjoint", new THREE.Mesh(new THREE.CylinderGeometry(R, R, -0.30 - X_HEAD, 32, 1, true, 0, Math.PI), silverCut), hjG);
    cut.rotation.z = -Math.PI / 2; cut.rotation.x = Math.PI; cut.position.set((X_HEAD - 0.30) / 2, 0, 0);
    // cut edges of the half tube
    [-1, 1].forEach((s) => { const e = own(K, "headjoint", new THREE.Mesh(box(-0.30 - X_HEAD, 0.0012, 0.0014), silverDark), hjG); e.position.set((X_HEAD - 0.30) / 2, 0, s * R); });
    // cork stopper inside, with metal cork plate and screw rod running to the crown
    const cork = own(K, "headjoint", new THREE.Mesh(cyl(R - 0.0012, 0.013, 24), corkMat), hjG); cork.rotation.z = Math.PI / 2; cork.position.set(X_HEAD + 0.03, 0, 0);
    const cplate = own(K, "headjoint", new THREE.Mesh(cyl(R - 0.0016, 0.0022, 24), silverDark), hjG); cplate.rotation.z = Math.PI / 2; cplate.position.set(X_HEAD + 0.0225, 0, 0);
    const srod = own(K, "headjoint", new THREE.Mesh(cyl(0.0018, 0.024, 10), K.mat("headjoint", "steel")), hjG); srod.rotation.z = Math.PI / 2; srod.position.set(X_HEAD + 0.011, 0, 0);
    // crown: threaded cap with knurled rim and rounded top
    const crown = own(K, "headjoint", new THREE.Mesh(lathe([[0, 0], [R + 0.0012, 0], [R + 0.0016, 0.003], [R + 0.0012, 0.011], [R - 0.002, 0.014], [0.004, 0.0155], [0, 0.0155]], 32), silver), hjG);
    crown.rotation.z = Math.PI / 2; crown.position.set(X_HEAD, 0, 0);
    const knurl = own(K, "headjoint", new THREE.Mesh(cyl(R + 0.0018, 0.004, 36), K.mat("headjoint", "knurl")), hjG); knurl.rotation.z = Math.PI / 2; knurl.position.set(X_HEAD - 0.005, 0, 0);
    // lip-plate sleeve ring & tenon socket at the body end
    ring(hjG, "headjoint", -0.296, R + 0.0006, 0.0009, silverDark);
    const socket = xtube(hjG, "headjoint", X_BODY - 0.022, X_BODY + 0.002, R + 0.0016, silver, 32, true);
    ring(hjG, "headjoint", X_BODY + 0.002, R + 0.0016, 0.0008, silverDark);
  }

  // ── 1. lipPlate: contoured lip plate with oval embouchure hole and sharp blowing edge ──
  const lpG = K.group("lipPlate"); rootG.add(lpG);
  const EX = -0.325;
  {
    // contoured lip plate: oval outline, slightly domed, sitting on top of the headjoint
    const outline = new THREE.Shape(); outline.absellipse(0, 0, 0.019, 0.0135, 0, TAU, false, 0);
    const plate = own(K, "lipPlate", new THREE.Mesh(new THREE.ExtrudeGeometry(outline, { depth: 0.0032, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 3, curveSegments: 32 }), silver), lpG);
    plate.rotation.x = -Math.PI / 2; plate.position.set(EX, R - 0.0022, 0);
    // riser connecting plate to tube
    const riser = own(K, "lipPlate", new THREE.Mesh(cyl(0.0105, 0.004, 24, 0.0125), silver), lpG); riser.scale.z = 1.35; riser.position.set(EX, R - 0.0005, 0);
    // embouchure hole: oval chimney with sharp blowing edge (thin rim wall)
    const hole = own(K, "lipPlate", new THREE.Mesh(new THREE.TorusGeometry(0.0058, 0.0009, 8, 32), silverDark), lpG); hole.rotation.x = Math.PI / 2; hole.scale.set(1.3, 1, 1); hole.position.set(EX, R + 0.0026, 0);
    const holeIn = own(K, "lipPlate", new THREE.Mesh(new THREE.CircleGeometry(0.0056, 28), new THREE.MeshPhysicalMaterial({ color: 0x20242c, roughness: 0.6 })), lpG); holeIn.rotation.x = -Math.PI / 2; holeIn.scale.set(1.3, 1, 1); holeIn.position.set(EX, R + 0.0018, 0);
    // sharp edge highlight on the far side of the embouchure (blowing edge)
    const edge = own(K, "lipPlate", new THREE.Mesh(box(0.0012, 0.0014, 0.011), silver), lpG); edge.position.set(EX + 0.0074, R + 0.0028, 0);
  }
  const lips = new THREE.Group(); lpG.add(lips);
  const lip = own(K, "lipPlate", new THREE.Mesh(rbox(0.03, 0.012, 0.02, 0.005), lipMat), lips); lip.position.set(EX - 0.008, R + 0.014, 0.0);
  const jet = glow(lpG, new THREE.ConeGeometry(0.003, 0.03, 10), 0x7dd3fc, 0); jet.rotation.z = -1.25; jet.position.set(EX - 0.006, R + 0.009, 0);
  const edgeGlow = glow(lpG, new THREE.SphereGeometry(0.005, 12, 12), 0xfbbf24, 0); edgeGlow.position.set(EX + 0.007, R + 0.002, 0);
  const jetFlow = [];
  for (let i = 0; i < 6; i++) { const d = glow(lpG, new THREE.SphereGeometry(0.0018, 8, 8), 0x7dd3fc, 0); jetFlow.push(d); }

  // ── 6. body: main tube carrying the tone holes, with tenon receiver at the foot end ──
  const bdG = K.group("body"); rootG.add(bdG);
  xtube(bdG, "body", X_BODY, X_FOOT, R, silver);
  {
    const recv = xtube(bdG, "body", X_FOOT - 0.002, X_FOOT + 0.02, R + 0.0016, silver, 32, true);
    ring(bdG, "body", X_FOOT + 0.02, R + 0.0016, 0.0008, silverDark);
  }

  // ── 5. toneHoles: drawn & soldered tone-hole chimneys on the body and foot ──
  const thG = K.group("toneHoles"); rootG.add(thG);
  const NH = 9;
  const holeX = (i) => -0.185 + i * 0.0415;
  const holes = [];
  const chimneyGeo = lathe([[0.0062, 0], [0.0074, 0], [0.0074, 0.0012], [0.0069, 0.0042], [0.0069, 0.0048], [0.0061, 0.0048], [0.0061, 0.0006]], 24);
  for (let i = 0; i < NH; i++) {
    const x = holeX(i);
    const ch = own(K, "toneHoles", new THREE.Mesh(chimneyGeo, silver), thG); ch.position.set(x, R - 0.0008, 0);
    holes.push({ x });
  }
  // foot tone holes (for the C / C# / low B? keys) on the side of the footjoint
  [0.215, 0.25].forEach((x) => { const ch = own(K, "toneHoles", new THREE.Mesh(chimneyGeo, silver), thG); ch.rotation.x = Math.PI / 2; ch.position.set(x, 0, R - 0.0008); });

  // ── 4. rods: Boehm clutch/axle rods carried on post pillars, with needle springs ──
  const rdG = K.group("rods"); rootG.add(rdG);
  const rods = [];
  const RODS = [[-0.0165, -0.2, 0.155], [0.0165, -0.2, 0.05], [0.0165, 0.07, 0.155]];
  const postGeo = lathe([[0.0, 0], [0.0026, 0], [0.0022, 0.0012], [0.0014, 0.003], [0.0014, 0.0062], [0.002, 0.0072], [0.0018, 0.0082], [0, 0.0082]], 14);
  RODS.forEach(([z, x0, x1], i) => {
    const piv = new THREE.Group(); piv.position.set(0, R + 0.0062, z); rdG.add(piv);
    const r = own(K, "rods", new THREE.Mesh(cyl(0.0015, x1 - x0, 10), i === 1 ? K.mat("rods", "steel") : silver), piv); r.rotation.z = Math.PI / 2; r.position.set((x0 + x1) / 2, 0, 0);
    rods.push(piv);
    const nP = Math.max(2, Math.round((x1 - x0) / 0.06) + 1);
    for (let k = 0; k < nP; k++) {
      const px = x0 + (x1 - x0) * k / (nP - 1);
      const post = own(K, "rods", new THREE.Mesh(postGeo, silver), rdG); post.position.set(px, R - 0.0012, z);
      // needle spring: thin blued-steel wire from the post to the rod/key arm
      const ns = own(K, "rods", new THREE.Mesh(cyl(0.00035, 0.012, 5), K.mat("rods", "blued")), rdG);
      ns.position.set(px + 0.006, R + 0.0045, z + Math.sign(z) * 0.0022); ns.rotation.z = Math.PI / 2; ns.rotation.y = Math.sign(z) * 0.35;
    }
    // rod end screws
    [x0, x1].forEach((x) => { const sc = own(K, "rods", new THREE.Mesh(cyl(0.0022, 0.0018, 10), silverDark), piv); sc.rotation.z = Math.PI / 2; sc.position.set(x, 0, 0); });
  });

  // ── 3. keys: Boehm key cups with felt pads, key arms soldered to the rods, finger plates & trill keys ──
  const kyG = K.group("keys"); rootG.add(kyG);
  const cups = [];
  const cupGeo = lathe([[0.0, 0.0026], [0.0082, 0.0026], [0.0094, 0.0022], [0.0096, 0.0002], [0.0092, -0.0012], [0.0086, -0.0012], [0.0086, 0.0014], [0.0, 0.0014]], 28);
  for (let i = 0; i < NH; i++) {
    const x = holeX(i);
    const side = i % 4 === 3 ? 1 : -1; // most cups hinged from the back rod, a few from the front
    const z = side * 0.0165;
    const piv = new THREE.Group(); piv.position.set(x, R + 0.0062, z); kyG.add(piv);
    // hinge barrel on the rod
    const hb = own(K, "keys", new THREE.Mesh(cyl(0.0023, 0.0075, 12), silver), piv); hb.rotation.z = Math.PI / 2;
    // curved key arm from rod to cup
    const arm = own(K, "keys", new THREE.Mesh(tube([[0, 0, 0], [0, 0.0006, -side * 0.008], [0, -0.0008, -side * 0.0165]], 0.0013, 10), silver), piv);
    const cup = own(K, "keys", new THREE.Mesh(cupGeo, silver), piv); cup.position.set(0, -0.0012, -side * 0.0165);
    const pad = own(K, "keys", new THREE.Mesh(cyl(0.0082, 0.0014, 24), padMat), piv); pad.position.set(0, -0.0016, -side * 0.0165);
    const padScrew = own(K, "keys", new THREE.Mesh(cyl(0.0014, 0.0012, 10), silverDark), piv); padScrew.position.set(0, 0.002, -side * 0.0165);
    cups.push({ piv, side });
  }
  // finger plates (ring keys / plateau touches) on the player's side, attached to the front rod
  for (let i = 1; i < NH - 1; i++) {
    const x = holeX(i) + 0.013;
    const fk = own(K, "keys", new THREE.Mesh(lathe([[0.0, 0.0], [0.0068, 0.0], [0.0072, 0.001], [0.0064, 0.0022], [0.0, 0.0024]], 24), silver), kyG);
    fk.rotation.x = -0.55; fk.position.set(x, R + 0.004, 0.021);
    const fa = own(K, "keys", new THREE.Mesh(box(0.0026, 0.0014, 0.008), silver), kyG); fa.position.set(x, R + 0.0058, 0.0178);
  }
  // trill keys: two small teardrop keys on the upper side of the body
  [0.0, 0.026].forEach((x) => {
    const tk = own(K, "keys", new THREE.Mesh(rbox(0.012, 0.0016, 0.005, 0.0007), silver), kyG); tk.position.set(x, R + 0.0072, -0.0225);
    const ta = own(K, "keys", new THREE.Mesh(box(0.0022, 0.0014, 0.007), silver), kyG); ta.position.set(x, R + 0.0068, -0.019);
  });
  // G lever / thumb rest area on the back: small thumb crutch under the body
  const crutch = own(K, "keys", new THREE.Mesh(rbox(0.006, 0.004, 0.012, 0.0015), silver), kyG); crutch.position.set(-0.2, -R - 0.002, -0.006);

  // ── 7. footjoint: short end tube with low C / C# (and B) roller keys ──
  const ftG = K.group("footjoint"); rootG.add(ftG);
  xtube(ftG, "footjoint", X_FOOT + 0.004, X_END, R, silver);
  {
    ring(ftG, "footjoint", X_END, R + 0.0002, 0.0012, silverDark);
    ring(ftG, "footjoint", X_FOOT + 0.006, R + 0.0008, 0.0008, silverDark);
    // footjoint rod on posts along the side
    const frod = own(K, "footjoint", new THREE.Mesh(cyl(0.0015, 0.12, 10), silver), ftG); frod.rotation.z = Math.PI / 2; frod.position.set(0.245, 0.0045, R + 0.0062);
    [0.19, 0.3].forEach((x) => { const p = own(K, "footjoint", new THREE.Mesh(postGeo, silver), ftG); p.rotation.x = Math.PI / 2; p.position.set(x, 0.0045, R - 0.0012); });
    // two side key cups covering the foot tone holes
    [0.215, 0.25].forEach((x) => {
      const c = own(K, "footjoint", new THREE.Mesh(cupGeo, silver), ftG); c.rotation.x = Math.PI / 2; c.position.set(x, 0, R + 0.0032);
      const a = own(K, "footjoint", new THREE.Mesh(box(0.0026, 0.006, 0.004), silver), ftG); a.position.set(x, 0.004, R + 0.005);
    });
    // roller keys (low C & C#) touched by the right little finger, with rollers between the touch plates
    [0.272, 0.29].forEach((x, i) => {
      const lv = own(K, "footjoint", new THREE.Mesh(rbox(0.015, 0.0022, 0.009, 0.001), silver), ftG); lv.position.set(x, -0.004, R + 0.012); lv.rotation.x = -0.3;
      const la = own(K, "footjoint", new THREE.Mesh(box(0.0024, 0.008, 0.006), silver), ftG); la.position.set(x, 0.001, R + 0.0075);
    });
    [0.281].forEach((x) => { const rl = own(K, "footjoint", new THREE.Mesh(cyl(0.0026, 0.0045, 14), silverDark), ftG); rl.rotation.z = Math.PI / 2; rl.position.set(x, -0.0035, R + 0.0125); });
    // low B roller? (not on C foot) — end cap ring already added
  }

  // ── 8. airColumn: vibrating air inside the open pipe ──
  const acG = K.group("airColumn"); rootG.add(acG);
  const column = waveRibbon(acG, [[EX, 0, 0], [X_END - 0.004, 0, 0]], 0x38bdf8, 0.004);
  const nodes = [];
  for (let i = 0; i < 3; i++) { const n = glow(acG, new THREE.SphereGeometry(0.004, 10, 10), 0xf472b6, 0); nodes.push(n); }
  const endWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(acG, new THREE.RingGeometry(0.012, 0.015, 28), 0xfbbf24, 0); w.rotation.y = Math.PI / 2; endWaves.push(w); }

  const lb = [
    mkLabel23(K.root, "BREATH JET ACROSS HOLE", "#7dd3fc", -0.26, 0.2, 0.04, 0.22),
    mkLabel23(K.root, "EDGE-TONE: JET FLIPS", "#fbbf24", -0.24, 0.2, 0.04, 0.21),
    mkLabel23(K.root, "OPEN PIPE RESONATES", "#38bdf8", 0.0, 0.2, 0.04, 0.21),
    mkLabel23(K.root, "FINGER OPENS TONE HOLE", "#22c55e", 0.1, 0.2, 0.04, 0.22),
    mkLabel23(K.root, "BOEHM ROD LINKS KEYS", "#a855f7", 0.12, 0.2, 0.04, 0.21),
    mkLabel23(K.root, "OVERBLOW → OCTAVE", "#ef4444", 0.02, 0.2, 0.04, 0.2),
  ];

  const hud = makeFluteHud();
  const CAMS = [
    [[-0.03, 0.17, 0.0], 0.37, [0.2, 0.5, 0.84]],
    [[-0.03, 0.17, 0.0], 0.37, [0.15, 0.6, 0.78]],
    [[0.0, 0.17, 0.0], 0.36, [0.1, 0.45, 0.89]],
    [[-0.02, 0.17, 0.0], 0.37, [0.2, 0.65, 0.73]],
    [[0.0, 0.17, 0.0], 0.37, [-0.2, 0.65, 0.73]],
    [[0.0, 0.17, 0.0], 0.37, [0.15, 0.4, 0.9]],
  ];

  return {
    K, closeup: "lipPlate", closeDir: [0.3, 1.2, 2.4], steps: FLUTE_STEPS, hud: hud.el,
    stepCam: (i) => { const mob = typeof window !== "undefined" && window.innerWidth <= 860; const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      lipPlate: [-0.02, 0.05, 0], headjoint: [-0.06, 0, 0], keys: [0, 0.05, 0.03], rods: [0, 0.03, -0.05],
      toneHoles: [0, 0.02, 0], body: [0, -0.04, 0], footjoint: [0.06, 0, 0], airColumn: [0, 0, 0.05],
    },
    animate(t) {
      const p = t % FLUTE_T, S = fluteState(p), ph = S.ph;
      jet.material.opacity = S.jet * 0.7;
      const flip = Math.sin(t * 30);
      jet.rotation.z = -1.25 + (S.edge > 0 ? flip * 0.18 : 0);
      edgeGlow.material.opacity = S.edge * (0.4 + 0.4 * Math.abs(flip));
      jetFlow.forEach((d, i) => {
        const k = (t * 1.6 + i / 6) % 1;
        d.position.set(EX - 0.03 + k * 0.036, R + 0.02 - k * 0.018 + (S.edge ? flip * 0.002 * k : 0), 0);
        d.material.opacity = S.jet * (1 - Math.abs(k - 0.5)) * 1.4;
      });
      // keys: closed by default; step 3 opens holes 3..5, step 4 linkage closes a far key when a near finger presses
      cups.forEach(({ piv, side }, i) => {
        let open = 0;
        if (ph === 3 && i >= 3 && i <= 5) open = S.openHole;
        if (ph >= 5 && i >= 4) open = S.openHole * 0.6;
        piv.rotation.x = -side * open * 0.45;
      });
      rods.forEach((r, i) => { r.rotation.x = (ph === 4 && i === 1 ? S.link : 0) * 0.6; });
      const harm = 1 + S.over;
      column.mesh.material.opacity = S.air * 0.8;
      column.update((u) => Math.sin(u * Math.PI * harm * (S.openHole > 0.5 && ph === 3 ? 1.25 : 1)) * Math.sin(t * 24 * harm) * 0.006 * S.air);
      nodes.forEach((n, i) => {
        const cnt = harm + 1;
        n.position.set(EX + (X_END - EX) * (i + 1) / cnt, 0, 0);
        n.material.opacity = S.air * (i < cnt - 1 ? 0.8 : 0);
      });
      endWaves.forEach((w, i) => { const k = (t * 1.1 + i * 0.33) % 1; w.position.set(X_END + 0.005 + k * 0.05, 0, 0); w.material.opacity = S.air * (1 - k) * 0.7; w.scale.setScalar(1 + k * 1.8); });
      fadeLb23(lb, ph); fitLabels23(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #94 法國號 Double French Horn (rotary valves, lever linkages & F/B♭ coiled tubing)
// ═══════════════════════════════════════════════════════════════════════════════
export function buildFrenchHorn() {
  const K = new Kit();
  const rootG = new THREE.Group(); rootG.position.set(0.0, 0.1, 0); rootG.rotation.x = -0.1; rootG.scale.setScalar(1.15); K.root.add(rootG);

  const brassSolid = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.95, roughness: 0.22, clearcoat: 0.4 });
  const brassCut = new THREE.MeshPhysicalMaterial({ color: 0xe0b657, metalness: 0.9, roughness: 0.28, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  const brassDark = new THREE.MeshPhysicalMaterial({ color: 0xa87f2e, metalness: 1, roughness: 0.32 });
  const rotorMat = new THREE.MeshPhysicalMaterial({ color: 0xe8c56a, metalness: 1, roughness: 0.2 });
  const nickel = new THREE.MeshPhysicalMaterial({ color: 0xd5d9df, metalness: 1, roughness: 0.2 });
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x1c1c1e, roughness: 0.85 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const tb = (pts, r, parent, id, mat, seg = 64) => own(K, id, new THREE.Mesh(tube(pts, r, seg), mat), parent);
  // tapered tube along a curve (bell pipe / bell throat)
  const taperTube = (pts, r0, r1, parent, id, mat, seg = 64) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(V3));
    const g = new THREE.TubeGeometry(curve, seg, 1, 14, false);
    const pos = g.attributes.position, N = seg, R = 14;
    const c = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      curve.getPointAt(i / N, c);
      const rr = r0 + (r1 - r0) * Math.pow(i / N, 1.6);
      for (let j = 0; j <= R; j++) {
        const k = i * (R + 1) + j;
        const v = new THREE.Vector3().fromBufferAttribute(pos, k).sub(c).multiplyScalar(rr).add(c);
        pos.setXYZ(k, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
    return own(K, id, new THREE.Mesh(g, mat), parent);
  };
  const ferrule = (parent, id, p, dir, r) => { const m = own(K, id, new THREE.Mesh(cyl(r, 0.006, 18), brassDark), parent); alignY(m, dir); m.position.set(...p); return m; };

  // ── 1. mouthpiece: deep funnel (horn) mouthpiece and buzzing lips ──
  const mpG = K.group("mouthpiece"); rootG.add(mpG);
  {
    // horn mouthpiece: narrow rim, deep conical funnel cup, long tapered shank
    const cup = own(K, "mouthpiece", new THREE.Mesh(lathe([
      [0.0022, 0.0], [0.0028, 0.012], [0.0034, 0.024], [0.0042, 0.034], [0.0062, 0.043], [0.0092, 0.0495], [0.0102, 0.052],
      [0.0102, 0.0545], [0.0086, 0.0548], [0.0076, 0.0525], [0.0052, 0.045], [0.0034, 0.036], [0.0026, 0.026], [0.0, 0.026],
    ], 40), nickel), mpG);
    cup.rotation.z = -Math.PI / 2; cup.position.set(0.30, 0.2, 0);
    // shank collar
    const col = own(K, "mouthpiece", new THREE.Mesh(cyl(0.0036, 0.004, 16, 0.0032), nickel), mpG); col.rotation.z = Math.PI / 2; col.position.set(0.303, 0.2, 0);
  }
  [0.005, -0.005].forEach((dy) => { const l = own(K, "mouthpiece", new THREE.Mesh(rbox(0.007, 0.008, 0.024, 0.003), lipMat), mpG); l.position.set(0.358, 0.2 + dy, 0); });
  const lipGlow = glow(mpG, new THREE.RingGeometry(0.01, 0.015, 24), 0xfb7185, 0); lipGlow.rotation.y = Math.PI / 2; lipGlow.position.set(0.355, 0.2, 0);

  // ── 2. leadpipe: long tapered leadpipe from the mouthpiece receiver into the coils ──
  const lpG = K.group("leadpipe"); rootG.add(lpG);
  {
    const recv = own(K, "leadpipe", new THREE.Mesh(cyl(0.0042, 0.018, 18, 0.0036), brassSolid), lpG); recv.rotation.z = Math.PI / 2; recv.position.set(0.292, 0.2, 0);
    taperTube([[0.284, 0.2, 0], [0.24, 0.2, -0.002], [0.2, 0.19, -0.006], [0.178, 0.165, -0.01], [0.17, 0.125, -0.012]], 0.0036, 0.0056, lpG, "leadpipe", brassSolid, 48);
    ferrule(lpG, "leadpipe", [0.17, 0.122, -0.012], [0, 1, 0], 0.0066);
  }

  // ── 6. coiledTubing: main coils (hoop) of the horn, with the main tuning slide, finger hook & water key ──
  const ctG = K.group("coiledTubing"); rootG.add(ctG);
  const CC = [0.0, -0.02];
  {
    // leadpipe end -> outer coil -> inner coil -> back out to the thumb valve
    const pts = [[0.17, 0.12, -0.012]];
    for (let i = 0; i <= 150; i++) {
      const f = i / 150, a = Math.PI * 0.42 - f * TAU * 2.35, rr = 0.15 - f * 0.03;
      pts.push([CC[0] + Math.cos(a) * rr, CC[1] + Math.sin(a) * rr, -0.03 + Math.sin(f * TAU * 1.5) * 0.018]);
    }
    pts.push([-0.15, 0.035, -0.012], [-0.165, 0.07, 0.005], [-0.15, 0.1, 0.02]);
    tb(pts, 0.0062, ctG, "coiledTubing", brassSolid, 220);
    // main tuning slide: U-shaped slide on the lower right of the hoop with outer slide tubes
    const SX0 = 0.1, SX1 = 0.15, SY = -0.15;
    tb([[SX0, -0.1, -0.03], [SX0, SY, -0.03], [SX0 + 0.012, SY - 0.028, -0.03], [SX1 - 0.012, SY - 0.028, -0.03], [SX1, SY, -0.03], [SX1, -0.085, -0.03]], 0.0062, ctG, "coiledTubing", brassSolid, 48);
    [SX0, SX1].forEach((x) => { const o = own(K, "coiledTubing", new THREE.Mesh(cyl(0.0072, 0.04, 18, 0.0072, true), brassDark), ctG); o.position.set(x, -0.105, -0.03); });
    // finger hook on the slide bow
    const hook = own(K, "coiledTubing", new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0014, 8, 20, Math.PI * 1.3), brassSolid), ctG); hook.position.set(SX0 + 0.025, SY - 0.03, -0.022); hook.rotation.x = 0.3;
    rod(ctG, K, "coiledTubing", [SX0 + 0.025, SY - 0.028, -0.03], [SX0 + 0.025, SY - 0.03, -0.024], 0.0014, brassSolid, 6);
    // water key (spit valve) on the slide bow: cork pad, lever, spring
    const wk = own(K, "coiledTubing", new THREE.Mesh(cyl(0.0032, 0.006, 12), brassDark), ctG); wk.position.set(SX1 - 0.012, SY - 0.033, -0.03);
    const wkPad = own(K, "coiledTubing", new THREE.Mesh(cyl(0.0036, 0.0018, 12), corkMatH()), ctG); wkPad.position.set(SX1 - 0.012, SY - 0.0368, -0.03);
    const wkLev = own(K, "coiledTubing", new THREE.Mesh(box(0.018, 0.0016, 0.004), brassSolid), ctG); wkLev.position.set(SX1 - 0.022, SY - 0.038, -0.03);
    rod(ctG, K, "coiledTubing", [SX1 - 0.03, SY - 0.036, -0.03], [SX1 - 0.03, SY - 0.028, -0.03], 0.0012, brassDark, 6);
  }
  const coilGlow = glow(ctG, new THREE.TorusGeometry(0.13, 0.003, 6, 60), 0xfbbf24, 0); coilGlow.position.set(0, -0.02, -0.03);

  // ── 5. thumbValve: thumb-operated change valve switching F / B♭ ──
  const tvG = K.group("thumbValve"); rootG.add(tvG);
  const TX = -0.1, TY = 0.1, VZ = 0.03;
  const thumbRot = new THREE.Group(); thumbRot.position.set(TX, TY, VZ); tvG.add(thumbRot);
  {
    // tubing from coil exit into the thumb valve
    tb([[-0.15, 0.1, 0.02], [-0.135, 0.1, 0.028], [TX - 0.018, TY, VZ]], 0.0058, tvG, "thumbValve", brassSolid, 24);
    rotaryCasing(K, tvG, "thumbValve", TX, TY, VZ, 0.0185, brassSolid, brassCut, brassDark);
    buildRotor(K, thumbRot, "thumbValve", 0.0165, rotorMat, brassDark, nickel);
  }
  // B♭ side tubing: shorter loop
  const bbPts = [[TX, TY + 0.0185, VZ], [TX - 0.01, TY + 0.06, 0.0], [-0.06, TY + 0.1, -0.02], [0.02, TY + 0.09, -0.03], [0.06, TY + 0.04, -0.02], [0.085, TY + 0.005, 0.02], [0.1, TY, VZ - 0.012]];
  tb(bbPts, 0.0055, tvG, "thumbValve", brassSolid);
  const bbGlow = glow(tvG, tube(bbPts, 0.003, 48), 0x38bdf8, 0);
  // F side extra loop (longer)
  const fPts = [[TX, TY - 0.0185, VZ], [TX - 0.03, TY - 0.06, 0.0], [-0.16, TY - 0.12, -0.02], [-0.1, -0.2, -0.03], [0.0, -0.2, -0.02], [0.06, -0.1, 0.0], [0.085, TY - 0.005, 0.02], [0.1, TY, VZ - 0.012]];
  tb(fPts, 0.0055, tvG, "thumbValve", brassSolid);
  const fGlow = glow(tvG, tube(fPts, 0.003, 48), 0xf59e0b, 0);
  // F/B♭ crook tuning slides ends join the valve cluster entry
  tb([[0.1, TY, VZ - 0.012], [0.112, TY, VZ]], 0.0058, tvG, "thumbValve", brassSolid, 8);

  // ── 3. rotaryValves: three rotary valves in a row, each with its valve slide ──
  const rvG = K.group("rotaryValves"); rootG.add(rvG);
  const VX = [0.13, 0.185, 0.24], VY = 0.1;
  const rotors = [];
  VX.forEach((x, i) => {
    rotaryCasing(K, rvG, "rotaryValves", x, VY, VZ, 0.0175, brassSolid, brassCut, brassDark);
    const rot = new THREE.Group(); rot.position.set(x, VY, VZ); rvG.add(rot);
    buildRotor(K, rot, "rotaryValves", 0.0155, rotorMat, brassDark, nickel);
    rotors.push(rot);
    // valve slide loop below each valve (1st, 2nd, 3rd slides of different lengths) with slide stockings
    const len = [0.05, 0.032, 0.07][i];
    tb([[x - 0.011, VY - 0.014, VZ], [x - 0.012, VY - 0.03 - len, VZ], [x - 0.006, VY - 0.044 - len, VZ], [x + 0.006, VY - 0.044 - len, VZ], [x + 0.012, VY - 0.03 - len, VZ], [x + 0.011, VY - 0.014, VZ]], 0.0052, rvG, "rotaryValves", brassSolid, 40);
    [x - 0.0115, x + 0.0115].forEach((sx) => { const o = own(K, "rotaryValves", new THREE.Mesh(cyl(0.0062, 0.018, 16, 0.0062, true), brassDark), rvG); o.position.set(sx, VY - 0.03, VZ); });
    // slide crook brace
    const br = own(K, "rotaryValves", new THREE.Mesh(box(0.024, 0.0022, 0.0022), brassDark), rvG); br.position.set(x, VY - 0.03 - len * 0.6, VZ);
  });
  // connecting tubes (knuckles) between valves and from the change-valve junction
  tb([[0.112, VY, VZ], [VX[0] - 0.0175, VY, VZ]], 0.0055, rvG, "rotaryValves", brassSolid, 6);
  tb([[VX[0] + 0.0175, VY, VZ], [VX[1] - 0.0175, VY, VZ]], 0.0055, rvG, "rotaryValves", brassSolid, 6);
  tb([[VX[1] + 0.0175, VY, VZ], [VX[2] - 0.0175, VY, VZ]], 0.0055, rvG, "rotaryValves", brassSolid, 6);

  // ── 4. levers: spatula finger levers, minibal mechanical linkages, stop arms, bumpers & return springs ──
  const lvG = K.group("levers"); rootG.add(lvG);
  const levers = [], links = [];
  const thumbPiv = new THREE.Group();
  const leverUnit = (parent, id, x, i, rot, isThumb) => {
    // lever axle bracket mounted on a post above the valve cluster
    const ax = x + (isThumb ? -0.028 : 0.0), ay = VY + 0.072;
    const piv = new THREE.Group(); piv.position.set(ax, ay, 0.056); parent.add(piv);
    const post = own(K, id, new THREE.Mesh(cyl(0.0022, 0.05, 10), brassSolid), parent); post.position.set(ax, ay - 0.026, 0.03);
    rod(parent, K, id, [ax, ay - 0.05, 0.03], [ax, ay - 0.05, 0.048], 0.0022, brassSolid, 8);
    const axle = own(K, id, new THREE.Mesh(cyl(0.0026, 0.012, 10), nickel), parent); axle.rotation.x = Math.PI / 2; axle.position.set(ax, ay, 0.056);
    // lever arm down to a spatula finger plate (thumb lever: broader spoon)
    const lev = own(K, id, new THREE.Mesh(box(0.0036, 0.04, 0.0026), brassSolid), piv); lev.position.set(0, -0.018, 0);
    const touch = own(K, id, new THREE.Mesh(lathe(isThumb ? [[0, 0], [0.009, 0], [0.0095, 0.0015], [0.007, 0.0035], [0, 0.004]] : [[0, 0], [0.0075, 0], [0.008, 0.0012], [0.006, 0.0028], [0, 0.0032]], 22), isThumb ? rubber : (i === 0 ? nickel : brassSolid)), piv);
    touch.rotation.x = Math.PI / 2; touch.scale.set(1, 1, isThumb ? 1.25 : 1.35); touch.position.set(0, -0.041, 0.002);
    // short crank on the lever axle
    const crank = own(K, id, new THREE.Mesh(box(0.012, 0.003, 0.0024), nickel), piv); crank.position.set(isThumb ? 0.005 : -0.005, 0.002, -0.004);
    // stop arm on the rotor spindle (back side) with ball end
    const arm = new THREE.Group(); rot.add(arm);
    const armBar = own(K, id, new THREE.Mesh(box(0.02, 0.0032, 0.0024), nickel), arm); armBar.position.set(isThumb ? -0.009 : 0.009, 0, 0.0275);
    const ball = own(K, id, new THREE.Mesh(new THREE.SphereGeometry(0.0028, 10, 10), nickel), arm); ball.position.set(isThumb ? -0.018 : 0.018, 0, 0.0275);
    // linkage rod with minibal (ball-joint) ends between lever crank and stop arm
    const link = own(K, id, new THREE.Mesh(cyl(0.0011, 1, 6), nickel), parent);
    const b1 = own(K, id, new THREE.Mesh(new THREE.SphereGeometry(0.0024, 10, 10), nickel), parent);
    const b2 = own(K, id, new THREE.Mesh(new THREE.SphereGeometry(0.0024, 10, 10), nickel), parent);
    // rubber bumpers on a bumper plate fixed to the back cap, and helical return spring around the spindle
    const bp = own(K, id, new THREE.Mesh(box(0.03, 0.004, 0.003), brassDark), parent); bp.position.set(x, VY + 0.019, VZ + 0.027);
    [-0.011, 0.011].forEach((dx) => { const rb = own(K, id, new THREE.Mesh(cyl(0.0028, 0.005, 10), rubber), parent); rb.position.set(x + dx, VY + 0.0155, VZ + 0.027); });
    const spr = own(K, id, new THREE.Mesh(helix(0.0042, 0.005, 3, 0.0006), K.mat(id, "steel")), parent); spr.rotation.x = Math.PI / 2; spr.position.set(x, VY, VZ + 0.0215);
    return { piv, arm, link, b1, b2, crankTip: [isThumb ? 0.01 : -0.01, 0.002, -0.004], ballTip: [isThumb ? -0.018 : 0.018, 0, 0.0275] };
  };
  VX.forEach((x, i) => { const u = leverUnit(lvG, "levers", x, i, rotors[i], false); levers.push(u.piv); links.push(u); });
  const tu = leverUnit(tvG, "thumbValve", TX, 0, thumbRot, true);
  thumbPiv.copy(tu.piv); // placeholder (re-assigned below)
  // NOTE: thumbPiv must be the actual pivot group for animation
  const thumbPivReal = tu.piv;
  const allLinks = [...links, tu];
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3();
  function updateLinks() {
    rootG.updateWorldMatrix(true, true);
    allLinks.forEach((u) => {
      const cp = u.piv.localToWorld(new THREE.Vector3(...u.crankTip));
      const bpnt = u.arm.localToWorld(new THREE.Vector3(...u.ballTip));
      u.link.parent.worldToLocal(_a.copy(cp)); u.link.parent.worldToLocal(_b.copy(bpnt));
      _d.subVectors(_b, _a);
      u.link.position.copy(_a).add(_b).multiplyScalar(0.5);
      u.link.scale.set(1, Math.max(0.001, _d.length()), 1);
      u.link.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _d.clone().normalize());
      u.b1.position.copy(_a); u.b2.position.copy(_b);
    });
  }

  // ── 7. bellPipe: expanding tube from the valves to the bell ──
  const bpG = K.group("bellPipe"); rootG.add(bpG);
  taperTube([[VX[2] + 0.0175, VY, VZ], [0.275, VY - 0.005, 0.028], [0.285, VY - 0.06, 0.03], [0.26, VY - 0.13, 0.03], [0.2, VY - 0.18, 0.03], [0.15, VY - 0.2, 0.03]], 0.006, 0.011, bpG, "bellPipe", brassSolid, 80);

  // ── 8. bell: wide flared spun-brass bell facing backward/left, with hand ──
  const blG = K.group("bell"); rootG.add(blG);
  const BELL_X = 0.15, BELL_Y = VY - 0.2;
  {
    const bell = own(K, "bell", new THREE.Mesh(lathe([
      [0.0105, 0.0], [0.0125, 0.03], [0.016, 0.06], [0.022, 0.09], [0.032, 0.115], [0.046, 0.135], [0.064, 0.152], [0.082, 0.165], [0.096, 0.174], [0.104, 0.18],
      [0.106, 0.183], [0.103, 0.1855], [0.099, 0.183], [0.093, 0.176], [0.079, 0.167], [0.061, 0.154], [0.043, 0.137], [0.03, 0.117], [0.02, 0.092], [0.0145, 0.062], [0.011, 0.03], [0.0095, 0.0],
    ], 64), brassSolid), blG);
    bell.rotation.z = Math.PI / 2; bell.position.set(BELL_X, BELL_Y, 0.03);
    bell.material = brassSolid; bell.material.side = THREE.DoubleSide;
    // bell rim wire & garland ring
    const bellRim = own(K, "bell", new THREE.Mesh(new THREE.TorusGeometry(0.1045, 0.0028, 8, 64), brassDark), blG); bellRim.rotation.y = Math.PI / 2; bellRim.position.set(BELL_X - 0.183, BELL_Y, 0.03);
    const garland = own(K, "bell", new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.0012, 6, 64), brassDark), blG); garland.rotation.y = Math.PI / 2; garland.position.set(BELL_X - 0.156, BELL_Y, 0.03);
    // bell brace to the coil
    rod(blG, K, "bell", [BELL_X - 0.06, BELL_Y + 0.022, 0.02], [0.1, -0.12, -0.012], 0.0022, brassDark, 8);
  }
  const hand = own(K, "bell", new THREE.Mesh(rbox(0.02, 0.07, 0.05, 0.012), lipMat), blG); hand.position.set(BELL_X - 0.16, BELL_Y, 0.075); hand.rotation.y = 0.4;
  const bellWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(blG, new THREE.RingGeometry(0.05, 0.056, 36), 0xfbbf24, 0); w.rotation.y = Math.PI / 2; bellWaves.push(w); }

  const lb = [
    mkLabel23(K.root, "LIPS BUZZ IN FUNNEL", "#fb7185", 0.26, 0.3, 0.04, 0.2),
    mkLabel23(K.root, "AIR THROUGH LONG COILS", "#fbbf24", 0.0, -0.24, 0.06, 0.22),
    mkLabel23(K.root, "LEVER TURNS ROTOR", "#38bdf8", 0.1, 0.2, 0.06, 0.2),
    mkLabel23(K.root, "ROTOR ADDS VALVE SLIDE", "#22c55e", 0.24, -0.02, 0.06, 0.22),
    mkLabel23(K.root, "THUMB: F ↔ B♭ SIDE", "#a855f7", -0.24, 0.2, 0.06, 0.2),
    mkLabel23(K.root, "HAND IN BELL SHAPES TONE", "#ef4444", -0.12, -0.26, 0.1, 0.23),
  ];

  const hud = makeFrenchHornHud();
  const CAMS = [
    [[0.06, 0.1, 0.0], 0.36, [0.75, 0.22, 0.62]],
    [[0.05, 0.08, 0.0], 0.38, [0.7, 0.22, 0.68]],
    [[0.06, 0.1, 0.04], 0.34, [0.72, 0.25, 0.65]],
    [[0.05, 0.08, 0.03], 0.37, [0.7, 0.28, 0.66]],
    [[0.04, 0.08, 0.0], 0.37, [0.72, 0.28, 0.64]],
    [[0.04, 0.08, 0.03], 0.38, [-0.7, 0.2, 0.68]],
  ];

  return {
    K, closeup: "rotaryValves", closeDir: [0.3, 0.4, 2.6], steps: HORN_STEPS, hud: hud.el,
    stepCam: (i) => { const mob = typeof window !== "undefined" && window.innerWidth <= 860; const c = CAMS[i]; return c && { target: mob ? [c[0][0] - 0.13, c[0][1], c[0][2]] : c[0], r: mob ? c[1] * 0.72 : c[1], dir: c[2] }; },
    explode: {
      mouthpiece: [0.07, 0.02, 0], leadpipe: [0.04, 0.03, 0], rotaryValves: [0, 0.0, 0.06], levers: [0.02, 0.06, 0.04],
      thumbValve: [-0.06, 0.02, 0.03], coiledTubing: [0, -0.03, -0.06], bellPipe: [0.05, -0.03, 0], bell: [-0.06, -0.04, 0.02],
    },
    animate(t) {
      const p = t % HORN_T, S = frenchHornState(p), ph = S.ph;
      lipGlow.material.opacity = S.buzz * (0.4 + 0.4 * Math.abs(Math.sin(t * 20)));
      coilGlow.material.opacity = S.air * (0.25 + 0.15 * Math.abs(Math.sin(t * 6)));
      rotors.forEach((r, i) => {
        const on = ph === 3 ? (i === 0 || i === 2 ? S.valve : 0) : ph === 4 ? (i === 1 ? S.valve * 0.6 : 0) : 0;
        r.rotation.z = -on * Math.PI / 2;
      });
      levers.forEach((l, i) => {
        const on = ph === 2 ? (i === 0 ? S.lever : 0) : ph === 3 ? (i === 0 || i === 2 ? S.valve : 0) : ph === 4 ? (i === 1 ? S.valve * 0.6 : 0) : 0;
        l.rotation.z = on * 0.3;
      });
      thumbRot.rotation.z = -S.thumb * Math.PI / 2;
      thumbPivReal.rotation.z = S.thumb * 0.3;
      bbGlow.material.opacity = S.thumb * 0.85;
      fGlow.material.opacity = (1 - S.thumb) * S.air * 0.6;
      hand.position.z = 0.075 - S.hand * 0.03;
      bellWaves.forEach((w, i) => { const k = (t * 1.0 + i * 0.33) % 1; w.position.set(BELL_X - 0.185 - k * 0.06, BELL_Y, 0.03); w.material.opacity = S.air * (1 - k) * 0.7; w.scale.setScalar(1 + k * 1.5); });
      updateLinks();
      fadeLb23(lb, ph); fitLabels23(lb, ph);
      hud.draw(p);
    },
  };
}

function corkMatH() { return new THREE.MeshPhysicalMaterial({ color: 0xc9a36b, roughness: 0.9 }); }

// rotary valve casing: cylindrical body, back cap with spindle bearing, front cap with screws (front half cut away / transparent)
function rotaryCasing(K, parent, id, x, y, z, r, solid, cut, dark) {
  const body = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.036, 32, 1, true), cut), parent); body.rotation.x = Math.PI / 2; body.position.set(x, y, z);
  const back = own(K, id, new THREE.Mesh(cyl(r + 0.0008, 0.0025, 32), solid), parent); back.rotation.x = Math.PI / 2; back.position.set(x, y, z - 0.019);
  const front = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(r - 0.0005, 0.0018, 8, 32), solid), parent); front.position.set(x, y, z + 0.0185);
  const rimB = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(r + 0.0004, 0.0014, 8, 32), dark), parent); rimB.position.set(x, y, z - 0.0175);
  // bearing boss on the back cap
  const boss = own(K, id, new THREE.Mesh(cyl(0.0042, 0.006, 14), dark), parent); boss.rotation.x = Math.PI / 2; boss.position.set(x, y, z - 0.0225);
  // four port ferrules where tubes enter the casing (top, bottom, left, right)
  [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dy]) => {
    const f = own(K, id, new THREE.Mesh(cyl(0.0064, 0.005, 14), dark), parent);
    f.position.set(x + dx * (r + 0.001), y + dy * (r + 0.001), z);
    if (dx) f.rotation.z = Math.PI / 2;
  });
}

// rotor: cylindrical rotor with two curved air passages (knuckles), spindle and front bearing screw
function buildRotor(K, rot, id, r, rotorMat, dark, nickel) {
  const rotor = own(K, id, new THREE.Mesh(cyl(r, 0.032, 32), rotorMat), rot); rotor.rotation.x = Math.PI / 2;
  // two curved passages bored through the rotor, shown as darker curved tubes crossing the rotor faces
  const pA = own(K, id, new THREE.Mesh(tube([[-r * 0.95, 0, 0.0162], [-r * 0.4, r * 0.55, 0.0162], [r * 0.4, r * 0.55, 0.0162], [r * 0.95, 0, 0.0162]], 0.0034, 24), dark), rot);
  const pB = own(K, id, new THREE.Mesh(tube([[0, -r * 0.95, 0.0162], [r * 0.55, -r * 0.4, 0.0162], [r * 0.55, r * 0.4, 0.0162], [0, r * 0.95, 0.0162]], 0.0034, 24), dark), rot);
  const pC = own(K, id, new THREE.Mesh(tube([[-r * 0.95, 0, -0.0162], [-r * 0.4, -r * 0.55, -0.0162], [r * 0.4, -r * 0.55, -0.0162], [r * 0.95, 0, -0.0162]], 0.0034, 24), dark), rot);
  // spindle through the back cap
  const sp = own(K, id, new THREE.Mesh(cyl(0.0022, 0.016, 10), nickel), rot); sp.rotation.x = Math.PI / 2; sp.position.z = 0.024;
  const spb = own(K, id, new THREE.Mesh(cyl(0.0022, 0.008, 10), nickel), rot); spb.rotation.x = Math.PI / 2; spb.position.z = -0.02;
  // front bearing screw
  const bs = own(K, id, new THREE.Mesh(cyl(0.0032, 0.002, 12), nickel), rot); bs.rotation.x = Math.PI / 2; bs.position.z = 0.0168;
}
