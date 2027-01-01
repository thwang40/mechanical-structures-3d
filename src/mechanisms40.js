// v82: Transportation — rear-loader refuse compactor truck (垃圾車)
import * as THREE from "three";
import { Kit, cyl, box, extrude, TAU } from "./mechanisms.js";
import { TRUCK_T, TRUCK_STEPS, truckState, makeTruckHud } from "./medviz.js";

// ── v82: auto-sized, non-clipping 3D step labels ──
const LABEL_CAM = { cam: null };
function mkLabel40(parent, text, color, x, y, z, w = 0.24) {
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
const fadeLb40 = (arr, ph) => arr.forEach((l, i) => {
  if (i === ph) l.material.opacity += (1 - l.material.opacity) * 0.18;
  else l.material.opacity = 0;
});
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function fitLabels40(arr, ph) {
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
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V3(0, 1, 0);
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
const mkTube = (pts, r, mat, segs = 24, rad = 8) =>
  new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), segs, r, rad, false), mat);

// Aim a cylinder (unit length along +Y, centered at 0) from point A to point B
const _d = new THREE.Vector3(), _mid = new THREE.Vector3();
function placeSpan(mesh, a, b, fixedLen = null) {
  _d.subVectors(b, a);
  const len = _d.length();
  if (len < 1e-5) return;
  const dir = _d.clone().divideScalar(len);
  const L = fixedLen ?? len;
  mesh.position.copy(a).addScaledVector(dir, L * 0.5);
  mesh.scale.y = L;
  mesh.quaternion.setFromUnitVectors(UP, dir);
}

