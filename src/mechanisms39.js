// v81: Everyday Life — portable butane cassette stove (Iwatani-style with magnet lock, piezo igniter, venturi tube, heat-feedback plate & pressure-sensing safety eject)
import * as THREE from "three";
import { Kit, MAT, cyl, box, extrude, sm, TAU } from "./mechanisms.js";
import { STOVE_T, STOVE_STEPS, stoveState, makeStoveHud } from "./medviz.js";

// ── v81: auto-sized, non-clipping 3D step labels ──
const LABEL_CAM = { cam: null };
function mkLabel39(parent, text, color, x, y, z, w = 0.24) {
  const m = document.createElement("canvas").getContext("2d"); m.font = "bold 44px system-ui, sans-serif";
  const tw = m.measureText(text).width;
  const cw = Math.ceil(tw + 64), ch = 104;
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const g = c.getContext("2d");
  g.fillStyle = "rgba(10,16,28,0.86)"; g.strokeStyle = color; g.lineWidth = 6;
  g.beginPath(); g.roundRect(4, 4, cw - 8, ch - 8, 26); g.fill(); g.stroke();
  g.fillStyle = color; g.font = "bold 44px system-ui, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, cw / 2, ch / 2 + 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  const ww = w * (cw / 256) * 0.9;
  s.scale.set(ww, ww * ch / cw, 1); s.position.set(x, y, z); s.renderOrder = 31; s.raycast = () => {};
  s.userData.aspect = cw / ch;
  s.onBeforeRender = (renderer, scene, cam) => { LABEL_CAM.cam = cam; };
  parent.add(s); return s;
}
const fadeLb39 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels39(arr, ph) {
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
    const wpp = (2 * dist * tanH) / H, aspect = l.userData.aspect || 3;
    if (!l.userData.baseScale) l.userData.baseScale = l.scale.clone();
    l.scale.copy(l.userData.baseScale);
    let sw = l.scale.x;
    if (mob) { const want = Math.min(240, (x1 - x0) * 0.68) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    const maxW = (x1 - x0 - 8) * wpp; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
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

const PI = Math.PI;
const lerp = (a, b, t) => a + (b - a) * t;
const own = (K, id, mesh, parent) => {
  mesh.userData.part = id;
  if (!K.parts[id]) K.group(id);
  (parent || K.group(id)).add(mesh);
  K.parts[id].meshes.push(mesh);
  return mesh;
};
const addM = (parent, K, id, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) => {
  const m = own(K, id, new THREE.Mesh(geo, mat), parent);
  m.position.set(...pos); m.rotation.set(...rot); return m;
};
const SCREW_CHROME = new THREE.MeshStandardMaterial({ color: 0xd9dee3, metalness: 0.94, roughness: 0.22 });
const SCREW_SLOT = new THREE.MeshStandardMaterial({ color: 0x262c36, metalness: 0.4, roughness: 0.65 });
const addScrew = (parent, K, id, pos, rot = [0, 0, 0], r = 0.0045) => {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); parent.add(g);
  own(K, id, new THREE.Mesh(cyl(r, 0.0024, 14), SCREW_CHROME), g);
  const s1 = own(K, id, new THREE.Mesh(box(r * 1.35, 0.001, r * 0.28), SCREW_SLOT), g); s1.position.y = 0.0011;
  const s2 = own(K, id, new THREE.Mesh(box(r * 0.28, 0.001, r * 1.35), SCREW_SLOT), g); s2.position.y = 0.0011;
};
function mkCoil(r, pitch, turns, wireR, mat) {
  const pts = [];
  const N = Math.max(24, turns * 14);
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = u * turns * TAU;
    pts.push(new THREE.Vector3(Math.cos(a) * r, u * turns * pitch, Math.sin(a) * r));
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, wireR, 8, false), mat);
}
function mkTube(pts, r, mat, segs = 32, radSegs = 12) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segs, r, radSegs, false), mat);
}

