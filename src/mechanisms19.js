import * as THREE from "three";
import { Kit, cyl, box, rbox, tube, lathe, helix, sm, clamp, TAU } from "./mechanisms.js";
import {
  GPIANO_T, GPIANO_STEPS, grandPianoState,
  SAX_T, SAX_STEPS, saxophoneState,
  TRUMPET_T, TRUMPET_STEPS, trumpetState,
  makeGrandPianoHud, makeSaxophoneHud, makeTrumpetHud,
} from "./medviz.js";

const LABEL_CAM = { cam: null };
// v52: step label pill — canvas sized to the text so nothing is ever clipped at the pill edges (same helper as mechanisms30/31.js v50/v51.1)
function mkLabel19(parent, text, color, x, y, z, w = 0.22) {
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
const fadeLb19 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
// v52: keep the active step label fully inside the visible 3D viewport (desktop side panels + mobile top/bottom sheets),
// and enlarge it on phones so it stays readable. Works in world space from the live camera, so it follows every stepCam.
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels19(arr, ph) {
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
    const wpp = (2 * dist * tanH) / H; // world units per pixel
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
// orient a Y-axis geometry so +Y points along dir
function alignY(mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(dir).normalize());
  return mesh;
}
// rod between two points (cylinder along Y)
function rodBetween(geoR, a, b, seg = 10) {
  const A = V3(a), B = V3(b), d = B.clone().sub(A);
  const m = new THREE.Mesh(cyl(geoR, d.length(), seg), null);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return m;
}
function rodMesh(K, id, parent, a, b, r, mat, seg = 10) {
  const m = rodBetween(r, a, b, seg); m.material = mat; return own(K, id, m, parent);
}
// Dynamic glowing "standing wave" ribbon along a polyline: amp(u) envelope, phase oscillation
function waveRibbon(parent, pts, color, halfW = 0.004) {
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
    update(fn) { // fn(u) -> signed offset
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

// ── v52 geometry helpers ──
// tube with varying radius along a curve; optional angular cut (thetaStart/thetaLength) for cutaway shells
function varTube(pts, rFn, tubular = 120, radial = 28, thetaStart = 0, thetaLength = TAU, closedEnds = false) {
  const curve = pts instanceof THREE.Curve ? pts : new THREE.CatmullRomCurve3(pts.map(V3));
  const frames = curve.computeFrenetFrames(tubular, false);
  const pos = [], nor = [], uv = [], idx = [];
  const P = new THREE.Vector3(), N = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular; curve.getPointAt(u, P);
    const r = rFn(u);
    for (let j = 0; j <= radial; j++) {
      const v = thetaStart + (j / radial) * thetaLength;
      const s = Math.sin(v), c = Math.cos(v);
      N.copy(frames.normals[i]).multiplyScalar(-c).addScaledVector(frames.binormals[i], s).normalize();
      pos.push(P.x + r * N.x, P.y + r * N.y, P.z + r * N.z); nor.push(N.x, N.y, N.z); uv.push(u, j / radial);
    }
  }
  for (let i = 1; i <= tubular; i++) for (let j = 1; j <= radial; j++) {
    const a = (radial + 1) * (i - 1) + (j - 1), b = (radial + 1) * i + (j - 1), c = (radial + 1) * i + j, d = (radial + 1) * (i - 1) + j;
    idx.push(a, b, d, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
// sample a point + tangent on a polyline curve
function curveAt(pts, u) {
  const c = pts instanceof THREE.Curve ? pts : new THREE.CatmullRomCurve3(pts.map(V3));
  return { p: c.getPointAt(clamp(u, 0, 1)), t: c.getTangentAt(clamp(u, 0, 1)), c };
}
// lathe profile revolved then oriented: returns mesh whose axis follows dir
function oriented(mesh, dir) { return alignY(mesh, dir); }

// ═══════════════════════════════════════════════════════════════════════════════
// #80 平台鋼琴 Grand Piano Action — v52: authentic concert grand with exposed Erard double-escapement action
// ═══════════════════════════════════════════════════════════════════════════════
export function buildGrandPiano() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.02, 0);
  K.root.add(rootG);

  const woodMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a866, roughness: 0.55, clearcoat: 0.15 });
  const mapleMat = new THREE.MeshPhysicalMaterial({ color: 0xe8c890, roughness: 0.6 });
  const hornbeam = new THREE.MeshPhysicalMaterial({ color: 0xefdcb0, roughness: 0.5, clearcoat: 0.2 });
  const darkWood = new THREE.MeshPhysicalMaterial({ color: 0x14100d, roughness: 0.12, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.06 });
  const darkSatin = new THREE.MeshPhysicalMaterial({ color: 0x1c1510, roughness: 0.45, clearcoat: 0.3 });
  const spruceMat = new THREE.MeshPhysicalMaterial({ color: 0xe9cb92, roughness: 0.7 });
  const feltMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f0e6, roughness: 0.95 });
  const feltRed = new THREE.MeshPhysicalMaterial({ color: 0xb3262e, roughness: 0.95 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xd9a93a, metalness: 0.85, roughness: 0.32, clearcoat: 0.4 });
  const ivoryMat = new THREE.MeshPhysicalMaterial({ color: 0xfaf7ee, roughness: 0.3, clearcoat: 0.5 });
  const ebonyMat = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: 0.25, clearcoat: 0.7 });
  const leatherMat = new THREE.MeshPhysicalMaterial({ color: 0x8b5a2b, roughness: 0.8 });
  const buckskin = new THREE.MeshPhysicalMaterial({ color: 0xc9a36b, roughness: 0.85 });
  const clothMat = new THREE.MeshPhysicalMaterial({ color: 0x9b1c2c, roughness: 0.95 });
  const copperMat = new THREE.MeshPhysicalMaterial({ color: 0xc8763e, metalness: 0.95, roughness: 0.35 });
  const steelStr = new THREE.MeshPhysicalMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.18 });
  const pinMat = new THREE.MeshPhysicalMaterial({ color: 0x9aa3ad, metalness: 1, roughness: 0.3 });

  // ── grand piano outline (plan view, x = length tail→keyboard, z = width) ──
  // keyboard faces +x; straight spine on -z; bentside S-curve on +z (the near, cut-away side)
  const OUT = [[0.47, -0.27], [0.47, 0.21], [0.36, 0.235], [0.25, 0.275], [0.13, 0.285], [0.02, 0.25], [-0.09, 0.19],
    [-0.20, 0.12], [-0.30, 0.04], [-0.385, -0.05], [-0.44, -0.14], [-0.445, -0.215], [-0.40, -0.265], [-0.30, -0.275], [0.47, -0.27]];
  const planCurve = new THREE.CatmullRomCurve3(OUT.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, "centripetal", 0.5);
  const planPts = planCurve.getSpacedPoints(260);
  // inward offset polygon
  function inset(pts, d) {
    const n = pts.length - 1, out = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
      const t = new THREE.Vector3().subVectors(b, a).setY(0).normalize();
      let nx = -t.z, nz = t.x; // normal
      // ensure inward: test
      const q = new THREE.Vector3(p.x + nx * 0.01, 0, p.z + nz * 0.01);
      if (!inside(pts, q.x, q.z)) { nx = -nx; nz = -nz; }
      out.push(new THREE.Vector3(p.x + nx * d, 0, p.z + nz * d));
    }
    out.push(out[0].clone());
    return out;
  }
  function inside(pts, x, z) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const pi = pts[i], pj = pts[j];
      if ((pi.z > z) !== (pj.z > z) && x < ((pj.x - pi.x) * (z - pi.z)) / (pj.z - pi.z) + pi.x) c = !c;
    }
    return c;
  }
  const INN = inset(planPts, 0.026);
  // vertical rim wall between two plan curves, from y0..y1 (optionally skipping index ranges)
  function rimWall(A, B, y0, y1, keep, mat, id, parent) {
    const pos = [], idx = [], n = A.length - 1;
    let base = 0;
    const grp = [];
    for (let i = 0; i < n; i++) {
      if (!keep(i / n, A[i])) continue;
      const j = i + 1;
      const a0 = A[i], a1 = A[j], b0 = B[i], b1 = B[j];
      const v = [
        a0.x, y0, a0.z, a1.x, y0, a1.z, a1.x, y1, a1.z, a0.x, y1, a0.z, // outer face
        b0.x, y0, b0.z, b1.x, y0, b1.z, b1.x, y1, b1.z, b0.x, y1, b0.z, // inner face
      ];
      pos.push(...v);
      const o = base;
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      idx.push(o + 4, o + 6, o + 5, o + 4, o + 7, o + 6);
      idx.push(o + 3, o + 2, o + 6, o + 3, o + 6, o + 7); // top
      idx.push(o, o + 5, o + 1, o, o + 4, o + 5); // bottom
      // caps at segment ends are hidden inside neighbours
      base += 8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide;
    return own(K, id, m, parent);
  }
  function planSlab(pts, y, thick, mat, id, parent, shrinkPts = null) {
    const s = new THREE.Shape();
    const P = shrinkPts || pts;
    P.forEach((p, i) => (i ? s.lineTo(p.x, -p.z) : s.moveTo(p.x, -p.z)));
    const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 4 });
    g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
    return own(K, id, new THREE.Mesh(g, mat), parent);
  }

  // ── 7. soundboard part: case, rim, lid, legs, soundboard, ribs, bridge, cast-iron plate ──
  const sbG = K.group("soundboard"); rootG.add(sbG);
  const RIM_B = 0.07, RIM_T = 0.335;
  // near (bentside, +z) portion is cut down to a low sill so the strings, plate and action are visible
  const isNear = (p) => p.z > 0.085 && p.x < 0.40 && p.x > -0.43;
  rimWall(planPts, INN, RIM_B, RIM_T, (u, p) => !isNear(p), darkWood, "soundboard", sbG);
  rimWall(planPts, INN, RIM_B, 0.135, (u, p) => isNear(p), darkWood, "soundboard", sbG);
  // bottom board
  planSlab(planPts, 0.056, 0.014, darkSatin, "soundboard", sbG);
  // inner rim liner (lighter laminated maple) on the full-height walls
  const LIN_A = inset(planPts, 0.026), LIN_B = inset(planPts, 0.034);
  rimWall(LIN_A, LIN_B, 0.19, RIM_T - 0.004, (u, p) => !isNear(p), mapleMat, "soundboard", sbG);
  // spruce soundboard on the liner ledge
  const SB = inset(planPts, 0.03);
  planSlab(SB, 0.19, 0.007, spruceMat, "soundboard", sbG);
  // ribs under the soundboard (visible from below through... hidden; show rib ends as lines on top? ribs run diagonally under) — model as thin strips on the underside
  for (let i = 0; i < 9; i++) {
    const x = -0.36 + i * 0.08;
    const rb = own(K, "soundboard", new THREE.Mesh(box(0.012, 0.012, 0.40), spruceMat), sbG);
    rb.position.set(x, 0.183, -0.02); rb.rotation.y = 0.55;
  }
  // bridges: long curved treble bridge + bass bridge (maple, with notched top)
  const bridgeCurve = [[-0.36, 0.198, -0.20], [-0.30, 0.198, -0.12], [-0.22, 0.198, -0.02], [-0.12, 0.198, 0.07], [-0.02, 0.198, 0.12], [0.08, 0.198, 0.13], [0.15, 0.198, 0.10]];
  own(K, "soundboard", new THREE.Mesh(tube(bridgeCurve, 0.009, 60), mapleMat), sbG).scale.y = 0.75;
  const bassBridge = [[-0.40, 0.198, -0.06], [-0.36, 0.198, 0.02], [-0.30, 0.198, 0.08], [-0.25, 0.198, 0.10]];
  own(K, "soundboard", new THREE.Mesh(tube(bassBridge, 0.008, 30), mapleMat), sbG).scale.y = 0.75;
  // bridge pins
  for (let i = 0; i < 26; i++) {
    const u = 0.06 + i * 0.036; const { p } = curveAt(bridgeCurve, u);
    [-0.004, 0.004].forEach((d) => { const bp = own(K, "soundboard", new THREE.Mesh(cyl(0.0012, 0.008, 6), pinMat), sbG); bp.position.set(p.x + d, 0.206, p.z + d * 0.6); });
  }
  const sbGlow = glow(sbG, new THREE.PlaneGeometry(0.8, 0.5), 0xfbbf24, 0.0);
  sbGlow.rotation.x = -Math.PI / 2; sbGlow.position.set(-0.02, 0.1985, -0.01);

  // golden cast-iron plate (harp): plate web with circular lightening holes + structural struts
  const plateShapePts = inset(planPts, 0.036);
  const plateShape = new THREE.Shape();
  plateShapePts.forEach((p, i) => (i ? plateShape.lineTo(p.x, -p.z) : plateShape.moveTo(p.x, -p.z)));
  // pinblock area at the keyboard end is covered by the pinblock — cut plate opening over the soundboard: holes
  const holesXY = [];
  const holeGrid = [[-0.30, -0.17, 0.035], [-0.22, -0.15, 0.04], [-0.14, -0.13, 0.042], [-0.06, -0.10, 0.04], [0.02, -0.07, 0.036],
    [-0.26, -0.04, 0.038], [-0.17, -0.02, 0.045], [-0.08, 0.0, 0.042], [0.0, 0.03, 0.036],
    [-0.20, 0.07, 0.03], [-0.10, 0.10, 0.034], [-0.02, 0.12, 0.03], [-0.33, -0.08, 0.03]];
  holeGrid.forEach(([x, z, r]) => { if (!inside(plateShapePts, x, z)) return; const h = new THREE.Path(); h.absarc(x, -z, r, 0, TAU, true); plateShape.holes.push(h); holesXY.push([x, z, r]); });
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, { depth: 0.009, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 1 });
  plateGeo.rotateX(-Math.PI / 2);
  own(K, "soundboard", new THREE.Mesh(plateGeo, goldMat), sbG).position.y = 0.236;
  // raised struts following string direction on top of the plate
  [[-0.24], [-0.15], [-0.06], [0.03]].forEach(([z]) => {
    const x0 = -0.40 + Math.max(0, z) * 0.3, x1 = 0.19;
    const st = own(K, "soundboard", new THREE.Mesh(box(x1 - x0, 0.012, 0.011), goldMat), sbG); st.position.set((x0 + x1) / 2, 0.251, z);
  });
  // hitch-pin rail at the tail edge of plate
  own(K, "soundboard", new THREE.Mesh(tube([[-0.40, 0.25, -0.22], [-0.41, 0.25, -0.10], [-0.37, 0.25, 0.0], [-0.30, 0.25, 0.07], [-0.22, 0.25, 0.11]], 0.007, 30), goldMat), sbG);

  // open lid: grand outline slab, hinged on the spine (-z), propped open ~50°
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, RIM_T + 0.004, -0.27); sbG.add(lidPivot);
  const lidShape = new THREE.Shape();
  planPts.forEach((p, i) => (i ? lidShape.lineTo(p.x, -(p.z + 0.27)) : lidShape.moveTo(p.x, -(p.z + 0.27))));
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
  lidGeo.rotateX(-Math.PI / 2);
  own(K, "soundboard", new THREE.Mesh(lidGeo, darkWood), lidPivot);
  // underside of lid: lighter spruce-toned lacquer panel inset
  const lidIn = inset(planPts, 0.03);
  const lidInShape = new THREE.Shape(); lidIn.forEach((p, i) => (i ? lidInShape.lineTo(p.x, -(p.z + 0.27)) : lidInShape.moveTo(p.x, -(p.z + 0.27))));
  const lidInGeo = new THREE.ExtrudeGeometry(lidInShape, { depth: 0.002, bevelEnabled: false }); lidInGeo.rotateX(-Math.PI / 2);
  own(K, "soundboard", new THREE.Mesh(lidInGeo, new THREE.MeshPhysicalMaterial({ color: 0x3a2a1c, roughness: 0.3, clearcoat: 0.6 })), lidPivot).position.y = -0.0015;
  lidPivot.rotation.x = -0.92; // open upward (local +z is toward bentside; negative rotation lifts the bentside edge)
  // hinges along the spine
  [-0.30, -0.05, 0.25].forEach((x) => { const hg = own(K, "soundboard", new THREE.Mesh(cyl(0.004, 0.05, 10), K.mat("soundboard", "brass")), sbG); hg.rotation.z = Math.PI / 2; hg.position.set(x, RIM_T + 0.004, -0.272); });
  // prop stick: from a cup on the rim (bentside) up to a socket under the lid
  {
    lidPivot.updateMatrixWorld(true);
    const top = new THREE.Vector3(-0.20, 0.0, 0.36).applyMatrix4(lidPivot.matrixWorld);
    const bot = new THREE.Vector3(-0.20, 0.135, 0.20);
    rodMesh(K, "soundboard", sbG, bot.toArray(), top.toArray(), 0.006, darkWood, 12);
    const cup = own(K, "soundboard", new THREE.Mesh(cyl(0.011, 0.008, 14), K.mat("soundboard", "brass")), sbG); cup.position.copy(bot);
    const tip = own(K, "soundboard", new THREE.Mesh(cyl(0.007, 0.012, 10), K.mat("soundboard", "brass")), sbG); tip.position.copy(top);
  }
  // music desk on the front of the case (above keys)
  const desk = own(K, "soundboard", new THREE.Mesh(rbox(0.03, 0.12, 0.34, 0.004), darkWood), sbG); desk.position.set(0.40, 0.40, -0.03); desk.rotation.z = -0.25;

  // three turned tapered legs with brass casters
  const legProfile = [[0.0, 0.0], [0.020, 0.0], [0.024, 0.012], [0.018, 0.03], [0.026, 0.05], [0.020, 0.075], [0.017, 0.12], [0.022, 0.17], [0.026, 0.21], [0.030, 0.235], [0.034, 0.25], [0.0, 0.25]];
  [[0.36, -0.20], [0.36, 0.15], [-0.36, -0.14]].forEach(([x, z]) => {
    const leg = own(K, "soundboard", new THREE.Mesh(lathe(legProfile, 28), darkWood), sbG); leg.position.set(x, -0.25, z);
    const cup = own(K, "soundboard", new THREE.Mesh(lathe([[0.0, 0], [0.018, 0], [0.02, 0.012], [0.012, 0.03], [0.0, 0.03]], 20), K.mat("soundboard", "brass")), sbG); cup.position.set(x, -0.28, z);
    const wheel = own(K, "soundboard", new THREE.Mesh(cyl(0.017, 0.012, 20), K.mat("soundboard", "brass")), sbG); wheel.rotation.x = Math.PI / 2; wheel.position.set(x, -0.292, z);
    const fork = own(K, "soundboard", new THREE.Mesh(box(0.006, 0.02, 0.02), K.mat("soundboard", "brass")), sbG); fork.position.set(x, -0.278, z);
  });

  // ── 6. strings, pinblock, tuning pins ──
  const stG = K.group("strings"); rootG.add(stG);
  // laminated pinblock (wrest plank) at the keyboard end
  const pbShape = new THREE.Shape();
  pbShape.moveTo(0.20, 0.25); pbShape.lineTo(0.40, 0.25); pbShape.lineTo(0.40, -0.21); pbShape.lineTo(0.20, -0.21); pbShape.lineTo(0.20, 0.25);
  const pbGeo = new THREE.ExtrudeGeometry(pbShape, { depth: 0.03, bevelEnabled: false }); pbGeo.rotateX(-Math.PI / 2);
  own(K, "strings", new THREE.Mesh(pbGeo, new THREE.MeshPhysicalMaterial({ color: 0xb98a52, roughness: 0.6 })), stG).position.y = 0.214;
  // capo bar / agraffe line
  own(K, "strings", new THREE.Mesh(box(0.012, 0.012, 0.44), K.mat("strings", "brass")), stG).position.set(0.205, 0.236, -0.02);
  const SY = 0.232;
  const strings = [];
  // treble & mid steel strings: straight courses from tuning pins to hitch pins, crossing the curved bridge
  const hitchX = (z) => -0.40 + Math.max(0, z + 0.05) * 0.55;
  for (let i = 0; i < 30; i++) {
    const z = -0.20 + i * 0.0125;
    if (z > -0.125 && z < -0.075) continue; // featured action string course kept separate
    const x0 = hitchX(z), x1 = 0.27 + (i % 3) * 0.03;
    const s = own(K, "strings", new THREE.Mesh(cyl(0.0011, x1 - x0, 5), steelStr), stG); s.rotation.z = Math.PI / 2; s.position.set((x0 + x1) / 2, SY, z);
  }
  // featured unison (bichord) at the action plane
  const strZ = [-0.112, -0.088];
  strZ.forEach((z) => { const s = own(K, "strings", new THREE.Mesh(cyl(0.0017, 0.62, 6), steelStr), stG); s.rotation.z = Math.PI / 2; s.position.set(-0.06, SY, z); strings.push(s); });
  // bass copper-wound strings: overstrung diagonally across the steel courses
  for (let i = 0; i < 9; i++) {
    const z0 = -0.235 + i * 0.012, z1 = -0.02 + i * 0.02;
    const a = [0.25 + (i % 2) * 0.025, SY + 0.012, z0], b = [-0.36 + i * 0.012, SY + 0.012, z1];
    rodMesh(K, "strings", stG, a, b, 0.0026, copperMat, 6);
    // copper winding rings suggestion: small helix around the core
  }
  // tuning pins: staggered rows in the pinblock
  for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) {
    const z = -0.225 + i * 0.028 + (r % 2) * 0.014; if (z > 0.19) continue;
    const p = own(K, "strings", new THREE.Mesh(cyl(0.0034, 0.04, 8), pinMat), stG); p.position.set(0.24 + r * 0.036, 0.25, z);
    const sq = own(K, "strings", new THREE.Mesh(box(0.0052, 0.008, 0.0052), pinMat), stG); sq.position.set(0.24 + r * 0.036, 0.272, z); sq.rotation.y = 0.4;
  }
  const strGlow = glow(stG, new THREE.PlaneGeometry(0.62, 0.05), 0x38bdf8, 0.0);
  strGlow.rotation.x = -Math.PI / 2; strGlow.position.set(-0.06, SY + 0.0025, -0.10);

  // ═══════════ Exposed Erard double-escapement action (one key, side profile facing +z) ═══════════
  const ZB = 0.215; // action plane at the cut-away bentside, in front of the rim sill
  const seg = (id, parent, a, b, w, t, mat) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const m = own(K, id, new THREE.Mesh(box(len, w, t), mat), parent);
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] ?? 0));
    m.rotation.z = Math.atan2(dy, dx);
    return m;
  };
  const pin = (id, parent, x, y, z, len = 0.02, r = 0.0026) => { const p = own(K, id, new THREE.Mesh(cyl(r, len, 10), pinMat), parent); p.rotation.x = Math.PI / 2; p.position.set(x, y, z); return p; };
  const flange = (id, parent, x, y, z, mat = K.mat(id, "brass")) => { const f = own(K, id, new THREE.Mesh(rbox(0.012, 0.02, 0.012, 0.002), mat), parent); f.position.set(x, y, z); return f; };

  // keybed & keyframe
  own(K, "keyLever", new THREE.Mesh(box(0.62, 0.014, 0.12), darkSatin), rootG).position.set(0.12, 0.0, ZB - 0.03);
  own(K, "keyLever", new THREE.Mesh(box(0.018, 0.05, 0.12), darkWood), rootG).position.set(0.425, 0.03, ZB - 0.03); // key slip front
  // key blocks (cheek blocks) at both ends of keyboard
  [-0.095, 0.035].forEach((z) => { const kb = own(K, "keyLever", new THREE.Mesh(rbox(0.17, 0.03, 0.012, 0.003), darkWood), rootG); kb.position.set(0.34, 0.05, ZB + z); });

  // ── 1. keyLever ──
  const keyPivot = new THREE.Group(); keyPivot.position.set(0.06, 0.036, ZB); rootG.add(keyPivot);
  K.group("keyLever", keyPivot);
  own(K, "keyLever", new THREE.Mesh(box(0.62, 0.018, 0.022), hornbeam), keyPivot).position.set(-0.0, 0, 0);
  own(K, "keyLever", new THREE.Mesh(box(0.15, 0.006, 0.0225), ivoryMat), keyPivot).position.set(0.232, 0.012, 0);
  own(K, "keyLever", new THREE.Mesh(box(0.004, 0.02, 0.0225), ivoryMat), keyPivot).position.set(0.306, 0.0, 0); // key front
  [-0.20, -0.17].forEach((x) => { const w = own(K, "keyLever", new THREE.Mesh(cyl(0.0045, 0.024, 10), K.mat("keyLever", "dark")), keyPivot); w.rotation.x = Math.PI / 2; w.position.set(x, 0, 0); });
  // capstan screw with cloth-covered head, under the wippen heel
  own(K, "keyLever", new THREE.Mesh(cyl(0.0022, 0.024, 8), K.mat("keyLever", "brass")), keyPivot).position.set(-0.225, 0.02, 0);
  own(K, "keyLever", new THREE.Mesh(cyl(0.0055, 0.006, 12), clothMat), keyPivot).position.set(-0.225, 0.033, 0);
  // front rail pin at the key front
  // neighbouring keys (context): white naturals + black sharps
  const nb = [-0.072, -0.048, -0.024, 0.024, 0.048, 0.072];
  nb.forEach((dz) => {
    own(K, "keyLever", new THREE.Mesh(box(0.62, 0.017, 0.022), hornbeam), rootG).position.set(0.06, 0.036, ZB + dz);
    own(K, "keyLever", new THREE.Mesh(box(0.15, 0.006, 0.0225), ivoryMat), rootG).position.set(0.292, 0.048, ZB + dz);
    own(K, "keyLever", new THREE.Mesh(box(0.004, 0.02, 0.0225), ivoryMat), rootG).position.set(0.366, 0.036, ZB + dz);
  });
  [-0.060, -0.036, 0.036, 0.060].forEach((dz) => { own(K, "keyLever", new THREE.Mesh(rbox(0.09, 0.012, 0.012, 0.002), ebonyMat), rootG).position.set(0.25, 0.056, ZB + dz); });
  own(K, "keyLever", new THREE.Mesh(rbox(0.09, 0.012, 0.012, 0.002), ebonyMat), rootG).position.set(0.25, 0.056, ZB - 0.012 + 0.0 - 0.0 + 0.0); // sharp behind featured key gap
  // balance rail & pin
  own(K, "keyLever", new THREE.Mesh(box(0.024, 0.024, 0.18), mapleMat), rootG).position.set(0.06, 0.019, ZB - 0.03);
  pin("keyLever", rootG, 0.06, 0.04, ZB, 0.03, 0.002);

  // ── 2. escapement: wippen + L-shaped jack ──
  const wipPivot = new THREE.Group(); wipPivot.position.set(-0.27, 0.078, ZB); rootG.add(wipPivot);
  K.group("escapement", wipPivot);
  // wippen rail + flange
  own(K, "escapement", new THREE.Mesh(box(0.022, 0.02, 0.18), mapleMat), rootG).position.set(-0.27, 0.10, ZB - 0.035);
  flange("escapement", rootG, -0.27, 0.086, ZB - 0.012);
  pin("escapement", rootG, -0.27, 0.078, ZB, 0.026, 0.0022);
  seg("escapement", wipPivot, [0.0, 0, 0], [0.215, -0.004, 0], 0.011, 0.012, hornbeam);
  // wippen heel with cloth, resting on capstan
  own(K, "escapement", new THREE.Mesh(box(0.024, 0.006, 0.014), clothMat), wipPivot).position.set(0.045, -0.009, 0);
  // spoon (damper spoon) at wippen tail
  const spoon = own(K, "escapement", new THREE.Mesh(box(0.006, 0.03, 0.008), K.mat("escapement", "brass")), wipPivot); spoon.position.set(-0.012, 0.012, 0); spoon.rotation.z = 0.3;
  // jack: L-shaped, pivoted near the wippen heel end, vertical finger under the knuckle, toe toward regulating button
  const jackPivot = new THREE.Group(); jackPivot.position.set(0.185, 0.002, 0); wipPivot.add(jackPivot);
  own(K, "escapement", new THREE.Mesh(box(0.006, 0.06, 0.009), hornbeam), jackPivot).position.set(0.0, 0.03, 0);
  own(K, "escapement", new THREE.Mesh(box(0.034, 0.006, 0.009), hornbeam), jackPivot).position.set(-0.016, 0.004, 0); // jack toe
  pin("escapement", jackPivot, 0, 0.002, 0, 0.016, 0.0018);
  // jack spring
  const jsp = own(K, "escapement", new THREE.Mesh(helix(0.0025, 0.012, 4, 0.0005), K.mat("escapement", "steel")), wipPivot); jsp.rotation.z = Math.PI / 2; jsp.position.set(0.165, -0.004, 0.0);
  const jackGlow = glow(jackPivot, new THREE.SphereGeometry(0.006, 10, 10), 0xef4444, 0); jackGlow.position.set(0, 0.058, 0.008);
  // regulating rail & button above the jack toe
  own(K, "escapement", new THREE.Mesh(box(0.026, 0.012, 0.18), mapleMat), rootG).position.set(-0.104, 0.18, ZB - 0.035);
  own(K, "escapement", new THREE.Mesh(cyl(0.0018, 0.03, 8), K.mat("escapement", "brass")), rootG).position.set(-0.104, 0.165, ZB);
  own(K, "escapement", new THREE.Mesh(cyl(0.0065, 0.006, 14), leatherMat), rootG).position.set(-0.104, 0.150, ZB);
  // action brackets (cast iron) holding the rails — at both ends
  [ZB - 0.12].forEach((z) => {
    const br = own(K, "escapement", new THREE.Mesh(box(0.012, 0.11, 0.012), goldMat), rootG); br.position.set(-0.20, 0.12, z);
    const br2 = own(K, "escapement", new THREE.Mesh(box(0.16, 0.012, 0.012), goldMat), rootG); br2.position.set(-0.14, 0.17, z);
  });

  // ── 3. hammer ──
  const hamPivot = new THREE.Group(); hamPivot.position.set(-0.035, 0.15, ZB); rootG.add(hamPivot);
  K.group("hammer", hamPivot);
  // hammer flange on the hammer rail
  flange("hammer", rootG, -0.035, 0.162, ZB - 0.012);
  pin("hammer", hamPivot, 0, 0, 0, 0.024, 0.0022);
  own(K, "hammer", new THREE.Mesh(rbox(0.024, 0.024, 0.014, 0.003), hornbeam), hamPivot).position.set(-0.004, 0.0, 0); // butt
  own(K, "hammer", new THREE.Mesh(rbox(0.016, 0.009, 0.014, 0.004), buckskin), hamPivot).position.set(-0.004, -0.014, 0); // knuckle (under leather)
  own(K, "hammer", new THREE.Mesh(rbox(0.012, 0.012, 0.014, 0.003), buckskin), hamPivot).position.set(-0.018, -0.004, 0); // butt felt / repetition contact
  own(K, "hammer", new THREE.Mesh(box(0.034, 0.009, 0.011), mapleMat), hamPivot).position.set(0.022, 0.004, 0); // backcheck tail
  own(K, "hammer", new THREE.Mesh(box(0.03, 0.003, 0.011), buckskin), hamPivot).position.set(0.022, -0.002, 0);
  seg("hammer", hamPivot, [-0.012, 0.006, 0], [-0.15, 0.016, 0], 0.0045, 0.0055, hornbeam); // shank
  own(K, "hammer", new THREE.Mesh(rbox(0.012, 0.02, 0.016, 0.003), mapleMat), hamPivot).position.set(-0.156, 0.022, 0); // moulding
  // felt hammer head: rounded top profile
  const headShape = new THREE.Shape();
  headShape.moveTo(-0.009, -0.012); headShape.lineTo(0.009, -0.012); headShape.lineTo(0.010, 0.018);
  headShape.quadraticCurveTo(0.0, 0.034, -0.010, 0.018); headShape.closePath();
  const headGeo = new THREE.ExtrudeGeometry(headShape, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }); headGeo.translate(0, 0, -0.008);
  own(K, "hammer", new THREE.Mesh(headGeo, feltMat), hamPivot).position.set(-0.158, 0.034, 0);
  own(K, "hammer", new THREE.Mesh(box(0.018, 0.016, 0.18), mapleMat), rootG).position.set(-0.035, 0.168, ZB - 0.035); // hammer rail
  // hammer rest rail under shanks
  own(K, "hammer", new THREE.Mesh(box(0.016, 0.012, 0.18), mapleMat), rootG).position.set(-0.12, 0.135, ZB - 0.035);
  own(K, "hammer", new THREE.Mesh(box(0.016, 0.004, 0.18), feltRed), rootG).position.set(-0.12, 0.143, ZB - 0.035);

  // ── 4. backcheck & repetition lever ──
  const bcG = K.group("backcheck"); rootG.add(bcG);
  const bcPivot = new THREE.Group(); bcPivot.position.set(-0.285, 0.05, ZB); bcG.add(bcPivot);
  own(K, "backcheck", new THREE.Mesh(box(0.026, 0.008, 0.012), hornbeam), bcPivot).position.set(-0.004, 0.0, 0);
  const bcWire = own(K, "backcheck", new THREE.Mesh(cyl(0.0018, 0.085, 8), K.mat("backcheck", "wire")), bcPivot); bcWire.position.set(0, 0.0425, 0);
  own(K, "backcheck", new THREE.Mesh(rbox(0.012, 0.03, 0.014, 0.002), hornbeam), bcPivot).position.set(0.004, 0.092, 0);
  const bcFelt = own(K, "backcheck", new THREE.Mesh(rbox(0.004, 0.026, 0.014, 0.001), buckskin), bcPivot); bcFelt.position.set(0.012, 0.092, 0); bcFelt.rotation.z = -0.2;
  // repetition lever on wippen: forked lever with a window for the jack, spring
  const repPivot = new THREE.Group(); repPivot.position.set(0.13, 0.012, 0.0); wipPivot.add(repPivot);
  seg("backcheck", repPivot, [0, 0, 0.012], [0.085, 0.012, 0.012], 0.005, 0.006, hornbeam);
  own(K, "backcheck", new THREE.Mesh(box(0.006, 0.024, 0.008), hornbeam), repPivot).position.set(0.0, 0.004, 0.012);
  pin("backcheck", repPivot, 0, 0, 0.012, 0.012, 0.0016);
  const rsp = own(K, "backcheck", new THREE.Mesh(helix(0.0022, 0.012, 4, 0.0004), K.mat("backcheck", "steel")), repPivot); rsp.position.set(0.012, -0.004, 0.012);
  // drop screw on repetition lever
  own(K, "backcheck", new THREE.Mesh(cyl(0.0014, 0.014, 6), K.mat("backcheck", "brass")), repPivot).position.set(0.07, 0.018, 0.012);

  // ── 5. damper ──
  const dmG = K.group("damper"); rootG.add(dmG);
  const dampLift = new THREE.Group(); dmG.add(dampLift);
  const damperZs = [ZB - 0.012 + 0.012, -0.19 + 0.0, -0.15, -0.05, -0.01];
  // featured damper over the featured strings
  own(K, "damper", new THREE.Mesh(rbox(0.04, 0.012, 0.03, 0.003), feltRed), dampLift).position.set(-0.30, 0.239, ZB - 0.10 + 0.0);
  own(K, "damper", new THREE.Mesh(box(0.038, 0.008, 0.028), hornbeam), dampLift).position.set(-0.30, 0.249, ZB - 0.10);
  own(K, "damper", new THREE.Mesh(cyl(0.0018, 0.10, 8), K.mat("damper", "wire")), dampLift).position.set(-0.30, 0.19, ZB - 0.10);
  own(K, "damper", new THREE.Mesh(box(0.075, 0.008, 0.012), hornbeam), dampLift).position.set(-0.292, 0.138, ZB - 0.10); // damper lever
  own(K, "damper", new THREE.Mesh(box(0.016, 0.016, 0.18), mapleMat), dmG).position.set(-0.325, 0.14, ZB - 0.12); // damper lever rail
  // extra dampers (context) for sustain pedal "all dampers"
  [-0.19, -0.15, -0.05, -0.01].forEach((z) => {
    own(K, "damper", new THREE.Mesh(rbox(0.04, 0.012, 0.028, 0.003), feltRed), dampLift).position.set(-0.30, 0.239, z);
    own(K, "damper", new THREE.Mesh(box(0.038, 0.008, 0.026), hornbeam), dampLift).position.set(-0.30, 0.249, z);
    own(K, "damper", new THREE.Mesh(cyl(0.0018, 0.10, 8), K.mat("damper", "wire")), dampLift).position.set(-0.30, 0.19, z);
    own(K, "damper", new THREE.Mesh(box(0.07, 0.007, 0.011), hornbeam), dampLift).position.set(-0.292, 0.138, z);
  });

  // ── 8. sustainPedal: lyre with 3 brass pedals & vertical rods ──
  const pdG = K.group("sustainPedal"); rootG.add(pdG);
  const LZ = -0.03;
  // lyre box: two shaped side posts + bottom pedal box
  [-0.075, 0.075].forEach((dz) => {
    const post = own(K, "sustainPedal", new THREE.Mesh(lathe([[0.0, 0], [0.02, 0], [0.014, 0.05], [0.018, 0.12], [0.013, 0.18], [0.02, 0.22], [0.0, 0.22]], 20), darkWood), pdG);
    post.position.set(0.33, -0.25, LZ + dz);
  });
  own(K, "sustainPedal", new THREE.Mesh(rbox(0.07, 0.04, 0.18, 0.006), darkWood), pdG).position.set(0.33, -0.235, LZ);
  own(K, "sustainPedal", new THREE.Mesh(box(0.06, 0.02, 0.17), darkWood), pdG).position.set(0.33, -0.02, LZ); // top lyre block under keybed
  const pedalPivot = new THREE.Group(); pedalPivot.position.set(0.33, -0.225, LZ); pdG.add(pedalPivot);
  const pedals = [];
  [-0.04, 0, 0.04].forEach((dz, i) => {
    const pg = new THREE.Group(); pg.position.set(0, 0, dz); (i === 2 ? pedalPivot : pdG).add(pg);
    const pd = own(K, "sustainPedal", new THREE.Mesh(rbox(0.11, 0.007, 0.02, 0.003), K.mat("sustainPedal", "brass")), pg); pd.position.set(0.07, 0, 0); pd.rotation.z = -0.08;
    const tip = own(K, "sustainPedal", new THREE.Mesh(rbox(0.03, 0.009, 0.024, 0.004), K.mat("sustainPedal", "brass")), pg); tip.position.set(0.115, 0.004, 0);
    pedals.push(pg);
  });
  // vertical trapwork rods from pedals up into the keybed
  const rods = [];
  [-0.04, 0, 0.04].forEach((dz, i) => { const r = own(K, "sustainPedal", new THREE.Mesh(cyl(0.0035, 0.21, 10), mapleMat), pdG); r.position.set(0.335, -0.115, LZ + dz); rods.push(r); });
  const rod = rods[2];
  // trapwork lever / lift rail under damper levers
  own(K, "sustainPedal", new THREE.Mesh(box(0.012, 0.008, 0.2), mapleMat), pdG).position.set(-0.30, 0.128, ZB - 0.12);
  const pdGlow = glow(pdG, new THREE.TorusGeometry(0.03, 0.004, 8, 24), 0xf59e0b, 0.0);
  pdGlow.rotation.x = Math.PI / 2; pdGlow.position.set(0.44, -0.222, LZ + 0.04);

  const lb = [
    mkLabel19(K.root, "KEY SEESAW · BALANCE PIN", "#f59e0b", -0.02, 0.47, 0.25, 0.17),
    mkLabel19(K.root, "WIPPEN LIFTS L-JACK", "#fb923c", -0.02, 0.47, 0.25, 0.17),
    mkLabel19(K.root, "ESCAPEMENT · HAMMER FLIES", "#ef4444", -0.02, 0.47, 0.25, 0.17),
    mkLabel19(K.root, "DAMPER UP · SOUNDBOARD", "#38bdf8", -0.02, 0.47, 0.25, 0.17),
    mkLabel19(K.root, "BACKCHECK · REPETITION", "#a855f7", -0.02, 0.47, 0.25, 0.17),
    mkLabel19(K.root, "SUSTAIN PEDAL · ALL DAMPERS", "#22c55e", -0.02, 0.47, 0.25, 0.17),
  ];

  const hud = makeGrandPianoHud();
  const CAMS = [
    [[0.00, 0.10, 0.0], 0.50, [0.30, 0.42, 0.86]],
    [[-0.12, 0.11, 0.20], 0.25, [0.10, 0.18, 0.98]],
    [[-0.12, 0.13, 0.20], 0.23, [0.08, 0.16, 0.98]],
    [[-0.06, 0.16, 0.0], 0.40, [0.25, 0.48, 0.84]],
    [[-0.13, 0.11, 0.20], 0.24, [0.06, 0.16, 0.985]],
    [[0.02, 0.04, 0.0], 0.54, [0.35, 0.36, 0.86]],
  ];

  return {
    K, closeup: "hammer", closeDir: [0.1, 0.2, 1.0], steps: GPIANO_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      keyLever: [0.03, -0.03, 0.05], escapement: [-0.02, -0.03, 0.08], hammer: [0.0, 0.05, 0.08], backcheck: [-0.05, 0.0, 0.09],
      damper: [-0.03, 0.07, 0.03], strings: [0, 0.06, -0.02], soundboard: [0, -0.02, -0.06], sustainPedal: [0.05, -0.06, 0.05],
    },
    animate(t, dt, cam) {
      const p = t % GPIANO_T, S = grandPianoState(p), ph = S.ph;
      keyPivot.rotation.z = -0.05 * S.keyDown;
      wipPivot.rotation.z = 0.07 * S.wipLift;
      jackPivot.rotation.z = 0.5 * S.jackTrip;
      hamPivot.rotation.z = S.hammerUp * 0.42;
      bcPivot.rotation.z = 0.35 * S.keyDown;
      repPivot.rotation.z = -0.08 * S.jackTrip;
      dampLift.position.y = 0.018 * S.damperUp;
      pedalPivot.rotation.z = 0.0;
      pedals[2].rotation.z = 0.18 * S.pedal;
      rod.position.y = -0.115 + 0.010 * S.pedal;
      const vib = S.stringVib;
      strings.forEach((s, i) => { s.position.y = SY + vib * 0.0025 * Math.sin(t * 55 + i * 1.3); });
      strGlow.material.opacity = vib * (0.3 + 0.2 * Math.abs(Math.sin(t * 14)));
      sbGlow.material.opacity = vib * (0.22 + 0.14 * Math.abs(Math.sin(t * 9)));
      setEm(spruceMat, [0.95, 0.7, 0.25], vib * 0.35);
      jackGlow.material.opacity = S.jackTrip > 0.5 ? 0.7 : 0.0;
      pdGlow.material.opacity = S.pedal * (0.45 + 0.3 * Math.sin(t * 6));
      fadeLb19(lb, ph);
      fitLabels19(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #81 薩克斯風 Saxophone — v52: continuous conical J-bore with full keywork on posts & rods
// ═══════════════════════════════════════════════════════════════════════════════
export function buildSaxophone() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.0, 0);
  K.root.add(rootG);

  const brassSolid = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.95, roughness: 0.22, clearcoat: 0.45, clearcoatRoughness: 0.15 });
  const brassCut = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.9, roughness: 0.26, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.3 });
  const brassDark = new THREE.MeshPhysicalMaterial({ color: 0xb88a34, metalness: 0.95, roughness: 0.3 });
  const rubberMat = new THREE.MeshPhysicalMaterial({ color: 0x14161a, roughness: 0.38, clearcoat: 0.45 });
  const caneMat = new THREE.MeshPhysicalMaterial({ color: 0xe3c27a, roughness: 0.75 });
  const corkMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a36b, roughness: 0.95 });
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f1e6, roughness: 0.12, clearcoat: 1, iridescence: 0.6 });
  const padMat = new THREE.MeshPhysicalMaterial({ color: 0x9a6234, roughness: 0.85 });
  const padLeather = new THREE.MeshPhysicalMaterial({ color: 0xc8a070, roughness: 0.8 });
  const rodMat = new THREE.MeshPhysicalMaterial({ color: 0xd5dbe2, metalness: 1, roughness: 0.2 });

  // ── continuous centreline of the saxophone J-curve (mouthpiece tip → bell rim) ──
  const AXIS = [
    [0.125, 0.455, 0], [0.095, 0.432, 0], [0.066, 0.408, 0],            // mouthpiece
    [0.045, 0.388, 0], [0.018, 0.362, 0], [-0.004, 0.334, 0], [-0.012, 0.30, 0], [-0.012, 0.262, 0], // crook / neck
    [-0.012, 0.20, 0], [-0.012, 0.12, 0], [-0.012, 0.04, 0], [-0.012, -0.05, 0], [-0.010, -0.09, 0], // main body
    [-0.004, -0.14, 0], [0.018, -0.182, 0], [0.055, -0.196, 0], [0.086, -0.176, 0], [0.096, -0.135, 0], // U-bow
    [0.098, -0.08, 0], [0.101, -0.02, 0], [0.106, 0.04, 0], [0.112, 0.10, 0], [0.118, 0.135, 0],  // bell
  ];
  const axisCurve = new THREE.CatmullRomCurve3(AXIS.map(V3), false, "centripetal", 0.5);
  const axisLen = axisCurve.getLength();
  // cumulative u of key points
  const uOf = (pt) => { // approximate by nearest sample
    let best = 0, bd = 1e9;
    for (let i = 0; i <= 400; i++) { const u = i / 400; const q = axisCurve.getPointAt(u); const d = q.distanceTo(V3(pt)); if (d < bd) { bd = d; best = u; } }
    return best;
  };
  const U_MP1 = uOf([0.066, 0.408, 0]);
  const U_NECK1 = uOf([-0.012, 0.262, 0]);
  const U_BODY1 = uOf([-0.010, -0.09, 0]);
  const U_BOW1 = uOf([0.096, -0.135, 0]);
  // outer radius along the axis: narrow at mouthpiece, conical expansion to the bell, flare at the end
  const R = (u) => {
    if (u < U_MP1) return 0.0125 + 0.004 * (u / U_MP1);
    const k = (u - U_MP1) / (1 - U_MP1);
    let r = 0.0105 + 0.020 * Math.pow(k, 1.15);
    if (u > 0.86) { const f = (u - 0.86) / 0.14; r += 0.040 * Math.pow(f, 2.2); }
    return r;
  };
  const sub = (u0, u1, n = 40) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(axisCurve.getPointAt(u0 + (u1 - u0) * (i / n))); return pts; };
  const subCurve = (u0, u1) => { const pts = sub(u0, u1, 60); const c = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5); return c; };
  const tubeSeg = (u0, u1, mat, id, parent, cut = false, grow = 0.0) => {
    const c = subCurve(u0, u1);
    const g = varTube(c, (t) => R(u0 + (u1 - u0) * t) + grow, 80, 32, cut ? Math.PI * 0.15 : 0, cut ? Math.PI * 1.45 : TAU);
    return own(K, id, new THREE.Mesh(g, mat), parent);
  };
  // local frame at u: tangent, and a "front" direction (+z side) perpendicular to tangent
  function frameAt(u) {
    const p = axisCurve.getPointAt(clamp(u, 0, 1)), t = axisCurve.getTangentAt(clamp(u, 0, 1));
    const z = new THREE.Vector3(0, 0, 1);
    const f = z.clone().addScaledVector(t, -z.dot(t)).normalize();
    const side = new THREE.Vector3().crossVectors(t, f).normalize();
    return { p, t, f, side, r: R(u) };
  }
  const uAtY = (y, u0, u1) => { let best = u0, bd = 1e9; for (let i = 0; i <= 300; i++) { const u = u0 + (u1 - u0) * i / 300; const d = Math.abs(axisCurve.getPointAt(u).y - y); if (d < bd) { bd = d; best = u; } } return best; };

  // 1. mouthpieceReed — ebonite mouthpiece, table, cane reed, brass ligature with screws
  const mpG = K.group("mouthpieceReed"); rootG.add(mpG);
  {
    const c = subCurve(0, U_MP1);
    const g = varTube(c, (t) => 0.0105 + 0.006 * (1 - t) + 0.001 * Math.sin(t * 9), 40, 32);
    own(K, "mouthpieceReed", new THREE.Mesh(g, rubberMat), mpG);
    // beak / tip rail flattened
    const tip = frameAt(0.0);
    const beak = own(K, "mouthpieceReed", new THREE.Mesh(rbox(0.022, 0.006, 0.02, 0.002), rubberMat), mpG);
    beak.position.copy(tip.p).addScaledVector(tip.t, -0.004); beak.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tip.t.clone().negate());
    // shank cork tenon ring at mouthpiece end
  }
  const mpF = frameAt(U_MP1 * 0.45);
  const reedPivot = new THREE.Group(); reedPivot.position.copy(axisCurve.getPointAt(0.0)).add(new THREE.Vector3(0, -0.004, 0.0)); mpG.add(reedPivot);
  {
    const t = axisCurve.getTangentAt(0.0);
    reedPivot.quaternion.setFromUnitVectors(new THREE.Vector3(-1, 0, 0), t.clone().negate());
    // reed lies on the underside of the mouthpiece (facing -z? place on lower side)
  }
  const reed = own(K, "mouthpieceReed", new THREE.Mesh(box(0.052, 0.0022, 0.014), caneMat), reedPivot);
  reed.position.set(0.028, -0.0125, 0);
  reedPivot.rotateX(0); // keep
  // move reed to underside: rotate pivot around its axis so -y points to lower side
  {
    const t = axisCurve.getTangentAt(0.0).clone().negate(); // direction into mouthpiece from tip
    const down = new THREE.Vector3(0, -1, 0); const d = down.clone().addScaledVector(t, -down.dot(t)).normalize();
    const q1 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), t);
    const yAfter = new THREE.Vector3(0, -1, 0).applyQuaternion(q1);
    const ang = Math.atan2(new THREE.Vector3().crossVectors(yAfter, d).dot(t), yAfter.dot(d));
    reedPivot.quaternion.copy(q1).premultiply(new THREE.Quaternion().setFromAxisAngle(t, ang));
  }
  // ligature: brass band around mouthpiece with two thumb screws
  {
    const u = U_MP1 * 0.62, fr = frameAt(u);
    const lig = own(K, "mouthpieceReed", new THREE.Mesh(new THREE.CylinderGeometry(fr.r + 0.0035, fr.r + 0.0035, 0.016, 32, 1, true), brassSolid), mpG);
    lig.material.side = THREE.DoubleSide;
    lig.position.copy(fr.p); lig.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fr.t);
    [-1, 1].forEach((s) => {
      const sc = own(K, "mouthpieceReed", new THREE.Mesh(cyl(0.0022, 0.012, 8), brassSolid), mpG);
      sc.position.copy(fr.p).addScaledVector(fr.side, s * (fr.r + 0.008)); sc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fr.side);
      const knob = own(K, "mouthpieceReed", new THREE.Mesh(cyl(0.0045, 0.004, 12), brassSolid), mpG);
      knob.position.copy(fr.p).addScaledVector(fr.side, s * (fr.r + 0.014)); knob.quaternion.copy(sc.quaternion);
    });
  }
  const breath = [];
  for (let i = 0; i < 3; i++) { const b = glow(mpG, new THREE.RingGeometry(0.006 + i * 0.004, 0.0075 + i * 0.004, 16), 0x7dd3fc, 0); const fr = frameAt(0); b.position.copy(fr.p).addScaledVector(fr.t, -0.012 - i * 0.014); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fr.t); breath.push(b); }

  // 2. octaveNeck — curved crook with cork, octave pip & octave key mechanism, neck strap ring
  const nkG = K.group("octaveNeck"); rootG.add(nkG);
  tubeSeg(U_MP1, U_NECK1, brassSolid, "octaveNeck", nkG);
  {
    // cork at mouthpiece receiver
    const fr = frameAt(U_MP1 + 0.005);
    const ck = own(K, "octaveNeck", new THREE.Mesh(cyl(fr.r + 0.0022, 0.022, 24), corkMat), nkG);
    ck.position.copy(fr.p); ck.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fr.t);
    // receiver ring
    const rr = own(K, "octaveNeck", new THREE.Mesh(new THREE.TorusGeometry(fr.r + 0.0025, 0.0018, 8, 28), brassSolid), nkG);
    rr.position.copy(axisCurve.getPointAt(U_MP1 + 0.03)); rr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fr.t);
    // neck tenon ring at bottom
    const fe = frameAt(U_NECK1);
    const tr = own(K, "octaveNeck", new THREE.Mesh(new THREE.TorusGeometry(fe.r + 0.002, 0.002, 8, 28), brassSolid), nkG);
    tr.position.copy(fe.p); tr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fe.t);
  }
  const octU = U_MP1 + (U_NECK1 - U_MP1) * 0.55;
  const octF = frameAt(octU);
  const octPos = octF.p.clone().addScaledVector(octF.f, octF.r);
  const vent = own(K, "octaveNeck", new THREE.Mesh(cyl(0.0042, 0.007, 14, 0.0042, true), brassSolid), nkG);
  vent.position.copy(octPos).addScaledVector(octF.f, 0.003); vent.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), octF.f);
  const octPadPivot = new THREE.Group(); octPadPivot.position.copy(octPos).addScaledVector(octF.side, 0.012).addScaledVector(octF.f, 0.004); nkG.add(octPadPivot);
  {
    const cup = own(K, "octaveNeck", new THREE.Mesh(cyl(0.0065, 0.0035, 16), brassSolid), octPadPivot);
    cup.position.copy(octPos).addScaledVector(octF.f, 0.008).sub(octPadPivot.position);
    cup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), octF.f);
    const arm = rodMesh(K, "octaveNeck", octPadPivot, [0, 0, 0], octPos.clone().addScaledVector(octF.f, 0.008).sub(octPadPivot.position).toArray(), 0.0016, brassSolid, 8);
    // pivot axis = tangent
    octPadPivot.userData.axis = octF.t.clone();
  }
  // octave key rod down the neck + thumb octave lever
  {
    const a = frameAt(octU + 0.02), b = frameAt(U_NECK1 - 0.01);
    const off = (fr) => fr.p.clone().addScaledVector(fr.side, -(fr.r + 0.006)).addScaledVector(fr.f, -0.002);
    rodMesh(K, "octaveNeck", nkG, off(a).toArray(), off(b).toArray(), 0.0018, rodMat, 8);
    [a, b].forEach((fr) => { const post = rodMesh(K, "octaveNeck", nkG, fr.p.clone().addScaledVector(fr.side, -fr.r).toArray(), off(fr).toArray(), 0.0022, brassSolid, 8); });
  }
  const octGlow = glow(nkG, new THREE.SphereGeometry(0.007, 12, 12), 0xa855f7, 0);
  octGlow.position.copy(octPos).addScaledVector(octF.f, 0.012);

  // 3. conicalBore — main conical body (translucent so the air column shows), with socket ring
  const bdG = K.group("conicalBore"); rootG.add(bdG);
  tubeSeg(U_NECK1, U_BODY1, brassCut, "conicalBore", bdG);
  {
    const fe = frameAt(U_NECK1 + 0.005);
    const sock = own(K, "conicalBore", new THREE.Mesh(cyl(fe.r + 0.003, 0.018, 28, fe.r + 0.0032, true), brassSolid), bdG);
    sock.position.copy(fe.p); sock.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fe.t);
    const screw = own(K, "conicalBore", new THREE.Mesh(cyl(0.003, 0.012, 8), brassSolid), bdG);
    screw.position.copy(fe.p).addScaledVector(fe.side, fe.r + 0.006); screw.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fe.side);
  }

  // tone hole layout on the body front (+z)
  const holeYs = [0.215, 0.172, 0.129, 0.086, 0.043, 0.0];
  const holes = holeYs.map((y, i) => {
    const u = uAtY(y, U_NECK1, U_BODY1);
    const fr = frameAt(u);
    return { y, u, fr, rc: 0.0105 + i * 0.0012 };
  });

  // 5. toneHoles — drawn chimneys + leather-padded brass key cups
  const thG = K.group("toneHoles", rootG);
  const padPivots = [];
  holes.forEach(({ fr, rc }, i) => {
    const base = fr.p.clone().addScaledVector(fr.f, fr.r - 0.001);
    const ch = own(K, "toneHoles", new THREE.Mesh(cyl(rc + 0.0012, 0.010, 20, rc + 0.0012, true), brassSolid), thG);
    ch.material.side = THREE.DoubleSide;
    ch.position.copy(base).addScaledVector(fr.f, 0.005); ch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fr.f);
    const rim = own(K, "toneHoles", new THREE.Mesh(new THREE.TorusGeometry(rc + 0.0012, 0.0011, 6, 24), brassSolid), thG);
    rim.position.copy(base).addScaledVector(fr.f, 0.010); rim.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fr.f);
    // hinge tube pivot beside the chimney (on +x side)
    const pv = new THREE.Group(); pv.position.copy(base).addScaledVector(fr.side, rc + 0.012).addScaledVector(fr.f, 0.012); rootG.add(pv);
    const cupC = base.clone().addScaledVector(fr.f, 0.0135);
    const cup = own(K, "toneHoles", new THREE.Mesh(cyl(rc + 0.0035, 0.0045, 24), brassSolid), pv);
    cup.position.copy(cupC).sub(pv.position); cup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fr.f);
    const pad = own(K, "toneHoles", new THREE.Mesh(cyl(rc + 0.0022, 0.0028, 24), padLeather), pv);
    pad.position.copy(base.clone().addScaledVector(fr.f, 0.0108)).sub(pv.position); pad.quaternion.copy(cup.quaternion);
    const res = own(K, "toneHoles", new THREE.Mesh(cyl(rc * 0.42, 0.0018, 16), pearlMat), pv);
    res.position.copy(base.clone().addScaledVector(fr.f, 0.0096)).sub(pv.position); res.quaternion.copy(cup.quaternion);
    const arm = rodMesh(K, "toneHoles", pv, [0, 0, 0], cupC.clone().sub(pv.position).toArray(), 0.0022, brassSolid, 8);
    const hinge = own(K, "toneHoles", new THREE.Mesh(cyl(0.0032, 0.016, 10), brassSolid), pv);
    hinge.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fr.t);
    pv.userData.axis = fr.t.clone(); pv.userData.f = fr.f.clone(); pv.userData.side = fr.side.clone();
    padPivots.push(pv);
  });

  // 4. keyLinkage — posts soldered on the body, stainless rods, pearl key touches, needle springs
  const klG = K.group("keyLinkage"); rootG.add(klG);
  const touches = [];
  holes.forEach(({ fr, rc }, i) => {
    const base = fr.p.clone().addScaledVector(fr.f, fr.r - 0.001);
    // rod axis on the right side of the stack
    const rodC = base.clone().addScaledVector(fr.side, rc + 0.012).addScaledVector(fr.f, 0.012);
    const top = rodC.clone().addScaledVector(fr.t, 0.026), bot = rodC.clone().addScaledVector(fr.t, -0.026);
    rodMesh(K, "keyLinkage", klG, bot.toArray(), top.toArray(), 0.0022, rodMat, 10);
    [top, bot].forEach((q) => {
      const foot = q.clone().addScaledVector(fr.f, -(fr.r * 0 + 0.012)).addScaledVector(fr.f, 0); // toward body
      const bodyPt = q.clone().addScaledVector(fr.f, -0.013);
      rodMesh(K, "keyLinkage", klG, bodyPt.toArray(), q.toArray(), 0.0026, brassSolid, 8); // post
      const screw = own(K, "keyLinkage", new THREE.Mesh(cyl(0.0032, 0.0025, 10), rodMat), klG);
      screw.position.copy(q).addScaledVector(fr.t, 0.001); screw.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fr.t);
    });
    // pearl touch on an arm reaching to the player's side
    const tA = rodC.clone().addScaledVector(fr.t, -0.012);
    const tB = tA.clone().addScaledVector(fr.side, 0.024).addScaledVector(fr.f, 0.004);
    rodMesh(K, "keyLinkage", klG, tA.toArray(), tB.toArray(), 0.002, brassSolid, 8);
    const pearl = own(K, "keyLinkage", new THREE.Mesh(lathe([[0.0, 0], [0.0085, 0], [0.0095, 0.002], [0.007, 0.0045], [0.0, 0.005]], 20), pearlMat), klG);
    pearl.position.copy(tB); pearl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fr.f);
    const ring = own(K, "keyLinkage", new THREE.Mesh(new THREE.TorusGeometry(0.0092, 0.0012, 6, 20), brassSolid), klG);
    ring.position.copy(tB).addScaledVector(fr.f, 0.0005); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fr.f);
    touches.push({ pearl, axis: fr.t.clone(), f: fr.f.clone() });
    // needle spring from post to rod
    const sp0 = bot.clone().addScaledVector(fr.f, -0.010);
    const spr = own(K, "keyLinkage", new THREE.Mesh(cyl(0.0006, 0.022, 5), rodMat), klG);
    const sp1 = bot.clone().addScaledVector(fr.t, 0.012).addScaledVector(fr.side, 0.004);
    spr.position.copy(sp0).add(sp1).multiplyScalar(0.5); spr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sp1.clone().sub(sp0).normalize());
  });
  // thumb hook & thumb rest on the back of the body
  {
    const u = uAtY(0.15, U_NECK1, U_BODY1), fr = frameAt(u);
    const back = fr.p.clone().addScaledVector(fr.f, -fr.r);
    const hook = own(K, "keyLinkage", new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0026, 8, 20, Math.PI * 1.2), brassSolid), klG);
    hook.position.copy(back).addScaledVector(fr.f, -0.010).addScaledVector(fr.t, 0.012); hook.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fr.side);
    rodMesh(K, "keyLinkage", klG, back.toArray(), back.clone().addScaledVector(fr.f, -0.012).toArray(), 0.003, brassSolid, 8);
    const u2 = uAtY(0.10, U_NECK1, U_BODY1), fr2 = frameAt(u2);
    const rest = own(K, "keyLinkage", new THREE.Mesh(rbox(0.012, 0.03, 0.018, 0.004), rubberMat), klG);
    rest.position.copy(fr2.p).addScaledVector(fr2.f, -(fr2.r + 0.008));
  }

  // 6. bowSection — U bow with bolted bow guard
  const bwG = K.group("bowSection"); rootG.add(bwG);
  tubeSeg(U_BODY1, U_BOW1, brassCut, "bowSection", bwG);
  {
    // bow guard: wire frame around the bottom keys, bolted to two feet
    const guardPts = [[-0.012, -0.12, 0.036], [-0.02, -0.19, 0.04], [0.02, -0.225, 0.04], [0.075, -0.222, 0.04], [0.112, -0.19, 0.036], [0.118, -0.13, 0.034]];
    own(K, "bowSection", new THREE.Mesh(tube(guardPts, 0.0022, 60), brassSolid), bwG);
    const guardPts2 = guardPts.map(([x, y, z]) => [x + (x < 0.05 ? -0.0 : 0.0), y + 0.0, z - 0.07]);
    own(K, "bowSection", new THREE.Mesh(tube(guardPts2, 0.0022, 60), brassSolid), bwG);
    [0, 2, 5].forEach((k) => { const a = guardPts[k], b = guardPts2[k]; rodMesh(K, "bowSection", bwG, a, b, 0.0018, brassSolid, 6); });
    // feet + bolts to the bow
    [[-0.012, -0.115, 0], [0.10, -0.125, 0]].forEach(([x, y]) => {
      const foot = own(K, "bowSection", new THREE.Mesh(box(0.012, 0.004, 0.012), brassSolid), bwG); foot.position.set(x, y, 0.034);
      const bolt = own(K, "bowSection", new THREE.Mesh(cyl(0.0026, 0.004, 8), rodMat), bwG); bolt.position.set(x, y, 0.037);
    });
    // low B / C / Eb bow keys cups on the bow (context)
    [[0.03, -0.19, 0.03], [0.075, -0.185, 0.03]].forEach(([x, y, z], i) => {
      const cup = own(K, "bowSection", new THREE.Mesh(cyl(0.016 + i * 0.002, 0.005, 22), brassSolid), bwG); cup.rotation.x = Math.PI / 2; cup.position.set(x, y, z);
      const pad = own(K, "bowSection", new THREE.Mesh(cyl(0.014 + i * 0.002, 0.002, 22), padLeather), bwG); pad.rotation.x = Math.PI / 2; pad.position.set(x, y, z - 0.003);
    });
  }

  // 7. brassBell — flared bell with rolled rim wire & bell-to-body brace
  const blG = K.group("brassBell"); rootG.add(blG);
  tubeSeg(U_BOW1, 1.0, brassCut, "brassBell", blG);
  {
    const fe = frameAt(1.0);
    const rim = own(K, "brassBell", new THREE.Mesh(new THREE.TorusGeometry(R(1.0) + 0.001, 0.0032, 10, 56), brassSolid), blG);
    rim.position.copy(fe.p); rim.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fe.t);
    // decorative engraving ring band below rim
    const band = own(K, "brassBell", new THREE.Mesh(new THREE.TorusGeometry(R(0.955) + 0.0008, 0.0012, 6, 56), brassDark), blG);
    const fb = frameAt(0.955); band.position.copy(fb.p); band.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fb.t);
    // bell-to-body brace
    const a = frameAt(uAtY(0.0, U_BOW1, 1.0)), b = frameAt(uAtY(0.0, U_NECK1, U_BODY1));
    const pa = a.p.clone().addScaledVector(a.side, -(a.r - 0.001)), pb = b.p.clone().addScaledVector(b.side, b.r - 0.001);
    rodMesh(K, "brassBell", blG, pa.toArray(), pb.toArray(), 0.003, brassSolid, 10);
    [pa, pb].forEach((q) => { const pl = own(K, "brassBell", new THREE.Mesh(cyl(0.006, 0.002, 14), brassSolid), blG); pl.position.copy(q); pl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.side); });
  }
  const bellWaves = [];
  const bellTop = frameAt(1.0);
  for (let i = 0; i < 3; i++) { const w = glow(blG, new THREE.RingGeometry(0.03 + i * 0.018, 0.034 + i * 0.018, 32), 0xfbbf24, 0); w.position.copy(bellTop.p).addScaledVector(bellTop.t, 0.012 + i * 0.025); w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), bellTop.t); bellWaves.push(w); }

  // 8. airColumn — glowing standing-wave ribbon inside the bore
  const acG = K.group("airColumn"); rootG.add(acG);
  const colPts = sub(0.0, 1.0, 120).map((p) => p.toArray());
  const ribbon = waveRibbon(acG, colPts, 0x38bdf8);
  const ribbonCore = own(K, "airColumn", new THREE.Mesh(tube(colPts, 0.0018, 120), glowMat(0x7dd3fc, 0.25)), acG);
  // puffs escaping from open tone holes
  const holePuffs = holes.map(({ fr }) => { const g = glow(acG, new THREE.RingGeometry(0.006, 0.0085, 18), 0x86efac, 0); g.position.copy(fr.p).addScaledVector(fr.f, fr.r + 0.02); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fr.f); return g; });

  const lb = [
    mkLabel19(K.root, "CANE REED VIBRATES", "#f59e0b", 0.02, 0.52, 0.02, 0.17),
    mkLabel19(K.root, "CONICAL BORE WAVE", "#38bdf8", 0.02, 0.50, 0.02, 0.17),
    mkLabel19(K.root, "PEARL KEYS & RODS", "#ef4444", 0.02, 0.50, 0.04, 0.17),
    mkLabel19(K.root, "TONE HOLES SET PITCH", "#22c55e", 0.02, 0.50, 0.06, 0.17),
    mkLabel19(K.root, "OCTAVE VENT SPLITS WAVE", "#a855f7", 0.02, 0.52, 0.02, 0.17),
    mkLabel19(K.root, "FLARED BELL RADIATES", "#fb923c", 0.02, 0.50, 0.02, 0.17),
  ];

  const hud = makeSaxophoneHud();
  const CAMS = [
    [[0.05, 0.39, 0.0], 0.16, [0.35, 0.25, 0.90]],
    [[0.03, 0.02, 0.0], 0.36, [0.30, 0.18, 0.94]],
    [[0.02, 0.01, 0.03], 0.34, [0.42, 0.18, 0.89]],
    [[0.03, 0.01, 0.03], 0.35, [0.34, 0.15, 0.93]],
    [[0.02, 0.10, 0.0], 0.35, [-0.35, 0.22, 0.91]],
    [[0.03, 0.02, 0.0], 0.37, [0.32, 0.20, 0.93]],
  ];

  return {
    K, closeup: "mouthpieceReed", closeDir: [0.4, 0.3, 0.9], steps: SAX_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      mouthpieceReed: [0.05, 0.05, 0.02], octaveNeck: [0.0, 0.04, -0.03], conicalBore: [-0.05, 0, -0.02], keyLinkage: [0.06, 0, 0.05],
      toneHoles: [0.0, 0, 0.09], bowSection: [0.0, -0.06, 0.0], brassBell: [0.03, 0.06, 0.0], airColumn: [0, 0, 0.12],
    },
    animate(t) {
      const p = t % SAX_T, S = saxophoneState(p), ph = S.ph;
      reed.rotation.x = 0; reedPivot.rotateX(0);
      reed.position.y = -0.0125 + Math.sin(t * 60) * 0.0016 * S.reed;
      breath.forEach((b, i) => { const k = (t * 1.2 + i * 0.33) % 1; b.material.opacity = ph === 0 ? (1 - k) * 0.7 : 0.05; });
      padPivots.forEach((pv, i) => {
        const open = i >= S.closed;
        const target = open ? 0.5 : 0;
        const ax = pv.userData.axis;
        const ang = pv.userData.ang ?? 0;
        const na = ang + (target - ang) * 0.15; pv.userData.ang = na;
        pv.quaternion.setFromAxisAngle(ax, na * (pv.userData.sign ?? 1));
        // choose sign so the cup lifts away from the chimney (+f)
        if (pv.userData.sign === undefined) {
          const test = pv.userData.f.clone().applyAxisAngle(ax, 0.3);
          pv.userData.sign = 1;
        }
        const pf = holePuffs[i];
        pf.material.opacity = open && S.wave > 0.3 ? 0.25 + 0.25 * Math.abs(Math.sin(t * 7 + i)) : 0;
      });
      touches.forEach((tc, i) => { const pressed = i < S.closed; tc.pearl.position.addScaledVector(tc.f, 0); });
      const octOpen = S.octave > 0.5;
      {
        const target = octOpen ? 0.8 : 0; const ang = octPadPivot.userData.ang ?? 0; const na = ang + (target - ang) * 0.15; octPadPivot.userData.ang = na;
        octPadPivot.quaternion.setFromAxisAngle(octPadPivot.userData.axis, na);
      }
      octGlow.material.opacity = octOpen ? 0.55 + 0.3 * Math.sin(t * 8) : 0.0;
      const mode = octOpen ? 2 : 1, eff = Math.max(0.3, S.openLen);
      ribbon.mesh.material.opacity = 0.25 + 0.6 * S.wave;
      ribbon.mesh.material.color.set(octOpen ? 0xa855f7 : 0x38bdf8);
      ribbon.update((u) => (u <= eff ? Math.sin((u / eff) * Math.PI * mode) : 0) * Math.cos(t * 9) * 0.010 * S.wave + 0.0005);
      bellWaves.forEach((w, i) => { const k = (t * 0.9 + i * 0.33) % 1; w.material.opacity = ph === 5 ? (1 - k) * 0.7 : 0.04; w.scale.setScalar(1 + k * 0.8); });
      setEm(brassSolid, [0.85, 0.65, 0.2], ph === 5 ? 0.3 : 0.05);
      fadeLb19(lb, ph);
      fitLabels19(lb, ph);
      hud.draw(p);
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// #82 小號 Piston-Valve Trumpet — v52: continuous bent brass tubing, cutaway Périnet valves
// ═══════════════════════════════════════════════════════════════════════════════
export function buildTrumpet() {
  const K = new Kit();
  const rootG = new THREE.Group();
  rootG.position.set(0, 0.02, 0);
  K.root.add(rootG);

  const brassSolid = new THREE.MeshPhysicalMaterial({ color: 0xd9ad4f, metalness: 0.95, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.12 });
  const brassCut = new THREE.MeshPhysicalMaterial({ color: 0xe0b657, metalness: 0.9, roughness: 0.26, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.3 });
  const silverMat = new THREE.MeshPhysicalMaterial({ color: 0xe4e8ee, metalness: 1, roughness: 0.14, clearcoat: 0.6 });
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd97a78, roughness: 0.5 });
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f1e6, roughness: 0.12, clearcoat: 1, iridescence: 0.5 });
  const corkMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a36b, roughness: 0.9 });
  const feltWhite = new THREE.MeshPhysicalMaterial({ color: 0xe8e0cc, roughness: 0.95 });
  const pistonMat = new THREE.MeshPhysicalMaterial({ color: 0xe2b85a, metalness: 1, roughness: 0.18 });
  const portMat = new THREE.MeshPhysicalMaterial({ color: 0x2a2118, metalness: 0.6, roughness: 0.5 });
  const valveCols = [0xf59e0b, 0x22c55e, 0x38bdf8];
  const TR = 0.0066; // tubing outer radius

  const T = (pts, r, parent, id, mat, seg = 80) => own(K, id, new THREE.Mesh(tube(pts, r, seg), mat), parent);
  const ferrule = (parent, id, p, dir, r = TR + 0.0018, len = 0.012) => { const m = own(K, id, new THREE.Mesh(cyl(r, len, 20), brassSolid), parent); m.position.set(...p); alignY(m, dir); return m; };

  // 1. mouthpiece — silver-plated cup mouthpiece + buzzing lips
  const mpG = K.group("mouthpiece"); rootG.add(mpG);
  const cup = own(K, "mouthpiece", new THREE.Mesh(lathe([
    [0.0, 0.0], [0.0032, 0.0], [0.0034, 0.012], [0.0042, 0.03], [0.0062, 0.036], [0.0085, 0.04],
    [0.0135, 0.0435], [0.0172, 0.0462], [0.0178, 0.0485], [0.0162, 0.0498], [0.0125, 0.0492], [0.0092, 0.0465], [0.0082, 0.0435], [0.0, 0.0435],
  ], 40), silverMat), mpG);
  cup.rotation.z = -Math.PI / 2; cup.position.set(-0.455, 0.06, 0); // rim faces -x (player), shank toward +x
  const shank = own(K, "mouthpiece", new THREE.Mesh(cyl(0.0052, 0.03, 20, 0.0042), silverMat), mpG); shank.rotation.z = Math.PI / 2; shank.position.set(-0.392, 0.06, 0);
  const lips = new THREE.Group(); lips.position.set(-0.462, 0.06, 0); mpG.add(lips);
  [0.0055, -0.0055].forEach((dy) => { const l = own(K, "mouthpiece", new THREE.Mesh(rbox(0.008, 0.008, 0.03, 0.0035), lipMat), lips); l.position.set(0, dy, 0); });
  const lipGlow = glow(mpG, new THREE.RingGeometry(0.012, 0.018, 24), 0xfb7185, 0); lipGlow.rotation.y = Math.PI / 2; lipGlow.position.set(-0.47, 0.06, 0);

  // 2. tuningSlide — tapered leadpipe + main tuning slide (U) with spring-loaded water key
  const tsG = K.group("tuningSlide"); rootG.add(tsG);
  own(K, "tuningSlide", new THREE.Mesh(varTube([[-0.378, 0.06, 0], [-0.30, 0.06, 0], [-0.215, 0.06, 0]], (u) => 0.0052 + 0.0014 * u, 20, 20), brassSolid), tsG);
  ferrule(tsG, "tuningSlide", [-0.376, 0.06, 0], [1, 0, 0], 0.0072, 0.014); // mouthpiece receiver
  const ZS = -0.014;
  const slidePts = [
    [-0.215, 0.06, 0], [-0.19, 0.06, ZS * 0.5], [-0.17, 0.06, ZS],
    [-0.30, 0.06, ZS], [-0.326, 0.056, ZS], [-0.340, 0.044, ZS], [-0.345, 0.027, ZS], [-0.340, 0.010, ZS], [-0.326, -0.002, ZS], [-0.30, -0.006, ZS],
    [-0.20, -0.006, ZS], [-0.174, -0.002, ZS], [-0.160, 0.010, ZS], [-0.155, 0.027, ZS], [-0.160, 0.044, ZS], [-0.174, 0.056, ZS], [-0.20, 0.06, ZS],
    [-0.12, 0.06, ZS], [-0.10, 0.06, ZS * 0.4], [-0.088, 0.06, 0],
  ];
  T(slidePts, TR, tsG, "tuningSlide", brassSolid, 160);
  ferrule(tsG, "tuningSlide", [-0.214, 0.06, 0], [1, 0, 0]);
  ferrule(tsG, "tuningSlide", [-0.29, 0.06, ZS], [1, 0, 0], TR + 0.0016, 0.016);
  ferrule(tsG, "tuningSlide", [-0.29, -0.006, ZS], [1, 0, 0], TR + 0.0016, 0.016);
  rodMesh(K, "tuningSlide", tsG, [-0.25, 0.06, ZS], [-0.25, -0.006, ZS], 0.0022, brassSolid, 8); // cross brace
  {
    const ring = own(K, "tuningSlide", new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0018, 8, 24), brassSolid), tsG);
    ring.position.set(-0.30, -0.020, ZS); ring.rotation.x = 0.0;
  }

  // 7. waterKey — spring-loaded spit valve on the main tuning slide bow
  const wkG = K.group("waterKey"); rootG.add(wkG);
  const wkPivot = new THREE.Group(); wkPivot.position.set(-0.345, 0.027, ZS - 0.004); wkG.add(wkPivot);
  {
    const nipple = own(K, "waterKey", new THREE.Mesh(cyl(0.0036, 0.010, 12), brassSolid), wkG); nipple.rotation.z = Math.PI / 2; nipple.position.set(-0.349, 0.027, ZS);
    const saddle = own(K, "waterKey", new THREE.Mesh(box(0.006, 0.012, 0.008), brassSolid), wkG); saddle.position.set(-0.345, 0.040, ZS - 0.004);
    const lever = own(K, "waterKey", new THREE.Mesh(rbox(0.006, 0.034, 0.009, 0.002), brassSolid), wkPivot); lever.position.set(0.0, 0.024, -0.004);
    const cork = own(K, "waterKey", new THREE.Mesh(cyl(0.0048, 0.004, 14), corkMat), wkPivot); cork.rotation.z = Math.PI / 2; cork.position.set(-0.004, 0.0, 0.002);
    const spring = own(K, "waterKey", new THREE.Mesh(helix(0.0032, 0.008, 3, 0.0006), K.mat("waterKey", "steel")), wkG); spring.rotation.z = Math.PI / 2; spring.position.set(-0.346, 0.04, ZS - 0.004);
  }
  const dropGlow = glow(wkG, new THREE.SphereGeometry(0.0045, 10, 10), 0x38bdf8, 0); dropGlow.position.set(-0.362, 0.027, ZS);

  // 3-5. valves: three Périnet piston casings, cut away on the front (+z) to expose pistons, springs & ports
  const valveIds = ["valve1", "valve2", "valve3"];
  const vx = [-0.045, 0.005, 0.055];
  const pistons = [];
  const CAS_B = -0.02, CAS_T = 0.12;
  vx.forEach((x, i) => {
    const id = valveIds[i];
    const g = K.group(id); rootG.add(g);
    const casing = own(K, id, new THREE.Mesh(new THREE.CylinderGeometry(0.0175, 0.0175, CAS_T - CAS_B, 40, 1, true, Math.PI * 0.35, Math.PI * 1.35), brassCut), g);
    casing.position.set(x, (CAS_B + CAS_T) / 2, 0);
    [-1, 1].forEach((s) => { const e = own(K, id, new THREE.Mesh(cyl(0.0012, CAS_T - CAS_B, 6), brassSolid), g); const a = Math.PI * 0.35 + (s < 0 ? 0 : Math.PI * 1.35); e.position.set(x + Math.sin(a) * 0.0175, (CAS_B + CAS_T) / 2, Math.cos(a) * 0.0175); });
    const bcap = own(K, id, new THREE.Mesh(lathe([[0, 0], [0.0195, 0], [0.0195, 0.006], [0.0185, 0.009], [0.012, 0.010], [0, 0.010]], 32), brassSolid), g);
    bcap.position.set(x, CAS_B - 0.010, 0);
    const tcap = own(K, id, new THREE.Mesh(lathe([[0.0045, 0], [0.0195, 0], [0.0195, 0.007], [0.017, 0.010], [0.006, 0.011], [0.0045, 0.011]], 32), brassSolid), g);
    tcap.position.set(x, CAS_T, 0);
    [CAS_B - 0.006, CAS_T + 0.004].forEach((y) => { const k = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(0.0196, 0.0009, 6, 40), brassSolid), g); k.rotation.x = Math.PI / 2; k.position.set(x, y, 0); });
    const pg = new THREE.Group(); pg.position.set(x, 0, 0); g.add(pg);
    const piston = own(K, id, new THREE.Mesh(cyl(0.0152, 0.088, 32), pistonMat), pg);
    piston.position.set(0, 0.05, 0);
    [[0.034], [0.066]].forEach(([py]) => {
      const h = own(K, id, new THREE.Mesh(cyl(0.0046, 0.0312, 14), portMat), pg); h.rotation.x = Math.PI / 2; h.position.set(0, py, 0);
    });
    const dp = own(K, id, new THREE.Mesh(cyl(0.0042, 0.03, 12), portMat), pg); dp.rotation.z = Math.PI / 2; dp.rotation.y = 0.6; dp.position.set(0, 0.05, 0.0);
    const stem = own(K, id, new THREE.Mesh(cyl(0.0028, 0.05, 10), K.mat(id, "steel")), pg);
    stem.position.set(0, 0.118, 0);
    const btn = own(K, id, new THREE.Mesh(lathe([[0, 0], [0.0125, 0], [0.0135, 0.003], [0.012, 0.006], [0.006, 0.008], [0, 0.008]], 28), pearlMat), pg);
    btn.position.set(0, 0.143, 0);
    const rim = own(K, id, new THREE.Mesh(new THREE.TorusGeometry(0.0132, 0.0014, 8, 28), brassSolid), pg); rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.1445, 0);
    pistons.push(pg);
  });
  // 1st-valve thumb saddle
  {
    const g1 = K.parts.valve1.obj;
    const sad = own(K, "valve1", new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0022, 8, 24, Math.PI), brassSolid), g1);
    sad.position.set(vx[0] - 0.028, 0.075, 0); sad.rotation.y = Math.PI / 2; sad.rotation.z = Math.PI / 2;
    rodMesh(K, "valve1", g1, [vx[0] - 0.0175, 0.075, 0], [vx[0] - 0.028, 0.075, 0], 0.0022, brassSolid, 8);
  }

  // valve slides (loops) behind the casings (-z): 1st medium, 2nd short, 3rd long with finger ring
  const loopSpecs = [
    { id: "valve1", x: vx[0], ext: 0.085 },
    { id: "valve2", x: vx[1], ext: 0.045 },
    { id: "valve3", x: vx[2], ext: 0.135 },
  ];
  const loopGlows = [];
  loopSpecs.forEach((L, i) => {
    const g = K.parts[L.id].obj;
    const zb = -0.03 - L.ext;
    const P = [
      [L.x, 0.033, -0.014], [L.x, 0.033, -0.035], [L.x, 0.033, zb + 0.02],
      [L.x, 0.030, zb + 0.006], [L.x, 0.020, zb - 0.004], [L.x, 0.008, zb - 0.006], [L.x, -0.004, zb - 0.004], [L.x, -0.014, zb + 0.006], [L.x, -0.017, zb + 0.02],
      [L.x, -0.017, -0.035], [L.x, 0.0, -0.03], [L.x, 0.03, -0.026], [L.x, 0.067, -0.02], [L.x, 0.067, -0.014],
    ];
    T(P, 0.0062, g, L.id, brassSolid, 120);
    ferrule(g, L.id, [L.x, 0.033, -0.04], [0, 0, 1], 0.0078, 0.012);
    ferrule(g, L.id, [L.x, -0.017, -0.04], [0, 0, 1], 0.0078, 0.012);
    const gl = glow(g, tube(P, 0.0034, 80), valveCols[i], 0);
    loopGlows.push(gl);
  });
  {
    const ring = own(K, "valve3", new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0018, 8, 24), brassSolid), K.parts.valve3.obj);
    ring.position.set(vx[2], 0.008, -0.03 - 0.135 - 0.012); ring.rotation.y = Math.PI / 2;
  }
  const conn = K.parts.valve2.obj;
  T([[-0.088, 0.06, 0], [-0.07, 0.06, 0], [vx[0] - 0.0175, 0.06, 0]], TR, conn, "valve2", brassSolid, 12);
  T([[vx[0] + 0.0175, 0.06, 0], [vx[1] - 0.0175, 0.06, 0]], TR, conn, "valve2", brassSolid, 8);
  T([[vx[1] + 0.0175, 0.06, 0], [vx[2] - 0.0175, 0.06, 0]], TR, conn, "valve2", brassSolid, 8);

  // 6. valvePorts — coil return springs inside the top of each casing (visible through cutaway) + bumpers
  const vpG = K.group("valvePorts"); rootG.add(vpG);
  [[vx[0], vx[1]], [vx[1], vx[2]]].forEach(([a, b]) => { rodMesh(K, "valvePorts", vpG, [a, -0.005, -0.012], [b, -0.005, -0.012], 0.0022, brassSolid, 8); });
  const springs = [];
  vx.forEach((x) => {
    const sp = own(K, "valvePorts", new THREE.Mesh(helix(0.0095, 0.026, 6, 0.0011), K.mat("valvePorts", "steel")), vpG);
    sp.position.set(x, 0.094, 0); springs.push(sp);
    const bump = own(K, "valvePorts", new THREE.Mesh(cyl(0.006, 0.003, 14), corkMat), vpG); bump.position.set(x, 0.0935, 0);
    const washer = own(K, "valvePorts", new THREE.Mesh(cyl(0.011, 0.002, 20), feltWhite), vpG); washer.position.set(x, 0.1195, 0);
  });

  // 8. brassBell — bell pipe, continuous flare to rolled rim + standing wave
  const blG = K.group("brassBell"); rootG.add(blG);
  T([[vx[2] + 0.0175, 0.06, 0], [0.12, 0.06, 0], [0.20, 0.06, 0], [0.27, 0.06, 0]], 0.0072, blG, "brassBell", brassSolid, 30);
  {
    const x0 = 0.27, len = 0.24;
    const prof = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const r = 0.0072 + 0.058 * Math.pow(u, 3.2) + 0.004 * u;
      prof.push([r, u * len]);
    }
    const bell = own(K, "brassBell", new THREE.Mesh(lathe(prof, 56), brassCut), blG);
    bell.rotation.z = -Math.PI / 2; bell.position.set(x0, 0.06, 0);
    const rimR = prof[prof.length - 1][0];
    const bellRim = own(K, "brassBell", new THREE.Mesh(new THREE.TorusGeometry(rimR, 0.0028, 10, 64), brassSolid), blG);
    bellRim.rotation.y = Math.PI / 2; bellRim.position.set(x0 + len, 0.06, 0);
    const band = own(K, "brassBell", new THREE.Mesh(new THREE.TorusGeometry(rimR - 0.006, 0.0011, 6, 64), brassSolid), blG);
    band.rotation.y = Math.PI / 2; band.position.set(x0 + len - 0.012, 0.06, 0);
  }
  rodMesh(K, "brassBell", blG, [vx[2], 0.131, -0.012], [0.15, 0.066, -0.004], 0.0022, brassSolid, 8); // bell brace
  const bellWaves = [];
  for (let i = 0; i < 3; i++) { const w = glow(blG, new THREE.RingGeometry(0.03 + i * 0.015, 0.034 + i * 0.015, 32), 0xfbbf24, 0); w.rotation.y = Math.PI / 2; w.position.set(0.525 + i * 0.025, 0.06, 0); bellWaves.push(w); }

  const flowPts = [[-0.45, 0.06, 0], [-0.215, 0.06, 0], [-0.30, 0.06, ZS], [-0.345, 0.027, ZS], [-0.30, -0.006, ZS], [-0.155, 0.027, ZS], [-0.12, 0.06, ZS], [-0.088, 0.06, 0], [0.075, 0.06, 0], [0.27, 0.06, 0], [0.51, 0.06, 0]];
  const airFlow = waveRibbon(blG, flowPts, 0xfbbf24, 0.003);
  const straightGlow = glow(rootG, tube([[-0.06, 0.06, 0], [0.075, 0.06, 0]], 0.003, 8), 0xfde68a, 0);

  const lb = [
    mkLabel19(K.root, "LIPS BUZZ IN CUP", "#f59e0b", -0.05, 0.25, 0.02, 0.17),
    mkLabel19(K.root, "ALL PISTONS UP · OPEN", "#fb923c", 0.0, 0.25, 0.02, 0.17),
    mkLabel19(K.root, "VALVE 2 · −1 SEMITONE", "#22c55e", 0.02, 0.25, -0.05, 0.17),
    mkLabel19(K.root, "VALVE 1 −2 · VALVE 3 −3", "#38bdf8", 0.02, 0.25, -0.05, 0.17),
    mkLabel19(K.root, "7 COMBOS · SPRINGS BACK", "#a855f7", 0.0, 0.25, 0.02, 0.17),
    mkLabel19(K.root, "FLARED BELL PROJECTS", "#ef4444", 0.05, 0.25, 0.02, 0.17),
  ];

  const hud = makeTrumpetHud();
  const CAMS = [
    [[-0.36, 0.05, 0], 0.20, [0.35, 0.25, 0.90]],
    [[0.02, 0.02, -0.02], 0.46, [0.20, 0.35, 0.91]],
    [[0.005, 0.04, 0.0], 0.20, [0.22, 0.22, 0.96]],
    [[0.005, 0.04, 0.0], 0.21, [-0.25, 0.22, 0.94]],
    [[0.005, 0.05, 0.0], 0.24, [0.15, 0.25, 0.96]],
    [[0.03, 0.02, 0.0], 0.48, [0.25, 0.30, 0.92]],
  ];

  return {
    K, closeup: "valve2", closeDir: [0.3, 0.3, 0.9], steps: TRUMPET_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      mouthpiece: [-0.07, 0.01, 0], tuningSlide: [-0.03, -0.04, -0.03], valve1: [-0.03, 0.06, 0.02], valve2: [0, 0.08, 0.03],
      valve3: [0.03, 0.06, 0.02], valvePorts: [0, 0.10, 0], waterKey: [0.02, -0.06, -0.05], brassBell: [0.07, 0, 0.02],
    },
    animate(t) {
      const p = t % TRUMPET_T, S = trumpetState(p), ph = S.ph;
      lips.scale.y = 1 + Math.sin(t * 50) * 0.08 * S.buzz;
      lipGlow.material.opacity = ph === 0 ? 0.45 + 0.35 * Math.abs(Math.sin(t * 12)) : 0.05;
      pistons.forEach((pg, i) => {
        const target = -0.024 * S.v[i];
        pg.position.y += (target - pg.position.y) * 0.2;
        springs[i].scale.y = 1 - S.v[i] * 0.35;
        springs[i].position.y = 0.094 + pg.position.y * 0.5;
      });
      loopGlows.forEach((gl, i) => { gl.material.opacity = S.v[i] ? 0.6 + 0.3 * Math.sin(t * 8 + i) : 0.0; });
      straightGlow.material.opacity = S.v[0] || S.v[1] || S.v[2] ? 0.05 : 0.55 + 0.25 * Math.sin(t * 7);
      airFlow.mesh.material.opacity = 0.35 + 0.45 * S.buzz;
      airFlow.update((u) => Math.sin(u * Math.PI * 6 - t * 10) * 0.004 * S.buzz + 0.0004);
      const wkOpen = ph === 5 && S.u > 0.15 && S.u < 0.6;
      wkPivot.rotation.z += ((wkOpen ? 0.6 : 0) - wkPivot.rotation.z) * 0.15;
      dropGlow.material.opacity = wkOpen ? 0.7 : 0.0;
      dropGlow.position.x = -0.362 - (wkOpen ? ((t * 0.8) % 1) * 0.025 : 0);
      bellWaves.forEach((w, i) => { const k = (t * 0.9 + i * 0.33) % 1; w.material.opacity = ph === 5 ? (1 - k) * 0.75 : 0.05; w.position.x = 0.515 + k * 0.09; w.scale.setScalar(1 + k * 0.9); });
      setEm(brassSolid, [0.85, 0.65, 0.2], ph === 5 ? 0.3 : 0.05);
      fadeLb19(lb, ph);
      fitLabels19(lb, ph);
      hud.draw(p);
    },
  };
}
