// v82: Transportation — rear-loader refuse compactor truck (垃圾車)
import * as THREE from "three";
import { Kit, cyl, box, extrude, TAU } from "./mechanisms.js";
import { ROLLER_T, ROLLER_STEPS, rollerState, makeRoadRollerHud, TRUCK_T, TRUCK_STEPS, truckState, makeTruckHud, SKID_T, SKID_STEPS, skidState, makeSkidHud, MCRANE_T, MCRANE_STEPS, mcraneState, makeMCraneHud, MIXER_T, MIXER_STEPS, mixerState, makeMixerHud, EXC_T, EXC_STEPS, excState, makeExcavatorHud, DOZER_T, DOZER_STEPS, dozerState, makeDozerHud, FORK_T, FORK_STEPS, forkState, makeForkliftHud, DUMP_T, DUMP_STEPS, dumpState, makeDumpHud, LADDER_T, LADDER_STEPS, ladderState, makeLadderHud, BOOM_T, BOOM_STEPS, boomState, makeBoomPumpHud, TOWER_T, TOWER_STEPS, towerState, makeTowerCraneHud, ARTIC_T, ARTIC_STEPS, articState, makeArticLadderHud, GRADER_T, GRADER_STEPS, graderState, makeMotorGraderHud, TOW_T, TOW_STEPS, towState, makeTowTruckHud, CARRIER_T, CARRIER_STEPS, carrierState, makeCarCarrierHud, RESCUE_T, RESCUE_STEPS, rescueState, makeRescueTruckHud, ARFF_T, ARFF_STEPS, arffState, makeAirportFireTruckHud, SMOKE_T, SMOKE_STEPS, smokeState, makeSmokeExhaustTruckHud, AMPH_T, AMPH_STEPS, amphState, makeAmphibiousVehicleHud, ABUS_T, ABUS_STEPS, abusState, makeAmphibiousBusHud, ATUG_T, ATUG_STEPS, atugState, makeAircraftTugHud, FTRAC_T, FTRAC_STEPS, ftracState, makeFarmTractorHud, REEFER_T, REEFER_STEPS, reeferState, makeReeferTruckHud, WING_T, WING_STEPS, wingState, makeWingBodyTruckHud, CONT_T, CONT_STEPS, contState, makeContainerTruckHud, EXT_T, EXT_STEPS, extState, makeExtendableTrailerHud, TANK_T, TANK_STEPS, tankState, makeTankerTruckHud, PUMP_T, PUMP_STEPS, pumpState, makePumperFireEngineHud, PATROL_T, PATROL_STEPS, patrolState, makeCommunityPatrolCarHud, UNMARK_T, UNMARK_STEPS, unmarkState, makeUnmarkedPoliceCarHud, makeMobilePoliceStationHud, MOBPOL_STEPS, mobpolState, makeLedSignPoliceCarHud, LEDPOL_STEPS, ledpolState, makePostalTruckHud, POSTAL_STEPS, postalState, COACH_T, COACH_STEPS, coachState, makeTourCoachHud, CAMPER_T, CAMPER_STEPS, camperState, makeCamperVanHud, PALLET_T, PALLET_STEPS, palletState, makeElectricPalletTruckHud, makeBaggageTractorHud, BAGGAGE_T, BAGGAGE_STEPS, baggageState } from "./medviz.js";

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
function fitLabels40(arr, ph, minDeskH = 0, pinDeskTop = false) {
  const cam = LABEL_CAM.cam;
  if (!cam || typeof window === "undefined") return;
  const W = window.innerWidth, H = window.innerHeight, mob = W <= 860;
  let x0 = 8, x1 = W - 8, y0 = 8, y1 = H - 8;
  if (mob) {
    const mb = document.getElementById("mechbar"), sb = document.getElementById("stepbar");
    if (mb) { const r = mb.getBoundingClientRect(); if (r.height > 0 && r.bottom > 0 && r.bottom < H * 0.5) y0 = r.bottom + 16; }
    if (sb) { const r = sb.getBoundingClientRect(); if (r.height > 0 && r.top > H * 0.4) y1 = r.top - 12; }
  }
  for (const sel of [".topbar", "#mechbar"]) {
    const el = document.querySelector(sel); if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.bottom > 0 && r.bottom < H * 0.45 && r.width > W * 0.3) y0 = Math.max(y0, r.bottom + 16);
  }
  if (!mob) {
    for (const sel of ["#sidebar", "#info"]) {
      const el = document.querySelector(sel); if (!el) continue;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (r.width < 20 || r.height < 20 || cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
      if (r.left < W * 0.3 && r.right < W * 0.5) x0 = Math.max(x0, r.right + 12);
      if (r.right > W * 0.7 && r.left > W * 0.5) x1 = Math.min(x1, r.left - 12);
    }
    const sb = document.getElementById("stepbar");
    if (sb) { const r = sb.getBoundingClientRect(); if (r.height > 0 && r.top > H * 0.4) y1 = Math.min(y1, r.top - 12); }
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
    // v94: desktop minimum readable label height (screen px), still clamped to the visible area below
    if (!mob && minDeskH > 0) { const vk0 = cam.view && cam.view.enabled && cam.view.width ? cam.view.fullWidth / cam.view.width : 1; const wantH = minDeskH * aspect * wpp * (vk0 > 0 ? vk0 : 1); if (sw < wantH) { const k = wantH / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    if (mob) { const want = Math.min(240, (x1 - x0) * 0.68) * wpp; if (sw < want) { const k = want / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; } }
    // v93.1: account for the mobile view-offset zoom so the label's pixel size matches what is rendered
    const vk = cam.view && cam.view.enabled && cam.view.width ? cam.view.fullWidth / cam.view.width : 1;
    const wppE = wpp * (vk > 0 ? vk : 1);
    const maxW = (x1 - x0) * wppE; if (sw > maxW) { const k = maxW / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const maxH = (y1 - y0) * wppE * aspect; if (sw > maxH) { const k = maxH / sw; l.scale.x *= k; l.scale.y *= k; sw = l.scale.x; }
    const hw = sw / 2, hh = sw / aspect / 2;
    const p = _lv.clone().project(cam);
    const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
    let dx = 0, dy = 0;
    if (sx - hw / wppE < x0) dx = x0 - (sx - hw / wppE);
    if (sx + hw / wppE > x1) dx = x1 - (sx + hw / wppE);
    if (sy - hh / wppE < y0) dy = (sy - hh / wppE) - y0;
    if (sy + hh / wppE > y1) dy = (sy + hh / wppE) - y1;
    if (!mob && pinDeskTop) { const mb = document.getElementById("mechbar"); const top = mb && mb.getBoundingClientRect().height > 0 ? mb.getBoundingClientRect().bottom + 6 : y0; dy = (sy - hh / wppE) - top; }
    const wppUse = wppE;
    if (dx || dy) {
      const wp = l.parent;
      const a = _lr.clone().multiplyScalar(dx * wppUse).addScaledVector(_lu, dy * wppUse);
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


// ═══════════════════════════════════════════════════════════════════════════
// v83: Skid Steer Loader (山貓車 / Bobcat-style) — 12 clickable parts
// ═══════════════════════════════════════════════════════════════════════════
export function buildSkidSteer() {
  const K = new Kit();
  const rootG = K.root;
  const skidPiv = new THREE.Group();
  rootG.add(skidPiv);

  const PI = Math.PI;
  const P = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.45, roughness: 0.42, ...o });
  const SMat = {
    orange:  P(0xf97316, { metalness: 0.25, roughness: 0.36 }),
    white:   P(0xf1f5f9, { metalness: 0.20, roughness: 0.34 }),
    cab:     P(0x334155, { metalness: 0.55, roughness: 0.42 }),
    cage:    P(0x1e293b, { metalness: 0.60, roughness: 0.40 }),
    engine:  P(0x64748b, { metalness: 0.65, roughness: 0.38 }),
    motor:   P(0x0ea5e9, { metalness: 0.45, roughness: 0.34 }),
    chain:   P(0x475569, { metalness: 0.68, roughness: 0.36 }),
    goldCh:  P(0xd97706, { metalness: 0.72, roughness: 0.32 }),
    tire:    P(0x18181b, { metalness: 0.08, roughness: 0.88 }),
    rim:     P(0xf97316, { metalness: 0.38, roughness: 0.38 }),
    cyl:     P(0x0284c7, { metalness: 0.45, roughness: 0.32 }),
    cylLt:   P(0x38bdf8, { metalness: 0.45, roughness: 0.32 }),
    chrome:  P(0xe2e8f0, { metalness: 0.90, roughness: 0.14 }),
    qa:      P(0xeab308, { metalness: 0.38, roughness: 0.36 }),
    bucket:  P(0x3f4752, { metalness: 0.58, roughness: 0.46 }),
    tooth:   P(0xd97706, { metalness: 0.62, roughness: 0.36 }),
    hydRed:  P(0xef4444, { metalness: 0.32, roughness: 0.38 }),
    seat:    P(0x1f2937, { metalness: 0.10, roughness: 0.82 }),
    soil:    P(0x92400e, { metalness: 0.04, roughness: 0.95 }),
    soilLt:  P(0xb45309, { metalness: 0.04, roughness: 0.95 }),
    light:   P(0xfef08a, { emissive: 0xfde047, emissiveIntensity: 0.45, roughness: 0.2 }),
    pin:     P(0x94a3b8, { metalness: 0.82, roughness: 0.24 }),
  };

  // Floor reference ring
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.70, 56),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -PI / 2; floorRing.position.y = 0.002;
  rootG.add(floorRing);

  const unitCyl = cyl(1, 1, 14);
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vDir = new THREE.Vector3(), vMid = new THREE.Vector3();
  const upY = new THREE.Vector3(0, 1, 0);
  function placeSpan(mesh, a, b, fixedLen = null) {
    vDir.subVectors(b, a);
    const L = fixedLen != null ? fixedLen : vDir.length();
    if (L < 1e-5) return;
    vDir.normalize();
    if (fixedLen != null) vMid.copy(a).addScaledVector(vDir, L * 0.5);
    else vMid.addVectors(a, b).multiplyScalar(0.5);
    mesh.position.copy(vMid);
    mesh.quaternion.setFromUnitVectors(upY, vDir);
    mesh.scale.y = L;
  }
  function mkSpanCyl(parent, partId, r, mat) {
    const m = addM(parent, K, partId, unitCyl, mat);
    m.scale.set(r, 1, r);
    return m;
  }

  // ── 1. Mainframe Chassis & Counterweight ──
  const chG = K.group("chassis"); skidPiv.add(chG);
  // Lower welded steel tub / belly pan
  addM(chG, K, "chassis", box(0.60, 0.14, 0.36), SMat.orange, [-0.04, 0.17, 0]);
  addM(chG, K, "chassis", box(0.58, 0.03, 0.38), SMat.cage, [-0.04, 0.095, 0]); // belly skid plate
  addM(chG, K, "chassis", box(0.10, 0.025, 0.30), SMat.cage, [0.27, 0.11, 0]); // front step sill
  // White upper side body panels
  for (const s of [-1, 1]) {
    addM(chG, K, "chassis", box(0.50, 0.11, 0.025), SMat.white, [-0.08, 0.285, s * 0.18]);
    // Rear vertical lift-arm mounting towers
    addM(chG, K, "chassis", box(0.11, 0.34, 0.038), SMat.white, [-0.29, 0.40, s * 0.215]);
    addM(chG, K, "chassis", cyl(0.022, 0.06, 14), SMat.pin, [-0.29, 0.54, s * 0.232], [PI / 2, 0, 0]); // upper tower pivot pin
    addM(chG, K, "chassis", cyl(0.018, 0.055, 14), SMat.pin, [-0.26, 0.21, s * 0.242], [PI / 2, 0, 0]); // lower lift-cyl lug pin
  }
  // Heavy cast-iron rear counterweight bumper
  addM(chG, K, "chassis", box(0.09, 0.22, 0.42), SMat.orange, [-0.365, 0.22, 0]);
  addM(chG, K, "chassis", box(0.05, 0.07, 0.44), SMat.cage, [-0.40, 0.14, 0]); // rear rub bumper

  // ── 2. ROPS / FOPS Operator Cab & Controls ──
  const cabG = K.group("cab"); skidPiv.add(cabG);
  // 4 tubular ROPS corner posts
  for (const [px, pz, tilt] of [[-0.14, -0.155, 0.06], [-0.14, 0.155, 0.06], [0.16, -0.155, -0.14], [0.16, 0.155, -0.14]]) {
    addM(cabG, K, "cab", cyl(0.014, 0.36, 12), SMat.cage, [px, 0.46, pz], [0, 0, tilt]);
  }
  // Roof frame & FOPS protective grid
  addM(cabG, K, "cab", box(0.34, 0.024, 0.34), SMat.cab, [0.00, 0.635, 0]);
  for (let i = -2; i <= 2; i++) {
    addM(cabG, K, "cab", box(0.010, 0.010, 0.30), SMat.cage, [i * 0.055, 0.652, 0]);
  }
  // Side safety mesh frames (cutaway-friendly thin ribs)
  for (const s of [-1, 1]) {
    addM(cabG, K, "cab", box(0.28, 0.012, 0.012), SMat.cage, [0.01, 0.46, s * 0.162]);
    addM(cabG, K, "cab", box(0.28, 0.012, 0.012), SMat.cage, [0.01, 0.36, s * 0.162]);
    // Front work headlights
    addM(cabG, K, "cab", box(0.032, 0.028, 0.042), SMat.cage, [0.165, 0.615, s * 0.12]);
    addM(cabG, K, "cab", box(0.008, 0.022, 0.034), SMat.light, [0.183, 0.615, s * 0.12]);
  }
  // Operator suspension seat + lap safety bar
  addM(cabG, K, "cab", box(0.14, 0.045, 0.16), SMat.seat, [-0.03, 0.30, 0]);
  addM(cabG, K, "cab", box(0.04, 0.18, 0.16), SMat.seat, [-0.09, 0.40, 0], [0, 0, 0.14]);
  addM(cabG, K, "cab", box(0.14, 0.016, 0.22), SMat.qa, [0.03, 0.39, 0]); // safety lap bar
  // Twin joystick / T-bar controls (animated!)
  const joyL = new THREE.Group(); joyL.position.set(0.07, 0.31, 0.10); cabG.add(joyL);
  const joyR = new THREE.Group(); joyR.position.set(0.07, 0.31, -0.10); cabG.add(joyR);
  for (const j of [joyL, joyR]) {
    addM(j, K, "cab", cyl(0.008, 0.14, 10), SMat.cage, [0, 0.07, 0]);
    addM(j, K, "cab", cyl(0.014, 0.045, 10), SMat.orange, [0, 0.14, 0]);
  }

  // ── 3. Rear Diesel Engine & Tandem Hydrostatic Pump ──
  const engG = K.group("engine"); skidPiv.add(engG);
  addM(engG, K, "engine", box(0.17, 0.15, 0.24), SMat.engine, [-0.255, 0.31, 0]); // diesel block
  addM(engG, K, "engine", box(0.15, 0.038, 0.20), SMat.cage, [-0.255, 0.40, 0]); // valve cover
  // Exhaust muffler + upright tailpipe
  addM(engG, K, "engine", cyl(0.026, 0.13, 14), SMat.cage, [-0.28, 0.45, -0.10], [0, 0, PI / 2]);
  addM(engG, K, "engine", cyl(0.012, 0.12, 12), SMat.cage, [-0.33, 0.51, -0.10]);
  // Cooling fan (spins!)
  const fanG = new THREE.Group(); fanG.position.set(-0.345, 0.34, 0.03); engG.add(fanG);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    addM(fanG, K, "engine", box(0.008, 0.065, 0.018), SMat.qa, [0, Math.cos(a) * 0.032, Math.sin(a) * 0.032], [a, 0, 0]);
  }
  // Tandem axial-piston hydrostatic pump coupled directly ahead of engine
  addM(engG, K, "engine", cyl(0.046, 0.095, 16), SMat.motor, [-0.155, 0.255, 0], [0, 0, PI / 2]);
  addM(engG, K, "engine", cyl(0.040, 0.075, 16), SMat.cyl, [-0.075, 0.255, 0], [0, 0, PI / 2]);
  const pumpShaft = addM(engG, K, "engine", cyl(0.016, 0.20, 12), SMat.chrome, [-0.12, 0.255, 0], [0, 0, PI / 2]);

  // ── 4. Twin Hydrostatic Drive Motors (Left & Right) ──
  const motG = K.group("driveMotors"); skidPiv.add(motG);
  for (const s of [-1, 1]) {
    addM(motG, K, "driveMotors", cyl(0.042, 0.095, 16), SMat.motor, [-0.01, 0.165, s * 0.145], [PI / 2, 0, 0]);
    addM(motG, K, "driveMotors", cyl(0.026, 0.045, 14), SMat.cylLt, [-0.01, 0.165, s * 0.095], [PI / 2, 0, 0]);
    // Pressure hose from tandem pump to motor
    addM(motG, K, "driveMotors", cyl(0.009, 0.13, 10), SMat.cage, [-0.055, 0.21, s * 0.08], [s * 0.55, 0, 0.55]);
  }

  // ── 5. Left & Right Chain Cases (Roller Chains & Sprockets) ──
  const ccG = K.group("chainCases"); skidPiv.add(ccG);
  const sprL = [], sprR = [];
  for (const s of [-1, 1]) {
    const arr = s > 0 ? sprL : sprR;
    // Sealed steel chain-case housing with cutaway side window
    addM(ccG, K, "chainCases", box(0.45, 0.13, 0.044), SMat.chain, [-0.01, 0.145, s * 0.205]);
    addM(ccG, K, "chainCases", box(0.39, 0.085, 0.010), SMat.cage, [-0.01, 0.145, s * 0.228]); // recessed cutaway interior
    // Drive sprocket (center) + front/rear axle sprockets + roller chain runs
    for (const [sx, sy, sr] of [[-0.01, 0.165, 0.026], [-0.185, 0.135, 0.032], [0.165, 0.135, 0.032]]) {
      const sp = new THREE.Group(); sp.position.set(sx, sy, s * 0.234); ccG.add(sp);
      addM(sp, K, "chainCases", cyl(sr, 0.012, 12), SMat.goldCh, [0, 0, 0], [PI / 2, 0, 0]);
      addM(sp, K, "chainCases", box(sr * 1.9, 0.008, 0.014), SMat.pin, [0, 0, 0]);
      arr.push(sp);
    }
    // Visible roller chain strands connecting center sprocket to front & rear axles
    addM(ccG, K, "chainCases", box(0.18, 0.012, 0.010), SMat.goldCh, [-0.095, 0.168, s * 0.234], [0, 0, 0.16]);
    addM(ccG, K, "chainCases", box(0.18, 0.012, 0.010), SMat.goldCh, [-0.095, 0.122, s * 0.234], [0, 0, 0.16]);
    addM(ccG, K, "chainCases", box(0.18, 0.012, 0.010), SMat.goldCh, [0.080, 0.168, s * 0.234], [0, 0, -0.16]);
    addM(ccG, K, "chainCases", box(0.18, 0.012, 0.010), SMat.goldCh, [0.080, 0.122, s * 0.234], [0, 0, -0.16]);
  }

  // ── 6. Four Fixed-Axle Wheels (Left Pair & Right Pair) ──
  const whG = K.group("wheels"); skidPiv.add(whG);
  const wheelsL = [], wheelsR = [];
  for (const s of [-1, 1]) {
    const arr = s > 0 ? wheelsL : wheelsR;
    for (const wx of [-0.185, 0.165]) {
      // Rigid stub axle from chain case to wheel hub
      addM(whG, K, "wheels", cyl(0.024, 0.07, 14), SMat.pin, [wx, 0.135, s * 0.25], [PI / 2, 0, 0]);
      const wg = new THREE.Group(); wg.position.set(wx, 0.135, s * 0.295); whG.add(wg);
      addM(wg, K, "wheels", cyl(0.132, 0.095, 22), SMat.tire, [0, 0, 0], [PI / 2, 0, 0]);
      addM(wg, K, "wheels", cyl(0.072, 0.100, 18), SMat.rim, [0, 0, 0], [PI / 2, 0, 0]);
      addM(wg, K, "wheels", cyl(0.028, 0.108, 12), SMat.cage, [0, 0, 0], [PI / 2, 0, 0]);
      // 10 deep tire lugs so forward/reverse & counter-rotation spin are super clear
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        addM(wg, K, "wheels", box(0.018, 0.016, 0.096), SMat.tire, [Math.cos(a) * 0.134, Math.sin(a) * 0.134, 0], [0, 0, a]);
      }
      // 4 hub lug bolts
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU;
        addM(wg, K, "wheels", cyl(0.008, 0.106, 8), SMat.chrome, [Math.cos(a) * 0.048, Math.sin(a) * 0.048, 0], [PI / 2, 0, 0]);
      }
      arr.push(wg);
    }
  }

  // ── 7. Twin Loader Lift Arms (Pivoting at Rear Towers) ──
  const armG = K.group("liftArms"); skidPiv.add(armG);
  const armPiv = new THREE.Group(); armPiv.position.set(-0.29, 0.54, 0); armG.add(armPiv);
  for (const s of [-1, 1]) {
    // Upper horizontal/sloped boom segment straddling the cab
    addM(armPiv, K, "liftArms", box(0.56, 0.062, 0.042), SMat.white, [0.27, -0.055, s * 0.242], [0, 0, -0.20]);
    // Front downward knee drop toward bucket pivot
    addM(armPiv, K, "liftArms", box(0.056, 0.34, 0.042), SMat.white, [0.585, -0.255, s * 0.242], [0, 0, 0.24]);
    // Rear pivot boss & mid-boom lift-cylinder clevis lug
    addM(armPiv, K, "liftArms", cyl(0.036, 0.050, 14), SMat.orange, [0, 0, s * 0.242], [PI / 2, 0, 0]);
    addM(armPiv, K, "liftArms", box(0.055, 0.055, 0.048), SMat.orange, [0.33, -0.10, s * 0.242]);
    // Vertical-lift rear guide link bar
    addM(armPiv, K, "liftArms", box(0.18, 0.024, 0.020), SMat.cage, [0.06, -0.095, s * 0.215], [0, 0, -0.35]);
  }
  // Front structural cross-tube tying left & right arms rigidly together
  addM(armPiv, K, "liftArms", cyl(0.028, 0.50, 14), SMat.white, [0.555, -0.145, 0], [PI / 2, 0, 0]);

  // ── 8. Twin Hydraulic Lift Cylinders (Dynamic via placeSpan) ──
  const lCylG = K.group("liftCyls"); skidPiv.add(lCylG);
  const liftBarrels = [], liftRods = [];
  for (const s of [-1, 1]) {
    liftBarrels.push(mkSpanCyl(lCylG, "liftCyls", 0.024, SMat.cyl));
    liftRods.push(mkSpanCyl(lCylG, "liftCyls", 0.013, SMat.chrome));
  }

  // ── 9. Twin Hydraulic Tilt Cylinders (Dynamic via placeSpan inside armPiv) ──
  const tCylG = K.group("tiltCyls"); armPiv.add(tCylG);
  const tiltBarrels = [], tiltRods = [];
  for (const s of [-1, 1]) {
    tiltBarrels.push(mkSpanCyl(tCylG, "tiltCyls", 0.020, SMat.cylLt));
    tiltRods.push(mkSpanCyl(tCylG, "tiltCyls", 0.011, SMat.chrome));
  }

  // ── 10. Quick-Attach (Bob-Tach) Plate (Pivots at Front Arm Tip) ──
  const qaPiv = new THREE.Group(); qaPiv.position.set(0.625, -0.415, 0); armPiv.add(qaPiv);
  const qaG = K.group("quickAttach"); qaPiv.add(qaG);
  addM(qaG, K, "quickAttach", box(0.028, 0.17, 0.44), SMat.qa, [0.01, 0.075, 0]); // mounting plate
  addM(qaG, K, "quickAttach", box(0.044, 0.024, 0.44), SMat.cage, [0.022, 0.158, 0]); // upper wedge lip
  for (const s of [-1, 1]) {
    addM(qaG, K, "quickAttach", cyl(0.016, 0.06, 12), SMat.pin, [0, 0, s * 0.24], [PI / 2, 0, 0]); // lower pivot pin
    addM(qaG, K, "quickAttach", box(0.036, 0.036, 0.022), SMat.orange, [-0.015, 0.14, s * 0.19]); // upper tilt-cyl lug
    // Twin spring-loaded Bob-Tach locking levers
    addM(qaG, K, "quickAttach", box(0.016, 0.085, 0.016), SMat.hydRed, [-0.012, 0.125, s * 0.10], [0, 0, 0.22]);
  }

  // ── 11. Excavating Bucket with Cutting Edge, 6 Forged Teeth & Animated Soil ──
  const bkG = K.group("bucket"); qaPiv.add(bkG);
  addM(bkG, K, "bucket", box(0.022, 0.20, 0.56), SMat.bucket, [0.038, 0.09, 0]); // back wall
  addM(bkG, K, "bucket", box(0.28, 0.022, 0.56), SMat.bucket, [0.168, -0.005, 0]); // floor
  addM(bkG, K, "bucket", box(0.14, 0.020, 0.56), SMat.bucket, [0.10, 0.185, 0], [0, 0, -0.22]); // top spill guard
  for (const s of [-1, 1]) {
    addM(bkG, K, "bucket", box(0.24, 0.18, 0.020), SMat.bucket, [0.145, 0.085, s * 0.275]); // side plates
    addM(bkG, K, "bucket", box(0.022, 0.16, 0.024), SMat.orange, [0.265, 0.075, s * 0.275], [0, 0, 0.35]); // side cutters
  }
  // Bolt-on hardened cutting edge + 6 forged digging teeth
  addM(bkG, K, "bucket", box(0.042, 0.018, 0.565), SMat.tooth, [0.315, -0.008, 0]);
  for (let i = 0; i < 6; i++) {
    const tz = -0.225 + i * 0.09;
    addM(bkG, K, "bucket", box(0.062, 0.020, 0.026), SMat.tooth, [0.355, -0.010, tz], [0, 0, -0.08]);
  }
  // Animated soil heap inside bucket
  const soilHeap = new THREE.Group(); soilHeap.position.set(0.14, 0.055, 0); bkG.add(soilHeap);
  addM(soilHeap, K, "bucket", box(0.18, 0.11, 0.48), SMat.soil, [0, 0, 0]);
  addM(soilHeap, K, "bucket", box(0.13, 0.075, 0.40), SMat.soilLt, [0.02, 0.065, 0]);
  // Falling dirt clods during Step 6 dump
  const dumpClods = [];
  for (let i = 0; i < 5; i++) {
    const cl = addM(skidPiv, K, "bucket", box(0.052, 0.042, 0.065), i % 2 ? SMat.soil : SMat.soilLt, [0.55, 0.2, (i - 2) * 0.09]);
    cl.visible = false;
    dumpClods.push(cl);
  }

  // ── 12. Hydraulic Tank, Control Valve & Auxiliary Boom Lines ──
  const hydG = K.group("hydraulics"); skidPiv.add(hydG);
  addM(hydG, K, "hydraulics", box(0.13, 0.12, 0.075), SMat.hydRed, [-0.20, 0.24, 0.175]); // oil reservoir
  addM(hydG, K, "hydraulics", cyl(0.016, 0.032, 10), SMat.cage, [-0.20, 0.315, 0.175]); // breather cap
  addM(hydG, K, "hydraulics", box(0.075, 0.065, 0.12), SMat.engine, [-0.14, 0.28, -0.10]); // multi-spool control valve
  // Rigid steel auxiliary lines routed along the left lift arm to front quick-couplers
  const auxG = new THREE.Group(); armPiv.add(auxG);
  addM(auxG, K, "hydraulics", cyl(0.007, 0.50, 8), SMat.hydRed, [0.27, -0.015, 0.268], [0, 0, PI / 2 - 0.20]);
  addM(auxG, K, "hydraulics", cyl(0.007, 0.50, 8), SMat.cylLt, [0.27, -0.032, 0.268], [0, 0, PI / 2 - 0.20]);
  addM(auxG, K, "hydraulics", cyl(0.013, 0.042, 10), SMat.chrome, [0.56, -0.21, 0.272], [0, 0, PI / 2]); // aux quick-coupler

  // ── 3D Auto-Sized Step Labels ──
  const lbG = new THREE.Group(); rootG.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · ENGINE DRIVES HYDROSTATIC PUMPS", "#22c55e", 0, 0.88, 0, 0.26),
    mkLabel40(lbG, "2 · INDEPENDENT L/R CHAIN-CASE DRIVE", "#38bdf8", 0, 0.88, 0, 0.26),
    mkLabel40(lbG, "3 · SKID STEERING: 360° COUNTER-SPIN", "#f97316", 0, 0.88, 0, 0.26),
    mkLabel40(lbG, "4 · BUCKET DIGS IN & CURLS LOAD", "#eab308", 0, 0.88, 0, 0.26),
    mkLabel40(lbG, "5 · LIFT CYLINDERS RAISE ARMS HIGH", "#a855f7", 0, 1.06, 0, 0.26),
    mkLabel40(lbG, "6 · DUMP LOAD & QUICK-ATTACH SWAP", "#ef4444", 0, 1.06, 0, 0.26),
  ];

  const hud = makeSkidHud();
  const CAMS = [
    [[0.04, 0.30, 0], 0.78, [0.72, 0.42, 0.95]], // Step 1: full machine + rear engine/pump
    [[0.05, 0.28, 0], 0.78, [0.42, 0.38, 1.05]], // Step 2: side view of chain cases & wheels
    [[0.05, 0.30, 0], 0.82, [0.68, 0.56, 0.92]], // Step 3: elevated 3/4 view of 360° spin
    [[0.12, 0.28, 0], 0.80, [0.85, 0.38, 0.85]], // Step 4: front 3/4 view of bucket dig & curl
    [[0.10, 0.42, 0], 0.92, [0.82, 0.42, 0.95]], // Step 5: raised boom & full bucket framed
    [[0.14, 0.40, 0], 0.90, [0.86, 0.40, 0.92]], // Step 6: dump & quick-attach framed
  ];

  let whAngL = 0, whAngR = 0, lastT = 0;

  return {
    K, deskLift: 0.06, deskZoom: 1.24, closeup: "bucket", closeDir: [0.75, 0.42, 0.90], steps: SKID_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis:     [0, -0.10, 0],
      cab:         [0, 0.26, 0],
      engine:      [-0.28, 0.12, 0],
      driveMotors: [0, -0.04, 0.08],
      chainCases:  [0, -0.08, 0.12],
      wheels:      [0, -0.22, 0.06],
      liftArms:    [0.12, 0.20, 0],
      liftCyls:    [-0.08, 0.06, 0.12],
      tiltCyls:    [0.10, 0.10, 0.08],
      quickAttach: [0.16, 0.02, 0],
      bucket:      [0.30, -0.04, 0],
      hydraulics:  [-0.14, 0.14, 0.22],
    },
    animate(t) {
      const p = ((t % SKID_T) + SKID_T) % SKID_T;
      const S = skidState(p);
      const dt = Math.abs(t - lastT) < 0.25 ? Math.max(0.001, Math.abs(t - lastT)) : 0.016;
      lastT = t;

      // 1. Engine fan & tandem pump shaft spin
      fanG.rotation.x += dt * (8 + 14 * S.pumpRpm);
      pumpShaft.rotation.x += dt * (10 + 18 * S.pumpRpm);

      // 2. Left & right wheel pairs + chain-case sprockets spin independently
      whAngL -= S.leftSpd * dt * 5.2;
      whAngR -= S.rightSpd * dt * 5.2;
      for (const w of wheelsL) w.rotation.z = whAngL;
      for (const w of wheelsR) w.rotation.z = whAngR;
      for (const sp of sprL) sp.rotation.z = whAngL * 1.4;
      for (const sp of sprR) sp.rotation.z = whAngR * 1.4;

      // 3. Skid steering 360° counter-rotation yaw + joystick tilt
      skidPiv.rotation.y = S.yaw;
      joyL.rotation.z = -S.leftSpd * 0.38;
      joyR.rotation.z = -S.rightSpd * 0.38;

      // 4. Loader lift arms pitch & bucket curl/dump
      const armAng = S.lift * 0.88;
      armPiv.rotation.z = armAng;
      qaPiv.rotation.z = -armAng * 0.72 + S.curl * 0.72;

      // 5. Dynamic hydraulic lift cylinders (chassis lug -> mid-boom clevis)
      for (let i = 0; i < 2; i++) {
        const s = i === 0 ? -1 : 1;
        vA.set(-0.26, 0.21, s * 0.242);
        const c = Math.cos(armAng), sn = Math.sin(armAng);
        const lx = 0.33, ly = -0.10;
        vB.set(-0.29 + lx * c - ly * sn, 0.54 + lx * sn + ly * c, s * 0.242);
        placeSpan(liftBarrels[i], vA, vB, 0.27);
        placeSpan(liftRods[i], vA, vB);
      }

      // 6. Dynamic hydraulic tilt cylinders (front boom knuckle -> quick-attach upper lug, in armPiv space)
      const qAng = qaPiv.rotation.z;
      const qc = Math.cos(qAng), qs = Math.sin(qAng);
      for (let i = 0; i < 2; i++) {
        const s = i === 0 ? -1 : 1;
        vA.set(0.545, -0.17, s * 0.19);
        const ux = -0.015, uy = 0.14;
        vB.set(0.625 + ux * qc - uy * qs, -0.415 + ux * qs + uy * qc, s * 0.19);
        placeSpan(tiltBarrels[i], vA, vB, 0.125);
        placeSpan(tiltRods[i], vA, vB);
      }

      // 7. Soil heap & falling dirt clods
      soilHeap.visible = S.load > 0.04;
      soilHeap.scale.set(1, Math.max(0.1, S.load), 1);
      for (let i = 0; i < dumpClods.length; i++) {
        const cl = dumpClods[i];
        cl.visible = S.dump > 0.05;
        if (cl.visible) {
          const u = ((p * 2.1 + i * 0.21) % 1);
          cl.position.set(0.68 + u * 0.12, 0.52 - u * u * 0.50, (i - 2) * 0.09);
          cl.rotation.set(u * 4, u * 3, u * 5);
        }
      }

      // 8. Step labels + 2D HUD
      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.86 + S.lift * 0.30 + cabG.position.y * 0.5; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════
// v84: Truck-Mounted Mobile Crane (吊車 / 汽車起重機) — 12 clickable parts
// ═══════════════════════════════════════════════════════════════════════════
export function buildTruckCrane() {
  const K = new Kit();
  const rootG = K.root;
  const PI = Math.PI;
  const P = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.45, roughness: 0.42, ...o });
  const CMat = {
    yellow:  P(0xeab308, { metalness: 0.25, roughness: 0.35 }),
    amber:   P(0xf59e0b, { metalness: 0.28, roughness: 0.36 }),
    padYel:  P(0xfacc15, { metalness: 0.22, roughness: 0.40 }),
    dark:    P(0x1e293b, { metalness: 0.58, roughness: 0.42 }),
    slate:   P(0x475569, { metalness: 0.62, roughness: 0.38 }),
    cw:      P(0x334155, { metalness: 0.55, roughness: 0.48 }),
    tele1:   P(0xe2e8f0, { metalness: 0.48, roughness: 0.34 }),
    tele2:   P(0xcbd5e1, { metalness: 0.52, roughness: 0.34 }),
    tele3:   P(0x94a3b8, { metalness: 0.56, roughness: 0.34 }),
    head:    P(0xf97316, { metalness: 0.32, roughness: 0.36 }),
    cyl:     P(0x0284c7, { metalness: 0.48, roughness: 0.32 }),
    cylLt:   P(0x0ea5e9, { metalness: 0.45, roughness: 0.32 }),
    chrome:  P(0xf1f5f9, { metalness: 0.90, roughness: 0.14 }),
    glass:   P(0x38bdf8, { metalness: 0.20, roughness: 0.12, transparent: true, opacity: 0.52 }),
    tire:    P(0x18181b, { metalness: 0.08, roughness: 0.88 }),
    rim:     P(0xcbd5e1, { metalness: 0.65, roughness: 0.30 }),
    rope:    P(0x64748b, { metalness: 0.72, roughness: 0.32 }),
    red:     P(0xef4444, { metalness: 0.32, roughness: 0.38 }),
    light:   P(0xfef08a, { emissive: 0xfde047, emissiveIntensity: 0.45, roughness: 0.2 }),
  };

  // Floor reference ring
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 0.78, 60),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.20, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -PI / 2; floorRing.position.y = 0.002;
  rootG.add(floorRing);

  const unitCyl = cyl(1, 1, 14);
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vDir = new THREE.Vector3(), vMid = new THREE.Vector3();
  const upY = new THREE.Vector3(0, 1, 0);
  function placeSpan(mesh, a, b, fixedLen = null) {
    vDir.subVectors(b, a);
    const L = fixedLen != null ? fixedLen : vDir.length();
    if (L < 1e-5) return;
    vDir.normalize();
    if (fixedLen != null) vMid.copy(a).addScaledVector(vDir, L * 0.5);
    else vMid.addVectors(a, b).multiplyScalar(0.5);
    mesh.position.copy(vMid);
    mesh.quaternion.setFromUnitVectors(upY, vDir);
    mesh.scale.y = L;
  }
  function mkSpanCyl(parent, partId, r, mat) {
    const m = addM(parent, K, partId, unitCyl, mat);
    m.scale.set(r, 1, r);
    return m;
  }

  // Carrier lifts slightly off tires when outrigger jacks extend
  const carrierLiftG = new THREE.Group();
  rootG.add(carrierLiftG);

  // ── 1. Multi-Axle Carrier Chassis & Road Cab ──
  const carG = K.group("carrier"); carrierLiftG.add(carG);
  // Twin heavy I-beam frame rails + steel deck
  for (const s of [-1, 1]) {
    addM(carG, K, "carrier", box(0.84, 0.055, 0.036), CMat.dark, [0.00, 0.135, s * 0.09]);
  }
  addM(carG, K, "carrier", box(0.82, 0.026, 0.26), CMat.yellow, [-0.01, 0.175, 0]);
  // Low-profile front road cab
  addM(carG, K, "carrier", box(0.18, 0.135, 0.24), CMat.amber, [0.34, 0.24, 0]);
  addM(carG, K, "carrier", box(0.012, 0.075, 0.21), CMat.glass, [0.432, 0.26, 0]); // windshield
  addM(carG, K, "carrier", box(0.025, 0.04, 0.26), CMat.dark, [0.438, 0.145, 0]); // front bumper
  for (const s of [-1, 1]) {
    addM(carG, K, "carrier", box(0.010, 0.020, 0.032), CMat.light, [0.445, 0.175, s * 0.085]); // headlights
    addM(carG, K, "carrier", box(0.012, 0.048, 0.010), CMat.dark, [0.41, 0.27, s * 0.135]); // mirrors
  }
  // 4 axles × 2 road wheels = 8 wheels
  for (const wx of [-0.30, -0.15, 0.12, 0.27]) {
    addM(carG, K, "carrier", cyl(0.018, 0.30, 10), CMat.dark, [wx, 0.088, 0], [PI / 2, 0, 0]);
    for (const s of [-1, 1]) {
      addM(carG, K, "carrier", cyl(0.086, 0.052, 20), CMat.tire, [wx, 0.088, s * 0.152], [PI / 2, 0, 0]);
      addM(carG, K, "carrier", cyl(0.046, 0.056, 16), CMat.rim, [wx, 0.088, s * 0.152], [PI / 2, 0, 0]);
      addM(carG, K, "carrier", cyl(0.018, 0.062, 10), CMat.dark, [wx, 0.088, s * 0.152], [PI / 2, 0, 0]);
    }
  }

  // ── 2. Four Hydraulic Outriggers (Beams, Vertical Jacks & Float Pads) ──
  const outG = K.group("outriggers"); carrierLiftG.add(outG);
  const outBeams = []; // { g, s, ram, pad }
  for (const ox of [-0.38, 0.01]) {
    // Fixed outrigger housing box across carrier
    addM(outG, K, "outriggers", box(0.072, 0.062, 0.29), CMat.dark, [ox, 0.145, 0]);
    for (const s of [-1, 1]) {
      const bg = new THREE.Group(); bg.position.set(ox, 0.145, s * 0.145); outG.add(bg);
      // Horizontal telescoping steel beam
      addM(bg, K, "outriggers", box(0.048, 0.046, 0.22), CMat.padYel, [0, 0, s * 0.05]);
      // Vertical jack cylinder barrel at beam tip
      addM(bg, K, "outriggers", cyl(0.022, 0.11, 14), CMat.dark, [0, -0.025, s * 0.155]);
      // Extending chrome jack ram + yellow float pad
      const ram = addM(bg, K, "outriggers", cyl(0.013, 0.12, 12), CMat.chrome, [0, -0.07, s * 0.155]);
      const pad = addM(bg, K, "outriggers", box(0.088, 0.016, 0.088), CMat.padYel, [0, -0.13, s * 0.155]);
      outBeams.push({ g: bg, s, ram, pad });
    }
  }

  // ── 3. Slewing Ring Bearing, Gear & Slew Motor ──
  const srG = K.group("slewRing"); carrierLiftG.add(srG);
  const SLEW_X = -0.09, SLEW_Y = 0.212;
  addM(srG, K, "slewRing", cyl(0.118, 0.042, 24), CMat.slate, [SLEW_X, SLEW_Y, 0]);
  addM(srG, K, "slewRing", cyl(0.128, 0.024, 24), CMat.dark, [SLEW_X, SLEW_Y, 0]);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    addM(srG, K, "slewRing", box(0.016, 0.024, 0.016), CMat.chrome, [SLEW_X + Math.cos(a) * 0.128, SLEW_Y, Math.sin(a) * 0.128], [0, -a, 0]);
  }
  // Hydraulic slew motor + pinion gear
  addM(srG, K, "slewRing", cyl(0.024, 0.085, 14), CMat.cyl, [SLEW_X + 0.135, SLEW_Y + 0.045, -0.05]);
  addM(srG, K, "slewRing", cyl(0.020, 0.028, 12), CMat.chrome, [SLEW_X + 0.135, SLEW_Y, -0.05]);

  // Rotating superstructure pivot
  const slewPiv = new THREE.Group();
  slewPiv.position.set(SLEW_X, SLEW_Y + 0.022, 0);
  carrierLiftG.add(slewPiv);

  // ── 4. Superstructure (Turntable) & Crane Operator Cab ──
  const supG = K.group("superstructure"); slewPiv.add(supG);
  addM(supG, K, "superstructure", box(0.36, 0.045, 0.22), CMat.yellow, [-0.04, 0.025, 0]);
  // Rear boom-foot pivot towers
  for (const s of [-1, 1]) {
    addM(supG, K, "superstructure", box(0.11, 0.15, 0.026), CMat.amber, [-0.14, 0.115, s * 0.068]);
  }
  addM(supG, K, "superstructure", cyl(0.018, 0.165, 14), CMat.chrome, [-0.155, 0.165, 0], [PI / 2, 0, 0]); // boom pivot pin
  // Side-mounted glass-front crane operator cab
  addM(supG, K, "superstructure", box(0.19, 0.17, 0.115), CMat.yellow, [0.03, 0.125, 0.145]);
  addM(supG, K, "superstructure", box(0.012, 0.11, 0.095), CMat.glass, [0.126, 0.135, 0.145]); // front glass
  addM(supG, K, "superstructure", box(0.14, 0.095, 0.012), CMat.glass, [0.04, 0.135, 0.204]); // side glass
  addM(supG, K, "superstructure", box(0.195, 0.016, 0.122), CMat.dark, [0.03, 0.214, 0.145]); // cab roof

  // ── 5. Rear Counterweight Slab Stack ──
  const cwG = K.group("counterweight"); slewPiv.add(cwG);
  for (let i = 0; i < 3; i++) {
    addM(cwG, K, "counterweight", box(0.105, 0.042, 0.24), i === 1 ? CMat.slate : CMat.cw, [-0.245, 0.045 + i * 0.045, 0]);
  }
  addM(cwG, K, "counterweight", box(0.012, 0.13, 0.245), CMat.padYel, [-0.298, 0.09, 0]); // rear warning stripe

  // ── 6. Hydraulic Hoist Winch Drum ──
  const winG = K.group("winch"); slewPiv.add(winG);
  const winchDrum = new THREE.Group(); winchDrum.position.set(-0.14, 0.092, -0.02); winG.add(winchDrum);
  addM(winchDrum, K, "winch", cyl(0.042, 0.105, 18), CMat.rope, [0, 0, 0], [PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    addM(winchDrum, K, "winch", cyl(0.056, 0.012, 18), CMat.cyl, [0, 0, s * 0.055], [PI / 2, 0, 0]);
  }
  addM(winG, K, "winch", cyl(0.030, 0.06, 14), CMat.cylLt, [-0.14, 0.092, -0.105], [PI / 2, 0, 0]); // hoist motor

  // ── 7. Boom Luffing (Derrick) Hydraulic Cylinder ──
  const lufG = K.group("luffCyl"); slewPiv.add(lufG);
  const lufBarrel = mkSpanCyl(lufG, "luffCyl", 0.026, CMat.cyl);
  const lufRod = mkSpanCyl(lufG, "luffCyl", 0.015, CMat.chrome);

  // Boom elevation pivot at rear of superstructure
  const boomPiv = new THREE.Group();
  boomPiv.position.set(-0.155, 0.165, 0);
  slewPiv.add(boomPiv);

  // ── 8. Base Boom Section & Internal Telescoping Cylinder ──
  const bbG = K.group("boomBase"); boomPiv.add(bbG);
  const BASE_LEN = 0.46;
  // Cutaway box-section base boom (top, bottom, back wall + front side frame ribs so inner tele cyl is visible!)
  addM(bbG, K, "boomBase", box(BASE_LEN, 0.016, 0.092), CMat.yellow, [BASE_LEN * 0.5, 0.046, 0]); // top plate
  addM(bbG, K, "boomBase", box(BASE_LEN, 0.016, 0.092), CMat.yellow, [BASE_LEN * 0.5, -0.046, 0]); // bottom plate
  addM(bbG, K, "boomBase", box(BASE_LEN, 0.092, 0.014), CMat.amber, [BASE_LEN * 0.5, 0, -0.042]); // far side wall
  addM(bbG, K, "boomBase", box(0.08, 0.092, 0.014), CMat.amber, [0.04, 0, 0.042]); // root wall
  addM(bbG, K, "boomBase", box(0.045, 0.104, 0.104), CMat.dark, [BASE_LEN - 0.015, 0, 0]); // wear-pad collar
  // Internal telescoping hydraulic cylinder visible inside base boom cutaway
  addM(bbG, K, "boomBase", cyl(0.017, 0.34, 14), CMat.cylLt, [0.22, 0, 0.005], [0, 0, PI / 2]);
  const teleRod = addM(bbG, K, "boomBase", cyl(0.010, 0.36, 12), CMat.chrome, [0.36, 0, 0.005], [0, 0, PI / 2]);

  // ── 9. Three Nested Telescopic Boom Sections ──
  const btG = K.group("boomTele"); boomPiv.add(btG);
  const sec1 = new THREE.Group(); btG.add(sec1);
  addM(sec1, K, "boomTele", box(0.36, 0.072, 0.072), CMat.tele1, [0.18, 0, 0]);
  addM(sec1, K, "boomTele", box(0.025, 0.080, 0.080), CMat.dark, [0.355, 0, 0]);

  const sec2 = new THREE.Group(); btG.add(sec2);
  addM(sec2, K, "boomTele", box(0.32, 0.056, 0.056), CMat.tele2, [0.16, 0, 0]);
  addM(sec2, K, "boomTele", box(0.022, 0.064, 0.064), CMat.dark, [0.315, 0, 0]);

  const sec3 = new THREE.Group(); btG.add(sec3);
  addM(sec3, K, "boomTele", box(0.28, 0.042, 0.042), CMat.tele3, [0.14, 0, 0]);

  // ── 10. Boom-Head Sheaves & Anti-Two-Block Limit Switch ──
  const bhG = K.group("boomHead"); sec3.add(bhG);
  addM(bhG, K, "boomHead", box(0.075, 0.066, 0.058), CMat.head, [0.305, 0.005, 0]);
  for (const sz of [-0.016, 0, 0.016]) {
    addM(bhG, K, "boomHead", cyl(0.028, 0.010, 16), CMat.dark, [0.335, 0.015, sz], [PI / 2, 0, 0]);
  }
  addM(bhG, K, "boomHead", cyl(0.010, 0.028, 10), CMat.red, [0.335, -0.042, 0.022]); // A2B switch weight

  // ── 11. Multi-Part Wire Rope Reeving (Winch -> Boom Head + 4 Vertical Falls) ──
  const wrG = K.group("wireRope"); slewPiv.add(wrG);
  const ropeTop = mkSpanCyl(wrG, "wireRope", 0.0045, CMat.rope);
  const ropeFalls = [];
  for (let i = 0; i < 4; i++) ropeFalls.push(mkSpanCyl(wrG, "wireRope", 0.0038, CMat.rope));

  // ── 12. Hook Block, Swivel Hook & Rigged Construction Load ──
  const hkG = K.group("hookBlock"); slewPiv.add(hkG);
  const hookPiv = new THREE.Group(); hkG.add(hookPiv);
  // Weighted yellow-and-black cheek-plate block
  addM(hookPiv, K, "hookBlock", box(0.044, 0.072, 0.052), CMat.padYel, [0, 0, 0]);
  addM(hookPiv, K, "hookBlock", box(0.046, 0.018, 0.054), CMat.dark, [0, 0.012, 0]);
  addM(hookPiv, K, "hookBlock", box(0.046, 0.018, 0.054), CMat.dark, [0, -0.016, 0]);
  // Forged swivel hook
  addM(hookPiv, K, "hookBlock", cyl(0.008, 0.032, 10), CMat.chrome, [0, -0.048, 0]);
  addM(hookPiv, K, "hookBlock", box(0.032, 0.014, 0.014), CMat.dark, [0.006, -0.068, 0]);
  addM(hookPiv, K, "hookBlock", box(0.014, 0.026, 0.014), CMat.dark, [0.020, -0.056, 0]);
  // Suspended steel construction crate / beam load (visible when picked)
  const loadG = new THREE.Group(); loadG.position.set(0, -0.145, 0); hookPiv.add(loadG);
  // Slings from hook to crate corners
  for (const [sx, sz] of [[-0.055, -0.04], [0.055, -0.04], [-0.055, 0.04], [0.055, 0.04]]) {
    const sl = mkSpanCyl(loadG, "hookBlock", 0.003, CMat.dark);
    placeSpan(sl, new THREE.Vector3(0, 0.075, 0), new THREE.Vector3(sx, 0.03, sz));
  }
  addM(loadG, K, "hookBlock", box(0.14, 0.075, 0.10), CMat.red, [0, -0.005, 0]);
  addM(loadG, K, "hookBlock", box(0.146, 0.016, 0.106), CMat.padYel, [0, 0.024, 0]);

  // ── 3D Auto-Sized Step Labels ──
  const lbG = new THREE.Group(); rootG.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · OUTRIGGERS EXTEND & LEVEL CARRIER", "#22c55e", 0, 0.62, 0, 0.28),
    mkLabel40(lbG, "2 · LUFFING CYLINDER RAISES BOOM", "#0ea5e9", 0, 0.88, 0, 0.28),
    mkLabel40(lbG, "3 · TELESCOPING CYLINDER EXTENDS BOOM", "#f59e0b", 0, 1.12, 0, 0.28),
    mkLabel40(lbG, "4 · WINCH HOISTS HOOK & PICKS LOAD", "#a855f7", 0, 1.12, 0, 0.28),
    mkLabel40(lbG, "5 · SLEWING RING SWINGS SUPERSTRUCTURE", "#f97316", 0, 1.12, 0, 0.28),
    mkLabel40(lbG, "6 · LOAD PLACED & COUNTERWEIGHT BALANCE", "#ef4444", 0, 1.12, 0, 0.28),
  ];

  const hud = makeMCraneHud();
  const CAMS = [
    [[0.00, 0.24, 0], 0.88, [0.72, 0.44, 0.96]], // Step 1: outriggers & carrier
    [[0.04, 0.36, 0], 1.00, [0.68, 0.36, 1.00]], // Step 2: luffing boom up
    [[0.06, 0.42, 0], 1.24, [0.65, 0.30, 1.02]], // Step 3: full extended telescopic boom framed
    [[0.08, 0.42, 0], 1.26, [0.70, 0.32, 0.98]], // Step 4: winch hoisting load framed
    [[0.04, 0.42, 0], 1.28, [0.78, 0.38, 0.92]], // Step 5: slewing superstructure framed
    [[0.04, 0.40, 0], 1.26, [0.75, 0.36, 0.95]], // Step 6: load placed & stability framed
  ];

  let lastT = 0;

  return {
    K, deskLift: 0.02, deskZoom: 1.62, closeup: "slewRing", closeDir: [0.65, 0.45, 0.95], steps: MCRANE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      carrier:        [0, -0.12, 0],
      outriggers:     [0, -0.08, 0.12],
      slewRing:       [0, -0.02, 0.10],
      superstructure: [0, 0.06, 0.10],
      counterweight:  [-0.22, 0.06, 0],
      winch:          [-0.12, 0.12, -0.12],
      luffCyl:        [0.06, 0.03, 0.12],
      boomBase:       [0.04, 0.08, 0],
      boomTele:       [0.06, -0.04, 0.06],
      boomHead:       [0.06, -0.08, 0.08],
      wireRope:       [0.10, 0.06, 0.10],
      hookBlock:      [0.14, -0.08, 0.12],
    },
    animate(t) {
      const p = ((t % MCRANE_T) + MCRANE_T) % MCRANE_T;
      const S = mcraneState(p);
      const dt = Math.abs(t - lastT) < 0.25 ? Math.max(0.001, Math.abs(t - lastT)) : 0.016;
      lastT = t;

      // 1. Outriggers extend horizontally, then vertical jacks lift carrier level off tires
      const liftY = S.outJack * 0.032;
      carrierLiftG.position.y = liftY;
      for (const ob of outBeams) {
        ob.g.position.z = ob.s * (0.145 + 0.145 * S.outBeam);
        const jackDrop = 0.055 + 0.082 * S.outJack;
        ob.ram.position.y = -0.03 - jackDrop * 0.5;
        ob.pad.position.y = -0.137 - liftY * 0.0 - (0.032 * S.outJack);
      }

      // 2. Superstructure slewing rotation
      slewPiv.rotation.y = S.slew;

      // 3. Boom luffing elevation (6 deg -> 54 deg)
      const ang = (6 + 42 * S.luff) * (PI / 180);
      boomPiv.rotation.z = ang;

      // 4. Dynamic luffing cylinder (turntable front clevis -> underside of base boom)
      const cA = Math.cos(ang), sA = Math.sin(ang);
      vA.set(0.055, 0.045, 0);
      vB.set(-0.155 + 0.24 * cA - (-0.045) * sA, 0.165 + 0.24 * sA + (-0.045) * cA, 0);
      placeSpan(lufBarrel, vA, vB, 0.17);
      placeSpan(lufRod, vA, vB);

      // 5. Telescoping 3 nested boom sections
      const e = S.tele;
      sec1.position.x = 0.08 + 0.11 * e;
      sec2.position.x = 0.11 + 0.22 * e;
      sec3.position.x = 0.14 + 0.33 * e;
      teleRod.position.x = 0.26 + 0.16 * e;

      // 6. Boom-head tip position in slewPiv space -> wire rope & hook block
      const tipLocalX = sec3.position.x + 0.335;
      const tipLocalY = 0.015;
      const tipX = -0.155 + tipLocalX * cA - tipLocalY * sA;
      const tipY = 0.165 + tipLocalX * sA + tipLocalY * cA;

      // Winch drum to boom-head top rope
      placeSpan(ropeTop, new THREE.Vector3(-0.14, 0.135, 0), new THREE.Vector3(tipX, tipY + 0.025, 0));

      // Hook block vertical position (always stays cleanly above ground y = 0.19 in slewPiv space)
      const minHookY = -0.02;
      const maxHookY = Math.max(0.05, tipY - 0.12);
      const hookY = maxHookY - S.hookDown * (maxHookY - minHookY);
      hookPiv.position.set(tipX, hookY, 0);

      // 4 vertical wire-rope falls between boom-head sheaves and hook block
      for (let i = 0; i < 4; i++) {
        const dz = (i - 1.5) * 0.011;
        placeSpan(ropeFalls[i], new THREE.Vector3(tipX, tipY, dz), new THREE.Vector3(tipX, hookY + 0.032, dz));
      }

      // Winch drum spin while paying out or hoisting
      if (S.ph === 3 || S.ph === 5) winchDrum.rotation.z += dt * 4.5;

      // Load visibility (rigged on hook during pickup, slew, and placement)
      loadG.visible = S.hasLoad > 0.05 || S.ph >= 3;

      // 7. Auto-sized 3D step labels cleanly above boom tip
      const topY = Math.max(0.54, SLEW_Y + tipY + 0.09);
      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = topY; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ═══════════════════════════════════════════════════════════════════════════
// v85: Ready-Mix Concrete Mixer Truck (水泥車 / 預拌混凝土車) — 12 clickable parts
// ═══════════════════════════════════════════════════════════════════════════
export function buildMixerTruck() {
  const K = new Kit();
  const rootG = K.root;
  const PI = Math.PI;
  const P = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.42, roughness: 0.40, ...o });
  const MMat = {
    white:   P(0xf1f5f9, { metalness: 0.18, roughness: 0.34 }),
    blue:    P(0x0ea5e9, { metalness: 0.28, roughness: 0.34 }),
    blueDk:  P(0x0284c7, { metalness: 0.42, roughness: 0.32 }),
    sky:     P(0x38bdf8, { metalness: 0.32, roughness: 0.30 }),
    dark:    P(0x1e293b, { metalness: 0.58, roughness: 0.44 }),
    slate:   P(0x475569, { metalness: 0.60, roughness: 0.40 }),
    orange:  P(0xf97316, { metalness: 0.30, roughness: 0.36 }),
    amber:   P(0xf59e0b, { metalness: 0.32, roughness: 0.36 }),
    yellow:  P(0xeab308, { metalness: 0.28, roughness: 0.36 }),
    chrome:  P(0xe2e8f0, { metalness: 0.88, roughness: 0.16 }),
    tire:    P(0x18181b, { metalness: 0.08, roughness: 0.88 }),
    rim:     P(0xcbd5e1, { metalness: 0.62, roughness: 0.30 }),
    glass:   P(0x38bdf8, { metalness: 0.20, roughness: 0.12, transparent: true, opacity: 0.52 }),
    conc:    P(0x94a3b8, { metalness: 0.06, roughness: 0.88 }),
    concDk:  P(0x64748b, { metalness: 0.06, roughness: 0.90 }),
    water:   P(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.35, transparent: true, opacity: 0.82 }),
    red:     P(0xef4444, { metalness: 0.30, roughness: 0.38 }),
    light:   P(0xfef08a, { emissive: 0xfde047, emissiveIntensity: 0.45, roughness: 0.2 }),
  };

  // Floor reference ring
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.74, 0.76, 60),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.20, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -PI / 2; floorRing.position.y = 0.002;
  rootG.add(floorRing);

  const unitCyl = cyl(1, 1, 14);
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vDir = new THREE.Vector3(), vMid = new THREE.Vector3();
  const upY = new THREE.Vector3(0, 1, 0);
  function placeSpan(mesh, a, b, fixedLen = null) {
    vDir.subVectors(b, a);
    const L = fixedLen != null ? fixedLen : vDir.length();
    if (L < 1e-5) return;
    vDir.normalize();
    if (fixedLen != null) vMid.copy(a).addScaledVector(vDir, L * 0.5);
    else vMid.addVectors(a, b).multiplyScalar(0.5);
    mesh.position.copy(vMid);
    mesh.quaternion.setFromUnitVectors(upY, vDir);
    mesh.scale.y = L;
  }
  function mkSpanCyl(parent, partId, r, mat) {
    const m = addM(parent, K, partId, unitCyl, mat);
    m.scale.set(r, 1, r);
    return m;
  }

  // ── 1. 4-Axle Truck Chassis & Subframe ──
  const chG = K.group("chassis"); rootG.add(chG);
  for (const s of [-1, 1]) {
    addM(chG, K, "chassis", box(0.88, 0.048, 0.030), MMat.dark, [0.00, 0.132, s * 0.095]); // main frame rails
    addM(chG, K, "chassis", box(0.66, 0.028, 0.032), MMat.slate, [0.10, 0.168, s * 0.095]); // mixer subframe rails
    // Rear tandem fender & mudflaps
    addM(chG, K, "chassis", box(0.32, 0.016, 0.075), MMat.slate, [0.22, 0.195, s * 0.155]);
    addM(chG, K, "chassis", box(0.010, 0.08, 0.068), MMat.dark, [0.38, 0.145, s * 0.155]);
  }
  for (const cx of [-0.36, -0.10, 0.18, 0.40]) {
    addM(chG, K, "chassis", box(0.034, 0.040, 0.20), MMat.dark, [cx, 0.132, 0]);
  }
  addM(chG, K, "chassis", box(0.030, 0.044, 0.28), MMat.dark, [0.435, 0.125, 0]); // rear bumper

  // ── 2. Forward-Control Truck Cab ──
  const cabG = K.group("cab"); rootG.add(cabG);
  addM(cabG, K, "cab", box(0.20, 0.23, 0.25), MMat.white, [-0.35, 0.275, 0]);
  addM(cabG, K, "cab", box(0.204, 0.065, 0.254), MMat.blue, [-0.35, 0.205, 0]); // blue stripe band
  addM(cabG, K, "cab", box(0.012, 0.095, 0.22), MMat.glass, [-0.452, 0.315, 0]); // windshield
  addM(cabG, K, "cab", box(0.012, 0.055, 0.17), MMat.dark, [-0.452, 0.215, 0]); // grille
  addM(cabG, K, "cab", box(0.030, 0.042, 0.265), MMat.dark, [-0.455, 0.148, 0]); // front bumper
  for (const s of [-1, 1]) {
    addM(cabG, K, "cab", box(0.010, 0.022, 0.034), MMat.light, [-0.458, 0.185, s * 0.09]); // headlights
    addM(cabG, K, "cab", box(0.014, 0.065, 0.012), MMat.dark, [-0.42, 0.32, s * 0.145]); // mirrors
    addM(cabG, K, "cab", box(0.11, 0.08, 0.010), MMat.glass, [-0.35, 0.315, s * 0.128]); // side windows
  }

  // ── 3. Four-Axle Road Wheels & Bogies ──
  const whG = K.group("wheels"); rootG.add(whG);
  for (const wx of [-0.33, -0.17, 0.15, 0.29]) {
    addM(whG, K, "wheels", cyl(0.018, 0.31, 10), MMat.dark, [wx, 0.088, 0], [PI / 2, 0, 0]);
    for (const s of [-1, 1]) {
      addM(whG, K, "wheels", cyl(0.086, 0.052, 20), MMat.tire, [wx, 0.088, s * 0.158], [PI / 2, 0, 0]);
      addM(whG, K, "wheels", cyl(0.046, 0.056, 16), MMat.rim, [wx, 0.088, s * 0.158], [PI / 2, 0, 0]);
      addM(whG, K, "wheels", cyl(0.018, 0.062, 10), MMat.dark, [wx, 0.088, s * 0.158], [PI / 2, 0, 0]);
    }
  }

  // ── 4. PTO, Hydraulic Pump, Hydraulic Motor & Planetary Gearbox ──
  const hdG = K.group("hydDrive"); rootG.add(hdG);
  // PTO + variable-displacement hydraulic pump on chassis side
  addM(hdG, K, "hydDrive", box(0.085, 0.065, 0.070), MMat.blueDk, [-0.21, 0.135, 0.125]);
  addM(hdG, K, "hydDrive", cyl(0.026, 0.095, 14), MMat.blue, [-0.15, 0.135, 0.125], [0, 0, PI / 2]);
  // High-pressure hydraulic hoses up to motor
  addM(hdG, K, "hydDrive", cyl(0.008, 0.15, 8), MMat.dark, [-0.17, 0.20, 0.09], [0.35, 0, 0.15]);
  addM(hdG, K, "hydDrive", cyl(0.008, 0.15, 8), MMat.red, [-0.19, 0.20, 0.09], [0.35, 0, -0.10]);
  // Hydraulic motor + front planetary gearbox driving drum nose (tilted at +14 deg = 0.24 rad)
  const gboxG = new THREE.Group(); gboxG.position.set(-0.175, 0.265, 0); gboxG.rotation.z = 0.24; hdG.add(gboxG);
  addM(gboxG, K, "hydDrive", cyl(0.036, 0.085, 16), MMat.blue, [-0.055, 0, 0], [0, 0, PI / 2]); // hydraulic motor
  addM(gboxG, K, "hydDrive", cyl(0.062, 0.075, 18), MMat.blueDk, [0.015, 0, 0], [0, 0, PI / 2]); // planetary gearbox housing

  // ── 5. Front Support Pedestal & Rear Support Rollers ──
  const pedG = K.group("pedestal"); rootG.add(pedG);
  // Front welded steel A-frame pedestal supporting gearbox & water tank
  for (const s of [-1, 1]) {
    addM(pedG, K, "pedestal", box(0.055, 0.26, 0.032), MMat.slate, [-0.19, 0.295, s * 0.095], [0, 0, -0.10]);
  }
  addM(pedG, K, "pedestal", box(0.075, 0.036, 0.23), MMat.dark, [-0.19, 0.415, 0]); // top pedestal crossbeam
  // Rear steel support cradle + twin forged steel support rollers under drum track ring
  for (const s of [-1, 1]) {
    addM(pedG, K, "pedestal", box(0.065, 0.17, 0.036), MMat.slate, [0.275, 0.255, s * 0.105]);
    const roller = addM(pedG, K, "pedestal", cyl(0.036, 0.044, 16), MMat.chrome, [0.275, 0.295, s * 0.115], [0, 0, PI / 2 + 0.24]);
    addM(pedG, K, "pedestal", cyl(0.014, 0.062, 10), MMat.dark, [0.275, 0.295, s * 0.115], [0, 0, PI / 2 + 0.24]);
  }
  addM(pedG, K, "pedestal", box(0.075, 0.030, 0.24), MMat.dark, [0.275, 0.18, 0]);

  // ── 6. Pear-Shaped Rotating Mixing Drum (Tilted +14 deg with Cutaway Window) ──
  const drumPivot = new THREE.Group();
  drumPivot.position.set(-0.145, 0.272, 0);
  drumPivot.rotation.z = 0.24; // ~13.8 deg upward toward rear mouth
  rootG.add(drumPivot);

  const drumG = K.group("drum"); drumPivot.add(drumG);
  const drumSpin = new THREE.Group(); drumG.add(drumSpin);
  const OPEN = PI * 1.38; // cutaway arc leaving ~112 deg open on viewer side (+Z) to see spiral fins & concrete!
  // Front nose cone (x: 0..0.14)
  const frontCone = new THREE.CylinderGeometry(0.165, 0.072, 0.145, 24, 1, false, 0.85, OPEN);
  addM(drumSpin, K, "drum", frontCone, MMat.white, [0.072, 0, 0], [0, 0, -PI / 2]);
  // Cylindrical belly (x: 0.145..0.345)
  const bellyGeo = new THREE.CylinderGeometry(0.165, 0.165, 0.20, 24, 1, true, 0.85, OPEN);
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.18, roughness: 0.34, side: THREE.DoubleSide });
  addM(drumSpin, K, "drum", bellyGeo, bellyMat, [0.245, 0, 0], [0, 0, -PI / 2]);
  // Blue safety stripe band around belly
  const stripeGeo = new THREE.CylinderGeometry(0.169, 0.169, 0.045, 24, 1, true, 0.85, OPEN);
  addM(drumSpin, K, "drum", stripeGeo, MMat.blue, [0.245, 0, 0], [0, 0, -PI / 2]);
  // Tapered rear discharge cone (x: 0.345..0.555)
  const rearCone = new THREE.CylinderGeometry(0.095, 0.165, 0.21, 24, 1, true, 0.85, OPEN);
  addM(drumSpin, K, "drum", rearCone, bellyMat, [0.450, 0, 0], [0, 0, -PI / 2]);
  // Welded steel roller track ring riding directly on rear support rollers!
  addM(drumSpin, K, "drum", new THREE.TorusGeometry(0.145, 0.012, 10, 28), MMat.dark, [0.425, 0, 0], [0, PI / 2, 0]);
  // Rear discharge mouth collar
  addM(drumSpin, K, "drum", new THREE.TorusGeometry(0.095, 0.009, 10, 24), MMat.slate, [0.555, 0, 0], [0, PI / 2, 0]);

  // ── 7. Twin Helical (Archimedean Spiral) Mixing Fins (Clearly Visible in Cutaway!) ──
  const finG = K.group("spiralFins"); drumPivot.add(finG);
  const finSpin = new THREE.Group(); finG.add(finSpin);
  for (let start = 0; start < 2; start++) {
    const N = 26;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1); // 0 = front nose, 1 = rear mouth
      const x = 0.06 + u * 0.48;
      const rOuter = u < 0.22 ? 0.085 + (u / 0.22) * 0.072 : u < 0.62 ? 0.155 : 0.155 - ((u - 0.62) / 0.38) * 0.065;
      const rMid = rOuter - 0.026;
      const ang = start * PI + u * TAU * 2.15;
      addM(finSpin, K, "spiralFins", box(0.012, 0.052, 0.046), start === 0 ? MMat.blueDk : MMat.orange, [
        x, Math.cos(ang) * rMid, Math.sin(ang) * rMid
      ], [ang, 0.42, 0]);
    }
  }
  // Animated concrete mix clumps inside the drum (visibly move inward during forward & outward during reverse!)
  const mixClumps = [];
  for (let i = 0; i < 10; i++) {
    const cl = addM(drumPivot, K, "spiralFins", box(0.058, 0.046, 0.062), i % 2 ? MMat.conc : MMat.concDk, [0.18, -0.08, 0]);
    mixClumps.push(cl);
  }

  // ── 8. Pressurized Water Tank & Delivery Pipe ──
  const wtG = K.group("waterTank"); rootG.add(wtG);
  addM(wtG, K, "waterTank", cyl(0.062, 0.26, 18), MMat.sky, [-0.19, 0.475, 0], [PI / 2, 0, 0]);
  addM(wtG, K, "waterTank", cyl(0.018, 0.032, 10), MMat.dark, [-0.19, 0.545, 0]); // pressure cap
  // Overhead steel water delivery pipe running back to charging hopper
  addM(wtG, K, "waterTank", cyl(0.008, 0.60, 10), MMat.chrome, [0.11, 0.535, -0.09], [0, 0, PI / 2]);
  addM(wtG, K, "waterTank", cyl(0.008, 0.09, 10), MMat.chrome, [0.41, 0.50, -0.09]);
  // Animated water spray drops in Step 4
  const waterDrops = [];
  for (let i = 0; i < 5; i++) {
    const wd = addM(wtG, K, "waterTank", cyl(0.008, 0.026, 8), MMat.water, [0.41, 0.45, -0.04]);
    wd.visible = false;
    waterDrops.push(wd);
  }

  // ── 9. Rear Charging Hopper (Loading Funnel) ──
  const chHopG = K.group("chargeHopper"); rootG.add(chHopG);
  addM(chHopG, K, "chargeHopper", new THREE.CylinderGeometry(0.095, 0.048, 0.13, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.32, roughness: 0.36, side: THREE.DoubleSide }), [0.435, 0.525, 0]);
  addM(chHopG, K, "chargeHopper", box(0.06, 0.09, 0.08), MMat.amber, [0.405, 0.455, 0], [0, 0, 0.38]); // feed neck into drum
  // Animated charging concrete drops in Step 1
  const chargeDrops = [];
  for (let i = 0; i < 4; i++) {
    const cd = addM(chHopG, K, "chargeHopper", box(0.042, 0.036, 0.042), i % 2 ? MMat.conc : MMat.concDk, [0.435, 0.62, 0]);
    cd.visible = false;
    chargeDrops.push(cd);
  }

  // ── 10. Discharge Collection Hopper ──
  const disHopG = K.group("dischargeHopper"); rootG.add(disHopG);
  addM(disHopG, K, "dischargeHopper", box(0.11, 0.11, 0.15), MMat.slate, [0.435, 0.355, 0], [0, 0, -0.25]);
  addM(disHopG, K, "dischargeHopper", box(0.09, 0.04, 0.13), MMat.dark, [0.445, 0.305, 0]);

  // ── 11. Pivoting Swinging Chute, Extensions & Lift Cylinder ──
  const chuteG = K.group("swingChute"); rootG.add(chuteG);
  const chutePiv = new THREE.Group(); chutePiv.position.set(0.455, 0.295, 0); chuteG.add(chutePiv);
  // Main curved steel discharge trough + clip-on extension chute
  addM(chutePiv, K, "swingChute", box(0.28, 0.018, 0.095), MMat.orange, [0.135, -0.055, 0], [0, 0, -0.38]);
  for (const s of [-1, 1]) {
    addM(chutePiv, K, "swingChute", box(0.28, 0.044, 0.012), MMat.orange, [0.135, -0.038, s * 0.048], [0, 0, -0.38]);
  }
  // Clip-on extension chute attached at tip
  addM(chutePiv, K, "swingChute", box(0.18, 0.016, 0.082), MMat.amber, [0.335, -0.135, 0], [0, 0, -0.38]);
  // Spare extension chute stowed on chassis fender
  addM(chuteG, K, "swingChute", box(0.20, 0.024, 0.072), MMat.amber, [0.22, 0.225, 0.175]);
  // Hydraulic chute lift cylinder (dynamic via placeSpan)
  const chuteCylBar = mkSpanCyl(chuteG, "swingChute", 0.014, MMat.blueDk);
  const chuteCylRod = mkSpanCyl(chuteG, "swingChute", 0.008, MMat.chrome);
  // Animated flowing concrete stream sliding down swinging chute in Step 6!
  const pourDrops = [];
  for (let i = 0; i < 6; i++) {
    const pd = addM(chutePiv, K, "swingChute", box(0.046, 0.028, 0.058), i % 2 ? MMat.conc : MMat.concDk, [0.1, -0.02, 0]);
    pd.visible = false;
    pourDrops.push(pd);
  }

  // ── 12. Rear Control Levers, Access Ladder & Inspection Platform ──
  const rcG = K.group("rearControls"); rootG.add(rcG);
  // Steel access ladder on rear side
  for (const dz of [-0.032, 0.032]) {
    addM(rcG, K, "rearControls", cyl(0.007, 0.36, 8), MMat.yellow, [0.435, 0.33, 0.155 + dz]);
  }
  for (let i = 0; i < 5; i++) {
    addM(rcG, K, "rearControls", cyl(0.005, 0.068, 8), MMat.yellow, [0.435, 0.19 + i * 0.068, 0.155], [PI / 2, 0, 0]);
  }
  // Upper inspection platform + safety railing beside charging hopper
  addM(rcG, K, "rearControls", box(0.11, 0.014, 0.12), MMat.dark, [0.435, 0.505, 0.155]);
  addM(rcG, K, "rearControls", box(0.11, 0.010, 0.010), MMat.yellow, [0.435, 0.585, 0.21]);
  addM(rcG, K, "rearControls", cyl(0.006, 0.085, 8), MMat.yellow, [0.485, 0.545, 0.21]);
  addM(rcG, K, "rearControls", cyl(0.006, 0.085, 8), MMat.yellow, [0.385, 0.545, 0.21]);
  // Rear control box + animated direction/RPM lever
  addM(rcG, K, "rearControls", box(0.055, 0.065, 0.055), MMat.dark, [0.425, 0.22, -0.15]);
  const revLever = new THREE.Group(); revLever.position.set(0.425, 0.25, -0.15); rcG.add(revLever);
  addM(revLever, K, "rearControls", cyl(0.006, 0.095, 8), MMat.chrome, [0, 0.048, 0]);
  addM(revLever, K, "rearControls", new THREE.SphereGeometry(0.015, 10, 10), MMat.red, [0, 0.098, 0]);

  // ── 3D Auto-Sized Step Labels ──
  const lbG = new THREE.Group(); rootG.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · CONCRETE CHARGED INTO REAR HOPPER", "#22c55e", 0.02, 0.72, 0, 0.28),
    mkLabel40(lbG, "2 · PTO → PUMP → MOTOR → GEARBOX", "#0ea5e9", 0.02, 0.72, 0, 0.28),
    mkLabel40(lbG, "3 · FORWARD ROTATION: INWARD MIXING", "#f59e0b", 0.02, 0.72, 0, 0.28),
    mkLabel40(lbG, "4 · WATER TANK ADDS WATER & RINSES", "#38bdf8", 0.02, 0.72, 0, 0.28),
    mkLabel40(lbG, "5 · REVERSE ROTATION: SCREWS CONCRETE OUT", "#a855f7", 0.02, 0.72, 0, 0.28),
    mkLabel40(lbG, "6 · DISCHARGE DOWN SWINGING CHUTE", "#ef4444", 0.02, 0.72, 0, 0.28),
  ];

  const hud = makeMixerHud();
  const CAMS = [
    [[0.04, 0.28, 0], 0.90, [0.55, 0.42, 0.98]], // Step 1: full truck + rear charging hopper
    [[-0.02, 0.26, 0], 0.88, [-0.35, 0.38, 1.05]], // Step 2: PTO, pump, motor & gearbox side
    [[0.04, 0.28, 0], 0.88, [0.22, 0.36, 1.08]], // Step 3: cutaway drum & spiral fins inward mix
    [[0.02, 0.30, 0], 0.90, [0.35, 0.42, 1.02]], // Step 4: water tank & overhead pipe
    [[0.06, 0.28, 0], 0.90, [0.42, 0.38, 1.02]], // Step 5: reverse rotation screwing concrete out
    [[0.10, 0.26, 0], 0.94, [0.68, 0.38, 0.95]], // Step 6: swinging chute discharge framed
  ];

  let spinAng = 0, lastT = 0;

  return {
    K, deskLift: 0.05, deskZoom: 1.28, closeup: "spiralFins", closeDir: [0.25, 0.38, 1.05], steps: MIXER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis:         [0, -0.12, 0],
      wheels:          [0, -0.18, 0.04],
      cab:             [-0.18, 0.04, 0],
      hydDrive:        [-0.10, 0.02, 0.14],
      pedestal:        [0, -0.04, -0.12],
      drum:            [0.02, 0.12, -0.04],
      spiralFins:      [0.02, 0.12, 0.14],
      waterTank:       [-0.10, 0.18, 0],
      chargeHopper:    [0.14, 0.18, 0],
      dischargeHopper: [0.14, 0.04, 0.08],
      swingChute:      [0.24, -0.06, 0.06],
      rearControls:    [0.16, 0.08, 0.14],
    },
    animate(t) {
      const p = ((t % MIXER_T) + MIXER_T) % MIXER_T;
      const S = mixerState(p);
      const dt = Math.abs(t - lastT) < 0.25 ? Math.max(0.001, Math.abs(t - lastT)) : 0.016;
      lastT = t;

      // 1. Rotate drum & twin Archimedean spiral fins together (forward = +, reverse = -)
      spinAng += (S.rpm / 60) * TAU * dt * 2.2;
      drumSpin.rotation.x = spinAng;
      finSpin.rotation.x = spinAng;

      // 2. Concrete clumps inside drum visibly flow INWARD (-X) during forward and OUTWARD (+X) during reverse!
      const flowDir = S.rpm >= 0 ? -1 : 1;
      for (let i = 0; i < mixClumps.length; i++) {
        const cl = mixClumps[i];
        const u = ((i / mixClumps.length + p * 0.18 * flowDir) % 1 + 1) % 1;
        const cx = 0.10 + u * 0.38;
        const tumble = Math.sin(p * 3.5 + i * 1.3) * 0.045;
        cl.position.set(cx, -0.075 + Math.abs(tumble) * 0.4, tumble);
        cl.rotation.set(p * 2 + i, i, p * 1.5);
      }

      // 3. Step 1: Concrete dropping into charging hopper
      for (let i = 0; i < chargeDrops.length; i++) {
        const cd = chargeDrops[i];
        cd.visible = S.loadIn > 0.05;
        if (cd.visible) {
          const u = ((p * 2.0 + i * 0.25) % 1);
          cd.position.set(0.435 + (i % 2 - 0.5) * 0.02, 0.66 - u * 0.18, (i - 1.5) * 0.015);
        }
      }

      // 4. Step 4: Water droplets spraying from overhead water pipe into hopper
      for (let i = 0; i < waterDrops.length; i++) {
        const wd = waterDrops[i];
        wd.visible = S.waterAdd > 0.05;
        if (wd.visible) {
          const u = ((p * 2.6 + i * 0.2) % 1);
          wd.position.set(0.415, 0.49 - u * 0.11, -0.06 + u * 0.06);
        }
      }

      // 5. Swinging chute horizontal sweep + hydraulic lift cylinder
      chutePiv.rotation.y = S.chuteSwing;
      chutePiv.rotation.z = -S.chuteTilt;
      const cs = Math.cos(S.chuteSwing), sn = Math.sin(S.chuteSwing);
      vA.set(0.43, 0.16, 0);
      vB.set(0.455 + 0.14 * cs, 0.23 - S.chuteTilt * 0.12, -0.14 * sn);
      placeSpan(chuteCylBar, vA, vB, 0.085);
      placeSpan(chuteCylRod, vA, vB);

      // 6. Step 6: Wet concrete flowing down the swinging chute & pouring out the tip!
      for (let i = 0; i < pourDrops.length; i++) {
        const pd = pourDrops[i];
        pd.visible = S.pour > 0.05;
        if (pd.visible) {
          const u = ((p * 1.9 + i / pourDrops.length) % 1);
          if (u < 0.78) {
            const s = u / 0.78;
            pd.position.set(0.03 + s * 0.39, 0.00 - s * 0.155, 0);
          } else {
            const f = (u - 0.78) / 0.22;
            pd.position.set(0.42 + f * 0.05, -0.155 - f * f * 0.13, 0);
          }
        }
      }

      // 7. Rear control lever flips between Forward (+) and Reverse (-)
      revLever.rotation.z = S.rpm >= 0 ? 0.35 : -0.35;

      // 8. Step labels + 2D HUD
      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.70 + drumG.position.y * 0.6; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ═══ v86: HYDRAULIC CRAWLER EXCAVATOR (挖土機 / 液壓履帶式挖掘機) ═══════════════
export function buildExcavator() {
  const K = new Kit();
  const rootG = K.root;
  const PI = Math.PI;
  const P = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.42, roughness: 0.40, ...o });
  const EMat = {
    yellow:   P(0xeab308, { metalness: 0.26, roughness: 0.34 }),
    amber:    P(0xd97706, { metalness: 0.30, roughness: 0.36 }),
    dark:     P(0x1e293b, { metalness: 0.56, roughness: 0.44 }),
    slate:    P(0x334155, { metalness: 0.58, roughness: 0.40 }),
    steel:    P(0x64748b, { metalness: 0.68, roughness: 0.34 }),
    chrome:   P(0xe2e8f0, { metalness: 0.90, roughness: 0.14 }),
    track:    P(0x18181b, { metalness: 0.32, roughness: 0.72 }),
    glass:    P(0x38bdf8, { metalness: 0.18, roughness: 0.12, transparent: true, opacity: 0.52 }),
    hose:     P(0x0f172a, { metalness: 0.18, roughness: 0.76 }),
    hydBlue:  P(0x0284c7, { metalness: 0.44, roughness: 0.32 }),
    hydRed:   P(0xdc2626, { metalness: 0.38, roughness: 0.36 }),
    brass:    P(0xf59e0b, { metalness: 0.74, roughness: 0.26 }),
    dirt:     P(0x78350f, { metalness: 0.04, roughness: 0.92 }),
    dirtLt:   P(0x92400e, { metalness: 0.04, roughness: 0.90 }),
    beacon:   P(0xf97316, { emissive: 0xf97316, emissiveIntensity: 0.65, roughness: 0.2 }),
  };

  // Floor reference ring + dig earth mound (+X) & dump pile (-Z)
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 0.78, 64),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.20, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -PI / 2; floorRing.position.y = 0.002;
  rootG.add(floorRing);

  const digMound = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, PI * 2, 0, PI * 0.5), EMat.dirt);
  digMound.scale.set(1.15, 0.38, 1.0); digMound.position.set(0.64, 0.0, 0.0); rootG.add(digMound);

  const dumpPile = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10, 0, PI * 2, 0, PI * 0.5), EMat.dirtLt);
  dumpPile.scale.set(1.0, 0.34, 1.0); dumpPile.position.set(0.20, 0.0, -0.58); rootG.add(dumpPile);

  const unitCyl = cyl(1, 1, 14);
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vDir = new THREE.Vector3(), vMid = new THREE.Vector3();
  const upY = new THREE.Vector3(0, 1, 0);
  function placeSpan(mesh, a, b, fixedLen = null) {
    vDir.subVectors(b, a);
    const L = fixedLen != null ? fixedLen : vDir.length();
    if (L < 1e-5) return;
    vDir.normalize();
    if (fixedLen != null) vMid.copy(a).addScaledVector(vDir, L * 0.5);
    else vMid.addVectors(a, b).multiplyScalar(0.5);
    mesh.position.copy(vMid);
    mesh.quaternion.setFromUnitVectors(upY, vDir);
    mesh.scale.y = L;
  }
  function mkSpanCyl(parent, partId, r, mat) {
    const m = addM(parent, K, partId, unitCyl, mat);
    m.scale.set(r, 1, r);
    return m;
  }

  // Base group (crawls along X in Step 2)
  const baseG = new THREE.Group();
  rootG.add(baseG);

  // ── 1. Crawler Undercarriage & Track Frame ──
  const underG = K.group("undercarriage"); baseG.add(underG);
  addM(underG, K, "undercarriage", box(0.24, 0.065, 0.28), EMat.dark, [0, 0.115, 0]);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addM(underG, K, "undercarriage", box(0.18, 0.052, 0.065), EMat.dark, [sx * 0.09, 0.105, sz * 0.12], [0, sx * sz * -0.45, 0]);
    }
  }
  const idlerMeshes = [];
  for (const sz of [-1, 1]) {
    const tz = sz * 0.21;
    addM(underG, K, "undercarriage", box(0.50, 0.068, 0.068), EMat.slate, [0, 0.095, tz]);
    addM(underG, K, "undercarriage", box(0.08, 0.044, 0.042), EMat.steel, [0.22, 0.092, tz]);
    const idG = new THREE.Group(); idG.position.set(0.275, 0.086, tz); underG.add(idG);
    addM(idG, K, "undercarriage", cyl(0.062, 0.058, 18), EMat.steel, [0, 0, 0], [PI / 2, 0, 0]);
    idlerMeshes.push(idG);
    for (let i = 0; i < 6; i++) {
      addM(underG, K, "undercarriage", cyl(0.025, 0.064, 12), EMat.dark, [-0.19 + i * 0.076, 0.046, tz], [PI / 2, 0, 0]);
    }
    for (const cx of [-0.09, 0.11]) {
      addM(underG, K, "undercarriage", cyl(0.020, 0.060, 12), EMat.steel, [cx, 0.145, tz], [PI / 2, 0, 0]);
    }
  }

  // ── 2. Crawler Tracks & Travel Motors ──
  const tracksG = K.group("tracks"); baseG.add(tracksG);
  const sprocketMeshes = [];
  const trackShoeGroups = [];
  for (const sz of [-1, 1]) {
    const tz = sz * 0.21;
    addM(tracksG, K, "tracks", cyl(0.050, 0.055, 16), EMat.dark, [-0.265, 0.086, tz - sz * 0.04], [PI / 2, 0, 0]);
    const sprG = new THREE.Group(); sprG.position.set(-0.265, 0.086, tz); tracksG.add(sprG);
    addM(sprG, K, "tracks", cyl(0.064, 0.056, 16), EMat.yellow, [0, 0, 0], [PI / 2, 0, 0]);
    for (let t = 0; t < 10; t++) {
      const a = (t / 10) * PI * 2;
      addM(sprG, K, "tracks", box(0.016, 0.018, 0.048), EMat.dark, [Math.cos(a) * 0.067, Math.sin(a) * 0.067, 0], [0, 0, a]);
    }
    sprocketMeshes.push(sprG);

    const shoeG = new THREE.Group(); shoeG.position.set(0, 0, tz); tracksG.add(shoeG);
    const shoes = [];
    for (let i = 0; i < 28; i++) {
      const s = new THREE.Group();
      addM(s, K, "tracks", box(0.036, 0.012, 0.096), EMat.track);
      addM(s, K, "tracks", box(0.008, 0.007, 0.094), EMat.slate, [0, -0.008, 0]);
      shoeG.add(s); shoes.push(s);
    }
    trackShoeGroups.push(shoes);
  }
  function placeTrackShoes(phase) {
    const L = 0.54, R = 0.072, perim = 2 * L + 2 * PI * R;
    for (const shoes of trackShoeGroups) {
      const n = shoes.length;
      for (let i = 0; i < n; i++) {
        const d = (((i / n) + phase) % 1 + 1) % 1 * perim;
        let x, y, rotZ;
        if (d < L) { x = 0.275 - d; y = 0.086 - R; rotZ = 0; }
        else if (d < L + PI * R) { const a = -PI / 2 - (d - L) / R; x = -0.265 + Math.cos(a) * R; y = 0.086 + Math.sin(a) * R; rotZ = a + PI / 2; }
        else if (d < 2 * L + PI * R) { x = -0.265 + (d - L - PI * R); y = 0.086 + R; rotZ = PI; }
        else { const a = PI / 2 - (d - 2 * L - PI * R) / R; x = 0.275 + Math.cos(a) * R; y = 0.086 + Math.sin(a) * R; rotZ = a + PI / 2; }
        shoes[i].position.set(x, y, 0);
        shoes[i].rotation.z = rotZ;
      }
    }
  }
  placeTrackShoes(0);

  // ── 3. Center Swing Bearing & Swing Drive ──
  const swingBearG = K.group("swingBearing"); baseG.add(swingBearG);
  addM(swingBearG, K, "swingBearing", cyl(0.178, 0.046, 28), EMat.steel, [0, 0.168, 0]);
  addM(swingBearG, K, "swingBearing", cyl(0.118, 0.046, 24), EMat.dark, [0, 0.166, 0]);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * PI * 2;
    addM(swingBearG, K, "swingBearing", box(0.012, 0.024, 0.016), EMat.brass, [Math.cos(a) * 0.105, 0.168, Math.sin(a) * 0.105], [0, -a, 0]);
  }
  addM(swingBearG, K, "swingBearing", cyl(0.036, 0.085, 16), EMat.hydBlue, [0, 0.172, 0]);

  // Revolving Upper Structure pivot (rotates around Y!)
  const swingG = new THREE.Group();
  swingG.position.set(0, 0.19, 0);
  baseG.add(swingG);

  // Vertical hydraulic swing motor + pinion (tagged as swingBearing!)
  const swingMotorPinion = new THREE.Group();
  swingMotorPinion.position.set(-0.075, 0.055, 0.065);
  swingG.add(swingMotorPinion);
  addM(swingMotorPinion, K, "swingBearing", cyl(0.034, 0.085, 16), EMat.hydBlue);
  addM(swingMotorPinion, K, "swingBearing", cyl(0.022, 0.040, 12), EMat.brass, [0, -0.055, 0]);

  // ── 4. Upper Structure (House) & Cab ──
  const houseG = K.group("house"); swingG.add(houseG);
  addM(houseG, K, "house", box(0.56, 0.045, 0.42), EMat.dark, [-0.04, 0.022, 0]);
  addM(houseG, K, "house", box(0.38, 0.14, 0.24), EMat.yellow, [-0.06, 0.115, -0.08]);
  for (const sz of [-1, 1]) {
    addM(houseG, K, "house", box(0.14, 0.13, 0.028), EMat.dark, [0.16, 0.105, -0.02 + sz * 0.055]);
  }
  const cabX = 0.08, cabZ = 0.115;
  addM(houseG, K, "house", box(0.24, 0.030, 0.17), EMat.dark, [cabX, 0.058, cabZ]);
  addM(houseG, K, "house", box(0.22, 0.20, 0.155), EMat.glass, [cabX, 0.17, cabZ]);
  addM(houseG, K, "house", box(0.245, 0.024, 0.175), EMat.yellow, [cabX, 0.278, cabZ]);
  for (const px of [-0.105, 0.105]) {
    for (const pz of [-0.074, 0.074]) {
      addM(houseG, K, "house", box(0.018, 0.21, 0.018), EMat.dark, [cabX + px, 0.17, cabZ + pz]);
    }
  }
  addM(houseG, K, "house", box(0.07, 0.11, 0.07), EMat.slate, [cabX - 0.03, 0.125, cabZ]);
  addM(houseG, K, "house", cyl(0.006, 0.06, 8), EMat.dark, [cabX + 0.04, 0.12, cabZ - 0.035], [0, 0, -0.25]);
  addM(houseG, K, "house", cyl(0.006, 0.06, 8), EMat.dark, [cabX + 0.04, 0.12, cabZ + 0.035], [0, 0, -0.25]);
  const beaconMesh = addM(houseG, K, "house", cyl(0.018, 0.034, 12), EMat.beacon, [cabX - 0.07, 0.305, cabZ]);
  addM(houseG, K, "house", box(0.016, 0.022, 0.032), EMat.chrome, [cabX + 0.12, 0.272, cabZ - 0.05]);
  addM(houseG, K, "house", box(0.016, 0.022, 0.032), EMat.chrome, [cabX + 0.12, 0.272, cabZ + 0.05]);

  // ── 5. Diesel Engine & Variable Hydraulic Pump ──
  const engG = K.group("enginePump"); swingG.add(engG);
  addM(engG, K, "enginePump", box(0.18, 0.11, 0.12), EMat.slate, [-0.16, 0.12, -0.02]);
  addM(engG, K, "enginePump", box(0.15, 0.032, 0.095), EMat.hydRed, [-0.16, 0.188, -0.02]);
  addM(engG, K, "enginePump", cyl(0.024, 0.09, 12), EMat.dark, [-0.21, 0.225, -0.05]);
  addM(engG, K, "enginePump", cyl(0.012, 0.10, 10), EMat.steel, [-0.21, 0.295, -0.05]);
  const pumpRotor = addM(engG, K, "enginePump", cyl(0.038, 0.095, 16), EMat.hydBlue, [-0.045, 0.115, -0.08], [0, 0, PI / 2]);
  addM(engG, K, "enginePump", cyl(0.032, 0.065, 14), EMat.chrome, [-0.045, 0.115, -0.01], [0, 0, PI / 2]);

  // ── 6. Cast-Iron Counterweight ──
  const cwG = K.group("counterweight"); swingG.add(cwG);
  addM(cwG, K, "counterweight", box(0.115, 0.175, 0.42), EMat.dark, [-0.34, 0.125, 0]);
  addM(cwG, K, "counterweight", cyl(0.058, 0.175, 16), EMat.dark, [-0.34, 0.125, 0.205]);
  addM(cwG, K, "counterweight", cyl(0.058, 0.175, 16), EMat.dark, [-0.34, 0.125, -0.205]);
  addM(cwG, K, "counterweight", box(0.012, 0.042, 0.36), EMat.yellow, [-0.40, 0.125, 0]);

  // ── 7. Main Control Valve Manifold ──
  const valveG = K.group("controlValve"); swingG.add(valveG);
  addM(valveG, K, "controlValve", box(0.12, 0.085, 0.11), EMat.hydBlue, [0.08, 0.155, -0.155]);
  for (let i = 0; i < 5; i++) {
    addM(valveG, K, "controlValve", cyl(0.009, 0.040, 10), EMat.brass, [0.04 + i * 0.02, 0.210, -0.155]);
    addM(valveG, K, "controlValve", cyl(0.007, 0.038, 8), EMat.hydRed, [0.04 + i * 0.02, 0.155, -0.22], [PI / 2, 0, 0]);
  }

  // ── 8. Main Boom & Twin Boom Cylinders ──
  const boomPivot = new THREE.Group();
  boomPivot.position.set(0.17, 0.135, -0.02);
  swingG.add(boomPivot);

  const boomG = K.group("boom"); boomPivot.add(boomG);
  const bKnee = new THREE.Vector3(0.35, 0.19, 0);
  const bTip  = new THREE.Vector3(0.67, 0.08, 0);
  addM(boomG, K, "boom", box(0.41, 0.086, 0.082), EMat.yellow, [0.175, 0.095, 0], [0, 0, Math.atan2(0.19, 0.35)]);
  addM(boomG, K, "boom", box(0.35, 0.070, 0.074), EMat.yellow, [(bKnee.x + bTip.x) / 2, (bKnee.y + bTip.y) / 2, 0], [0, 0, Math.atan2(bTip.y - bKnee.y, bTip.x - bKnee.x)]);
  addM(boomG, K, "boom", cyl(0.026, 0.115, 14), EMat.dark, [0, 0, 0], [PI / 2, 0, 0]);
  addM(boomG, K, "boom", cyl(0.022, 0.105, 14), EMat.dark, [bKnee.x, bKnee.y, 0], [PI / 2, 0, 0]);
  addM(boomG, K, "boom", cyl(0.022, 0.102, 14), EMat.dark, [bTip.x, bTip.y, 0], [PI / 2, 0, 0]);

  const boomCyls = [];
  for (const sz of [-1, 1]) {
    const barrel = mkSpanCyl(swingG, "boom", 0.022, EMat.dark);
    const rod = mkSpanCyl(swingG, "boom", 0.013, EMat.chrome);
    boomCyls.push({ sz, barrel, rod });
  }

  // ── 12. Boom Hydraulic Piping & Flexible Hoses ──
  const hosesG = K.group("hydHoses"); boomPivot.add(hosesG);
  for (const sz of [-1, 1]) {
    const p1 = new THREE.Vector3(0.04, 0.055, sz * 0.046);
    const p2 = new THREE.Vector3(bKnee.x, bKnee.y + 0.050, sz * 0.042);
    const p3 = new THREE.Vector3(bTip.x - 0.04, bTip.y + 0.044, sz * 0.040);
    const pipe1 = mkSpanCyl(hosesG, "hydHoses", 0.010, EMat.steel);
    placeSpan(pipe1, p1, p2);
    const pipe2 = mkSpanCyl(hosesG, "hydHoses", 0.010, EMat.hose);
    placeSpan(pipe2, p2, p3);
    addM(hosesG, K, "hydHoses", box(0.020, 0.026, 0.024), EMat.hydRed, [0.19, 0.148, sz * 0.044]);
    addM(hosesG, K, "hydHoses", box(0.020, 0.026, 0.024), EMat.hydBlue, [0.49, 0.182, sz * 0.041]);
    addM(hosesG, K, "hydHoses", new THREE.TorusGeometry(0.046, 0.009, 8, 16, PI * 1.15), EMat.hose, [0.01, 0.02, sz * 0.054], [0, 0, 1.3]);
  }

  // ── 9. Dipper Arm (Stick) & Arm Cylinder ──
  const stickPivot = new THREE.Group();
  stickPivot.position.copy(bTip);
  boomPivot.add(stickPivot);

  const stickG = K.group("stick"); stickPivot.add(stickG);
  const stickLen = 0.42;
  addM(stickG, K, "stick", box(0.062, stickLen + 0.12, 0.064), EMat.amber, [0, -stickLen / 2 + 0.06, 0]);
  addM(stickG, K, "stick", cyl(0.018, 0.088, 12), EMat.dark, [-0.015, 0.105, 0], [PI / 2, 0, 0]);
  addM(stickG, K, "stick", cyl(0.018, 0.088, 12), EMat.dark, [0, -stickLen, 0], [PI / 2, 0, 0]);

  const armCylBarrel = mkSpanCyl(boomPivot, "stick", 0.021, EMat.dark);
  const armCylRod = mkSpanCyl(boomPivot, "stick", 0.012, EMat.chrome);

  // ── 10. Bucket Cylinder & H-Link / Dogbone Linkage ──
  const bCylG = K.group("bucketCyl"); stickPivot.add(bCylG);
  const buckCylBarrel = mkSpanCyl(bCylG, "bucketCyl", 0.019, EMat.dark);
  const buckCylRod = mkSpanCyl(bCylG, "bucketCyl", 0.011, EMat.chrome);
  const dogboneL = mkSpanCyl(bCylG, "bucketCyl", 0.009, EMat.steel);
  const dogboneR = mkSpanCyl(bCylG, "bucketCyl", 0.009, EMat.steel);
  const hLinkL = mkSpanCyl(bCylG, "bucketCyl", 0.0095, EMat.yellow);
  const hLinkR = mkSpanCyl(bCylG, "bucketCyl", 0.0095, EMat.yellow);
  const hLinkPin = addM(bCylG, K, "bucketCyl", cyl(0.015, 0.088, 12), EMat.dark, [0, 0, 0], [PI / 2, 0, 0]);

  // ── 11. Digging Bucket & Forged Teeth ──
  const bucketPivot = new THREE.Group();
  bucketPivot.position.set(0, -stickLen, 0);
  stickPivot.add(bucketPivot);

  const bucketG = K.group("bucket"); bucketPivot.add(bucketG);
  addM(bucketG, K, "bucket", box(0.145, 0.020, 0.135), EMat.dark, [-0.07, -0.115, 0], [0, 0, 0.22]);
  addM(bucketG, K, "bucket", box(0.022, 0.125, 0.135), EMat.dark, [0.005, -0.055, 0], [0, 0, -0.12]);
  addM(bucketG, K, "bucket", box(0.110, 0.022, 0.135), EMat.slate, [-0.042, 0.012, 0], [0, 0, -0.15]);
  for (const sz of [-1, 1]) {
    addM(bucketG, K, "bucket", box(0.140, 0.125, 0.016), EMat.dark, [-0.058, -0.052, sz * 0.068]);
  }
  const toothGeo = new THREE.ConeGeometry(0.013, 0.048, 6);
  for (let i = 0; i < 4; i++) {
    addM(bucketG, K, "bucket", toothGeo, EMat.yellow, [-0.155, -0.134, -0.048 + i * 0.032], [0, 0, PI / 2 + 0.22]);
  }
  const soilLoad = addM(bucketG, K, "bucket", new THREE.SphereGeometry(0.065, 12, 10), EMat.dirt, [-0.065, -0.062, 0]);
  soilLoad.scale.set(1.05, 0.82, 0.95);

  const dumpClumps = [];
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.018 + (i % 3) * 0.005, 0), i % 2 === 0 ? EMat.dirt : EMat.dirtLt);
    c.visible = false; rootG.add(c); dumpClumps.push(c);
  }

  // ── 3D Auto-Sized Step Labels ──
  const lbG = new THREE.Group(); rootG.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · ENGINE DRIVES HYDRAULIC PUMPS", "#0284c7", 0.06, 0.86, 0, 0.28),
    mkLabel40(lbG, "2 · TRAVEL MOTORS DRIVE CRAWLER TRACKS", "#16a34a", 0.06, 0.86, 0, 0.28),
    mkLabel40(lbG, "3 · TWIN BOOM CYLINDERS RAISE & LOWER", "#d97706", 0.06, 0.86, 0, 0.28),
    mkLabel40(lbG, "4 · STICK DIGS & H-LINK CURLS BUCKET", "#ea580c", 0.06, 0.86, 0, 0.28),
    mkLabel40(lbG, "5 · SWING MOTOR ROTATES UPPER HOUSE", "#7c3aed", 0.06, 0.86, 0, 0.28),
    mkLabel40(lbG, "6 · BUCKET DUMPS · COUNTERWEIGHT BALANCES", "#dc2626", 0.06, 0.86, 0, 0.28),
  ];

  const hud = makeExcavatorHud();
  // Whole excavator stays comfortably framed in EVERY step camera!
  const CAMS = [
    [[0.10, 0.20, -0.02], 1.08, [-0.28, 0.40, 1.05]], // Step 1: Engine & pumps
    [[0.12, 0.18,  0.00], 1.08, [0.42, 0.34, 1.04]],  // Step 2: Crawler tracks
    [[0.18, 0.22,  0.00], 1.12, [0.32, 0.36, 1.08]],  // Step 3: Boom cylinders
    [[0.20, 0.20,  0.00], 1.12, [0.40, 0.36, 1.06]],  // Step 4: Stick & bucket dig
    [[0.10, 0.22, -0.14], 1.14, [0.56, 0.44, 0.96]],  // Step 5: Swing upper house
    [[0.10, 0.20, -0.16], 1.14, [0.62, 0.40, 0.94]],  // Step 6: Bucket dump & counterweight
  ];

  const _pH = new THREE.Vector3(), _pE = new THREE.Vector3(), _pD = new THREE.Vector3(), _worldBucket = new THREE.Vector3();
  let trackPhase = 0, lastT = 0;

  function updateCylinders() {
    for (const { sz, barrel, rod } of boomCyls) {
      vA.set(0.145, 0.055, -0.02 + sz * 0.068);
      const ca = Math.cos(boomPivot.rotation.z), sa = Math.sin(boomPivot.rotation.z);
      vB.set(boomPivot.position.x + 0.28 * ca - 0.125 * sa, boomPivot.position.y + 0.28 * sa + 0.125 * ca, boomPivot.position.z + sz * 0.068);
      placeSpan(barrel, vA, vB, 0.22);
      placeSpan(rod, vA, vB);
    }
    vA.set(0.24, 0.235, 0);
    const ca2 = Math.cos(stickPivot.rotation.z), sa2 = Math.sin(stickPivot.rotation.z);
    vB.set(stickPivot.position.x + (-0.015) * ca2 - 0.105 * sa2, stickPivot.position.y + (-0.015) * sa2 + 0.105 * ca2, 0);
    placeSpan(armCylBarrel, vA, vB, 0.24);
    placeSpan(armCylRod, vA, vB);

    vA.set(0.048, -0.02, 0);
    const ba = bucketPivot.rotation.z;
    const earX = 0.045 * Math.cos(ba) - 0.025 * Math.sin(ba);
    const earY = -stickLen + 0.045 * Math.sin(ba) + 0.025 * Math.cos(ba);
    const hAng = 0.25 + ba * 0.55;
    _pH.set(0.072 * Math.cos(hAng) + 0.015, -stickLen + 0.095 - 0.072 * Math.sin(hAng), 0);
    placeSpan(buckCylBarrel, vA, _pH, 0.20);
    placeSpan(buckCylRod, vA, _pH);
    hLinkPin.position.copy(_pH);
    for (const [dMesh, hMesh, sz] of [[dogboneL, hLinkL, -0.036], [dogboneR, hLinkR, 0.036]]) {
      _pD.set(0, -stickLen + 0.095, sz);
      _pE.set(_pH.x, _pH.y, sz);
      placeSpan(dMesh, _pD, _pE);
      _pD.set(earX, earY, sz);
      placeSpan(hMesh, _pE, _pD);
    }
  }
  updateCylinders();

  return {
    K, deskLift: 0.11, deskZoom: 1.34, closeup: "bucketCyl", closeDir: [0.42, 0.36, 1.04], steps: EXC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      undercarriage: [0, -0.14, 0],
      tracks:        [0, -0.16, 0.14],
      swingBearing:  [0, 0.02, 0.08],
      house:         [0, 0.16, 0.12],
      enginePump:    [-0.16, 0.24, -0.14],
      counterweight: [-0.24, 0.10, 0],
      controlValve:  [0.10, 0.24, -0.22],
      boom:          [0.08, 0.14, 0],
      hydHoses:      [0.06, 0.22, -0.08],
      stick:         [0.14, 0.08, 0],
      bucketCyl:     [0.12, 0.14, 0.08],
      bucket:        [0.18, -0.10, 0],
    },
    animate(t) {
      const p = ((t % EXC_T) + EXC_T) % EXC_T;
      const S = excState(p);
      const dt = Math.abs(t - lastT) < 0.25 ? Math.max(0.001, Math.abs(t - lastT)) : 0.016;
      lastT = t;

      baseG.position.x = S.baseX;
      swingG.rotation.y = S.swingRad;
      boomPivot.rotation.z = S.boomA;
      stickPivot.rotation.z = S.stickA;
      bucketPivot.rotation.z = S.buckA;

      if (Math.abs(S.trackSpd) > 0.01) {
        trackPhase += dt * S.trackSpd;
        for (const sp of sprocketMeshes) sp.rotation.z = -trackPhase * PI * 4;
        for (const id of idlerMeshes) id.rotation.z = -trackPhase * PI * 4;
        placeTrackShoes(trackPhase);
      }
      pumpRotor.rotation.x = t * (S.ph === 0 ? 12 : 6);
      swingMotorPinion.rotation.y = S.swingRad * 5;
      beaconMesh.material.emissiveIntensity = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 7));

      soilLoad.visible = S.soil > 0.05;
      soilLoad.scale.set(1.05 * S.soil, 0.82 * S.soil, 0.95 * S.soil);

      updateCylinders();

      if (S.dump > 0.08) {
        bucketPivot.getWorldPosition(_worldBucket);
        for (let i = 0; i < dumpClumps.length; i++) {
          const c = dumpClumps[i];
          c.visible = true;
          const pr = (S.u * 2.2 + i * 0.14) % 1;
          c.position.set(
            _worldBucket.x + Math.sin(i * 2.1) * 0.045,
            Math.max(0.03, _worldBucket.y - 0.08 - pr * (_worldBucket.y - 0.05)),
            _worldBucket.z + Math.cos(i * 1.7) * 0.045
          );
          c.rotation.set(t * 3 + i, t * 2, i);
        }
      } else {
        for (const c of dumpClumps) c.visible = false;
      }

      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.86 + houseG.position.y * 0.5; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ═══ v87: CRAWLER BULLDOZER (履帶式推土機 — CAT D6 High-Drive Elevated Sprocket) ═══
export function buildBulldozer() {
  const K = new Kit();
  const rootG = K.root;
  const PI = Math.PI;
  const P = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.42, roughness: 0.40, ...o });
  const DMat = {
    yellow:   P(0xf59e0b, { metalness: 0.26, roughness: 0.34 }),
    gold:     P(0xeab308, { metalness: 0.28, roughness: 0.34 }),
    amber:    P(0xd97706, { metalness: 0.32, roughness: 0.36 }),
    dark:     P(0x1e293b, { metalness: 0.56, roughness: 0.44 }),
    slate:    P(0x334155, { metalness: 0.58, roughness: 0.40 }),
    steel:    P(0x64748b, { metalness: 0.68, roughness: 0.34 }),
    chrome:   P(0xe2e8f0, { metalness: 0.90, roughness: 0.14 }),
    track:    P(0x18181b, { metalness: 0.34, roughness: 0.72 }),
    glass:    P(0x38bdf8, { metalness: 0.18, roughness: 0.12, transparent: true, opacity: 0.52 }),
    hydBlue:  P(0x0284c7, { metalness: 0.44, roughness: 0.32 }),
    hydRed:   P(0xdc2626, { metalness: 0.38, roughness: 0.36 }),
    ripOrg:   P(0xea580c, { metalness: 0.38, roughness: 0.36 }),
    dirt:     P(0x78350f, { metalness: 0.04, roughness: 0.92 }),
    dirtLt:   P(0x92400e, { metalness: 0.04, roughness: 0.90 }),
    beacon:   P(0xf97316, { emissive: 0xf97316, emissiveIntensity: 0.65, roughness: 0.2 }),
  };

  // Floor reference ring + hard-ground strip at rear for ripper
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 0.78, 64),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.20, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -PI / 2; floorRing.position.y = 0.002;
  rootG.add(floorRing);

  const unitCyl = cyl(1, 1, 14);
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vDir = new THREE.Vector3(), vMid = new THREE.Vector3();
  const upY = new THREE.Vector3(0, 1, 0);
  function placeSpan(mesh, a, b, fixedLen = null) {
    vDir.subVectors(b, a);
    const L = fixedLen != null ? fixedLen : vDir.length();
    if (L < 1e-5) return;
    vDir.normalize();
    if (fixedLen != null) vMid.copy(a).addScaledVector(vDir, L * 0.5);
    else vMid.addVectors(a, b).multiplyScalar(0.5);
    mesh.position.copy(vMid);
    mesh.quaternion.setFromUnitVectors(upY, vDir);
    mesh.scale.y = L;
  }
  function mkSpanCyl(parent, partId, r, mat) {
    const m = addM(parent, K, partId, unitCyl, mat);
    m.scale.set(r, 1, r);
    return m;
  }

  // Whole tractor group (moves along X and yaws slightly during differential steer!)
  const tractorG = new THREE.Group();
  rootG.add(tractorG);

  // ── 1. Track Roller Frames, Idlers & Recoil Springs ──
  const tfG = K.group("trackFrame"); tractorG.add(tfG);
  const idlers = [];
  for (const sz of [-1, 1]) {
    const tz = sz * 0.215;
    // Main lower roller frame beam
    addM(tfG, K, "trackFrame", box(0.52, 0.064, 0.066), DMat.slate, [0.00, 0.088, tz]);
    // Front & rear steel idlers + recoil spring tube
    addM(tfG, K, "trackFrame", cyl(0.022, 0.14, 12), DMat.steel, [0.14, 0.088, tz], [0, 0, PI / 2]);
    for (const ix of [-0.265, 0.265]) {
      const idG = new THREE.Group(); idG.position.set(ix, 0.080, tz); tfG.add(idG);
      addM(idG, K, "trackFrame", cyl(0.058, 0.060, 18), DMat.steel, [0, 0, 0], [PI / 2, 0, 0]);
      idlers.push({ g: idG, sz });
    }
    // 6 bottom track rollers per side
    for (let i = 0; i < 6; i++) {
      addM(tfG, K, "trackFrame", cyl(0.023, 0.062, 12), DMat.dark, [-0.185 + i * 0.074, 0.044, tz], [PI / 2, 0, 0]);
    }
    // Outer trunnion pivot ball for push arms
    addM(tfG, K, "trackFrame", new THREE.SphereGeometry(0.028, 12, 12), DMat.chrome, [-0.04, 0.102, tz + sz * 0.055]);
  }

  // ── 3. Elevated Drive Sprockets & Planetary Final Drives (CAT D6 High-Drive Apex!) ──
  const fdG = K.group("finalDrive"); tractorG.add(fdG);
  const sprockets = [];
  for (const sz of [-1, 1]) {
    const tz = sz * 0.215;
    // Heavy planetary final drive drum housing
    addM(fdG, K, "finalDrive", cyl(0.062, 0.065, 18), DMat.dark, [-0.06, 0.255, tz - sz * 0.048], [PI / 2, 0, 0]);
    // Elevated toothed drive sprocket at apex (-0.06, 0.255)
    const sprG = new THREE.Group(); sprG.position.set(-0.06, 0.255, tz); fdG.add(sprG);
    addM(sprG, K, "finalDrive", cyl(0.072, 0.056, 18), DMat.gold, [0, 0, 0], [PI / 2, 0, 0]);
    addM(sprG, K, "finalDrive", cyl(0.040, 0.066, 14), DMat.dark, [0, 0, 0], [PI / 2, 0, 0]);
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * PI * 2;
      addM(sprG, K, "finalDrive", box(0.016, 0.020, 0.048), DMat.dark, [Math.cos(a) * 0.074, Math.sin(a) * 0.074, 0], [0, 0, a]);
    }
    sprockets.push({ g: sprG, sz });
  }

  // ── 2. High-Drive Triangular Crawler Tracks & Grouser Shoes ──
  const trkG = K.group("tracks"); tractorG.add(trkG);
  // Build triangular perimeter waypoints (x, y) around: front idler (0.265, 0.080), rear idler (-0.265, 0.080), top sprocket (-0.06, 0.255)
  const triPts = [];
  const addArc = (cx, cy, r, a0, a1, steps) => {
    for (let i = 0; i < steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      triPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  // Bottom run + rear idler arc + rear-up climb + top sprocket arc + front-down slope + front idler arc
  addArc(0.265, 0.080, 0.068, -PI / 2, 0.85, 8);
  addArc(-0.060, 0.255, 0.082, 0.85, 2.38, 10);
  addArc(-0.265, 0.080, 0.068, 2.38, PI * 1.5, 8);
  // Compute cumulative arc length
  const cumLen = [0];
  for (let i = 1; i <= triPts.length; i++) {
    const p0 = triPts[i - 1], p1 = triPts[i % triPts.length];
    cumLen.push(cumLen[i - 1] + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
  }
  const totalPerim = cumLen[cumLen.length - 1];
  function sampleTri(u) {
    const d = ((u % 1) + 1) % 1 * totalPerim;
    let idx = 0;
    while (idx < triPts.length - 1 && cumLen[idx + 1] < d) idx++;
    const p0 = triPts[idx], p1 = triPts[(idx + 1) % triPts.length];
    const segL = Math.max(1e-5, cumLen[idx + 1] - cumLen[idx]);
    const f = (d - cumLen[idx]) / segL;
    return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])];
  }
  const trackSides = [];
  for (const sz of [-1, 1]) {
    const tz = sz * 0.215;
    const sG = new THREE.Group(); sG.position.set(0, 0, tz); trkG.add(sG);
    const shoes = [];
    for (let i = 0; i < 32; i++) {
      const sh = new THREE.Group();
      addM(sh, K, "tracks", box(0.036, 0.011, 0.105), DMat.track);
      // Tall single grouser cleat protruding outward
      addM(sh, K, "tracks", box(0.009, 0.013, 0.102), DMat.slate, [0, -0.010, 0]);
      sG.add(sh); shoes.push(sh);
    }
    trackSides.push({ sz, shoes });
  }
  function updateTracks(phL, phR) {
    for (const { sz, shoes } of trackSides) {
      const ph = sz < 0 ? phL : phR;
      const n = shoes.length;
      for (let i = 0; i < n; i++) {
        const [x, y, ang] = sampleTri(i / n + ph);
        shoes[i].position.set(x, y, 0);
        shoes[i].rotation.z = ang + PI;
      }
    }
  }
  updateTracks(0, 0);

  // ── 4. Welded Main Frame & Equalizer Bar ──
  const mfG = K.group("mainFrame"); tractorG.add(mfG);
  addM(mfG, K, "mainFrame", box(0.56, 0.085, 0.26), DMat.dark, [0.00, 0.175, 0]);
  // Front equalizer bar bridging left & right track frames
  addM(mfG, K, "mainFrame", box(0.065, 0.045, 0.44), DMat.steel, [0.16, 0.115, 0]);
  // Rear drawbar/ripper mounting bolster
  addM(mfG, K, "mainFrame", box(0.085, 0.165, 0.28), DMat.dark, [-0.275, 0.215, 0]);

  // ── 5. Diesel Engine & Armored Radiator Grille ──
  const engG = K.group("engine"); tractorG.add(engG);
  // Sloped tapered CAT-style yellow engine hood + front armored radiator guard
  addM(engG, K, "engine", box(0.28, 0.175, 0.22), DMat.yellow, [0.13, 0.305, 0], [0, 0, -0.08]);
  // Visible red valve cover & turbo under side cutout
  addM(engG, K, "engine", box(0.18, 0.045, 0.14), DMat.hydRed, [0.12, 0.34, 0]);
  // Heavy perforated front radiator guard
  addM(engG, K, "engine", box(0.055, 0.22, 0.235), DMat.dark, [0.285, 0.285, 0]);
  for (let i = 0; i < 5; i++) {
    addM(engG, K, "engine", box(0.010, 0.014, 0.185), DMat.steel, [0.315, 0.215 + i * 0.032, 0]);
  }
  // Vertical exhaust stack + air cleaner pre-filter
  addM(engG, K, "engine", cyl(0.015, 0.19, 10), DMat.dark, [0.17, 0.465, -0.065]);
  addM(engG, K, "engine", cyl(0.028, 0.075, 12), DMat.dark, [0.10, 0.425, 0.065]);

  // ── 6. Torque Converter, Powershift Transmission & Differential Steer ──
  const dtG = K.group("drivetrain"); tractorG.add(dtG);
  // Torque converter bellhousing (front)
  const tcMesh = addM(dtG, K, "drivetrain", cyl(0.058, 0.095, 16), DMat.hydBlue, [0.02, 0.235, 0], [0, 0, PI / 2]);
  // 3-speed planetary powershift gearbox (center)
  addM(dtG, K, "drivetrain", box(0.13, 0.11, 0.14), DMat.steel, [-0.08, 0.235, 0]);
  // Rear bevel gear + differential steering cross-shaft linking both elevated final drives!
  addM(dtG, K, "drivetrain", cyl(0.042, 0.34, 14), DMat.hydBlue, [-0.06, 0.255, 0], [PI / 2, 0, 0]);

  // ── 7. ROPS / FOPS Operator Cab ──
  const cabG = K.group("cab"); tractorG.add(cabG);
  const cabX = -0.10;
  addM(cabG, K, "cab", box(0.24, 0.032, 0.25), DMat.dark, [cabX, 0.32, 0]);
  addM(cabG, K, "cab", box(0.21, 0.21, 0.21), DMat.glass, [cabX, 0.435, 0]);
  addM(cabG, K, "cab", box(0.25, 0.026, 0.25), DMat.yellow, [cabX, 0.55, 0]);
  for (const px of [-0.10, 0.10]) {
    for (const pz of [-0.10, 0.10]) {
      addM(cabG, K, "cab", box(0.020, 0.22, 0.020), DMat.dark, [cabX + px, 0.435, pz]);
    }
  }
  // Operator seat + right blade joystick + left diff-steer tiller + amber beacon
  addM(cabG, K, "cab", box(0.075, 0.11, 0.085), DMat.slate, [cabX - 0.03, 0.39, 0]);
  addM(cabG, K, "cab", cyl(0.006, 0.065, 8), DMat.dark, [cabX + 0.04, 0.385, 0.055], [0, 0, -0.25]);
  addM(cabG, K, "cab", cyl(0.006, 0.065, 8), DMat.dark, [cabX + 0.04, 0.385, -0.055], [0, 0, -0.25]);
  const beaconMesh = addM(cabG, K, "cab", cyl(0.018, 0.034, 12), DMat.beacon, [cabX - 0.06, 0.58, 0]);
  addM(cabG, K, "cab", box(0.016, 0.022, 0.034), DMat.chrome, [cabX + 0.125, 0.54, -0.07]);
  addM(cabG, K, "cab", box(0.016, 0.022, 0.034), DMat.chrome, [cabX + 0.125, 0.54, 0.07]);

  // ── 8. Hydraulic Oil Tank & Control Valve ──
  const htG = K.group("hydTank"); tractorG.add(htG);
  addM(htG, K, "hydTank", box(0.14, 0.12, 0.085), DMat.slate, [-0.14, 0.345, -0.175]);
  addM(htG, K, "hydTank", cyl(0.016, 0.045, 10), DMat.chrome, [-0.14, 0.42, -0.175]);
  addM(htG, K, "hydTank", box(0.09, 0.06, 0.065), DMat.hydBlue, [-0.03, 0.33, -0.175]);

  // ── 9, 10, 11. Front Semi-U Blade, Push Arms & Lift/Tilt Cylinders ──
  const bladePivot = new THREE.Group();
  bladePivot.position.set(-0.04, 0.102, 0); // pivots around trunnion axis!
  tractorG.add(bladePivot);

  // 10. Push Arms & Diagonal Braces
  const paG = K.group("pushArms"); bladePivot.add(paG);
  for (const sz of [-1, 1]) {
    addM(paG, K, "pushArms", box(0.46, 0.044, 0.040), DMat.dark, [0.23, 0.00, sz * 0.27]);
    // Diagonal cross-brace from push arm to inner blade
    addM(paG, K, "pushArms", box(0.28, 0.024, 0.024), DMat.slate, [0.34, 0.035, sz * 0.17], [0, sz * -0.55, 0]);
  }

  // 9. Semi-U Dozer Blade (Moldboard) — tilts around X inside bladePivot!
  const bladeTiltG = new THREE.Group();
  bladeTiltG.position.set(0.47, 0.03, 0);
  bladePivot.add(bladeTiltG);

  const blG = K.group("blade"); bladeTiltG.add(blG);
  // Curved semi-U central moldboard (3 angled vertical facets for authentic curve!)
  addM(blG, K, "blade", box(0.028, 0.105, 0.50), DMat.yellow, [0.00, 0.00, 0], [0, 0, -0.18]);
  addM(blG, K, "blade", box(0.028, 0.110, 0.50), DMat.yellow, [-0.012, 0.095, 0], [0, 0, 0.12]);
  addM(blG, K, "blade", box(0.024, 0.055, 0.50), DMat.dark, [-0.002, 0.165, 0], [0, 0, 0.35]); // top spill guard
  // Semi-U angled side wings (angled forward ~22 deg!)
  for (const sz of [-1, 1]) {
    addM(blG, K, "blade", box(0.028, 0.215, 0.145), DMat.amber, [0.028, 0.052, sz * 0.305], [0, sz * -0.38, -0.05]);
    addM(blG, K, "blade", box(0.055, 0.19, 0.016), DMat.dark, [0.068, 0.045, sz * 0.365]); // end-bit side cheek
  }
  // Replaceable hardened bottom cutting edge
  addM(blG, K, "blade", box(0.034, 0.028, 0.72), DMat.steel, [0.022, -0.062, 0], [0, 0, -0.35]);
  // Animated rolling earth mound pushed right in front of the moldboard!
  const rollDirt = new THREE.Group();
  rollDirt.position.set(0.11, -0.02, 0);
  bladeTiltG.add(rollDirt);
  const dirtClumps = [];
  for (let i = 0; i < 8; i++) {
    const cl = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.034 + (i % 3) * 0.012, 0),
      i % 2 === 0 ? DMat.dirt : DMat.dirtLt
    );
    cl.position.set(0.02 + (i % 2) * 0.035, 0.01, -0.24 + (i / 7) * 0.48);
    rollDirt.add(cl); dirtClumps.push(cl);
  }

  // 11. Twin Blade Lift Cylinders & Right-Side Tilt Cylinder (dynamically spanned!)
  const bcG = K.group("bladeCyls"); tractorG.add(bcG);
  const liftCyls = [];
  for (const sz of [-1, 1]) {
    const bar = mkSpanCyl(bcG, "bladeCyls", 0.020, DMat.dark);
    const rod = mkSpanCyl(bcG, "bladeCyls", 0.012, DMat.chrome);
    liftCyls.push({ sz, bar, rod });
  }
  const tiltBar = mkSpanCyl(bladePivot, "bladeCyls", 0.018, DMat.hydBlue);
  const tiltRod = mkSpanCyl(bladePivot, "bladeCyls", 0.011, DMat.chrome);

  // ── 12. Rear Parallelogram Ripper, Shank & Ripper Cylinders ──
  const ripG = K.group("ripper"); tractorG.add(ripG);
  // Parallelogram upper & lower links + rear carriage + curved forged shank + replaceable tip
  const ripCarr = new THREE.Group();
  ripCarr.position.set(-0.42, 0.19, 0);
  ripG.add(ripCarr);
  addM(ripCarr, K, "ripper", box(0.075, 0.13, 0.24), DMat.ripOrg, [0, 0, 0]);
  // Curved heavy forged steel ripper shank + hardened tip
  addM(ripCarr, K, "ripper", box(0.042, 0.19, 0.036), DMat.dark, [-0.015, -0.10, 0], [0, 0, 0.16]);
  addM(ripCarr, K, "ripper", new THREE.ConeGeometry(0.022, 0.068, 6), DMat.yellow, [0.012, -0.205, 0], [0, 0, -PI / 2 - 0.35]);
  // Dynamic parallelogram links & twin ripper lift cylinders
  const ripUpperL = mkSpanCyl(ripG, "ripper", 0.014, DMat.dark);
  const ripUpperR = mkSpanCyl(ripG, "ripper", 0.014, DMat.dark);
  const ripLowerL = mkSpanCyl(ripG, "ripper", 0.014, DMat.dark);
  const ripLowerR = mkSpanCyl(ripG, "ripper", 0.014, DMat.dark);
  const ripCylLBar = mkSpanCyl(ripG, "ripper", 0.018, DMat.ripOrg);
  const ripCylLRod = mkSpanCyl(ripG, "ripper", 0.011, DMat.chrome);
  const ripCylRBar = mkSpanCyl(ripG, "ripper", 0.018, DMat.ripOrg);
  const ripCylRRod = mkSpanCyl(ripG, "ripper", 0.011, DMat.chrome);

  // Fractured hard-ground rock chunks behind the ripper during Step 6
  const rockChunks = [];
  for (let i = 0; i < 6; i++) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.022 + (i % 2) * 0.008, 0), DMat.dirt);
    rk.visible = false; rootG.add(rk); rockChunks.push(rk);
  }

  // ── 3D Auto-Sized Step Labels ──
  const lbG = new THREE.Group(); rootG.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · ENGINE → TORQUE CONVERTER → POWERSHIFT", "#0284c7", 0.02, 0.78, 0, 0.28),
    mkLabel40(lbG, "2 · ELEVATED SPROCKETS DRIVE TRACKS", "#16a34a", 0.02, 0.78, 0, 0.28),
    mkLabel40(lbG, "3 · TWIN LIFT CYLINDERS LOWER SEMI-U BLADE", "#d97706", 0.02, 0.78, 0, 0.28),
    mkLabel40(lbG, "4 · MOLDBOARD PUSHES & ROLLS SOIL LOAD", "#ea580c", 0.02, 0.78, 0, 0.28),
    mkLabel40(lbG, "5 · TILT CYLINDER & DIFFERENTIAL STEERING", "#7c3aed", 0.02, 0.78, 0, 0.28),
    mkLabel40(lbG, "6 · REAR RIPPER SHANK BREAKS HARD GROUND", "#dc2626", 0.02, 0.78, 0, 0.28),
  ];

  const hud = makeDozerHud();
  // Whole bulldozer cleanly framed in EVERY step camera!
  const CAMS = [
    [[0.02, 0.24, 0], 1.00, [0.40, 0.38, 1.06]],  // Step 1: Engine & powershift drivetrain
    [[0.02, 0.22, 0], 1.02, [0.18, 0.32, 1.10]],  // Step 2: Elevated sprockets & triangular tracks
    [[0.08, 0.22, 0], 1.04, [0.58, 0.36, 0.98]],  // Step 3: Lift cylinders lower semi-U blade
    [[0.10, 0.22, 0], 1.06, [0.52, 0.36, 1.00]],  // Step 4: Pushing & rolling soil
    [[0.08, 0.24, 0], 1.06, [0.64, 0.42, 0.94]],  // Step 5: Blade tilt & differential steer
    [[-0.04, 0.22, 0], 1.06, [-0.54, 0.38, 0.98]], // Step 6: Rear ripper shank drops & fractures
  ];

  let phL = 0, phR = 0, lastT = 0;
  function updateLinkages(bladePitch, bladeTilt, ripDrop) {
    // Twin vertical lift cylinders from radiator guard to top of blade
    for (const { sz, bar, rod } of liftCyls) {
      vA.set(0.30, 0.385, sz * 0.135);
      // Blade top mount in bladePivot space -> tractorG space
      const lx = 0.45, ly = 0.13 + sz * Math.sin(bladeTilt) * 0.14;
      const ca = Math.cos(bladePitch), sa = Math.sin(bladePitch);
      vB.set(bladePivot.position.x + lx * ca - ly * sa, bladePivot.position.y + lx * sa + ly * ca, sz * 0.145);
      placeSpan(bar, vA, vB, 0.15);
      placeSpan(rod, vA, vB);
    }
    // Right-side hydraulic tilt cylinder (in bladePivot space!)
    vA.set(0.18, 0.035, 0.265);
    vB.set(0.455, 0.135 + Math.sin(bladeTilt) * 0.18, 0.265);
    placeSpan(tiltBar, vA, vB, 0.17);
    placeSpan(tiltRod, vA, vB);

    // Rear parallelogram ripper links + twin hydraulic lift cylinders
    const ry = 0.24 - ripDrop * 0.135;
    ripCarr.position.set(-0.42, ry, 0);
    for (const [uL, lL, cB, cR, sz] of [
      [ripUpperL, ripLowerL, ripCylLBar, ripCylLRod, -0.09],
      [ripUpperR, ripLowerR, ripCylRBar, ripCylRRod,  0.09],
    ]) {
      vA.set(-0.29, 0.275, sz); vB.set(-0.40, ry + 0.045, sz); placeSpan(uL, vA, vB);
      vA.set(-0.29, 0.185, sz); vB.set(-0.40, ry - 0.045, sz); placeSpan(lL, vA, vB);
      vA.set(-0.29, 0.305, sz * 1.25); vB.set(-0.41, ry + 0.015, sz * 1.25);
      placeSpan(cB, vA, vB, 0.11); placeSpan(cR, vA, vB);
    }
  }
  updateLinkages(0.1, 0, 0);

  return {
    K, deskLift: 0.10, deskZoom: 1.32, closeup: "blade", closeDir: [0.62, 0.36, 0.96], steps: DOZER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      trackFrame: [0, -0.14, 0.04],
      tracks:     [0, -0.16, 0.16],
      finalDrive: [-0.04, 0.06, 0.16],
      mainFrame:  [0, -0.04, 0],
      engine:     [0.10, 0.18, 0],
      drivetrain: [0, 0.08, -0.14],
      cab:        [-0.08, 0.22, 0],
      hydTank:    [-0.12, 0.16, -0.18],
      pushArms:   [0.16, -0.08, 0.10],
      blade:      [0.28, 0.02, 0],
      bladeCyls:  [0.16, 0.18, 0.08],
      ripper:     [-0.24, 0.02, 0],
    },
    animate(t) {
      const p = ((t % DOZER_T) + DOZER_T) % DOZER_T;
      const S = dozerState(p);
      const dt = Math.abs(t - lastT) < 0.25 ? Math.max(0.001, Math.abs(t - lastT)) : 0.016;
      lastT = t;

      tractorG.position.x = S.driveX;
      tractorG.rotation.y = S.yaw;

      // Blade pitch (height) and lateral tilt
      const bladePitch = S.bladeY * 2.2;
      bladePivot.rotation.z = bladePitch;
      bladeTiltG.rotation.x = S.bladeTilt;

      // Animate tracks, elevated sprockets, and idlers (different speeds during differential steer!)
      if (S.trackL > 0.01 || S.trackR > 0.01) {
        phL += dt * S.trackL * 0.65;
        phR += dt * S.trackR * 0.65;
        updateTracks(phL, phR);
        for (const sp of sprockets) sp.g.rotation.z = -(sp.sz < 0 ? phL : phR) * PI * 4.5;
        for (const id of idlers) id.g.rotation.z = -(id.sz < 0 ? phL : phR) * PI * 4.5;
      }
      tcMesh.rotation.x = t * (S.ph === 0 ? 12 : 7);
      beaconMesh.material.emissiveIntensity = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 7));

      // Rolling soil wave in front of semi-U blade
      rollDirt.visible = S.soilRoll > 0.05;
      if (rollDirt.visible) {
        rollDirt.scale.setScalar(0.45 + 0.65 * S.soilRoll);
        for (let i = 0; i < dirtClumps.length; i++) {
          dirtClumps[i].rotation.z = -t * 5 - i;
          dirtClumps[i].position.y = 0.01 + Math.abs(Math.sin(t * 4 + i)) * 0.025;
        }
      }

      // Fractured ground chunks behind rear ripper shank
      for (let i = 0; i < rockChunks.length; i++) {
        const rk = rockChunks[i];
        rk.visible = S.ripCrack > 0.15;
        if (rk.visible) {
          rk.position.set(
            S.driveX - 0.44 - (i % 3) * 0.055,
            0.02 + S.ripCrack * 0.025 * (i % 2),
            (i % 2 === 0 ? 1 : -1) * (0.045 + (i % 3) * 0.025)
          );
          rk.rotation.set(i, t * 2, i * 1.4);
        }
      }

      updateLinkages(bladePitch, S.bladeTilt, S.ripDrop);

      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.78 + cabG.position.y * 0.45; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ═══ v88: COUNTERBALANCE FORKLIFT (配重式堆高機 — 2:1 Chain Telescoping Mast) ═══
export function buildForklift() {
  const K = new Kit();
  const rootG = K.root;
  const PI = Math.PI;
  const P = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.42, roughness: 0.40, ...o });
  const FMat = {
    orange:  P(0xea580c, { metalness: 0.28, roughness: 0.34 }),
    amber:   P(0xf97316, { metalness: 0.28, roughness: 0.36 }),
    yellow:  P(0xeab308, { metalness: 0.30, roughness: 0.34 }),
    dark:    P(0x1e293b, { metalness: 0.56, roughness: 0.44 }),
    slate:   P(0x334155, { metalness: 0.58, roughness: 0.40 }),
    steel:   P(0x64748b, { metalness: 0.68, roughness: 0.34 }),
    chrome:  P(0xe2e8f0, { metalness: 0.90, roughness: 0.14 }),
    tire:    P(0x18181b, { metalness: 0.10, roughness: 0.88 }),
    rim:     P(0xcbd5e1, { metalness: 0.65, roughness: 0.28 }),
    hydBlue: P(0x0284c7, { metalness: 0.44, roughness: 0.32 }),
    chain:   P(0xd97706, { metalness: 0.72, roughness: 0.28 }),
    wood:    P(0xb45309, { metalness: 0.06, roughness: 0.84 }),
    boxA:    P(0xd6a674, { metalness: 0.04, roughness: 0.86 }),
    boxB:    P(0xc28e5b, { metalness: 0.04, roughness: 0.86 }),
    strap:   P(0x0284c7, { metalness: 0.18, roughness: 0.50 }),
    beacon:  P(0xf97316, { emissive: 0xf97316, emissiveIntensity: 0.65, roughness: 0.2 }),
  };

  // Floor reference ring + warehouse rack shelf marker
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 0.78, 64),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.20, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -PI / 2; floorRing.position.y = 0.002;
  rootG.add(floorRing);

  const unitCyl = cyl(1, 1, 14);
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vDir = new THREE.Vector3(), vMid = new THREE.Vector3();
  const upY = new THREE.Vector3(0, 1, 0);
  function placeSpan(mesh, a, b, fixedLen = null) {
    vDir.subVectors(b, a);
    const L = fixedLen != null ? fixedLen : vDir.length();
    if (L < 1e-5) return;
    vDir.normalize();
    if (fixedLen != null) vMid.copy(a).addScaledVector(vDir, L * 0.5);
    else vMid.addVectors(a, b).multiplyScalar(0.5);
    mesh.position.copy(vMid);
    mesh.quaternion.setFromUnitVectors(upY, vDir);
    mesh.scale.y = L;
  }
  function mkSpanCyl(parent, partId, r, mat) {
    const m = addM(parent, K, partId, unitCyl, mat);
    m.scale.set(r, 1, r);
    return m;
  }

  // Whole forklift truck group (drives forward into pallet & pivots on rear-wheel steer!)
  const truckG = new THREE.Group();
  rootG.add(truckG);

  // ── 1. Welded Chassis & Front Drive Axle (Fulcrum at x = +0.16) ──
  const chG = K.group("chassis"); truckG.add(chG);
  addM(chG, K, "chassis", box(0.46, 0.12, 0.28), FMat.orange, [-0.04, 0.155, 0]);
  addM(chG, K, "chassis", box(0.24, 0.04, 0.28), FMat.dark, [0.06, 0.225, 0]); // operator floorboard
  // Front heavy drive axle & larger front drive wheels (x = +0.16 = FULCRUM!)
  addM(chG, K, "chassis", cyl(0.024, 0.34, 12), FMat.dark, [0.16, 0.095, 0], [PI / 2, 0, 0]);
  const frontWheels = [];
  for (const sz of [-1, 1]) {
    const wG = new THREE.Group(); wG.position.set(0.16, 0.095, sz * 0.175); chG.add(wG);
    addM(wG, K, "chassis", cyl(0.095, 0.062, 20), FMat.tire, [0, 0, 0], [PI / 2, 0, 0]);
    addM(wG, K, "chassis", cyl(0.052, 0.066, 14), FMat.rim, [0, 0, 0], [PI / 2, 0, 0]);
    addM(wG, K, "chassis", cyl(0.018, 0.070, 10), FMat.dark, [0, 0, 0], [PI / 2, 0, 0]);
    frontWheels.push(wG);
  }

  // ── 2. Rear Steer Axle, Knuckles & Hydraulic Steering Cylinder (x = -0.22) ──
  const stG = K.group("steerAxle"); truckG.add(stG);
  addM(stG, K, "steerAxle", box(0.052, 0.048, 0.24), FMat.slate, [-0.22, 0.075, 0]);
  // Double-acting rear hydraulic steering cylinder & tie rod
  addM(stG, K, "steerAxle", cyl(0.016, 0.18, 12), FMat.hydBlue, [-0.18, 0.075, 0], [PI / 2, 0, 0]);
  addM(stG, K, "steerAxle", cyl(0.008, 0.25, 10), FMat.chrome, [-0.18, 0.075, 0], [PI / 2, 0, 0]);
  const rearKnuckles = [];
  for (const sz of [-1, 1]) {
    const kn = new THREE.Group(); kn.position.set(-0.22, 0.072, sz * 0.165); stG.add(kn);
    addM(kn, K, "steerAxle", cyl(0.016, 0.05, 10), FMat.steel, [0, 0.02, -sz * 0.02]);
    addM(kn, K, "steerAxle", cyl(0.072, 0.052, 18), FMat.tire, [0, 0, 0], [PI / 2, 0, 0]);
    addM(kn, K, "steerAxle", cyl(0.038, 0.056, 12), FMat.rim, [0, 0, 0], [PI / 2, 0, 0]);
    rearKnuckles.push(kn);
  }

  // ── 3. Drive Motor / Engine & Differential Transaxle ──
  const pwG = K.group("powertrain"); truckG.add(pwG);
  const motorRotor = addM(pwG, K, "powertrain", cyl(0.052, 0.14, 16), FMat.hydBlue, [-0.04, 0.165, 0], [0, 0, PI / 2]);
  addM(pwG, K, "powertrain", box(0.11, 0.095, 0.13), FMat.slate, [0.08, 0.14, 0]);
  addM(pwG, K, "powertrain", cyl(0.038, 0.11, 14), FMat.steel, [0.15, 0.095, 0], [PI / 2, 0, 0]);

  // ── 4. Hydraulic Pump, Oil Tank & 3-Lever Control Valve ──
  const hyG = K.group("hydSystem"); truckG.add(hyG);
  addM(hyG, K, "hydSystem", box(0.12, 0.095, 0.085), FMat.steel, [0.02, 0.18, -0.155]);
  addM(hyG, K, "hydSystem", cyl(0.028, 0.075, 14), FMat.hydBlue, [0.09, 0.175, -0.155], [0, 0, PI / 2]);
  // Right-hand 3-lever hydraulic control valve console (lift, tilt, side-shift)
  addM(hyG, K, "hydSystem", box(0.065, 0.085, 0.065), FMat.dark, [0.11, 0.30, -0.095]);
  const levers = [];
  for (let i = 0; i < 3; i++) {
    const lv = new THREE.Group(); lv.position.set(0.11, 0.34, -0.112 + i * 0.017); hyG.add(lv);
    addM(lv, K, "hydSystem", cyl(0.0045, 0.075, 8), FMat.chrome, [0, 0.038, 0]);
    addM(lv, K, "hydSystem", new THREE.SphereGeometry(0.009, 8, 8), i === 0 ? FMat.orange : i === 1 ? FMat.hydBlue : FMat.dark, [0, 0.078, 0]);
    levers.push(lv);
  }

  // ── 5. Operator Compartment & FOPS Overhead Guard ──
  const ogG = K.group("overheadGuard"); truckG.add(ogG);
  // Seat + steering column + wheel
  addM(ogG, K, "overheadGuard", box(0.11, 0.04, 0.12), FMat.dark, [-0.07, 0.275, 0]);
  addM(ogG, K, "overheadGuard", box(0.035, 0.13, 0.12), FMat.dark, [-0.12, 0.34, 0], [0, 0, 0.18]);
  addM(ogG, K, "overheadGuard", cyl(0.014, 0.20, 10), FMat.dark, [0.09, 0.31, 0.03], [0, 0, 0.32]);
  addM(ogG, K, "overheadGuard", new THREE.TorusGeometry(0.048, 0.008, 8, 16), FMat.dark, [0.055, 0.405, 0.03], [PI / 2, -0.32, 0]);
  // Four-pillar tubular FOPS overhead guard + roof bars + amber strobe
  for (const sz of [-1, 1]) {
    addM(ogG, K, "overheadGuard", box(0.022, 0.36, 0.022), FMat.dark, [0.10, 0.39, sz * 0.13], [0, 0, 0.16]);
    addM(ogG, K, "overheadGuard", box(0.024, 0.34, 0.022), FMat.dark, [-0.20, 0.40, sz * 0.13], [0, 0, -0.10]);
    addM(ogG, K, "overheadGuard", box(0.32, 0.022, 0.022), FMat.dark, [-0.05, 0.565, sz * 0.13]);
  }
  for (let i = 0; i < 6; i++) {
    addM(ogG, K, "overheadGuard", box(0.014, 0.014, 0.28), FMat.yellow, [-0.18 + i * 0.052, 0.568, 0]);
  }
  const beaconMesh = addM(ogG, K, "overheadGuard", cyl(0.016, 0.034, 12), FMat.beacon, [-0.18, 0.595, 0]);

  // ── 6. Massive Cast-Iron Rear Counterweight (behind rear steer axle!) ──
  const cwG = K.group("counterweight"); truckG.add(cwG);
  addM(cwG, K, "counterweight", box(0.14, 0.22, 0.30), FMat.dark, [-0.30, 0.22, 0]);
  addM(cwG, K, "counterweight", cyl(0.072, 0.22, 16), FMat.dark, [-0.31, 0.22, 0.14]);
  addM(cwG, K, "counterweight", cyl(0.072, 0.22, 16), FMat.dark, [-0.31, 0.22, -0.14]);
  addM(cwG, K, "counterweight", box(0.012, 0.048, 0.26), FMat.yellow, [-0.375, 0.24, 0]);

  // ── MAST PIVOT (tilts around Z right at the front drive axle fulcrum x=+0.215, y=0.115!) ──
  const mastPivot = new THREE.Group();
  mastPivot.position.set(0.215, 0.115, 0);
  truckG.add(mastPivot);

  // ── 7. Outer Mast Channels & Guide Rollers ──
  const omG = K.group("outerMast"); mastPivot.add(omG);
  for (const sz of [-1, 1]) {
    addM(omG, K, "outerMast", box(0.040, 0.56, 0.028), FMat.slate, [0, 0.28, sz * 0.115]);
    // Upper & lower guide rollers inside outer channel
    addM(omG, K, "outerMast", cyl(0.018, 0.022, 12), FMat.chrome, [0.012, 0.50, sz * 0.105], [PI / 2, 0, 0]);
  }
  addM(omG, K, "outerMast", box(0.030, 0.032, 0.23), FMat.dark, [-0.01, 0.06, 0]);
  addM(omG, K, "outerMast", box(0.030, 0.032, 0.23), FMat.dark, [-0.01, 0.53, 0]);

  // ── 8. Inner Telescoping Mast & Mast Rollers ──
  const innerMastG = new THREE.Group();
  mastPivot.add(innerMastG);
  const imG = K.group("innerMast"); innerMastG.add(imG);
  for (const sz of [-1, 1]) {
    addM(imG, K, "innerMast", box(0.032, 0.52, 0.022), FMat.orange, [0.018, 0.27, sz * 0.088]);
    addM(imG, K, "innerMast", cyl(0.016, 0.020, 12), FMat.steel, [0.012, 0.05, sz * 0.095], [PI / 2, 0, 0]);
  }
  addM(imG, K, "innerMast", box(0.034, 0.034, 0.18), FMat.dark, [0.018, 0.52, 0]); // top crosshead

  // ── 9. Main Hydraulic Lift Cylinder (central vertical ram) ──
  const lcG = K.group("liftCyl"); mastPivot.add(lcG);
  addM(lcG, K, "liftCyl", cyl(0.024, 0.44, 16), FMat.hydBlue, [0.005, 0.24, 0]);
  const liftRod = mkSpanCyl(lcG, "liftCyl", 0.015, FMat.chrome);

  // ── 10. Leaf Lift Chains & Chain Sheaves (2:1 velocity ratio!) ──
  const chnG = K.group("liftChains"); mastPivot.add(chnG);
  const sheaveG = new THREE.Group();
  chnG.add(sheaveG);
  const sheaves = [];
  for (const sz of [-1, 1]) {
    const sh = addM(sheaveG, K, "liftChains", cyl(0.028, 0.018, 16), FMat.chain, [0.024, 0, sz * 0.048], [PI / 2, 0, 0]);
    sheaves.push(sh);
  }
  // Anchor-to-sheave & sheave-to-carriage chain runs (dynamically spanned!)
  const chainBackL = mkSpanCyl(chnG, "liftChains", 0.007, FMat.chain);
  const chainBackR = mkSpanCyl(chnG, "liftChains", 0.007, FMat.chain);
  const chainFrontL = mkSpanCyl(chnG, "liftChains", 0.007, FMat.chain);
  const chainFrontR = mkSpanCyl(chnG, "liftChains", 0.007, FMat.chain);

  // ── 11. Twin Mast Tilt Cylinders (in truckG space connecting chassis -> outerMast!) ──
  const tcG = K.group("tiltCyls"); truckG.add(tcG);
  const tiltCyls = [];
  for (const sz of [-1, 1]) {
    const bar = mkSpanCyl(tcG, "tiltCyls", 0.016, FMat.hydBlue);
    const rod = mkSpanCyl(tcG, "tiltCyls", 0.010, FMat.chrome);
    tiltCyls.push({ sz, bar, rod });
  }

  // ── 12. Fork Carriage, Load Backrest, Tines & Pallet Load ──
  const carriageG = new THREE.Group();
  mastPivot.add(carriageG);
  const cfG = K.group("carriageForks"); carriageG.add(cfG);
  // Carriage backing rails
  addM(cfG, K, "carriageForks", box(0.024, 0.13, 0.25), FMat.dark, [0.048, 0.06, 0]);
  // Tall barred steel load backrest
  for (let i = 0; i < 5; i++) {
    addM(cfG, K, "carriageForks", box(0.012, 0.18, 0.012), FMat.dark, [0.052, 0.20, -0.10 + i * 0.05]);
  }
  addM(cfG, K, "carriageForks", box(0.014, 0.014, 0.22), FMat.amber, [0.052, 0.29, 0]);
  // Twin forged L-shaped steel fork tines
  for (const sz of [-1, 1]) {
    addM(cfG, K, "carriageForks", box(0.016, 0.14, 0.036), FMat.steel, [0.066, 0.055, sz * 0.072]);
    addM(cfG, K, "carriageForks", box(0.32, 0.014, 0.036), FMat.steel, [0.22, -0.008, sz * 0.072]);
  }
  // Wooden pallet + strapped cargo boxes (positioned on forks when carried, or resting on floor before docking!)
  const palletG = new THREE.Group();
  cfG.add(palletG);
  addM(palletG, K, "carriageForks", box(0.28, 0.014, 0.28), FMat.wood, [0.22, 0.036, 0]);
  for (const pz of [-0.115, 0, 0.115]) {
    addM(palletG, K, "carriageForks", box(0.28, 0.028, 0.022), FMat.wood, [0.22, 0.015, pz]);
  }
  addM(palletG, K, "carriageForks", box(0.24, 0.14, 0.24), FMat.boxA, [0.22, 0.115, 0]);
  addM(palletG, K, "carriageForks", box(0.22, 0.10, 0.22), FMat.boxB, [0.22, 0.235, 0]);
  // Blue pallet straps
  for (const sz of [-0.065, 0.065]) {
    addM(palletG, K, "carriageForks", box(0.248, 0.245, 0.010), FMat.strap, [0.22, 0.165, sz]);
  }

  // ── 3D Auto-Sized Step Labels ──
  const lbG = new THREE.Group(); rootG.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · HYDRAULIC PUMP PRESSURIZES OIL", "#0284c7", 0.06, 0.96, 0, 0.28),
    mkLabel40(lbG, "2 · FORGED TINES SLIDE INTO PALLET", "#16a34a", 0.06, 0.96, 0, 0.28),
    mkLabel40(lbG, "3 · 2:1 CHAINS LIFT CARRIAGE AT 2× SPEED", "#d97706", 0.06, 0.96, 0, 0.28),
    mkLabel40(lbG, "4 · INNER MAST TELESCOPES FOR STACKING", "#ea580c", 0.06, 0.96, 0, 0.28),
    mkLabel40(lbG, "5 · TILT BACK TO CRADLE · COUNTERWEIGHT BALANCES", "#7c3aed", 0.06, 0.96, 0, 0.28),
    mkLabel40(lbG, "6 · REAR-WHEEL STEERING & PALLET LOWER", "#dc2626", 0.06, 0.96, 0, 0.28),
  ];

  const hud = makeForkliftHud();
  // Whole forklift + extended mast + pallet framed cleanly in EVERY step camera!
  const CAMS = [
    [[0.02, 0.30, 0], 1.04, [0.45, 0.36, 1.04]],  // Step 1: Pump & valve
    [[0.06, 0.28, 0], 1.06, [0.56, 0.34, 1.00]],  // Step 2: Forks enter pallet
    [[0.08, 0.36, 0], 1.12, [0.54, 0.34, 1.02]],  // Step 3: 2:1 chain lift
    [[0.08, 0.44, 0], 1.24, [0.52, 0.32, 1.05]],  // Step 4: Inner mast extended high!
    [[0.04, 0.34, 0], 1.12, [0.16, 0.32, 1.12]],  // Step 5: Side profile tilt back & fulcrum balance
    [[0.00, 0.30, 0], 1.10, [-0.52, 0.42, 0.98]], // Step 6: Rear-wheel steer turn
  ];

  function updateHyd(lift, mastExt, tilt) {
    // 1. Inner mast telescopes up by mastExt * 0.36
    const mY = mastExt * 0.36;
    innerMastG.position.y = mY;
    // 2. Lift cylinder plunger rises half as far as the 2:1 carriage!
    const carY = lift * 0.62;
    carriageG.position.y = carY;
    const sheaveY = 0.28 + carY * 0.50;
    sheaveG.position.y = sheaveY;
    vA.set(0.005, 0.14, 0); vB.set(0.005, sheaveY, 0);
    placeSpan(liftRod, vA, vB);
    // 3. Dynamic 2:1 leaf chains: outer mast anchor -> rising sheaves -> carriage
    for (const [bCh, fCh, sz] of [[chainBackL, chainFrontL, -0.048], [chainBackR, chainFrontR, 0.048]]) {
      vA.set(0.008, 0.10, sz); vB.set(0.014, sheaveY, sz); placeSpan(bCh, vA, vB);
      vA.set(0.036, sheaveY, sz); vB.set(0.044, carY + 0.08, sz); placeSpan(fCh, vA, vB);
    }
    // 4. Twin horizontal tilt cylinders in truckG space (chassis -> tilted outer mast)
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (const { sz, bar, rod } of tiltCyls) {
      vA.set(0.02, 0.165, sz * 0.115);
      // Mast lug at mastPivot local (-0.015, 0.06, sz*0.115)
      vB.set(mastPivot.position.x + (-0.015) * ca - 0.06 * sa, mastPivot.position.y + (-0.015) * sa + 0.06 * ca, sz * 0.115);
      placeSpan(bar, vA, vB, 0.11);
      placeSpan(rod, vA, vB);
    }
  }
  updateHyd(0.02, 0, 0);

  return {
    K, deskLift: 0.10, deskZoom: 1.34, closeup: "liftChains", closeDir: [0.52, 0.34, 1.02], steps: FORK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis:       [0, -0.14, 0],
      steerAxle:     [-0.18, -0.14, 0.10],
      powertrain:    [0, -0.04, -0.16],
      hydSystem:     [0.06, 0.04, -0.22],
      overheadGuard: [-0.06, 0.24, 0],
      counterweight: [-0.26, 0.06, 0],
      outerMast:     [0.10, 0.06, -0.06],
      innerMast:     [0.14, 0.18, 0],
      liftCyl:       [0.08, 0.12, 0.10],
      liftChains:    [0.16, 0.14, 0.12],
      tiltCyls:      [0.06, -0.06, 0.16],
      carriageForks: [0.28, 0.02, 0],
    },
    animate(t) {
      const p = ((t % FORK_T) + FORK_T) % FORK_T;
      const S = forkState(p);

      truckG.position.x = S.driveX;
      truckG.rotation.y = S.yaw;
      mastPivot.rotation.z = S.tilt;

      // Pallet stays fixed in world before forks slide into it during Step 1-2
      palletG.position.x = S.hasLoad ? 0 : (0.02 - S.driveX);

      // Rotate drive wheels & pivot rear steer knuckles sharply in Step 6!
      for (const w of frontWheels) w.rotation.z = -S.driveX * 10;
      for (const kn of rearKnuckles) kn.rotation.y = S.steerAng;
      for (const sh of sheaves) sh.rotation.y = S.lift * 12;
      motorRotor.rotation.x = t * (S.ph === 0 ? 12 : 6);
      beaconMesh.material.emissiveIntensity = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 7));

      // Animate 3 control levers according to active step
      levers[0].rotation.z = (S.ph === 2 || S.ph === 3) ? -0.35 : S.ph === 5 ? 0.30 : 0;
      levers[1].rotation.z = S.ph === 4 ? -0.35 : 0;
      levers[2].rotation.z = 0;

      updateHyd(S.lift, S.mastExt, S.tilt);

      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.96 + S.mastExt * 0.24 + ogG.position.y * 0.4; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ═══════════════ v89: Dump Truck / Rear Tipper (傾卸車・砂石車) ═══════════════
export function buildDumpTruck() {
  const K = new Kit();
  const root = K.root;
  const mat = (color, roughness = 0.48, metalness = 0.25) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const M = {
    frame: mat(0x334155, 0.55, 0.45),
    dark: mat(0x1e293b, 0.65, 0.30),
    cabBlue: mat(0x1d4ed8, 0.30, 0.28),
    cabTrim: mat(0x1e3a8a, 0.35, 0.25),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.12, metalness: 0.1, transmission: 0.55, transparent: true, opacity: 0.78 }),
    bodyAmber: mat(0xf59e0b, 0.38, 0.22),
    bodyDark: mat(0xd97706, 0.42, 0.25),
    gateOrange: mat(0xea580c, 0.38, 0.24),
    chrome: mat(0xe2e8f0, 0.16, 0.90),
    steel: mat(0x64748b, 0.38, 0.68),
    hydBlue: mat(0x0284c7, 0.32, 0.40),
    cylSky: mat(0x0ea5e9, 0.28, 0.50),
    rubber: mat(0x18181b, 0.88, 0.05),
    rim: mat(0xcbd5e1, 0.30, 0.65),
    hinge: mat(0xb45309, 0.38, 0.55),
    latchRed: mat(0xdc2626, 0.35, 0.42),
    tarpGreen: mat(0x16a34a, 0.65, 0.10),
    gravel: mat(0xa8a29e, 0.92, 0.04),
    gravelDark: mat(0x78716c, 0.95, 0.02),
    lightY: new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.6, roughness: 0.2 }),
    lightR: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.5, roughness: 0.25 }),
  };

  // Ground reference ring at y = 0 (matching forklift/bulldozer scale)
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 0.78, 64),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -Math.PI / 2; floorRing.position.y = 0.002;
  root.add(floorRing);

  // Scaled truck container so truck sits cleanly on y = 0 inside the standard stage
  const truckG = new THREE.Group();
  const SC = 0.34;
  truckG.scale.setScalar(SC);
  truckG.position.set(0.02, 0.82 * SC, 0);
  root.add(truckG);

  const mkWheel = (r, w) => {
    const g = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 24), M.rubber);
    tire.rotation.x = Math.PI / 2; g.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.012, 18), M.rim);
    rim.rotation.x = Math.PI / 2; g.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.25, r * 0.25, w + 0.028, 12), M.dark);
    hub.rotation.x = Math.PI / 2; g.add(hub);
    return g;
  };

  const reg = (k, parent) => { const g = K.group(k); parent.add(g); return g; };

  // 1. Ladder Frame Rails & Subframe (chassis)
  const chassisG = reg("chassis", truckG);
  for (const z of [-0.24, 0.24]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.11, 0.06), M.frame);
    rail.position.set(0.08, -0.36, z); chassisG.add(rail);
    const sub = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.065, 0.055), M.dark);
    sub.position.set(-0.26, -0.275, z); chassisG.add(sub);
  }
  for (const x of [-1.22, -0.68, -0.05, 0.55, 1.15, 1.48]) {
    const cm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.48), M.frame);
    cm.position.set(x, -0.36, 0); chassisG.add(cm);
  }
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 1.08), M.dark);
  bumper.position.set(1.56, -0.38, 0); chassisG.add(bumper);
  for (const z of [-0.38, 0.38]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.14), M.lightY);
    hl.position.set(1.61, -0.37, z); chassisG.add(hl);
  }
  const rGuard = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 1.04), M.dark);
  rGuard.position.set(-1.35, -0.44, 0); chassisG.add(rGuard);
  for (const z of [-0.40, 0.40]) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 0.14), M.lightR);
    tl.position.set(-1.39, -0.44, z); chassisG.add(tl);
  }
  const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.20, 0.22), M.steel);
  fuelTank.position.set(0.24, -0.44, -0.38); chassisG.add(fuelTank);

  // 2. Forward-Control Steel Cab (cab)
  const cabG = reg("cab", truckG);
  const cabLower = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.42, 1.04), M.cabBlue);
  cabLower.position.set(1.14, -0.08, 0); cabG.add(cabLower);
  const cabUpper = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 1.00), M.cabBlue);
  cabUpper.position.set(1.11, 0.34, 0); cabG.add(cabUpper);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.98), M.cabTrim);
  cabRoof.position.set(1.11, 0.57, 0); cabG.add(cabRoof);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.32, 0.88), M.glass);
  ws.position.set(1.45, 0.34, 0); ws.rotation.z = 0.09; cabG.add(ws);
  for (const z of [-0.505, 0.505]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.02), M.glass);
    sw.position.set(1.14, 0.34, z); cabG.add(sw);
    const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.14), M.dark);
    mArm.position.set(1.44, 0.38, z > 0 ? 0.56 : -0.56); cabG.add(mArm);
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.06), M.dark);
    mir.position.set(1.48, 0.30, z > 0 ? 0.62 : -0.62); cabG.add(mir);
    const stp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.08), M.chrome);
    stp.position.set(1.06, -0.34, z > 0 ? 0.52 : -0.52); cabG.add(stp);
  }
  for (let i = 0; i < 4; i++) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.72), M.chrome);
    sl.position.set(1.515, -0.14 + i * 0.068, 0); cabG.add(sl);
  }
  for (const z of [-0.30, 0, 0.30]) {
    const ml = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.08), M.lightY);
    ml.position.set(1.40, 0.61, z); cabG.add(ml);
  }

  // 3. Front Steer Axle & Leaf Springs (frontAxle)
  const frontAxleG = reg("frontAxle", truckG);
  const fBeam = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.94), M.dark);
  fBeam.position.set(1.05, -0.58, 0); frontAxleG.add(fBeam);
  const tieRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.92, 8), M.steel);
  tieRod.rotation.x = Math.PI / 2; tieRod.position.set(0.96, -0.59, 0); frontAxleG.add(tieRod);
  for (const z of [-0.26, 0.26]) {
    const spr = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.045, 0.05), M.steel);
    spr.position.set(1.05, -0.49, z); frontAxleG.add(spr);
  }
  for (const z of [-0.50, 0.50]) {
    const w = mkWheel(0.24, 0.14);
    w.position.set(1.05, -0.58, z); frontAxleG.add(w);
  }

  // 4. Tandem Rear Drive Axles & Bogie Suspension (tandemAxles)
  const tandemG = reg("tandemAxles", truckG);
  for (const ax of [-0.45, -0.98]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.96, 12), M.dark);
    tube.rotation.x = Math.PI / 2; tube.position.set(ax, -0.58, 0); tandemG.add(tube);
    const diff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), M.frame);
    diff.position.set(ax, -0.58, 0); tandemG.add(diff);
    for (const s of [-1, 1]) {
      for (const dz of [0.39, 0.54]) {
        const w = mkWheel(0.24, 0.125);
        w.position.set(ax, -0.58, s * dz); tandemG.add(w);
      }
    }
  }
  const interShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.52, 8), M.steel);
  interShaft.rotation.z = Math.PI / 2; interShaft.position.set(-0.715, -0.54, 0); tandemG.add(interShaft);
  for (const z of [-0.26, 0.26]) {
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.065, 0.055), M.steel);
    bogie.position.set(-0.715, -0.46, z); tandemG.add(bogie);
    const trun = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), M.frame);
    trun.rotation.x = Math.PI / 2; trun.position.set(-0.715, -0.45, z); tandemG.add(trun);
  }

  // 5. PTO, Hydraulic Gear Pump, Oil Tank & Tipping Valve (ptoHyd)
  const ptoG = reg("ptoHyd", truckG);
  const gbox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.24), M.frame);
  gbox.position.set(0.56, -0.46, 0); ptoG.add(gbox);
  const ptoUnit = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.14), M.hydBlue);
  ptoUnit.position.set(0.54, -0.46, 0.18); ptoG.add(ptoUnit);
  const pumpRotor = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 10), M.cylSky);
  pumpRotor.rotation.z = Math.PI / 2; pumpRotor.position.set(0.42, -0.46, 0.20); ptoG.add(pumpRotor);
  const hydTank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.22), M.hydBlue);
  hydTank.position.set(0.28, -0.42, 0.40); ptoG.add(hydTank);
  const sightGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.015), M.glass);
  sightGlass.position.set(0.28, -0.42, 0.515); ptoG.add(sightGlass);
  const valve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.12), M.chrome);
  valve.position.set(0.48, -0.35, 0.34); ptoG.add(valve);
  const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8), M.dark);
  hose.rotation.x = Math.PI / 2; hose.position.set(0.60, -0.35, 0.18); ptoG.add(hose);

  // 6. Multi-Stage Telescopic Hoist Cylinder (hoistCyl)
  const HOIST_BX = 0.64, HOIST_BY = -0.34;
  const hoistG = reg("hoistCyl", truckG);
  const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.44), M.dark);
  cradle.position.set(HOIST_BX, HOIST_BY, 0); hoistG.add(cradle);
  const cylPivot = new THREE.Group();
  cylPivot.position.set(HOIST_BX, HOIST_BY, 0);
  hoistG.add(cylPivot);
  const baseBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.076, 0.60, 18), M.cylSky);
  baseBarrel.position.y = 0.30; cylPivot.add(baseBarrel);
  const collar0 = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.04, 18), M.dark);
  collar0.position.y = 0.60; cylPivot.add(collar0);
  const stg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.56, 16), M.chrome);
  cylPivot.add(stg1);
  const stg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 16), M.chrome);
  cylPivot.add(stg2);
  const stg3 = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.56, 16), M.chrome);
  cylPivot.add(stg3);
  const topEye = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.14, 14), M.dark);
  topEye.rotation.x = Math.PI / 2; cylPivot.add(topEye);

  // 7. Rear Tipping Hinge & Pivot Pins (rearHinge)
  const PIVOT_X = -1.26, PIVOT_Y = -0.24;
  const hingeG = reg("rearHinge", truckG);
  for (const z of [-0.26, 0.26]) {
    const brk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.09), M.hinge);
    brk.position.set(PIVOT_X, PIVOT_Y - 0.02, z); hingeG.add(brk);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 14), M.chrome);
    pin.rotation.x = Math.PI / 2; pin.position.set(PIVOT_X, PIVOT_Y, z); hingeG.add(pin);
  }
  const hingeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.62, 12), M.hinge);
  hingeBar.rotation.x = Math.PI / 2; hingeBar.position.set(PIVOT_X, PIVOT_Y, 0); hingeG.add(hingeBar);

  // Master tipping pivot for dump body + tailgate + latch + tarp + gravel
  const tipPivot = new THREE.Group();
  tipPivot.position.set(PIVOT_X, PIVOT_Y, 0);
  truckG.add(tipPivot);

  // 8. Ribbed Steel Dump Body & Cab Protector Canopy (dumpBody)
  const bodyG = reg("dumpBody", tipPivot);
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.06, 1.08), M.bodyDark);
  bedFloor.position.set(0.98, 0.04, 0); bodyG.add(bedFloor);
  for (const z of [-0.26, 0.26]) {
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.06), M.dark);
    sill.position.set(0.97, 0.00, z); bodyG.add(sill);
  }
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.64, 0.05), M.bodyAmber);
    wall.position.set(0.98, 0.38, s * 0.52); bodyG.add(wall);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.055, 0.08), M.bodyDark);
    topRail.position.set(0.98, 0.71, s * 0.52); bodyG.add(topRail);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.62, 0.045), M.bodyDark);
      rib.position.set(0.14 + i * 0.33, 0.38, s * 0.555); bodyG.add(rib);
    }
  }
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 1.08), M.bodyAmber);
  frontWall.position.set(1.93, 0.41, 0); bodyG.add(frontWall);
  const doghouse = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.26), M.bodyDark);
  doghouse.position.set(1.88, 0.34, 0); bodyG.add(doghouse);
  const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 1.06), M.bodyAmber);
  canopyTop.position.set(2.14, 0.85, 0); bodyG.add(canopyTop);
  for (const s of [-1, 1]) {
    const cSide = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.04), M.bodyDark);
    cSide.position.set(2.12, 0.79, s * 0.51); bodyG.add(cSide);
  }

  // 9. Top-Hinged Auto-Swinging Tailgate (tailgate)
  const gateG = reg("tailgate", tipPivot);
  const gatePivot = new THREE.Group();
  gatePivot.position.set(0.02, 0.70, 0);
  gateG.add(gatePivot);
  const gatePanel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.66, 1.02), M.gateOrange);
  gatePanel.position.set(-0.02, -0.34, 0); gatePivot.add(gatePanel);
  for (const z of [-0.34, 0, 0.34]) {
    const gRib = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.05), M.bodyDark);
    gRib.position.set(-0.055, -0.34, z); gatePivot.add(gRib);
  }
  for (const z of [-0.52, 0.52]) {
    const gPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.10, 12), M.chrome);
    gPin.rotation.x = Math.PI / 2; gPin.position.set(0, 0, z); gatePivot.add(gPin);
  }

  // 10. Automatic Tailgate Lock & Latch Linkage (tailgateLatch)
  const latchG = reg("tailgateLatch", tipPivot);
  const latchHooks = [];
  for (const s of [-1, 1]) {
    const lp = new THREE.Group();
    lp.position.set(0.03, 0.05, s * 0.54);
    const hook = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.04), M.latchRed);
    hook.position.set(-0.04, 0.02, 0); lp.add(hook);
    const claw = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.04), M.latchRed);
    claw.position.set(-0.09, 0.06, 0); lp.add(claw);
    latchG.add(lp); latchHooks.push(lp);
  }
  const latchRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.12, 10), M.latchRed);
  latchRod.rotation.x = Math.PI / 2; latchRod.position.set(0.06, 0.03, 0); latchG.add(latchRod);
  const actCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 10), M.dark);
  actCyl.rotation.z = Math.PI / 2; actCyl.position.set(0.24, 0.03, 0.44); latchG.add(actCyl);

  // 11. Electric Roll-Up Tarp System (tarpRoller)
  const tarpG = reg("tarpRoller", tipPivot);
  const tarpDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.06, 14), M.tarpGreen);
  tarpDrum.rotation.x = Math.PI / 2; tarpDrum.position.set(1.94, 0.80, 0); tarpG.add(tarpDrum);
  const tarpMotor = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.10), M.dark);
  tarpMotor.position.set(1.94, 0.80, 0.58); tarpG.add(tarpMotor);
  const tarpSheet = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.02, 0.98), M.tarpGreen);
  tarpSheet.position.set(1.00, 0.74, 0); tarpG.add(tarpSheet);
  const tarpArms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.028, 0.028), M.chrome);
    arm.position.set(1.00, 0.54, s * 0.58); tarpG.add(arm); tarpArms.push(arm);
  }

  // 12. Gravel & Aggregate Load (gravelLoad)
  const gravelG = reg("gravelLoad", tipPivot);
  const bedHeap = new THREE.Group();
  const heapMain = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.44, 0.94), M.gravel);
  heapMain.position.set(0.98, 0.30, 0); bedHeap.add(heapMain);
  const ridgeCoords = [
    [0.52, 0.58, 0, 0.48, 0.24, 0.76], [1.02, 0.64, 0, 0.56, 0.30, 0.82], [1.48, 0.56, 0, 0.44, 0.22, 0.74],
    [0.75, 0.60, 0.24, 0.28, 0.16, 0.28], [1.22, 0.60, -0.22, 0.30, 0.16, 0.28],
  ];
  for (const [x, y, z, w, h, d] of ridgeCoords) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), M.gravelDark);
    rk.scale.set(w / 0.35, h / 0.35, d / 0.35);
    rk.position.set(x, y, z); bedHeap.add(rk);
  }
  gravelG.add(bedHeap);

  const spillG = new THREE.Group();
  const spillPile = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.48, 12), M.gravel);
  spillPile.position.set(-1.58, -0.58, 0); spillG.add(spillPile);
  const spillChunks = [];
  for (let i = 0; i < 8; i++) {
    const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065 + (i % 3) * 0.015, 0), i % 2 ? M.gravel : M.gravelDark);
    spillG.add(ch); spillChunks.push(ch);
  }
  truckG.add(spillG);

  // Register every mesh for raycast clicking & part highlighting
  for (const [pk, grp] of [
    ["chassis", chassisG], ["cab", cabG], ["frontAxle", frontAxleG], ["tandemAxles", tandemG],
    ["ptoHyd", ptoG], ["hoistCyl", hoistG], ["rearHinge", hingeG], ["dumpBody", bodyG],
    ["tailgate", gateG], ["tailgateLatch", latchG], ["tarpRoller", tarpG], ["gravelLoad", gravelG], ["gravelLoad", spillG],
  ]) {
    grp.traverse((o) => {
      if (o.isMesh) {
        o.userData.part = pk;
        o.castShadow = true; o.receiveShadow = true;
        o.userData.partId = pk; K.parts[pk].meshes.push(o);
      }
    });
  }

  // Floating 3D step badges
  const lbG = new THREE.Group(); root.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · LOAD GRAVEL & RETRACT TARP", "#16a34a", 0.02, 0.86, 0, 0.28),
    mkLabel40(lbG, "2 · PTO ENGAGES & PUMP PRESSURIZES", "#0284c7", 0.02, 0.86, 0, 0.28),
    mkLabel40(lbG, "3 · 4-STAGE TELESCOPIC HOIST EXTENDS", "#0ea5e9", 0.02, 0.94, 0, 0.28),
    mkLabel40(lbG, "4 · REAR HINGE PIVOTS & TAILGATE UNLATCHES", "#d97706", 0.02, 1.04, 0, 0.28),
    mkLabel40(lbG, "5 · GRAVEL SLIDES OUT AT 48° TIP ANGLE", "#ea580c", 0.02, 1.08, 0, 0.28),
    mkLabel40(lbG, "6 · VALVE RETURNS OIL · BODY LOWERS & LATCHES", "#dc2626", 0.02, 0.86, 0, 0.28),
  ];

  const hud = makeDumpHud();
  const CAMS = [
    [[0.02, 0.28, 0], 1.12, [0.50, 0.34, 1.02]],
    [[0.06, 0.26, 0], 1.10, [0.54, 0.32, 1.00]],
    [[0.02, 0.34, 0], 1.18, [0.46, 0.34, 1.04]],
    [[-0.04, 0.38, 0], 1.24, [-0.28, 0.34, 1.06]],
    [[-0.08, 0.40, 0], 1.28, [-0.36, 0.32, 1.06]],
    [[0.02, 0.28, 0], 1.14, [0.44, 0.34, 1.04]],
  ];

  const updateHoist = (tipRad) => {
    const ux = PIVOT_X + 1.90 * Math.cos(tipRad) - 0.54 * Math.sin(tipRad);
    const uy = PIVOT_Y + 1.90 * Math.sin(tipRad) + 0.54 * Math.cos(tipRad);
    const vx = ux - HOIST_BX, vy = uy - HOIST_BY;
    const L = Math.hypot(vx, vy);
    cylPivot.rotation.z = Math.atan2(vy, vx) - Math.PI / 2;
    const ext = Math.max(0, L - 0.60);
    const e1 = Math.min(0.52, ext);
    const e2 = Math.min(0.52, Math.max(0, ext - 0.48));
    const e3 = Math.max(0, ext - 0.96);
    stg1.position.y = 0.32 + e1;
    stg2.position.y = 0.33 + e1 + e2;
    stg3.position.y = 0.34 + e1 + e2 + e3;
    topEye.position.y = L;
  };
  updateHoist(0);

  return {
    K, deskLift: 0.10, deskZoom: 1.36, closeup: "hoistCyl", closeDir: [0.46, 0.34, 1.02], steps: DUMP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassis:       [0, -0.20, 0],
      cab:           [0.36, 0.24, 0],
      frontAxle:     [0.26, -0.28, 0],
      tandemAxles:   [-0.26, -0.28, 0],
      ptoHyd:        [0.06, -0.14, 0.38],
      hoistCyl:      [0.24, 0.24, 0],
      rearHinge:     [-0.36, -0.06, 0],
      dumpBody:      [0, 0.34, 0],
      tailgate:      [-0.38, 0.18, 0],
      tailgateLatch: [-0.38, -0.18, 0],
      tarpRoller:    [0.08, 0.52, 0],
      gravelLoad:    [0, 0.50, 0],
    },
    animate(t) {
      const p = ((t % DUMP_T) + DUMP_T) % DUMP_T;
      const S = dumpState(p);
      const tipRad = (S.tipDeg * Math.PI) / 180;

      tipPivot.rotation.z = tipRad;
      updateHoist(tipRad);

      gatePivot.rotation.z = -tipRad * S.latchOpen;
      for (const lp of latchHooks) lp.rotation.z = -0.85 * S.latchOpen;

      const ts = Math.max(0.04, S.tarpClosed);
      tarpSheet.scale.x = ts;
      tarpSheet.position.x = 1.94 - (1.88 * ts) / 2;
      for (const a of tarpArms) a.rotation.z = -0.55 * (1 - S.tarpClosed);

      bedHeap.scale.y = Math.max(0.05, S.gravelIn);
      bedHeap.position.x = -0.35 * S.gravelOut * (S.ph >= 3 ? 1 : 0);

      spillG.visible = S.gravelOut > 0.02;
      const scP = Math.max(0.05, S.gravelOut);
      spillPile.scale.set(0.6 + 0.55 * scP, scP, 0.6 + 0.55 * scP);
      spillPile.position.y = -0.82 + 0.24 * scP;
      const flowing = S.ph === 4 || (S.ph === 3 && S.u > 0.6);
      for (let i = 0; i < spillChunks.length; i++) {
        const ch = spillChunks[i];
        ch.visible = flowing;
        if (flowing) {
          const ft = ((S.tc * 1.6 + i * 0.14) % 1);
          ch.position.set(-1.28 - ft * 0.42, -0.18 - ft * 0.58, ((i % 4) - 1.5) * 0.18);
          ch.rotation.set(ft * 6, ft * 4, i);
        }
      }

      pumpRotor.rotation.x = S.tc * 10 * S.ptoSpin;

      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.86 + S.tip * 0.24 + bodyG.position.y * 0.25; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ═══════════════ v90: Aerial Ladder Fire Truck (雲梯消防車) ═══════════════
export function buildLadderTruck() {
  const K = new Kit();
  const root = K.root;
  const mat = (color, roughness = 0.44, metalness = 0.28) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const M = {
    red: mat(0xdc2626, 0.28, 0.22),
    redDark: mat(0x991b1b, 0.34, 0.25),
    white: mat(0xf8fafc, 0.30, 0.12),
    frame: mat(0x334155, 0.55, 0.45),
    dark: mat(0x1e293b, 0.62, 0.32),
    silver: mat(0xcbd5e1, 0.28, 0.72),
    chrome: mat(0xe2e8f0, 0.16, 0.90),
    steel: mat(0x64748b, 0.36, 0.68),
    truss0: mat(0xe2e8f0, 0.28, 0.55),
    truss1: mat(0xcbd5e1, 0.30, 0.58),
    truss2: mat(0x94a3b8, 0.32, 0.60),
    yellow: mat(0xf59e0b, 0.36, 0.22),
    orange: mat(0xea580c, 0.34, 0.24),
    blue: mat(0x0284c7, 0.30, 0.40),
    sky: mat(0x0ea5e9, 0.28, 0.48),
    pumpBlue: mat(0x1d4ed8, 0.32, 0.45),
    cyan: mat(0x06b6d4, 0.26, 0.45),
    rubber: mat(0x18181b, 0.88, 0.05),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.12, metalness: 0.1, transmission: 0.55, transparent: true, opacity: 0.78 }),
    ledR: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.85, roughness: 0.2 }),
    ledB: new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0.85, roughness: 0.2 }),
    lightY: new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.6, roughness: 0.2 }),
    water: new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.35, transparent: true, opacity: 0.82, roughness: 0.15 }),
  };

  // Floor reference ring
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.84, 0.86, 64),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -Math.PI / 2; floorRing.position.y = 0.002;
  root.add(floorRing);

  // Scaled truck container sitting cleanly on y = 0
  const truckG = new THREE.Group();
  const SC = 0.21;
  truckG.scale.setScalar(SC);
  truckG.position.set(0.0, 0.78 * SC, 0);
  root.add(truckG);

  const mkWheel = (r, w) => {
    const g = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 22), M.rubber);
    tire.rotation.x = Math.PI / 2; g.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.56, r * 0.56, w + 0.012, 16), M.chrome);
    rim.rotation.x = Math.PI / 2; g.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.25, r * 0.25, w + 0.026, 12), M.red);
    hub.rotation.x = Math.PI / 2; g.add(hub);
    return g;
  };

  // Helper to build a realistic open steel lattice truss ladder section along +X
  const buildTrussSection = (len, width, height, chordMat, rungCount) => {
    const g = new THREE.Group();
    const hw = width / 2, rC = 0.018;
    // 4 longitudinal chords (2 lower rails + 2 upper handrails)
    for (const s of [-1, 1]) {
      const low = new THREE.Mesh(new THREE.BoxGeometry(len, 0.036, 0.032), chordMat);
      low.position.set(len / 2, 0, s * hw); g.add(low);
      const top = new THREE.Mesh(new THREE.BoxGeometry(len, 0.026, 0.026), chordMat);
      top.position.set(len / 2, height, s * hw); g.add(top);
    }
    // Anti-slip rungs along bottom + vertical/diagonal truss webbing on both sides
    const step = len / rungCount;
    for (let i = 0; i <= rungCount; i++) {
      const x = i * step;
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, width, 8), M.chrome);
      rung.rotation.x = Math.PI / 2; rung.position.set(x, 0.004, 0); g.add(rung);
      for (const s of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.020, height, 0.020), chordMat);
        post.position.set(x, height / 2, s * hw); g.add(post);
        if (i < rungCount) {
          const diagLen = Math.hypot(step, height);
          const diag = new THREE.Mesh(new THREE.BoxGeometry(diagLen, 0.016, 0.016), chordMat);
          diag.position.set(x + step / 2, height / 2, s * hw);
          diag.rotation.z = (i % 2 === 0 ? 1 : -1) * Math.atan2(height, step);
          g.add(diag);
        }
      }
    }
    return g;
  };

  const reg = (k, parent) => { const g = K.group(k); parent.add(g); return g; };

  // 1. Heavy Fire Chassis & Crew Cab (chassisCab)
  const cabG = reg("chassisCab", truckG);
  for (const z of [-0.24, 0.24]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.11, 0.06), M.frame);
    rail.position.set(0.02, -0.34, z); cabG.add(rail);
  }
  const fBumper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 1.06), M.chrome);
  fBumper.position.set(1.58, -0.38, 0); cabG.add(fBumper);
  for (const z of [-0.36, 0.36]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.14), M.lightY);
    hl.position.set(1.64, -0.36, z); cabG.add(hl);
  }
  // Double-row crew cab
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.72, 1.00), M.red);
  cabBody.position.set(1.02, 0.06, 0); cabG.add(cabBody);
  const cabStripe = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.09, 1.02), M.white);
  cabStripe.position.set(1.02, -0.06, 0); cabG.add(cabStripe);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.30, 0.88), M.glass);
  ws.position.set(1.54, 0.20, 0); ws.rotation.z = 0.08; cabG.add(ws);
  for (const z of [-0.505, 0.505]) {
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.02), M.glass);
    w1.position.set(1.26, 0.20, z); cabG.add(w1);
    const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.02), M.glass);
    w2.position.set(0.80, 0.20, z); cabG.add(w2);
  }
  // Roof LED emergency lightbar
  const lbBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.86), M.white);
  lbBase.position.set(1.38, 0.45, 0); cabG.add(lbBase);
  const lbL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 0.32), M.ledR);
  lbL.position.set(1.38, 0.46, 0.24); cabG.add(lbL);
  const lbR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 0.32), M.ledB);
  lbR.position.set(1.38, 0.46, -0.24); cabG.add(lbR);
  // 3 axles (front steer + tandem rear drive dual wheels)
  for (const ax of [1.08, -0.58, -1.08]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.94, 10), M.dark);
    tube.rotation.x = Math.PI / 2; tube.position.set(ax, -0.56, 0); cabG.add(tube);
    for (const s of [-1, 1]) {
      if (ax > 0) {
        const w = mkWheel(0.22, 0.14); w.position.set(ax, -0.56, s * 0.48); cabG.add(w);
      } else {
        for (const dz of [0.38, 0.52]) {
          const w = mkWheel(0.22, 0.12); w.position.set(ax, -0.56, s * dz); cabG.add(w);
        }
      }
    }
  }

  // 2. Equipment Lockers & Roll-Up Shutters (compartments)
  const compG = reg("compartments", truckG);
  const deckBody = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.44, 1.00), M.red);
  deckBody.position.set(-0.52, -0.08, 0); compG.add(deckBody);
  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.04, 1.02), M.silver);
  deckTop.position.set(-0.52, 0.15, 0); compG.add(deckTop);
  for (const s of [-1, 1]) {
    for (const lx of [-1.22, -0.78, -0.30, 0.18]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.03), M.silver);
      sh.position.set(lx, -0.09, s * 0.505); compG.add(sh);
      const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.025), M.dark);
      hdl.position.set(lx, -0.22, s * 0.525); compG.add(hdl);
    }
  }

  // 3. 4 H-Type Outrigger Beams & Jacks (outriggers)
  const outG = reg("outriggers", truckG);
  const outBeams = [], outJacks = [];
  for (const ox of [-1.24, 0.38]) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 1.04), M.dark);
    housing.position.set(ox, -0.36, 0); outG.add(housing);
    for (const s of [-1, 1]) {
      const bG = new THREE.Group();
      bG.position.set(ox, -0.36, s * 0.42);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.68), M.yellow);
      beam.position.set(0, 0, s * 0.18); bG.add(beam);
      const legOuter = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.11), M.yellow);
      legOuter.position.set(0, -0.10, s * 0.50); bG.add(legOuter);
      const jackRod = new THREE.Group();
      jackRod.position.set(0, -0.24, s * 0.50);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 12), M.chrome);
      rod.position.y = -0.08; jackRod.add(rod);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.035, 0.20), M.dark);
      pad.position.y = -0.22; jackRod.add(pad);
      bG.add(jackRod);
      outG.add(bG);
      outBeams.push({ g: bG, s });
      outJacks.push(jackRod);
    }
  }

  // 4. Mid-Body PTO-Driven Centrifugal Fire Pump (firePump)
  const pumpG = reg("firePump", truckG);
  const pumpHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 18), M.pumpBlue);
  pumpHousing.rotation.x = Math.PI / 2; pumpHousing.position.set(0.24, -0.38, 0); pumpG.add(pumpHousing);
  const pumpImpeller = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 10), M.chrome);
  pumpImpeller.rotation.x = Math.PI / 2; pumpImpeller.position.set(0.24, -0.38, 0); pumpG.add(pumpImpeller);
  const ptoShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), M.steel);
  ptoShaft.rotation.z = Math.PI / 2; ptoShaft.position.set(0.50, -0.38, 0); pumpG.add(ptoShaft);
  const manifold = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 1.04), M.pumpBlue);
  manifold.position.set(0.24, -0.22, 0); pumpG.add(manifold);
  // Visible mid-ship pump discharge valves & pressure gauge panel on both sides (+Z / -Z)
  for (const s of [-1, 1]) {
    const pPanel = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.06), M.pumpBlue);
    pPanel.position.set(0.24, -0.18, s * 0.52); pumpG.add(pPanel);
    for (const dx of [-0.08, 0.08]) {
      const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 10), M.chrome);
      valve.rotation.x = Math.PI / 2; valve.position.set(0.24 + dx, -0.20, s * 0.56); pumpG.add(valve);
    }
  }
  const riserPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.32, 10), M.cyan);
  riserPipe.rotation.z = Math.PI / 2; riserPipe.position.set(-0.42, -0.18, 0); pumpG.add(riserPipe);

  // Rear Turntable Slewing Pivot at (-1.06, +0.16, 0)
  const TT_X = -1.06, TT_Y = 0.16;
  const slewPivot = new THREE.Group();
  slewPivot.position.set(TT_X, TT_Y, 0);
  truckG.add(slewPivot);

  // 5. Rear Turntable, Slewing Ring & Slew Drive (turntable)
  const ttG = reg("turntable", slewPivot);
  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.09, 28), M.frame);
  slewRing.position.y = 0.04; ttG.add(slewRing);
  const ttDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 24), M.steel);
  ttDeck.position.y = 0.11; ttG.add(ttDeck);
  const slewMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.18, 12), M.blue);
  slewMotor.position.set(0.32, 0.14, 0.24); ttG.add(slewMotor);

  // 6. Turntable Operator Control Console & Seat (controlConsole)
  const ctrlG = reg("controlConsole", slewPivot);
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), M.dark);
  seatBase.position.set(-0.10, 0.22, 0.36); ctrlG.add(seatBase);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.18), M.dark);
  seatBack.position.set(-0.18, 0.34, 0.36); ctrlG.add(seatBack);
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.20, 0.18), M.blue);
  consoleBox.position.set(0.12, 0.28, 0.36); ctrlG.add(consoleBox);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.10, 0.12), M.glass);
  screen.position.set(0.01, 0.34, 0.36); screen.rotation.z = 0.35; ctrlG.add(screen);
  for (const dz of [-0.04, 0.04]) {
    const joy = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.09, 8), M.dark);
    joy.position.set(0.14, 0.41, 0.36 + dz); ctrlG.add(joy);
  }

  // 7. Ladder Pedestal & Twin Elevation Cylinders (pedestalElev)
  const HEEL_Y = 0.36;
  const pedG = reg("pedestalElev", slewPivot);
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.05), M.dark);
    cheek.position.set(-0.10, 0.28, s * 0.20); pedG.add(cheek);
  }
  const heelPin = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.48, 12), M.chrome);
  heelPin.rotation.x = Math.PI / 2; heelPin.position.set(-0.10, HEEL_Y, 0); pedG.add(heelPin);
  // Twin hydraulic elevation cylinders (dynamically oriented between turntable & base ladder)
  const elevCyls = [];
  for (const s of [-1, 1]) {
    const cP = new THREE.Group();
    cP.position.set(0.34, 0.16, s * 0.18);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.48, 14), M.sky);
    bar.position.y = 0.24; cP.add(bar);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.65, 12), M.chrome);
    rod.position.y = 0.48; cP.add(rod);
    pedG.add(cP);
    elevCyls.push({ cP, bar, rod, s });
  }

  // Ladder Elevation Pivot inside slewPivot at (-0.10, HEEL_Y, 0)
  const elevPivot = new THREE.Group();
  elevPivot.position.set(-0.10, HEEL_Y, 0);
  slewPivot.add(elevPivot);

  // 8. Base Lattice Truss Ladder Section (baseLadder)
  const baseLadG = reg("baseLadder", elevPivot);
  baseLadG.add(buildTrussSection(1.92, 0.36, 0.24, M.truss0, 8));

  // 9. Hydraulic Extension Winch & Wire-Rope Pulleys (extWinch)
  const winchG = reg("extWinch", elevPivot);
  const winchDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 14), M.sky);
  winchDrum.rotation.x = Math.PI / 2; winchDrum.position.set(0.24, -0.08, 0); winchG.add(winchDrum);
  const winchMotor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.10), M.blue);
  winchMotor.position.set(0.24, -0.08, 0.20); winchG.add(winchMotor);
  const pulleyCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 12), M.yellow);
  pulleyCrown.rotation.x = Math.PI / 2; pulleyCrown.position.set(1.88, 0.04, 0); winchG.add(pulleyCrown);
  const cableMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1.0, 6), M.dark);
  cableMesh.rotation.z = Math.PI / 2; cableMesh.position.set(1.0, 0.03, 0); winchG.add(cableMesh);

  // 10. 3 Nested Telescoping Lattice Sections (teleSections)
  const teleG = reg("teleSections", elevPivot);
  const sec1 = buildTrussSection(1.62, 0.30, 0.21, M.truss1, 7);
  const sec2 = buildTrussSection(1.48, 0.24, 0.18, M.truss2, 6);
  const sec3 = buildTrussSection(1.36, 0.19, 0.15, M.chrome, 6);
  sec1.position.set(0.12, 0.01, 0);
  sec2.position.set(0.22, 0.02, 0);
  sec3.position.set(0.32, 0.03, 0);
  teleG.add(sec1, sec2, sec3);

  // 11. Auto-Leveling Rescue Cage / Basket (rescueCage) attached at tip of sec3!
  const cageMount = new THREE.Group();
  cageMount.position.set(1.36, 0.05, 0);
  sec3.add(cageMount);
  const cageG = reg("rescueCage", cageMount);
  const cageFloor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.44), M.silver);
  cageFloor.position.set(0.20, -0.02, 0); cageG.add(cageFloor);
  // Perimeter safety guardrails
  for (const s of [-1, 1]) {
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.028, 0.028), M.orange);
    sideRail.position.set(0.20, 0.26, s * 0.21); cageG.add(sideRail);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.022, 0.022), M.orange);
    midRail.position.set(0.20, 0.13, s * 0.21); cageG.add(midRail);
    for (const px of [0.02, 0.38]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.28, 0.028), M.orange);
      post.position.set(px, 0.12, s * 0.21); cageG.add(post);
    }
  }
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.28, 0.44), M.orange);
  frontRail.position.set(0.38, 0.12, 0); cageG.add(frontRail);
  const levelCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 8), M.sky);
  levelCyl.rotation.z = Math.PI / 2; levelCyl.position.set(0.04, -0.06, 0); cageG.add(levelCyl);

  // 12. Telescoping Waterway & Remote Monitor Nozzle (waterway)
  const waterG = reg("waterway", elevPivot);
  const pipeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.88, 10), M.cyan);
  pipeBase.rotation.z = Math.PI / 2; pipeBase.position.set(0.94, -0.04, 0.12); waterG.add(pipeBase);
  const pipeTele = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 1.0, 10), M.chrome);
  pipeTele.rotation.z = Math.PI / 2; pipeTele.position.set(1.5, -0.04, 0.12); waterG.add(pipeTele);
  // Monitor nozzle & animated water spray droplets attached to cageMount (world-leveled!)
  const monitorG = new THREE.Group();
  monitorG.position.set(0.42, 0.24, 0.14);
  cageMount.add(monitorG);
  const monBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.14, 10), M.red);
  monBody.rotation.z = -Math.PI / 3; monitorG.add(monBody);
  const monTip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.10, 10), M.chrome);
  monTip.rotation.z = -Math.PI / 3; monTip.position.set(0.08, 0.045, 0); monitorG.add(monTip);
  const sprayDrops = [];
  for (let i = 0; i < 14; i++) {
    const dr = new THREE.Mesh(new THREE.SphereGeometry(0.028 + (i / 14) * 0.030, 8, 8), M.water);
    monitorG.add(dr); sprayDrops.push(dr);
  }

  // Register every mesh for raycast clicking & highlighting
  for (const [pk, grp] of [
    ["chassisCab", cabG], ["compartments", compG], ["outriggers", outG], ["turntable", ttG],
    ["controlConsole", ctrlG], ["pedestalElev", pedG], ["baseLadder", baseLadG], ["teleSections", teleG],
    ["extWinch", winchG], ["rescueCage", cageG], ["firePump", pumpG], ["waterway", waterG], ["waterway", monitorG],
  ]) {
    grp.traverse((o) => {
      if (o.isMesh) {
        o.userData.part = pk;
        o.userData.partId = pk;
        o.castShadow = true; o.receiveShadow = true;
        K.parts[pk].meshes.push(o);
      }
    });
  }

  // Floating 3D step badges
  const lbG = new THREE.Group(); root.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · H-OUTRIGGERS EXTEND & JACKS LEVEL", "#f59e0b", 0, 0.88, 0, 0.28),
    mkLabel40(lbG, "2 · TWIN ELEVATION CYLINDERS RAISE LADDER", "#dc2626", 0, 1.18, 0, 0.28),
    mkLabel40(lbG, "3 · 360° TURNTABLE SLEWS TOWARD BUILDING", "#475569", 0, 1.22, 0, 0.28),
    mkLabel40(lbG, "4 · EXTENSION WINCH TELESCOPES 4 SECTIONS", "#0ea5e9", 0, 1.56, 0, 0.28),
    mkLabel40(lbG, "5 · RESCUE CAGE AUTO-LEVELS FOR EVACUATION", "#ea580c", 0, 1.56, 0, 0.28),
    mkLabel40(lbG, "6 · PTO FIRE PUMP FEEDS WATERWAY & MONITOR", "#06b6d4", 0, 1.60, 0, 0.28),
  ];

  const hud = makeLadderHud();
  // v90.1: Whole truck + fully extended ladder tip + rescue cage + water jet framed below strip & step badge in EVERY step!
  const CAMS = [
    [[0.00, 0.44, 0], 1.18, [0.54, 0.36, 1.00]], // Step 1: Outriggers & jacks
    [[0.02, 0.68, 0], 1.44, [0.46, 0.30, 1.04]], // Step 2: Ladder elevates
    [[0.02, 0.72, 0], 1.50, [0.46, 0.30, 1.04]], // Step 3: Turntable slews
    [[0.14, 1.14, 0], 1.98, [0.40, 0.22, 1.08]], // Step 4: 4-section ladder extended — full tip & cage well below badge!
    [[0.14, 1.14, 0], 1.98, [0.38, 0.22, 1.08]], // Step 5: Cage auto-levels — full tip & cage well below badge!
    [[0.20, 1.18, 0], 2.08, [0.38, 0.22, 1.08]], // Step 6: Waterway & monitor spray — full jet & cage inside frame!
  ];

  const updateElevCyls = (elevRad) => {
    // Upper pin inside elevPivot is at local (0.86, -0.02)
    // In slewPivot coords: heel is at (-0.10, HEEL_Y)
    const ux = -0.10 + 0.86 * Math.cos(elevRad) - (-0.02) * Math.sin(elevRad);
    const uy = HEEL_Y + 0.86 * Math.sin(elevRad) + (-0.02) * Math.cos(elevRad);
    const vx = ux - 0.34, vy = uy - 0.16;
    const L = Math.hypot(vx, vy);
    const ang = Math.atan2(vy, vx) - Math.PI / 2;
    for (const c of elevCyls) {
      c.cP.rotation.z = ang;
      c.rod.scale.y = Math.max(0.2, (L - 0.15) / 0.65);
      c.rod.position.y = 0.15 + (L - 0.15) / 2;
    }
  };
  updateElevCyls(0);

  return {
    K, deskLift: 0.06, deskZoom: 2.08, closeup: "rescueCage", closeDir: [0.44, 0.36, 1.04], steps: LADDER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassisCab:     [0.16, -0.16, 0],
      compartments:   [-0.08, -0.04, 0],
      outriggers:     [0, -0.22, 0.32],
      turntable:      [-0.22, 0.08, 0],
      controlConsole: [-0.24, 0.16, 0.28],
      pedestalElev:   [-0.22, 0.22, 0],
      baseLadder:     [0, 0.28, 0],
      teleSections:   [0.14, 0.14, 0],
      extWinch:       [-0.14, 0.10, -0.22],
      rescueCage:     [0.08, 0.06, 0.14],
      firePump:       [0.06, -0.22, -0.26],
      waterway:       [0.16, 0.18, 0.26],
    },
    animate(t) {
      const p = ((t % LADDER_T) + LADDER_T) % LADDER_T;
      const S = ladderState(p);
      const elevRad = (S.elevDeg * Math.PI) / 180;

      // 1. Outriggers slide laterally & jacks drop to ground
      for (const b of outBeams) b.g.position.z = b.s * (0.42 + 0.36 * S.outrig);
      for (const j of outJacks) j.position.y = -0.16 - 0.19 * S.jack;

      // 2. Turntable slew (-32 deg yaw toward building) & ladder elevation
      slewPivot.rotation.y = -0.56 * S.slew;
      elevPivot.rotation.z = elevRad;
      updateElevCyls(elevRad);

      // 3. Synchronized 4-section ladder telescoping via extension winch
      const e = S.ext;
      sec1.position.x = 0.12 + 0.50 * e;
      sec2.position.x = 0.20 + 1.00 * e;
      sec3.position.x = 0.28 + 1.48 * e;
      winchDrum.rotation.z = p * (S.ph === 3 ? 6 : 0);

      // Update cable & telescoping waterway pipe length
      const totalReach = 1.64 + 1.48 * e;
      cableMesh.scale.y = totalReach;
      cableMesh.position.x = 0.24 + totalReach / 2;
      const teleLen = Math.max(0.2, totalReach - 0.6);
      pipeTele.scale.y = teleLen;
      pipeTele.position.x = 0.90 + teleLen / 2;

      // 4. Rescue cage + monitor auto-leveling (cancels elevRad so cage floor stays 0° flat!)
      cageMount.rotation.z = -elevRad;

      // 5. Fire pump spin & parabolic water jet in Step 6
      pumpImpeller.rotation.z = p * (S.pumpBar > 0.5 ? 14 : 0);
      for (let i = 0; i < sprayDrops.length; i++) {
        const dr = sprayDrops[i];
        dr.visible = S.spray > 0.05;
        if (dr.visible) {
          const ft = ((S.tc * 2.2 + i / sprayDrops.length) % 1);
          dr.position.set(0.12 + ft * 1.35, 0.06 + ft * 0.42 - ft * ft * 0.68, Math.sin(ft * 6 + i) * 0.03);
          dr.scale.setScalar(S.spray);
        }
      }

      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.86 + S.elev * 0.26 + S.ext * 0.38 + baseLadG.position.y * 0.16; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ── v91: Truck-Mounted Concrete Boom Pump (混凝土泵浦車 / 泵送車) — 12 clickable parts ──
export function buildBoomPump() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.19;
  const truckG = new THREE.Group();
  truckG.scale.setScalar(SC);
  truckG.position.set(0, 0.16, 0);
  root.add(truckG);

  const M = {
    amber:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.34, metalness: 0.25 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34, metalness: 0.28 }),
    orangeLt: new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.36, metalness: 0.25 }),
    yellow:   new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.36, metalness: 0.24 }),
    frame:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 }),
    tire:     new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.88, metalness: 0.05 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.72 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.92 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.72 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.34, metalness: 0.36 }),
    sky:      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.30, metalness: 0.48 }),
    cyan:     new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.28, metalness: 0.25, transparent: true, opacity: 0.78 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.34 }),
    green:    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.36, metalness: 0.26 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.05 }),
    slurry:   new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72, metalness: 0.08 }),
    hose:     new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.82, metalness: 0.12 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, metalness: 0.10 }),
  };

  const reg = (pid, parent) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[pid] = { obj: g, meshes: [], home: g.position.clone() };
    return g;
  };

  // 1. 4-Axle Heavy Chassis & Cab (chassisCab)
  const cabG = reg("chassisCab", truckG);
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.14, 0.10), M.frame);
    rail.position.set(0.05, -0.36, s * 0.28); cabG.add(rail);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.09, 1.02), M.steel);
  deck.position.set(-0.28, -0.24, 0); cabG.add(deck);
  // Orange cab at +X
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.76, 1.00), M.amber);
  cabBody.position.set(1.38, 0.04, 0); cabG.add(cabBody);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.09, 0.96), M.white);
  cabRoof.position.set(1.36, 0.45, 0); cabG.add(cabRoof);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.86), M.glass);
  wind.position.set(1.83, 0.16, 0); cabG.add(wind);
  for (const s of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.04), M.glass);
    sw.position.set(1.48, 0.16, s * 0.50); cabG.add(sw);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.09, 10), M.orange);
    beacon.position.set(1.45, 0.53, s * 0.32); cabG.add(beacon);
  }
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 1.06), M.dark);
  bumper.position.set(1.88, -0.32, 0); cabG.add(bumper);
  // 4 Axles (8 wheels)
  for (const ax of [1.46, 0.86, -0.58, -1.16]) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.06, 10), M.dark);
    axle.rotation.x = Math.PI / 2; axle.position.set(ax, -0.54, 0); cabG.add(axle);
    for (const s of [-1, 1]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.17, 18), M.tire);
      tire.rotation.x = Math.PI / 2; tire.position.set(ax, -0.54, s * 0.50); cabG.add(tire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.19, 12), M.steel);
      rim.rotation.x = Math.PI / 2; rim.position.set(ax, -0.54, s * 0.50); cabG.add(rim);
    }
  }

  // 2. Front X-Style & Rear Swing-Out Outriggers (outriggers)
  const outG = reg("outriggers", truckG);
  const frontOut = [], rearOut = [], allJacks = [];
  // Front X-style telescopic diagonal beams behind cab
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(0.62, -0.28, s * 0.44);
    pivot.rotation.y = -s * 0.58; // diagonal X-pattern forward-outward
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.44), M.frame);
    sleeve.position.set(0, 0, s * 0.10); pivot.add(sleeve);
    const beamG = new THREE.Group();
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.88), M.yellow);
    beam.position.set(0, 0, s * 0.40); beamG.add(beam);
    const legOut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.12), M.yellow);
    legOut.position.set(0, -0.10, s * 0.82); beamG.add(legOut);
    const jackG = new THREE.Group();
    jackG.position.set(0, -0.22, s * 0.82);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.30, 10), M.chrome);
    rod.position.y = -0.09; jackG.add(rod);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.24), M.dark);
    pad.position.y = -0.24; jackG.add(pad);
    beamG.add(jackG);
    pivot.add(beamG);
    outG.add(pivot);
    frontOut.push({ beamG, s });
    allJacks.push(jackG);
  }
  // Rear swing-out outrigger legs
  for (const s of [-1, 1]) {
    const swPiv = new THREE.Group();
    swPiv.position.set(-1.32, -0.28, s * 0.46);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.12), M.yellow);
    arm.position.set(0.36, 0, 0); swPiv.add(arm);
    const legOut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.12), M.yellow);
    legOut.position.set(0.72, -0.10, 0); swPiv.add(legOut);
    const jackG = new THREE.Group();
    jackG.position.set(0.72, -0.22, 0);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.30, 10), M.chrome);
    rod.position.y = -0.09; jackG.add(rod);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.24), M.dark);
    pad.position.y = -0.24; jackG.add(pad);
    swPiv.add(jackG);
    outG.add(swPiv);
    rearOut.push({ swPiv, s });
    allJacks.push(jackG);
  }

  // 3. Slewing Turret Pedestal & Ring Gear (turret) at (0.58, -0.18, 0)
  const slewPivot = new THREE.Group();
  slewPivot.position.set(0.58, -0.18, 0);
  truckG.add(slewPivot);
  const turretG = reg("turret", slewPivot);
  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.11, 24), M.frame);
  slewRing.position.y = 0.06; turretG.add(slewRing);
  const pedBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.44), M.frame);
  pedBox.position.y = 0.38; turretG.add(pedBox);
  const slewMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 12), M.blue);
  slewMotor.position.set(0.28, 0.22, 0.24); turretG.add(slewMotor);

  // Helper to build a tapered steel box boom section along +X from (0,0,0) to (len,0,0)
  const mkBoomSeg = (len, h0, h1, w, mat) => {
    const g = new THREE.Group();
    const mid = new THREE.Mesh(new THREE.BoxGeometry(len, (h0 + h1) * 0.5, w), mat);
    mid.position.set(len * 0.5, 0, 0); g.add(mid);
    // Pin bosses at both ends
    for (const px of [0, len]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, w + 0.06, 12), M.chrome);
      pin.rotation.x = Math.PI / 2; pin.position.set(px, 0, 0); g.add(pin);
    }
    return g;
  };
  const mkPipeSeg = (len, zOff) => {
    const g = new THREE.Group();
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, len, 10), M.sky);
    pipe.rotation.z = Math.PI / 2; pipe.position.set(len * 0.5, -0.02, zOff); g.add(pipe);
    for (const fx of [0.22, 0.52, 0.80]) {
      const cl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.10), M.dark);
      cl.position.set(len * fx, -0.02, zOff); g.add(cl);
    }
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), M.red);
    elbow.position.set(len, -0.02, zOff); g.add(elbow);
    return g;
  };

  // 4 & 5. 4-Section Articulated Z-Fold Placing Boom (boomSec12 + boomSec34) & 6. Pipeline (pipeline)
  const L1 = 1.48, L2 = 1.24, L3 = 1.06, L4 = 0.88;
  const piv1 = new THREE.Group(); piv1.position.set(0, 0.62, 0); slewPivot.add(piv1);
  const boom12G = reg("boomSec12", piv1);
  const sec1 = mkBoomSeg(L1, 0.20, 0.16, 0.18, M.orange);
  boom12G.add(sec1);
  // Main lift cylinder 1 between turret & sec1
  const cyl1P = new THREE.Group(); cyl1P.position.set(-0.18, 0.22, 0); slewPivot.add(cyl1P);
  const cyl1Bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.56, 12), M.blue);
  cyl1Bar.position.y = 0.28; cyl1P.add(cyl1Bar);
  const cyl1Rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.62, 10), M.chrome);
  cyl1Rod.position.y = 0.55; cyl1P.add(cyl1Rod);

  const piv2 = new THREE.Group(); piv2.position.set(L1, 0, 0); piv1.add(piv2);
  const sec2 = mkBoomSeg(L2, 0.16, 0.13, 0.16, M.orange);
  piv2.add(sec2);
  // Knuckle cylinder + linkage at joint 2
  const cyl2Bar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.52, 10), M.blue);
  cyl2Bar.rotation.z = Math.PI / 2; cyl2Bar.position.set(L1 - 0.36, -0.14, 0); boom12G.add(cyl2Bar);
  const link2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.18), M.chrome);
  link2.position.set(0.08, -0.10, 0); piv2.add(link2);

  // Outer Z-fold sections 3 & 4 (boomSec34)
  const piv3 = new THREE.Group(); piv3.position.set(L2, 0, 0); piv2.add(piv3);
  const boom34G = reg("boomSec34", piv3);
  const sec3 = mkBoomSeg(L3, 0.13, 0.10, 0.14, M.orangeLt);
  boom34G.add(sec3);
  const cyl3Bar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.44, 10), M.blue);
  cyl3Bar.rotation.z = Math.PI / 2; cyl3Bar.position.set(L2 - 0.32, 0.12, 0); sec2.add(cyl3Bar);
  const link3 = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.05, 0.15), M.chrome);
  link3.position.set(0.06, 0.09, 0); boom34G.add(link3);

  const piv4 = new THREE.Group(); piv4.position.set(L3, 0, 0); piv3.add(piv4);
  const sec4 = mkBoomSeg(L4, 0.10, 0.08, 0.12, M.orangeLt);
  piv4.add(sec4);
  const cyl4Bar = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.032, 0.38, 10), M.blue);
  cyl4Bar.rotation.z = Math.PI / 2; cyl4Bar.position.set(L3 - 0.28, -0.10, 0); boom34G.add(cyl4Bar);
  const link4 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.13), M.chrome);
  link4.position.set(0.05, -0.07, 0); piv4.add(link4);

  // 6. Delivery Pipeline, Clamps & Swivel Elbows (pipeline)
  const pipeG = reg("pipeline", truckG);
  const deckPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.15, 12), M.sky);
  deckPipe.rotation.z = Math.PI / 2; deckPipe.position.set(-0.48, -0.10, 0.22); pipeG.add(deckPipe);
  const riserPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.86, 12), M.sky);
  riserPipe.position.set(0, 0.26, 0.14); slewPivot.add(riserPipe);
  const pSeg1 = mkPipeSeg(L1, 0.13); piv1.add(pSeg1);
  const pSeg2 = mkPipeSeg(L2, 0.12); piv2.add(pSeg2);
  const pSeg3 = mkPipeSeg(L3, 0.11); piv3.add(pSeg3);
  const pSeg4 = mkPipeSeg(L4, 0.10); piv4.add(pSeg4);
  // Concrete flow pulse beads along pipeline in Step 6
  const flowBeads = [];
  for (const [segP, len, zOff] of [[piv1, L1, 0.13], [piv2, L2, 0.12], [piv3, L3, 0.11], [piv4, L4, 0.10]]) {
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), M.white);
      b.position.set(0, -0.02, zOff);
      segP.add(b);
      flowBeads.push({ m: b, len, idx: i });
    }
  }

  // 7. Flexible Rubber End Hose (endHose) hanging vertically from tip of sec4
  const hoseMount = new THREE.Group();
  hoseMount.position.set(L4, -0.02, 0.08);
  piv4.add(hoseMount);
  const hoseG = reg("endHose", hoseMount);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.10, 12), M.red);
  collar.position.y = -0.04; hoseG.add(collar);
  const hoseTube = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.036, 0.72, 12), M.hose);
  hoseTube.position.y = -0.44; hoseG.add(hoseTube);
  const pourDrops = [];
  for (let i = 0; i < 8; i++) {
    const dr = new THREE.Mesh(new THREE.SphereGeometry(0.036 + (i % 3) * 0.008, 8, 8), M.slurry);
    hoseG.add(dr); pourDrops.push(dr);
  }

  // 8. Rear Receiving Hopper & Agitator (hopper) at x = -1.66
  const hopG = reg("hopper", truckG);
  const hopLeft = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.06), M.frame);
  hopLeft.position.set(-1.66, -0.06, 0.40); hopG.add(hopLeft);
  const hopRight = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.06), M.frame);
  hopRight.position.set(-1.66, -0.06, -0.40); hopG.add(hopRight);
  const hopBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.86), M.frame);
  hopBack.position.set(-1.98, -0.06, 0); hopG.add(hopBack);
  const hopFloor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.84), M.dark);
  hopFloor.position.set(-1.66, -0.26, 0); hopG.add(hopFloor);
  // Safety grate bars on top
  for (const gx of [-1.86, -1.72, -1.58, -1.44]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.80, 6), M.yellow);
    bar.rotation.x = Math.PI / 2; bar.position.set(gx, 0.16, 0); hopG.add(bar);
  }
  // Rising wet concrete slurry level inside hopper
  const hopPool = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.72), M.slurry);
  hopPool.position.set(-1.66, -0.14, 0); hopG.add(hopPool);
  // Rotating agitator shaft & paddles
  const agShaft = new THREE.Group();
  agShaft.position.set(-1.66, -0.02, 0);
  const shaftBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.84, 10), M.chrome);
  shaftBar.rotation.x = Math.PI / 2; agShaft.add(shaftBar);
  for (const pz of [-0.24, -0.08, 0.08, 0.24]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.06), M.orange);
    pad.position.set(0, 0, pz); pad.rotation.z = pz * 4; agShaft.add(pad);
  }
  hopG.add(agShaft);
  // Step 4 incoming concrete discharge drops from mixer into hopper
  const feedDrops = [];
  for (let i = 0; i < 6; i++) {
    const fd = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), M.slurry);
    hopG.add(fd); feedDrops.push(fd);
  }

  // 9. Twin-Cylinder Concrete Piston Pump (pistonPump) at x = -0.78..-1.32
  const pumpG = reg("pistonPump", truckG);
  const pistons = [];
  for (const s of [-1, 1]) {
    const z = s * 0.17;
    // Outer concrete delivery cylinder (blue) + rear hydraulic drive cylinder
    const cCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.72, 16), M.blue);
    cCyl.rotation.z = Math.PI / 2; cCyl.position.set(-0.98, -0.06, z); pumpG.add(cCyl);
    const hCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.56, 14), M.frame);
    hCyl.rotation.z = Math.PI / 2; hCyl.position.set(-0.08, -0.10, z); pumpG.add(hCyl);
    // Reciprocating chrome rod + orange piston head visible through water box & rear port
    const pHead = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.52, 12), M.chrome);
    pHead.rotation.z = Math.PI / 2; pHead.position.set(-0.54, -0.10, z); pumpG.add(pHead);
    pistons.push(pHead);
  }
  // Prominent top manifold bridge over the twin concrete cylinders for unmistakable silhouette & mobile clicking
  const pBridge = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.56), M.blue);
  pBridge.position.set(-0.98, 0.06, 0); pumpG.add(pBridge);

  // 10. S-Tube Swing Valve & Wear Plate (sTubeValve) inside hopper rear face
  const sTubeG = reg("sTubeValve", truckG);
  const wearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.58), M.chrome);
  wearPlate.position.set(-1.34, -0.10, 0); sTubeG.add(wearPlate);
  // Swinging S-tube assembly pivoted around rear outlet (-1.88, -0.06, 0)
  const sPivot = new THREE.Group();
  sPivot.position.set(-1.82, -0.08, 0);
  const sPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.52, 14), M.red);
  sPipe.rotation.z = Math.PI / 2; sPipe.position.set(0.24, 0, 0); sPivot.add(sPipe);
  const sRing = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.06, 14), M.yellow);
  sRing.rotation.z = Math.PI / 2; sRing.position.set(0.47, 0, 0); sPivot.add(sRing);
  sTubeG.add(sPivot);
  // Twin external S-tube swing plunger cylinders on hopper sides
  for (const s of [-1, 1]) {
    const swC = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.42, 12), M.red);
    swC.position.set(-1.56, -0.12, s * 0.50); sTubeG.add(swC);
    const swCap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.12), M.red);
    swCap.position.set(-1.56, 0.12, s * 0.50); sTubeG.add(swCap);
  }

  // 11. Flushing Water Box & Hydraulic Oil Tank (waterBox)
  const wbG = reg("waterBox", truckG);
  const wBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.58), M.cyan);
  wBox.position.set(-0.50, -0.10, 0); wbG.add(wBox);
  const oilTank = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.26), M.cyan);
  oilTank.position.set(0.06, -0.06, 0.46); wbG.add(oilTank);
  const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), M.steel);
  cooler.position.set(0.06, -0.06, -0.44); wbG.add(cooler);

  // 12. Wireless Remote Control Box & Proportional Valve Bank (remoteBox)
  const remG = reg("remoteBox", truckG);
  const valveBank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.16), M.green);
  valveBank.position.set(-0.56, -0.06, 0.52); remG.add(valveBank);
  const remBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.18), M.dark);
  remBox.position.set(-0.56, 0.16, 0.56); remG.add(remBox);
  for (const dx of [-0.05, 0.05]) {
    const joy = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), M.yellow);
    joy.position.set(-0.56 + dx, 0.26, 0.56); remG.add(joy);
  }
  const remLed = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), M.green);
  remLed.position.set(-0.47, 0.23, 0.62); remG.add(remLed);

  // Register every mesh for raycast clicking & highlighting
  for (const [pk, grp] of [
    ["chassisCab", cabG], ["outriggers", outG], ["turret", turretG],
    ["boomSec12", boom12G], ["boomSec12", sec2], ["boomSec12", cyl1P], ["boomSec12", link2],
    ["boomSec34", boom34G], ["boomSec34", sec4], ["boomSec34", link4],
    ["pipeline", pipeG], ["pipeline", riserPipe], ["pipeline", pSeg1], ["pipeline", pSeg2], ["pipeline", pSeg3], ["pipeline", pSeg4],
    ["endHose", hoseG], ["hopper", hopG], ["pistonPump", pumpG], ["sTubeValve", sTubeG],
    ["waterBox", wbG], ["remoteBox", remG],
  ]) {
    grp.traverse((o) => {
      if (o.isMesh) {
        o.userData.part = pk;
        o.userData.partId = pk;
        o.castShadow = true; o.receiveShadow = true;
        K.parts[pk].meshes.push(o);
      }
    });
  }

  // Floating 3D step badges
  const lbG = new THREE.Group(); root.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · X-OUTRIGGERS & SWING LEGS LEVEL TRUCK", "#eab308", 0, 0.88, 0, 0.28),
    mkLabel40(lbG, "2 · 4-SECTION Z-FOLD BOOM UNFOLDS", "#f97316", 0, 1.38, 0, 0.28),
    mkLabel40(lbG, "3 · 360° TURRET SLEWS OVER POUR ZONE", "#475569", 0, 1.38, 0, 0.28),
    mkLabel40(lbG, "4 · HOPPER RECEIVES SLURRY & AGITATOR STIRS", "#64748b", 0, 1.38, 0, 0.28),
    mkLabel40(lbG, "5 · TWIN PISTONS ALTERNATE & S-TUBE SWINGS", "#dc2626", 0, 1.38, 0, 0.28),
    mkLabel40(lbG, "6 · CONCRETE FLOWS UP PIPELINE & END HOSE", "#0ea5e9", 0, 1.38, 0, 0.28),
  ];

  const hud = makeBoomPumpHud();
  // Whole 4-axle truck + unfolded 4-section Z-fold boom + end hose framed cleanly below strip & badge in EVERY step!
  const CAMS = [
    [[0.00, 0.44, 0], 1.24, [0.48, 0.36, 1.02]], // Step 1: X-outriggers & jacks
    [[0.18, 0.94, 0], 1.76, [0.36, 0.24, 1.08]], // Step 2: Z-fold boom unfolds
    [[0.18, 0.96, 0], 1.82, [0.36, 0.24, 1.08]], // Step 3: Turret slews
    [[0.10, 0.94, 0], 1.80, [0.34, 0.26, 1.08]], // Step 4: Hopper & agitator
    [[0.10, 0.94, 0], 1.80, [0.34, 0.26, 1.08]], // Step 5: Twin pistons & S-tube
    [[0.18, 0.96, 0], 1.84, [0.36, 0.24, 1.08]], // Step 6: Pipeline & end hose pour
  ];

  const updateCyl1 = (a1) => {
    const ux = 0.62 * Math.cos(a1), uy = 0.62 + 0.62 * Math.sin(a1);
    const vx = ux - (-0.18), vy = uy - 0.22;
    const L = Math.hypot(vx, vy);
    cyl1P.rotation.z = Math.atan2(vy, vx) - Math.PI / 2;
    cyl1Rod.scale.y = Math.max(0.2, (L - 0.14) / 0.62);
    cyl1Rod.position.y = 0.14 + (L - 0.14) / 2;
  };

  return {
    K, deskLift: 0.06, deskZoom: 1.98, mobZoom: 1.50, closeup: "sTubeValve", closeDir: [-0.85, 0.45, 1.15], steps: BOOM_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassisCab:  [0.14, -0.16, 0],
      outriggers:  [0, -0.22, 0.32],
      turret:      [0.16, 0.08, 0],
      boomSec12:   [0.12, 0.22, 0],
      boomSec34:   [0.24, 0.30, 0],
      pipeline:    [0, 0.16, 0.24],
      endHose:     [0.22, -0.12, 0.18],
      hopper:      [-0.28, 0.02, 0],
      pistonPump:  [-0.14, 0.12, -0.20],
      sTubeValve:  [-0.32, 0.14, 0.16],
      waterBox:    [0, 0.08, -0.26],
      remoteBox:   [-0.08, 0.06, 0.30],
    },
    animate(t) {
      const p = ((t % BOOM_T) + BOOM_T) % BOOM_T;
      const S = boomState(p);

      // 1. Front X-outriggers telescope & rear outriggers swing out; jacks drop to ground
      for (const f of frontOut) f.beamG.position.z = f.s * 0.46 * S.outrig;
      for (const r of rearOut) r.swPiv.rotation.y = r.s * (-Math.PI + 1.05 * S.outrig);
      for (const j of allJacks) j.position.y = -0.14 - 0.18 * S.jack;

      // 2. 4-Section Z-fold boom sequential unfolding
      const u = S.unfold;
      const a1 = Math.PI - 0.06 - 2.02 * u;           // stowed (-X, ~177°) -> raised up-right (+61°)
      const a2 = -Math.PI + 0.10 + 2.38 * u;          // Z-fold knuckle 2 opens
      const a3 = Math.PI - 0.12 - 2.66 * u;           // Z-fold knuckle 3 opens
      const a4 = -Math.PI + 0.18 + 2.22 * u;          // tip section arches out over pour
      piv1.rotation.z = a1;
      piv2.rotation.z = a2;
      piv3.rotation.z = a3;
      piv4.rotation.z = a4;
      updateCyl1(a1);
      // End hose always hangs straight down under gravity!
      hoseMount.rotation.z = -(a1 + a2 + a3 + a4);

      // 3. Turret slews smoothly toward pour zone (-28 deg yaw)
      slewPivot.rotation.y = -0.48 * S.slew;

      // 4. Hopper fill, agitator paddle rotation, & Step 4 feed stream
      hopPool.scale.y = Math.max(0.08, S.hopFill);
      hopPool.position.y = -0.22 + 0.14 * Math.max(0.08, S.hopFill);
      agShaft.rotation.z = p * (S.agSpin > 0.1 ? 3.5 : 0);
      for (let i = 0; i < feedDrops.length; i++) {
        const fd = feedDrops[i];
        fd.visible = S.ph === 3;
        if (fd.visible) {
          const ft = ((S.tc * 1.8 + i / feedDrops.length) % 1);
          fd.position.set(-1.66 + Math.sin(i * 2.1) * 0.10, 0.56 - ft * 0.58, Math.cos(i * 1.7) * 0.14);
        }
      }

      // 5. Twin alternating pistons & S-tube valve swinging between Cyl A (-0.17) and Cyl B (+0.17)
      pistons[0].position.x = -0.68 + 0.30 * S.pA;
      pistons[1].position.x = -0.68 + 0.30 * S.pB;
      sPivot.rotation.y = S.sSide * 0.34;

      // 6. Concrete pulse beads along pipeline & vertical concrete pour out end hose
      for (const b of flowBeads) {
        b.m.visible = S.flow > 0.1;
        if (b.m.visible) {
          const ft = ((S.tc * 1.6 + b.idx / 3) % 1);
          b.m.position.x = ft * b.len;
        }
      }
      for (let i = 0; i < pourDrops.length; i++) {
        const dr = pourDrops[i];
        dr.visible = S.flow > 0.15;
        if (dr.visible) {
          const ft = ((S.tc * 2.4 + i / pourDrops.length) % 1);
          dr.position.set(Math.sin(ft * 8 + i) * 0.025, -0.80 - ft * 0.85, Math.cos(ft * 7 + i) * 0.025);
          dr.scale.setScalar(S.flow);
        }
      }

      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.86 + S.unfold * 0.52 + cabG.position.y * 0.16; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ── v92: Hammerhead Tower Crane (塔式起重機) — 12 clickable parts ──
export function buildTowerCrane() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.145;
  const craneG = new THREE.Group();
  craneG.scale.setScalar(SC);
  craneG.position.set(-0.08, -0.02, 0);
  root.add(craneG);

  const M = {
    yellow:   new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.30 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.28 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34, metalness: 0.30 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.32 }),
    beamRed:  new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.38, metalness: 0.35 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.05 }),
    cwDark:   new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78, metalness: 0.15 }),
    frame:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48, metalness: 0.55 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.62, metalness: 0.35 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.72 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.90 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.38 }),
    sky:      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.26, metalness: 0.25 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.10, metalness: 0.15, transparent: true, opacity: 0.74 }),
    cyan:     new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.28, metalness: 0.55 }),
    green:    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.36, metalness: 0.28 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, metalness: 0.12 }),
  };

  const reg = (pid, parent) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[pid] = { obj: g, meshes: [], home: g.position.clone() };
    return g;
  };

  // Helper: build one bolted square lattice mast section of size (w x h x w) centered at y = h/2
  const mkMastBay = (w, h, mat, chordR = 0.026) => {
    const g = new THREE.Group();
    const hw = w / 2;
    const corners = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]];
    for (const [cx, cz] of corners) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(chordR * 2, h, chordR * 2), mat);
      col.position.set(cx, h / 2, cz); g.add(col);
      // Bolted corner splice plate at top
      const sp = new THREE.Mesh(new THREE.BoxGeometry(chordR * 3.1, 0.06, chordR * 3.1), M.dark);
      sp.position.set(cx, h - 0.03, cz); g.add(sp);
    }
    // Horizontal girts & diagonal lacing on all 4 sides
    const diagLen = Math.hypot(w, h);
    const diagAng = Math.atan2(w, h);
    for (const y of [0.03, h - 0.03]) {
      for (const s of [-1, 1]) {
        const bx = new THREE.Mesh(new THREE.BoxGeometry(w, 0.026, 0.026), mat);
        bx.position.set(0, y, s * hw); g.add(bx);
        const bz = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, w), mat);
        bz.position.set(s * hw, y, 0); g.add(bz);
      }
    }
    for (const s of [-1, 1]) {
      const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.022, diagLen, 0.022), mat);
      d1.position.set(0, h / 2, s * hw); d1.rotation.z = s * diagAng; g.add(d1);
      const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.022, diagLen, 0.022), mat);
      d2.position.set(s * hw, h / 2, 0); d2.rotation.x = s * diagAng; g.add(d2);
    }
    return g;
  };

  // Helper: straight strut/rope from point A to point B
  const mkStrut = (ax, ay, az, bx, by, bz, r, mat) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
    mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
    return mesh;
  };

  // 1. Concrete Foundation & Anchor Bolts (foundation) at y = 0..0.30
  const foundG = reg("foundation", craneG);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.30, 1.65), M.concrete);
  pad.position.set(0, 0.15, 0); foundG.add(pad);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.10, 0.86), M.cwDark);
  plinth.position.set(0, 0.34, 0); foundG.add(plinth);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const ang = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.14), M.dark);
    ang.position.set(sx * 0.25, 0.42, sz * 0.25); foundG.add(ang);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 8), M.chrome);
    bolt.position.set(sx * 0.33, 0.44, sz * 0.33); foundG.add(bolt);
  }

  // 2. Lattice Mast Sections & Bolted Splices (mastSections) at y = 0.38..3.18 (4 bays of 0.70)
  const mastG = reg("mastSections", craneG);
  const BAY_H = 0.70, MAST_W = 0.48;
  for (let i = 0; i < 4; i++) {
    const bay = mkMastBay(MAST_W, BAY_H, M.yellow);
    bay.position.y = 0.38 + i * BAY_H;
    mastG.add(bay);
  }
  // 5th "new mast section" that slides into the jacked-open climbing cage in Step 6!
  const newMastSec = mkMastBay(MAST_W * 0.96, BAY_H * 0.92, M.amber);
  newMastSec.position.set(0.86, 3.18, 0);
  mastG.add(newMastSec);

  // 3. Hydraulic Climbing Frame / Jacking Cage (climbingFrame) wrapping top mast bay
  const climbG = reg("climbingFrame", craneG);
  const cageBaseY = 2.48;
  const cageFrame = mkMastBay(0.70, 0.98, M.orange, 0.032);
  cageFrame.position.y = cageBaseY;
  climbG.add(cageFrame);
  // Side insertion monorail platform on +X
  const monoRail = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.56), M.orange);
  monoRail.position.set(0.72, cageBaseY + 0.10, 0); climbG.add(monoRail);
  // Hydraulic climbing cylinder + extending chrome jacking rod on +Z side
  const jackCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.72, 12), M.blue);
  jackCyl.position.set(0, cageBaseY + 0.42, 0.40); climbG.add(jackCyl);
  const jackRod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.78, 10), M.chrome);
  jackRod.position.set(0, cageBaseY + 0.78, 0.40); climbG.add(jackRod);

  // Upper crane assembly (lifted vertically by climbingFrame during Step 6!)
  const upperLift = new THREE.Group();
  upperLift.position.y = 3.18;
  craneG.add(upperLift);

  // Slewing pivot inside upperLift
  const slewPivot = new THREE.Group();
  upperLift.add(slewPivot);

  // 4. Slewing Ring, Motors & Turntable (slewingUnit)
  const slewG = reg("slewingUnit", slewPivot);
  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.14, 24), M.frame);
  slewRing.position.y = 0.08; slewG.add(slewRing);
  const ttDeck = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.76), M.dark);
  ttDeck.position.y = 0.21; slewG.add(ttDeck);
  for (const s of [-1, 1]) {
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 12), M.blue);
    sm.position.set(s * 0.28, 0.24, -0.26); slewG.add(sm);
  }

  // 5. Operator Cabin & Joystick Console (operatorCab) cantilevered on +Z side
  const cabG = reg("operatorCab", slewPivot);
  const cabStrut = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.38), M.frame);
  cabStrut.position.set(0.18, 0.24, 0.42); cabG.add(cabStrut);
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.44), M.sky);
  cabBody.position.set(0.24, 0.56, 0.56); cabG.add(cabBody);
  const cabWind = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.36), M.glass);
  cabWind.position.set(0.51, 0.58, 0.56); cabG.add(cabWind);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.50), M.white);
  cabRoof.position.set(0.24, 0.86, 0.56); cabG.add(cabRoof);

  // 6. Tower Head A-Frame (Cat Head) & Pendant Tie Bars (towerHead)
  const headG = reg("towerHead", slewPivot);
  const HEAD_TOP = 1.48;
  for (const sx of [-0.26, 0.26]) for (const sz of [-0.24, 0.24]) {
    headG.add(mkStrut(sx, 0.28, sz, 0, HEAD_TOP, 0, 0.032, M.red));
  }
  const apexCap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.28), M.red);
  apexCap.position.set(0, HEAD_TOP, 0); headG.add(apexCap);
  // Front & rear steel pendant tie bars supporting jib & counter-jib
  for (const sz of [-0.14, 0.14]) {
    headG.add(mkStrut(0, HEAD_TOP, sz, 2.35, 0.64, sz, 0.018, M.red));
    headG.add(mkStrut(0, HEAD_TOP, sz, -1.35, 0.58, sz, 0.018, M.red));
  }

  // 7. Horizontal Lattice Jib & Trolley Rails (latticeJib) along +X from x = 0.28 to x = 3.55
  const jibG = reg("latticeJib", slewPivot);
  const JIB_LEN = 3.30, JIB_Y0 = 0.34, JIB_H = 0.34, JIB_W = 0.32;
  // Twin lower trolley rails + single top apex chord
  for (const sz of [-JIB_W / 2, JIB_W / 2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(JIB_LEN, 0.042, 0.042), M.amber);
    rail.position.set(0.28 + JIB_LEN / 2, JIB_Y0, sz); jibG.add(rail);
  }
  const topChord = new THREE.Mesh(new THREE.BoxGeometry(JIB_LEN - 0.15, 0.042, 0.042), M.amber);
  topChord.position.set(0.28 + JIB_LEN / 2 - 0.08, JIB_Y0 + JIB_H, 0); jibG.add(topChord);
  // Triangular lattice diagonals along jib
  const nBays = 9, bStep = JIB_LEN / nBays;
  for (let i = 0; i < nBays; i++) {
    const x0 = 0.28 + i * bStep, x1 = x0 + bStep;
    const xm = (x0 + x1) / 2;
    for (const sz of [-JIB_W / 2, JIB_W / 2]) {
      jibG.add(mkStrut(x0, JIB_Y0, sz, xm, JIB_Y0 + JIB_H, 0, 0.016, M.amber));
      jibG.add(mkStrut(x1, JIB_Y0, sz, xm, JIB_Y0 + JIB_H, 0, 0.016, M.amber));
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, JIB_W), M.amber);
    cross.position.set(x1, JIB_Y0, 0); jibG.add(cross);
  }

  // 8. Counter-Jib, Counterweight Blocks, Hoist Winch & Electrical Cabinet (counterJib) along -X
  const cjG = reg("counterJib", slewPivot);
  const cjDeck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.10, 0.48), M.cwDark);
  cjDeck.position.set(-1.02, 0.34, 0); cjG.add(cjDeck);
  // 4 stacked heavy precast concrete counterweight slabs at far rear
  for (let i = 0; i < 4; i++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.56), M.concrete);
    slab.position.set(-1.70 + i * 0.16, 0.52, 0); cjG.add(slab);
  }
  // Electric hoist winch drum + motor
  const hoistDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 16), M.blue);
  hoistDrum.rotation.x = Math.PI / 2; hoistDrum.position.set(-0.92, 0.52, 0); cjG.add(hoistDrum);
  // Electrical control cabinet
  const elecCab = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.34), M.white);
  elecCab.position.set(-0.56, 0.56, 0); cjG.add(elecCab);

  // 9. Traversing Trolley & Drive Ropes (trolley) moving along jib rails
  const trolleyG = reg("trolley", slewPivot);
  trolleyG.position.set(1.20, JIB_Y0 - 0.06, 0);
  const trBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.42), M.blue);
  trolleyG.add(trBody);
  for (const dx of [-0.12, 0.12]) for (const dz of [-0.17, 0.17]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), M.chrome);
    wh.rotation.x = Math.PI / 2; wh.position.set(dx, 0.06, dz); trolleyG.add(wh);
  }

  // 10. Hoist Wire Rope Reeving & Sheaves (hoistReeving)
  const reeveG = reg("hoistReeving", slewPivot);
  // Horizontal hoist rope from counter-jib winch -> tower head -> trolley
  const hRopeBack = mkStrut(-0.92, 0.62, 0, 0, HEAD_TOP - 0.04, 0, 0.018, M.cyan);
  reeveG.add(hRopeBack);
  const hRopeJib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 8), M.cyan);
  hRopeJib.rotation.z = Math.PI / 2; hRopeJib.position.set(1.6, JIB_Y0 + 0.05, 0); reeveG.add(hRopeJib);
  // Twin vertical 4-fall hoist ropes hanging from trolley down to hook block
  const vRopes = [];
  for (const dz of [-0.06, 0.06]) {
    const vr = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 1.0, 8), M.cyan);
    vr.position.set(1.20, 0, dz); reeveG.add(vr);
    vRopes.push(vr);
  }

  // 11. Swivel Hook Block & Safety Latch (hookBlock)
  const hookG = reg("hookBlock", slewPivot);
  const hkBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.18), M.green);
  hookG.add(hkBox);
  const hkStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.19), M.yellow);
  hkStripe.position.y = 0.02; hookG.add(hkStripe);
  const hkJ = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.024, 8, 14, Math.PI * 1.45), M.chrome);
  hkJ.position.set(0, -0.18, 0); hkJ.rotation.z = Math.PI * 0.78; hookG.add(hkJ);

  // 12. Suspended Steel Beam Load (load)
  const loadG = reg("load", slewPivot);
  const beamWeb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.18), M.beamRed);
  beamWeb.position.y = -0.34; loadG.add(beamWeb);
  const beamTop = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.26), M.beamRed);
  beamTop.position.y = -0.25; loadG.add(beamTop);
  const beamBot = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.26), M.beamRed);
  beamBot.position.y = -0.43; loadG.add(beamBot);
  // Twin wire-rope slings connecting load to hook
  loadG.add(mkStrut(-0.32, -0.24, 0, 0, 0, 0, 0.015, M.chrome));
  loadG.add(mkStrut(0.32, -0.24, 0, 0, 0, 0, 0.015, M.chrome));

  // Register all 12 parts for raycasting & highlighting
  for (const [pk, grp] of [
    ["foundation", foundG], ["mastSections", mastG], ["climbingFrame", climbG], ["slewingUnit", slewG],
    ["operatorCab", cabG], ["towerHead", headG], ["latticeJib", jibG], ["counterJib", cjG],
    ["trolley", trolleyG], ["hoistReeving", reeveG], ["hookBlock", hookG], ["load", loadG],
  ]) {
    grp.traverse((o) => {
      if (o.isMesh) {
        o.userData.part = pk;
        o.userData.partId = pk;
        o.castShadow = true; o.receiveShadow = true;
        K.parts[pk].meshes.push(o);
      }
    });
  }

  // Floating 3D step badges
  const lbG = new THREE.Group(); root.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · FOUNDATION ANCHORAGE & LATTICE MAST", "#64748b", 0, 0.96, 0, 0.28),
    mkLabel40(lbG, "2 · HOIST WINCH RAISES HOOK BLOCK & LOAD", "#16a34a", 0, 0.96, 0, 0.28),
    mkLabel40(lbG, "3 · TROLLEY TRAVERSES OUT ALONG JIB RAILS", "#2563eb", 0, 0.96, 0, 0.28),
    mkLabel40(lbG, "4 · 360° SLEWING RING ROTATES JIB & CAB", "#475569", 0, 0.96, 0, 0.28),
    mkLabel40(lbG, "5 · COUNTERWEIGHT BALANCES LOAD MOMENT", "#dc2626", 0, 0.96, 0, 0.28),
    mkLabel40(lbG, "6 · CLIMBING FRAME JACKS UP & ADDS MAST", "#f97316", 0, 1.06, 0, 0.28),
  ];

  const hud = makeTowerCraneHud();
  // Whole tall hammerhead crane (foundation -> tower head -> jib tip -> load) framed in EVERY step on desktop & mobile!
  const CAMS = [
    [[0.08, 0.72, 0], 1.56, [0.40, 0.22, 1.08]], // Step 1: Foundation & mast
    [[0.08, 0.74, 0], 1.58, [0.38, 0.22, 1.08]], // Step 2: Hoist raises load
    [[0.12, 0.76, 0], 1.62, [0.36, 0.22, 1.08]], // Step 3: Trolley traverses out
    [[0.08, 0.76, 0], 1.64, [0.40, 0.24, 1.08]], // Step 4: 360° slew
    [[0.08, 0.76, 0], 1.62, [0.38, 0.22, 1.08]], // Step 5: Counterweight moment balance
    [[0.08, 0.80, 0], 1.68, [0.42, 0.22, 1.08]], // Step 6: Climbing frame jacking + new mast
  ];

  return {
    K, deskLift: 0.05, deskZoom: 1.58, mobZoom: 1.46, closeup: "climbingFrame", closeDir: [0.65, 0.35, 1.15], steps: TOWER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = CAMS[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      foundation:    [0, -0.20, 0],
      mastSections:  [0, -0.06, 0],
      climbingFrame: [0.18, 0.04, 0.16],
      slewingUnit:   [0, 0.10, 0],
      operatorCab:   [0.08, 0.12, 0.28],
      towerHead:     [0, 0.28, 0],
      latticeJib:    [0.24, 0.16, 0],
      counterJib:    [-0.24, 0.16, 0],
      trolley:       [0.18, -0.06, 0.16],
      hoistReeving:  [0.10, 0.06, -0.20],
      hookBlock:     [0.16, -0.14, 0.14],
      load:          [0.16, -0.26, 0.14],
    },
    animate(t) {
      const p = ((t % TOWER_T) + TOWER_T) % TOWER_T;
      const S = towerState(p);

      // 1. Hydraulic climbing frame jacks upper crane up 1 bay & new mast section slides in (Step 6)
      const liftDist = S.climb * 0.66;
      upperLift.position.y = 3.18 + liftDist;
      jackRod.position.y = cageBaseY + 0.66 + liftDist * 0.85;
      newMastSec.visible = S.climb > 0.05;
      newMastSec.position.set(0.86 * (1 - S.insert), 3.18, 0);

      // 2. 360° slewing unit rotates jib + counter-jib + cab (-48 deg yaw)
      slewPivot.rotation.y = -0.84 * S.slew;

      // 3. Trolley traverses along horizontal lattice jib rails (x = 0.85 .. 3.25)
      const tx = 0.85 + S.trolley * 2.35;
      trolleyG.position.x = tx;
      hRopeJib.scale.y = tx + 0.10;
      hRopeJib.position.x = (tx + 0.10) / 2;

      // 4. Hoist winch raises/lowers hook block & steel beam load
      hoistDrum.rotation.z = p * (S.ph === 1 ? 7 : 0);
      const dropLen = 2.15 - S.hoist * 1.45;
      const hookY = JIB_Y0 - 0.10 - dropLen;
      for (const vr of vRopes) {
        vr.scale.y = dropLen;
        vr.position.set(tx, JIB_Y0 - 0.10 - dropLen / 2, vr.position.z);
      }
      hookG.position.set(tx, hookY, 0);
      loadG.position.set(tx, hookY - 0.18, 0);

      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.90 + S.climb * 0.12 + foundG.position.y * 0.12; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph);
      hud.draw(p);
    },
  };
}


// ── v93: Articulating Aerial Ladder Fire Truck (曲折雲梯消防車 — Magirus M32L-AS style) — 12 clickable parts ──
export function buildArticulatingLadder() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.20;
  const truckG = new THREE.Group();
  truckG.scale.setScalar(SC);
  truckG.position.set(0, 0.16, 0);
  root.add(truckG);

  const M = {
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.30, metalness: 0.28 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.12 }),
    shutter:  new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.65 }),
    yellow:   new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.34, metalness: 0.26 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.45 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.30 }),
    cageOrg:  new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.34, metalness: 0.26 }),
    frame:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.28 }),
    tire:     new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.88, metalness: 0.05 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.72 }),
    truss:    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.26, metalness: 0.82 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.92 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.10, metalness: 0.15, transparent: true, opacity: 0.74 }),
    sky:      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.30, metalness: 0.42 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.30, metalness: 0.42 }),
    cyan:     new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.26, metalness: 0.48 }),
    water:    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.10, transparent: true, opacity: 0.86 }),
    green:    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.34, metalness: 0.32 }),
  };

  const reg = (pid, parent) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[pid] = { obj: g, meshes: [], home: g.position.clone() };
    return g;
  };

  // Helper: open steel lattice ladder section along +X from x=0..len
  const buildTruss = (len, w, h, mat, bays) => {
    const g = new THREE.Group();
    const hw = w / 2;
    for (const s of [-1, 1]) {
      const bot = new THREE.Mesh(new THREE.BoxGeometry(len, 0.032, 0.032), mat);
      bot.position.set(len / 2, 0, s * hw); g.add(bot);
      const top = new THREE.Mesh(new THREE.BoxGeometry(len, 0.026, 0.026), mat);
      top.position.set(len / 2, h, s * hw); g.add(top);
      const step = len / bays;
      for (let i = 0; i <= bays; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.020, h, 0.020), mat);
        post.position.set(i * step, h / 2, s * hw); g.add(post);
        if (i < bays) {
          const dLen = Math.hypot(step, h);
          const diag = new THREE.Mesh(new THREE.BoxGeometry(0.018, dLen, 0.018), mat);
          diag.position.set((i + 0.5) * step, h / 2, s * hw);
          diag.rotation.z = (i % 2 === 0 ? 1 : -1) * Math.atan2(step, h);
          g.add(diag);
        }
      }
    }
    for (let i = 1; i < bays * 2; i++) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, w, 8), M.chrome);
      rung.rotation.x = Math.PI / 2; rung.position.set((i / (bays * 2)) * len, 0.01, 0); g.add(rung);
    }
    return g;
  };

  // 1. 3-Axle Fire Chassis & Low-Entry Crew Cab (chassisCab)
  const cabG = reg("chassisCab", truckG);
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.40, 0.14, 0.10), M.frame);
    rail.position.set(0.05, -0.36, s * 0.28); cabG.add(rail);
  }
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.72, 1.00), M.red);
  cabBody.position.set(1.30, 0.00, 0); cabG.add(cabBody);
  const cabStripe = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.10, 1.02), M.white);
  cabStripe.position.set(1.30, -0.08, 0); cabG.add(cabStripe);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.30, 0.86), M.glass);
  wind.position.set(1.78, 0.12, 0); cabG.add(wind);
  for (const s of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.26, 0.04), M.glass);
    sw.position.set(1.40, 0.12, s * 0.50); cabG.add(sw);
    const lb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.30), s > 0 ? M.blue : M.red);
    lb.position.set(1.52, 0.40, s * 0.24); cabG.add(lb);
  }
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.06), M.white);
  bumper.position.set(1.84, -0.30, 0); cabG.add(bumper);
  for (const ax of [1.26, -0.58, -1.16]) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.06, 10), M.dark);
    axle.rotation.x = Math.PI / 2; axle.position.set(ax, -0.54, 0); cabG.add(axle);
    for (const s of [-1, 1]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 18), M.tire);
      tire.rotation.x = Math.PI / 2; tire.position.set(ax, -0.54, s * 0.48); cabG.add(tire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.20, 12), M.steel);
      rim.rotation.x = Math.PI / 2; rim.position.set(ax, -0.54, s * 0.48); cabG.add(rim);
    }
  }

  // 2. Roll-Up Shutter Lockers & Deck Walkway (equipmentBody)
  const bodyG = reg("equipmentBody", truckG);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.08, 1.04), M.shutter);
  deck.position.set(-0.42, 0.12, 0); bodyG.add(deck);
  const sideCore = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.42, 0.98), M.red);
  sideCore.position.set(-0.42, -0.13, 0); bodyG.add(sideCore);
  for (const s of [-1, 1]) {
    for (const lx of [-1.22, -0.68, 0.46]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.04), M.shutter);
      sh.position.set(lx, -0.12, s * 0.50); bodyG.add(sh);
    }
  }

  // 3. Vario H-Type Hydraulic Outriggers & Jacks (outriggers)
  const outG = reg("outriggers", truckG);
  const outBeams = [], outJacks = [];
  for (const ox of [0.60, -1.42]) {
    for (const s of [-1, 1]) {
      const bG = new THREE.Group();
      bG.position.set(ox, -0.32, s * 0.42);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.72), M.yellow);
      beam.position.set(0, 0, s * 0.18); bG.add(beam);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.16), M.yellow);
      leg.position.set(0, -0.10, s * 0.50); bG.add(leg);
      const jackRod = new THREE.Group();
      jackRod.position.set(0, -0.24, s * 0.50);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 10), M.chrome);
      rod.position.y = -0.08; jackRod.add(rod);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.22), M.dark);
      pad.position.y = -0.22; jackRod.add(pad);
      bG.add(jackRod);
      outG.add(bG);
      outBeams.push({ g: bG, s });
      outJacks.push(jackRod);
    }
  }

  // 12. Mid-Ship PTO Centrifugal Pump & Control Panel (pumpPanel) — prominent green panel on +Z/-Z!
  const pumpG = reg("pumpPanel", truckG);
  const pumpCore = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 16), M.green);
  pumpCore.rotation.x = Math.PI / 2; pumpCore.position.set(-0.10, -0.26, 0); pumpG.add(pumpCore);
  for (const s of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.40, 0.12), M.green);
    panel.position.set(-0.10, -0.12, s * 0.55); pumpG.add(panel);
    for (const dx of [-0.12, 0, 0.12]) {
      const vl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.07, 10), M.chrome);
      vl.rotation.x = Math.PI / 2; vl.position.set(-0.10 + dx, -0.16, s * 0.58); pumpG.add(vl);
    }
  }

  // Rear Turntable Slewing Pivot at (-1.04, 0.16, 0)
  const slewPivot = new THREE.Group();
  slewPivot.position.set(-1.04, 0.16, 0);
  truckG.add(slewPivot);

  // 4. 360° Slewing Ring, Turntable & Operator Seat (turntable)
  const ttG = reg("turntable", slewPivot);
  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.10, 26), M.frame);
  slewRing.position.y = 0.05; ttG.add(slewRing);
  const ttDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 24), M.steel);
  ttDeck.position.y = 0.12; ttG.add(ttDeck);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.24, 0.20), M.dark);
  seat.position.set(-0.08, 0.26, 0.36); ttG.add(seat);
  const ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.22, 0.18), M.sky);
  ctrl.position.set(0.16, 0.26, 0.36); ttG.add(ctrl);

  // 5. Pedestal Cheek Frame & Twin Elevation Cylinders (elevationCyls)
  const HEEL_Y = 0.36;
  const elevCylG = reg("elevationCyls", slewPivot);
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.08), M.dark);
    cheek.position.set(-0.10, 0.30, s * 0.28); elevCylG.add(cheek);
  }
  const heelPin = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.52, 12), M.chrome);
  heelPin.rotation.x = Math.PI / 2; heelPin.position.set(-0.10, HEEL_Y, 0); elevCylG.add(heelPin);
  const elevCyls = [];
  for (const s of [-1, 1]) {
    const cP = new THREE.Group();
    cP.position.set(0.36, 0.16, s * 0.30);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.064, 0.52, 12), M.sky);
    bar.position.y = 0.24; cP.add(bar);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.65, 10), M.chrome);
    rod.position.y = 0.48; cP.add(rod);
    elevCylG.add(cP);
    elevCyls.push({ cP, rod });
  }

  // Ladder Elevation Pivot inside slewPivot at (-0.10, HEEL_Y, 0)
  const elevPivot = new THREE.Group();
  elevPivot.position.set(-0.10, HEEL_Y, 0);
  slewPivot.add(elevPivot);

  // 6. 3-Section Telescoping Main Truss Ladder (mainLadder)
  const mainLadG = reg("mainLadder", elevPivot);
  mainLadG.add(buildTruss(1.75, 0.38, 0.24, M.truss, 7));
  const sec2 = buildTruss(1.62, 0.32, 0.21, M.steel, 6);
  sec2.position.set(0.10, 0.02, 0); mainLadG.add(sec2);
  const sec3G = new THREE.Group();
  sec3G.position.set(0.20, 0.04, 0);
  sec3G.add(buildTruss(1.50, 0.26, 0.18, M.truss, 6));
  mainLadG.add(sec3G);

  // 7. Articulating Knuckle Hinge & Pivot Pins (knuckleJoint) at tip of sec3G (x = 1.50)
  const KN_X = 1.50;
  const knuckG = reg("knuckleJoint", sec3G);
  knuckG.position.set(KN_X, 0.06, 0);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.05), M.amber);
    ear.position.set(0, 0, s * 0.15); knuckG.add(ear);
  }
  const knPin = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.38, 12), M.chrome);
  knPin.rotation.x = Math.PI / 2; knuckG.add(knPin);

  // 8. Hydraulic Articulation Cylinder & Linkage (articCyl) bridging sec3G -> articPivot
  const artCylG = reg("articCyl", sec3G);
  const artCylPivot = new THREE.Group();
  artCylPivot.position.set(KN_X - 0.56, 0.22, 0);
  const artBar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.050, 0.44, 12), M.blue);
  artBar.rotation.z = -Math.PI / 2; artBar.position.x = 0.22; artCylPivot.add(artBar);
  const artRod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.46, 10), M.chrome);
  artRod.rotation.z = -Math.PI / 2; artRod.position.x = 0.48; artCylPivot.add(artRod);
  artCylG.add(artCylPivot);

  // Articulating Upper Arm Pivot at tip of sec3G
  const articPivot = new THREE.Group();
  articPivot.position.set(KN_X, 0.06, 0);
  sec3G.add(articPivot);

  // 9. Articulating Upper Ladder Arm (articJib) — distinct orange bending fly section!
  const JIB_L = 1.05;
  const artJibG = reg("articJib", articPivot);
  artJibG.add(buildTruss(JIB_L, 0.24, 0.18, M.orange, 4));
  // Upper attachment horn for the articulation cylinder
  const horn = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.16), M.orange);
  horn.position.set(0.14, 0.16, 0); artJibG.add(horn);

  // 10. Auto-Leveling 500 kg Rescue Cage (rescueCage) at tip of articPivot
  const cageMount = new THREE.Group();
  cageMount.position.set(JIB_L, 0.02, 0);
  articPivot.add(cageMount);
  const cageG = reg("rescueCage", cageMount);
  const cFloor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.50), M.dark);
  cFloor.position.set(0.22, -0.02, 0); cageG.add(cFloor);
  for (const [rx, rz] of [[0.01, -0.23], [0.01, 0.23], [0.43, -0.23], [0.43, 0.23]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.34, 0.032), M.cageOrg);
    post.position.set(rx, 0.16, rz); cageG.add(post);
  }
  for (const ry of [0.16, 0.31]) {
    for (const s of [-1, 1]) {
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.028, 0.028), M.cageOrg);
      sideR.position.set(0.22, ry, s * 0.23); cageG.add(sideR);
    }
    const frontR = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.48), M.white);
    frontR.position.set(0.43, ry, 0); cageG.add(frontR);
  }

  // 11. Articulating Waterway Pipe & Cage Monitor Nozzle (waterMonitor)
  const watG = reg("waterMonitor", elevPivot);
  const wPipe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 1.68, 10), M.cyan);
  wPipe1.rotation.z = Math.PI / 2; wPipe1.position.set(0.84, -0.02, 0.23); watG.add(wPipe1);
  const wPipe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.0, 10), M.cyan);
  wPipe2.rotation.z = Math.PI / 2; wPipe2.position.set(1.40, -0.04, 0.16); watG.add(wPipe2);
  // Knuckle swivel elbow + upper arm waterway pipe
  const wElbow = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), M.red);
  wElbow.position.set(KN_X, -0.01, 0.20); sec3G.add(wElbow);
  const wPipeJib = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, JIB_L, 10), M.cyan);
  wPipeJib.rotation.z = Math.PI / 2; wPipeJib.position.set(JIB_L / 2, -0.04, 0.14); articPivot.add(wPipeJib);
  // Monitor nozzle & animated parabolic spray on world-leveled cageMount
  const monG = new THREE.Group();
  monG.position.set(0.44, 0.24, 0.14);
  cageMount.add(monG);
  const monBody = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.040, 0.16, 10), M.red);
  monBody.rotation.z = -Math.PI / 3; monG.add(monBody);
  const monTip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.10, 10), M.chrome);
  monTip.rotation.z = -Math.PI / 3; monTip.position.set(0.08, 0.045, 0); monG.add(monTip);
  const sprayDrops = [];
  for (let i = 0; i < 12; i++) {
    const dr = new THREE.Mesh(new THREE.SphereGeometry(0.028 + (i / 12) * 0.028, 8, 8), M.water);
    monG.add(dr); sprayDrops.push(dr);
  }

  // Register every mesh for raycasting & highlighting
  for (const [pk, grp] of [
    ["chassisCab", cabG], ["equipmentBody", bodyG], ["outriggers", outG], ["turntable", ttG],
    ["elevationCyls", elevCylG], ["mainLadder", mainLadG], ["knuckleJoint", knuckG], ["articCyl", artCylG],
    ["articJib", artJibG], ["rescueCage", cageG], ["pumpPanel", pumpG],
    ["waterMonitor", watG], ["waterMonitor", wElbow], ["waterMonitor", wPipeJib], ["waterMonitor", monG],
  ]) {
    grp.traverse((o) => {
      if (o.isMesh) {
        o.userData.part = pk;
        o.userData.partId = pk;
        o.castShadow = true; o.receiveShadow = true;
        K.parts[pk].meshes.push(o);
      }
    });
  }

  // v93.1: invisible, raycastable pick proxies so the thin stowed ladder / articulation cylinder / cage stay clickable on phones
  {
    const pm = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = (pid, parent, geo, x, y, z) => { const m = new THREE.Mesh(geo, pm); m.position.set(x, y, z); m.userData.part = pid; m.userData.partId = pid; m.userData.pickProxy = true; m.castShadow = false; m.receiveShadow = false; parent.add(m); K.parts[pid].meshes.push(m); };
    proxy("mainLadder", mainLadG, new THREE.BoxGeometry(1.72, 0.24, 0.36), 0.86, 0.10, 0);
    proxy("articCyl", artCylPivot, new THREE.BoxGeometry(0.80, 0.13, 0.13), 0.36, 0, 0);
    proxy("rescueCage", cageG, new THREE.BoxGeometry(0.44, 0.34, 0.48), 0.22, 0.15, 0);
  }

  // Floating 3D step badges
  const lbG = new THREE.Group(); root.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · VARIO H-OUTRIGGERS", "#eab308", 0, 0.72, 0, 0.24),
    mkLabel40(lbG, "2 · ELEVATION CYLINDERS", "#0284c7", 0, 0.86, 0, 0.24),
    mkLabel40(lbG, "3 · SLEW & TELESCOPE", "#cbd5e1", 0, 0.96, 0, 0.24),
    mkLabel40(lbG, "4 · UPPER ARM BENDS -72°", "#f97316", 0, 0.96, 0, 0.24),
    mkLabel40(lbG, "5 · CAGE AUTO-LEVELS", "#ea580c", 0, 0.96, 0, 0.24),
    mkLabel40(lbG, "6 · ARTICULATING WATERWAY", "#06b6d4", 0, 0.96, 0, 0.24),
  ];

  const hud = makeArticLadderHud();
  // Whole truck + extended main ladder + bent orange upper arm + rescue cage + water jet framed on desktop & mobile!
  const CAMS = [
    [[0.00, 0.30, 0], 0.70, [0.52, 0.34, 1.00]], // Step 1
    [[0.02, 0.30, 0], 0.86, [0.46, 0.28, 1.04]], // Step 2
    [[0.10, 0.42, 0], 1.02, [0.40, 0.22, 1.08]], // Step 3
    [[0.12, 0.42, 0], 1.02, [0.40, 0.22, 1.08]], // Step 4
    [[0.12, 0.36, 0], 1.02, [0.38, 0.22, 1.08]], // Step 5
    [[0.15, 0.36, 0], 1.06, [0.38, 0.22, 1.08]], // Step 6
  ];
  const MCAMS = [
    [[-0.02, 0.10, 0], 0.40, [0.52, 0.34, 1.00]],
    [[-0.02, 0.30, 0], 0.52, [0.46, 0.28, 1.04]],
    [[0.02, 0.46, 0], 0.58, [0.40, 0.22, 1.08]],
    [[0.02, 0.46, 0], 0.56, [0.40, 0.22, 1.08]],
    [[0.02, 0.24, 0], 0.50, [0.38, 0.22, 1.08]],
    [[0.02, 0.24, 0], 0.52, [0.38, 0.22, 1.08]],
  ];

  const updateElev = (elevRad) => {
    const ux = -0.10 + 0.86 * Math.cos(elevRad), uy = HEEL_Y + 0.86 * Math.sin(elevRad);
    const vx = ux - 0.36, vy = uy - 0.16;
    const L = Math.hypot(vx, vy);
    const ang = Math.atan2(vy, vx) - Math.PI / 2;
    for (const c of elevCyls) {
      c.cP.rotation.z = ang;
      c.rod.scale.y = Math.max(0.2, (L - 0.15) / 0.65);
      c.rod.position.y = 0.15 + (L - 0.15) / 2;
    }
  };
  const updateArtCyl = (bendRad) => {
    // Target pin on articJib horn at local (0.14, 0.24) inside articPivot (at KN_X, 0.06)
    const tx = KN_X + 0.14 * Math.cos(-bendRad) - 0.22 * Math.sin(-bendRad);
    const ty = 0.06 + 0.14 * Math.sin(-bendRad) + 0.22 * Math.cos(-bendRad);
    const vx = tx - (KN_X - 0.56), vy = ty - 0.22;
    const L = Math.hypot(vx, vy);
    artCylPivot.rotation.z = Math.atan2(vy, vx);
    artRod.scale.y = Math.max(0.25, (L - 0.18) / 0.46);
    artRod.position.x = 0.18 + (L - 0.18) / 2;
  };
  updateElev(0); updateArtCyl(0);

  return {
    K, deskLift: 0.035, deskZoom: 1.76, mobZoom: 1.08, stepBox: 1.25, closeup: "knuckleJoint", closeDir: [0.46, 0.30, 1.08], steps: ARTIC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassisCab:    [0.16, -0.16, 0],
      equipmentBody: [-0.08, -0.04, 0],
      outriggers:    [0, -0.22, 0.32],
      turntable:     [-0.22, 0.08, 0],
      elevationCyls: [-0.14, 0.18, 0.16],
      mainLadder:    [0.06, 0.22, 0],
      knuckleJoint:  [0.16, 0.16, -0.16],
      articCyl:      [0.08, 0.26, 0.18],
      articJib:      [0.24, 0.10, 0],
      rescueCage:    [0.26, -0.08, 0.16],
      waterMonitor:  [0.18, 0.12, 0.26],
      pumpPanel:     [0.02, -0.16, 0.30],
    },
    animate(t) {
      const p = ((t % ARTIC_T) + ARTIC_T) % ARTIC_T;
      const S = articState(p);
      const elevRad = (S.elevDeg * Math.PI) / 180;
      const bendRad = (S.bendDeg * Math.PI) / 180;

      // 1. Outriggers & jacks
      for (const b of outBeams) b.g.position.z = b.s * (0.42 + 0.34 * S.outrig);
      for (const j of outJacks) j.position.y = -0.16 - 0.19 * S.jack;

      // 2. Elevation & slew
      slewPivot.rotation.y = -0.52 * S.slew;
      elevPivot.rotation.z = elevRad;
      updateElev(elevRad);

      // 3. Main ladder telescoping
      sec2.position.x = 0.10 + 0.56 * S.ext;
      sec3G.position.x = 0.20 + 1.12 * S.ext;
      const teleLen = Math.max(0.25, 0.75 + 1.12 * S.ext);
      wPipe2.scale.y = teleLen;
      wPipe2.position.x = 0.90 + teleLen / 2;

      // 4. Articulating upper ladder arm bends downward (-bendRad) via dedicated hydraulic cylinder!
      articPivot.rotation.z = -bendRad;
      updateArtCyl(bendRad);

      // 5. Rescue cage auto-levels horizontally (cancels net elevRad - bendRad!)
      cageMount.rotation.z = -(elevRad - bendRad);

      // 6. Monitor water spray in Step 6
      for (let i = 0; i < sprayDrops.length; i++) {
        const dr = sprayDrops[i];
        dr.visible = S.spray > 0.05;
        if (dr.visible) {
          const ft = ((S.tc * 2.2 + i / sprayDrops.length) % 1);
          dr.position.set(0.12 + ft * 1.15, 0.05 + ft * 0.28 - ft * ft * 0.72, Math.sin(ft * 6 + i) * 0.03);
          dr.scale.setScalar(S.spray);
        }
      }

      LABELS.forEach((l) => { if (l.userData.base) l.userData.base.y = 0.72 + S.elev * 0.16 + S.ext * 0.14; });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 26);
      hud.draw(p);
    },
  };
}

// ── v94: Tandem Vibratory Road Roller (壓路機 — HAMM HD / BOMAG BW style) — 12 clickable parts ──
export function buildRoadRoller() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.21;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);
  const M = {
    yellow:  new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.36, metalness: 0.22 }),
    yellowD: new THREE.MeshStandardMaterial({ color: 0xd99a04, roughness: 0.40, metalness: 0.22 }),
    drum:    new THREE.MeshStandardMaterial({ color: 0xb8c0c9, roughness: 0.30, metalness: 0.85 }),
    drumEnd: new THREE.MeshStandardMaterial({ color: 0x8d98a5, roughness: 0.36, metalness: 0.80 }),
    dark:    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.62, metalness: 0.30 }),
    black:   new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.80, metalness: 0.10 }),
    frame:   new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.55, metalness: 0.45 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.32, metalness: 0.78 }),
    chrome:  new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    blue:    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.42 }),
    orange:  new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.30 }),
    red:     new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.28 }),
    rubber:  new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.92, metalness: 0.02 }),
    tank:    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.30, metalness: 0.05, transparent: true, opacity: 0.62 }),
    water:   new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.20, metalness: 0.05, transparent: true, opacity: 0.80 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.10, metalness: 0.15, transparent: true, opacity: 0.45 }),
    brass:   new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.30, metalness: 0.80 }),
    seat:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.80, metalness: 0.05 }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.95, metalness: 0.02 }),
    fresh:   new THREE.MeshStandardMaterial({ color: 0x1f2329, roughness: 0.85, metalness: 0.04 }),
  };
  const reg = (k, parent) => { const g = K.group(k); parent.add(g); return g; };
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cy = (r, h, s = 24) => new THREE.CylinderGeometry(r, r, h, s);
  const bolt = (parent, x, y, z, axis = "z", r = 0.035) => { const b = mesh(cy(r, 0.03, 6), M.steel, parent, x, y, z); if (axis === "z") b.rotation.x = Math.PI / 2; else if (axis === "x") b.rotation.z = Math.PI / 2; return b; };
  // cylinder between two points (for hydraulic rods / hoses)
  const rod = (parent, mat, a, b, r, seg = 14) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const m = mesh(cy(r, L, seg), mat, parent);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return m;
  };

  const DR = 0.60, DW = 1.68, DY = DR;           // drum radius, width, axle height
  const FX = 1.55, RX = -1.55;                    // drum axle x positions
  const SIDE = DW / 2 + 0.07;                     // yoke side-plate z

  // ground: fresh asphalt strip (loose in front, compacted behind) — belongs to the frame part visually as scenery, not clickable separately
  const groundG = new THREE.Group(); RG.add(groundG);

  // ── Articulated centre joint (centerJoint) at x = 0 ──
  const jointG = reg("centerJoint", RG);
  // vertical pivot pin with upper & lower spherical bearings, hitch plates
  mesh(cy(0.075, 1.10, 20), M.chrome, jointG, 0, 0.98, 0);
  for (const y of [0.52, 1.44]) {
    mesh(cy(0.17, 0.12, 24), M.steel, jointG, 0, y, 0);
    mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), M.dark, jointG, 0, y, 0).rotation.x = Math.PI / 2;
  }
  mesh(cy(0.12, 0.06, 6), M.steel, jointG, 0, 1.56, 0);            // top lock nut
  // oscillation bearing housing (allows front/rear frame roll) behind the pivot
  const oscH = mesh(cy(0.26, 0.30, 28), M.frame, jointG, -0.02, 0.98, 0);
  oscH.rotation.z = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; bolt(jointG, 0.14, 0.98 + Math.cos(a) * 0.20, Math.sin(a) * 0.20, "x", 0.025); }

  // ── Front frame & drum yoke (drumYokes) ──
  const yokeG = reg("drumYokes", RG);
  const frontFrame = new THREE.Group(); yokeG.add(frontFrame);
  // front hitch: two plates from joint to the front yoke cross beam
  for (const y of [0.56, 1.40]) { mesh(bx(0.62, 0.07, 0.50), M.yellow, frontFrame, 0.30, y, 0); }
  mesh(bx(0.50, 0.80, 0.40), M.yellow, frontFrame, 0.36, 0.98, 0);
  // front yoke cross beam above the drum
  mesh(bx(0.34, 0.26, SIDE * 2 + 0.10), M.yellow, frontFrame, 0.86, 1.36, 0);
  mesh(bx(0.80, 0.22, 0.46), M.yellow, frontFrame, 0.62, 1.30, 0);
  // front hood over drum (engine-less front frame cover) with chamfered nose
  const fHood = mesh(bx(0.95, 0.30, 1.30), M.yellow, frontFrame, 1.30, 1.50, 0);
  mesh(bx(0.30, 0.22, 1.30), M.yellowD, frontFrame, 1.86, 1.44, 0).rotation.z = -0.35;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) mesh(bx(0.10, 0.012, 0.22), M.dark, frontFrame, 1.05 + i * 0.16, 1.655, s * 0.40);
  // yoke side plates (cheeks) with drum bearing housings
  const cheek = (parent, x, z, mat, len = 1.55) => {
    const c = mesh(bx(len, 0.92, 0.07), mat, parent, x, 0.86, z);
    mesh(cy(0.20, 0.10, 24), M.frame, parent, x, DY, z + Math.sign(z) * 0.05).rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; bolt(parent, x + Math.cos(a) * 0.15, DY + Math.sin(a) * 0.15, z + Math.sign(z) * 0.105, "z", 0.022); }
    return c;
  };
  for (const s of [-1, 1]) {
    cheek(frontFrame, FX, s * SIDE, M.yellow);
    // cheek top connects to cross beam
    mesh(bx(0.36, 0.22, 0.12), M.yellow, frontFrame, 0.90, 1.30, s * SIDE);
    // rubber shock mounts between drum bearing and cheek (vibration isolation)
    for (const [dx, dy] of [[-0.24, 0.10], [0.24, 0.10], [0, -0.25]]) mesh(cy(0.055, 0.06, 14), M.rubber, frontFrame, FX + dx, DY + dy, s * (SIDE + 0.07)).rotation.x = Math.PI / 2;
  }
  // front bumper / tow eye
  mesh(bx(0.10, 0.16, SIDE * 2), M.frame, frontFrame, FX + 0.86, 0.98, 0);
  mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 18), M.steel, frontFrame, FX + 0.94, 0.98, 0).rotation.y = Math.PI / 2;

  // rear frame (also drumYokes): rear hitch + rear yoke cheeks + platform supports
  const rearFrame = new THREE.Group(); yokeG.add(rearFrame);
  for (const y of [0.56, 1.40]) mesh(bx(0.62, 0.07, 0.50), M.yellow, rearFrame, -0.30, y, 0);
  mesh(bx(0.50, 0.80, 0.40), M.yellow, rearFrame, -0.36, 0.98, 0);
  mesh(bx(0.36, 0.26, SIDE * 2 + 0.10), M.yellow, rearFrame, -0.86, 1.36, 0);
  for (const s of [-1, 1]) {
    cheek(rearFrame, RX, s * SIDE, M.yellow);
    mesh(bx(0.36, 0.22, 0.12), M.yellow, rearFrame, -0.90, 1.30, s * SIDE);
    for (const [dx, dy] of [[-0.24, 0.10], [0.24, 0.10], [0, -0.25]]) mesh(cy(0.055, 0.06, 14), M.rubber, rearFrame, RX + dx, DY + dy, s * (SIDE + 0.07)).rotation.x = Math.PI / 2;
    // chassis rails from rear yoke to engine bay
    mesh(bx(1.30, 0.20, 0.10), M.frame, rearFrame, -1.55, 1.22, s * 0.62);
  }
  mesh(bx(0.10, 0.16, SIDE * 2), M.frame, rearFrame, RX - 0.86, 0.98, 0);
  mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 18), M.steel, rearFrame, RX - 0.94, 0.98, 0).rotation.y = Math.PI / 2;

  // ── Drums ──
  const drumMesh = (parent, mat) => {
    const spin = new THREE.Group(); parent.add(spin);
    const d = mesh(cy(DR, DW, 64), mat, spin); d.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) {
      const e = mesh(cy(DR - 0.015, 0.03, 64), M.drumEnd, spin, 0, 0, s * (DW / 2 - 0.005)); e.rotation.x = Math.PI / 2;
      const rim = mesh(new THREE.TorusGeometry(DR - 0.03, 0.025, 8, 64), M.drumEnd, spin, 0, 0, s * (DW / 2 + 0.012));
      // chamfered drum edge
      const ch = mesh(new THREE.CylinderGeometry(DR - 0.05, DR, 0.05, 64), mat, spin, 0, 0, s * (DW / 2 + 0.02)); ch.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      // hub & axle stub into the bearing
      const hub = mesh(cy(0.17, 0.10, 24), M.frame, spin, 0, 0, s * (DW / 2 + 0.05)); hub.rotation.x = Math.PI / 2;
      const stub = mesh(cy(0.08, 0.16, 18), M.chrome, spin, 0, 0, s * (DW / 2 + 0.12)); stub.rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; bolt(spin, Math.cos(a) * 0.12, Math.sin(a) * 0.12, s * (DW / 2 + 0.10), "z", 0.018); }
    }
    return spin;
  };
  const frontDrumP = reg("frontDrum", frontFrame); const frontDrumG = new THREE.Group(); frontDrumP.add(frontDrumG); frontDrumG.position.set(FX, DY, 0); // inner group: applyExplode resets part-group positions
  const frontSpin = drumMesh(frontDrumG, M.drum);
  const rearDrumP = reg("rearDrum", rearFrame); const rearDrumG = new THREE.Group(); rearDrumP.add(rearDrumG); rearDrumG.position.set(RX, DY, 0);
  const rearSpin = drumMesh(rearDrumG, M.drum);

  // ── Vibration exciter: eccentric shaft inside the front drum, driven by a hydraulic vibrator motor ──
  const excG = reg("vibExciter", frontDrumG);
  const excSpin = new THREE.Group(); excG.add(excSpin);
  const shaft = mesh(cy(0.055, DW - 0.10, 18), M.chrome, excSpin); shaft.rotation.x = Math.PI / 2;
  const eccs = [];
  for (const z of [-0.45, 0.45]) {
    // fixed eccentric weight + movable counterweight (two amplitudes)
    const w1 = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 24, 1, false, 0, Math.PI), M.orange, excSpin, 0, 0, z); w1.rotation.x = Math.PI / 2; w1.rotation.y = Math.PI / 2;
    const w2 = mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.08, 24, 1, false, Math.PI, Math.PI), M.red, excSpin, 0, 0, z + 0.11); w2.rotation.x = Math.PI / 2; w2.rotation.y = Math.PI / 2;
    eccs.push(w1);
  }
  // shaft bearings in the drum end plates
  for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(0.10, 0.03, 8, 24), M.steel, excG, 0, 0, s * (DW / 2 - 0.08)); }
  // vibrator drive motor on the right cheek, coupled to the shaft
  const vm = mesh(cy(0.12, 0.26, 20), M.blue, excG, 0, 0, SIDE + 0.20); vm.rotation.x = Math.PI / 2;
  const vmEnd = mesh(cy(0.09, 0.06, 20), M.dark, excG, 0, 0, SIDE + 0.36); vmEnd.rotation.x = Math.PI / 2;
  rod(excG, M.chrome, [0, 0, DW / 2 + 0.12], [0, 0, SIDE + 0.08], 0.045);
  rod(excG, M.black, [0.08, 0.10, SIDE + 0.22], [0.30, 0.62, SIDE + 0.10], 0.025);   // hydraulic hose to motor
  rod(excG, M.black, [-0.08, 0.10, SIDE + 0.22], [-0.20, 0.62, SIDE + 0.10], 0.025);

  // ── Hydrostatic drive motors (hydroMotor): drum drive motors on the left cheeks ──
  const hydG = reg("hydroMotor", rearFrame);
  const driveMotor = (parent, x, z) => {
    const m = mesh(cy(0.15, 0.30, 22), M.dark, parent, x, DY, z); m.rotation.x = Math.PI / 2;
    const fl = mesh(cy(0.19, 0.04, 22), M.steel, parent, x, DY, z + 0.13); fl.rotation.x = Math.PI / 2;
    const cap = mesh(cy(0.10, 0.08, 18), M.blue, parent, x, DY, z - 0.18); cap.rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; bolt(parent, x + Math.cos(a) * 0.165, DY + Math.sin(a) * 0.165, z + 0.155, "z", 0.02); }
    rod(parent, M.black, [x - 0.06, DY - 0.14, z - 0.10], [x - 0.30, DY - 0.50, z + 0.05], 0.028);
    rod(parent, M.black, [x + 0.06, DY - 0.14, z - 0.10], [x + 0.10, DY - 0.56, z + 0.05], 0.028);
  };
  driveMotor(hydG, RX, -(SIDE + 0.22));
  const hydF = new THREE.Group(); hydG.add(hydF); hydF.position.set(FX - RX, 0, 0);
  driveMotor(hydF, RX, -(SIDE + 0.22));
  // travel pump & valve block under the platform
  mesh(bx(0.40, 0.30, 0.36), M.blue, hydG, -0.95, 1.05, 0.30);
  rod(hydG, M.black, [-0.95, 0.92, 0.40], [-1.40, 0.30, SIDE + 0.10], 0.026);

  // ── Steering cylinders across the articulation joint ──
  const stG = reg("steeringCyls", rearFrame);
  const steerCyls = [];
  for (const s of [-1, 1]) {
    // rear bracket on rear frame, front bracket on front frame
    mesh(bx(0.14, 0.10, 0.10), M.frame, rearFrame, -0.62, 0.98, s * 0.30);
    mesh(bx(0.14, 0.10, 0.10), M.frame, frontFrame, 0.62, 0.98, s * 0.30);
    const piv = new THREE.Group(); piv.position.set(-0.62, 0.98, s * 0.30); stG.add(piv);
    const barrel = mesh(cy(0.055, 0.62, 16), M.blue, piv, 0.31, 0, 0); barrel.rotation.z = -Math.PI / 2;
    const gland = mesh(cy(0.065, 0.05, 16), M.dark, piv, 0.60, 0, 0); gland.rotation.z = -Math.PI / 2;
    const rodG = new THREE.Group(); piv.add(rodG);
    const pr = mesh(cy(0.03, 0.62, 12), M.chrome, rodG, 0.62, 0, 0); pr.rotation.z = -Math.PI / 2;
    mesh(cy(0.045, 0.08, 12), M.steel, rodG, 0.93, 0, 0).rotation.x = Math.PI / 2;
    mesh(cy(0.05, 0.08, 12), M.steel, piv, 0, 0, 0).rotation.x = Math.PI / 2;
    rod(piv, M.black, [0.10, 0.05, 0], [0.10, 0.30, -s * 0.10], 0.016);
    steerCyls.push({ piv, rodG, s });
  }

  // ── Drum scrapers (drumScrapers): spring-loaded polyurethane blades front & rear of each drum ──
  const scrG = reg("drumScrapers", RG);
  const SCRAPER_MESHES = [];
  const scraper = (parent, x, dir, z0 = 0) => {
    const before = new Set(); parent.traverse((o) => before.add(o));
    const sx = x + dir * (DR + 0.03);
    const bar = mesh(bx(0.05, 0.07, DW - 0.04), M.frame, parent, sx + dir * 0.08, DY + 0.30, z0);
    const blade = mesh(bx(0.025, 0.16, DW - 0.06), M.orange, parent, sx, DY + 0.24, z0); blade.rotation.z = dir * 0.35;
    for (const s of [-1, 1]) {
      // support arms from the yoke cheeks down to the bar, with coil spring
      rod(parent, M.steel, [x + dir * 0.55, 1.22, s * SIDE], [sx + dir * 0.08, DY + 0.32, s * (DW / 2 - 0.10)], 0.025);
      const spr = mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 14), M.steel, parent, sx + dir * 0.10, DY + 0.40, s * 0.50); spr.rotation.x = Math.PI / 2;
      mesh(cy(0.012, 0.12, 8), M.chrome, parent, sx + dir * 0.10, DY + 0.40, s * 0.50);
    }
    parent.traverse((o) => { if (!before.has(o)) SCRAPER_MESHES.push(o); });
  };
  const scrF = new THREE.Group(); scrG.add(scrF); frontFrame.add(scrF); scrG.remove(scrF);
  scraper(frontFrame, FX, 1); scraper(frontFrame, FX, -1);
  scraper(rearFrame, RX, 1); scraper(rearFrame, RX, -1);
  // move scraper meshes into scrG? They are parented to frames; register by traversal below with explicit lists.
  const scraperSet = new Set(SCRAPER_MESHES);

  // ── Water tank & spray bars (waterSpray) ──
  const watG = reg("waterSpray", RG);
  const tank = mesh(bx(0.95, 0.42, 1.20), M.tank, rearFrame, -2.05, 1.62, 0);
  const waterFill = mesh(bx(0.90, 0.26, 1.15), M.water, rearFrame, -2.05, 1.56, 0);
  mesh(cy(0.07, 0.06, 16), M.black, rearFrame, -2.05, 1.86, 0.0);
  // tank straps bolted to the frame
  for (const x of [-2.35, -1.75]) { mesh(bx(0.05, 0.46, 1.24), M.frame, rearFrame, x, 1.62, 0); }
  const sprayBar = (parent, x, y) => {
    const b = mesh(cy(0.028, DW - 0.02, 12), M.steel, parent, x, y, 0); b.rotation.x = Math.PI / 2;
    for (let i = -4; i <= 4; i++) { const n = mesh(cy(0.018, 0.05, 8), M.brass, parent, x, y - 0.04, i * 0.18); }
    for (const s of [-1, 1]) rod(parent, M.steel, [x, y, s * (DW / 2 - 0.01)], [x - Math.sign(x - FX) * 0.0 + (x > 0 ? -0.25 : 0.25), y + 0.30, s * SIDE], 0.018);
  };
  sprayBar(frontFrame, FX + DR + 0.22, DY + 0.62);
  sprayBar(frontFrame, FX - DR - 0.22, DY + 0.62);
  sprayBar(rearFrame, RX + DR + 0.22, DY + 0.62);
  sprayBar(rearFrame, RX - DR - 0.22, DY + 0.62);
  // water pump + feed hose from tank along the frame, across the joint with a flexible loop
  mesh(cy(0.08, 0.16, 16), M.blue, rearFrame, -1.70, 1.30, 0.50);
  rod(rearFrame, M.black, [-1.70, 1.40, 0.50], [-0.70, 1.30, 0.42], 0.022);
  rod(frontFrame, M.black, [0.70, 1.30, 0.42], [FX - DR - 0.22, DY + 0.64, 0.42], 0.022);
  const drops = [];
  for (const [px, dir] of [[FX + DR + 0.22, 1], [FX - DR - 0.22, -1], [RX + DR + 0.22, 1], [RX - DR - 0.22, -1]]) {
    for (let i = -4; i <= 4; i++) { const d = mesh(new THREE.SphereGeometry(0.022, 8, 6), M.water, watG, px + dir * 0.02, DY + 0.55, i * 0.18); d.userData.sx = px; d.userData.dir = dir; d.userData.k = (i + 4) / 9; drops.push(d); }
  }

  // ── Engine hood & diesel engine (engineHood) ──
  const engG = reg("engineHood", rearFrame);
  mesh(bx(1.10, 0.62, 1.30), M.yellow, engG, -1.55, 1.62, 0);
  const hoodTop = mesh(bx(1.14, 0.06, 1.34), M.yellowD, engG, -1.55, 1.95, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) mesh(bx(0.06, 0.30, 0.012), M.dark, engG, -1.95 + i * 0.15, 1.62, s * 0.655);   // side louvres
  for (let i = 0; i < 5; i++) mesh(bx(0.012, 0.36, 0.05), M.dark, engG, -2.105, 1.62, -0.40 + i * 0.20);  // rear grille
  mesh(cy(0.045, 0.40, 12), M.dark, engG, -1.30, 2.15, -0.42);   // exhaust stack
  mesh(cy(0.06, 0.05, 12), M.dark, engG, -1.30, 2.36, -0.42);
  mesh(bx(0.30, 0.02, 0.30), M.dark, engG, -1.70, 1.985, 0.30);  // inspection hatch
  // diesel engine block, visible as part of engineHood (under hood)
  mesh(bx(0.70, 0.42, 0.50), M.frame, engG, -1.55, 1.55, 0);
  mesh(cy(0.12, 0.30, 16), M.steel, engG, -1.25, 1.80, 0.30).rotation.z = Math.PI / 2;  // air filter
  mesh(cy(0.16, 0.06, 20), M.dark, engG, -1.92, 1.55, 0).rotation.z = Math.PI / 2;      // radiator fan

  // ── ROPS cab / operator platform (ropsCab) ──
  const cabG = reg("ropsCab", rearFrame);
  mesh(bx(1.20, 0.08, 1.50), M.frame, cabG, -0.55, 1.46, 0);          // platform floor
  for (const s of [-1, 1]) {
    mesh(bx(1.20, 0.16, 0.04), M.yellow, cabG, -0.55, 1.40, s * 0.76);  // platform side skirts
    // two-post ROPS with rear braces
    mesh(bx(0.09, 1.55, 0.09), M.yellow, cabG, -0.95, 2.25, s * 0.66);
    mesh(bx(0.09, 0.80, 0.09), M.yellow, cabG, -1.10, 1.85, s * 0.66).rotation.z = 0.18;
    mesh(bx(0.10, 0.10, 0.10), M.frame, cabG, -0.95, 1.52, s * 0.66);
    for (const y of [1.55]) for (const dx of [-0.06, 0.06]) bolt(cabG, -0.95 + dx, y, s * 0.715, "z", 0.02);
  }
  mesh(bx(0.70, 0.08, 1.50), M.yellow, cabG, -0.80, 3.02, 0);          // ROPS roof
  mesh(bx(0.09, 0.09, 1.40), M.yellow, cabG, -0.95, 2.98, 0);
  // handrails
  for (const s of [-1, 1]) { rod(cabG, M.yellow, [-0.05, 1.50, s * 0.72], [-0.05, 2.20, s * 0.72], 0.025); rod(cabG, M.yellow, [-0.05, 2.20, s * 0.72], [-0.90, 2.20, s * 0.72], 0.025); }
  // access steps on the right side
  for (const [y, x] of [[0.55, -0.30], [0.95, -0.36]]) mesh(bx(0.26, 0.03, 0.12), M.steel, cabG, x, y, 0.82);
  // beacon on roof
  mesh(cy(0.05, 0.10, 14), M.orange, cabG, -0.80, 3.11, 0.55);

  // ── Operator seat, steering wheel & console (operatorStation) ──
  const opG = reg("operatorStation", rearFrame);
  mesh(bx(0.46, 0.10, 0.48), M.seat, opG, -0.62, 1.86, 0);
  const back = mesh(bx(0.10, 0.50, 0.46), M.seat, opG, -0.86, 2.12, 0);
  mesh(bx(0.30, 0.36, 0.40), M.frame, opG, -0.62, 1.66, 0);           // seat pedestal on slide rails
  for (const s of [-1, 1]) mesh(bx(0.40, 0.03, 0.04), M.steel, opG, -0.62, 1.51, s * 0.16);
  for (const s of [-1, 1]) mesh(bx(0.36, 0.05, 0.08), M.seat, opG, -0.64, 2.02, s * 0.27);  // armrests
  // steering column & wheel
  const col = mesh(cy(0.035, 0.62, 12), M.dark, opG, -0.22, 1.78, 0); col.rotation.z = 0.45;
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 28), M.black); wheel.position.set(-0.09, 2.06, 0); wheel.rotation.y = Math.PI / 2; wheel.rotation.x = 0; opG.add(wheel);
  wheel.rotation.z = -0.45;
  for (let i = 0; i < 3; i++) { const sp = mesh(bx(0.02, 0.16, 0.02), M.dark, opG, -0.09, 2.06, 0); sp.rotation.x = (i / 3) * TAU; }
  mesh(bx(0.16, 0.30, 0.50), M.dark, opG, -0.12, 1.64, 0);            // front console
  // travel lever on right console
  mesh(bx(0.30, 0.16, 0.16), M.dark, opG, -0.55, 2.00, 0.36);
  rod(opG, M.dark, [-0.55, 2.08, 0.36], [-0.50, 2.30, 0.36], 0.018);
  mesh(new THREE.SphereGeometry(0.035, 10, 8), M.red, opG, -0.50, 2.31, 0.36);

  // Register meshes to parts
  const waterSet = new Set();
  RG.traverse((o) => { if (o.isMesh && (o.material === M.tank || o.material === M.water || o.material === M.brass)) waterSet.add(o); });
  const lists = [
    ["centerJoint", jointG], ["drumYokes", yokeG], ["frontDrum", frontDrumG], ["rearDrum", rearDrumG],
    ["vibExciter", excG], ["hydroMotor", hydG], ["steeringCyls", stG], ["engineHood", engG],
    ["ropsCab", cabG], ["operatorStation", opG],
  ];
  const claimed = new Set();
  for (const [pk, grp] of lists) grp.traverse((o) => { if (o.isMesh) claimed.add(o); });
  for (const [pk, grp] of lists) grp.traverse((o) => {
    if (!o.isMesh) return;
    let id = pk;
    if (pk === "drumYokes" && waterSet.has(o)) id = "waterSpray";
    if (pk === "drumYokes" && scraperSet.has(o)) id = "drumScrapers";
    o.userData.part = id; o.userData.partId = id;
    o.castShadow = true; o.receiveShadow = true;
    K.parts[id].meshes.push(o);
  });
  // scrapers & water parts live inside the frames: assign explicitly
  for (const fr of [frontFrame, rearFrame]) fr.traverse((o) => {
    if (!o.isMesh || claimed.has(o)) return;
    const id = waterSet.has(o) ? "waterSpray" : "drumScrapers";
    o.userData.part = id; o.userData.partId = id; o.castShadow = true; o.receiveShadow = true;
    K.parts[id].meshes.push(o);
  });
  drops.forEach((d) => { d.userData.part = "waterSpray"; });

  // v94: invisible raycastable pick proxies so the exciter motor and ROPS posts stay clickable on phones
  {
    const pm = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = (pid, parent, geo, x, y, z) => { const m = new THREE.Mesh(geo, pm); m.position.set(x, y, z); m.userData.part = pid; m.userData.partId = pid; m.userData.pickProxy = true; parent.add(m); K.parts[pid].meshes.push(m); };
    proxy("vibExciter", excG, new THREE.BoxGeometry(0.44, 0.44, 0.36), 0, 0, SIDE + 0.24);
    // v94.1: the near yoke cheeks hide most of each drum on phones; a disc just outside the near cheek,
    // sized to the drum circle, lets a tap on the drum's outline select the drum (visible geometry unchanged)
    for (const [pid, grp] of [["frontDrum", frontDrumG], ["rearDrum", rearDrumG]]) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.02, 40), pm);
      d.rotation.x = Math.PI / 2; d.position.set(0, 0, SIDE + 0.2);
      d.userData.part = pid; d.userData.partId = pid; d.userData.pickProxy = true; d.castShadow = false; d.receiveShadow = false;
      grp.add(d); K.parts[pid].meshes.push(d);
    }
    proxy("ropsCab", cabG, new THREE.BoxGeometry(0.80, 1.55, 1.44), -0.78, 2.25, 0);
  }

  // step labels
  const lbG = new THREE.Group(); root.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · DIESEL ENGINE & HYDROSTATIC PUMPS", "#0284c7", 0, 0.86, 0, 0.26),
    mkLabel40(lbG, "2 · HYDROSTATIC DRUM DRIVE MOVES ROLLER", "#16a34a", 0, 0.86, 0, 0.26),
    mkLabel40(lbG, "3 · ARTICULATED STEERING AT CENTRE JOINT", "#eab308", 0, 0.86, 0, 0.26),
    mkLabel40(lbG, "4 · ECCENTRIC SHAFT VIBRATES DRUM", "#ea580c", 0, 0.86, 0, 0.26),
    mkLabel40(lbG, "5 · WATER SPRAY & DRUM SCRAPERS", "#0ea5e9", 0, 0.86, 0, 0.26),
    mkLabel40(lbG, "6 · PASSES COMPACT ASPHALT DENSE", "#dc2626", 0, 0.86, 0, 0.26),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeRoadRollerHud();
  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[0, 0.24, 0], 1.24, [0.62, 0.42, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[0, 0.34, 0], 0.62, [0.62, 0.42, 1.0]]);

  return {
    K, deskLift: 0.10, deskZoom: 1.55, mobZoom: 1.0, stepBox: 1.6, closeup: "centerJoint", closeDir: [0.62, 0.42, 1.0], steps: ROLLER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      frontDrum: [0.42, -0.04, 0.10], rearDrum: [-0.42, -0.04, 0.10], centerJoint: [0, 0.30, 0.12], steeringCyls: [0, 0.16, 0.40],
      vibExciter: [0.22, 0.10, 0.46], drumScrapers: [0.12, -0.22, 0.36], waterSpray: [-0.16, 0.34, -0.30], ropsCab: [-0.08, 0.40, 0],
      engineHood: [-0.34, 0.30, -0.10], hydroMotor: [-0.12, -0.06, -0.44], drumYokes: [0, -0.16, -0.06], operatorStation: [-0.02, 0.30, 0.34],
    },
    animate(t) {
      const p = ((t % ROLLER_T) + ROLLER_T) % ROLLER_T;
      const S = rollerState(p);
      frontSpin.rotation.z = S.travel * 9;
      rearSpin.rotation.z = S.travel * 9;
      excSpin.rotation.z = S.tc * 40 * (0.15 + 0.85 * S.vib);
      // articulated steering: front frame yaws about the joint
      frontFrame.rotation.y = S.steer * 0.55;
      for (const c of steerCyls) {
        // simple visual: extend one cylinder, retract the other
        c.rodG.position.x = c.s * S.steer * 0.16;
      }
      drops.forEach((d) => {
        d.visible = S.spray > 0.05;
        const ft = ((S.tc * 1.6 + d.userData.k) % 1);
        d.position.y = DY + 0.55 - ft * 0.50;
        d.position.x = d.userData.sx + d.userData.dir * ft * 0.10;
      });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 26);
      hud.draw(p);
    },
  };
}

// ── v95: Motor Grader (平地機 — CAT 140 style articulated motor grader) ──
export function buildMotorGrader() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.15;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);
  const M = {
    yellow:  new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.36, metalness: 0.22 }),
    yellowD: new THREE.MeshStandardMaterial({ color: 0xd99a04, roughness: 0.40, metalness: 0.22 }),
    dark:    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.62, metalness: 0.30 }),
    black:   new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.80, metalness: 0.10 }),
    frame:   new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.55, metalness: 0.45 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.32, metalness: 0.78 }),
    chrome:  new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    blade:   new THREE.MeshStandardMaterial({ color: 0xa8b2bd, roughness: 0.34, metalness: 0.82 }),
    edge:    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.30, metalness: 0.85 }),
    blue:    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.42 }),
    orange:  new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.30 }),
    red:     new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.28 }),
    rubber:  new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.92, metalness: 0.02 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.10, metalness: 0.15, transparent: true, opacity: 0.42 }),
    seat:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.80, metalness: 0.05 }),
    dirt:    new THREE.MeshStandardMaterial({ color: 0xa8895c, roughness: 0.96, metalness: 0.02 }),
    windrow: new THREE.MeshStandardMaterial({ color: 0x8a6a42, roughness: 0.96, metalness: 0.02 }),
  };
  const reg = (k, parent) => { const g = K.group(k); parent.add(g); return g; };
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cy = (r, h, s = 24) => new THREE.CylinderGeometry(r, r, h, s);
  const bolt = (parent, x, y, z, axis = "z", r = 0.035) => { const b = mesh(cy(r, 0.03, 6), M.steel, parent, x, y, z); if (axis === "z") b.rotation.x = Math.PI / 2; else if (axis === "x") b.rotation.z = Math.PI / 2; return b; };
  const rod = (parent, mat, a, b, r, seg = 14) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const m = mesh(cy(r, L, seg), mat, parent);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return m;
  };
  // hydraulic cylinder from a fixed pin A to a moving pin B: barrel + gland + chrome rod + pin eyes
  const hydCyl = (parent, a, b, r = 0.075) => {
    const g = new THREE.Group(); parent.add(g);
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const barrelG = new THREE.Group(); g.add(barrelG);
    const rodG = new THREE.Group(); g.add(rodG);
    const L = A.distanceTo(B);
    const barrel = mesh(cy(r, L * 0.62, 18), M.blue, barrelG, 0, L * 0.31, 0);
    mesh(cy(r * 1.18, 0.06, 18), M.dark, barrelG, 0, L * 0.62, 0);
    mesh(cy(r * 1.25, 0.10, 18), M.dark, barrelG, 0, 0.02, 0);
    const eye = mesh(cy(r * 0.9, r * 2.2, 14), M.dark, barrelG, 0, -0.04, 0); eye.rotation.x = Math.PI / 2;
    const pin = mesh(cy(r * 0.38, r * 3.0, 10), M.chrome, barrelG, 0, -0.04, 0); pin.rotation.x = Math.PI / 2;
    mesh(cy(r * 0.48, L * 0.9, 14), M.chrome, rodG, 0, -L * 0.45, 0);
    const eye2 = mesh(cy(r * 0.85, r * 2.2, 14), M.dark, rodG, 0, 0, 0); eye2.rotation.x = Math.PI / 2;
    const pin2 = mesh(cy(r * 0.36, r * 3.0, 10), M.chrome, rodG, 0, 0, 0); pin2.rotation.x = Math.PI / 2;
    const place = (a2, b2) => {
      const P = new THREE.Vector3(...a2), Q = new THREE.Vector3(...b2);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), Q.clone().sub(P).normalize());
      barrelG.position.copy(P); barrelG.quaternion.copy(q);
      rodG.position.copy(Q); rodG.quaternion.copy(q);
    };
    place(a, b);
    return { g, place, barrel };
  };
  const tireWheel = (parent, r, w) => {
    const g = new THREE.Group(); parent.add(g);
    const tire = mesh(cy(r, w, 32), M.rubber, g); tire.rotation.x = Math.PI / 2;
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const lug = mesh(bx(0.10, 0.07, w * 0.86), M.black, g, Math.cos(a) * (r + 0.01), Math.sin(a) * (r + 0.01), 0); lug.rotation.z = a + 0.5; }
    for (const s of [-1, 1]) {
      const rim = mesh(cy(r * 0.60, 0.04, 28), M.yellow, g, 0, 0, s * (w / 2 + 0.005)); rim.rotation.x = Math.PI / 2;
      const hub = mesh(cy(r * 0.22, 0.10, 18), M.yellowD, g, 0, 0, s * (w / 2 + 0.05)); hub.rotation.x = Math.PI / 2;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; bolt(g, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, s * (w / 2 + 0.04), "z", 0.028); }
    }
    return g;
  };

  // ground strip (scenery, not a clickable part)
  const groundG = new THREE.Group(); RG.add(groundG);
  mesh(bx(11.5, 0.04, 4.6), M.dirt, groundG, 0.2, -0.02, 0);
  const windrow = mesh(new THREE.CylinderGeometry(0.16, 0.22, 6.2, 12), M.windrow, groundG, 0.6, 0.08, 1.25); windrow.rotation.z = Math.PI / 2;

  const AX = -0.55;            // articulation joint x
  const WR = 0.66;             // wheel radius
  const FZ = 1.02;             // front wheel z
  const FX = 4.05;             // front axle x

  // ── Rear frame (articulationJoint parent side): rear chassis carries engine, cab, tandems ──
  const artG = reg("articulationJoint", RG);
  const rearG = new THREE.Group(); artG.add(rearG);
  // rear chassis rails
  for (const s of [-1, 1]) mesh(bx(3.6, 0.34, 0.16), M.frame, rearG, -2.45, 1.02, s * 0.46);
  mesh(bx(0.30, 0.50, 1.10), M.frame, rearG, AX - 0.22, 1.05, 0);          // rear hitch block
  mesh(bx(3.2, 0.08, 1.10), M.dark, rearG, -2.6, 1.22, 0);                // deck plate
  // articulation joint: vertical pins, spherical bearings, hitch plates
  mesh(bx(0.62, 0.12, 0.70), M.yellowD, rearG, AX - 0.10, 1.42, 0);
  mesh(bx(0.62, 0.12, 0.70), M.yellowD, rearG, AX - 0.10, 0.66, 0);
  mesh(cy(0.085, 1.05, 20), M.chrome, artG, AX, 1.04, 0);
  for (const y of [1.40, 0.68]) { const b = mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 24), M.dark, artG, AX, y, 0); b.rotation.x = Math.PI / 2; }
  for (const y of [1.40, 0.68]) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; bolt(artG, AX + Math.cos(a) * 0.22, y + 0.07, Math.sin(a) * 0.22, "y", 0.026); }

  // ── Front frame pivots about the articulation pin ──
  const frontPivot = new THREE.Group(); frontPivot.position.set(AX, 0, 0); artG.add(frontPivot);
  const frontLocal = (x) => x - AX;

  // articulation cylinders between rear frame and front frame
  const artCyls = [];
  for (const s of [-1, 1]) {
    const c = hydCyl(rearG, [AX - 1.25, 1.02, s * 0.62], [AX + 0.55, 1.02, s * 0.50], 0.065);
    artCyls.push({ c, s });
    mesh(bx(0.16, 0.16, 0.16), M.frame, rearG, AX - 1.25, 1.02, s * 0.60);
  }

  // ── mainframe: long arched gooseneck ──
  const mainG = reg("mainframe", frontPivot);
  // front hitch plates around the pin
  mesh(bx(0.70, 0.16, 0.62), M.yellow, mainG, frontLocal(AX) + 0.20, 1.27, 0);
  mesh(bx(0.70, 0.16, 0.62), M.yellow, mainG, frontLocal(AX) + 0.20, 0.82, 0);
  // gooseneck built from a curved box profile (extruded side shape) — two side webs + top/bottom plates
  const gooseShape = new THREE.Shape();
  // profile in x-y: starts at hitch, rises into the arch, runs forward, drops to the nose over the front axle
  const prof = [[0.25, 0.78], [1.05, 1.30], [1.75, 2.05], [2.55, 2.30], [3.75, 2.30], [4.45, 2.05], [4.95, 1.55], [4.95, 1.15], [4.45, 1.62], [3.75, 1.86], [2.60, 1.86], [1.95, 1.62], [1.30, 0.98], [0.25, 0.62]];
  gooseShape.moveTo(frontLocal(prof[0][0] + AX), prof[0][1]);
  for (let i = 1; i < prof.length; i++) gooseShape.lineTo(frontLocal(prof[i][0] + AX), prof[i][1]);
  gooseShape.closePath();
  const gooseGeo = new THREE.ExtrudeGeometry(gooseShape, { depth: 0.62, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  const goose = mesh(gooseGeo, M.yellow, mainG, 0, 0, -0.31);
  // side stiffener strips along the arch
  for (const s of [-1, 1]) {
    rod(mainG, M.yellowD, [frontLocal(1.10), 1.36, s * 0.335], [frontLocal(1.80), 2.08, s * 0.335], 0.035, 8);
    rod(mainG, M.yellowD, [frontLocal(1.80), 2.08, s * 0.335], [frontLocal(3.75), 2.08, s * 0.335], 0.035, 8);
  }
  // nose plate & front bolster
  mesh(bx(0.12, 0.62, 0.70), M.yellowD, mainG, frontLocal(4.98), 1.36, 0);
  for (const s of [-1, 1]) mesh(bx(0.30, 0.10, 0.10), M.dark, mainG, frontLocal(5.06), 1.62, s * 0.22); // head lamps
  // blade-lift saddle / link bar on top of the gooseneck (carries the lift cylinders)
  const saddleX = frontLocal(2.55);
  mesh(bx(0.34, 0.30, 1.70), M.yellowD, mainG, saddleX, 2.50, 0);
  for (const s of [-1, 1]) { mesh(bx(0.26, 0.46, 0.10), M.yellowD, mainG, saddleX, 2.36, s * 0.80); bolt(mainG, saddleX, 2.30, s * 0.86, "z", 0.04); }
  // circle sideshift rail support: link bar
  const linkBar = new THREE.Group(); mainG.add(linkBar);
  mesh(bx(0.16, 0.12, 1.50), M.frame, linkBar, saddleX, 2.22, 0);

  // ── front steer axle with leaning wheels ──
  const axleG = reg("frontAxle", frontPivot);
  const fAx = frontLocal(FX);
  mesh(bx(0.26, 0.24, 1.70), M.yellowD, axleG, fAx, WR + 0.02, 0);                 // axle beam
  mesh(cy(0.07, 0.50, 16), M.chrome, axleG, fAx, WR + 0.36, 0);                    // centre pivot pin to nose
  mesh(bx(0.40, 0.30, 0.40), M.frame, axleG, fAx, WR + 0.30, 0);
  const leanGs = [], steerGs = [], frontWheels = [];
  for (const s of [-1, 1]) {
    const lean = new THREE.Group(); lean.position.set(fAx, WR, s * 0.86); axleG.add(lean); leanGs.push(lean);
    // kingpin housing
    const kp = mesh(cy(0.07, 0.62, 14), M.steel, lean, 0, 0.10, s * 0.02);
    mesh(bx(0.20, 0.50, 0.16), M.yellowD, lean, 0, 0.08, s * 0.0);
    const steer = new THREE.Group(); lean.add(steer); steerGs.push({ g: steer, s });
    const spindle = mesh(cy(0.08, 0.30, 14), M.chrome, steer, 0, 0, s * 0.16); spindle.rotation.x = Math.PI / 2;
    const wg = new THREE.Group(); wg.position.set(0, 0, s * 0.20); steer.add(wg);
    frontWheels.push(tireWheel(wg, WR, 0.36));
    // steering arm
    mesh(bx(0.08, 0.06, 0.34), M.frame, steer, -0.22, 0.22, s * 0.02);
  }
  // tie rod and lean cylinder
  rod(axleG, M.steel, [fAx - 0.24, WR + 0.24, -0.84], [fAx - 0.24, WR + 0.24, 0.84], 0.035, 10);
  const leanCyl = hydCyl(axleG, [fAx + 0.05, WR + 0.20, -0.55], [fAx + 0.05, WR + 0.62, 0.50], 0.05);
  rod(axleG, M.dark, [fAx + 0.05, WR + 0.62, 0.50], [fAx, WR + 0.30, 0.86], 0.03, 8);

  // ── front scarifier ──
  const scarG = reg("scarifier", frontPivot);
  const scX = frontLocal(3.25);
  mesh(bx(0.22, 0.20, 1.70), M.orange, scarG, scX, 1.02, 0);               // scarifier tool bar
  for (const s of [-1, 1]) {
    rod(scarG, M.yellowD, [frontLocal(2.75), 1.80, s * 0.36], [scX, 1.10, s * 0.62], 0.05, 10);   // lift arms from gooseneck
    mesh(bx(0.16, 0.16, 0.12), M.frame, scarG, frontLocal(2.75), 1.80, s * 0.36);
  }
  const scarTeeth = [];
  for (let i = -4; i <= 4; i++) {
    const t = new THREE.Group(); t.position.set(scX, 0.96, i * 0.18); scarG.add(t);
    mesh(bx(0.07, 0.62, 0.05), M.steel, t, 0, -0.34, 0);
    const tip = mesh(new THREE.ConeGeometry(0.045, 0.16, 8), M.dark, t, 0, -0.72, 0); tip.rotation.x = Math.PI;
    scarTeeth.push(t);
  }
  const scarCyl = hydCyl(scarG, [frontLocal(2.95), 1.92, 0], [scX + 0.05, 1.16, 0], 0.055);

  // ── tandem rear drive bogies ──
  const tanG = reg("tandemDrives", rearG);
  const tandemWheels = [];
  for (const s of [-1, 1]) {
    const bog = new THREE.Group(); bog.position.set(-2.75, WR, s * 1.02); tanG.add(bog);
    // bogie case (chain case) — rounded ends
    mesh(bx(1.55, 0.50, 0.20), M.yellow, bog, 0, 0.02, s * 0.13);
    for (const e of [-1, 1]) { const cap = mesh(cy(0.25, 0.20, 24), M.yellow, bog, e * 0.775, 0.02, s * 0.13); cap.rotation.x = Math.PI / 2; }
    mesh(bx(1.50, 0.06, 0.22), M.yellowD, bog, 0, 0.29, s * 0.13);
    for (const e of [-1, 1]) {
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; bolt(bog, e * 0.775 + Math.cos(a) * 0.17, 0.02 + Math.sin(a) * 0.17, s * 0.245, "z", 0.024); }
      const wg = new THREE.Group(); wg.position.set(e * 0.80, 0, s * 0.0); bog.add(wg);
      tandemWheels.push(tireWheel(wg, WR, 0.38));
      const hub = mesh(cy(0.12, 0.10, 16), M.dark, bog, e * 0.80, 0.0, s * 0.25); hub.rotation.x = Math.PI / 2;
    }
    // tandem pivot to rear axle housing
    const piv = mesh(cy(0.17, 0.30, 20), M.frame, bog, 0, 0.02, -s * 0.05); piv.rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; bolt(bog, Math.cos(a) * 0.23, 0.02 + Math.sin(a) * 0.23, -s * 0.0 + s * 0.0, "z", 0.022); }
  }
  // rear axle housing across the chassis
  const rah = mesh(cy(0.16, 2.10, 18), M.frame, tanG, -2.75, WR + 0.02, 0); rah.rotation.x = Math.PI / 2;
  mesh(bx(0.50, 0.46, 0.50), M.frame, tanG, -2.75, WR + 0.02, 0);

  // ── engine ──
  const engG = reg("engineHood", rearG);
  mesh(bx(1.85, 0.92, 1.10), M.yellow, engG, -3.55, 1.72, 0);
  mesh(bx(1.90, 0.08, 1.16), M.yellowD, engG, -3.55, 2.20, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) mesh(bx(0.05, 0.50, 0.02), M.dark, engG, -4.25 + i * 0.26, 1.72, s * 0.556);  // louvres
  mesh(bx(0.06, 0.70, 0.86), M.dark, engG, -4.49, 1.70, 0);  // rear grille
  mesh(cy(0.06, 0.55, 12), M.dark, engG, -3.05, 2.50, 0.32);  // exhaust stack
  mesh(cy(0.075, 0.06, 12), M.dark, engG, -3.05, 2.78, 0.32);
  mesh(cy(0.10, 0.30, 14), M.dark, engG, -3.75, 2.38, -0.30); // air precleaner
  for (const s of [-1, 1]) { mesh(bx(0.40, 0.05, 0.05), M.steel, engG, -3.55, 2.0, s * 0.57); }  // hood handles

  // ── ROPS cab ──
  const cabG = reg("ropsCab", rearG);
  mesh(bx(1.55, 0.16, 1.50), M.dark, cabG, -1.75, 1.32, 0);            // cab floor
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(bx(0.10, 1.55, 0.10), M.yellow, cabG, -1.75 + sx * 0.68, 2.16, sz * 0.68);
  mesh(bx(1.62, 0.10, 1.66), M.yellow, cabG, -1.75, 2.98, 0);          // roof
  for (const sz of [-1, 1]) mesh(bx(1.30, 1.40, 0.03), M.glass, cabG, -1.75, 2.16, sz * 0.68);
  mesh(bx(0.03, 1.40, 1.30), M.glass, cabG, -1.07, 2.16, 0);
  mesh(bx(0.03, 1.40, 1.30), M.glass, cabG, -2.43, 2.16, 0);
  mesh(bx(0.50, 0.12, 0.50), M.seat, cabG, -1.95, 1.62, 0);            // seat cushion
  mesh(bx(0.12, 0.62, 0.50), M.seat, cabG, -2.18, 1.95, 0);
  const column = mesh(cy(0.035, 0.70, 10), M.dark, cabG, -1.35, 1.80, 0); column.rotation.z = 0.45;
  const sw = mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 28), M.black, cabG, -1.22, 2.10, 0); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0.3;
  for (const s of [-1, 1]) { mesh(bx(0.22, 0.30, 0.16), M.dark, cabG, -1.45, 1.70, s * 0.42); for (let i = 0; i < 3; i++) rod(cabG, M.steel, [-1.45, 1.84, s * 0.42 - 0.05 + i * 0.05], [-1.40, 2.10, s * 0.42 - 0.05 + i * 0.05], 0.012, 6); }
  // access steps & handrail
  for (const [y, x] of [[0.55, -0.95], [0.90, -1.02]]) mesh(bx(0.10, 0.04, 0.36), M.steel, cabG, x, y, 0.86);
  rod(cabG, M.yellow, [-0.98, 1.40, 0.80], [-1.05, 2.40, 0.80], 0.025, 8);

  // ── drawbar ──
  const drawG = reg("drawbar", frontPivot);
  const ballX = frontLocal(4.55), ballY = 0.92;
  const ball = mesh(new THREE.SphereGeometry(0.13, 18, 14), M.chrome, drawG, ballX, ballY, 0);
  mesh(bx(0.30, 0.36, 0.36), M.frame, drawG, ballX + 0.12, ballY + 0.10, 0);
  const circX = frontLocal(2.05);
  for (const s of [-1, 1]) {
    // A-frame members from ball to circle
    rod(drawG, M.yellow, [ballX, ballY, 0], [circX - 0.55, 0.80, s * 0.78], 0.07, 10);
  }
  mesh(bx(0.16, 0.12, 1.70), M.yellow, drawG, circX - 0.55, 0.80, 0);
  for (const s of [-1, 1]) rod(drawG, M.yellow, [circX - 0.55, 0.80, s * 0.78], [circX + 0.70, 0.78, s * 0.62], 0.06, 10);

  // ── circle + circle drive ──
  const circG = reg("circleDrive", drawG);
  const circleSpin = new THREE.Group(); circleSpin.position.set(circX, 0.70, 0); circG.add(circleSpin);
  const ring = mesh(new THREE.TorusGeometry(0.92, 0.075, 10, 64), M.yellowD, circleSpin, 0, 0, 0); ring.rotation.x = Math.PI / 2;
  // internal gear teeth
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; const t = mesh(bx(0.05, 0.08, 0.04), M.steel, circleSpin, Math.cos(a) * 0.82, 0, Math.sin(a) * 0.82); t.rotation.y = -a; }
  for (const s of [-1, 1]) mesh(bx(1.70, 0.10, 0.16), M.yellowD, circleSpin, 0, -0.02, s * 0.62);   // circle cross members holding blade arms
  // circle drive gearbox & hydraulic motor on the drawbar
  mesh(bx(0.36, 0.26, 0.34), M.frame, circG, circX - 0.95, 0.92, 0);
  const cm = mesh(cy(0.11, 0.26, 16), M.blue, circG, circX - 0.95, 1.18, 0);
  const pinion = mesh(cy(0.10, 0.12, 14), M.steel, circG, circX - 0.80, 0.72, 0);
  // circle shoes
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.6; mesh(bx(0.18, 0.10, 0.14), M.dark, circG, circX + Math.cos(a) * 0.98, 0.78, Math.sin(a) * 0.98).rotation.y = -a; }

  // ── moldboard with side-shift and pitch ──
  const moldG = reg("moldboard", circleSpin);
  const pitchG = new THREE.Group(); pitchG.position.set(0.10, -0.10, 0); moldG.add(pitchG);
  const shiftG = new THREE.Group(); pitchG.add(shiftG);
  // curved moldboard: extrude an arc profile along z
  const bs = new THREE.Shape();
  bs.absarc(0.0, 0.0, 0.62, Math.PI * 1.08, Math.PI * 1.62, false);
  bs.absarc(0.0, 0.0, 0.56, Math.PI * 1.62, Math.PI * 1.08, true);
  const bGeo = new THREE.ExtrudeGeometry(bs, { depth: 3.10, bevelEnabled: false, curveSegments: 18 });
  const blade = mesh(bGeo, M.blade, shiftG, 0.30, 0.50, -1.55);
  // cutting edge
  const ce = mesh(bx(0.05, 0.16, 3.10), M.edge, shiftG, 0.30 + 0.62 * Math.cos(Math.PI * 1.62) + 0.02, 0.50 + 0.62 * Math.sin(Math.PI * 1.62) + 0.02, 0);
  ce.rotation.z = 0.4;
  for (let i = -6; i <= 6; i++) bolt(shiftG, 0.10, 0.02, i * 0.24, "x", 0.025);
  // blade slide rails on the back & support arms up to the circle
  for (const s of [-1, 1]) {
    rod(shiftG, M.yellowD, [-0.05, 0.05, s * 1.05], [-0.10, 0.02, s * 1.05], 0.05, 8);
    mesh(bx(0.30, 0.12, 0.14), M.yellowD, moldG, -0.25, 0.0, s * 0.62);
    rod(moldG, M.yellowD, [-0.25, 0.0, s * 0.62], [-0.05, -0.25, s * 1.05], 0.05, 8);
  }
  mesh(bx(0.12, 0.10, 2.30), M.steel, pitchG, -0.02, 0.30, 0);  // side-shift rail
  const sideCyl = hydCyl(pitchG, [-0.10, 0.30, -0.90], [-0.10, 0.30, 0.55], 0.05);
  // pitch brackets
  for (const s of [-1, 1]) mesh(bx(0.10, 0.40, 0.10), M.frame, moldG, -0.30, -0.10, s * 0.95);

  // ── blade lift cylinders (two) + centreshift cylinder ──
  const liftG = reg("bladeLiftCyls", mainG);
  const liftCyls = [];
  for (const s of [-1, 1]) {
    const c = hydCyl(liftG, [saddleX, 2.30, s * 0.80], [circX + s * 0.0 + 0.0, 0.86, s * 0.98], 0.065);
    liftCyls.push({ c, s });
  }
  const shiftCyl = hydCyl(liftG, [saddleX, 2.22, 0.10], [circX - 0.50, 0.92, -0.55], 0.055);

  // ── rear ripper ──
  const ripG = reg("rearRipper", rearG);
  mesh(bx(0.30, 0.50, 1.60), M.frame, ripG, -4.62, 1.00, 0);          // ripper mounting frame
  for (const s of [-1, 1]) {
    rod(ripG, M.yellowD, [-4.62, 1.22, s * 0.62], [-5.25, 1.05, s * 0.62], 0.06, 8);
    rod(ripG, M.yellowD, [-4.62, 0.80, s * 0.62], [-5.25, 0.70, s * 0.62], 0.06, 8);
  }
  const ripBeam = new THREE.Group(); ripG.add(ripBeam);
  mesh(bx(0.26, 0.30, 1.70), M.orange, ripBeam, -5.30, 0.88, 0);
  for (let i = -1; i <= 1; i++) {
    mesh(bx(0.10, 0.95, 0.07), M.steel, ripBeam, -5.36, 0.40, i * 0.62);
    const tip = mesh(new THREE.ConeGeometry(0.06, 0.20, 8), M.dark, ripBeam, -5.40, -0.14, i * 0.62); tip.rotation.z = 0.5;
  }
  const ripCyls = [];
  for (const s of [-1, 1]) ripCyls.push(hydCyl(ripG, [-4.62, 1.30, s * 0.40], [-5.22, 1.02, s * 0.40], 0.055));

  // shadows
  RG.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // assign every mesh to its nearest registered part group
  const partGroups = new Map();
  for (const id of Object.keys(K.parts)) { const g = K.parts[id].obj || K.parts[id].group; if (g) partGroups.set(g, id); }
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  // step labels
  const lbG = new THREE.Group(); root.add(lbG);
  const LABELS = [
    mkLabel40(lbG, "1 · ENGINE DRIVES TANDEM WHEELS", "#0284c7", 0, 0.90, 0, 0.26),
    mkLabel40(lbG, "2 · FRONT WHEELS STEER & LEAN", "#16a34a", 0, 0.90, 0, 0.26),
    mkLabel40(lbG, "3 · ARTICULATED FRAME STEERING", "#eab308", 0, 0.90, 0, 0.26),
    mkLabel40(lbG, "4 · CIRCLE DRIVE ANGLES BLADE", "#ea580c", 0, 0.90, 0, 0.26),
    mkLabel40(lbG, "5 · LIFT, SIDESHIFT & PITCH BLADE", "#0ea5e9", 0, 0.90, 0, 0.26),
    mkLabel40(lbG, "6 · SCARIFIER, RIPPER & GRADING", "#dc2626", 0, 0.90, 0, 0.26),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeMotorGraderHud();
  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.02, 0.22, 0], 1.30, [0.62, 0.40, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.02, 0.30, 0], 0.66, [0.62, 0.40, 1.0]]);

  return {
    K, deskLift: 0.10, deskZoom: 1.45, mobZoom: 1.0, stepBox: 1.7, closeup: "moldboard", closeDir: [0.62, 0.40, 1.0], steps: GRADER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      frontAxle: [0.62, -0.12, 0.10], mainframe: [0.12, 0.55, 0], articulationJoint: [-0.10, 0.30, -0.42], tandemDrives: [-0.30, -0.22, 0.55],
      engineHood: [-0.55, 0.42, 0], ropsCab: [-0.12, 0.62, 0], drawbar: [0.30, -0.34, -0.30], circleDrive: [0.08, -0.42, 0.36],
      moldboard: [0.16, -0.50, 0.42], bladeLiftCyls: [0.0, 0.42, 0.55], scarifier: [0.42, -0.28, -0.42], rearRipper: [-0.62, 0.08, 0],
    },
    animate(t) {
      const p = ((t % GRADER_T) + GRADER_T) % GRADER_T;
      const S = graderState(p);
      for (const w of frontWheels) w.rotation.z = -S.travel * 3.2;
      for (const w of tandemWheels) w.rotation.z = -S.travel * 3.2;
      for (const l of leanGs) l.rotation.x = S.lean * 0.30;
      for (const st of steerGs) st.g.rotation.y = S.steer * 0.45;
      frontPivot.rotation.y = S.artic * 0.36;
      circleSpin.rotation.y = S.circle * 0.55;
      // blade lift: raise circle/moldboard/drawbar slightly
      const lift = S.lift * 0.28;
      drawG.position.y = lift;
      drawG.rotation.z = -lift * 0.12;
      shiftG.position.z = S.sideshift * 0.45;
      pitchG.rotation.z = S.pitch * 0.30;
      scarG.position.y = -S.scar * 0.22;
      ripBeam.position.y = -S.rip * 0.30;
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 26);
      hud.draw(p);
    },
  };
}

// ── v96: Roadside Recovery Tow Truck (道路救援拖吊車 — integrated wrecker, Jerr-Dan / Miller style) ──
export function buildTowTruck() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.15;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);
  const M = {
    red:     new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.34, metalness: 0.25 }),
    redD:    new THREE.MeshStandardMaterial({ color: 0x9f1d1d, roughness: 0.40, metalness: 0.25 }),
    white:   new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.40, metalness: 0.15 }),
    yellow:  new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.36, metalness: 0.22 }),
    dark:    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.62, metalness: 0.30 }),
    black:   new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.80, metalness: 0.10 }),
    frame:   new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.55, metalness: 0.45 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.32, metalness: 0.78 }),
    chrome:  new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    blue:    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.42 }),
    orange:  new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.30 }),
    rubber:  new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.92, metalness: 0.02 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.10, metalness: 0.15, transparent: true, opacity: 0.45 }),
    lamp:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.10, emissive: 0xf59e0b, emissiveIntensity: 0.2 }),
    rope:    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.45, metalness: 0.70 }),
    car:     new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.30, metalness: 0.35 }),
    carD:    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.34, metalness: 0.35 }),
    seat:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.80, metalness: 0.05 }),
    road:    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.96, metalness: 0.02 }),
  };
  const reg = (k, parent) => { const g = K.group(k); parent.add(g); return g; };
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cy = (r, h, s = 24) => new THREE.CylinderGeometry(r, r, h, s);
  const bolt = (parent, x, y, z, axis = "z", r = 0.035) => { const b = mesh(cy(r, 0.03, 6), M.steel, parent, x, y, z); if (axis === "z") b.rotation.x = Math.PI / 2; else if (axis === "x") b.rotation.z = Math.PI / 2; return b; };
  const rod = (parent, mat, a, b, r, seg = 12) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const m = mesh(cy(r, L, seg), mat, parent);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return m;
  };
  // hydraulic cylinder: barrel group at A, rod group at B (re-aimed every frame by place)
  const hydCyl = (parent, a, b, r = 0.07) => {
    const barrelG = new THREE.Group(); parent.add(barrelG);
    const rodG = new THREE.Group(); parent.add(rodG);
    const L = new THREE.Vector3(...a).distanceTo(new THREE.Vector3(...b));
    mesh(cy(r, L * 0.62, 18), M.blue, barrelG, 0, L * 0.31, 0);
    mesh(cy(r * 1.18, 0.06, 18), M.dark, barrelG, 0, L * 0.62, 0);
    const eye = mesh(cy(r * 0.9, r * 2.2, 14), M.dark, barrelG, 0, -0.04, 0); eye.rotation.x = Math.PI / 2;
    const pin = mesh(cy(r * 0.38, r * 3.0, 10), M.chrome, barrelG, 0, -0.04, 0); pin.rotation.x = Math.PI / 2;
    mesh(cy(r * 0.48, L * 0.95, 14), M.chrome, rodG, 0, -L * 0.47, 0);
    const eye2 = mesh(cy(r * 0.85, r * 2.2, 14), M.dark, rodG, 0, 0, 0); eye2.rotation.x = Math.PI / 2;
    const pin2 = mesh(cy(r * 0.36, r * 3.0, 10), M.chrome, rodG, 0, 0, 0); pin2.rotation.x = Math.PI / 2;
    const place = (A, B) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      barrelG.position.copy(A); barrelG.quaternion.copy(q);
      rodG.position.copy(B); rodG.quaternion.copy(q);
    };
    place(new THREE.Vector3(...a), new THREE.Vector3(...b));
    return { place };
  };
  const wheel = (parent, r, w, rimMat = M.steel) => {
    const g = new THREE.Group(); parent.add(g);
    const tire = mesh(cy(r, w, 30), M.rubber, g); tire.rotation.x = Math.PI / 2;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const lug = mesh(bx(0.07, 0.05, w * 0.86), M.black, g, Math.cos(a) * (r + 0.005), Math.sin(a) * (r + 0.005), 0); lug.rotation.z = a + 0.5; }
    for (const s of [-1, 1]) {
      const rim = mesh(cy(r * 0.60, 0.04, 26), rimMat, g, 0, 0, s * (w / 2 + 0.004)); rim.rotation.x = Math.PI / 2;
      const hub = mesh(cy(r * 0.20, 0.08, 16), M.chrome, g, 0, 0, s * (w / 2 + 0.04)); hub.rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; bolt(g, Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, s * (w / 2 + 0.035), "z", 0.026); }
    }
    return g;
  };

  // road (scenery, not clickable)
  mesh(bx(13.0, 0.04, 4.6), M.road, RG, -1.2, -0.02, 0);

  const WR = 0.50;   // truck wheel radius
  const FZ = 1.00;   // wheel z

  // ── chassis + cab ──
  const chG = reg("chassisCab", RG);
  for (const s of [-1, 1]) mesh(bx(6.6, 0.26, 0.12), M.frame, chG, 0.55, 0.78, s * 0.42);
  for (const x of [-2.2, -0.6, 1.0, 2.6]) mesh(bx(0.10, 0.10, 0.84), M.frame, chG, x, 0.78, 0);
  // front axle & rear axle
  for (const [x, dual] of [[2.95, false], [-1.55, true]]) {
    const ax = mesh(cy(0.09, 2.0, 14), M.frame, chG, x, WR, 0); ax.rotation.x = Math.PI / 2;
    mesh(bx(0.30, 0.26, 0.34), M.frame, chG, x, WR, 0);
    for (const s of [-1, 1]) {
      const wg = new THREE.Group(); wg.position.set(x, WR, s * (dual ? 0.86 : 0.98)); chG.add(wg);
      wheel(wg, WR, 0.30);
      if (dual) { const wg2 = new THREE.Group(); wg2.position.set(x, WR, s * 1.18); chG.add(wg2); wheel(wg2, WR, 0.30); }
      // leaf springs
      mesh(bx(1.10, 0.06, 0.10), M.dark, chG, x, WR + 0.16, s * 0.42);
      mesh(bx(0.90, 0.05, 0.10), M.dark, chG, x, WR + 0.10, s * 0.42);
    }
  }
  // cab
  mesh(bx(1.70, 1.30, 2.10), M.red, chG, 2.75, 1.62, 0);
  mesh(bx(1.72, 0.10, 2.12), M.redD, chG, 2.75, 2.30, 0);
  mesh(bx(0.04, 0.70, 1.80), M.glass, chG, 3.61, 1.92, 0);          // windscreen
  for (const s of [-1, 1]) {
    mesh(bx(1.00, 0.62, 0.03), M.glass, chG, 2.85, 1.92, s * 1.06);
    mesh(bx(0.10, 0.16, 0.10), M.dark, chG, 2.30, 2.05, s * 1.14);  // mirror arm
    mesh(bx(0.06, 0.30, 0.16), M.dark, chG, 2.30, 1.92, s * 1.22);
    mesh(bx(0.70, 0.05, 0.30), M.steel, chG, 2.10, 0.92, s * 1.02); // step
  }
  mesh(bx(0.16, 0.36, 2.10), M.chrome, chG, 3.66, 0.78, 0);         // front bumper
  for (const s of [-1, 1]) mesh(bx(0.05, 0.20, 0.34), M.white, chG, 3.62, 1.20, s * 0.78); // headlamps
  mesh(bx(0.04, 0.40, 1.10), M.dark, chG, 3.62, 1.50, 0);           // grille
  mesh(bx(0.50, 0.50, 0.50), M.seat, chG, 2.55, 1.30, 0.50);

  // ── light bar ──
  const lbG = reg("lightBar", chG);
  mesh(bx(0.30, 0.06, 1.50), M.dark, lbG, 2.75, 2.39, 0);
  const lamps = [];
  for (let i = 0; i < 6; i++) { const l = mesh(bx(0.24, 0.12, 0.21), M.lamp, lbG, 2.75, 2.47, -0.62 + i * 0.25); lamps.push(l); }
  for (const s of [-1, 1]) mesh(bx(0.06, 0.10, 0.06), M.dark, lbG, 2.75, 2.36, s * 0.62);

  // ── body with toolboxes ──
  const bodyG = reg("bodyToolboxes", RG);
  for (const s of [-1, 1]) {
    mesh(bx(3.70, 1.05, 0.62), M.red, bodyG, 0.05, 1.45, s * 0.78);
    mesh(bx(3.74, 0.06, 0.66), M.white, bodyG, 0.05, 1.99, s * 0.78);
    // compartment doors with handles & hinges
    for (let i = 0; i < 3; i++) {
      const dx = -1.25 + i * 1.25;
      mesh(bx(1.08, 0.82, 0.02), M.redD, bodyG, dx, 1.45, s * 1.10);
      mesh(bx(0.16, 0.05, 0.04), M.chrome, bodyG, dx + 0.36, 1.50, s * 1.12);
      for (const hy of [1.18, 1.72]) mesh(bx(0.05, 0.10, 0.04), M.steel, bodyG, dx - 0.50, hy, s * 1.12);
    }
    // mud flaps behind rear wheels
    mesh(bx(0.03, 0.40, 0.60), M.black, bodyG, -2.25, 0.40, s * 1.02);
  }
  mesh(bx(3.70, 0.08, 0.96), M.dark, bodyG, 0.05, 1.94, 0);          // deck between boxes
  mesh(bx(0.10, 0.90, 2.10), M.red, bodyG, 1.86, 1.40, 0);           // front bulkhead behind cab
  // tail panel with lights
  mesh(bx(0.10, 0.60, 2.16), M.redD, bodyG, -1.82, 1.30, 0);
  for (const s of [-1, 1]) { mesh(bx(0.03, 0.16, 0.30), M.lamp, bodyG, -1.88, 1.40, s * 0.82); }

  // ── boom pedestal, winch & boom ──
  const pedX = -0.55;
  mesh(bx(0.70, 0.70, 0.90), M.redD, bodyG, pedX, 2.30, 0);
  for (const s of [-1, 1]) for (const dx of [-0.25, 0.25]) bolt(bodyG, pedX + dx, 1.98, s * 0.40, "y", 0.03);

  // winch: drum between two side plates on the pedestal, hydraulic motor
  const winG = reg("winch", RG);
  const winX = -0.25, winY = 2.78;
  for (const s of [-1, 1]) { mesh(bx(0.46, 0.50, 0.06), M.frame, winG, winX, winY, s * 0.34); }
  const drumSpin = new THREE.Group(); drumSpin.position.set(winX, winY, 0); winG.add(drumSpin);
  const drum = mesh(cy(0.17, 0.56, 24), M.steel, drumSpin); drum.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const fl = mesh(cy(0.27, 0.04, 24), M.dark, drumSpin, 0, 0, s * 0.29); fl.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 7; i++) { const t = mesh(new THREE.TorusGeometry(0.19, 0.018, 6, 24), M.rope, drumSpin, 0, 0, -0.24 + i * 0.08); }
  const shaft = mesh(cy(0.05, 0.86, 12), M.chrome, winG, winX, winY, 0); shaft.rotation.x = Math.PI / 2;
  const wm = mesh(cy(0.12, 0.24, 16), M.blue, winG, winX, winY, 0.50); wm.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bolt(winG, winX - 0.16 + i * 0.11, winY + 0.20, s * 0.38, "z", 0.02);

  // boom: pivot at pedestal top, elevation about z; telescoping second stage
  const boomG = reg("boom", RG);
  const pivX = -0.75, pivY = 2.72;
  const boomPiv = new THREE.Group(); boomPiv.position.set(pivX, pivY, 0); boomG.add(boomPiv);
  const pivotPin = mesh(cy(0.07, 0.80, 14), M.chrome, boomG, pivX, pivY, 0); pivotPin.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const brg = mesh(cy(0.13, 0.08, 18), M.dark, boomG, pivX, pivY, s * 0.36); brg.rotation.x = Math.PI / 2; }
  // boom local axis: along -x (rearward) when stowed horizontal
  const base = mesh(bx(2.30, 0.30, 0.34), M.yellow, boomPiv, -1.05, 0, 0);
  mesh(bx(0.40, 0.36, 0.40), M.yellowD || M.yellow, boomPiv, -0.10, 0, 0);
  const tele = new THREE.Group(); boomPiv.add(tele);
  mesh(bx(1.70, 0.22, 0.25), M.yellow, tele, -2.55, 0, 0);
  // boom head with sheave
  const headG = new THREE.Group(); tele.add(headG); headG.position.set(-3.45, 0, 0);
  for (const s of [-1, 1]) mesh(bx(0.34, 0.40, 0.04), M.frame, headG, 0, -0.06, s * 0.15);
  const sheave = mesh(cy(0.14, 0.06, 22), M.steel, headG, 0, -0.10, 0); sheave.rotation.x = Math.PI / 2;
  const shPin = mesh(cy(0.035, 0.36, 10), M.chrome, headG, 0, -0.10, 0); shPin.rotation.x = Math.PI / 2;

  // boom lift cylinders from body to underside of boom
  const cylG = reg("boomCyls", RG);
  const boomCyls = [-1, 1].map((s) => hydCyl(cylG, [-1.75, 1.98, s * 0.30], [-1.95, 2.62, s * 0.30], 0.065));
  for (const s of [-1, 1]) mesh(bx(0.16, 0.14, 0.12), M.frame, cylG, -1.75, 1.96, s * 0.30);

  // wire rope: winch -> along boom top -> over sheave -> down to hook block
  const ropeG = reg("wireRope", RG);
  const ropeSegs = [0, 1, 2].map(() => mesh(cy(0.018, 1, 8), M.rope, ropeG));
  const placeRope = (m, A, B) => { const L = A.distanceTo(B); m.scale.set(1, L, 1); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };

  // hook / snatch block hanging from boom head
  const hookG = reg("hookBlock", RG);
  const block = new THREE.Group(); hookG.add(block);
  for (const s of [-1, 1]) mesh(bx(0.05, 0.34, 0.22), M.orange, block, 0, 0, s * 0.08);
  const bsh = mesh(cy(0.11, 0.08, 20), M.steel, block); bsh.rotation.x = Math.PI / 2;
  mesh(cy(0.04, 0.10, 12), M.steel, block, 0, -0.22, 0);
  const hook = mesh(new THREE.TorusGeometry(0.10, 0.03, 8, 20, Math.PI * 1.5), M.steel, block, 0.02, -0.36, 0);
  hook.rotation.z = -Math.PI * 0.75;

  // ── underlift (wheel-lift) ──
  const undG = reg("underlift", RG);
  // tilt housing under the tail
  mesh(bx(0.70, 0.30, 0.60), M.frame, undG, -2.10, 0.62, 0);
  const tiltPiv = new THREE.Group(); tiltPiv.position.set(-2.25, 0.58, 0); undG.add(tiltPiv);
  const tpin = mesh(cy(0.05, 0.70, 12), M.chrome, undG, -2.25, 0.58, 0); tpin.rotation.x = Math.PI / 2;
  mesh(bx(1.30, 0.20, 0.26), M.orange, tiltPiv, -0.65, 0, 0);          // outer tube
  const ustage = new THREE.Group(); tiltPiv.add(ustage);
  mesh(bx(1.20, 0.15, 0.19), M.steel, ustage, -1.55, 0, 0);            // inner telescoping tube
  const crossX = -2.20;
  const cross = new THREE.Group(); ustage.add(cross); cross.position.set(crossX, 0, 0);
  mesh(bx(0.22, 0.18, 0.70), M.orange, cross, 0, 0, 0);                // crossbar pivot block
  const tiltCyl = hydCyl(undG, [-1.95, 0.92, 0], [-2.95, 0.50, 0], 0.055);

  // wheel grids: L-arms on the crossbar, slide out sideways
  const gridG = reg("wheelGrids", cross);
  const arms = [];
  for (const s of [-1, 1]) {
    const slide = new THREE.Group(); gridG.add(slide);
    mesh(bx(0.16, 0.13, 0.80), M.steel, slide, 0, 0, s * 0.62);         // sliding arm
    const L = new THREE.Group(); slide.add(L); L.position.set(0, 0, s * 1.00);
    mesh(bx(0.14, 0.14, 0.12), M.orange, L, 0, 0, 0);
    // L-arm: rearward receiver that cradles the tyre
    mesh(bx(0.62, 0.10, 0.12), M.orange, L, -0.30, -0.02, s * 0.02);
    mesh(bx(0.10, 0.26, 0.12), M.orange, L, -0.58, 0.08, s * 0.02);
    // strap ratchet
    mesh(bx(0.10, 0.10, 0.08), M.dark, L, -0.20, 0.08, s * 0.02);
    arms.push({ slide, s });
  }

  // ── rear stabilizers / spades ──
  const stabG = reg("stabilizers", RG);
  const spades = [];
  for (const s of [-1, 1]) {
    mesh(bx(0.30, 0.50, 0.26), M.frame, stabG, -1.95, 0.95, s * 0.98);
    const leg = new THREE.Group(); stabG.add(leg); leg.position.set(-1.95, 1.15, s * 0.98);
    mesh(bx(0.20, 0.80, 0.18), M.yellow, leg, 0, -0.40, 0);
    const inner = new THREE.Group(); leg.add(inner);
    mesh(bx(0.14, 0.60, 0.12), M.steel, inner, 0, -0.70, 0);
    mesh(bx(0.36, 0.06, 0.30), M.dark, inner, 0, -1.02, 0);            // foot pad
    spades.push({ leg, inner, s });
    for (let i = 0; i < 4; i++) bolt(stabG, -2.06 + (i % 2) * 0.22, 0.80 + Math.floor(i / 2) * 0.30, s * 1.12, "z", 0.022);
  }

  // ── towed car ──
  const carG = reg("towedCar", RG);
  const carPiv = new THREE.Group(); RG.add(carPiv);   // pivot holder (not a part)
  carG.removeFromParent(); carPiv.add(carG);
  const carRearX = -8.05;                              // rear axle x
  carPiv.position.set(carRearX, 0.32, 0);
  const cwr = 0.32;
  mesh(bx(3.90, 0.55, 1.70), M.car, carG, 1.55, 0.36, 0);             // body
  mesh(bx(1.90, 0.55, 1.56), M.carD, carG, 1.45, 0.90, 0);            // cabin
  mesh(bx(1.70, 0.42, 1.58), M.glass, carG, 1.45, 0.90, 0);
  mesh(bx(1.94, 0.06, 1.58), M.car, carG, 1.45, 1.19, 0);
  for (const s of [-1, 1]) mesh(bx(0.05, 0.12, 0.30), M.white, carG, 3.50, 0.42, s * 0.60);
  mesh(bx(0.08, 0.16, 1.72), M.dark, carG, 3.52, 0.20, 0);
  const carWheels = [];
  for (const x of [0, 2.55]) for (const s of [-1, 1]) {
    const wg = new THREE.Group(); wg.position.set(x, 0, s * 0.86); carG.add(wg);
    carWheels.push(wheel(wg, cwr, 0.22, M.chrome));
  }

  RG.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // assign meshes to nearest registered part group
  const partGroups = new Map();
  for (const id of Object.keys(K.parts)) { const g = K.parts[id].obj; if (g) partGroups.set(g, id); }
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  // step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · ARRIVE & SWITCH ON LIGHT BAR", "#f59e0b", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "2 · REAR SPADES BRACE THE TRUCK", "#0284c7", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "3 · UNDERLIFT EXTENDS & LOWERS", "#16a34a", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "4 · L-ARMS CRADLE THE FRONT WHEELS", "#ea580c", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "5 · UNDERLIFT RAISES THE CAR", "#0ea5e9", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "6 · BOOM, WINCH & HOOK FOR RECOVERY", "#dc2626", 0, 0.92, 0, 0.26),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeTowTruckHud();
  const CAMS = [0, 1, 2, 3, 4, 5].map((i) => (i === 5 ? [[-0.30, 0.62, 0], 1.46, [0.55, 0.38, 1.0]] : [[-0.30, 0.24, 0], 1.36, [0.55, 0.38, 1.0]]));
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[-0.30, 0.30, 0], 0.70, [0.55, 0.38, 1.0]]);

  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  return {
    K, deskLift: 0.10, deskZoom: 1.45, mobZoom: 1.0, stepBox: 1.7, closeup: "underlift", closeDir: [0.55, 0.38, 1.0], steps: TOW_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassisCab: [0.30, -0.10, 0.30], lightBar: [0.20, 0.50, 0], bodyToolboxes: [0.0, 0.30, 0.45], winch: [0.10, 0.55, -0.30],
      boom: [-0.30, 0.50, 0.10], boomCyls: [-0.10, 0.20, 0.50], wireRope: [-0.30, 0.30, -0.40], hookBlock: [-0.45, -0.10, -0.45],
      underlift: [-0.30, -0.30, 0.20], wheelGrids: [-0.45, -0.30, 0.40], stabilizers: [-0.10, -0.30, -0.50], towedCar: [-0.50, 0.10, 0],
    },
    animate(t) {
      const p = ((t % TOW_T) + TOW_T) % TOW_T;
      const S = towState(p);
      // light bar flash
      lamps.forEach((l, i) => { l.material = M.lamp; l.visible = true; l.scale.y = S.lights ? (Math.sin(S.tc * 14 + i * 1.3) > 0 ? 1 : 0.7) : 0.85; });
      // stabilizers extend down
      for (const sp of spades) sp.inner.position.y = -S.spade * 0.30;
      // underlift: tilt down to reach under car, extend, then lift
      const tilt = -0.20 * S.ulDown + 0.16 * S.ulLift;
      tiltPiv.rotation.z = tilt;
      ustage.position.x = -S.ulExt * 0.55;
      for (const a of arms) a.slide.position.z = a.s * S.arms * 0.22;
      // towed car: pivot about rear axle when lifted
      carPiv.rotation.z = -S.carLift * 0.13;
      // boom elevation & telescope
      const elev = 0.10 + S.boom * 0.55;
      boomPiv.rotation.z = -elev;
      tele.position.x = -S.boomExt * 0.70;
      drumSpin.rotation.z = S.tc * 1.2 * (S.ph === 5 ? 1 : 0.1);
      // boom cylinders follow
      // boom-local point -> truck coordinates (boomPiv rotation about z only)
      const bcz = Math.cos(boomPiv.rotation.z), bsz = Math.sin(boomPiv.rotation.z);
      const bp = (x, y, z = 0) => new THREE.Vector3(pivX + x * bcz - y * bsz, pivY + x * bsz + y * bcz, z);
      for (const s of [-1, 1]) {
        const A = new THREE.Vector3(-1.75, 1.98, s * 0.30);
        const B = bp(-1.20, -0.16, s * 0.30);
        boomCyls[s === -1 ? 0 : 1].place(A, B);
      }
      // rope path
      const hx = -3.45 + tele.position.x;
      const top0 = new THREE.Vector3(winX, winY + 0.20, 0);
      const headW = bp(hx, 0.12);
      const sheW = bp(hx, -0.10);
      const drop = 0.55 + (1 - S.hookUp) * 0.9;
      block.position.set(sheW.x, sheW.y - drop, 0);
      placeRope(ropeSegs[0], top0, headW);
      placeRope(ropeSegs[1], headW, new THREE.Vector3(sheW.x, sheW.y - drop + 0.12, 0));
      placeRope(ropeSegs[2], sheW, sheW);
      ropeSegs[2].visible = false;
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 26);
      hud.draw(p);
    },
  };
}

// ── v97: Car Carrier (汽車運輸車 — two-deck car transporter) ──
export function buildCarCarrier() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.085;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);
  const M = {
    cab:     new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36, metalness: 0.20 }),
    cabD:    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38, metalness: 0.30 }),
    deck:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55, metalness: 0.55 }),
    deckD:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.55 }),
    rail:    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.70 }),
    post:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.50, metalness: 0.55 }),
    dark:    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.62, metalness: 0.30 }),
    black:   new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.80, metalness: 0.10 }),
    frame:   new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.55, metalness: 0.45 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.32, metalness: 0.78 }),
    chrome:  new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    blue:    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.42 }),
    orange:  new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.40, metalness: 0.20 }),
    yellow:  new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.45, metalness: 0.20 }),
    rubber:  new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.92, metalness: 0.02 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.10, metalness: 0.15, transparent: true, opacity: 0.45 }),
    strap:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.80, metalness: 0.02 }),
    road:    new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.96, metalness: 0.02 }),
    carA:    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.30, metalness: 0.35 }),
    carB:    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.30, metalness: 0.35 }),
    carC:    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.30, metalness: 0.35 }),
    carD:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.35 }),
    carE:    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.30, metalness: 0.35 }),
    carF:    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.30, metalness: 0.35 }),
  };
  const reg = (k, parent) => { const g = K.group(k); parent.add(g); return g; };
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cy = (r, h, s = 24) => new THREE.CylinderGeometry(r, r, h, s);
  const bolt = (parent, x, y, z, axis = "z", r = 0.035) => { const b = mesh(cy(r, 0.03, 6), M.steel, parent, x, y, z); if (axis === "z") b.rotation.x = Math.PI / 2; else if (axis === "x") b.rotation.z = Math.PI / 2; return b; };
  const pinZ = (parent, x, y, z, len, r = 0.05) => { const p = mesh(cy(r, len, 12), M.chrome, parent, x, y, z); p.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const h = mesh(cy(r * 1.6, 0.03, 12), M.dark, parent, x, y, z + s * len / 2); h.rotation.x = Math.PI / 2; } return p; };
  const hydCyl = (parent, a, b, r = 0.07) => {
    const barrelG = new THREE.Group(); parent.add(barrelG);
    const rodG = new THREE.Group(); parent.add(rodG);
    const L = new THREE.Vector3(...a).distanceTo(new THREE.Vector3(...b));
    mesh(cy(r, L * 0.62, 18), M.blue, barrelG, 0, L * 0.31, 0);
    mesh(cy(r * 1.18, 0.06, 18), M.dark, barrelG, 0, L * 0.62, 0);
    const eye = mesh(cy(r * 0.9, r * 2.2, 14), M.dark, barrelG, 0, -0.04, 0); eye.rotation.x = Math.PI / 2;
    const pin = mesh(cy(r * 0.38, r * 3.0, 10), M.chrome, barrelG, 0, -0.04, 0); pin.rotation.x = Math.PI / 2;
    mesh(cy(r * 0.48, L * 0.95, 14), M.chrome, rodG, 0, -L * 0.47, 0);
    const eye2 = mesh(cy(r * 0.85, r * 2.2, 14), M.dark, rodG, 0, 0, 0); eye2.rotation.x = Math.PI / 2;
    const pin2 = mesh(cy(r * 0.36, r * 3.0, 10), M.chrome, rodG, 0, 0, 0); pin2.rotation.x = Math.PI / 2;
    const place = (A, B) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      barrelG.position.copy(A); barrelG.quaternion.copy(q);
      rodG.position.copy(B); rodG.quaternion.copy(q);
    };
    place(new THREE.Vector3(...a), new THREE.Vector3(...b));
    return { place };
  };
  const wheel = (parent, r, w, rimMat = M.steel) => {
    const g = new THREE.Group(); parent.add(g);
    const tire = mesh(cy(r, w, 30), M.rubber, g); tire.rotation.x = Math.PI / 2;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const lug = mesh(bx(0.07, 0.05, w * 0.86), M.black, g, Math.cos(a) * (r + 0.005), Math.sin(a) * (r + 0.005), 0); lug.rotation.z = a + 0.5; }
    for (const s of [-1, 1]) {
      const rim = mesh(cy(r * 0.60, 0.04, 26), rimMat, g, 0, 0, s * (w / 2 + 0.004)); rim.rotation.x = Math.PI / 2;
      const hub = mesh(cy(r * 0.20, 0.08, 16), M.chrome, g, 0, 0, s * (w / 2 + 0.04)); hub.rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; bolt(g, Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, s * (w / 2 + 0.035), "z", 0.026); }
    }
    return g;
  };
  const deckPlate = (parent, x0, x1, y, w) => {
    const L = x1 - x0, cx = (x0 + x1) / 2;
    mesh(bx(L, 0.08, w), M.deck, parent, cx, y, 0);
    for (const s of [-1, 1]) {
      mesh(bx(L, 0.16, 0.08), M.deckD, parent, cx, y - 0.08, s * (w / 2 - 0.04));
      mesh(bx(L, 0.06, 0.05), M.rail, parent, cx, y + 0.42, s * (w / 2 + 0.02));
      const n = Math.max(2, Math.round(L / 1.6));
      for (let i = 0; i <= n; i++) mesh(bx(0.05, 0.42, 0.05), M.rail, parent, x0 + (L * i) / n, y + 0.22, s * (w / 2 + 0.02));
    }
    const nc = Math.max(2, Math.round(L / 1.2));
    for (let i = 0; i <= nc; i++) mesh(bx(0.08, 0.10, w - 0.1), M.deckD, parent, x0 + (L * i) / nc, y - 0.09, 0);
  };
  const car = (parent, mat, x, y) => {
    const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g);
    mesh(bx(4.20, 0.55, 1.75), mat, g, 0, 0.58, 0);
    mesh(bx(2.10, 0.55, 1.62), mat, g, -0.15, 1.10, 0);
    mesh(bx(1.95, 0.42, 1.64), M.glass, g, -0.15, 1.10, 0);
    mesh(bx(2.14, 0.05, 1.64), mat, g, -0.15, 1.39, 0);
    for (const s of [-1, 1]) { mesh(bx(0.05, 0.14, 0.32), M.chrome, g, 2.11, 0.62, s * 0.60); mesh(bx(0.05, 0.12, 0.30), M.orange, g, -2.11, 0.64, s * 0.62); }
    mesh(bx(0.08, 0.18, 1.76), M.dark, g, 2.12, 0.36, 0);
    for (const wx of [-1.30, 1.30]) for (const s of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(wx, 0.31, s * 0.86); g.add(wg); wheel(wg, 0.31, 0.22, M.chrome); }
    return g;
  };

  mesh(bx(21.0, 0.04, 6.0), M.road, RG, -1.2, -0.02, 0);

  const WR = 0.50;
  const LOW = 1.10;
  const UP = 3.30;
  const W = 2.40;
  const PIVX = 3.10, PIVY = UP;

  // follower groups that tilt with the upper deck (kept inside their own part groups)
  const followers = [];
  const follower = (partG) => { const piv = new THREE.Group(); piv.position.set(PIVX, PIVY, 0); partG.add(piv); const inner = new THREE.Group(); inner.position.set(-PIVX, -PIVY, 0); piv.add(inner); followers.push(piv); return inner; };

  // ── tractor chassis + cab ──
  const trG = reg("tractorChassis", RG);
  for (const s of [-1, 1]) mesh(bx(6.2, 0.26, 0.12), M.frame, trG, 5.6, 0.80, s * 0.42);
  for (const x of [3.2, 4.6, 6.2, 7.8]) mesh(bx(0.10, 0.10, 0.84), M.frame, trG, x, 0.80, 0);
  for (const [x, dual] of [[7.55, false], [3.55, true]]) {
    const ax = mesh(cy(0.09, 2.0, 14), M.frame, trG, x, WR, 0); ax.rotation.x = Math.PI / 2;
    mesh(bx(0.30, 0.26, 0.34), M.frame, trG, x, WR, 0);
    for (const s of [-1, 1]) {
      const wg = new THREE.Group(); wg.position.set(x, WR, s * (dual ? 0.86 : 0.98)); trG.add(wg); wheel(wg, WR, 0.30);
      if (dual) { const wg2 = new THREE.Group(); wg2.position.set(x, WR, s * 1.18); trG.add(wg2); wheel(wg2, WR, 0.30); }
      mesh(bx(1.10, 0.06, 0.10), M.dark, trG, x, WR + 0.16, s * 0.42);
      mesh(bx(0.90, 0.05, 0.10), M.dark, trG, x, WR + 0.10, s * 0.42);
    }
  }
  mesh(bx(1.90, 1.70, 2.30), M.cab, trG, 7.55, 1.85, 0);
  mesh(bx(1.92, 0.30, 2.32), M.cabD, trG, 7.55, 1.20, 0);
  mesh(bx(0.04, 0.80, 2.00), M.glass, trG, 8.51, 2.15, 0);
  for (const s of [-1, 1]) {
    mesh(bx(1.00, 0.66, 0.03), M.glass, trG, 7.70, 2.15, s * 1.16);
    mesh(bx(0.10, 0.16, 0.10), M.dark, trG, 8.30, 2.30, s * 1.24);
    mesh(bx(0.06, 0.34, 0.16), M.dark, trG, 8.30, 2.12, s * 1.32);
    mesh(bx(0.60, 0.05, 0.30), M.steel, trG, 7.20, 0.70, s * 1.12);
    mesh(bx(0.40, 0.40, 0.60), M.steel, trG, 5.60, 1.12, s * 0.86);
    for (const dx of [-0.14, 0.14]) { const st = mesh(cy(0.02, 0.62, 8), M.dark, trG, 5.60 + dx, 1.12, s * 0.86); st.rotation.x = Math.PI / 2; }
  }
  mesh(bx(0.16, 0.36, 2.30), M.dark, trG, 8.56, 0.72, 0);
  for (const s of [-1, 1]) mesh(bx(0.05, 0.22, 0.36), M.chrome, trG, 8.52, 1.25, s * 0.82);
  mesh(bx(0.04, 0.34, 1.20), M.dark, trG, 8.52, 1.55, 0);

  // ── fifth-wheel coupling ──
  const cpG = reg("coupling", RG);
  mesh(bx(1.00, 0.10, 1.00), M.frame, cpG, 3.30, 0.98, 0);
  for (const s of [-1, 1]) { mesh(bx(0.16, 0.16, 0.20), M.frame, cpG, 3.30, 1.04, s * 0.40); pinZ(cpG, 3.30, 1.08, s * 0.40, 0.30, 0.035); }
  mesh(cy(0.48, 0.07, 28), M.dark, cpG, 3.30, 1.13, 0);
  mesh(bx(0.50, 0.06, 0.16), M.dark, cpG, 2.95, 1.12, 0);
  mesh(cy(0.05, 0.22, 12), M.chrome, cpG, 3.30, 1.10, 0);   // kingpin

  // ── over-cab deck ──
  const ocG = reg("overCabDeck", RG);
  for (const s of [-1, 1]) {
    mesh(bx(0.16, 2.40, 0.16), M.post, ocG, 6.55, 2.10, s * 1.12);
    mesh(bx(0.30, 0.06, 0.30), M.post, ocG, 6.55, 0.95, s * 1.12);
    for (const dx of [-0.10, 0.10]) for (const dz of [-0.10, 0.10]) bolt(ocG, 6.55 + dx, 0.99, s * 1.12 + dz, "y", 0.025);
    const br = mesh(bx(1.10, 0.08, 0.08), M.post, ocG, 7.00, 2.95, s * 1.12); br.rotation.z = 0.55;
  }
  mesh(bx(0.12, 0.12, 2.30), M.post, ocG, 6.55, 3.22, 0);
  deckPlate(ocG, 6.40, 9.30, UP, W);
  mesh(bx(0.08, 0.70, W), M.rail, ocG, 9.28, UP + 0.40, 0);

  // ── trailer frame + lower deck ──
  const tfG = reg("trailerFrame", RG);
  for (const s of [-1, 1]) mesh(bx(10.6, 0.24, 0.12), M.frame, tfG, -1.9, 0.86, s * 0.50);
  for (const x of [-6.6, -4.6, -2.6, -0.6, 1.4]) mesh(bx(0.10, 0.12, 1.00), M.frame, tfG, x, 0.86, 0);
  for (const s of [-1, 1]) mesh(bx(1.30, 0.18, 0.12), M.frame, tfG, 3.55, 1.02, s * 0.50);
  mesh(bx(1.20, 0.10, 1.10), M.frame, tfG, 3.40, 1.20, 0);
  deckPlate(tfG, -7.20, 4.20, LOW, W);
  for (const x of [-5.30, -6.50]) {
    const ax = mesh(cy(0.08, 2.0, 14), M.frame, tfG, x, 0.46, 0); ax.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(x, 0.46, s * 1.00); tfG.add(wg); wheel(wg, 0.46, 0.28); mesh(bx(1.30, 0.08, 0.10), M.dark, tfG, x, 0.62, s * 0.50); mesh(bx(0.20, 0.30, 0.16), M.frame, tfG, x, 0.74, s * 0.50); }
  }
  for (const s of [-1, 1]) { mesh(bx(0.14, 0.70, 0.14), M.post, tfG, 1.60, 0.50, s * 0.70); mesh(bx(0.26, 0.05, 0.26), M.dark, tfG, 1.60, 0.14, s * 0.70); }
  for (const s of [-1, 1]) { mesh(bx(0.03, 0.36, 0.40), M.black, tfG, -7.05, 0.30, s * 1.00); mesh(bx(0.03, 0.14, 0.26), M.orange, tfG, -7.26, 0.92, s * 1.00); }
  for (const s of [-1, 1]) { mesh(bx(3.2, 0.08, 0.06), M.rail, tfG, -1.0, 0.50, s * 1.16); for (const x of [-2.3, 0.3]) mesh(bx(0.06, 0.40, 0.06), M.rail, tfG, x, 0.68, s * 1.16); }

  // ── deck posts / stanchions ──
  const postG = reg("deckPosts", RG);
  for (const x of [-6.90, -3.40, 0.20, 3.10]) for (const s of [-1, 1]) {
    mesh(bx(0.18, 2.60, 0.14), M.post, postG, x, 2.30, s * 1.24);
    mesh(bx(0.30, 0.05, 0.26), M.post, postG, x, 1.04, s * 1.24);
    for (const dx of [-0.10, 0.10]) bolt(postG, x + dx, 1.07, s * 1.24, "y", 0.022);
    const rl = mesh(cy(0.05, 0.06, 12), M.steel, postG, x, UP - 0.10, s * 1.16); rl.rotation.x = Math.PI / 2;
  }
  for (const x of [-6.90, 3.10]) mesh(bx(0.12, 0.12, 2.50), M.post, postG, x, 3.62, 0);

  // ── deck locks: spring pins through the rear posts into the upper deck ──
  const lockG = reg("deckLocks", RG);
  const lockPins = [];
  for (const s of [-1, 1]) {
    mesh(bx(0.26, 0.22, 0.16), M.frame, lockG, -6.90, UP - 0.02, s * 1.36);
    for (const dy of [-0.07, 0.07]) bolt(lockG, -6.90, UP - 0.02 + dy, s * 1.45, "z", 0.02);
    const lp = new THREE.Group(); lp.position.set(-6.90, UP - 0.02, s * 1.30); lockG.add(lp);
    const pin = mesh(cy(0.04, 0.34, 12), M.chrome, lp); pin.rotation.x = Math.PI / 2;
    const handle = mesh(bx(0.04, 0.16, 0.04), M.orange, lp, 0, 0.08, s * 0.18);
    lockPins.push({ lp, s });
  }

  // ── upper deck (tilting) ──
  const upG = reg("upperDeck", RG);
  const upInner = follower(upG);
  for (const s of [-1, 1]) pinZ(upG, PIVX, PIVY, s * 1.20, 0.30, 0.06);
  deckPlate(upInner, -7.20, 3.20, UP, W);
  mesh(bx(3.30, 0.06, 2.10), M.deck, upInner, 4.80, UP + 0.02, 0);   // bridge flap to the over-cab deck
  pinZ(upInner, 3.20, UP, 0, 2.20, 0.035);

  // ── lift cylinders ──
  const cylG = reg("liftCylinders", RG);
  const cyls = [];
  for (const x of [-5.60, -1.60]) for (const s of [-1, 1]) {
    mesh(bx(0.22, 0.16, 0.20), M.frame, cylG, x, 1.02, s * 1.10);
    cyls.push({ c: hydCyl(cylG, [x, 1.06, s * 1.10], [x, UP - 0.12, s * 1.10], 0.075), x, s });
    pinZ(cylG, x, UP - 0.12, s * 1.10, 0.16, 0.03);
  }

  // ── loading ramps ──
  const rampG = reg("loadingRamps", RG);
  const RHX = -7.20, RHY = LOW + 0.02;
  pinZ(rampG, RHX, RHY, 0, 2.30, 0.045);
  const rampPiv = new THREE.Group(); rampPiv.position.set(RHX, RHY, 0); rampG.add(rampPiv);
  for (const s of [-1, 1]) {
    mesh(bx(2.60, 0.06, 0.62), M.deck, rampPiv, -1.30, 0, s * 0.62);
    for (const dz of [-0.29, 0.29]) mesh(bx(2.60, 0.10, 0.04), M.deckD, rampPiv, -1.30, 0.03, s * 0.62 + dz);
    for (let i = 0; i < 9; i++) mesh(bx(0.04, 0.03, 0.56), M.rail, rampPiv, -0.25 - i * 0.27, 0.04, s * 0.62);
  }
  const rampCyls = [];
  for (const s of [-1, 1]) rampCyls.push({ c: hydCyl(rampG, [-6.30, 0.80, s * 1.05], [-7.60, 1.05, s * 1.05], 0.05), s });

  // ── wheel chocks ──
  const chockG = reg("wheelChocks", RG);
  const chockUpper = follower(chockG);
  const chockAt = (parent, x, y, z, s) => {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    mesh(bx(0.26, 0.20, 0.24), M.yellow, g, 0, 0.10, 0);
    const sl = mesh(bx(0.30, 0.03, 0.24), M.yellow, g, 0.02, 0.12, 0); sl.rotation.z = s * 0.6;
    mesh(bx(0.04, 0.10, 0.26), M.dark, g, -s * 0.13, 0.05, 0);
  };

  // ── tie-down straps ──
  const strapG = reg("tieDownStraps", RG);
  const strapUpper = follower(strapG);
  const strapAt = (parent, x, y, z, s) => {
    const a = mesh(bx(0.05, 0.62, 0.06), M.strap, parent, x + s * 0.30, y + 0.32, z); a.rotation.z = -s * 0.35;
    mesh(bx(0.62, 0.04, 0.06), M.strap, parent, x, y + 0.62, z);
    const c = mesh(bx(0.05, 0.62, 0.06), M.strap, parent, x - s * 0.30, y + 0.32, z); c.rotation.z = s * 0.35;
    mesh(bx(0.12, 0.08, 0.08), M.steel, parent, x - s * 0.40, y + 0.05, z);
    mesh(bx(0.06, 0.05, 0.10), M.dark, parent, x + s * 0.40, y + 0.03, z);
  };

  // ── loaded cars ──
  const carsG = reg("loadedCars", RG);
  const carsUpper = follower(carsG);
  const carPos = [];
  for (const [x, mat] of [[-4.60, M.carA], [0.40, M.carB]]) { car(carsG, mat, x, LOW + 0.04); carPos.push({ x, y: LOW + 0.04, upper: false }); }
  for (const [x, mat] of [[0.40, M.carD]]) { car(carsUpper, mat, x, UP + 0.04); carPos.push({ x, y: UP + 0.04, upper: true }); }
  car(carsG, M.carE, 7.55, UP + 0.04); carPos.push({ x: 7.55, y: UP + 0.04, upper: false });
  const loadCar = car(carsG, M.carF, -9.70, 0.0);
  for (const cp of carPos) {
    const pc = cp.upper ? chockUpper : chockG, ps = cp.upper ? strapUpper : strapG;
    for (const wx of [-1.30, 1.30]) for (const s of [-1, 1]) {
      chockAt(pc, cp.x + wx - 0.42, cp.y, s * 0.86, -1);
      chockAt(pc, cp.x + wx + 0.42, cp.y, s * 0.86, 1);
    }
    for (const s of [-1, 1]) strapAt(ps, cp.x - 1.30, cp.y, s * 0.86, s);
  }

  // v97: invisible raycastable pick proxy on the near side of the fifth wheel (hidden under the gooseneck), kept inside the trailer silhouette
  {
    const pm = new THREE.MeshBasicMaterial({ visible: false });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.26, 0.06), pm);
    m.position.set(3.30, 0.98, 1.17);
    m.userData.part = "coupling"; m.userData.partId = "coupling"; m.userData.pickProxy = true; m.castShadow = false; m.receiveShadow = false;
    cpG.add(m); K.parts.coupling.meshes.push(m);
  }
  // v97: near-side pick proxies for the thin tie-down strap and deck lock pin, which the loading car / rear post can hide on phones
  {
    const pm = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = (pid, parent, geo, x, y, z) => { const m = new THREE.Mesh(geo, pm); m.position.set(x, y, z); m.userData.part = pid; m.userData.partId = pid; m.userData.pickProxy = true; m.castShadow = false; m.receiveShadow = false; parent.add(m); K.parts[pid].meshes.push(m); };
    proxy("tieDownStraps", strapG, new THREE.BoxGeometry(0.80, 0.66, 0.05), -4.60 - 1.30, LOW + 0.04 + 0.33, 1.06);
    proxy("deckLocks", lockG, new THREE.BoxGeometry(0.34, 0.30, 0.05), -6.90, UP - 0.02, 1.50);
  }
  RG.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const partGroups = new Map();
  for (const id of Object.keys(K.parts)) { const g = K.parts[id].obj; if (g) partGroups.set(g, id); }
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · TWO DECKS CARRY THE CARS", "#f59e0b", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "2 · REAR RAMPS FOLD DOWN", "#0284c7", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "3 · UPPER DECK TILTS DOWN", "#16a34a", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "4 · A CAR DRIVES UP THE RAMPS", "#ea580c", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "5 · CHOCKS & STRAPS HOLD WHEELS", "#0ea5e9", 0, 0.92, 0, 0.26),
    mkLabel40(lbL, "6 · DECK LEVELS, RAMPS STOW", "#dc2626", 0, 0.92, 0, 0.26),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeCarCarrierHud();
  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[-0.14, 0.18, 0], 0.76, [0.45, 0.34, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[-0.12, 0.22, 0], 0.53, [0.45, 0.34, 1.0]]);
  const TILT = 0.19;
  const down = -Math.asin(RHY / 2.60);

  return {
    K, deskLift: 0.10, deskZoom: 1.15, mobZoom: 1.8, stepBox: 2.2, closeup: "upperDeck", closeDir: [0.45, 0.34, 1.0], steps: CARRIER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      tractorChassis: [0.35, -0.15, 0.25], coupling: [0.25, -0.30, -0.30], overCabDeck: [0.40, 0.45, 0], trailerFrame: [-0.10, -0.35, 0.20], upperDeck: [-0.10, 0.55, 0],
      deckPosts: [-0.20, 0.25, 0.50], deckLocks: [-0.45, 0.30, -0.35], liftCylinders: [-0.25, 0.10, -0.50], loadingRamps: [-0.55, -0.10, 0], wheelChocks: [0.10, -0.30, -0.45],
      tieDownStraps: [0.20, 0.30, -0.40], loadedCars: [0.0, 0.35, 0.45],
    },
    animate(t) {
      const p = ((t % CARRIER_T) + CARRIER_T) % CARRIER_T;
      const S = carrierState(p);
      rampPiv.rotation.z = 1.45 * (1 - S.ramp) + down * S.ramp;
      for (const rc of rampCyls) {
        const a = rampPiv.rotation.z;
        rc.c.place(new THREE.Vector3(-6.30, 0.80, rc.s * 1.05), new THREE.Vector3(RHX - 0.45 * Math.cos(a), RHY - 0.45 * Math.sin(a) + 0.03, rc.s * 1.05));
      }
      const th = TILT * S.tilt;   // positive rotation.z lowers the rear (-x) end
      for (const f of followers) f.rotation.z = th;
      const ct = Math.cos(th), st = Math.sin(th);
      const upPt = (x, y, z) => new THREE.Vector3(PIVX + (x - PIVX) * ct - (y - PIVY) * st, PIVY + (x - PIVX) * st + (y - PIVY) * ct, z);
      for (const c of cyls) c.c.place(new THREE.Vector3(c.x, 1.06, c.s * 1.10), upPt(c.x, UP - 0.12, c.s * 1.10));
      for (const l of lockPins) l.lp.position.z = l.s * (1.30 + 0.16 * S.unlock);
      // loading car: road -> up ramps -> onto lower deck rear -> up the tilted upper deck to the free rear slot
      const u = S.drive;
      const rearY = upPt(-7.20, UP + 0.04, 0).y;
      const slotX = -4.60, slotY = upPt(slotX, UP + 0.04, 0).y;
      const deckAng = Math.atan2(slotY - rearY, slotX - RHX);
      const rampAng = Math.atan2(LOW + 0.04, RHX + 9.80);
      let lx, ly, lr = 0;
      if (u < 0.22) { const k = u / 0.22; lx = -9.70 + 0.10 * k; ly = 0; }
      else if (u < 0.48) { const k = (u - 0.22) / 0.26; lx = -9.80 + (RHX + 9.80) * k; ly = (LOW + 0.04) * k; lr = rampAng; }
      else if (u < 0.58) { lx = RHX; ly = LOW + 0.04; lr = rampAng * (1 - (u - 0.48) / 0.10); }
      else { const k = (u - 0.58) / 0.42; lx = RHX + (slotX - RHX) * k; ly = rearY + (slotY - rearY) * k; lr = deckAng; if (k < 0.15) lr = deckAng * k / 0.15; }
      loadCar.position.set(lx, ly, 0);
      loadCar.rotation.z = lr;
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 42);
      hud.draw(p);
    },
  };
}

// ── v98: Heavy Rescue Equipment Truck (救助器材車 — rescueTruck) ──
export function buildRescueTruck() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.135;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.25 }),
    redD:     new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.42, metalness: 0.25 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36, metalness: 0.15 }),
    yellow:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.40, metalness: 0.20 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.30 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.35 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.72 }),
    aluD:     new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.40, metalness: 0.65 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.38, metalness: 0.75 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    frame:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.50 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 }),
    black:    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.80, metalness: 0.10 }),
    rubber:   new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92, metalness: 0.02 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.10, metalness: 0.15, transparent: true, opacity: 0.48 }),
    road:     new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.96, metalness: 0.02 }),
    lampR:    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.9, roughness: 0.2 }),
    lampB:    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.9, roughness: 0.2 }),
    lampA:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.8, roughness: 0.2 }),
    floodOn:  new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.4, roughness: 0.15 }),
    floodOff: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.3 }),
    beam:     new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const partGroups = new Map();
  const reg = (id, parent = RG) => {
    const g = new THREE.Group(); parent.add(g);
    partGroups.set(g, id);
    if (!K.parts[id]) { K.parts[id] = { obj: g, meshes: [] }; g.userData.part = id; g.userData.partId = id; }
    return g;
  };
  const B = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, r1, r2, h, m, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 18), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; };
  const mkWheel = (g, x, z, dual = false) => {
    const zs = dual ? [z - 0.17, z + 0.17] : [z];
    for (const zz of zs) {
      C(g, 0.52, 0.52, 0.30, M.rubber, x, 0.52, zz, Math.PI / 2);
      C(g, 0.28, 0.28, 0.31, M.alu, x, 0.52, zz, Math.PI / 2);
      C(g, 0.12, 0.12, 0.33, M.frame, x, 0.52, zz, Math.PI / 2);
    }
  };
  const mkCyl = (parent, rB, rR, mB, mR) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(rB, rB, 1, 14), mB);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(rR, rR, 1, 12), mR);
    parent.add(b, r);
    const place = (A, Bpt) => {
      const v = Bpt.clone().sub(A); const L = Math.max(0.05, v.length()); const u = v.clone().divideScalar(L);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), u);
      const bL = L * 0.56;
      b.scale.set(1, bL, 1); b.position.copy(A).addScaledVector(u, bL * 0.5); b.quaternion.copy(q);
      r.scale.set(1, L - bL * 0.5, 1); r.position.copy(A).addScaledVector(u, bL * 0.5 + (L - bL * 0.5) * 0.5); r.quaternion.copy(q);
    };
    return { b, r, place };
  };

  // Ground pad (non-part)
  const ground = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.04, 4.4), M.road);
  ground.position.set(0, -0.02, 0); RG.add(ground);

  // 1. Cab-Over Crew Chassis (chassisCab)
  const cabG = reg("chassisCab");
  for (const s of [-1, 1]) {
    B(cabG, 6.95, 0.24, 0.12, M.frame, 0.02, 0.90, s * 0.52); // main frame rails
    B(cabG, 1.30, 0.10, 0.14, M.dark, 2.25, 0.64, s * 0.56);  // front leaf spring
    B(cabG, 1.45, 0.12, 0.16, M.dark, -1.65, 0.66, s * 0.56); // rear leaf spring
    mkWheel(cabG, 2.25, s * 1.00, false);
    mkWheel(cabG, -1.65, s * 0.96, true);
  }
  for (const cx of [-3.1, -1.65, -0.2, 1.1, 2.25, 3.3]) B(cabG, 0.14, 0.20, 1.04, M.frame, cx, 0.90, 0);
  C(cabG, 0.10, 0.10, 2.05, M.dark, 2.25, 0.52, 0, Math.PI / 2);  // front axle
  C(cabG, 0.13, 0.13, 2.05, M.dark, -1.65, 0.52, 0, Math.PI / 2); // rear axle
  C(cabG, 0.24, 0.24, 0.36, M.dark, -1.65, 0.52, 0, 0, Math.PI / 2); // differential housing
  // Fuel tank & battery box
  B(cabG, 0.95, 0.42, 0.44, M.aluD, 0.60, 0.72, 0.88);
  B(cabG, 0.65, 0.36, 0.40, M.dark, 0.65, 0.72, -0.88);
  // Crew cab body
  B(cabG, 2.15, 1.72, 2.24, M.red, 2.30, 1.92, 0);
  B(cabG, 2.18, 0.14, 2.26, M.white, 2.30, 1.62, 0); // reflective white stripe
  B(cabG, 2.18, 0.06, 2.26, M.yellow, 2.30, 1.50, 0);
  B(cabG, 0.08, 0.76, 1.94, M.glass, 3.38, 2.24, 0); // windshield
  for (const s of [-1, 1]) {
    B(cabG, 0.80, 0.66, 0.06, M.glass, 2.75, 2.24, s * 1.12); // front door window
    B(cabG, 0.66, 0.60, 0.06, M.glass, 1.78, 2.24, s * 1.12); // crew window
    B(cabG, 0.16, 0.42, 0.10, M.black, 3.32, 2.20, s * 1.24); // side mirror
    B(cabG, 0.42, 0.06, 0.18, M.alu, 2.85, 1.05, s * 1.12);   // cab step
    B(cabG, 0.20, 0.20, 0.30, M.white, 3.38, 1.25, s * 0.82); // headlights
  }
  // Chrome front grille
  for (let i = 0; i < 4; i++) B(cabG, 0.06, 0.06, 1.26, M.chrome, 3.39, 1.28 + i * 0.12, 0);
  // Front & rear steel bumpers
  B(cabG, 0.34, 0.32, 2.32, M.frame, 3.55, 0.88, 0);
  B(cabG, 0.28, 0.28, 2.30, M.frame, -3.55, 0.88, 0);

  // 2. Emergency Light Bar & Beacons (lightBar)
  const lbG = reg("lightBar");
  for (const s of [-1, 1]) B(lbG, 0.12, 0.14, 0.12, M.aluD, 2.72, 2.84, s * 0.72);
  B(lbG, 0.34, 0.14, 1.76, M.alu, 2.72, 2.94, 0);
  const flashLamps = [];
  const lampSpecs = [[-0.68, M.lampR], [-0.36, M.lampB], [0, M.lampA], [0.36, M.lampB], [0.68, M.lampR]];
  for (const [z, mat] of lampSpecs) {
    const lm = B(lbG, 0.28, 0.18, 0.26, mat.clone(), 2.72, 3.04, z);
    flashLamps.push(lm);
  }
  // Rear corner beacons on equipment body roof
  for (const s of [-1, 1]) {
    C(lbG, 0.10, 0.12, 0.08, M.aluD, -2.55, 3.04, s * 0.96);
    const bm = C(lbG, 0.09, 0.09, 0.16, M.lampR.clone(), -2.55, 3.16, s * 0.96);
    flashLamps.push(bm);
  }
  B(lbG, 0.65, 0.55, 2.05, M.pick, 2.72, 3.05, 0); // click proxy

  // 3. Front Bumper Heavy Winch (frontWinch)
  const winG = reg("frontWinch");
  B(winG, 0.42, 0.12, 0.92, M.frame, 3.74, 0.76, 0); // bumper tray
  for (const s of [-1, 1]) B(winG, 0.34, 0.36, 0.08, M.steel, 3.74, 0.96, s * 0.38); // cheek plates
  const winDrum = C(winG, 0.16, 0.16, 0.64, M.aluD, 3.74, 0.96, 0, Math.PI / 2);
  C(winG, 0.15, 0.15, 0.26, M.dark, 3.74, 0.96, 0.54, Math.PI / 2); // winch motor
  C(winG, 0.14, 0.14, 0.20, M.orange, 3.74, 0.96, -0.50, Math.PI / 2); // gearbox
  // Roller fairlead
  for (const s of [-1, 1]) C(winG, 0.04, 0.04, 0.34, M.chrome, 3.94, 0.96, s * 0.22);
  for (const dy of [-0.14, 0.14]) C(winG, 0.04, 0.04, 0.44, M.chrome, 3.94, 0.96 + dy, 0, Math.PI / 2);
  // Animated payout wire rope + tow hook
  const winRope = C(winG, 0.028, 0.028, 1, M.steel, 4.10, 0.96, 0, 0, Math.PI / 2);
  const winHook = new THREE.Group(); winG.add(winHook);
  B(winHook, 0.18, 0.14, 0.10, M.yellow, 0, 0, 0);
  B(winHook, 0.14, 0.06, 0.08, M.orange, 0.12, -0.05, 0);
  B(winG, 0.90, 0.72, 1.35, M.pick, 3.85, 0.96, 0);

  // 4. Hydraulic Stabilizer Outriggers (outriggers)
  const outG = reg("outriggers");
  B(outG, 0.40, 0.34, 2.18, M.frame, -2.85, 0.96, 0); // main crossbeam housing
  const outBeams = [];
  for (const s of [-1, 1]) {
    const slide = new THREE.Group(); outG.add(slide);
    B(slide, 0.28, 0.24, 0.95, M.yellow, -2.85, 0.96, s * 0.75);
    const leg = new THREE.Group(); slide.add(leg);
    B(leg, 0.26, 0.78, 0.26, M.orange, -2.85, 0.78, s * 1.18);
    const jack = new THREE.Group(); leg.add(jack);
    C(jack, 0.08, 0.08, 0.65, M.chrome, -2.85, 0.56, s * 1.18);
    B(jack, 0.44, 0.08, 0.44, M.yellow, -2.85, 0.22, s * 1.18); // ground pad
    B(slide, 0.62, 0.85, 0.72, M.pick, -2.85, 0.65, s * 1.18);
    outBeams.push({ s, slide, jack });
  }

  // 5. Compartment Equipment Body (equipmentBody)
  const bodyG = reg("equipmentBody");
  // Main structural box with recessed side bays (core inner wall + top + bottom + pillars)
  B(bodyG, 1.34, 1.98, 1.36, M.dark, -2.05, 2.00, 0);  // dark inner compartment core
  B(bodyG, 1.34, 1.98, 1.36, M.dark, 0.49, 2.00, 0);
  B(bodyG, 1.20, 1.04, 1.36, M.dark, -0.78, 1.53, 0);
  B(bodyG, 1.20, 0.94, 1.07, M.dark, -0.78, 2.52, -0.145); // recessed upper middle bay stores the spreader behind the shutter
  B(bodyG, 3.92, 0.22, 2.26, M.red, -0.78, 2.90, 0);   // roof fascia
  B(bodyG, 3.90, 0.08, 2.22, M.alu, -0.78, 3.03, 0);   // diamond-plate roof walkway
  B(bodyG, 3.92, 0.28, 2.26, M.red, -0.78, 1.14, 0);   // lower skirt
  B(bodyG, 3.94, 0.12, 2.28, M.white, -0.78, 1.24, 0); // lower reflective stripe
  B(bodyG, 3.94, 0.05, 2.28, M.yellow, -0.78, 1.14, 0);
  // Vertical bay dividers (forming 3 bays per side: front bay x=0.42, mid bay x=-0.78, rear bay x=-1.98)
  for (const px of [1.10, -0.18, -1.38, -2.66]) {
    B(bodyG, 0.18, 1.82, 2.26, M.red, px, 2.00, 0);
    B(bodyG, 0.20, 0.14, 2.28, M.white, px, 1.62, 0);
  }
  // Rear bulkhead chevrons & grab rails
  B(bodyG, 0.12, 1.92, 2.24, M.redD, -2.72, 2.00, 0);
  for (let i = 0; i < 4; i++) B(bodyG, 0.04, 0.12, 1.80, i % 2 ? M.yellow : M.red, -2.79, 1.35 + i * 0.24, 0);
  for (const s of [-1, 1]) C(bodyG, 0.03, 0.03, 1.15, M.chrome, -2.80, 2.05, s * 1.02);

  // 6. Roll-Up Aluminum Shutters (rollShutters)
  const shutG = reg("rollShutters");
  const bayXs = [0.46, -0.78, -2.02];
  const shutters = [];
  for (const s of [-1, 1]) {
    for (const bx of bayXs) {
      const sg = new THREE.Group();
      sg.position.set(bx, 2.74, s * 1.11); // pivot at top of compartment opening
      shutG.add(sg);
      const panel = new THREE.Group(); sg.add(panel);
      for (let i = 0; i < 9; i++) {
        B(panel, 1.04, 0.14, 0.05, i % 2 ? M.alu : M.aluD, 0, -0.09 - i * 0.155, 0);
      }
      B(panel, 0.88, 0.06, 0.09, M.orange, 0, -1.42, s * 0.03); // bottom pull handle
      B(panel, 1.10, 1.48, 0.22, M.pick, 0, -0.74, s * 0.05);
      shutters.push(panel);
    }
  }

  // 7. Slide-Out Tool Trays (pullOutTrays)
  const trayG = reg("pullOutTrays");
  const trays = [];
  for (const s of [-1, 1]) {
    // Front bay tray: circular rescue saw & cribbing blocks
    const t1 = new THREE.Group(); trayG.add(t1);
    B(t1, 0.96, 0.08, 0.78, M.steel, 0.46, 1.38, s * 0.78);
    for (const dx of [-0.46, 0.46]) B(t1, 0.05, 0.10, 0.84, M.chrome, 0.46 + dx, 1.38, s * 0.78); // slide rails
    // Rescue saw on tray
    B(t1, 0.36, 0.24, 0.26, M.orange, 0.26, 1.54, s * 0.82);
    C(t1, 0.18, 0.18, 0.04, M.alu, 0.56, 1.56, s * 0.82, Math.PI / 2);
    // Yellow cribbing step chocks
    for (let k = 0; k < 3; k++) B(t1, 0.26 - k * 0.05, 0.09, 0.28, M.yellow, 0.66, 1.46 + k * 0.09, s * 0.72);
    // Recessed lower drawer front & handle visible below shutter so tray is always clickable
    B(t1, 0.94, 0.16, 0.08, M.aluD, 0.46, 1.16, s * 1.15);
    B(t1, 0.42, 0.04, 0.06, M.orange, 0.46, 1.16, s * 1.21);
    B(t1, 1.06, 0.46, 0.34, M.pick, 0.46, 1.18, s * 1.22);
    B(t1, 1.04, 0.58, 0.92, M.pick, 0.46, 1.58, s * 0.78);
    trays.push({ g: t1, s });

    // Rear bay tray: lifting air bags & rope rescue packs
    const t2 = new THREE.Group(); trayG.add(t2);
    B(t2, 0.96, 0.08, 0.78, M.steel, -2.02, 1.38, s * 0.78);
    B(t2, 0.44, 0.10, 0.44, M.black, -2.18, 1.47, s * 0.78);
    B(t2, 0.44, 0.10, 0.44, M.yellow, -2.18, 1.58, s * 0.78);
    C(t2, 0.16, 0.16, 0.36, M.blue, -1.78, 1.60, s * 0.78);
    B(t2, 1.04, 0.58, 0.92, M.pick, -2.02, 1.58, s * 0.78);
    trays.push({ g: t2, s });
  }

  // 8. Hydraulic Power Unit & Hose Reel (powerUnit)
  const pwrG = reg("powerUnit");
  // Mounted in middle bay (x = -0.78) on both sides
  const pwrSlide = new THREE.Group(); pwrG.add(pwrSlide);
  B(pwrSlide, 0.94, 0.08, 0.76, M.frame, -0.78, 1.38, 0.76);
  // Hydraulic pump + yellow engine shroud + reservoir
  B(pwrSlide, 0.42, 0.42, 0.42, M.blue, -1.00, 1.63, 0.76);
  B(pwrSlide, 0.32, 0.34, 0.34, M.dark, -1.00, 1.98, 0.76);
  C(pwrSlide, 0.07, 0.07, 0.10, M.white, -0.82, 1.92, 0.96, Math.PI / 2); // pressure gauge
  // Twin hydraulic hose reel
  const reelDrum = new THREE.Group(); reelDrum.position.set(-0.54, 1.78, 0.80); pwrSlide.add(reelDrum);
  C(reelDrum, 0.24, 0.24, 0.22, M.orange, 0, 0, 0, 0, Math.PI / 2);
  C(reelDrum, 0.28, 0.28, 0.03, M.alu, -0.12, 0, 0, 0, Math.PI / 2);
  C(reelDrum, 0.28, 0.28, 0.03, M.alu, 0.12, 0, 0, 0, Math.PI / 2);
  // Also visible on -Z side (secondary generator/pump manifold)
  B(pwrG, 0.88, 0.62, 0.56, M.blue, -0.78, 1.72, -0.78);
  C(pwrG, 0.22, 0.22, 0.24, M.orange, -0.56, 2.22, -0.78, 0, Math.PI / 2);
  B(pwrSlide, 1.06, 0.88, 0.98, M.pick, -0.78, 1.78, 0.78);

  // 9. Hydraulic Spreader & Cutter — Jaws of Life (rescueTools)
  const toolG = reg("rescueTools");
  const spreaderBase = new THREE.Group();
  spreaderBase.position.set(-0.78, 2.26, 0.59);
  toolG.add(spreaderBase);
  // Central hydraulic cylinder body + D-handle
  C(spreaderBase, 0.11, 0.11, 0.48, M.orange, 0, 0, 0.10, Math.PI / 2);
  B(spreaderBase, 0.34, 0.06, 0.28, M.black, 0, 0.14, 0.02); // D-handle top
  B(spreaderBase, 0.06, 0.20, 0.06, M.black, -0.14, 0.05, 0.02);
  B(spreaderBase, 0.06, 0.20, 0.06, M.black, 0.14, 0.05, 0.02);
  // Twin articulated jaws
  const jawL = new THREE.Group(); jawL.position.set(-0.06, 0, 0.32); spreaderBase.add(jawL);
  B(jawL, 0.07, 0.12, 0.40, M.chrome, -0.02, 0, 0.18);
  B(jawL, 0.06, 0.09, 0.14, M.yellow, -0.02, 0, 0.40); // serrated tip
  const jawR = new THREE.Group(); jawR.position.set(0.06, 0, 0.32); spreaderBase.add(jawR);
  B(jawR, 0.07, 0.12, 0.40, M.chrome, 0.02, 0, 0.18);
  B(jawR, 0.06, 0.09, 0.14, M.yellow, 0.02, 0, 0.40);
  // Companion hydraulic cutter on shelf beside spreader
  C(spreaderBase, 0.09, 0.09, 0.38, M.blue, -0.34, -0.06, 0.02, Math.PI / 2);
  B(spreaderBase, 0.16, 0.08, 0.22, M.chrome, -0.34, -0.06, 0.26);
  // Flexible hydraulic hose connecting reel to spreader
  const toolHose = C(toolG, 0.03, 0.03, 1, M.orange, -0.66, 2.0, 0.85);
  B(spreaderBase, 0.86, 0.62, 0.96, M.pick, -0.10, 0.04, 0.22);

  // 10. Telescoping Floodlight Mast (lightTower)
  const mastG = reg("lightTower");
  // Pedestal base on forward roof of equipment body
  B(mastG, 0.56, 0.16, 0.56, M.frame, 0.66, 3.12, 0);
  C(mastG, 0.14, 0.16, 0.68, M.aluD, 0.66, 3.50, 0); // outer tube
  const mastS1 = new THREE.Group(); mastG.add(mastS1);
  C(mastS1, 0.105, 0.105, 0.96, M.alu, 0.66, 3.55, 0); // stage 1
  const mastS2 = new THREE.Group(); mastS1.add(mastS2);
  C(mastS2, 0.075, 0.075, 0.96, M.chrome, 0.66, 3.60, 0); // stage 2
  const floodHead = new THREE.Group(); floodHead.position.set(0.66, 4.12, 0); mastS2.add(floodHead);
  B(floodHead, 0.24, 0.12, 0.96, M.dark, 0, 0, 0); // crossbar
  const floodLenses = [];
  for (const dz of [-0.34, -0.12, 0.12, 0.34]) {
    B(floodHead, 0.18, 0.26, 0.18, M.frame, 0.04, 0.12, dz);
    const fl = B(floodHead, 0.04, 0.22, 0.15, M.floodOff, 0.14, 0.12, dz);
    floodLenses.push(fl);
  }
  // Light cone (visible when mast raised)
  const beamGeo = new THREE.ConeGeometry(1.15, 2.8, 16, 1, true);
  const beamMesh = new THREE.Mesh(beamGeo, M.beam);
  beamMesh.rotation.z = Math.PI / 2 - 0.38;
  beamMesh.position.set(1.35, -0.45, 0);
  floodHead.add(beamMesh);
  B(mastG, 0.72, 1.35, 1.15, M.pick, 0.66, 3.65, 0);

  // 11. Rear Knuckle-Boom Rescue Crane (rescueCrane)
  const crG = reg("rescueCrane");
  // Mounted on rear subframe behind equipment body (x = -3.12)
  B(crG, 0.62, 0.22, 1.24, M.frame, -3.12, 1.10, 0);
  C(crG, 0.28, 0.32, 0.42, M.dark, -3.12, 1.38, 0); // slew base
  const crSlew = new THREE.Group(); crSlew.position.set(-3.12, 1.60, 0); crG.add(crSlew);
  B(crSlew, 0.36, 0.88, 0.40, M.orange, 0, 0.44, 0); // turret column
  const crMain = new THREE.Group(); crMain.position.set(0, 0.82, 0); crSlew.add(crMain);
  B(crMain, 0.22, 1.38, 0.26, M.orange, 0, 0.66, 0); // main boom
  const crJib = new THREE.Group(); crJib.position.set(0, 1.30, 0); crMain.add(crJib);
  B(crJib, 1.28, 0.18, 0.20, M.yellow, -0.60, 0, 0); // knuckle jib
  const crExt = new THREE.Group(); crJib.add(crExt);
  B(crExt, 0.86, 0.13, 0.15, M.alu, -1.05, 0, 0); // telescoping jib extension
  const crHook = new THREE.Group(); crHook.position.set(-1.46, -0.10, 0); crExt.add(crHook);
  C(crHook, 0.03, 0.03, 0.42, M.steel, 0, -0.20, 0);
  B(crHook, 0.16, 0.20, 0.12, M.yellow, 0, -0.44, 0);
  B(crHook, 0.10, 0.14, 0.08, M.orange, 0, -0.58, 0);
  // Main boom hydraulic cylinder
  const crCyl = mkCyl(crSlew, 0.075, 0.048, M.dark, M.chrome);
  B(crG, 1.15, 2.10, 1.25, M.pick, -3.18, 2.15, 0);

  // 12. Roof Ladder & Salvage Rack (ladderRack)
  const ladG = reg("ladderRack");
  // Mounted along -Z side of equipment body roof (x = -0.82, y = 3.16, z = -0.74)
  for (const bx of [-2.25, -0.82, 0.55]) B(ladG, 0.12, 0.18, 0.58, M.frame, bx, 3.14, -0.74);
  for (const dz of [-0.22, 0.22]) B(ladG, 3.65, 0.11, 0.06, M.alu, -0.82, 3.26, -0.74 + dz); // ladder side rails
  for (let i = 0; i < 11; i++) B(ladG, 0.04, 0.04, 0.44, M.chrome, -2.42 + i * 0.32, 3.26, -0.74); // rungs
  // Pike pole & pry bar beside ladder
  C(ladG, 0.03, 0.03, 3.20, M.yellow, -0.85, 3.20, -0.24, 0, Math.PI / 2);
  B(ladG, 3.80, 0.52, 0.88, M.pick, -0.82, 3.26, -0.68);

  // Register meshes to parts
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  // 3D Step Labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · ARRIVE & FLASH WARNING LIGHTS", "#dc2626", 0, 0.96, 0, 0.26),
    mkLabel40(lbL, "2 · OUTRIGGERS BRACE & LIGHT TOWER RISES", "#0284c7", 0, 0.96, 0, 0.26),
    mkLabel40(lbL, "3 · SHUTTERS ROLL UP & TRAYS SLIDE OUT", "#16a34a", 0, 0.96, 0, 0.26),
    mkLabel40(lbL, "4 · HYDRAULIC SPREADER OPENS JAMMED METAL", "#ea580c", 0, 0.96, 0, 0.26),
    mkLabel40(lbL, "5 · FRONT WINCH & REAR CRANE LIFT DEBRIS", "#0ea5e9", 0, 0.96, 0, 0.26),
    mkLabel40(lbL, "6 · STOW GEAR, MAST & OUTRIGGERS", "#475569", 0, 0.96, 0, 0.26),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeRescueTruckHud();

  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.50, 0], 0.90, [0.56, 0.36, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.32, 0], 0.62, [0.56, 0.36, 1.0]]);

  return {
    K, deskLift: 0.12, deskZoom: 1.24, mobZoom: 1.15, stepBox: 1.9, closeup: "rescueTools", closeDir: [0.35, 0.28, 1.0], steps: RESCUE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassisCab: [0.35, -0.18, 0.15], lightBar: [0.28, 0.50, 0], frontWinch: [0.55, -0.10, 0],
      outriggers: [-0.30, -0.35, 0.35], equipmentBody: [-0.08, 0.15, 0], rollShutters: [-0.05, 0.25, 0.52],
      pullOutTrays: [0.05, -0.10, 0.55], powerUnit: [-0.08, -0.15, -0.45], rescueTools: [-0.05, 0.12, 0.62],
      lightTower: [0.15, 0.65, 0.10], rescueCrane: [-0.55, 0.30, 0], ladderRack: [-0.15, 0.55, -0.42],
    },
    animate(t) {
      const p = ((t % RESCUE_T) + RESCUE_T) % RESCUE_T;
      const S = rescueState(p);
      // 1. Flashing emergency light bar & beacons
      flashLamps.forEach((lm, i) => {
        const on = S.lights > 0.15 && Math.sin(S.tc * 14 + i * 1.4) > 0;
        lm.material.emissiveIntensity = on ? 1.6 : 0.25;
      });
      // 2. Hydraulic outriggers extend out & down
      for (const ob of outBeams) {
        ob.slide.position.z = ob.s * 0.56 * S.out;
        ob.jack.position.y = -0.18 * S.out;
      }
      // 3. Telescoping floodlight mast rises & lights up
      mastS1.position.y = 0.72 * S.mast;
      mastS2.position.y = 0.76 * S.mast;
      floodHead.rotation.y = 0.25 * Math.sin(S.tc * 0.7) * S.mast;
      const lit = S.mast > 0.60;
      floodLenses.forEach((fl) => { fl.material = lit ? M.floodOn : M.floodOff; });
      beamMesh.visible = lit;
      // 4. Roll-up shutters roll upward
      shutters.forEach((sh) => { sh.scale.y = Math.max(0.12, 1 - 0.88 * S.shutter); });
      // 5. Pull-out tool trays slide outward
      for (const tr of trays) tr.g.position.z = tr.s * 0.62 * S.tray;
      // 6. Power unit + hydraulic spreader slide out & jaws open/close
      pwrSlide.position.z = 0.38 * S.tray;
      reelDrum.rotation.x = S.tool * 4.0;
      spreaderBase.position.z = 0.59 + 0.95 * S.tool;
      spreaderBase.position.y = 2.26 - 0.14 * S.tool;
      const jawAng = 0.08 + 0.42 * S.jaw;
      jawL.rotation.y = -jawAng;
      jawR.rotation.y = jawAng;
      // Hose from reel to spreader
      const hA = new THREE.Vector3(-0.54, 1.78, 0.80 + 0.38 * S.tray);
      const hB = new THREE.Vector3(-0.78, 2.26 - 0.14 * S.tool, spreaderBase.position.z);
      const hv = hB.clone().sub(hA); const hL = Math.max(0.05, hv.length());
      toolHose.scale.set(1, hL, 1); toolHose.position.copy(hA).addScaledVector(hv, 0.5);
      toolHose.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hv.normalize());
      // 7. Rear knuckle-boom crane unfolds & slews
      crSlew.rotation.y = 0.32 * S.crane;
      crMain.rotation.z = -0.25 + 0.65 * S.crane;
      crJib.rotation.z = -2.35 * (1 - S.crane) - 0.35 * S.crane;
      crExt.position.x = -0.52 * S.crane;
      // Keep hook vertical
      crHook.rotation.z = -(crMain.rotation.z + crJib.rotation.z);
      const cmA = new THREE.Vector3(-0.14, 0.32, 0);
      const ca = crMain.rotation.z;
      const cmB = new THREE.Vector3(-0.62 * Math.sin(ca), 0.82 + 0.62 * Math.cos(ca), 0);
      crCyl.place(cmA, cmB);
      // 8. Front winch pays out cable & spins drum
      winDrum.rotation.z = S.winch * 8.0;
      const wLen = 0.12 + 1.05 * S.winch;
      winRope.scale.set(1, wLen, 1);
      winRope.position.set(3.94 + wLen * 0.5, 0.96, 0);
      winHook.position.set(3.94 + wLen + 0.06, 0.96, 0);

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 42, !!document.getElementById("step-cap") && !document.getElementById("step-cap").hidden);
      hud.draw(p);
    },
  };
}

// ── v99: Airport Fire Truck / ARFF Crash Tender (機場專用消防車 — airportFireTruck) ──
export function buildAirportFireTruck() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.118;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    lime:     new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.30, metalness: 0.22 }),
    limeD:    new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.38, metalness: 0.22 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.28 }),
    redD:     new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.42, metalness: 0.28 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.30 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.20, transparent: true, opacity: 0.85 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.35 }),
    water:    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, metalness: 0.10, transparent: true, opacity: 0.78 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34, metalness: 0.15 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.74 }),
    aluD:     new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.42, metalness: 0.65 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.38, metalness: 0.76 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    brass:    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.82 }),
    frame:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.50 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 }),
    black:    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.80, metalness: 0.10 }),
    rubber:   new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92, metalness: 0.02 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.10, metalness: 0.18, transparent: true, opacity: 0.44 }),
    road:     new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.96, metalness: 0.02 }),
    lampR:    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.9, roughness: 0.2 }),
    lampB:    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.9, roughness: 0.2 }),
    lampA:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.8, roughness: 0.2 }),
    head:     new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.3, roughness: 0.15 }),
    mixGlow:  new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.2, roughness: 0.2, transparent: true, opacity: 0.82 }),
    foam:     new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide }),
    mist:     new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const partGroups = new Map();
  const reg = (id, parent = RG) => {
    const g = new THREE.Group(); parent.add(g);
    partGroups.set(g, id);
    if (!K.parts[id]) { K.parts[id] = { obj: g, meshes: [] }; g.userData.part = id; g.userData.partId = id; }
    return g;
  };
  const B = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, r1, r2, h, m, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 18), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; };
  const mkCyl = (parent, rB, rR, mB, mR) => {
    const g = new THREE.Group(); parent.add(g);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(rB, rB, 1, 14), mB); bar.position.y = 0.5; g.add(bar);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(rR, rR, 1, 12), mR); rod.position.y = 0.5; g.add(rod);
    const up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
    return {
      place(a, b) {
        tmp.subVectors(b, a); const L = Math.max(0.05, tmp.length());
        g.position.copy(a); g.quaternion.setFromUnitVectors(up, tmp.normalize());
        const bLen = Math.min(L * 0.58, 0.95);
        bar.scale.set(1, bLen, 1); bar.position.y = bLen * 0.5;
        rod.scale.set(1, Math.max(0.05, L - bLen * 0.4), 1); rod.position.y = bLen * 0.4 + Math.max(0.05, L - bLen * 0.4) * 0.5;
      }
    };
  };

  // Runway tarmac strip (non-part context)
  const road = B(RG, 14.0, 0.05, 5.2, M.road, 0.5, -0.025, 0); road.receiveShadow = true;
  for (let i = -5; i <= 5; i += 2.2) B(RG, 1.1, 0.008, 0.14, M.white, i + 0.5, 0.004, 0);

  // 1. 6x6 AWD Chassis & Independent Suspension (chassisDrivetrain)
  const chG = reg("chassisDrivetrain");
  // Heavy C-channel frame rails & crossmembers
  for (const s of [-1, 1]) B(chG, 8.90, 0.28, 0.16, M.frame, -0.10, 0.88, s * 0.58);
  for (const cx of [-4.35, -3.25, -1.65, 0.15, 1.75, 2.65, 4.15]) B(chG, 0.18, 0.22, 1.24, M.frame, cx, 0.88, 0);
  // Transfer case & driveshafts
  B(chG, 0.72, 0.42, 0.62, M.dark, 0.15, 0.72, 0);
  C(chG, 0.065, 0.065, 2.40, M.steel, 1.40, 0.68, 0, 0, Math.PI / 2);
  C(chG, 0.065, 0.065, 3.40, M.steel, -1.55, 0.68, 0, 0, Math.PI / 2);
  // 3 heavy live axles + 6 oversized ARFF off-road flotation wheels + independent coil-over struts
  const wheels = [];
  for (const ax of [2.65, -1.65, -3.25]) {
    C(chG, 0.11, 0.11, 2.20, M.dark, ax, 0.66, 0, Math.PI / 2, 0); // axle tube
    C(chG, 0.22, 0.22, 0.36, M.frame, ax, 0.66, 0, 0, Math.PI / 2); // differential housing
    for (const s of [-1, 1]) {
      // Independent suspension A-arm & coil-over shock strut
      B(chG, 0.22, 0.08, 0.55, M.steel, ax, 0.62, s * 0.82);
      C(chG, 0.09, 0.09, 0.46, M.orange, ax, 0.88, s * 0.88);
      C(chG, 0.05, 0.05, 0.52, M.chrome, ax, 0.88, s * 0.88);
      // Wheel assembly
      const wg = new THREE.Group(); wg.position.set(ax, 0.66, s * 1.18); chG.add(wg);
      C(wg, 0.66, 0.66, 0.48, M.rubber, 0, 0, 0, Math.PI / 2, 0);
      // Deep off-road tread lugs
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU;
        const lug = B(wg, 0.14, 0.06, 0.46, M.black, Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0);
        lug.rotation.z = a + Math.PI / 2;
      }
      C(wg, 0.36, 0.36, 0.50, M.alu, 0, 0, 0, Math.PI / 2, 0); // rim
      C(wg, 0.16, 0.16, 0.54, M.red, 0, 0, 0, Math.PI / 2, 0); // planetary hub
      wheels.push(wg);
    }
  }
  // Wheel arch fenders
  for (const s of [-1, 1]) {
    B(chG, 1.55, 0.10, 0.52, M.dark, 2.65, 1.42, s * 1.22);
    B(chG, 3.20, 0.10, 0.52, M.dark, -2.45, 1.42, s * 1.22);
  }
  // Chassis pick proxies along lower wheel/axle zones
  B(chG, 1.45, 1.32, 2.85, M.pick, 2.65, 0.68, 0);
  B(chG, 3.10, 1.32, 2.85, M.pick, -2.45, 0.68, 0);

  // 2. Low-Slung Panoramic Cab (panoramicCab)
  const cabG = reg("panoramicCab");
  // Main lower cab shell + sloped aerodynamic nose
  B(cabG, 2.40, 0.96, 2.68, M.lime, 3.10, 1.52, 0);
  B(cabG, 0.58, 0.62, 2.58, M.lime, 4.38, 1.34, 0); // aerodynamic nose
  // Reflective red & white high-vis airport stripe along cab sides
  for (const s of [-1, 1]) {
    B(cabG, 2.42, 0.16, 0.03, M.red, 3.10, 1.56, s * 1.35);
    B(cabG, 2.42, 0.09, 0.03, M.white, 3.10, 1.38, s * 1.35);
  }
  // Heavy front bumper + quad LED headlights + tow eyes
  B(cabG, 0.42, 0.44, 2.74, M.dark, 4.62, 1.06, 0);
  for (const s of [-1, 1]) {
    B(cabG, 0.06, 0.18, 0.36, M.head, 4.84, 1.12, s * 0.96);
    B(cabG, 0.16, 0.12, 0.10, M.red, 4.85, 0.94, s * 0.55); // tow eyes
  }
  // Roof cap & structural A/B pillars framing wrap-around panoramic windshield
  B(cabG, 2.10, 0.18, 2.66, M.lime, 2.95, 2.98, 0);
  B(cabG, 0.34, 0.96, 2.66, M.lime, 2.02, 2.48, 0); // rear cab bulkhead
  for (const s of [-1, 1]) {
    const aPil = B(cabG, 0.14, 1.12, 0.14, M.dark, 4.18, 2.42, s * 1.24);
    aPil.rotation.z = 0.28;
    B(cabG, 0.14, 1.02, 0.14, M.dark, 3.05, 2.46, s * 1.28); // B-pillar
    // Side mirrors & grab rails
    B(cabG, 0.12, 0.38, 0.10, M.black, 3.92, 2.38, s * 1.50);
    B(cabG, 0.04, 0.04, 0.26, M.steel, 3.92, 2.50, s * 1.38);
    C(cabG, 0.025, 0.025, 0.72, M.chrome, 2.38, 1.88, s * 1.38);
    // Side panoramic glass
    B(cabG, 1.85, 0.88, 0.04, M.glass, 3.18, 2.46, s * 1.31);
  }
  // Sloped wrap-around panoramic front windshield + twin wipers
  const ws = B(cabG, 0.06, 1.06, 2.44, M.glass, 4.24, 2.44, 0);
  ws.rotation.z = 0.28;
  for (const wz of [-0.48, 0.48]) {
    const wp = B(cabG, 0.03, 0.56, 0.03, M.black, 4.30, 2.24, wz);
    wp.rotation.z = 0.28;
  }
  // Interior central driver cockpit seat + dashboard + twin joysticks
  B(cabG, 0.65, 0.45, 2.20, M.dark, 3.85, 1.98, 0);
  B(cabG, 0.48, 0.78, 0.54, M.black, 3.18, 2.24, 0); // central seat
  for (const jz of [-0.32, 0.32]) C(cabG, 0.03, 0.03, 0.26, M.red, 3.60, 2.28, jz, 0, -0.2);
  // Roof emergency LED light bar
  B(cabG, 0.32, 0.14, 1.95, M.dark, 3.68, 3.14, 0);
  const flashLamps = [];
  for (let i = 0; i < 6; i++) {
    const m = (i % 3 === 0 ? M.lampR : i % 3 === 1 ? M.lampB : M.lampA).clone();
    const lm = B(cabG, 0.26, 0.15, 0.26, m, 3.68, 3.15, -0.78 + i * 0.31);
    flashLamps.push(lm);
  }
  B(cabG, 2.65, 2.15, 2.75, M.pick, 3.25, 2.12, 0);

  // 3. Rear Turbo-Diesel Engine & Cooling Pack (rearEngine)
  const engG = reg("rearEngine");
  B(engG, 2.28, 1.96, 2.64, M.lime, -3.50, 2.04, 0);
  // Reflective red/white rear & side safety chevron stripes
  for (const s of [-1, 1]) {
    B(engG, 2.28, 0.16, 0.03, M.red, -3.50, 1.56, s * 1.33);
    B(engG, 2.28, 0.09, 0.03, M.white, -3.50, 1.38, s * 1.33);
    // Dark recessed radiator louver housing
    B(engG, 1.55, 0.96, 0.08, M.dark, -3.52, 2.32, s * 1.31);
    for (let k = 0; k < 5; k++) B(engG, 1.48, 0.04, 0.09, M.aluD, -3.52, 1.96 + k * 0.18, s * 1.33);
  }
  // Twin visible cooling fans behind side louvers
  const fans = [];
  for (const s of [-1, 1]) {
    const fg = new THREE.Group(); fg.position.set(-3.52, 2.32, s * 1.24); engG.add(fg);
    C(fg, 0.36, 0.36, 0.06, M.steel, 0, 0, 0, Math.PI / 2, 0);
    for (let k = 0; k < 4; k++) {
      const bl = B(fg, 0.62, 0.10, 0.04, M.orange, 0, 0, 0);
      bl.rotation.z = (k * Math.PI) / 4;
    }
    fans.push(fg);
  }
  // Top engine deck turbocharger, intercooler & vertical stainless exhaust stack
  B(engG, 1.75, 0.16, 2.20, M.dark, -3.50, 3.06, 0);
  C(engG, 0.22, 0.22, 0.85, M.redD, -3.45, 3.16, 0.25, 0, Math.PI / 2); // turbo housing
  C(engG, 0.10, 0.10, 1.35, M.chrome, -3.45, 3.20, -0.35, 0, Math.PI / 2); // intercooler pipe
  C(engG, 0.12, 0.14, 0.92, M.chrome, -2.58, 3.45, -0.98); // vertical exhaust stack
  C(engG, 0.17, 0.17, 0.56, M.aluD, -2.58, 3.34, -0.98); // perforated heat shield
  // Rear tail lights
  for (const s of [-1, 1]) {
    const tl = B(engG, 0.06, 0.22, 0.34, M.lampR.clone(), -4.66, 1.48, s * 1.05);
    flashLamps.push(tl);
  }
  B(engG, 2.38, 2.25, 2.75, M.pick, -3.50, 2.15, 0);

  // 4. Main Polypropylene Water Tank with Internal Baffles (waterTank)
  const wtG = reg("waterTank");
  // Outer structural tank frame & roof skin
  B(wtG, 2.40, 0.18, 2.66, M.lime, -0.35, 2.98, 0);
  B(wtG, 2.40, 0.16, 2.62, M.frame, -0.35, 1.54, 0);
  for (const x of [-1.50, 0.80]) B(wtG, 0.14, 1.42, 2.62, M.lime, x, 2.26, 0);
  // Translucent inspection windows on both sides
  for (const s of [-1, 1]) B(wtG, 2.18, 1.24, 0.05, M.glass, -0.35, 2.26, s * 1.28);
  // Animated blue water fill volume
  const waterFill = new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.18, 2.38), M.water);
  waterFill.position.set(-0.35, 2.22, 0); wtG.add(waterFill);
  // 3 internal anti-slosh baffle plates visible through cutaway
  for (const bx of [-0.92, -0.35, 0.22]) B(wtG, 0.06, 1.14, 2.44, M.alu, bx, 2.24, 0);
  // Top stainless manway fill hatch
  C(wtG, 0.34, 0.36, 0.14, M.alu, -0.35, 3.12, -0.55);
  B(wtG, 2.42, 1.55, 2.72, M.pick, -0.35, 2.26, 0);

  // 5. AFFF Foam Concentrate Tank (foamTank)
  const ftG = reg("foamTank");
  B(ftG, 0.78, 0.18, 2.66, M.lime, -1.96, 2.98, 0);
  B(ftG, 0.78, 0.16, 2.62, M.frame, -1.96, 1.54, 0);
  for (const x of [-2.32, -1.60]) B(ftG, 0.10, 1.42, 2.62, M.limeD, x, 2.26, 0);
  for (const s of [-1, 1]) B(ftG, 0.64, 1.24, 0.05, M.glass, -1.96, 2.26, s * 1.28);
  const foamFill = new THREE.Mesh(new THREE.BoxGeometry(0.60, 1.18, 2.38), M.amber);
  foamFill.position.set(-1.96, 2.22, 0); ftG.add(foamFill);
  C(ftG, 0.20, 0.22, 0.16, M.amber, -1.96, 3.12, -0.55); // yellow foam fill dome
  // Stainless suction feed line dropping toward proportioner
  C(ftG, 0.055, 0.055, 0.52, M.chrome, -1.96, 1.32, 0.92);
  B(ftG, 0.84, 1.55, 2.72, M.pick, -1.96, 2.26, 0);

  // 6. Centrifugal Fire Pump & Discharge Manifold (firePump)
  const pmG = reg("firePump");
  // Pump bay housing & frame mount between cab and water tank
  B(pmG, 0.96, 1.88, 2.58, M.dark, 1.36, 2.02, 0);
  B(pmG, 0.98, 0.18, 2.66, M.lime, 1.36, 2.98, 0);
  // Heavy red centrifugal volute casing on +Z pump bay
  C(pmG, 0.36, 0.36, 0.42, M.red, 1.36, 1.38, 1.06, Math.PI / 2, 0);
  C(pmG, 0.28, 0.28, 0.06, M.glass, 1.36, 1.38, 1.29, Math.PI / 2, 0); // cutaway window
  // Spinning bronze centrifugal impeller
  const impeller = new THREE.Group(); impeller.position.set(1.36, 1.38, 1.22); pmG.add(impeller);
  C(impeller, 0.09, 0.09, 0.12, M.brass, 0, 0, 0, Math.PI / 2, 0);
  for (let k = 0; k < 6; k++) {
    const van = B(impeller, 0.22, 0.05, 0.08, M.brass, 0, 0, 0);
    van.rotation.z = (k * Math.PI) / 3;
  }
  // Pressure gauge cluster & stainless discharge risers
  B(pmG, 0.72, 0.56, 0.10, M.alu, 1.36, 2.18, 1.29);
  for (const gx of [1.14, 1.36, 1.58]) C(pmG, 0.08, 0.08, 0.06, M.white, gx, 2.26, 1.35, Math.PI / 2, 0);
  C(pmG, 0.075, 0.075, 1.58, M.chrome, 1.36, 2.22, -0.45); // riser to roof turret
  C(pmG, 0.065, 0.065, 0.85, M.chrome, 1.15, 1.55, 0.82, 0, Math.PI / 2); // suction inlet
  B(pmG, 1.02, 2.00, 2.75, M.pick, 1.36, 1.98, 0);

  // 7. Around-the-Pump Foam Proportioner (foamProportioner)
  const prG = reg("foamProportioner");
  // Mounted prominently in the open lower service bay right behind the fire pump (+Z side)
  B(prG, 1.04, 0.54, 0.56, M.dark, 0.28, 1.18, 1.06);
  B(prG, 0.42, 0.34, 0.32, M.orange, 0.46, 1.20, 1.26); // electronic metering valve block
  C(prG, 0.11, 0.11, 0.44, M.blue, 0.02, 1.20, 1.26, 0, Math.PI / 2); // venturi mixing body
  const mixTube = C(prG, 0.085, 0.085, 0.38, M.mixGlow, 0.02, 1.36, 1.28, 0, Math.PI / 2); // glowing flow tube
  // Stainless feed pipes linking foamTank -> proportioner -> firePump
  C(prG, 0.045, 0.045, 1.95, M.chrome, -0.95, 1.12, 1.08, 0, Math.PI / 2);
  C(prG, 0.055, 0.055, 0.65, M.chrome, 0.86, 1.24, 1.22, 0, Math.PI / 2);
  B(prG, 1.14, 0.64, 0.72, M.pick, 0.28, 1.20, 1.14);

  // 8. Roof Monitor / Main Foam Turret (roofTurret)
  const rtG = reg("roofTurret");
  // Geared slewing pedestal bolted to front body roof (-Z offset so clear of HRET boom)
  C(rtG, 0.26, 0.30, 0.18, M.frame, 2.25, 3.14, -0.45);
  const rtPan = new THREE.Group(); rtPan.position.set(2.25, 3.24, -0.45); rtG.add(rtPan);
  C(rtPan, 0.18, 0.22, 0.26, M.red, 0, 0.12, 0);
  B(rtPan, 0.18, 0.30, 0.36, M.redD, 0, 0.30, 0); // yoke
  const rtElev = new THREE.Group(); rtElev.position.set(0, 0.36, 0); rtPan.add(rtElev);
  C(rtElev, 0.11, 0.14, 1.10, M.red, 0.42, 0, 0, 0, Math.PI / 2); // main barrel
  C(rtElev, 0.15, 0.12, 0.36, M.chrome, 1.05, 0, 0, 0, Math.PI / 2); // air-aspirating foam nozzle shroud
  C(rtElev, 0.05, 0.05, 0.46, M.chrome, 0.24, -0.14, 0, 0, 1.1); // elevation actuator
  // Animated high-velocity roof foam jet stream (arched multi-segment stream)
  const roofJet = new THREE.Group(); rtElev.add(roofJet);
  for (let i = 0; i < 6; i++) {
    const seg = C(roofJet, 0.09 + i * 0.032, 0.07 + i * 0.028, 0.58, M.foam, 1.48 + i * 0.50, -i * i * 0.065, 0, 0, Math.PI / 2 - i * 0.09);
    seg.userData.idx = i;
  }
  roofJet.visible = false;
  B(rtG, 1.55, 0.85, 0.95, M.pick, 2.55, 3.55, -0.45);

  // 9. Front Bumper Turret (bumperTurret)
  const btG = reg("bumperTurret");
  B(btG, 0.42, 0.18, 0.56, M.frame, 4.86, 1.10, 0); // heavy bumper mount
  const btPan = new THREE.Group(); btPan.position.set(4.92, 1.24, 0); btG.add(btPan);
  C(btPan, 0.14, 0.16, 0.18, M.orange, 0, 0.08, 0);
  const btElev = new THREE.Group(); btElev.position.set(0, 0.20, 0); btPan.add(btElev);
  C(btElev, 0.075, 0.095, 0.62, M.red, 0.26, 0, 0, 0, Math.PI / 2);
  C(btElev, 0.10, 0.08, 0.22, M.chrome, 0.62, 0, 0, 0, Math.PI / 2);
  const bumperJet = new THREE.Group(); btElev.add(bumperJet);
  for (let i = 0; i < 4; i++) {
    C(bumperJet, 0.06 + i * 0.028, 0.045 + i * 0.024, 0.52, M.foam, 0.94 + i * 0.46, -i * 0.06, 0, 0, Math.PI / 2 - 0.12);
  }
  bumperJet.visible = false;
  B(btG, 1.05, 0.72, 0.85, M.pick, 5.05, 1.34, 0);

  // 10. High-Reach Extendable Turret & Piercing Lance (hretBoom)
  const hbG = reg("hretBoom");
  // Slewing turntable bolted to +Z roof structural cradle
  C(hbG, 0.34, 0.38, 0.22, M.frame, -1.45, 3.16, 0.56);
  // Roof rest cradle at front of tank roof so stowed boom is supported cleanly
  B(hbG, 0.22, 0.28, 0.38, M.frame, 1.25, 3.18, 0.56);
  const hbBase = new THREE.Group(); hbBase.position.set(-1.45, 3.30, 0.56); hbG.add(hbBase);
  B(hbBase, 0.46, 0.30, 0.42, M.orange, 0, 0.12, 0);
  // Lower articulated boom
  const hbLow = new THREE.Group(); hbLow.position.set(0.10, 0.22, 0); hbBase.add(hbLow);
  B(hbLow, 2.35, 0.22, 0.24, M.orange, 1.15, 0, 0);
  C(hbLow, 0.14, 0.14, 0.30, M.dark, 0, 0, 0, Math.PI / 2, 0);
  // Upper knuckle boom + telescoping inner extension
  const hbUp = new THREE.Group(); hbUp.position.set(2.30, 0, 0); hbLow.add(hbUp);
  C(hbUp, 0.13, 0.13, 0.30, M.dark, 0, 0, 0, Math.PI / 2, 0);
  B(hbUp, 1.65, 0.18, 0.20, M.red, 0.80, 0, 0);
  const hbTele = new THREE.Group(); hbTele.position.set(1.25, 0, 0); hbUp.add(hbTele);
  B(hbTele, 1.35, 0.13, 0.14, M.chrome, 0.55, 0, 0);
  // Wrist turret head + foam nozzle + hardened steel aircraft piercing lance
  const hbHead = new THREE.Group(); hbHead.position.set(1.25, 0, 0); hbTele.add(hbHead);
  B(hbHead, 0.28, 0.22, 0.24, M.dark, 0.08, 0, 0);
  C(hbHead, 0.055, 0.02, 0.72, M.chrome, 0.52, 0, 0, 0, -Math.PI / 2); // hardened steel piercing lance tip
  C(hbHead, 0.07, 0.055, 0.24, M.red, 0.28, -0.14, 0, 0, Math.PI / 2); // secondary foam nozzle
  const hretMist = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.45, 16, 1, true), M.mist);
  hretMist.rotation.z = Math.PI / 2; hretMist.position.set(1.52, 0, 0);
  hretMist.visible = false; hbHead.add(hretMist);
  // Hydraulic lift cylinder for lower boom
  const hbCyl1 = mkCyl(hbBase, 0.068, 0.044, M.dark, M.chrome);
  B(hbG, 4.10, 0.68, 0.76, M.pick, 0.45, 3.55, 0.56);

  // 11. Under-Truck Self-Protection Deluge Nozzles (underTruckNozzles)
  const utG = reg("underTruckNozzles");
  // Stainless supply manifolds along both lower frame rails
  for (const s of [-1, 1]) C(utG, 0.04, 0.04, 8.10, M.chrome, -0.15, 0.64, s * 0.96, 0, Math.PI / 2);
  const delugeCones = [];
  for (const nx of [3.85, -0.35, -4.10]) {
    for (const s of [-1, 1]) {
      C(utG, 0.045, 0.065, 0.14, M.brass, nx, 0.56, s * 0.98);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.48, 14, 1, true), M.mist);
      cone.position.set(nx, 0.29, s * 0.98);
      cone.visible = false; utG.add(cone);
      delugeCones.push(cone);
    }
  }
  // Clickable pick proxy at mid-chassis & front-under deluge bay (clearly below proportioner/body)
  B(utG, 2.35, 0.52, 2.45, M.pick, -0.35, 0.42, 0);
  B(utG, 1.05, 0.52, 2.45, M.pick, 3.85, 0.42, 0);

  // 12. Side Equipment Lockers, Roll-Up Shutters & Rear Ladder (equipmentLockers)
  const eqG = reg("equipmentLockers");
  const shutters = [];
  // Lower mid-body equipment bays (x = -1.55..-0.35 on +Z, and -1.55..+0.75 on -Z)
  for (const [bx, bw, s] of [[-0.95, 1.15, 1], [-0.45, 2.10, -1]]) {
    // Recessed dark locker interior + aluminum surround
    B(eqG, bw, 0.68, 0.42, M.dark, bx, 1.18, s * 1.12);
    B(eqG, bw + 0.08, 0.06, 0.08, M.aluD, bx, 1.53, s * 1.32);
    // Interior booster hose reel & brass nozzle (completely inside recess, never pokes through shutter!)
    C(eqG, 0.20, 0.20, 0.24, M.red, bx - 0.18, 1.18, s * 1.06, Math.PI / 2, 0);
    C(eqG, 0.04, 0.04, 0.28, M.brass, bx + 0.24, 1.16, s * 1.06, 0, Math.PI / 2);
    // Corrugated roll-up shutter door
    const sh = new THREE.Group(); sh.position.set(bx, 1.51, s * 1.33); eqG.add(sh);
    const shPanel = B(sh, bw - 0.04, 0.64, 0.04, M.alu, 0, -0.32, 0);
    B(sh, bw - 0.06, 0.06, 0.05, M.dark, 0, -0.62, 0); // bottom lift bar
    shutters.push({ g: sh, panel: shPanel });
  }
  // Rear vertical aluminum roof access ladder on rear face (x = -4.68, z = +0.76)
  for (const dz of [-0.22, 0.22]) B(eqG, 0.06, 2.15, 0.06, M.alu, -4.68, 2.04, 0.76 + dz);
  for (let i = 0; i < 6; i++) B(eqG, 0.04, 0.04, 0.44, M.chrome, -4.68, 1.16 + i * 0.34, 0.76);
  // Click proxies on +Z locker bay and rear ladder
  B(eqG, 1.25, 0.76, 0.62, M.pick, -0.95, 1.18, 1.22);
  B(eqG, 2.18, 0.76, 0.62, M.pick, -0.45, 1.18, -1.22);
  B(eqG, 0.35, 2.20, 0.72, M.pick, -4.68, 2.04, 0.76);

  // Register meshes to parts
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  // 3D Step Labels (placed at y = 0.94, cleanly above extended HRET peak ~0.64)
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · RUNWAY SCRAMBLE · 0–80 KM/H DASH", "#dc2626", 0, 0.94, 0, 0.26),
    mkLabel40(lbL, "2 · ENGAGE CENTRIFUGAL FIRE PUMP (12.5 BAR)", "#0284c7", 0, 0.94, 0, 0.26),
    mkLabel40(lbL, "3 · METER 3–6% AFFF FOAM CONCENTRATE", "#f59e0b", 0, 0.94, 0, 0.26),
    mkLabel40(lbL, "4 · ROOF & BUMPER TURRETS LAY FOAM BLANKET", "#16a34a", 0, 0.94, 0, 0.26),
    mkLabel40(lbL, "5 · HRET BOOM EXTENDS & PIERCES FUSELAGE", "#ea580c", 0, 0.94, 0, 0.26),
    mkLabel40(lbL, "6 · UNDER-TRUCK DELUGE & STOW", "#0ea5e9", 0, 0.94, 0, 0.26),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeAirportFireTruckHud();

  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.34, 0], 0.98, [0.58, 0.34, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.30, 0], 0.66, [0.58, 0.34, 1.0]]);

  return {
    K, deskLift: 0.10, deskZoom: 1.24, mobZoom: 1.16, stepBox: 1.9, closeup: "roofTurret", closeDir: [0.45, 0.32, 1.0], steps: ARFF_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassisDrivetrain: [0, -0.95, 0], panoramicCab: [1.55, 0.25, 0], rearEngine: [-1.55, 0.25, 0],
      waterTank: [0.10, 1.15, 0], foamTank: [-0.95, 1.25, 0], firePump: [0.65, -0.15, 1.35],
      foamProportioner: [0.15, -0.45, 1.75], roofTurret: [0.85, 1.85, -0.85], bumperTurret: [2.25, -0.15, 0],
      hretBoom: [-0.35, 2.05, 0.95], underTruckNozzles: [0.0, -1.65, 0.55], equipmentLockers: [-0.55, -0.45, -1.55],
    },
    animate(t) {
      const p = ((t % ARFF_T) + ARFF_T) % ARFF_T;
      const S = arffState(p);
      // 1. Flashing warning light bar & rear beacons
      flashLamps.forEach((lm, i) => {
        const on = Math.sin(S.tc * 15 + i * 1.3) > 0;
        lm.material.emissiveIntensity = on ? 1.65 : 0.25;
      });
      // 2. 6x6 wheel spin during runway scramble + cooling fans
      const wRot = S.dash > 0.01 ? -S.tc * 11 * S.dash : 0;
      for (const w of wheels) w.rotation.z = wRot;
      for (const f of fans) f.rotation.z = S.tc * (4 + S.dash * 14 + S.pump * 8);
      // 3. Centrifugal fire pump impeller & foam proportioner glow
      impeller.rotation.z = -S.tc * 18 * S.pump;
      mixTube.material.emissiveIntensity = 0.2 + S.prop * 1.4;
      // 4. Water & foam tank levels drop dynamically
      const wScale = Math.max(0.18, S.waterPct / 100);
      waterFill.scale.y = wScale;
      waterFill.position.y = 1.63 + 0.59 * wScale;
      const fScale = Math.max(0.20, S.foamPct / 100);
      foamFill.scale.y = fScale;
      foamFill.position.y = 1.63 + 0.59 * fScale;
      // 5. Roof & bumper turret pan/elevation & foam streams
      rtPan.rotation.y = S.turretPan;
      rtElev.rotation.z = 0.08 + S.turretSpray * 0.28;
      roofJet.visible = S.turretSpray > 0.05;
      roofJet.scale.set(0.5 + 0.5 * S.turretSpray, 1, 1);
      btPan.rotation.y = -S.turretPan * 0.85;
      btElev.rotation.z = -0.04 + S.turretSpray * 0.14;
      bumperJet.visible = S.turretSpray > 0.05;
      bumperJet.scale.set(0.5 + 0.5 * S.turretSpray, 1, 1);
      // 6. HRET articulated boom & telescoping piercing lance
      const lowAng = 0.02 + S.hret * 0.68;
      hbLow.rotation.z = lowAng;
      hbUp.rotation.z = -S.hret * 0.72;
      hbTele.position.x = 1.05 + S.hret * 0.95;
      hbHead.rotation.z = -lowAng + S.hret * 0.72 - S.hret * 0.16;
      hretMist.visible = S.hretSpray > 0.05;
      hretMist.scale.setScalar(0.65 + 0.45 * S.hretSpray);
      // Hydraulic lift cylinder connects turntable base to lower boom
      const pA = new THREE.Vector3(0.42, 0.06, 0);
      const pB = new THREE.Vector3(0.10 + Math.cos(lowAng) * 1.12, 0.22 + Math.sin(lowAng) * 1.12, 0);
      hbCyl1.place(pA, pB);
      // 7. Under-truck self-protection deluge mist cones
      for (const c of delugeCones) {
        c.visible = S.deluge > 0.05;
        c.scale.set(0.75 + 0.35 * S.deluge, 0.6 + 0.4 * S.deluge, 0.75 + 0.35 * S.deluge);
      }
      // 8. Side locker roll-up shutters retract smoothly upward (never exposing protruding parts when closed)
      for (const sh of shutters) {
        sh.g.scale.y = Math.max(0.12, 1 - S.shutter * 0.88);
      }
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 42);
      hud.draw(p);
    },
  };
}
// ── v100: Smoke Exhaust Truck (排煙車 — smokeExhaustTruck) ──
export function buildSmokeExhaustTruck() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.118;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    red:      new THREE.MeshStandardMaterial({ color: 0xd21f1f, roughness: 0.32, metalness: 0.28 }),
    redD:     new THREE.MeshStandardMaterial({ color: 0x8f1414, roughness: 0.42, metalness: 0.28 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.40, metalness: 0.20 }),
    yellow:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.15 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.35 }),
    water:    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, metalness: 0.10, transparent: true, opacity: 0.78 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34, metalness: 0.15 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.74 }),
    aluD:     new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.42, metalness: 0.65 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.38, metalness: 0.76 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    brass:    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.82 }),
    frame:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.50 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 }),
    black:    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.80, metalness: 0.10 }),
    rubber:   new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92, metalness: 0.02 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.10, metalness: 0.18, transparent: true, opacity: 0.44 }),
    road:     new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.96, metalness: 0.02 }),
    lampR:    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.9, roughness: 0.2 }),
    lampW:    new THREE.MeshStandardMaterial({ color: 0xfefce8, emissive: 0xfef9c3, emissiveIntensity: 0.3, roughness: 0.2 }),
    head:     new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.0, roughness: 0.15 }),
    duct:     new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.62, metalness: 0.05, side: THREE.DoubleSide }),
    ductRib:  new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6, metalness: 0.1 }),
    air:      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.30, depthWrite: false, side: THREE.DoubleSide }),
    smoke:    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.95, metalness: 0.0, transparent: true, opacity: 0.62 }),
    mist:     new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const partGroups = new Map();
  const reg = (id, parent = RG) => {
    const g = new THREE.Group(); parent.add(g);
    partGroups.set(g, id);
    if (!K.parts[id]) { K.parts[id] = { obj: g, meshes: [] }; g.userData.part = id; g.userData.partId = id; }
    return g;
  };
  const B = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, r1, r2, h, m, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 20), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; };
  const CX = (g, r1, r2, h, m, x = 0, y = 0, z = 0) => C(g, r1, r2, h, m, x, y, z, 0, Math.PI / 2); // axis along X
  const CZ = (g, r1, r2, h, m, x = 0, y = 0, z = 0) => C(g, r1, r2, h, m, x, y, z, Math.PI / 2, 0); // axis along Z
  const ring = (g, R, tube, m, x, y, z, seg = 40) => { const o = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 8, seg), m); o.rotation.y = Math.PI / 2; o.position.set(x, y, z); g.add(o); return o; }; // ring in YZ plane
  const mkCyl = (parent, rB, rR, mB, mR) => {
    const g = new THREE.Group(); parent.add(g);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(rB, rB, 1, 14), mB); bar.position.y = 0.5; g.add(bar);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(rR, rR, 1, 12), mR); rod.position.y = 0.5; g.add(rod);
    const up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
    return {
      place(a, b) {
        tmp.subVectors(b, a); const L = Math.max(0.05, tmp.length());
        g.position.copy(a); g.quaternion.setFromUnitVectors(up, tmp.normalize());
        const bLen = Math.min(L * 0.58, 0.95);
        bar.scale.set(1, bLen, 1); bar.position.y = bLen * 0.5;
        rod.scale.set(1, Math.max(0.05, L - bLen * 0.4), 1); rod.position.y = bLen * 0.4 + Math.max(0.05, L - bLen * 0.4) * 0.5;
      }
    };
  };
  const bolts = (g, n, R, m, x, y, z, r = 0.035) => { for (let k = 0; k < n; k++) { const a = (k / n) * TAU; CX(g, r, r, 0.05, m, x, y + Math.sin(a) * R, z + Math.cos(a) * R); } };

  // Street strip (non-part context)
  const road = B(RG, 13.0, 0.05, 6.4, M.road, 0.0, -0.025, 0); road.receiveShadow = true;
  for (let i = -5; i <= 5; i += 2.2) B(RG, 1.1, 0.008, 0.14, M.white, i, 0.004, 2.75);

  // 1. Ladder-Frame Chassis, Axles & Wheels (chassisFrame)
  const chG = reg("chassisFrame");
  for (const s of [-1, 1]) B(chG, 7.30, 0.26, 0.14, M.frame, -0.25, 0.86, s * 0.46);
  for (const cx of [-3.75, -2.9, -1.6, -0.3, 0.9, 2.0, 3.25]) B(chG, 0.16, 0.20, 1.02, M.frame, cx, 0.86, 0);
  C(chG, 0.055, 0.055, 3.6, M.steel, -0.3, 0.66, 0, 0, Math.PI / 2); // driveshaft
  const wheels = [];
  const mkWheel = (x, z, dual) => {
    const wg = new THREE.Group(); wg.position.set(x, 0.54, z); chG.add(wg);
    const wdt = dual ? 0.40 : 0.30;
    CZ(wg, 0.54, 0.54, wdt, M.rubber, 0, 0, 0);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; const lug = B(wg, 0.10, 0.05, wdt * 0.92, M.black, Math.cos(a) * 0.535, Math.sin(a) * 0.535, 0); lug.rotation.z = a + Math.PI / 2; }
    CZ(wg, 0.30, 0.30, wdt + 0.02, M.alu, 0, 0, 0);
    CZ(wg, 0.12, 0.12, wdt + 0.06, M.redD, 0, 0, 0);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; CZ(wg, 0.028, 0.028, wdt + 0.05, M.chrome, Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0); }
    wheels.push(wg);
  };
  // front steer axle
  CZ(chG, 0.09, 0.09, 1.95, M.dark, 2.35, 0.54, 0);
  for (const s of [-1, 1]) {
    mkWheel(2.35, s * 1.02, false);
    B(chG, 0.10, 0.16, 0.70, M.steel, 2.35, 0.80, s * 0.62); // leaf spring pack
    B(chG, 1.30, 0.06, 0.66, M.steel, 2.35, 0.72, s * 0.62);
  }
  // rear drive axle with dual wheels + differential
  CZ(chG, 0.10, 0.10, 2.30, M.dark, -2.05, 0.54, 0);
  C(chG, 0.24, 0.24, 0.40, M.frame, -2.05, 0.54, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    mkWheel(-2.05, s * 0.92, true);
    mkWheel(-2.05, s * 1.30, true);
    for (let k = 0; k < 4; k++) B(chG, 1.45 - k * 0.12, 0.045, 0.62, M.steel, -2.05, 0.70 + k * 0.045, s * 0.60);
  }
  // wheel-arch fenders, fuel tank, battery box, exhaust
  for (const s of [-1, 1]) {
    B(chG, 1.45, 0.08, 0.46, M.dark, 2.35, 1.16, s * 1.02);
    B(chG, 1.70, 0.08, 0.90, M.dark, -2.05, 1.16, s * 1.10);
    B(chG, 0.90, 0.40, 0.30, M.aluD, 0.55, 0.72, s * 0.72); // side skirt boxes
  }
  CX(chG, 0.22, 0.22, 0.80, M.alu, 0.55, 0.70, -0.74); // cylindrical fuel tank
  B(chG, 0.50, 0.30, 0.30, M.black, 0.55, 0.70, 0.74); // battery box
  CX(chG, 0.06, 0.06, 1.6, M.steel, -3.0, 0.62, 0.70); // exhaust pipe
  CX(chG, 0.10, 0.10, 0.55, M.aluD, -3.45, 0.62, 0.70); // muffler
  B(chG, 1.55, 1.20, 2.70, M.pick, 2.35, 0.58, 0);
  B(chG, 1.90, 1.20, 3.40, M.pick, -2.05, 0.58, 0);

  // 2. Crew Cab with Roof Light Bar (crewCab)
  const cabG = reg("crewCab");
  B(cabG, 2.05, 1.95, 2.36, M.red, 2.55, 2.06, 0);
  B(cabG, 0.10, 1.90, 2.38, M.redD, 1.52, 2.06, 0);
  // windshield + side windows + crew door windows
  B(cabG, 0.05, 0.86, 2.10, M.glass, 3.585, 2.50, 0);
  for (const s of [-1, 1]) {
    B(cabG, 0.78, 0.78, 0.04, M.glass, 3.08, 2.50, s * 1.19);
    B(cabG, 0.74, 0.78, 0.04, M.glass, 1.98, 2.50, s * 1.19);
    B(cabG, 0.04, 1.30, 0.03, M.dark, 2.56, 1.80, s * 1.19); // door seam
    B(cabG, 0.16, 0.04, 0.05, M.chrome, 2.72, 2.00, s * 1.20); // door handle
    B(cabG, 0.10, 0.34, 0.08, M.black, 3.40, 2.52, s * 1.34); // mirror
    B(cabG, 0.04, 0.04, 0.18, M.steel, 3.40, 2.62, s * 1.26);
    C(cabG, 0.022, 0.022, 0.62, M.chrome, 1.66, 1.90, s * 1.21); // grab rail
    B(cabG, 0.40, 0.06, 0.30, M.dark, 1.95, 1.16, s * 1.30); // step
  }
  // front grille, bumper, headlights, wipers
  B(cabG, 0.06, 0.50, 1.30, M.dark, 3.59, 1.55, 0);
  for (let k = 0; k < 4; k++) B(cabG, 0.03, 0.04, 1.22, M.chrome, 3.625, 1.38 + k * 0.12, 0);
  B(cabG, 0.30, 0.30, 2.46, M.aluD, 3.66, 1.02, 0);
  for (const s of [-1, 1]) {
    B(cabG, 0.05, 0.20, 0.34, M.head, 3.60, 1.62, s * 0.86);
    B(cabG, 0.04, 0.12, 0.16, M.lampR.clone(), 3.60, 1.36, s * 0.86);
    const wp = B(cabG, 0.03, 0.50, 0.03, M.black, 3.62, 2.30, s * 0.45); wp.rotation.z = 0.25;
  }
  // roof: white roof panel + red LED light bar + siren speaker
  B(cabG, 2.00, 0.06, 2.30, M.white, 2.55, 3.06, 0);
  B(cabG, 0.36, 0.12, 1.80, M.dark, 3.10, 3.15, 0);
  const flashLamps = [];
  for (let i = 0; i < 6; i++) { const lm = B(cabG, 0.30, 0.14, 0.26, M.lampR.clone(), 3.10, 3.17, -0.75 + i * 0.30); flashLamps.push(lm); }
  C(cabG, 0.12, 0.16, 0.16, M.dark, 2.20, 3.16, 0.70);
  B(cabG, 2.20, 2.20, 2.50, M.pick, 2.55, 2.10, 0);

  // 3. Equipment Body with Roll-Up Shutters (bodyLockers)
  const bdG = reg("bodyLockers");
  B(bdG, 5.20, 0.16, 2.40, M.frame, -0.98, 1.08, 0); // sub-frame deck
  B(bdG, 5.20, 1.00, 2.36, M.red, -0.98, 1.66, 0);
  const shutters = [];
  for (const s of [-1, 1]) {
    for (const [bx, bw] of [[0.55, 1.55], [-1.25, 1.55], [-2.95, 1.25]]) {
      B(bdG, bw, 0.84, 0.06, M.dark, bx, 1.66, s * 1.17); // recessed bay
      B(bdG, bw + 0.08, 0.05, 0.08, M.aluD, bx, 2.10, s * 1.20);
      // stored gear inside the bay (kept behind the shutter plane)
      C(bdG, 0.18, 0.18, 0.22, M.yellow, bx - 0.25, 1.62, s * 1.12, Math.PI / 2, 0);
      B(bdG, 0.40, 0.30, 0.18, M.alu, bx + 0.35, 1.55, s * 1.12);
      const sh = new THREE.Group(); sh.position.set(bx, 2.07, s * 1.205); bdG.add(sh);
      B(sh, bw - 0.04, 0.82, 0.035, M.alu, 0, -0.41, 0);
      for (let k = 0; k < 6; k++) B(sh, bw - 0.06, 0.018, 0.04, M.aluD, 0, -0.10 - k * 0.13, 0);
      B(sh, bw - 0.06, 0.05, 0.045, M.dark, 0, -0.80, 0);
      shutters.push(sh);
    }
    B(bdG, 5.20, 0.07, 0.03, M.white, -0.98, 1.20, s * 1.19); // reflective stripe
  }
  // rear panel, tail lights, rear step bumper, roof access ladder
  B(bdG, 0.08, 1.00, 2.36, M.redD, -3.60, 1.66, 0);
  for (const s of [-1, 1]) {
    B(bdG, 0.05, 0.30, 0.18, M.lampR.clone(), -3.65, 1.40, s * 0.98);
    B(bdG, 0.05, 0.12, 0.18, M.lampW, -3.65, 1.62, s * 0.98);
  }
  B(bdG, 0.26, 0.18, 2.40, M.aluD, -3.70, 1.08, 0);
  for (const dz of [-0.22, 0.22]) B(bdG, 0.05, 1.00, 0.05, M.alu, -3.66, 1.66, 0.45 + dz);
  for (let i = 0; i < 3; i++) B(bdG, 0.04, 0.04, 0.44, M.chrome, -3.66, 1.36 + i * 0.30, 0.45);
  // top deck plate carrying the fan turntable
  B(bdG, 5.20, 0.08, 2.40, M.aluD, -0.98, 2.20, 0);
  for (const s of [-1, 1]) B(bdG, 5.20, 0.10, 0.06, M.alu, -0.98, 2.28, s * 1.18); // deck edge rail
  B(bdG, 5.25, 1.20, 2.50, M.pick, -0.98, 1.66, 0);

  // 4. Water-Mist Tank & High-Pressure Pump (waterTank)
  const wtG = reg("waterTank");
  B(wtG, 1.70, 0.90, 1.70, M.alu, -0.55, 1.66, 0);
  for (const s of [-1, 1]) B(wtG, 1.40, 0.66, 0.04, M.glass, -0.55, 1.66, s * 0.86);
  const waterFill = B(wtG, 1.56, 0.80, 1.56, M.water, -0.55, 1.64, 0);
  for (const bx of [-0.95, -0.15]) B(wtG, 0.05, 0.82, 1.60, M.aluD, bx, 1.66, 0); // baffles
  C(wtG, 0.20, 0.22, 0.10, M.aluD, -0.55, 2.15, -0.40); // filler hatch
  // high-pressure mist pump at the rear of the body, plumbed to the tank
  CX(wtG, 0.20, 0.20, 0.46, M.blue, -2.55, 1.50, 0.62);
  CX(wtG, 0.10, 0.10, 0.22, M.dark, -2.22, 1.50, 0.62);
  CX(wtG, 0.045, 0.045, 1.20, M.chrome, -1.75, 1.36, 0.62);
  CZ(wtG, 0.045, 0.045, 0.30, M.chrome, -1.20, 1.36, 0.74);
  B(wtG, 1.80, 0.98, 1.80, M.pick, -0.55, 1.66, 0);
  // external water-level sight gauge on the +Z body side (visible, clickable)
  CZ(wtG, 0.045, 0.045, 0.10, M.chrome, -0.55, 1.66, 1.24);
  CZ(wtG, 0.032, 0.032, 0.11, M.water, -0.55, 1.66, 1.25);
  for (const dy of [-0.30, 0.30]) CZ(wtG, 0.05, 0.05, 0.12, M.chrome, -0.55, 1.66 + dy, 1.22);
  C(wtG, 0.035, 0.035, 0.62, M.chrome, -0.55, 1.66, 1.27);
  CZ(wtG, 0.16, 0.16, 0.16, M.pick, -0.55, 1.66, 1.27);

  // 5. Slewing Turntable & Hydraulic Power Unit (slewingBase)
  const sbG = reg("slewingBase");
  const TX = -1.55;
  C(sbG, 0.78, 0.84, 0.14, M.frame, TX, 2.31, 0); // bolted pedestal
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; C(sbG, 0.035, 0.035, 0.05, M.chrome, TX + Math.cos(a) * 0.74, 2.40, Math.sin(a) * 0.74); }
  C(sbG, 0.70, 0.70, 0.12, M.steel, TX, 2.44, 0); // slewing ring gear
  for (let k = 0; k < 36; k++) { const a = (k / 36) * TAU; B(sbG, 0.05, 0.08, 0.05, M.aluD, TX + Math.cos(a) * 0.71, 2.44, Math.sin(a) * 0.71).rotation.y = -a; }
  const slewG = new THREE.Group(); slewG.position.set(TX, 2.50, 0); sbG.add(slewG);
  C(slewG, 0.74, 0.74, 0.12, M.redD, 0, 0.06, 0); // rotating platform
  // hydraulic power unit: oil reservoir + pump driven from the truck PTO, on the platform rear
  B(slewG, 0.62, 0.46, 0.70, M.dark, -0.95, 0.35, 0);
  B(slewG, 0.64, 0.06, 0.72, M.aluD, -0.95, 0.61, 0);
  CX(slewG, 0.12, 0.12, 0.26, M.blue, -0.56, 0.34, 0.18);
  C(slewG, 0.05, 0.05, 0.16, M.alu, -1.10, 0.70, -0.20); // filler cap
  // slew drive motor + pinion
  C(slewG, 0.10, 0.10, 0.30, M.blue, 0.50, 0.26, 0.42);
  C(slewG, 0.07, 0.07, 0.16, M.steel, 0.50, 0.02, 0.42);
  // A-frame pivot towers for the lift arms
  for (const s of [-1, 1]) {
    B(slewG, 0.50, 0.62, 0.10, M.red, 0.10, 0.42, s * 0.60);
    CZ(slewG, 0.09, 0.09, 0.16, M.dark, 0.10, 0.66, s * 0.60);
  }
  B(sbG, 1.80, 0.90, 1.80, M.pick, TX, 2.60, 0);

  // 6. Lift Arms & Hydraulic Lift Cylinders (liftArms)
  const laG = reg("liftArms");
  // non-part kinematic dummies: carry the nested motion; real part groups stay direct children of RG so explode offsets never accumulate
  const armD = new THREE.Group(); armD.position.set(0.10, 0.66, 0); slewG.add(armD);
  const laInner = new THREE.Group(); laG.add(laInner);
  const armPiv = new THREE.Group(); armPiv.position.set(0.10, 0.66, 0); laInner.add(armPiv);
  const AL = 2.05; // arm length to cradle pivot
  for (const s of [-1, 1]) {
    B(armPiv, AL + 0.20, 0.16, 0.10, M.orange, -AL / 2, 0, s * 0.60);
    CZ(armPiv, 0.11, 0.11, 0.14, M.dark, 0, 0, s * 0.60);
    CZ(armPiv, 0.10, 0.10, 0.14, M.dark, -AL, 0, s * 0.60);
  }
  B(armPiv, 0.14, 0.12, 1.20, M.orange, -0.95, 0, 0); // cross tie between arms
  const liftCyls = [-1, 1].map(() => mkCyl(slewG, 0.065, 0.040, M.dark, M.chrome));
  B(laInner, 2.30, 0.40, 1.40, M.pick, -0.95, 0.66, 0);

  // 7. Axial Fan Housing, Guard Grilles & Cradle (fanHousing)
  const fhG = reg("fanHousing");
  const fhInner = new THREE.Group(); fhG.add(fhInner);
  const cradle = new THREE.Group(); cradle.position.set(-AL, 0, 0); fhInner.add(cradle);
  const cradD = new THREE.Group(); cradD.position.set(-AL, 0, 0); armD.add(cradD);
  const FH = 0.92; // fan axis height above cradle pivot
  for (const s of [-1, 1]) {
    B(cradle, 0.70, 0.12, 0.10, M.orange, 0.0, 0.0, s * 0.60);
    B(cradle, 0.12, FH - 0.10, 0.10, M.orange, -0.22, (FH - 0.10) / 2, s * 0.86);
    B(cradle, 0.12, FH - 0.10, 0.10, M.orange, 0.26, (FH - 0.10) / 2, s * 0.86);
    CZ(cradle, 0.10, 0.10, 0.30, M.dark, 0, FH, s * 0.92); // trunnion pin
    B(cradle, 0.62, 0.10, 0.12, M.orange, 0.02, FH - 0.02, s * 0.92);
  }
  B(cradle, 0.10, 0.10, 1.80, M.orange, -0.22, 0.0, 0);
  const tiltG = new THREE.Group(); tiltG.position.set(0, FH, 0); cradle.add(tiltG);
  const tiltD = new THREE.Group(); tiltD.position.set(0, FH, 0); cradD.add(tiltD);
  const FR = 0.88, FL = 1.10;
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(FR, FR, FL, 48, 1, true), M.alu);
  shell.rotation.z = Math.PI / 2; tiltG.add(shell);
  const shellIn = new THREE.Mesh(new THREE.CylinderGeometry(FR - 0.035, FR - 0.035, FL - 0.01, 48, 1, true), M.redD);
  shellIn.rotation.z = Math.PI / 2; shellIn.material = M.redD.clone(); shellIn.material.side = THREE.BackSide; tiltG.add(shellIn);
  ring(tiltG, FR, 0.045, M.red, FL / 2, 0, 0); // outlet flange ring
  ring(tiltG, FR, 0.045, M.red, -FL / 2, 0, 0); // inlet bell ring
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(FR + 0.10, FR, 0.16, 48, 1, true), M.alu);
  bell.rotation.z = -Math.PI / 2; bell.position.x = FL / 2 + 0.08; tiltG.add(bell);
  bolts(tiltG, 16, FR + 0.02, M.chrome, FL / 2 + 0.02, 0, 0, 0.028);
  // guard grilles: concentric rings + radial spokes on inlet and outlet
  for (const gx of [-FL / 2 - 0.01, FL / 2 + 0.17]) {
    for (const rr of [0.30, 0.55, 0.80]) ring(tiltG, rr, 0.014, M.steel, gx, 0, 0, 36);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; const sp = B(tiltG, 0.025, FR * 2 - 0.06, 0.025, M.steel, gx, 0, 0); sp.rotation.x = a; }
    CX(tiltG, 0.12, 0.12, 0.05, M.dark, gx, 0, 0);
  }
  // scene floodlights on top of the housing
  for (const s of [-1, 1]) {
    B(tiltG, 0.10, 0.16, 0.08, M.dark, -0.10, FR + 0.06, s * 0.42);
    B(tiltG, 0.16, 0.22, 0.30, M.dark, -0.10, FR + 0.22, s * 0.42);
    B(tiltG, 0.02, 0.18, 0.26, M.lampW.clone(), 0.0, FR + 0.22, s * 0.42);
  }
  // airflow streamlines leaving the outlet (visible when the fan runs)
  const airFlow = new THREE.Group(); tiltG.add(airFlow);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU, rr = k === 0 ? 0 : 0.62;
    const st = CX(airFlow, 0.05, 0.16, 2.4, M.air, -FL / 2 - 1.3, Math.sin(a) * rr, Math.cos(a) * rr);
    st.userData.k = k;
  }
  airFlow.visible = false;
  // fanHousing is picked via its shell, flanges and grilles (no box proxy, so the impeller stays reachable)

  // 8. Axial Impeller: Hub, Blades & Nose Cone (impeller)
  const imG = reg("impeller");
  const imInner = new THREE.Group(); imG.add(imInner);
  const rotor = new THREE.Group(); imInner.add(rotor);
  CX(rotor, 0.30, 0.30, 0.46, M.aluD, -0.02, 0, 0);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.30, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.alu);
  nose.rotation.z = Math.PI / 2; nose.position.x = 0.21; rotor.add(nose);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    const bg = new THREE.Group(); bg.rotation.x = a; rotor.add(bg);
    const bl = B(bg, 0.05, 0.64, 0.30, M.yellow, 0.0, 0.61, 0);
    bl.rotation.y = 0.55;
    B(bg, 0.08, 0.10, 0.16, M.steel, 0.0, 0.31, 0); // blade root clamp
  }
  CX(imInner, 0.74, 0.74, 0.10, M.pick, FL / 2 + 0.40, 0, 0);

  // 9. Hydraulic Fan-Drive Motor & Hoses (fanDrive)
  const fdG = reg("fanDrive");
  const fdInner = new THREE.Group(); fdG.add(fdInner);
  CX(fdInner, 0.20, 0.20, 0.42, M.blue, -0.46, 0, 0);
  CX(fdInner, 0.23, 0.23, 0.06, M.dark, -0.26, 0, 0); // motor flange
  CX(fdInner, 0.12, 0.12, 0.12, M.aluD, -0.72, 0, 0); // rear port block
  bolts(fdInner, 6, 0.17, M.chrome, -0.23, 0, 0, 0.022);
  // motor support struts to the housing wall
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; const st = B(fdInner, 0.05, FR - 0.2, 0.05, M.steel, -0.50, 0, 0); st.position.set(-0.50, Math.sin(a) * (FR - 0.2) / 2 - 0.0, Math.cos(a) * (FR - 0.2) / 2); st.rotation.x = a - Math.PI / 2; }
  // hydraulic hoses from motor down to the power unit (flexible tubes following the arm)
  const hoseA = mkTube([V3(-0.72, -0.05, 0.10), V3(-0.95, -0.55, 0.30), V3(-0.6, -1.05, 0.42), V3(0.9, -1.35, 0.40), V3(1.9, -1.45, 0.25)], 0.035, M.black, 40, 8);
  const hoseB = mkTube([V3(-0.72, -0.05, -0.10), V3(-0.95, -0.55, -0.30), V3(-0.6, -1.05, -0.42), V3(0.9, -1.35, -0.40), V3(1.9, -1.45, -0.25)], 0.035, M.black, 40, 8);
  fdInner.add(hoseA); fdInner.add(hoseB);
  CX(fdInner, 0.26, 0.26, 0.50, M.pick, -0.50, 0, 0);
  CX(fdInner, 0.66, 0.66, 0.08, M.pick, -FL / 2 - 0.16, 0, 0);

  // 10. Water-Mist Nozzle Ring & Feed Piping (mistRing)
  const mrG = reg("mistRing");
  const mrInner = new THREE.Group(); mrG.add(mrInner);
  const MRX = FL / 2 + 0.22;
  ring(mrInner, FR + 0.13, 0.035, M.chrome, MRX, 0, 0, 48);
  const mistJets = [];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    const nz = CX(mrInner, 0.025, 0.04, 0.10, M.brass, MRX - 0.07, Math.sin(a) * (FR + 0.13), Math.cos(a) * (FR + 0.13));
    nz.rotation.y = 0;
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 10, 1, true), M.mist);
    jet.rotation.z = Math.PI / 2; jet.position.set(MRX - 0.40, Math.sin(a) * (FR + 0.05), Math.cos(a) * (FR + 0.05));
    jet.visible = false; mrInner.add(jet); mistJets.push(jet);
  }
  // ring brackets to outlet flange + feed pipe down to the body
  for (const a of [0.8, 2.4, 3.9, 5.5]) CX(mrInner, 0.02, 0.02, 0.22, M.steel, MRX - 0.11, Math.sin(a) * (FR + 0.08), Math.cos(a) * (FR + 0.08));
  const mistPipe = mkTube([V3(MRX, -(FR + 0.13), 0), V3(MRX - 0.1, -(FR + 0.45), 0.1), V3(0.4, -(FH + 0.25), 0.5), V3(1.6, -(FH + 0.55), 0.62), V3(2.6, -(FH + 0.75), 0.62)], 0.03, M.chrome, 40, 8);
  mrInner.add(mistPipe);
  B(mrInner, 0.30, 2.40, 2.40, M.pick, MRX, 0, 0);

  // 11. Flexible Smoke Duct & Hose Reel (ductReel)
  const drG = reg("ductReel");
  const RX = -2.75, RY = 2.78, RZ = 0.62;
  for (const s of [-1, 1]) {
    B(drG, 0.10, 0.56, 0.10, M.frame, RX, 2.50, RZ + s * 0.50); // reel stands
    CZ(drG, 0.52, 0.52, 0.04, M.redD, RX, RY, RZ + s * 0.46); // reel flanges
    ring2(drG, 0.50, RX, RY, RZ + s * 0.485);
  }
  CZ(drG, 0.22, 0.22, 0.92, M.steel, RX, RY, RZ); // drum
  const reelSpin = new THREE.Group(); reelSpin.position.set(RX, RY, RZ); drG.add(reelSpin);
  for (const [rr, zz] of [[0.30, -0.30], [0.30, 0], [0.30, 0.30], [0.42, -0.15], [0.42, 0.15]]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.075, 8, 36), M.duct); t.position.z = zz; reelSpin.add(t);
  }
  CZ(drG, 0.05, 0.05, 1.10, M.chrome, RX, RY, RZ); // axle
  B(drG, 0.06, 0.06, 0.22, M.dark, RX + 0.10, RY + 0.10, RZ + 0.60); // crank handle
  // deployed duct: corrugated flexible hose unrolled from the reel toward the rear
  const ductOut = new THREE.Group(); drG.add(ductOut);
  const ductSegs = [];
  for (let k = 0; k < 14; k++) {
    const seg = CX(ductOut, 0.27, 0.27, 0.20, k % 2 ? M.ductRib : M.duct, RX - 0.55 - k * 0.21, RY - 0.30 - Math.min(k, 4) * 0.06, RZ + 0.0);
    ductSegs.push(seg);
  }
  // duct coupling collar resting on the deck edge, connected to the reel by a short hose tail
  CX(drG, 0.29, 0.29, 0.08, M.aluD, RX - 0.50, RY - 0.30, RZ);
  B(drG, 1.30, 1.20, 1.20, M.pick, RX, RY, RZ);

  // 12. Hydraulic Outriggers & Jack Pads (outriggers)
  const orG = reg("outriggers");
  const outs = [];
  for (const [ox, dir] of [[1.25, 1], [-3.25, -1]]) {
    for (const s of [-1, 1]) {
      B(orG, 0.30, 0.22, 2.30, M.frame, ox, 0.80, 0); // cross box under frame
      const beam = new THREE.Group(); beam.position.set(ox, 0.80, 0); orG.add(beam);
      B(beam, 0.22, 0.16, 1.10, M.orange, 0, 0, s * 0.55);
      const leg = new THREE.Group(); leg.position.set(0, 0, s * 1.05); beam.add(leg);
      B(leg, 0.20, 0.62, 0.20, M.dark, 0, -0.20, 0);
      const rod = new THREE.Group(); leg.add(rod);
      B(rod, 0.12, 0.60, 0.12, M.chrome, 0, -0.45, 0);
      C(rod, 0.22, 0.26, 0.06, M.steel, 0, -0.76, 0); // foot pad
      outs.push({ beam, leg, rod, s, dir });
    }
  }
  B(orG, 0.50, 0.90, 3.20, M.pick, 1.25, 0.45, 0);
  B(orG, 0.50, 0.90, 3.20, M.pick, -3.25, 0.45, 0);

  // smoke cloud in front of a building doorway (context, non-part) — placed behind the fan outlet
  const smokeG = new THREE.Group(); RG.add(smokeG);
  const puffs = [];
  for (let k = 0; k < 9; k++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.34 + (k % 3) * 0.08, 12, 10), M.smoke);
    smokeG.add(p); puffs.push(p);
  }

  function ring2(g, R, x, y, z) { const o = new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 6, 36), M.alu); o.position.set(x, y, z); g.add(o); return o; }

  // Register meshes to parts
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · ARRIVE & SET HYDRAULIC OUTRIGGERS", "#dc2626", 0, 0.98, 0, 0.26),
    mkLabel40(lbL, "2 · LIFT ARMS RAISE THE AXIAL FAN", "#f97316", 0, 0.98, 0, 0.26),
    mkLabel40(lbL, "3 · TURNTABLE SLEWS & FAN TILTS TO AIM", "#0284c7", 0, 0.98, 0, 0.26),
    mkLabel40(lbL, "4 · FAN SPINS UP: HIGH-VOLUME AIRFLOW", "#16a34a", 0, 0.98, 0, 0.26),
    mkLabel40(lbL, "5 · MIST RING SPRAYS COOLING WATER MIST", "#0ea5e9", 0, 0.98, 0, 0.26),
    mkLabel40(lbL, "6 · FLEXIBLE DUCT DEPLOYED, THEN STOW", "#a16207", 0, 0.98, 0, 0.26),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeSmokeExhaustTruckHud();

  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.17, 0], 0.66, [-0.62, 0.34, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.32, 0], 0.66, [-0.62, 0.34, 1.0]]);

  return {
    K, deskLift: 0.16, deskZoom: 1.10, mobZoom: 1.16, stepBox: 1.9, closeup: "fanHousing", closeDir: [-0.45, 0.32, 1.0], steps: SMOKE_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassisFrame: [0, -0.75, 0], crewCab: [1.55, 0.15, 0], bodyLockers: [-0.35, -0.30, 0],
      waterTank: [-0.10, -0.45, 1.45], slewingBase: [0.0, 0.40, 0], liftArms: [0.75, 0.55, -0.55],
      fanHousing: [-2.35, 0.05, 0.75], impeller: [-1.65, 0.15, 1.45], fanDrive: [-0.65, 0.20, -1.05],
      mistRing: [-3.15, 0.05, 0.75], ductReel: [-0.75, 0.55, 1.55], outriggers: [0.0, -1.25, 0.65],
    },
    animate(t) {
      const p = ((t % SMOKE_T) + SMOKE_T) % SMOKE_T;
      const S = smokeState(p);
      flashLamps.forEach((lm, i) => { lm.material.emissiveIntensity = Math.sin(S.tc * 15 + i * 1.3) > 0 ? 1.65 : 0.25; });
      const wRot = S.drive > 0.01 ? -S.tc * 9 * S.drive : 0;
      for (const w of wheels) w.rotation.z = wRot;
      for (const sh of shutters) sh.scale.y = Math.max(0.12, 1 - S.shutter * 0.88);
      // outriggers: beams slide out, legs extend down
      for (const o of outs) {
        o.beam.position.z = o.s * S.outrig * 0.55;
        o.rod.position.y = -S.outrig * 0.30;
      }
      // lift, slew, tilt
      const liftAng = 0.04 + S.lift * 0.34;
      armD.rotation.z = liftAng;
  armPiv.rotation.z = liftAng;
      slewG.rotation.y = S.slew * 0.95;
      cradle.rotation.z = -liftAng; cradD.rotation.z = -liftAng; // keep cradle upright while arms rise
      tiltG.rotation.z = S.tilt * 0.38; tiltD.rotation.z = S.tilt * 0.38;
      // lift cylinders from platform to arm underside
      for (let i = 0; i < 2; i++) {
        const s = i === 0 ? -1 : 1;
        const a = new THREE.Vector3(0.62, 0.14, s * 0.60);
        const lx = -1.05, ly = -0.10;
        const b = new THREE.Vector3(0.10 + Math.cos(liftAng) * lx - Math.sin(liftAng) * ly, 0.66 + Math.sin(liftAng) * lx + Math.cos(liftAng) * ly, s * 0.60);
        liftCyls[i].place(a, b);
      }
      // impeller & airflow
      rotor.rotation.x = S.tc * 26 * S.fan;
      airFlow.visible = S.fan > 0.08;
      airFlow.children.forEach((st, k) => { st.position.x = -FL / 2 - 1.3 - ((S.tc * 1.6 + k * 0.3) % 0.6); });
      for (const j of mistJets) { j.visible = S.mist > 0.05; j.scale.setScalar(0.6 + 0.4 * S.mist); }
      const wS = Math.max(0.15, S.waterPct / 100);
      waterFill.scale.y = wS; waterFill.position.y = 1.24 + 0.40 * wS;
      // duct deploys rearward from reel
      reelSpin.rotation.z = -S.duct * 9;
      ductOut.visible = S.duct > 0.03;
      smokeG.visible = S.smoke > 0.03;
      puffs.forEach((pf, k) => {
        const u = (S.tc * 0.25 + k / 9) % 1;
        pf.position.set(-5.4 + u * 1.2 * (1 - S.fan) - S.fan * u * 0.6, 0.5 + u * 1.6 + (k % 2) * 0.2, ((k % 3) - 1) * 0.45);
        pf.material.opacity = 0.62 * S.smoke * (1 - u * 0.5);
      });
      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 32);

      // sync detached part groups to the dummy kinematic chain (part obj positions remain free for explode)
      RG.updateMatrixWorld(true);
      const follow = (inner, dummy) => {
        // relative to RG (not the part obj) so the explode offset on the part obj is preserved
        inner.matrix.copy(RG.matrixWorld).invert().multiply(dummy.matrixWorld);
        inner.matrix.decompose(inner.position, inner.quaternion, inner.scale);
      };
      follow(laInner, slewG);
      follow(fhInner, armD);
      follow(imInner, tiltD);
      follow(fdInner, tiltD);
      follow(mrInner, tiltD);
      hud.draw(p);
    },
  };
}
// ── v101: Amphibious Vehicle (水陸兩用車 — amphibiousVehicle) ──
export function buildAmphibiousVehicle() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.165;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.30, metalness: 0.26 }),
    redD:     new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.42, metalness: 0.28 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38, metalness: 0.18 }),
    yellow:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.40, metalness: 0.15 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.30, metalness: 0.32 }),
    hull:     new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.50, metalness: 0.35 }),
    hullD:    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58, metalness: 0.30 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34, metalness: 0.14 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.30, metalness: 0.76 }),
    aluD:     new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.42, metalness: 0.65 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.36, metalness: 0.78 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    bronze:   new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.84 }),
    rubber:   new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.08, metalness: 0.10, transparent: true, opacity: 0.52 }),
    water:    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.14, metalness: 0.12, transparent: true, opacity: 0.62 }),
    foam:     new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.25, metalness: 0.05, transparent: true, opacity: 0.82 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.92, metalness: 0.02 }),
    ledR:     new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.85, roughness: 0.2 }),
    ledW:     new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.75, roughness: 0.2 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, rt, rb, h, m, x = 0, y = 0, z = 0, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); g.add(o); return o; };
  const CX = (g, rt, rb, h, m, x = 0, y = 0, z = 0, seg = 20) => { const o = C(g, rt, rb, h, m, x, y, z, seg); o.rotation.z = Math.PI / 2; return o; };
  const CZ = (g, rt, rb, h, m, x = 0, y = 0, z = 0, seg = 20) => { const o = C(g, rt, rb, h, m, x, y, z, seg); o.rotation.x = Math.PI / 2; return o; };

  // Context diorama: left entry bank + water channel + right exit bank (non-part)
  const envG = new THREE.Group(); RG.add(envG);
  B(envG, 7.2, 0.14, 4.1, M.hullD, 0, -0.34, 0);
  // Left entry bank (-X) & sloped entry ramp
  B(envG, 1.55, 0.62, 4.0, M.concrete, -2.82, 0.03, 0);
  const rampL = B(envG, 1.45, 0.14, 3.9, M.concrete, -1.45, 0.02, 0);
  rampL.rotation.z = -0.34;
  // Right exit bank (+X) & sloped exit ramp
  B(envG, 1.55, 0.62, 4.0, M.concrete, 2.82, 0.03, 0);
  const rampR = B(envG, 1.45, 0.14, 3.9, M.concrete, 1.45, 0.02, 0);
  rampR.rotation.z = 0.34;
  for (const s of [-1, 1]) {
    B(envG, 1.50, 0.10, 0.12, M.yellow, -2.82, 0.38, s * 1.92);
    B(envG, 1.50, 0.10, 0.12, M.yellow, 2.82, 0.38, s * 1.92);
  }
  // Translucent water channel between the two ramps
  const waterMesh = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 3.96), M.water);
  waterMesh.position.set(0, -0.05, 0);
  envG.add(waterMesh);
  const ripples = [];
  for (let i = 0; i < 6; i++) {
    const rp = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.025, 0.10), M.foam);
    rp.position.set(-1.5 + i * 0.58, 0.17, ((i % 3) - 1) * 1.25);
    envG.add(rp); ripples.push(rp);
  }

  // Master vehicle kinematic dummy (all 12 parts follow vehD so explode stays independent)
  const vehD = new THREE.Group(); RG.add(vehD);
  const nozzleD = new THREE.Group(); nozzleD.position.set(-2.62, 0.56, 0); vehD.add(nozzleD);

  const partGroups = new Map();
  const makePart = (id) => {
    const obj = new THREE.Group();
    RG.add(obj);
    const inner = new THREE.Group();
    obj.add(inner);
    K.parts[id] = { obj, meshes: [] };
    partGroups.set(obj, id);
    return { obj, inner };
  };

  // 1. Sealed Boat Hull & Chine (sealedHull)
  const { inner: hullG } = makePart("sealedHull");
  // Extruded boat-hull side profile with angled V-bow and sloped lower chine
  const hullProf = new THREE.Shape();
  hullProf.moveTo(-2.35, 0.30); // stern bottom
  hullProf.lineTo(1.75, 0.30);  // keel run
  hullProf.lineTo(2.58, 0.78);  // V-bow rise
  hullProf.lineTo(2.50, 1.32);  // bow gunwale
  hullProf.lineTo(1.65, 1.40);  // foredeck
  hullProf.lineTo(-2.35, 1.38); // stern deck
  hullProf.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullProf, { depth: 1.96, bevelEnabled: true, bevelThickness: 0.10, bevelSize: 0.08, bevelSegments: 2 });
  hullGeo.translate(0, 0, -0.98);
  const hullBody = new THREE.Mesh(hullGeo, M.hull);
  hullG.add(hullBody);
  // Central keel skid plate along underside
  B(hullG, 4.10, 0.08, 0.34, M.steel, -0.30, 0.24, 0);
  // Side chine strakes & red upper fender coaming
  for (const s of [-1, 1]) {
    B(hullG, 4.30, 0.12, 0.12, M.hullD, -0.22, 0.44, s * 1.04); // chine rail
    B(hullG, 4.78, 0.36, 0.18, M.red, 0.05, 1.24, s * 1.05);    // red upper hull side
    B(hullG, 4.66, 0.07, 0.06, M.yellow, 0.05, 1.28, s * 1.15); // reflective yellow rescue stripe
    // Wheel-well arches recessed above tyres
    for (const ax of [-1.62, -0.54, 0.54, 1.62]) {
      B(hullG, 0.96, 0.08, 0.22, M.redD, ax, 1.08, s * 1.06);
    }
  }
  // Red bow nose cowl & splash deflector
  const bowCowl = B(hullG, 1.15, 0.34, 2.08, M.red, 2.05, 1.24, 0);
  bowCowl.rotation.z = -0.14;
  // Stern transom plate with red trim
  B(hullG, 0.12, 1.08, 2.02, M.redD, -2.38, 0.84, 0);
  // Front twin LED headlights
  for (const s of [-0.68, 0.68]) {
    B(hullG, 0.12, 0.18, 0.28, M.dark, 2.54, 1.16, s);
    B(hullG, 0.05, 0.13, 0.22, M.ledW, 2.59, 1.16, s);
  }
  B(hullG, 4.2, 0.72, 1.85, M.pick, 0.25, 0.92, 0);

  // 2. 8x8 Low-Pressure Balloon Tyres (balloonTyres)
  const { inner: tyreG } = makePart("balloonTyres");
  const AXLES_X = [-1.62, -0.54, 0.54, 1.62];
  const wheelsL = [], wheelsR = [];
  for (const ax of AXLES_X) {
    for (const s of [-1, 1]) {
      const wg = new THREE.Group();
      wg.position.set(ax, 0.56, s * 1.30);
      tyreG.add(wg);
      // Rounded balloon tyre carcass (cylinder + twin torus shoulders)
      CZ(wg, 0.54, 0.54, 0.36, M.rubber, 0, 0, 0, 24);
      for (const tz of [-0.14, 0.14]) {
        const sh = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.11, 10, 24), M.rubber);
        sh.position.z = tz; wg.add(sh);
      }
      // 10 deep paddle-tread chevron lugs around circumference
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        const lug = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.42), M.rubber);
        lug.position.set(Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0);
        lug.rotation.z = a;
        wg.add(lug);
      }
      // Flanged steel wheel rim & 5 lug bolts
      CZ(wg, 0.25, 0.25, 0.40, M.alu, 0, 0, 0, 18);
      CZ(wg, 0.11, 0.11, 0.45, M.redD, 0, 0, 0, 14);
      for (let b = 0; b < 5; b++) {
        const a = (b / 5) * Math.PI * 2;
        CZ(wg, 0.028, 0.028, 0.44, M.chrome, Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0, 8);
      }
      if (s < 0) wheelsL.push(wg); else wheelsR.push(wg);
    }
  }
  for (const s of [-1, 1]) B(tyreG, 4.4, 1.15, 0.55, M.pick, 0, 0.56, s * 1.32);

  // 3. Through-Hull Axles & Lip Seals (axleSeals)
  const { inner: axleG } = makePart("axleSeals");
  for (const ax of AXLES_X) {
    // Full-width steel drive axle shaft
    CZ(axleG, 0.068, 0.068, 2.58, M.steel, ax, 0.56, 0, 14);
    for (const s of [-1, 1]) {
      // Bolted waterproof bulkhead flange
      CZ(axleG, 0.17, 0.17, 0.09, M.aluD, ax, 0.56, s * 1.03, 16);
      // Yellow/bronze double-lip shaft seal collar
      CZ(axleG, 0.125, 0.125, 0.11, M.bronze, ax, 0.56, s * 1.09, 16);
      // 4 flange mounting bolts
      for (let b = 0; b < 4; b++) {
        const a = (b / 4) * Math.PI * 2 + Math.PI / 4;
        CZ(axleG, 0.02, 0.02, 0.12, M.chrome, ax + Math.cos(a) * 0.135, 0.56 + Math.sin(a) * 0.135, s * 1.04, 8);
      }
    }
  }
  for (const s of [-1, 1]) for (const gx of [-1.08, 0.0, 1.08]) B(axleG, 0.46, 0.55, 0.55, M.pick, gx, 0.86, s * 1.24);

  // 4. Roller-Chain Skid-Steer Drivetrain (chainDrive)
  const { inner: chainG } = makePart("chainDrive");
  // Central skid-steer transmission & differential gearbox
  B(chainG, 0.72, 0.44, 0.96, M.aluD, 0.0, 0.68, 0);
  B(chainG, 0.48, 0.32, 1.12, M.steel, 0.0, 0.72, 0);
  // Twin hydraulic skid-steer brake discs & red calipers on left/right outputs
  const sprockets = [];
  for (const s of [-1, 1]) {
    CZ(chainG, 0.20, 0.20, 0.04, M.chrome, 0.0, 0.72, s * 0.62, 18);
    B(chainG, 0.16, 0.14, 0.10, M.red, 0.14, 0.80, s * 0.62);
    // 4 drive sprockets per side + upper/lower roller-chain runs
    for (const ax of AXLES_X) {
      const sp = new THREE.Group();
      sp.position.set(ax, 0.56, s * 0.78);
      chainG.add(sp);
      CZ(sp, 0.18, 0.18, 0.06, M.bronze, 0, 0, 0, 14);
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2;
        B(sp, 0.05, 0.05, 0.05, M.steel, Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0);
      }
      sprockets.push({ sp, s });
    }
    // Roller chain top & bottom spans connecting all 4 sprockets
    B(chainG, 3.30, 0.05, 0.07, M.dark, 0.0, 0.74, s * 0.78);
    B(chainG, 3.30, 0.05, 0.07, M.dark, 0.0, 0.38, s * 0.78);
    // Chain tensioner idlers
    for (const tx of [-1.08, 0.0, 1.08]) {
      CZ(chainG, 0.07, 0.07, 0.09, M.yellow, tx, 0.68, s * 0.78, 12);
    }
  }
  // Longitudinal PTO shaft to rear water-jet pump
  CX(chainG, 0.055, 0.055, 2.05, M.chrome, -1.02, 0.60, 0, 12);
  for (const s of [-1, 1]) B(chainG, 0.95, 0.55, 0.38, M.pick, 0.0, 1.22, s * 1.12);
  B(chainG, 1.20, 0.55, 1.10, M.pick, 0.0, 1.18, 0);

  // 5. Mid-Mounted Engine & Cooling Intake (engineBay)
  const { inner: engG } = makePart("engineBay");
  // Twin steel cross-bearers supporting engine
  for (const ex of [-1.25, -0.45]) B(engG, 0.12, 0.10, 1.55, M.steel, ex, 0.50, 0);
  // Liquid-cooled V-twin engine block
  B(engG, 0.86, 0.52, 0.66, M.aluD, -0.85, 0.82, 0);
  // Angled twin cylinder heads with cooling fins & red valve covers
  for (const s of [-1, 1]) {
    const cyl = B(engG, 0.38, 0.36, 0.28, M.steel, -0.85, 1.12, s * 0.26);
    cyl.rotation.x = s * 0.35;
    const vc = B(engG, 0.40, 0.10, 0.30, M.red, -0.85, 1.28, s * 0.33);
    vc.rotation.x = s * 0.35;
  }
  // Radiator & cooling shroud
  B(engG, 0.18, 0.54, 0.76, M.dark, -0.32, 0.96, 0);
  B(engG, 0.20, 0.46, 0.66, M.alu, -0.31, 0.96, 0);
  // Elevated snorkel air intake pipe with mushroom cap (keeps water out!)
  C(engG, 0.065, 0.065, 1.25, M.dark, -0.52, 1.58, -0.78, 12);
  C(engG, 0.15, 0.12, 0.14, M.red, -0.52, 2.24, -0.78, 14);
  // Marine muffler & upturned stainless exhaust stack
  CX(engG, 0.13, 0.13, 0.52, M.steel, -1.28, 1.14, 0.52, 14);
  C(engG, 0.055, 0.055, 0.78, M.chrome, -1.48, 1.52, 0.68, 12);
  B(engG, 0.70, 0.95, 0.70, M.pick, -0.52, 1.95, -0.82);
  B(engG, 0.70, 0.85, 0.70, M.pick, -1.48, 1.78, 0.78);

  // 6. Stern Water-Jet Pump & Impeller (waterJet)
  const { inner: jetG } = makePart("waterJet");
  // Cast aluminum stator & pump tunnel mounted to transom
  CX(jetG, 0.26, 0.28, 0.58, M.alu, -2.36, 0.56, 0, 20);
  // Mounting flange bolted to stern transom
  CX(jetG, 0.34, 0.34, 0.07, M.aluD, -2.36, 0.56, 0, 18);
  // Bottom intake duct & longitudinal weed-guard grate
  B(jetG, 0.64, 0.16, 0.42, M.hullD, -2.06, 0.32, 0);
  for (let i = -2; i <= 2; i++) B(jetG, 0.58, 0.03, 0.03, M.chrome, -2.06, 0.24, i * 0.08);
  // Spinning 4-blade bronze impeller visible inside shroud
  const impG = new THREE.Group();
  impG.position.set(-2.48, 0.56, 0);
  jetG.add(impG);
  CX(impG, 0.08, 0.08, 0.22, M.bronze, 0, 0, 0, 14);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.20, 0.04), M.bronze);
    bl.position.set(0, Math.cos(a) * 0.12, Math.sin(a) * 0.12);
    bl.rotation.x = a; bl.rotation.y = 0.42;
    impG.add(bl);
  }
  B(jetG, 1.05, 1.05, 1.65, M.pick, -2.35, 0.68, 0);

  // 7. Articulated Jet Steering Nozzle (steeringNozzle)
  const { inner: nozG } = makePart("steeringNozzle");
  // Converging vectored-thrust nozzle
  CX(nozG, 0.22, 0.15, 0.48, M.orange, -0.22, 0, 0, 18);
  CX(nozG, 0.165, 0.165, 0.06, M.chrome, -0.45, 0, 0, 18);
  // Top & bottom vertical pivot pins
  C(nozG, 0.035, 0.035, 0.58, M.bronze, -0.02, 0, 0, 10);
  // Upper reverse-thrust deflector bucket & hinge arms
  const revBucket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.36), M.steel);
  revBucket.position.set(-0.34, 0.22, 0); revBucket.rotation.z = -0.35;
  nozG.add(revBucket);
  for (const s of [-0.20, 0.20]) B(nozG, 0.28, 0.04, 0.03, M.alu, -0.18, 0.15, s);
  // Steering tiller arm & stainless pushrod to transom bellows
  B(nozG, 0.10, 0.05, 0.28, M.alu, -0.14, 0.08, 0.24);
  CX(nozG, 0.025, 0.025, 0.40, M.chrome, 0.06, 0.08, 0.34, 8);
  // Dynamic water-jet thrust plume (inside nozzle group so it vectors with steering!)
  const plumeG = new THREE.Group(); nozG.add(plumeG);
  const plume = CX(plumeG, 0.10, 0.24, 1.35, M.foam, -1.12, 0, 0, 14);
  const plumeCore = CX(plumeG, 0.07, 0.14, 1.25, M.water, -1.08, 0, 0, 12);
  B(nozG, 0.85, 0.65, 0.85, M.pick, -0.22, 0.05, 0);

  // 8. Automatic Bilge Pump & Discharge (bilgePump)
  const { inner: bilgeG } = makePart("bilgePump");
  // Submersible bilge pump body + yellow strainer base in lower hull sump
  C(bilgeG, 0.14, 0.16, 0.10, M.yellow, 0.48, 0.40, 0.56, 16);
  C(bilgeG, 0.12, 0.12, 0.28, M.blue, 0.48, 0.59, 0.56, 16);
  // Automatic float switch arm beside pump
  B(bilgeG, 0.18, 0.07, 0.10, M.white, 0.70, 0.44, 0.56);
  // Corrugated discharge hose curving up to starboard gunwale outlet
  const hosePts = [
    new THREE.Vector3(0.48, 0.68, 0.64),
    new THREE.Vector3(0.48, 0.98, 0.88),
    new THREE.Vector3(0.48, 1.22, 1.06),
  ];
  const hoseCurve = new THREE.CatmullRomCurve3(hosePts);
  bilgeG.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 14, 0.045, 8, false), M.alu));
  // Bronze thru-hull discharge fitting on starboard side
  CZ(bilgeG, 0.068, 0.068, 0.12, M.bronze, 0.48, 1.22, 1.15, 14);
  // Animated curved bilge water stream arcing out into the water
  const bilgeStreamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.48, 1.22, 1.20),
    new THREE.Vector3(0.48, 1.14, 1.62),
    new THREE.Vector3(0.48, 0.72, 1.92),
    new THREE.Vector3(0.48, 0.18, 2.08),
  ]);
  const bilgeStream = new THREE.Mesh(new THREE.TubeGeometry(bilgeStreamCurve, 16, 0.038, 8, false), M.foam);
  bilgeG.add(bilgeStream);
  B(bilgeG, 0.80, 1.05, 0.95, M.pick, 0.54, 0.82, 0.85);

  // 9. Operator Cockpit & Dual Controls (operatorDeck)
  const { inner: cabG } = makePart("operatorDeck");
  // Cockpit floor deck & dashboard cowling
  B(cabG, 1.48, 0.10, 1.78, M.hullD, 0.92, 1.12, 0);
  B(cabG, 0.46, 0.42, 1.66, M.dark, 1.56, 1.38, 0);
  // Glowing marine instrument gauge cluster
  B(cabG, 0.06, 0.22, 0.74, M.blue, 1.32, 1.50, -0.35);
  // Two waterproof bucket seats with red rescue trim
  for (const s of [-0.46, 0.46]) {
    B(cabG, 0.48, 0.12, 0.48, M.dark, 0.62, 1.22, s);
    const back = B(cabG, 0.12, 0.54, 0.48, M.dark, 0.36, 1.48, s);
    back.rotation.z = 0.16;
    B(cabG, 0.13, 0.14, 0.44, M.red, 0.35, 1.68, s);
  }
  // Dual skid-steer & jet-nozzle control levers
  const leverL = C(cabG, 0.028, 0.028, 0.46, M.chrome, 1.16, 1.46, -0.14, 10);
  const leverR = C(cabG, 0.028, 0.028, 0.46, M.chrome, 1.16, 1.46, 0.14, 10);
  C(cabG, 0.048, 0.048, 0.10, M.red, 1.16, 1.70, -0.14, 10);
  C(cabG, 0.048, 0.048, 0.10, M.orange, 1.16, 1.70, 0.14, 10);
  // Slanted polycarbonate splash windshield in aluminum frame
  const wsG = new THREE.Group(); wsG.position.set(1.66, 1.76, 0); wsG.rotation.z = 0.34; cabG.add(wsG);
  B(wsG, 0.05, 0.52, 1.62, M.glass, 0, 0, 0);
  B(wsG, 0.07, 0.06, 1.68, M.alu, 0, 0.27, 0);
  B(wsG, 0.07, 0.06, 1.68, M.alu, 0, -0.27, 0);
  for (const s of [-0.82, 0.82]) B(wsG, 0.07, 0.58, 0.06, M.alu, 0, 0, s);
  B(cabG, 1.65, 0.95, 1.85, M.pick, 0.98, 1.56, 0);

  // 10. Rear Rescue Deck & Stretcher Rack (rescueDeck)
  const { inner: deckG } = makePart("rescueDeck");
  // Ribbed aluminum rear rescue platform over engine bay
  B(deckG, 2.08, 0.10, 1.88, M.alu, -1.26, 1.42, 0);
  for (let i = 0; i < 6; i++) B(deckG, 1.98, 0.03, 0.06, M.aluD, -1.26, 1.48, -0.75 + i * 0.30);
  // Foldable rescue stretcher frame on port side
  B(deckG, 1.82, 0.09, 0.66, M.orange, -1.24, 1.58, -0.44);
  for (const sz of [-0.76, -0.12]) CX(deckG, 0.032, 0.032, 1.96, M.chrome, -1.24, 1.56, sz, 10);
  for (const sx of [-1.72, -1.24, -0.76]) B(deckG, 0.09, 0.04, 0.68, M.dark, sx, 1.63, -0.44); // patient straps
  // Waterproof orange rescue/trauma equipment box on starboard side
  B(deckG, 1.12, 0.42, 0.64, M.orange, -1.36, 1.68, 0.48);
  B(deckG, 1.16, 0.08, 0.68, M.redD, -1.36, 1.90, 0.48);
  B(deckG, 0.06, 0.18, 0.18, M.white, -0.79, 1.68, 0.48); // white medical cross emblem
  // 4 stainless tie-down cleats
  for (const cx of [-2.18, -0.36]) for (const cz of [-0.88, 0.88]) B(deckG, 0.18, 0.06, 0.07, M.chrome, cx, 1.50, cz);
  B(deckG, 1.55, 0.55, 1.25, M.pick, -1.28, 1.68, 0);

  // 11. Tubular Roll Cage & Safety Railings (rollCage)
  const { inner: cageG } = makePart("rollCage");
  // 4 ROPS posts + overhead crossbars
  for (const s of [-0.88, 0.88]) {
    // Mounting base plates bolted to hull gunwale
    B(cageG, 0.22, 0.06, 0.18, M.steel, 1.32, 1.44, s);
    B(cageG, 0.22, 0.06, 0.18, M.steel, -0.22, 1.44, s);
    // Front A-pillar angled back
    const ap = C(cageG, 0.045, 0.045, 1.06, M.dark, 1.14, 1.90, s, 12);
    ap.rotation.z = 0.32;
    // Main B-pillar upright
    C(cageG, 0.050, 0.050, 1.00, M.dark, -0.22, 1.92, s, 12);
    // Top longitudinal rail
    CX(cageG, 0.045, 0.045, 1.24, M.dark, 0.38, 2.38, s, 12);
    // Rear diagonal brace to deck
    const rb = C(cageG, 0.040, 0.040, 1.16, M.dark, -0.78, 1.90, s, 10);
    rb.rotation.z = -0.82;
    // Side rescue-deck safety grab rail
    CX(cageG, 0.032, 0.032, 1.88, M.chrome, -1.24, 1.86, s * 1.04, 10);
    for (const px of [-2.12, -1.24, -0.36]) C(cageG, 0.028, 0.028, 0.42, M.chrome, px, 1.65, s * 1.04, 8);
  }
  // Overhead roof crossbars
  CZ(cageG, 0.045, 0.045, 1.82, M.dark, 0.96, 2.38, 0, 12);
  CZ(cageG, 0.045, 0.045, 1.82, M.dark, -0.22, 2.38, 0, 12);
  // Roof red/white LED emergency lightbar + twin forward floodlights
  B(cageG, 0.24, 0.14, 1.18, M.white, 0.42, 2.48, 0);
  for (const s of [-0.40, 0.40]) B(cageG, 0.25, 0.13, 0.36, M.ledR, 0.42, 2.48, s);
  for (const s of [-0.52, 0.52]) {
    B(cageG, 0.12, 0.11, 0.18, M.dark, 1.02, 2.46, s);
    B(cageG, 0.04, 0.09, 0.15, M.ledW, 1.08, 2.46, s);
  }
  B(cageG, 1.55, 0.55, 1.65, M.pick, 0.40, 2.40, 0);

  // 12. Bow Electric Winch & Tow Points (bowWinch)
  const { inner: winchG } = makePart("bowWinch");
  // Heavy tubular steel front brush guard & bumper bolted to bow
  CZ(winchG, 0.055, 0.055, 2.06, M.dark, 2.74, 1.00, 0, 12);
  CZ(winchG, 0.045, 0.045, 1.88, M.dark, 2.72, 1.32, 0, 12);
  for (const s of [-0.84, -0.38, 0.38, 0.84]) {
    C(winchG, 0.042, 0.042, 0.38, M.dark, 2.73, 1.16, s, 10);
    B(winchG, 0.28, 0.08, 0.08, M.steel, 2.58, 1.00, s);
  }
  // Winch mounting cradle, motor housing & cable drum
  B(winchG, 0.36, 0.10, 0.72, M.steel, 2.66, 0.94, 0);
  CZ(winchG, 0.13, 0.13, 0.36, M.aluD, 2.68, 1.08, 0, 16); // wound cable drum
  CZ(winchG, 0.14, 0.14, 0.18, M.dark, 2.68, 1.08, -0.28, 14); // winch motor
  // Roller fairlead & red forged tow hook
  B(winchG, 0.08, 0.16, 0.34, M.chrome, 2.86, 1.08, 0);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 16, Math.PI * 1.45), M.red);
  hook.position.set(2.96, 1.06, 0); winchG.add(hook);
  // Twin red bow recovery shackles
  for (const s of [-0.62, 0.62]) {
    const sh = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.024, 8, 14), M.red);
    sh.position.set(2.84, 0.96, s); sh.rotation.y = Math.PI / 2; winchG.add(sh);
  }
  B(winchG, 0.75, 0.72, 2.15, M.pick, 2.74, 1.12, 0);

  // Register meshes to parts
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · LAND DRIVE ON 8×8 BALLOON TYRES", "#dc2626", 0, 0.88, 0, 0.25),
    mkLabel40(lbL, "2 · WATER ENTRY DOWN THE RAMP", "#f97316", 0, 0.88, 0, 0.25),
    mkLabel40(lbL, "3 · SEALED HULL FLOATS AT WATERLINE", "#0284c7", 0, 0.88, 0, 0.25),
    mkLabel40(lbL, "4 · PADDLE TYRES & WATER-JET THRUST", "#0ea5e9", 0, 0.88, 0, 0.25),
    mkLabel40(lbL, "5 · JET NOZZLE & SKID STEERING", "#7c3aed", 0, 0.88, 0, 0.25),
    mkLabel40(lbL, "6 · BILGE PUMPING & BANK EXIT", "#16a34a", 0, 0.88, 0, 0.25),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeAmphibiousVehicleHud();

  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.20, 0], 0.74, [0.58, 0.36, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.20, 0], 0.68, [0.58, 0.36, 1.0]]);

  return {
    K, deskLift: 0.16, deskZoom: 1.42, mobZoom: 1.14, stepBox: 1.85, closeup: "waterJet", closeDir: [-0.62, 0.30, 0.92], steps: AMPH_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      sealedHull: [0, -0.55, 0], balloonTyres: [0, -0.35, 1.05], axleSeals: [0, -0.80, 0],
      chainDrive: [0, 0.25, -1.05], engineBay: [-0.35, 0.85, -0.55], waterJet: [-1.20, -0.10, 0],
      steeringNozzle: [-1.85, -0.05, 0], bilgePump: [0.40, 0.35, 1.15], operatorDeck: [0.75, 0.95, 0],
      rescueDeck: [-0.65, 1.10, 0.45], rollCage: [0, 1.45, 0], bowWinch: [1.35, 0.10, 0],
    },
    animate(t) {
      const p = ((t % AMPH_T) + AMPH_T) % AMPH_T;
      const S = amphState(p);
      // Vehicle kinematic pose
      vehD.position.set(S.posX, S.posY, 0);
      vehD.rotation.set(0, S.yaw, S.pitch);
      nozzleD.rotation.set(0, S.nozzleDeg * Math.PI / 180, 0);

      // Spin 8 tyres (differential L/R during skid-steer phase) & sprockets
      const wSpinL = -S.tc * 3.8 * S.wheelL;
      const wSpinR = -S.tc * 3.8 * S.wheelR;
      wheelsL.forEach((w) => { w.rotation.z = wSpinL; });
      wheelsR.forEach((w) => { w.rotation.z = wSpinR; });
      sprockets.forEach(({ sp, s }) => { sp.rotation.z = s < 0 ? wSpinL : wSpinR; });

      // Spin water-jet bronze impeller & scale water-jet thrust plume
      impG.rotation.x = S.tc * (4 + S.jetThrust * 28);
      plumeG.visible = S.jetThrust > 0.06;
      const ps = 0.45 + S.jetThrust * 0.85 + 0.08 * Math.sin(S.tc * 18);
      plumeG.scale.set(ps, 0.7 + S.jetThrust * 0.45, 0.7 + S.jetThrust * 0.45);
      plume.material.opacity = 0.35 + S.jetThrust * 0.52;
      plumeCore.material.opacity = 0.30 + S.jetThrust * 0.45;

      // Bilge pump discharge stream
      bilgeStream.visible = S.bilgeOn > 0.05;
      bilgeStream.material.opacity = 0.75 * S.bilgeOn;

      // Cockpit control levers tilt with steering
      leverL.rotation.z = -0.15 + S.nozzleDeg * 0.008;
      leverR.rotation.z = -0.15 - S.nozzleDeg * 0.008;

      // Animated water ripples
      ripples.forEach((rp, k) => {
        rp.position.x = -1.6 + ((k * 0.58 + S.tc * (0.25 + S.jetThrust * 0.4)) % 3.2);
        rp.position.y = 0.165 + 0.012 * Math.sin(S.tc * 4 + k);
      });

      // Roof LED emergency lightbar flash
      M.ledR.emissiveIntensity = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(S.tc * 10));

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 32);

      // Sync detached part inner groups to vehD / nozzleD so explode offsets remain clean
      RG.updateMatrixWorld(true);
      const follow = (inner, dummy) => {
        inner.matrix.copy(RG.matrixWorld).invert().multiply(dummy.matrixWorld);
        inner.matrix.decompose(inner.position, inner.quaternion, inner.scale);
      };
      for (const g of [hullG, tyreG, axleG, chainG, engG, jetG, bilgeG, cabG, deckG, cageG, winchG]) follow(g, vehD);
      follow(nozG, nozzleD);

      hud.draw(p);
    },
  };
}

// ── v102: Amphibious Tour Bus (水陸兩用巴士 — amphibiousBus) ──
export function buildAmphibiousBus() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.118;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    aqua:     new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.28, metalness: 0.22 }),
    aquaD:    new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.38, metalness: 0.26 }),
    navy:     new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.44, metalness: 0.32 }),
    navyD:    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.56, metalness: 0.30 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.30, metalness: 0.12 }),
    yellow:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.16 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.36, metalness: 0.14 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.22 }),
    green:    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.34, metalness: 0.22 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 }),
    aluD:     new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.40, metalness: 0.66 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.36, metalness: 0.80 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 }),
    bronze:   new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.85 }),
    rubber:   new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.64, metalness: 0.26 }),
    seat:     new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.68, metalness: 0.08 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.08, metalness: 0.10, transparent: true, opacity: 0.44 }),
    water:    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.14, metalness: 0.10, transparent: true, opacity: 0.56 }),
    foam:     new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.25, metalness: 0.05, transparent: true, opacity: 0.82 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, metalness: 0.04 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.position.set(x, y, z); g.add(o); return o; };
  const CX = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.z = Math.PI / 2; return o; };
  const CZ = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.x = Math.PI / 2; return o; };

  const partGroups = new Map();
  const mkPart = (id) => {
    const outer = new THREE.Group();
    RG.add(outer);
    const inner = new THREE.Group();
    outer.add(inner);
    K.parts[id] = { obj: outer, meshes: [] };
    partGroups.set(outer, id);
    return inner;
  };

  // Fixed scene environment: harbor concrete slipway on -X, water basin on +X
  const envG = new THREE.Group(); RG.add(envG);
  // Concrete road slab on -X
  B(envG, 4.0, 0.24, 5.4, M.concrete, -3.4, -0.12, 0);
  // Concrete slipway ramp sloping into water
  const rampShape = new THREE.Shape();
  rampShape.moveTo(-1.4, 0.0); rampShape.lineTo(1.2, -0.78); rampShape.lineTo(1.2, -1.0); rampShape.lineTo(-1.4, -0.24); rampShape.closePath();
  const rampMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(rampShape, { depth: 5.4, bevelEnabled: false }), M.concrete);
  rampMesh.position.set(0, 0, -2.7); envG.add(rampMesh);
  // Concrete curbs with yellow safety stripes along slipway edges
  for (const s of [-2.55, 2.55]) B(envG, 4.0, 0.14, 0.18, M.yellow, -3.4, 0.07, s);
  // Translucent water basin
  const waterMesh = B(envG, 6.6, 0.22, 5.4, M.water, 1.9, 0.72, 0);
  waterMesh.renderOrder = 2;
  // Animated water ripples
  const ripples = [];
  for (let i = 0; i < 6; i++) {
    const rp = B(envG, 0.58, 0.025, 0.20, M.foam, -0.6 + i * 0.9, 0.84, (i % 2 === 0 ? 1 : -1) * (1.25 + (i % 3) * 0.35));
    ripples.push(rp);
  }

  // Kinematic hierarchy dummies (parts follow these so Exploded View offsets stay clean)
  const busD = new THREE.Group(); RG.add(busD);
  const defD = new THREE.Group(); defD.position.set(3.45, 1.42, 0); busD.add(defD);
  const rudD = new THREE.Group(); rudD.position.set(-3.68, 0.68, 0); busD.add(rudD);
  const stairsD = new THREE.Group(); stairsD.position.set(-3.55, 1.46, 0.88); busD.add(stairsD);

  // ── 1. SEALED BOAT HULL & KEEL (sealedHull) ──
  const hullG = mkPart("sealedHull");
  // Main extruded V-bow marine hull profile (X = -3.65 to +3.68, Y = 0.48 to 1.48)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.62, 0.56);
  hullShape.lineTo(2.45, 0.52);
  hullShape.lineTo(3.52, 0.96);
  hullShape.lineTo(3.66, 1.48);
  hullShape.lineTo(-3.62, 1.48);
  hullShape.closePath();
  const hullBody = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape, { depth: 1.96, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 }), M.navy);
  hullBody.position.set(0, 0, -0.98); hullG.add(hullBody);
  // Lower keel bar & twin longitudinal chine strakes
  B(hullG, 5.95, 0.10, 0.18, M.navyD, -0.58, 0.47, 0);
  for (const s of [-0.94, 0.94]) {
    B(hullG, 6.20, 0.08, 0.10, M.navyD, -0.45, 0.66, s);
    // Painted red waterline boot-top stripe
    B(hullG, 6.86, 0.09, 0.04, M.red, -0.08, 1.00, s * 1.08);
    // Heavy black rubber gunwale rub-rail
    B(hullG, 7.22, 0.09, 0.09, M.rubber, 0.02, 1.46, s * 1.09);
  }
  // Welded side hull stiffening ribs & bow prow bumper
  for (let x = -3.0; x <= 2.4; x += 0.9) {
    for (const s of [-1.02, 1.02]) B(hullG, 0.06, 0.66, 0.05, M.aquaD, x, 1.12, s);
  }
  B(hullG, 0.14, 0.56, 1.98, M.rubber, 3.66, 1.24, 0);
  // Stern transom plate & twin exhaust/drain bosses
  B(hullG, 0.10, 0.88, 1.96, M.navyD, -3.65, 1.02, 0);
  // Bow splash spray foam (animated during splashdown)
  const splashG = new THREE.Group(); splashG.position.set(3.55, 0.88, 0); hullG.add(splashG);
  const splashMeshes = [];
  for (const s of [-0.95, -0.55, 0, 0.55, 0.95]) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), M.foam);
    sp.position.set(0.15 - Math.abs(s) * 0.12, 0.10, s);
    sp.scale.set(1.2, 0.9, 1.1);
    splashG.add(sp); splashMeshes.push(sp);
  }
  B(hullG, 7.2, 0.96, 2.16, M.pick, 0, 0.98, 0);

  // ── 2. TRUCK CHASSIS & 6-WHEEL AXLES (truckChassis) ──
  const chasG = mkPart("truckChassis");
  // Heavy C-channel ladder frame rails & crossmembers
  for (const s of [-0.48, 0.48]) B(chasG, 6.20, 0.16, 0.12, M.dark, -0.15, 0.58, s);
  for (const x of [-2.8, -1.6, -0.4, 0.8, 2.0]) B(chasG, 0.12, 0.12, 0.96, M.steel, x, 0.58, 0);
  // Front steer axle (x = +2.10) + Dual-tire rear drive axles (x = -1.35, -2.35)
  const wheels = [];
  const axleXs = [2.10, -1.30, -2.32];
  for (let ai = 0; ai < axleXs.length; ai++) {
    const ax = axleXs[ai];
    // Axle tube + differential pumpkin + waterproof hull pass-through bellows
    CZ(chasG, 0.085, 0.085, 1.98, M.steel, ax, 0.44, 0, 12);
    if (ai > 0) {
      const diff = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), M.dark);
      diff.position.set(ax, 0.44, 0); chasG.add(diff);
    }
    for (const s of [-0.88, 0.88]) {
      // Leaf spring pack & shackle brackets
      B(chasG, 0.82, 0.08, 0.10, M.steel, ax, 0.54, s * 0.58);
      CZ(chasG, 0.13, 0.13, 0.14, M.yellow, ax, 0.44, s * 0.88, 12); // waterproof axle seal collar
      // Tire(s): single front, dual rear
      const zOffs = ai === 0 ? [s * 1.12] : [s * 1.04, s * 1.32];
      for (const zPos of zOffs) {
        const wg = new THREE.Group(); wg.position.set(ax, 0.44, zPos); chasG.add(wg);
        const tire = CZ(wg, 0.44, 0.44, 0.24, M.rubber, 0, 0, 0, 20);
        // Tire tread blocks
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * TAU;
          const lug = B(wg, 0.07, 0.04, 0.25, M.dark, Math.cos(ang) * 0.43, Math.sin(ang) * 0.43, 0);
          lug.rotation.z = ang + Math.PI / 2;
        }
        CZ(wg, 0.25, 0.25, 0.25, M.alu, 0, 0, 0, 16);
        CZ(wg, 0.11, 0.11, 0.27, M.steel, 0, 0, 0, 12);
        // 6 lug nuts
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU;
          CZ(wg, 0.022, 0.022, 0.28, M.chrome, Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0, 6);
        }
        wheels.push(wg);
      }
    }
  }
  B(chasG, 5.4, 0.86, 2.58, M.pick, -0.1, 0.46, 0);

  // ── 3. PANORAMIC PASSENGER CABIN (passengerCabin) ──
  const cabG = mkPart("passengerCabin");
  // Lower side body skirt (bright ocean turquoise + sunny yellow accent band)
  for (const s of [-0.95, 0.95]) {
    B(cabG, 5.40, 0.52, 0.08, M.aqua, -0.68, 1.74, s);
    B(cabG, 5.42, 0.11, 0.09, M.yellow, -0.68, 1.62, s * 1.01);
  }
  // Cabin deck floor & rear bulkhead wall
  B(cabG, 5.38, 0.08, 1.88, M.aluD, -0.68, 1.50, 0);
  B(cabG, 0.10, 1.24, 1.94, M.aqua, -3.38, 2.10, 0);
  // Structural window pillars (7 pairs)
  for (let x = -3.34; x <= 2.02; x += 0.89) {
    for (const s of [-0.94, 0.94]) B(cabG, 0.09, 0.78, 0.09, M.white, x, 2.34, s);
  }
  // Panoramic tinted glass windows (both sides + rear)
  for (const s of [-0.94, 0.94]) B(cabG, 5.32, 0.68, 0.03, M.glass, -0.68, 2.34, s);
  B(cabG, 0.03, 0.56, 1.44, M.glass, -3.39, 2.34, 0);
  // Curved white tour-bus roof & AC condenser pods
  B(cabG, 6.72, 0.12, 1.96, M.white, -0.02, 2.76, 0);
  B(cabG, 6.42, 0.08, 1.64, M.white, -0.02, 2.84, 0);
  // Roof HVAC unit with twin grilles
  B(cabG, 1.35, 0.18, 1.02, M.alu, -0.80, 2.94, 0);
  B(cabG, 1.15, 0.04, 0.82, M.dark, -0.80, 3.03, 0);
  // 5 rows of contoured passenger tour seats (left & right of center aisle)
  for (let row = 0; row < 5; row++) {
    const sx = -2.75 + row * 0.96;
    for (const s of [-0.56, 0.56]) {
      B(cabG, 0.44, 0.10, 0.58, M.seat, sx, 1.76, s);
      B(cabG, 0.10, 0.52, 0.56, M.seat, sx - 0.18, 2.02, s);
      B(cabG, 0.08, 0.14, 0.34, M.yellow, sx - 0.18, 2.32, s); // headrest cover
      B(cabG, 0.06, 0.24, 0.06, M.dark, sx, 1.62, s); // seat pedestal
    }
  }
  // Destination brow sign above front windshield
  B(cabG, 0.18, 0.22, 1.56, M.navyD, 3.24, 2.66, 0);
  B(cabG, 0.04, 0.12, 1.24, M.yellow, 3.33, 2.66, 0);
  B(cabG, 5.5, 1.48, 2.05, M.pick, -0.68, 2.22, 0);

  // ── 4. DRIVER CAB & MARINE HELM (driverHelm) ──
  const helmG = mkPart("driverHelm");
  // Front cab nose cowling & headlights
  B(helmG, 1.32, 0.54, 1.92, M.aqua, 2.66, 1.75, 0);
  B(helmG, 1.34, 0.11, 1.94, M.yellow, 2.66, 1.62, 0);
  for (const s of [-0.66, 0.66]) {
    CX(helmG, 0.10, 0.10, 0.08, M.white, 3.34, 1.74, s, 12); // headlight
    B(helmG, 0.06, 0.08, 0.18, M.orange, 3.34, 1.60, s); // turn signal
  }
  // Sloped panoramic front windshield & A-pillars
  const ws = B(helmG, 0.05, 0.78, 1.80, M.glass, 3.22, 2.28, 0);
  ws.rotation.z = 0.20;
  for (const s of [-0.92, 0.92]) {
    const ap = B(helmG, 0.10, 0.80, 0.10, M.white, 3.20, 2.28, s);
    ap.rotation.z = 0.20;
    // Wing mirror on tubular arm
    B(helmG, 0.24, 0.04, 0.04, M.dark, 3.32, 2.34, s * 1.12);
    B(helmG, 0.08, 0.30, 0.14, M.dark, 3.40, 2.26, s * 1.24);
  }
  // Dashboard, bus steering wheel, marine helm throttle & captain seat
  B(helmG, 0.42, 0.36, 1.78, M.dark, 2.94, 1.84, 0);
  B(helmG, 0.30, 0.12, 0.62, M.steel, 2.86, 2.04, -0.36); // marine instrument cluster
  const swCol = C(helmG, 0.035, 0.035, 0.46, M.steel, 2.74, 1.98, -0.45, 10);
  swCol.rotation.z = 0.55;
  const swRim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 16), M.rubber);
  swRim.position.set(2.62, 2.12, -0.45); swRim.rotation.y = Math.PI / 2; swRim.rotation.x = 0.55; helmG.add(swRim);
  // Marine throttle & rudder helm lever (animated)
  const helmLever = B(helmG, 0.04, 0.26, 0.04, M.chrome, 2.76, 2.10, 0.04);
  const helmKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), M.red);
  helmKnob.position.set(0, 0.13, 0); helmLever.add(helmKnob);
  // Captain seat
  B(helmG, 0.44, 0.12, 0.48, M.dark, 2.32, 1.78, -0.45);
  B(helmG, 0.10, 0.56, 0.46, M.dark, 2.14, 2.06, -0.45);
  B(helmG, 1.50, 1.32, 2.24, M.pick, 2.72, 2.10, 0);

  // ── 5. HINGED BOW WAVE DEFLECTOR (bowDeflector) ──
  const defG = mkPart("bowDeflector");
  // Heavy marine V-shaped splash plate hinged at bow (follows defD!)
  B(defG, 0.08, 0.72, 1.88, M.yellow, 0.10, 0.34, 0);
  // Side wing gussets & stiffening ribs
  for (const s of [-0.90, -0.45, 0, 0.45, 0.90]) B(defG, 0.14, 0.68, 0.05, M.aquaD, 0.04, 0.34, s);
  // Top lip deflector curl
  const lip = B(defG, 0.16, 0.08, 1.88, M.orange, 0.16, 0.70, 0);
  lip.rotation.z = -0.35;
  // Twin hinge knuckles & hydraulic fold cylinders
  for (const s of [-0.62, 0.62]) {
    CZ(defG, 0.075, 0.075, 0.22, M.steel, 0, 0, s, 12);
    C(defG, 0.045, 0.045, 0.44, M.chrome, -0.06, 0.22, s, 10);
  }
  B(defG, 0.62, 0.95, 2.08, M.pick, 0.10, 0.38, 0);

  // ── 6. TRANSMISSION & MARINE PTO GEARBOX (ptoGearbox) ──
  const ptoG = mkPart("ptoGearbox");
  // Diesel engine block & truck main gearbox inside central hull bay (visible cutaway on both sides)
  B(ptoG, 1.18, 0.56, 0.72, M.steel, 0.55, 0.94, 0);
  B(ptoG, 0.95, 0.14, 0.62, M.red, 0.55, 1.24, 0); // red valve cover
  // Marine PTO transfer case (orange-bronze housing)
  B(ptoG, 0.62, 0.48, 0.64, M.orange, -0.35, 0.88, 0);
  // Animated PTO dog-clutch coupling collar & driveshaft to stern
  const ptoCollar = CX(ptoG, 0.13, 0.13, 0.26, M.yellow, -0.78, 0.76, 0, 14);
  const ptoShaft = CX(ptoG, 0.055, 0.055, 2.45, M.chrome, -1.95, 0.70, 0, 12);
  // Side inspection access panels on hull sides so user can always click PTO cleanly
  for (const s of [-1.03, 1.03]) {
    B(ptoG, 0.78, 0.38, 0.06, M.orange, -0.35, 1.18, s);
    B(ptoG, 0.64, 0.26, 0.07, M.dark, -0.35, 1.18, s * 1.01);
  }
  B(ptoG, 2.15, 0.78, 2.24, M.pick, -0.15, 1.02, 0);

  // ── 7. STERN PROPELLER & TUNNEL DRIVE (sternPropeller) ──
  const propG = mkPart("sternPropeller");
  // Watertight stern tube, stuffing box & P-bracket strut
  CX(propG, 0.11, 0.11, 0.52, M.bronze, -3.52, 0.66, 0, 14);
  B(propG, 0.12, 0.38, 0.08, M.steel, -3.56, 0.86, 0);
  // Protective Kort-style bronze/steel half-shroud ring
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 10, 24), M.aquaD);
  shroud.position.set(-3.84, 0.66, 0); shroud.rotation.y = Math.PI / 2; propG.add(shroud);
  // Spinning 4-blade bronze marine propeller
  const propSpinG = new THREE.Group(); propSpinG.position.set(-3.84, 0.66, 0); propG.add(propSpinG);
  CX(propSpinG, 0.09, 0.06, 0.22, M.bronze, 0, 0, 0, 14);
  for (let k = 0; k < 4; k++) {
    const bg = new THREE.Group(); bg.rotation.x = (k / 4) * TAU;
    const bl = B(bg, 0.04, 0.28, 0.12, M.bronze, 0, 0.18, 0);
    bl.rotation.y = 0.42; propSpinG.add(bg);
  }
  // Animated frothy prop-wash wake behind propeller
  const wakeG = new THREE.Group(); wakeG.position.set(-4.02, 0.66, 0); propG.add(wakeG);
  const wakeOuter = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 14, 1, true), M.foam);
  wakeOuter.rotation.z = -Math.PI / 2; wakeOuter.position.x = -0.68; wakeG.add(wakeOuter);
  const wakeCore = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.05, 12, 1, true), M.water);
  wakeCore.rotation.z = -Math.PI / 2; wakeCore.position.x = -0.52; wakeG.add(wakeCore);
  B(propG, 0.95, 0.88, 1.05, M.pick, -3.76, 0.72, 0);

  // ── 8. TWIN RUDDERS & STEERING TILLER (twinRudder) ──
  const rudG = mkPart("twinRudder");
  // Follows rudD (pivoted at -3.68, 0.68, 0), twin rudder blades on left/right of prop wake
  for (const s of [-0.34, 0.34]) {
    C(rudG, 0.04, 0.04, 0.64, M.chrome, -0.36, 0.18, s, 10); // rudder stock
    B(rudG, 0.34, 0.46, 0.05, M.red, -0.52, -0.02, s); // hydrodynamic rudder blade
    B(rudG, 0.18, 0.05, 0.06, M.steel, -0.30, 0.46, s); // tiller arm
  }
  // Connecting tie-bar & hydraulic steering ram
  CZ(rudG, 0.032, 0.032, 0.72, M.yellow, -0.22, 0.46, 0, 10);
  B(rudG, 0.72, 0.78, 1.08, M.pick, -0.42, 0.14, 0);

  // ── 9. DUAL BILGE PUMPS & WATERLINE DRAIN (bilgeSystem) ──
  const bilgeG = mkPart("bilgeSystem");
  // Twin visible bilge pump housings & discharge manifold on starboard & port mid-hull
  for (const s of [-1.01, 1.01]) {
    C(bilgeG, 0.10, 0.11, 0.24, M.aqua, 0.78, 1.12, s * 0.96, 12);
    C(bilgeG, 0.11, 0.11, 0.07, M.yellow, 0.78, 0.98, s * 0.96, 12); // strainer base
    CZ(bilgeG, 0.055, 0.055, 0.12, M.bronze, 0.98, 1.24, s * 1.02, 12); // thru-hull scupper port
    B(bilgeG, 0.22, 0.05, 0.05, M.alu, 0.88, 1.24, s * 0.98);
  }
  // Animated bilge discharge water arc (starboard side)
  const bilgeArc = new THREE.Mesh(new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([new THREE.Vector3(0.98, 1.24, 1.08), new THREE.Vector3(1.06, 1.22, 1.48), new THREE.Vector3(1.12, 0.86, 1.78)]),
    14, 0.042, 8, false
  ), M.foam);
  bilgeG.add(bilgeArc);
  B(bilgeG, 0.72, 0.58, 2.28, M.pick, 0.88, 1.14, 0);

  // ── 10. RAISED AIR INTAKE & EXHAUST SNORKEL (raisedSnorkel) ──
  const snkG = mkPart("raisedSnorkel");
  // Left = tall raised engine air intake snorkel with mushroom rain cap; Right = vertical exhaust stack with perforated heat shield
  // Air intake snorkel (z = -0.88, x = -3.48)
  C(snkG, 0.075, 0.075, 1.78, M.dark, -3.48, 2.34, -0.82, 12);
  C(snkG, 0.15, 0.11, 0.14, M.yellow, -3.48, 3.24, -0.82, 14); // rain cap
  // Exhaust stack with chrome perforated heat shield (z = +0.82, x = -3.48)
  C(snkG, 0.07, 0.07, 1.66, M.steel, -3.48, 2.28, 0.82, 12);
  C(snkG, 0.105, 0.105, 0.92, M.chrome, -3.48, 2.20, 0.82, 14);
  // Curved exhaust tip & mounting clamps to rear bulkhead
  const exTip = C(snkG, 0.068, 0.068, 0.22, M.steel, -3.55, 3.12, 0.82, 10);
  exTip.rotation.z = 0.65;
  for (const y of [1.82, 2.58]) {
    for (const s of [-0.82, 0.82]) B(snkG, 0.22, 0.06, 0.14, M.steel, -3.42, y, s);
  }
  B(snkG, 0.58, 1.92, 2.02, M.pick, -3.48, 2.38, 0);

  // ── 11. RETRACTABLE BOARDING STAIRS (boardingStairs) ──
  const stairG = mkPart("boardingStairs");
  // Follows stairsD (hinged at -3.55, 1.46, 0.88): deploys smoothly downward onto concrete in Step 6
  for (const s of [-0.28, 0.28]) {
    const rail = B(stairG, 0.06, 1.38, 0.06, M.alu, -0.06, -0.68, s); // stair stringer
    const hand = B(stairG, 0.04, 1.32, 0.04, M.yellow, -0.32, -0.58, s); // yellow handrail
    B(stairG, 0.26, 0.04, 0.04, M.yellow, -0.19, -0.12, s);
    B(stairG, 0.26, 0.04, 0.04, M.yellow, -0.19, -1.16, s);
  }
  for (let i = 0; i < 5; i++) {
    B(stairG, 0.24, 0.045, 0.54, M.aluD, -0.06, -0.20 - i * 0.26, 0);
  }
  B(stairG, 0.68, 1.52, 0.78, M.pick, -0.14, -0.68, 0);

  // ── 12. LIFE RINGS, CLEATS & SAFETY RAILS (lifeEquipment) ──
  const lifeG = mkPart("lifeEquipment");
  // 4 orange-and-white lifebuoy rings mounted on both hull sides
  for (const s of [-1.03, 1.03]) {
    for (const x of [-1.85, 1.35]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.062, 10, 20), M.orange);
      ring.position.set(x, 1.72, s); lifeG.add(ring);
      // 4 white reflective bands around each lifebuoy
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU;
        B(lifeG, 0.07, 0.13, 0.14, M.white, x + Math.cos(a) * 0.22, 1.72 + Math.sin(a) * 0.22, s);
      }
    }
    // Roof-edge stainless safety grab rails
    CX(lifeG, 0.025, 0.025, 5.4, M.chrome, -0.55, 2.92, s * 0.88, 8);
    for (const x of [-3.1, -1.4, 0.3, 2.0]) C(lifeG, 0.022, 0.022, 0.16, M.chrome, x, 2.84, s * 0.88, 8);
    // Bow & stern mooring cleats
    for (const x of [-3.42, 3.22]) {
      B(lifeG, 0.22, 0.04, 0.06, M.chrome, x, 1.54, s * 0.90);
      C(lifeG, 0.025, 0.025, 0.07, M.chrome, x, 1.51, s * 0.90, 8);
    }
  }
  // Port (red) & Starboard (green) navigation lamps + white masthead beacon
  const navP = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), M.red);
  navP.position.set(3.22, 2.86, -0.82); lifeG.add(navP);
  const navS = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), M.green);
  navS.position.set(3.22, 2.86, 0.82); lifeG.add(navS);
  C(lifeG, 0.025, 0.025, 0.32, M.chrome, 2.85, 2.98, 0, 8);
  const navM = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M.white);
  navM.position.set(2.85, 3.16, 0); lifeG.add(navM);
  B(lifeG, 5.8, 0.56, 2.28, M.pick, -0.25, 1.74, 0);
  B(lifeG, 6.2, 0.38, 2.08, M.pick, -0.25, 2.94, 0);

  // Register meshes to parts
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · ROAD DRIVE TO SLIPWAY", "#dc2626", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "2 · BOW DEFLECTOR & SPLASHDOWN", "#f97316", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "3 · SEALED HULL FLOATS AT WATERLINE", "#0284c7", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "4 · PTO ENGAGES STERN PROPELLER", "#d97706", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "5 · TWIN RUDDER STEERING & BILGE", "#7c3aed", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "6 · RAMP EXIT & BOARDING STAIRS", "#16a34a", 0, 0.86, 0, 0.25),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeAmphibiousBusHud();

  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.20, 0], 0.70, [0.56, 0.34, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.20, 0], 0.72, [0.56, 0.34, 1.0]]);

  return {
    K, deskLift: 0.16, deskZoom: 1.46, mobZoom: 1.16, stepBox: 1.92, closeup: "sternPropeller", closeDir: [-0.66, 0.28, 0.90], steps: ABUS_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      sealedHull: [0, -0.58, 0], truckChassis: [0, -1.08, 0], passengerCabin: [0, 0.95, 0],
      driverHelm: [1.18, 0.65, 0], bowDeflector: [1.65, 0.12, 0], ptoGearbox: [0, -0.10, -1.15],
      sternPropeller: [-1.25, -0.25, 0], twinRudder: [-1.85, -0.20, 0], bilgeSystem: [0.45, 0.15, 1.20],
      raisedSnorkel: [-1.15, 0.95, -0.55], boardingStairs: [-1.25, 0.20, 1.05], lifeEquipment: [0, 1.38, 0.55],
    },
    animate(t) {
      const p = ((t % ABUS_T) + ABUS_T) % ABUS_T;
      const S = abusState(p);
      // Bus kinematic pose
      busD.position.set(S.posX, S.posY, 0);
      busD.rotation.set(0, S.yaw, S.pitch);
      // Hinged bow wave deflector tilts forward (-Z rotation) when deployed
      defD.rotation.set(0, 0, -S.defFold * 1.08);
      // Twin rudders swing ±28°
      rudD.rotation.set(0, (S.rudderDeg * Math.PI) / 180, 0);
      // Boarding stairs fold flat against stern when stowed, swing down when deployed
      stairsD.rotation.set(0, 0, (1 - S.stairsOut) * 1.48);

      // Spin 6 road wheels
      const wAng = -S.tc * 4.4 * S.wheelSpd;
      wheels.forEach((w) => { w.rotation.z = wAng; });

      // PTO clutch collar slides aft when marine mode engaged; spin shaft & 4-blade bronze propeller
      ptoCollar.position.x = -0.78 - 0.14 * S.ptoMode;
      const propAng = S.tc * (2 + (S.propRpm / 1800) * 32);
      ptoShaft.rotation.x = propAng;
      propSpinG.rotation.x = propAng;

      // Prop-wash wake
      wakeG.visible = S.propRpm > 250;
      const ws = 0.40 + (S.propRpm / 1800) * 0.95 + 0.08 * Math.sin(S.tc * 16);
      wakeG.scale.set(ws, 0.65 + (S.propRpm / 1800) * 0.45, 0.65 + (S.propRpm / 1800) * 0.45);
      wakeOuter.material.opacity = 0.30 + (S.propRpm / 1800) * 0.52;
      wakeCore.material.opacity = 0.25 + (S.propRpm / 1800) * 0.45;

      // Splashdown bow spray
      splashG.visible = S.splash > 0.05;
      splashMeshes.forEach((sp, k) => {
        const sc = 0.35 + S.splash * (1.1 + 0.25 * Math.sin(S.tc * 14 + k));
        sp.scale.set(sc * 1.2, sc * 0.9, sc);
        sp.position.y = 0.08 + S.splash * 0.42 + 0.08 * Math.sin(S.tc * 12 + k);
      });

      // Bilge pump discharge arc
      bilgeArc.visible = S.bilgeOn > 0.05;
      bilgeArc.material.opacity = 0.78 * S.bilgeOn;

      // Marine helm lever tilts with prop/rudder
      helmLever.rotation.z = -0.25 * S.ptoMode;
      helmLever.rotation.x = (S.rudderDeg * Math.PI) / 360;

      // Water ripples
      ripples.forEach((rp, k) => {
        rp.position.x = -0.8 + ((k * 0.95 + S.tc * (0.28 + (S.propRpm / 1800) * 0.45)) % 5.4);
        rp.position.y = 0.84 + 0.015 * Math.sin(S.tc * 4 + k);
      });

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 32);

      // Sync detached part inner groups to kinematic dummies
      RG.updateMatrixWorld(true);
      const follow = (inner, dummy) => {
        inner.matrix.copy(RG.matrixWorld).invert().multiply(dummy.matrixWorld);
        inner.matrix.decompose(inner.position, inner.quaternion, inner.scale);
      };
      for (const g of [hullG, chasG, cabG, helmG, ptoG, propG, bilgeG, snkG, lifeG]) follow(g, busD);
      follow(defG, defD);
      follow(rudG, rudD);
      follow(stairG, stairsD);

      hud.draw(p);
    },
  };
}

// ── v103: Towbarless Aircraft Pushback Tug (飛機牽引車 — aircraftTug) ──
export function buildAircraftTug() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.122;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    yellow:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.18 }),
    yellowD:  new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.42, metalness: 0.22 }),
    slate:    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.54, metalness: 0.36 }),
    slateL:   new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.40 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.26, metalness: 0.14 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.30, metalness: 0.20 }),
    navy:     new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.44, metalness: 0.30 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.18 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34, metalness: 0.16 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.20, metalness: 0.10, emissive: 0xf59e0b, emissiveIntensity: 0.65 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 }),
    aluD:     new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.38, metalness: 0.68 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.36, metalness: 0.80 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.12, metalness: 0.94 }),
    rubber:   new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.46 }),
    tarmac:   new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92, metalness: 0.04 }),
    stripe:   new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.65, metalness: 0.04 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.position.set(x, y, z); g.add(o); return o; };
  const CX = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.z = Math.PI / 2; return o; };
  const CZ = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.x = Math.PI / 2; return o; };

  const partGroups = new Map();
  const mkPart = (id) => {
    const outer = new THREE.Group();
    RG.add(outer);
    const inner = new THREE.Group();
    outer.add(inner);
    K.parts[id] = { obj: outer, meshes: [] };
    partGroups.set(outer, id);
    return inner;
  };

  // Fixed airport apron tarmac slab with yellow taxiway lead-in centerline & nose-wheel stop bar
  const envG = new THREE.Group(); RG.add(envG);
  B(envG, 9.2, 0.16, 4.6, M.tarmac, 0.0, -0.08, 0);
  // Yellow centerline & curved pushback lead-out line
  B(envG, 8.6, 0.02, 0.10, M.stripe, 0.0, 0.01, 0);
  // Nose-wheel stop bar & clearance stripes
  B(envG, 0.10, 0.02, 1.45, M.white, 0.85, 0.012, 0);
  for (const s of [-1.85, 1.85]) B(envG, 8.6, 0.02, 0.08, M.red, 0.0, 0.01, s);

  // Kinematic dummy hierarchy
  const tugD = new THREE.Group(); RG.add(tugD);
  const cabD = new THREE.Group(); cabD.position.set(-2.35, 0.92, 0); tugD.add(cabD);
  const cradleD = new THREE.Group(); cradleD.position.set(0.85, 0.24, 0); tugD.add(cradleD);
  const gateD = new THREE.Group(); gateD.position.set(1.52, 0.56, 0.92); tugD.add(gateD);
  const planeD = new THREE.Group(); RG.add(planeD);
  const gearYawD = new THREE.Group(); gearYawD.position.set(0.85, 0, 0); planeD.add(gearYawD);
  const pinD = new THREE.Group(); pinD.position.set(0.0, 1.38, 0.28); gearYawD.add(pinD);

  // ── 1. U-SHAPED BALLAST CHASSIS (ballastChassis) ──
  const chasG = mkPart("ballastChassis");
  // Forward heavy steel ballast deck (-3.10 to -0.15)
  B(chasG, 2.95, 0.54, 2.18, M.yellow, -1.62, 0.68, 0);
  B(chasG, 3.05, 0.22, 2.26, M.slate, -1.62, 0.34, 0);
  // Cast-iron ballast counterweight slabs bolted inside forward deck
  for (const x of [-1.15, -0.58]) {
    B(chasG, 0.44, 0.14, 1.72, M.slateL, x, 0.98, 0);
    for (const s of [-0.68, 0.68]) C(chasG, 0.04, 0.04, 0.18, M.chrome, x, 1.02, s, 8);
  }
  // Twin rear U-bay side sponsons wrapping around the airliner nose wheels (-0.15 to +1.55)
  for (const s of [-0.94, 0.94]) {
    B(chasG, 1.78, 0.62, 0.42, M.yellow, 0.68, 0.66, s);
    B(chasG, 1.82, 0.20, 0.46, M.slate, 0.68, 0.32, s);
    // Heavy steel rub-rails & step recesses
    B(chasG, 1.65, 0.08, 0.08, M.steel, 0.68, 0.96, s * 1.12);
    // Rear bumper hazard chevron end caps
    B(chasG, 0.14, 0.52, 0.40, M.red, 1.56, 0.62, s);
    B(chasG, 0.15, 0.16, 0.41, M.white, 1.56, 0.62, s);
  }
  // Front heavy push bumper with tow-eye shackles
  B(chasG, 0.24, 0.42, 2.28, M.slate, -3.14, 0.52, 0);
  for (const s of [-0.72, 0.72]) {
    B(chasG, 0.18, 0.16, 0.26, M.red, -3.26, 0.52, s);
    CZ(chasG, 0.06, 0.06, 0.16, M.steel, -3.28, 0.44, s * 0.5, 10);
  }
  // Cross-brace structural bulkhead between forward deck & U-bay
  B(chasG, 0.24, 0.68, 2.16, M.slateL, -0.18, 0.66, 0);
  // Separate pick boxes for forward deck and twin side sponsons so U-bay interior stays open for clampingArms & liftCradle
  B(chasG, 2.95, 0.78, 2.32, M.pick, -1.65, 0.64, 0);
  B(chasG, 1.65, 0.66, 0.42, M.pick, 0.68, 0.62, -0.94);

  // ── 2. ELEVATING LOW-PROFILE CAB (elevatingCab) ──
  const cabG = mkPart("elevatingCab");
  // Follows cabD (at -2.35, 0.92, 0 + vertical lift)
  // Twin scissor-lift hydraulic legs connecting cab floor to chassis
  const cabLegL = B(chasG, 0.14, 0.42, 0.14, M.steel, -2.35, 0.92, -0.62);
  const cabLegR = B(chasG, 0.14, 0.42, 0.14, M.steel, -2.35, 0.92, 0.62);
  // Cab floor & sloped low-profile body
  B(cabG, 1.48, 0.12, 1.72, M.slate, 0, 0.06, 0);
  B(cabG, 1.38, 0.26, 1.66, M.white, 0.04, 0.24, 0);
  // Roof canopy with yellow airport safety trim
  B(cabG, 1.24, 0.10, 1.62, M.white, 0.10, 0.92, 0);
  B(cabG, 1.26, 0.05, 1.64, M.yellow, 0.10, 0.97, 0);
  // Corner A/B pillars
  for (const s of [-0.76, 0.76]) {
    const aPil = B(cabG, 0.07, 0.64, 0.07, M.slate, -0.52, 0.62, s);
    aPil.rotation.z = -0.24;
    B(cabG, 0.08, 0.60, 0.08, M.slate, 0.64, 0.62, s);
    // Side mirror arms & mirrors
    B(cabG, 0.18, 0.04, 0.22, M.slate, -0.56, 0.74, s * 1.15);
    B(cabG, 0.06, 0.22, 0.12, M.alu, -0.64, 0.68, s * 1.24);
  }
  // Panoramic sloped front windshield, side & rear windows
  const fGlass = B(cabG, 0.05, 0.62, 1.48, M.glass, -0.54, 0.62, 0);
  fGlass.rotation.z = -0.24;
  for (const s of [-0.78, 0.78]) B(cabG, 1.06, 0.54, 0.05, M.glass, 0.08, 0.62, s);
  B(cabG, 0.05, 0.54, 1.48, M.glass, 0.66, 0.62, 0);
  // Interior dual-facing operator seat, steering wheel & joystick console
  B(cabG, 0.34, 0.36, 0.40, M.navy, 0.18, 0.34, 0.26);
  B(cabG, 0.10, 0.42, 0.38, M.navy, 0.32, 0.54, 0.26);
  B(cabG, 0.34, 0.30, 1.32, M.slateL, -0.32, 0.36, 0);
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 16), M.rubber);
  sw.position.set(-0.22, 0.56, 0.26); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0.35; cabG.add(sw);
  // Roof AC pod
  B(cabG, 0.48, 0.12, 0.74, M.alu, 0.26, 1.04, 0);
  B(cabG, 1.62, 1.15, 1.98, M.pick, 0.02, 0.54, 0);

  // ── 3. 4-WHEEL STEERING & PLANETARY DRIVE AXLES (fourWheelSteer) ──
  const steerG = mkPart("fourWheelSteer");
  const wheelPivots = [];
  const wheelSpins = [];
  // Front & rear heavy axle beams + steering tie rods + hydraulic steer rams
  for (const axX of [-2.22, 0.18]) {
    CZ(steerG, 0.11, 0.11, 1.72, M.slate, axX, 0.42, 0, 12); // axle housing
    CZ(steerG, 0.045, 0.045, 1.56, M.chrome, axX + 0.14, 0.38, 0, 10); // steering tie-rod
    CZ(steerG, 0.065, 0.065, 0.62, M.orange, axX - 0.14, 0.40, 0, 10); // hydraulic steer cylinder
    for (const s of [-0.94, 0.94]) {
      // Steering knuckle kingpin housing
      C(steerG, 0.09, 0.09, 0.28, M.steel, axX, 0.42, s * 0.88, 10);
      const piv = new THREE.Group();
      piv.position.set(axX, 0.42, s);
      steerG.add(piv);
      wheelPivots.push({ piv, front: axX < 0 });
      const spin = new THREE.Group();
      piv.add(spin);
      wheelSpins.push(spin);
      // Wide low-profile airport tire + planetary yellow hub + 6 lug bolts
      CZ(spin, 0.42, 0.42, 0.38, M.rubber, 0, 0, 0, 22);
      CZ(spin, 0.24, 0.24, 0.40, M.yellow, 0, 0, 0, 16);
      CZ(spin, 0.13, 0.13, 0.43, M.slate, 0, 0, 0, 12);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        CZ(spin, 0.022, 0.022, 0.44, M.chrome, Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0, 6);
      }
      // Tire tread ribs
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU;
        const rib = B(spin, 0.06, 0.04, 0.39, M.slate, Math.cos(a) * 0.41, Math.sin(a) * 0.41, 0);
        rib.rotation.z = a;
      }
    }
  }
  B(steerG, 3.35, 0.86, 2.38, M.pick, -1.02, 0.42, 0);

  // ── 4. TURBO-DIESEL POWERPACK (dieselPowerpack) ──
  const engG = mkPart("dieselPowerpack");
  // Mounted along left sponson & mid-chassis (-1.15..-0.18, z = -0.96)
  B(engG, 1.32, 0.56, 0.68, M.slateL, -0.82, 1.06, -0.64);
  // Louvered radiator cooling grille on left side
  B(engG, 0.86, 0.40, 0.08, M.navy, -0.82, 1.06, -1.00);
  for (let i = 0; i < 6; i++) B(engG, 0.82, 0.03, 0.10, M.alu, -0.82, 0.90 + i * 0.062, -1.01);
  // Air cleaner canister + turbo intake duct
  CX(engG, 0.14, 0.14, 0.48, M.slate, -1.16, 1.38, -0.74, 14);
  CX(engG, 0.06, 0.06, 0.34, M.orange, -0.80, 1.36, -0.74, 10);
  // Vertical chrome exhaust stack with perforated heat shield
  C(engG, 0.065, 0.065, 1.08, M.steel, -0.34, 1.54, -0.86, 12);
  C(engG, 0.095, 0.095, 0.56, M.chrome, -0.34, 1.48, -0.86, 14);
  const exTip = C(engG, 0.062, 0.062, 0.18, M.steel, -0.40, 2.10, -0.86, 10);
  exTip.rotation.z = 0.60;
  B(engG, 1.52, 1.32, 0.92, M.pick, -0.82, 1.36, -0.72);

  // ── 5. HYDRAULIC PUMP & VALVE MANIFOLD (hydraulicManifold) ──
  const hydG = mkPart("hydraulicManifold");
  // Right-side service bay (-1.15..-0.18, z = +0.68..+1.06)
  B(hydG, 0.92, 0.48, 0.58, M.aluD, -0.74, 1.08, 0.72);
  // Hydrostatic axial-piston pump housing
  CX(hydG, 0.16, 0.16, 0.38, M.blue, -1.02, 1.12, 0.88, 14);
  // Proportional valve block with 4 solenoid coils
  B(hydG, 0.52, 0.18, 0.22, M.steel, -0.54, 1.18, 0.92);
  for (let i = 0; i < 4; i++) C(hydG, 0.042, 0.042, 0.14, M.orange, -0.72 + i * 0.12, 1.32, 0.92, 10);
  // Twin vertical nitrogen hydraulic accumulators
  for (const x of [-0.94, -0.74]) {
    C(hydG, 0.085, 0.085, 0.46, M.red, x, 1.46, 0.58, 14);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), M.red);
    cap.position.set(x, 1.69, 0.58); hydG.add(cap);
  }
  // High-pressure braided hose bundle routed aft along right sponson to cradle
  for (let k = 0; k < 3; k++) {
    const hose = new THREE.Mesh(new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.32, 1.16 - k * 0.06, 0.92),
        new THREE.Vector3(0.20, 0.96 - k * 0.05, 0.96),
        new THREE.Vector3(0.74, 0.86 - k * 0.04, 0.88),
      ]), 12, 0.024, 8, false
    ), M.rubber);
    hydG.add(hose);
  }
  B(hydG, 1.56, 1.05, 0.94, M.pick, -0.52, 1.24, 0.78);

  // ── 6. PIVOTING REAR CAPTURE GATE (captureGate) ──
  const gateG = mkPart("captureGate");
  // Follows gateD (hinged at +1.52, 0.56, +0.92): swings across Z from +0.92 to -0.92 behind nose tires
  C(gateG, 0.09, 0.09, 0.46, M.steel, 0, 0, 0, 12); // heavy vertical hinge pin
  // Main horizontal scoop bar with yellow-black safety stripes
  B(gateG, 0.24, 0.30, 1.88, M.orange, 0, -0.10, -0.94);
  for (let i = 0; i < 4; i++) B(gateG, 0.26, 0.14, 0.16, M.yellow, 0, -0.10, -0.26 - i * 0.44);
  // Rubber tire-contact roller along inner face of gate
  CZ(gateG, 0.10, 0.10, 1.10, M.rubber, -0.14, -0.14, -0.94, 14);
  // Hydraulic gate-lock latch tongue at z = -1.86
  B(gateG, 0.16, 0.18, 0.22, M.chrome, 0, -0.10, -1.88);
  B(gateG, 0.58, 0.56, 2.08, M.pick, -0.05, -0.10, -0.94);

  // ── 7. NOSE-WHEEL CLAMPING ARMS (clampingArms) ──
  const clampG = mkPart("clampingArms");
  // Follows cradleD (at 0.85, 0.24, 0 + vertical lift)
  const clampArmL = new THREE.Group(); clampArmL.position.set(0, 0.16, -0.66); clampG.add(clampArmL);
  const clampArmR = new THREE.Group(); clampArmR.position.set(0, 0.16, 0.66); clampG.add(clampArmR);
  for (const [arm, s] of [[clampArmL, -1], [clampArmR, 1]]) {
    // Articulated steel pinch arm + vertical rubber tire-gripping rollers
    B(arm, 0.72, 0.18, 0.14, M.orange, 0, 0.02, 0);
    for (const rx of [-0.26, 0.26]) {
      C(arm, 0.11, 0.11, 0.28, M.rubber, rx, 0.06, -s * 0.10, 14);
      C(arm, 0.045, 0.045, 0.34, M.chrome, rx, 0.06, -s * 0.10, 10);
    }
    // Hydraulic clamping cylinder & chrome rod
    CZ(arm, 0.065, 0.065, 0.28, M.steel, 0, 0.02, s * 0.18, 12);
    CZ(arm, 0.04, 0.04, 0.22, M.chrome, 0, 0.02, s * 0.06, 10);
  }
  B(clampG, 1.06, 0.58, 0.60, M.pick, 0.08, 0.50, 0.66);
  B(clampG, 1.06, 0.58, 0.60, M.pick, 0.08, 0.50, -0.66);

  // ── 8. HYDRAULIC LIFT CRADLE (liftCradle) ──
  const cradleG = mkPart("liftCradle");
  // Follows cradleD (at 0.85, 0.24, 0 + vertical lift)
  // Low-slung curved steel tire scoop pan + side guide cheeks
  B(cradleG, 1.12, 0.10, 1.24, M.slateL, 0, -0.10, 0);
  B(cradleG, 0.20, 0.18, 1.24, M.yellowD, -0.52, -0.02, 0); // front tire wedge stop
  B(cradleG, 0.18, 0.16, 1.24, M.yellowD, 0.50, -0.03, 0); // rear tire wedge stop
  for (const s of [-0.68, 0.68]) {
    B(cradleG, 1.18, 0.26, 0.12, M.steel, 0, 0.04, s);
    // Twin vertical hydraulic lift cylinders & chrome piston rods anchored to side sponsons
    C(cradleG, 0.085, 0.085, 0.52, M.yellowD, -0.28, 0.34, s * 1.10, 14);
    C(cradleG, 0.052, 0.052, 0.48, M.chrome, -0.28, 0.10, s * 1.10, 12);
    // Bell-crank lifting pivot link
    B(cradleG, 0.38, 0.10, 0.10, M.alu, -0.08, 0.18, s * 1.06);
  }
  B(cradleG, 0.88, 0.72, 0.56, M.pick, -0.32, 0.36, 0.88);
  B(cradleG, 1.18, 0.32, 1.28, M.pick, 0.0, -0.04, 0);

  // ── 9. WARNING BEACONS & HEADSET INTERCOM (intercomBeacon) ──
  const bcnG = mkPart("intercomBeacon");
  // Follows tugD
  // Dual amber rotating LED beacons on rear sponson masts
  const beaconLamps = [];
  for (const s of [-0.96, 0.96]) {
    C(bcnG, 0.032, 0.032, 0.62, M.steel, -0.18, 1.26, s, 10);
    C(bcnG, 0.08, 0.09, 0.08, M.slate, -0.18, 1.58, s, 12);
    const dome = C(bcnG, 0.075, 0.08, 0.16, M.amber, -0.18, 1.70, s, 14);
    beaconLamps.push(dome);
  }
  // Forward & rear work floodlights
  for (const s of [-0.72, 0.72]) {
    B(bcnG, 0.10, 0.12, 0.18, M.white, -3.08, 0.88, s);
    B(bcnG, 0.10, 0.12, 0.18, M.white, 1.48, 0.96, s * 1.25);
  }
  // Ground-to-cockpit intercom junction box & coiled orange headset cable on right forward deck
  B(bcnG, 0.24, 0.22, 0.16, M.orange, -1.58, 1.12, 0.96);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.58, 1.12, 1.04),
      new THREE.Vector3(-1.26, 0.96, 1.14),
      new THREE.Vector3(-0.88, 1.08, 1.12),
      new THREE.Vector3(-0.56, 1.20, 1.02),
    ]), 16, 0.028, 8, false
  ), M.orange);
  bcnG.add(cord);
  B(bcnG, 2.25, 0.98, 2.28, M.pick, -0.78, 1.44, 0);

  // ── 10. AIRLINER NOSE SECTION & GEAR BAY (noseFuselage) ──
  const fuseG = mkPart("noseFuselage");
  // Follows planeD: partial commercial jetliner forward nose (x = +0.15 to +2.85, y = 2.05 to 3.45)
  // Main forward fuselage cylinder (horizontal along X)
  const fBody = CX(fuseG, 0.86, 0.86, 1.75, M.white, 1.98, 2.86, 0, 24);
  // Tapered nose cone & aerodynamic radome pointing -X
  const fNose = CX(fuseG, 0.44, 0.86, 0.88, M.white, 0.68, 2.80, 0, 24);
  const radome = new THREE.Mesh(new THREE.SphereGeometry(0.44, 20, 14), M.white);
  radome.scale.set(1.28, 0.95, 0.95); radome.position.set(0.24, 2.74, 0); fuseG.add(radome);
  // Airline blue cheatline stripe along both sides
  for (const s of [-0.85, 0.85]) {
    B(fuseG, 1.88, 0.14, 0.05, M.blue, 1.88, 2.78, s);
    B(fuseG, 1.88, 0.06, 0.05, M.red, 1.88, 2.66, s);
  }
  // Cockpit flight-deck wraparound windshield panes
  for (const s of [-0.36, 0.36]) {
    const win = B(fuseG, 0.48, 0.24, 0.36, M.navy, 0.84, 3.22, s);
    win.rotation.z = -0.26; win.rotation.y = s > 0 ? 0.38 : -0.38;
  }
  // Cutaway rear bulkhead ring (clean structural cross-section showing fuselage ribs)
  CX(fuseG, 0.88, 0.88, 0.10, M.aluD, 2.85, 2.86, 0, 24);
  CX(fuseG, 0.72, 0.72, 0.12, M.slateL, 2.86, 2.86, 0, 20);
  // Pitot probes on nose sides
  for (const s of [-0.66, 0.66]) CX(fuseG, 0.018, 0.018, 0.24, M.chrome, 0.56, 2.72, s, 8);
  // Recessed nose-gear wheel well & twin open bay doors
  B(fuseG, 1.18, 0.32, 0.88, M.slate, 0.92, 2.16, 0);
  for (const s of [-0.52, 0.52]) {
    const door = B(fuseG, 1.08, 0.42, 0.06, M.white, 0.92, 1.94, s);
    door.rotation.x = s > 0 ? -0.18 : 0.18;
    B(fuseG, 1.04, 0.36, 0.04, M.red, 0.92, 1.94, s * 0.94);
  }
  B(fuseG, 2.95, 1.72, 1.88, M.pick, 1.48, 2.78, 0);

  // ── 11. NOSE GEAR OLEO STRUT & TWIN WHEELS (noseGearStrut) ──
  const gearG = mkPart("noseGearStrut");
  // Follows gearYawD (at 0.85, 0, 0 inside planeD)
  // Upper outer shock-strut cylinder anchored into nose wheel well
  C(gearG, 0.14, 0.14, 1.24, M.alu, 0, 1.68, 0, 18);
  // Diagonal drag brace strut connecting forward into wheel well
  const dragBrace = C(gearG, 0.055, 0.055, 0.96, M.steel, 0.28, 1.82, 0, 10);
  dragBrace.rotation.z = 0.58;
  // Lower chrome oleo-pneumatic shock piston
  C(gearG, 0.105, 0.105, 0.84, M.chrome, 0, 0.82, 0, 16);
  // Upper & lower scissor torque links (anti-rotation apex joint)
  const tlUp = B(gearG, 0.34, 0.07, 0.12, M.steel, -0.18, 1.18, 0); tlUp.rotation.z = 0.48;
  const tlDn = B(gearG, 0.34, 0.07, 0.12, M.steel, -0.18, 0.94, 0); tlDn.rotation.z = -0.48;
  CZ(gearG, 0.045, 0.045, 0.18, M.chrome, -0.32, 1.06, 0, 10);
  // Dual hydraulic steering actuators on upper collar
  for (const s of [-0.18, 0.18]) {
    CX(gearG, 0.055, 0.055, 0.32, M.blue, 0.08, 1.54, s, 10);
  }
  // Taxi/landing LED lamp on strut front
  CX(gearG, 0.07, 0.07, 0.08, M.white, -0.16, 1.48, 0, 12);
  // Axle beam & twin aircraft nose tires
  CZ(gearG, 0.075, 0.075, 0.86, M.steel, 0, 0.38, 0, 12);
  const noseTires = [];
  for (const s of [-0.28, 0.28]) {
    const nt = new THREE.Group(); nt.position.set(0, 0.38, s); gearG.add(nt);
    noseTires.push(nt);
    CZ(nt, 0.38, 0.38, 0.24, M.rubber, 0, 0, 0, 22);
    CZ(nt, 0.20, 0.20, 0.26, M.alu, 0, 0, 0, 16);
    CZ(nt, 0.09, 0.09, 0.28, M.slate, 0, 0, 0, 12);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      CZ(nt, 0.018, 0.018, 0.29, M.chrome, Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0, 6);
    }
  }
  B(gearG, 0.92, 2.05, 0.98, M.pick, 0, 1.05, 0);

  // ── 12. STEERING BYPASS PIN & STREAMER (bypassPin) ──
  const pinG = mkPart("bypassPin");
  // Follows pinD (anchored near steering valve at 0, 1.38, +0.28 on gearYawD)
  // Yellow steering bypass valve block on strut side (fixed on gearG)
  B(gearG, 0.20, 0.18, 0.16, M.yellow, 0.02, 1.38, 0.18);
  // Stainless steel bypass lock pin + pull ring + fluttering red "REMOVE BEFORE FLIGHT" ribbon
  CZ(pinG, 0.032, 0.032, 0.28, M.chrome, 0, 0, 0, 10);
  const pullRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 16), M.chrome);
  pullRing.position.set(0, 0, 0.17); pinG.add(pullRing);
  // Long vivid red streamer ribbon with white stripe
  const streamer = new THREE.Group(); streamer.position.set(0, -0.02, 0.22); pinG.add(streamer);
  B(streamer, 0.14, 0.54, 0.025, M.red, 0, -0.28, 0.04);
  B(streamer, 0.10, 0.36, 0.030, M.white, 0, -0.28, 0.04);
  B(pinG, 0.62, 0.88, 0.72, M.pick, 0, -0.18, 0.16);

  // Register meshes to parts
  RG.traverse((o) => {
    if (!o.isMesh) return;
    let q = o.parent, id = null;
    while (q) { if (partGroups.has(q)) { id = partGroups.get(q); break; } q = q.parent; }
    if (!id) return;
    o.userData.part = id; o.userData.partId = id;
    K.parts[id].meshes.push(o);
  });

  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · REVERSE APPROACH TO NOSE GEAR", "#0284c7", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "2 · INSERT STEERING BYPASS PIN", "#dc2626", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "3 · CLOSE GATE & CLAMP NOSE WHEELS", "#f97316", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "4 · HYDRAULIC CRADLE LIFT (26 CM)", "#d97706", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "5 · 4WS PUSHBACK TO TAXIWAY", "#7c3aed", 0, 0.86, 0, 0.25),
    mkLabel40(lbL, "6 · LOWER, RELEASE & SHOW CLEAR", "#16a34a", 0, 0.86, 0, 0.25),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });
  const hud = makeAircraftTugHud();

  const CAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.22, 0], 0.64, [0.54, 0.34, 1.0]]);
  const MCAMS = [0, 1, 2, 3, 4, 5].map(() => [[0.0, 0.22, 0], 0.76, [0.54, 0.34, 1.0]]);

  return {
    K, deskLift: 0.16, deskZoom: 1.44, mobZoom: 1.12, stepBox: 1.94, closeup: "liftCradle", closeDir: [0.55, 0.30, 0.92], steps: ATUG_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      ballastChassis: [-0.45, -0.58, 0], elevatingCab: [-1.45, 0.85, 0], fourWheelSteer: [-0.45, -1.18, 0],
      dieselPowerpack: [-0.55, 0.82, -1.25], hydraulicManifold: [-0.35, 0.82, 1.25], captureGate: [1.45, -0.20, 0.85],
      clampingArms: [0.85, 0.15, -1.15], liftCradle: [0.85, -0.82, 0], intercomBeacon: [-0.65, 1.38, 0.55],
      noseFuselage: [0.95, 1.25, 0], noseGearStrut: [0.85, 0.35, 0], bypassPin: [0.45, 0.55, 1.35],
    },
    animate(t) {
      const p = ((t % ATUG_T) + ATUG_T) % ATUG_T;
      const S = atugState(p);

      // Tug & airliner kinematic poses
      tugD.position.set(S.tugX, 0, 0);
      tugD.rotation.set(0, S.planeYaw * 0.55, 0);

      // Elevating cab lifts smoothly on scissor legs
      cabD.position.set(-2.35, 0.92 + S.cabLift * 0.28, 0);
      cabLegL.scale.y = 1 + S.cabLift * 0.65;
      cabLegR.scale.y = 1 + S.cabLift * 0.65;
      cabLegL.position.y = 0.92 + S.cabLift * 0.14;
      cabLegR.position.y = 0.92 + S.cabLift * 0.14;

      // Rear capture gate swings open around Y hinge
      gateD.rotation.set(0, S.gateOpen * 1.38, 0);

      // Lift cradle & clamping arms
      const liftY = S.lift * 0.26;
      cradleD.position.set(0.85, 0.24 + liftY, 0);
      clampArmL.position.z = -0.68 + S.clamp * 0.18;
      clampArmR.position.z = 0.68 - S.clamp * 0.18;

      // Airliner nose & nose gear lift together when cradled
      planeD.position.set(S.planeX, liftY, 0);
      planeD.rotation.set(0, S.planeYaw, 0);
      gearYawD.rotation.set(0, (S.steerDeg * 0.55 * Math.PI) / 180, 0);

      // Bypass pin insertion / removal & "show clear" wave
      if (S.pinShow > 0.01) {
        pinD.position.set(-0.28 * S.pinShow, 1.38 + 0.42 * S.pinShow, 0.58 + 0.28 * S.pinShow);
        pinD.rotation.set(0, 0, 0.25 * Math.sin(S.tc * 6) * S.pinShow);
      } else {
        pinD.position.set(0, 1.38, 0.28 + (1 - S.pinIn) * 0.42);
        pinD.rotation.set(0, 0, 0);
      }
      streamer.rotation.z = 0.14 * Math.sin(S.tc * 5.2);

      // 4-wheel steering & tire spin
      const stRad = (S.steerDeg * Math.PI) / 180;
      wheelPivots.forEach(({ piv, front }) => { piv.rotation.y = front ? stRad : -stRad * 0.72; });
      const wAng = -S.tc * 4.2 * S.wheelSpd;
      wheelSpins.forEach((sp) => { sp.rotation.z = wAng; });
      if (S.lift < 0.08) noseTires.forEach((nt) => { nt.rotation.z = wAng * 0.85; });

      // Flashing amber beacons
      M.amber.emissiveIntensity = 0.25 + 0.85 * S.beaconPulse;
      beaconLamps.forEach((d) => { d.scale.setScalar(1 + 0.06 * S.beaconPulse); });

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 32);

      // Sync detached part inner groups to kinematic dummies
      RG.updateMatrixWorld(true);
      const follow = (inner, dummy) => {
        inner.matrix.copy(RG.matrixWorld).invert().multiply(dummy.matrixWorld);
        inner.matrix.decompose(inner.position, inner.quaternion, inner.scale);
      };
      for (const g of [chasG, steerG, engG, hydG, bcnG]) follow(g, tugD);
      follow(cabG, cabD);
      follow(gateG, gateD);
      follow(cradleG, cradleD);
      follow(clampG, cradleD);
      follow(fuseG, planeD);
      follow(gearG, gearYawD);
      follow(pinG, pinD);

      hud.draw(p);
    },
  };
}

// ── v104: Agricultural Farm Tractor (曳引機 — farmTractor) ──
export function buildFarmTractor() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.130;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    green:    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.30, metalness: 0.18 }),
    greenD:   new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.38, metalness: 0.20 }),
    yellow:   new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.32, metalness: 0.22 }),
    cast:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.62, metalness: 0.42 }),
    castL:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.52, metalness: 0.45 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.36, metalness: 0.78 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.92 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.22 }),
    redD:     new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.42, metalness: 0.24 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.20 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.20, metalness: 0.10, emissive: 0xf59e0b, emissiveIntensity: 0.6 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.34, metalness: 0.26 }),
    rubber:   new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.42 }),
    soil:     new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.94, metalness: 0.02 }),
    soilDark: new THREE.MeshStandardMaterial({ color: 0x57260a, roughness: 0.96, metalness: 0.02 }),
    mud:      new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.28, metalness: 0.08 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.position.set(x, y, z); g.add(o); return o; };
  const CX = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.z = Math.PI / 2; return o; };
  const CZ = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.x = Math.PI / 2; return o; };

  const mkPart = (id) => {
    const outer = new THREE.Group();
    RG.add(outer);
    const inner = new THREE.Group();
    outer.add(inner);
    K.parts[id] = { obj: outer, meshes: [] };
    return inner;
  };

  // Fixed soil field slab with dirt bump (for Step 2 front-axle oscillation) & wet mud patch (for Step 5 diff lock)
  const envG = new THREE.Group(); RG.add(envG);
  B(envG, 9.6, 0.16, 4.4, M.soil, 0.4, -0.08, 0);
  // Gentle soil ridges
  for (const rz of [-1.75, 1.75]) B(envG, 9.2, 0.04, 0.16, M.soilDark, 0.4, 0.02, rz);
  // Raised dirt bump on front-left path
  const bump = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 0.16, 12), M.soilDark);
  bump.scale.set(1.4, 1, 0.85); bump.position.set(-1.35, 0.05, 0.88); envG.add(bump);
  // Glossy wet mud patch on rear-left path
  const mudPatch = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.03, 18), M.mud);
  mudPatch.scale.set(1.3, 1, 0.72); mudPatch.position.set(1.18, 0.012, 1.04); envG.add(mudPatch);

  // Kinematic dummy hierarchy
  const tractorD = new THREE.Group(); RG.add(tractorD);
  const frontAxleD = new THREE.Group(); frontAxleD.position.set(-1.60, 0.56, 0); tractorD.add(frontAxleD);
  const tillerD = new THREE.Group(); tillerD.position.set(2.55, 0.48, 0); tractorD.add(tillerD);

  // ── 1. STRESSED-MEMBER CHASSIS & DIESEL ENGINE (chassisEngine) ──
  const chasG = mkPart("chassisEngine");
  // Heavy cast-iron front bolster & weight carrier
  B(chasG, 0.36, 0.44, 0.88, M.cast, -2.26, 0.84, 0);
  // 6 front cast suitcase ballast weights
  for (let i = 0; i < 6; i++) {
    B(chasG, 0.24, 0.38, 0.10, M.castL, -2.52, 0.86, -0.35 + i * 0.14);
  }
  // Structural cast-iron engine oil pan & lower block backbone
  B(chasG, 1.62, 0.46, 0.66, M.cast, -1.32, 0.88, 0);
  // 4-cylinder diesel block + cylinder head + valve cover (visible under side cut)
  B(chasG, 1.12, 0.42, 0.56, M.castL, -1.24, 1.24, 0);
  for (let i = 0; i < 4; i++) {
    C(chasG, 0.09, 0.09, 0.16, M.steel, -1.60 + i * 0.24, 1.48, 0.14, 10);
  }
  // Sloped green tractor hood, radiator nose & side louver panels
  B(chasG, 1.68, 0.56, 0.74, M.green, -1.35, 1.48, 0);
  B(chasG, 0.12, 0.66, 0.70, M.cast, -2.18, 1.40, 0); // radiator grille
  for (let i = 0; i < 5; i++) B(chasG, 0.04, 0.05, 0.60, M.yellow, -2.24, 1.18 + i * 0.11, 0);
  // Dual headlights
  for (const s of [-0.24, 0.24]) CX(chasG, 0.08, 0.08, 0.08, M.amber, -2.24, 1.54, s, 12);
  // Side yellow racing stripe on hood
  for (const s of [-0.38, 0.38]) B(chasG, 1.55, 0.09, 0.02, M.yellow, -1.35, 1.48, s);
  // Vertical exhaust stack with muffler & hinged rain flap
  C(chasG, 0.075, 0.075, 0.58, M.cast, -1.05, 1.98, 0.42, 12);
  C(chasG, 0.048, 0.048, 0.66, M.castL, -1.05, 2.52, 0.42, 12);
  const exhaustFlapG = new THREE.Group(); exhaustFlapG.position.set(-1.05, 2.86, 0.42); chasG.add(exhaustFlapG);
  B(exhaustFlapG, 0.14, 0.03, 0.12, M.steel, 0.04, 0.01, 0);
  // Air pre-cleaner intake stack on opposite side
  C(chasG, 0.05, 0.05, 0.68, M.cast, -1.55, 1.96, -0.40, 12);
  C(chasG, 0.11, 0.11, 0.14, M.castL, -1.55, 2.34, -0.40, 12);

  // ── 2. CLUTCH HOUSING & MULTI-RANGE GEARBOX (clutchGearbox) ──
  const gboxG = mkPart("clutchGearbox");
  // Flanged bell housing bolted to engine rear
  CX(gboxG, 0.32, 0.36, 0.44, M.cast, -0.32, 0.90, 0, 16);
  // Multi-range main transmission case with cooling ribs
  B(gboxG, 0.84, 0.54, 0.58, M.castL, 0.28, 0.88, 0);
  for (let i = 0; i < 4; i++) B(gboxG, 0.05, 0.58, 0.62, M.cast, -0.02 + i * 0.20, 0.88, 0);
  // Side-mounted hydraulic gear pump & steel pressure pipes
  B(gboxG, 0.26, 0.22, 0.18, M.steel, -0.15, 0.92, 0.36);
  CX(gboxG, 0.03, 0.03, 1.15, M.chrome, 0.52, 1.04, 0.36, 8);
  // Fuel tank slung cleanly on left step side
  B(gboxG, 0.68, 0.34, 0.34, M.cast, -0.02, 0.72, -0.52);
  // Invisible click proxy around transmission & side pump zone
  B(gboxG, 1.10, 0.74, 1.32, M.pick, 0.12, 0.86, 0.08);

  // ── 3. REAR DIFFERENTIAL & DIFF-LOCK COLLAR (differentialLock) ──
  const diffG = mkPart("differentialLock");
  // Center differential cast pumpkin housing bolted to gearbox
  B(diffG, 0.66, 0.68, 0.76, M.cast, 0.94, 0.92, 0);
  CZ(diffG, 0.22, 0.22, 1.48, M.castL, 0.94, 0.92, 0, 16); // axle trumpets
  // Wet disc brake housings on each side
  for (const s of [-0.52, 0.52]) CZ(diffG, 0.28, 0.28, 0.14, M.cast, 0.94, 0.92, s, 16);
  // External visible diff-lock actuator rod & sliding red dog-clutch collar
  const diffCollarG = new THREE.Group(); diffCollarG.position.set(0.94, 0.92, 0.44); diffG.add(diffCollarG);
  CZ(diffCollarG, 0.18, 0.18, 0.16, M.red, 0, 0, 0, 14);
  B(diffCollarG, 0.08, 0.36, 0.08, M.red, 0, 0.24, 0); // actuator fork lever
  // Exposed lower diff pumpkin & visible red diff-lock lever + pick proxy clear of rear wheels
  B(diffG, 0.48, 0.36, 0.66, M.cast, 0.96, 0.52, 0);
  B(diffG, 0.14, 0.24, 0.32, M.red, 0.56, 0.44, 0.52);
  B(diffG, 0.78, 0.54, 1.44, M.pick, 0.86, 0.38, 0.18);
  B(diffG, 0.62, 0.52, 0.92, M.pick, 1.22, 0.42, 0);

  // ── 4. PLANETARY FINAL DRIVES & REAR LUGGED TIRES (finalDrives) ──
  const rearG = mkPart("finalDrives");
  const rearWheelL = new THREE.Group(); rearWheelL.position.set(0.94, 0.92, 1.06); rearG.add(rearWheelL);
  const rearWheelR = new THREE.Group(); rearWheelR.position.set(0.94, 0.92, -1.06); rearG.add(rearWheelR);
  // Planetary hub housings bolted to axle trumpets
  for (const s of [-0.74, 0.74]) {
    CZ(rearG, 0.30, 0.30, 0.24, M.cast, 0.94, 0.92, s, 16);
    CZ(rearG, 0.22, 0.22, 0.06, M.steel, 0.94, 0.92, s + Math.sign(s) * 0.13, 12);
  }
  const buildRearTire = (wg) => {
    // Tire carcass
    CZ(wg, 0.86, 0.86, 0.54, M.rubber, 0, 0, 0, 24);
    // Yellow dished steel rim + planetary center hub + 8 lug bolts
    CZ(wg, 0.48, 0.48, 0.58, M.yellow, 0, 0, 0, 20);
    CZ(wg, 0.18, 0.18, 0.64, M.cast, 0, 0, 0, 14);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      CZ(wg, 0.032, 0.032, 0.66, M.chrome, Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0, 8);
    }
    // 16 deep agricultural chevron rubber lugs
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.26), M.rubber);
      const side = (k % 2 === 0 ? 1 : -1) * 0.12;
      lug.position.set(Math.cos(a) * 0.88, Math.sin(a) * 0.88, side);
      lug.rotation.z = a;
      lug.rotation.y = (k % 2 === 0 ? 0.35 : -0.35);
      wg.add(lug);
    }
  };
  buildRearTire(rearWheelL);
  buildRearTire(rearWheelR);

  // ── 5. OSCILLATING FRONT AXLE & STEERING (frontAxle) ──
  const frontG = mkPart("frontAxle");
  // Central trunnion pivot pin & cast axle beam
  CX(frontG, 0.11, 0.11, 0.44, M.steel, 0, 0.12, 0, 12);
  B(frontG, 0.24, 0.22, 1.56, M.cast, 0, 0, 0);
  // Hydraulic steering cylinder + tie rod behind axle
  CZ(frontG, 0.055, 0.055, 0.72, M.blue, 0.18, -0.02, -0.10, 10);
  CZ(frontG, 0.032, 0.032, 1.48, M.chrome, 0.18, -0.02, 0, 10);
  const frontSteerL = new THREE.Group(); frontSteerL.position.set(0, 0, 0.88); frontG.add(frontSteerL);
  const frontSteerR = new THREE.Group(); frontSteerR.position.set(0, 0, -0.88); frontG.add(frontSteerR);
  const frontSpinL = new THREE.Group(); frontSteerL.add(frontSpinL);
  const frontSpinR = new THREE.Group(); frontSteerR.add(frontSpinR);
  const buildFrontTire = (steerG, spinG) => {
    // Kingpin knuckle
    C(steerG, 0.075, 0.075, 0.34, M.castL, 0, 0.04, 0, 10);
    // Tire + yellow rim + hub + 12 tread lugs
    CZ(spinG, 0.52, 0.52, 0.34, M.rubber, 0, 0, 0, 20);
    CZ(spinG, 0.30, 0.30, 0.37, M.yellow, 0, 0, 0, 16);
    CZ(spinG, 0.12, 0.12, 0.40, M.cast, 0, 0, 0, 12);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.32), M.rubber);
      lug.position.set(Math.cos(a) * 0.535, Math.sin(a) * 0.535, 0);
      lug.rotation.z = a;
      spinG.add(lug);
    }
  };
  buildFrontTire(frontSteerL, frontSpinL);
  buildFrontTire(frontSteerR, frontSpinR);

  // ── 6. ROPS SAFETY CAB & OPERATOR STATION (ropsCab) ──
  const cabG = mkPart("ropsCab");
  // Floor deck + rear wheel fenders
  B(cabG, 1.38, 0.12, 1.48, M.cast, 0.48, 1.36, 0);
  for (const s of [-0.96, 0.96]) {
    B(cabG, 1.24, 0.10, 0.52, M.green, 0.88, 1.94, s);
    B(cabG, 0.10, 0.54, 0.52, M.greenD, 0.28, 1.66, s);
  }
  // Entry ladder steps on left side
  for (let i = 0; i < 3; i++) B(cabG, 0.34, 0.04, 0.14, M.steel, -0.02, 0.62 + i * 0.28, 0.78);
  // 4-post structural ROPS steel frame
  const posts = [[-0.14, 0.64], [-0.14, -0.64], [1.14, 0.64], [1.14, -0.64]];
  for (const [px, pz] of posts) B(cabG, 0.10, 1.42, 0.10, M.cast, px, 2.08, pz);
  // Cab roof cap (green) + front/rear work lamps + amber rotating beacon
  B(cabG, 1.50, 0.18, 1.52, M.green, 0.50, 2.84, 0);
  B(cabG, 1.44, 0.08, 1.44, M.greenD, 0.50, 2.96, 0);
  for (const s of [-0.46, 0.46]) {
    B(cabG, 0.08, 0.09, 0.14, M.amber, -0.26, 2.84, s);
    B(cabG, 0.08, 0.09, 0.14, M.amber, 1.26, 2.84, s);
  }
  const beaconLamp = C(cabG, 0.09, 0.10, 0.16, M.amber, 0.50, 3.08, 0, 12);
  // Tinted glass panes
  B(cabG, 0.04, 1.24, 1.22, M.glass, -0.14, 2.08, 0);
  B(cabG, 0.04, 1.24, 1.22, M.glass, 1.14, 2.08, 0);
  for (const s of [-0.64, 0.64]) B(cabG, 1.20, 1.24, 0.04, M.glass, 0.50, 2.08, s);
  // Operator suspension seat + steering column + wheel + side control console
  B(cabG, 0.46, 0.14, 0.48, M.castL, 0.66, 1.66, 0);
  B(cabG, 0.12, 0.54, 0.46, M.castL, 0.86, 1.94, 0);
  C(cabG, 0.045, 0.045, 0.62, M.cast, 0.08, 1.72, 0, 10).rotation.z = -0.35;
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 18), M.rubber);
  sw.position.set(0.18, 2.02, 0); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0.35; cabG.add(sw);
  B(cabG, 0.52, 0.24, 0.20, M.cast, 0.62, 1.62, -0.44); // hitch/PTO lever console

  // ── 7. REAR PTO SHAFT & TELESCOPING DRIVELINE (ptoShaft) ──
  const ptoG = mkPart("ptoShaft");
  // Master safety shield at tractor rear
  B(ptoG, 0.22, 0.16, 0.34, M.yellow, 1.38, 0.90, 0);
  // Telescoping PTO driveline assembly (pivots to connect tractor stub -> tiller gearbox)
  const ptoShaftPivot = new THREE.Group(); ptoShaftPivot.position.set(1.32, 0.78, 0); ptoG.add(ptoShaftPivot);
  const ptoSpin = new THREE.Group(); ptoShaftPivot.add(ptoSpin);
  // Splined stub + front universal joint yoke + telescoping yellow/orange safety sleeve + rear yoke
  CX(ptoSpin, 0.055, 0.055, 0.18, M.chrome, 0.08, 0, 0, 10);
  B(ptoSpin, 0.12, 0.14, 0.14, M.steel, 0.20, 0, 0);
  CX(ptoSpin, 0.072, 0.072, 0.68, M.orange, 0.58, 0, 0, 12);
  // Spiral stripes on PTO guard so rotation is clearly visible
  for (let i = 0; i < 4; i++) {
    B(ptoSpin, 0.10, 0.16, 0.04, M.yellow, 0.34 + i * 0.16, 0, 0).rotation.x = i * 0.8;
  }
  B(ptoSpin, 0.12, 0.14, 0.14, M.steel, 0.98, 0, 0);
  // Click proxy around PTO driveline
  B(ptoShaftPivot, 1.14, 0.56, 0.96, M.pick, 0.56, -0.06, 0.14);

  // ── 8. HYDRAULIC ROCKSHAFT & DRAFT CONTROL (hydraulicLift) ──
  const hydG = mkPart("hydraulicLift");
  // Rockshaft housing bolted over rear differential
  B(hydG, 0.52, 0.32, 0.74, M.blue, 1.24, 1.38, 0);
  CZ(hydG, 0.10, 0.10, 0.96, M.steel, 1.34, 1.40, 0, 14);
  // Draft-sensing top-link bracket & spring
  B(hydG, 0.18, 0.26, 0.20, M.steel, 1.54, 1.32, 0);
  // Twin hydraulic upper lift arms (rotate with S.hitch)
  const liftArmsPivot = new THREE.Group(); liftArmsPivot.position.set(1.34, 1.40, 0); hydG.add(liftArmsPivot);
  for (const s of [-0.46, 0.46]) {
    B(liftArmsPivot, 0.54, 0.11, 0.10, M.blue, 0.24, 0, s);
    CZ(liftArmsPivot, 0.06, 0.06, 0.13, M.chrome, 0.48, 0, s, 10);
  }
  // Click proxy for rockshaft & lift arms
  B(hydG, 0.88, 0.52, 1.06, M.pick, 1.48, 1.42, 0);

  // ── 9. THREE-POINT HITCH LINKAGE (threePointHitch) ──
  const hitchG = mkPart("threePointHitch");
  // Twin lower draft links (pivot at rear axle lower clevis x=1.34, y=0.58)
  const lowerLinkPiv = new THREE.Group(); lowerLinkPiv.position.set(1.34, 0.58, 0); hitchG.add(lowerLinkPiv);
  for (const s of [-0.50, 0.50]) {
    B(lowerLinkPiv, 1.02, 0.08, 0.07, M.steel, 0.48, 0, s);
    // Stabilizer bar
    B(lowerLinkPiv, 0.72, 0.04, 0.04, M.castL, 0.34, -0.02, s * 0.82);
  }
  // Adjustable top link (pivots at draft bracket x=1.54, y=1.32)
  const topLinkPiv = new THREE.Group(); topLinkPiv.position.set(1.54, 1.32, 0); hitchG.add(topLinkPiv);
  CX(topLinkPiv, 0.042, 0.042, 0.88, M.steel, 0.42, 0, 0, 10);
  CX(topLinkPiv, 0.065, 0.065, 0.26, M.cast, 0.42, 0, 0, 10); // turnbuckle barrel
  // Twin vertical lift rods connecting upper lift arms to lower draft links
  const liftRodL = new THREE.Group(); hitchG.add(liftRodL);
  const liftRodR = new THREE.Group(); hitchG.add(liftRodR);
  for (const [lr, s] of [[liftRodL, 0.48], [liftRodR, -0.48]]) {
    C(lr, 0.032, 0.032, 0.80, M.chrome, 0, 0, 0, 8);
    C(lr, 0.055, 0.055, 0.22, M.cast, 0, 0.04, 0, 8); // leveling crank turnbuckle
    lr.position.set(1.82, 0.98, s);
  }
  // Click proxy spanning three-point upper/lower links (leaving PTO center open)
  B(hitchG, 0.96, 0.36, 1.14, M.pick, 1.84, 1.26, 0);

  // ── 10. ROTARY TILLER FRAME & BEVEL GEARBOX (tillerGearbox) ──
  const tillG = mkPart("tillerGearbox");
  // Heavy welded A-frame mast pinned to three-point hitch
  for (const s of [-0.46, 0.46]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.82, 0.08), M.redD);
    leg.position.set(-0.18, 0.44, s * 0.56); leg.rotation.x = s > 0 ? 0.42 : -0.42; tillG.add(leg);
    // Lower hitch pin lug
    B(tillG, 0.16, 0.14, 0.14, M.cast, -0.22, 0.10, s);
  }
  B(tillG, 0.16, 0.14, 0.18, M.cast, -0.18, 0.80, 0); // top-link mast clevis
  // Central bevel gearbox + input shaft stub
  B(tillG, 0.42, 0.36, 0.40, M.cast, 0.06, 0.44, 0);
  CX(tillG, 0.06, 0.06, 0.20, M.steel, -0.20, 0.34, 0, 10);
  // Horizontal drive tube to left side chain case
  CZ(tillG, 0.08, 0.08, 1.02, M.castL, 0.06, 0.44, 0.52, 12);
  // Heavy side chain-drive housing (left) & end bearing plate (right)
  B(tillG, 0.46, 0.56, 0.18, M.redD, 0.16, 0.20, 1.04);
  B(tillG, 0.42, 0.50, 0.08, M.redD, 0.16, 0.18, -1.02);
  // Curved red steel rotor hood spanning full 2.04 m width
  B(tillG, 0.68, 0.12, 2.08, M.red, 0.20, 0.40, 0);
  const frontLip = B(tillG, 0.10, 0.44, 2.08, M.red, -0.14, 0.20, 0); frontLip.rotation.z = 0.24;
  // Side depth skid shoes
  for (const s of [-1.04, 1.04]) B(tillG, 0.66, 0.06, 0.12, M.steel, 0.16, -0.14, s);

  // ── 11. ROTOR SHAFT & CURVED L-TINES (rotaryTines) ──
  const tinesG = mkPart("rotaryTines");
  const rotorSpin = new THREE.Group(); rotorSpin.position.set(0.18, 0.10, 0); tinesG.add(rotorSpin);
  // Heavy horizontal tubular rotor shaft
  CZ(rotorSpin, 0.075, 0.075, 1.98, M.cast, 0, 0, 0, 14);
  // 6 flanged hubs with 4 staggered curved L-tines each (24 blades)
  for (let i = 0; i < 6; i++) {
    const zPos = -0.82 + i * 0.328;
    CZ(rotorSpin, 0.13, 0.13, 0.04, M.castL, 0, 0, zPos, 12);
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * TAU + i * 0.52;
      const bladeG = new THREE.Group(); bladeG.position.set(0, 0, zPos); bladeG.rotation.z = ang;
      B(bladeG, 0.045, 0.24, 0.032, M.steel, 0, 0.18, 0);
      // Curved L-tip bent sideways
      B(bladeG, 0.08, 0.04, 0.085, M.chrome, 0.04, 0.29, (k % 2 === 0 ? 0.035 : -0.035));
      rotorSpin.add(bladeG);
    }
  }
  // Exposed lower tine sweep & generous click proxy clear of top hood
  B(tinesG, 0.72, 0.42, 2.26, M.pick, 0.18, -0.08, 0.08);

  // ── 12. TRAILING LEVELING BOARD & FURROW SOIL (rearShield) ──
  const shieldG = mkPart("rearShield");
  // Hinged trailing steel flap + spring compression rod + limit chains
  const flapPiv = new THREE.Group(); flapPiv.position.set(0.54, 0.38, 0); shieldG.add(flapPiv);
  const flapPlate = B(flapPiv, 0.10, 0.58, 2.04, M.orange, 0.14, -0.26, 0); flapPlate.rotation.z = 0.42;
  for (const s of [-0.62, 0.62]) {
    C(flapPiv, 0.032, 0.032, 0.34, M.chrome, 0.02, -0.04, s, 8).rotation.z = 0.65;
  }
  // Dynamic dark freshly tilled furrow soil bed behind the tiller
  const furrowBed = new THREE.Group(); RG.add(furrowBed);
  const furrowMesh = B(furrowBed, 1.35, 0.08, 2.02, M.soilDark, 3.65, 0.03, 0);
  for (let r = -3; r <= 3; r++) {
    B(furrowBed, 1.32, 0.045, 0.14, M.soilDark, 3.65, 0.075, r * 0.28);
  }
  // Generous pick proxy on trailing board
  B(shieldG, 0.56, 0.62, 2.04, M.pick, 0.68, 0.12, 0);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Auto-sized non-clipping 3D step labels in root world coords (above cab roof so never covering model)
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · ENGINE START & GEAR SELECT", "#16a34a", 0.05, 0.78, 0, 0.25),
    mkLabel40(lbL, "2 · FIELD TRAVEL & AXLE PIVOT", "#0284c7", 0.05, 0.78, 0, 0.25),
    mkLabel40(lbL, "3 · 3-POINT HITCH LOWERS TILLER", "#d97706", 0.05, 0.78, 0, 0.25),
    mkLabel40(lbL, "4 · PTO 540 RPM ROTARY TILLAGE", "#ea580c", 0.05, 0.78, 0, 0.25),
    mkLabel40(lbL, "5 · DIFF LOCK ON SLIPPERY MUD", "#dc2626", 0.05, 0.78, 0, 0.25),
    mkLabel40(lbL, "6 · HEADLAND RAISE & TURN", "#7c3aed", 0.05, 0.78, 0, 0.25),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeFarmTractorHud();

  const CAMS = [
    [[0.06, 0.045, 0], 0.57, [-0.52, 0.32, 1.0]],
    [[0.06, 0.045, 0], 0.57, [-0.46, 0.30, 1.0]],
    [[0.12, 0.045, 0], 0.57, [0.52, 0.32, 1.0]],
    [[0.14, 0.055, 0], 0.58, [0.56, 0.30, 1.0]],
    [[0.10, 0.055, 0], 0.58, [0.48, 0.32, 1.0]],
    [[0.06, 0.045, 0], 0.57, [-0.44, 0.36, 1.0]],
  ];
  const MCAMS = [
    [[0.08, 0.20, 0], 0.43, [-0.52, 0.34, 1.0]],
    [[0.08, 0.20, 0], 0.44, [-0.46, 0.32, 1.0]],
    [[0.12, 0.19, 0], 0.43, [0.52, 0.34, 1.0]],
    [[0.14, 0.19, 0], 0.43, [0.56, 0.32, 1.0]],
    [[0.10, 0.20, 0], 0.44, [0.48, 0.34, 1.0]],
    [[0.08, 0.20, 0], 0.45, [-0.44, 0.38, 1.0]],
  ];

  return {
    K, deskLift: 0.16, deskZoom: 1.48, mobZoom: 1.10, stepBox: window.innerWidth <= 860 ? 1.05 : 1.94, closeup: "threePointHitch", closeDir: [0.55, 0.30, 0.92], steps: FTRAC_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      chassisEngine:   [-0.95, 0.28, 0],
      clutchGearbox:   [-0.22, -0.35, 0],
      differentialLock:[0.18, -0.35, 0],
      finalDrives:     [0.20, -0.10, 0.95],
      frontAxle:       [-1.05, -0.58, 0],
      ropsCab:         [0.25, 0.62, -0.30],
      ptoShaft:        [0.65, -0.45, 0.55],
      hydraulicLift:   [0.35, 0.80, 0],
      threePointHitch: [0.72, 0.10, -0.62],
      tillerGearbox:   [1.22, 0.38, 0],
      rotaryTines:     [1.28, -0.58, 0],
      rearShield:      [1.50, 0.12, 0],
    },
    animate(t) {
      const p = ((t % FTRAC_T) + FTRAC_T) % FTRAC_T;
      const S = ftracState(p);

      // Whole tractor travel
      tractorD.position.set(S.tracX, 0, 0);
      tractorD.rotation.set(0, (S.steerDeg * 0.22 * Math.PI) / 180, 0);

      // Front axle oscillation & steering
      frontAxleD.rotation.set(S.axleRoll, 0, 0);
      const stRad = (S.steerDeg * Math.PI) / 180;
      frontSteerL.rotation.y = stRad;
      frontSteerR.rotation.y = stRad * 0.92;

      // Wheel rotation (in Step 4 mud before diff lock, left rear wheel spins faster)
      const wAng = S.tc * 3.8 * S.wheelSpd;
      frontSpinL.rotation.z = wAng * 1.45;
      frontSpinR.rotation.z = wAng * 1.45;
      const mudSlipSpin = S.ph === 4 ? (1 - S.diffLock) * S.tc * 4.5 : 0;
      rearWheelL.rotation.z = wAng + mudSlipSpin;
      rearWheelR.rotation.z = wAng;

      // Diff lock red collar slides inward when engaged
      diffCollarG.position.z = 0.44 - S.diffLock * 0.12;
      M.red.emissive.setHex(S.diffLock > 0.5 ? 0x7f1d1d : 0x000000);
      M.red.emissiveIntensity = S.diffLock * 0.5;

      // Exhaust rain flap & cab amber beacon
      exhaustFlapG.rotation.z = S.exhaustFlap * 0.85 + 0.06 * Math.sin(S.tc * 18);
      M.amber.emissiveIntensity = 0.25 + 0.85 * S.beaconPulse;
      beaconLamp.scale.setScalar(1 + 0.05 * S.beaconPulse);

      // Three-point hitch & hydraulic lift arms
      const liftY = S.hitch * 0.44;
      liftArmsPivot.rotation.z = -0.32 + S.hitch * 0.72;
      lowerLinkPiv.rotation.z = -0.20 + S.hitch * 0.44;
      topLinkPiv.rotation.z = -0.18 + S.hitch * 0.40;
      const rodY = 0.92 + liftY * 0.55;
      liftRodL.position.y = rodY;
      liftRodR.position.y = rodY;

      // Tiller raises & lowers with three-point hitch
      tillerD.position.set(2.55, 0.14 + liftY, 0);

      // PTO driveline stays connected from tractor stub (1.32, 0.78) to tiller input (2.35, 0.48 + liftY)
      const dyPto = (0.48 + liftY) - 0.78;
      ptoShaftPivot.rotation.z = Math.atan2(dyPto, 1.03);
      if (S.ptoRpm > 5) ptoSpin.rotation.x = S.tc * 14 * (S.ptoRpm / 540);

      // Rotary L-tines spin rapidly when PTO is engaged
      if (S.ptoRpm > 5) rotorSpin.rotation.z = -S.tc * 12 * (S.ptoRpm / 540);

      // Trailing leveling flap rides gently on soil when lowered
      flapPiv.rotation.z = -0.15 + (1 - S.hitch) * 0.22;

      // Fresh tilled furrow soil visibility & position
      furrowBed.visible = S.tillDepth > 0.15;
      furrowBed.position.set(S.tracX, 0, 0);
      furrowMesh.scale.x = 0.45 + 0.55 * S.tillDepth;

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 30);
      // Keep the tractor's step label above every visible part, including the exploded cab.
      {
        const cam = LABEL_CAM.cam, l = LABELS[S.ph];
        if (cam && l) {
          const W = window.innerWidth, H = window.innerHeight;
          cam.updateMatrixWorld(); root.updateMatrixWorld(true);
          let modelTop = Infinity;
          const v = new THREE.Vector3();
          for (const part of Object.values(K.parts)) for (const mesh of part.meshes) {
            let shown = true;
            for (let o = mesh; o; o = o.parent) if (!o.visible) { shown = false; break; }
            if (!shown || !mesh.geometry || mesh.material === M.pick) continue;
            if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
            const b = mesh.geometry.boundingBox;
            for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
              v.set(x, y, z).applyMatrix4(mesh.matrixWorld).project(cam);
              modelTop = Math.min(modelTop, (1 - v.y) * 0.5 * H);
            }
          }
          const wp = l.getWorldPosition(new THREE.Vector3());
          const pr = wp.clone().project(cam), sy = (1 - pr.y) * 0.5 * H;
          const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).normalize();
          const delta = 0.01;
          const pr2 = wp.clone().addScaledVector(up, delta).project(cam);
          const pxPerUnit = ((pr2.y - pr.y) * 0.5 * H) / delta;
          const lh = l.getWorldScale(new THREE.Vector3()).y * pxPerUnit;
          const mb = document.getElementById("mechbar");
          const top = (mb ? mb.getBoundingClientRect().bottom : 0) + 6;
          let desired = sy;
          if (W > 860 && document.getElementById("step-cap") && !document.getElementById("step-cap").hidden) desired = top + lh / 2;
          if (desired + lh / 2 > modelTop - 8) desired = modelTop - 8 - lh / 2;
          if (W <= 860) {
            const info = document.querySelector(".info-reopen");
            if (info && !info.hidden) {
              const r = info.getBoundingClientRect(), cs = getComputedStyle(info);
              const lw = l.getWorldScale(new THREE.Vector3()).x * pxPerUnit;
              const sx = (pr.x + 1) * 0.5 * W;
              if (r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" &&
                  sx + lw / 2 > r.left - 4 && sx - lw / 2 < r.right + 4 &&
                  desired + lh / 2 > r.top - 4 && desired - lh / 2 < r.bottom + 4) {
                desired = r.bottom + 6 + lh / 2;
              }
            }
          }
          desired = Math.max(top + lh / 2, desired);
          if (pxPerUnit > 0 && Math.abs(desired - sy) > 0.1) {
            const target = wp.addScaledVector(up, (sy - desired) / pxPerUnit);
            l.position.copy(l.parent.worldToLocal(target));
            l.updateMatrixWorld(true);
          }
        }
      }

      // Sync detached part inner groups to kinematic dummies
      RG.updateMatrixWorld(true);
      const follow = (inner, dummy) => {
        inner.matrix.copy(RG.matrixWorld).invert().multiply(dummy.matrixWorld);
        inner.matrix.decompose(inner.position, inner.quaternion, inner.scale);
      };
      for (const g of [chasG, gboxG, diffG, rearG, cabG, ptoG, hydG, hitchG]) follow(g, tractorD);
      follow(frontG, frontAxleD);
      follow(tillG, tillerD);
      follow(tinesG, tillerD);
      follow(shieldG, tillerD);

      hud.draw(p);
    },
  };
}


// ── v105: Refrigerated Truck (冷凍冷藏車 — reeferTruck) ──
export function buildReeferTruck() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.122;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.12 }),
    silver:   new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.30, metalness: 0.65 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.72 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.68 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.56, metalness: 0.42 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.92 }),
    rubber:   new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 }),
    blueCab:  new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.22 }),
    iceBlue:  new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.24, metalness: 0.18 }),
    cyanGlow: new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.22, metalness: 0.20, emissive: 0x0891b2, emissiveIntensity: 0.35 }),
    hotRed:   new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.30, metalness: 0.30, emissive: 0x991b1b, emissiveIntensity: 0.25 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.35, emissive: 0xb45309, emissiveIntensity: 0.15 }),
    copper:   new THREE.MeshStandardMaterial({ color: 0xc26d38, roughness: 0.28, metalness: 0.82 }),
    foam:     new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.84, metalness: 0.02 }),
    wood:     new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82, metalness: 0.04 }),
    crate:    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45, metalness: 0.08 }),
    crate2:   new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.48, metalness: 0.08 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.42 }),
    pvc:      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.16, metalness: 0.06, transparent: true, opacity: 0.48, side: THREE.DoubleSide }),
    boxShell: new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.18, metalness: 0.08, transparent: true, opacity: 0.16, depthWrite: false }),
    podShell: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.15, transparent: true, opacity: 0.22, depthWrite: false }),
    headlamp: new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.9, roughness: 0.15 }),
    taillamp: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.65, roughness: 0.2 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };
  M.boxShell.userData.housing = true; M.boxShell.userData.hk = 0.5; K.housing.push(M.boxShell);
  M.podShell.userData.housing = true; M.podShell.userData.hk = 0.6; K.housing.push(M.podShell);

  const B = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.position.set(x, y, z); g.add(o); return o; };
  const CX = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.z = Math.PI / 2; return o; };
  const CZ = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.x = Math.PI / 2; return o; };

  const mkPart = (id) => {
    const outer = new THREE.Group();
    RG.add(outer);
    const inner = new THREE.Group();
    outer.add(inner);
    K.parts[id] = { obj: outer, meshes: [] };
    return inner;
  };

  // Fixed asphalt road pad under tires
  const envG = new THREE.Group(); RG.add(envG);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.90, metalness: 0.04 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.70, metalness: 0.02 });
  B(envG, 9.2, 0.14, 3.6, roadMat, -0.1, -0.07, 0);
  for (let i = -3; i <= 3; i += 2) B(envG, 0.85, 0.015, 0.10, stripeMat, i * 1.1, 0.008, 1.38);

  // Helper for realistic truck wheel
  const mkWheel = (g, x, y, z, dual = false) => {
    const wg = new THREE.Group(); wg.position.set(x, y, z); g.add(wg);
    const offsets = dual ? [-0.15, 0.15] : [0];
    for (const dz of offsets) {
      CZ(wg, 0.44, 0.44, 0.24, M.rubber, 0, 0, dz, 22);
      CZ(wg, 0.25, 0.25, 0.255, M.silver, 0, 0, dz, 16);
      CZ(wg, 0.12, 0.12, 0.27, M.dark, 0, 0, dz, 12);
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        CZ(wg, 0.022, 0.022, 0.265, M.chrome, Math.cos(a) * 0.17, Math.sin(a) * 0.17, dz, 6);
      }
    }
    return wg;
  };

  // ── 1. LADDER CHASSIS, AXLES & DUAL WHEELS (ladderChassis) ──
  const chasG = mkPart("ladderChassis");
  // Twin C-channel steel ladder frame rails
  for (const rz of [-0.46, 0.46]) {
    B(chasG, 6.75, 0.18, 0.08, M.dark, -0.12, 0.72, rz);
    B(chasG, 6.75, 0.03, 0.12, M.steel, -0.12, 0.80, rz);
    B(chasG, 6.75, 0.03, 0.12, M.steel, -0.12, 0.64, rz);
  }
  // Welded steel crossmembers
  for (const cx of [-3.42, -2.15, -0.85, 0.55, 1.75, 3.12]) {
    B(chasG, 0.12, 0.14, 0.92, M.steel, cx, 0.72, 0);
  }
  // Subframe longitudinal mounting sills + outrigger brackets supporting cargo box
  for (const rz of [-0.48, 0.48]) B(chasG, 4.66, 0.09, 0.09, M.steel, 0.88, 0.86, rz);
  for (const ox of [-1.25, -0.10, 1.05, 2.20, 3.05]) {
    B(chasG, 0.10, 0.07, 2.12, M.steel, ox, 0.86, 0);
  }
  // Front steer axle & leaf springs
  CZ(chasG, 0.07, 0.07, 1.82, M.dark, -2.35, 0.44, 0, 12);
  for (const sz of [-0.46, 0.46]) {
    B(chasG, 0.86, 0.07, 0.09, M.steel, -2.35, 0.56, sz);
    B(chasG, 0.12, 0.18, 0.10, M.dark, -2.35, 0.58, sz);
  }
  mkWheel(chasG, -2.35, 0.44, 0.92, false);
  mkWheel(chasG, -2.35, 0.44, -0.92, false);
  // Rear drive axle, differential pumpkin, leaf springs & dual wheels
  CZ(chasG, 0.085, 0.085, 1.76, M.dark, 1.75, 0.44, 0, 12);
  const diffSphere = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), M.dark);
  diffSphere.position.set(1.75, 0.44, 0); chasG.add(diffSphere);
  CX(chasG, 0.055, 0.055, 3.25, M.steel, 0.05, 0.54, 0, 10); // driveshaft
  for (const sz of [-0.46, 0.46]) {
    B(chasG, 1.05, 0.09, 0.10, M.steel, 1.75, 0.58, sz);
    B(chasG, 0.14, 0.20, 0.12, M.dark, 1.75, 0.60, sz);
  }
  mkWheel(chasG, 1.75, 0.44, 0.88, true);
  mkWheel(chasG, 1.75, 0.44, -0.88, true);
  // Diesel fuel tank (+z side), battery box (-z side) & rear underride guard
  CX(chasG, 0.20, 0.20, 1.05, M.alu, -0.35, 0.58, 0.78, 16);
  for (const sx of [-0.65, -0.05]) B(chasG, 0.06, 0.42, 0.44, M.dark, sx, 0.58, 0.78);
  B(chasG, 0.68, 0.30, 0.36, M.dark, -0.45, 0.56, -0.76);
  // Rear DOT underride bumper & taillights
  B(chasG, 0.12, 0.14, 2.16, M.steel, 3.22, 0.42, 0);
  for (const sz of [-0.82, 0.82]) {
    B(chasG, 0.08, 0.34, 0.08, M.dark, 3.16, 0.58, sz);
    B(chasG, 0.06, 0.10, 0.26, M.taillamp, 3.22, 0.76, sz);
  }
  // mid-chassis pick moved to rear-overhang & front-axle clear of staged roadside pallet
  B(chasG, 1.10, 0.46, 0.30, M.pick, -2.05, 0.42, 1.14);

  // ── 2. FORWARD-CONTROL TRUCK CAB (truckCab) ──
  // Exposed rear-overhang chassis rail, rear dual wheels & rear steel underride bumper pick proxies
  B(chasG, 1.45, 0.56, 0.32, M.pick, 2.65, 0.44, 1.18);
  B(chasG, 0.46, 0.48, 1.68, M.pick, 3.30, 0.48, 0.0);

  const cabG = mkPart("truckCab");
  // Main cab body
  B(cabG, 1.88, 1.48, 2.02, M.white, -2.58, 1.56, 0);
  B(cabG, 1.90, 0.36, 2.04, M.blueCab, -2.58, 1.02, 0); // lower accent band
  // Sloped front nose & bumper
  B(cabG, 0.22, 0.88, 2.02, M.white, -3.52, 1.26, 0);
  B(cabG, 0.16, 0.24, 2.08, M.dark, -3.60, 0.76, 0);
  // Front radiator grille slats & headlights
  B(cabG, 0.06, 0.38, 1.38, M.dark, -3.62, 1.18, 0);
  for (let i = 0; i < 4; i++) B(cabG, 0.08, 0.03, 1.32, M.chrome, -3.63, 1.06 + i * 0.08, 0);
  for (const hz of [-0.78, 0.78]) B(cabG, 0.08, 0.14, 0.24, M.headlamp, -3.62, 1.02, hz);
  // Windshield & side windows
  const ws = B(cabG, 0.06, 0.64, 1.82, M.glass, -3.50, 1.88, 0);
  ws.rotation.z = -0.14;
  for (const sz of [-1.015, 1.015]) {
    B(cabG, 0.88, 0.56, 0.04, M.glass, -2.72, 1.88, sz);
    B(cabG, 0.08, 0.64, 0.06, M.dark, -3.18, 1.88, sz); // A-pillar
    // Entry step & door handle
    B(cabG, 0.42, 0.05, 0.12, M.alu, -2.35, 0.74, sz * 0.98);
    B(cabG, 0.14, 0.04, 0.04, M.dark, -2.28, 1.46, sz * 1.01);
    // Side mirror on tubular bracket
    B(cabG, 0.08, 0.36, 0.14, M.dark, -3.38, 1.86, sz * 1.18);
    B(cabG, 0.04, 0.04, 0.24, M.dark, -3.36, 2.02, sz * 1.08);
    B(cabG, 0.04, 0.04, 0.24, M.dark, -3.36, 1.70, sz * 1.08);
  }
  // Cab roof fairing trim & marker lights
  B(cabG, 1.78, 0.08, 1.96, M.white, -2.55, 2.33, 0);
  for (const mz of [-0.65, 0, 0.65]) B(cabG, 0.08, 0.05, 0.10, M.amber, -3.42, 2.38, mz);
  // Wheel arch fenders
  for (const sz of [-1.02, 1.02]) B(cabG, 0.96, 0.12, 0.10, M.dark, -2.35, 0.94, sz);

  // ── 3. INSULATED SANDWICH-PANEL CARGO BOX (insulatedBox) ──
  const boxG = mkPart("insulatedBox");
  // Box spans x = -1.45 .. +3.20 (L=4.65), y = 0.90 .. 3.16 (H=2.26), z = -1.12 .. +1.12 (W=2.24)
  // Solid floor structural base beneath T-rail floor
  B(boxG, 4.65, 0.08, 2.24, M.silver, 0.875, 0.90, 0);
  B(boxG, 4.58, 0.06, 2.16, M.foam, 0.875, 0.91, 0);
  // Solid roof sandwich panel (outer aluminum + PU foam core + inner FRP)
  B(boxG, 4.65, 0.05, 2.24, M.white, 0.875, 3.14, 0);
  B(boxG, 4.56, 0.07, 2.14, M.foam, 0.875, 3.09, 0);
  B(boxG, 4.54, 0.03, 2.12, M.silver, 0.875, 3.04, 0);
  // Solid front insulated wall (x = -1.41)
  B(boxG, 0.09, 2.22, 2.20, M.white, -1.41, 2.03, 0);
  B(boxG, 0.06, 2.12, 2.10, M.foam, -1.39, 2.03, 0);
  // Solid far (-z) side wall (z = -1.08)
  B(boxG, 4.62, 2.22, 0.08, M.white, 0.875, 2.03, -1.08);
  B(boxG, 4.54, 2.12, 0.06, M.foam, 0.875, 2.03, -1.06);
  // Blue cold-chain livery stripe on far wall & front top header
  B(boxG, 4.56, 0.24, 0.02, M.blueCab, 0.875, 1.38, -1.13);
  // Camera-facing (+z) side wall: cutaway frame showing thick sandwich panel cross-section!
  // Bottom skirt, top header, front & rear vertical jambs
  B(boxG, 4.62, 0.22, 0.08, M.white, 0.875, 1.03, 1.08);
  B(boxG, 4.50, 0.06, 0.07, M.foam, 0.875, 1.15, 1.08); // exposed PU foam core edge!
  B(boxG, 4.62, 0.16, 0.08, M.white, 0.875, 3.06, 1.08);
  B(boxG, 4.50, 0.05, 0.07, M.foam, 0.875, 2.97, 1.08);
  B(boxG, 0.34, 2.18, 0.08, M.white, -1.26, 2.03, 1.08);
  B(boxG, 0.06, 1.82, 0.07, M.foam, -1.08, 2.06, 1.08);
  B(boxG, 0.26, 2.18, 0.08, M.white, 3.06, 2.03, 1.08);
  B(boxG, 0.06, 1.82, 0.07, M.foam, 2.92, 2.06, 1.08);
  // Translucent cutaway glass pane (housing=true so interior parts are clickable right through it!)
  B(boxG, 3.96, 1.78, 0.02, M.boxShell, 0.92, 2.06, 1.10);
  // Extruded aluminum corner posts & perimeter rails
  for (const cx of [-1.45, 3.19]) for (const cz of [-1.12, 1.12]) {
    B(boxG, 0.10, 2.28, 0.10, M.alu, cx, 2.03, cz);
  }
  for (const cz of [-1.12, 1.12]) {
    B(boxG, 4.70, 0.08, 0.09, M.alu, 0.875, 3.15, cz);
    B(boxG, 4.70, 0.08, 0.09, M.alu, 0.875, 0.92, cz);
  }
  // Rear stainless steel doorframe header & sill
  B(boxG, 0.10, 0.12, 2.24, M.chrome, 3.19, 3.10, 0);
  B(boxG, 0.10, 0.10, 2.24, M.chrome, 3.19, 0.94, 0);
  // Palletized perishable cargo stacks inside box (resting squarely on T-rail floor at y=1.02)
  for (let i = 0; i < 3; i++) {
    const px = -0.35 + i * 1.24;
    B(boxG, 0.96, 0.10, 1.56, M.wood, px, 1.07, -0.04); // wooden pallet
    B(boxG, 0.88, 0.56, 0.68, i % 2 === 0 ? M.crate : M.crate2, px, 1.40, -0.40);
    B(boxG, 0.88, 0.56, 0.68, i % 2 === 0 ? M.crate2 : M.crate, px, 1.40, 0.34);
    B(boxG, 0.84, 0.48, 1.32, M.white, px, 1.92, -0.04); // chilled cartons
  }

  // ── 4. BELT-DRIVEN REFRIGERATION COMPRESSOR (compressorDrive) ──
  const compG = mkPart("compressorDrive");
  // Heavy mounting shelf bolted to upper front wall of cargo box (x = -2.22..-1.45, y = 2.42)
  B(compG, 0.78, 0.07, 1.66, M.steel, -1.84, 2.42, 0);
  for (const bz of [-0.66, 0.66]) B(compG, 0.10, 0.36, 0.08, M.steel, -1.48, 2.30, bz);
  // Auxiliary diesel drive engine on -z side
  B(compG, 0.44, 0.34, 0.48, M.dark, -1.84, 2.63, -0.42);
  B(compG, 0.40, 0.08, 0.44, M.alu, -1.84, 2.83, -0.42);
  const drivePulley = new THREE.Group(); drivePulley.position.set(-1.84, 2.62, -0.14); compG.add(drivePulley);
  CZ(drivePulley, 0.11, 0.11, 0.06, M.chrome, 0, 0, 0, 16);
  B(drivePulley, 0.16, 0.025, 0.07, M.amber, 0, 0, 0);
  // Multi-cylinder V-twin reciprocating refrigeration compressor on +z side
  B(compG, 0.40, 0.28, 0.36, M.steel, -1.84, 2.60, 0.38);
  for (const ang of [-0.42, 0.42]) {
    const cylH = new THREE.Group(); cylH.position.set(-1.84, 2.74, 0.38); cylH.rotation.x = ang; compG.add(cylH);
    C(cylH, 0.095, 0.095, 0.20, M.dark, 0, 0.10, 0, 12);
    B(cylH, 0.20, 0.05, 0.20, M.hotRed, 0, 0.21, 0);
  }
  const compPulley = new THREE.Group(); compPulley.position.set(-1.84, 2.62, 0.16); compG.add(compPulley);
  CZ(compPulley, 0.14, 0.14, 0.06, M.chrome, 0, 0, 0, 16);
  B(compPulley, 0.22, 0.028, 0.07, M.hotRed, 0, 0, 0);
  // V-belt loop connecting drive pulley & compressor pulley
  B(compG, 0.04, 0.03, 0.34, M.rubber, -1.84, 2.73, 0.01);
  B(compG, 0.04, 0.03, 0.34, M.rubber, -1.84, 2.50, 0.01);
  // Generous pick proxy for compressor bay
  B(compG, 0.82, 0.56, 1.40, M.pick, -1.84, 2.68, 0.10);

  // ── 5. FRONT CONDENSER COIL & AXIAL FANS (condenserUnit) ──
  const condG = mkPart("condenserUnit");
  // Nose-mount aerodynamic reefer pod frame & translucent cutaway side cover
  B(condG, 0.78, 0.06, 1.68, M.white, -1.84, 3.26, 0); // pod roof
  B(condG, 0.78, 0.82, 0.05, M.white, -1.84, 2.86, -0.82); // -z side cover
  B(condG, 0.78, 0.82, 0.04, M.podShell, -1.84, 2.86, 0.82); // +z cutaway cover (housing=true)
  // Finned copper-aluminum condenser coil bank at front of pod (x = -2.18)
  B(condG, 0.10, 0.54, 1.46, M.silver, -2.16, 2.95, 0);
  for (let i = 0; i < 6; i++) {
    CZ(condG, 0.018, 0.018, 1.48, M.copper, -2.16, 2.74 + i * 0.085, 0, 8);
  }
  // Protective front louver frame
  B(condG, 0.05, 0.62, 0.06, M.blueCab, -2.23, 2.95, -0.78);
  B(condG, 0.05, 0.62, 0.06, M.blueCab, -2.23, 2.95, 0.78);
  B(condG, 0.05, 0.06, 1.62, M.blueCab, -2.23, 3.24, 0);
  B(condG, 0.05, 0.06, 1.62, M.blueCab, -2.23, 2.66, 0);
  // Twin 5-blade axial condenser fans
  const condFans = [];
  for (const fz of [-0.38, 0.38]) {
    const fg = new THREE.Group(); fg.position.set(-2.06, 2.96, fz); condG.add(fg);
    CX(fg, 0.06, 0.06, 0.08, M.dark, 0, 0, 0, 12);
    for (let k = 0; k < 5; k++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.21, 0.065), M.amber);
      const a = (k * Math.PI * 2) / 5;
      bl.position.set(0, Math.cos(a) * 0.13, Math.sin(a) * 0.13);
      bl.rotation.x = a; bl.rotation.y = 0.28;
      fg.add(bl);
    }
    condFans.push(fg);
  }
  // Animated warm heat-rejection arrows outside condenser
  const heatArrows = [];
  for (let i = 0; i < 4; i++) {
    const ag = new THREE.Group();
    CX(ag, 0.018, 0.018, 0.22, M.hotRed, 0, 0, 0, 8);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 10), M.hotRed);
    cone.rotation.z = Math.PI / 2; cone.position.x = -0.14; ag.add(cone);
    ag.position.set(-2.40, 2.80 + (i % 2) * 0.26, i < 2 ? -0.38 : 0.38);
    condG.add(ag);
    heatArrows.push(ag);
  }

  // ── 6. RECEIVER-DRIER, TXV & REFRIGERANT LINES (expansionLines) ──
  const expG = mkPart("expansionLines");
  // Vertical receiver-drier tank on +z side of reefer pod
  C(expG, 0.10, 0.10, 0.42, M.steel, -1.62, 2.70, 0.68, 16);
  C(expG, 0.105, 0.105, 0.06, M.amber, -1.62, 2.88, 0.68, 16);
  // Hot-gas discharge pipe (compressor -> condenser, red)
  C(expG, 0.032, 0.032, 0.34, M.hotRed, -1.84, 2.94, 0.44, 10);
  CX(expG, 0.032, 0.032, 0.34, M.hotRed, -1.99, 3.09, 0.44, 10);
  // High-pressure liquid line (condenser -> receiver-drier -> TXV, amber)
  CX(expG, 0.028, 0.028, 0.56, M.amber, -1.90, 2.74, 0.68, 10);
  CX(expG, 0.028, 0.028, 0.26, M.amber, -1.52, 2.76, 0.64, 10);
  // Brass Thermostatic Expansion Valve (TXV) at front bulkhead penetration
  const txvBody = B(expG, 0.14, 0.16, 0.14, M.copper, -1.42, 2.76, 0.62);
  C(expG, 0.08, 0.08, 0.05, M.chrome, -1.42, 2.87, 0.62, 12); // diaphragm dome
  // Cold low-pressure two-phase line into evaporator (bright cyan)
  CX(expG, 0.030, 0.030, 0.40, M.cyanGlow, -1.24, 2.76, 0.62, 10);
  // Cool suction return line (evaporator -> compressor, ice blue)
  CX(expG, 0.034, 0.034, 0.72, M.iceBlue, -1.46, 2.60, 0.54, 10);
  // Animated refrigerant pulse beads
  const refBeads = [];
  for (let i = 0; i < 4; i++) {
    const mat = i < 2 ? M.hotRed : (i === 2 ? M.amber : M.cyanGlow);
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mat);
    expG.add(sp); refBeads.push(sp);
  }
  B(expG, 0.96, 0.54, 0.36, M.pick, -1.62, 2.78, 0.64);

  // ── 7. INTERIOR EVAPORATOR COIL & BLOWERS (evaporatorBlower) ──
  const evapG = mkPart("evaporatorBlower");
  // Ceiling-hung aluminum evaporator housing inside upper-front cargo box
  B(evapG, 0.66, 0.38, 1.56, M.silver, -1.04, 2.82, 0);
  B(evapG, 0.68, 0.05, 1.58, M.alu, -1.04, 2.61, 0); // condensate drain pan
  // Finned evaporator coil visible on side/bottom
  const evapCoil = B(evapG, 0.44, 0.24, 1.44, M.cyanGlow, -1.08, 2.82, 0);
  for (let i = 0; i < 5; i++) B(evapG, 0.46, 0.015, 1.46, M.chrome, -1.08, 2.72 + i * 0.048, 0);
  // Twin rear-facing evaporator blowers
  const evapFans = [];
  for (const fz of [-0.42, 0.42]) {
    const fg = new THREE.Group(); fg.position.set(-0.69, 2.84, fz); evapG.add(fg);
    CX(fg, 0.14, 0.14, 0.05, M.dark, 0, 0, 0, 14);
    for (let k = 0; k < 4; k++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.22, 0.055), M.iceBlue);
      bl.rotation.x = (k * Math.PI) / 2; fg.add(bl);
    }
    evapFans.push(fg);
  }
  // Condensate drain tube running down front wall
  C(evapG, 0.022, 0.022, 1.58, M.alu, -1.32, 1.82, 0.72, 8);
  B(evapG, 0.78, 0.42, 0.56, M.pick, -0.82, 2.74, 0.78);

  // ── 8. CEILING AIR CHUTES & FRONT RETURN BULKHEAD (airChutes) ──
  const chuteG = mkPart("airChutes");
  // Twin ceiling air delivery chutes from evaporator outlets to rear of cargo box
  for (const cz of [-0.42, 0.42]) {
    B(chuteG, 3.45, 0.14, 0.34, M.iceBlue, 1.04, 2.94, cz);
    for (let k = 0; k < 5; k++) {
      B(chuteG, 0.28, 0.03, 0.24, M.cyanGlow, -0.20 + k * 0.65, 2.86, cz); // cold diffuser vents
    }
  }
  // Ribbed front return-air bulkhead spaced off the front insulated wall
  B(chuteG, 0.06, 1.58, 1.88, M.alu, -1.24, 1.86, 0);
  for (let r = -3; r <= 3; r++) B(chuteG, 0.05, 1.54, 0.05, M.steel, -1.20, 1.86, r * 0.26);
  // Lower intake louver slot at bottom of bulkhead
  B(chuteG, 0.08, 0.14, 1.76, M.dark, -1.24, 1.12, 0);
  // Animated icy-blue cold airflow arrows looping inside box
  const coldArrows = [];
  for (let i = 0; i < 6; i++) {
    const ag = new THREE.Group();
    CX(ag, 0.022, 0.022, 0.26, M.cyanGlow, 0, 0, 0, 8);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 10), M.cyanGlow);
    cone.rotation.z = -Math.PI / 2; cone.position.x = 0.16; ag.add(cone);
    chuteG.add(ag); coldArrows.push(ag);
  }
  B(chuteG, 2.80, 0.28, 0.42, M.pick, 0.95, 2.82, 0.76);
  B(chuteG, 0.28, 1.40, 0.55, M.pick, -1.04, 1.95, 0.76);

  // ── 9. EXTRUDED ALUMINUM T-RAIL FLOOR (tRailFloor) ──
  const floorG2 = mkPart("tRailFloor");
  B(floorG2, 4.46, 0.04, 2.02, M.silver, 0.88, 0.95, 0);
  // 9 longitudinal extruded T-profile aluminum rails creating under-pallet air channels
  for (let r = -4; r <= 4; r++) {
    const rz = r * 0.22;
    B(floorG2, 4.42, 0.065, 0.032, M.alu, 0.88, 0.985, rz); // vertical T stem
    B(floorG2, 4.42, 0.022, 0.11, M.chrome, 0.88, 1.015, rz); // flat T top flange
  }
  B(floorG2, 3.40, 0.22, 0.42, M.pick, 0.88, 1.24, 0.88);

  // ── 10. INSULATED REAR SWING DOORS, HINGES & LOCK BARS (rearDoors) ──
  const doorG = mkPart("rearDoors");
  const mkDoor = (side) => {
    const piv = new THREE.Group();
    piv.position.set(3.20, 2.02, side * 1.04);
    doorG.add(piv);
    const zc = -side * 0.51;
    // Insulated door leaf + perimeter black rubber gasket
    B(piv, 0.09, 2.04, 1.01, M.white, 0, 0, zc);
    B(piv, 0.05, 2.08, 1.04, M.rubber, -0.035, 0, zc);
    // 3 heavy strap hinges bolted to corner post
    for (const hy of [-0.74, 0, 0.74]) {
      B(piv, 0.06, 0.08, 0.24, M.chrome, 0.04, hy, -side * 0.10);
      C(piv, 0.03, 0.03, 0.12, M.steel, 0.04, hy, 0, 10);
    }
    // Vertical stainless cam-lock rod + top/bottom keepers + lock handle
    C(piv, 0.024, 0.024, 2.02, M.chrome, 0.075, 0, -side * 0.76, 10);
    for (const ky of [-0.96, 0.96]) B(piv, 0.07, 0.08, 0.10, M.steel, 0.075, ky, -side * 0.76);
    const handle = B(piv, 0.04, 0.06, 0.28, M.dark, 0.10, -0.24, -side * 0.64);
    return { piv, handle };
  };
  const doorL = mkDoor(-1);
  const doorR = mkDoor(1);
  B(doorG, 0.24, 1.92, 0.22, M.pick, 3.24, 2.02, 1.08);

  // ── 11. PVC THERMAL STRIP CURTAIN (stripCurtain) ──
  const curtG = mkPart("stripCurtain");
  B(curtG, 0.08, 0.08, 1.98, M.alu, 2.84, 2.98, 0); // aluminum header rail
  const strips = [];
  for (let i = 0; i < 9; i++) {
    const sg = new THREE.Group();
    sg.position.set(2.84, 2.94, -0.84 + i * 0.21);
    B(sg, 0.018, 1.84, 0.22, M.pvc, 0, -0.92, 0);
    curtG.add(sg);
    strips.push(sg);
  }
  B(curtG, 0.36, 1.82, 0.56, M.pick, 2.74, 2.04, 0.82);

  // ── 12. DIGITAL THERMOSTAT & TEMPERATURE DISPLAY (thermostatUnit) ──
  const thermG = mkPart("thermostatUnit");
  // Roadside front-left exterior corner box so driver sees it in mirror
  B(thermG, 0.36, 0.44, 0.14, M.dark, -1.30, 2.12, 1.18);
  B(thermG, 0.30, 0.08, 0.06, M.steel, -1.30, 2.38, 1.14); // mounting bracket
  // Live LED readout screen canvas
  const tCv = document.createElement("canvas"); tCv.width = 256; tCv.height = 128;
  const tCtx = tCv.getContext("2d");
  const tTex = new THREE.CanvasTexture(tCv); tTex.colorSpace = THREE.SRGBColorSpace;
  const drawTherm = (temp, doorOpen) => {
    tCtx.fillStyle = "#06111f"; tCtx.fillRect(0, 0, 256, 128);
    tCtx.strokeStyle = doorOpen ? "#f97316" : "#38bdf8"; tCtx.lineWidth = 6; tCtx.strokeRect(4, 4, 248, 120);
    tCtx.fillStyle = doorOpen ? "#fb923c" : "#38bdf8";
    tCtx.font = "bold 56px monospace"; tCtx.textAlign = "center"; tCtx.textBaseline = "middle";
    tCtx.fillText(temp.toFixed(1) + "°C", 128, 54);
    tCtx.fillStyle = "#94a3b8"; tCtx.font = "bold 22px system-ui,sans-serif";
    tCtx.fillText(doorOpen ? "DOOR OPEN" : "SET -18.0°C", 128, 102);
    tTex.needsUpdate = true;
  };
  drawTherm(-18.0, false);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.16), new THREE.MeshBasicMaterial({ map: tTex }));
  disp.position.set(-1.30, 2.18, 1.255); thermG.add(disp);
  // Setpoint buttons & status LEDs
  for (let i = 0; i < 3; i++) B(thermG, 0.055, 0.045, 0.03, i === 0 ? M.iceBlue : M.silver, -1.39 + i * 0.09, 2.00, 1.255);
  // Sensor conduit into insulated box
  C(thermG, 0.022, 0.022, 0.42, M.chrome, -1.30, 2.54, 1.14, 8);
  B(thermG, 0.48, 0.60, 0.28, M.pick, -1.30, 2.14, 1.18);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Auto-sized non-clipping 3D step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · COMPRESS REFRIGERANT GAS", "#dc2626", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "2 · CONDENSER REJECTS HEAT", "#ea580c", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "3 · TXV METERS & EXPANDS LIQUID", "#d97706", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "4 · EVAPORATOR ABSORBS BOX HEAT", "#06b6d4", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "5 · CHUTE & T-RAIL CIRCULATION", "#0284c7", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "6 · REAR DOOR OPEN · STRIP CURTAIN", "#7c3aed", 0.0, 0.72, 0, 0.25),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeReeferTruckHud();

  const CAMS = [
    [[-0.08, 0.08, 0], 0.58, [-0.52, 0.30, 1.0]],
    [[-0.10, 0.08, 0], 0.58, [-0.56, 0.30, 1.0]],
    [[-0.04, 0.08, 0], 0.58, [-0.32, 0.30, 1.0]],
    [[0.02, 0.09, 0], 0.59, [0.16, 0.30, 1.0]],
    [[0.04, 0.09, 0], 0.59, [0.28, 0.30, 1.0]],
    [[0.08, 0.08, 0], 0.59, [0.58, 0.30, 1.0]],
  ];
  const MCAMS = [
    [[-0.04, 0.20, 0], 0.44, [-0.50, 0.32, 1.0]],
    [[-0.06, 0.20, 0], 0.44, [-0.54, 0.32, 1.0]],
    [[-0.02, 0.20, 0], 0.44, [-0.30, 0.32, 1.0]],
    [[0.02, 0.20, 0], 0.44, [0.16, 0.32, 1.0]],
    [[0.04, 0.20, 0], 0.44, [0.28, 0.32, 1.0]],
    [[0.08, 0.20, 0], 0.45, [0.56, 0.32, 1.0]],
  ];

  let lastThermKey = "";

  return {
    K, deskLift: 0.16, deskZoom: 1.40, mobZoom: 1.08, stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.05 : 1.94),
    closeup: "condenserUnit", closeDir: [-0.55, 0.30, 0.92], steps: REEFER_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      truckCab:         [-1.10, 0.18, 0],
      ladderChassis:    [0, -0.14, 0.25],
      insulatedBox:     [0, 0.38, -0.35],
      compressorDrive:  [-1.05, 0.72, 0.45],
      condenserUnit:    [-1.48, 0.95, 0],
      expansionLines:   [-0.65, 0.65, 0.85],
      evaporatorBlower: [-0.35, 0.78, 0.35],
      airChutes:        [0.15, 0.86, 0.15],
      tRailFloor:       [0.10, 0.02, 0.72],
      rearDoors:        [1.25, 0.10, 0],
      stripCurtain:     [0.82, 0.20, 0.42],
      thermostatUnit:   [-0.58, 0.15, 0.98],
    },
    animate(t) {
      const p = ((t % REEFER_T) + REEFER_T) % REEFER_T;
      const S = reeferState(p);

      // Compressor & drive pulleys spin proportionally to RPM
      const spin = S.tc * (S.compRpm / 220);
      drivePulley.rotation.z = spin;
      compPulley.rotation.z = spin * 0.82;

      // Condenser & evaporator fans spin
      for (const f of condFans) f.rotation.x = S.tc * (6 + 14 * S.condFan);
      for (const f of evapFans) f.rotation.x = S.tc * (6 + 14 * S.evapFan);

      // Heat rejection arrows outside condenser
      const showHeat = S.ph <= 1 || S.heatReject > 0.65;
      heatArrows.forEach((a, i) => {
        a.visible = showHeat;
        const cyc = (S.tc * 1.4 + i * 0.25) % 1;
        a.position.x = -2.30 - cyc * 0.55;
      });

      // Thermodynamic glow intensity by active stage
      M.hotRed.emissiveIntensity = S.ph === 0 ? 0.65 : S.ph === 1 ? 0.45 : 0.18;
      M.amber.emissiveIntensity = S.ph === 2 ? 0.68 : 0.15;
      M.cyanGlow.emissiveIntensity = S.ph === 3 ? 0.78 : S.ph === 4 ? 0.52 : 0.24;
      txvBody.scale.setScalar(S.ph === 2 ? 1.0 + 0.08 * Math.sin(S.tc * 8) : 1.0);
      evapCoil.scale.setScalar(S.ph === 3 ? 1.0 + 0.02 * Math.sin(S.tc * 6) : 1.0);

      // Refrigerant beads moving along the 4-line loop
      const f0 = (S.tc * 0.9) % 1;
      refBeads[0].position.set(-1.84 - f0 * 0.30, 2.86 + Math.min(1, f0 * 2) * 0.23, 0.44);
      refBeads[1].position.set(-2.14 + f0 * 0.52, 2.74, 0.68);
      refBeads[2].position.set(-1.42 + f0 * 0.36, 2.76, 0.62);
      refBeads[3].position.set(-1.12 - f0 * 0.70, 2.60, 0.54);

      // Cold airflow arrows circulating inside cargo box (ceiling chute -> rear -> T-rail floor -> front bulkhead)
      coldArrows.forEach((a, i) => {
        const u = (S.tc * (0.24 + 0.24 * S.airflow) + i / 6) % 1;
        a.position.z = i % 2 === 0 ? 0.42 : -0.42;
        if (u < 0.45) {
          const k = u / 0.45;
          a.position.x = -0.55 + k * 3.30;
          a.position.y = 2.76;
          a.rotation.set(0, 0, 0);
        } else if (u < 0.55) {
          const k = (u - 0.45) / 0.10;
          a.position.x = 2.75;
          a.position.y = 2.76 - k * 1.56;
          a.rotation.set(0, 0, -Math.PI / 2);
        } else if (u < 0.92) {
          const k = (u - 0.55) / 0.37;
          a.position.x = 2.75 - k * 3.85;
          a.position.y = 1.14;
          a.rotation.set(0, 0, Math.PI);
        } else {
          const k = (u - 0.92) / 0.08;
          a.position.x = -1.14;
          a.position.y = 1.14 + k * 1.56;
          a.rotation.set(0, 0, Math.PI / 2);
        }
      });

      // Rear swing doors & PVC strip curtain in Step 6
      const dAng = S.doorOpen * 1.85;
      doorL.piv.rotation.y = -dAng;
      doorR.piv.rotation.y = dAng;
      doorL.handle.rotation.y = S.doorOpen * 0.6;
      doorR.handle.rotation.y = -S.doorOpen * 0.6;
      strips.forEach((sg, i) => {
        sg.rotation.z = S.doorOpen * (0.14 + 0.12 * Math.sin(S.tc * 4.5 + i * 0.7));
      });

      // Update thermostat canvas readout when temperature/door changes
      const tKey = S.boxTemp.toFixed(1) + "|" + (S.doorOpen > 0.1 ? "1" : "0");
      if (tKey !== lastThermKey) { lastThermKey = tKey; drawTherm(S.boxTemp, S.doorOpen > 0.1); }

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 30);
      // Keep step label clear of model top (including exploded parts) and mobile Info button
      {
        const cam = LABEL_CAM.cam, l = LABELS[S.ph];
        if (cam && l) {
          const W = window.innerWidth, H = window.innerHeight;
          cam.updateMatrixWorld(); root.updateMatrixWorld(true);
          let modelTop = Infinity;
          const v = new THREE.Vector3();
          for (const part of Object.values(K.parts)) for (const mesh of part.meshes) {
            let shown = true;
            for (let o = mesh; o; o = o.parent) if (!o.visible) { shown = false; break; }
            if (!shown || !mesh.geometry || mesh.material === M.pick) continue;
            if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
            const b = mesh.geometry.boundingBox;
            for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
              v.set(x, y, z).applyMatrix4(mesh.matrixWorld).project(cam);
              modelTop = Math.min(modelTop, (1 - v.y) * 0.5 * H);
            }
          }
          const wp = l.getWorldPosition(new THREE.Vector3());
          const pr = wp.clone().project(cam), sy = (1 - pr.y) * 0.5 * H;
          const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).normalize();
          const delta = 0.01;
          const pr2 = wp.clone().addScaledVector(up, delta).project(cam);
          const pxPerUnit = ((pr2.y - pr.y) * 0.5 * H) / delta;
          const lh = l.getWorldScale(new THREE.Vector3()).y * pxPerUnit;
          const mb = document.getElementById("mechbar");
          const top = (mb ? mb.getBoundingClientRect().bottom : 0) + 6;
          let desired = sy;
          if (W > 860 && document.getElementById("step-cap") && !document.getElementById("step-cap").hidden) desired = top + lh / 2;
          if (desired + lh / 2 > modelTop - 8) desired = modelTop - 8 - lh / 2;
          if (W <= 860) {
            const info = document.querySelector(".info-reopen");
            if (info && !info.hidden) {
              const r = info.getBoundingClientRect(), cs = getComputedStyle(info);
              const lw = l.getWorldScale(new THREE.Vector3()).x * pxPerUnit;
              const sx = (pr.x + 1) * 0.5 * W;
              if (r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" &&
                  sx + lw / 2 > r.left - 4 && sx - lw / 2 < r.right + 4 &&
                  desired + lh / 2 > r.top - 4 && desired - lh / 2 < r.bottom + 4) {
                desired = r.bottom + 6 + lh / 2;
              }
            }
          }
          desired = Math.max(top + lh / 2, desired);
          if (pxPerUnit > 0 && Math.abs(desired - sy) > 0.1) {
            const target = wp.addScaledVector(up, (sy - desired) / pxPerUnit);
            l.position.copy(l.parent.worldToLocal(target));
            l.updateMatrixWorld(true);
          }
        }
      }

      hud.draw(p);
    },
  };
}


// ── v106: Wing-Body Truck (翼開式貨車 — wingBodyTruck) ──
export function buildWingBodyTruck() {
  const K = new Kit();
  const root = K.root;
  const SC = 0.110;
  const RG = new THREE.Group();
  RG.scale.setScalar(SC);
  root.add(RG);

  const M = {
    white:   new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.14 }),
    silver:  new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.26, metalness: 0.72 }),
    alu:     new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.74 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.68 }),
    dark:    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58, metalness: 0.42 }),
    chrome:  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.94 }),
    rubber:  new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 }),
    blue:    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.24 }),
    orange:  new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.22, emissive: 0x9a3412, emissiveIntensity: 0.0 }),
    amber:   new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.26, metalness: 0.28 }),
    red:     new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.30, metalness: 0.24, emissive: 0x991b1b, emissiveIntensity: 0.35 }),
    green:   new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.30, metalness: 0.20, emissive: 0x166534, emissiveIntensity: 0.35 }),
    wood:    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.84, metalness: 0.04 }),
    card:    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.76, metalness: 0.04 }),
    crate:   new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.42, metalness: 0.10 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.42 }),
    headlamp:new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.9, roughness: 0.15 }),
    taillamp:new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.65, roughness: 0.2 }),
    pick:    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const C = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.position.set(x, y, z); g.add(o); return o; };
  const CX = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.z = Math.PI / 2; return o; };
  const CZ = (g, rt, rb, h, m, x, y, z, s = 16) => { const o = C(g, rt, rb, h, m, x, y, z, s); o.rotation.x = Math.PI / 2; return o; };

  const mkPart = (id) => {
    const outer = new THREE.Group();
    RG.add(outer);
    const inner = new THREE.Group();
    outer.add(inner);
    K.parts[id] = { obj: outer, meshes: [] };
    return inner;
  };

  // Fixed loading bay pad
  const envG = new THREE.Group(); RG.add(envG);
  const padMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.90, metalness: 0.04 });
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.70, metalness: 0.02 });
  B(envG, 9.2, 0.14, 4.4, padMat, -0.1, -0.07, 0);
  for (const lz of [-1.85, 1.85]) B(envG, 8.6, 0.015, 0.09, lineMat, -0.1, 0.008, lz);

  const mkWheel = (g, x, y, z, dual = false) => {
    const wg = new THREE.Group(); wg.position.set(x, y, z); g.add(wg);
    for (const dz of dual ? [-0.15, 0.15] : [0]) {
      CZ(wg, 0.44, 0.44, 0.24, M.rubber, 0, 0, dz, 22);
      CZ(wg, 0.25, 0.25, 0.255, M.silver, 0, 0, dz, 16);
      CZ(wg, 0.12, 0.12, 0.27, M.dark, 0, 0, dz, 12);
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        CZ(wg, 0.022, 0.022, 0.265, M.chrome, Math.cos(a) * 0.17, Math.sin(a) * 0.17, dz, 6);
      }
    }
    return wg;
  };

  // ── 1. LADDER CHASSIS, SUBFRAME & DUAL WHEELS (ladderChassis) ──
  const chasG = mkPart("ladderChassis");
  for (const rz of [-0.46, 0.46]) {
    B(chasG, 6.75, 0.18, 0.08, M.dark, -0.12, 0.72, rz);
    B(chasG, 6.75, 0.03, 0.12, M.steel, -0.12, 0.80, rz);
    B(chasG, 6.75, 0.03, 0.12, M.steel, -0.12, 0.64, rz);
  }
  for (const cx of [-3.42, -2.15, -0.85, 0.55, 1.75, 3.12]) {
    B(chasG, 0.12, 0.14, 0.92, M.steel, cx, 0.72, 0);
  }
  // Subframe sills & cross-outriggers supporting the wing-body box
  for (const rz of [-0.48, 0.48]) B(chasG, 4.66, 0.09, 0.09, M.steel, 0.88, 0.86, rz);
  for (const ox of [-1.25, -0.10, 1.05, 2.20, 3.05]) B(chasG, 0.10, 0.07, 2.12, M.steel, ox, 0.86, 0);
  // Front steer axle & wheels
  CZ(chasG, 0.07, 0.07, 1.82, M.dark, -2.35, 0.44, 0, 12);
  for (const sz of [-0.46, 0.46]) B(chasG, 0.86, 0.07, 0.09, M.steel, -2.35, 0.56, sz);
  mkWheel(chasG, -2.35, 0.44, 0.92, false);
  mkWheel(chasG, -2.35, 0.44, -0.92, false);
  // Rear drive axle, diff, driveshaft & dual wheels
  CZ(chasG, 0.085, 0.085, 1.76, M.dark, 1.75, 0.44, 0, 12);
  const diffSp = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), M.dark);
  diffSp.position.set(1.75, 0.44, 0); chasG.add(diffSp);
  CX(chasG, 0.055, 0.055, 3.25, M.steel, 0.05, 0.54, 0, 10);
  for (const sz of [-0.46, 0.46]) B(chasG, 1.05, 0.09, 0.10, M.steel, 1.75, 0.58, sz);
  mkWheel(chasG, 1.75, 0.44, 0.88, true);
  mkWheel(chasG, 1.75, 0.44, -0.88, true);
  // Fuel tank (-z side) & rear underride guard
  CX(chasG, 0.20, 0.20, 1.05, M.alu, -0.35, 0.58, -0.78, 16);
  B(chasG, 0.12, 0.14, 2.16, M.steel, 3.22, 0.42, 0);
  for (const sz of [-0.82, 0.82]) {
    B(chasG, 0.08, 0.34, 0.08, M.dark, 3.16, 0.58, sz);
    B(chasG, 0.06, 0.10, 0.26, M.taillamp, 3.22, 0.76, sz);
  }
  B(chasG, 2.80, 0.34, 0.26, M.pick, 0.45, 0.62, 0.82);

  // ── 2. FORWARD-CONTROL TRUCK CAB (truckCab) ──
  const cabG = mkPart("truckCab");
  B(cabG, 1.88, 1.50, 2.02, M.white, -2.58, 1.57, 0);
  B(cabG, 1.90, 0.38, 2.04, M.blue, -2.58, 1.02, 0);
  B(cabG, 0.22, 0.88, 2.02, M.white, -3.52, 1.26, 0);
  B(cabG, 0.16, 0.24, 2.08, M.dark, -3.60, 0.76, 0);
  B(cabG, 0.06, 0.38, 1.38, M.dark, -3.62, 1.18, 0);
  for (let i = 0; i < 4; i++) B(cabG, 0.08, 0.03, 1.32, M.chrome, -3.63, 1.06 + i * 0.08, 0);
  for (const hz of [-0.78, 0.78]) B(cabG, 0.08, 0.14, 0.24, M.headlamp, -3.62, 1.02, hz);
  const ws = B(cabG, 0.06, 0.64, 1.82, M.glass, -3.50, 1.88, 0); ws.rotation.z = -0.14;
  for (const sz of [-1.015, 1.015]) {
    B(cabG, 0.88, 0.56, 0.04, M.glass, -2.72, 1.88, sz);
    B(cabG, 0.08, 0.64, 0.06, M.dark, -3.18, 1.88, sz);
    B(cabG, 0.42, 0.05, 0.12, M.alu, -2.35, 0.74, sz * 0.98);
    B(cabG, 0.08, 0.36, 0.14, M.dark, -3.38, 1.86, sz * 1.18);
    B(cabG, 0.04, 0.04, 0.24, M.dark, -3.36, 2.02, sz * 1.08);
    B(cabG, 0.04, 0.04, 0.24, M.dark, -3.36, 1.70, sz * 1.08);
  }
  // Aerodynamic cab roof wind deflector matching box height
  const fair = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.55, 1.84), M.white);
  fair.position.set(-2.32, 2.52, 0); fair.rotation.z = 0.26; cabG.add(fair);
  for (const sz of [-1.02, 1.02]) B(cabG, 0.96, 0.12, 0.10, M.dark, -2.35, 0.94, sz);

  // ── 3. FRONT/REAR BULKHEADS & CENTER ROOF RIDGE SPINE (bulkheadSpine) ──
  const spineG = mkPart("bulkheadSpine");
  // Front corrugated steel bulkhead wall (x = -1.42, y = 0.96..3.10, z = -1.10..+1.10)
  B(spineG, 0.09, 2.16, 2.22, M.silver, -1.42, 2.04, 0);
  for (let rz = -4; rz <= 4; rz++) B(spineG, 0.04, 2.06, 0.06, M.alu, -1.47, 2.04, rz * 0.24);
  for (const cz of [-1.10, 1.10]) B(spineG, 0.12, 2.22, 0.10, M.steel, -1.42, 2.04, cz);
  // Rear portal bulkhead frame (x = +3.18)
  for (const cz of [-1.10, 1.10]) B(spineG, 0.12, 2.22, 0.10, M.steel, 3.18, 2.04, cz);
  B(spineG, 0.12, 0.14, 2.28, M.steel, 3.18, 3.10, 0);
  B(spineG, 0.12, 0.10, 2.28, M.steel, 3.18, 0.96, 0);
  // Heavy longitudinal center roof ridge spine beam connecting front & rear bulkheads
  B(spineG, 4.72, 0.16, 0.24, M.blue, 0.88, 3.12, 0);
  B(spineG, 4.66, 0.06, 0.30, M.chrome, 0.88, 3.20, 0); // waterproof rubber-capped ridge seal
  // Continuous stainless hinge knuckles along both edges of center ridge spine
  for (let i = 0; i < 8; i++) {
    const hx = -1.15 + i * 0.58;
    for (const hz of [-0.14, 0.14]) CX(spineG, 0.032, 0.032, 0.22, M.chrome, hx, 3.14, hz, 10);
  }
  B(spineG, 0.34, 2.20, 0.36, M.pick, -1.42, 2.04, 1.02);

  // ── 4 & 5. LEFT (+z) & RIGHT (-z) GULL-WING PANELS (leftWing, rightWing) ──
  const mkWing = (id, side) => {
    const g = mkPart(id);
    const piv = new THREE.Group();
    piv.position.set(0.88, 3.14, side * 0.12);
    g.add(piv);
    // Roof half extending outward from center spine to side edge (width = 1.00)
    B(piv, 4.52, 0.06, 1.00, M.white, 0, 0, side * 0.50);
    // Internal aluminum roof bow ribs
    for (let i = -3; i <= 3; i++) B(piv, 0.06, 0.05, 0.96, M.alu, i * 0.68, -0.04, side * 0.50);
    // Corner cant rail extrusion
    B(piv, 4.56, 0.10, 0.10, M.alu, 0, -0.02, side * 0.99);
    // Upper corrugated aluminum side wall hanging down from cant rail (h = 1.48, y = 3.12 -> 1.64)
    B(piv, 4.52, 1.48, 0.06, M.silver, 0, -0.76, side * 0.99);
    for (let r = 0; r < 5; r++) B(piv, 4.46, 0.045, 0.02, M.white, 0, -0.26 - r * 0.26, side * 1.025);
    // Blue livery stripe along wing side
    B(piv, 4.48, 0.18, 0.02, M.blue, 0, -1.24, side * 1.025);
    // Bottom weatherproof rubber drip seal
    B(piv, 4.54, 0.06, 0.08, M.rubber, 0, -1.50, side * 0.99);
    return piv;
  };
  // Exposed front-corner bulkhead header & ridge end-cap pick proxies
  B(spineG, 0.28, 0.46, 0.36, M.pick, -1.40, 3.16, 0.0);
  B(spineG, 0.28, 0.46, 0.36, M.pick, 3.16, 3.16, 0.0);

  const leftWingPiv = mkWing("leftWing", 1);
  const rightWingPiv = mkWing("rightWing", -1);
  // Roof-half pick slab on rightWing so elevated mobile overview hits cleanly
  B(rightWingPiv, 4.30, 0.22, 0.92, M.pick, 0, 0.06, -0.58);

  // ── 6. FRONT & REAR HYDRAULIC WING CYLINDERS (wingCylinders) ──
  const cylG = mkPart("wingCylinders");
  // 4 hydraulic cylinders: front (-1.30) and rear (+3.06), left (+1) and right (-1)
  const hydCyls = [];
  for (const cx of [-1.30, 3.06]) {
    for (const side of [1, -1]) {
      const basePos = new THREE.Vector3(cx, 1.68, side * 0.24);
      // Welded lower clevis bracket on bulkhead
      B(cylG, 0.10, 0.16, 0.16, M.dark, basePos.x, basePos.y, basePos.z);
      const cg = new THREE.Group(); cg.position.copy(basePos); cylG.add(cg);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.92, 14), M.orange);
      barrel.position.y = 0.46; cg.add(barrel);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.070, 0.08, 14), M.dark);
      collar.position.y = 0.90; cg.add(collar);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 12), M.chrome);
      cg.add(rod);
      hydCyls.push({ cg, rod, basePos, cx, side });
    }
  }
  // Exterior front-bulkhead hydraulic manifold & twin high-pressure steel lines (visible behind cab)
  B(cylG, 0.10, 0.28, 0.34, M.dark, -1.44, 1.98, 0.96);
  C(cylG, 0.024, 0.024, 0.92, M.orange, -1.44, 2.42, 0.90, 10);
  C(cylG, 0.024, 0.024, 0.92, M.chrome, -1.44, 2.42, 1.02, 10);
  // Exterior rear-bulkhead hydraulic manifold & lines (visible from rear-left overview)
  B(cylG, 0.10, 0.26, 0.24, M.dark, 3.16, 2.26, 1.10);
  C(cylG, 0.022, 0.022, 0.80, M.orange, 3.16, 2.60, 1.12, 10);
  // Generous pick proxies on front/rear cylinders + exterior front & rear bulkhead manifolds
  B(cylG, 0.30, 1.25, 0.34, M.pick, -1.44, 2.26, 1.02);
  B(cylG, 0.32, 1.20, 0.34, M.pick, 3.18, 2.40, 1.18);
  B(cylG, 0.28, 1.40, 0.42, M.pick, -1.26, 2.38, 0.62);
  B(cylG, 0.28, 1.40, 0.42, M.pick, 3.02, 2.38, 0.62);

  // ── 7. ELECTRO-HYDRAULIC POWER PACK & CONTROL BOX (hydPowerPack) ──
  const packG = mkPart("hydPowerPack");
  // Chassis-mounted power pack on +z side under front of cargo box
  B(packG, 0.92, 0.34, 0.36, M.steel, -0.58, 0.62, 0.86); // steel mounting enclosure
  CX(packG, 0.11, 0.11, 0.36, M.blue, -0.80, 0.64, 0.88, 16); // 24V electric motor
  B(packG, 0.16, 0.18, 0.18, M.dark, -0.54, 0.64, 0.88); // hydraulic gear pump & solenoid manifold
  B(packG, 0.30, 0.26, 0.28, M.amber, -0.28, 0.62, 0.88); // hydraulic oil reservoir tank
  // Hydraulic pressure hoses routed up to front bulkhead cylinders
  C(packG, 0.020, 0.020, 1.10, M.orange, -1.16, 1.20, 0.92, 8);
  CX(packG, 0.020, 0.020, 0.64, M.orange, -0.84, 0.70, 0.92, 8);
  // Roadside weatherproof control box with Up/Down buttons
  B(packG, 0.22, 0.28, 0.10, M.dark, -1.18, 0.88, 1.04);
  B(packG, 0.06, 0.06, 0.04, M.green, -1.22, 0.93, 1.10);
  B(packG, 0.06, 0.06, 0.04, M.red, -1.14, 0.93, 1.10);
  B(packG, 1.15, 0.54, 0.46, M.pick, -0.68, 0.70, 0.90);

  // ── 8. FOLD-DOWN LOWER SIDE GATES & LATCHES (dropSideGates) ──
  const gateG = mkPart("dropSideGates");
  const mkGate = (side) => {
    const piv = new THREE.Group();
    piv.position.set(0.88, 0.96, side * 1.10);
    gateG.add(piv);
    // Extruded aluminum drop-side gate plank (h = 0.66, y = 0.96..1.62)
    B(piv, 4.46, 0.66, 0.07, M.alu, 0, 0.33, 0);
    for (let r = 0; r < 3; r++) B(piv, 4.42, 0.035, 0.085, M.silver, 0, 0.14 + r * 0.20, 0);
    // 4 forged steel bottom hinges along floor side rail
    for (const hx of [-1.80, -0.60, 0.60, 1.80]) B(piv, 0.10, 0.14, 0.12, M.dark, hx, 0.03, side * 0.02);
    // Front & rear over-center gate latches
    for (const lx of [-2.18, 2.18]) B(piv, 0.08, 0.22, 0.09, M.orange, lx, 0.46, side * 0.03);
    return piv;
  };
  const leftGatePiv = mkGate(1);
  const rightGatePiv = mkGate(-1);

  // ── 9. WING LOCK HOOKS & MECHANICAL SAFETY STAYS (wingLocks) ──
  const lockG = mkPart("wingLocks");
  const lockPins = [];
  const safetyStays = [];
  for (const lx of [-1.36, 3.12]) {
    for (const side of [1, -1]) {
      // Exterior corner wing lock housing & indicator pin on bulkhead edge
      B(lockG, 0.14, 0.26, 0.14, M.dark, lx, 1.66, side * 1.14);
      const pin = B(lockG, 0.10, 0.14, 0.14, M.red, lx, 1.66, side * 1.20);
      lockPins.push(pin);
      // Mechanical overhead safety stay bar hinged near upper bulkhead
      const st = new THREE.Group();
      st.position.set(lx, 2.68, side * 0.22);
      B(st, 0.05, 0.72, 0.05, M.amber, 0, 0.36, 0);
      lockG.add(st);
      safetyStays.push({ st, side });
    }
  }
  B(lockG, 0.36, 0.58, 0.34, M.pick, -1.36, 1.62, 1.28);
  B(lockG, 0.42, 0.60, 0.38, M.pick, 3.16, 1.62, 1.32);

  // ── 10. REAR DOUBLE SWING DOORS & CAM-LOCKS (rearDoors) ──
  const doorG = mkPart("rearDoors");
  for (const side of [-1, 1]) {
    const zc = side * 0.52;
    B(doorG, 0.08, 2.04, 1.02, M.white, 3.21, 2.03, zc);
    B(doorG, 0.04, 2.06, 1.04, M.rubber, 3.17, 2.03, zc);
    for (const hy of [1.28, 2.03, 2.78]) B(doorG, 0.06, 0.08, 0.24, M.chrome, 3.25, hy, side * 0.94);
    C(doorG, 0.024, 0.024, 2.00, M.chrome, 3.27, 2.03, side * 0.32, 10);
    B(doorG, 0.05, 0.07, 0.24, M.dark, 3.29, 1.72, side * 0.42);
  }
  B(doorG, 0.26, 2.00, 0.24, M.pick, 3.24, 2.03, 1.06);

  // ── 11. CARGO FLOOR & TIE-DOWN LASHING RAILS (cargoFloor) ──
  const floorG2 = mkPart("cargoFloor");
  // Hardwood plank cargo deck
  B(floorG2, 4.58, 0.07, 2.16, M.wood, 0.88, 0.94, 0);
  // Heavy steel perimeter rub rails (exposed sill below drop-side gates)
  for (const rz of [-1.12, 1.12]) B(floorG2, 4.64, 0.12, 0.08, M.steel, 0.88, 0.90, rz);
  // Twin recessed aluminum tie-down lashing rails with D-ring anchors
  for (const rz of [-0.74, 0.74]) {
    B(floorG2, 4.44, 0.025, 0.12, M.chrome, 0.88, 0.985, rz);
    for (let i = -3; i <= 3; i++) B(floorG2, 0.10, 0.04, 0.08, M.orange, 0.88 + i * 0.64, 1.00, rz);
  }
  B(floorG2, 4.40, 0.20, 0.26, M.pick, 0.88, 0.88, 1.16);

  // ── 12. PALLETIZED FREIGHT & SIDE-LOADING FORKLIFT TINES (sidePalletLoad) ──
  const loadG = mkPart("sidePalletLoad");
  // Two secured palletized freight stacks on deck (x = -0.52 and x = +2.20)
  for (const px of [-0.52, 2.20]) {
    B(loadG, 1.02, 0.12, 1.36, M.wood, px, 1.04, -0.04);
    B(loadG, 0.96, 0.94, 1.24, px < 0 ? M.card : M.crate, px, 1.57, -0.04);
    // Orange lashing straps over cargo down to tie-down rails
    B(loadG, 0.08, 1.08, 1.48, M.orange, px, 1.52, -0.04);
  }
  // Third palletized freight stack side-loaded into center bay (x = +0.84) during Step 5
  const movingPallet = new THREE.Group(); loadG.add(movingPallet);
  B(movingPallet, 1.02, 0.12, 1.26, M.wood, 0.84, 1.04, 0);
  B(movingPallet, 0.94, 0.88, 1.16, M.card, 0.84, 1.54, 0);
  B(movingPallet, 0.96, 0.10, 1.18, M.blue, 0.84, 1.62, 0);
  // Forklift carriage & steel tines sliding pallet in from +z side
  const forkG = new THREE.Group(); loadG.add(forkG);
  for (const fx of [0.54, 1.14]) B(forkG, 0.09, 0.045, 1.28, M.dark, fx, 1.01, 0.08);
  B(forkG, 0.92, 0.72, 0.08, M.amber, 0.84, 1.34, 0.76);
  B(forkG, 0.09, 1.10, 0.10, M.dark, 0.44, 1.32, 0.82);
  B(forkG, 0.09, 1.10, 0.10, M.dark, 1.24, 1.32, 0.82);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Auto-sized non-clipping 3D step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · UNLATCH WING LOCKS", "#d97706", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "2 · HYDRAULIC PUMP PRESSURIZES", "#ea580c", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "3 · CYLINDERS LIFT GULL-WINGS", "#0284c7", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "4 · DROP LOWER SIDE GATES", "#f97316", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "5 · SIDE-LOAD PALLETIZED FREIGHT", "#7c3aed", 0.0, 0.72, 0, 0.25),
    mkLabel40(lbL, "6 · CLOSE & LOCK WEATHERPROOF", "#16a34a", 0.0, 0.72, 0, 0.25),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeWingBodyTruckHud();

  const CAMS = [
    [[0.02, 0.12, 0], 0.62, [-0.46, 0.30, 1.0]],
    [[0.00, 0.12, 0], 0.62, [-0.40, 0.28, 1.0]],
    [[0.04, 0.15, 0], 0.68, [0.46, 0.28, 1.0]],
    [[0.04, 0.15, 0], 0.68, [0.42, 0.28, 1.0]],
    [[0.06, 0.15, 0], 0.70, [0.36, 0.28, 1.0]],
    [[0.04, 0.13, 0], 0.64, [0.52, 0.30, 1.0]],
  ];
  const MCAMS = [
    [[0.02, 0.22, 0], 0.50, [-0.44, 0.32, 1.0]],
    [[0.00, 0.22, 0], 0.50, [-0.38, 0.30, 1.0]],
    [[0.04, 0.24, 0], 0.56, [0.44, 0.30, 1.0]],
    [[0.04, 0.24, 0], 0.56, [0.40, 0.30, 1.0]],
    [[0.06, 0.24, 0], 0.58, [0.34, 0.30, 1.0]],
    [[0.04, 0.22, 0], 0.52, [0.50, 0.32, 1.0]],
  ];

  const _up = new THREE.Vector3(0, 1, 0), _dir = new THREE.Vector3();

  return {
    K, deskLift: 0.15, deskZoom: 1.54, mobZoom: 1.24, stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.08 : 1.94),
    closeup: "wingCylinders", closeDir: [0.48, 0.32, 0.92], steps: WING_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      truckCab:       [-1.15, 0.16, 0],
      ladderChassis:  [0, -0.14, 0.22],
      bulkheadSpine:  [0, 0.55, 0],
      leftWing:       [0, 0.72, 0.95],
      rightWing:      [0, 0.72, -0.95],
      wingCylinders:  [0, 0.28, 0.58],
      hydPowerPack:   [-0.38, -0.16, 0.92],
      dropSideGates:  [0, -0.10, 0.90],
      wingLocks:      [-0.35, 0.18, 0.95],
      rearDoors:      [1.22, 0.12, 0],
      cargoFloor:     [0, 0.08, 0.35],
      sidePalletLoad: [0.12, 0.32, 0.55],
    },
    animate(t) {
      const p = ((t % WING_T) + WING_T) % WING_T;
      const S = wingState(p);

      // Left & Right Gull-Wings pivot around center roof ridge spine
      const wRad = (S.wingDeg * Math.PI) / 180;
      leftWingPiv.rotation.x = -wRad;
      rightWingPiv.rotation.x = wRad;

      // Hydraulic cylinders dynamically aim from bulkhead clevis to moving wing bracket
      for (const h of hydCyls) {
        const zAttach = h.side * (0.12 + 0.62 * Math.cos(wRad));
        const yAttach = 3.14 + 0.62 * Math.sin(wRad);
        _dir.set(0, yAttach - h.basePos.y, zAttach - h.basePos.z);
        const len = Math.max(0.4, _dir.length());
        _dir.normalize();
        h.cg.quaternion.setFromUnitVectors(_up, _dir);
        h.rod.scale.y = len;
        h.rod.position.y = len * 0.5;
      }

      // Hydraulic glow when pump is pressurizing
      M.orange.emissiveIntensity = S.bar > 80 ? 0.25 + 0.45 * S.pumpOn : 0.0;

      // Lower side gates fold downward around floor hinges
      const gRad = (S.gateDeg * Math.PI) / 180;
      leftGatePiv.rotation.x = gRad;
      rightGatePiv.rotation.x = -gRad;

      // Wing locks & mechanical overhead safety stays
      const pinMat = S.unlocked > 0.5 ? M.green : M.red;
      for (const pn of lockPins) {
        pn.material = pinMat;
        pn.position.y = 1.66 + S.unlocked * 0.08;
      }
      for (const s of safetyStays) {
        s.st.rotation.x = -s.side * (0.15 + S.stayLock * 0.72);
      }

      // Staged roadside pallet (visible & clickable at t=0) lifted & side-loaded by forklift in Step 5
      movingPallet.visible = true;
      const onDeck = S.palletIn;
      const liftY = onDeck > 0.01 && onDeck < 0.99 ? Math.sin(onDeck * Math.PI) * 0.22 : 0;
      const baseY = onDeck < 0.05 ? -0.88 * (1 - onDeck / 0.05) : 0;
      movingPallet.position.set((1 - onDeck) * -0.52, baseY + liftY, (1 - onDeck) * 1.62);
      forkG.visible = S.forkIn > 0.02;
      forkG.position.set((1 - S.forkIn) * -0.52, liftY, (1 - S.forkIn) * 1.62);

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 30);
      // Keep step label above highest visible part (including raised open wings!) and clear of mobile Info button
      {
        const cam = LABEL_CAM.cam, l = LABELS[S.ph];
        if (cam && l) {
          const W = window.innerWidth, H = window.innerHeight;
          cam.updateMatrixWorld(); root.updateMatrixWorld(true);
          let modelTop = Infinity;
          const v = new THREE.Vector3();
          for (const part of Object.values(K.parts)) for (const mesh of part.meshes) {
            let shown = true;
            for (let o = mesh; o; o = o.parent) if (!o.visible) { shown = false; break; }
            if (!shown || !mesh.geometry || mesh.material === M.pick) continue;
            if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
            const b = mesh.geometry.boundingBox;
            for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
              v.set(x, y, z).applyMatrix4(mesh.matrixWorld).project(cam);
              modelTop = Math.min(modelTop, (1 - v.y) * 0.5 * H);
            }
          }
          const wp = l.getWorldPosition(new THREE.Vector3());
          const pr = wp.clone().project(cam), sy = (1 - pr.y) * 0.5 * H;
          const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).normalize();
          const delta = 0.01;
          const pr2 = wp.clone().addScaledVector(up, delta).project(cam);
          const pxPerUnit = ((pr2.y - pr.y) * 0.5 * H) / delta;
          const lh = l.getWorldScale(new THREE.Vector3()).y * pxPerUnit;
          const mb = document.getElementById("mechbar");
          const top = (mb ? mb.getBoundingClientRect().bottom : 0) + 6;
          let desired = sy;
          if (W > 860 && document.getElementById("step-cap") && !document.getElementById("step-cap").hidden) desired = top + lh / 2;
          if (desired + lh / 2 > modelTop - 8) desired = modelTop - 8 - lh / 2;
          if (W <= 860) {
            const info = document.querySelector(".info-reopen");
            if (info && !info.hidden) {
              const r = info.getBoundingClientRect(), cs = getComputedStyle(info);
              const lw = l.getWorldScale(new THREE.Vector3()).x * pxPerUnit;
              const sx = (pr.x + 1) * 0.5 * W;
              if (r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" &&
                  sx + lw / 2 > r.left - 4 && sx - lw / 2 < r.right + 4 &&
                  desired + lh / 2 > r.top - 4 && desired - lh / 2 < r.bottom + 4) {
                desired = r.bottom + 6 + lh / 2;
              }
            }
          }
          desired = Math.max(top + lh / 2, desired);
          if (pxPerUnit > 0 && Math.abs(desired - sy) > 0.1) {
            const target = wp.addScaledVector(up, (sy - desired) / pxPerUnit);
            l.position.copy(l.parent.worldToLocal(target));
            l.updateMatrixWorld(true);
          }
        }
      }

      hud.draw(p);
    },
  };
}


// ═══ CONTAINER TRUCK — SEMI-TRACTOR + 40 FT ISO CONTAINER ON SKELETAL CHASSIS ═══
export function buildContainerTruck() {
  const K = new Kit();
  const root = K.root;

  const S_SCALE = 0.086;
  const rig = new THREE.Group();
  rig.scale.setScalar(S_SCALE);
  rig.position.set(0.02, -0.02, 0);
  root.add(rig);

  const M = {
    cabBlue:  new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.25 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.12 }),
    contBlue: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.44, metalness: 0.30 }),
    contRib:  new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.48, metalness: 0.32 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.68 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.50, metalness: 0.60 }),
    cast:     new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.72 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.90 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.30, metalness: 0.72 }),
    tire:     new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.86, metalness: 0.08 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.20, transparent: true, opacity: 0.72 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34, metalness: 0.30, emissive: 0x9a3412, emissiveIntensity: 0 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.34, metalness: 0.28 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.25 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.25 }),
    green:    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35, metalness: 0.25 }),
    road:     new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.04 }),
    stripe:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.70, metalness: 0.05 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const C = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };
  const CZ = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.x = Math.PI / 2; return o; };
  const CX = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.z = Math.PI / 2; return o; };

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };

  // Road apron with animated center dashed stripes (non-part visual base)
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 10.6, 0.08, 3.30, M.road, 0.0, -0.04, 0);
  const stripes = [];
  for (let i = -4; i <= 4; i++) {
    stripes.push(B(roadG, 0.58, 0.015, 0.07, M.stripe, i * 1.15, 0.01, 1.38));
    stripes.push(B(roadG, 0.58, 0.015, 0.07, M.stripe, i * 1.15, 0.01, -1.38));
  }

  // Rolling assembly group (moves slightly in Step 6)
  const rollG = new THREE.Group(); rig.add(rollG);
  // Tractor sliding group (reverses in Step 1 from dx = -0.86 to dx = 0)
  const tractorSlide = new THREE.Group(); rollG.add(tractorSlide);
  // Trailer group (lifts slightly onto fifth wheel in Step 2)
  const trailerSlide = new THREE.Group(); rollG.add(trailerSlide);

  const wheels = [];
  const mkWheel = (parent, x, y, z, dual = false) => {
    const wg = new THREE.Group(); wg.position.set(x, y, z); parent.add(wg);
    const offsets = dual ? [-0.11, 0.11] : [0];
    for (const oz of offsets) {
      CZ(wg, 0.36, 0.36, 0.18, M.tire, 0, 0, oz, 20);
      CZ(wg, 0.20, 0.20, 0.20, M.alu, 0, 0, oz, 14);
      CZ(wg, 0.08, 0.08, 0.22, M.dark, 0, 0, oz, 10);
      B(wg, 0.30, 0.04, 0.22, M.steel, 0, 0, oz);
    }
    wheels.push(wg);
    return wg;
  };

  // ── 1. TRACTOR LADDER FRAME & TANDEM DRIVE AXLES (tractorFrame) ──
  const tFrameG = mkPart("tractorFrame", tractorSlide);
  // Twin C-channel steel frame rails
  for (const rz of [-0.42, 0.42]) B(tFrameG, 3.60, 0.22, 0.10, M.dark, -2.52, 0.62, rz);
  // Crossmembers & front steel bumper
  for (const cx of [-4.22, -3.40, -2.40, -1.65, -0.85]) B(tFrameG, 0.12, 0.18, 0.84, M.steel, cx, 0.62, 0);
  B(tFrameG, 0.18, 0.26, 1.80, M.chrome, -4.34, 0.48, 0);
  // Front steer axle + tandem rear drive axles with differential housings & air-ride bags
  CZ(tFrameG, 0.07, 0.07, 1.66, M.steel, -3.65, 0.36, 0, 12);
  mkWheel(tFrameG, -3.65, 0.36, 0.82, false);
  mkWheel(tFrameG, -3.65, 0.36, -0.82, false);
  for (const ax of [-1.96, -1.16]) {
    CZ(tFrameG, 0.08, 0.08, 1.68, M.steel, ax, 0.36, 0, 12);
    B(tFrameG, 0.24, 0.24, 0.28, M.dark, ax, 0.38, 0); // differential pumpkin
    for (const sz of [-0.42, 0.42]) C(tFrameG, 0.11, 0.11, 0.22, M.tire, ax, 0.50, sz, 12); // air suspension bag
    mkWheel(tFrameG, ax, 0.36, 0.78, true);
    mkWheel(tFrameG, ax, 0.36, -0.78, true);
  }
  // Rear mudflaps & quarter fenders
  for (const sz of [-0.78, 0.78]) B(tFrameG, 0.04, 0.42, 0.40, M.tire, -0.74, 0.38, sz);
  // Generous pick proxies on rear tandem wheels & front steer wheel
  B(tFrameG, 1.55, 0.70, 0.42, M.pick, -1.56, 0.44, 0.84);
  B(tFrameG, 0.85, 0.70, 0.36, M.pick, -3.65, 0.44, 0.86);

  // ── 2. SEMI-TRACTOR SLEEPER CAB (tractorCab) ──
  const cabG = mkPart("tractorCab", tractorSlide);
  // Main cab + aerodynamic hood & sleeper box
  B(cabG, 1.48, 1.46, 1.72, M.white, -3.32, 1.54, 0);
  B(cabG, 1.50, 0.42, 1.74, M.cabBlue, -3.32, 1.02, 0);
  // Aerodynamic roof wind deflector
  B(cabG, 1.18, 0.40, 1.62, M.cabBlue, -3.14, 2.44, 0);
  // Front sloped hood & chrome radiator grille
  B(cabG, 0.52, 0.82, 1.56, M.white, -4.16, 1.18, 0);
  B(cabG, 0.08, 0.62, 1.10, M.chrome, -4.43, 1.18, 0);
  for (let i = -3; i <= 3; i++) B(cabG, 0.10, 0.03, 1.02, M.dark, -4.44, 1.18 + i * 0.08, 0);
  // Headlights, windshield & side windows
  for (const lz of [-0.66, 0.66]) B(cabG, 0.06, 0.16, 0.24, M.amber, -4.42, 0.90, lz);
  B(cabG, 0.08, 0.54, 1.48, M.glass, -4.06, 1.82, 0);
  for (const sz of [-0.87, 0.87]) {
    B(cabG, 0.72, 0.46, 0.05, M.glass, -3.56, 1.82, sz);
    B(cabG, 0.10, 0.34, 0.10, M.dark, -3.96, 1.74, sz * 1.12); // West Coast mirror
    // Cylindrical aluminum diesel fuel tank & boarding steps under cab door
    CX(cabG, 0.20, 0.20, 0.92, M.alu, -2.96, 0.56, sz * 0.86, 16);
    B(cabG, 0.50, 0.05, 0.18, M.chrome, -3.55, 0.66, sz * 0.96);
  }
  // Vertical chrome exhaust stack behind cab
  C(cabG, 0.065, 0.065, 1.92, M.chrome, -2.52, 1.74, -0.76, 14);
  B(cabG, 1.85, 1.95, 1.80, M.pick, -3.40, 1.66, 0);

  // ── 3. FIFTH WHEEL COUPLING & LOCKING JAWS (fifthWheel) ──
  const fwG = mkPart("fifthWheel", tractorSlide);
  // Heavy trunnion mounting brackets bolted to tractor rails
  for (const sz of [-0.42, 0.42]) B(fwG, 0.34, 0.22, 0.16, M.steel, -1.56, 0.82, sz);
  // Greased horseshoe fifth wheel top plate with rear entry throat
  C(fwG, 0.48, 0.50, 0.10, M.dark, -1.56, 0.94, 0, 22);
  B(fwG, 0.46, 0.11, 0.34, M.cast, -1.24, 0.94, 0.28);
  B(fwG, 0.46, 0.11, 0.34, M.cast, -1.24, 0.94, -0.28);
  // Internal locking jaw pair + bright red/green side release handle
  const jawL = B(fwG, 0.24, 0.08, 0.12, M.orange, -1.52, 0.95, 0.10);
  const jawR = B(fwG, 0.24, 0.08, 0.12, M.orange, -1.52, 0.95, -0.10);
  const relHandle = B(fwG, 0.08, 0.08, 0.48, M.red, -1.56, 0.86, 0.68);
  const lockInd = B(fwG, 0.14, 0.14, 0.14, M.red, -1.56, 0.86, 0.94);
  B(fwG, 0.92, 0.46, 1.38, M.pick, -1.52, 0.92, 0.34);

  // ── 4. GLAD-HAND AIR LINES & 7-WAY ELECTRICAL CABLE (airElectricLines) ──
  const linesG = mkPart("airElectricLines", tractorSlide);
  // Chrome pogo-stick hose tender mast behind cab
  C(linesG, 0.032, 0.032, 1.30, M.chrome, -2.50, 1.44, 0.52, 10);
  B(linesG, 0.14, 0.14, 0.34, M.dark, -2.50, 2.04, 0.52);
  // 3 dynamic coiled lines (red emergency, blue service, green 7-way electric)
  const mkLine = (mat, oz) => {
    const lg = new THREE.Group(); lg.position.set(-2.46, 1.98, 0.42 + oz); linesG.add(lg);
    const seg = CX(lg, 0.032, 0.032, 1.0, mat, 0.5, -0.22, 0, 10);
    // Decorative spring coils
    for (let i = 0; i < 4; i++) C(lg, 0.055, 0.055, 0.04, mat, 0.2 + i * 0.2, -0.22, 0, 10);
    return lg;
  };
  const redLine = mkLine(M.red, 0.14);
  const blueLine = mkLine(M.blue, 0.0);
  const elecLine = mkLine(M.green, -0.14);
  B(linesG, 0.80, 1.15, 0.58, M.pick, -2.30, 1.62, 0.52);

  // ── 5. UPPER COUPLER PLATE & TRAILER KINGPIN (kingpinPlate) ──
  const kpG = mkPart("kingpinPlate", trailerSlide);
  // Heavy steel upper coupler skid plate bolted under gooseneck nose
  B(kpG, 1.04, 0.09, 1.56, M.steel, -1.32, 1.02, 0);
  // Side yellow alignment flange clearly visible & clickable from outside
  B(kpG, 0.72, 0.12, 0.10, M.amber, -1.32, 1.00, 0.82);
  B(kpG, 0.72, 0.12, 0.10, M.amber, -1.32, 1.00, -0.82);
  // Forged vertical 2-inch steel kingpin with lower locking mushroom collar
  C(kpG, 0.065, 0.065, 0.22, M.chrome, -1.56, 0.88, 0, 16);
  C(kpG, 0.095, 0.095, 0.06, M.chrome, -1.56, 0.76, 0, 16);
  B(kpG, 1.08, 0.44, 1.72, M.pick, -1.34, 0.90, 0.16);

  // ── 6. SKELETAL GOOSENECK CONTAINER CHASSIS (skeletalChassis) ──
  const chasG = mkPart("skeletalChassis", trailerSlide);
  // Stepped front gooseneck I-beams (x = -1.78 .. -0.30)
  for (const rz of [-0.52, 0.52]) {
    B(chasG, 1.48, 0.14, 0.12, M.dark, -1.04, 1.12, rz);
    // Angled transition web down to main lower rails
    B(chasG, 0.36, 0.28, 0.12, M.dark, -0.32, 1.02, rz);
    // Main longitudinal skeletal I-beams (x = -0.20 .. +4.34)
    B(chasG, 4.54, 0.22, 0.12, M.dark, 2.07, 0.94, rz);
    B(chasG, 4.54, 0.05, 0.18, M.steel, 2.07, 1.06, rz);
    B(chasG, 4.54, 0.05, 0.18, M.steel, 2.07, 0.82, rz);
  }
  // Open skeletal crossmembers & front/rear wide bolster beams
  for (const cx of [-1.72, -0.82, 0.30, 1.25, 2.20, 3.20, 4.26]) {
    B(chasG, 0.14, 0.14, cx === -1.72 || cx === 4.26 ? 1.88 : 1.14, M.steel, cx, cx < -0.5 ? 1.10 : 0.96, 0);
  }
  // Trailer front glad-hand coupler receptacle box on nose
  B(chasG, 0.14, 0.28, 0.52, M.dark, -1.80, 1.24, 0.42);
  B(chasG, 0.08, 0.08, 0.08, M.red, -1.86, 1.28, 0.56);
  B(chasG, 0.08, 0.08, 0.08, M.blue, -1.86, 1.28, 0.42);
  B(chasG, 0.08, 0.08, 0.08, M.green, -1.86, 1.28, 0.28);
  // Rear ICC underride bumper guard & tail lights
  B(chasG, 0.14, 0.16, 1.80, M.steel, 4.38, 0.50, 0);
  for (const sz of [-0.62, 0.62]) B(chasG, 0.10, 0.40, 0.10, M.dark, 4.32, 0.70, sz);
  for (const lz of [-0.72, 0.72]) B(chasG, 0.06, 0.10, 0.22, M.red, 4.36, 0.96, lz);
  // Clean exposed chassis pick proxies along center open bay & rear ICC bumper
  B(chasG, 2.20, 0.34, 0.36, M.pick, 1.15, 0.94, 0.78);
  B(chasG, 0.40, 0.48, 1.76, M.pick, 4.36, 0.66, 0);

  // ── 7. TELESCOPIC LANDING GEAR & CRANK GEARBOX (landingGear) ──
  const lgG = mkPart("landingGear", trailerSlide);
  const innerLegs = [];
  for (const sz of [-0.62, 0.62]) {
    // Upper square outer leg housing + diagonal gusset strut to chassis
    B(lgG, 0.18, 0.56, 0.18, M.dark, -0.18, 0.70, sz);
    B(lgG, 0.44, 0.08, 0.08, M.steel, 0.06, 0.80, sz);
    // Retracting telescopic inner drop-leg + wide steel sand shoe
    const il = new THREE.Group(); lgG.add(il);
    B(il, 0.13, 0.44, 0.13, M.chrome, -0.18, 0.28, sz);
    B(il, 0.34, 0.07, 0.28, M.orange, -0.18, 0.04, sz);
    innerLegs.push(il);
  }
  // Cross-drive shaft, 2-speed reduction gearbox & spinning hand crank on +Z side
  CZ(lgG, 0.035, 0.035, 1.28, M.steel, -0.18, 0.64, 0, 10);
  B(lgG, 0.24, 0.28, 0.14, M.steel, -0.18, 0.64, 0.76);
  const crankG = new THREE.Group(); crankG.position.set(-0.18, 0.64, 0.86); lgG.add(crankG);
  B(crankG, 0.06, 0.28, 0.05, M.orange, 0, -0.12, 0);
  CZ(crankG, 0.03, 0.03, 0.16, M.dark, 0, -0.24, 0.08, 10);
  B(lgG, 0.62, 0.96, 0.54, M.pick, -0.18, 0.50, 0.74);

  // ── 8. TANDEM TRAILER AXLES & AIR BRAKES (trailerAxles) ──
  const taG = mkPart("trailerAxles", trailerSlide);
  const brakeCams = [];
  for (const ax of [2.76, 3.58]) {
    CZ(taG, 0.08, 0.08, 1.68, M.steel, ax, 0.36, 0, 12);
    // Suspension spring hangers & equalizer beam
    for (const sz of [-0.52, 0.52]) {
      B(taG, 0.78, 0.10, 0.10, M.steel, 3.17, 0.64, sz);
      // Spring air-brake chamber + indicator cap
      const bc = CX(taG, 0.09, 0.09, 0.16, M.red, ax - 0.16, 0.44, sz * 0.78, 12);
      brakeCams.push(bc);
    }
    mkWheel(taG, ax, 0.36, 0.78, true);
    mkWheel(taG, ax, 0.36, -0.78, true);
  }
  // Cylindrical trailer air-brake reservoir tank under chassis
  CX(taG, 0.14, 0.14, 0.76, M.blue, 2.02, 0.60, 0.56, 14);
  B(taG, 1.95, 0.76, 0.46, M.pick, 3.10, 0.44, 0.84);

  // ── 9. 4-CORNER TWIST-LOCK CASTINGS (twistLocks) ──
  const tlG = mkPart("twistLocks", trailerSlide);
  const twistLevers = [];
  for (const tx of [-1.72, 4.26]) {
    for (const side of [1, -1]) {
      // Heavy cast bolster housing at corner of skeletal chassis
      B(tlG, 0.24, 0.16, 0.24, M.cast, tx, 1.06, side * 0.90);
      // Rotating conical twist-lock head + bright orange side-actuating lever
      const piv = new THREE.Group(); piv.position.set(tx, 1.08, side * 0.90); tlG.add(piv);
      C(piv, 0.055, 0.075, 0.16, M.amber, 0, 0.08, 0, 8);
      B(piv, 0.06, 0.06, 0.28, M.orange, 0, -0.02, side * 0.16);
      twistLevers.push({ piv, side });
    }
  }
  // Proud corner pick proxies so twistLocks are 100% clickable on both desktop & mobile
  B(tlG, 0.48, 0.36, 0.44, M.pick, -1.72, 0.98, 1.14);
  B(tlG, 0.50, 0.36, 0.44, M.pick, 4.28, 0.98, 1.14);

  // ── 10. 40 FT CORRUGATED ISO SHIPPING CONTAINER (isoContainer) ──
  const contG = mkPart("isoContainer", trailerSlide);
  // Main structural Corten steel box body (x = -1.60 .. +4.14, y = 1.16 .. 3.00)
  B(contG, 5.74, 1.82, 1.82, M.contBlue, 1.27, 2.09, 0);
  // Corrugated vertical steel side ribs (authentic ISO 40 ft texture)
  for (let i = 0; i < 22; i++) {
    const rx = -1.46 + i * 0.26;
    B(contG, 0.11, 1.62, 1.88, M.contRib, rx, 2.09, 0);
    B(contG, 0.11, 0.06, 1.72, M.contRib, rx, 3.02, 0);
  }
  // Top & bottom longitudinal container header rails + crisp white ISO identification stripe
  for (const ry of [1.22, 2.96]) B(contG, 5.78, 0.10, 1.86, M.contBlue, 1.27, ry, 0);
  for (const sz of [-0.95, 0.95]) {
    B(contG, 1.25, 0.22, 0.02, M.white, 3.20, 2.66, sz);
    B(contG, 0.72, 0.12, 0.02, M.amber, -0.95, 2.68, sz);
  }

  // ── 11. ISO CORNER CASTINGS & STRUCTURAL CORNER POSTS (cornerCastings) ──
  const ccG = mkPart("cornerCastings", trailerSlide);
  for (const cx of [-1.72, 4.26]) {
    for (const sz of [-0.92, 0.92]) {
      // Heavy vertical corner post connecting lower & upper corner castings
      B(ccG, 0.18, 1.84, 0.16, M.cast, cx, 2.09, sz);
      // Lower & upper standardized ISO corner casting blocks with oval aperture recess
      for (const cy of [1.20, 2.98]) {
        B(ccG, 0.24, 0.20, 0.22, M.dark, cx, cy, sz);
        B(ccG, 0.10, 0.07, 0.24, M.chrome, cx, cy, sz); // aperture highlight
      }
    }
  }
  // Generous exposed pick proxies on front-left & rear-left corner posts/castings
  B(ccG, 0.34, 1.98, 0.32, M.pick, -1.74, 2.12, 1.00);
  B(ccG, 0.34, 1.98, 0.32, M.pick, 4.28, 2.12, 1.00);

  // ── 12. REAR DOUBLE CARGO DOORS & CAM-LOCK RODS (containerDoors) ──
  const doorG = mkPart("containerDoors", trailerSlide);
  for (const side of [-1, 1]) {
    const zc = side * 0.44;
    B(doorG, 0.08, 1.76, 0.84, M.contBlue, 4.27, 2.09, zc);
    // Horizontal door panel ribs
    for (let r = 0; r < 5; r++) B(doorG, 0.10, 0.10, 0.72, M.contRib, 4.28, 1.44 + r * 0.32, zc);
    // 3 heavy forged strap hinges per door
    for (const hy of [1.42, 2.09, 2.76]) B(doorG, 0.08, 0.08, 0.22, M.chrome, 4.31, hy, side * 0.78);
    // Dual vertical galvanized cam-lock rods + top/bottom cam keepers + red handle
    for (const rz of [side * 0.24, side * 0.54]) {
      C(doorG, 0.022, 0.022, 1.72, M.chrome, 4.34, 2.09, rz, 10);
      B(doorG, 0.06, 0.08, 0.08, M.dark, 4.34, 2.94, rz);
      B(doorG, 0.06, 0.08, 0.08, M.dark, 4.34, 1.24, rz);
      B(doorG, 0.05, 0.06, 0.20, M.red, 4.36, 1.72, rz + side * 0.08);
    }
  }
  B(doorG, 0.30, 1.82, 1.72, M.pick, 4.34, 2.09, 0);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Auto-sized non-clipping 3D step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · TRACTOR REVERSES UNDER TRAILER", "#0284c7", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "2 · KINGPIN LOCKS IN FIFTH WHEEL", "#d97706", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "3 · CONNECT AIR & ELECTRIC LINES", "#2563eb", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "4 · CRANK UP LANDING GEAR", "#ea580c", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "5 · ROTATE 4-CORNER TWIST-LOCKS", "#7c3aed", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "6 · RELEASE AIR BRAKES & DRIVE AWAY", "#16a34a", 0.0, 0.68, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeContainerTruckHud();

  const CAMS = [
    [[-0.08, 0.11, 0], 0.66, [-0.36, 0.28, 1.0]],
    [[-0.12, 0.11, 0], 0.62, [-0.32, 0.26, 1.0]],
    [[-0.10, 0.12, 0], 0.62, [-0.28, 0.28, 1.0]],
    [[-0.02, 0.11, 0], 0.66, [0.22, 0.26, 1.0]],
    [[0.04, 0.12, 0], 0.70, [0.46, 0.28, 1.0]],
    [[0.02, 0.12, 0], 0.70, [-0.42, 0.28, 1.0]],
  ];
  const MCAMS = [
    [[-0.08, 0.20, 0], 0.56, [-0.34, 0.30, 1.0]],
    [[-0.10, 0.20, 0], 0.54, [-0.30, 0.28, 1.0]],
    [[-0.08, 0.20, 0], 0.54, [-0.26, 0.30, 1.0]],
    [[-0.02, 0.20, 0], 0.56, [0.20, 0.28, 1.0]],
    [[0.04, 0.21, 0], 0.60, [0.44, 0.30, 1.0]],
    [[0.02, 0.21, 0], 0.60, [-0.40, 0.30, 1.0]],
  ];

  return {
    K, deskLift: 0.14, deskZoom: 1.56, mobZoom: 1.24, stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 0.96 : 1.48),
    closeup: "fifthWheel", closeDir: [-0.35, 0.32, 0.94], steps: CONT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      tractorCab:       [-1.30, 0.42, 0],
      tractorFrame:     [-0.95, -0.22, 0],
      fifthWheel:       [-0.45, 0.35, 0.65],
      airElectricLines: [-0.55, 0.62, 0.72],
      kingpinPlate:     [-0.25, -0.18, 0.65],
      skeletalChassis:  [0.10, -0.22, 0],
      landingGear:      [0.0, -0.45, 0.65],
      trailerAxles:     [0.55, -0.35, 0.45],
      twistLocks:       [0.15, 0.18, 0.85],
      isoContainer:     [0.10, 0.75, 0],
      cornerCastings:   [0.10, 0.98, 0.55],
      containerDoors:   [1.25, 0.55, 0],
    },
    animate(t) {
      const p = ((t % CONT_T) + CONT_T) % CONT_T;
      const S = contState(p);

      // Step 1: Tractor reverses from dx = -0.84 under the trailer nose to dx = 0
      tractorSlide.position.x = -(1 - S.reverseP) * 0.84;
      // Step 2: Fifth wheel jaws close around kingpin & trailer lifts +0.03 onto plate
      jawL.position.z = 0.12 - S.jawLock * 0.06;
      jawR.position.z = -0.12 + S.jawLock * 0.06;
      relHandle.position.z = 0.74 - S.jawLock * 0.14;
      lockInd.material = S.jawLock > 0.5 ? M.green : M.red;
      trailerSlide.position.y = S.jawLock * 0.03;

      // Step 3: Glad-hand air & electrical lines extend to trailer nose box
      const lineScale = 0.25 + S.linesConn * 0.62;
      for (const lg of [redLine, blueLine, elecLine]) {
        lg.scale.x = lineScale;
        lg.rotation.z = -0.45 * (1 - S.linesConn) - 0.12 * S.linesConn;
      }

      // Step 4: Landing gear hand crank spins & telescopic inner drop-legs retract upward
      for (const il of innerLegs) il.position.y = S.gearUp * 0.36;
      crankG.rotation.z = S.gearUp * Math.PI * 10;

      // Step 5: 4-corner twist-lock levers swing 90° to lock container corner castings
      const tlRad = (S.twistDeg * Math.PI) / 180;
      for (const tl of twistLevers) tl.piv.rotation.y = tl.side * tlRad;
      M.orange.emissiveIntensity = S.ph === 4 ? 0.35 : 0.0;

      // Step 6: Air brakes release (brake chambers turn green), wheels spin, road stripes scroll
      const bMat = S.brakeRel > 0.5 ? M.green : M.red;
      for (const bc of brakeCams) bc.material = bMat;
      const driveDist = S.ph === 5 ? (p - 30) * (S.speedKmh / 65) * 2.4 : 0;
      const revRot = S.ph === 0 ? S.reverseP * 2.2 : 0;
      for (const w of wheels) w.rotation.z = driveDist * 1.4 - revRot;
      for (let i = 0; i < stripes.length; i++) {
        const base = (Math.floor(i / 2) - 4) * 1.15;
        let sx = base + (driveDist * 1.8) % 10.35;
        if (sx > 5.15) sx -= 10.35;
        stripes[i].position.x = sx;
      }
      rollG.position.x = S.ph === 5 ? -Math.sin(Math.min(1, (p - 31) / 5) * Math.PI) * 0.18 : 0;

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 32);
      // Keep step label cleanly above highest visible mesh and clear of mobile Info button
      {
        const cam = LABEL_CAM.cam, l = LABELS[S.ph];
        if (cam && l) {
          const W = window.innerWidth, H = window.innerHeight;
          cam.updateMatrixWorld(); root.updateMatrixWorld(true);
          let modelTop = Infinity;
          const v = new THREE.Vector3();
          for (const part of Object.values(K.parts)) for (const mesh of part.meshes) {
            let shown = true;
            for (let o = mesh; o; o = o.parent) if (!o.visible) { shown = false; break; }
            if (!shown || !mesh.geometry || mesh.material === M.pick) continue;
            if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
            const b = mesh.geometry.boundingBox;
            for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
              v.set(x, y, z).applyMatrix4(mesh.matrixWorld).project(cam);
              modelTop = Math.min(modelTop, (1 - v.y) * 0.5 * H);
            }
          }
          const wp = l.getWorldPosition(new THREE.Vector3());
          const pr = wp.clone().project(cam), sy = (1 - pr.y) * 0.5 * H;
          const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).normalize();
          const delta = 0.01;
          const pr2 = wp.clone().addScaledVector(up, delta).project(cam);
          const pxPerUnit = ((pr2.y - pr.y) * 0.5 * H) / delta;
          const lh = l.getWorldScale(new THREE.Vector3()).y * pxPerUnit;
          const mb = document.getElementById("mechbar");
          const top = (mb ? mb.getBoundingClientRect().bottom : 0) + 6;
          let desired = sy;
          if (W > 860 && document.getElementById("step-cap") && !document.getElementById("step-cap").hidden) desired = top + lh / 2;
          if (desired + lh / 2 > modelTop - 10) desired = modelTop - 10 - lh / 2;
          if (W <= 860) {
            const info = document.querySelector(".info-reopen");
            if (info && !info.hidden) {
              const r = info.getBoundingClientRect(), cs = getComputedStyle(info);
              const lw = l.getWorldScale(new THREE.Vector3()).x * pxPerUnit;
              const sx = (pr.x + 1) * 0.5 * W;
              if (r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" &&
                  sx + lw / 2 > r.left - 4 && sx - lw / 2 < r.right + 4 &&
                  desired + lh / 2 > r.top - 4 && desired - lh / 2 < r.bottom + 4) {
                desired = r.bottom + 6 + lh / 2;
              }
            }
          }
          desired = Math.max(top + lh / 2, desired);
          if (pxPerUnit > 0 && Math.abs(desired - sy) > 0.1) {
            l.position.addScaledVector(up, (sy - desired) / pxPerUnit);
          }
        }
      }
      hud.draw(p);
    },
  };
}


// ═══ EXTENDABLE FLATBED SEMI-TRAILER (TELESCOPIC HEAVY-HAUL TRAILER) ═══
export function buildExtendableTrailer() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.080;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.02, -0.02, 0);
  root.add(rig);

  const M = {
    amberCab: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.25 }),
    amberGlow:new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.15, emissive: 0xd97706, emissiveIntensity: 0.2 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34, metalness: 0.12 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.68 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.50, metalness: 0.62 }),
    innerYel: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.38 }),
    uhmwBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.15 }),
    wood:     new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.76, metalness: 0.04 }),
    girder:   new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.46, metalness: 0.45 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.90 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.30, metalness: 0.72 }),
    tire:     new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.86, metalness: 0.08 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.20, transparent: true, opacity: 0.74 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.30, emissive: 0x9a3412, emissiveIntensity: 0 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.34, metalness: 0.22, emissive: 0x991b1b, emissiveIntensity: 0 }),
    green:    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.34, metalness: 0.22 }),
    bannerY:  new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.08 }),
    road:     new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.04 }),
    stripe:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.70, metalness: 0.05 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const C = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };
  const CZ = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.x = Math.PI / 2; return o; };
  const CX = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.z = Math.PI / 2; return o; };

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };

  // Road apron with scrolling lane stripes
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 11.8, 0.08, 3.20, M.road, 0.0, -0.04, 0);
  const stripes = [];
  for (let i = -5; i <= 5; i++) {
    stripes.push(B(roadG, 0.56, 0.015, 0.07, M.stripe, i * 1.12, 0.01, 1.32));
    stripes.push(B(roadG, 0.56, 0.015, 0.07, M.stripe, i * 1.12, 0.01, -1.32));
  }

  // Front sliding assembly (tractor + gooseneck + inner telescoping beam + front deck + landing gear)
  // Moves forward from x = +0.75 (retracted) to x = -0.85 (extended by 1.60 local units!)
  const frontSlide = new THREE.Group(); rig.add(frontSlide);
  // Rear fixed assembly (outer main beams + rear deck + tri-axle bogie + rear steer axle + oversize banner)
  const rearFixed = new THREE.Group(); rig.add(rearFixed);

  const wheels = [];
  const mkWheel = (parent, x, y, z, dual = false, r = 0.34) => {
    const wg = new THREE.Group(); wg.position.set(x, y, z); parent.add(wg);
    const offsets = dual ? [-0.10, 0.10] : [0];
    for (const oz of offsets) {
      CZ(wg, r, r, 0.17, M.tire, 0, 0, oz, 20);
      CZ(wg, r * 0.56, r * 0.56, 0.19, M.alu, 0, 0, oz, 14);
      CZ(wg, r * 0.22, r * 0.22, 0.21, M.dark, 0, 0, oz, 10);
      B(wg, r * 0.82, 0.04, 0.21, M.steel, 0, 0, oz);
    }
    wheels.push(wg);
    return wg;
  };

  // ── 1. HEAVY-HAUL DAY-CAB TRACTOR & FIFTH WHEEL (heavyHaulTractor) ──
  const tracG = mkPart("heavyHaulTractor", frontSlide);
  // Ladder frame rails & heavy bull-bar bumper
  for (const rz of [-0.40, 0.40]) B(tracG, 3.10, 0.20, 0.10, M.dark, -3.10, 0.58, rz);
  B(tracG, 0.22, 0.30, 1.82, M.steel, -4.68, 0.46, 0);
  // Heavy-haul amber day-cab with headache rack & roof strobe lightbar
  B(tracG, 1.32, 1.42, 1.66, M.amberCab, -3.86, 1.48, 0);
  B(tracG, 1.34, 0.22, 1.68, M.dark, -3.86, 0.90, 0);
  B(tracG, 0.08, 0.54, 1.44, M.glass, -4.53, 1.76, 0);
  for (const sz of [-0.84, 0.84]) {
    B(tracG, 0.66, 0.46, 0.05, M.glass, -3.96, 1.76, sz);
    B(tracG, 0.09, 0.32, 0.09, M.dark, -4.40, 1.68, sz * 1.14);
    CX(tracG, 0.18, 0.18, 0.78, M.alu, -3.30, 0.52, sz * 0.84, 14);
  }
  // Roof amber strobe beacon bar + chrome headache rack & twin stacks
  const cabBeacon = B(tracG, 0.22, 0.14, 1.06, M.amberGlow, -3.86, 2.26, 0);
  B(tracG, 0.10, 1.34, 1.56, M.steel, -3.12, 1.46, 0); // headache rack
  for (const sz of [-0.74, 0.74]) C(tracG, 0.055, 0.055, 1.78, M.chrome, -3.10, 1.66, sz, 12);
  // Front steer axle + tandem rear drive axles + fifth wheel plate
  CZ(tracG, 0.07, 0.07, 1.62, M.steel, -4.16, 0.34, 0, 12);
  mkWheel(tracG, -4.16, 0.34, 0.80, false);
  mkWheel(tracG, -4.16, 0.34, -0.80, false);
  for (const ax of [-2.60, -1.86]) {
    CZ(tracG, 0.07, 0.07, 1.64, M.steel, ax, 0.34, 0, 12);
    mkWheel(tracG, ax, 0.34, 0.76, true);
    mkWheel(tracG, ax, 0.34, -0.76, true);
  }
  // Fifth wheel saddle bolted on tractor rails
  C(tracG, 0.42, 0.44, 0.10, M.dark, -2.22, 0.78, 0, 20);
  B(tracG, 2.90, 1.85, 1.78, M.pick, -3.35, 1.24, 0);

  // ── 2. GOOSENECK & KINGPIN COUPLER (gooseneckCoupler) ──
  const gnG = mkPart("gooseneckCoupler", frontSlide);
  // Upper coupler skid plate + forged kingpin engaging tractor fifth wheel
  B(gnG, 0.92, 0.09, 1.50, M.steel, -2.22, 0.88, 0);
  C(gnG, 0.06, 0.06, 0.18, M.chrome, -2.22, 0.76, 0, 14);
  // Heavy stepped gooseneck neck beams & angled drop-web down to flatbed height
  for (const rz of [-0.52, 0.52]) {
    B(gnG, 1.48, 0.18, 0.14, M.dark, -1.82, 1.00, rz);
    B(gnG, 0.42, 0.34, 0.14, M.steel, -1.04, 0.92, rz);
  }
  // Front steel bulkhead headboard / chain rack on gooseneck nose
  B(gnG, 0.10, 0.62, 1.72, M.steel, -2.52, 1.38, 0);
  B(gnG, 1.62, 0.68, 1.76, M.pick, -1.78, 1.12, 0);

  // ── 3. HEAVY-DUTY LANDING GEAR (landingGearLegs) ──
  const lgG = mkPart("landingGearLegs", frontSlide);
  for (const sz of [-0.58, 0.58]) {
    B(lgG, 0.16, 0.50, 0.16, M.dark, -1.00, 0.54, sz);
    B(lgG, 0.12, 0.24, 0.12, M.chrome, -1.00, 0.26, sz);
    B(lgG, 0.28, 0.06, 0.24, M.orange, -1.00, 0.14, sz);
  }
  CZ(lgG, 0.03, 0.03, 1.20, M.steel, -1.00, 0.52, 0, 10);
  B(lgG, 0.20, 0.24, 0.12, M.steel, -1.00, 0.52, 0.72);
  B(lgG, 0.52, 0.68, 0.48, M.pick, -1.00, 0.44, 0.72);

  // ── 4. INNER TELESCOPING BEAM & UHMW SLIDE PADS (innerTelescopeBeam) ──
  const inG = mkPart("innerTelescopeBeam", frontSlide);
  // Twin bright-yellow structural inner telescoping box-I-beams sliding inside outer beams
  for (const rz of [-0.46, 0.46]) {
    B(inG, 3.60, 0.20, 0.12, M.innerYel, 0.85, 0.80, rz);
    B(inG, 3.60, 0.04, 0.16, M.amberCab, 0.85, 0.90, rz);
    // Blue UHMW low-friction polymer slide pads / rollers along inner beam
    for (const px of [-0.40, 0.55, 1.50, 2.35]) {
      B(inG, 0.22, 0.05, 0.20, M.uhmwBlue, px, 0.92, rz);
      B(inG, 0.22, 0.05, 0.20, M.uhmwBlue, px, 0.68, rz);
    }
    // Aligned locking pin holes along the inner beam web
    for (let i = 0; i < 6; i++) CZ(inG, 0.035, 0.035, 0.16, M.dark, -0.30 + i * 0.48, 0.80, rz, 10);
  }
  for (const cx of [-0.40, 0.55, 1.50, 2.35]) B(inG, 0.10, 0.14, 0.88, M.innerYel, cx, 0.80, 0);
  // Generous pick proxy on exposed center telescoping span
  B(inG, 2.40, 0.40, 1.38, M.pick, 0.55, 0.80, 0.18);

  // ── 5. OUTER MAIN FRAME I-BEAMS (outerMainBeams) ──
  const outG = mkPart("outerMainBeams", rearFixed);
  // Twin heavy dark-steel outer box-channel I-beams receiving the inner telescoping beam
  for (const rz of [-0.52, 0.52]) {
    B(outG, 4.10, 0.28, 0.18, M.dark, 2.65, 0.80, rz);
    B(outG, 4.10, 0.05, 0.24, M.steel, 2.65, 0.95, rz);
    B(outG, 4.10, 0.05, 0.24, M.steel, 2.65, 0.65, rz);
    // Visible machined locking pin holes near front collar of outer beam
    for (const hx of [0.85, 1.25, 1.65]) CZ(outG, 0.042, 0.042, 0.22, M.chrome, hx, 0.80, rz, 12);
  }
  for (const cx of [0.80, 1.75, 2.70, 3.65, 4.55]) B(outG, 0.14, 0.18, 1.12, M.steel, cx, 0.80, 0);
  B(outG, 2.80, 0.42, 0.42, M.pick, 2.25, 0.80, 0.68);

  // ── 6. FRAME LOCKING PINS & PIN-PULL HANDLE (lockingPinMech) ──
  const pinG = mkPart("lockingPinMech", rearFixed);
  // Front collar reinforcement bracket on outer frame
  B(pinG, 0.34, 0.34, 1.36, M.steel, 0.92, 0.80, 0);
  // Sliding transverse hardened-steel locking pin + bright red pull handle & lock indicator on +Z
  const pinSlide = new THREE.Group(); pinG.add(pinSlide);
  CZ(pinSlide, 0.045, 0.045, 1.56, M.chrome, 0.92, 0.80, 0.06, 14);
  B(pinSlide, 0.14, 0.10, 0.24, M.red, 0.92, 0.80, 0.92); // pin-pull T-handle
  B(pinSlide, 0.28, 0.08, 0.08, M.red, 0.92, 0.80, 1.04);
  const pinInd = B(pinG, 0.12, 0.12, 0.12, M.green, 0.92, 0.98, 0.82);
  B(pinG, 0.56, 0.52, 0.52, M.pick, 0.92, 0.84, 0.96);

  // ── 7. FLATBED DECK PLANKS & STAKE POCKETS (flatbedDeck) ──
  const deckG = mkPart("flatbedDeck", rearFixed);
  // Rear hardwood deck planks + heavy steel side rub-rails with rectangular stake pockets
  B(deckG, 3.60, 0.08, 1.76, M.wood, 2.88, 1.00, 0);
  for (const sz of [-0.90, 0.90]) {
    B(deckG, 3.64, 0.12, 0.07, M.steel, 2.88, 0.98, sz);
    for (let i = 0; i < 8; i++) B(deckG, 0.12, 0.14, 0.11, M.dark, 1.24 + i * 0.46, 0.98, sz * 1.05); // stake pockets
  }
  // Front fixed flatbed deck apron on gooseneck transition (visual companion inside frontSlide)
  const fDeck = new THREE.Group(); frontSlide.add(fDeck);
  B(fDeck, 1.32, 0.08, 1.76, M.wood, -1.78, 1.12, 0);
  for (const sz of [-0.90, 0.90]) B(fDeck, 1.34, 0.10, 0.07, M.steel, -1.78, 1.10, sz);
  B(deckG, 1.75, 0.26, 0.38, M.pick, 3.70, 0.98, 1.06);

  // ── 8. REAR MULTI-AXLE BOGIE & AIR SUSPENSION (rearTriAxleBogie) ──
  const bogG = mkPart("rearTriAxleBogie", rearFixed);
  const brakeChams = [];
  for (const ax of [2.52, 3.30]) {
    CZ(bogG, 0.075, 0.075, 1.66, M.steel, ax, 0.34, 0, 12);
    for (const sz of [-0.52, 0.52]) {
      C(bogG, 0.11, 0.11, 0.24, M.tire, ax, 0.52, sz, 12); // air suspension bellows
      const bc = CX(bogG, 0.085, 0.085, 0.14, M.red, ax - 0.15, 0.42, sz * 0.78, 12);
      brakeChams.push(bc);
    }
    mkWheel(bogG, ax, 0.34, 0.78, true);
    mkWheel(bogG, ax, 0.34, -0.78, true);
  }
  B(bogG, 1.56, 0.72, 0.46, M.pick, 2.91, 0.42, 0.86);

  // ── 9. HYDRAULIC COUNTER-STEERING REAR AXLE (rearSteerAxle) ──
  const stAxG = mkPart("rearSteerAxle", rearFixed);
  const stX = 4.08;
  // Fixed axle center beam + hydraulic steering cylinder & chrome rod
  CZ(stAxG, 0.075, 0.075, 1.24, M.steel, stX, 0.34, 0, 12);
  CZ(stAxG, 0.05, 0.05, 0.72, M.orange, stX + 0.16, 0.36, 0, 12); // steering cylinder barrel
  const stRod = CZ(stAxG, 0.028, 0.028, 1.18, M.chrome, stX + 0.16, 0.36, 0, 10);
  // Left & right pivoting kingpin steering knuckles + dual wheels
  const steerKnuckles = [];
  for (const sz of [-0.78, 0.78]) {
    const kn = new THREE.Group(); kn.position.set(stX, 0.34, sz); stAxG.add(kn);
    C(kn, 0.06, 0.06, 0.24, M.amberCab, 0, 0.06, -Math.sign(sz) * 0.16, 12); // kingpin knuckle
    mkWheel(kn, 0, 0, 0, true);
    steerKnuckles.push(kn);
  }
  B(stAxG, 0.86, 0.74, 0.56, M.pick, stX, 0.42, 0.86);

  // ── 10. LONG STEEL BRIDGE GIRDER LOAD (longSteelGirder) ──
  const loadG = mkPart("longSteelGirder", rearFixed);
  const girderMov = new THREE.Group(); loadG.add(girderMov);
  // Timber dunnage blocks under girder
  for (const dx of [-1.20, 0.90, 3.00]) B(girderMov, 0.24, 0.12, 1.48, M.wood, dx, 1.10, 0);
  // Massive red-oxide steel I-beam bridge girder (length 5.60, with web stiffeners)
  B(girderMov, 5.80, 0.10, 0.54, M.girder, 1.10, 1.21, 0); // bottom flange
  B(girderMov, 5.80, 0.68, 0.10, M.girder, 1.10, 1.60, 0); // vertical web
  B(girderMov, 5.80, 0.10, 0.54, M.girder, 1.10, 1.99, 0); // top flange
  for (let i = -3; i <= 3; i++) B(girderMov, 0.06, 0.66, 0.48, M.girder, 1.10 + i * 0.86, 1.60, 0); // web stiffeners
  // Yellow crane rigging spreader slings (visible while lowering in Steps 1-4, fade out once seated)
  const slingsG = new THREE.Group(); girderMov.add(slingsG);
  for (const sx of [-0.60, 2.80]) {
    C(slingsG, 0.025, 0.025, 0.62, M.amberCab, sx, 2.34, 0, 8);
    B(slingsG, 0.16, 0.12, 0.58, M.dark, sx, 2.04, 0);
  }
  B(girderMov, 5.80, 0.92, 0.68, M.pick, 1.10, 1.60, 0);

  // ── 11. RATCHET BINDERS & TIE-DOWN CHAINS (ratchetBinders) ──
  const bindG = mkPart("ratchetBinders", rearFixed);
  const binderHandles = [];
  const chainStraps = [];
  for (const bx of [1.45, 2.85, 3.85]) {
    // Steel tie-down chains rising from stake pockets over girder flange
    const ch = new THREE.Group(); bindG.add(ch);
    B(ch, 0.06, 0.46, 0.06, M.chrome, bx, 1.24, 0.82);
    B(ch, 0.06, 0.46, 0.06, M.chrome, bx, 1.24, -0.82);
    B(ch, 0.06, 0.06, 1.66, M.chrome, bx, 1.46, 0);
    chainStraps.push(ch);
    // Bright-orange ratchet binder body + pivoting pump handle on +Z side
    B(bindG, 0.12, 0.22, 0.12, M.orange, bx, 1.12, 0.96);
    const h = new THREE.Group(); h.position.set(bx, 1.12, 1.02); bindG.add(h);
    B(h, 0.05, 0.28, 0.05, M.red, 0, 0.14, 0);
    binderHandles.push(h);
  }
  B(bindG, 0.85, 0.52, 0.34, M.pick, 1.45, 1.24, 1.04);

  // ── 12. REAR OVERSIZE BANNER & LED WARNING FLAGS (oversizeBanner) ──
  const ovG = mkPart("oversizeBanner", rearFixed);
  // High-visibility yellow/black OVERSIZE LOAD rear bumper banner
  B(ovG, 0.10, 0.30, 1.78, M.bannerY, 4.74, 0.72, 0);
  for (let i = -3; i <= 3; i++) B(ovG, 0.12, 0.26, 0.10, M.dark, 4.75, 0.72, i * 0.24);
  // Twin corner warning flag poles, red LED flags & flashing amber tail beacons
  const rearBeacons = [];
  for (const sz of [-0.94, 0.94]) {
    C(ovG, 0.022, 0.022, 0.72, M.chrome, 4.72, 1.22, sz, 8);
    B(ovG, 0.04, 0.28, 0.34, M.red, 4.72, 1.44, sz + Math.sign(sz) * 0.16);
    const rb = C(ovG, 0.075, 0.085, 0.12, M.amberGlow, 4.74, 1.04, sz * 0.80, 12);
    rearBeacons.push(rb);
  }
  B(ovG, 0.42, 1.15, 2.15, M.pick, 4.74, 1.08, 0);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Auto-sized non-clipping 3D step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · SET BRAKES & PULL LOCKING PINS", "#ef4444", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "2 · TELESCOPE INNER BEAM OUT", "#d97706", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "3 · REINSERT FRAME LOCKING PINS", "#16a34a", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "4 · LOWER LONG STEEL GIRDER", "#0284c7", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "5 · TENSION CHAINS WITH BINDERS", "#ea580c", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "6 · DRIVE & COUNTER-STEER REAR AXLE", "#7c3aed", 0.0, 0.66, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeExtendableTrailerHud();

  const CAMS = [
    [[0.02, 0.11, 0], 0.68, [0.30, 0.28, 1.0]],
    [[0.00, 0.11, 0], 0.72, [-0.26, 0.28, 1.0]],
    [[0.04, 0.11, 0], 0.68, [0.24, 0.28, 1.0]],
    [[0.02, 0.13, 0], 0.74, [-0.28, 0.30, 1.0]],
    [[0.06, 0.12, 0], 0.70, [0.36, 0.28, 1.0]],
    [[0.08, 0.12, 0], 0.72, [0.54, 0.28, 1.0]],
  ];
  const MCAMS = [
    [[0.02, 0.20, 0], 0.58, [0.28, 0.30, 1.0]],
    [[0.00, 0.20, 0], 0.62, [-0.24, 0.30, 1.0]],
    [[0.04, 0.20, 0], 0.58, [0.22, 0.30, 1.0]],
    [[0.02, 0.22, 0], 0.64, [-0.26, 0.32, 1.0]],
    [[0.06, 0.21, 0], 0.60, [0.34, 0.30, 1.0]],
    [[0.08, 0.21, 0], 0.62, [0.52, 0.30, 1.0]],
  ];

  return {
    K, deskLift: 0.14, deskZoom: 1.56, mobZoom: 1.24, stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.12 : 1.98),
    closeup: "lockingPinMech", closeDir: [0.32, 0.30, 0.94], steps: EXT_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      heavyHaulTractor:   [-1.35, 0.22, 0],
      gooseneckCoupler:   [-0.75, 0.45, 0],
      landingGearLegs:    [-0.55, -0.42, 0.55],
      innerTelescopeBeam: [-0.25, 0.16, 0.48],
      outerMainBeams:     [0.25, -0.18, 0],
      lockingPinMech:     [0.05, 0.22, 0.88],
      flatbedDeck:        [0.25, 0.34, 0],
      rearTriAxleBogie:   [0.35, -0.42, 0.35],
      rearSteerAxle:      [0.85, -0.42, 0.48],
      longSteelGirder:    [0.05, 0.95, 0],
      ratchetBinders:     [0.35, 0.52, 0.82],
      oversizeBanner:     [1.25, 0.24, 0],
    },
    animate(t) {
      const p = ((t % EXT_T) + EXT_T) % EXT_T;
      const S = extState(p);

      // Step 1 & 3: Locking pins pull out along +Z / snap back in
      pinSlide.position.z = S.pinOut * 0.42;
      pinInd.material = S.pinOut > 0.5 ? M.red : M.green;

      // Step 2: Tractor + front assembly pulls forward to telescope inner beam out
      frontSlide.position.x = 0.72 - S.extFrac * 1.50;

      // Step 4: Long steel bridge girder lowers smoothly from overhead crane slings onto deck
      girderMov.position.y = (1 - S.loadFrac) * 0.52;
      girderMov.position.x = (1 - S.extFrac) * 0.38;
      slingsG.visible = S.loadFrac < 0.95;

      // Step 5: Ratchet binders pump & tighten tie-down chains
      M.orange.emissiveIntensity = S.ph === 4 ? 0.35 : 0.0;
      for (let i = 0; i < binderHandles.length; i++) {
        binderHandles[i].rotation.x = -0.35 + S.bindFrac * 0.75 + (S.ph === 4 ? Math.sin(p * 8 + i) * 0.22 : 0);
        chainStraps[i].position.y = (1 - S.bindFrac) * 0.14;
      }

      // Step 6: Brakes release, rear steering axle counter-steers, amber beacons flash, road scrolls
      const bMat = S.brakesSet ? M.red : M.green;
      for (const bc of brakeChams) bc.material = bMat;
      const stRad = (S.steerDeg * Math.PI) / 180;
      for (const kn of steerKnuckles) kn.rotation.y = stRad;
      stRod.position.z = Math.sin(stRad) * 0.20;
      M.amberGlow.emissiveIntensity = S.ph === 5 ? (0.35 + S.flash * 1.1) : 0.15;
      M.red.emissiveIntensity = S.ph === 5 ? S.flash * 0.65 : 0.0;

      const driveDist = S.ph === 5 ? (p - 30) * (S.speedKmh / 48) * 2.2 : 0;
      const extSpin = S.ph === 1 ? S.extFrac * 3.0 : 0;
      for (const w of wheels) w.rotation.z = driveDist * 1.5 + extSpin * 0.3;
      for (let i = 0; i < stripes.length; i++) {
        const base = (Math.floor(i / 2) - 5) * 1.12;
        let sx = base + (driveDist * 1.8) % 11.2;
        if (sx > 5.6) sx -= 11.2;
        stripes[i].position.x = sx;
      }

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 32);
      // Keep step label cleanly above highest visible mesh and clear of mobile Info button
      {
        const cam = LABEL_CAM.cam, l = LABELS[S.ph];
        if (cam && l) {
          const W = window.innerWidth, H = window.innerHeight;
          cam.updateMatrixWorld(); root.updateMatrixWorld(true);
          let modelTop = Infinity;
          const v = new THREE.Vector3();
          for (const part of Object.values(K.parts)) for (const mesh of part.meshes) {
            let shown = true;
            for (let o = mesh; o; o = o.parent) if (!o.visible) { shown = false; break; }
            if (!shown || !mesh.geometry || mesh.material === M.pick) continue;
            if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
            const b = mesh.geometry.boundingBox;
            for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
              v.set(x, y, z).applyMatrix4(mesh.matrixWorld).project(cam);
              modelTop = Math.min(modelTop, (1 - v.y) * 0.5 * H);
            }
          }
          const wp = l.getWorldPosition(new THREE.Vector3());
          const pr = wp.clone().project(cam), sy = (1 - pr.y) * 0.5 * H;
          const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).normalize();
          const delta = 0.01;
          const pr2 = wp.clone().addScaledVector(up, delta).project(cam);
          const pxPerUnit = ((pr2.y - pr.y) * 0.5 * H) / delta;
          const lh = l.getWorldScale(new THREE.Vector3()).y * pxPerUnit;
          const mb = document.getElementById("mechbar");
          const top = (mb ? mb.getBoundingClientRect().bottom : 0) + 6;
          let desired = sy;
          if (W > 860 && document.getElementById("step-cap") && !document.getElementById("step-cap").hidden) desired = top + lh / 2;
          if (desired + lh / 2 > modelTop - 10) desired = modelTop - 10 - lh / 2;
          if (W <= 860) {
            const info = document.querySelector(".info-reopen");
            if (info && !info.hidden) {
              const r = info.getBoundingClientRect(), cs = getComputedStyle(info);
              const lw = l.getWorldScale(new THREE.Vector3()).x * pxPerUnit;
              const sx = (pr.x + 1) * 0.5 * W;
              if (r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" &&
                  sx + lw / 2 > r.left - 4 && sx - lw / 2 < r.right + 4 &&
                  desired + lh / 2 > r.top - 4 && desired - lh / 2 < r.bottom + 4) {
                desired = r.bottom + 6 + lh / 2;
              }
            }
          }
          desired = Math.max(top + lh / 2, desired);
          if (pxPerUnit > 0 && Math.abs(desired - sy) > 0.1) {
            l.position.addScaledVector(up, (sy - desired) / pxPerUnit);
          }
        }
      }
      hud.draw(p);
    },
  };
}


// ═══ LIQUID TANKER TRUCK — COMPARTMENTALIZED ELLIPTICAL FUEL / CHEMICAL TANKER ═══
export function buildTankerTruck() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.098;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.02, -0.02, 0);
  root.add(rig);

  const M = {
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.30, metalness: 0.14 }),
    cabRed:   new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.22 }),
    alu:      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.22, metalness: 0.80 }),
    aluCut:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.20, metalness: 0.65, transparent: true, opacity: 0.34, side: THREE.DoubleSide }),
    baffle:   new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.44, metalness: 0.72 }),
    fuel:     new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.18, metalness: 0.10, transparent: true, opacity: 0.86 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.68 }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.50, metalness: 0.62 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.90 }),
    tire:     new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.86, metalness: 0.08 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.20, transparent: true, opacity: 0.74 }),
    orange:   new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.28, emissive: 0x9a3412, emissiveIntensity: 0 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.22 }),
    green:    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.32, metalness: 0.24, emissive: 0x14532d, emissiveIntensity: 0 }),
    blue:     new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.24 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.32, metalness: 0.22 }),
    road:     new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.04 }),
    stripe:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.70, metalness: 0.05 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const C = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };
  const CZ = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.x = Math.PI / 2; return o; };
  const CX = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.z = Math.PI / 2; return o; };

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };

  // Road apron with scrolling stripes + roadside depot grounding post
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 9.6, 0.08, 3.60, M.road, 0.25, -0.04, 0);
  const stripes = [];
  for (let i = -4; i <= 4; i++) {
    stripes.push(B(roadG, 0.56, 0.015, 0.07, M.stripe, 0.25 + i * 1.12, 0.01, 1.50));
    stripes.push(B(roadG, 0.56, 0.015, 0.07, M.stripe, 0.25 + i * 1.12, 0.01, -1.50));
  }
  // Roadside static grounding post (non-part visual reference)
  C(roadG, 0.04, 0.04, 0.72, M.amber, -1.05, 0.36, 1.56, 10);

  const wheels = [];
  const mkWheel = (parent, x, y, z, dual = false) => {
    const wg = new THREE.Group(); wg.position.set(x, y, z); parent.add(wg);
    const offsets = dual ? [-0.11, 0.11] : [0];
    for (const oz of offsets) {
      CZ(wg, 0.38, 0.38, 0.18, M.tire, 0, 0, oz, 20);
      CZ(wg, 0.21, 0.21, 0.20, M.chrome, 0, 0, oz, 14);
      CZ(wg, 0.08, 0.08, 0.22, M.dark, 0, 0, oz, 10);
      B(wg, 0.32, 0.04, 0.22, M.steel, 0, 0, oz);
    }
    wheels.push(wg);
    return wg;
  };

  // ── 1. RIGID 3-AXLE LADDER CHASSIS & SADDLE MOUNTS (tankerChassis) ──
  const chasG = mkPart("tankerChassis");
  for (const rz of [-0.46, 0.46]) B(chasG, 6.80, 0.22, 0.10, M.dark, 0.35, 0.68, rz);
  for (const cx of [-2.85, -1.55, -0.15, 1.25, 2.55, 3.65]) B(chasG, 0.12, 0.18, 0.92, M.steel, cx, 0.68, 0);
  // 4 welded structural saddle cradles bolting the elliptical tank barrel to the frame
  for (const sx of [-0.95, 0.35, 1.65, 2.95]) {
    B(chasG, 0.22, 0.26, 1.48, M.steel, sx, 0.92, 0);
    for (const sz of [-0.66, 0.66]) B(chasG, 0.24, 0.28, 0.14, M.dark, sx, 1.04, sz);
  }
  // Front steer axle + tandem rear drive axles with dual wheels
  CZ(chasG, 0.075, 0.075, 1.72, M.steel, -2.28, 0.38, 0, 12);
  mkWheel(chasG, -2.28, 0.38, 0.86, false);
  mkWheel(chasG, -2.28, 0.38, -0.86, false);
  for (const ax of [1.65, 2.55]) {
    CZ(chasG, 0.08, 0.08, 1.74, M.steel, ax, 0.38, 0, 12);
    mkWheel(chasG, ax, 0.38, 0.82, true);
    mkWheel(chasG, ax, 0.38, -0.82, true);
  }
  B(chasG, 1.85, 0.72, 0.44, M.pick, 2.10, 0.44, 0.92);
  B(chasG, 0.90, 0.72, 0.38, M.pick, -2.28, 0.44, 0.90);

  // ── 2. FORWARD-CONTROL TANKER CAB (tankerCab) ──
  const cabG = mkPart("tankerCab");
  B(cabG, 1.56, 1.54, 1.82, M.white, -2.28, 1.56, 0);
  B(cabG, 1.58, 0.42, 1.84, M.cabRed, -2.28, 1.02, 0);
  B(cabG, 0.14, 0.28, 1.86, M.steel, -3.10, 0.56, 0); // front steel bumper
  B(cabG, 0.08, 0.58, 1.56, M.glass, -3.07, 1.82, 0); // panoramic windshield
  B(cabG, 0.06, 0.44, 1.16, M.dark, -3.07, 1.14, 0);  // radiator grille
  for (const lz of [-0.70, 0.70]) B(cabG, 0.06, 0.16, 0.24, M.amber, -3.08, 0.90, lz);
  for (const sz of [-0.92, 0.92]) {
    B(cabG, 0.74, 0.48, 0.05, M.glass, -2.44, 1.82, sz);
    B(cabG, 0.10, 0.34, 0.10, M.dark, -2.92, 1.76, sz * 1.12);
    B(cabG, 0.48, 0.06, 0.18, M.chrome, -2.30, 0.68, sz * 0.98);
  }
  C(cabG, 0.09, 0.11, 0.16, M.amber, -2.28, 2.42, 0, 12); // roof safety beacon
  B(cabG, 1.72, 1.85, 1.92, M.pick, -2.28, 1.56, 0);

  // ── 3. ELLIPTICAL ALUMINUM TANK BARREL (ellipticalTank) ──
  const tankG = mkPart("ellipticalTank");
  // Elliptical cross-section: wide Z (r=1.06), lower Y (r=0.78) centered at x=1.00, y=1.78
  // Back solid polished aluminum half-shell + front & rear dished end heads
  const barrelBack = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 1.0, 4.50, 28, 1, false, Math.PI * 0.12, Math.PI * 1.38),
    M.alu
  );
  barrelBack.rotation.z = Math.PI / 2;
  barrelBack.scale.set(0.76, 1.0, 1.06);
  barrelBack.position.set(1.00, 1.78, 0);
  tankG.add(barrelBack);
  // Semi-transparent cutaway window on near (+Z) side so compartments, baffles & sloshing fuel are clearly visible!
  const barrelCut = new THREE.Mesh(
    new THREE.CylinderGeometry(1.004, 1.004, 4.48, 24, 1, true, -Math.PI * 0.38, Math.PI * 0.50),
    M.aluCut
  );
  barrelCut.rotation.z = Math.PI / 2;
  barrelCut.scale.set(0.76, 1.0, 1.06);
  barrelCut.position.set(1.00, 1.78, 0);
  tankG.add(barrelCut);
  // Front & rear elliptical dished end-caps + circumferential stiffening rings
  for (const ex of [-1.25, 3.25]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 16), M.alu);
    cap.scale.set(0.24, 0.76, 1.06);
    cap.position.set(ex, 1.78, 0);
    tankG.add(cap);
  }
  for (const rx of [-1.10, 0.30, 1.70, 3.10]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.01, 0.032, 10, 28), M.chrome);
    ring.rotation.y = Math.PI / 2;
    ring.scale.set(1.06, 0.76, 1.0);
    ring.position.set(rx, 1.78, 0);
    tankG.add(ring);
  }
  // Pick proxy along upper-rear solid shell (leaves cutaway baffle window cleanly clickable!)
  B(tankG, 1.40, 0.62, 1.80, M.pick, 2.55, 2.18, 0.15);

  // ── 4. INTERNAL BULKHEADS, ANTI-SURGE BAFFLES & SLOSHING LIQUID (baffleCompartments) ──
  const bafG = mkPart("baffleCompartments");
  // 2 solid internal compartment bulkheads (x = 0.25 and x = 1.75) dividing 3 fuel bays
  for (const bx of [0.25, 1.75]) {
    const bh = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.05, 24), M.steel);
    bh.rotation.z = Math.PI / 2; bh.scale.set(0.73, 1.0, 1.02); bh.position.set(bx, 1.78, 0);
    bafG.add(bh);
  }
  // 3 perforated anti-surge baffle plates (with central flow-damping holes) inside each bay
  for (const bx of [-0.50, 1.00, 2.50]) {
    const bf = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.24, 8, 22), M.baffle);
    bf.rotation.y = Math.PI / 2; bf.scale.set(1.02, 0.72, 0.20); bf.position.set(bx, 1.78, 0);
    bafG.add(bf);
  }
  // 3 animated sloshing fuel volume meshes (one per compartment)
  const fuelMeshes = [];
  for (const fx of [-0.50, 1.00, 2.50]) {
    const fg = new THREE.Group(); fg.position.set(fx, 1.08, 0); bafG.add(fg);
    const fm = B(fg, 1.38, 1.24, 1.72, M.fuel, 0, 0.62, 0);
    fuelMeshes.push({ fg, fm });
  }
  // Cutaway side pick proxy right on the visible middle compartment & baffle!
  B(bafG, 2.40, 1.08, 0.42, M.pick, 0.55, 1.76, 0.96);

  // ── 5. TOP MANHOLE DOMES & P/V VENTS (topManholes) ──
  const manG = mkPart("topManholes");
  // Rollover protection coaming rails along tank crown
  for (const sz of [-0.36, 0.36]) B(manG, 4.30, 0.16, 0.06, M.alu, 1.00, 2.60, sz);
  // 3 hinged circular manhole dome covers + pressure/vacuum relief vents
  for (const mx of [-0.50, 1.00, 2.50]) {
    C(manG, 0.26, 0.28, 0.14, M.chrome, mx, 2.60, 0, 18);
    C(manG, 0.07, 0.07, 0.14, M.orange, mx + 0.18, 2.68, 0.12, 10); // P/V vent valve
    B(manG, 0.14, 0.08, 0.10, M.dark, mx - 0.24, 2.64, 0); // dome hinge
  }
  B(manG, 3.60, 0.36, 0.72, M.pick, 1.00, 2.68, 0);

  // ── 6. TOP CATWALK & FOLD-UP SAFETY HANDRAIL (catwalkHandrail) ──
  const catG = mkPart("catwalkHandrail");
  // Anti-slip aluminum catwalk along +Z top shoulder + rear access ladder
  B(catG, 4.34, 0.05, 0.34, M.steel, 1.00, 2.56, 0.56);
  // Rear climb ladder on tank back
  for (const lz of [0.36, 0.68]) C(catG, 0.025, 0.025, 1.72, M.chrome, 3.48, 1.72, lz, 8);
  for (let i = 0; i < 6; i++) CZ(catG, 0.018, 0.018, 0.32, M.chrome, 3.48, 1.02 + i * 0.28, 0.52, 8);
  // Pneumatic fold-up safety handrail pivoting at y=2.58, z=0.72
  const railPiv = new THREE.Group(); railPiv.position.set(1.00, 2.58, 0.72); catG.add(railPiv);
  B(railPiv, 4.26, 0.04, 0.04, M.amber, 0, 0.52, 0);
  B(railPiv, 4.26, 0.035, 0.035, M.amber, 0, 0.26, 0);
  for (const px of [-2.05, -0.68, 0.68, 2.05]) C(railPiv, 0.022, 0.022, 0.54, M.amber, px, 0.27, 0, 8);
  B(catG, 4.20, 0.42, 0.40, M.pick, 1.00, 2.66, 0.76);

  // ── 7. BOTTOM-LOADING API COUPLERS & HOSES (bottomLoadApi) ──
  const apiG = mkPart("bottomLoadApi");
  // Curbside bottom-loading manifold box with 3 color-coded API dry-break couplers
  B(apiG, 1.38, 0.38, 0.28, M.dark, 0.22, 0.64, 0.94);
  const apiHoses = [];
  const apiCols = [M.red, M.amber, M.blue];
  for (let i = 0; i < 3; i++) {
    const ax = -0.22 + i * 0.44;
    CZ(apiG, 0.09, 0.09, 0.22, apiCols[i], ax, 0.64, 1.10, 14);
    const hs = new THREE.Group(); hs.position.set(ax, 0.64, 1.18); apiG.add(hs);
    CZ(hs, 0.055, 0.055, 0.68, apiCols[i], 0, -0.14, 0.32, 12);
    apiHoses.push(hs);
  }
  B(apiG, 1.48, 0.52, 0.46, M.pick, 0.22, 0.64, 1.12);

  // ── 8. INTERNAL EMERGENCY FOOT VALVES & AIR ACTUATOR (internalFootValves) ──
  const fvG = mkPart("internalFootValves");
  const fvStems = [];
  for (const fx of [-0.50, 1.00, 2.50]) {
    // Sump bowl & shear-section bottom outlet pipe under each compartment
    C(fvG, 0.14, 0.12, 0.22, M.chrome, fx, 1.00, 0.10, 14);
    const stem = C(fvG, 0.09, 0.09, 0.14, M.orange, fx, 1.12, 0.10, 12);
    fvStems.push(stem);
    CZ(fvG, 0.05, 0.05, 0.72, M.steel, fx, 0.88, 0.46, 10);
  }
  // Pneumatic master emergency valve actuator block on curbside (+Z)
  B(fvG, 0.42, 0.28, 0.22, M.orange, 1.02, 0.86, 0.94);
  const fvInd = B(fvG, 0.14, 0.14, 0.10, M.red, 1.02, 0.86, 1.08);
  B(fvG, 0.62, 0.44, 0.42, M.pick, 1.02, 0.86, 1.02);

  // ── 9. VAPOR RECOVERY LINE & RETURN HOSE (vaporRecovery) ──
  const vapG = mkPart("vaporRecovery");
  // Green vapor collection header pipe along top + down rear-side to bottom vapor coupler
  CX(vapG, 0.045, 0.045, 3.60, M.green, 1.00, 2.62, -0.22, 12);
  C(vapG, 0.045, 0.045, 1.96, M.green, -1.04, 1.64, 0.96, 12);
  CZ(vapG, 0.085, 0.085, 0.24, M.green, -1.04, 0.66, 1.08, 12);
  const vapHose = new THREE.Group(); vapHose.position.set(-1.04, 0.66, 1.18); vapG.add(vapHose);
  CZ(vapHose, 0.05, 0.05, 0.64, M.green, 0, -0.14, 0.30, 12);
  B(vapG, 0.42, 1.98, 0.40, M.pick, -1.04, 1.62, 1.04);

  // ── 10. STATIC GROUNDING CABLE REEL & CLAMP (groundingReel) ──
  const gndG = mkPart("groundingReel");
  // Yellow spring-rewind grounding reel mounted behind cab on +Z chassis rail
  CZ(gndG, 0.18, 0.18, 0.12, M.amber, -1.42, 0.62, 0.96, 16);
  CZ(gndG, 0.10, 0.10, 0.14, M.dark, -1.42, 0.62, 0.96, 12);
  // Extending static grounding wire + alligator clamp clipping to roadside post
  const gndWire = new THREE.Group(); gndWire.position.set(-1.42, 0.62, 1.02); gndG.add(gndWire);
  CZ(gndWire, 0.018, 0.018, 0.64, M.green, 0.18, -0.12, 0.28, 8);
  const gndClamp = B(gndWire, 0.12, 0.08, 0.14, M.amber, 0.36, -0.24, 0.56);
  B(gndG, 0.48, 0.48, 0.42, M.pick, -1.42, 0.62, 1.02);

  // ── 11. REAR PTO TRANSFER PUMP, METER & HOSE REEL CABINET (ptoPumpCabinet) ──
  const ptoG = mkPart("ptoPumpCabinet");
  // Rear steel cabinet housing under tank tail (x = 3.30..3.90)
  B(ptoG, 0.66, 0.88, 1.54, M.steel, 3.58, 1.04, 0);
  B(ptoG, 0.06, 0.72, 1.36, M.dark, 3.90, 1.04, 0); // recessed cabinet interior
  // PTO rotary transfer pump + spinning impeller indicator + digital flow meter
  const pumpRotor = CX(ptoG, 0.14, 0.14, 0.18, M.blue, 3.84, 0.86, -0.34, 14);
  B(ptoG, 0.14, 0.22, 0.28, M.white, 3.86, 1.24, -0.32); // flow meter display
  B(ptoG, 0.16, 0.10, 0.22, M.green, 3.87, 1.24, -0.32);
  // Red delivery hose reel + unreeling delivery hose
  const hoseReel = CX(ptoG, 0.24, 0.24, 0.20, M.red, 3.82, 1.02, 0.30, 18);
  const delivHose = new THREE.Group(); delivHose.position.set(3.92, 0.90, 0.30); ptoG.add(delivHose);
  CX(delivHose, 0.045, 0.045, 0.85, M.red, 0.42, -0.22, 0.18, 10);
  B(ptoG, 0.82, 0.96, 1.66, M.pick, 3.64, 1.04, 0);

  // ── 12. HAZARD PLACARDS, FIRE EXTINGUISHER BOXES & UNDERRIDE GUARD (safetyPlacards) ──
  const safG = mkPart("safetyPlacards");
  // Diamond red/orange UN 1203 FLAMMABLE hazard placards on rear & sides
  const mkPlacard = (x, y, z, rotY = 0) => {
    const pg = new THREE.Group(); pg.position.set(x, y, z); pg.rotation.y = rotY; safG.add(pg);
    const d = B(pg, 0.04, 0.36, 0.36, M.red, 0, 0, 0); d.rotation.x = Math.PI / 4;
    const w = B(pg, 0.05, 0.14, 0.34, M.white, 0.01, 0, 0);
    return pg;
  };
  mkPlacard(3.52, 1.88, 0, 0);                 // rear diamond placard
  mkPlacard(3.02, 1.26, 1.06, Math.PI / 2);    // curbside rear diamond placard
  mkPlacard(3.02, 1.26, -1.06, -Math.PI / 2);  // streetside diamond placard
  // Twin red fire extinguisher boxes mounted behind tandem wheels on +Z/-Z
  for (const sz of [-0.94, 0.94]) B(safG, 0.28, 0.56, 0.24, M.red, 3.12, 0.72, sz);
  // Heavy rear steel underride bumper guard
  B(safG, 0.16, 0.18, 1.84, M.amber, 4.00, 0.44, 0);
  for (const sz of [-0.66, 0.66]) B(safG, 0.12, 0.34, 0.12, M.dark, 3.92, 0.58, sz);
  B(safG, 0.66, 0.88, 0.48, M.pick, 3.12, 0.96, 1.04);
  B(safG, 0.36, 0.44, 1.90, M.pick, 4.00, 0.46, 0);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Auto-sized non-clipping 3D step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · PARK & CLIP STATIC GROUND CABLE", "#16a34a", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "2 · CONNECT API & VAPOR RECOVERY HOSES", "#0284c7", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "3 · OPEN FOOT VALVES & FILL BOTTOM-UP", "#d97706", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "4 · DRIVE — BAFFLES DAMP LIQUID SURGE", "#7c3aed", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "5 · PTO PUMP & METER DISCHARGE", "#ea580c", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "6 · CLOSE VALVES & REEL IN ALL LINES", "#475569", 0.0, 0.68, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeTankerTruckHud();

  const CAMS = [
    [[0.02, 0.12, 0], 0.64, [-0.32, 0.28, 1.0]],
    [[0.02, 0.12, 0], 0.64, [-0.22, 0.28, 1.0]],
    [[0.04, 0.13, 0], 0.66, [0.16, 0.26, 1.0]],
    [[0.04, 0.13, 0], 0.66, [0.28, 0.28, 1.0]],
    [[0.08, 0.12, 0], 0.66, [0.58, 0.28, 1.0]],
    [[0.06, 0.12, 0], 0.66, [0.46, 0.28, 1.0]],
  ];
  const MCAMS = [
    [[0.02, 0.20, 0], 0.54, [-0.30, 0.30, 1.0]],
    [[0.02, 0.20, 0], 0.54, [-0.20, 0.30, 1.0]],
    [[0.04, 0.21, 0], 0.56, [0.16, 0.28, 1.0]],
    [[0.04, 0.21, 0], 0.56, [0.26, 0.30, 1.0]],
    [[0.08, 0.20, 0], 0.56, [0.56, 0.30, 1.0]],
    [[0.06, 0.20, 0], 0.56, [0.44, 0.30, 1.0]],
  ];

  return {
    K, deskLift: 0.14, deskZoom: 1.56, mobZoom: 1.24, stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.10 : 1.96),
    closeup: "bottomLoadApi", closeDir: [0.22, 0.28, 0.96], steps: TANK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      tankerCab:          [-1.25, 0.20, 0],
      tankerChassis:      [0, -0.32, 0],
      ellipticalTank:     [0, 0.45, -0.55],
      baffleCompartments: [0, 0.38, 0.45],
      topManholes:        [0, 0.95, 0],
      catwalkHandrail:    [0, 0.92, 0.65],
      bottomLoadApi:      [-0.10, -0.15, 0.95],
      internalFootValves: [0.15, -0.05, 0.72],
      vaporRecovery:      [-0.55, 0.38, 0.85],
      groundingReel:      [-0.75, -0.22, 0.92],
      ptoPumpCabinet:     [1.15, 0.08, 0],
      safetyPlacards:     [0.95, -0.22, 0.68],
    },
    animate(t) {
      const p = ((t % TANK_T) + TANK_T) % TANK_T;
      const S = tankState(p);

      // Step 1: Static grounding cable & clamp extend to roadside post + top safety handrail folds up
      gndWire.visible = S.grounded > 0.04;
      gndWire.scale.setScalar(Math.max(0.1, S.grounded));
      railPiv.rotation.x = -(1 - S.railUp) * 1.48;

      // Step 2: Bottom-loading API hoses & vapor recovery hose connect
      for (const hs of apiHoses) { hs.visible = S.apiConn > 0.05; hs.scale.z = Math.max(0.1, S.apiConn); }
      vapHose.visible = S.vapConn > 0.05;
      vapHose.scale.z = Math.max(0.1, S.vapConn);
      M.green.emissiveIntensity = S.vaporFlow > 0.3 ? (0.35 + 0.35 * Math.sin(p * 8)) : 0.0;

      // Step 3 & 5: Internal foot valves lift open; fuel levels rise/drop & slosh in Step 4
      for (const stMesh of fvStems) stMesh.position.y = 1.12 + S.valveOpen * 0.14;
      fvInd.material = S.valveOpen > 0.5 ? M.green : M.red;
      M.orange.emissiveIntensity = S.valveOpen > 0.5 ? 0.30 : 0.0;
      const sloshRad = (S.sloshDeg * Math.PI) / 180;
      for (let i = 0; i < fuelMeshes.length; i++) {
        const { fg, fm } = fuelMeshes[i];
        fm.scale.y = Math.max(0.08, S.fillFrac);
        fm.position.y = 0.62 * fm.scale.y;
        fg.rotation.z = sloshRad * (i === 1 ? 0.75 : 1.0);
      }

      // Step 4: Driving wheels spin & road stripes scroll
      const driveDist = S.ph === 3 ? (p - 18) * 1.9 : 0;
      for (const w of wheels) w.rotation.z = driveDist * 1.6;
      for (let i = 0; i < stripes.length; i++) {
        const base = 0.25 + (Math.floor(i / 2) - 4) * 1.12;
        let sx = base + (driveDist * 1.8) % 10.08;
        if (sx > 5.05) sx -= 10.08;
        stripes[i].position.x = sx;
      }

      // Step 5 & 6: Rear PTO pump spins & delivery hose unreels / reels back in
      delivHose.visible = S.hoseOut > 0.05;
      delivHose.scale.x = Math.max(0.1, S.hoseOut);
      if (S.pumpOn > 0.5) {
        pumpRotor.rotation.x = p * 12;
        hoseReel.rotation.x = S.hoseOut * 4;
      }

      fadeLb40(LABELS, S.ph);
      fitLabels40(LABELS, S.ph, 32);
      {
        const cam = LABEL_CAM.cam, l = LABELS[S.ph];
        if (cam && l) {
          const W = window.innerWidth, H = window.innerHeight;
          cam.updateMatrixWorld(); root.updateMatrixWorld(true);
          let modelTop = Infinity;
          const v = new THREE.Vector3();
          for (const part of Object.values(K.parts)) for (const mesh of part.meshes) {
            let shown = true;
            for (let o = mesh; o; o = o.parent) if (!o.visible) { shown = false; break; }
            if (!shown || !mesh.geometry || mesh.material === M.pick) continue;
            if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
            const b = mesh.geometry.boundingBox;
            for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
              v.set(x, y, z).applyMatrix4(mesh.matrixWorld).project(cam);
              modelTop = Math.min(modelTop, (1 - v.y) * 0.5 * H);
            }
          }
          const wp = l.getWorldPosition(new THREE.Vector3());
          const pr = wp.clone().project(cam), sy = (1 - pr.y) * 0.5 * H;
          const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).normalize();
          const delta = 0.01;
          const pr2 = wp.clone().addScaledVector(up, delta).project(cam);
          const pxPerUnit = ((pr2.y - pr.y) * 0.5 * H) / delta;
          const lh = l.getWorldScale(new THREE.Vector3()).y * pxPerUnit;
          const mb = document.getElementById("mechbar");
          const top = (mb ? mb.getBoundingClientRect().bottom : 0) + 6;
          let desired = sy;
          if (W > 860 && document.getElementById("step-cap") && !document.getElementById("step-cap").hidden) desired = top + lh / 2;
          if (desired + lh / 2 > modelTop - 10) desired = modelTop - 10 - lh / 2;
          if (W <= 860) {
            const info = document.querySelector(".info-reopen");
            if (info && !info.hidden) {
              const r = info.getBoundingClientRect(), cs = getComputedStyle(info);
              const lw = l.getWorldScale(new THREE.Vector3()).x * pxPerUnit;
              const sx = (pr.x + 1) * 0.5 * W;
              if (r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" &&
                  sx + lw / 2 > r.left - 4 && sx - lw / 2 < r.right + 4 &&
                  desired + lh / 2 > r.top - 4 && desired - lh / 2 < r.bottom + 4) {
                desired = r.bottom + 6 + lh / 2;
              }
            }
          }
          desired = Math.max(top + lh / 2, desired);
          if (pxPerUnit > 0 && Math.abs(desired - sy) > 0.1) {
            l.position.addScaledVector(up, (sy - desired) / pxPerUnit);
          }
        }
      }
      hud.draw(p);
    },
  };
}


// ═══ v110: WATER TANK FIRE ENGINE — MUNICIPAL TYPE-1 PUMPER (水箱消防車) ═══
export function buildPumperFireEngine() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.098;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.02, -0.02, 0);
  root.add(rig);

  const M = {
    red:     new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.30, metalness: 0.24 }),
    redDk:   new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.36, metalness: 0.26 }),
    white:   new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.14 }),
    chrome:  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.90 }),
    alu:     new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.78 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.68 }),
    dark:    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.50, metalness: 0.60 }),
    tire:    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.86, metalness: 0.08 }),
    brass:   new THREE.MeshStandardMaterial({ color: 0xd49b2a, roughness: 0.26, metalness: 0.82 }),
    yellow:  new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.22 }),
    orange:  new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.25 }),
    blue:    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.24 }),
    green:   new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.30, metalness: 0.24 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.20, transparent: true, opacity: 0.72 }),
    water:   new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.10, transparent: true, opacity: 0.82 }),
    polyCut: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.24, metalness: 0.30, transparent: true, opacity: 0.30, side: THREE.DoubleSide }),
    volCut:  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.55, transparent: true, opacity: 0.34, side: THREE.DoubleSide }),
    road:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.04 }),
    emRed:   new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2, metalness: 0.2, emissive: 0xdc2626, emissiveIntensity: 0.8 }),
    emBlu:   new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.2, metalness: 0.2, emissive: 0x2563eb, emissiveIntensity: 0.8 }),
    pick:    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const C = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };
  const CZ = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.x = Math.PI / 2; return o; };
  const CX = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.z = Math.PI / 2; return o; };

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };

  // Road apron with scrolling yellow stripes
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 9.6, 0.08, 3.80, M.road, 0.10, -0.04, 0);
  const stripes = [];
  for (let i = -4; i <= 4; i++) {
    stripes.push(B(roadG, 0.56, 0.015, 0.07, M.yellow, 0.10 + i * 1.10, 0.01, 1.56));
    stripes.push(B(roadG, 0.56, 0.015, 0.07, M.yellow, 0.10 + i * 1.10, 0.01, -1.56));
  }

  // ── 1. CREW CAB & ROOF LIGHT BAR (pumperCab) ──
  const cabG = mkPart("pumperCab");
  B(cabG, 2.02, 1.48, 1.72, M.red, -2.55, 1.24, 0);
  B(cabG, 2.05, 0.18, 1.74, M.white, -2.55, 1.02, 0); // reflective stripe
  B(cabG, 0.08, 0.62, 1.54, M.glass, -3.57, 1.55, 0); // panoramic windshield
  B(cabG, 0.54, 0.46, 1.74, M.glass, -3.12, 1.56, 0); // front doors glass
  B(cabG, 0.52, 0.46, 1.74, M.glass, -2.10, 1.56, 0); // crew doors glass
  B(cabG, 0.28, 0.26, 1.84, M.chrome, -3.66, 0.58, 0); // chrome front bumper
  B(cabG, 0.08, 0.36, 1.02, M.chrome, -3.58, 0.96, 0); // grille
  CX(cabG, 0.10, 0.10, 0.14, M.chrome, -3.60, 0.76, 0.58, 12); // siren bell
  B(cabG, 0.28, 0.14, 1.44, M.chrome, -3.14, 2.04, 0); // light bar base
  const lbR = B(cabG, 0.26, 0.14, 0.52, M.emRed, -3.14, 2.05, 0.38);
  const lbB = B(cabG, 0.26, 0.14, 0.52, M.emBlu, -3.14, 2.05, -0.38);
  for (const s of [-1, 1]) {
    B(cabG, 0.14, 0.34, 0.08, M.chrome, -3.50, 1.52, s * 0.96);
    B(cabG, 0.72, 0.08, 0.16, M.alu, -2.55, 0.42, s * 0.92);
  }
  B(cabG, 2.24, 1.66, 1.92, M.pick, -2.55, 1.32, 0);

  // ── 2. LADDER FRAME CHASSIS & SPLIT-SHAFT PTO (pumperChassis) ──
  const chG = mkPart("pumperChassis");
  for (const s of [-1, 1]) B(chG, 6.72, 0.20, 0.14, M.steel, -0.15, 0.58, s * 0.52);
  for (let x = -3.1; x <= 2.9; x += 1.0) B(chG, 0.12, 0.16, 1.04, M.steel, x, 0.58, 0);
  CX(chG, 0.07, 0.07, 1.15, M.alu, -1.88, 0.56, 0, 12);
  const ptoBox = B(chG, 0.56, 0.44, 0.54, M.brass, -1.05, 0.58, 0); // split-shaft PTO gearbox
  CX(chG, 0.07, 0.07, 2.10, M.alu, 0.35, 0.56, 0, 12);
  const wheels = [];
  const mkWheel = (wx, wz, dual) => {
    const wg = new THREE.Group(); wg.position.set(wx, 0.44, wz); chG.add(wg);
    for (const o of (dual ? [-0.14, 0.14] : [0])) {
      CZ(wg, 0.44, 0.44, 0.24, M.tire, 0, 0, o, 20);
      CZ(wg, 0.24, 0.24, 0.26, M.chrome, 0, 0, o, 14);
      B(wg, 0.34, 0.06, 0.28, M.steel, 0, 0, o);
    }
    wheels.push(wg);
  };
  for (const s of [-1, 1]) {
    mkWheel(-2.75, s * 0.86, false);
    mkWheel(1.55, s * 0.82, true);
  }
  CZ(chG, 0.09, 0.09, 1.66, M.dark, -2.75, 0.44, 0, 12);
  CZ(chG, 0.11, 0.11, 1.64, M.dark, 1.55, 0.44, 0, 12);
  CX(chG, 0.22, 0.22, 0.38, M.steel, 1.55, 0.44, 0, 14);
  B(chG, 0.28, 0.22, 1.88, M.chrome, 3.24, 0.54, 0); // rear step bumper
  B(chG, 1.10, 0.88, 1.98, M.pick, 1.55, 0.48, 0);

  // ── 3. POLYPROPYLENE WATER TANK & INTERNAL BAFFLES (waterTank) ──
  const tankG = mkPart("waterTank");
  B(tankG, 2.74, 0.08, 1.06, M.dark, 1.05, 1.96, 0); // top
  B(tankG, 2.74, 0.08, 1.06, M.dark, 1.05, 0.86, 0); // bottom
  B(tankG, 2.74, 1.10, 0.06, M.dark, 1.05, 1.41, -0.50); // back wall
  B(tankG, 0.06, 1.10, 1.06, M.dark, -0.30, 1.41, 0); // front wall
  B(tankG, 0.06, 1.10, 1.06, M.dark, 2.40, 1.41, 0); // rear wall
  B(tankG, 2.66, 1.04, 0.04, M.polyCut, 1.05, 1.41, 0.52); // cutaway front window
  for (const bx of [0.58, 1.52]) {
    B(tankG, 0.06, 1.02, 0.96, M.alu, bx, 1.41, 0);
    for (const hy of [1.16, 1.66]) {
      CX(tankG, 0.13, 0.13, 0.09, M.dark, bx, hy, 0.18, 12);
      CX(tankG, 0.13, 0.13, 0.09, M.dark, bx, hy, -0.18, 12);
    }
  }
  const waterMesh = B(tankG, 2.60, 0.94, 0.90, M.water, 1.05, 1.37, 0);
  B(tankG, 2.76, 1.12, 1.10, M.pick, 1.05, 1.41, 0.04);

  // ── 4. MIDSHIP TWO-STAGE CENTRIFUGAL FIRE PUMP (midshipPump) ──
  const pumpG = mkPart("midshipPump");
  CZ(pumpG, 0.42, 0.42, 0.46, M.volCut, -0.58, 1.16, 0.72, 22);
  CZ(pumpG, 0.46, 0.46, 0.08, M.steel, -0.58, 1.16, 0.46, 20);
  B(pumpG, 0.24, 0.34, 0.36, M.steel, -0.58, 0.84, 0.62);
  const impellerGrp = new THREE.Group(); impellerGrp.position.set(-0.58, 1.16, 0.74); pumpG.add(impellerGrp);
  CZ(impellerGrp, 0.10, 0.10, 0.42, M.chrome, 0, 0, 0, 14);
  for (const dz of [-0.10, 0.12]) {
    CZ(impellerGrp, 0.32, 0.32, 0.06, M.brass, 0, 0, dz, 18);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const v = B(impellerGrp, 0.28, 0.05, 0.08, M.yellow, Math.cos(a) * 0.16, Math.sin(a) * 0.16, dz);
      v.rotation.z = a + 0.35;
    }
  }
  const voluteWater = CZ(pumpG, 0.36, 0.36, 0.32, M.water, -0.58, 1.16, 0.72, 20);
  const drainPuff = C(pumpG, 0.03, 0.12, 0.54, M.water, -0.58, 0.32, 0.78, 12);
  B(pumpG, 0.88, 0.92, 0.56, M.pick, -0.58, 1.16, 0.78);

  // ── 5. SIDE PUMP OPERATOR PANEL & PRESSURE GOVERNOR (pumpPanel) ──
  const panG = mkPart("pumpPanel");
  B(panG, 0.62, 1.18, 0.12, M.alu, -1.24, 1.34, 0.88);
  B(panG, 0.56, 0.34, 0.06, M.dark, -1.24, 1.68, 0.94);
  CZ(panG, 0.085, 0.085, 0.05, M.white, -1.42, 1.68, 0.98, 14); // intake compound gauge
  CZ(panG, 0.085, 0.085, 0.05, M.white, -1.24, 1.68, 0.98, 14); // discharge master gauge
  const govLED = B(panG, 0.16, 0.14, 0.05, M.blue, -1.04, 1.68, 0.98); // electronic governor
  const leverCols = [M.red, M.yellow, M.orange, M.blue];
  const levers = [];
  for (let i = 0; i < 4; i++) {
    const lv = new THREE.Group(); lv.position.set(-1.44 + i * 0.14, 1.32, 0.95); panG.add(lv);
    CZ(lv, 0.02, 0.02, 0.16, M.chrome, 0, 0, 0.06, 8);
    B(lv, 0.08, 0.04, 0.04, leverCols[i], 0, 0, 0.14);
    levers.push(lv);
  }
  B(panG, 0.66, 0.14, 0.26, M.alu, -1.24, 0.72, 0.96); // pump-house running board
  B(panG, 0.68, 1.24, 0.36, M.pick, -1.24, 1.34, 0.98);

  // ── 6. HARD SUCTION INTAKE & HYDRANT SUPPLY HOSE (suctionHydrant) ──
  const suctG = mkPart("suctionHydrant");
  CZ(suctG, 0.15, 0.15, 0.28, M.chrome, -1.05, 1.00, 1.02, 16);
  CZ(suctG, 0.18, 0.18, 0.06, M.brass, -1.05, 1.00, 1.15, 16);
  // Stowed rigid hard-suction sleeve on -Z side rack
  CX(suctG, 0.10, 0.10, 2.50, M.dark, 0.95, 1.72, -0.96, 14);
  CX(suctG, 0.12, 0.12, 0.12, M.brass, -0.30, 1.72, -0.96, 14);
  CX(suctG, 0.12, 0.12, 0.12, M.brass, 2.20, 1.72, -0.96, 14);
  // Curbside fire hydrant + animated yellow LDH supply hose
  C(suctG, 0.14, 0.16, 0.74, M.red, -1.05, 0.37, 1.98, 14);
  C(suctG, 0.18, 0.14, 0.14, M.yellow, -1.05, 0.78, 1.98, 14);
  CZ(suctG, 0.09, 0.09, 0.18, M.brass, -1.05, 0.56, 1.84, 12);
  const hydrantHose = CZ(suctG, 0.08, 0.08, 0.90, M.yellow, -1.05, 0.76, 1.48, 12);
  hydrantHose.rotation.x = Math.PI / 2 - 0.36;
  B(suctG, 0.56, 0.96, 1.24, M.pick, -1.05, 0.66, 1.56);

  // ── 7. TANK-TO-PUMP & TANK-FILL LINES (tankPiping) ──
  const pipeG = mkPart("tankPiping");
  CX(pipeG, 0.10, 0.10, 0.95, M.blue, -0.45, 0.98, 0.56, 14); // visible lower TTP line
  const ttpValve = B(pipeG, 0.24, 0.26, 0.26, M.brass, -0.45, 0.98, 0.56);
  C(pipeG, 0.065, 0.065, 0.88, M.chrome, -0.58, 1.56, 0.56, 12); // vertical tank-fill riser
  CX(pipeG, 0.065, 0.065, 0.66, M.chrome, -0.26, 1.98, 0.56, 12);
  const fillPulse = CX(pipeG, 0.08, 0.08, 0.50, M.water, -0.26, 1.98, 0.56, 12);
  B(pipeG, 0.78, 1.22, 0.42, M.pick, -0.42, 1.48, 0.62);

  // ── 8. ROTARY-VANE PRIMING PUMP (primingPump) ──
  const priG = mkPart("primingPump");
  CX(priG, 0.15, 0.15, 0.30, M.orange, -1.52, 1.04, 0.88, 16);
  CX(priG, 0.11, 0.11, 0.22, M.dark, -1.72, 1.04, 0.88, 14); // electric primer motor
  CZ(priG, 0.04, 0.04, 0.42, M.brass, -1.42, 1.10, 0.66, 10); // vacuum line to volute
  const primeVent = C(priG, 0.035, 0.035, 0.36, M.chrome, -1.52, 0.78, 0.88, 10);
  B(priG, 0.62, 0.58, 0.52, M.pick, -1.58, 1.02, 0.90);

  // ── 9. REAR HOSE BED & SUPPLY HOSE LOAD (hoseBed) ──
  const bedG = mkPart("hoseBed");
  B(bedG, 2.74, 0.08, 1.56, M.alu, 1.22, 2.04, 0);
  for (const s of [-1, 1]) B(bedG, 2.74, 0.32, 0.08, M.red, 1.22, 2.22, s * 0.76);
  B(bedG, 2.64, 0.28, 0.05, M.alu, 1.22, 2.20, 0);
  for (let i = 0; i < 4; i++) {
    B(bedG, 2.48, 0.09, 0.56, i % 2 === 0 ? M.yellow : M.orange, 1.20, 2.12 + i * 0.07, 0.38);
    B(bedG, 2.48, 0.09, 0.56, i % 2 === 0 ? M.redDk : M.white, 1.20, 2.12 + i * 0.07, -0.38);
  }
  B(bedG, 2.82, 0.46, 1.66, M.pick, 1.22, 2.24, 0);

  // ── 10. CROSSLAY PRECONNECT HOSES & ATTACK NOZZLE (crosslayNozzle) ──
  const crG = mkPart("crosslayNozzle");
  B(crG, 0.68, 0.28, 1.66, M.alu, -1.05, 1.98, 0);
  B(crG, 0.26, 0.20, 1.58, M.red, -1.20, 2.04, 0);
  B(crG, 0.26, 0.20, 1.58, M.orange, -0.90, 2.04, 0);
  const crossGrp = new THREE.Group(); crossGrp.position.set(-0.92, 1.92, 0.82); crG.add(crossGrp);
  const crossHose = C(crossGrp, 0.045, 0.045, 1.05, M.red, 0, -0.44, 0.30, 10);
  crossHose.rotation.x = 0.58;
  const crossNoz = CZ(crossGrp, 0.05, 0.07, 0.28, M.brass, 0, -0.90, 0.68, 12);
  crossNoz.rotation.x = Math.PI / 2 - 0.18;
  const crossJet = CZ(crossGrp, 0.03, 0.11, 1.38, M.water, 0, -0.80, 1.48, 12);
  crossJet.rotation.x = Math.PI / 2 - 0.14;
  B(crG, 0.78, 0.42, 1.76, M.pick, -1.05, 2.04, 0);

  // ── 11. ROLL-UP COMPARTMENT DOORS & GROUND LADDER (compartmentDoors) ──
  const cmpG = mkPart("compartmentDoors");
  for (const s of [-1, 1]) {
    B(cmpG, 3.12, 0.24, 0.14, M.red, 1.32, 0.74, s * 0.84);
    B(cmpG, 0.56, 1.18, 0.14, M.red, 2.75, 1.42, s * 0.84);
  }
  const mkDoor = (dx, dz, dw, dh) => {
    B(cmpG, dw, dh, 0.08, M.alu, dx, 1.38, dz);
    for (let y = 0.94; y <= 1.80; y += 0.15) B(cmpG, dw - 0.04, 0.025, 0.10, M.steel, dx, y, dz);
    B(cmpG, dw * 0.5, 0.04, 0.12, M.dark, dx, 0.92, dz);
  };
  mkDoor(0.45, -0.86, 0.92, 1.06);
  mkDoor(1.55, -0.86, 0.92, 0.72);
  mkDoor(2.58, -0.86, 0.68, 1.06);
  mkDoor(2.58, 0.86, 0.68, 1.06);
  // 2-section extension ground ladder on -Z side rack
  B(cmpG, 3.06, 0.06, 0.06, M.chrome, 1.05, 1.92, -0.98);
  B(cmpG, 3.06, 0.06, 0.06, M.chrome, 1.05, 1.56, -0.98);
  for (let lx = -0.35; lx <= 2.45; lx += 0.35) C(cmpG, 0.02, 0.02, 0.36, M.chrome, lx, 1.74, -0.98, 8);
  B(cmpG, 0.88, 1.28, 0.36, M.pick, 2.58, 1.38, 0.90);

  // ── 12. ROOF DECK GUN / MASTER STREAM MONITOR (deckGun) ──
  const dkG = mkPart("deckGun");
  C(dkG, 0.09, 0.11, 0.48, M.red, -0.48, 2.26, 0, 14);
  C(dkG, 0.15, 0.15, 0.06, M.chrome, -0.48, 2.04, 0, 14);
  const deckTurret = new THREE.Group(); deckTurret.position.set(-0.48, 2.52, 0); dkG.add(deckTurret);
  C(deckTurret, 0.11, 0.11, 0.18, M.brass, 0, 0, 0, 14);
  const deckBarrel = new THREE.Group(); deckBarrel.position.set(0, 0.12, 0); deckTurret.add(deckBarrel);
  const db1 = CX(deckBarrel, 0.08, 0.10, 0.66, M.red, 0.24, 0.08, 0, 14); db1.rotation.z = -Math.PI / 2 + 0.32;
  const db2 = CX(deckBarrel, 0.075, 0.095, 0.24, M.brass, 0.62, 0.20, 0, 14); db2.rotation.z = -Math.PI / 2 + 0.32;
  CZ(deckBarrel, 0.12, 0.12, 0.04, M.yellow, 0.18, 0.06, 0.14, 14);
  const deckJet = CX(deckBarrel, 0.055, 0.18, 2.20, M.water, 1.76, 0.56, 0, 14); deckJet.rotation.z = -Math.PI / 2 + 0.30;
  B(dkG, 0.92, 0.88, 0.56, M.pick, -0.26, 2.48, 0);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Non-clipping 3D step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · ARRIVE & ENGAGE SPLIT-SHAFT PTO", "#dc2626", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "2 · TANK-TO-PUMP & PRIME VOLUTE", "#0284c7", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "3 · DEPLOY CROSSLAY ATTACK LINE", "#ea580c", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "4 · HYDRANT SUPPLY & TANK REFILL", "#059669", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "5 · DECK GUN MASTER STREAM", "#7c3aed", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "6 · SHUT DOWN, DRAIN & REPACK", "#475569", 0.0, 0.68, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makePumperFireEngineHud();

  const CAMS = [
    [[0.02, 0.13, 0], 0.66, [-0.28, 0.28, 1.0]],
    [[0.00, 0.13, 0], 0.64, [-0.14, 0.26, 1.0]],
    [[0.02, 0.13, 0], 0.66, [0.16, 0.26, 1.0]],
    [[0.02, 0.13, 0], 0.66, [0.10, 0.28, 1.0]],
    [[0.06, 0.15, 0], 0.68, [0.32, 0.30, 1.0]],
    [[0.04, 0.13, 0], 0.66, [0.24, 0.28, 1.0]],
  ];
  const MCAMS = [
    [[0.02, 0.20, 0], 0.56, [-0.26, 0.30, 1.0]],
    [[0.00, 0.20, 0], 0.54, [-0.14, 0.28, 1.0]],
    [[0.02, 0.21, 0], 0.56, [0.16, 0.28, 1.0]],
    [[0.02, 0.21, 0], 0.56, [0.10, 0.30, 1.0]],
    [[0.06, 0.22, 0], 0.58, [0.30, 0.32, 1.0]],
    [[0.04, 0.20, 0], 0.56, [0.22, 0.30, 1.0]],
  ];

  return {
    K, deskLift: 0.14, deskZoom: 1.56, mobZoom: 1.24, stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.10 : 1.96),
    closeup: "midshipPump", closeDir: [0.18, 0.26, 0.96], steps: PUMP_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      pumperCab:        [-1.20, 0.18, 0],
      pumperChassis:    [0, -0.34, 0],
      waterTank:        [0.15, 0.36, -0.35],
      midshipPump:      [-0.35, -0.10, 0.72],
      pumpPanel:        [-0.45, 0.12, 1.12],
      suctionHydrant:   [-0.35, -0.22, 1.32],
      tankPiping:       [0.05, 0.32, 0.72],
      primingPump:      [-0.78, -0.05, 0.92],
      hoseBed:          [0.55, 0.92, 0],
      crosslayNozzle:   [-0.38, 0.78, 0.78],
      compartmentDoors: [0.88, -0.12, -0.82],
      deckGun:          [-0.22, 1.15, 0],
    },
    animate(t) {
      const s = pumpState(t);
      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);

      // Arrival motion
      if (s.drive > 0.01) {
        const shift = ((t * 3.6 * s.drive) % 1.10);
        stripes.forEach((stMesh, idx) => {
          const base = 0.10 + (Math.floor(idx / 2) - 4) * 1.10;
          stMesh.position.x = base + shift;
        });
        for (const w of wheels) w.rotation.z = t * 6.5 * s.drive;
      }

      // Flashing roof light bar
      const fl = Math.sin(t * 14) > 0;
      lbR.material.emissiveIntensity = fl ? 1.2 : 0.15;
      lbB.material.emissiveIntensity = fl ? 0.15 : 1.2;

      // PTO & spinning two-stage impeller
      ptoBox.scale.y = 1 + 0.08 * s.pto;
      impellerGrp.rotation.z = -t * (0.4 + s.impellerRpm * 14.0);
      voluteWater.visible = s.dischBar > 0.5 || s.prime > 0.2;
      voluteWater.material.opacity = 0.22 + 0.54 * Math.min(1, s.dischBar / 10);

      // Cutaway tank level
      const scY = Math.max(0.08, s.level);
      waterMesh.scale.y = scY;
      waterMesh.position.y = 0.90 + 0.47 * scY;

      // Pump panel levers & governor LED
      levers[0].position.z = 0.95 + 0.08 * s.tankVal;
      levers[1].position.z = 0.95 + 0.08 * s.crosslay;
      levers[2].position.z = 0.95 + 0.08 * s.tankFill;
      levers[3].position.z = 0.95 + 0.08 * s.deckElev;
      govLED.material.color.setHex(s.dischBar > 2 ? 0x10b981 : 0x0284c7);

      // Priming vent & tank-to-pump piping
      primeVent.scale.y = 1 + 0.15 * Math.sin(t * 28) * s.prime;
      ttpValve.rotation.x = s.tankVal * Math.PI * 0.5;
      fillPulse.visible = s.tankFill > 0.05;
      fillPulse.scale.y = 1 + 0.15 * Math.sin(t * 16);

      // Crosslay hose & water jet
      crossGrp.scale.setScalar(0.15 + 0.85 * s.crosslay);
      crossGrp.visible = s.crosslay > 0.03;
      crossJet.visible = s.crossFlow > 0.05;
      if (crossJet.visible) crossJet.scale.set(1, 0.3 + 0.7 * s.crossFlow + 0.06 * Math.sin(t * 22), 1);

      // Hydrant supply hose
      hydrantHose.visible = s.hydrant > 0.03;
      hydrantHose.scale.set(1, Math.max(0.05, s.hydrant), 1);

      // Deck gun master stream
      deckTurret.rotation.y = s.deckSweep;
      deckBarrel.rotation.z = -0.18 + 0.38 * s.deckElev;
      deckJet.visible = s.deckFlow > 0.05;
      if (deckJet.visible) deckJet.scale.set(1, 0.25 + 0.75 * s.deckFlow + 0.05 * Math.sin(t * 20), 1);

      // Step 6 drain puff
      drainPuff.visible = s.drain > 0.05;

      hud.draw(t);
    }
  };
}


// ═══ v111: COMMUNITY PATROL CAR — TAIWANESE NEIGHBORHOOD-WATCH SUV (守望相助巡邏車) ═══
export function buildCommunityPatrolCar() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.118;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.02, -0.02, 0);
  root.add(rig);

  // Canvas texture for authentic 「守望相助」 civilian reflective door decal
  const mkDecalTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 96;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = "#0284c7"; ctx.fillRect(0, 0, 256, 22);
    ctx.fillStyle = "#f59e0b"; ctx.fillRect(0, 74, 256, 22);
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 40px sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("守望相助", 128, 49);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const decalMat = new THREE.MeshStandardMaterial({ map: mkDecalTex(), roughness: 0.25, metalness: 0.18 });

  const M = {
    white:   new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.16 }),
    bodyCut: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.22, transparent: true, opacity: 0.30, side: THREE.DoubleSide }),
    sky:     new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.30, metalness: 0.24 }),
    amber:   new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.20, emissive: 0xd97706, emissiveIntensity: 0.15 }),
    amberGl: new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.12, metalness: 0.10, transparent: true, opacity: 0.78, emissive: 0xf59e0b, emissiveIntensity: 0.25 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.68 }),
    alu:     new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.80 }),
    dark:    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.50, metalness: 0.55 }),
    chrome:  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.90 }),
    tire:    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.08 }),
    red:     new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.30, metalness: 0.35 }),
    orange:  new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.30, metalness: 0.30 }),
    green:   new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.30, metalness: 0.24, emissive: 0x16a34a, emissiveIntensity: 0.1 }),
    teal:    new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.28, metalness: 0.28, emissive: 0x14b8a6, emissiveIntensity: 0.0 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.18, transparent: true, opacity: 0.50 }),
    beam:    new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }),
    wave:    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.65, side: THREE.DoubleSide }),
    rfWave:  new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.70, side: THREE.DoubleSide }),
    road:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.04 }),
    stripe:  new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.70, metalness: 0.05 }),
    pick:    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const C = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };
  const CZ = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.x = Math.PI / 2; return o; };
  const CX = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.z = Math.PI / 2; return o; };

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };

  // Road apron with scrolling dashes
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 8.2, 0.08, 3.60, M.road, 0, -0.04, 0);
  const stripes = [];
  for (let i = -3; i <= 3; i++) {
    stripes.push(B(roadG, 0.56, 0.015, 0.07, M.stripe, i * 1.15, 0.01, 1.48));
    stripes.push(B(roadG, 0.56, 0.015, 0.07, M.stripe, i * 1.15, 0.01, -1.48));
  }

  // Body bounce container for realistic suspension travel
  const sprungG = new THREE.Group(); rig.add(sprungG);

  // ── 1. UNIBODY / MONOCOQUE SHELL, A/B/C PILLARS & CRASH STRUCTURES (monocoqueBody) ──
  const bodyG = mkPart("monocoqueBody", sprungG);
  // Floor pan + rocker sills + front aluminum crash beam & crush cans
  B(bodyG, 3.70, 0.10, 1.56, M.steel, 0.05, 0.42, 0);
  B(bodyG, 0.14, 0.22, 1.52, M.alu, -2.18, 0.58, 0); // front crash beam
  for (const s of [-1, 1]) {
    B(bodyG, 0.36, 0.14, 0.14, M.orange, -1.94, 0.58, s * 0.48); // crush cans
    B(bodyG, 3.80, 0.14, 0.10, M.white, 0.05, 0.42, s * 0.80); // side rocker sills
  }
  // Rear quarter body & opaque -Z side wall + semi-transparent cutaway +Z side & hood
  B(bodyG, 4.15, 0.62, 0.06, M.white, 0.02, 0.82, -0.82); // streetside lower body
  B(bodyG, 1.05, 0.62, 0.05, M.bodyCut, -1.52, 0.82, 0.82); // cutaway front fender (+Z)
  B(bodyG, 1.15, 0.06, 1.62, M.bodyCut, -1.52, 1.14, 0); // cutaway hood
  B(bodyG, 0.12, 0.96, 1.64, M.white, 2.08, 1.06, 0); // rear tailgate
  B(bodyG, 0.16, 0.24, 1.68, M.dark, 2.16, 0.48, 0); // rear bumper
  B(bodyG, 0.14, 0.24, 1.68, M.dark, -2.24, 0.48, 0); // front bumper fascia
  B(bodyG, 2.38, 0.08, 1.54, M.white, 0.62, 1.80, 0); // roof panel
  // A, B, C pillars (both sides)
  for (const s of [-1, 1]) {
    const aP = B(bodyG, 0.09, 0.82, 0.09, M.white, -0.78, 1.46, s * 0.76); aP.rotation.z = -0.44;
    B(bodyG, 0.10, 0.70, 0.09, M.white, 0.24, 1.46, s * 0.76); // B-pillar
    const cP = B(bodyG, 0.12, 0.74, 0.09, M.white, 1.68, 1.46, s * 0.76); cP.rotation.z = 0.28;
  }
  const ws = B(bodyG, 0.05, 0.76, 1.42, M.glass, -0.78, 1.46, 0); ws.rotation.z = -0.44; // windshield
  B(bodyG, 0.05, 0.56, 1.38, M.glass, 1.98, 1.46, 0); // rear glass
  B(bodyG, 2.40, 0.46, 1.60, M.pick, 0.62, 1.68, 0);

  // ── 2. TRANSVERSE ENGINE, TRANSAXLE & CV DRIVESHAFTS (transverseDrivetrain) ──
  const engG = mkPart("transverseDrivetrain", sprungG);
  B(engG, 0.64, 0.54, 0.68, M.alu, -1.48, 0.80, -0.18); // transverse 4-cyl engine block
  B(engG, 0.56, 0.12, 0.62, M.dark, -1.48, 1.10, -0.18); // valve cover
  B(engG, 0.44, 0.44, 0.44, M.steel, -1.48, 0.74, 0.36); // mated transaxle gearbox
  B(engG, 0.10, 0.48, 0.96, M.dark, -2.02, 0.80, 0); // front radiator
  // Left & right CV driveshafts with corrugated rubber boots to front wheel hubs
  const cvShaft = CZ(engG, 0.045, 0.045, 1.46, M.chrome, -1.42, 0.52, 0, 12);
  for (const sz of [-0.46, 0.46]) CZ(engG, 0.085, 0.065, 0.16, M.dark, -1.42, 0.52, sz, 12);
  B(engG, 0.82, 0.66, 1.18, M.pick, -1.48, 0.84, 0.12);

  // ── 3. MACPHERSON STRUT FRONT SUSPENSION (macPhersonFront) ──
  const frSuspG = mkPart("macPhersonFront");
  const frontStruts = [];
  for (const s of [-1, 1]) {
    const sg = new THREE.Group(); sg.position.set(-1.42, 0.52, s * 0.64); frSuspG.add(sg);
    C(sg, 0.04, 0.04, 0.62, M.chrome, 0, 0.32, 0, 12); // damper rod
    for (let k = 0; k < 5; k++) {
      C(sg, 0.10, 0.10, 0.045, M.sky, 0, 0.16 + k * 0.09, 0, 14); // coil spring turns
    }
    B(sg, 0.32, 0.06, 0.44, M.steel, 0.04, -0.06, -s * 0.22); // lower A-arm control arm
    frontStruts.push(sg);
  }
  CZ(frSuspG, 0.03, 0.03, 1.24, M.orange, -1.16, 0.46, 0, 10); // front anti-roll bar
  B(frSuspG, 0.56, 0.78, 0.42, M.pick, -1.42, 0.86, 0.68);

  // ── 4. TORSION-BEAM REAR SUSPENSION (torsionBeamRear) ──
  const rrSuspG = mkPart("torsionBeamRear");
  CZ(rrSuspG, 0.06, 0.06, 1.32, M.steel, 1.18, 0.44, 0, 12); // twist torsion beam
  const rearCoils = [];
  for (const s of [-1, 1]) {
    B(rrSuspG, 0.58, 0.08, 0.08, M.steel, 1.18, 0.44, s * 0.64); // trailing arm
    const rg = new THREE.Group(); rg.position.set(1.36, 0.44, s * 0.56); rrSuspG.add(rg);
    C(rg, 0.035, 0.035, 0.52, M.chrome, 0.08, 0.28, 0, 10); // rear damper
    for (let k = 0; k < 4; k++) C(rg, 0.09, 0.09, 0.04, M.orange, -0.06, 0.12 + k * 0.09, 0, 12);
    rearCoils.push(rg);
  }
  B(rrSuspG, 0.68, 0.64, 0.48, M.pick, 1.32, 0.68, 0.62);

  // ── 5. RACK-AND-PINION STEERING GEAR (rackPinionSteering) ──
  const strG = mkPart("rackPinionSteering", sprungG);
  // Steering wheel & angled column inside cabin down to pinion + rack housing
  const sCol = B(strG, 0.05, 0.72, 0.05, M.dark, -0.82, 0.96, -0.34); sCol.rotation.z = -0.68;
  const sWhl = CX(strG, 0.18, 0.18, 0.04, M.dark, -0.52, 1.18, -0.34, 16); sWhl.rotation.z = Math.PI / 2 - 0.52;
  const rackBar = CZ(strG, 0.045, 0.045, 1.18, M.alu, -1.16, 0.52, 0, 12); // steering rack housing
  B(strG, 0.16, 0.16, 0.16, M.red, -1.16, 0.58, -0.32); // pinion gear housing
  for (const s of [-1, 1]) {
    CZ(strG, 0.025, 0.025, 0.34, M.chrome, -1.24, 0.50, s * 0.62, 10); // tie rods
  }
  B(strG, 0.68, 0.62, 0.88, M.pick, -0.96, 0.92, -0.18);

  // ── 6. DISC BRAKES, CALIPERS & WHEELS (discBrakes) ──
  const brkG = mkPart("discBrakes");
  const wheels = [], frontHubs = [];
  const mkWheel = (wx, wz, isFront) => {
    const hub = new THREE.Group(); hub.position.set(wx, 0.42, wz); brkG.add(hub);
    const wg = new THREE.Group(); hub.add(wg);
    CZ(wg, 0.42, 0.42, 0.24, M.tire, 0, 0, 0, 20);
    CZ(wg, 0.25, 0.25, 0.25, M.alu, 0, 0, 0, 14);
    for (let i = 0; i < 5; i++) {
      const sp = B(wg, 0.40, 0.05, 0.26, M.chrome, 0, 0, 0);
      sp.rotation.z = (i * Math.PI) / 5;
    }
    // Ventilated brake rotor & bright red caliper visible behind spokes
    CZ(hub, 0.22, 0.22, 0.06, M.chrome, 0, 0, wz > 0 ? -0.06 : 0.06, 16);
    B(hub, 0.12, 0.18, 0.12, M.red, -0.16, 0.08, wz > 0 ? -0.04 : 0.04);
    wheels.push(wg);
    if (isFront) frontHubs.push(hub);
  };
  for (const s of [-1, 1]) {
    mkWheel(-1.42, s * 0.84, true);
    mkWheel(1.36, s * 0.84, false);
  }
  B(brkG, 0.92, 0.88, 0.36, M.pick, -1.42, 0.42, 0.88);
  B(brkG, 0.92, 0.88, 0.36, M.pick, 1.36, 0.42, 0.88);

  // ── 7. 12V BATTERY, ALTERNATOR & AUX POWER BOX (auxPowerSystem) ──
  const pwrG = mkPart("auxPowerSystem", sprungG);
  // Belt-driven alternator on front-right of engine + 12V starter battery
  const altPulley = CZ(pwrG, 0.12, 0.12, 0.16, M.chrome, -1.44, 0.96, 0.56, 14);
  B(pwrG, 0.30, 0.24, 0.22, M.dark, -1.82, 0.88, 0.52); // 12V battery
  B(pwrG, 0.06, 0.04, 0.06, M.red, -1.74, 1.02, 0.56); // + terminal
  // Auxiliary power distribution & inverter box in rear cargo bay (+Z visible)
  B(pwrG, 0.48, 0.32, 0.42, M.steel, 1.56, 0.72, 0.34);
  const auxLED = B(pwrG, 0.16, 0.08, 0.06, M.green, 1.56, 0.78, 0.56);
  // Power conduit running from battery to rear aux box
  CX(pwrG, 0.025, 0.025, 3.32, M.red, -0.14, 0.56, 0.56, 8);
  B(pwrG, 0.68, 0.56, 0.56, M.pick, 1.56, 0.74, 0.42);
  B(pwrG, 0.68, 0.48, 0.48, M.pick, -1.66, 0.92, 0.56);

  // ── 8. ROOF RACK & AMBER ROTATING/LED BEACON BAR (roofBeaconBar) ──
  const bcnG = mkPart("roofBeaconBar", sprungG);
  // Aluminum roof rails & crossbars
  for (const s of [-1, 1]) B(bcnG, 2.05, 0.06, 0.06, M.alu, 0.66, 1.88, s * 0.64);
  for (const rx of [-0.08, 1.36]) B(bcnG, 0.08, 0.05, 1.32, M.steel, rx, 1.90, 0);
  // Wide civilian amber LED & rotating beacon light bar on front crossbar
  B(bcnG, 0.34, 0.08, 1.24, M.dark, 0.14, 1.96, 0);
  B(bcnG, 0.30, 0.16, 1.18, M.amberGl, 0.14, 2.08, 0);
  const rotL = B(bcnG, 0.12, 0.12, 0.12, M.amber, 0.14, 2.08, -0.36);
  const rotR = B(bcnG, 0.12, 0.12, 0.12, M.amber, 0.14, 2.08, 0.36);
  const ledMid = B(bcnG, 0.16, 0.10, 0.32, M.white, 0.14, 2.08, 0);
  B(bcnG, 0.52, 0.36, 1.36, M.pick, 0.14, 2.04, 0);

  // ── 9. PA AMPLIFIER & HORN LOUDSPEAKER (paHornSpeaker) ──
  const paG = mkPart("paHornSpeaker", sprungG);
  B(paG, 0.28, 0.16, 0.26, M.dark, -0.26, 0.94, 0.14); // cabin PA amplifier
  // Directional bullhorn loudspeaker mounted forward of roof light bar
  const horn = CX(paG, 0.16, 0.06, 0.32, M.alu, -0.18, 2.02, 0.0, 16);
  horn.rotation.z = -Math.PI / 2;
  // Animated concentric PA acoustic sound waves
  const paWaves = [];
  for (let i = 0; i < 3; i++) {
    const wg = new THREE.Mesh(new THREE.TorusGeometry(0.18 + i * 0.14, 0.022, 8, 24), M.wave);
    wg.position.set(-0.46 - i * 0.24, 2.02, 0);
    wg.rotation.y = Math.PI / 2;
    paG.add(wg);
    paWaves.push(wg);
  }
  B(paG, 0.56, 0.38, 0.48, M.pick, -0.20, 2.02, 0);

  // ── 10. ROOF / A-PILLAR SWIVEL SPOTLIGHT (patrolSpotlight) ──
  const sptG = mkPart("patrolSpotlight", sprungG);
  const spotHead = new THREE.Group(); spotHead.position.set(-0.56, 1.88, 0.58); sptG.add(spotHead);
  C(spotHead, 0.05, 0.06, 0.18, M.dark, 0, 0.06, 0, 12); // swivel post
  CZ(spotHead, 0.13, 0.10, 0.22, M.dark, 0, 0.18, 0.06, 16); // spotlight housing
  CZ(spotHead, 0.11, 0.11, 0.04, M.amberGl, 0, 0.18, 0.17, 16); // lens
  const spotCone = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.20, 20, 1, true), M.beam);
  spotCone.position.set(0, 0.06, 1.24);
  spotCone.rotation.x = -Math.PI / 2 + 0.14;
  spotHead.add(spotCone);
  B(sptG, 0.42, 0.42, 0.46, M.pick, -0.56, 2.02, 0.62);

  // ── 11. TWO-WAY RADIO TRANSCEIVER & ROOF WHIP ANTENNA (twoWayRadio) ──
  const radG = mkPart("twoWayRadio", sprungG);
  B(radG, 0.26, 0.14, 0.30, M.dark, -0.44, 1.06, 0.18); // dashboard transceiver
  const txLED = B(radG, 0.08, 0.06, 0.10, M.teal, -0.44, 1.12, 0.32);
  // Roof-mounted VHF/UHF whip antenna on rear roof + RF emission arcs
  C(radG, 0.06, 0.08, 0.10, M.dark, 1.44, 1.88, -0.26, 12);
  C(radG, 0.015, 0.022, 0.96, M.chrome, 1.44, 2.38, -0.26, 8);
  const rfWaves = [];
  for (let i = 0; i < 3; i++) {
    const rw = new THREE.Mesh(new THREE.TorusGeometry(0.16 + i * 0.15, 0.018, 8, 24), M.rfWave);
    rw.position.set(1.44, 2.74, -0.26);
    rw.rotation.x = Math.PI / 2;
    radG.add(rw);
    rfWaves.push(rw);
  }
  B(radG, 0.44, 1.10, 0.44, M.pick, 1.44, 2.36, -0.26);

  // ── 12. REFLECTIVE 「守望相助」 DOOR DECALS & CHEVRONS (watchDecals) ──
  const decG = mkPart("watchDecals", sprungG);
  // High-visibility 「守望相助」 reflective door panel on curbside (+Z) & streetside (-Z)
  B(decG, 1.54, 0.48, 0.05, decalMat, 0.22, 0.86, 0.84);
  B(decG, 1.54, 0.48, 0.05, decalMat, 0.22, 0.86, -0.85);
  // Sky-blue & amber reflective side stripes + rear safety chevrons
  for (const s of [-1, 1]) {
    B(decG, 0.92, 0.12, 0.06, M.sky, 1.52, 0.88, s * 0.84);
    B(decG, 0.92, 0.10, 0.06, M.amber, 1.52, 0.76, s * 0.84);
  }
  B(decG, 0.05, 0.22, 1.44, M.amber, 2.15, 0.84, 0);
  B(decG, 0.06, 0.10, 1.44, M.sky, 2.16, 0.84, 0);
  B(decG, 1.66, 0.58, 0.22, M.pick, 0.22, 0.86, 0.86);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Non-clipping 3D step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · START ENGINE & AUX POWER ON", "#16a34a", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "2 · PATROL DRIVE — DRIVETRAIN & SUSPENSION", "#0284c7", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "3 · AMBER BEACON LIGHT BAR FLASHING", "#d97706", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "4 · PA LOUDSPEAKER ANNOUNCEMENT", "#ea580c", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "5 · STOP & SWEEP ALLEY SPOTLIGHT", "#7c3aed", 0.0, 0.68, 0, 0.24),
    mkLabel40(lbL, "6 · TWO-WAY RADIO REPORT & RETURN", "#0d9488", 0.0, 0.68, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeCommunityPatrolCarHud();

  const CAMS = [
    [[0.00, 0.14, 0], 0.62, [-0.34, 0.28, 1.0]],
    [[0.02, 0.14, 0], 0.64, [0.10, 0.26, 1.0]],
    [[0.02, 0.16, 0], 0.64, [-0.18, 0.30, 1.0]],
    [[-0.04, 0.16, 0], 0.64, [-0.38, 0.28, 1.0]],
    [[-0.02, 0.16, 0], 0.66, [-0.24, 0.30, 1.0]],
    [[0.06, 0.18, 0], 0.66, [0.32, 0.30, 1.0]],
  ];
  const MCAMS = [
    [[0.00, 0.20, 0], 0.54, [-0.32, 0.30, 1.0]],
    [[0.02, 0.20, 0], 0.56, [0.10, 0.28, 1.0]],
    [[0.02, 0.22, 0], 0.56, [-0.16, 0.32, 1.0]],
    [[-0.04, 0.22, 0], 0.56, [-0.36, 0.30, 1.0]],
    [[-0.02, 0.22, 0], 0.58, [-0.22, 0.32, 1.0]],
    [[0.06, 0.24, 0], 0.58, [0.30, 0.32, 1.0]],
  ];

  return {
    K, deskLift: 0.14, deskZoom: 1.54, mobZoom: 1.24, stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.10 : 1.96),
    closeup: "transverseDrivetrain", closeDir: [-0.36, 0.26, 0.96], steps: PATROL_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      monocoqueBody:        [0, 0.42, -0.45],
      transverseDrivetrain: [-1.15, 0.15, 0.25],
      macPhersonFront:      [-0.85, -0.25, 0.85],
      torsionBeamRear:      [0.85, -0.35, 0.55],
      rackPinionSteering:   [-0.55, 0.10, -0.85],
      discBrakes:           [0, -0.32, 1.05],
      auxPowerSystem:       [0.65, 0.18, 0.95],
      roofBeaconBar:        [0.10, 1.08, 0],
      paHornSpeaker:        [-0.45, 0.96, 0],
      patrolSpotlight:      [-0.65, 0.88, 0.85],
      twoWayRadio:          [0.85, 0.92, -0.55],
      watchDecals:          [0.25, 0.10, 1.18],
    },
    animate(t) {
      const s = patrolState(t);

      // Step 1: Engine & alternator spin, aux power box LED glow
      altPulley.rotation.z = -t * (1 + s.engRpm * 16);
      M.green.emissiveIntensity = s.auxOn > 0.5 ? (0.7 + 0.3 * Math.sin(t * 6)) : 0.05;

      // Step 2: Driving wheels, CV shaft spin, steering & suspension bounce
      if (s.speed > 0.5) {
        const shift = ((t * (s.speed * 0.14)) % 1.15);
        stripes.forEach((stMesh, idx) => {
          const base = (Math.floor(idx / 2) - 3) * 1.15;
          stMesh.position.x = base + shift;
        });
        for (const w of wheels) w.rotation.z = t * (s.speed * 0.22);
        cvShaft.rotation.z = t * (s.speed * 0.22);
      }
      sprungG.position.y = s.suspBounce * 0.06;
      for (const fs of frontStruts) fs.scale.y = 1 + s.suspBounce * 0.08;
      for (const rc of rearCoils) rc.scale.y = 1 - s.suspBounce * 0.07;
      for (const fh of frontHubs) fh.rotation.y = s.steerAng;
      rackBar.position.z = s.steerAng * 0.18;

      // Step 3: Amber rotating/LED beacon bar
      if (s.beaconOn > 0.1) {
        rotL.rotation.y = t * 14;
        rotR.rotation.y = -t * 14;
        const flash = Math.sin(t * 18) > 0 ? 1.25 : 0.35;
        M.amber.emissiveIntensity = flash * s.beaconOn;
        M.amberGl.emissiveIntensity = (0.35 + 0.65 * Math.abs(Math.sin(t * 10))) * s.beaconOn;
        ledMid.visible = Math.sin(t * 22) > 0;
      } else {
        M.amber.emissiveIntensity = 0.08;
        M.amberGl.emissiveIntensity = 0.12;
        ledMid.visible = true;
      }

      // Step 4: PA visual acoustic sound waves
      paWaves.forEach((wg, i) => {
        wg.visible = s.paOn > 0.05;
        if (wg.visible) {
          const ph = ((t * 2.4 + i * 0.33) % 1);
          wg.position.x = -0.38 - ph * 1.05;
          wg.scale.setScalar(0.5 + ph * 1.4);
          wg.material.opacity = (1 - ph) * 0.75 * s.paOn;
        }
      });

      // Step 5: Spotlight sweep over dark alley
      spotHead.rotation.y = s.spotPan;
      spotCone.visible = s.spotOn > 0.05;
      if (spotCone.visible) M.beam.opacity = 0.30 * s.spotOn;

      // Step 6: Two-way radio TX waves
      M.teal.emissiveIntensity = s.radioTx > 0.1 ? (0.8 + 0.4 * Math.sin(t * 18)) : 0.0;
      rfWaves.forEach((rw, i) => {
        rw.visible = s.radioTx > 0.05;
        if (rw.visible) {
          const ph = ((t * 2.2 + i * 0.33) % 1);
          rw.scale.setScalar(0.4 + ph * 1.9);
          rw.position.y = 2.66 + ph * 0.25;
          rw.material.opacity = (1 - ph) * 0.78 * s.radioTx;
        }
      });

      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);
      hud.draw(t);
    }
  };
}


// ═══ v112: UNMARKED POLICE INTERCEPTOR SEDAN (便衣巡邏車) ═══
export function buildUnmarkedPoliceCar() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.118;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.02, -0.02, 0);
  root.add(rig);

  // Canvas texture for MDT plate-check laptop display
  const mkMdtTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 96;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, 128, 96);
    ctx.fillStyle = "#10b981"; ctx.fillRect(8, 8, 112, 16);
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 11px monospace"; ctx.fillText("MDT PLATE CHK", 14, 20);
    ctx.fillStyle = "#38bdf8"; ctx.font = "bold 15px monospace"; ctx.fillText("ABC-8921", 16, 46);
    ctx.fillStyle = "#facc15"; ctx.font = "bold 10px monospace"; ctx.fillText("STATUS: VALID", 16, 68);
    ctx.fillStyle = "#22c55e"; ctx.fillRect(16, 76, 86, 8);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const mdtScreenMat = new THREE.MeshStandardMaterial({ map: mkMdtTex(), roughness: 0.25, metalness: 0.1, emissive: 0x0ea5e9, emissiveIntensity: 0.25 });

  const M = {
    body:    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.24, metalness: 0.52 }),
    bodyCut: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.20, metalness: 0.45, transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
    trim:    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.40 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.40, metalness: 0.72 }),
    alu:     new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.84 }),
    chrome:  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.92 }),
    tire:    new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.88, metalness: 0.08 }),
    rotor:   new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.30, metalness: 0.85, emissive: 0xea580c, emissiveIntensity: 0.0 }),
    caliper: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.45 }),
    spring:  new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.30, metalness: 0.35 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.10, metalness: 0.25, transparent: true, opacity: 0.46 }),
    poly:    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.15, metalness: 0.10, transparent: true, opacity: 0.38, side: THREE.DoubleSide }),
    ledR:    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2, metalness: 0.2, emissive: 0xdc2626, emissiveIntensity: 0.0 }),
    ledB:    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.2, metalness: 0.2, emissive: 0x2563eb, emissiveIntensity: 0.0 }),
    wave:    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.65, side: THREE.DoubleSide }),
    camCone: new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
    road:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.04 }),
    stripe:  new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.70, metalness: 0.05 }),
    pick:    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  const B = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const C = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };
  const CZ = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.x = Math.PI / 2; return o; };
  const CX = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.z = Math.PI / 2; return o; };

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };

  // Road apron with scrolling highway stripes
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 8.6, 0.08, 3.60, M.road, 0, -0.04, 0);
  const stripes = [];
  for (let i = -3; i <= 3; i++) {
    stripes.push(B(roadG, 0.62, 0.015, 0.07, M.stripe, i * 1.22, 0.01, 1.48));
    stripes.push(B(roadG, 0.62, 0.015, 0.07, M.stripe, i * 1.22, 0.01, -1.48));
  }

  // Pitch/squat sprung body group for realistic pursuit acceleration & braking dive
  const sprungG = new THREE.Group(); rig.add(sprungG);

  // ── 1. DARK MONOCOQUE SEDAN BODY SHELL (sedanBody) ──
  const bodyG = mkPart("sedanBody", sprungG);
  // Floor pan + rocker sills + 3-box sleek dark sedan profile (long hood, lower roofline, distinct trunk)
  B(bodyG, 4.10, 0.09, 1.56, M.steel, 0.05, 0.36, 0);
  for (const s of [-1, 1]) B(bodyG, 4.30, 0.14, 0.10, M.body, 0.05, 0.38, s * 0.80);
  B(bodyG, 4.46, 0.56, 0.06, M.body, 0.02, 0.74, -0.82); // opaque streetside (-Z)
  B(bodyG, 1.38, 0.52, 0.04, M.bodyCut, -1.52, 0.74, 0.82); // cutaway front fender (+Z)
  B(bodyG, 1.42, 0.06, 1.62, M.bodyCut, -1.50, 1.02, 0); // cutaway long hood
  B(bodyG, 1.05, 0.56, 1.64, M.body, 1.76, 0.76, 0); // distinct 3-box rear trunk deck
  B(bodyG, 0.16, 0.24, 1.68, M.trim, -2.30, 0.44, 0); // front bumper fascia
  B(bodyG, 0.16, 0.24, 1.68, M.trim, 2.34, 0.44, 0); // rear bumper
  B(bodyG, 1.66, 0.07, 1.46, M.body, 0.18, 1.54, 0); // sleek lower sedan roof
  // Sloped A, B, C pillars
  for (const s of [-1, 1]) {
    const aP = B(bodyG, 0.08, 0.72, 0.08, M.body, -0.78, 1.28, s * 0.74); aP.rotation.z = -0.56;
    B(bodyG, 0.09, 0.56, 0.08, M.body, 0.18, 1.28, s * 0.74); // B-pillar
    const cP = B(bodyG, 0.11, 0.68, 0.08, M.body, 1.14, 1.28, s * 0.74); cP.rotation.z = 0.58;
  }
  const ws = B(bodyG, 0.05, 0.72, 1.38, M.glass, -0.78, 1.28, 0); ws.rotation.z = -0.56;
  const rw = B(bodyG, 0.05, 0.68, 1.38, M.glass, 1.14, 1.28, 0); rw.rotation.z = 0.58;
  B(bodyG, 1.74, 0.36, 1.56, M.pick, 0.18, 1.48, 0);
  B(bodyG, 1.12, 0.62, 1.68, M.pick, 1.76, 0.76, 0);

  // ── 2. LONGITUDINAL ENGINE, GEARBOX & HIGH-OUTPUT ALTERNATOR (longitudinalEngine) ──
  const engG = mkPart("longitudinalEngine", sprungG);
  // Lengthwise V6/V8 block along centerline (contrasts directly with v111 transverse FWD!)
  B(engG, 0.92, 0.48, 0.56, M.alu, -1.52, 0.72, 0);
  for (const s of [-1, 1]) {
    const bank = B(engG, 0.86, 0.18, 0.22, M.trim, -1.52, 0.96, s * 0.22);
    bank.rotation.x = s * 0.35;
  }
  const altPulley = CX(engG, 0.11, 0.11, 0.14, M.chrome, -2.02, 0.84, 0.26, 14); // high-output police alternator
  B(engG, 0.08, 0.44, 0.98, M.trim, -2.14, 0.72, 0); // heavy-duty cooling radiator
  CX(engG, 0.20, 0.14, 0.68, M.steel, -0.74, 0.56, 0, 14); // bolted longitudinal automatic transmission
  B(engG, 1.46, 0.64, 0.76, M.pick, -1.36, 0.76, 0);

  // ── 3. CENTRAL PROPSHAFT, REAR DIFFERENTIAL & HALF-SHAFTS (rwdPropshaftDiff) ──
  const rwdG = mkPart("rwdPropshaftDiff");
  const propShaft = CX(rwdG, 0.055, 0.055, 1.88, M.chrome, 0.48, 0.44, 0, 14); // central longitudinal propshaft
  B(rwdG, 0.28, 0.28, 0.32, M.steel, 1.46, 0.42, 0); // cast-iron rear differential
  const rearHalf = CZ(rwdG, 0.042, 0.042, 1.48, M.alu, 1.46, 0.40, 0, 12); // left & right rear half-shafts
  for (const sz of [-0.46, 0.46]) CZ(rwdG, 0.075, 0.06, 0.14, M.trim, 1.46, 0.40, sz, 12);
  B(rwdG, 1.98, 0.38, 0.46, M.pick, 0.65, 0.44, 0);

  // ── 4. INDEPENDENT FRONT & REAR SUSPENSION (indepSuspension) ──
  const suspG = mkPart("indepSuspension");
  const coilList = [];
  for (const wx of [-1.48, 1.46]) {
    for (const s of [-1, 1]) {
      const sg = new THREE.Group(); sg.position.set(wx, 0.42, s * 0.64); suspG.add(sg);
      C(sg, 0.036, 0.036, 0.54, M.chrome, 0, 0.28, 0, 10);
      for (let k = 0; k < 5; k++) C(sg, 0.09, 0.09, 0.04, M.spring, 0, 0.12 + k * 0.08, 0, 12);
      B(sg, 0.28, 0.05, 0.44, M.steel, 0, -0.05, -s * 0.22); // forged control arm
      B(sg, 0.22, 0.05, 0.36, M.steel, 0, 0.32, -s * 0.18); // upper wishbone / link
      coilList.push(sg);
    }
  }
  B(suspG, 0.52, 0.68, 0.42, M.pick, -1.48, 0.68, 0.66);
  B(suspG, 0.52, 0.68, 0.42, M.pick, 1.46, 0.68, 0.66);

  // ── 5. HEAVY-DUTY BRAKES & PURSUIT WHEELS (heavyDutyBrakes) ──
  const brkG = mkPart("heavyDutyBrakes");
  const wheels = [];
  const mkWheel = (wx, wz) => {
    const hub = new THREE.Group(); hub.position.set(wx, 0.40, wz); brkG.add(hub);
    const wg = new THREE.Group(); hub.add(wg);
    CZ(wg, 0.40, 0.40, 0.25, M.tire, 0, 0, 0, 20);
    CZ(wg, 0.24, 0.24, 0.26, M.trim, 0, 0, 0, 16); // black steel pursuit rim
    CZ(wg, 0.11, 0.11, 0.28, M.chrome, 0, 0, 0, 14); // chrome interceptor center cap
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      CZ(wg, 0.032, 0.032, 0.27, M.alu, Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0, 8);
    }
    // Oversized vented brake rotor (glows hot orange under pursuit braking) + 4-piston caliper
    CZ(hub, 0.22, 0.22, 0.07, M.rotor, 0, 0, wz > 0 ? -0.05 : 0.05, 18);
    B(hub, 0.14, 0.20, 0.12, M.caliper, -0.15, 0.08, wz > 0 ? -0.04 : 0.04);
    wheels.push(wg);
  };
  for (const s of [-1, 1]) {
    mkWheel(-1.48, s * 0.84);
    mkWheel(1.46, s * 0.84);
  }
  B(brkG, 0.88, 0.84, 0.36, M.pick, -1.48, 0.40, 0.88);
  B(brkG, 0.88, 0.84, 0.36, M.pick, 1.46, 0.40, 0.88);

  // ── 6. CONCEALED GRILLE, VISOR, MIRROR & REAR-DECK LED STROBES (hiddenGrilleLeds) ──
  const ledG = mkPart("hiddenGrilleLeds", sprungG);
  // Behind-grille LED heads
  B(ledG, 0.08, 0.10, 0.26, M.ledR, -2.26, 0.72, -0.34);
  B(ledG, 0.08, 0.10, 0.26, M.ledB, -2.26, 0.72, 0.34);
  // Interior upper windshield visor LED bar
  B(ledG, 0.10, 0.08, 0.56, M.ledR, -0.52, 1.46, -0.32);
  B(ledG, 0.10, 0.08, 0.56, M.ledB, -0.52, 1.46, 0.32);
  // Side mirror LED modules
  for (const [s, mat] of [[-1, M.ledR], [1, M.ledB]]) {
    B(ledG, 0.14, 0.10, 0.18, M.body, -0.78, 1.08, s * 0.92);
    B(ledG, 0.16, 0.06, 0.12, mat, -0.80, 1.08, s * 0.95);
  }
  // Rear parcel-shelf deck LEDs
  B(ledG, 0.10, 0.09, 0.42, M.ledR, 1.24, 1.12, -0.34);
  B(ledG, 0.10, 0.09, 0.42, M.ledB, 1.24, 1.12, 0.34);
  B(ledG, 0.36, 0.32, 1.32, M.pick, -2.24, 0.72, 0);
  B(ledG, 0.32, 0.26, 1.28, M.pick, -0.52, 1.46, 0);

  // ── 7. REMOVABLE MAGNETIC ROOF BEACON (KOJAK LIGHT) & COILED CORD (magneticKojakBeacon) ──
  const kojG = mkPart("magneticKojakBeacon", sprungG);
  const kojakUnit = new THREE.Group(); kojakUnit.position.set(-0.08, 1.66, 0.18); kojG.add(kojakUnit);
  C(kojakUnit, 0.16, 0.18, 0.07, M.trim, 0, 0, 0, 16); // magnetic rubber base
  C(kojakUnit, 0.13, 0.15, 0.18, M.ledB, 0, 0.12, 0, 16); // blue translucent dome
  const kojRot = B(kojakUnit, 0.16, 0.10, 0.06, M.ledR, 0, 0.12, 0); // internal rotating reflector
  // Coiled power cord leading from roof beacon down to passenger window frame
  const kojCord = C(kojG, 0.022, 0.022, 0.62, M.trim, -0.06, 1.56, 0.48, 10);
  kojCord.rotation.x = 1.22;
  B(kojG, 0.48, 0.48, 0.56, M.pick, -0.08, 1.72, 0.26);

  // ── 8. SIREN AMPLIFIER & HIDDEN BUMPER SPEAKER (concealedSiren) ──
  const sirG = mkPart("concealedSiren", sprungG);
  B(sirG, 0.26, 0.14, 0.28, M.trim, -0.26, 0.72, 0.0); // console siren controller
  CX(sirG, 0.15, 0.07, 0.26, M.steel, -2.18, 0.46, 0.0, 14); // concealed 100W speaker behind bumper
  const sirWaves = [];
  for (let i = 0; i < 3; i++) {
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.18 + i * 0.15, 0.022, 8, 24), M.wave);
    sw.position.set(-2.46 - i * 0.24, 0.46, 0);
    sw.rotation.y = Math.PI / 2;
    sirG.add(sw);
    sirWaves.push(sw);
  }
  B(sirG, 0.56, 0.40, 0.72, M.pick, -2.22, 0.46, 0.28);
  B(sirG, 0.42, 0.30, 0.52, M.pick, -0.26, 0.72, 0.38);

  // ── 9. MOBILE DATA TERMINAL (MDT) LAPTOP ON CONSOLE MOUNT (mdtConsole) ──
  const mdtG = mkPart("mdtConsole", sprungG);
  C(mdtG, 0.035, 0.045, 0.52, M.steel, -0.18, 0.64, 0.12, 10); // heavy console pedestal
  B(mdtG, 0.32, 0.04, 0.36, M.trim, -0.16, 0.90, 0.16); // ruggedized keyboard base
  const mdtLid = B(mdtG, 0.04, 0.28, 0.36, mdtScreenMat, -0.30, 1.04, 0.16); // glowing MDT screen
  mdtLid.rotation.z = 0.24;
  B(mdtG, 0.46, 0.54, 0.48, M.pick, -0.22, 0.98, 0.16);

  // ── 10. IN-CAR EVIDENCE DASHCAM (inCarDashcam) ──
  const camG = mkPart("inCarDashcam", sprungG);
  B(camG, 0.14, 0.10, 0.22, M.trim, -0.64, 1.38, 0.02); // dual-lens DVR housing
  CX(camG, 0.04, 0.04, 0.08, M.chrome, -0.73, 1.38, 0.02, 12); // lens
  const recLED = B(camG, 0.05, 0.05, 0.05, M.ledR, -0.60, 1.38, 0.14);
  const camCone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.95, 18, 1, true), M.camCone);
  camCone.position.set(-1.74, 1.24, 0.02);
  camCone.rotation.z = -Math.PI / 2 + 0.14;
  camG.add(camCone);
  B(camG, 0.42, 0.34, 0.62, M.pick, -0.66, 1.38, 0.42);

  // ── 11. PRISONER PARTITION CAGE (prisonerPartition) ──
  const parG = mkPart("prisonerPartition", sprungG);
  B(parG, 0.06, 0.52, 1.38, M.steel, 0.32, 0.72, 0); // lower steel bulkhead
  B(parG, 0.04, 0.56, 1.34, M.poly, 0.32, 1.22, 0); // clear polycarbonate upper shield
  for (let z = -0.56; z <= 0.56; z += 0.22) B(parG, 0.06, 0.56, 0.03, M.trim, 0.32, 1.22, z); // steel vertical bars
  B(parG, 0.32, 1.06, 1.44, M.pick, 0.32, 1.00, 0);

  // ── 12. LOW-PROFILE STEALTH ANTENNA & TRUNKED RADIO (lowProfileRadio) ──
  const antG = mkPart("lowProfileRadio", sprungG);
  // Stealth shark-fin antenna on roof + low-profile stubby antenna on trunk lid
  const fin = B(antG, 0.26, 0.14, 0.08, M.trim, 0.88, 1.63, 0); fin.rotation.z = 0.22;
  C(antG, 0.04, 0.05, 0.12, M.trim, 1.92, 1.09, 0.34, 12); // trunk low-profile puck/stub antenna
  B(antG, 0.28, 0.14, 0.34, M.steel, 1.68, 0.72, -0.28); // trunk-mounted radio transceiver
  B(antG, 0.52, 0.42, 0.52, M.pick, 0.88, 1.64, 0);
  B(antG, 0.42, 0.36, 0.42, M.pick, 1.92, 1.12, 0.34);

  // Register meshes for picking
  for (const [id, entry] of Object.entries(K.parts)) {
    entry.obj.traverse((o) => {
      if (o.isMesh) { o.userData.part = id; o.userData.partId = id; entry.meshes.push(o); }
    });
  }

  // Non-clipping 3D step labels
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · CRUISE INCOGNITO — LONGITUDINAL RWD", "#e2e8f0", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "2 · CONCEALED GRILLE & VISOR LED STROBES", "#60a5fa", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "3 · MAGNETIC ROOF BEACON (KOJAK LIGHT)", "#f87171", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "4 · CONCEALED BUMPER SIREN ACTIVATED", "#fb923c", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "5 · PURSUIT ACCEL & HOT DISC BRAKING", "#fca5a5", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "6 · STOP — MDT PLATE CHECK & DASHCAM REC", "#34d399", 0.0, 0.66, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeUnmarkedPoliceCarHud();

  const CAMS = [
    [[0.00, 0.13, 0], 0.64, [-0.28, 0.26, 1.0]],
    [[-0.06, 0.13, 0], 0.62, [-0.46, 0.24, 1.0]],
    [[0.00, 0.15, 0], 0.64, [-0.18, 0.30, 1.0]],
    [[-0.08, 0.13, 0], 0.64, [-0.52, 0.24, 1.0]],
    [[0.02, 0.13, 0], 0.66, [0.18, 0.24, 1.0]],
    [[-0.02, 0.14, 0], 0.62, [-0.22, 0.28, 1.0]],
  ];
  const MCAMS = [
    [[0.00, 0.20, 0], 0.56, [-0.26, 0.28, 1.0]],
    [[-0.06, 0.20, 0], 0.54, [-0.44, 0.26, 1.0]],
    [[0.00, 0.22, 0], 0.56, [-0.16, 0.32, 1.0]],
    [[-0.08, 0.20, 0], 0.56, [-0.48, 0.26, 1.0]],
    [[0.02, 0.20, 0], 0.58, [0.18, 0.26, 1.0]],
    [[-0.02, 0.21, 0], 0.54, [-0.20, 0.30, 1.0]],
  ];

  return {
    K, deskLift: 0.14, deskZoom: 1.56, mobZoom: 1.24, stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.10 : 1.96),
    closeup: "longitudinalEngine", closeDir: [-0.36, 0.26, 0.96], steps: UNMARK_STEPS, hud: hud.el,
    stepCam: (i) => { const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i]; return c && { target: c[0], r: c[1], dir: c[2] }; },
    explode: {
      sedanBody:           [0, 0.44, -0.45],
      longitudinalEngine:  [-1.12, 0.16, 0.25],
      rwdPropshaftDiff:    [0.25, -0.28, 0.15],
      indepSuspension:     [-0.55, -0.24, 0.88],
      heavyDutyBrakes:     [0.55, -0.30, 1.05],
      hiddenGrilleLeds:    [-1.25, 0.22, 0.65],
      magneticKojakBeacon: [-0.10, 1.12, 0.45],
      concealedSiren:      [-1.35, -0.24, 0.35],
      mdtConsole:          [-0.22, 0.68, 0.92],
      inCarDashcam:        [-0.65, 0.88, 0.55],
      prisonerPartition:   [0.36, 0.72, -0.55],
      lowProfileRadio:     [1.15, 0.75, 0.35],
    },
    animate(t) {
      const s = unmarkState(t);

      // Step 1-5: Road motion, wheels, propshaft, half-shafts & high-output alternator spin
      altPulley.rotation.x = t * (8 + s.speed * 0.18);
      if (s.speed > 0.5) {
        const shift = ((t * (s.speed * 0.085)) % 1.22);
        stripes.forEach((stMesh, idx) => {
          const base = (Math.floor(idx / 2) - 3) * 1.22;
          stMesh.position.x = base + shift;
        });
        for (const w of wheels) w.rotation.z = t * (s.speed * 0.16);
        propShaft.rotation.x = t * (s.speed * 0.32);
        rearHalf.rotation.z = t * (s.speed * 0.16);
      }

      // Pursuit acceleration squat & braking nose dive + subtle brake rotor glow
      sprungG.rotation.z = s.pitch;
      M.rotor.emissiveIntensity = s.brakeGlow * 1.15;

      // Step 2+: Concealed red/blue alternating LED strobes
      if (s.hiddenLed > 0.1) {
        const alt = Math.sin(t * 24) > 0;
        M.ledR.emissiveIntensity = (alt ? 1.4 : 0.15) * s.hiddenLed;
        M.ledB.emissiveIntensity = (alt ? 0.15 : 1.4) * s.hiddenLed;
      } else {
        M.ledR.emissiveIntensity = 0;
        M.ledB.emissiveIntensity = 0;
      }

      // Step 3+: Magnetic Kojak roof beacon deploys from cabin onto roof
      kojakUnit.position.set(
        -0.08,
        1.12 + 0.50 * s.kojakOut,
        0.38 - 0.20 * s.kojakOut
      );
      kojCord.visible = s.kojakOut > 0.1;
      if (s.kojakOut > 0.3) kojRot.rotation.y = t * 18;

      // Step 4+: Concealed behind-bumper siren acoustic waves
      sirWaves.forEach((sw, i) => {
        sw.visible = s.sirenOn > 0.05;
        if (sw.visible) {
          const ph = ((t * 2.6 + i * 0.33) % 1);
          sw.position.x = -2.36 - ph * 1.15;
          sw.scale.setScalar(0.5 + ph * 1.4);
          sw.material.opacity = (1 - ph) * 0.78 * s.sirenOn;
        }
      });

      // Step 6: MDT plate check glow & in-car dashcam recording cone
      mdtScreenMat.emissiveIntensity = s.mdtRec > 0.1 ? (0.55 + 0.25 * Math.sin(t * 8)) : 0.12;
      camCone.visible = s.mdtRec > 0.1;
      recLED.visible = s.mdtRec > 0.1 && Math.sin(t * 10) > 0;

      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);
      hud.draw(t);
    }
  };
}

// ═══ v113: MOBILE POLICE STATION VEHICLE — TAIWANESE ROADSIDE OUTPOST (機動派出所警用車) ═══
export function buildMobilePoliceStation() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.098;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.02, -0.05, 0);
  root.add(rig);
const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };



  // Canvas texture for authentic Taiwanese 「警察 POLICE / 機動派出所」 blue-white livery
  const mkLiveryTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 192;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, 512, 192);
    ctx.fillStyle = "#1d4ed8"; ctx.fillRect(0, 114, 512, 44);
    ctx.fillStyle = "#0ea5e9"; ctx.fillRect(0, 106, 512, 8);
    ctx.fillStyle = "#1e3a8a"; ctx.fillRect(0, 158, 512, 34);
    // Gold badge emblem
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.arc(62, 62, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath(); ctx.arc(62, 62, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fde047"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("警", 62, 68);
    // Chinese & English text
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 46px sans-serif"; ctx.textAlign = "left";
    ctx.fillText("警察  機動派出所", 108, 76);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 24px sans-serif";
    ctx.fillText("POLICE · MOBILE STATION", 112, 145);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const liveryTex = mkLiveryTex();

  // Canvas texture for interior dispatch PC screen
  const mkDeskScreenTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 160; cv.height = 96;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, 160, 96);
    ctx.fillStyle = "#1d4ed8"; ctx.fillRect(6, 6, 148, 16);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 10px monospace"; ctx.fillText("CAD DISPATCH · POST 01", 12, 18);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 28, 78, 58);
    ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(46, 56, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#facc15"; ctx.font = "bold 10px monospace"; ctx.fillText("CCTV LIVE", 96, 44);
    ctx.fillStyle = "#4ade80"; ctx.fillRect(96, 52, 52, 8);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(96, 66, 44, 8);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const deskScreenTex = mkDeskScreenTex();

  // Canvas texture for striped blue-white awning canopy
  const mkAwningTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 128;
    const ctx = cv.getContext("2d");
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#1d4ed8" : "#f8fafc";
      ctx.fillRect(i * 16, 0, 16, 128);
    }
    ctx.fillStyle = "#1e3a8a"; ctx.fillRect(0, 112, 256, 16);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const awningTex = mkAwningTex();

  const M = {
    road:   new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.05 }),
    stripe: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }),
    white:  new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.32, metalness: 0.12 }),
    blue:   new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.2 }),
    navy:   new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.42, metalness: 0.25 }),
    steel:  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.72 }),
    alum:   new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 }),
    dark:   new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.45 }),
    tire:   new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.08 }),
    glass:  new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.52 }),
    yellow: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.3 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.7 }),
    wood:   new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55, metalness: 0.08 }),
    livery: new THREE.MeshStandardMaterial({ map: liveryTex, roughness: 0.34, metalness: 0.1 }),
    screen: new THREE.MeshStandardMaterial({ map: deskScreenTex, emissive: 0x0ea5e9, emissiveIntensity: 0.35, roughness: 0.2 }),
    awning: new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.65, metalness: 0.05, side: THREE.DoubleSide }),
    ledR:   new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.25, roughness: 0.2 }),
    ledB:   new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.25, roughness: 0.2 }),
    ledG:   new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.35, roughness: 0.25 }),
    flood:  new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.2, roughness: 0.18 }),
    beam:   new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }),
    scan:   new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }),
    pick:   new THREE.MeshBasicMaterial({ visible: false }),
  };

  const B = (p, w, h, d, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); p.add(o); return o;
  };
  const C = (p, rt, rb, h, seg, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o;
  };

  // Roadside pad (stationary ground)
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 10.6, 0.08, 4.6, M.road, 0, -0.04, 0.2);
  const roadDashes = [];
  for (let i = -4; i <= 4; i++) {
    roadDashes.push(B(roadG, 0.65, 0.015, 0.09, M.stripe, i * 1.18, 0.01, -1.65));
  }

  // Vehicle root (lifts slightly when leveling jacks deploy)
  const veh = new THREE.Group(); rig.add(veh);

  // ── 1. cabLadderFrame (Cab-Chassis & Steel Ladder Frame) ──
  const cabG = mkPart("cabLadderFrame", veh);
  // Twin C-channel ladder frame rails running full length
  B(cabG, 6.2, 0.20, 0.14, M.steel, 0.1, 0.66, -0.44);
  B(cabG, 6.2, 0.20, 0.14, M.steel, 0.1, 0.66,  0.44);
  for (const cx of [-2.4, -1.0, 0.4, 1.8, 2.9]) {
    B(cabG, 0.14, 0.16, 0.88, M.steel, cx, 0.66, 0);
  }
  // Cab-over light-truck cab (front = -X)
  B(cabG, 1.62, 1.38, 1.88, M.white, -2.18, 1.50, 0);
  B(cabG, 1.64, 0.34, 1.90, M.blue,  -2.18, 0.98, 0); // lower blue police band
  B(cabG, 0.06, 0.64, 1.66, M.glass, -3.00, 1.72, 0); // front windshield
  B(cabG, 0.92, 0.56, 0.06, M.glass, -2.32, 1.72,  0.95); // curbside cab window
  B(cabG, 0.92, 0.56, 0.06, M.glass, -2.32, 1.72, -0.95); // driver cab window
  // Front bumper, grille, headlights, mirrors
  B(cabG, 0.24, 0.26, 1.96, M.dark,  -3.06, 0.72, 0);
  B(cabG, 0.08, 0.28, 1.24, M.dark,  -3.01, 1.14, 0);
  B(cabG, 0.08, 0.16, 0.26, M.flood, -3.02, 1.06, -0.72);
  B(cabG, 0.08, 0.16, 0.26, M.flood, -3.02, 1.06,  0.72);
  B(cabG, 0.10, 0.30, 0.12, M.dark,  -2.96, 1.66,  1.06);
  B(cabG, 0.10, 0.30, 0.12, M.dark,  -2.96, 1.66, -1.06);
  // Front & rear axles + rotating wheels (dual rear wheels)
  C(cabG, 0.08, 0.08, 1.94, 10, M.steel, -2.05, 0.44, 0, Math.PI / 2, 0, 0);
  C(cabG, 0.10, 0.10, 1.98, 10, M.steel,  1.58, 0.44, 0, Math.PI / 2, 0, 0);
  const wheels = [];
  const mkWheel = (x, z, dual) => {
    const wg = new THREE.Group(); wg.position.set(x, 0.44, z); cabG.add(wg);
    C(wg, 0.44, 0.44, dual ? 0.36 : 0.24, 18, M.tire, 0, 0, 0, Math.PI / 2, 0, 0);
    C(wg, 0.24, 0.24, dual ? 0.38 : 0.26, 12, M.alum, 0, 0, 0, Math.PI / 2, 0, 0);
    B(wg, 0.30, 0.06, dual ? 0.40 : 0.28, M.dark, 0, 0, 0);
    wheels.push(wg);
  };
  mkWheel(-2.05,  0.92, false);
  mkWheel(-2.05, -0.92, false);
  mkWheel( 1.58,  0.88, true);
  mkWheel( 1.58, -0.88, true);
  B(cabG, 1.80, 1.65, 2.05, M.pick, -2.18, 1.30, 0);

  // ── 2. policeBoxBody (Insulated Police Box Body & 「警察」 Blue-White Livery) ──
  const boxG = mkPart("policeBoxBody", veh);
  // Floor, roof, front bulkhead, rear wall, far (-Z) wall, and partial curbside (+Z) frame
  B(boxG, 4.46, 0.14, 2.08, M.steel,  0.96, 0.82, 0); // floor deck
  B(boxG, 4.46, 0.14, 2.08, M.white,  0.96, 2.74, 0); // roof deck
  B(boxG, 0.12, 1.94, 2.08, M.white, -1.24, 1.78, 0); // front bulkhead
  B(boxG, 0.12, 1.94, 2.08, M.white,  3.16, 1.78, 0); // rear wall
  B(boxG, 4.46, 1.94, 0.12, M.white,  0.96, 1.78, -1.00); // solid -Z wall
  // Curbside (+Z) corner pillars & lower skirt leaving wide service window + cutaway view
  B(boxG, 0.96, 1.94, 0.12, M.white, -0.78, 1.78,  1.00); // front curbside panel
  B(boxG, 0.92, 1.94, 0.12, M.white,  2.72, 1.78,  1.00); // rear curbside panel (next to entry)
  B(boxG, 2.66, 0.62, 0.12, M.white,  0.96, 1.12,  1.00); // lower counter wall
  B(boxG, 2.66, 0.24, 0.12, M.white,  0.96, 2.62,  1.00); // upper header above window
  // Authentic 「警察 機動派出所」 blue-white livery decals on both sides & rear
  B(boxG, 4.20, 1.38, 0.03, M.livery,  0.96, 1.66, -1.07);
  B(boxG, 0.94, 1.32, 0.03, M.livery, -0.78, 1.64,  1.07);
  B(boxG, 2.64, 0.44, 0.03, M.blue,    0.96, 1.06,  1.07);
  B(boxG, 0.03, 1.28, 1.84, M.livery,  3.23, 1.66,  0);
  // Blue-white trim stripe along roof edge
  B(boxG, 4.48, 0.10, 2.12, M.blue,   0.96, 2.69,  0);
  B(boxG, 4.46, 0.30, 2.12, M.pick,   0.96, 2.68,  0);

  // ── 3. serviceCounterWindow (Fold-Out Side Service Counter & Top-Hinged Window) ──
  const winG = mkPart("serviceCounterWindow", veh);
  // Top-hinged gullwing service hatch (pivots around y=2.48, z=1.04)
  const hatchPiv = new THREE.Group(); hatchPiv.position.set(0.96, 2.48, 1.04); winG.add(hatchPiv);
  B(hatchPiv, 2.48, 1.02, 0.08, M.white, 0, -0.51, 0);
  B(hatchPiv, 2.28, 0.64, 0.10, M.glass, 0, -0.44, 0);
  B(hatchPiv, 2.48, 0.18, 0.09, M.blue,  0, -0.92, 0);
  // Twin gas struts connecting hatch to frame
  const strutL = C(winG, 0.025, 0.025, 0.72, 8, M.alum, -0.22, 2.08, 1.12, 0.45, 0, 0);
  const strutR = C(winG, 0.025, 0.025, 0.72, 8, M.alum,  2.14, 2.08, 1.12, 0.45, 0, 0);
  // Fold-out citizen service counter shelf (pivots around y=1.42, z=1.06)
  const shelfPiv = new THREE.Group(); shelfPiv.position.set(0.96, 1.42, 1.06); winG.add(shelfPiv);
  B(shelfPiv, 2.46, 0.08, 0.56, M.alum, 0, 0, 0.28);
  B(shelfPiv, 0.06, 0.36, 0.06, M.steel, -0.98, -0.18, 0.36);
  B(shelfPiv, 0.06, 0.36, 0.06, M.steel,  0.98, -0.18, 0.36);
  B(winG, 1.75, 1.10, 0.65, M.pick, 1.38, 1.92, 1.22);

  // ── 4. retractableAwning (Side Roller Awning & Articulated Support Arms) ──
  const awnG = mkPart("retractableAwning", veh);
  // Aluminum roof-edge cassette housing
  B(awnG, 3.36, 0.18, 0.22, M.alum, 0.96, 2.74, 1.12);
  // Extending canopy fabric + front lead bar + articulated support arms
  const awnCloth = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.04, 1.68), M.awning);
  awnCloth.position.set(0.96, 2.66, 1.18);
  awnG.add(awnCloth);
  const awnLead = B(awnG, 3.30, 0.10, 0.10, M.navy, 0.96, 2.62, 1.22);
  const armL = B(awnG, 0.07, 0.07, 1.66, M.alum, -0.58, 2.60, 1.18);
  const armR = B(awnG, 0.07, 0.07, 1.66, M.alum,  2.50, 2.60, 1.18);
  const legL = B(awnG, 0.07, 2.52, 0.07, M.alum, -0.58, 1.32, 2.78);
  const legR = B(awnG, 0.07, 2.52, 0.07, M.alum,  2.50, 1.32, 2.78);
  B(awnG, 3.44, 0.42, 0.80, M.pick, 0.96, 2.74, 1.38);

  // ── 5. levelingJacks (4 Hydraulic Stabilizer Leveling Jacks) ──
  const jackG = mkPart("levelingJacks", veh);
  const jackPos = [[-0.95, 0.86], [-0.95, -0.86], [2.78, 0.86], [2.78, -0.86]];
  const jackRods = [];
  for (const [jx, jz] of jackPos) {
    // Upper hydraulic barrel bolted to ladder frame
    B(jackG, 0.24, 0.18, 0.28, M.steel, jx, 0.68, jz > 0 ? jz - 0.18 : jz + 0.18);
    C(jackG, 0.09, 0.09, 0.56, 10, M.yellow, jx, 0.54, jz);
    // Extending chrome piston rod + steel footpad
    const rod = new THREE.Group(); rod.position.set(jx, 0.40, jz); jackG.add(rod);
    C(rod, 0.055, 0.055, 0.50, 10, M.alum, 0, -0.14, 0);
    B(rod, 0.34, 0.06, 0.34, M.dark, 0, -0.39, 0);
    B(rod, 0.34, 0.03, 0.10, M.yellow, 0, -0.35, 0);
    jackRods.push(rod);
  }
  B(jackG, 0.60, 0.72, 0.60, M.pick, -0.95, 0.42, 0.94);
  B(jackG, 0.60, 0.72, 0.60, M.pick,  2.78, 0.42, 0.94);

  // ── 6. generatorInverter (Onboard Generator Set + Inverter + Battery Bank) ──
  const genG = mkPart("generatorInverter", veh);
  // Under-floor curbside diesel generator enclosure bolted to frame
  B(genG, 1.18, 0.52, 0.64, M.yellow, 0.12, 0.56, 0.74);
  B(genG, 0.44, 0.32, 0.06, M.dark,  -0.12, 0.56, 1.07); // intake louver grille
  C(genG, 0.04, 0.04, 0.34, 8, M.steel, 0.76, 0.42, 0.82, 0, 0, Math.PI / 2); // exhaust
  // LiFePO4 battery bank + AC inverter unit beside generator
  B(genG, 0.64, 0.44, 0.54, M.dark,   1.12, 0.54, 0.74); // battery bank
  B(genG, 0.52, 0.38, 0.50, M.navy,   1.76, 0.56, 0.74); // pure-sine AC inverter
  const invLed = B(genG, 0.12, 0.08, 0.06, M.ledG, 1.76, 0.64, 1.00);
  // Copper/orange DC bus cable linking generator -> battery -> inverter
  C(genG, 0.03, 0.03, 1.56, 8, M.copper, 0.96, 0.74, 0.88, 0, 0, Math.PI / 2);
  B(genG, 2.25, 0.66, 0.88, M.pick, 0.94, 0.56, 0.84);

  // ── 7. telescopingLightMast (Roof Telescoping Light Mast & LED Floodlights) ──
  const mastG = mkPart("telescopingLightMast", veh);
  // Roof reinforcement baseplate + outer mast cylinder
  B(mastG, 0.56, 0.12, 0.56, M.steel, 1.78, 2.82, -0.18);
  C(mastG, 0.11, 0.13, 0.72, 12, M.alum, 1.78, 3.16, -0.18);
  // Nested telescoping stage 1 & stage 2 + twin LED floodlight head
  const mastS1 = new THREE.Group(); mastS1.position.set(1.78, 3.16, -0.18); mastG.add(mastS1);
  C(mastS1, 0.085, 0.095, 0.92, 12, M.alum, 0, 0.24, 0);
  const mastS2 = new THREE.Group(); mastS2.position.set(0, 0.48, 0); mastS1.add(mastS2);
  C(mastS2, 0.065, 0.075, 0.92, 12, M.alum, 0, 0.24, 0);
  // Floodlight T-bar + dual LED lamp heads + volumetric light cones
  B(mastS2, 0.16, 0.12, 0.86, M.dark, 0, 0.72, 0);
  B(mastS2, 0.24, 0.22, 0.30, M.dark, 0.06, 0.78,  0.34);
  B(mastS2, 0.24, 0.22, 0.30, M.dark, 0.06, 0.78, -0.34);
  const floodL = B(mastS2, 0.06, 0.18, 0.26, M.flood, 0.18, 0.78,  0.34);
  const floodR = B(mastS2, 0.06, 0.18, 0.26, M.flood, 0.18, 0.78, -0.34);
  const beamGeo = new THREE.ConeGeometry(1.15, 2.8, 16, 1, true);
  const beamL = new THREE.Mesh(beamGeo, M.beam);
  beamL.position.set(0.65, -0.35, 0.52); beamL.rotation.set(-0.22, 0, 0.34); mastS2.add(beamL);
  const beamR = new THREE.Mesh(beamGeo, M.beam);
  beamR.position.set(0.65, -0.35, -0.52); beamR.rotation.set(0.22, 0, 0.34); mastS2.add(beamR);
  B(mastG, 0.72, 1.35, 0.88, M.pick, 1.78, 3.42, -0.18);

  // ── 8. roofLightbarPa (Cab Roof Police Light Bar & PA Speaker) ──
  const barG = mkPart("roofLightbarPa", veh);
  // Mounting feet on cab roof
  B(barG, 0.24, 0.14, 0.16, M.dark, -2.06, 2.24, -0.62);
  B(barG, 0.24, 0.14, 0.16, M.dark, -2.06, 2.24,  0.62);
  // Red/Blue LED light bar + center PA siren horn
  const barRed  = B(barG, 0.30, 0.18, 0.58, M.ledR, -2.06, 2.38, -0.48);
  const barBlue = B(barG, 0.30, 0.18, 0.58, M.ledB, -2.06, 2.38,  0.48);
  B(barG, 0.34, 0.22, 0.36, M.alum, -2.06, 2.40, 0); // PA speaker center housing
  B(barG, 0.12, 0.16, 0.26, M.dark, -2.24, 2.40, 0); // PA horn mouth
  B(barG, 0.64, 0.48, 1.72, M.pick, -2.06, 2.38, 0);

  // ── 9. mastCctvCamera (Mast-Mounted PTZ CCTV Camera) ──
  const cctvG = mkPart("mastCctvCamera", veh);
  // Attached to upper mast collar (moves in Y with mastS1+mastS2 in animate)
  const cctvHead = new THREE.Group(); cctvHead.position.set(1.78, 3.62, 0.24); cctvG.add(cctvHead);
  B(cctvHead, 0.14, 0.14, 0.36, M.steel, 0, 0, -0.14); // bracket arm to mast
  const cctvPan = new THREE.Group(); cctvHead.add(cctvPan);
  C(cctvPan, 0.14, 0.14, 0.16, 12, M.white, 0, 0, 0.08);
  B(cctvPan, 0.26, 0.16, 0.20, M.dark, 0.12, -0.02, 0.12); // camera barrel
  C(cctvPan, 0.06, 0.06, 0.08, 10, M.glass, 0.26, -0.02, 0.12, 0, 0, Math.PI / 2);
  const scanCone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.75, 14, 1, true), M.scan);
  scanCone.position.set(1.06, -0.32, 0.12); scanCone.rotation.set(0, 0, 1.24); cctvPan.add(scanCone);
  B(cctvG, 0.66, 0.56, 0.72, M.pick, 1.78, 3.62, 0.36);

  // ── 10. sat4gAntenna (Satellite Dish & 4G/5G Comm Antenna) ──
  const antG = mkPart("sat4gAntenna", veh);
  // Roof comm junction box + compact satellite dome + dual 4G/5G antennas
  B(antG, 0.86, 0.14, 0.62, M.dark, -0.18, 2.86, -0.24);
  const satDish = new THREE.Group(); satDish.position.set(-0.34, 3.04, -0.28); antG.add(satDish);
  C(satDish, 0.36, 0.18, 0.20, 16, M.white, 0, 0.06, 0, 0.35, 0, -0.25);
  C(satDish, 0.04, 0.04, 0.22, 8, M.steel, 0, -0.06, 0);
  // Dual 4G/5G MIMO vertical antennas
  C(antG, 0.028, 0.036, 0.78, 8, M.dark, 0.16, 3.26, -0.44);
  C(antG, 0.028, 0.036, 0.62, 8, M.dark, 0.16, 3.18, -0.06);
  B(antG, 1.15, 0.96, 0.96, M.pick, -0.12, 3.16, -0.24);

  // ── 11. interiorWorkDesk (Interior Work Desk, Computer & Radio) ──
  const deskG = mkPart("interiorWorkDesk", veh);
  // Bolted work desk inside box body visible through open service window & cutaway
  B(deskG, 2.15, 0.08, 0.72, M.wood,  0.92, 1.56, -0.48);
  B(deskG, 0.08, 0.70, 0.66, M.steel, -0.06, 1.20, -0.48);
  B(deskG, 0.08, 0.70, 0.66, M.steel,  1.90, 1.20, -0.48);
  // Dual-monitor dispatch computer + keyboard
  B(deskG, 0.74, 0.44, 0.06, M.dark,   0.64, 1.88, -0.68);
  B(deskG, 0.68, 0.38, 0.07, M.screen, 0.64, 1.88, -0.66);
  B(deskG, 0.10, 0.18, 0.10, M.steel,  0.64, 1.64, -0.68);
  B(deskG, 0.46, 0.04, 0.20, M.dark,   0.64, 1.62, -0.38);
  // Base-station VHF police radio transceiver + handset
  B(deskG, 0.42, 0.22, 0.30, M.dark,   1.48, 1.71, -0.56);
  B(deskG, 0.14, 0.08, 0.04, M.ledG,   1.42, 1.74, -0.40);
  // Officer swivel chair bolted to floor track
  B(deskG, 0.48, 0.08, 0.48, M.navy,   0.86, 1.32,  0.14);
  B(deskG, 0.46, 0.56, 0.08, M.navy,   0.86, 1.62,  0.34);
  C(deskG, 0.05, 0.05, 0.44, 8, M.steel, 0.86, 1.08, 0.14);
  B(deskG, 1.25, 0.95, 0.75, M.pick,  0.02, 1.72,  1.15);

  // ── 12. foldOutEntryStep (Fold-Out Entry Step & Safety Handrail) ──
  const stepG = mkPart("foldOutEntryStep", veh);
  // Hinged curbside rear entry stair assembly
  const stepPiv = new THREE.Group(); stepPiv.position.set(2.58, 0.78, 1.04); stepG.add(stepPiv);
  B(stepPiv, 0.76, 0.07, 0.32, M.alum,  0, -0.18, 0.18); // upper tread
  B(stepPiv, 0.76, 0.07, 0.32, M.alum,  0, -0.44, 0.46); // lower tread
  B(stepPiv, 0.06, 0.54, 0.06, M.steel, -0.34, -0.28, 0.24);
  B(stepPiv, 0.06, 0.54, 0.06, M.steel,  0.34, -0.28, 0.24);
  // Yellow grab handrail bolted to rear curbside frame
  B(stepG, 0.06, 0.86, 0.06, M.yellow, 2.98, 1.38, 1.10);
  B(stepG, 0.06, 0.06, 0.16, M.yellow, 2.98, 1.78, 1.04);
  B(stepG, 0.06, 0.06, 0.16, M.yellow, 2.98, 0.98, 1.04);
  B(stepG, 0.96, 1.15, 0.84, M.pick,   2.64, 0.86, 1.24);

  // High-contrast 3D step labels (bright readable text on dark badge)
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · ARRIVE & DEPLOY LEVELING JACKS", "#38bdf8", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "2 · GENERATOR START & INVERTER AC POWER", "#fbbf24", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "3 · EXTEND AWNING & SERVICE COUNTER", "#60a5fa", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "4 · RAISE TELESCOPING MAST & FLOODLIGHTS", "#fde047", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "5 · MAST CCTV PAN & ROOF LIGHT BAR ON", "#f87171", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "6 · PACK UP, RETRACT & DRIVE OFF", "#4ade80", 0.0, 0.66, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeMobilePoliceStationHud();

  const CAMS = [
    [[0.02, 0.15, 0], 0.72, [-0.28, 0.26, 1.0]],
    [[0.02, 0.14, 0], 0.68, [-0.12, 0.22, 1.0]],
    [[0.04, 0.16, 0], 0.72, [-0.18, 0.26, 1.0]],
    [[0.04, 0.22, 0], 0.78, [-0.22, 0.30, 1.0]],
    [[0.02, 0.21, 0], 0.76, [-0.30, 0.28, 1.0]],
    [[0.02, 0.15, 0], 0.72, [-0.26, 0.26, 1.0]],
  ];
  const MCAMS = [
    [[0.02, 0.22, 0], 0.62, [-0.26, 0.28, 1.0]],
    [[0.02, 0.20, 0], 0.58, [-0.12, 0.24, 1.0]],
    [[0.04, 0.22, 0], 0.62, [-0.18, 0.28, 1.0]],
    [[0.04, 0.28, 0], 0.68, [-0.22, 0.32, 1.0]],
    [[0.02, 0.27, 0], 0.66, [-0.30, 0.30, 1.0]],
    [[0.02, 0.22, 0], 0.62, [-0.26, 0.28, 1.0]],
  ];

  const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

  // Register all meshes under each part for picking, highlighting & screenBounds
  for (const [pid, rec] of Object.entries(K.parts)) {
    rec.obj.traverse((o) => { if (o.isMesh) { o.userData.part = pid; rec.meshes.push(o); } });
  }

  return {
    K, deskLift: 0.14, deskZoom: 1.62, mobZoom: 1.28,
    stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.15 : 2.05),
    closeup: "telescopingLightMast", closeDir: [-0.28, 0.28, 0.96],
    steps: MOBPOL_STEPS, hud: hud.el,
    stepCam: (i) => {
      const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i];
      return c && { target: c[0], r: c[1], dir: c[2] };
    },
    explode: {
      cabLadderFrame:       [-0.85, -0.30, 0.0],
      policeBoxBody:        [ 0.15,  0.48, -0.42],
      serviceCounterWindow: [ 0.10,  0.18,  0.92],
      retractableAwning:    [ 0.10,  0.72,  1.05],
      levelingJacks:        [ 0.00, -0.56,  0.35],
      generatorInverter:    [ 0.05, -0.48,  0.88],
      telescopingLightMast: [ 0.35,  1.10,  0.00],
      roofLightbarPa:       [-0.75,  0.82,  0.00],
      mastCctvCamera:       [ 0.72,  1.08,  0.48],
      sat4gAntenna:         [-0.25,  0.92, -0.45],
      interiorWorkDesk:     [ 0.10,  0.15, -0.78],
      foldOutEntryStep:     [ 0.68, -0.42,  0.85],
    },
    animate(t) {
      const s = mobpolState(t);
      const { st: si, u: lp, jacks, genOn, invAc, awning, mast, flood, cctvOn, barOn, drive } = s;
      wheels.forEach((w) => { w.rotation.z = drive > 0.02 ? t * 4.5 * drive : 0; });
      roadDashes.forEach((d, idx) => {
        if (drive > 0.05) {
          d.position.x = (((t * 2.4 + idx * 1.18) % 10.62) - 5.31);
        }
      });

      veh.position.y = jacks * 0.08 + (genOn > 0.2 ? Math.sin(t * 28) * 0.004 : 0);
      jackRods.forEach((r) => { r.position.y = 0.42 - jacks * 0.38; });
      stepPiv.rotation.x = -(1 - jacks) * 1.38;
      invLed.material.emissiveIntensity = invAc > 0.5 ? 2.2 : (genOn > 0.2 ? 0.9 : 0.15);

      hatchPiv.rotation.x = -awning * 1.48;
      shelfPiv.rotation.x = (1 - awning) * 1.45;
      strutL.visible = awning > 0.08;
      strutR.visible = awning > 0.08;

      awnCloth.scale.z = Math.max(0.06, awning);
      awnCloth.position.z = 1.14 + awning * 0.84;
      awnCloth.position.y = 2.72 - awning * 0.12;
      awnLead.position.z = 1.18 + awning * 1.66;
      awnLead.position.y = 2.68 - awning * 0.22;
      armL.scale.z = Math.max(0.06, awning);
      armR.scale.z = Math.max(0.06, awning);
      armL.position.z = 1.16 + awning * 0.82;
      armR.position.z = 1.16 + awning * 0.82;
      legL.visible = awning > 0.65;
      legR.visible = awning > 0.65;
      legL.position.z = 1.18 + awning * 1.64;
      legR.position.z = 1.18 + awning * 1.64;

      mastS1.position.y = 3.16 + mast * 0.68;
      mastS2.position.y = 0.48 + mast * 0.72;
      floodL.material.emissiveIntensity = flood > 0.2 ? 2.8 : 0.15;
      floodR.material.emissiveIntensity = flood > 0.2 ? 2.8 : 0.15;
      M.beam.opacity = flood * 0.22;

      cctvHead.position.y = 3.62 + mast * 1.40;
      cctvPan.rotation.y = cctvOn ? Math.sin(lp * Math.PI * 3.0) * 0.85 : 0;
      M.scan.opacity = cctvOn * 0.24;

      const flash = Math.floor(t * 9) % 2;
      barRed.material.emissiveIntensity  = barOn > 0.2 ? (flash ? 3.2 : 0.25) : 0.15;
      barBlue.material.emissiveIntensity = barOn > 0.2 ? (flash ? 0.25 : 3.2) : 0.15;

      satDish.rotation.y = invAc > 0.5 ? Math.sin(t * 1.2) * 0.22 : 0;

      fadeLb40(LABELS, si);
      fitLabels40(LABELS, si, 32);
      hud.draw(t);
    },
  };
}

// ═══ v114: LED SIGN POLICE CAR — TAIWANESE MARKED PATROL WITH ROOF LED MATRIX (LED標誌警車) ═══
export function buildLedSignPoliceCar() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.114;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.02, -0.02, 0);
  root.add(rig);

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };

  // Authentic Taiwanese marked police car blue-white livery CanvasTexture
  const mkPoliceDoorTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 160;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = "#1d4ed8"; ctx.fillRect(0, 88, 512, 52);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(0, 80, 512, 8);
    ctx.fillStyle = "#1e3a8a"; ctx.fillRect(0, 140, 512, 20);
    // Gold police crest
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.arc(76, 46, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath(); ctx.arc(76, 46, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fde047"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("警", 76, 52);
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 46px sans-serif"; ctx.textAlign = "left";
    ctx.fillText("警察  POLICE", 120, 62);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 24px sans-serif";
    ctx.fillText("LED 標誌巡邏車 · 110", 122, 122);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const doorTex = mkPoliceDoorTex();

  // Dynamic live-scrolling LED Matrix CanvasTexture (supports scrolling 「前方事故 請減速 · 臨檢」 & animated amber chevrons <<<)
  const ledCv = document.createElement("canvas");
  ledCv.width = 512; ledCv.height = 192;
  const ledCtx = ledCv.getContext("2d");
  const ledTex = new THREE.CanvasTexture(ledCv);
  ledTex.colorSpace = THREE.SRGBColorSpace;

  const paintLedMatrix = (mode, phase) => {
    ledCtx.fillStyle = "#090d16";
    ledCtx.fillRect(0, 0, 512, 192);
    // Subtle LED dot-matrix grid
    ledCtx.fillStyle = "#1e293b";
    for (let x = 8; x < 512; x += 14) {
      for (let y = 8; y < 192; y += 14) {
        ledCtx.fillRect(x, y, 4, 4);
      }
    }
    if (mode === "scroll") {
      // Scrolling Chinese warning banner: 「前方事故 請減速  ●  臨檢」
      ledCtx.fillStyle = "#ef4444";
      ledCtx.fillRect(10, 10, 492, 12);
      ledCtx.fillRect(10, 170, 492, 12);
      ledCtx.font = "bold 78px sans-serif";
      ledCtx.fillStyle = "#fde047";
      const txt = "前方事故 請減速   ★   臨檢   ★   前方事故 請減速";
      const scrollX = 40 - ((phase * 520) % 520);
      ledCtx.fillText(txt, scrollX, 122);
    } else if (mode === "arrow") {
      // Animated flashing directional amber chevrons <<<
      const activeIdx = Math.floor(phase * 6) % 4;
      for (let i = 0; i < 4; i++) {
        const lit = i === activeIdx || i === (activeIdx + 1) % 4;
        ledCtx.strokeStyle = lit ? "#fb923c" : "#431407";
        ledCtx.lineWidth = 18;
        ledCtx.lineCap = "round";
        ledCtx.lineJoin = "round";
        const cx = 96 + i * 104;
        ledCtx.beginPath();
        ledCtx.moveTo(cx + 38, 36);
        ledCtx.lineTo(cx - 28, 96);
        ledCtx.lineTo(cx + 38, 156);
        ledCtx.stroke();
      }
    } else {
      // Standby subtle border
      ledCtx.strokeStyle = "#334155";
      ledCtx.lineWidth = 4;
      ledCtx.strokeRect(12, 12, 488, 168);
      ledCtx.fillStyle = "#475569";
      ledCtx.font = "bold 36px monospace";
      ledCtx.fillText("LED SIGN STANDBY", 86, 108);
    }
    ledTex.needsUpdate = true;
  };
  paintLedMatrix("standby", 0);

  const M = {
    road:   new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.05 }),
    stripe: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }),
    white:  new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.14 }),
    blue:   new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.34, metalness: 0.22 }),
    navy:   new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.40, metalness: 0.28 }),
    steel:  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.75 }),
    alum:   new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.26, metalness: 0.80 }),
    dark:   new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.45 }),
    tire:   new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.08 }),
    glass:  new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.10, metalness: 0.28, transparent: true, opacity: 0.48 }),
    livery: new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.32, metalness: 0.10 }),
    ledMat: new THREE.MeshStandardMaterial({ map: ledTex, emissiveMap: ledTex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.22 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.65 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42, metalness: 0.08 }),
    pcb:    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, metalness: 0.35 }),
    spring: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.55 }),
    rotor:  new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.30, metalness: 0.85 }),
    ledR:   new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.25, roughness: 0.18 }),
    ledB:   new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.25, roughness: 0.18 }),
    ledA:   new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.25, roughness: 0.20 }),
    ledG:   new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.35, roughness: 0.25 }),
    pick:   new THREE.MeshBasicMaterial({ visible: false }),
  };

  const B = (p, w, h, d, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); p.add(o); return o;
  };
  const C = (p, rt, rb, h, seg, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o;
  };

  // Highway road surface
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 9.6, 0.08, 4.0, M.road, 0, -0.04, 0.1);
  const stripes = [];
  for (let i = -3; i <= 3; i++) {
    stripes.push(B(roadG, 0.62, 0.015, 0.09, M.stripe, i * 1.25, 0.01, -1.45));
  }

  // ── 1. markedPoliceBody (Marked Taiwanese Blue-White Police Patrol Body) ──
  const bodyG = mkPart("markedPoliceBody", rig);
  // Floorpan & rocker sills
  B(bodyG, 4.56, 0.14, 1.84, M.dark,  0.04, 0.42, 0);
  // Front hood & fenders (white upper, royal blue lower police band)
  B(bodyG, 1.38, 0.44, 1.84, M.white, -1.56, 0.90, 0);
  B(bodyG, 1.42, 0.30, 1.88, M.blue,  -1.56, 0.56, 0);
  // Rear quarter & cargo/trunk walls (cutaway +Z side so interior controller & aux battery are visible!)
  B(bodyG, 1.32, 0.56, 1.84, M.white,  1.66, 0.92, 0);
  B(bodyG, 1.34, 0.30, 1.88, M.blue,   1.66, 0.56, 0);
  // Solid far (-Z) cabin wall & door with crisp 「警察 POLICE」 livery
  B(bodyG, 2.24, 0.58, 0.10, M.white,  0.04, 0.86, -0.88);
  B(bodyG, 2.24, 0.30, 0.12, M.blue,   0.04, 0.56, -0.88);
  B(bodyG, 2.18, 0.72, 0.03, M.livery, 0.04, 0.78, -0.95);
  // Curbside (+Z) lower door panel with 「警察 POLICE」 livery (cutaway upper window for interior visibility)
  B(bodyG, 1.88, 0.42, 0.10, M.livery, 0.02, 0.64,  0.90);
  B(bodyG, 1.34, 0.56, 0.03, M.livery, 1.66, 0.82,  0.94);
  // Roof panel + A/B/C pillars + sloped windshield + rear glass
  B(bodyG, 2.38, 0.10, 1.72, M.white,  0.18, 1.64, 0);
  B(bodyG, 0.08, 0.64, 0.08, M.navy,  -0.96, 1.34,  0.84);
  B(bodyG, 0.08, 0.64, 0.08, M.navy,  -0.96, 1.34, -0.84);
  B(bodyG, 0.08, 0.64, 0.08, M.navy,   0.16, 1.34, -0.84);
  B(bodyG, 0.08, 0.64, 0.08, M.navy,   1.32, 1.34,  0.84);
  B(bodyG, 0.08, 0.64, 0.08, M.navy,   1.32, 1.34, -0.84);
  const wsh = B(bodyG, 0.06, 0.68, 1.62, M.glass, -1.04, 1.34, 0);
  wsh.rotation.z = -0.34;
  const rgl = B(bodyG, 0.06, 0.56, 1.56, M.glass,  1.56, 1.34, 0);
  rgl.rotation.z = 0.42;
  // Headlights, grille & taillights
  B(bodyG, 0.08, 0.18, 0.30, M.white, -2.26, 0.82,  0.66);
  B(bodyG, 0.08, 0.18, 0.30, M.white, -2.26, 0.82, -0.66);
  B(bodyG, 0.08, 0.22, 0.94, M.dark,  -2.25, 0.80,  0);
  B(bodyG, 0.08, 0.18, 0.34, M.ledR,   2.33, 0.88,  0.66);
  B(bodyG, 0.08, 0.18, 0.34, M.ledR,   2.33, 0.88, -0.66);
  B(bodyG, 2.40, 0.45, 1.78, M.pick,  -1.25, 0.96,  0);

  // ── 2. compactAwdDrivetrain (Compact Transverse FWD/AWD Engine, Transaxle & Wheels) ──
  const drvG = mkPart("compactAwdDrivetrain", rig);
  // Compact transverse turbo engine + transaxle under hood
  B(drvG, 0.72, 0.42, 0.82, M.alum,  -1.54, 0.68, -0.10);
  B(drvG, 0.44, 0.34, 0.46, M.steel, -1.54, 0.62,  0.46); // transaxle
  // Front CV half-shafts + slim AWD rear coupling shaft & rear differential
  C(drvG, 0.04, 0.04, 1.76, 10, M.steel, -1.46, 0.40, 0, Math.PI / 2, 0, 0);
  const awdShaft = C(drvG, 0.042, 0.042, 2.86, 10, M.alum, 0.02, 0.36, 0, 0, 0, Math.PI / 2);
  C(drvG, 0.14, 0.14, 0.28, 12, M.steel,  1.44, 0.40, 0, 0, 0, Math.PI / 2); // compact rear diff
  C(drvG, 0.036, 0.036, 1.72, 10, M.steel, 1.44, 0.40, 0, Math.PI / 2, 0, 0);
  // 4 rotating police alloy wheels
  const wheels = [];
  for (const [wx, wz] of [[-1.46, 0.90], [-1.46, -0.90], [1.44, 0.90], [1.44, -0.90]]) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.40, wz); drvG.add(wg);
    C(wg, 0.40, 0.40, 0.24, 18, M.tire, 0, 0, 0, Math.PI / 2, 0, 0);
    C(wg, 0.23, 0.23, 0.26, 12, M.alum, 0, 0, 0, Math.PI / 2, 0, 0);
    B(wg, 0.30, 0.06, 0.28, M.dark, 0, 0, 0);
    wheels.push(wg);
  }
  B(drvG, 1.20, 0.60, 1.10, M.pick, -1.52, 0.62, 0.35);

  // ── 3. pushBumper (Front Heavy-Duty Steel Push Bumper) ──
  const pushG = mkPart("pushBumper", rig);
  // Twin vertical uprights bolted to front chassis horns + wrap-around bars + rubber pads
  B(pushG, 0.14, 0.66, 0.10, M.dark,  -2.46, 0.72,  0.46);
  B(pushG, 0.14, 0.66, 0.10, M.dark,  -2.46, 0.72, -0.46);
  B(pushG, 0.08, 0.56, 0.06, M.tire,  -2.55, 0.72,  0.46); // rubber push pad
  B(pushG, 0.08, 0.56, 0.06, M.tire,  -2.55, 0.72, -0.46);
  B(pushG, 0.10, 0.08, 1.04, M.steel, -2.44, 0.96,  0);    // upper crossbar
  B(pushG, 0.10, 0.08, 1.04, M.steel, -2.44, 0.52,  0);    // lower crossbar
  B(pushG, 0.34, 0.10, 0.08, M.steel, -2.30, 0.54,  0.46); // frame horn mount
  B(pushG, 0.34, 0.10, 0.08, M.steel, -2.30, 0.54, -0.46);
  B(pushG, 0.52, 0.78, 1.25, M.pick,  -2.48, 0.74,  0.12);

  // ── 4. roofRackActuator (Roof Rack Base & Twin Electric Lift Actuators) ──
  const actG = mkPart("roofRackActuator", rig);
  // Longitudinal aluminum roof rails + cross baseplate
  B(actG, 2.08, 0.08, 0.10, M.alum,  0.22, 1.72,  0.74);
  B(actG, 2.08, 0.08, 0.10, M.alum,  0.22, 1.72, -0.74);
  B(actG, 1.48, 0.06, 1.46, M.steel, 0.52, 1.74,  0);
  // Rear hinge pivot brackets for LED panel
  B(actG, 0.14, 0.18, 0.12, M.dark,  1.16, 1.82,  0.60);
  B(actG, 0.14, 0.18, 0.12, M.dark,  1.16, 1.82, -0.60);
  // Twin electric linear actuators (housing + extending chrome rod)
  const actPivL = new THREE.Group(); actPivL.position.set(0.14, 1.78,  0.54); actG.add(actPivL);
  const actPivR = new THREE.Group(); actPivR.position.set(0.14, 1.78, -0.54); actG.add(actPivR);
  C(actPivL, 0.055, 0.055, 0.56, 10, M.dark, 0.28, 0, 0, 0, 0, Math.PI / 2);
  C(actPivR, 0.055, 0.055, 0.56, 10, M.dark, 0.28, 0, 0, 0, 0, Math.PI / 2);
  const actRodL = C(actPivL, 0.032, 0.032, 0.62, 10, M.alum, 0.56, 0, 0, 0, 0, Math.PI / 2);
  const actRodR = C(actPivR, 0.032, 0.032, 0.62, 10, M.alum, 0.56, 0, 0, 0, 0, Math.PI / 2);
  B(actG, 1.50, 0.36, 1.58, M.pick, 0.52, 1.82, 0.10);

  // ── 5. ledMatrixPanel (Raisable Roof LED Matrix Message Sign Panel) ──
  const ledG = mkPart("ledMatrixPanel", rig);
  // Pivots at rear roof hinge (x=1.16, y=1.88) from flat (lying forward) to 90° upright!
  const signPiv = new THREE.Group(); signPiv.position.set(1.16, 1.88, 0); ledG.add(signPiv);
  // Extruded aluminum outer frame (when upright: faces +X / rear oncoming traffic & visible from 3/4 view!)
  // Built in local coordinates where Y goes upward when rotation.z = 0 (upright), and rotation.z = +Math.PI/2 lays it flat forward!
  B(signPiv, 0.12, 0.92, 1.56, M.alum,  0, 0.48, 0);     // aluminum outer housing
  B(signPiv, 0.04, 0.80, 1.44, M.ledMat, 0.06, 0.48, 0); // rear-facing LED matrix face (+X)
  B(signPiv, 0.04, 0.80, 1.44, M.ledMat,-0.06, 0.48, 0); // dual-visible front LED face so 3/4 camera always reads 「前方事故 請減速」!
  // Rear controller / driver PCB enclosure mounted on lower frame edge
  B(signPiv, 0.16, 0.22, 0.46, M.dark, -0.04, 0.14, 0);
  B(signPiv, 0.04, 0.16, 0.38, M.pcb,  -0.12, 0.14, 0);
  B(signPiv, 0.38, 1.02, 1.66, M.pick,  0, 0.48, 0);

  // ── 6. cabinSignController (Cabin Sign Controller & Roof Grommet Wiring Harness) ──
  const ctrlG = mkPart("cabinSignController", rig);
  // Dashboard/console keypad controller
  B(ctrlG, 0.34, 0.20, 0.36, M.dark,  -0.46, 0.98, 0.18);
  B(ctrlG, 0.05, 0.12, 0.24, M.ledG,  -0.29, 1.00, 0.18); // backlit LCD status
  // Braided orange/black wiring harness routed up B-pillar through sealed rubber roof grommet
  C(ctrlG, 0.028, 0.028, 0.72, 8, M.copper, -0.18, 1.32, 0.38);
  C(ctrlG, 0.075, 0.085, 0.08, 12, M.tire,  -0.18, 1.68, 0.38); // sealed rubber roof grommet
  C(ctrlG, 0.026, 0.026, 0.82, 8, M.copper,  0.22, 1.72, 0.38, 0, 0, Math.PI / 2);
  B(ctrlG, 0.76, 0.76, 0.70, M.pick,  -0.30, 1.18, 0.48);

  // ── 7. auxBatteryIsolator (Dedicated Auxiliary Battery, Isolator & DC-DC Charger) ──
  const auxG = mkPart("auxBatteryIsolator", rig);
  // Mounted in rear cargo bay (visible through +Z cutaway)
  B(auxG, 0.52, 0.34, 0.40, M.dark,   1.12, 0.68, 0.34); // auxiliary LiFePO4/AGM battery
  B(auxG, 0.22, 0.16, 0.24, M.steel,  0.72, 0.62, 0.44); // smart battery isolator relay
  B(auxG, 0.34, 0.18, 0.28, M.navy,   1.12, 0.64, -0.18); // 40A DC-DC charger
  const auxLed = B(auxG, 0.08, 0.08, 0.06, M.ledG, 1.12, 0.76, 0.55);
  C(auxG, 0.025, 0.025, 0.56, 8, M.copper, 0.92, 0.76, 0.38, 0, 0, Math.PI / 2);
  B(auxG, 0.96, 0.58, 0.90, M.pick,   1.02, 0.74, 0.46);

  // ── 8. fullPoliceLightbar (Full Roof Red-Blue LED Police Light Bar) ──
  const barG = mkPart("fullPoliceLightbar", rig);
  B(barG, 0.20, 0.12, 0.12, M.dark, -0.58, 1.72,  0.64);
  B(barG, 0.20, 0.12, 0.12, M.dark, -0.58, 1.72, -0.64);
  const barRed  = B(barG, 0.28, 0.16, 0.56, M.ledR, -0.58, 1.84, -0.44);
  const barBlue = B(barG, 0.28, 0.16, 0.56, M.ledB, -0.58, 1.84,  0.44);
  B(barG, 0.30, 0.17, 0.32, M.alum, -0.58, 1.84,  0);
  B(barG, 0.56, 0.42, 1.66, M.pick, -0.58, 1.84,  0);

  // ── 9. sirenAmpSpeaker (Siren Amplifier & Front Behind-Grille Speaker) ──
  const sirG = mkPart("sirenAmpSpeaker", rig);
  // Front 100W waterproof siren horn behind push bumper/grille
  C(sirG, 0.14, 0.08, 0.24, 12, M.dark,  -2.28, 0.66, 0.24, 0, 0, Math.PI / 2);
  // Console siren amplifier unit
  B(sirG, 0.30, 0.14, 0.28, M.steel, -0.44, 0.74, 0.22);
  B(sirG, 0.52, 0.40, 0.64, M.pick,  -2.24, 0.66, 0.42);
  B(sirG, 0.56, 0.38, 0.68, M.pick,  -0.78, 0.92, 0.82);

  // ── 10. rearArrowBoard (Rear Directional Arrow-Board Repeater Bar) ──
  const arrG = mkPart("rearArrowBoard", rig);
  // Rear upper window/spoiler amber directional chevron LED bar
  B(arrG, 0.14, 0.16, 1.38, M.dark, 1.78, 1.56, 0);
  const arrSegs = [];
  for (let i = 0; i < 6; i++) {
    const segM = M.ledA.clone();
    arrSegs.push(B(arrG, 0.06, 0.10, 0.16, segM, 1.86, 1.56, -0.50 + i * 0.20));
  }
  B(arrG, 0.44, 0.42, 1.50, M.pick, 1.82, 1.56, 0.10);

  // ── 11. trunkTrafficCones (Reflective Traffic Cones Stored in Trunk & Deployed on Road) ──
  const coneG = mkPart("trunkTrafficCones", rig);
  const coneUnits = [];
  for (let i = 0; i < 3; i++) {
    const cg = new THREE.Group();
    cg.position.set(1.88, 0.56, -0.34 + i * 0.34);
    coneG.add(cg);
    B(cg, 0.30, 0.04, 0.30, M.dark,   0, 0.02, 0);
    C(cg, 0.04, 0.13, 0.46, 12, M.orange, 0, 0.26, 0);
    C(cg, 0.075, 0.10, 0.11, 12, M.white, 0, 0.30, 0); // reflective collar
    coneUnits.push(cg);
  }
  B(coneG, 0.78, 0.68, 1.15, M.pick, 2.02, 0.76, 0.34);

  // ── 12. patrolSuspensionBrakes (Patrol Coil-Over Suspension & Vented Disc Brakes) ──
  const susG = mkPart("patrolSuspensionBrakes", rig);
  for (const [sx, sz] of [[-1.46, 0.72], [-1.46, -0.72], [1.44, 0.72], [1.44, -0.72]]) {
    C(susG, 0.065, 0.065, 0.44, 10, M.spring, sx, 0.64, sz);
    C(susG, 0.22, 0.22, 0.05, 16, M.rotor,    sx, 0.40, sz > 0 ? sz + 0.08 : sz - 0.08, Math.PI / 2, 0, 0);
    B(susG, 0.10, 0.16, 0.10, M.ledR,         sx + 0.14, 0.42, sz > 0 ? sz + 0.09 : sz - 0.09);
  }
  B(susG, 0.68, 0.56, 0.62, M.pick, -1.46, 0.54, 0.86);
  B(susG, 0.68, 0.56, 0.62, M.pick,  1.44, 0.54, 0.86);

  // High-contrast 3D step labels (bright light text on dark charcoal badge)
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · RESPOND TO INCIDENT — LIGHT BAR ON", "#60a5fa", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "2 · PARK UPSTREAM — AUXILIARY BATTERY ON", "#4ade80", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "3 · ELECTRIC ACTUATOR RAISES LED SIGN", "#38bdf8", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "4 · SCROLLING LED 「前方事故 請減速」", "#fde047", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "5 · REAR ARROW CHEVRONS & DEPLOY CONES", "#fb923c", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "6 · LOWER LED SIGN, STOW & DRIVE OFF", "#a7f3d0", 0.0, 0.66, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makeLedSignPoliceCarHud();

  const CAMS = [
    [[0.00, 0.13, 0], 0.44, [-0.26, 0.22, 0.98]],
    [[0.02, 0.13, 0], 0.44, [-0.16, 0.22, 1.00]],
    [[0.06, 0.18, 0], 0.40, [ 0.48, 0.20, 0.88]],
    [[0.10, 0.21, 0], 0.36, [ 0.66, 0.16, 0.74]],
    [[0.10, 0.16, 0], 0.46, [ 0.48, 0.22, 0.88]],
    [[0.00, 0.13, 0], 0.44, [-0.24, 0.22, 0.98]],
  ];
  const MCAMS = [
    [[0.00, 0.19, 0], 0.42, [-0.24, 0.24, 0.98]],
    [[0.02, 0.19, 0], 0.42, [-0.16, 0.24, 1.00]],
    [[0.06, 0.22, 0], 0.38, [ 0.46, 0.22, 0.88]],
    [[0.10, 0.24, 0], 0.35, [ 0.64, 0.18, 0.76]],
    [[0.10, 0.21, 0], 0.44, [ 0.46, 0.24, 0.88]],
    [[0.00, 0.19, 0], 0.42, [-0.24, 0.24, 0.98]],
  ];

  // Register all meshes under each part for picking, highlighting & screenBounds
  for (const [pid, rec] of Object.entries(K.parts)) {
    rec.obj.traverse((o) => { if (o.isMesh) { o.userData.part = pid; rec.meshes.push(o); } });
  }

  let lastLedKey = "";

  return {
    K, deskLift: 0.14, deskZoom: 1.58, mobZoom: 1.26,
    stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.12 : 1.98),
    closeup: "ledMatrixPanel", closeDir: [0.36, 0.28, 0.94],
    steps: LEDPOL_STEPS, hud: hud.el,
    stepCam: (i) => {
      const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i];
      return c && { target: c[0], r: c[1], dir: c[2] };
    },
    explode: {
      markedPoliceBody:       [ 0.00,  0.42, -0.45],
      compactAwdDrivetrain:   [-0.95, -0.32,  0.15],
      pushBumper:             [-1.35, -0.05,  0.20],
      roofRackActuator:       [ 0.15,  0.72, -0.25],
      ledMatrixPanel:         [ 0.45,  1.22,  0.35],
      cabinSignController:    [-0.25,  0.55,  0.88],
      auxBatteryIsolator:     [ 0.55,  0.22,  0.92],
      fullPoliceLightbar:     [-0.55,  1.05,  0.00],
      sirenAmpSpeaker:        [-1.10, -0.26,  0.65],
      rearArrowBoard:         [ 1.15,  0.65, -0.20],
      trunkTrafficCones:      [ 1.30, -0.18,  0.65],
      patrolSuspensionBrakes: [ 0.00, -0.45,  0.88],
    },
    animate(t) {
      const s = ledpolState(t);

      // Driving wheel rotation & highway dashes
      if (s.drive > 0.02) {
        wheels.forEach((w) => { w.rotation.z = t * 5.8 * s.drive; });
        awdShaft.rotation.x = t * 9.5 * s.drive;
        stripes.forEach((stMesh, idx) => {
          stMesh.position.x = (((t * 3.8 * s.drive + idx * 1.25) % 8.75) - 4.375);
        });
      }

      // Full roof red-blue LED light bar strobe
      const flash = Math.floor(t * 10) % 2;
      barRed.material.emissiveIntensity  = s.lightOn > 0.2 ? (flash ? 3.2 : 0.25) : 0.12;
      barBlue.material.emissiveIntensity = s.lightOn > 0.2 ? (flash ? 0.25 : 3.2) : 0.12;

      // Auxiliary battery & DC-DC charger status LED
      auxLed.material.emissiveIntensity = s.auxOn > 0.4 ? 2.4 : 0.2;

      // Electric linear actuator & pivoting LED sign panel (flat = +PI/2, upright = 0)
      signPiv.rotation.z = (1 - s.lift) * (Math.PI * 0.48);
      const actAng = s.lift * 0.54;
      actPivL.rotation.z = actAng;
      actPivR.rotation.z = actAng;
      actRodL.position.x = 0.36 + s.lift * 0.32;
      actRodR.position.x = 0.36 + s.lift * 0.32;

      // Live scrolling LED matrix canvas update (throttled to ~18fps key)
      const mode = s.msgMode ? "scroll" : (s.arrMode ? "arrow" : "standby");
      const phQ = Math.floor(t * 18);
      const key = mode + "_" + phQ;
      if (key !== lastLedKey) {
        lastLedKey = key;
        paintLedMatrix(mode, (t % 6) / 6);
      }
      M.ledMat.emissiveIntensity = (s.msgMode || s.arrMode) ? 1.15 : 0.22;

      // Rear directional arrow-board repeater chevrons
      const wave = Math.floor(t * 8) % 6;
      arrSegs.forEach((seg, i) => {
        seg.material.emissiveIntensity = s.arrMode > 0.5 ? ((i === wave || i === (wave + 1) % 6) ? 3.0 : 0.25) : 0.1;
      });

      // Traffic cones deploy from trunk to upstream highway taper in Step 5
      coneUnits.forEach((cg, i) => {
        const tx = 1.88 + s.cones * (0.95 + i * 0.72);
        const ty = 0.56 - s.cones * 0.55;
        const tz = (-0.34 + i * 0.34) * (1 - s.cones) + (0.95 - i * 0.35) * s.cones;
        cg.position.set(tx, ty, tz);
      });

      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);
      hud.draw(t);
    },
  };
}

// ═══ v115: POSTAL DELIVERY TRUCK — TAIWANESE CHUNGHWA POST (中華郵政郵務車) ═══
export function buildPostalTruck() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.104;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.02, -0.04, 0);
  root.add(rig);

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return g;
  };

  // Authentic Taiwanese 「中華郵政 CHUNGHWA POST」 emerald-green livery CanvasTexture
  const mkPostLiveryTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 192;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#15803d"; ctx.fillRect(0, 0, 512, 192);
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 118, 512, 22);
    ctx.fillStyle = "#facc15"; ctx.fillRect(0, 140, 512, 8);
    ctx.fillStyle = "#14532d"; ctx.fillRect(0, 148, 512, 44);
    // Iconic circular white/green Chunghwa Post emblem
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(68, 60, 32, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#15803d"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(68, 60, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#15803d"; ctx.fillRect(45, 56, 46, 8);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 46px sans-serif"; ctx.textAlign = "left";
    ctx.fillText("中華郵政  郵務車", 116, 76);
    ctx.fillStyle = "#14532d"; ctx.font = "bold 17px sans-serif";
    ctx.fillText("CHUNGHWA POST · TAIWAN", 118, 135);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const postTex = mkPostLiveryTex();

  // Onboard route terminal CanvasTexture
  const mkTermTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 96;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, 128, 96);
    ctx.fillStyle = "#16a34a"; ctx.fillRect(6, 6, 116, 16);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 10px monospace"; ctx.fillText("POST ROUTE #08", 12, 18);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 12px monospace"; ctx.fillText("TW-882419-E", 12, 46);
    ctx.fillStyle = "#4ade80"; ctx.font = "bold 10px monospace"; ctx.fillText("PDA: SCANNED", 12, 70);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const termTex = mkTermTex();

  const M = {
    road:   new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.05 }),
    stripe: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }),
    green:  new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.34, metalness: 0.16 }),
    dkGrn:  new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.42, metalness: 0.22 }),
    white:  new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.30, metalness: 0.12 }),
    alum:   new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.28, metalness: 0.78 }),
    steel:  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.72 }),
    dark:   new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.45 }),
    tire:   new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.08 }),
    glass:  new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.26, transparent: true, opacity: 0.48 }),
    livery: new THREE.MeshStandardMaterial({ map: postTex, roughness: 0.34, metalness: 0.10 }),
    term:   new THREE.MeshStandardMaterial({ map: termTex, emissive: 0x22c55e, emissiveIntensity: 0.35, roughness: 0.2 }),
    box:    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78, metalness: 0.04 }),
    boxLt:  new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.76, metalness: 0.04 }),
    bag:    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.82, metalness: 0.04 }),
    yellow: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.28 }),
    safe:   new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.82 }),
    ledG:   new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.35, roughness: 0.2 }),
    ledR:   new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.35, roughness: 0.2 }),
    beam:   new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }),
    revCone:new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }),
    beepMat:new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }),
    pick:   new THREE.MeshBasicMaterial({ visible: false }),
  };

  const B = (p, w, h, d, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); p.add(o); return o;
  };
  const C = (p, rt, rb, h, seg, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o;
  };

  // Depot / street road pad
  const roadG = new THREE.Group(); rig.add(roadG);
  B(roadG, 10.2, 0.08, 4.2, M.road, 0, -0.04, 0.15);
  const roadDashes = [];
  for (let i = -4; i <= 4; i++) {
    roadDashes.push(B(roadG, 0.62, 0.015, 0.09, M.stripe, i * 1.15, 0.01, -1.55));
  }

  // ── 1. cabLadderFrame (Green Chunghwa Post Cab-Over Cab & Steel Ladder Frame) ──
  const cabG = mkPart("cabLadderFrame", rig);
  // Steel C-channel ladder frame rails + crossmembers
  B(cabG, 5.65, 0.18, 0.13, M.steel, -0.04, 0.60, -0.42);
  B(cabG, 5.65, 0.18, 0.13, M.steel, -0.04, 0.60,  0.42);
  for (const cx of [-2.3, -1.0, 0.3, 1.6, 2.65]) {
    B(cabG, 0.13, 0.14, 0.84, M.steel, cx, 0.60, 0);
  }
  // Iconic emerald-green Chunghwa Post cab-over cab
  B(cabG, 1.54, 1.32, 1.82, M.green, -2.06, 1.42, 0);
  B(cabG, 1.56, 0.16, 1.84, M.white, -2.06, 0.94, 0); // crisp white beltline stripe
  B(cabG, 0.06, 0.62, 1.60, M.glass, -2.84, 1.64, 0); // front windshield
  B(cabG, 0.86, 0.54, 0.06, M.glass, -2.18, 1.64,  0.92);
  B(cabG, 0.86, 0.54, 0.06, M.glass, -2.18, 1.64, -0.92);
  // Front bumper, grille, headlights
  B(cabG, 0.22, 0.24, 1.88, M.dark,  -2.90, 0.68, 0);
  B(cabG, 0.08, 0.26, 1.18, M.dark,  -2.85, 1.08, 0);
  B(cabG, 0.08, 0.15, 0.24, M.white, -2.86, 1.00,  0.68);
  B(cabG, 0.08, 0.15, 0.24, M.white, -2.86, 1.00, -0.68);
  B(cabG, 1.72, 1.50, 1.98, M.pick,  -2.06, 1.24, 0);

  // ── 2. dieselRwdDrivetrain (Under-Cab Diesel Engine, Gearbox, Propshaft, Rear Diff & Wheels) ──
  const drvG = mkPart("dieselRwdDrivetrain", rig);
  B(drvG, 0.86, 0.44, 0.54, M.steel, -1.62, 0.66, 0); // inline-4 diesel block
  B(drvG, 0.56, 0.34, 0.40, M.alum,  -0.92, 0.60, 0); // 5-speed RWD gearbox
  const propShaft = C(drvG, 0.055, 0.055, 2.28, 10, M.alum, 0.38, 0.48, 0, 0, 0, Math.PI / 2);
  C(drvG, 0.18, 0.18, 0.34, 12, M.steel, 1.52, 0.44, 0, 0, 0, Math.PI / 2); // rear diff pumpkin
  C(drvG, 0.065, 0.065, 1.86, 10, M.steel, 1.52, 0.44, 0, Math.PI / 2, 0, 0); // rear axle
  C(drvG, 0.06, 0.06, 1.84, 10, M.steel, -1.96, 0.44, 0, Math.PI / 2, 0, 0); // front axle
  const wheels = [];
  for (const [wx, wz, dual] of [[-1.96, 0.88, false], [-1.96, -0.88, false], [1.52, 0.84, true], [1.52, -0.84, true]]) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.44, wz); drvG.add(wg);
    C(wg, 0.44, 0.44, dual ? 0.34 : 0.24, 18, M.tire, 0, 0, 0, Math.PI / 2, 0, 0);
    C(wg, 0.23, 0.23, dual ? 0.36 : 0.26, 12, M.alum, 0, 0, 0, Math.PI / 2, 0, 0);
    B(wg, 0.30, 0.06, dual ? 0.38 : 0.28, M.dark, 0, 0, 0);
    wheels.push(wg);
  }
  B(drvG, 2.20, 0.56, 0.86, M.pick, 0.35, 0.48, 0.44);

  // ── 3. aluminumBoxSubframe (Uninsulated Aluminum Cargo Box, Subframe & 中華郵政 Livery) ──
  const boxG = mkPart("aluminumBoxSubframe", rig);
  // Steel subframe runners bolted atop ladder frame
  B(boxG, 3.84, 0.12, 0.12, M.steel, 0.82, 0.74, -0.52);
  B(boxG, 3.84, 0.12, 0.12, M.steel, 0.82, 0.74,  0.52);
  // Uninsulated bare-aluminum interior floor, roof, front bulkhead, far wall (-Z), and partial +Z cutaway frame
  B(boxG, 3.92, 0.10, 1.98, M.alum,  0.82, 0.84,  0);
  B(boxG, 3.92, 0.10, 1.98, M.green, 0.82, 2.66,  0);
  B(boxG, 0.10, 1.84, 1.98, M.alum, -1.10, 1.75,  0);
  B(boxG, 3.92, 1.84, 0.10, M.alum,  0.82, 1.75, -0.94); // bare aluminum inner far wall
  // Ribbed interior aluminum stiffener posts (shows uninsulated cargo box!)
  for (const rx of [-0.6, 0.2, 1.0, 1.8, 2.4]) {
    B(boxG, 0.07, 1.74, 0.06, M.steel, rx, 1.75, -0.88);
  }
  // Curbside (+Z) rear panel & top header leaving wide open side-door & cutaway inspection bay
  B(boxG, 1.32, 1.84, 0.10, M.green, 2.12, 1.75,  0.94);
  B(boxG, 2.60, 0.20, 0.10, M.green, 0.20, 2.56,  0.94);
  // Authentic green 「中華郵政 郵務車」 livery decals on exterior far wall & curbside panel
  B(boxG, 3.74, 1.56, 0.03, M.livery, 0.82, 1.75, -1.00);
  B(boxG, 1.24, 1.48, 0.03, M.livery, 2.12, 1.74,  1.00);
  B(boxG, 3.92, 0.28, 2.02, M.pick,   0.82, 2.66,  0);

  // ── 4. rollUpShutterDoor (Rear Roll-Up Shutter Slats, Spring Drum & Guide Rails) ──
  const shutG = mkPart("rollUpShutterDoor", rig);
  // Vertical side guide rails at rear opening (x = 2.74)
  B(shutG, 0.08, 1.80, 0.10, M.steel, 2.74, 1.74,  0.90);
  B(shutG, 0.08, 1.80, 0.10, M.steel, 2.74, 1.74, -0.90);
  // Overhead torsion spring drum inside rear roof header
  const springDrum = C(shutG, 0.14, 0.14, 1.76, 14, M.yellow, 2.56, 2.48, 0, Math.PI / 2, 0, 0);
  // 8 interlocking horizontal aluminum shutter slats that wind up into the spring drum!
  const slats = [];
  for (let i = 0; i < 8; i++) {
    const sl = B(shutG, 0.06, 0.20, 1.74, i % 2 === 0 ? M.alum : M.white, 2.76, 0.98 + i * 0.205, 0);
    slats.push(sl);
  }
  B(shutG, 0.42, 1.84, 1.92, M.pick, 2.76, 1.75, 0);

  // ── 5. sideSlidingDoor (Curbside Sliding Postal Door & Roller Tracks) ──
  const sDoorG = mkPart("sideSlidingDoor", rig);
  // Upper & lower aluminum sliding tracks along +Z side
  B(sDoorG, 2.45, 0.07, 0.08, M.alum, 0.25, 2.46, 1.02);
  B(sDoorG, 2.45, 0.07, 0.08, M.alum, 0.25, 0.88, 1.02);
  // Sliding green-and-white postal door panel (starts partially open or closed, glides +X in Step 4!)
  const sideDoorPanel = new THREE.Group(); sideDoorPanel.position.set(-0.34, 1.66, 1.02); sDoorG.add(sideDoorPanel);
  B(sideDoorPanel, 1.24, 1.54, 0.07, M.green,  0, 0, 0);
  B(sideDoorPanel, 1.24, 0.22, 0.08, M.white,  0, -0.22, 0);
  B(sideDoorPanel, 0.96, 0.56, 0.08, M.glass,  0,  0.34, 0);
  B(sideDoorPanel, 0.08, 0.24, 0.09, M.dark,  -0.46, -0.04, 0.03); // handle
  B(sDoorG, 1.18, 1.24, 0.28, M.pick, -0.44, 1.84, 1.08);

  // ── 6. mailSortingShelves (Interior Route Mail Sorting Shelves & Mail Bags) ──
  const shlfG = mkPart("mailSortingShelves", rig);
  // 2-tier tubular steel sorting racks bolted along far interior wall (-Z)
  B(shlfG, 2.90, 0.06, 0.58, M.alum,  0.72, 1.48, -0.58);
  B(shlfG, 2.90, 0.06, 0.58, M.alum,  0.72, 2.02, -0.58);
  for (const sx of [-0.68, 0.72, 2.12]) {
    B(shlfG, 0.06, 1.55, 0.06, M.steel, sx, 1.66, -0.32);
    B(shlfG, 0.06, 1.55, 0.06, M.steel, sx, 1.66, -0.84);
  }
  // Chunghwa Post green canvas mail bags hanging/stacked on lower rack
  C(shlfG, 0.16, 0.20, 0.44, 10, M.bag, -0.22, 1.14, -0.56);
  C(shlfG, 0.16, 0.20, 0.44, 10, M.bag,  0.22, 1.14, -0.56);
  // Route-sorted parcel boxes on shelves (animated scale/position in Step 2!)
  const sortedBoxes = [];
  for (let i = 0; i < 4; i++) {
    sortedBoxes.push(B(shlfG, 0.42, 0.32, 0.38, i % 2 === 0 ? M.box : M.boxLt, -0.22 + i * 0.62, 1.68, -0.56));
  }
  B(shlfG, 2.96, 1.28, 0.72, M.pick, 0.72, 1.72, -0.34);

  // ── 7. hydraulicTailLift (Rear Hydraulic Tail-Lift Platform & Wheeled Cage Trolley) ──
  const liftG = mkPart("hydraulicTailLift", rig);
  // Twin hydraulic lift arms under rear frame
  const liftArmL = B(liftG, 0.96, 0.10, 0.10, M.steel, 2.92, 0.54,  0.64);
  const liftArmR = B(liftG, 0.96, 0.10, 0.10, M.steel, 2.92, 0.54, -0.64);
  // Raising steel diamond-plate tail-lift platform
  const liftPlat = new THREE.Group(); liftPlat.position.set(3.42, 0.12, 0); liftG.add(liftPlat);
  B(liftPlat, 1.16, 0.08, 1.82, M.alum,  0, 0, 0);
  B(liftPlat, 0.14, 0.09, 1.82, M.yellow, 0.52, 0, 0); // safety warning edge
  // Wheeled postal cage trolley riding on the tail-lift in Step 1
  const trolley = new THREE.Group(); trolley.position.set(0.04, 0.06, 0); liftPlat.add(trolley);
  B(trolley, 0.74, 0.06, 0.92, M.steel, 0, 0.08, 0);
  B(trolley, 0.05, 0.92, 0.92, M.alum, -0.34, 0.56, 0);
  B(trolley, 0.74, 0.92, 0.05, M.alum,  0, 0.56,  0.44);
  B(trolley, 0.74, 0.92, 0.05, M.alum,  0, 0.56, -0.44);
  B(trolley, 0.48, 0.40, 0.52, M.box,   0, 0.32, 0);
  B(trolley, 0.42, 0.34, 0.46, M.boxLt, 0, 0.70, 0);
  B(liftG, 1.38, 1.15, 1.92, M.pick, 3.42, 0.62, 0);

  // ── 8. registeredLockbox (Secure Registered-Mail Steel Lockbox) ──
  const safeG = mkPart("registeredLockbox", rig);
  B(safeG, 0.64, 0.62, 0.56, M.safe,  0.48, 1.20, 0.36);
  B(safeG, 0.08, 0.24, 0.08, M.alum,  0.80, 1.22, 0.64); // deadbolt handle
  const safeLed = B(safeG, 0.09, 0.09, 0.06, M.ledG,  0.60, 1.38, 0.66);
  B(safeG, 0.82, 0.78, 0.76, M.pick,  0.52, 1.24, 0.84);

  // ── 9. pdaScannerTerminal (Handheld PDA Barcode Scanner Dock & Onboard Terminal) ──
  const pdaG = mkPart("pdaScannerTerminal", rig);
  // Onboard route terminal in cab
  B(pdaG, 0.14, 0.26, 0.32, M.dark, -2.12, 1.34, 0.24);
  B(pdaG, 0.16, 0.20, 0.26, M.term, -2.11, 1.34, 0.24);
  // Detachable handheld PDA scanner + red laser scan cone (scans curbside parcel in Step 4!)
  const pdaUnit = new THREE.Group(); pdaUnit.position.set(-0.34, 1.50, 1.34); pdaG.add(pdaUnit);
  B(pdaUnit, 0.12, 0.24, 0.08, M.dark, 0, 0, 0);
  B(pdaUnit, 0.10, 0.12, 0.09, M.ledG, 0, 0.04, 0);
  const scanBeam = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 12, 1, true), M.beam);
  scanBeam.position.set(0, -0.32, -0.26); scanBeam.rotation.set(0.68, 0, 0); pdaUnit.add(scanBeam);
  B(pdaG, 0.72, 0.64, 0.68, M.pick, -1.96, 1.38, 0.76);

  // ── 10. rearStepGrabHandle (Rear/Side Access Step & Yellow Safety Grab Handle) ──
  const stepG = mkPart("rearStepGrabHandle", rig);
  B(stepG, 0.76, 0.07, 0.30, M.alum,   0.78, 0.56, 1.12); // curbside step under sliding door
  B(stepG, 0.06, 0.26, 0.06, M.steel,  0.46, 0.70, 1.04);
  B(stepG, 0.06, 0.26, 0.06, M.steel,  1.10, 0.70, 1.04);
  // Yellow safety grab handle at rear curbside pillar
  B(stepG, 0.06, 0.78, 0.06, M.yellow, 2.66, 1.46, 1.06);
  B(stepG, 0.06, 0.06, 0.14, M.yellow, 2.66, 1.82, 1.00);
  B(stepG, 0.06, 0.06, 0.14, M.yellow, 2.66, 1.10, 1.00);
  B(stepG, 0.96, 0.44, 0.68, M.pick, 0.42, 0.46, 1.28); // curbside step pick (clear of trolley)


  // ── 11. mirrorsReversingCam (Wide-Angle Side Mirrors, Reversing Camera & Beeper) ──
  const camG = mkPart("mirrorsReversingCam", rig);
  // Twin wide-angle cab mirrors on steel brackets
  B(camG, 0.10, 0.36, 0.12, M.dark, -2.76, 1.56,  1.06);
  B(camG, 0.10, 0.36, 0.12, M.dark, -2.76, 1.56, -1.06);
  // Rear roof-edge reversing camera housing + guideline cone + audible beeper waves
  B(camG, 0.16, 0.14, 0.22, M.dark,  2.82, 2.64, 0);
  C(camG, 0.05, 0.05, 0.08, 10, M.glass, 2.90, 2.62, 0, 0, 0, Math.PI / 2);
  const revCone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.35, 14, 1, true), M.revCone);
  revCone.position.set(3.88, 1.46, 0); revCone.rotation.set(0, 0, 0.72); camG.add(revCone);
  const beepRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 + i * 0.16, 0.03, 8, 20), M.beepMat.clone());
    ring.position.set(3.05 + i * 0.36, 1.05, 0); ring.rotation.y = Math.PI / 2;
    camG.add(ring); beepRings.push(ring);
  }
  B(camG, 0.56, 0.62, 0.56, M.pick, -2.76, 1.56, 1.06);
  B(camG, 0.54, 0.46, 0.58, M.pick,  2.82, 2.62, 0);

  // ── 12. cargoParcelsTrolley (Delivery Parcels & Big Unload Parcel) ──
  const parG = mkPart("cargoParcelsTrolley", rig);
  const sideParcel = B(parG, 0.46, 0.36, 0.42, M.boxLt, -0.18, 1.12, 0.52);
  const bigParcel  = B(parG, 0.74, 0.62, 0.76, M.box,    1.76, 1.24, 0.06);
  B(parG, 0.12, 0.10, 0.78, M.white, 1.76, 1.38, 0.06); // shipping label strip
  B(parG, 0.88, 0.78, 0.86, M.pick, 1.18, 1.26, 0.88);

  // High-contrast readable 3D step labels (bright light text on dark charcoal pill)
  const lbL = new THREE.Group(); root.add(lbL);
  const LABELS = [
    mkLabel40(lbL, "1 · LOAD PARCELS — TAIL-LIFT RAISES TROLLEY", "#4ade80", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "2 · SORT PARCELS INTO ROUTE SHELVES", "#fde047", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "3 · DRIVE POSTAL ROUTE — RWD DIESEL ACTIVE", "#38bdf8", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "4 · SIDE DOOR OPEN & HANDHELD PDA SCAN", "#60a5fa", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "5 · ROLL-UP SHUTTER DRUM & UNLOAD PARCEL", "#fb923c", 0.0, 0.66, 0, 0.24),
    mkLabel40(lbL, "6 · LOCK SAFE, REVERSE CAMERA & DEPART", "#a7f3d0", 0.0, 0.66, 0, 0.24),
  ];
  LABELS.forEach((l) => { l.userData.base = l.position.clone(); });

  const hud = makePostalTruckHud();

  // Tight, generous step-mode camera framing so the truck is LARGE & CLEAR in every step!
  const CAMS = [
    [[0.08, 0.14, 0], 0.50, [ 0.36, 0.24, 0.96]],
    [[0.02, 0.15, 0], 0.48, [-0.14, 0.24, 1.00]],
    [[0.00, 0.14, 0], 0.50, [-0.30, 0.24, 0.98]],
    [[-0.02, 0.14, 0], 0.46, [-0.22, 0.22, 1.00]],
    [[0.12, 0.15, 0], 0.48, [ 0.48, 0.24, 0.90]],
    [[0.08, 0.15, 0], 0.50, [ 0.38, 0.25, 0.94]],
  ];
  const MCAMS = [
    [[0.08, 0.20, 0], 0.46, [ 0.34, 0.26, 0.96]],
    [[0.02, 0.20, 0], 0.44, [-0.14, 0.26, 1.00]],
    [[0.00, 0.20, 0], 0.46, [-0.28, 0.26, 0.98]],
    [[-0.02, 0.20, 0], 0.42, [-0.22, 0.24, 1.00]],
    [[0.12, 0.20, 0], 0.44, [ 0.46, 0.26, 0.90]],
    [[0.08, 0.20, 0], 0.46, [ 0.36, 0.26, 0.94]],
  ];

  for (const [pid, rec] of Object.entries(K.parts)) {
    rec.obj.traverse((o) => { if (o.isMesh) { o.userData.part = pid; rec.meshes.push(o); } });
  }

  return {
    K, deskLift: 0.14, deskZoom: 1.50, mobZoom: 1.22,
    stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.04 : 1.58),
    closeup: "rollUpShutterDoor", closeDir: [0.48, 0.26, 0.90],
    steps: POSTAL_STEPS, hud: hud.el,
    stepCam: (i) => {
      const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[i];
      return c && { target: c[0], r: c[1], dir: c[2] };
    },
    explode: {
      cabLadderFrame:      [-0.85, -0.26,  0.00],
      dieselRwdDrivetrain: [-0.10, -0.58,  0.15],
      aluminumBoxSubframe: [ 0.15,  0.52, -0.45],
      rollUpShutterDoor:   [ 1.15,  0.22,  0.00],
      sideSlidingDoor:     [-0.15,  0.15,  1.05],
      mailSortingShelves:  [ 0.15,  0.22, -0.92],
      hydraulicTailLift:   [ 1.35, -0.35,  0.00],
      registeredLockbox:   [-0.35,  0.12,  0.88],
      pdaScannerTerminal:  [-0.95,  0.65,  0.75],
      rearStepGrabHandle:  [ 0.72, -0.38,  0.88],
      mirrorsReversingCam: [ 0.55,  0.98,  0.35],
      cargoParcelsTrolley: [ 0.65,  0.10,  0.85],
    },
    animate(t) {
      const s = postalState(t);

      // Step 1: Hydraulic tail-lift raises cage trolley to box floor
      liftPlat.visible = s.liftOpen > 0.04;
      liftArmL.visible = s.liftOpen > 0.04;
      liftArmR.visible = s.liftOpen > 0.04;
      liftPlat.position.y = 0.12 + s.liftUp * 0.70;
      liftArmL.rotation.z = s.liftUp * 0.55;
      liftArmR.rotation.z = s.liftUp * 0.55;
      trolley.position.x = 0.04 - (s.st === 1 ? s.u * 0.85 : 0);

      // Step 2: Route-sorted boxes glide onto shelves
      sortedBoxes.forEach((b, i) => {
        const p = Math.max(0, Math.min(1, s.sortP * 1.4 - i * 0.12));
        b.scale.setScalar(0.35 + 0.65 * p);
        b.position.y = 1.68 + (1 - p) * 0.18;
      });

      // Step 3 & Step 6: RWD diesel powertrain & wheels spin
      const moveDir = s.reverse > 0.05 ? -s.reverse * 0.45 : s.drive;
      if (Math.abs(moveDir) > 0.02) {
        wheels.forEach((w) => { w.rotation.z = t * 5.2 * moveDir; });
        propShaft.rotation.x = t * 10.5 * moveDir;
        roadDashes.forEach((d, idx) => {
          d.position.x = ((((t * 3.2 * moveDir + idx * 1.15) % 10.35) + 10.35) % 10.35) - 5.175;
        });
      }

      // Step 4: Side sliding door opens + handheld PDA barcode laser scan
      sideDoorPanel.position.x = -0.34 + s.sideOpen * 1.18;
      pdaUnit.visible = s.sideOpen > 0.2;
      M.beam.opacity = s.pdaScan > 0.2 ? (0.35 + 0.20 * Math.sin(t * 22)) : 0;
      sideParcel.position.z = 0.52 + s.pdaScan * 0.46;

      // Step 5: Roll-up rear shutter winds onto spring drum + big parcel unloads
      springDrum.rotation.z = s.shutter * Math.PI * 5;
      slats.forEach((sl, i) => {
        const y = 0.98 + i * 0.205 + s.shutter * 1.56;
        sl.visible = y < 2.50;
        sl.position.y = Math.min(2.48, y);
      });
      bigParcel.position.x = 1.76 + s.unload * 1.48;
      bigParcel.position.y = 1.24 - Math.max(0, s.unload - 0.55) * 1.55;

      // Step 6: Registered lockbox LED + reversing camera guideline cone & beeper waves
      safeLed.material.emissiveIntensity = s.locked ? 2.4 : 0.25;
      M.revCone.opacity = s.revCam * 0.26;
      beepRings.forEach((ring, i) => {
        ring.visible = s.revCam > 0.5;
        if (ring.visible) {
          const ph = ((t * 2.2 + i * 0.33) % 1);
          ring.position.x = 2.95 + ph * 1.25;
          ring.scale.setScalar(0.55 + ph * 1.1);
          ring.material.opacity = (1 - ph) * 0.72;
        }
      });

      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);
      hud.draw(t);
    },
  };
}

// ── v116: Tour Coach / Highway Motorcoach (遊覽車 — tourCoach) ──
export function buildTourCoach() {
  const K = new Kit();
  const RG = K.root;
  const mkPart = (id, par = RG) => {
    const gr = new THREE.Group();
    par.add(gr);
    K.parts[id] = { obj: gr, meshes: [] };
    return gr;
  };
  const B = (g, w, h, d, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
  };
  const C = (g, rt, rb, h, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 16) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
  };

  // Materials — pearl-white & royal-blue/crimson Taiwanese highway tour coach
  const M = {
    pearl:   new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.14 }),
    blue:    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.30, metalness: 0.22 }),
    crimson: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.18 }),
    gold:    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.38 }),
    tube:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.44, metalness: 0.62 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 }),
    alum:    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.66 }),
    glass:   new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.48 }),
    tire:    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.06 }),
    rim:     new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.26, metalness: 0.78 }),
    eng:     new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.46, metalness: 0.56 }),
    rad:     new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.40, metalness: 0.72 }),
    bellow:  new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78, metalness: 0.12 }),
    airTank: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.34, metalness: 0.45 }),
    ret:     new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.36, metalness: 0.60, emissive: 0xf59e0b, emissiveIntensity: 0.1 }),
    seat:    new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.72, metalness: 0.06 }),
    belt:    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.60, metalness: 0.10 }),
    floor:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.68, metalness: 0.12 }),
    acPod:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.20 }),
    coolAir: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.0, emissive: 0x0ea5e9, emissiveIntensity: 0.9 }),
    hammer:  new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.32, metalness: 0.25, emissive: 0xdc2626, emissiveIntensity: 0.25 }),
    bag1:    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.42, metalness: 0.15 }),
    bag2:    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.15 }),
    bag3:    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.42, metalness: 0.15 }),
    pax:     new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.58, metalness: 0.08 }),
    head:    new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.62, metalness: 0.04 }),
    road:    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.90, metalness: 0.04 }),
    stripe:  new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.60 }),
    headLt:  new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.4 }),
    tailLt:  new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.0 }),
    pick:    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  // Highway asphalt slab (sized to match 0.095 scaled coach)
  const roadG = new THREE.Group(); RG.add(roadG);
  B(roadG, 1.08, 0.014, 0.44, M.road, 0, -0.048, 0);
  const roadDashes = [];
  for (let i = -4; i <= 4; i++) {
    roadDashes.push(B(roadG, 0.075, 0.004, 0.014, M.stripe, i * 0.115, -0.040, -0.175));
  }

  // Root scaled rig (coach faces -X; curbside +Z; rear engine at +X)
  const rig = new THREE.Group();
  rig.scale.setScalar(0.095);
  rig.position.set(0.0, -0.04, 0);
  RG.add(rig);

  // Dynamic body group (handles kneeling & downhill pitch)
  const bodyRoot = new THREE.Group();
  rig.add(bodyRoot);

  // ── 1. monocoqueSpaceFrame (Integral Steel-Tube Space-Frame Body & Livery) ──
  const frameG = mkPart("monocoqueSpaceFrame", bodyRoot);
  // Lower chassis rails & crossmembers
  B(frameG, 7.60, 0.14, 0.12, M.steel, 0.0, 0.56,  0.88);
  B(frameG, 7.60, 0.14, 0.12, M.steel, 0.0, 0.56, -0.88);
  for (let x = -3.4; x <= 3.4; x += 0.85) {
    B(frameG, 0.10, 0.12, 1.80, M.steel, x, 0.56, 0);
  }
  // Integral tubular space-frame pillars (back side -Z & structural hoops)
  for (const x of [-3.65, -2.55, -1.25, 0.05, 1.35, 2.55, 3.65]) {
    B(frameG, 0.07, 2.38, 0.07, M.tube, x, 1.78, -1.04); // driver-side vertical tube
    B(frameG, 0.07, 0.07, 2.12, M.tube, x, 2.96, 0);     // roof bow
  }
  // Curbside (+Z) window pillars (leaving open cutaway bay between x=-1.8..+1.8)
  for (const x of [-3.65, -2.45, 2.45, 3.65]) {
    B(frameG, 0.07, 2.38, 0.07, M.tube, x, 1.78, 1.04);
  }
  // Roof cantrails & pearl-white roof skin
  B(frameG, 7.50, 0.10, 2.16, M.pearl, 0.0, 3.00, 0);
  // Far-side (-Z) full exterior skin with royal-blue & crimson-gold tour coach livery
  B(frameG, 7.50, 1.12, 0.07, M.pearl,   0.0, 1.14, -1.08);
  B(frameG, 7.50, 0.34, 0.09, M.blue,    0.0, 1.02, -1.09);
  B(frameG, 7.50, 0.12, 0.10, M.crimson, 0.0, 1.24, -1.09);
  B(frameG, 7.50, 0.06, 0.10, M.gold,    0.0, 1.33, -1.09);
  B(frameG, 7.40, 1.18, 0.05, M.glass,   0.0, 2.32, -1.08);
  // Aerodynamic front nose (-X) with panoramic windshield & headlights
  B(frameG, 0.22, 1.05, 2.14, M.pearl,  -3.72, 1.12, 0);
  B(frameG, 0.24, 0.36, 2.16, M.blue,   -3.73, 0.92, 0);
  B(frameG, 0.10, 1.26, 2.08, M.glass,  -3.68, 2.28, 0, 0, 0, -0.10);
  B(frameG, 0.08, 0.18, 0.36, M.headLt, -3.82, 0.92,  0.74);
  B(frameG, 0.08, 0.18, 0.36, M.headLt, -3.82, 0.92, -0.74);
  // Rear bulkhead (+X) with upper glass & tail lights (lower rear bay open for engine cutaway)
  B(frameG, 0.16, 1.26, 2.12, M.pearl,   3.74, 2.34, 0);
  B(frameG, 0.18, 0.34, 2.14, M.blue,    3.75, 1.66, 0);
  B(frameG, 0.08, 0.24, 0.22, M.tailLt,  3.82, 1.20,  0.86);
  B(frameG, 0.08, 0.24, 0.22, M.tailLt,  3.82, 1.20, -0.86);
  // Curbside (+Z) lower waist skirts around front & rear wheel arches
  B(frameG, 0.85, 0.92, 0.08, M.pearl,  -3.28, 1.06, 1.08);
  B(frameG, 0.85, 0.28, 0.10, M.blue,   -3.28, 0.94, 1.09);
  B(frameG, 1.25, 0.92, 0.08, M.pearl,   2.85, 1.06, 1.08);
  B(frameG, 1.25, 0.28, 0.10, M.blue,    2.85, 0.94, 1.09);
  B(frameG, 1.25, 0.10, 0.10, M.crimson, 2.85, 1.16, 1.09);
  // Pick box on front-upper nose & rear-upper roof pillar (well clear of interior parts)
  B(frameG, 1.15, 1.15, 1.90, M.pick,   -3.55, 2.42, 0.10);

  // ── 2. rearDieselRadiator (Rear-Mounted Inline-6 Diesel Engine, Radiator & Fan) ──
  const engG = mkPart("rearDieselRadiator", bodyRoot);
  B(engG, 1.12, 0.68, 0.72, M.eng,   3.06, 0.96, -0.05); // engine block
  B(engG, 1.06, 0.18, 0.52, M.alum,  3.06, 1.38, -0.05); // valve cover
  C(engG, 0.14, 0.14, 0.42, M.steel, 2.96, 1.22,  0.42, Math.PI / 2, 0, 0); // turbocharger
  // Side-mounted radiator core & spinning cooling fan
  B(engG, 0.76, 0.66, 0.14, M.rad,   3.18, 0.98,  0.74);
  const fanG = new THREE.Group(); fanG.position.set(3.18, 0.98, 0.86); engG.add(fanG);
  C(fanG, 0.07, 0.07, 0.08, M.steel, 0, 0, 0, Math.PI / 2, 0, 0);
  for (let i = 0; i < 6; i++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.02), M.gold);
    const a = (i / 6) * Math.PI * 2;
    bl.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0);
    bl.rotation.z = a + 0.35;
    fanG.add(bl);
  }
  B(engG, 1.26, 0.94, 1.28, M.pick,  3.22, 1.02, 0.72);

  // ── 3. gearboxPropshaft (Automated Gearbox, Propshaft & Drive Axle) ──
  const gbxG = mkPart("gearboxPropshaft", bodyRoot);
  B(gbxG, 0.62, 0.44, 0.48, M.alum,  2.24, 0.86, 0.0); // AMT housing
  const propSpin = new THREE.Group(); propSpin.position.set(1.72, 0.76, 0); gbxG.add(propSpin);
  C(propSpin, 0.08, 0.08, 0.72, M.steel, 0, 0, 0, 0, 0, Math.PI / 2); // propshaft
  B(propSpin, 0.14, 0.20, 0.20, M.gold, -0.32, 0, 0); // U-joint
  // Rear drive axle differential & axle tubes
  const axleG = new THREE.Group(); rig.add(axleG);
  C(axleG, 0.24, 0.24, 0.32, M.steel, 1.46, 0.54, 0, 0, 0, Math.PI / 2); // diff pumpkin
  C(axleG, 0.09, 0.09, 2.04, M.steel, 1.46, 0.54, 0, Math.PI / 2, 0, 0); // rear axle housing
  C(axleG, 0.08, 0.08, 2.04, M.steel, -2.28, 0.54, 0, Math.PI / 2, 0, 0); // front axle beam
  // Wheels (4 corners, dual-tire rear feel)
  const wheels = [];
  for (const [wx, wz, w] of [[-2.28, 1.04, 0.34], [-2.28, -1.04, 0.34], [1.46, 1.02, 0.46], [1.46, -1.02, 0.46]]) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.54, wz); axleG.add(wg);
    C(wg, 0.54, 0.54, w, M.tire, 0, 0, 0, Math.PI / 2, 0, 0, 22);
    C(wg, 0.30, 0.30, w + 0.02, M.rim, 0, 0, 0, Math.PI / 2, 0, 0, 14);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      B(wg, 0.07, 0.07, w + 0.04, M.steel, Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0);
    }
    wheels.push(wg);
  }
  B(gbxG, 1.18, 0.68, 0.92, M.pick,  1.96, 0.80, 0.52);

  // ── 4. airSuspensionKneeling (Front & Rear Air Bellows, Leveling Valves & Air Tank) ──
  const suspG = mkPart("airSuspensionKneeling", rig);
  const bellows = [];
  for (const [bx, bz] of [[-2.28, 0.78], [-2.28, -0.78], [1.46, 0.78], [1.46, -0.78]]) {
    const bg = new THREE.Group(); bg.position.set(bx, 0.66, bz); suspG.add(bg);
    C(bg, 0.17, 0.19, 0.34, M.bellow, 0, 0, 0, 0, 0, 0, 14);
    C(bg, 0.20, 0.20, 0.06, M.alum,   0, 0.17, 0);
    C(bg, 0.20, 0.20, 0.06, M.alum,   0, -0.17, 0);
    // Leveling valve beside bellows
    B(bg, 0.10, 0.12, 0.10, M.gold, 0.24, 0.08, 0);
    bellows.push(bg);
  }
  // Blue compressed-air reservoir tank mounted inboard of front axle
  C(suspG, 0.18, 0.18, 0.92, M.airTank, -1.62, 0.68, 0.62, 0, 0, Math.PI / 2, 16);
  B(suspG, 1.08, 0.64, 0.84, M.pick,    -1.92, 0.68, 0.96);

  // ── 5. retarderExhaustBrake (Hydraulic Driveline Retarder & Exhaust Brake) ──
  const retG = mkPart("retarderExhaustBrake", bodyRoot);
  C(retG, 0.25, 0.25, 0.34, M.ret,   2.02, 0.82, 0.42, 0, 0, Math.PI / 2, 18); // retarder stator/rotor drum
  C(retG, 0.11, 0.11, 0.56, M.steel, 2.52, 0.72, 0.56, 0, 0, Math.PI / 2);     // exhaust brake pipe
  const retRings = [];
  for (let i = 0; i < 2; i++) {
    const rm = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 20), rm);
    ring.position.set(2.02, 0.82, 0.66 + i * 0.10);
    retG.add(ring);
    retRings.push(ring);
  }
  B(retG, 0.86, 0.62, 0.78, M.pick,  2.14, 0.82, 0.98);

  // ── 6. underfloorLuggageBays (Pass-Through Bays, Parallelogram-Hinged Doors, Gas Struts & Suitcases) ──
  const lugG = mkPart("underfloorLuggageBays", bodyRoot);
  // Under-floor luggage deck & dividers
  B(lugG, 2.68, 0.08, 1.92, M.floor, -0.35, 0.60, 0);
  B(lugG, 0.08, 0.78, 1.90, M.steel, -1.68, 1.00, 0);
  B(lugG, 0.08, 0.78, 1.90, M.steel,  0.98, 1.00, 0);
  B(lugG, 0.06, 0.74, 1.88, M.steel, -0.35, 1.00, 0); // center bay partition
  // Two parallelogram-hinged luggage bay doors (swing outward & upward parallel to body)
  const lugDoors = [];
  const struts = [];
  for (const dx of [-1.02, 0.32]) {
    const dg = new THREE.Group(); dg.position.set(dx, 1.00, 1.08); lugG.add(dg);
    B(dg, 1.24, 0.76, 0.07, M.pearl,   0, 0, 0);
    B(dg, 1.24, 0.24, 0.09, M.blue,    0, -0.14, 0.01);
    B(dg, 1.24, 0.09, 0.09, M.crimson, 0,  0.04, 0.01);
    B(dg, 0.16, 0.06, 0.08, M.steel,   0, -0.26, 0.04); // recessed latch handle
    // Twin parallelogram linkage arms + gas strut
    const stL = B(lugG, 0.04, 0.42, 0.04, M.gold, dx - 0.48, 1.18, 0.98, 0.35, 0, 0);
    const stR = B(lugG, 0.04, 0.42, 0.04, M.gold, dx + 0.48, 1.18, 0.98, 0.35, 0, 0);
    lugDoors.push(dg);
    struts.push(stL, stR);
  }
  // Rolling suitcases that glide into the bays
  const suitcases = [];
  const bagSpecs = [
    [-1.18, 0.86, M.bag1], [-0.78, 0.84, M.bag2],
    [ 0.12, 0.86, M.bag3], [ 0.54, 0.84, M.bag1],
  ];
  for (const [bx, by, bm] of bagSpecs) {
    const bg = new THREE.Group(); bg.position.set(bx, by, 0.22); lugG.add(bg);
    B(bg, 0.30, 0.44, 0.22, bm, 0, 0, 0);
    B(bg, 0.14, 0.10, 0.04, M.steel, 0, 0.25, 0);
    suitcases.push({ g: bg, x0: bx });
  }
  B(lugG, 2.55, 0.82, 0.72, M.pick, -0.35, 0.98, 1.12);

  // ── 7. pneumaticPlugDoor (Curbside Outward-Swinging Pneumatic Plug Door & Actuator) ──
  const doorG = mkPart("pneumaticPlugDoor", bodyRoot);
  // Lit boarding steps inside stairwell
  B(doorG, 0.84, 0.08, 0.46, M.alum, -2.92, 0.62, 0.84);
  B(doorG, 0.84, 0.08, 0.44, M.alum, -2.92, 0.94, 0.64);
  B(doorG, 0.84, 0.08, 0.44, M.alum, -2.92, 1.26, 0.44);
  // Overhead pneumatic rotary/linear actuator
  C(doorG, 0.08, 0.08, 0.56, M.gold, -2.92, 2.66, 0.96, 0, 0, Math.PI / 2);
  // Outward-swinging plug door leaf
  const plugLeaf = new THREE.Group(); plugLeaf.position.set(-2.92, 1.62, 1.09); doorG.add(plugLeaf);
  B(plugLeaf, 0.82, 2.02, 0.07, M.pearl, 0, 0, 0);
  B(plugLeaf, 0.70, 1.02, 0.09, M.glass, 0, 0.34, 0);
  B(plugLeaf, 0.82, 0.32, 0.09, M.blue,  0, -0.52, 0.01);
  B(doorG, 0.96, 1.76, 0.58, M.pick, -2.92, 1.62, 1.18);

  // ── 8. highDeckCabinSeats (Raised High-Deck Floor, Reclining Seats, Belts & Passengers) ──
  const cabG = mkPart("highDeckCabinSeats", bodyRoot);
  B(cabG, 5.70, 0.09, 1.98, M.floor, 0.52, 1.44, 0); // raised high-deck cabin floor
  // 5 rows of two-by-two reclining seats (visible right through the cutaway!)
  for (let r = 0; r < 5; r++) {
    const sx = -1.75 + r * 1.06;
    for (const sz of [-0.66, -0.24, 0.52]) {
      B(cabG, 0.40, 0.12, 0.34, M.seat, sx, 1.68, sz); // cushion
      B(cabG, 0.10, 0.64, 0.34, M.seat, sx + 0.18, 1.98, sz, 0, 0, -0.20); // reclining backrest
      B(cabG, 0.06, 0.44, 0.04, M.belt, sx + 0.12, 1.96, sz + 0.10, 0, 0, -0.20); // seat belt
    }
  }
  // Boarding / disembarking passengers
  const paxList = [];
  for (let i = 0; i < 2; i++) {
    const pg = new THREE.Group(); pg.position.set(-2.92, 0.65, 1.75 + i * 0.48); cabG.add(pg);
    B(pg, 0.24, 0.52, 0.22, M.pax,  0, 0.26, 0);
    C(pg, 0.12, 0.12, 0.20, M.head, 0, 0.64, 0, 0, 0, 0, 12);
    paxList.push(pg);
  }
  B(cabG, 3.60, 0.96, 1.10, M.pick, -0.05, 1.96, 0.62);

  // ── 9. roofAcEvaporatorDucts (Roof-Mounted A/C Pod, Condenser Fans, Evaporator & Ceiling Ducts) ──
  const acG = mkPart("roofAcEvaporatorDucts", bodyRoot);
  B(acG, 2.84, 0.32, 1.44, M.acPod, 0.10, 3.20, 0); // aerodynamic roof HVAC housing
  B(acG, 2.66, 0.10, 1.16, M.rad,   0.10, 3.36, 0); // condenser coil grille
  const acFans = [];
  for (const fx of [-0.72, 0.10, 0.92]) {
    const fg = new THREE.Group(); fg.position.set(fx, 3.42, 0); acG.add(fg);
    C(fg, 0.28, 0.28, 0.04, M.steel, 0, 0, 0, 0, 0, 0, 16);
    B(fg, 0.46, 0.05, 0.08, M.alum, 0, 0.02, 0);
    B(fg, 0.08, 0.05, 0.46, M.alum, 0, 0.02, 0);
    acFans.push(fg);
  }
  // Twin interior ceiling A/C ducts + animated cool-air ribbons
  B(acG, 5.20, 0.14, 0.26, M.alum, 0.35, 2.86,  0.76);
  B(acG, 5.20, 0.14, 0.26, M.alum, 0.35, 2.86, -0.76);
  const airRibbons = [];
  for (let i = 0; i < 4; i++) {
    airRibbons.push(B(acG, 0.48, 0.06, 0.16, M.coolAir, -1.2 + i * 1.15, 2.66, 0.66));
  }
  B(acG, 3.10, 0.62, 1.66, M.pick, 0.10, 3.26, 0.18);

  // ── 10. emergencyHatchHammer (Emergency Roof Escape Hatch & Red Window Hammers) ──
  const emG = mkPart("emergencyHatchHammer", bodyRoot);
  // Roof escape hatch (rear roof, pops slightly open for visibility)
  B(emG, 0.78, 0.10, 0.76, M.pearl,  2.36, 3.14, 0, 0, 0, 0.10);
  B(emG, 0.66, 0.06, 0.64, M.hammer, 2.36, 3.19, 0, 0, 0, 0.10);
  // Bright-red emergency window-breaking hammers on cabin pillars
  for (const hx of [-1.25, 1.35]) {
    B(emG, 0.07, 0.26, 0.06, M.hammer, hx, 2.28,  0.96);
    B(emG, 0.18, 0.07, 0.07, M.hammer, hx, 2.40,  0.96);
  }
  B(emG, 1.24, 0.56, 1.12, M.pick, 2.36, 3.18, 0.18);

  // ── 11. driverCockpit (Lower-Deck Driver Seat, Steering Wheel, Dash & Retarder Stalk) ──
  const drvG = mkPart("driverCockpit", bodyRoot);
  B(drvG, 0.54, 0.14, 0.52, M.seat,  -2.98, 1.18, -0.52); // air-ride seat
  B(drvG, 0.12, 0.68, 0.48, M.seat,  -2.74, 1.54, -0.52);
  B(drvG, 0.44, 0.44, 1.12, M.steel, -3.44, 1.24, -0.34); // wraparound dashboard
  C(drvG, 0.20, 0.20, 0.05, M.bellow,-3.30, 1.54, -0.52, 0, 0, 0.55, 16); // steering wheel
  C(drvG, 0.04, 0.04, 0.42, M.steel, -3.38, 1.36, -0.52, 0, 0, 0.55);
  B(drvG, 0.24, 0.05, 0.05, M.gold,  -3.32, 1.48, -0.26); // retarder stalk
  B(drvG, 1.12, 0.96, 1.24, M.pick,  -3.16, 1.46, -0.28);

  // ── 12. sideMirrorsArms (Swept-Forward Coach Side Mirrors on Tubular Arms) ──
  const mirG = mkPart("sideMirrorsArms", bodyRoot);
  for (const sz of [1, -1]) {
    B(mirG, 0.66, 0.06, 0.06, M.steel, -3.96, 2.38, sz * 1.14, 0, sz * 0.20, 0); // upper swept arm
    B(mirG, 0.48, 0.05, 0.05, M.steel, -3.92, 2.12, sz * 1.14, 0, sz * 0.20, 0.22);
    B(mirG, 0.14, 0.48, 0.18, M.blue,  -4.26, 2.24, sz * 1.22); // mirror housing
    B(mirG, 0.03, 0.42, 0.14, M.alum,  -4.18, 2.24, sz * 1.22); // reflective face
  }
  B(mirG, 0.92, 0.78, 0.66, M.pick,  -4.12, 2.24, 1.22);

  // Dark high-contrast 3D step labels (light text on dark pill)
  const LABELS = [
    mkLabel40(RG, "1 · KNEEL & PLUG DOOR BOARDING",       "#38bdf8", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "2 · PARALLELOGRAM LUGGAGE BAYS",       "#60a5fa", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "3 · LEVEL UP & ROOF A/C COOLING",      "#22d3ee", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "4 · HIGHWAY CRUISE — REAR DRIVELINE",  "#4ade80", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "5 · DOWNHILL RETARDER & EXHAUST BRAKE","#fbbf24", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "6 · ARRIVE, KNEEL & UNLOAD",           "#a78bfa", 0.0, 0.74, 0, 0.24),
  ];

  // Generous close framing so this long tour coach stays large & crisp on desktop & mobile (37/37)
  const CAMS = [
    { t: [-0.10, 0.08, 0.02], r: 0.56, d: [ 0.68, 0.24, 0.88] },
    { t: [-0.02, 0.08, 0.04], r: 0.54, d: [ 0.54, 0.22, 0.94] },
    { t: [ 0.00, 0.10, 0.00], r: 0.58, d: [ 0.60, 0.30, 0.88] },
    { t: [ 0.10, 0.08, 0.02], r: 0.56, d: [ 0.76, 0.24, 0.84] },
    { t: [ 0.08, 0.08, 0.02], r: 0.55, d: [ 0.72, 0.22, 0.88] },
    { t: [-0.04, 0.08, 0.02], r: 0.56, d: [ 0.64, 0.24, 0.88] },
  ];
  const MCAMS = [
    { t: [-0.08, 0.06, 0.02], r: 0.56, d: [ 0.64, 0.26, 0.90] },
    { t: [-0.02, 0.06, 0.04], r: 0.54, d: [ 0.52, 0.24, 0.94] },
    { t: [ 0.00, 0.08, 0.00], r: 0.58, d: [ 0.58, 0.32, 0.88] },
    { t: [ 0.08, 0.06, 0.02], r: 0.56, d: [ 0.74, 0.26, 0.84] },
    { t: [ 0.06, 0.06, 0.02], r: 0.55, d: [ 0.70, 0.24, 0.88] },
    { t: [-0.04, 0.06, 0.02], r: 0.56, d: [ 0.62, 0.26, 0.90] },
  ];

  const hud = makeTourCoachHud();

  for (const [pid, rec] of Object.entries(K.parts)) {
    rec.obj.traverse((o) => { if (o.isMesh) { o.userData.part = pid; rec.meshes.push(o); } });
  }

  return {
    K, deskLift: 0.16, deskZoom: 1.52, mobZoom: 1.24,
    stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 0.96 : 1.48),
    closeup: "rearDieselRadiator", closeDir: [0.62, 0.24, 0.86],
    steps: COACH_STEPS, hud: hud.el,
    stepCam: (i) => {
      const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[Math.max(0, Math.min(5, i | 0))];
      return c && { target: c.t, r: c.r, dir: c.d };
    },
    explode: {
      monocoqueSpaceFrame:   [ 0.00,  0.42, -0.58],
      rearDieselRadiator:    [ 1.15, -0.10,  0.22],
      gearboxPropshaft:      [ 0.75, -0.52,  0.15],
      airSuspensionKneeling: [-0.65, -0.55,  0.25],
      retarderExhaustBrake:  [ 0.88, -0.32,  0.75],
      underfloorLuggageBays: [-0.15, -0.22,  0.98],
      pneumaticPlugDoor:     [-0.95,  0.10,  0.92],
      highDeckCabinSeats:    [ 0.05,  0.28,  0.65],
      roofAcEvaporatorDucts: [ 0.05,  0.96,  0.00],
      emergencyHatchHammer:  [ 0.78,  0.92,  0.15],
      driverCockpit:         [-1.15,  0.15, -0.18],
      sideMirrorsArms:       [-1.35,  0.55,  0.52],
    },
    animate(t) {
      const s = coachState(t);

      // 1. Kneeling & downhill grade pitch
      bodyRoot.position.y = -s.kneel * 0.22;
      bodyRoot.rotation.x = s.kneel * 0.045; // slight tilt toward curb when kneeling
      bodyRoot.rotation.z = s.grade * 0.065; // nose-down downhill grade
      bellows.forEach((b, i) => {
        const drop = s.kneel * (i % 2 === 0 ? 0.46 : 0.18);
        b.scale.y = 1 - drop;
        b.position.y = 0.66 - drop * 0.14;
      });

      // 2. Pneumatic outward-swinging plug entrance door
      plugLeaf.position.set(-2.92 - s.plugDoor * 0.74, 1.62, 1.09 + s.plugDoor * 0.28);

      // 3. Parallelogram-hinged luggage bay doors & gas struts
      lugDoors.forEach((d) => {
        d.position.y = 1.00 + s.lugDoor * 0.66;
        d.position.z = 1.08 + s.lugDoor * 0.36;
      });
      struts.forEach((st) => {
        st.rotation.x = 0.35 + s.lugDoor * 0.62;
      });

      // 4. Suitcases glide in/out of under-floor bays
      suitcases.forEach((sc, i) => {
        const prog = Math.max(0, Math.min(1, s.bags * 1.25 - i * 0.08));
        sc.g.position.z = 1.85 - prog * 1.62;
        sc.g.visible = s.st === 1 || s.st === 5 || prog > 0.1;
      });

      // 5. Passengers board & disembark
      paxList.forEach((pg, i) => {
        const prog = Math.max(0, Math.min(1, s.pax * 1.2 - i * 0.12));
        pg.position.z = 2.05 - prog * 1.65;
        pg.position.y = 0.42 + prog * 1.08;
        pg.visible = (s.st === 0 || s.st === 5) && prog < 0.96;
      });

      // 6. Roof A/C condenser fans & ceiling cool-air ribbons
      acFans.forEach((f) => { f.rotation.y += (0.04 + s.ac * 0.22); });
      M.coolAir.opacity = s.ac > 0.5 ? (s.ac - 0.5) * 1.3 : 0;
      airRibbons.forEach((rb, i) => {
        rb.visible = s.ac > 0.55;
        if (rb.visible) {
          const ph = (t * 1.6 + i * 0.25) % 1;
          rb.position.y = 2.74 - ph * 0.68;
          rb.position.z = 0.68 - ph * 0.24;
        }
      });

      // 7. Rear diesel fan, propshaft, wheels & highway dashes
      fanG.rotation.z += 0.08 + s.speed * 0.36;
      propSpin.rotation.x += s.speed * 0.42;
      wheels.forEach((w) => { w.rotation.z += s.speed * 0.22; });
      if (s.speed > 0.02) {
        const shift = (t * 0.36 * s.speed) % 0.115;
        roadDashes.forEach((d, i) => { d.position.x = (i - 4) * 0.115 + shift; });
      }

      // 8. Downhill retarder glow & torque rings
      M.ret.emissiveIntensity = 0.10 + s.retarder * 2.2;
      retRings.forEach((ring, i) => {
        ring.visible = s.retarder > 0.25;
        if (ring.visible) {
          const ph = (t * 2.4 + i * 0.5) % 1;
          ring.scale.setScalar(0.85 + ph * 0.85);
          ring.material.opacity = (1 - ph) * 0.82 * s.retarder;
        }
      });

      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);
      hud.draw(t);
    },
  };
}

// ── v117: Class C Camper Van / Motorhome (露營車 — camperVan) ──
export function buildCamperVan() {
  const K = new Kit();
  const RG = K.root;
  const mkPart = (id, par = RG) => {
    const gr = new THREE.Group();
    par.add(gr);
    K.parts[id] = { obj: gr, meshes: [] };
    return gr;
  };
  const B = (g, w, h, d, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
  };
  const C = (g, rt, rb, h, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 16) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
  };

  const M = {
    cream:   new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.30, metalness: 0.12 }),
    teal:    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.34, metalness: 0.18 }),
    sand:    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.42, metalness: 0.16 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.46, metalness: 0.64 }),
    alum:    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.66 }),
    wood:    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.66, metalness: 0.06 }),
    cush:    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.72, metalness: 0.04 }),
    matt:    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78, metalness: 0.02 }),
    canvas:  new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.80, metalness: 0.02 }),
    awning:  new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.72, metalness: 0.04, side: THREE.DoubleSide }),
    glass:   new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.46 }),
    tire:    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86, metalness: 0.05 }),
    rim:     new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.26, metalness: 0.78 }),
    solar:   new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.22, metalness: 0.55, emissive: 0x2563eb, emissiveIntensity: 0.15 }),
    batt:    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.38, metalness: 0.25, emissive: 0x22c55e, emissiveIntensity: 0.10 }),
    inv:     new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.34, metalness: 0.45, emissive: 0xfacc15, emissiveIntensity: 0.10 }),
    fresh:   new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.20 }),
    grey:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48, metalness: 0.25 }),
    heater:  new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.42, emissive: 0xef4444, emissiveIntensity: 0.10 }),
    water:   new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, emissive: 0x0ea5e9, emissiveIntensity: 0.9 }),
    lpg:     new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.38, metalness: 0.36 }),
    copper:  new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.76 }),
    flame:   new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0xf97316, emissiveIntensity: 1.8, transparent: true, opacity: 0.0 }),
    bath:    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.26, metalness: 0.12 }),
    ground:  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.90, metalness: 0.04 }),
    grass:   new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.92, metalness: 0.02 }),
    headLt:  new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.4 }),
    pick:    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  // Campsite pad + grass verge
  const padG = new THREE.Group(); RG.add(padG);
  B(padG, 0.96, 0.014, 0.46, M.ground, 0, -0.048, -0.04);
  B(padG, 0.96, 0.012, 0.18, M.grass,  0, -0.049,  0.26);

  // Scaled Class C rig (faces -X, curbside +Z)
  const rig = new THREE.Group();
  rig.scale.setScalar(0.104);
  rig.position.set(0.0, -0.04, 0);
  RG.add(rig);

  // ── 1. cabChassisFrame (Cab-Chassis, Ladder Frame, Wheels & Rear Axle) ──
  const cabG = mkPart("cabChassisFrame", rig);
  // Ladder frame rails & crossmembers
  B(cabG, 5.80, 0.14, 0.12, M.steel,  0.15, 0.56,  0.72);
  B(cabG, 5.80, 0.14, 0.12, M.steel,  0.15, 0.56, -0.72);
  for (let x = -2.4; x <= 2.8; x += 0.85) B(cabG, 0.10, 0.12, 1.48, M.steel, x, 0.56, 0);
  // Front cab (-X)
  B(cabG, 1.42, 0.92, 1.88, M.cream, -2.28, 1.08, 0);
  B(cabG, 0.55, 0.62, 1.84, M.cream, -2.92, 0.94, 0); // hood
  B(cabG, 0.10, 0.82, 1.78, M.glass, -2.56, 1.62, 0, 0, 0, -0.22); // windshield
  B(cabG, 0.08, 0.20, 0.32, M.headLt,-3.22, 0.92,  0.66);
  B(cabG, 0.08, 0.20, 0.32, M.headLt,-3.22, 0.92, -0.66);
  // Side mirrors
  B(cabG, 0.10, 0.28, 0.10, M.steel, -2.48, 1.56,  1.06);
  B(cabG, 0.10, 0.28, 0.10, M.steel, -2.48, 1.56, -1.06);
  // Front & rear axles + 4 wheels
  C(cabG, 0.08, 0.08, 1.92, M.steel, -2.18, 0.48, 0, Math.PI / 2, 0, 0);
  C(cabG, 0.09, 0.09, 1.92, M.steel,  1.45, 0.48, 0, Math.PI / 2, 0, 0);
  const wheels = [];
  for (const [wx, wz, w] of [[-2.18, 0.96, 0.30], [-2.18, -0.96, 0.30], [1.45, 0.96, 0.38], [1.45, -0.96, 0.38]]) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.48, wz); cabG.add(wg);
    C(wg, 0.48, 0.48, w, M.tire, 0, 0, 0, Math.PI / 2, 0, 0, 20);
    C(wg, 0.25, 0.25, w + 0.02, M.rim, 0, 0, 0, Math.PI / 2, 0, 0, 14);
    wheels.push(wg);
  }
  B(cabG, 1.68, 1.28, 2.02, M.pick, -2.52, 1.08, 0.12);

  // ── 2. grpLutonLivingBox (GRP Sandwich-Panel Living Box & Over-Cab Luton Bed) ──
  const boxG = mkPart("grpLutonLivingBox", rig);
  B(boxG, 4.50, 0.12, 2.12, M.steel,  0.72, 0.68,  0);     // living floor sub-deck
  // Far-side (-Z) insulated GRP wall + adventure teal/sand stripes
  B(boxG, 4.50, 2.08, 0.09, M.cream,  0.72, 1.76, -1.04);
  B(boxG, 4.50, 0.28, 0.11, M.teal,   0.72, 1.24, -1.05);
  B(boxG, 4.50, 0.10, 0.11, M.sand,   0.72, 1.44, -1.05);
  // Rear wall (+X) & roof front/rear surround (leaving center opening for pop-up roof)
  B(boxG, 0.10, 2.08, 2.12, M.cream,  2.96, 1.76,  0);
  B(boxG, 0.12, 0.28, 2.14, M.teal,   2.97, 1.24,  0);
  B(boxG, 1.25, 0.10, 2.12, M.cream,  2.36, 2.80,  0);
  // Iconic over-cab Luton bed alcove extending over the cab roof!
  B(boxG, 1.56, 0.88, 2.12, M.cream, -2.08, 2.40,  0);
  B(boxG, 1.58, 0.20, 2.14, M.teal,  -2.08, 2.14,  0);
  B(boxG, 1.32, 0.16, 1.86, M.matt,  -2.02, 2.14,  0.04); // Luton mattress visible from cutaway
  // Curbside (+Z) corner pillars (open middle cutaway for interior view)
  B(boxG, 0.62, 2.06, 0.09, M.cream, -1.24, 1.76,  1.04);
  B(boxG, 0.72, 2.06, 0.09, M.cream,  2.62, 1.76,  1.04);
  B(boxG, 0.72, 0.28, 0.11, M.teal,   2.62, 1.24,  1.05);
  B(boxG, 1.66, 0.98, 2.16, M.pick,  -2.08, 2.42,  0.12); // Luton pick target

  // ── 3. popUpRoofSection (Pop-Up Roof, Canvas Bellows & Lift Struts) ──
  const popG = mkPart("popUpRoofSection", rig);
  const popLid = new THREE.Group(); popLid.position.set(0.18, 2.84, 0); popG.add(popLid);
  B(popLid, 2.84, 0.10, 2.04, M.cream, 0, 0, 0);
  B(popLid, 2.86, 0.06, 2.06, M.teal,  0, -0.04, 0);
  const popCanvas = B(popG, 2.68, 0.56, 1.88, M.canvas, 0.18, 2.84, 0);
  popCanvas.scale.y = 0.02;
  B(popG, 2.74, 0.52, 2.06, M.pick, 0.18, 3.04, 0.10);

  // ── 4. levelingJacksEntryStep (4 Leveling Jacks, Entry Door & Electric Folding Step) ──
  const jackG = mkPart("levelingJacksEntryStep", rig);
  const jackLegs = [];
  for (const [jx, jz] of [[-1.18, 0.84], [-1.18, -0.84], [2.46, 0.84], [2.46, -0.84]]) {
    B(jackG, 0.14, 0.18, 0.14, M.steel, jx, 0.48, jz); // jack housing
    const leg = new THREE.Group(); leg.position.set(jx, 0.44, jz); jackG.add(leg);
    C(leg, 0.05, 0.05, 0.44, M.alum,  0, -0.22, 0);
    B(leg, 0.22, 0.05, 0.22, M.sand,  0, -0.44, 0); // footpad
    jackLegs.push(leg);
  }
  // Retractable curbside electric entry step below doorway
  const entryStep = new THREE.Group(); entryStep.position.set(-0.88, 0.44, 1.06); jackG.add(entryStep);
  B(entryStep, 0.68, 0.07, 0.34, M.alum,  0, 0, 0);
  B(entryStep, 0.68, 0.04, 0.05, M.sand,  0, 0.03, 0.16);
  B(jackG, 1.12, 0.72, 0.82, M.pick, -0.96, 0.46, 1.24);

  // ── 5. rollOutSideAwning (Cassette Roll-Out Side Awning & Support Legs) ──
  const awnG = mkPart("rollOutSideAwning", rig);
  B(awnG, 3.20, 0.14, 0.14, M.alum, 0.52, 2.74, 1.10); // cassette housing
  const awnSheet = B(awnG, 3.08, 0.04, 1.48, M.awning, 0.52, 2.72, 1.12);
  const awnLegL = C(awnG, 0.035, 0.035, 2.58, M.alum, -0.96, 1.42, 2.52);
  const awnLegR = C(awnG, 0.035, 0.035, 2.58, M.alum,  2.00, 1.42, 2.52);
  B(awnG, 3.24, 0.46, 0.88, M.pick, 0.52, 2.74, 1.46);

  // ── 6. solarBatteryInverter (Roof Solar Panel, MPPT Controller, Leisure Battery & Inverter) ──
  const solG = mkPart("solarBatteryInverter", rig);
  const solPanel = new THREE.Group(); solPanel.position.set(-0.12, 2.94, 0); solG.add(solPanel);
  B(solPanel, 1.48, 0.06, 1.18, M.solar, 0, 0, 0);
  B(solPanel, 1.52, 0.04, 1.22, M.alum,  0, -0.02, 0);
  // Interior LiFePO4 battery bank, MPPT controller & AC inverter under front dinette bench
  B(solG, 0.52, 0.34, 0.42, M.batt,  -0.78, 0.92, -0.58); // leisure battery
  B(solG, 0.26, 0.24, 0.12, M.fresh, -0.78, 1.28, -0.92); // MPPT controller
  B(solG, 0.42, 0.24, 0.34, M.inv,   -0.22, 0.90, -0.58); // AC inverter
  B(solG, 1.56, 0.48, 1.32, M.pick,  -0.12, 3.06,  0.14);

  // ── 7. roofAcVentFan (Roof-Mounted Camper A/C & Vent Fan) ──
  const acG = mkPart("roofAcVentFan", rig);
  B(acG, 0.96, 0.26, 0.88, M.cream, 2.08, 2.98, 0);
  B(acG, 0.84, 0.06, 0.72, M.steel, 2.08, 3.12, 0);
  const acFan = new THREE.Group(); acFan.position.set(2.08, 3.16, 0); acG.add(acFan);
  B(acFan, 0.44, 0.04, 0.09, M.alum, 0, 0, 0);
  B(acFan, 0.09, 0.04, 0.44, M.alum, 0, 0, 0);
  B(acG, 1.12, 0.48, 1.06, M.pick, 2.08, 3.04, 0.12);

  // ── 8. waterTanksPumpHeater (Fresh Tank, 12V Pump, Water Heater & Greywater Tank) ──
  const watG = mkPart("waterTanksPumpHeater", rig);
  B(watG, 0.92, 0.34, 0.62, M.fresh,  0.34, 0.48,  0.36); // fresh water tank
  C(watG, 0.10, 0.10, 0.24, M.steel,  0.92, 0.54,  0.48, 0, 0, Math.PI / 2); // 12V diaphragm pump
  C(watG, 0.18, 0.18, 0.42, M.heater, 1.24, 0.94, -0.66, 0, 0, Math.PI / 2); // water heater
  B(watG, 0.88, 0.26, 0.58, M.grey,   0.34, 0.42, -0.38); // greywater holding tank
  B(watG, 1.26, 0.56, 0.84, M.pick,   0.52, 0.48,  0.86);

  // ── 9. lpgLockerRegulator (LPG Cylinder Locker, Regulator & Copper Gas Line) ──
  const lpgG = mkPart("lpgLockerRegulator", rig);
  B(lpgG, 0.72, 0.68, 0.52, M.steel,  2.14, 1.04,  0.76); // vented exterior locker
  C(lpgG, 0.14, 0.14, 0.46, M.lpg,    2.02, 0.98,  0.78); // propane bottle 1
  C(lpgG, 0.14, 0.14, 0.46, M.lpg,    2.28, 0.98,  0.78); // propane bottle 2
  B(lpgG, 0.14, 0.10, 0.10, M.copper, 2.14, 1.32,  0.78); // pressure regulator
  C(lpgG, 0.025, 0.025, 0.88, M.copper, 1.66, 1.32, 0.72, 0, 0, Math.PI / 2); // copper line to hob
  B(lpgG, 0.92, 0.82, 0.72, M.pick,   2.14, 1.06,  1.06);

  // ── 10. kitchenGalleyUnit (Sink + Tap, 2-Burner LPG Hob + Pot & 12V Fridge) ──
  const kitG = mkPart("kitchenGalleyUnit", rig);
  B(kitG, 1.48, 0.82, 0.58, M.wood,   0.92, 1.16,  0.62); // galley cabinet
  B(kitG, 1.50, 0.06, 0.62, M.alum,   0.92, 1.58,  0.62); // countertop
  // Sink basin + gooseneck faucet + animated water stream
  B(kitG, 0.44, 0.05, 0.36, M.steel,  0.52, 1.61,  0.62);
  C(kitG, 0.025, 0.025, 0.24, M.alum, 0.52, 1.72,  0.76);
  const tapStream = C(kitG, 0.03, 0.03, 0.22, M.water, 0.52, 1.70, 0.66);
  // 2-burner LPG hob + animated cooking flame + pot
  C(kitG, 0.11, 0.11, 0.03, M.steel,  1.16, 1.62,  0.62);
  C(kitG, 0.11, 0.11, 0.03, M.steel,  1.44, 1.62,  0.62);
  const flame1 = C(kitG, 0.09, 0.11, 0.09, M.flame, 1.16, 1.68, 0.62);
  const flame2 = C(kitG, 0.09, 0.11, 0.09, M.flame, 1.44, 1.68, 0.62);
  C(kitG, 0.12, 0.11, 0.14, M.alum,   1.16, 1.74,  0.62); // cooking pot
  // 12V upright fridge beside galley
  B(kitG, 0.48, 0.88, 0.54, M.alum,   1.76, 1.20, -0.58);
  B(kitG, 1.44, 0.96, 0.82, M.pick,   0.98, 1.42,  0.96);

  // ── 11. convertibleDinetteBed (Booth Benches & Drop-Down Convertible Dinette Table) ──
  const dinG = mkPart("convertibleDinetteBed", rig);
  // Facing benches
  B(dinG, 0.46, 0.42, 0.86, M.cush,  -0.96, 0.96, -0.34);
  B(dinG, 0.10, 0.58, 0.86, M.cush,  -1.16, 1.38, -0.34);
  B(dinG, 0.46, 0.42, 0.86, M.cush,   0.26, 0.96, -0.34);
  B(dinG, 0.10, 0.58, 0.86, M.cush,   0.46, 1.38, -0.34);
  // Drop-down dinette table (drops flush to form a double bed in Step 6!)
  const dinTable = new THREE.Group(); dinTable.position.set(-0.35, 1.42, -0.34); dinG.add(dinTable);
  B(dinTable, 0.72, 0.06, 0.82, M.wood,  0, 0, 0);
  C(dinTable, 0.04, 0.04, 0.64, M.steel, 0, -0.34, 0);
  const bedPad = B(dinG, 1.46, 0.14, 0.86, M.matt, -0.35, 1.22, -0.34);
  bedPad.visible = false;
  B(dinG, 1.48, 0.92, 1.02, M.pick,  -0.35, 1.44,  0.34);

  // ── 12. wetBathCassetteToilet (Enclosed Wet Bath & Exterior Cassette Toilet) ──
  const bathG = mkPart("wetBathCassetteToilet", rig);
  B(bathG, 0.96, 1.94, 0.96, M.bath,  2.38, 1.72, -0.46);
  B(bathG, 0.34, 0.36, 0.38, M.cream, 2.38, 0.94, -0.26); // cassette toilet seat
  B(bathG, 0.42, 0.28, 0.24, M.grey,  2.42, 0.88, -0.82); // removable cassette tank
  B(bathG, 0.96, 1.32, 0.96, M.pick,  2.68, 1.98,  1.06);

  // Dark high-contrast 3D step labels
  const LABELS = [
    mkLabel40(RG, "1 · ARRIVE & DEPLOY LEVELING JACKS",      "#2dd4bf", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "2 · ROOF SOLAR, MPPT & AC INVERTER",      "#facc15", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "3 · ROLL OUT AWNING, STEP & POP-UP ROOF", "#38bdf8", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "4 · WATER PUMP, HEATER & RUNNING TAP",    "#22d3ee", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "5 · LPG REGULATOR & 2-BURNER COOKING",    "#fb923c", 0.0, 0.74, 0, 0.24),
    mkLabel40(RG, "6 · DINETTE BED, STOW ALL & DEPART",      "#a5b4fc", 0.0, 0.74, 0, 0.24),
  ];

  // Generous framing keeping camper large & cleanly above HUD (37/37 desktop & mobile)
  const CAMS = [
    { t: [-0.04, 0.10, 0.02], r: 0.52, d: [ 0.64, 0.24, 0.88] },
    { t: [-0.02, 0.14, 0.00], r: 0.54, d: [ 0.58, 0.34, 0.86] },
    { t: [ 0.02, 0.14, 0.06], r: 0.56, d: [ 0.62, 0.26, 0.88] },
    { t: [ 0.06, 0.10, 0.04], r: 0.50, d: [ 0.52, 0.24, 0.92] },
    { t: [ 0.10, 0.10, 0.04], r: 0.50, d: [ 0.58, 0.24, 0.90] },
    { t: [ 0.00, 0.10, 0.02], r: 0.54, d: [ 0.66, 0.24, 0.86] },
  ];
  const MCAMS = [
    { t: [-0.02, 0.08, 0.02], r: 0.52, d: [ 0.62, 0.26, 0.90] },
    { t: [-0.02, 0.12, 0.00], r: 0.54, d: [ 0.56, 0.34, 0.88] },
    { t: [ 0.02, 0.12, 0.06], r: 0.56, d: [ 0.60, 0.28, 0.88] },
    { t: [ 0.05, 0.08, 0.04], r: 0.50, d: [ 0.50, 0.26, 0.92] },
    { t: [ 0.08, 0.08, 0.04], r: 0.50, d: [ 0.56, 0.26, 0.90] },
    { t: [ 0.00, 0.08, 0.02], r: 0.54, d: [ 0.64, 0.26, 0.88] },
  ];

  const hud = makeCamperVanHud();

  for (const [pid, rec] of Object.entries(K.parts)) {
    rec.obj.traverse((o) => { if (o.isMesh) { o.userData.part = pid; rec.meshes.push(o); } });
  }

  return {
    K, deskLift: 0.15, deskZoom: 1.50, mobZoom: 1.24,
    stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 0.98 : 1.50),
    closeup: "kitchenGalleyUnit", closeDir: [0.54, 0.26, 0.92],
    steps: CAMPER_STEPS, hud: hud.el,
    stepCam: (i) => {
      const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[Math.max(0, Math.min(5, i | 0))];
      return c && { target: c.t, r: c.r, dir: c.d };
    },
    explode: {
      cabChassisFrame:       [-1.05, -0.30,  0.00],
      grpLutonLivingBox:     [-0.25,  0.48, -0.58],
      popUpRoofSection:      [ 0.10,  1.05,  0.00],
      levelingJacksEntryStep:[-0.55, -0.62,  0.65],
      rollOutSideAwning:     [ 0.25,  0.55,  1.15],
      solarBatteryInverter:  [-0.25,  0.92, -0.45],
      roofAcVentFan:         [ 0.88,  0.96,  0.00],
      waterTanksPumpHeater:  [ 0.25, -0.68,  0.32],
      lpgLockerRegulator:    [ 0.98, -0.20,  0.88],
      kitchenGalleyUnit:     [ 0.35,  0.12,  0.95],
      convertibleDinetteBed: [-0.25,  0.18, -0.78],
      wetBathCassetteToilet: [ 1.05,  0.22, -0.62],
    },
    animate(t) {
      const s = camperState(t);

      // Step 1: Leveling jacks deploy
      jackLegs.forEach((leg) => { leg.scale.y = 0.25 + s.jacks * 0.78; });

      // Step 2: Solar panel, leisure battery & inverter glow
      M.solar.emissiveIntensity = 0.15 + s.solar * 1.4;
      M.batt.emissiveIntensity  = 0.10 + s.solar * 1.2;
      M.inv.emissiveIntensity   = 0.10 + s.inv * 1.8;

      // Step 3: Roll-out awning, electric entry step & pop-up roof
      awnSheet.scale.z = Math.max(0.05, s.awning);
      awnSheet.position.z = 1.12 + s.awning * 0.72;
      awnLegL.visible = s.awning > 0.35;
      awnLegR.visible = s.awning > 0.35;
      entryStep.position.z = 1.06 + s.step * 0.32;
      popLid.position.y = 2.84 + s.popup * 0.54;
      solPanel.position.y = 2.94 + s.popup * 0.54;
      popCanvas.scale.y = Math.max(0.02, s.popup);
      popCanvas.position.y = 2.84 + s.popup * 0.27;
      acFan.rotation.y += 0.08 + s.inv * 0.16;

      // Step 4: Water pump, heater & running sink tap
      M.heater.emissiveIntensity = 0.10 + s.water * 1.8;
      M.water.opacity = s.water > 0.2 ? 0.78 : 0.0;
      tapStream.visible = s.water > 0.2;

      // Step 5: LPG hob flames
      M.flame.opacity = s.lpg > 0.2 ? (0.72 + 0.22 * Math.sin(t * 24)) : 0.0;
      flame1.visible = s.lpg > 0.2;
      flame2.visible = s.lpg > 0.2;

      // Step 6: Dinette converts to bed, then stows & drives off
      dinTable.position.y = 1.42 - s.bed * 0.34;
      bedPad.visible = s.bed > 0.45;
      if (s.drive > 0.02) {
        wheels.forEach((w) => { w.rotation.z += s.drive * 0.24; });
      }

      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);
      hud.draw(t);
    },
  };
}

// ── v118: Electric Pallet Truck (電動搬運車 — electricPalletTruck) ──
export function buildElectricPalletTruck() {
  const K = new Kit();
  const RG = K.root;
  const mkPart = (id, par = RG) => {
    const gr = new THREE.Group();
    par.add(gr);
    K.parts[id] = { obj: gr, meshes: [] };
    return gr;
  };
  const B = (g, w, h, d, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
  };
  const C = (g, rt, rb, h, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 16) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
  };

  const M = {
    orange:  new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.32, metalness: 0.24 }),
    charc:   new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.56 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.68 }),
    alum:    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.30, metalness: 0.72 }),
    poly:    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.52, metalness: 0.14 }), // polyurethane drive/load wheels
    motor:   new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.58 }),
    brake:   new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.50, emissive: 0xef4444, emissiveIntensity: 0.15 }),
    batt:    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.36, metalness: 0.28, emissive: 0x3b82f6, emissiveIntensity: 0.10 }),
    ander:   new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.20, emissive: 0xef4444, emissiveIntensity: 0.10 }),
    mosfet:  new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.30, metalness: 0.70, emissive: 0x22c55e, emissiveIntensity: 0.08 }),
    copper:  new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.80 }),
    oil:     new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.24, metalness: 0.10, transparent: true, opacity: 0.78 }),
    rod:     new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.62 }),
    belly:   new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.30, metalness: 0.18, emissive: 0xdc2626, emissiveIntensity: 0.20 }),
    bdi:     new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.25, metalness: 0.10, emissive: 0x4ade80, emissiveIntensity: 0.20 }),
    wood:    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.76, metalness: 0.04 }),
    carton:  new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.70, metalness: 0.05 }),
    strap:   new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55, metalness: 0.10 }),
    floor:   new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.84, metalness: 0.06 }),
    lane:    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.60 }),
    pick:    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  // Warehouse concrete floor slab with yellow safety aisle lines
  const flrG = new THREE.Group(); RG.add(flrG);
  B(flrG, 1.06, 0.014, 0.54, M.floor, 0, -0.048, 0);
  B(flrG, 1.02, 0.004, 0.014, M.lane, 0, -0.040,  0.22);
  B(flrG, 1.02, 0.004, 0.014, M.lane, 0, -0.040, -0.22);

  // Scaled rig (operator platform at -X, power unit center-left, twin forks extend toward +X!)
  const rig = new THREE.Group();
  rig.scale.setScalar(0.145);
  rig.position.set(-0.02, -0.04, 0);
  RG.add(rig);

  // Moving truck root (slides forward into pallet during Step 2 & pulls back in Step 6)
  const truckRoot = new THREE.Group();
  rig.add(truckRoot);

  // ── 1. steelChassisHousing (Welded Steel Chassis & Cutaway Drive-Unit Housing) ──
  const chasG = mkPart("steelChassisHousing", truckRoot);
  // Lower heavy steel skirt & rear bumper
  B(chasG, 1.48, 0.36, 1.38, M.charc,  -1.16, 0.30,  0);
  // Rear & far-side (-Z) safety-orange power-unit hood (curbside +Z open cutaway!)
  B(chasG, 1.42, 0.94, 0.09, M.orange, -1.16, 0.92, -0.68);
  B(chasG, 0.12, 0.96, 1.40, M.orange, -1.86, 0.92,  0);
  B(chasG, 0.14, 1.04, 1.38, M.orange, -0.44, 0.96,  0); // fork-side steel bulkhead / backrest
  // Top deck surround
  B(chasG, 1.42, 0.08, 0.56, M.orange, -1.16, 1.40, -0.42);
  B(chasG, 1.18, 0.68, 0.58, M.pick,   -1.82, 0.92,  0.22);

  // ── 2. acDriveMotorBrake (Vertical AC Drive Motor, Gearbox, Steered PU Wheel & EM Brake) ──
  const drvG = mkPart("acDriveMotorBrake", truckRoot);
  const steerCol = new THREE.Group(); steerCol.position.set(-1.46, 0.56, 0); drvG.add(steerCol);
  // Vertical AC drive motor
  C(steerCol, 0.22, 0.22, 0.50, M.motor, 0, 0.32, 0, 0, 0, 0, 18);
  // Top-mounted spring-applied electromagnetic brake
  C(steerCol, 0.18, 0.18, 0.14, M.brake, 0, 0.64, 0, 0, 0, 0, 16);
  // Reduction gearbox housing
  B(steerCol, 0.32, 0.24, 0.28, M.alum,  0, -0.02, 0);
  // Steered polyurethane drive wheel
  const driveWheel = new THREE.Group(); driveWheel.position.set(0, -0.26, 0); steerCol.add(driveWheel);
  C(driveWheel, 0.28, 0.28, 0.18, M.poly,  0, 0, 0, Math.PI / 2, 0, 0, 20);
  C(driveWheel, 0.14, 0.14, 0.20, M.steel, 0, 0, 0, Math.PI / 2, 0, 0, 14);
  B(drvG, 0.72, 0.92, 0.72, M.pick, -1.46, 0.68, 0.36);

  // ── 3. casterStabilizers (Twin Spring-Loaded Swivel Caster Stabilizer Wheels) ──
  const casG = mkPart("casterStabilizers", truckRoot);
  for (const sz of [0.54, -0.54]) {
    C(casG, 0.08, 0.08, 0.20, M.steel, -1.48, 0.30, sz); // spring strut
    B(casG, 0.16, 0.10, 0.12, M.alum,  -1.48, 0.18, sz); // swivel fork
    C(casG, 0.12, 0.12, 0.09, M.poly,  -1.48, 0.12, sz, Math.PI / 2, 0, 0, 14);
  }
  B(casG, 0.56, 0.44, 0.52, M.pick, -1.48, 0.22, 0.76);

  // ── 4. tillerControlHead (Spring-Return Tiller Arm, Throttle, Belly-Reverse Button & Horn) ──
  const tilG = mkPart("tillerControlHead", truckRoot);
  const tilPivot = new THREE.Group(); tilPivot.position.set(-1.52, 1.38, 0); tilG.add(tilPivot);
  // Tiller tubular shaft
  C(tilPivot, 0.055, 0.065, 1.18, M.charc, 0, 0.58, 0, 0, 0, 0.14);
  // Ergonomic butterfly control head
  const headG = new THREE.Group(); headG.position.set(-0.16, 1.16, 0); tilPivot.add(headG);
  B(headG, 0.22, 0.18, 0.66, M.charc, 0, 0, 0);
  // Twin butterfly thumb throttles + lift/lower rockers
  C(headG, 0.06, 0.06, 0.14, M.orange, 0.02, 0.08,  0.18, Math.PI / 2, 0, 0);
  C(headG, 0.06, 0.06, 0.14, M.orange, 0.02, 0.08, -0.18, Math.PI / 2, 0, 0);
  // Red belly-reverse safety switch facing operator (-X)!
  const bellyBtn = B(headG, 0.10, 0.16, 0.22, M.belly, -0.14, 0.02, 0);
  B(tilG, 0.78, 1.24, 0.86, M.pick, -1.78, 2.24, 0.08);

  // ── 5. tractionBatteryCharger (Traction Battery Box, Anderson Connector & Onboard Charger) ──
  const batG = mkPart("tractionBatteryCharger", truckRoot);
  B(batG, 0.72, 0.74, 1.06, M.batt,  -0.86, 0.88, -0.04); // 24V/48V battery pack
  B(batG, 0.66, 0.08, 0.96, M.charc, -0.86, 1.28, -0.04); // cell bus cover
  // Red Anderson quick-disconnect plug
  B(batG, 0.14, 0.10, 0.18, M.ander, -0.86, 1.36,  0.34);
  // Onboard charger cable (appears & connects during Step 6)
  const chgPlug = new THREE.Group(); chgPlug.position.set(-0.86, 1.48, 0.66); batG.add(chgPlug);
  B(chgPlug, 0.24, 0.16, 0.22, M.charc, 0, 0, 0);
  B(chgPlug, 0.12, 0.08, 0.26, M.ander, 0, -0.06, -0.20);
  B(batG, 0.86, 0.88, 0.92, M.pick, -0.86, 0.96, 0.44);

  // ── 6. mosfetControllerContactor (MOSFET AC Inverter Controller & Main Contactor) ──
  const ctlG = mkPart("mosfetControllerContactor", truckRoot);
  B(ctlG, 0.36, 0.42, 0.24, M.mosfet, -1.36, 1.04, 0.48); // finned MOSFET inverter
  for (let i = 0; i < 4; i++) B(ctlG, 0.34, 0.03, 0.04, M.alum, -1.36, 0.90 + i * 0.09, 0.61);
  // Heavy-duty main contactor & copper busbars
  C(ctlG, 0.08, 0.08, 0.20, M.charc,  -1.08, 1.04, 0.56);
  B(ctlG, 0.28, 0.04, 0.04, M.copper, -1.20, 1.14, 0.56);
  B(ctlG, 0.64, 0.56, 0.52, M.pick,   -1.26, 1.06, 0.68);

  // ── 7. hydraulicLiftPump (Hydraulic Pump Motor, Oil Reservoir & Vertical Lift Cylinder) ──
  const hydG = mkPart("hydraulicLiftPump", truckRoot);
  C(hydG, 0.13, 0.13, 0.34, M.steel, -0.62, 0.72,  0.46); // pump motor
  C(hydG, 0.12, 0.12, 0.28, M.oil,   -0.62, 1.04,  0.46); // translucent oil reservoir
  // Vertical single-acting hydraulic lift cylinder
  C(hydG, 0.11, 0.11, 0.64, M.charc, -0.44, 0.84,  0.00);
  const cylRod = C(hydG, 0.065, 0.065, 0.54, M.alum, -0.44, 1.14, 0.00);
  B(hydG, 0.66, 0.76, 0.68, M.pick,  -0.56, 0.88,  0.64);

  // ── 8. forkLiftLinkage (Bellcranks, Torsion Bar & Internal Fork Push Rods) ──
  const lnkG = mkPart("forkLiftLinkage", truckRoot);
  // Rear torsion bar & bellcrank arms driven by lift cylinder
  C(lnkG, 0.06, 0.06, 1.12, M.rod, -0.32, 0.42, 0, Math.PI / 2, 0, 0);
  const pushRods = [];
  for (const fz of [0.38, -0.38]) {
    B(lnkG, 0.26, 0.10, 0.08, M.rod, -0.26, 0.46, fz); // bellcrank
    const pr = B(lnkG, 1.88, 0.055, 0.055, M.rod, 0.72, 0.16, fz); // push rod through fork channel
    pushRods.push(pr);
  }
  B(lnkG, 1.24, 0.42, 0.52, M.pick, 0.48, 0.24, 0.54);

  // ── 9. twinForksRollers (Twin Low-Lift Forks, Pivoting Load-Roller Bogies & Entry Rollers) ──
  const frkG = mkPart("twinForksRollers", truckRoot);
  const forkLiftGrp = new THREE.Group(); frkG.add(forkLiftGrp);
  const bogies = [];
  for (const fz of [0.38, -0.38]) {
    // Low-profile tapered steel fork blade
    B(forkLiftGrp, 2.38, 0.12, 0.30, M.orange, 0.82, 0.18, fz);
    B(forkLiftGrp, 0.26, 0.08, 0.28, M.orange, 2.10, 0.15, fz, 0, 0, -0.14); // tapered entry tip
    // Entry/exit nylon tip roller
    C(forkLiftGrp, 0.045, 0.045, 0.22, M.alum, 2.12, 0.10, fz, Math.PI / 2, 0, 0, 12);
    // Pivoting tandem load-roller bogie (swings DOWN to lift forks!)
    const bog = new THREE.Group(); bog.position.set(1.68, 0.14, fz); frkG.add(bog);
    B(bog, 0.36, 0.07, 0.24, M.steel, 0, -0.04, 0);
    C(bog, 0.09, 0.09, 0.22, M.poly, -0.10, -0.06, 0, Math.PI / 2, 0, 0, 14);
    C(bog, 0.09, 0.09, 0.22, M.poly,  0.10, -0.06, 0, Math.PI / 2, 0, 0, 14);
    bogies.push(bog);
  }
  B(frkG, 1.38, 0.44, 0.62, M.pick, 1.62, 0.24, 0.56);

  // ── 10. standOnPlatformArms (Fold-Down Stand-On Operator Platform & Folding Side Arms) ──
  const pltG = mkPart("standOnPlatformArms", truckRoot);
  B(pltG, 0.82, 0.10, 1.06, M.charc, -2.32, 0.22, 0); // cushioned anti-slip platform
  B(pltG, 0.72, 0.04, 0.94, M.steel, -2.32, 0.28, 0);
  // Twin folding padded side protection arms
  for (const sz of [0.58, -0.58]) {
    B(pltG, 0.92, 0.08, 0.08, M.charc, -2.26, 1.24, sz);
    B(pltG, 0.08, 0.52, 0.08, M.steel, -1.86, 1.02, sz);
    B(pltG, 0.08, 0.30, 0.08, M.orange,-2.68, 1.12, sz);
  }
  B(pltG, 0.96, 1.16, 1.24, M.pick, -2.38, 0.74, 0.24);

  // ── 11. bdiKeySwitch (Battery Discharge Indicator Gauge, Key Switch & E-Stop) ──
  const bdiG = mkPart("bdiKeySwitch", truckRoot);
  B(bdiG, 0.46, 0.12, 0.56, M.charc, -1.24, 1.48,  0.04); // top instrument bezel
  const bdiBar = B(bdiG, 0.18, 0.04, 0.32, M.bdi, -1.22, 1.55, 0.04); // green BDI LED bar
  C(bdiG, 0.06, 0.06, 0.10, M.belly, -1.08, 1.56,  0.18); // red E-stop mushroom
  C(bdiG, 0.035, 0.035, 0.08, M.alum,-1.08, 1.56, -0.12); // key switch
  B(bdiG, 0.64, 0.42, 0.72, M.pick,  -1.22, 1.58,  0.14);

  // ── 12. warehousePalletLoad (Wooden Warehouse Pallet & Strapped Cargo Cartons) ──
  const palG = mkPart("warehousePalletLoad", rig);
  const palletObj = new THREE.Group(); palletObj.position.set(1.18, 0.0, 0); palG.add(palletObj);
  // Wooden pallet deckboards & stringers
  B(palletObj, 1.72, 0.06, 1.46, M.wood, 0, 0.24, 0);
  for (const pz of [-0.62, 0, 0.62]) B(palletObj, 1.72, 0.20, 0.14, M.wood, 0, 0.10, pz);
  // Stacked warehouse cartons + blue straps
  B(palletObj, 1.52, 0.72, 1.28, M.carton, 0, 0.64, 0);
  B(palletObj, 1.38, 0.52, 1.18, M.carton, 0, 1.26, 0);
  B(palletObj, 1.54, 1.26, 0.07, M.strap,  0, 0.92,  0.34);
  B(palletObj, 1.54, 1.26, 0.07, M.strap,  0, 0.92, -0.34);
  B(palG, 1.66, 1.38, 1.44, M.pick, 1.24, 0.96, 0.12);

  // Dark high-contrast 3D step labels
  const LABELS = [
    mkLabel40(RG, "1 · KEY ON — BATTERY POWERS CONTROLLER",   "#60a5fa", 0.0, 0.70, 0, 0.24),
    mkLabel40(RG, "2 · TILT TILLER — RELEASE BRAKE & ENTER",  "#2dd4bf", 0.0, 0.70, 0, 0.24),
    mkLabel40(RG, "3 · HYDRAULIC LIFT — LINKAGE RAISES FORKS","#fb923c", 0.0, 0.70, 0, 0.24),
    mkLabel40(RG, "4 · TRAVEL, STEER DRIVE WHEEL & REGEN",    "#4ade80", 0.0, 0.70, 0, 0.24),
    mkLabel40(RG, "5 · BELLY-REVERSE SAFETY SWITCH TRIGGERS", "#f87171", 0.0, 0.70, 0, 0.24),
    mkLabel40(RG, "6 · LOWER FORKS, RELEASE & CHARGE",        "#c084fc", 0.0, 0.70, 0, 0.24),
  ];

  // Generous close framing keeping pallet truck large & cleanly above HUD (37/37 desktop & mobile)
  const CAMS = [
    { t: [-0.08, 0.12, 0.02], r: 0.50, d: [ 0.62, 0.26, 0.88] },
    { t: [-0.02, 0.12, 0.02], r: 0.52, d: [ 0.58, 0.24, 0.90] },
    { t: [ 0.08, 0.10, 0.02], r: 0.50, d: [ 0.56, 0.22, 0.92] },
    { t: [ 0.00, 0.12, 0.02], r: 0.52, d: [ 0.64, 0.26, 0.86] },
    { t: [-0.10, 0.16, 0.02], r: 0.48, d: [ 0.68, 0.24, 0.86] },
    { t: [-0.04, 0.12, 0.02], r: 0.52, d: [ 0.60, 0.26, 0.88] },
  ];
  const MCAMS = [
    { t: [-0.06, 0.10, 0.02], r: 0.50, d: [ 0.60, 0.28, 0.90] },
    { t: [-0.02, 0.10, 0.02], r: 0.52, d: [ 0.56, 0.26, 0.90] },
    { t: [ 0.06, 0.08, 0.02], r: 0.50, d: [ 0.54, 0.24, 0.92] },
    { t: [ 0.00, 0.10, 0.02], r: 0.52, d: [ 0.62, 0.28, 0.88] },
    { t: [-0.08, 0.14, 0.02], r: 0.48, d: [ 0.66, 0.26, 0.88] },
    { t: [-0.04, 0.10, 0.02], r: 0.52, d: [ 0.58, 0.28, 0.90] },
  ];

  const hud = makeElectricPalletTruckHud();

  for (const [pid, rec] of Object.entries(K.parts)) {
    rec.obj.traverse((o) => { if (o.isMesh) { o.userData.part = pid; rec.meshes.push(o); } });
  }

  return {
    K, deskLift: 0.15, deskZoom: 1.50, mobZoom: 1.24,
    stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 0.98 : 1.50),
    closeup: "acDriveMotorBrake", closeDir: [0.58, 0.26, 0.90],
    steps: PALLET_STEPS, hud: hud.el,
    stepCam: (i) => {
      const c = (typeof window !== "undefined" && window.innerWidth <= 860 ? MCAMS : CAMS)[Math.max(0, Math.min(5, i | 0))];
      return c && { target: c.t, r: c.r, dir: c.d };
    },
    explode: {
      steelChassisHousing:       [-0.65,  0.38, -0.58],
      acDriveMotorBrake:         [-0.65, -0.52,  0.22],
      casterStabilizers:         [-0.78, -0.62,  0.75],
      tillerControlHead:         [-1.05,  0.92,  0.00],
      tractionBatteryCharger:    [-0.18,  0.88, -0.32],
      mosfetControllerContactor: [-0.55,  0.42,  0.96],
      hydraulicLiftPump:         [ 0.05,  0.36,  0.92],
      forkLiftLinkage:           [ 0.48, -0.46,  0.35],
      twinForksRollers:          [ 0.92, -0.24,  0.52],
      standOnPlatformArms:       [-1.32,  0.08,  0.18],
      bdiKeySwitch:              [-0.45,  1.04,  0.12],
      warehousePalletLoad:       [ 1.18,  0.62,  0.00],
    },
    animate(t) {
      const s = palletState(t);

      // Step 1: Key on -> BDI lights up, battery & controller energize
      M.bdi.emissiveIntensity = 0.15 + s.power * 2.2;
      M.batt.emissiveIntensity = 0.08 + s.power * 0.8 + s.charge * 1.4;
      M.mosfet.emissiveIntensity = 0.06 + s.power * 0.45 + s.regen * 2.0;

      // Step 2 & 4: Tiller tilt (releases EM dead-man brake) + steering + drive into pallet
      tilPivot.rotation.z = s.tiller * 0.62;
      tilPivot.rotation.y = s.steer;
      steerCol.rotation.y = s.steer;
      M.brake.emissiveIntensity = s.brakeOff > 0.5 ? 0.10 : 1.6;
      truckRoot.position.x = -0.58 + s.enter * 0.58 + (s.st === 4 ? (s.belly > 0.2 ? 0.22 : -0.18) : 0);
      if (Math.abs(s.drive) > 0.02) {
        driveWheel.rotation.z -= s.drive * 0.28;
      }

      // Step 3: Hydraulic cylinder pushes linkage rods -> load rollers pivot down -> forks & pallet rise!
      cylRod.position.y = 1.14 + s.lift * 0.24;
      pushRods.forEach((pr) => { pr.position.x = 0.72 + s.lift * 0.16; });
      bogies.forEach((bog) => { bog.rotation.z = -s.lift * 0.52; });
      forkLiftGrp.position.y = s.lift * 0.28;
      palletObj.position.y = s.lift * 0.28;
      palletObj.position.x = 1.18 + (s.st === 4 ? (s.belly > 0.2 ? 0.22 : -0.18) : 0);

      // Step 5: Belly-reverse safety button flashes bright red
      M.belly.emissiveIntensity = s.belly > 0.2 ? (1.4 + 1.2 * Math.sin(t * 28)) : 0.20;
      bellyBtn.position.x = -0.14 + s.belly * 0.05;

      // Step 6: Onboard Anderson charger plugs in
      chgPlug.visible = s.charge > 0.08;
      chgPlug.position.z = 0.88 - s.charge * 0.34;
      M.ander.emissiveIntensity = 0.10 + s.charge * 2.0;

      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);
      hud.draw(t);
    },
  };
}


// ═══ v119: AIRPORT BAGGAGE TRACTOR & 3-DOLLY TRAIN (行李牽引車) ═══
export function buildBaggageTractor() {
  const K = new Kit();
  const root = K.root;

  const SC = 0.068;
  const rig = new THREE.Group();
  rig.scale.setScalar(SC);
  rig.position.set(0.0, -0.02, 0);
  root.add(rig);

  const M = {
    yellow:   new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.22 }),
    white:    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.14 }),
    bodyCut:  new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.25, metalness: 0.18, transparent: true, opacity: 0.32, side: THREE.DoubleSide }),
    dark:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.50 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.65 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.40, metalness: 0.74 }),
    galv:     new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.78 }),
    chrome:   new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.90 }),
    tire:     new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.06 }),
    rim:      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.68 }),
    battBlue: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.34, metalness: 0.36 }),
    motorGrn: new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.34, metalness: 0.52 }),
    copper:   new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.82 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.32 }),
    amber:    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.18, metalness: 0.18, emissive: 0xf59e0b, emissiveIntensity: 0.2 }),
    headLt:   new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.15, metalness: 0.10, emissive: 0xfef08a, emissiveIntensity: 0.2 }),
    tailLt:   new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.20, metalness: 0.12, emissive: 0xdc2626, emissiveIntensity: 0.2 }),
    glass:    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
    curtain:  new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.55, metalness: 0.08, transparent: true, opacity: 0.58, side: THREE.DoubleSide }),
    seat:     new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.08 }),
    bag1:     new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.40, metalness: 0.18 }),
    bag2:     new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.38, metalness: 0.22 }),
    bag3:     new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.42, metalness: 0.16 }),
    bag4:     new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.38, metalness: 0.20 }),
    bag5:     new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42, metalness: 0.16 }),
    apron:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92, metalness: 0.04 }),
    stripe:   new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72, metalness: 0.05 }),
    pick:     new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  };

  M.bodyCut.userData.housing = true; M.curtain.userData.housing = true;
  const B = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const C = (p, rt, rb, h, m, x, y, z, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };
  const CZ = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.x = Math.PI / 2; return o; };
  const CX = (p, rt, rb, h, m, x, y, z, seg = 18) => { const o = C(p, rt, rb, h, m, x, y, z, seg); o.rotation.z = Math.PI / 2; return o; };

  const mkPart = (id, parent = rig) => {
    const g = new THREE.Group();
    parent.add(g);
    K.parts[id] = { obj: g, meshes: [] };
    return { g, reg: (dir = [0, 0.08, 0]) => { K.parts[id].dir = new THREE.Vector3(...dir); g.traverse((o) => { if (o.isMesh) { o.userData.part = id; K.parts[id].meshes.push(o); } }); } };
  };

  // Airport concrete apron ground slab with yellow GSE lane stripes
  const apronGrp = new THREE.Group();
  rig.add(apronGrp);
  B(apronGrp, 10.6, 0.08, 3.8, M.apron, 0.3, -0.04, 0);
  const apronMarks = [];
  for (let i = -4; i <= 4; i++) {
    apronMarks.push(B(apronGrp, 0.52, 0.015, 0.08, M.stripe, i * 1.15, 0.008, 1.55));
    apronMarks.push(B(apronGrp, 0.52, 0.015, 0.08, M.stripe, i * 1.15, 0.008, -1.55));
  }

  // Tractor master group (positioned at front-left x = -3.35, reverses toward dolly 1 in step 2)
  const tractorGrp = new THREE.Group();
  tractorGrp.position.set(-3.35, 0, 0);
  rig.add(tractorGrp);

  const spinWheels = [];

  // ── PART 1: tractorChassisBallast — Steel Chassis & Cast-Iron Ballast Weights ──
  const pChassis = mkPart("tractorChassisBallast", tractorGrp);
  // Main heavy C-channel steel chassis rails & crossmembers
  B(pChassis.g, 2.20, 0.14, 0.12, M.dark, 0, 0.30, 0.44);
  B(pChassis.g, 2.20, 0.14, 0.12, M.dark, 0, 0.30, -0.44);
  B(pChassis.g, 0.14, 0.14, 0.96, M.dark, -1.04, 0.30, 0);
  B(pChassis.g, 0.16, 0.16, 0.98, M.dark, 1.04, 0.30, 0);
  // Heavy rubber impact bumpers front & rear
  B(pChassis.g, 0.10, 0.18, 1.12, M.tire, -1.14, 0.32, 0);
  B(pChassis.g, 0.10, 0.18, 1.12, M.tire, 1.14, 0.32, 0);
  // Lower yellow body skirt & front nose cowling (far side solid, near side cutaway)
  B(pChassis.g, 0.62, 0.42, 1.06, M.yellow, -0.78, 0.56, 0);
  B(pChassis.g, 1.56, 0.44, 0.08, M.yellow, 0.28, 0.56, -0.50);
  B(pChassis.g, 1.56, 0.14, 0.08, M.yellow, 0.28, 0.39, 0.50);
  B(pChassis.g, 1.56, 0.30, 0.04, M.bodyCut, 0.28, 0.60, 0.50);
  // Heavy cast-iron ballast counterweights stacked over rear axle for drawbar pull
  B(pChassis.g, 0.52, 0.28, 0.88, M.castIron, 0.72, 0.50, 0);
  B(pChassis.g, 0.46, 0.16, 0.84, M.castIron, 0.74, 0.72, 0);
  // Lifting eye bolts on ballast block
  C(pChassis.g, 0.04, 0.04, 0.06, M.chrome, 0.74, 0.83, 0.28, 10);
  C(pChassis.g, 0.04, 0.04, 0.06, M.chrome, 0.74, 0.83, -0.28, 10);
  // Side steps & pick box
  B(pChassis.g, 0.54, 0.05, 0.18, M.steel, -0.05, 0.25, 0.58);
  B(pChassis.g, 0.54, 0.05, 0.18, M.steel, -0.05, 0.25, -0.58);
  B(pChassis.g, 0.60, 0.44, 0.96, M.pick, 0.74, 0.58, 0);
  pChassis.reg([0, -0.08, 0]);

  // ── PART 2: electricDriveBattery — Electric Traction Motor & 48V Battery Pack ──
  const pDrive = mkPart("electricDriveBattery", tractorGrp);
  // 48V traction battery module mounted centrally under deck/hood
  B(pDrive.g, 0.66, 0.34, 0.72, M.battBlue, -0.26, 0.54, 0);
  B(pDrive.g, 0.62, 0.04, 0.66, M.dark, -0.26, 0.73, 0);
  // Cell busbars & positive/negative terminals
  for (let i = -2; i <= 2; i++) B(pDrive.g, 0.08, 0.03, 0.56, M.copper, -0.26 + i * 0.12, 0.75, 0);
  // AC Electric Traction Motor coupled directly to rear gearbox
  CX(pDrive.g, 0.17, 0.17, 0.42, M.motorGrn, 0.32, 0.40, 0, 18);
  // Cooling fins on motor barrel
  for (let i = -2; i <= 2; i++) CX(pDrive.g, 0.185, 0.185, 0.025, M.steel, 0.32 + i * 0.075, 0.40, 0, 16);
  // High-current orange power cables from battery to motor
  B(pDrive.g, 0.36, 0.04, 0.04, M.amber, 0.08, 0.56, 0.22);
  B(pDrive.g, 0.36, 0.04, 0.04, M.dark, 0.08, 0.50, 0.22);
  B(pDrive.g, 1.05, 0.46, 0.44, M.pick, 0.02, 0.54, 0.34);
  pDrive.reg([0, 0.12, 0.16]);

  // ── PART 3: transmissionDiffAxle — Reduction Gearbox, Differential & Rear Drive Axle ──
  const pAxle = mkPart("transmissionDiffAxle", tractorGrp);
  // Reduction gearbox & central differential pumpkin
  B(pAxle.g, 0.26, 0.26, 0.30, M.steel, 0.64, 0.34, 0);
  const diffSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), M.castIron);
  diffSphere.position.set(0.68, 0.30, 0);
  pAxle.g.add(diffSphere);
  // Solid rear axle tubes & leaf springs
  CZ(pAxle.g, 0.06, 0.06, 1.12, M.steel, 0.68, 0.30, 0, 14);
  B(pAxle.g, 0.68, 0.05, 0.08, M.dark, 0.68, 0.36, 0.40);
  B(pAxle.g, 0.68, 0.05, 0.08, M.dark, 0.68, 0.36, -0.40);
  // Heavy wide rear drive tires (left & right)
  for (const sz of [-0.56, 0.56]) {
    const wg = new THREE.Group();
    wg.position.set(0.68, 0.30, sz);
    CZ(wg, 0.30, 0.30, 0.24, M.tire, 0, 0, 0, 20);
    CZ(wg, 0.16, 0.16, 0.25, M.rim, 0, 0, 0, 14);
    B(wg, 0.24, 0.04, 0.26, M.dark, 0, 0, 0);
    pAxle.g.add(wg);
    spinWheels.push(wg);
  }
  B(pAxle.g, 0.72, 0.62, 1.40, M.pick, 0.68, 0.34, 0);
  pAxle.reg([0.14, -0.10, 0]);

  // ── PART 4: frontSteeringLinkage — Front Steered Axle & Tie-Rod Linkage ──
  const pSteer = mkPart("frontSteeringLinkage", tractorGrp);
  // Rigid front steer beam axle
  CZ(pSteer.g, 0.05, 0.05, 0.96, M.steel, -0.74, 0.24, 0, 12);
  // Tie-rod connecting left & right steering knuckles
  const tieRod = CZ(pSteer.g, 0.025, 0.025, 0.96, M.chrome, -0.58, 0.24, 0, 10);
  // Drag link & Pitman arm from steering gear box
  B(pSteer.g, 0.28, 0.035, 0.035, M.chrome, -0.58, 0.30, 0.26);
  const frontKnuckles = [];
  for (const sz of [-0.52, 0.52]) {
    const kg = new THREE.Group();
    kg.position.set(-0.74, 0.24, sz);
    C(kg, 0.035, 0.035, 0.18, M.steel, 0, 0.04, 0, 10); // kingpin
    const wg = new THREE.Group();
    CZ(wg, 0.24, 0.24, 0.18, M.tire, 0, 0, 0, 18);
    CZ(wg, 0.13, 0.13, 0.19, M.rim, 0, 0, 0, 12);
    B(wg, 0.19, 0.035, 0.20, M.dark, 0, 0, 0);
    kg.add(wg);
    pSteer.g.add(kg);
    frontKnuckles.push(kg);
    spinWheels.push(wg);
  }
  B(pSteer.g, 0.62, 0.52, 1.30, M.pick, -0.72, 0.28, 0);
  pSteer.reg([-0.14, -0.08, 0]);

  // ── PART 5: rolloverCanopySeats — ROPS Rollover Canopy, Windshield & 2-Seat Cab ──
  const pCab = mkPart("rolloverCanopySeats", tractorGrp);
  // Cab floor & dashboard cowl
  B(pCab.g, 0.86, 0.06, 0.98, M.dark, -0.06, 0.78, 0);
  B(pCab.g, 0.26, 0.34, 0.96, M.dark, -0.52, 0.94, 0);
  // Steering column & wheel (driver left side z = +0.26)
  const steerCol = C(pCab.g, 0.028, 0.028, 0.44, M.steel, -0.44, 1.08, 0.24, 10);
  steerCol.rotation.z = -0.42;
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 18), M.tire);
  steerWheel.position.set(-0.34, 1.24, 0.24);
  steerWheel.rotation.y = Math.PI / 2;
  steerWheel.rotation.x = 0.42;
  pCab.g.add(steerWheel);
  // Two operator seats (driver + helper)
  for (const sz of [-0.24, 0.24]) {
    B(pCab.g, 0.34, 0.08, 0.36, M.seat, 0.10, 0.88, sz);
    B(pCab.g, 0.08, 0.42, 0.36, M.seat, 0.25, 1.12, sz);
  }
  // 4-post tubular ROPS rollover protection frame & roof canopy
  for (const [px, pz] of [[-0.56, 0.46], [-0.56, -0.46], [0.42, 0.46], [0.42, -0.46]]) {
    C(pCab.g, 0.036, 0.036, 0.96, M.dark, px, 1.26, pz, 10);
  }
  B(pCab.g, 1.12, 0.07, 1.04, M.white, -0.06, 1.76, 0);
  B(pCab.g, 1.14, 0.04, 1.06, M.yellow, -0.06, 1.72, 0);
  // Front laminated windshield glass
  B(pCab.g, 0.03, 0.62, 0.86, M.glass, -0.56, 1.38, 0);
  B(pCab.g, 1.16, 1.06, 1.10, M.pick, -0.06, 1.26, 0);
  pCab.reg([0, 0.16, 0]);

  // ── PART 6: frontRearTowHitches — Rear Pintle/Clevis Hitch with Safety Pin & Front Tow Hitch ──
  const pHitch = mkPart("frontRearTowHitches", tractorGrp);
  // Rear heavy mounting plate & multi-level clevis/pintle jaw
  B(pHitch.g, 0.08, 0.28, 0.34, M.castIron, 1.18, 0.36, 0);
  B(pHitch.g, 0.22, 0.05, 0.20, M.steel, 1.30, 0.43, 0);
  B(pHitch.g, 0.22, 0.05, 0.20, M.steel, 1.30, 0.29, 0);
  // Animated vertical safety locking pin (drops into pintle jaw in step 2)
  const hitchPin = new THREE.Group();
  hitchPin.position.set(1.34, 0.40, 0);
  C(hitchPin, 0.032, 0.032, 0.26, M.red, 0, 0, 0, 12);
  B(hitchPin, 0.12, 0.035, 0.04, M.red, 0, 0.13, 0); // T-handle
  pHitch.g.add(hitchPin);
  // Front recovery clevis tow hitch with pin
  B(pHitch.g, 0.16, 0.16, 0.24, M.castIron, -1.20, 0.34, 0);
  C(pHitch.g, 0.028, 0.028, 0.20, M.red, -1.24, 0.36, 0, 10);
  B(pHitch.g, 0.52, 0.52, 0.64, M.pick, 1.30, 0.46, 0.16);
  pHitch.reg([0.16, 0.06, 0]);

  // ── PART 7: beaconTowLights — Amber Roof Beacon, Headlights & Tow Warning Lights ──
  const pBeacon = mkPart("beaconTowLights", tractorGrp);
  // Amber roof strobe beacon on mast
  C(pBeacon.g, 0.03, 0.03, 0.14, M.dark, 0.18, 1.84, 0, 10);
  const beaconDome = C(pBeacon.g, 0.085, 0.095, 0.16, M.amber.clone(), 0.18, 1.96, 0, 16);
  // Front dual LED headlights
  const headLts = [];
  for (const sz of [-0.36, 0.36]) {
    B(pBeacon.g, 0.06, 0.10, 0.14, M.dark, -1.10, 0.62, sz);
    headLts.push(B(pBeacon.g, 0.03, 0.08, 0.12, M.headLt.clone(), -1.13, 0.62, sz));
  }
  // Rear hitch work light & red tow tail lights
  const tailLts = [];
  for (const sz of [-0.38, 0.38]) {
    tailLts.push(B(pBeacon.g, 0.04, 0.09, 0.12, M.tailLt.clone(), 1.12, 0.66, sz));
  }
  const workLt = B(pBeacon.g, 0.06, 0.08, 0.14, M.headLt.clone(), 0.45, 1.66, 0);
  B(pBeacon.g, 0.45, 0.44, 0.45, M.pick, 0.18, 1.92, 0);
  pBeacon.reg([0, 0.22, 0]);

  // ═══ 3 BAGGAGE DOLLIES (TRAIN) ═══
  // Dolly centers along +X: Dolly 1 at x = -0.75, Dolly 2 at x = +1.35, Dolly 3 at x = +3.45
  const dollyX = [-0.75, 1.35, 3.45];
  const dollyGrps = dollyX.map((x) => {
    const dg = new THREE.Group();
    dg.position.set(x, 0, 0);
    rig.add(dg);
    return dg;
  });

  // ── PART 8: dollyDrawbarBrake — Lead Dolly Drawbar & Linked Parking Brake ──
  const pDrawbar = mkPart("dollyDrawbarBrake", dollyGrps[0]);
  // Hinged A-frame drawbar pivoting at front turntable bracket (x = -0.76, y = 0.26)
  const leadDrawbar = new THREE.Group();
  leadDrawbar.position.set(-0.76, 0.26, 0);
  // Left & right drawbar arms converging to lunette tow ring
  const armL = B(leadDrawbar, 0.72, 0.045, 0.045, M.yellow, -0.34, 0, 0.14);
  armL.rotation.y = 0.36;
  const armR = B(leadDrawbar, 0.72, 0.045, 0.045, M.yellow, -0.34, 0, -0.14);
  armR.rotation.y = -0.36;
  // Heavy lunette eye ring
  const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 8, 16), M.steel);
  eyeRing.rotation.x = Math.PI / 2;
  eyeRing.position.set(-0.70, 0, 0);
  leadDrawbar.add(eyeRing);
  pDrawbar.g.add(leadDrawbar);
  // Drawbar-linked parking brake cam & friction shoes pressing front tires when raised
  const brakeBar = CZ(pDrawbar.g, 0.024, 0.024, 0.88, M.red, -0.44, 0.22, 0, 10);
  const brakeShoeL = B(pDrawbar.g, 0.10, 0.12, 0.14, M.red, -0.44, 0.22, 0.38);
  const brakeShoeR = B(pDrawbar.g, 0.10, 0.12, 0.14, M.red, -0.44, 0.22, -0.38);
  B(pDrawbar.g, 1.05, 0.56, 0.86, M.pick, -0.95, 0.42, 0);
  pDrawbar.reg([-0.14, 0.10, 0]);

  // ── PART 9: turntableFifthWheel — Slewing Turntable Fifth-Wheel Front Axles (all 3 dollies) ──
  const pTurntable = mkPart("turntableFifthWheel", rig);
  const turntables = [];
  for (let i = 0; i < 3; i++) {
    const tt = new THREE.Group();
    tt.position.set(dollyX[i] - 0.50, 0.22, 0);
    // Slewing fifth-wheel bearing ring under front deck
    C(tt, 0.26, 0.26, 0.06, M.steel, 0, 0.11, 0, 20);
    C(tt, 0.20, 0.20, 0.08, M.chrome, 0, 0.11, 0, 16);
    // Front steered axle beam + 2 solid rubber dolly wheels
    CZ(tt, 0.04, 0.04, 0.92, M.dark, 0, -0.02, 0, 12);
    for (const sz of [-0.46, 0.46]) {
      const wg = new THREE.Group();
      wg.position.set(0, -0.02, sz);
      CZ(wg, 0.20, 0.20, 0.13, M.tire, 0, 0, 0, 16);
      CZ(wg, 0.10, 0.10, 0.14, M.rim, 0, 0, 0, 12);
      B(wg, 0.15, 0.03, 0.15, M.dark, 0, 0, 0);
      tt.add(wg);
      spinWheels.push(wg);
    }
    pTurntable.g.add(tt);
    turntables.push(tt);
  }
  B(pTurntable.g, 0.72, 0.46, 1.15, M.pick, dollyX[0] - 0.50, 0.24, 0);
  B(pTurntable.g, 0.72, 0.46, 1.15, M.pick, dollyX[1] - 0.50, 0.24, 0);
  pTurntable.reg([0, -0.14, 0.14]);

  // ── PART 10: dollyCouplingHooks — Inter-Dolly Rear Coupling Hooks, Drawbars 2–3 & Safety Pins ──
  const pCoupler = mkPart("dollyCouplingHooks", rig);
  const interPins = [];
  const interBars = [];
  for (let i = 0; i < 2; i++) {
    const cx = dollyX[i] + 0.84;
    // Rear pintle hook bracket on dolly i
    B(pCoupler.g, 0.16, 0.14, 0.24, M.castIron, cx, 0.30, 0);
    // Animated locking pin
    const pin = new THREE.Group();
    pin.position.set(cx + 0.06, 0.36, 0);
    C(pin, 0.028, 0.028, 0.22, M.red, 0, 0, 0, 10);
    B(pin, 0.10, 0.03, 0.035, M.red, 0, 0.11, 0);
    pCoupler.g.add(pin);
    interPins.push(pin);
    // Drawbar of dolly i+1 reaching forward to coupler cx
    const db = new THREE.Group();
    db.position.set(dollyX[i + 1] - 0.76, 0.28, 0);
    const a1 = B(db, 0.54, 0.04, 0.04, M.yellow, -0.26, 0, 0.10); a1.rotation.y = 0.32;
    const a2 = B(db, 0.54, 0.04, 0.04, M.yellow, -0.26, 0, -0.10); a2.rotation.y = -0.32;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 14), M.steel);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.50, 0, 0);
    db.add(ring);
    pCoupler.g.add(db);
    interBars.push(db);
    B(pCoupler.g, 0.72, 0.44, 0.62, M.pick, cx + 0.20, 0.34, 0);
  }
  pCoupler.reg([0, 0.10, -0.14]);

  // ── PART 11: dollyCurtainsRollers — 3 Baggage Dolly Frames, Roll-Up Side Curtains & Roller Decks ──
  const pDollies = mkPart("dollyCurtainsRollers", rig);
  const curtainMeshes = [];
  const rollerMeshes = [];
  for (let i = 0; i < 3; i++) {
    const dg = new THREE.Group();
    dg.position.set(dollyX[i], 0, 0);
    // Steel perimeter bed frame
    B(dg, 1.56, 0.10, 1.06, M.galv, 0, 0.38, 0);
    B(dg, 1.58, 0.06, 0.05, M.yellow, 0, 0.44, 0.53);
    B(dg, 1.58, 0.06, 0.05, M.yellow, 0, 0.44, -0.53);
    // Rear fixed axle & wheels
    CZ(dg, 0.04, 0.04, 0.92, M.dark, 0.48, 0.20, 0, 12);
    for (const sz of [-0.46, 0.46]) {
      const wg = new THREE.Group();
      wg.position.set(0.48, 0.20, sz);
      CZ(wg, 0.20, 0.20, 0.13, M.tire, 0, 0, 0, 16);
      CZ(wg, 0.10, 0.10, 0.14, M.rim, 0, 0, 0, 12);
      B(wg, 0.15, 0.03, 0.15, M.dark, 0, 0, 0);
      dg.add(wg);
      spinWheels.push(wg);
    }
    // Live conveyor deck rollers (7 rollers per dolly)
    for (let r = -3; r <= 3; r++) {
      const rl = CZ(dg, 0.032, 0.032, 0.90, M.chrome, r * 0.21, 0.45, 0, 10);
      rollerMeshes.push(rl);
    }
    // End bulkheads & roof canopy
    B(dg, 0.05, 0.92, 1.04, M.white, -0.75, 0.88, 0);
    B(dg, 0.05, 0.92, 1.04, M.white, 0.75, 0.88, 0);
    B(dg, 1.56, 0.06, 1.08, M.white, 0, 1.36, 0);
    // Translucent roll-up side weather curtains (near side + far side)
    for (const sz of [0.52, -0.52]) {
      const cm = B(dg, 1.44, 0.84, 0.025, M.curtain, 0, 0.90, sz);
      curtainMeshes.push({ mesh: cm, baseY: 0.90 });
    }
    B(dg, 1.56, 0.18, 1.08, M.pick, 0, 1.36, 0);
    pDollies.g.add(dg);
  }
  pDollies.reg([0, 0.16, 0]);

  // ── PART 12: airportBaggageLoad — Hard-Shell Checked Suitcases Sliding Across Rollers ──
  const pBags = mkPart("airportBaggageLoad", rig);
  const bagObjs = [];
  const bagSpecs = [
    [0, -0.34, 0.62, -0.18, 0.42, 0.26, 0.30, M.bag1],
    [0,  0.18, 0.62,  0.14, 0.44, 0.28, 0.32, M.bag2],
    [0, -0.05, 0.88, -0.04, 0.38, 0.22, 0.28, M.bag3],
    [1, -0.32, 0.62,  0.12, 0.44, 0.26, 0.32, M.bag4],
    [1,  0.22, 0.62, -0.16, 0.40, 0.26, 0.30, M.bag5],
    [1,  0.00, 0.88,  0.04, 0.38, 0.22, 0.26, M.bag1],
    [2, -0.30, 0.62, -0.14, 0.42, 0.26, 0.30, M.bag2],
    [2,  0.22, 0.62,  0.16, 0.44, 0.28, 0.30, M.bag3],
    [2, -0.04, 0.88, -0.02, 0.38, 0.22, 0.28, M.bag5],
  ];
  bagSpecs.forEach(([di, bx, by, bz, bw, bh, bd, mat], idx) => {
    const bg = new THREE.Group();
    const x0 = dollyX[di] + bx;
    bg.position.set(x0, by, bz);
    B(bg, bw, bh, bd, mat, 0, 0, 0);
    // Suitcase ribs & telescopic handle
    B(bg, bw + 0.015, 0.03, bd + 0.015, M.dark, 0, 0, 0);
    B(bg, 0.14, 0.04, 0.04, M.chrome, 0, bh / 2 + 0.025, 0);
    pBags.g.add(bg);
    bagObjs.push({ g: bg, x0, y0: by, z0: bz, di, idx });
  });
  B(pBags.g, 1.10, 0.56, 0.44, M.pick, dollyX[1], 0.76, 0.36);
  pBags.reg([0, 0.18, 0.18]);

  // Step banner labels (v82 auto-sized, non-clipping labels; main.js dodges .info-reopen on mobile)
  const LABELS = [
    mkLabel40(root, "1 · START TRACTOR & AMBER BEACON",      "#f59e0b", 0.0, 0.20, 0, 0.24),
    mkLabel40(root, "2 · REVERSE & COUPLE PINTLE PIN",       "#38bdf8", 0.0, 0.20, 0, 0.24),
    mkLabel40(root, "3 · CHAIN ALL 3 BAGGAGE DOLLIES",       "#2dd4bf", 0.0, 0.20, 0, 0.24),
    mkLabel40(root, "4 · APRON TOW & 5TH-WHEEL TURN",        "#4ade80", 0.0, 0.20, 0, 0.24),
    mkLabel40(root, "5 · RAISE DRAWBAR BRAKE & CURTAINS",    "#fb923c", 0.0, 0.20, 0, 0.24),
    mkLabel40(root, "6 · ROLLER UNLOAD & RETURN",            "#a78bfa", 0.0, 0.20, 0, 0.24),
  ];

  const hud = makeBaggageTractorHud();

  return {
    K,
    deskLift: 0.12, deskZoom: 1.22,
    stepBox: (typeof window !== "undefined" && window.innerWidth <= 860 ? 1.0 : 1.2),
    explode: {
      tractorChassisBallast:  [-0.30, -0.16, -0.10],
      electricDriveBattery:   [-0.26,  0.22,  0.26],
      transmissionDiffAxle:   [-0.10, -0.24,  0.00],
      frontSteeringLinkage:   [-0.42, -0.18,  0.10],
      rolloverCanopySeats:    [-0.30,  0.40,  0.00],
      frontRearTowHitches:    [-0.06,  0.10, -0.30],
      beaconTowLights:        [-0.22,  0.56,  0.00],
      dollyDrawbarBrake:      [ 0.02,  0.16,  0.32],
      turntableFifthWheel:    [ 0.10, -0.26,  0.22],
      dollyCouplingHooks:     [ 0.22,  0.14, -0.32],
      dollyCurtainsRollers:   [ 0.30,  0.30,  0.00],
      airportBaggageLoad:     [ 0.26,  0.52,  0.24],
    },
    period: BAGGAGE_T,
    steps: BAGGAGE_STEPS,
    stepCam: () => {
      const mob = typeof window !== "undefined" && window.innerWidth <= 860;
      return { target: [0.0, 0.05, 0.0], dir: [0.34, 0.30, 0.88], r: mob ? 0.30 : 0.27 };
    },
    hud: hud.el,
    animate(t) {
      const s = baggageState(t);
      fadeLb40(LABELS, s.st);
      fitLabels40(LABELS, s.st, 32);

      // 1. Beacon flash & lights
      const flash = s.beacon > 0.2 ? (0.45 + 0.95 * (0.5 + 0.5 * Math.sin(t * 16))) : 0.08;
      beaconDome.material.emissiveIntensity = flash;
      headLts.forEach(h => { h.material.emissiveIntensity = s.beacon > 0.2 ? 0.95 : 0.1; });
      tailLts.forEach(tl => { tl.material.emissiveIntensity = s.brake > 0.5 ? 1.1 : 0.35; });
      workLt.material.emissiveIntensity = (s.st === 1 || s.st === 4) ? 0.95 : 0.15;

      // 2. Tractor reverse approach to Dolly 1
      tractorGrp.position.x = -3.35 + s.reverse * 0.48;
      tractorGrp.rotation.y = s.steer * 0.32;
      tractorGrp.position.z = s.steer * 0.28;

      // Front steering linkage & wheels
      frontKnuckles.forEach(k => { k.rotation.y = s.steer; });
      tieRod.position.z = s.steer * 0.08;
      steerWheel.rotation.z = s.steer * 2.2;

      // Rear pintle safety pin drops into jaw
      hitchPin.position.y = 0.58 - s.hitch1 * 0.18;

      // Lead dolly drawbar raises (brake ON) vs lowers onto pintle (brake OFF)
      leadDrawbar.rotation.z = s.brake * -0.92;
      brakeBar.position.x = -0.44 - s.brake * 0.05;
      brakeShoeL.position.x = -0.44 - s.brake * 0.05;
      brakeShoeR.position.x = -0.44 - s.brake * 0.05;

      // Inter-dolly coupling pins & drawbars 2–3
      interPins.forEach((pin, idx) => {
        const k = Math.max(0, Math.min(1, s.chain23 * 1.4 - idx * 0.35));
        pin.position.y = 0.52 - k * 0.16;
      });
      interBars.forEach((db, idx) => {
        const k = Math.max(0, Math.min(1, s.chain23 * 1.4 - idx * 0.35));
        db.rotation.z = (1 - k) * -0.45;
      });

      // 4. Apron towing motion & slewing turntable fifth-wheel tracking
      const speed = s.drive > 0.05 ? s.drive * 4.5 : (s.st === 1 && s.reverse > 0.05 && s.reverse < 0.95 ? -1.4 : 0);
      if (Math.abs(speed) > 0.02) {
        const shift = ((t * 2.4 * Math.sign(speed)) % 1.15);
        apronMarks.forEach((m, idx) => {
          const base = (Math.floor(idx / 2) - 4) * 1.15;
          m.position.x = base + shift;
        });
        spinWheels.forEach(w => { w.rotation.z = t * 5.2 * (speed > 0 ? 1 : -0.6); });
      }
      turntables.forEach((tt, idx) => {
        const phaseLag = idx * 0.55;
        const turnA = s.drive > 0.1 ? Math.sin(s.f * Math.PI * 2 - phaseLag) * 0.36 : 0;
        tt.rotation.y = turnA;
        dollyGrps[idx].position.z = turnA * 0.30;
        dollyGrps[idx].rotation.y = turnA * 0.28;
      });

      // 5. Roll-up side curtains open at aircraft
      curtainMeshes.forEach(({ mesh, baseY }) => {
        const scY = Math.max(0.14, 1 - s.curtain * 0.84);
        mesh.scale.y = scY;
        mesh.position.y = baseY + 0.42 * (1 - scY);
      });

      // 6. Unload suitcases across conveyor deck rollers
      rollerMeshes.forEach(rl => { if (s.unload > 0.02) rl.rotation.y = t * 5.0; });
      bagObjs.forEach(({ g, x0, y0, z0, idx }) => {
        const u = Math.max(0, Math.min(1, s.unload * 1.45 - (idx % 3) * 0.14));
        g.position.set(x0, y0, z0 + u * 0.92);
        g.visible = u < 0.96;
      });

      hud.draw(t);
    }
  };
}
