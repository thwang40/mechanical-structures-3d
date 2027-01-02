import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BUILDERS } from "./mechanisms.js";
import { buildVacuum, buildFan, buildDryer } from "./mechanisms2.js";
import { LANGS, UI, CATEGORIES, MECHS } from "./i18n.js";
import "./i18n2.js";
import "./i18n3.js";
import "./i18n4.js";
import "./i18n5.js";
import "./i18n6.js";
import "./i18n7.js";
import "./i18n8.js";
import "./i18n9.js";
import "./i18n10.js";
import "./i18n11.js";
import "./i18n12.js";
import "./i18n13.js";
import "./i18n14.js";
import "./i18n15.js";
import "./i18n16.js";
import "./i18n17.js";
import "./i18n18.js";
import "./i18n19.js";
import "./i18n20.js";
import "./i18n21.js";
import "./i18n22.js";
import "./i18n23.js";
import { buildBloodPressureMonitor, buildBloodGlucoseMeter } from "./mechanisms15.js";
import { buildDlpProjector, buildLcdProjector } from "./mechanisms16.js";
import { buildWindowsLaptop, buildMacbookLaptop, buildIpadAir } from "./mechanisms17.js";
import { buildIphoneProMax, buildIphoneDuo, buildAirpodsPro } from "./mechanisms18.js";
import { buildGrandPiano, buildSaxophone, buildTrumpet } from "./mechanisms19.js";
import { buildMusicBox, buildAcousticGuitar, buildViolin } from "./mechanisms20.js";
import { buildPipeOrgan, buildAccordion, buildDrumKit } from "./mechanisms21.js";
import { buildConcertHarp, buildElectricGuitar, buildHarpsichord } from "./mechanisms22.js";
import { buildErhu, buildFlute, buildFrenchHorn } from "./mechanisms23.js";
import "./i18n24.js";
import { buildTrombone, buildHarmonica, buildBagpipe } from "./mechanisms24.js";
import "./i18n25.js";
import { buildTimpani, buildMarimba, buildMetronome } from "./mechanisms25.js";
import "./i18n26.js";
import { buildCncSpindleAtc, buildCncLatheChuck, buildSurfaceGrinder } from "./mechanisms26.js";
import "./i18n27.js";
import "./i18n28.js";
import { buildInjectionMolder, buildCrankPress, buildPressBrake } from "./mechanisms27.js";
import { buildFiberLaserCutter, buildWireEdm, buildIndustrial3dPrinter } from "./mechanisms28.js";
import "./i18n29.js";
import { buildSixAxisRobot, buildBallScrewLinear, buildPlanetaryGearbox } from "./mechanisms29.js";
import "./i18n30.js";
import { buildScrewCompressor, buildAxialPistonPump, buildCentrifugalPump } from "./mechanisms30.js";
import "./i18n31.js";
import { buildOverheadCrane, buildSortingConveyor, buildRotaryPackaging } from "./mechanisms31.js";
import "./i18n32.js";
import { buildFourStrokeEngine, buildManualTransmission, buildAutomotiveDifferential } from "./mechanisms32.js";
import "./i18n33.js";
import { buildDiscBrakeAbs, buildRackPinionEps, buildMacphersonStrut } from "./mechanisms33.js";
import "./i18n34.js";
import { buildEvPermanentMagnetMotor, buildScooterCvt, buildBicycleDerailleur } from "./mechanisms34.js";
import "./i18n35.js";
import { buildTurbochargerWastegate, buildDualClutchDct, buildCvConstantVelocityJoint } from "./mechanisms35.js";
import "./i18n36.js";
import { buildHighSpeedPantograph, buildTrainBogieAirBrake, buildRailwayPointMachine } from "./mechanisms36.js";
import "./i18n37.js";
import "./i18n38.js";
import { buildMokaPot } from "./mechanisms38.js";
import "./i18n39.js";
import { buildCassetteStove } from "./mechanisms39.js";
import "./i18n40.js";
import { buildGarbageTruck, buildSkidSteer, buildTruckCrane, buildMixerTruck, buildExcavator, buildBulldozer, buildForklift, buildDumpTruck, buildLadderTruck, buildBoomPump, buildTowerCrane, buildArticulatingLadder, buildRoadRoller, buildMotorGrader, buildTowTruck, buildCarCarrier, buildRescueTruck, buildAirportFireTruck, buildSmokeExhaustTruck, buildAmphibiousVehicle, buildAmphibiousBus, buildAircraftTug, buildFarmTractor, buildReeferTruck, buildWingBodyTruck, buildContainerTruck, buildExtendableTrailer, buildTankerTruck, buildPumperFireEngine, buildCommunityPatrolCar, buildUnmarkedPoliceCar, buildMobilePoliceStation, buildLedSignPoliceCar, buildPostalTruck, buildTourCoach, buildCamperVan, buildElectricPalletTruck, buildBaggageTractor } from "./mechanisms40.js";
import { buildTurbofanJetEngine, buildHelicopterSwashplate, buildControllablePitchPropeller } from "./mechanisms37.js";
import { buildXrayMachine, buildUltrasoundMachine } from "./mechanisms14.js";
import { buildMechanicalPencil, buildPiezoLighter, buildMechKeySwitch, buildMouseEncoder, buildDrawerSlide, buildSeatbeltRetractor, buildWaterDispenser } from "./mechanisms13.js";
import { buildRobotVacuum, buildAirPurifier, buildSteamIron, buildElectricToothbrush, buildElectricShaver, buildSprayBottle } from "./mechanisms12.js";
import { buildRangeHood, buildBlender, buildCoffeeGrinder, buildWingCorkscrew, buildGasWaterHeater, buildPTrap } from "./mechanisms11.js";
import { buildLotionPump, buildStapler, buildCombinationLock, buildDynamicSpeaker, buildDigitalScale } from "./mechanisms10.js";
import { buildBidetSeat, buildThermostaticFaucet, buildWaterMeter, buildOfficeChairLift, buildSoftCloseHinge } from "./mechanisms9.js";
import { buildMicrowaveOven, buildWashingMachine, buildDishwasher, buildAirFryer, buildPressureCooker, buildRoPurifier } from "./mechanisms8.js";
import { buildAirConditioner, buildRefrigerator, buildThermosFlask, buildElectricKettle, buildGasStove, buildDehumidifier } from "./mechanisms7.js";
import { buildPowerBank } from "./mechanisms6.js";
import { buildElevator, buildEscalator, buildInductionCooktop, buildElectricOven, buildEspressoMachine } from "./mechanisms5.js";
import { mechText, partText, stepText } from "./speechText.js";
import { buildDoorCloser, buildTapeMeasure, buildFoldingUmbrella, buildZipper, buildNailClipper } from "./mechanisms4.js";
import { buildToiletTank, buildMixerFaucet, buildCircuitBreaker, buildToaster, buildRiceCooker, buildCompressor } from "./mechanisms3.js";
Object.assign(BUILDERS, { vacuum: buildVacuum, fan: buildFan, dryer: buildDryer, toiletTank: buildToiletTank, mixerFaucet: buildMixerFaucet, circuitBreaker: buildCircuitBreaker, toaster: buildToaster, riceCooker: buildRiceCooker, compressor: buildCompressor, doorCloser: buildDoorCloser, tapeMeasure: buildTapeMeasure, foldingUmbrella: buildFoldingUmbrella, zipper: buildZipper, nailClipper: buildNailClipper, elevator: buildElevator, escalator: buildEscalator, inductionCooktop: buildInductionCooktop, electricOven: buildElectricOven, espressoMachine: buildEspressoMachine, mokaPot: buildMokaPot, powerBank: buildPowerBank, cassetteStove: buildCassetteStove, garbageTruck: buildGarbageTruck, skidSteer: buildSkidSteer, truckCrane: buildTruckCrane, mixerTruck: buildMixerTruck, excavator: buildExcavator, bulldozer: buildBulldozer, forklift: buildForklift, dumpTruck: buildDumpTruck, ladderTruck: buildLadderTruck, boomPump: buildBoomPump, towerCrane: buildTowerCrane, articulatingLadder: buildArticulatingLadder, motorGrader: buildMotorGrader, towTruck: buildTowTruck, carCarrier: buildCarCarrier, rescueTruck: buildRescueTruck, airportFireTruck: buildAirportFireTruck, smokeExhaustTruck: buildSmokeExhaustTruck, amphibiousVehicle: buildAmphibiousVehicle, amphibiousBus: buildAmphibiousBus, aircraftTug: buildAircraftTug, farmTractor: buildFarmTractor, reeferTruck: buildReeferTruck, wingBodyTruck: buildWingBodyTruck, containerTruck: buildContainerTruck, extendableTrailer: buildExtendableTrailer, tankerTruck: buildTankerTruck, pumperFireEngine: buildPumperFireEngine, communityPatrolCar: buildCommunityPatrolCar, unmarkedPoliceCar: buildUnmarkedPoliceCar, mobilePoliceStation: buildMobilePoliceStation, ledSignPoliceCar: buildLedSignPoliceCar, postalTruck: buildPostalTruck, tourCoach: buildTourCoach, camperVan: buildCamperVan, electricPalletTruck: buildElectricPalletTruck, baggageTractor: buildBaggageTractor, roadRoller: buildRoadRoller, airConditioner: buildAirConditioner, refrigerator: buildRefrigerator, thermosFlask: buildThermosFlask, electricKettle: buildElectricKettle, gasStove: buildGasStove, dehumidifier: buildDehumidifier, microwaveOven: buildMicrowaveOven, washingMachine: buildWashingMachine, dishwasher: buildDishwasher, airFryer: buildAirFryer, pressureCooker: buildPressureCooker, roPurifier: buildRoPurifier, bidetSeat: buildBidetSeat, thermostaticFaucet: buildThermostaticFaucet, waterMeter: buildWaterMeter, officeChairLift: buildOfficeChairLift, softCloseHinge: buildSoftCloseHinge, lotionPump: buildLotionPump, stapler: buildStapler, combinationLock: buildCombinationLock, dynamicSpeaker: buildDynamicSpeaker, digitalScale: buildDigitalScale, rangeHood: buildRangeHood, blender: buildBlender, coffeeGrinder: buildCoffeeGrinder, wingCorkscrew: buildWingCorkscrew, gasWaterHeater: buildGasWaterHeater, pTrap: buildPTrap, robotVacuum: buildRobotVacuum, airPurifier: buildAirPurifier, steamIron: buildSteamIron, electricToothbrush: buildElectricToothbrush, electricShaver: buildElectricShaver, sprayBottle: buildSprayBottle, mechanicalPencil: buildMechanicalPencil, piezoLighter: buildPiezoLighter, mechKeySwitch: buildMechKeySwitch, mouseEncoder: buildMouseEncoder, drawerSlide: buildDrawerSlide, seatbeltRetractor: buildSeatbeltRetractor, waterDispenser: buildWaterDispenser, dlpProjector: buildDlpProjector, lcdProjector: buildLcdProjector, windowsLaptop: buildWindowsLaptop, macbookLaptop: buildMacbookLaptop, ipadAir: buildIpadAir, iphoneProMax: buildIphoneProMax, iphoneDuo: buildIphoneDuo, airpodsPro: buildAirpodsPro, grandPiano: buildGrandPiano, saxophone: buildSaxophone, trumpet: buildTrumpet, musicBox: buildMusicBox, acousticGuitar: buildAcousticGuitar, violin: buildViolin, pipeOrgan: buildPipeOrgan, accordion: buildAccordion, drumKit: buildDrumKit, concertHarp: buildConcertHarp, electricGuitar: buildElectricGuitar, harpsichord: buildHarpsichord, erhu: buildErhu, flute: buildFlute, frenchHorn: buildFrenchHorn, trombone: buildTrombone, harmonica: buildHarmonica, bagpipe: buildBagpipe, timpani: buildTimpani, marimba: buildMarimba, metronome: buildMetronome, cncSpindleAtc: buildCncSpindleAtc, cncLatheChuck: buildCncLatheChuck, surfaceGrinder: buildSurfaceGrinder, injectionMolder: buildInjectionMolder, crankPress: buildCrankPress, pressBrake: buildPressBrake, fiberLaserCutter: buildFiberLaserCutter, wireEdm: buildWireEdm, industrial3dPrinter: buildIndustrial3dPrinter, sixAxisRobot: buildSixAxisRobot, ballScrewLinear: buildBallScrewLinear, planetaryGearbox: buildPlanetaryGearbox, screwCompressor: buildScrewCompressor, axialPistonPump: buildAxialPistonPump, centrifugalPump: buildCentrifugalPump, overheadCrane: buildOverheadCrane, sortingConveyor: buildSortingConveyor, rotaryPackaging: buildRotaryPackaging, fourStrokeEngine: buildFourStrokeEngine, manualTransmission: buildManualTransmission, automotiveDifferential: buildAutomotiveDifferential, discBrakeAbs: buildDiscBrakeAbs, rackPinionEps: buildRackPinionEps, macphersonStrut: buildMacphersonStrut, evPermanentMagnetMotor: buildEvPermanentMagnetMotor, scooterCvt: buildScooterCvt, bicycleDerailleur: buildBicycleDerailleur, turbochargerWastegate: buildTurbochargerWastegate, dualClutchDct: buildDualClutchDct, cvConstantVelocityJoint: buildCvConstantVelocityJoint, highSpeedPantograph: buildHighSpeedPantograph, trainBogieAirBrake: buildTrainBogieAirBrake, railwayPointMachine: buildRailwayPointMachine, turbofanJetEngine: buildTurbofanJetEngine, helicopterSwashplate: buildHelicopterSwashplate, controllablePitchPropeller: buildControllablePitchPropeller, xrayMachine: buildXrayMachine, ultrasoundMachine: buildUltrasoundMachine, bloodPressureMonitor: buildBloodPressureMonitor, bloodGlucoseMeter: buildBloodGlucoseMeter });
import { VOCAB, slug, UI4 } from "./vocab.js";
import { vocabForCard } from "./vocabmatch.js";
import { POOLS, vocabForCardIJ, ijRegex } from "./vocab_ij.js";
import { UI5 } from "./ui5.js";
import { narrSlots } from "./narrseg.js";
import CUES from "./narr_cues.json";
import { BM, BMT, bmKey, bmSet, bmDel, bmClear, bmNewest, bmTime, bmHasMech, bmOnChange, bmReplace } from "./bookmarks.js";
import { initSync, syncNow, signIn, signOutSync, notifyLocalChange, syncState } from "./sync.js";
import "./style.css";

