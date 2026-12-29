// ALBAB FIRE PRO v3.0 — Configuration: 6 Heroes with Active/Passive Skills, Pro Settings, 8 Weapons, POIs, Ranks

export const MAP_RADIUS = 235;
export const PLANE_ALTITUDE = 138;
export const AUTO_CHUTE_AGL = 32;
export const BASE_MAX_HP = 200;

export const DEFAULT_SETTINGS = {
  // Grafis
  quality: "high",          // 'low' | 'medium' | 'high'
  fpsLimit: 60,             // 30 | 60 | 0 (max)
  showFps: true,
  fov: 65,                  // 55 - 80
  autoFullscreen: false,
  lockLandscape: true,
  // Sensitivitas
  sensGeneral: 100,         // 20 - 200 (%)
  sensAds: 85,              // 20 - 200 (%)
  sensSniper: 65,           // 20 - 200 (%)
  aimAssist: "medium",      // 'off' | 'medium' | 'high'
  invertY: false,
  // Kontrol & HUD
  autoLoot: true,
  leftFireMode: "always",   // 'always' | 'ads' | 'off'
  touchScale: 100,          // 80 - 130 (%)
  touchOpacity: 85,         // 35 - 100 (%)
  autoSprint: true,
  crosshairStyle: "classic",// 'classic' | 'dot' | 'circle'
  crosshairColor: "#ffffff",
  // Audio
  volMaster: 85,            // 0 - 100
  volSfx: 90,               // 0 - 100
  volBgm: 55,               // 0 - 100
  footstepsAudio: true,
};

export const OPENING_TIPS = [
  "Tips: Aktifkan Skill Karakter [V] di saat genting untuk membalikkan keadaan!",
  "Tips: Cari Airdrop berasap merah untuk senjata GROZA ★ & Vest Lv.3!",
  "Tips: Aktifkan mode Fullscreen [⛶] dan atur Sensitivitas di menu Pengaturan!",
  "Tips: Pasang Gloo Wall [G] seketika saat ditembak di area terbuka!",
  "Tips: Kendarai Buggy di jalanan Pulau ALBAB untuk kabur dari Zona Biru!",
  "Tips: Lempar Granat [Q] untuk menghancurkan Gloo Wall & musuh di baliknya!",
  "Tips: Di Room Mabar, pilih mode SQUAD agar semua teman jadi 1 tim!",
];

// 6 Professional ALBAB Heroes with unique visual gear, stats, Active Skill & Passive Bonus
export const SKINS = [
  {
    id: 0, name: "ALBAB COMMANDER", short: "ALBAB", role: "LEADER • SUPPORT",
    primary: 0xff8c00, secondary: 0x1a1f2e, accent: 0xffd700, helmet: 0x222838, visor: 0xffcc00,
    accessory: "cape",
    stats: { hp: 85, speed: 80, armor: 85, power: 85 },
    skill: {
      id: "aura_albab", name: "AURA ALBAB", icon: "✨", color: "#ffb800",
      cooldown: 25, duration: 6,
      desc: "Menciptakan aura emas 6 detik: pulihkan +8 HP/dtk (termasuk rekan Squad) & +18% kecepatan lari.",
    },
    passive: "Mulai match dengan +1 Gloo Wall ekstra.",
    lore: "Komandan legendaris Pulau ALBAB yang memimpin pasukan bertahan sampai Booyah.",
  },
  {
    id: 1, name: "CYBER STRIKER", short: "CYBER", role: "DEFENDER • SHIELD",
    primary: 0x00d4ff, secondary: 0x112238, accent: 0x7efaff, helmet: 0x162b47, visor: 0x00f5ff,
    accessory: "wings",
    stats: { hp: 85, speed: 82, armor: 95, power: 80 },
    skill: {
      id: "cyber_dome", name: "PERISAI CYBER", icon: "🛡️", color: "#00e5ff",
      cooldown: 28, duration: 5,
      desc: "Mengaktifkan Kubah Energi 5 detik yang meredam 75% damage musuh & menambah kecepatan gerak.",
    },
    passive: "Kecepatan reload senjata +22% lebih cepat.",
    lore: "Prajurit futuristik dengan teknologi kubah pelindung energi ALBAB.",
  },
  {
    id: 2, name: "VIPER JUNGLE", short: "VIPER", role: "FLANKER • RUSHER",
    primary: 0x2ecc71, secondary: 0x162e1e, accent: 0xa3ff7a, helmet: 0x1f3b27, visor: 0x5eff88,
    accessory: "scarf",
    stats: { hp: 78, speed: 98, armor: 76, power: 84 },
    skill: {
      id: "viper_dash", name: "SPRINT KILAT", icon: "⚡", color: "#2ee568",
      cooldown: 18, duration: 5,
      desc: "Lonjakan adrenalin +45% kecepatan lari & lompatan lebih tinggi selama 5 detik.",
    },
    passive: "Kecepatan gerak permanen +12%.",
    lore: "Pelari tercepat di rimba Pulau ALBAB, ahli menyergap musuh dari samping.",
  },
  {
    id: 3, name: "SHADOW REAPER", short: "SHADOW", role: "ASSASSIN • STEALTH",
    primary: 0xd946ef, secondary: 0x221330, accent: 0xff94ff, helmet: 0x2c1842, visor: 0xf472ff,
    accessory: "horns",
    stats: { hp: 80, speed: 90, armor: 78, power: 92 },
    skill: {
      id: "shadow_cloak", name: "BAYANGAN GHOST", icon: "👻", color: "#e040fb",
      cooldown: 26, duration: 5,
      desc: "Kamufase semi-transparan selama 5 detik & tembakan pertama menghasilkan +35% damage!",
    },
    passive: "Pulihkan +35 HP instan setiap kali mengeliminasi musuh.",
    lore: "Pembunuh senyap yang menghilang di balik bayangan sebelum menyerang.",
  },
  {
    id: 4, name: "CRIMSON FURY", short: "CRIMSON", role: "BRAWLER • HEAVY",
    primary: 0xe62946, secondary: 0x241418, accent: 0xff758f, helmet: 0x2e171d, visor: 0xff3b5c,
    accessory: "plates",
    stats: { hp: 98, speed: 76, armor: 92, power: 94 },
    skill: {
      id: "crimson_rage", name: "AMUKAN API", icon: "🔥", color: "#ff334b",
      cooldown: 24, duration: 6,
      desc: "Mode Berserk 6 detik: +28% damage senjata & +25% kecepatan tembak (fire rate)!",
    },
    passive: "Max HP permanen +25 (total 225 HP).",
    lore: "Petarung jarak dekat berhati baja yang tak gentar menembus hujan peluru.",
  },
  {
    id: 5, name: "PHANTOM GHOST", short: "PHANTOM", role: "SNIPER • RECON",
    primary: 0xe2e8f0, secondary: 0x334155, accent: 0x38bdf8, helmet: 0x1e293b, visor: 0x38bdf8,
    accessory: "antenna",
    stats: { hp: 80, speed: 84, armor: 82, power: 96 },
    skill: {
      id: "phantom_scan", name: "RADAR PHANTOM", icon: "📡", color: "#38bdf8",
      cooldown: 22, duration: 6,
      desc: "Memindai seluruh musuh dalam radius 120m di Minimap & Peta Besar selama 6 detik.",
    },
    passive: "+20% bonus damage Headshot & recoil senjata -20%.",
    lore: "Penembak jitu elit dengan sistem radar taktis jarak jauh.",
  },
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
  for (const t of RANK_TIERS) if (pts >= t.minPts) rank = t.name;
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
