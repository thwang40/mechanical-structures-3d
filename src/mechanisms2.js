import * as THREE from "three";
import { Kit, gear, extrude, helix, lathe, cyl, box, bar, tube, rbox, thread, sm, lerp, clamp, TAU } from "./mechanisms.js";

function perfTex() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 128, 128); x.fillStyle = "#000";
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(i * 16 + 8 + (j % 2) * 8, j * 16 + 8, 5, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 2); return t;
}
const spinUp = (mt, d = 1.5) => sm(mt / d);

// =============== Cyclonic vacuum cleaner ===============
export function buildVacuum() {
  const K = new Kit();
  const hg = K.group("housing", K.root, true);
  K.add("housing", lathe([[0.001, -0.4], [0.12, -0.395], [0.165, -0.37], [0.172, -0.3], [0.172, 0.08], [0.165, 0.1], [0.165, 0.48], [0.15, 0.52], [0.001, 0.525]], 72, 50), "glass", hg, 0xd8f0ff);
  K.add("housing", tube([[-0.16, 0.42, 0], [-0.32, 0.4, 0], [-0.36, 0.15, 0], [-0.3, -0.05, 0], [-0.17, -0.02, 0]], 0.03), "glass", hg, 0xd8f0ff);
  K.add("housing", new THREE.TorusGeometry(0.17, 0.008, 8, 72), "dark", hg).rotation.x = Math.PI / 2; hg.children.at(-1).position.y = 0.09;
  const ductPts = [[0.8, -0.56, 0.12], [0.62, -0.38, 0.1], [0.38, -0.12, 0.12], [0.24, -0.05, 0.12], [0.165, -0.05, 0.02]];
  const nz = K.group("nozzle");
  K.add("nozzle", tube(ductPts, 0.034), "clearPlastic", nz).material.opacity = 0.6;
  const head = K.add("nozzle", rbox(0.16, 0.05, 0.34, 0.02), "black", nz); head.position.set(0.86, -0.59, 0.12);
  for (let i = 0; i < 14; i++) { const b = K.add("nozzle", cyl(0.004, 0.035, 6), "red", nz); b.position.set(0.86 + ((i % 2) - 0.5) * 0.05, -0.625, 0.0 + i * 0.018); }
  const cy = K.group("cyclone");
  K.add("cyclone", lathe([[0.115, 0.06], [0.11, 0.0], [0.07, -0.16], [0.035, -0.29], [0.03, -0.3]], 64), "clearPlastic", cy).material.side = THREE.DoubleSide;
  const shroud = new THREE.Mesh(cyl(0.12, 0.1, 64, 0.12, true), new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.3, alphaMap: perfTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
  shroud.position.y = 0.04; shroud.userData.part = "cyclone"; cy.add(shroud); K.parts.cyclone.meshes.push(shroud);
  // dust
  const dg = K.group("dust");
  const vort = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.006, 0), new THREE.MeshStandardMaterial({ color: 0xc9a27a, roughness: 0.9 }), 140); vort.userData.part = "dust"; dg.add(vort); K.parts.dust.meshes.push(vort);
  const pile = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.012, 0), new THREE.MeshStandardMaterial({ color: 0x9a7a5a, roughness: 1 }), 90); pile.userData.part = "dust"; dg.add(pile); K.parts.dust.meshes.push(pile);
  { const d = new THREE.Object3D(); let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 90; i++) { const a = r() * TAU, rr = 0.06 + r() * 0.1; d.position.set(Math.cos(a) * rr, -0.38 + r() * 0.04 * (1 - rr / 0.17) + 0.01, Math.sin(a) * rr); d.rotation.set(r() * 3, r() * 3, 0); d.scale.setScalar(0.5 + r()); d.updateMatrix(); pile.setMatrixAt(i, d.matrix); } }
  // filter
  const fg = K.group("filter");
  const pl = new THREE.CylinderGeometry(0.13, 0.13, 0.08, 192, 1, true); { const p = pl.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); const tri = Math.abs(((a / TAU) * 48 % 1 + 1) % 1 - 0.5) * 2; const r = 0.1 + 0.03 * tri; const k = r / Math.hypot(p.getX(i), p.getZ(i)); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } pl.computeVertexNormals(); }
  const pm = K.add("filter", pl, "white", fg); pm.position.y = 0.16; pm.material.side = THREE.DoubleSide;
  for (const y of [0.12, 0.2]) { const rg = new THREE.RingGeometry(0.06, 0.135, 64); rg.rotateX(-Math.PI / 2); K.add("filter", rg, "orange", fg).position.y = y; fg.children.at(-1).material.side = THREE.DoubleSide; }
  // impeller
  const imp = new THREE.Group(); imp.position.y = 0.26; K.group("impeller").add(imp);
  const disk = cyl(0.115, 0.005, 64); K.add("impeller", disk, "steel", imp);
  for (let i = 0; i < 9; i++) { const s = new THREE.Shape(); s.absarc(0, 0, 0.11, 0, 0.5, false); s.absarc(0, 0, 0.104, 0.5, 0, true); const g = extrude(s, 0.03, 0.001); g.rotateX(-Math.PI / 2); const v = K.add("impeller", g, "steel", imp); v.position.set(Math.cos(i / 9 * TAU) * 0.055, 0.017, Math.sin(i / 9 * TAU) * 0.055); v.rotation.y = -(i / 9) * TAU + 0.9; v.scale.set(0.55, 1, 0.55); }
  const shr = new THREE.RingGeometry(0.03, 0.115, 64); shr.rotateX(-Math.PI / 2); K.add("impeller", shr, "steel", imp).position.y = 0.034; imp.children.at(-1).material.side = THREE.DoubleSide;
  // motor
  const mg = K.group("motor");
  const st = new THREE.Shape(); st.absarc(0, 0, 0.11, 0, TAU, false); const sh = new THREE.Path(); sh.absarc(0, 0, 0.066, 0, TAU, true); st.holes.push(sh); const sg = extrude(st, 0.08, 0.003, 48); sg.rotateX(Math.PI / 2);
  K.add("motor", sg, "dark", mg).position.y = 0.37;
  for (const s of [-1, 1]) { const c = new THREE.TorusGeometry(0.035, 0.016, 12, 32); const m = K.add("motor", c, "copper", mg); m.position.set(s * 0.085, 0.37, 0); m.rotation.y = Math.PI / 2; m.scale.set(1, 1.3, 0.6); }
  const rot = new THREE.Group(); mg.add(rot);
  K.add("motor", cyl(0.058, 0.075, 32), "copper", rot).position.y = 0.37;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const seg = K.add("motor", box(0.01, 0.03, 0.006), "copper", rot); seg.position.set(Math.cos(a) * 0.022, 0.43, Math.sin(a) * 0.022); seg.rotation.y = -a; }
  K.add("motor", cyl(0.006, 0.3, 12), "steel", rot).position.y = 0.36;
  for (const s of [-1, 1]) K.add("motor", box(0.02, 0.012, 0.012), "black", mg).position.set(s * 0.035, 0.43, 0);
  // exhaust
  const eg = K.group("exhaust");
  for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU; const b = K.add("exhaust", box(0.006, 0.05, 0.02), "dark", eg); b.position.set(Math.cos(a) * 0.166, 0.47, Math.sin(a) * 0.166); b.rotation.y = -a; }
  const cap = K.add("exhaust", cyl(0.15, 0.012, 64), "dark", eg); cap.position.y = 0.52;
  // flows
  const intake = ductPts.slice().concat([[0.14, -0.05, -0.08]]);
  K.flow({ pts: intake, c0: 0x5fb8ff, c1: 0x8fd0ff, n: 26, speed: 0.6, size: 0.024, active: (t) => clamp((t - 1.2) * 3, 0, 1) });
  const vp = []; for (let i = 0; i <= 80; i++) { const u = i / 80, a = -u * TAU * 3.2, r = lerp(0.145, 0.06, u); vp.push([Math.cos(a) * r, lerp(-0.04, -0.3, u), Math.sin(a) * r]); }
  K.flow({ pts: vp, c0: 0x8fd0ff, c1: 0xc9a27a, n: 40, speed: 0.5, size: 0.02, active: (t) => clamp((t - 2) * 3, 0, 1) });
  K.flow({ pts: [[0, -0.26, 0], [0, -0.05, 0], [0, 0.12, 0], [0, 0.26, 0], [0.1, 0.3, 0.02], [0.13, 0.45, 0.0], [0.24, 0.47, 0], [0.4, 0.5, 0]], c0: 0x7fffc8, c1: 0xc8fff0, n: 22, speed: 0.45, size: 0.022, active: (t) => clamp((t - 3) * 3, 0, 1) });
  K.flow({ pts: [[0, 0.26, 0], [-0.1, 0.3, -0.02], [-0.13, 0.45, 0], [-0.24, 0.47, 0], [-0.4, 0.5, 0]], c0: 0x7fffc8, c1: 0xc8fff0, n: 12, speed: 0.45, size: 0.022, active: (t) => clamp((t - 3.6) * 3, 0, 1) });
  let ang = 0, vang = 0; const d = new THREE.Object3D();
  return { K, closeup: "cyclone", steps: [[0, 1.5], [1.2, 3], [2, 4], [3.5, 6]],
    explode: { housing: [0, 0, -0.45], nozzle: [0.3, -0.1, 0.1], cyclone: [0, -0.05, 0.3], dust: [0, -0.25, 0.3], filter: [0, 0.12, 0.3], impeller: [0, 0.24, 0.3], motor: [0, 0.38, 0.3], exhaust: [0, 0.55, 0.15] },
    animate(t, dt) {
      const s = spinUp(t); ang += dt * s * 40; imp.rotation.y = ang; rot.rotation.y = ang;
      const flowOn = clamp((t - 2) * 2, 0, 1); vang += dt * 4 * flowOn;
      for (let i = 0; i < 140; i++) { const u = ((i * 0.618) % 1), a = vang * (1.5 - u) + i * 2.4, r = lerp(0.15, 0.07, u), y = lerp(-0.02, -0.33, (u + vang * 0.05) % 1); d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.scale.setScalar(flowOn); d.updateMatrix(); vort.setMatrixAt(i, d.matrix); }
      vort.instanceMatrix.needsUpdate = true;
    } };
}