const LS_KEY = "ms3d.lang", MECH_KEY = "ms3d.mech";
const $ = (s) => document.querySelector(s);
let lang = localStorage.getItem(LS_KEY);
if (!LANGS.some((l) => l.code === lang)) lang = "en";
const t = (k) => UI[k]?.[lang] ?? BMT[k]?.[lang] ?? UI4[k]?.[lang] ?? UI5[k]?.[lang] ?? UI[k]?.en ?? BMT[k]?.en ?? UI4[k]?.en ?? UI5[k]?.en ?? k;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const canvas = $("#scene");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
catch (e) { $("#loading").textContent = t("noWebgl"); throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;
const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 10);
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.9;
const camera = new THREE.PerspectiveCamera(35, 1, 0.04, 40);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 0.1; controls.maxDistance = 8; controls.autoRotateSpeed = 1.2; controls.screenSpacePanning = true;
const hemi = new THREE.HemisphereLight(0xc8dcff, 0x1a1024, 0.5); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0e0, 2.2); key.position.set(2, 3, 2.5); scene.add(key);
const fill = new THREE.DirectionalLight(0x9ec5ff, 0.8); fill.position.set(-2.5, 1.4, 1.6); scene.add(fill);
const back = new THREE.DirectionalLight(0xffffff, 0.9); back.position.set(0, 2.2, -3); scene.add(back);
const rim = new THREE.DirectionalLight(0x66d0ff, 1.3); rim.position.set(-1.8, 2.6, -2.4); scene.add(rim);
const floorG = new THREE.Group(); scene.add(floorG);
{
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(90,180,255,0.35)"); gr.addColorStop(0.5, "rgba(60,120,220,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); floor.renderOrder = -2;
  floor.rotation.x = -Math.PI / 2; floorG.add(floor);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.706, 96), new THREE.MeshBasicMaterial({ color: 0x4fa8ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); ring.renderOrder = -1;
  ring.rotation.x = -Math.PI / 2; floorG.add(ring);
  floor.raycast = ring.raycast = () => {};
}

const state = { mech: MECHS[localStorage.getItem(MECH_KEY)] ? localStorage.getItem(MECH_KEY) : "lock", vis: {}, isolated: null, selected: null, overview: false, animate: true, autoRotate: false, shell: 0.3, mt: 0, explode: 0, section: false, sectionV: 0.5, labels: false, flows: true, stepMode: false, dmode: "hot", step: 0, stepT: 0, rt: 0 };
// ---------- Light / Dark theme (default light) ----------
const THEME_KEY = "ms3d.theme";
let theme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
const floorTex = {};
for (const th of ["dark", "light"]) { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  if (th === "dark") { gr.addColorStop(0, "rgba(90,180,255,0.35)"); gr.addColorStop(0.5, "rgba(60,120,220,0.12)"); } else { gr.addColorStop(0, "rgba(100,116,139,0.30)"); gr.addColorStop(0.5, "rgba(148,163,184,0.14)"); }
  gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); floorTex[th] = new THREE.CanvasTexture(c); floorTex[th].colorSpace = THREE.SRGBColorSpace; }
const BG_LIGHT = new THREE.Color(0xf4f6fa);
function applyThemeModel() {
  if (!M) return; const light = theme === "light";
  M.K.root.traverse((o) => {
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const mt of mats) {
      if (mt.userData.housing && mt.color) { if (!mt.userData.baseCol) mt.userData.baseCol = mt.color.clone(); mt.color.copy(mt.userData.baseCol); if (light) mt.color.multiplyScalar(0.74); }
      if (mt.blending === THREE.AdditiveBlending || mt.userData.addit) { mt.userData.addit = true; mt.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending; mt.needsUpdate = true; }
      if (o.userData.flow) mt.color.setScalar(light ? 0.68 : 1);
    }
    if (o.userData.themeEdge) o.visible = light;
  });
}
function addEdges() {
  const lm = new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.32, depthWrite: false });
  for (const mesh of allMeshes) { if (mesh.isInstancedMesh || !mesh.material.userData.housing || !mesh.geometry) continue;
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), lm); e.userData.themeEdge = true; e.renderOrder = 11; e.raycast = () => {}; mesh.add(e); }
}
function applyTheme(th) {
  theme = th; localStorage.setItem(THEME_KEY, th);
  document.documentElement.dataset.theme = th;
  const light = th === "light";
  scene.background = light ? BG_LIGHT : null;
  renderer.toneMappingExposure = light ? 0.98 : 1.05;
  hemi.color.set(light ? 0xffffff : 0xc8dcff); hemi.groundColor.set(light ? 0x8a94a6 : 0x1a1024); hemi.intensity = light ? 0.75 : 0.5;
  key.intensity = light ? 2.4 : 2.2; rim.color.set(light ? 0x9fb4d8 : 0x66d0ff); rim.intensity = light ? 0.9 : 1.3; back.intensity = light ? 1.1 : 0.9;
  const fl = floorG.children[0], rg = floorG.children[1]; if (fl) { fl.material.map = floorTex[th]; fl.material.needsUpdate = true; }
  if (rg) { rg.material.color.set(light ? 0x94a3b8 : 0x4fa8ff); rg.material.opacity = light ? 0.75 : 0.35; }
  document.querySelectorAll("#theme-seg button").forEach((b) => b.classList.toggle("active", b.dataset.th === th));
  applyThemeModel();
}
document.querySelectorAll("#theme-seg button").forEach((b) => (b.onclick = () => applyTheme(b.dataset.th)));
function renderThemeTexts() { document.querySelectorAll("#theme-seg button").forEach((b) => { const s = b.querySelector(".tx"); if (s) s.textContent = t(b.dataset.th); b.title = t(b.dataset.th); }); }

let M = null, allMeshes = [], bbox = new THREE.Box3();
const mech = () => MECHS[state.mech];
const partIds = () => Object.keys(mech().parts);

function dispose(o) { o.traverse((m) => { if (m.isMesh || m.isSprite) { m.geometry?.dispose(); const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach((x) => { x.map?.dispose(); x.dispose(); }); } }); }
function loadMech(id) { const prevMech = state.mech; setTimeout(() => { try { if (isDone(id) || isDone(prevMech)) { buildCats(); buildMechBar(); } donePaint(); } catch (e) {} }, 0); if (ttsReady) stopSpeech();
  stopSpeech();
  if (M) { scene.remove(M.K.root); dispose(M.K.root); }
  state.mech = id; localStorage.setItem(MECH_KEY, id);
  M = BUILDERS[id]();
  document.querySelectorAll("#stepbar .mech-hud").forEach((e) => e.remove()); if (M.hud) $("#stepbar").prepend(M.hud); // v16: per-mechanism live HUD (blood pressure chart)
  try { M.animate(0, 0); } catch (e) {}
  scene.add(M.K.root);
  allMeshes = []; state.vis = {}; state.isolated = null; state.selected = null; state.mt = 0;
  for (const pid of partIds()) { state.vis[pid] = true; for (const m of M.K.parts[pid]?.meshes || []) { allMeshes.push(m); const mt = m.material; if (!mt.userData.base && mt.emissive) mt.userData.base = { e: mt.emissive.clone(), i: mt.emissiveIntensity }; } }
  for (const m of allMeshes) { if (m.isInstancedMesh) continue; const mm = m.material; if (mm.userData.housing) m.renderOrder = 10; else if (mm.transparent) { m.renderOrder = 2; mm.depthWrite = false; } else m.renderOrder = 0; }
  M.K.root.updateMatrixWorld(true);
  bbox = new THREE.Box3(); for (const m of allMeshes) bbox.expandByObject(m);
  if (M.setMode) M.setMode(state.dmode);
  state.step = 0; state.stepT = 0; applyExplode(); applySection(); buildStepBar(); buildLabels();
  floorG.position.y = bbox.min.y - 0.01;
  const s = bbox.getSize(new THREE.Vector3()); floorG.scale.setScalar(Math.max(s.x, s.z) * 0.85);
  addEdges(); applyThemeModel();
  applyShell(); applyVisibility(); buildMechBar(); buildCats(); renderTexts(); buildDMode();
  setView("full", 900);
  state.overview = window.innerWidth > 860; renderInfo();
}

function applyExplode() {
  if (!M) return; const ex = M.explode || {};
  for (const pid of partIds()) { const p = M.K.parts[pid]; if (!p) continue; const o = ex[pid] || [0, 0, 0]; p.obj.position.set(o[0] * state.explode, o[1] * state.explode, o[2] * state.explode); }
}
function eachMat(fn) { M.K.root.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && !o.userData.flow) (Array.isArray(o.material) ? o.material : [o.material]).forEach(fn); }); }
function applySection() {
  if (!M) return;
  clipPlane.constant = THREE.MathUtils.lerp(bbox.max.z + 0.02, bbox.min.z + (bbox.max.z - bbox.min.z) * 0.15, state.sectionV);
  const planes = state.section ? [clipPlane] : [];
  eachMat((m) => { if ((m.clippingPlanes?.length || 0) !== planes.length) { m.clippingPlanes = planes; m.clipShadows = true; m.needsUpdate = true; } });
}
function applyShell() {
  if (!M) return;
  for (const m of M.K.housing) {
    m.opacity = Math.min(1, state.shell * (m.userData.hk ?? 0.75));
    const tr = m.opacity < 0.999, dw = !tr && m.userData.hk > 1;
    if (m.transparent !== tr || m.depthWrite !== (tr ? false : m.userData.hk > 1)) { m.transparent = tr; m.depthWrite = tr ? false : m.userData.hk > 1; m.needsUpdate = true; }
    if (m.userData.hk <= 1) { m.transparent = true; m.depthWrite = false; }
  }
  for (const id of M.K.housingIds) M.K.parts[id].obj.userData.fadeHidden = state.shell < 0.02;
  applyVisibility();
}
function applyVisibility() {
  if (!M) return;
  for (const pid of partIds()) { const p = M.K.parts[pid]; if (!p) continue; p.obj.visible = state.vis[pid] && !p.obj.userData.fadeHidden; }
  syncSidebar();
}
function isShown(obj) { for (let o = obj; o; o = o.parent) if (!o.visible) return false; return true; }

