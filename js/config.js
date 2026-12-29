// FIREZONE BR — Game Configuration, Weapons, Skins, Map POIs & Safe Zone

export const MAP_RADIUS = 230;
export const PLANE_ALTITUDE = 135;
export const AUTO_CHUTE_AGL = 32; // Auto-deploy parachute 32m above ground
export const MAX_HP = 200;

export const SKINS = [
  { id: 0, name: "BLAZE", primary: 0xff6a00, secondary: 0x1e222b, accent: 0xffc400, helmet: 0x262b36 },
  { id: 1, name: "CYBER", primary: 0x00d4ff, secondary: 0x132236, accent: 0x70f8ff, helmet: 0x1a2d47 },
  { id: 2, name: "VIPER", primary: 0x2ecc71, secondary: 0x1b2e21, accent: 0xa3ff7a, helmet: 0x223828 },
  { id: 3, name: "SHADOW", primary: 0xd946ef, secondary: 0x21152e, accent: 0xff94ff, helmet: 0x2d1a40 },
];

export const WEAPONS = {
  M4A1: {
    id: "M4A1",
    name: "M4A1",
    category: "AR",
    slotGroup: "primary",
    damage: 29,
    headshotMult: 2.1,
    fireRate: 0.115,
    magSize: 30,
    startReserve: 90,
    reloadTime: 1.85,
    spread: 0.022,
    adsSpread: 0.006,
    range: 185,
    pellets: 1,
    auto: true,
    adsFov: 44,
    recoil: 0.011,
    color: 0xffaa00,
    tracerColor: 0xffe066,
    modelScale: [0.1, 0.12, 0.72],
  },
  MP40: {
    id: "MP40",
    name: "MP40",
    category: "SMG",
    slotGroup: "primary",
    damage: 22,
    headshotMult: 2.0,
    fireRate: 0.072,
    magSize: 28,
    startReserve: 112,
    reloadTime: 1.55,
    spread: 0.036,
    adsSpread: 0.015,
    range: 110,
    pellets: 1,
    auto: true,
    adsFov: 48,
    recoil: 0.0085,
    color: 0x00d8ff,
    tracerColor: 0x80f0ff,
    modelScale: [0.09, 0.11, 0.54],
  },
  M1887: {
    id: "M1887",
    name: "M1887",
    category: "SG",
    slotGroup: "primary",
    damage: 19, // x7 pellets = 133 close range!
    headshotMult: 1.65,
    fireRate: 0.62,
    magSize: 2,
    startReserve: 18,
    reloadTime: 1.6,
    spread: 0.072,
    adsSpread: 0.048,
    range: 52,
    pellets: 7,
    auto: false,
    adsFov: 52,
    recoil: 0.032,
    color: 0xff4444,
    tracerColor: 0xff8c42,
    modelScale: [0.11, 0.11, 0.66],
  },
  AWM: {
    id: "AWM",
    name: "AWM",
    category: "SR",
    slotGroup: "primary",
    damage: 110,
    headshotMult: 2.5,
    fireRate: 1.15,
    magSize: 5,
    startReserve: 20,
    reloadTime: 2.35,
    spread: 0.045,
    adsSpread: 0.001,
    range: 300,
    pellets: 1,
    auto: false,
    adsFov: 18,
    isSniper: true,
    recoil: 0.042,
    color: 0xc084fc,
    tracerColor: 0xffffff,
    modelScale: [0.09, 0.13, 0.92],
  },
  USP: {
    id: "USP",
    name: "USP",
    category: "PISTOL",
    slotGroup: "sidearm",
    damage: 21,
    headshotMult: 2.0,
    fireRate: 0.24,
    magSize: 15,
    startReserve: 999,
    infiniteReserve: true,
    reloadTime: 1.25,
    spread: 0.028,
    adsSpread: 0.011,
    range: 95,
    pellets: 1,
    auto: false,
    adsFov: 50,
    recoil: 0.01,
    color: 0x94a3b8,
    tracerColor: 0xe2e8f0,
    modelScale: [0.07, 0.09, 0.3],
  },
};

export const POIS = [
  { name: "PEAK", x: 0, z: 0, r: 42 },
  { name: "CLOCK TOWER", x: -78, z: -42, r: 38 },
  { name: "FACTORY", x: 86, z: 48, r: 40 },
  { name: "POCHINOK", x: -58, z: 82, r: 36 },
  { name: "MILL", x: 74, z: -76, r: 36 },
  { name: "RIM NAM", x: -115, z: 32, r: 32 },
  { name: "BIMA SAKTI", x: 22, z: -92, r: 34 },
  { name: "KATULISTIWA", x: 18, z: 102, r: 34 },
];

export const ZONE_PHASES = [
  { wait: 28, shrink: 28, targetRadius: 150, dps: 3 },
  { wait: 22, shrink: 26, targetRadius: 92, dps: 6 },
  { wait: 18, shrink: 24, targetRadius: 48, dps: 11 },
  { wait: 15, shrink: 22, targetRadius: 18, dps: 18 },
  { wait: 12, shrink: 20, targetRadius: 0, dps: 28 },
];

export const BOT_NAMES = [
  "Raka_FF", "BudiBooyah", "SitiSniper", "DikaRush", "VinaPro",
  "Rizky99", "AlokKW", "KellyFast", "HayatoID", "ChronoX",
  "GarudaBR", "Nusantara", "BimaSakti", "Cobra_ID", "TaufikAWM",
  "LinaMP40", "ZakySG2", "FajarHeadshot", "AyuM4A1", "DimasGloo",
];

// Deterministic PRNG (Mulberry32) so Host & Clients build identical 3D island
export function createRNG(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