// =============== Oscillating electric fan ===============
export function buildFan() {
  const K = new Kit();
  const bg = K.group("base");
  K.add("base", lathe([[0.001, -0.6], [0.22, -0.6], [0.235, -0.585], [0.2, -0.55], [0.06, -0.535], [0.001, -0.53]], 72), "black", bg);
  K.add("base", cyl(0.026, 0.48, 24), "steel", bg).position.y = -0.3;
  K.add("base", cyl(0.04, 0.05, 24), "black", bg).position.y = -0.06;
  for (let i = 0; i < 4; i++) { const b = K.add("base", rbox(0.045, 0.03, 0.02, 0.006), i ? "white" : "red", bg); b.position.set(-0.075 + i * 0.05, -0.553, 0.16); b.rotation.x = -0.35; }
  const anchor = new THREE.Vector3(0.0, -0.075, -0.16); K.add("base", cyl(0.012, 0.03, 12), "steel", bg).position.copy(anchor);
  K.add("base", bar(new THREE.Vector3(0, -0.075, -0.02), anchor, 0.02, 0.02), "black", bg);
  const head = new THREE.Group(); K.root.add(head);
  const mh = K.group("motorHousing", head, true);
  const mhg = lathe([[0.001, -0.3], [0.06, -0.295], [0.1, -0.26], [0.115, -0.18], [0.11, -0.06], [0.08, -0.03]], 64, 40); mhg.rotateX(Math.PI / 2); { const p = mhg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); mhg.computeVertexNormals(); }
  K.add("motorHousing", mhg, "glass", mh, 0xe6f0ff);
  // stator + shaft
  const sg = K.group("stator", head);
  const sc = cyl(0.085, 0.06, 48); sc.rotateX(Math.PI / 2); K.add("stator", sc, "dark", sg).position.z = -0.14;
  const coils = []; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const c = K.add("stator", new THREE.TorusGeometry(0.02, 0.01, 8, 20), "copper", sg); c.position.set(Math.cos(a) * 0.07, Math.sin(a) * 0.07, -0.1); coils.push(c); }
  const shG = K.group("shaft", head); const spin = new THREE.Group(); shG.add(spin);
  const shaft = cyl(0.007, 0.38, 16); shaft.rotateX(Math.PI / 2); K.add("shaft", shaft, "steel", spin).position.z = -0.09;
  const rc = cyl(0.05, 0.05, 32); rc.rotateX(Math.PI / 2); K.add("shaft", rc, "brass", spin).position.z = -0.14;
  // blades
  const blG = K.group("blades", head); const blades = new THREE.Group(); blades.position.z = 0.06; blG.add(blades);
  for (let i = 0; i < 3; i++) { const s = new THREE.Shape(); s.moveTo(0.03, -0.03); s.bezierCurveTo(0.12, -0.1, 0.27, -0.08, 0.27, 0.0); s.bezierCurveTo(0.27, 0.09, 0.12, 0.08, 0.03, 0.03); s.closePath(); const g = extrude(s, 0.005, 0.0015, 24); { const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k); p.setZ(k, p.getZ(k) + y * 0.45 + 0.08 * x * x); } g.computeVertexNormals(); }
    const b = new THREE.Mesh(g, K.mat("blades", "clearPlastic")); b.material.color.set(0x7fd6ff); b.material.opacity = 0.85; b.userData.part = "blades"; b.rotation.z = (i / 3) * TAU; blades.add(b); K.parts.blades.meshes.push(b); }
  K.add("blades", lathe([[0.001, 0.05], [0.025, 0.045], [0.04, 0.02], [0.042, -0.01], [0.001, -0.01]], 48), "blue", blades).rotation.x = Math.PI / 2;
  // guards
  const gg = K.group("guard", head, true);
  for (const [r, z] of [[0.31, 0.0], [0.31, 0.12]]) K.add("guard", new THREE.TorusGeometry(r, 0.006, 8, 96), "wire", gg).position.z = z;
  for (const r of [0.1, 0.18, 0.25]) { K.add("guard", new THREE.TorusGeometry(r, 0.003, 6, 72), "wire", gg).position.z = 0.15 + (0.31 - r) * 0.25; }
  for (const r of [0.12, 0.22]) { K.add("guard", new THREE.TorusGeometry(r, 0.003, 6, 72), "wire", gg).position.z = -0.04 + (0.31 - r) * -0.2; }
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, c = Math.cos(a), s = Math.sin(a);
    K.add("guard", tube([[0.31 * c, 0.31 * s, 0.12], [0.2 * c, 0.2 * s, 0.17], [0.05 * c, 0.05 * s, 0.22]], 0.0025, 12), "wire", gg);
    K.add("guard", tube([[0.31 * c, 0.31 * s, 0.0], [0.2 * c, 0.2 * s, -0.04], [0.09 * c, 0.09 * s, -0.08]], 0.0025, 12), "wire", gg); }
  K.add("guard", cyl(0.05, 0.01, 32), "blue", gg).rotation.x = Math.PI / 2; gg.children.at(-1).position.z = 0.225;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add("guard", tube([[0.31 * Math.cos(a), 0.31 * Math.sin(a), 0.0], [0.31 * Math.cos(a), 0.31 * Math.sin(a), 0.12]], 0.004, 4), "wire", gg); }
  // gearbox: worm on shaft end + worm wheel (vertical axis)
  const gb = K.group("gearbox", head);
  const worm = new THREE.Group(); worm.position.z = -0.255; gb.add(worm);
  const wg = thread(0.012, 0.05, 0.012, 0.006); wg.rotateX(Math.PI / 2); K.add("gearbox", wg, "steel", worm);
  const wheel = new THREE.Group(); wheel.position.set(0.075 + 0.018, 0, -0.255); gb.add(wheel);
  const wgg = gear(30, 0.005, 0.012, { hole: 0.004, windows: 5 }); wgg.rotateX(Math.PI / 2); K.add("gearbox", wgg, "brass", wheel);
  K.add("gearbox", cyl(0.005, 0.16, 12), "steel", wheel).position.y = -0.06;
  // crank + linkage
  const cg = K.group("crank", head);
  const crank = new THREE.Group(); crank.position.set(0.093, -0.13, -0.255); cg.add(crank);
  K.add("crank", box(0.08, 0.008, 0.018), "steel", crank).position.x = 0.03;
  const cpin = new THREE.Object3D(); cpin.position.set(0.06, -0.01, 0); crank.add(cpin);
  K.add("crank", cyl(0.007, 0.02, 12), "steel", crank).position.set(0.06, -0.01, 0);
  const link = K.add("crank", cyl(0.006, 1, 12), "steel", cg);
  // knob
  const kg = K.group("knob", head);
  K.add("knob", cyl(0.006, 0.12, 12), "steel", kg).position.set(0.093, 0.08, -0.255);
  K.add("knob", cyl(0.022, 0.035, 32), "knurl", kg).position.set(0.093, 0.15, -0.255);
  K.add("knob", cyl(0.022, 0.005, 32), "orange", kg).position.set(0.093, 0.17, -0.255);
  // airflow arrows (head-local)
  for (const [x, y] of [[0.16, 0.08], [-0.16, 0.08], [0.12, -0.13], [-0.12, -0.13], [0, 0.18], [0, -0.04]]) K.flow({ pts: [[x * 0.9, y * 0.9, 0.12], [x, y, 0.45], [x * 1.1, y * 1.1, 0.9]], c0: 0x9fdcff, c1: 0xe8f8ff, n: 9, speed: 0.55, size: 0.026, parent: head, active: (t) => clamp((t - 1.5) * 2, 0, 1) });
  const Y = new THREE.Vector3(0, 1, 0), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  let ang = 0, wa = 0;
  return { K, closeup: "gearbox", steps: [[0, 1.5], [1.5, 3.5], [3.5, 5.5], [5.5, 10]],
    explode: { guard: [0, 0, 0.35], blades: [0, 0, 0.22], motorHousing: [0, 0.18, -0.12], stator: [0, 0, -0.05], shaft: [0, 0, 0.08], gearbox: [0.15, 0, -0.2], crank: [0.15, -0.12, -0.2], knob: [0.15, 0.18, -0.2], base: [0, -0.2, 0] },
    animate(t, dt) {
      const s = spinUp(t); ang += dt * s * 28; blades.rotation.z = -ang; spin.rotation.z = -ang; worm.rotation.z = -ang;
      coils.forEach((c) => { const m = c.material; if (!m.userData.hl) { m.emissive.set(0xff6a20); m.emissiveIntensity = 0.25 * s; } });
      wa += dt * s * 0.55; wheel.rotation.y = wa; crank.rotation.y = wa;
      head.rotation.y = 0.55 * Math.sin(wa);
      head.updateMatrixWorld(true);
      cpin.getWorldPosition(tmpA); tmpB.copy(anchor); bg.localToWorld(tmpB);
      const a = cg.worldToLocal(tmpA.clone()), b = cg.worldToLocal(tmpB.clone());
      link.position.copy(a).add(b).multiplyScalar(0.5); link.scale.set(1, a.distanceTo(b), 1); link.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
    } };
}

