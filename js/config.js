// ALBAB FIRE — Core Configuration: Arsenal (8 Weapons + Grenade), 6 ALBAB Skins, POIs, Ranks, Zones

export const MAP_RADIUS = 235;
export const PLANE_ALTITUDE = 138;
export const AUTO_CHUTE_AGL = 32;
export const MAX_HP = 200;

export const OPENING_TIPS = [
  "Tips: Cari Airdrop berasap merah untuk mendapatkan GROZA & AWM!",
  "Tips: Pasang Gloo Wall [G] seketika saat ditembak di area terbuka!",
  "Tips: Kendarai Buggy di jalanan Pulau ALBAB untuk kabur dari Zona Biru!",
  "Tips: Lempar Granat [Q] ke balik tembok atau Gloo Wall musuh!",
  "Tips: Arahkan tembakan ke kepala untuk HEADSHOT dengan damage hingga 2.5x!",
  "Tips: Undang teman di Room Mabar dan pilih mode SQUAD untuk main 1 tim!",
];

export const SKINS = [
  { id: 0, name: "ALBAB COMMANDER", short: "ALBAB", primary: 0xff8c00, secondary: 0x1a1f2e, accent: 0xffd700, helmet: 0x222838, visor: 0xffcc00 },
  { id: 1, name: "CYBER STRIKER", short: "CYBER", primary: 0x00d4ff, secondary: 0x122238, accent: 0x7efaff, helmet: 0x182b47, visor: 0x00f5ff },
  { id: 2, name: "VIPER JUNGLE", short: "VIPER", primary: 0x2ecc71, secondary: 0x182e20, accent: 0xa3ff7a, helmet: 0x213b28, visor: 0x5eff88 },
  { id: 3, name: "SHADOW REAPER", short: "SHADOW", primary: 0xd946ef, secondary: 0x221330, accent: 0xff94ff, helmet: 0x2c1842, visor: 0xf472ff },
  { id: 4, name: "CRIMSON FURY", short: "CRIMSON", primary: 0xe62946, secondary: 0x241418, accent: 0xff758f, helmet: 0x2e171d, visor: 0xff3b5c },
  { id: 5, name: "PHANTOM GHOST", short: "PHANTOM", primary: 0xe2e8f0, secondary: 0x334155, accent: 0x38bdf8, helmet: 0x1e293b, visor: 0x38bdf8 },
];