// ---------- camera ----------
function views() {
  const c = bbox.getCenter(new THREE.Vector3()), r = bbox.getSize(new THREE.Vector3()).length() * 0.5;
  const fv = THREE.MathUtils.degToRad(camera.fov) / 2, fh = Math.atan(Math.tan(fv) * camera.aspect), ui = window.innerWidth > 860 ? 1.12 * (M.deskZoom || 1) : (M.mobZoom || 1.0); // v80: optional per-mechanism desktop zoom-out for tall models
  const d = (r / Math.sin(Math.min(fv, fh))) * 1.08 * ui;
  const cl = M.K.parts[M.closeup]?.obj; let cc = c.clone(), cr = r * 0.5;
  if (cl) { const b = new THREE.Box3().setFromObject(cl); if (!b.isEmpty()) { cc = b.getCenter(new THREE.Vector3()); cr = Math.max(b.getSize(new THREE.Vector3()).length() * 0.5, 0.08); } }
  return {
    full: { target: [c.x, c.y + r * 0.12, c.z], pos: [c.x + d * 0.54, c.y + r * 0.12 + d * 0.378, c.z + d * 0.864] },
    front: { target: c.toArray(), pos: [c.x, c.y + d * 0.05, c.z + d] },
    side: { target: c.toArray(), pos: [c.x + d, c.y + d * 0.08, c.z] },
    cutaway: { target: c.toArray(), pos: [c.x + d * 0.3, c.y + d * 0.2, c.z + d * 0.72] },
    close: { target: cc.toArray(), pos: ((k) => [cc.x + cr * k[0], cc.y + cr * k[1], cc.z + cr * k[2]])(M.closeDir || [1.2, 0.9, 3.4]) },
  };
}
let tween = null;
function flyTo(pos, target, dur = 900) {
  const aspectK = 1;
  const tgt = new THREE.Vector3(...target), p = new THREE.Vector3(...pos).sub(tgt).multiplyScalar(aspectK).add(tgt);
  tween = { t0: performance.now(), dur, fromP: camera.position.clone(), fromT: controls.target.clone(), toP: p, toT: tgt };
}
function setView(name, dur) {
  const v = views()[name]; flyTo(v.pos, v.target, dur);
  if (name === "cutaway") { state.shell = 0.08; $("#shell").value = state.shell; applyShell(); }
  document.querySelectorAll(".view-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
}
function frameObjects(objs) {
  const box = new THREE.Box3(); objs.forEach((o) => box.expandByObject(o)); if (box.isEmpty()) return;
  const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length();
  const dist = Math.max(size * 1.7, 0.35), dir = camera.position.clone().sub(controls.target).normalize();
  flyTo(c.clone().addScaledVector(dir, dist).toArray(), c.toArray());
}

// ---------- selection ----------
function setHighlight(pid, on) {
  const p = pid && M.K.parts[pid]; if (!p) return;
  for (const m of new Set(p.meshes.map((x) => x.material))) {
    if (!m.emissive) continue; m.userData.hl = on;
    if (on) { m.emissive.set("#ffd27a"); m.emissiveIntensity = 0.35; } else if (m.userData.base) { m.emissive.copy(m.userData.base.e); m.emissiveIntensity = m.userData.base.i; }
  }
}
function select(pid) { if (ttsReady && pid !== state.selected) stopSpeech();
  stopSpeech();
  if (state.selected) setHighlight(state.selected, false);
  state.selected = pid; state.overview = false;
  if (pid) setHighlight(pid, true);
  renderInfo(); syncSidebar();
}
function isolate(pid) { state.isolated = pid; for (const id of partIds()) state.vis[id] = id === pid; if (M.K.housingIds.has(pid) && state.shell < 0.15) { state.shell = 0.4; $("#shell").value = 0.4; applyShell(); } applyVisibility(); select(pid); frameObjects([M.K.parts[pid].obj]); }
function showAll(v = true) { state.isolated = null; for (const id of partIds()) state.vis[id] = v; applyVisibility(); }

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(x, y) {
  const r = canvas.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(allMeshes, false).filter((h) => isShown(h.object));
  const solid = hits.find((h) => !h.object.material.userData.housing);
  return (solid || hits[0])?.object.userData.part || null;
}
let down = null;
canvas.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener("pointerup", (e) => { if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null; if (moved > 6) return; select(pick(e.clientX, e.clientY)); });
const tip = $("#tooltip");
canvas.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || e.buttons) { tip.hidden = true; return; }
  const id = pick(e.clientX, e.clientY);
  if (id) { tip.hidden = false; tip.textContent = mech().parts[id].name[lang]; tip.style.left = e.clientX + 14 + "px"; tip.style.top = e.clientY + 12 + "px"; canvas.style.cursor = "pointer"; }
  else { tip.hidden = true; canvas.style.cursor = "grab"; }
});
canvas.addEventListener("pointerleave", () => (tip.hidden = true));

// ---------- UI ----------
function buildLangSelect() { const s = $("#lang"); s.innerHTML = LANGS.map((l) => '<option value="' + l.code + '">' + l.label + "</option>").join(""); s.value = lang; s.onchange = () => setLang(s.value); }
function setLang(l) { lang = l; localStorage.setItem(LS_KEY, l); stopSpeech(); renderTexts(); buildMechBar(); buildCats(); renderInfo(); buildStepBar(); buildLabels(); buildDMode(); }
function renderTexts() { renderThemeTexts();
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute("aria-label", el.title); }); try { renderSync(); bmPaint(); } catch (e) {}
  document.title = t("title") + " · " + mech().name[lang];
  $("#mech-title").textContent = mech().name[lang];
  buildPartList();
}
function buildMechBar() {
  const all = CATEGORIES.flatMap((c) => c.mechanisms);
  $("#mechbar").innerHTML = all.filter((id) => !isDone(id) || id === state.mech).map((id) => '<button class="mech-btn' + (id === state.mech ? " active" : "") + (isDone(id) ? " done" : "") + '" data-mech="' + id + '" title="' + esc(MECHS[id].name[lang]) + '"><span class="ic">' + MECHS[id].icon + '</span><span class="nm">' + esc(MECHS[id].name[lang]) + "</span></button>").join("");
  $("#mechbar").querySelectorAll(".mech-btn").forEach((b) => (b.onclick = () => b.dataset.mech !== state.mech && loadMech(b.dataset.mech)));
  requestAnimationFrame(() => { const bar = $("#mechbar"), a = bar.querySelector(".mech-btn.active"); if (!a) return; const l = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2; bar.scrollTo({ left: Math.max(0, l), behavior: "smooth" }); });
}
$("#mechbar").addEventListener("wheel", (e) => { const bar = e.currentTarget; if (bar.scrollWidth <= bar.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; bar.scrollLeft += e.deltaY; e.preventDefault(); }, { passive: false });
function buildCats() { buildCats0(); if (typeof bmMarkSidebar === "function") try { bmMarkSidebar(); } catch (e) {} }
function collapsedCats() { try { return new Set(JSON.parse(localStorage.getItem("ms3d.collapsedCats") || "[]")); } catch (e) { return new Set(); } }
function buildCats0() {
  const col = collapsedCats();
  $("#cat-list").innerHTML = CATEGORIES.map((c) => {
    const shut = col.has(c.id), left = c.mechanisms.filter((id) => !isDone(id)).length, tot = c.mechanisms.length;
    const vis = c.mechanisms.filter((id) => !isDone(id) || id === state.mech);
    return '<li class="cat' + (c.soon ? " soon" : "") + (shut ? " collapsed" : "") + '" data-cat="' + c.id + '"><div class="cat-row"' + (c.soon ? "" : ' role="button" tabindex="0" aria-expanded="' + !shut + '" title="' + esc(t("catToggle")) + '"') + ">" + (c.soon ? '<span class="chev"></span>' : '<span class="chev">' + (shut ? "▸" : "▾") + "</span>") + "<span>" + c.icon + "</span><span>" + esc(c.name[lang]) + "</span>" + (c.soon ? '<span class="tag">' + esc(t("soon")) + "</span>" : '<span class="count' + (left < tot ? " partial" : "") + '" title="' + esc(t("doneLeft").replace("{n}", left).replace("{t}", tot)) + '">' + (left < tot ? left + "/" + tot : tot) + "</span>") + '</div><ul class="mechs">' +
      vis.map((id) => '<li class="mech-item' + (id === state.mech ? " active" : "") + (isDone(id) ? " done" : "") + '" data-mech="' + id + '"><span>' + MECHS[id].icon + '</span><span class="nm">' + (isDone(id) ? '<i class="dmk">✓</i> ' : "") + esc(MECHS[id].name[lang]) + '</span><span class="count">' + Object.keys(MECHS[id].parts).length + '</span><button class="info-btn" data-ov="' + id + '" title="' + esc(t("overview")) + '">i</button></li>').join("") + "</ul></li>";
  }).join("");
  $("#cat-list").querySelectorAll(".cat-row[role=button]").forEach((row) => {
    const tog = () => { const li = row.closest(".cat"), id = li.dataset.cat, set = collapsedCats(); if (set.has(id)) set.delete(id); else set.add(id); localStorage.setItem("ms3d.collapsedCats", JSON.stringify([...set])); const shut = set.has(id); li.classList.toggle("collapsed", shut); row.setAttribute("aria-expanded", String(!shut)); row.querySelector(".chev").textContent = shut ? "▸" : "▾"; };
    row.onclick = tog; row.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } };
  });
  $("#cat-list").querySelectorAll(".mech-item").forEach((li) => (li.onclick = (e) => {
    const id = li.dataset.mech;
    if (e.target.dataset.ov) { if (id !== state.mech) loadMech(id); select(null); state.overview = true; renderInfo(); return; }
    if (id !== state.mech) loadMech(id);
    if (window.innerWidth < 860) document.body.classList.remove("drawer-open");
  }));
}
function buildPartList() {
  const P = mech().parts;
  $("#part-list").innerHTML = partIds().map((id) => '<li class="org" data-id="' + id + '"><label class="chk"><input type="checkbox" data-part="' + id + '"><span class="dot" style="color:' + P[id].color + ";background:" + P[id].color + '"></span><span class="nm">' + esc(P[id].name[lang]) + '</span></label><button class="info-btn" data-info="' + id + '">i</button><button class="iso" data-iso="' + id + '">' + esc(t("isolate")) + "</button></li>").join("");
  const L = $("#part-list");
  L.querySelectorAll("input[data-part]").forEach((i) => (i.onchange = () => { state.isolated = null; state.vis[i.dataset.part] = i.checked; applyVisibility(); }));
  L.querySelectorAll("[data-info]").forEach((b) => (b.onclick = () => { const id = b.dataset.info; select(id); if (window.innerWidth < 860) document.body.classList.remove("drawer-open"); }));
  L.querySelectorAll("[data-iso]").forEach((b) => (b.onclick = () => { isolate(b.dataset.iso); if (window.innerWidth < 860) document.body.classList.remove("drawer-open"); }));
  L.querySelectorAll(".nm").forEach((n) => (n.onclick = (e) => { e.preventDefault(); select(n.closest(".org").dataset.id); }));
  syncSidebar();
}
function syncSidebar() {
  document.querySelectorAll("#part-list input[data-part]").forEach((i) => (i.checked = !!state.vis[i.dataset.part]));
  document.querySelectorAll("#part-list .org").forEach((li) => li.classList.toggle("sel", li.dataset.id === state.selected));
  $("#iso-banner").hidden = !state.isolated;
  const hb = $("#info-hide"); if (state.selected) hb.textContent = state.vis[state.selected] ? t("hide") : t("show");
}
$("#show-all").onclick = () => showAll(true);
$("#hide-all").onclick = () => showAll(false);
$("#exit-iso").onclick = () => showAll(true);
$("#animate").onchange = (e) => (state.animate = e.target.checked);
$("#autorotate").onchange = (e) => (controls.autoRotate = state.autoRotate = e.target.checked);
$("#shell").oninput = (e) => { state.shell = +e.target.value; applyShell(); };
document.querySelectorAll(".view-btn").forEach((b) => (b.onclick = () => setView(b.dataset.view)));
$("#menu-btn").onclick = () => document.body.classList.toggle("drawer-open");
$("#scrim").onclick = () => document.body.classList.remove("drawer-open");
$("#info-close").onclick = () => { state.overview = false; select(null); };
$("#info-focus").onclick = () => frameObjects([state.selected ? M.K.parts[state.selected].obj : M.K.root]);
$("#info-iso").onclick = () => state.selected && isolate(state.selected);
$("#info-hide").onclick = () => { if (!state.selected) return; state.vis[state.selected] = !state.vis[state.selected]; applyVisibility(); };

$("#explode").oninput = (e) => { state.explode = +e.target.value; applyExplode(); };
$("#section").onchange = (e) => { state.section = e.target.checked; $("#section-v").disabled = !state.section; applySection(); };
$("#section-v").oninput = (e) => { state.sectionV = +e.target.value; applySection(); };
$("#labels-t").onchange = (e) => { state.labels = e.target.checked; $("#labels").hidden = !state.labels; if (state.labels) buildLabels(); };
$("#flows-t").onchange = (e) => (state.flows = e.target.checked);