// =============== Hair dryer ===============
export function buildDryer() {
  const K = new Kit(), toX = (g) => { g.rotateZ(-Math.PI / 2); return g; };
  const hg = K.group("housing", K.root, true);
  K.add("housing", toX(lathe([[0.1, -0.34], [0.115, -0.31], [0.118, -0.2], [0.112, 0.1], [0.1, 0.22], [0.095, 0.25]], 72, 40)), "glass", hg, 0xffe4d0);
  const hd = K.add("housing", rbox(0.11, 0.42, 0.085, 0.04), "glass", hg, 0xffe4d0); hd.position.set(-0.13, -0.27, 0); hd.rotation.z = 0.28;
  K.add("housing", tube([[-0.2, -0.47, 0], [-0.22, -0.56, 0.02], [-0.18, -0.66, 0.06], [-0.1, -0.7, 0.08]], 0.012), "black", hg);
  const gr = K.group("grille");
  for (const r of [0.03, 0.06, 0.09]) { const t = new THREE.TorusGeometry(r, 0.004, 8, 48); t.rotateY(Math.PI / 2); K.add("grille", t, "dark", gr).position.x = -0.345; }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const b = K.add("grille", box(0.006, 0.095, 0.004), "dark", gr); b.position.set(-0.345, Math.sin(a) * 0.05, Math.cos(a) * 0.05); b.rotation.x = -a; }
  const impG = K.group("impeller"); const imp = new THREE.Group(); imp.position.x = -0.29; impG.add(imp);
  K.add("impeller", toX(cyl(0.025, 0.03, 24)), "white", imp);
  for (let i = 0; i < 7; i++) { const b = new THREE.Group(); b.rotation.x = (i / 7) * TAU; imp.add(b); const bl = K.add("impeller", box(0.012, 0.075, 0.035), "white", b); bl.position.y = 0.055; bl.rotation.y = 0.6; }
  const mg = K.group("motor"); const rot = new THREE.Group(); mg.add(rot);
  K.add("motor", toX(cyl(0.04, 0.075, 32)), "steel", mg).position.x = -0.215;
  K.add("motor", toX(cyl(0.03, 0.012, 32)), "copper", mg).position.x = -0.17;
  K.add("motor", toX(cyl(0.004, 0.16, 12)), "steel", rot).position.x = -0.25;
  // heater
  const ht = K.group("heater");
  for (const r of [0, Math.PI / 2]) { const m = K.add("heater", box(0.3, 0.17, 0.004), "clearPlastic", ht); m.material.color.set(0xd8b878); m.material.opacity = 0.6; m.position.x = 0.03; m.rotation.x = r; }
  const coil = K.add("heater", toX(helix(0.072, 0.3, 46, 0.0026)), "tungsten", ht); coil.position.x = -0.12;
  const coil2 = K.add("heater", toX(helix(0.045, 0.28, 36, 0.0022)), "tungsten", ht); coil2.position.x = -0.11; coil2.material = coil.material;
  const glow = new THREE.PointLight(0xff6a20, 0, 0.9, 1.5); glow.position.x = 0.03; ht.add(glow);
  // thermostat
  const tg = K.group("thermostat"); const strip = new THREE.Group(); strip.position.set(0.17, 0.088, 0); tg.add(strip);
  K.add("thermostat", box(0.07, 0.004, 0.016), "brass", strip).position.set(0.035, 0.002, 0);
  K.add("thermostat", box(0.07, 0.004, 0.016), "steel", strip).position.set(0.035, -0.002, 0);
  K.add("thermostat", box(0.012, 0.016, 0.02), "black", tg).position.set(0.17, 0.09, 0);
  const ct = K.add("thermostat", cyl(0.005, 0.006, 12), "steel", tg); ct.position.set(0.235, 0.078, 0);
  // nozzle
  const ng = K.group("nozzle"); const nzg = lathe([[0.097, 0.0], [0.098, 0.02], [0.08, 0.08], [0.06, 0.15], [0.055, 0.16]], 64, 30); nzg.scale(1, 1, 0.42); { const p = nzg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 1 + (y / 0.16) * 0.0; p.setZ(i, p.getZ(i) * (1 + 1.4 * (1 - y / 0.16))); } } nzg.computeVertexNormals(); toX(nzg);
  const nm = K.add("nozzle", nzg, "dark", ng); nm.position.x = 0.25; nm.material.side = THREE.DoubleSide;
  // switches
  const swg = K.group("switches"); const sws = [];
  for (let i = 0; i < 2; i++) { const p = new THREE.Group(); p.position.set(-0.075 - i * 0.03, -0.17 - i * 0.1, 0.045); p.rotation.z = 0.28; swg.add(p); K.add("switches", rbox(0.03, 0.05, 0.015, 0.006), i ? "red" : "blue", p).position.z = 0.006; sws.push(p); }
  for (const [y, z] of [[0.04, 0.03], [-0.04, -0.03], [0.0, 0.05], [0.03, -0.05]]) K.flow({ pts: [[-0.62, y, z], [-0.36, y, z], [0.0, y * 0.9, z * 0.9], [0.4, y * 0.5, z * 0.3], [0.75, y * 0.6, z * 0.3]], c0: 0x5fb8ff, c1: 0xff4a1a, n: 18, speed: 0.6, size: 0.024, active: (t) => clamp((t - 1.2) * 2, 0, 1) });
  K.flow({ pts: [[-0.1, -0.7, 0.08], [-0.2, -0.47, 0.02], [-0.11, -0.2, 0.03], [-0.07, -0.05, 0.02], [-0.12, 0.03, 0.05], [0.08, 0.08, 0.05], [0.18, 0.0, 0.07]], c0: 0xffe066, n: 16, speed: 0.3, size: 0.02, active: (t) => clamp((t - 0.5) * 3, 0, 1) });
  let ang = 0, g = 0;
  return { K, closeup: "heater", steps: [[0, 1], [1, 2.5], [2.5, 4], [4, 7], [7.2, 9.2]],
    explode: { housing: [0, 0, -0.35], grille: [-0.25, 0, 0], impeller: [-0.17, 0, 0.12], motor: [-0.08, 0, 0.22], heater: [0.05, 0.22, 0.1], thermostat: [0.12, 0.32, 0.18], nozzle: [0.3, 0, 0], switches: [-0.05, -0.08, 0.3] },
    animate(t, dt) {
      const on = sm((t - 0.2) / 0.4); sws.forEach((s) => (s.rotation.x = lerp(0.25, -0.25, on)));
      const s = sm((t - 1) / 1.2); ang += dt * s * 45; imp.rotation.x = ang; rot.rotation.x = ang;
      const tc = t < 4 ? t : 4 + ((t - 4) % 3); const cut = t >= 4 && tc > 6.3 && tc < 6.95;
      const target = t > 2.5 ? (cut ? 0.15 : 1) : 0; g += (target - g) * Math.min(1, dt * 4);
      const m = coil.material; if (!m.userData.hl) { m.emissive.set(0xff5a1a); m.emissiveIntensity = g * 6; }
      glow.intensity = g * 1.6;
      const bend = t < 4 ? sm((t - 2.5) / 1.5) * 0.3 : 0.3 + 0.7 * sm((tc - 4) / 2.3) * (cut ? 1 : 1) - (tc > 6.95 ? 0.7 * sm((tc - 6.95) / 0.05) : 0);
      strip.rotation.z = -0.15 * clamp(bend, 0, 1);
    } };
}