export function buildCassetteStove() {
  const K = new Kit();
  const M = {
    enamel: new THREE.MeshPhysicalMaterial({ color: 0x2c3a4b, metalness: 0.25, roughness: 0.28, clearcoat: 0.72, clearcoatRoughness: 0.22 }),
    enamelLid: new THREE.MeshPhysicalMaterial({ color: 0x3b4d63, metalness: 0.22, roughness: 0.24, clearcoat: 0.65, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
    enamelTrim: new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.35, roughness: 0.38, clearcoat: 0.4 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xd6dce4, metalness: 0.88, roughness: 0.26 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.78, roughness: 0.36 }),
    trivet: new THREE.MeshPhysicalMaterial({ color: 0x181c22, metalness: 0.42, roughness: 0.42, clearcoat: 0.3 }),
    zinc: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.32 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd9a432, metalness: 0.9, roughness: 0.24 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xd97736, metalness: 0.86, roughness: 0.28, emissive: 0x000000, emissiveIntensity: 0 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x16181d, metalness: 0.05, roughness: 0.88 }),
    canRed: new THREE.MeshPhysicalMaterial({ color: 0xc82828, metalness: 0.45, roughness: 0.26, clearcoat: 0.55, side: THREE.DoubleSide }),
    canSilver: new THREE.MeshStandardMaterial({ color: 0xdde3ea, metalness: 0.9, roughness: 0.22, side: THREE.DoubleSide }),
    canGold: new THREE.MeshStandardMaterial({ color: 0xe5b84b, metalness: 0.82, roughness: 0.28 }),
    leverRed: new THREE.MeshPhysicalMaterial({ color: 0xea580c, metalness: 0.15, roughness: 0.32, clearcoat: 0.45 }),
    magnet: new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.65, roughness: 0.45 }),
    diaph: new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.08, roughness: 0.62, side: THREE.DoubleSide }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, metalness: 0.02, roughness: 0.2, clearcoat: 0.6 }),
    wire: new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.1, roughness: 0.55 }),
    knob: new THREE.MeshPhysicalMaterial({ color: 0x1e222a, metalness: 0.2, roughness: 0.35, clearcoat: 0.5 }),
    liquid: new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
    vapor: new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
    flameOut: new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.84, depthWrite: false, blending: THREE.AdditiveBlending }),
    flameIn: new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }),
    spark: new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.98, depthWrite: false, blending: THREE.AdditiveBlending }),
    overheatGlow: new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0, depthWrite: false }),
  };

  // ── 1. BODY: Enamelled Steel Case, Cutaway Front Window, Hinged Canister Cover, Rubber Feet & Screws ──
  const body = K.group("body");
  // Bottom steel pan
  addM(body, K, "body", box(0.54, 0.007, 0.38), M.enamelTrim, [0, 0.0195, 0]);
  // 4 rubber feet with steel washers
  for (const [fx, fz] of [[-0.235, -0.155], [0.235, -0.155], [-0.235, 0.155], [0.235, 0.155]]) {
    addM(body, K, "body", cyl(0.017, 0.016, 18, 0.02), M.rubber, [fx, 0.008, fz]);
    addM(body, K, "body", cyl(0.011, 0.003, 14), M.steel, [fx, 0.0165, fz]);
  }
  // Back wall (-Z), Left wall (-X), Right wall (+X)
  addM(body, K, "body", box(0.548, 0.098, 0.009), M.enamel, [0, 0.068, -0.19]);
  addM(body, K, "body", box(0.009, 0.098, 0.388), M.enamel, [-0.274, 0.068, 0]);
  addM(body, K, "body", box(0.009, 0.098, 0.388), M.enamel, [0.274, 0.068, 0]);
  // Side ventilation louver slots (left & right walls)
  for (let i = 0; i < 6; i++) {
    addM(body, K, "body", box(0.011, 0.006, 0.036), M.enamelTrim, [-0.274, 0.044 + i * 0.011, -0.02]);
    addM(body, K, "body", box(0.011, 0.006, 0.036), M.enamelTrim, [0.274, 0.044 + i * 0.011, -0.06]);
  }
  // Front wall (+Z): right control panel is solid; left half has a cutaway inspection window with a neat frame so venturi, nozzle & heat plate are visible!
  addM(body, K, "body", box(0.20, 0.098, 0.01), M.enamel, [0.175, 0.068, 0.19]); // right control panel
  addM(body, K, "body", box(0.186, 0.082, 0.004), M.enamelTrim, [0.175, 0.068, 0.195]); // dark control faceplate
  // Vertical slot in faceplate for lock lever
  addM(body, K, "body", box(0.014, 0.056, 0.008), M.rubber, [0.238, 0.068, 0.196]);
  // Left-front cutaway frame (top rail, bottom rail, corner post)
  addM(body, K, "body", box(0.35, 0.016, 0.01), M.enamel, [-0.10, 0.111, 0.19]);
  addM(body, K, "body", box(0.35, 0.014, 0.01), M.enamel, [-0.10, 0.025, 0.19]);
  addM(body, K, "body", box(0.022, 0.098, 0.01), M.enamel, [-0.264, 0.068, 0.19]);
  // Internal partition wall separating burner well from canister bay (with pass-through cutout for venturi & heat plate)
  addM(body, K, "body", box(0.006, 0.092, 0.12), M.steelDark, [0.082, 0.068, -0.125]);
  addM(body, K, "body", box(0.006, 0.036, 0.14), M.steelDark, [0.082, 0.096, 0.005]);
  addM(body, K, "body", box(0.006, 0.092, 0.08), M.steelDark, [0.082, 0.068, 0.145]);
  // Top perimeter bezel around burner deck
  addM(body, K, "body", box(0.365, 0.008, 0.016), M.enamel, [-0.095, 0.118, -0.186]);
  addM(body, K, "body", box(0.365, 0.008, 0.016), M.enamel, [-0.095, 0.118, 0.186]);
  addM(body, K, "body", box(0.016, 0.008, 0.388), M.enamel, [-0.27, 0.118, 0]);
  // Right front top deck over regulator
  addM(body, K, "body", box(0.194, 0.008, 0.102), M.enamel, [0.18, 0.118, 0.142]);
  // Hinged translucent cutaway canister cover along right edge (x = 0.274), tilted open ~36° so canister is clearly visible
  const lidPivot = new THREE.Group(); lidPivot.position.set(0.272, 0.121, -0.048); lidPivot.rotation.z = -0.62; body.add(lidPivot);
  addM(lidPivot, K, "body", box(0.184, 0.007, 0.275), M.enamelLid, [-0.092, 0.003, 0]);
  addM(lidPivot, K, "body", box(0.184, 0.012, 0.01), M.enamel, [-0.092, 0.004, -0.135]);
  addM(lidPivot, K, "body", box(0.184, 0.012, 0.01), M.enamel, [-0.092, 0.004, 0.135]);
  addM(lidPivot, K, "body", box(0.01, 0.012, 0.275), M.enamel, [-0.181, 0.004, 0]);
  // Twin stainless hinges on right edge
  for (const hz of [-0.12, 0.025]) {
    addM(body, K, "body", cyl(0.0055, 0.022, 12), M.steel, [0.273, 0.121, hz], [PI / 2, 0, 0]);
  }
  // Canister support rails on chassis floor
  for (const rx of [0.155, 0.215]) {
    addM(body, K, "body", box(0.008, 0.016, 0.22), M.steelDark, [rx, 0.029, -0.06]);
  }
  // Visible corner fasteners
  for (const [sx, sz] of [[-0.266, -0.184], [-0.266, 0.184], [0.092, 0.184], [0.264, 0.184]]) {
    addScrew(body, K, "body", [sx, 0.1225, sz]);
  }

  // ── 2. DRIP TRAY: Brushed Stainless Top Plate with Burner Well Cutout & Corner Screws ──
  const drip = K.group("dripTray");
  {
    const sh = new THREE.Shape();
    sh.moveTo(-0.26, -0.175); sh.lineTo(0.075, -0.175); sh.lineTo(0.075, 0.175); sh.lineTo(-0.26, 0.175); sh.closePath();
    const hole = new THREE.Path(); hole.absarc(-0.10, -0.01, 0.076, 0, TAU, true); sh.holes.push(hole);
    const geo = extrude(sh, 0.005, 0.0015); geo.rotateX(-PI / 2);
    addM(drip, K, "dripTray", geo, M.steel, [0, 0.119, 0]);
    // Recessed inner burner collar lip
    const lipGeo = new THREE.CylinderGeometry(0.078, 0.082, 0.016, 36, 1, true);
    addM(drip, K, "dripTray", lipGeo, M.steel, [-0.10, 0.113, -0.01]);
    // Raised outer spill rim
    addM(drip, K, "dripTray", box(0.335, 0.007, 0.008), M.steel, [-0.092, 0.124, -0.171]);
    addM(drip, K, "dripTray", box(0.335, 0.007, 0.008), M.steel, [-0.092, 0.124, 0.171]);
    addM(drip, K, "dripTray", box(0.008, 0.007, 0.342), M.steel, [-0.256, 0.124, 0]);
    addM(drip, K, "dripTray", box(0.008, 0.007, 0.342), M.steel, [0.071, 0.124, 0]);
    for (const [sx, sz] of [[-0.244, -0.158], [-0.244, 0.158], [0.058, -0.158], [0.058, 0.158]]) {
      addScrew(drip, K, "dripTray", [sx, 0.1255, sz], [0, 0, 0], 0.0038);
    }
  }

  // ── 3. POT SUPPORT TRIVET: Stamped Black Enamelled Ring + 4 Serrated Radial Arms ──
  const trivet = K.group("potSupport");
  {
    const cx = -0.10, cz = -0.01;
    // Outer stamped ring
    const rSh = new THREE.Shape(); rSh.absarc(0, 0, 0.112, 0, TAU, false);
    const rH = new THREE.Path(); rH.absarc(0, 0, 0.096, 0, TAU, true); rSh.holes.push(rH);
    const rGeo = extrude(rSh, 0.016, 0.0012); rGeo.rotateX(-PI / 2);
    addM(trivet, K, "potSupport", rGeo, M.trivet, [cx, 0.125, cz]);
    // 4 serrated radial pot-support arms at 45°, 135°, 225°, 315°
    const armSh = new THREE.Shape();
    armSh.moveTo(0.058, 0.008); armSh.lineTo(0.058, 0.044); armSh.lineTo(0.078, 0.046);
    armSh.lineTo(0.088, 0.042); armSh.lineTo(0.102, 0.047); armSh.lineTo(0.116, 0.043);
    armSh.lineTo(0.152, 0.047); armSh.lineTo(0.158, 0.036); armSh.lineTo(0.154, 0.0);
    armSh.lineTo(0.138, 0.0); armSh.lineTo(0.134, 0.014); armSh.lineTo(0.092, 0.014);
    armSh.lineTo(0.074, 0.008); armSh.closePath();
    const armGeo = extrude(armSh, 0.0055, 0.0008); armGeo.translate(0, 0, -0.00275);
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + PI / 4;
      addM(trivet, K, "potSupport", armGeo, M.trivet, [cx, 0.125, cz], [0, a, 0]);
    }
  }

  // ── 4. BUTANE CASSETTE CANISTER (cutaway showing liquid butane, vapor space, upward pickup tube & alignment notch UP) ──
  const canister = K.group("canister");
  const canMove = new THREE.Group(); canister.add(canMove);
  {
    const cx = 0.185, cy = 0.068, R = 0.033;
    // Main steel body (cut away front-upper 110° arc so liquid/vapor & pickup tube are visible)
    const bodyCyl = new THREE.CylinderGeometry(R, R, 0.195, 32, 1, true, 0.55, TAU - 1.45);
    bodyCyl.rotateX(PI / 2);
    addM(canMove, K, "canister", bodyCyl, M.canRed, [cx, cy, -0.065]);
    // White/gold band stripe
    const bandCyl = new THREE.CylinderGeometry(R + 0.0006, R + 0.0006, 0.036, 32, 1, true, 0.55, TAU - 1.45);
    bandCyl.rotateX(PI / 2);
    addM(canMove, K, "canister", bandCyl, M.canGold, [cx, cy, -0.03]);
    // Rear concave base cap (-Z)
    addM(canMove, K, "canister", cyl(R, 0.006, 28), M.canSilver, [cx, cy, -0.163], [PI / 2, 0, 0]);
    // Front domed shoulder (+Z)
    const dome = new THREE.SphereGeometry(R, 28, 14, 0, TAU, 0, PI * 0.45);
    dome.rotateX(PI / 2); dome.scale(1, 1, 0.55);
    addM(canMove, K, "canister", dome, M.canSilver, [cx, cy, 0.032]);
    // Crimped collar flange with UPWARD alignment notch (at 12 o'clock / +Y!)
    const colSh = new THREE.Shape();
    const notchHalf = 0.24; // radians around +Y (PI/2)
    colSh.absarc(0, 0, 0.025, PI / 2 + notchHalf, TAU + PI / 2 - notchHalf, false);
    colSh.lineTo(Math.cos(PI / 2 - notchHalf) * 0.015, Math.sin(PI / 2 - notchHalf) * 0.015);
    colSh.absarc(0, 0, 0.015, PI / 2 - notchHalf, PI / 2 + notchHalf, false);
    colSh.closePath();
    const colGeo = extrude(colSh, 0.005, 0.0006);
    addM(canMove, K, "canister", colGeo, M.canSilver, [cx, cy, 0.049]);
    // Highlight marker arrow on collar showing Notch Up
    addM(canMove, K, "canister", box(0.005, 0.006, 0.007), M.leverRed, [cx, cy + 0.024, 0.052]);
    // Central spring-loaded brass valve stem (+Z)
    addM(canMove, K, "canister", cyl(0.0042, 0.022, 14), M.brass, [cx, cy, 0.062], [PI / 2, 0, 0]);
    // Internal liquid butane (lower half) + vapor tint (upper half) + upward-curved vapor pickup tube!
    const liqGeo = new THREE.CylinderGeometry(R - 0.002, R - 0.002, 0.184, 24, 1, false, PI * 0.52, PI * 0.96);
    liqGeo.rotateX(PI / 2);
    const liqMesh = new THREE.Mesh(liqGeo, M.liquid); liqMesh.position.set(cx, cy, -0.065); liqMesh.raycast = () => {}; canMove.add(liqMesh);
    const liqTop = new THREE.Mesh(box((R - 0.002) * 1.94, 0.002, 0.184), M.liquid); liqTop.position.set(cx, cy - 0.002, -0.065); liqTop.raycast = () => {}; canMove.add(liqTop);
    // Internal bent vapor pickup tube pointing UP into the gas space
    const pickup = mkTube([[cx, cy, 0.046], [cx, cy + 0.004, 0.015], [cx, cy + 0.022, -0.025], [cx, cy + 0.024, -0.06]], 0.0032, M.brass, 18, 10);
    own(K, "canister", pickup, canMove);
    // Overheat warning halo on canister (visible in Step 6)
    const heatHalo = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.003, R + 0.003, 0.19, 24, 1, true), M.overheatGlow);
    heatHalo.rotation.x = PI / 2; heatHalo.position.set(cx, cy, -0.065); heatHalo.raycast = () => {}; canMove.add(heatHalo);
    canMove.userData.heatHalo = heatHalo;
  }

  // ── 5. LOCK LEVER & MAGNET HOLDER ──
  const lockLever = K.group("lockLever");
  // Magnet holder ring mounted on the -Z face of the regulator (stays fixed with regulator)
  {
    const cx = 0.185, cy = 0.068, mz = 0.072;
    const mSh = new THREE.Shape(); mSh.absarc(0, 0, 0.026, 0, TAU, false);
    const mH = new THREE.Path(); mH.absarc(0, 0, 0.012, 0, TAU, true); mSh.holes.push(mH);
    addM(lockLever, K, "lockLever", extrude(mSh, 0.011, 0.001), M.magnet, [cx, cy, mz]);
    // Steel pole shoes + upper locating key tab that fits into the canister's 12-o'clock notch!
    addM(lockLever, K, "lockLever", box(0.006, 0.012, 0.016), M.steel, [cx, cy + 0.02, mz - 0.004]);
    addM(lockLever, K, "lockLever", box(0.056, 0.006, 0.012), M.steelDark, [cx, cy - 0.025, mz + 0.005]);
  }
  // Moving lever & push linkage
  const leverArm = new THREE.Group(); leverArm.position.set(0.238, 0.088, 0.155); lockLever.add(leverArm);
  {
    // Pivot shaft
    addM(leverArm, K, "lockLever", cyl(0.0045, 0.024, 12), M.steel, [0, 0, 0], [0, 0, PI / 2]);
    // Front lever bar extending out through the faceplate slot
    addM(leverArm, K, "lockLever", box(0.008, 0.012, 0.066), M.steel, [0, 0, 0.032]);
    // Ergonomic orange/red thumb tab outside the front panel
    addM(leverArm, K, "lockLever", box(0.022, 0.016, 0.018), M.leverRed, [0, 0, 0.066]);
    // Internal linkage rod reaching back to push the canister collar forward
    addM(leverArm, K, "lockLever", box(0.007, 0.009, 0.11), M.steelDark, [-0.012, -0.02, -0.055]);
    addM(leverArm, K, "lockLever", box(0.038, 0.014, 0.008), M.steel, [-0.032, -0.02, -0.108]);
  }

  // ── 6. PRESSURE REGULATOR & CONTROL KNOB ──
  const regulator = K.group("regulator");
  {
    const rx = 0.185, ry = 0.068, rz = 0.115;
    // Die-cast zinc-aluminum regulator block
    addM(regulator, K, "regulator", box(0.068, 0.054, 0.062), M.zinc, [rx, ry, rz]);
    // Mounting flange & screws bolted to chassis floor
    addM(regulator, K, "regulator", box(0.084, 0.008, 0.048), M.steelDark, [rx, 0.027, rz]);
    addScrew(regulator, K, "regulator", [rx - 0.034, 0.032, rz]);
    addScrew(regulator, K, "regulator", [rx + 0.034, 0.032, rz]);
    // Brass canister inlet port + black rubber O-ring seal facing -Z
    addM(regulator, K, "regulator", cyl(0.0095, 0.016, 18), M.brass, [rx, ry, 0.078], [PI / 2, 0, 0]);
    const oring = new THREE.Mesh(new THREE.TorusGeometry(0.0065, 0.0022, 10, 22), M.rubber);
    oring.position.set(rx, ry, 0.071); own(K, "regulator", oring, regulator);
    // Front metering valve stem extending through front panel
    addM(regulator, K, "regulator", cyl(0.007, 0.056, 16), M.brass, [rx - 0.01, ry, 0.172], [PI / 2, 0, 0]);
    // Bezel ring around knob on front panel
    addM(regulator, K, "regulator", cyl(0.029, 0.005, 28), M.steel, [rx - 0.01, ry, 0.198], [PI / 2, 0, 0]);
  }
  // Rotating fluted control knob
  const knobGrp = new THREE.Group(); knobGrp.position.set(0.175, 0.068, 0.214); regulator.add(knobGrp);
  {
    addM(knobGrp, K, "regulator", cyl(0.024, 0.022, 24, 0.026), M.knob, [0, 0, 0], [PI / 2, 0, 0]);
    addM(knobGrp, K, "regulator", box(0.011, 0.044, 0.018), M.knob, [0, 0, 0.008]);
    // Bright white/red pointer bar (points straight UP at OFF, rotates CCW toward ON/IGNITE)
    addM(knobGrp, K, "regulator", box(0.004, 0.02, 0.004), M.leverRed, [0, 0.011, 0.018]);
    addM(knobGrp, K, "regulator", cyl(0.009, 0.004, 16), M.steel, [0, 0, 0.016], [PI / 2, 0, 0]);
  }

  // ── 7. PRESSURE-SENSING SAFETY DEVICE (cutaway diaphragm chamber, spring, piston & eject latch) ──
  const safety = K.group("safetyDevice");
  let diaphMesh, springMesh, ejectRod;
  {
    const sx = 0.138, sy = 0.088, sz = 0.108;
    // Die-cast cylindrical safety housing mounted on top-left of regulator (cut open on front face so diaphragm & spring are visible)
    const hCyl = new THREE.CylinderGeometry(0.024, 0.024, 0.026, 24, 1, true, PI * 0.35, TAU - PI * 0.7);
    hCyl.rotateZ(PI / 2);
    addM(safety, K, "safetyDevice", hCyl, M.steelDark, [sx, sy, sz]);
    addM(safety, K, "safetyDevice", cyl(0.024, 0.004, 24), M.zinc, [sx + 0.013, sy, sz], [0, 0, PI / 2]);
    // Flexible red elastomer diaphragm disc
    diaphMesh = addM(safety, K, "safetyDevice", new THREE.SphereGeometry(0.021, 20, 12, 0, TAU, 0, PI * 0.5), M.diaph, [sx + 0.006, sy, sz], [0, 0, PI / 2]);
    diaphMesh.scale.set(1, 0.25, 1);
    // Calibrated steel coil spring pressing against diaphragm
    springMesh = own(K, "safetyDevice", mkCoil(0.011, 0.0038, 5, 0.0014, M.steel), safety);
    springMesh.rotation.z = PI / 2; springMesh.position.set(sx + 0.005, sy, sz);
    // Brass pressure piston & pivoted eject trigger linkage reaching back to push the canister collar
    ejectRod = new THREE.Group(); ejectRod.position.set(sx - 0.012, sy, sz); safety.add(ejectRod);
    addM(ejectRod, K, "safetyDevice", cyl(0.0042, 0.024, 12), M.brass, [0.006, 0, 0], [0, 0, PI / 2]);
    addM(ejectRod, K, "safetyDevice", box(0.007, 0.009, 0.052), M.leverRed, [0, -0.012, -0.022]);
    addM(ejectRod, K, "safetyDevice", box(0.036, 0.01, 0.008), M.leverRed, [0.018, -0.018, -0.044]);
  }

  // ── 8. PIEZO IGNITER, HIGH-VOLTAGE WIRE, CERAMIC ELECTRODE & SPARK ARC ──
  const piezo = K.group("piezoIgniter");
  let sparkMesh;
  {
    // Piezo striker housing linked to control knob cam
    addM(piezo, K, "piezoIgniter", box(0.022, 0.032, 0.028), M.ceramic, [0.136, 0.054, 0.162]);
    addM(piezo, K, "piezoIgniter", box(0.028, 0.008, 0.01), M.steel, [0.155, 0.056, 0.168]); // cam linkage to knob shaft
    addM(piezo, K, "piezoIgniter", cyl(0.005, 0.014, 12), M.brass, [0.136, 0.034, 0.162]);
    // Insulated high-voltage lead wire routed neatly from piezo block to burner electrode
    const wireMesh = mkTube([
      [0.126, 0.052, 0.155],
      [0.072, 0.044, 0.145],
      [0.015, 0.044, 0.095],
      [-0.022, 0.072, 0.042],
      [-0.026, 0.105, 0.018],
    ], 0.0024, M.wire, 28, 8);
    own(K, "piezoIgniter", wireMesh, piezo);
    // White ribbed ceramic insulator sleeve + mounting bracket beside burner head
    addM(piezo, K, "piezoIgniter", cyl(0.0062, 0.034, 14), M.ceramic, [-0.026, 0.121, 0.015]);
    addM(piezo, K, "piezoIgniter", box(0.014, 0.005, 0.014), M.steelDark, [-0.026, 0.108, 0.015]);
    // Bent stainless steel spark electrode tip aimed at burner flame ports
    const tip = mkTube([[-0.026, 0.136, 0.015], [-0.028, 0.146, 0.012], [-0.035, 0.146, 0.006]], 0.0014, M.steel, 12, 8);
    own(K, "piezoIgniter", tip, piezo);
    // Animated jagged electric spark arc (Step 3)
    const sPts = [[-0.035, 0.146, 0.006], [-0.039, 0.149, 0.004], [-0.042, 0.144, 0.002], [-0.047, 0.146, 0.0]];
    sparkMesh = mkTube(sPts, 0.0022, M.spark, 12, 6); sparkMesh.raycast = () => {}; piezo.add(sparkMesh);
  }

  // ── 9. BRASS GAS NOZZLE ──
  const nozzle = K.group("nozzle");
  {
    const nx = 0.136, ny = 0.068, nz = 0.092;
    // Outlet boss on regulator left face
    addM(nozzle, K, "nozzle", cyl(0.0095, 0.016, 14), M.brass, [nx + 0.008, ny, nz], [0, 0, PI / 2]);
    // Hexagonal brass jet nut
    addM(nozzle, K, "nozzle", cyl(0.0085, 0.014, 6), M.brass, [nx - 0.004, ny, nz], [0, 0, PI / 2]);
    // Tapered jet tip with visible dark micro-orifice pointing -X into venturi mouth
    addM(nozzle, K, "nozzle", cyl(0.0032, 0.014, 14, 0.0065), M.brass, [nx - 0.016, ny, nz], [0, 0, PI / 2]);
    addM(nozzle, K, "nozzle", cyl(0.0016, 0.002, 10), M.rubber, [nx - 0.0235, ny, nz], [0, 0, PI / 2]);
  }

  // ── 10. VENTURI MIXING TUBE & PRIMARY-AIR INLET ──
  const venturi = K.group("venturi");
  {
    // Intake bell + twin primary-air windows right in front of the brass nozzle
    const bell = new THREE.CylinderGeometry(0.0155, 0.012, 0.036, 20, 1, true);
    bell.rotateZ(PI / 2);
    addM(venturi, K, "venturi", bell, M.steel, [0.092, 0.068, 0.092]);
    // Dark air-intake window cutouts & slotted air-shutter ring
    addM(venturi, K, "venturi", box(0.022, 0.012, 0.033), M.enamelTrim, [0.096, 0.068, 0.092]);
    addM(venturi, K, "venturi", cyl(0.0168, 0.014, 20), M.steelDark, [0.084, 0.068, 0.092], [0, 0, PI / 2]);
    // Smooth tapered venturi mixing tube curving from intake to burner center underside
    const vTube = mkTube([
      [0.08, 0.068, 0.092],
      [0.032, 0.068, 0.082],
      [-0.025, 0.068, 0.045],
      [-0.078, 0.072, 0.008],
      [-0.10, 0.094, -0.01],
      [-0.10, 0.118, -0.01],
    ], 0.0135, M.zinc, 36, 16);
    own(K, "venturi", vTube, venturi);
    // Support bracket clamping venturi tube to chassis floor
    addM(venturi, K, "venturi", box(0.016, 0.048, 0.022), M.steelDark, [0.018, 0.044, 0.076]);
    addScrew(venturi, K, "venturi", [0.018, 0.024, 0.084], [PI / 2, 0, 0], 0.0036);
  }

  // ── 11. ROUND BURNER HEAD, 28 RADIAL FLAME PORTS & ANIMATED BLUE FLAME RING ──
  const burner = K.group("burnerHead");
  const NF = 28;
  const flO = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 10), M.flameOut, NF);
  const flI = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 10), M.flameIn, NF);
  flO.raycast = flI.raycast = () => {}; flO.renderOrder = 10; flI.renderOrder = 11;
  burner.add(flO, flI);
  {
    const bx = -0.10, bz = -0.01;
    // Lower aluminum mixing plenum + mounting flange
    addM(burner, K, "burnerHead", cyl(0.042, 0.024, 28, 0.024), M.zinc, [bx, 0.112, bz]);
    // Main slotted burner crown
    addM(burner, K, "burnerHead", cyl(0.062, 0.022, 36, 0.056), M.steel, [bx, 0.132, bz]);
    // Machined dark-bronze/cast top burner cap
    addM(burner, K, "burnerHead", cyl(0.064, 0.007, 36, 0.066), M.trivet, [bx, 0.146, bz]);
    addM(burner, K, "burnerHead", cyl(0.028, 0.004, 24), M.brass, [bx, 0.1505, bz]);
    // 28 individual radial flame port slots around the crown
    for (let i = 0; i < NF; i++) {
      const a = (i / NF) * TAU;
      addM(burner, K, "burnerHead", box(0.0032, 0.011, 0.006), M.rubber,
        [bx + Math.cos(a) * 0.061, 0.135, bz + Math.sin(a) * 0.061], [0, -a, 0]);
    }
  }

  // ── 12. HEAT-FEEDBACK PLATE (thin thermal-conduction strip from burner base to butane canister) ──
  const heatPlate = K.group("heatPlate");
  {
    // Bolted collector tab directly under the burner crown
    addM(heatPlate, K, "heatPlate", cyl(0.024, 0.004, 20), M.copper, [-0.058, 0.104, -0.01]);
    addScrew(heatPlate, K, "heatPlate", [-0.058, 0.107, -0.01], [0, 0, 0], 0.0036);
    // Horizontal conduction strap running from burner underside through partition to canister bay
    const strap = mkTube([
      [-0.058, 0.103, -0.01],
      [0.015, 0.095, -0.025],
      [0.088, 0.084, -0.042],
      [0.138, 0.072, -0.048],
    ], 0.0052, M.copper, 24, 8);
    strap.scale.set(1, 0.45, 1.35);
    own(K, "heatPlate", strap, heatPlate);
    // Contoured curved thermal saddle hugging the left flank of the butane canister
    const saddleGeo = new THREE.CylinderGeometry(0.0365, 0.0365, 0.088, 20, 1, true, PI * 0.65, PI * 0.62);
    saddleGeo.rotateX(PI / 2);
    addM(heatPlate, K, "heatPlate", saddleGeo, M.copper, [0.185, 0.068, -0.048]);
  }

  // ── ANIMATED FLOW ARROWS (Gas, Primary Air, Air-Gas Mix, Heat Feedback) ──
  const S0 = { cur: stoveState(0) }, on = (k) => () => S0.cur[k];
  // Butane gas flow: canister -> regulator -> brass nozzle
  K.flow({ pts: [[0.185, 0.084, -0.04], [0.185, 0.084, 0.02], [0.185, 0.072, 0.075], [0.145, 0.068, 0.092], [0.112, 0.068, 0.092]], c0: 0xfacc15, c1: 0x38bdf8, n: 8, speed: 0.12, size: 0.012, parent: K.root, active: on("gasFlow") });
  // Primary air drawn into venturi side windows
  K.flow({ pts: [[0.096, 0.102, 0.145], [0.096, 0.076, 0.112], [0.094, 0.068, 0.092]], c0: 0x38bdf8, n: 5, speed: 0.09, size: 0.011, parent: K.root, active: on("airMix") });
  // Mixed air+gas flowing through venturi up to burner head
  K.flow({ pts: [[0.08, 0.068, 0.092], [0.028, 0.068, 0.08], [-0.032, 0.068, 0.042], [-0.082, 0.076, 0.006], [-0.10, 0.115, -0.01]], c0: 0x22d3ee, c1: 0x3b82f6, n: 9, speed: 0.14, size: 0.013, parent: K.root, active: on("airMix") });
  // Heat conduction along heat-feedback plate from burner back to canister
  K.flow({ pts: [[-0.055, 0.112, -0.01], [0.015, 0.102, -0.025], [0.088, 0.092, -0.042], [0.146, 0.082, -0.048]], c0: 0xf97316, c1: 0xfbbf24, n: 6, speed: 0.07, size: 0.012, parent: K.root, active: on("heatBack") });

  // ── 3D STEP LABELS (auto-sized, non-clipping) ──
  const COL = ["#38bdf8", "#fb923c", "#60a5fa", "#2dd4bf", "#fbbf24", "#f87171"];
  const lb = [
    "1 · INSERT CANISTER — NOTCH FACING UP",
    "2 · PRESS LEVER — MAGNET LOCKS CANISTER",
    "3 · TURN KNOB — VALVE OPENS & PIEZO SPARKS",
    "4 · NOZZLE JETS GAS, VENTURI MIXES AIR",
    "5 · BLUE FLAME & HEAT-FEEDBACK PLATE",
    "6 · OVERHEAT SAFETY EJECTS CANISTER",
  ].map((s, i) => mkLabel39(K.root, s, COL[i], 0, 0.255, 0, 0.16));

  const hud = makeStoveHud();

  // Generous full-stove framing for all 6 stepCams so desktop NEVER crops the top under #mechbar
  const CAMS = [
    [[0.04, 0.085, 0.0], 0.34, [0.42, 0.62, 1.0]],   // Step 1: canister notch up
    [[0.06, 0.085, 0.02], 0.34, [0.48, 0.58, 1.0]],  // Step 2: lock lever & magnet
    [[0.01, 0.095, 0.02], 0.35, [0.24, 0.60, 1.0]],  // Step 3: knob + piezo spark at burner
    [[0.00, 0.090, 0.02], 0.35, [0.18, 0.56, 1.0]],  // Step 4: nozzle + venturi mix
    [[0.00, 0.095, 0.00], 0.36, [0.28, 0.62, 1.0]],  // Step 5: blue flame + heat-feedback plate
    [[0.04, 0.090, 0.00], 0.36, [0.40, 0.60, 1.0]],  // Step 6: safety diaphragm & eject
  ];

  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
  const setFlame = (inst, i, x, y, z, rx, ry, tilt, yaw) => {
    _e.set(0, yaw, tilt, "YXZ"); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(rx, Math.max(1e-4, ry), rx);
    _m.compose(_p, _q, _s); inst.setMatrixAt(i, _m);
  };

  return {
    K, deskLift: 0.055, deskZoom: 1.24, closeup: "burnerHead", closeDir: [0.4, 0.7, 1.2], steps: STOVE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      body: [0, -0.09, 0],
      dripTray: [-0.03, 0.095, -0.02],
      potSupport: [-0.04, 0.165, -0.02],
      burnerHead: [-0.08, 0.055, -0.03],
      venturi: [-0.05, 0.02, 0.11],
      nozzle: [0.01, 0.065, 0.145],
      piezoIgniter: [-0.03, 0.055, 0.15],
      regulator: [0.075, 0.015, 0.12],
      safetyDevice: [0.045, 0.125, 0.075],
      lockLever: [0.135, 0.03, 0.07],
      canister: [0.145, 0.065, -0.085],
      heatPlate: [0.02, 0.115, -0.115],
    },
    animate(t) {
      const p = ((t % STOVE_T) + STOVE_T) % STOVE_T;
      const S = stoveState(p); S0.cur = S;

      // Step 1: canister lowers/slides into bay; Step 2: seats +Z into magnet; Step 6: ejects -Z!
      const dropY = (1 - S.insert) * 0.055;
      const slideZ = (1 - S.insert) * -0.045 + S.seated * 0.016 - S.eject * 0.032;
      canMove.position.set(0, dropY, slideZ);

      // Overheat warning glow on canister in Step 6
      M.overheatGlow.opacity = S.overheat * (0.28 + 0.12 * Math.sin(t * 14));

      // Lock lever pivots downward when pressed, pops back up on eject
      leverArm.rotation.x = S.lever * 0.42;

      // Control knob rotates counter-clockwise (+Z rotation) up to ~125° at IGNITE
      knobGrp.rotation.z = S.knob * 2.15;

      // Piezo spark flash at burner electrode in Step 3
      sparkMesh.visible = S.spark > 0.12;
      if (sparkMesh.visible) {
        const sc = 0.8 + 0.45 * Math.sin(t * 55);
        sparkMesh.scale.set(sc, sc, sc);
      }

      // Blue flame ring around the 28 burner ports
      const bx = -0.10, bz = -0.01;
      flO.visible = flI.visible = S.flame > 0.02;
      if (flO.visible) {
        for (let i = 0; i < NF; i++) {
          const a = (i / NF) * TAU;
          const flick = S.flame * (0.85 + 0.15 * Math.sin(t * 21 + i * 2.3) * Math.sin(t * 13 + i));
          const cx = bx + Math.cos(a) * 0.068, cz = bz + Math.sin(a) * 0.068;
          setFlame(flO, i, cx, 0.144, cz, 0.0052 * Math.min(1, S.flame * 1.4), 0.028 * flick, -0.58, -a);
          setFlame(flI, i, bx + Math.cos(a) * 0.065, 0.142, bz + Math.sin(a) * 0.065, 0.0028 * Math.min(1, S.flame * 1.4), 0.015 * flick, -0.58, -a);
        }
        flO.instanceMatrix.needsUpdate = flI.instanceMatrix.needsUpdate = true;
      }

      // Heat-feedback plate warm amber glow in Step 5
      M.copper.emissive.setHex(0xea580c);
      M.copper.emissiveIntensity = S.heatBack * 0.72 + S.overheat * 0.55;

      // Safety diaphragm bulges, spring compresses, eject linkage pushes canister in Step 6
      diaphMesh.scale.set(1, 0.25 + S.diaph * 0.65, 1);
      springMesh.scale.set(1, 1 - S.diaph * 0.35, 1);
      ejectRod.position.x = 0.126 - S.diaph * 0.008;
      ejectRod.position.z = 0.108 - S.eject * 0.018;

      // Keep 3D step label above potSupport even in exploded view
      lb.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.255 + trivet.position.y; });
      fadeLb39(lb, S.ph);
      fitLabels39(lb, S.ph);
      hud.draw(p);
    },
  };
}