var ttsReady = false;
// ---------- Step bar ----------
function buildStepBar() {
  const n = M.steps ? M.steps.length : 0, st = mech().steps || [];
  $("#mode-play").classList.toggle("active", !state.stepMode); $("#mode-step").classList.toggle("active", state.stepMode);
  $("#step-pills").innerHTML = state.stepMode ? Array.from({ length: n }, (_, i) => '<button class="pill' + (i === state.step ? " active" : "") + '" data-s="' + i + '">' + (i + 1) + "</button>").join("") : "";
  $("#step-pills").querySelectorAll(".pill").forEach((b) => (b.onclick = () => goStep(+b.dataset.s)));
  $("#step-prev").hidden = $("#step-next").hidden = !state.stepMode;
  const cap = $("#step-cap"); cap.hidden = !state.stepMode || !st[state.step];
  if (!cap.hidden) { $("#step-title").innerHTML = esc(t("step") + " " + (state.step + 1) + " · ") + stepHl(st[state.step].title[lang]); $("#step-text").innerHTML = stepHl(st[state.step].text[lang]);
    const bb = $("#step-bi"); if (bb) { bb.hidden = !mech().bi; bb.classList.toggle("on", biOn()); }
    if (mech().bi && biOn()) { const o = biOther(), s2 = st[state.step]; $("#step-text").innerHTML += '<span class="bi2" lang="' + o + '"><b>' + (o === "en" ? enHl(s2.title.en) : esc(s2.title[o])) + "</b> " + (o === "en" ? enHl(s2.text.en) : esc(s2.text[o])) + "</span>"; } }
  $("#step-tts").hidden = !state.stepMode;
  $("#step-tts").textContent = speaking && speakingStep ? "⏹" : "🔊";
}
// v14: clickable vocab highlights inside the Step-by-step caption (uses the mechanism overview word list)
function stepHl(text) {
  try {
    const m = mech(), vs = vocabSet();
    if (vs === "en") { if (lang !== "en") return esc(text); let h = esc(text); for (const { v } of vocabForCard(state.mech, m, null)) h = h.replace(new RegExp("\\b(" + v.match + ")\\b", "gi"), '<button class="vw" data-v="' + slug(v.word) + '">$1</button>'); return h; }
    if (lang !== vs) return esc(text); const il = vocabForCardIJ(vs, m, null), re = ijRegex(il); if (!re) return esc(text);
    return esc(text).replace(re, (...a) => { const i = a.slice(1, il.length + 1).findIndex((x) => x !== undefined); return i < 0 ? a[0] : '<button class="vw" data-v="' + vs + "-" + il[i].slug + '">' + a[0] + "</button>"; });
  } catch (e) { return esc(text); }
}
function gotoVocab(dv) {
  if (state.selected || !state.overview || $("#info").hidden) { select(null); state.overview = true; renderInfo(); }
  const go = () => { const c = document.getElementById("vc-" + dv); if (!c) return false; c.scrollIntoView({ behavior: "smooth", block: "center" }); c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash"); return true; };
  setTimeout(() => { if (!go()) setTimeout(go, 300); }, 120);
}
$("#step-cap").addEventListener("click", (e) => { const w = e.target.closest(".vw"); if (w) { e.stopPropagation(); gotoVocab(w.dataset.v); } });
function goStep(i) { const n = M.steps.length; state.step = (i + n) % n; state.stepT = 0; stopSpeech(); buildStepBar(); stepCam(); }
// v16: optional per-step camera framing (mechanism supplies stepCam(i) -> { target, r, dir })
function stepCam() { if (!M || !M.stepCam || !state.stepMode) return; const v = M.stepCam(state.step); if (!v) return;
  const fv = THREE.MathUtils.degToRad(camera.fov) / 2, fh = Math.atan(Math.tan(fv) * camera.aspect), d = v.r / Math.sin(Math.min(fv, fh)) * (window.innerWidth > 860 ? 2.3 : 1.7);
  const dir = new THREE.Vector3(...v.dir).normalize(), tg = new THREE.Vector3(...v.target); tg.y -= v.r * (window.innerWidth > 860 ? 0.9 : 0); // v17.1: phones use the dynamic view offset instead
  flyTo(tg.clone().addScaledVector(dir, d).toArray(), tg.toArray(), 900); }
// v16: 中英對照 (bilingual) for mechanisms that define m.bi
const biOn = () => { const v = localStorage.getItem("ms3d.bi"); return v === null ? lang === "zh-TW" || lang === "en" : v === "1"; };
const biOther = () => (lang === "zh-TW" ? "en" : "zh-TW");
function setBi(v) { localStorage.setItem("ms3d.bi", v ? "1" : "0"); buildStepBar(); renderBi(); }
function enHl(text) { try { if (vocabSet() !== "en") return esc(text); let h = esc(text); for (const { v } of vocabForCard(state.mech, mech(), null)) h = h.replace(new RegExp("\\b(" + v.match + ")\\b", "gi"), '<button class="vw" data-v="' + slug(v.word) + '">$1</button>'); return h; } catch (e) { return esc(text); } }
function renderBi() {
  const box = $("#info-bi"); if (!box) return; const m = mech();
  if (!m.bi || state.selected) { box.hidden = true; box.innerHTML = ""; return; }
  box.hidden = false; const on = biOn(), zh = (x) => x["zh-TW"], en = (x) => x.en;
  let h = '<div class="bi-head"><b>中英對照 · Bilingual</b><button type="button" class="bi-toggle' + (on ? " on" : "") + '" aria-pressed="' + on + '">' + (on ? "ON" : "OFF") + "</button></div>";
  if (on) {
    h += '<div class="bi-an"><p class="zh">💡 ' + esc(m.bi.analogy[0]) + '</p><p class="en">' + enHl(m.bi.analogy[1]) + "</p></div>";
    h += m.steps.map((s, i) => '<div class="bi-step" data-s="' + i + '"><div class="bi-n">' + (i + 1) + '</div><div><p class="zh"><b>' + esc(zh(s.title)) + "</b>　" + esc(zh(s.text)) + '</p><p class="en"><b>' + enHl(en(s.title)) + "</b> " + enHl(en(s.text)) + "</p></div></div>").join("");
    h += '<h5>術語小辭典 · Glossary</h5><dl class="bi-gl">' + m.bi.glossary.map(([a, b, c, d]) => "<dt>" + esc(a) + " <i>" + esc(b) + "</i></dt><dd>" + esc(c) + "<br><span>" + esc(d) + "</span></dd>").join("") + "</dl>";
  }
  box.innerHTML = h;
  box.querySelector(".bi-toggle").onclick = () => setBi(!on);
  box.querySelectorAll(".bi-step").forEach((el) => (el.onclick = (e) => { if (e.target.closest(".vw")) return; state.stepMode = true; goStep(+el.dataset.s); }));
}
$("#info").addEventListener("click", (e) => { const w = e.target.closest("#info-bi .vw"); if (w) { e.stopPropagation(); gotoVocab(w.dataset.v); } });

$("#mode-play").onclick = () => { state.stepMode = false; stopSpeech(); buildStepBar(); };
$("#mode-step").onclick = () => { state.stepMode = true; state.stepT = 0; buildStepBar(); stepCam(); };
$("#step-bi").onclick = (e) => { e.stopPropagation(); setBi(!biOn()); };
$("#step-prev").onclick = () => goStep(state.step - 1);
$("#step-next").onclick = () => goStep(state.step + 1);
let speakingStep = false;
$("#step-tts").onclick = () => { if (speaking && speakingStep) { stopSpeech(); return; } playClip("step_" + state.mech + "_" + state.step, stepText(mech().steps[state.step], lang)); speakingStep = true; updateTtsBtn(); buildStepBar(); };

// ---------- Hair dryer cold / warm / hot mode ----------
const DM_ICON = { cold: "❄️", warm: "🌤️", hot: "🔥" };
function buildDMode() {
  const el = $("#dmode"); if (!el) return;
  el.hidden = !(M && M.setMode);
  if (el.hidden) return;
  el.querySelectorAll("[data-dm]").forEach((b) => { const k = b.dataset.dm; b.textContent = DM_ICON[k] + " " + t("dm" + k[0].toUpperCase() + k.slice(1)); b.classList.toggle("active", state.dmode === k); b.setAttribute("aria-pressed", state.dmode === k); });
  $("#dmode-note").textContent = t("dmNote" + state.dmode[0].toUpperCase() + state.dmode.slice(1));
}
function setDMode(m) { state.dmode = m; if (M && M.setMode) M.setMode(m); buildDMode(); }
document.querySelectorAll("#dmode [data-dm]").forEach((b) => (b.onclick = () => setDMode(b.dataset.dm)));

// ---------- 3D labels ----------
let labelEls = {};
function buildLabels() {
  const box = $("#labels"); box.innerHTML = '<svg id="label-lines"></svg>'; labelEls = {};
  if (!M || !state.labels) return;
  for (const id of partIds()) { const el = document.createElement("button"); el.className = "lbl"; el.innerHTML = '<span class="ldot" style="background:' + mech().parts[id].color + '"></span>' + esc(mech().parts[id].name[lang]); el.onclick = () => select(id); box.appendChild(el); labelEls[id] = el; }
}
const _b = new THREE.Box3(), _v = new THREE.Vector3();
let _lastLines = "";
function updateLabels() {
  const W = window.innerWidth, H = window.innerHeight, lines = []; const cx = W / 2, cy = H / 2;
  for (const id of partIds()) {
    const el = labelEls[id], p = M.K.parts[id]; if (!el || !p) continue;
    if (!isShown(p.obj) || (M.K.housingIds.has(id) && state.shell < 0.05)) { el.style.display = "none"; continue; }
    _b.makeEmpty(); for (const m of p.meshes) if (!m.isInstancedMesh) _b.expandByObject(m); if (_b.isEmpty()) { el.style.display = "none"; continue; }
    _b.getCenter(_v).project(camera); if (_v.z > 1) { el.style.display = "none"; continue; }
    const x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H; const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
    const lx = x + (dx / l) * 46, ly = y + (dy / l) * 34;
    el.style.display = ""; el.style.transform = "translate(" + (dx < 0 ? "calc(" + lx + "px - 100%)" : lx + "px") + "," + (ly - 11) + "px)"; el.classList.toggle("sel", id === state.selected);
    lines.push('<line x1="' + x + '" y1="' + y + '" x2="' + lx + '" y2="' + ly + '"/><circle cx="' + x + '" cy="' + y + '" r="3"/>');
  }
  { const h = lines.join(""); if (h !== _lastLines) { _lastLines = h; $("#label-lines").innerHTML = h; } }
}

// ---------- Speech: pre-generated neural MP3 (Edge-TTS; Indonesian = Pocket TTS, 4 rotating voices) (primary) + Web Speech API (fallback) ----------
const synth = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window ? window.speechSynthesis : null;
const SPEEDS = [0.85, 1, 1.25], SPEED_KEY = "ms3d.speed";
let speed = SPEEDS.includes(+localStorage.getItem(SPEED_KEY)) ? +localStorage.getItem(SPEED_KEY) : 1;
const audio = new Audio(); audio.preload = "auto";
let speaking = false, playToken = 0, lastAudio = { key: "", url: "", src: "" };
function voiceFor(code) { const vs = synth.getVoices(); const lc = code.toLowerCase(); return vs.find((v) => v.lang.toLowerCase().replace("_", "-") === lc) || vs.find((v) => v.lang.toLowerCase().startsWith(lc.split("-")[0])) || null; }
function speechDone(tok) { if (tok !== playToken) return; speaking = false; speakingStep = false; updateTtsBtn(); if (M) buildStepBar(); }
function stopSpeech() {
  playToken++;
  if (!audio.paused) audio.pause();
  if (synth && (speaking || synth.speaking)) synth.cancel();
  speaking = false; speakingStep = false; updateTtsBtn(); if (M) buildStepBar();
}
function speakText(text, tok = playToken) {
  if (!synth) { speechDone(tok); return; } synth.cancel();
  const code = LANGS.find((l) => l.code === lang).voice, v = voiceFor(code);
  const chunks = text.split(/(?<=[.!?。！？])\s*/).map((s) => s.trim()).filter(Boolean);
  speaking = true; updateTtsBtn(); lastAudio.src = "speech";
  chunks.forEach((c, i) => { const u = new SpeechSynthesisUtterance(c); u.lang = code; if (v) u.voice = v; u.rate = (lang === "en" ? 0.98 : 1) * speed; if (i === chunks.length - 1) u.onend = u.onerror = () => speechDone(tok); synth.speak(u); });
}
function playClip(key, text) {
  stopSpeech();
  const tok = ++playToken, url = import.meta.env.BASE_URL + "audio/" + lang + "/" + key + ".mp3";
  speaking = true; updateTtsBtn(); lastAudio = { key, url, src: "mp3" };
  let fell = false; const fallback = () => { if (fell || tok !== playToken) return; fell = true; audio.pause(); speakText(text, tok); };
  audio.onended = () => speechDone(tok); audio.onerror = fallback;
  audio.src = url; audio.playbackRate = speed; audio.defaultPlaybackRate = speed;
  const pr = audio.play(); if (pr) pr.catch((e) => { if (e && e.name === "AbortError") return; fallback(); });
}
function setSpeed(s) { speed = s; localStorage.setItem(SPEED_KEY, String(s)); audio.playbackRate = s; audio.defaultPlaybackRate = s; renderSpeed(); }
function renderSpeed() { document.querySelectorAll(".speed-seg button").forEach((b) => { b.classList.toggle("active", +b.dataset.r === speed); b.setAttribute("aria-pressed", +b.dataset.r === speed); }); }
document.querySelectorAll(".speed-seg").forEach((seg) => { seg.innerHTML = SPEEDS.map((s) => '<button type="button" data-r="' + s + '">' + s + "×</button>").join(""); seg.querySelectorAll("button").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); setSpeed(+b.dataset.r); })); });
renderSpeed(); ttsReady = true;
function updateTtsBtn() { try { updatePlayer(); } catch (e) {} const b = $("#info-tts"); if (b) { b.hidden = true; return; } b.classList.toggle("playing", speaking && !speakingStep); b.textContent = speaking && !speakingStep ? "⏹ " + t("stop") : "🔊 " + t("read"); }
if (synth) synth.onvoiceschanged = () => synth.getVoices();
$("#info-tts").onclick = () => { if (speaking && !speakingStep) { stopSpeech(); return; } playClip(cardKey(), cardText()); speakingStep = false; updateTtsBtn(); };
function cardKey() { return state.selected ? "part_" + state.mech + "_" + state.selected : "mech_" + state.mech; }
function cardText() { const m = mech(); return state.selected ? partText(m.parts[state.selected], lang) : mechText(m, lang); }

