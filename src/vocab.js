// v12: English vocab upgraded to upper B2–C1 (calibrated against 綜漢's Duocards deck). Basic A1–B1 words from v10 were dropped.
import { VOCAB as V10, UI4, slug } from "./vocab_v10.js";
import { B2C1_A } from "./vocab_b2a.js";
import { B2C1_B } from "./vocab_b2b.js";
import { B2C1_C } from "./vocab_b2c.js";
export { UI4, slug };
// advanced v10 words kept (their audio is reused)
export const KEEP = ["tungsten", "filament", "electromagnet", "centrifugal", "cam", "retract", "ratchet", "escapement", "pendulum", "impeller", "cyclone", "oscillate", "bimetallic", "solenoid", "plunger", "thermostat", "damper", "refrigerant", "condenser", "compressor", "evaporator", "capillary", "baffle", "infrared", "nozzle", "gasket", "detergent", "vortex", "latch", "anvil", "magnetron", "capacitor", "thermocouple", "ignite", "piezoelectric", "electrode", "anode", "cathode", "collimator", "inertia", "pawl", "amplifier", "diaphragm", "graphite", "quartz", "glucose", "enzyme", "cuff", "ultrasound", "suction", "friction", "induction", "dispense", "insulation", "transformer", "hydraulic", "membrane", "torque", "rotor", "piston"];
const MATCH = { bimetallic: "bimetal(?:lic)?", piezoelectric: "piezo(?:electric)?", ignite: "ignit(?:es?|ed|ing|ion|ers?)", retract: "retract(?:s|ed|ing|or|ors|ion)?", oscillate: "oscillat(?:es?|ed|ing|ion|ions)", electromagnet: "electromagnet(?:s|ic)?", centrifugal: "centrifugal", dispense: "dispens(?:es?|ed|ing|er|ers)", condenser: "condensers?" };
const mk = ([word, ipa, pos, match, en, zh, e1, z1, e2, z2]) => ({ word, ipa, pos, match, topics: [], meaning: { en: en + " · " + zh, "zh-TW": zh + "（" + en + "）", id: en + " · " + zh, ja: en + " · " + zh, fr: en + " · " + zh }, ex: [[e1, z1, z1], [e2, z2, z2]] });
const kept = KEEP.map((w) => V10.find((v) => v.word === w)).filter(Boolean).map((v) => (MATCH[v.word] ? { ...v, match: MATCH[v.word] } : v));
export const VOCAB = [...kept, ...B2C1_A.map(mk), ...B2C1_B.map(mk), ...B2C1_C.map(mk)];