export function buildGarbageTruck() {
  const K = new Kit();
  const M = {
    chassis: new THREE.MeshStandardMaterial({ color: 0x262e3a, metalness: 0.72, roughness: 0.42 }),
    cabYel: new THREE.MeshPhysicalMaterial({ color: 0xeab308, metalness: 0.22, roughness: 0.28, clearcoat: 0.65 }),
    bodyWht: new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.25, roughness: 0.34, clearcoat: 0.45, side: THREE.DoubleSide }),
    bodyRib: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.38, roughness: 0.42 }),
    tgYel: new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, metalness: 0.24, roughness: 0.32, clearcoat: 0.55, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.15, roughness: 0.12, transparent: true, opacity: 0.72, clearcoat: 0.9 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x17191e, metalness: 0.05, roughness: 0.88 }),
    rim: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.26 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.82, roughness: 0.34 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.14 }),
    hydBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.62, roughness: 0.3 }),
    hydRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.52, roughness: 0.34 }),
    sweepOrg: new THREE.MeshStandardMaterial({ color: 0xea580c, metalness: 0.55, roughness: 0.36 }),
    ejectOrg: new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.52, roughness: 0.38 }),
    binGrn: new THREE.MeshPhysicalMaterial({ color: 0x16a34a, metalness: 0.12, roughness: 0.42, clearcoat: 0.3 }),
    amber: new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.7, roughness: 0.2 }),
    tailRed: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.65, roughness: 0.25 }),
    headWht: new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.6, roughness: 0.2 }),
    hose: new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.15, roughness: 0.75 }),
    waste1: new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 }),
    waste2: new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.88 }),
    waste3: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 }),
    waste4: new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.78 }),
  };

  // Shared hinge pivot coordinates for top-hinged tailgate
  const HINGE = [0.175, 0.302, 0];

  // ── 1. CHASSIS FRAME & AXLES ──
  const chassis = K.group("chassis");
  {
    // Twin C-channel steel longitudinal frame rails
    for (const z of [-0.052, 0.052]) {
      addM(chassis, K, "chassis", box(0.62, 0.022, 0.014), M.chassis, [-0.05, 0.094, z]);
    }
    // 5 welded steel crossmembers
    for (const x of [-0.34, -0.18, -0.02, 0.135, 0.245]) {
      addM(chassis, K, "chassis", box(0.016, 0.018, 0.118), M.chassis, [x, 0.094, 0]);
    }
    // Front steel bumper + tow hooks
    addM(chassis, K, "chassis", box(0.022, 0.032, 0.22), M.chassis, [-0.365, 0.096, 0]);
    // Front steer axle + leaf springs
    addM(chassis, K, "chassis", cyl(0.011, 0.205, 14), M.chassis, [-0.255, 0.056, 0], [PI / 2, 0, 0]);
    for (const z of [-0.052, 0.052]) {
      addM(chassis, K, "chassis", box(0.095, 0.012, 0.016), M.steel, [-0.255, 0.072, z]);
    }
    // Rear heavy drive axle + differential pumpkin + leaf springs
    addM(chassis, K, "chassis", cyl(0.015, 0.195, 16), M.chassis, [0.135, 0.056, 0], [PI / 2, 0, 0]);
    addM(chassis, K, "chassis", new THREE.SphereGeometry(0.028, 16, 12), M.chassis, [0.135, 0.056, 0]);
    for (const z of [-0.052, 0.052]) {
      addM(chassis, K, "chassis", box(0.115, 0.016, 0.018), M.steel, [0.135, 0.074, z]);
    }
    // Driveshaft from cab transmission to rear differential
    addM(chassis, K, "chassis", cyl(0.0085, 0.34, 12), M.steel, [-0.04, 0.068, 0], [0, 0, PI / 2]);
    // Diesel fuel tank on far (-Z) frame rail
    addM(chassis, K, "chassis", box(0.11, 0.044, 0.042), M.steel, [-0.075, 0.082, -0.084]);
  }

  // ── 2. DRIVER CAB ──
  const cab = K.group("cab");
  {
    // Main forward-control cab shell
    addM(cab, K, "cab", box(0.185, 0.172, 0.205), M.cabYel, [-0.262, 0.194, 0]);
    // Roof cap & visor
    addM(cab, K, "cab", box(0.172, 0.016, 0.196), M.bodyWht, [-0.258, 0.286, 0]);
    addM(cab, K, "cab", box(0.026, 0.014, 0.198), M.chassis, [-0.355, 0.274, 0], [0, 0, 0.25]);
    // Panoramic front windshield + side windows
    addM(cab, K, "cab", box(0.008, 0.074, 0.182), M.glass, [-0.356, 0.228, 0]);
    for (const z of [-0.104, 0.104]) {
      addM(cab, K, "cab", box(0.115, 0.068, 0.006), M.glass, [-0.282, 0.226, z]);
      // Side mirror on tubular bracket
      addM(cab, K, "cab", box(0.008, 0.042, 0.018), M.chassis, [-0.345, 0.222, z * 1.18]);
      addM(cab, K, "cab", cyl(0.003, 0.026, 8), M.chrome, [-0.335, 0.242, z * 1.09], [PI / 2, 0, 0]);
      // Boarding step
      addM(cab, K, "cab", box(0.042, 0.006, 0.024), M.steel, [-0.26, 0.115, z * 1.05]);
    }
    // Front grille slats & headlights
    addM(cab, K, "cab", box(0.008, 0.048, 0.145), M.chassis, [-0.356, 0.148, 0]);
    for (let i = 0; i < 3; i++) {
      addM(cab, K, "cab", box(0.01, 0.006, 0.132), M.chrome, [-0.358, 0.134 + i * 0.014, 0]);
    }
    for (const z of [-0.076, 0.076]) {
      addM(cab, K, "cab", box(0.01, 0.022, 0.032), M.headWht, [-0.357, 0.148, z]);
    }
    // Vertical exhaust stack behind cab + amber warning lightbar on roof
    addM(cab, K, "cab", cyl(0.0085, 0.205, 12), M.chrome, [-0.162, 0.215, -0.088]);
    addM(cab, K, "cab", box(0.024, 0.016, 0.125), M.amber, [-0.255, 0.302, 0]);
  }

  // ── 3. HEAVY-DUTY WHEELS & DUAL REAR TIRES ──
  const wheels = K.group("wheels");
  const mkWheel = (x, z, w = 0.032) => {
    const g = new THREE.Group(); g.position.set(x, 0.056, z); wheels.add(g);
    addM(g, K, "wheels", cyl(0.056, w, 24), M.tire, [0, 0, 0], [PI / 2, 0, 0]);
    addM(g, K, "wheels", cyl(0.031, w + 0.003, 18), M.rim, [0, 0, 0], [PI / 2, 0, 0]);
    addM(g, K, "wheels", cyl(0.014, w + 0.007, 14), M.chassis, [0, 0, 0], [PI / 2, 0, 0]);
    // 6 lug bolts on outer face
    const sgn = z > 0 ? 1 : -1;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      addM(g, K, "wheels", cyl(0.003, 0.004, 8), M.chrome, [Math.cos(a) * 0.021, Math.sin(a) * 0.021, sgn * (w * 0.5 + 0.002)], [PI / 2, 0, 0]);
    }
  };
  mkWheel(-0.255, -0.102, 0.032);
  mkWheel(-0.255, 0.102, 0.032);
  mkWheel(0.135, -0.080, 0.028);
  mkWheel(0.135, -0.114, 0.028);
  mkWheel(0.135, 0.080, 0.028);
  mkWheel(0.135, 0.114, 0.028);

  // ── 4. REFUSE COMPACTOR BODY (with near +Z cutaway window to show ejector & waste layers) ──
  const refuseBody = K.group("refuseBody");
  {
    // Subframe sill rails resting on chassis
    for (const z of [-0.052, 0.052]) {
      addM(refuseBody, K, "refuseBody", box(0.325, 0.012, 0.018), M.chassis, [0.015, 0.111, z]);
    }
    // Reinforced floor, front bulkhead, roof, far (-Z) wall
    addM(refuseBody, K, "refuseBody", box(0.325, 0.012, 0.224), M.bodyWht, [0.015, 0.122, 0]);
    addM(refuseBody, K, "refuseBody", box(0.014, 0.192, 0.224), M.bodyWht, [-0.145, 0.214, 0]);
    addM(refuseBody, K, "refuseBody", box(0.325, 0.012, 0.224), M.bodyWht, [0.015, 0.304, 0]);
    addM(refuseBody, K, "refuseBody", box(0.325, 0.192, 0.012), M.bodyWht, [0.015, 0.214, -0.108]);
    // Near (+Z) wall framed cutaway: bottom rail, top header rail, front & rear corner posts
    addM(refuseBody, K, "refuseBody", box(0.325, 0.024, 0.012), M.bodyWht, [0.015, 0.13, 0.108]);
    addM(refuseBody, K, "refuseBody", box(0.325, 0.022, 0.012), M.bodyWht, [0.015, 0.296, 0.108]);
    addM(refuseBody, K, "refuseBody", box(0.026, 0.192, 0.012), M.bodyWht, [-0.136, 0.214, 0.108]);
    addM(refuseBody, K, "refuseBody", box(0.026, 0.192, 0.012), M.bodyWht, [0.165, 0.214, 0.108]);
    // Exterior structural stiffening ribs along roof & far wall
    for (const rx of [-0.10, -0.02, 0.06, 0.13]) {
      addM(refuseBody, K, "refuseBody", box(0.016, 0.012, 0.232), M.bodyRib, [rx, 0.313, 0]);
      addM(refuseBody, K, "refuseBody", box(0.016, 0.192, 0.012), M.bodyRib, [rx, 0.214, -0.116]);
    }
    // Top hinge ears at rear roof corner (x = 0.175, y = 0.302)
    for (const z of [-0.092, 0.092]) {
      addM(refuseBody, K, "refuseBody", cyl(0.013, 0.024, 16), M.steel, [HINGE[0], HINGE[1], z], [PI / 2, 0, 0]);
      addM(refuseBody, K, "refuseBody", cyl(0.006, 0.036, 12), M.chrome, [HINGE[0], HINGE[1], z], [PI / 2, 0, 0]);
    }
  }

  // Helper to create a hinge-aligned sub-pivot inside each tailgate-mounted clickable part
  const mkTgPiv = (grp) => {
    const p = new THREE.Group();
    p.position.set(...HINGE);
    grp.add(p);
    return p;
  };

  // ── 5. REAR TAILGATE & HOPPER (hinged at HINGE) ──
  const tailgate = K.group("tailgate");
  const tgPiv = mkTgPiv(tailgate);
  {
    // Local coords relative to HINGE (0.175, 0.302, 0):
    // Body rear edge is x=0, body floor is y=-0.180, hopper bottom dips to y=-0.218, rear sill at x=0.165, y=-0.155
    const wallSh = new THREE.Shape();
    wallSh.moveTo(0, 0); wallSh.lineTo(0.115, -0.022); wallSh.lineTo(0.162, -0.132);
    wallSh.lineTo(0.165, -0.172); wallSh.quadraticCurveTo(0.085, -0.228, 0, -0.188); wallSh.closePath();
    const farWall = extrude(wallSh, 0.012, 0.001);
    addM(tgPiv, K, "tailgate", farWall, M.tgYel, [0, 0, -0.112]);
    // Near (+Z) wall with cutaway outline so packer guide rails, slide plate & sweep panel are clearly visible!
    const nearFrame = new THREE.Shape();
    nearFrame.moveTo(0, 0); nearFrame.lineTo(0.115, -0.022); nearFrame.lineTo(0.162, -0.132);
    nearFrame.lineTo(0.165, -0.172); nearFrame.quadraticCurveTo(0.085, -0.228, 0, -0.188); nearFrame.closePath();
    const hole = new THREE.Path();
    hole.moveTo(0.018, -0.025); hole.lineTo(0.098, -0.042); hole.lineTo(0.142, -0.142);
    hole.lineTo(0.132, -0.182); hole.lineTo(0.018, -0.172); hole.closePath();
    nearFrame.holes.push(hole);
    addM(tgPiv, K, "tailgate", extrude(nearFrame, 0.012, 0.001), M.tgYel, [0, 0, 0.100]);
    // Sloped top tailgate roof + curved hopper floor trough + rear loading sill
    addM(tgPiv, K, "tailgate", box(0.122, 0.012, 0.222), M.tgYel, [0.058, -0.011, 0], [0, 0, -0.19]);
    addM(tgPiv, K, "tailgate", box(0.122, 0.012, 0.222), M.tgYel, [0.138, -0.078, 0], [0, 0, -1.14]);
    // Curved hopper floor segments
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.5) / 6;
      const hx = lerp(0.008, 0.162, u);
      const hy = -0.188 - Math.sin(u * PI) * 0.028 + u * 0.018;
      const ang = Math.atan2(0.018 - Math.cos(u * PI) * 0.028 * PI, 0.154);
      addM(tgPiv, K, "tailgate", box(0.032, 0.01, 0.214), M.steel, [hx, hy, 0], [0, 0, ang]);
    }
    // Rear sill lip & side clevis brackets for tailgate lift cylinders
    addM(tgPiv, K, "tailgate", box(0.016, 0.024, 0.222), M.chassis, [0.165, -0.158, 0]);
    for (const z of [-0.118, 0.118]) {
      addM(tgPiv, K, "tailgate", box(0.028, 0.022, 0.012), M.steel, [0.055, -0.042, z]);
    }
  }

  // ── 6. TAILGATE LIFT CYLINDERS (dynamic pin-to-pin between body and rotating tailgate) ──
  const tailgateCyls = K.group("tailgateCyls");
  const tgBarrels = [], tgRods = [];
  const unitCyl = cyl(1, 1, 14);
  for (const z of [-0.118, 0.118]) {
    const b = own(K, "tailgateCyls", new THREE.Mesh(unitCyl, M.hydBlue), tailgateCyls);
    b.scale.set(0.011, 1, 0.011);
    const r = own(K, "tailgateCyls", new THREE.Mesh(unitCyl, M.chrome), tailgateCyls);
    r.scale.set(0.006, 1, 0.006);
    // Body anchor clevis ear
    addM(tailgateCyls, K, "tailgateCyls", box(0.024, 0.024, 0.014), M.steel, [0.045, 0.285, z]);
    tgBarrels.push({ m: b, z });
    tgRods.push({ m: r, z });
  }

  // ── 7. SLIDE (PACKER) PLATE & ANGLED GUIDE RAILS ──
  const slidePlate = K.group("slidePlate");
  const spPiv = mkTgPiv(slidePlate);
  const slideCarriage = new THREE.Group(); spPiv.add(slideCarriage);
  // Rail endpoints in local tailgate coords (from bottom-rear up-and-forward to top-front)
  const RAIL_A = V3(0.098, -0.125, 0), RAIL_B = V3(0.024, -0.032, 0);
  const RAIL_ANG = Math.atan2(RAIL_B.y - RAIL_A.y, RAIL_B.x - RAIL_A.x);
  {
    // Twin angled steel guide channels welded inside tailgate walls
    const railLen = RAIL_A.distanceTo(RAIL_B) + 0.026;
    const midR = RAIL_A.clone().add(RAIL_B).multiplyScalar(0.5);
    for (const z of [-0.096, 0.096]) {
      addM(spPiv, K, "slidePlate", box(railLen, 0.016, 0.012), M.chassis, [midR.x, midR.y, z], [0, 0, RAIL_ANG]);
    }
    // Moving steel carrier slide plate + side wear shoes
    addM(slideCarriage, K, "slidePlate", box(0.016, 0.072, 0.184), M.steel, [0, 0, 0], [0, 0, RAIL_ANG - PI / 2]);
    for (const z of [-0.094, 0.094]) {
      addM(slideCarriage, K, "slidePlate", box(0.028, 0.018, 0.014), M.chrome, [0, 0, z], [0, 0, RAIL_ANG]);
    }
  }

  // ── 8. SWEEP (SCOOP) PANEL (hinged at bottom edge of slideCarriage) ──
  const sweepPanel = K.group("sweepPanel");
  const swPiv = mkTgPiv(sweepPanel);
  const swHinge = new THREE.Group(); swPiv.add(swHinge);
  {
    // Hinge pin rod across bottom of slide plate
    addM(swHinge, K, "sweepPanel", cyl(0.006, 0.192, 12), M.chrome, [0, 0, 0], [PI / 2, 0, 0]);
    // Heavy curved steel scoop blade extending downward from hinge
    addM(swHinge, K, "sweepPanel", box(0.014, 0.078, 0.182), M.sweepOrg, [0.004, -0.039, 0]);
    addM(swHinge, K, "sweepPanel", box(0.022, 0.014, 0.182), M.sweepOrg, [-0.004, -0.076, 0], [0, 0, 0.35]);
    // Stiffening gussets on back of sweep blade
    for (const z of [-0.055, 0, 0.055]) {
      addM(swHinge, K, "sweepPanel", box(0.022, 0.052, 0.008), M.chassis, [0.014, -0.036, z]);
    }
  }

  // ── 9. PACKER HYDRAULIC CYLINDERS (Twin Slide Cylinders + Twin Sweep Cylinders) ──
  const packerCyls = K.group("packerCyls");
  const pkPiv = mkTgPiv(packerCyls);
  const slBars = [], slRods = [], swBars = [], swRods = [];
  for (const z of [-0.078, 0.078]) {
    // Slide cylinder (barrel + chrome rod)
    const sb = own(K, "packerCyls", new THREE.Mesh(unitCyl, M.hydBlue), pkPiv); sb.scale.set(0.0085, 1, 0.0085);
    const sr = own(K, "packerCyls", new THREE.Mesh(unitCyl, M.chrome), pkPiv); sr.scale.set(0.0048, 1, 0.0048);
    slBars.push({ m: sb, z }); slRods.push({ m: sr, z });
    // Sweep cylinder (barrel + chrome rod)
    const wb = own(K, "packerCyls", new THREE.Mesh(unitCyl, M.hydRed), pkPiv); wb.scale.set(0.0075, 1, 0.0075);
    const wr = own(K, "packerCyls", new THREE.Mesh(unitCyl, M.chrome), pkPiv); wr.scale.set(0.0042, 1, 0.0042);
    swBars.push({ m: wb, z }); swRods.push({ m: wr, z });
  }

  // ── 10. EJECTOR BLADE & 3-STAGE TELESCOPIC HYDRAULIC CYLINDER ──
  const ejector = K.group("ejector");
  const ejBlade = new THREE.Group(); ejector.add(ejBlade);
  const teleStages = [];
  {
    // Full-height angled push-out bulkhead + bottom floor guide shoes
    addM(ejBlade, K, "ejector", box(0.016, 0.168, 0.194), M.ejectOrg, [0, 0.212, 0], [0, 0, -0.10]);
    for (const z of [-0.088, 0.088]) {
      addM(ejBlade, K, "ejector", box(0.042, 0.014, 0.014), M.chassis, [-0.012, 0.134, z]);
    }
    // 3 nested telescopic cylinder stages anchored at front bulkhead x = -0.138, y = 0.195
    const radii = [0.014, 0.0105, 0.0072];
    const mats = [M.hydBlue, M.steel, M.chrome];
    for (let i = 0; i < 3; i++) {
      const m = own(K, "ejector", new THREE.Mesh(cyl(radii[i], 1, 16), mats[i]), ejector);
      m.rotation.z = -PI / 2;
      m.position.set(-0.138, 0.195, 0);
      teleStages.push(m);
    }
  }

  // ── 11. PTO HYDRAULIC PUMP, OIL TANK & ROUTED SUPPLY LINES ──
  const hydraulics = K.group("hydraulics");
  {
    // Side-mounted rectangular hydraulic oil reservoir on right (+Z) frame rail behind cab
    addM(hydraulics, K, "hydraulics", box(0.115, 0.048, 0.046), M.hydRed, [-0.065, 0.088, 0.088]);
    // Filler breather cap, sight gauge & mounting straps
    addM(hydraulics, K, "hydraulics", cyl(0.008, 0.012, 12), M.chrome, [-0.095, 0.116, 0.088]);
    addM(hydraulics, K, "hydraulics", box(0.008, 0.032, 0.004), M.amber, [-0.035, 0.088, 0.112]);
    // Transmission-mounted PTO gear pump & control valve bank
    addM(hydraulics, K, "hydraulics", cyl(0.018, 0.042, 16), M.steel, [-0.145, 0.072, 0.045], [0, 0, PI / 2]);
    addM(hydraulics, K, "hydraulics", box(0.042, 0.026, 0.032), M.chassis, [-0.02, 0.098, 0.072]);
    // Routed hydraulic supply hoses leading up to tailgate & ejector cylinders
    own(K, "hydraulics", mkTube([[-0.125, 0.074, 0.055], [-0.07, 0.092, 0.082], [-0.02, 0.105, 0.088], [0.06, 0.108, 0.098], [0.155, 0.115, 0.105]], 0.0042, M.hose), hydraulics);
    own(K, "hydraulics", mkTube([[-0.02, 0.108, 0.072], [-0.08, 0.135, 0.088], [-0.135, 0.195, 0.075]], 0.0042, M.hose), hydraulics);
  }

  // ── 12. REAR CART TIPPER, MUNICIPAL BIN & SAFETY TAIL LIGHTS ──
  const cartTipper = K.group("cartTipper");
  const ctPiv = mkTgPiv(cartTipper);
  const binPivot = new THREE.Group(); binPivot.position.set(0.172, -0.158, 0); ctPiv.add(binPivot);
  {
    // Tipper mounting plate & hydraulic rotary actuator on rear sill
    addM(ctPiv, K, "cartTipper", box(0.014, 0.044, 0.085), M.chassis, [0.171, -0.168, 0]);
    // Tipper lift arm + grabber bar + wheeled green municipal refuse bin
    addM(binPivot, K, "cartTipper", box(0.012, 0.068, 0.052), M.steel, [0.008, -0.028, 0]);
    addM(binPivot, K, "cartTipper", box(0.058, 0.095, 0.072), M.binGrn, [0.042, -0.048, 0]);
    addM(binPivot, K, "cartTipper", box(0.064, 0.01, 0.076), M.chassis, [0.042, 0.002, 0]); // bin lid rim
    for (const z of [-0.036, 0.036]) {
      addM(binPivot, K, "cartTipper", cyl(0.013, 0.008, 14), M.tire, [0.064, -0.096, z], [PI / 2, 0, 0]);
    }
    // Dual rear red/amber LED safety tail lights & crew grab handles on tailgate sides
    for (const z of [-0.096, 0.096]) {
      addM(ctPiv, K, "cartTipper", box(0.012, 0.024, 0.022), M.tailRed, [0.156, -0.112, z]);
      addM(ctPiv, K, "cartTipper", box(0.012, 0.016, 0.022), M.amber, [0.148, -0.088, z]);
      addM(ctPiv, K, "cartTipper", cyl(0.0038, 0.055, 10), M.chrome, [0.168, -0.128, z * 1.15]);
    }
  }

  // ── ANIMATED REFUSE / COMPACTED WASTE LAYERS (visual only, not clickable) ──
  const wasteGrp = new THREE.Group(); K.root.add(wasteGrp);
  // Compacted block inside refuse body (grows as body fills, slides out in Step 6)
  const layers = [];
  const lMats = [M.waste1, M.waste2, M.waste3, M.waste4, M.waste1];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(box(1, 0.145, 0.175), lMats[i]);
    m.raycast = () => {};
    wasteGrp.add(m);
    layers.push(m);
  }
  // Loose refuse chunks in hopper (appear during Step 1 bin tip, swept up in Steps 2–3)
  const hopperChunks = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.018 + (i % 3) * 0.004, 0), lMats[i % 4]);
    m.raycast = () => {};
    tgPiv.add(m);
    hopperChunks.push({ m, ox: 0.045 + (i % 4) * 0.026, oy: -0.185 + ((i * 7) % 3) * 0.01, oz: ((i % 2 ? 1 : -1) * (0.022 + (i % 3) * 0.022)) });
  }

  // ── ANIMATED FLOW ARROWS (Hydraulic oil supply & Compaction/Ejection thrust) ──
  const S0 = { cur: truckState(0) };
  K.flow({ pts: [[-0.065, 0.095, 0.118], [0.04, 0.115, 0.122], [0.165, 0.145, 0.122], [0.225, 0.215, 0.118]], c0: 0x38bdf8, c1: 0x0284c7, n: 8, speed: 0.14, size: 0.013, parent: K.root, active: () => S0.cur.sweep + S0.cur.slide + S0.cur.packPush });
  K.flow({ pts: [[0.245, 0.14, 0.0], [0.21, 0.185, 0.0], [0.14, 0.205, 0.0]], c0: 0xf97316, c1: 0xeab308, n: 6, speed: 0.11, size: 0.014, parent: K.root, active: () => S0.cur.slide + S0.cur.packPush });
  K.flow({ pts: [[-0.08, 0.205, 0.0], [0.05, 0.205, 0.0], [0.21, 0.195, 0.0]], c0: 0xef4444, c1: 0xf97316, n: 7, speed: 0.15, size: 0.015, parent: K.root, active: () => S0.cur.unload });

  // ── 3D STEP LABELS (auto-sized, non-clipping) ──
  const COL = ["#4ade80", "#fb923c", "#38bdf8", "#facc15", "#c084fc", "#f87171"];
  const lb = [
    "1 · BINS EMPTIED INTO REAR HOPPER",
    "2 · SWEEP PANEL SWINGS DOWN & SCOOPS",
    "3 · SLIDE PLATE PULLS UP & FORWARD",
    "4 · WASTE COMPRESSED INTO BODY IN LAYERS",
    "5 · EJECTOR BLADE HOLDS BACKPRESSURE",
    "6 · TAILGATE LIFTS, EJECTOR UNLOADS",
  ].map((s, i) => mkLabel40(K.root, s, COL[i], 0.0, 0.395, 0, 0.19));

  const hud = makeTruckHud();

  // Full-truck stepCam framing (keeps entire truck visible and NEVER cropped under #mechbar on desktop)
  const CAMS = [
    [[0.08, 0.16, 0], 0.42, [0.35, 0.42, 1.0]],  // Step 1: rear hopper & cart tipper
    [[0.06, 0.16, 0], 0.42, [0.28, 0.38, 1.0]],  // Step 2: sweep panel scoops
    [[0.05, 0.17, 0], 0.42, [0.24, 0.40, 1.0]],  // Step 3: slide plate pulls up
    [[0.02, 0.17, 0], 0.43, [0.18, 0.40, 1.0]],  // Step 4: compressed layers in body
    [[0.00, 0.17, 0], 0.44, [0.16, 0.42, 1.0]],  // Step 5: ejector backpressure
    [[0.04, 0.19, 0], 0.46, [0.24, 0.42, 1.0]],  // Step 6: tailgate lifts & ejector unloads
  ];

  const _a = new THREE.Vector3(), _b = new THREE.Vector3();

  return {
    K, deskLift: 0.06, deskZoom: 1.24, closeup: "sweepPanel", closeDir: [0.35, 0.45, 1.1], steps: TRUCK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis: [0, -0.095, 0],
      wheels: [0, -0.155, 0.04],
      cab: [-0.145, 0.04, 0],
      hydraulics: [-0.04, -0.02, 0.155],
      refuseBody: [0, 0.085, -0.06],
      ejector: [-0.04, 0.06, 0.11],
      tailgate: [0.145, 0.06, -0.05],
      tailgateCyls: [0.06, 0.175, 0.08],
      slidePlate: [0.125, 0.135, 0.07],
      sweepPanel: [0.16, -0.015, 0.11],
      packerCyls: [0.185, 0.095, 0.13],
      cartTipper: [0.235, -0.035, 0.03],
    },
    animate(t) {
      const p = ((t % TRUCK_T) + TRUCK_T) % TRUCK_T;
      const S = truckState(p); S0.cur = S;

      // 1. Tailgate hinge rotation (shared across all 5 tailgate-mounted groups)
      const tgAng = S.tailLift * 1.02;
      tgPiv.rotation.z = spPiv.rotation.z = swPiv.rotation.z = pkPiv.rotation.z = ctPiv.rotation.z = tgAng;

      // 2. Tailgate lift cylinders: exact pin-to-pin between body (0.045, 0.285, z) and rotated tailgate clevis (0.055, -0.042)
      const cA = Math.cos(tgAng), sA = Math.sin(tgAng);
      const lx = 0.055, ly = -0.042;
      const wx = HINGE[0] + lx * cA - ly * sA;
      const wy = HINGE[1] + lx * sA + ly * cA;
      for (let i = 0; i < 2; i++) {
        const z = tgBarrels[i].z;
        _a.set(0.045, 0.285, z); _b.set(wx, wy, z);
        placeSpan(tgBarrels[i].m, _a, _b, 0.115);
        placeSpan(tgRods[i].m, _a, _b);
      }

      // 3. Slide plate position along angled guide rails + sweep panel hinge swing
      const slPos = RAIL_A.clone().lerp(RAIL_B, S.slide);
      slideCarriage.position.copy(slPos);
      const swHingePos = slPos.clone().add(V3(0.015, -0.032, 0));
      swHinge.position.copy(swHingePos);
      const swAng = -0.35 - S.sweep * 1.05 + S.packPush * 0.25;
      swHinge.rotation.z = swAng;

      // 4. Packer cylinders (slide cylinders + sweep cylinders) pin-to-pin in local tailgate coords
      for (let i = 0; i < 2; i++) {
        const z = slBars[i].z;
        // Slide cylinder: top rail anchor -> slide carriage
        _a.set(0.014, -0.016, z); _b.set(slPos.x, slPos.y + 0.01, z);
        placeSpan(slBars[i].m, _a, _b, 0.072);
        placeSpan(slRods[i].m, _a, _b);
        // Sweep cylinder: upper slide carriage -> sweep blade back ear
        const earX = swHingePos.x + Math.cos(swAng) * 0.018 + Math.sin(swAng) * 0.044;
        const earY = swHingePos.y + Math.sin(swAng) * 0.018 - Math.cos(swAng) * 0.044;
        _a.set(slPos.x - 0.004, slPos.y + 0.024, z); _b.set(earX, earY, z);
        placeSpan(swBars[i].m, _a, _b, 0.046);
        placeSpan(swRods[i].m, _a, _b);
      }

      // 5. Ejector blade & 3-stage telescopic cylinder inside body
      const ejX = lerp(-0.118, 0.162, S.ej);
      ejBlade.position.x = ejX;
      const totLen = Math.max(0.024, ejX - (-0.138));
      for (let i = 0; i < 3; i++) {
        const segL = Math.max(0.018, totLen * (0.42 + i * 0.28));
        const x0 = -0.138 + totLen * (i * 0.26);
        const span = Math.min(segL, ejX - x0);
        teleStages[i].scale.y = Math.max(0.01, span);
        teleStages[i].position.x = x0 + Math.max(0.01, span) * 0.5;
      }

      // 6. Cart tipper bin rotation in Step 1
      binPivot.rotation.z = S.binTip * 2.15;
      binPivot.visible = S.tailLift < 0.06;

      // 7. Animated compacted refuse layers inside body (and sliding out during Step 6 unload)
      const rearEdge = 0.168 + S.unload * 0.18;
      const blockW = Math.max(0.001, rearEdge - (ejX + 0.012));
      const visLayers = Math.ceil(S.fill * 5);
      for (let i = 0; i < 5; i++) {
        const m = layers[i];
        m.visible = S.fill > 0.04 && i < visLayers;
        if (!m.visible) continue;
        const lw = blockW / Math.max(1, visLayers);
        m.scale.set(lw * 0.94, 0.45 + 0.55 * S.fill, 1);
        m.position.set(ejX + 0.012 + (i + 0.5) * lw, 0.13 + (0.45 + 0.55 * S.fill) * 0.072, 0);
      }
      // Loose refuse chunks in hopper
      for (let i = 0; i < hopperChunks.length; i++) {
        const hc = hopperChunks[i];
        hc.m.visible = S.hopperFill > 0.05;
        if (!hc.m.visible) continue;
        const lift = S.slide * 0.075;
        const push = S.sweep * 0.025 + S.slide * 0.045;
        hc.m.position.set(hc.ox - push, hc.oy + lift, hc.oz);
        const sc = Math.min(1, S.hopperFill * 1.4);
        hc.m.scale.set(sc, sc, sc);
      }

      // Keep 3D step label cleanly above body/tailgate even in exploded view
      lb.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.395 + refuseBody.position.y + S.tailLift * 0.07; });
      fadeLb40(lb, S.ph);
      fitLabels40(lb, S.ph);
      hud.draw(p);
    },
  };
}