function renderInfo() {
  const p = $("#info"), m = mech();
  const part = state.selected && m.parts[state.selected];
  if (!part && !state.overview) { p.hidden = true; stopSpeech(); return; }
  p.hidden = false;
  const cat = CATEGORIES.find((c) => c.mechanisms.includes(state.mech));
  if (part) {
    $("#info-name").textContent = part.name[lang];
    $("#info-sys").innerHTML = '<span class="dot" style="background:' + part.color + '"></span>' + esc(t("mechanism")) + ": " + esc(m.icon + " " + m.name[lang]);
    $("#info-fn-h").textContent = t("fn"); $("#info-fn").textContent = part.fn[lang]; $("#info-fn").hidden = $("#info-fn-h").hidden = false;
    $("#info-how").textContent = m.summary[lang];
    $("#info-facts").innerHTML = part.facts.map((f) => "<li>" + esc(f[lang]) + "</li>").join("");
  } else {
    $("#info-name").textContent = m.icon + " " + m.name[lang];
    $("#info-sys").innerHTML = '<span class="dot" style="background:' + m.color + '"></span>' + esc(t("category")) + ": " + esc(cat.name[lang]) + " · " + Object.keys(m.parts).length + " " + esc(t("partsN"));
    $("#info-fn").hidden = $("#info-fn-h").hidden = true;
    $("#info-how").textContent = m.summary[lang];
    $("#info-facts").innerHTML = m.facts.map((f) => "<li>" + esc(f[lang]) + "</li>").join("");
  }
  $("#info-focus").hidden = $("#info-iso").hidden = $("#info-hide").hidden = !part;
  renderTextsInfo(); syncSidebar(); updateTtsBtn(); try { renderBi(); } catch (e) {} try { bmPaintInfo(); } catch (e) {} try { cardRender(); } catch (e) {}
}
function renderTextsInfo() { document.querySelectorAll("#info [data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n))); }

// ---------- resize / loop ----------
let _rw = 0, _rh = 0, _rp = 0;
function resize() {
  const w = window.innerWidth, h = window.innerHeight, pr = Math.min(window.devicePixelRatio, 2);
  if (w === _rw && h === _rh && pr === _rp) return; _rw = w; _rh = h; _rp = pr;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (M) renderer.render(scene, camera); // repaint in the same task so the cleared canvas never gets presented blank
}
window.addEventListener("resize", resize);
resize();
buildLangSelect();
camera.position.set(2, 1.5, 3);
applyTheme(theme);
loadMech(state.mech);
{ const v = views().full; const tg = new THREE.Vector3(...v.target); camera.position.copy(new THREE.Vector3(...v.pos)); controls.target.copy(tg); }
if (window.innerWidth < 860) document.body.classList.remove("drawer-open"); else document.body.classList.add("drawer-open");
// v17.1: phones — keep the 3D model centred (and fitting) in the open space between the top bars and the bottom sheet / diagram / caption
const mf = { on: false, oy: 0, k: 1, tK: 1, last: 0, key: "", half: 0 };
const mfVis = (el) => el && !el.hidden && getComputedStyle(el).display !== "none" && el.getBoundingClientRect().height > 0;
function mobileClearArea() {
  const H = window.innerHeight; let top = 0, bot = H;
  for (const s of [".topbar", "#mechbar"]) { const e = document.querySelector(s); if (mfVis(e)) top = Math.max(top, e.getBoundingClientRect().bottom); }
  for (const s of [".views", "#stepbar .step-row", "#step-cap", "#dmode", "#stepbar .mech-hud", "#info"]) { const e = document.querySelector(s); if (mfVis(e)) { const r = e.getBoundingClientRect(); if (r.top > top + 20) bot = Math.min(bot, r.top); } }
  return [top + 6, bot - 6];
}
const _mfV = new THREE.Vector3();
function updateMobileFrame(now) {
  const W = window.innerWidth, H = window.innerHeight, mob = W <= 860;
  const dt = Math.min(0.1, (now - (mf.last || now)) / 1000); mf.last = now;
  if (!mob || !M) {
    // v60: optional desktop framing lift so tall assemblies sit above the HUD (continuous / exploded view only)
    const lift = M && M.deskLift && !state.stepMode ? M.deskLift : 0;
    if (lift) { camera.setViewOffset(W, H, 0, lift * H, W, H); mf.on = true; mf.oy = 0; mf.k = 1; }
    else if (mf.on) { camera.clearViewOffset(); mf.on = false; mf.oy = 0; mf.k = 1; }
    return;
  }
  const [ct, cb] = mobileClearArea(); const ch = Math.max(80, cb - ct), cy = (ct + cb) / 2;
  if (camera.view && camera.view.enabled) camera.clearViewOffset();
  camera.updateMatrixWorld();
  const key = [state.mech, state.stepMode, state.step, W, H, Math.round(ct), Math.round(cb), !!tween].join("|");
  if (key !== mf.key) {
    mf.key = key;
    let half = 0; const tsy = H / 2;
    const box = state.stepMode && M.stepCam ? new THREE.Box3().setFromCenterAndSize(controls.target, new THREE.Vector3(1, 1, 1).multiplyScalar((M.stepCam(state.step)?.r || 0.1) * (M.stepBox || 2.4))) : bbox;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { const sy = (-_mfV.set(x, y, z).project(camera).y * 0.5 + 0.5) * H; half = Math.max(half, Math.abs(sy - tsy)); }
    const lim = ch * 0.5 * 0.94; mf.tK = half > lim ? Math.min(2.4, half / lim) : 1; mf.half = half;
  }
  const k = mf.tK;
  const tOy = H / 2 - k * cy;
  // v97.1: settle car-carrier framing promptly after the mobile part sheet closes, keeping small parts clickable
  const a = 1 - Math.exp(-dt * ((state.mech === "carCarrier" || state.mech === "rescueTruck") ? 45 : 9));
  mf.oy += (tOy - mf.oy) * a; mf.k += (k - mf.k) * a;
  if (Math.abs(mf.oy - tOy) < 0.3) mf.oy = tOy; if (Math.abs(mf.k - k) < 0.002) mf.k = k;
  const ox = (state.mech === 'farmTractor' || state.mech === 'reeferTruck' || state.mech === 'wingBodyTruck') ? (W - W * mf.k) / 2 : 0;
  camera.setViewOffset(W, H, ox, mf.oy, W * mf.k, H * mf.k); mf.on = true;
}
window.__mf = () => ({ ...mf, area: mobileClearArea() });
// v118.1: universal mobile step-label sprite dodge so no 3D label overlaps .info-reopen
const _dgUndo = [];
const _dgUp = new THREE.Vector3(), _dgWp = new THREE.Vector3(), _dgWs = new THREE.Vector3(), _dgPr = new THREE.Vector3(), _dgPr2 = new THREE.Vector3(), _dgInv = new THREE.Matrix4(), _dgLoc = new THREE.Vector3();
function undoInfoDodge() {
  for (let i = _dgUndo.length - 1; i >= 0; i--) { const u = _dgUndo[i]; u.o.position.copy(u.p); }
  _dgUndo.length = 0;
}
function applyInfoDodge() {
  undoInfoDodge();
  if (!M || !M.K || !M.K.root || window.innerWidth > 860) return;
  const info = document.querySelector(".info-reopen");
  if (!info || info.hidden) return;
  const ir = info.getBoundingClientRect(), cs = getComputedStyle(info);
  if (ir.width <= 0 || ir.height <= 0 || cs.display === "none" || cs.visibility === "hidden") return;
  const W = window.innerWidth, H = window.innerHeight;
  camera.updateMatrixWorld();
  _dgUp.setFromMatrixColumn(camera.matrixWorld, 1).normalize();
  M.K.root.traverse((o) => {
    if (!o.isSprite || !o.visible || (o.material && o.material.opacity <= 0.05)) return;
    let p = o.parent; while (p) { if (!p.visible) return; p = p.parent; }
    o.updateWorldMatrix(true, false);
    o.getWorldPosition(_dgWp); o.getWorldScale(_dgWs);
    if (_dgWs.x < 1e-4 || _dgWs.y < 1e-4) return;
    _dgPr.copy(_dgWp).project(camera);
    if (_dgPr.z < -1 || _dgPr.z > 1) return;
    const sx = (_dgPr.x * 0.5 + 0.5) * W, sy = (-_dgPr.y * 0.5 + 0.5) * H;
    _dgPr2.copy(_dgWp).addScaledVector(_dgUp, 0.01).project(camera);
    const pxPerUnit = Math.abs((_dgPr2.y - _dgPr.y) * 0.5 * H) / 0.01;
    if (pxPerUnit <= 0) return;
    const lw = _dgWs.x * pxPerUnit, lh = _dgWs.y * pxPerUnit;
    if (lw < 40 || lh < 10) return;
    if (sx + lw / 2 > ir.left - 4 && sx - lw / 2 < ir.right + 4 && sy + lh / 2 > ir.top - 4 && sy - lh / 2 < ir.bottom + 4) {
      const targetSy = ir.bottom + 6 + lh / 2;
      const shiftPx = targetSy - sy;
      if (shiftPx > 0.2 && o.parent) {
        _dgUndo.push({ o, p: o.position.clone() });
        _dgWp.addScaledVector(_dgUp, -shiftPx / pxPerUnit);
        o.parent.updateWorldMatrix(true, false);
        _dgInv.copy(o.parent.matrixWorld).invert();
        _dgLoc.copy(_dgWp).applyMatrix4(_dgInv);
        o.position.copy(_dgLoc);
        o.updateWorldMatrix(true, false);
      }
    }
  });
}
const clock = new THREE.Clock();
function frame() { try { narrTick(); } catch (e) {}
  const dt = Math.min(clock.getDelta(), 0.05), now = performance.now(), et = clock.elapsedTime;
  if (tween) { const k = Math.min(1, (now - tween.t0) / tween.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; camera.position.lerpVectors(tween.fromP, tween.toP, e); controls.target.lerpVectors(tween.fromT, tween.toT, e); if (k >= 1) tween = null; }
  state.rt += dt;
  let mt;
  if (state.stepMode && M.steps) { const [a, b] = M.steps[state.step]; if (state.animate) state.stepT += dt; mt = a + (state.stepT % Math.max(0.05, b - a)); state.mt = mt; }
  else { if (state.animate) state.mt += dt; mt = state.mt; }
  // v93.1: apply the orbit max-distance clamp before mechanisms fit their step labels, so labels are sized for the camera that is actually rendered
  { const off = camera.position.clone().sub(controls.target), dl = off.length(); if (dl > controls.maxDistance) camera.position.copy(controls.target).add(off.multiplyScalar(controls.maxDistance / dl)); }
  undoInfoDodge();
  M.animate(mt, state.animate ? dt : 0);
  M.K.updateFlows(mt, state.rt, state.flows && state.explode < 0.05);
  if (state.labels) updateLabels();
  if (state.selected) { for (const m of new Set(M.K.parts[state.selected].meshes.map((x) => x.material))) if (m.emissive) m.emissiveIntensity = 0.22 + 0.18 * Math.sin(et * 4); }
  controls.update();
  updateMobileFrame(now);
  applyInfoDodge();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
$("#loading").remove();
frame();

// ---------- v9: time bookmarks + Google sign-in cloud sync (users/{uid}/apps/ms3d, nh-study-sync) ----------
let bmClearArm = false, syncSt = syncState(), syncWasUser = null;
function toast(msg) { let el = document.getElementById("toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); } el.textContent = msg; el.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("on"), 1800); }
const curKey = () => bmKey(state.mech, state.selected || null);
function bmToggle(key, data) { if (BM.items[key]) { bmDel(key); toast(t("bmDeleted")); } else { bmSet(key, data); toast(t("bmAdded")); } bmPaint(); }
function bmPaintInfo() {
  const b = $("#info-bm"), tm = $("#info-bmtime"); if (!b) return;
  const k = curKey(), it = BM.items[k];
  b.classList.toggle("on", !!it); b.title = it ? t("bmEdit") : state.selected ? t("bmAddPart") : t("bmAddMech"); b.setAttribute("aria-label", b.title); b.setAttribute("aria-pressed", it ? "true" : "false");
  tm.hidden = !it; if (it) tm.innerHTML = '<span class="tm-pill">🏷️ ' + esc(t("bmStamped")) + " · " + esc(bmTime(it.t)) + "</span>";
  const mb = $("#mech-bm"); if (mb) { const mi = BM.items[bmKey(state.mech)]; mb.classList.toggle("on", !!mi); mb.title = mi ? t("bmEdit") + " · " + bmTime(mi.t) : t("bmAddMech"); mb.setAttribute("aria-label", mb.title); }
}
function bmMarkSidebar() { document.querySelectorAll("#cat-list .mech-item").forEach((li) => { li.querySelector(".bm-mk")?.remove(); if (bmHasMech(li.dataset.mech)) { const s = document.createElement("span"); s.className = "bm-mk"; s.textContent = "🏷️"; s.title = t("bmStamped"); li.querySelector(".nm")?.after(s); } }); }
function bmPaint() {
  const n = Object.keys(BM.items).filter((k) => !k.startsWith("done:")).length; const c = $("#bm-count"); c.textContent = n ? String(n) : ""; c.hidden = !n;
  $("#bm-top").classList.toggle("has", !!n);
  bmPaintInfo(); try { bmPaintVocab(); } catch (e) {} try { const sig = doneKeys().join(","); if (sig !== (window.__doneSig || "")) { window.__doneSig = sig; buildCats(); buildMechBar(); } donePaint(); } catch (e) {} bmMarkSidebar(); if (!$("#bm-modal").hidden) renderBmModal();
}
function bmLabel(it) { if (it.vocab && it.vset) { const v = POOLS[it.vset]?.find((x) => x.word === it.vocab); return { ic: it.vset === "id" ? "🇮🇩" : "🇯🇵", nm: it.vocab, pt: v ? (v.read && v.read !== v.word ? v.read + " · " : "") + v.zh : "" }; } if (it.vocab) { const v = VOCAB.find((x) => x.word === it.vocab); return { ic: "📖", nm: it.vocab, pt: v ? v.ipa + " · " + v.meaning[lang] : "" }; } const m = MECHS[it.mech]; if (!m) return { ic: "🏷️", nm: it.mech, pt: "" }; const p = it.part && m.parts[it.part]; return { ic: m.icon, nm: m.name[lang], pt: p ? p.name[lang] : "" }; }
function renderBmModal() {
  const keys = bmNewest().filter((k) => MECHS[BM.items[k].mech] || BM.items[k].vocab);
  $("#bm-mtitle").textContent = "🏷️ " + t("bmAll") + (keys.length ? " · " + t("bmTotal").replace("{n}", keys.length) : "");
  $("#bm-list").innerHTML = keys.length ? keys.map((k, i) => { const it = BM.items[k], l = bmLabel(it);
    return '<div class="bm-row' + (i === 0 ? " latest" : "") + '"><button class="bm-go" data-bmgo="' + esc(k) + '" title="' + esc(t("bmGoTip")) + '"><span class="bm-ic">' + l.ic + '</span><span class="bm-tx"><b>' + esc(l.nm) + "</b>" + (l.pt ? '<span class="bm-pt">' + (it.vocab ? "" : "› ") + esc(l.pt) + "</span>" : '<span class="bm-pt mut">' + esc(t("bmMechLevel")) + "</span>") + '</span><span class="tm-pill">' + esc(bmTime(it.t)) + '</span></button><button class="bm-x" data-bmdel="' + esc(k) + '" title="' + esc(t("bmRemove")) + '" aria-label="' + esc(t("bmRemove")) + '">✕</button></div>'; }).join("")
    : '<div class="bm-empty">' + esc(t("bmEmpty")) + '<div class="bm-hint">' + esc(t("bmEmptyHint")) + "</div></div>";
  $("#bm-foot").innerHTML = !keys.length ? '<button class="btn sm" data-bma="close">' + esc(t("bmClose")) + "</button>"
    : bmClearArm ? '<span class="bm-confirm">' + esc(t("bmConfirmClear")) + '</span><button class="btn sm danger" data-bma="clearyes">' + esc(t("bmYes")) + '</button><button class="btn sm ghost" data-bma="clearno">' + esc(t("bmCancel")) + "</button>"
    : '<button class="btn sm ghost" data-bma="clear">' + esc(t("bmClearAll")) + '</button><button class="btn sm" data-bma="close">' + esc(t("bmClose")) + "</button>";
  $("#bm-modal .bm-head .icon-btn").title = t("bmClose");
}
function openBmModal() { bmClearArm = false; $("#sync-pop").hidden = true; $("#bm-modal").hidden = false; renderBmModal(); renderSync(); }
function closeBmModal() { $("#bm-modal").hidden = true; bmClearArm = false; }
function bmGo(key) {
  const it = BM.items[key]; if (!it) return; if (it.vocab && !MECHS[it.mech]) it.mech = state.mech; if (!MECHS[it.mech]) return; closeBmModal();
  if (it.vocab) { vocabSetPick = { lang, set: it.vset || "en" }; if (it.mech !== state.mech) loadMech(it.mech); if (window.innerWidth < 860) document.body.classList.remove("drawer-open"); select(null); state.overview = true; renderInfo(); setTimeout(() => { const c = document.getElementById(it.vset ? "vc-" + it.vset + "-" + it.vslug : "vc-" + slug(it.vocab)); if (c) { c.scrollIntoView({ behavior: "smooth", block: "center" }); c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash"); } }, 300); return; }
  if (it.mech !== state.mech) loadMech(it.mech);
  if (window.innerWidth < 860) document.body.classList.remove("drawer-open");
  if (it.part && M.K.parts[it.part]) { if (!state.vis[it.part]) { state.vis[it.part] = true; applyVisibility(); } select(it.part); setTimeout(() => frameObjects([M.K.parts[it.part].obj]), it.mech !== state.mech ? 950 : 950); }
  else { select(null); state.overview = true; renderInfo(); }
}
const zTime = (ts) => (ts ? bmTime(ts) + " (" + t("tzLabel") + ")" : t("syncNever"));
function renderSync() {
  const b = $("#sync-btn"), u = syncSt.user;
  let cls = "out", label = t("syncSignIn");
  if (u) { cls = syncSt.syncing ? "busy" : syncSt.err ? "err" : "ok"; label = syncSt.syncing ? t("syncing") : syncSt.err ? t("syncErr") : t("synced"); }
  else if (syncSt.failed) cls = "off";
  b.className = "icon-btn sync-btn " + cls;
  b.innerHTML = '☁️<span class="sdot"></span><span class="slab">' + esc(label) + "</span>";
  b.title = u ? t("syncedTo").replace("{e}", u.email) : syncSt.failed ? t("syncUnavail") : t("syncGoogle"); b.setAttribute("aria-label", b.title);
  const st = syncSt.syncing ? t("syncing") : syncSt.err ? t("syncErr") : t("synced");
  const av = u && u.photo ? '<img class="sp-av" src="' + esc(u.photo) + '" alt="" referrerpolicy="no-referrer">' : '<span class="sp-av ph">' + esc(((u && (u.name || u.email)) || "?").slice(0, 1).toUpperCase()) + "</span>";
  $("#sync-pop").innerHTML = '<div class="sp-h">☁️ ' + esc(t("syncTitle")) + "</div>" + (u
    ? '<div class="sp-acct">' + av + '<div class="sp-who"><b>' + esc(u.name || u.email) + '</b><span id="sync-email">' + esc(u.email) + "</span></div></div>" +
      '<div class="sp-row"><span>' + esc(t("syncStatus")) + '</span><b class="sp-st ' + cls + '"><i class="sdot"></i>' + esc(st) + "</b></div>" +
      '<div class="sp-row"><span>' + esc(t("syncLast")) + "</span><b>" + esc(zTime(syncSt.lastSynced)) + "</b></div>" +
      (syncSt.err ? '<div class="sp-err">⚠ ' + esc(syncSt.err) + "</div>" : "") +
      '<div class="sp-acts"><button class="btn sm" data-sync="now">' + esc(t("syncNow")) + '</button><button class="btn sm ghost" data-sync="out">' + esc(t("syncOut")) + "</button></div>"
    : '<p class="sp-p">' + esc(syncSt.failed ? t("syncUnavail") : t("syncLocalOnly")) + '</p><p class="sp-p mut">' + esc(t("syncHint")) + '</p><div class="sp-acts"><button class="btn sm g" data-sync="in"><b class="gl">G</b> ' + esc(t("syncGoogle")) + "</button></div>");
  const bar = $("#bm-syncbar");
  if (bar) bar.innerHTML = u ? '<span class="sb-ok">☁️ ' + esc(t("syncedTo").replace("{e}", u.email)) + (syncSt.lastSynced ? " · " + esc(bmTime(syncSt.lastSynced)) : "") + '</span><button class="btn sm ghost" data-sync="now">' + esc(syncSt.syncing ? t("syncing") : t("syncNow")) + "</button>"
    : '<span class="sb-off">' + esc(syncSt.failed ? t("syncUnavail") : t("syncLocalOnly")) + '</span><button class="btn sm" data-sync="in">' + esc(t("syncGoogle")) + "</button>";
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#sync-btn")) { $("#sync-pop").hidden = !$("#sync-pop").hidden; return; }
  if (e.target.closest("#bm-top")) { openBmModal(); return; }
  if (e.target.closest("#info-bm")) { bmToggle(curKey(), state.selected ? { mech: state.mech, part: state.selected } : { mech: state.mech }); return; }
  if (e.target.closest("#mech-bm")) { bmToggle(bmKey(state.mech), { mech: state.mech }); return; }
  const a = e.target.closest("[data-sync]");
  if (a) { const k = a.dataset.sync; if (k === "in") { if (!signIn()) toast(t("syncNotReady")); } else if (k === "now") syncNow("manual"); else if (k === "out") { signOutSync(); $("#sync-pop").hidden = true; } return; }
  const g = e.target.closest("[data-bmgo]"); if (g) { bmGo(g.dataset.bmgo); return; }
  const d = e.target.closest("[data-bmdel]"); if (d) { bmDel(d.dataset.bmdel); toast(t("bmDeleted")); bmPaint(); return; }
  const ba = e.target.closest("[data-bma]");
  if (ba) { const k = ba.dataset.bma; if (k === "close") closeBmModal(); else if (k === "clear") { bmClearArm = true; renderBmModal(); } else if (k === "clearno") { bmClearArm = false; renderBmModal(); } else if (k === "clearyes") { bmClear(); bmClearArm = false; toast(t("bmCleared")); bmPaint(); } return; }
  if (e.target.id === "bm-modal") closeBmModal();
  if (!e.target.closest("#sync-pop")) $("#sync-pop").hidden = true;
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeBmModal(); $("#sync-pop").hidden = true; } });
bmOnChange(() => notifyLocalChange());
initSync({
  getStore: () => ({ items: { ...BM.items }, tomb: { ...BM.tomb } }),
  applyStore: (st) => { bmReplace(st); bmPaint(); },
  onStatus: (st) => { syncSt = st; renderSync(); const em = st.user ? st.user.email : ""; if (syncWasUser !== null && em && em !== syncWasUser) toast(t("syncWelcome") + " · " + em); syncWasUser = em; },
});
renderSync(); bmPaint();


// ---------- v10: LISTEN player + adjustable rewind + Follow text + vocabulary cards (same as 人體結構 v8–v9.1) ----------
const vocabAudio = new Audio(); vocabAudio.preload = "none";
let vocabList = [], vocabRevealAll = false, ijList = [], vocabSetPick = null;
const vocabSet = () => (vocabSetPick && vocabSetPick.lang === lang ? vocabSetPick.set : lang === "id" ? "id" : lang === "ja" ? "ja" : "en");
let narrKey = null, narrCues = null, narrIdx = -1;
let followText = localStorage.getItem("ms3d.followText") !== "false";
const RW_OPTS = [1, 2, 3, 5, 10, 15];
let rewindSec = +(localStorage.getItem("ms3d.rewindSec") || 3); if (!RW_OPTS.includes(rewindSec)) rewindSec = 3;
const cjkLang = () => lang === "zh-TW" || lang === "ja";
const absUrl = (u) => new URL(u, location.href).href;
const cardUrl = () => absUrl(import.meta.env.BASE_URL + "audio/" + lang + "/" + cardKey() + ".mp3");
const onCard = () => audio.src === cardUrl();
const fmt = (x) => (isFinite(x) ? Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0") : "0:00");
function hl(text) {
  let h = esc(text); const vs = vocabSet();
  if (vs !== "en") {
    if (lang !== vs || !ijList.length) return h;
    const re = ijRegex(ijList);
    return h.replace(re, (...a) => { const i = a.slice(1, ijList.length + 1).findIndex((x) => x !== undefined); return i < 0 ? a[0] : '<button class="vw" data-v="' + vs + "-" + ijList[i].slug + '">' + a[0] + "</button>"; });
  }
  if (lang !== "en" || !vocabList.length) return h;
  for (const { v } of vocabList) h = h.replace(new RegExp("\\b(" + v.match + ")\\b", "gi"), '<button class="vw" data-v="' + slug(v.word) + '">$1</button>');
  return h;
}
function cardRender() {
  const m = mech(), pid = state.selected && m.parts[state.selected] ? state.selected : null;
  if (!pid && !state.overview) return;
  const vs = vocabSet(); vocabList = vs === "en" ? vocabForCard(state.mech, m, pid) : []; ijList = vs === "en" ? [] : vocabForCardIJ(vs, m, pid);
  const slots = narrSlots(m, pid, lang); let i = 0;
  const wrap = (arr, f = hl) => arr.map((s) => '<span class="narr-seg" data-seg="' + i++ + '">' + f(s) + "</span>").join(cjkLang() ? "" : " ");
  $("#info-name").innerHTML = (pid ? "" : esc(m.icon) + " ") + wrap(slots.name, (x) => esc(x.replace(/[.。]\s*$/, "")));
  if (pid) { $("#info-fn").innerHTML = wrap(slots.fn); $("#info-how").innerHTML = hl(m.summary[lang]); }
  else $("#info-how").innerHTML = wrap(slots.fn);
  $("#info-facts").innerHTML = (pid ? m.parts[pid] : m).facts.map((f, k) => "<li>" + wrap(slots["fact" + k] || []) + "</li>").join("");
  narrKey = lang + "/" + cardKey(); narrCues = CUES[narrKey] || null; narrIdx = -1;
  renderVocab(); primeCard(); updatePlayer(); bmPaintVocab();
}
function primeCard() {
  const url = cardUrl(); if (audio.src === url) return;
  if (!audio.paused) return; // something else (a step clip) is playing — leave it
  audio.onended = audio.onerror = null; audio.src = url; audio.preload = "metadata"; audio.playbackRate = speed; try { audio.load(); } catch (e) {}
}
function playCard(fromStart) {
  vocabAudio.pause(); markVocabPlaying(null);
  if (!onCard() || lastAudio.src === "speech") { playClip(cardKey(), cardText()); speakingStep = false; updateTtsBtn(); return; }
  const tok = ++playToken; speaking = true; speakingStep = false; lastAudio = { key: cardKey(), url: audio.src, src: "mp3" };
  audio.onended = () => speechDone(tok); audio.onerror = () => { audio.onerror = null; playClip(cardKey(), cardText()); };
  if (fromStart) audio.currentTime = 0;
  audio.playbackRate = speed; audio.play().catch((e) => { if (!e || e.name !== "AbortError") playClip(cardKey(), cardText()); });
  updateTtsBtn();
}
function togglePlay() {
  if (lastAudio.src === "speech" && speaking && !speakingStep) { stopSpeech(); return; }
  if (onCard() && !audio.paused) { audio.pause(); speaking = false; updateTtsBtn(); return; }
  playCard(false);
}
function updatePlayer() {
  const b = $("#ap-play"); if (!b) return;
  const tts = lastAudio.src === "speech" && speaking && !speakingStep, playing = (onCard() && !audio.paused) || tts;
  b.textContent = playing ? "❚❚" : "▶"; b.title = t("playPause"); b.setAttribute("aria-label", t("playPause"));
  $("#ap-replay").title = t("replay"); $("#ap-replay").setAttribute("aria-label", t("replay"));
  $("#ap-speed").textContent = speed + "×"; $("#ap-speed").title = t("speedT");
  const d = onCard() ? audio.duration : NaN, c = onCard() ? audio.currentTime : 0;
  $("#ap-fill").style.width = (isFinite(d) && d ? (c / d) * 100 : 0) + "%";
  $("#ap-time").textContent = tts ? t("ttsFallback") : fmt(c) + " / " + fmt(d);
  $("#ap-label").textContent = t("listen");
}
["timeupdate", "play", "pause", "loadedmetadata", "ended", "emptied"].forEach((ev) => audio.addEventListener(ev, updatePlayer));
audio.addEventListener("play", () => { if (vocabAudio.src && !vocabAudio.paused) vocabAudio.pause(); });
$("#ap-play").onclick = togglePlay;
$("#ap-replay").onclick = () => playCard(true);
$("#ap-speed").onclick = () => { setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]); updatePlayer(); };
$("#ap-bar").onclick = (e) => { if (!onCard()) return; const r = e.currentTarget.getBoundingClientRect(); if (isFinite(audio.duration)) { audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration; narrIdx = -2; } };
$("#ap-rws").innerHTML = RW_OPTS.map((n) => '<option value="' + n + '">' + n + "s</option>").join("");
function renderRewind() {
  $("#ap-rws").value = String(rewindSec); $("#ap-rw").textContent = "⟲ -" + rewindSec + "s";
  const tip = t("rwBack").replace("{n}", rewindSec); $("#ap-rw").title = tip; $("#ap-rw").setAttribute("aria-label", tip);
  $("#ap-rws").title = t("rwSet"); $("#ap-rws").setAttribute("aria-label", t("rwSet"));
}
$("#ap-rw").onclick = () => {
  if (!onCard()) return;
  const go = () => { audio.currentTime = Math.max(0, (audio.currentTime || 0) - rewindSec); updatePlayer(); narrIdx = -2; narrTick(); };
  if (audio.readyState >= 1) go(); else audio.addEventListener("loadedmetadata", go, { once: true });
};
$("#ap-rws").onchange = (e) => { rewindSec = +e.target.value || 3; localStorage.setItem("ms3d.rewindSec", String(rewindSec)); renderRewind(); };
renderRewind();
function narrTimes() {
  if (!narrCues) return [];
  const [dur, ...st] = narrCues, k = onCard() && isFinite(audio.duration) && audio.duration > 0 ? audio.duration / dur : 1;
  return st.map((x, i) => [x * k, (st[i + 1] ?? dur) * k]);
}
function narrTick() {
  let idx = -1;
  if (followText && narrCues && onCard() && !audio.paused && !$("#info").hidden) {
    const c = audio.currentTime, tm = narrTimes();
    for (let i = 0; i < tm.length; i++) if (c >= tm[i][0] - 0.06) idx = i;
  }
  if (idx === narrIdx) return;
  narrIdx = idx;
  document.querySelectorAll("#info .narr-seg.active").forEach((e) => e.classList.remove("active"));
  if (idx < 0) return;
  const el = document.querySelector('#info .narr-seg[data-seg="' + idx + '"]'); if (!el) return;
  el.classList.add("active");
  const box = $("#info"), r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
  if (r.top < b.top + 8 || r.bottom > b.bottom - 8) box.scrollTo({ top: Math.max(0, box.scrollTop + (r.top - b.top) - b.height * 0.3), behavior: "smooth" });
}
$("#info").addEventListener("click", (e) => {
  if (String(window.getSelection?.() || "").trim() && !e.target.closest("button")) return; // v14: selecting text to copy never seeks audio
  const w = e.target.closest(".vw");
  if (w) { const c = document.getElementById("vc-" + w.dataset.v); if (c) { c.scrollIntoView({ behavior: "smooth", block: "center" }); c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash"); } return; }
  const sg = e.target.closest(".narr-seg"); if (!sg || e.target.closest("button, a, input")) return;
  const tm = narrTimes()[+sg.dataset.seg]; if (!tm) return;
  if (!onCard()) { playCard(false); }
  const go = () => { audio.currentTime = tm[0] + 0.01; narrIdx = -2; };
  if (isFinite(audio.duration)) go(); else audio.addEventListener("loadedmetadata", go, { once: true });
  if (audio.paused) playCard(false);
});
$("#ap-follow").checked = followText;
$("#ap-follow").onchange = (e) => { followText = e.target.checked; localStorage.setItem("ms3d.followText", String(followText)); narrIdx = -2; narrTick(); };
function markVocabPlaying(id) { document.querySelectorAll("#info-vocab .vplay").forEach((b) => b.classList.toggle("playing", b.dataset.play === id)); }
function playVocab(id, text, tl) {
  if (!audio.paused) { audio.pause(); speaking = false; updateTtsBtn(); } if (synth) synth.cancel();
  const src = import.meta.env.BASE_URL + "audio/" + (id.includes("/") ? id : "vocab/" + id) + ".mp3";
  if (vocabAudio.dataset.id === id && !vocabAudio.paused) { vocabAudio.pause(); markVocabPlaying(null); return; }
  vocabAudio.dataset.id = id; vocabAudio.src = src; vocabAudio.playbackRate = Math.min(speed, 1);
  markVocabPlaying(id);
  vocabAudio.play().catch(() => {
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text); u.lang = tl || "en-US"; u.rate = Math.min(speed, 1); u.onend = () => markVocabPlaying(null); speechSynthesis.speak(u);
  });
}
vocabAudio.addEventListener("ended", () => markVocabPlaying(null));
vocabAudio.addEventListener("pause", () => markVocabPlaying(null));
const COPY_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
function renderVocab() {
  const box = $("#info-vocab"), vs = vocabSet();
  const trIdx = { en: 1, "zh-TW": 2, id: 3, ja: 4, fr: 5 }[lang];
  const cards = vs === "en" ? vocabList.map(({ v }) => { const sl = slug(v.word), mre = new RegExp("\\b(" + v.match + ")\\b", "gi");
      return { cid: sl, play: sl, tl: "en-US", word: v.word, read: "", sub: v.ipa + " · " + v.pos, mean: v.meaning[lang], bm: "vocab:" + sl, vset: "", vslug: sl,
        ex: v.ex.map((e, i) => ({ html: esc(e[0]).replace(mre, "<b>$1</b>"), kana: "", tr: lang === "en" ? "(" + esc(e[1]) + ")" : esc(e[trIdx] ?? e[2]), tts: e[0], n: i + 1 })) }; })
    : ijList.map((v) => { const g = new RegExp(v.src, vs === "id" ? "gi" : "g");
      return { cid: vs + "-" + v.slug, play: "vocab-" + vs + "/" + v.slug, tl: vs === "id" ? "id-ID" : "ja-JP", word: v.word, read: v.read && v.read !== v.word ? v.read : "", sub: (v.romaji ? v.romaji + " · " : "") + v.pos, mean: v.zh, bm: "vocab-" + vs + ":" + v.slug, vset: vs, vslug: v.slug,
        ex: v.ex.map((e, i) => ({ html: esc(e.t).replace(g, "<b>$&</b>"), kana: e.kana || "", tr: esc(e.zh), tts: e.t, n: i + 1 })) }; });
  if (!cards.length) { box.hidden = true; box.innerHTML = ""; return; }
  box.hidden = false;
  const title = vs === "en" ? t("vocabTitle") : vs === "id" ? t("vocabTitleId") : t("vocabTitleJa"), rv = vocabRevealAll;
  box.innerHTML = '<div class="vocab-head"><h4>' + esc(title) + '</h4><button class="btn sm ghost" data-act="all">' + esc(t(rv ? "hideAllV" : "showAll")) + "</button></div>" +
    '<div class="vset" role="group" aria-label="' + esc(t("vsetLabel")) + '">' + [["en", "EN"], ["id", "ID"], ["ja", "JA (N5)"]].map(([k, l]) => '<button type="button" class="vset-b' + (k === vs ? " on" : "") + '" data-vset="' + k + '" aria-pressed="' + (k === vs) + '">' + l + "</button>").join("") + "</div>" +
    '<p class="vhint">🎧 ' + esc(t("vhint")) + "</p>" +
    cards.map((c) => '<div class="vcard vset-' + (c.vset || "en") + '" id="vc-' + c.cid + '"><div class="vrow"><button class="vplay" data-play="' + c.play + '-word" data-text="' + esc(c.read || c.word) + '" data-tl="' + c.tl + '" title="' + esc(t("playWord")) + '" aria-label="' + esc(t("playWord")) + '">🔊</button>' +
        '<span class="vmain"><b class="vword">' + esc(c.word) + (c.read ? '<span class="vread">（' + esc(c.read) + "）</span>" : "") + '</b><span class="vipa">' + esc(c.sub) + "</span></span>" +
        '<span class="vacts"><button class="vmean-btn" data-act="mean">' + esc(t(rv ? "hideMeaning" : "showMeaning")) + '</button><button class="bmbtn vbm" data-vbm="' + c.bm + '" data-word="' + esc(c.word) + '" data-vset="' + c.vset + '" data-vslug="' + c.vslug + '">🏷️</button></span></div>' +
        '<div class="vmean"' + (rv ? "" : " hidden") + ">" + esc(c.mean) + "</div>" +
        c.ex.map((e) => '<div class="vex"><button class="vplay sm" data-play="' + c.play + "-ex" + e.n + '" data-text="' + esc(e.tts) + '" data-tl="' + c.tl + '" title="' + esc(t("playSentence")) + '" aria-label="' + esc(t("playSentence")) + '">🔊</button>' +
          '<div class="vex-body"><button class="vmask" data-act="reveal"' + (rv ? " hidden" : "") + ">" + esc(t("tapReveal")) + "</button>" +
          '<div class="vtext"' + (rv ? "" : " hidden") + ' data-act="hide"><div class="ven">' + e.html + "</div>" + (e.kana ? '<div class="vkana">' + esc(e.kana) + "</div>" : "") + '<div class="vtr">' + e.tr + '</div><button class="vcopy" data-copy="' + esc(e.tts) + '" title="' + esc(t("copySentence")) + '" aria-label="' + esc(t("copySentence")) + '">' + COPY_SVG + '</button></div></div></div>').join("") + "</div>").join("");
}
function bmPaintVocab() {
  document.querySelectorAll("#info-vocab [data-vbm]").forEach((b) => {
    const it = BM.items[b.dataset.vbm];
    b.classList.toggle("on", !!it); b.setAttribute("aria-pressed", it ? "true" : "false");
    b.innerHTML = "🏷️" + (it ? '<span class="bmt">' + bmTime(it.t) + "</span>" : "");
    b.title = it ? t("bmEdit") + " · " + bmTime(it.t) : t("bmAddVocab"); b.setAttribute("aria-label", b.title);
    b.closest(".vcard")?.classList.toggle("bm-on", !!it);
  });
}
$("#info-vocab").addEventListener("click", (e) => {
  const cp = e.target.closest("[data-copy]"); if (cp) { e.stopPropagation(); copyText(cp.dataset.copy).then(() => { cp.textContent = "✓"; cp.classList.add("ok"); toast(t("copied")); setTimeout(() => { cp.innerHTML = COPY_SVG; cp.classList.remove("ok"); }, 1300); }); return; }
  const pb = e.target.closest("[data-play]"); if (pb) { playVocab(pb.dataset.play, pb.dataset.text, pb.dataset.tl); return; }
  const vsb = e.target.closest("[data-vset]:not([data-vbm])"); if (vsb) { vocabSetPick = { lang, set: vsb.dataset.vset }; vocabAudio.pause(); cardRender(); return; }
  const bb = e.target.closest("[data-vbm]"); if (bb) { const k = bb.dataset.vbm; if (BM.items[k]) { bmDel(k); toast(t("bmDeleted")); } else { bmSet(k, bb.dataset.vset ? { vocab: bb.dataset.word, vset: bb.dataset.vset, vslug: bb.dataset.vslug, mech: state.mech } : { vocab: bb.dataset.word, mech: state.mech }); toast(t("bmAdded") + " · " + bmTime(BM.items[k].t)); } bmPaint(); return; }
  const a = e.target.closest("[data-act]"); if (!a) return;
  const card = a.closest(".vcard");
  if (a.dataset.act === "all") { vocabRevealAll = !vocabRevealAll; const keep = vocabAudio.dataset.id; renderVocab(); bmPaintVocab(); if (!vocabAudio.paused) markVocabPlaying(keep); }
  else if (a.dataset.act === "mean") { const m = card.querySelector(".vmean"); m.hidden = !m.hidden; a.textContent = t(m.hidden ? "showMeaning" : "hideMeaning"); }
  else if (a.dataset.act === "reveal") { a.hidden = true; a.nextElementSibling.hidden = false; }
  else if (a.dataset.act === "hide") { if (String(window.getSelection?.() || "").trim() || e.detail > 1) return; // v14: dragging to select / double-click to copy keeps the sentence open
 a.hidden = true; a.previousElementSibling.hidden = false; }
});
try { cardRender(); } catch (e) {}
// v14: copy helper (Clipboard API with a textarea fallback)
function copyText(s) {
  const fb = () => { const ta = document.createElement("textarea"); ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); };
  try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).catch(fb); } catch (e) {}
  fb(); return Promise.resolve();
}
// v14: floating reopen pill + drag-to-resize info panel (desktop / wide tablet)
(() => {
  const info = $("#info"), pill = $("#info-reopen");
  pill.onclick = () => { select(null); state.overview = true; renderInfo(); };
  const hs = ["l", "b", "bl"].map((k) => { const d = document.createElement("div"); d.className = "ih ih-" + k; d.dataset.h = k; d.innerHTML = '<span class="ih-grip"></span>'; document.body.appendChild(d); return d; });
  const wide = () => window.innerWidth > 860;
  const maxW = () => Math.min(720, window.innerWidth * 0.62);
  let size = null; try { size = JSON.parse(localStorage.getItem("ms3d.infoSize") || "null"); } catch (e) {}
  const apply = () => {
    if (!wide() || !size) { info.style.width = info.style.height = info.style.maxHeight = ""; return; }
    if (size.w) info.style.width = Math.round(Math.max(280, Math.min(maxW(), size.w))) + "px";
    if (size.h) { const top = info.getBoundingClientRect().top || 112, h = Math.round(Math.max(200, Math.min(window.innerHeight - top - 12, size.h))) + "px"; info.style.height = h; info.style.maxHeight = h; }
  };
  const sync = () => {
    const show = !info.hidden && wide(); pill.hidden = !info.hidden;
    for (const d of hs) d.hidden = !show; if (!show) return;
    const r = info.getBoundingClientRect(), [l, b, bl] = hs;
    Object.assign(l.style, { left: r.left - 5 + "px", top: r.top + 14 + "px", height: Math.max(0, r.height - 28) + "px" });
    Object.assign(b.style, { left: r.left + 14 + "px", top: r.bottom - 5 + "px", width: Math.max(0, r.width - 28) + "px" });
    Object.assign(bl.style, { left: r.left - 7 + "px", top: r.bottom - 11 + "px" });
  };
  hs.forEach((d) => d.addEventListener("pointerdown", (e) => {
    e.preventDefault(); d.setPointerCapture(e.pointerId); document.body.classList.add("ih-drag"); d.classList.add("on");
    const r0 = info.getBoundingClientRect(), k = d.dataset.h;
    const mv = (ev) => {
      size = size || {};
      if (k !== "b") size.w = Math.max(280, Math.min(maxW(), r0.right - ev.clientX));
      if (k !== "l") size.h = Math.max(200, Math.min(window.innerHeight - r0.top - 12, ev.clientY - r0.top));
      apply(); sync();
    };
    const up = () => { d.removeEventListener("pointermove", mv); d.removeEventListener("pointerup", up); d.removeEventListener("pointercancel", up); document.body.classList.remove("ih-drag"); d.classList.remove("on"); try { localStorage.setItem("ms3d.infoSize", JSON.stringify(size)); } catch (e) {} };
    d.addEventListener("pointermove", mv); d.addEventListener("pointerup", up); d.addEventListener("pointercancel", up);
  }));
  hs.forEach((d) => d.addEventListener("dblclick", () => { size = null; localStorage.removeItem("ms3d.infoSize"); apply(); sync(); }));
  new MutationObserver(() => { apply(); sync(); }).observe(info, { attributes: true, attributeFilter: ["hidden"] });
  try { new ResizeObserver(sync).observe(info); } catch (e) {}
  window.addEventListener("resize", () => { apply(); sync(); });
  apply(); sync();
  window.__infoUi = { sync, apply, size: () => size };
})();


// ---------- v11: Understood (已看懂) — stored as "done:<mech>" items in the synced bookmark store ----------
function isDone(id) { return !!(BM.items && BM.items["done:" + id]); }
function doneKeys() { return Object.keys(BM.items).filter((k) => k.startsWith("done:") && MECHS[k.slice(5)]).sort((a, b) => (BM.items[b].t || 0) - (BM.items[a].t || 0)); }
function mirrorDone() { const o = {}; for (const k of doneKeys()) o[k.slice(5)] = BM.items[k].t; try { localStorage.setItem("ms3d.completed", JSON.stringify(o)); } catch (e) {} }
function catOf(id) { return CATEGORIES.find((c) => c.mechanisms.includes(id)); }
function nextVisible(id) {
  const c = catOf(id), inCat = c ? c.mechanisms : [], i = inCat.indexOf(id);
  for (const x of [...inCat.slice(i + 1), ...inCat.slice(0, i)]) if (!isDone(x)) return x;
  const all = CATEGORIES.flatMap((k) => k.mechanisms), j = all.indexOf(id);
  for (const x of [...all.slice(j + 1), ...all.slice(0, j)]) if (!isDone(x)) return x;
  return null;
}
function toggleDone(id) {
  const k = "done:" + id;
  if (isDone(id)) { bmDel(k); toast(t("doneRestored")); bmPaint(); return; }
  bmSet(k, { done: id });
  if (id === state.mech) {
    const nx = nextVisible(id);
    if (nx) { loadMech(nx); state.overview = true; select(null); state.overview = true; renderInfo(); toast(t("doneAdded") + " · " + t("doneNext").replace("{name}", MECHS[nx].name[lang])); }
    else toast(t("doneAllDone"));
  } else toast(t("doneAdded"));
  bmPaint();
}
function donePaint() {
  const n = doneKeys().length, c = $("#done-count"); c.textContent = n ? String(n) : ""; c.hidden = !n;
  $("#done-top").classList.toggle("has", !!n); $("#done-top").title = t("doneAll") + (n ? " · " + n : ""); $("#done-top").setAttribute("aria-label", $("#done-top").title);
  const b = $("#info-done"), on = isDone(state.mech);
  b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
  b.innerHTML = '✓<span class="dl">' + esc(t("doneShort")) + "</span>"; b.title = on ? t("doneTipOn") + " · " + bmTime(BM.items["done:" + state.mech].t) : t("doneTipOff"); b.setAttribute("aria-label", b.title);
  mirrorDone();
  if (!$("#done-modal").hidden) renderDoneModal();
}
function renderDoneModal() {
  const keys = doneKeys();
  $("#done-mtitle").textContent = "✓ " + t("doneAll") + (keys.length ? " · " + t("bmTotal").replace("{n}", keys.length) : "");
  $("#done-list").innerHTML = keys.length ? keys.map((k) => { const id = k.slice(5), m = MECHS[id], c = catOf(id);
    return '<div class="bm-row done-row' + (id === state.mech ? " cur" : "") + '"><button class="bm-go" data-dgo="' + id + '" title="' + esc(t("doneReview")) + '"><span class="bm-ic">' + m.icon + '</span><span class="bm-tx"><b>' + esc(m.name[lang]) + '</b><span class="bm-pt">' + (c ? c.icon + " " + esc(c.name[lang]) : "") + '</span></span><span class="tm-pill" title="' + esc(t("doneAt")) + '">' + esc(bmTime(BM.items[k].t)) + '</span></button><button class="done-restore" data-drestore="' + id + '">↩ ' + esc(t("doneRestore")) + "</button></div>"; }).join("")
    : '<div class="bm-empty"><div class="bm-eic">✓</div><b>' + esc(t("doneEmpty")) + "</b><p>" + esc(t("doneEmptyHint")) + "</p></div>";
}
function openDoneModal() { renderDoneModal(); $("#done-modal").hidden = false; }
function closeDoneModal() { $("#done-modal").hidden = true; }
$("#done-top").onclick = openDoneModal;
$("#info-done").onclick = (e) => { e.stopPropagation(); toggleDone(state.mech); };
$("#done-modal").addEventListener("click", (e) => {
  if (e.target.id === "done-modal" || e.target.closest("[data-dclose]")) { closeDoneModal(); return; }
  const g = e.target.closest("[data-dgo]"); if (g) { const id = g.dataset.dgo; closeDoneModal(); if (id !== state.mech) loadMech(id); if (window.innerWidth < 860) document.body.classList.remove("drawer-open"); select(null); state.overview = true; renderInfo(); return; }
  const r = e.target.closest("[data-drestore]"); if (r) { bmDel("done:" + r.dataset.drestore); toast(t("doneRestored")); bmPaint(); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#done-modal").hidden) closeDoneModal(); });
try { bmPaint(); } catch (e) {}

window.__mech = { isDone, toggleDone, doneKeys, vocabSet: () => vocabSet(), ij: () => ijList.map((v) => v.word),  cues: () => ({ key: narrKey, n: narrCues ? narrCues.length - 1 : 0, seg: narrIdx, follow: followText, onCard: onCard() }), rewind: () => rewindSec, vocab: () => vocabList.map((x) => x.v.word), vocabAudio, audioEl: audio,  bm: () => ({ keys: bmNewest(), items: BM.items }), bmGo, bmKey, syncState, openBm: openBmModal, loadMech, select, bmState: () => state,  setTheme: applyTheme, getTheme: () => theme,  audio: () => ({ el: audio, speed, rate: audio.playbackRate, last: lastAudio, speaking }), setSpeed,  setDMode, goStep, setStepMode: (v) => { state.stepMode = v; state.stepT = 0; buildStepBar(); }, setExplode: (v) => { state.explode = v; $("#explode").value = v; applyExplode(); }, setLabels: (v) => { $("#labels-t").checked = v; $("#labels-t").onchange({ target: { checked: v } }); }, loadMech, setLang, select, isolate, showAll, setView, state, getLang: () => lang, parts: partIds, mechs: Object.keys(MECHS), hasSpeech: !!synth, cardText, pick, screenBounds: (ids) => {
  if (!M || !M.K) return null;
  camera.updateMatrixWorld();
  const W = window.innerWidth, H = window.innerHeight;
  const v = new THREE.Vector3();
  const proj = (meshes) => {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, n = 0;
    for (const mesh of meshes) {
      if (!mesh.visible) continue;
      mesh.updateWorldMatrix(true, false);
      const g = mesh.geometry; if (!g) continue;
      if (!g.boundingBox) g.computeBoundingBox();
      const b = g.boundingBox;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
        v.set(x, y, z).applyMatrix4(mesh.matrixWorld).project(camera);
        const sx = (v.x * 0.5 + 0.5) * W, sy = (-v.y * 0.5 + 0.5) * H;
        minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy); maxY = Math.max(maxY, sy); n++;
      }
    }
    return n ? { minX: +minX.toFixed(1), maxX: +maxX.toFixed(1), minY: +minY.toFixed(1), maxY: +maxY.toFixed(1) } : null;
  };
  const all = []; for (const pk of Object.keys(M.K.parts)) all.push(...M.K.parts[pk].meshes);
  const res = { W, H, all: proj(all) };
  for (const pk of (ids || Object.keys(M.K.parts))) res[pk] = M.K.parts[pk] ? proj(M.K.parts[pk].meshes) : null;
  return res;
}, spriteBounds: () => {
  if (!M || !M.K || !M.K.root) return [];
  camera.updateMatrixWorld();
  const W = window.innerWidth, H = window.innerHeight;
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
  const wp = new THREE.Vector3(), ws = new THREE.Vector3(), pr = new THREE.Vector3(), pr2 = new THREE.Vector3();
  const out = [];
  M.K.root.traverse((o) => {
    if (!o.isSprite || !o.visible || (o.material && o.material.opacity <= 0.05)) return;
    let p = o.parent; while (p) { if (!p.visible) return; p = p.parent; }
    o.updateWorldMatrix(true, false);
    o.getWorldPosition(wp); o.getWorldScale(ws);
    if (ws.x < 1e-4 || ws.y < 1e-4) return;
    pr.copy(wp).project(camera);
    if (pr.z < -1 || pr.z > 1) return;
    const sx = (pr.x * 0.5 + 0.5) * W, sy = (-pr.y * 0.5 + 0.5) * H;
    pr2.copy(wp).addScaledVector(up, 0.01).project(camera);
    const pxPerUnit = Math.abs((pr2.y - pr.y) * 0.5 * H) / 0.01;
    const lw = ws.x * pxPerUnit, lh = ws.y * pxPerUnit;
    if (lw < 40 || lh < 10) return;
    out.push({ left: +(sx - lw / 2).toFixed(1), top: +(sy - lh / 2).toFixed(1), right: +(sx + lw / 2).toFixed(1), bottom: +(sy + lh / 2).toFixed(1), w: +lw.toFixed(1), h: +lh.toFixed(1) });
  });
  return out;
} };