export const WEAPONS = {
  M4A1: {
    id: "M4A1", name: "M4A1", category: "AR",
    damage: 30, headshotMult: 2.1, fireRate: 0.115, magSize: 30, startReserve: 90,
    reloadTime: 1.8, spread: 0.02, adsSpread: 0.0055, range: 195, pellets: 1,
    auto: true, adsFov: 44, recoil: 0.01, color: 0xffb800, tracerColor: 0xffe478,
    gunBody: 0x2c3442, gunAccent: 0xffb800, barrelLen: 0.78,
  },
  AK47: {
    id: "AK47", name: "AK-47", category: "AR",
    damage: 38, headshotMult: 2.2, fireRate: 0.135, magSize: 30, startReserve: 90,
    reloadTime: 2.0, spread: 0.028, adsSpread: 0.009, range: 185, pellets: 1,
    auto: true, adsFov: 44, recoil: 0.016, color: 0xff6b00, tracerColor: 0xffb347,
    gunBody: 0x3d2a1d, gunAccent: 0x8f562e, barrelLen: 0.82,
  },
  SCAR: {
    id: "SCAR", name: "SCAR-L", category: "AR",
    damage: 28, headshotMult: 2.1, fireRate: 0.105, magSize: 30, startReserve: 90,
    reloadTime: 1.7, spread: 0.016, adsSpread: 0.004, range: 190, pellets: 1,
    auto: true, adsFov: 43, recoil: 0.0075, color: 0xeab308, tracerColor: 0xfef08a,
    gunBody: 0xc8a464, gunAccent: 0x383226, barrelLen: 0.75,
  },
  GROZA: {
    id: "GROZA", name: "GROZA ★", category: "MYTHIC",
    damage: 41, headshotMult: 2.3, fireRate: 0.088, magSize: 35, startReserve: 140,
    reloadTime: 1.55, spread: 0.014, adsSpread: 0.003, range: 215, pellets: 1,
    auto: true, adsFov: 40, recoil: 0.007, color: 0xff2a55, tracerColor: 0xff6b8b,
    gunBody: 0x26121b, gunAccent: 0xff2a55, barrelLen: 0.76, mythic: true,
  },
  MP40: {
    id: "MP40", name: "MP40", category: "SMG",
    damage: 23, headshotMult: 2.0, fireRate: 0.068, magSize: 28, startReserve: 112,
    reloadTime: 1.45, spread: 0.034, adsSpread: 0.014, range: 115, pellets: 1,
    auto: true, adsFov: 48, recoil: 0.008, color: 0x00e5ff, tracerColor: 0x80f3ff,
    gunBody: 0x222c38, gunAccent: 0x00e5ff, barrelLen: 0.56,
  },
  M1887: {
    id: "M1887", name: "M1887", category: "SG",
    damage: 21, headshotMult: 1.7, fireRate: 0.6, magSize: 2, startReserve: 20,
    reloadTime: 1.55, spread: 0.068, adsSpread: 0.044, range: 54, pellets: 7,
    auto: false, adsFov: 52, recoil: 0.032, color: 0xff4444, tracerColor: 0xff8c42,
    gunBody: 0x4f2e1e, gunAccent: 0x9ca3af, barrelLen: 0.7,
  },
  AWM: {
    id: "AWM", name: "AWM", category: "SR",
    damage: 118, headshotMult: 2.5, fireRate: 1.12, magSize: 5, startReserve: 25,
    reloadTime: 2.3, spread: 0.042, adsSpread: 0.0008, range: 320, pellets: 1,
    auto: false, adsFov: 17, isSniper: true, recoil: 0.04, color: 0xc084fc, tracerColor: 0xffffff,
    gunBody: 0x3b4d34, gunAccent: 0x181c17, barrelLen: 1.02,
  },
  USP: {
    id: "USP", name: "USP", category: "SIDE",
    damage: 22, headshotMult: 2.0, fireRate: 0.22, magSize: 15, startReserve: 999,
    infiniteReserve: true, reloadTime: 1.2, spread: 0.026, adsSpread: 0.01, range: 95, pellets: 1,
    auto: false, adsFov: 50, recoil: 0.009, color: 0x94a3b8, tracerColor: 0xe2e8f0,
    gunBody: 0x374151, gunAccent: 0x94a3b8, barrelLen: 0.34,
  },
};

export const POIS = [
  { name: "ALBAB PEAK", x: 0, z: 0, r: 44 },
  { name: "CLOCK TOWER", x: -80, z: -42, r: 38 },
  { name: "FACTORY", x: 88, z: 48, r: 42 },
  { name: "POCHINOK", x: -58, z: 84, r: 36 },
  { name: "MILL", x: 76, z: -78, r: 36 },
  { name: "ALBAB HARBOR", x: -116, z: 34, r: 34 },
  { name: "BIMA SAKTI", x: 22, z: -94, r: 34 },
  { name: "KATULISTIWA", x: 18, z: 104, r: 34 },
];

export const ZONE_PHASES = [
  { wait: 28, shrink: 28, targetRadius: 152, dps: 3 },
  { wait: 22, shrink: 26, targetRadius: 94, dps: 6 },
  { wait: 18, shrink: 24, targetRadius: 48, dps: 11 },
  { wait: 15, shrink: 22, targetRadius: 18, dps: 18 },
  { wait: 12, shrink: 20, targetRadius: 0, dps: 28 },
];

export const BOT_NAMES = [
  "ALBAB_Raka", "BudiBooyah", "SitiSniper", "DikaRush", "VinaPro",
  "Rizky99", "AlokID", "KellyFast", "Hayato_GG", "ChronoX",
  "GarudaBR", "Nusantara", "BimaSakti", "Cobra_ID", "TaufikAWM",
  "LinaMP40", "ZakySG2", "FajarHS", "AyuM4A1", "DimasGloo",
];

export const RANK_TIERS = [
  { name: "BRONZE", minPts: 0 },
  { name: "SILVER", minPts: 120 },
  { name: "GOLD", minPts: 300 },
  { name: "PLATINUM", minPts: 600 },
  { name: "DIAMOND", minPts: 1000 },
  { name: "HEROIC ALBAB", minPts: 1600 },
];

export function getRankFromCareer(career) {
  const pts = (career.booyah || 0) * 100 + (career.kills || 0) * 20 + (career.matches || 0) * 15;
  let rank = RANK_TIERS[0].name;
  for (const t of RANK_TIERS) {
    if (pts >= t.minPts) rank = t.name;
  }
  return rank;
}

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
