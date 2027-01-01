// ALBAB FIRE ZONE v7.0 — FREE FIRE MAX EDITION Config: 760m 14-POI Expanded Island, Drag Shot, Vending Arsenal, EP/Mushrooms, Launch Pads, Prone, Custom HUD

export const GAME_TITLE = "ALBAB FIRE ZONE";
export const MAP_RADIUS = 380;
export const PLANE_ALTITUDE = 158;
export const AUTO_CHUTE_AGL = 34;
export const BASE_MAX_HP = 200;
export const MAX_EP = 200;

export const DEFAULT_SETTINGS = {
  quality: "high",           // 'low' | 'medium' | 'high'
  fpsLimit: 60,              // 30 | 60 | 0
  showFps: true,
  fov: 66,
  cameraView: "tpp",         // 'tpp' | 'tpp_close' | 'fpp' | 'crosshair'
  autoFullscreen: false,
  lockLandscape: true,
  sensGeneral: 100,
  sensAds: 85,
  sensSniper: 65,
  dragShotSens: 120,         // 50..200 (%) Free Fire Drag-Headshot vertical pull sensitivity!
  aimAssist: "medium",       // 'off' | 'medium' | 'high'
  gyroscope: "off",          // 'off' | 'ads' | 'always'
  gyroSens: 100,
  invertY: false,
  autoLoot: true,
  leftFireMode: "always",    // 'always' | 'ads' | 'off'
  joystickMode: "fixed",     // 'fixed' | 'floating' | 'semidrag'
  joystickScale: 100,        // 70..150
  joystickOpacity: 90,       // 25..100
  joystickDeadzone: 12,      // 5..30 (%)
  touchScale: 100,
  touchOpacity: 88,
  autoSprint: true,
  crosshairStyle: "classic", // 'classic' | 'dot' | 'circle' | 'pro'
  crosshairColor: "#ffffff",
  haptics: true,
  volMaster: 85,
  volSfx: 92,
  volBgm: 68,
  footstepsAudio: true,
};

export const CAMERA_VIEWS = [
  { id: "tpp", short: "TPP", label: "TPP Klasik (Full Karakter)" },
  { id: "tpp_close", short: "BAHU", label: "TPP Bahu (Sinematik)" },
  { id: "fpp", short: "FPP", label: "FPP (Orang Pertama)" },
  { id: "crosshair", short: "CROSS", label: "Crosshair Only (Tanpa Karakter)" },
];

export const SCOPE_LEVELS = {
  "1x": { id: "1x", label: "1.5x", name: "RED DOT", fov: 48, sensMult: 0.9, overlay: "reddot", sway: 0.0 },
  "2x": { id: "2x", label: "2x", name: "2X HOLO", fov: 35, sensMult: 0.72, overlay: "2x", sway: 0.0005 },
  "4x": { id: "4x", label: "4x", name: "4X TELE", fov: 22, sensMult: 0.48, overlay: "4x", sway: 0.0014 },
  "8x": { id: "8x", label: "8x", name: "8X SNIPER", fov: 12, sensMult: 0.28, overlay: "8x", sway: 0.0024 },
};
export const SCOPE_ORDER = ["1x", "2x", "4x", "8x"];

export const DEFAULT_HUD_LAYOUT = {
  joy:        { x: 11, y: 76, scale: 100, opacity: 90, label: "Joystick" },
  sprint:     { x: 11, y: 51, scale: 100, opacity: 90, label: "Lari Auto" },
  gloo:       { x: 24, y: 79, scale: 100, opacity: 92, label: "Gloo Wall" },
  medkit:     { x: 24, y: 62, scale: 100, opacity: 92, label: "Medkit" },
  fireRight:  { x: 90, y: 72, scale: 105, opacity: 94, label: "Drag Fire" },
  dragShot:   { x: 90, y: 51, scale: 100, opacity: 92, label: "Drag HS" },
  fireLeft:   { x: 8,  y: 35, scale: 100, opacity: 88, label: "Tembak Kiri" },
  ads:        { x: 78, y: 45, scale: 100, opacity: 90, label: "Tele / Scope" },
  zoomCycle:  { x: 91, y: 34, scale: 100, opacity: 90, label: "Zoom 2x/8x" },
  jump:       { x: 79, y: 60, scale: 100, opacity: 88, label: "Lompat" },
  crouch:     { x: 79, y: 75, scale: 100, opacity: 88, label: "Jongkok/Slide" },
  prone:      { x: 70, y: 84, scale: 100, opacity: 88, label: "Tiarap" },
  reload:     { x: 70, y: 67, scale: 100, opacity: 88, label: "Reload" },
  quickSwap:  { x: 70, y: 52, scale: 100, opacity: 90, label: "Ganti Cepat" },
  freelook:   { x: 80, y: 29, scale: 100, opacity: 85, label: "360° Mata" },
};

export const DUEL_LOADOUTS = [
  { id: "sg_ar",   name: "SG2 + M4A1",  slot0: "M4A1",  slot1: "M1887" },
  { id: "awm_mp",  name: "AWM + MP40",  slot0: "MP40",  slot1: "AWM"   },
  { id: "groza_de",name: "GROZA + DE",  slot0: "GROZA", slot1: "DEAGLE"},
  { id: "ak_m10",  name: "AK47 + M1014",slot0: "AK47",  slot1: "M1014" },
];

export const VENDING_ITEMS = [
  { id: "gloo3",  name: "Gloo Wall x3",       icon: "🧊", cost: 200, desc: "3x Dinding Es pelindung instan" },
  { id: "med2",   name: "Super Medkit x2",    icon: "➕", cost: 150, desc: "2x Medkit + 100 EP instan" },
  { id: "vest3",  name: "Vest Lv.3 + Helm",   icon: "🛡️", cost: 300, desc: "Armor penuh 100 + reduksi headshot" },
  { id: "uav",    name: "UAV Radar Drone",    icon: "📡", cost: 250, desc: "Scan semua musuh di Peta 12 detik!" },
  { id: "groza",  name: "GROZA ★ Mythic",     icon: "🔥", cost: 450, desc: "Senjata AR terkuat + 140 peluru" },
  { id: "awm",    name: "AWM ★ Sniper 8x",    icon: "🎯", cost: 450, desc: "Sniper 1-hit headshot + 25 peluru" },
];

export const OPENING_TIPS = [
  "Tips: Tarik tombol 🔥 DRAG FIRE ke atas saat menembak untuk DRAG HEADSHOT ala Free Fire!",
  "Tips: Jelajahi 14 Area Perang di Pulau ALBAB seluas 760m — termasuk Observatory, Shipyard & Mars Electric!",
  "Tips: Makan Jamur 🍄 untuk isi Bar EP Kuning agar HP pulih otomatis saat bertempur!",
  "Tips: Gunakan Koin Perang 🪙 di Vending Machine 🏪 untuk beli GROZA, AWM, Gloo Wall & UAV Drone!",
  "Tips: Temukan Launch Pad 🚀 untuk melontar jauh melintasi pulau & sergap musuh dari udara!",
  "Tips: Tembak Barel Merah 🛢️ di dekat musuh untuk ledakan berantai 180 damage!",
];

export const WEAPON_SKINS = [
  { id: "default", name: "Tactical Matte", cost: 0, accent: null, body: null, emissive: 0x000000, swatch: "linear-gradient(135deg,#334155,#0f172a)" },
  { id: "gold", name: "ALBAB Gold Dragon", cost: 300, accent: 0xffd700, body: 0x2b210e, emissive: 0x442d00, swatch: "linear-gradient(135deg,#ffe266,#b86b00)" },
  { id: "cyber", name: "Cyber Pulse", cost: 500, accent: 0x00f0ff, body: 0x0e1f38, emissive: 0x004466, swatch: "linear-gradient(135deg,#00f0ff,#0b2545)" },
  { id: "inferno", name: "Crimson Inferno", cost: 750, accent: 0xff2a4b, body: 0x260c14, emissive: 0x550814, swatch: "linear-gradient(135deg,#ff2a4b,#ff7b00)" },
];

export const DAILY_MISSIONS = [
  { id: "m_kills", title: "Pemburu Pulau ALBAB", desc: "Eliminasi 3 musuh dalam pertandingan", target: 3, stat: "kills", rewardCoins: 200, rewardXp: 150 },
  { id: "m_matches", title: "Veteran Tempur", desc: "Mainkan 2 pertandingan Battle Royale", target: 2, stat: "matches", rewardCoins: 180, rewardXp: 120 },
  { id: "m_booyah", title: "Raja ALBAB FIRE ZONE", desc: "Raih 1x kemenangan ALBAB BOOYAH!", target: 1, stat: "booyah", rewardCoins: 400, rewardXp: 300 },
];

export const QUICK_CHATS = [
  "🎯 Musuh di depan!",
  "🛡️ Kumpul di sini!",
  "➕ Butuh Medkit!",
  "🔥 Serang bareng!",
  "🏆 Mantap! Gass BOOYAH!",
];

export const SKINS = [
  {
    id: 0, name: "ALBAB COMMANDER", short: "ALBAB", role: "LEADER • SUPPORT",
    primary: 0xff8c00, secondary: 0x1a1f2e, accent: 0xffd700, helmet: 0x222838, visor: 0xffcc00,
    accessory: "cape",
    stats: { hp: 86, speed: 82, armor: 88, power: 86 },
    skill: {
      id: "aura_albab", name: "AURA ALBAB", icon: "✨", color: "#ffb800",
      cooldown: 25, duration: 6,
      desc: "Aura emas 6 detik: pulihkan +8 HP/dtk (termasuk rekan Squad) & +18% kecepatan lari.",
    },
    passive: "Mulai match dengan +1 Gloo Wall ekstra.",
    lore: "Komandan elit ALBAB FIRE ZONE yang memimpin pasukan hingga Booyah.",
  },
  {
    id: 1, name: "CYBER STRIKER", short: "CYBER", role: "DEFENDER • SHIELD",
    primary: 0x00d4ff, secondary: 0x112238, accent: 0x7efaff, helmet: 0x162b47, visor: 0x00f5ff,
    accessory: "wings",
    stats: { hp: 85, speed: 84, armor: 96, power: 82 },
    skill: {
      id: "cyber_dome", name: "PERISAI CYBER", icon: "🛡️", color: "#00e5ff",
      cooldown: 28, duration: 5,
      desc: "Kubah Energi 3D 5 detik yang meredam 75% damage musuh & boost kecepatan.",
    },
    passive: "Reload senjata +22% lebih cepat.",
    lore: "Prajurit taktis masa depan dengan perisai kuantum pelindung.",
  },
  {
    id: 2, name: "VIPER JUNGLE", short: "VIPER", role: "FLANKER • RUSHER",
    primary: 0x2ecc71, secondary: 0x162e1e, accent: 0xa3ff7a, helmet: 0x1f3b27, visor: 0x5eff88,
    accessory: "scarf",
    stats: { hp: 78, speed: 99, armor: 76, power: 85 },
    skill: {
      id: "viper_dash", name: "SPRINT KILAT", icon: "⚡", color: "#2ee568",
      cooldown: 18, duration: 5,
      desc: "+45% kecepatan lari & lompatan super tinggi selama 5 detik.",
    },
    passive: "Kecepatan lari permanen +12%.",
    lore: "Pelari tercepat di rimba Pulau ALBAB, ahli menyergap rusher.",
  },
  {
    id: 3, name: "SHADOW REAPER", short: "SHADOW", role: "ASSASSIN • STEALTH",
    primary: 0xd946ef, secondary: 0x221330, accent: 0xff94ff, helmet: 0x2c1842, visor: 0xf472ff,
    accessory: "horns",
    stats: { hp: 80, speed: 90, armor: 78, power: 94 },
    skill: {
      id: "shadow_cloak", name: "BAYANGAN GHOST", icon: "👻", color: "#e040fb",
      cooldown: 26, duration: 5,
      desc: "Kamuflase transparan 5 detik & tembakan pertama +35% damage!",
    },
    passive: "Pulihkan +35 HP instan setiap eliminasi musuh.",
    lore: "Pembunuh senyap yang lenyap di balik bayangan sebelum menyerang.",
  },
  {
    id: 4, name: "CRIMSON FURY", short: "CRIMSON", role: "BRAWLER • HEAVY",
    primary: 0xe62946, secondary: 0x241418, accent: 0xff758f, helmet: 0x2e171d, visor: 0xff3b5c,
    accessory: "plates",
    stats: { hp: 99, speed: 78, armor: 94, power: 95 },
    skill: {
      id: "crimson_rage", name: "AMUKAN API", icon: "🔥", color: "#ff334b",
      cooldown: 24, duration: 6,
      desc: "Mode Berserk 6 detik: +28% damage & +25% fire rate senjata!",
    },
    passive: "Max HP permanen 225 (+25 HP ekstra).",
    lore: "Petarung garis depan berhati baja yang menembus hujan peluru.",
  },
  {
    id: 5, name: "PHANTOM GHOST", short: "PHANTOM", role: "SNIPER • RECON",
    primary: 0xe2e8f0, secondary: 0x334155, accent: 0x38bdf8, helmet: 0x1e293b, visor: 0x38bdf8,
    accessory: "antenna",
    stats: { hp: 80, speed: 85, armor: 82, power: 98 },
    skill: {
      id: "phantom_scan", name: "RADAR PHANTOM", icon: "📡", color: "#38bdf8",
      cooldown: 22, duration: 6,
      desc: "Pindai semua musuh radius 125m di Minimap & Peta Besar selama 6 detik.",
    },
    passive: "+20% bonus Headshot & recoil -20%.",
    lore: "Penembak jitu elit dengan sistem radar pengintai jarak jauh.",
  },
];

// 12 Pro Weapons (AR, SMG, SG, SR, Heavy Pistol, Katana Melee)
export const WEAPONS = {
  M4A1: {
    id: "M4A1", name: "M4A1", category: "AR", shape: "ar",
    damage: 30, headshotMult: 2.1, fireRate: 0.112, magSize: 30, startReserve: 120,
    reloadTime: 1.75, spread: 0.019, adsSpread: 0.005, range: 200, pellets: 1,
    auto: true, adsFov: 43, recoil: 0.0095, color: 0xffb800, tracerColor: 0xffe478,
    gunBody: 0x2a313e, gunAccent: 0xffb800, barrelLen: 0.8,
  },
  AK47: {
    id: "AK47", name: "AK-47", category: "AR", shape: "ak",
    damage: 39, headshotMult: 2.25, fireRate: 0.132, magSize: 30, startReserve: 120,
    reloadTime: 1.95, spread: 0.027, adsSpread: 0.0085, range: 190, pellets: 1,
    auto: true, adsFov: 43, recoil: 0.0155, color: 0xff6b00, tracerColor: 0xffb347,
    gunBody: 0x3b2a1e, gunAccent: 0x9c5c2d, barrelLen: 0.84,
  },
  SCAR: {
    id: "SCAR", name: "SCAR-L", category: "AR", shape: "ar",
    damage: 29, headshotMult: 2.1, fireRate: 0.102, magSize: 30, startReserve: 120,
    reloadTime: 1.65, spread: 0.015, adsSpread: 0.0038, range: 195, pellets: 1,
    auto: true, adsFov: 42, recoil: 0.007, color: 0xeab308, tracerColor: 0xfef08a,
    gunBody: 0xc9a462, gunAccent: 0x383226, barrelLen: 0.78,
  },
  GROZA: {
    id: "GROZA", name: "GROZA ★", category: "MYTHIC", shape: "bullpup",
    damage: 42, headshotMult: 2.35, fireRate: 0.086, magSize: 35, startReserve: 175,
    reloadTime: 1.5, spread: 0.013, adsSpread: 0.0028, range: 220, pellets: 1,
    auto: true, adsFov: 39, recoil: 0.0065, color: 0xff2a55, tracerColor: 0xff6b8b,
    gunBody: 0x24101a, gunAccent: 0xff2a55, barrelLen: 0.78, mythic: true,
  },
  MP40: {
    id: "MP40", name: "MP40", category: "SMG", shape: "smg",
    damage: 23, headshotMult: 2.0, fireRate: 0.066, magSize: 28, startReserve: 140,
    reloadTime: 1.4, spread: 0.032, adsSpread: 0.013, range: 118, pellets: 1,
    auto: true, adsFov: 48, recoil: 0.0075, color: 0x00e5ff, tracerColor: 0x80f3ff,
    gunBody: 0x1f2a38, gunAccent: 0x00e5ff, barrelLen: 0.58,
  },
  UMP: {
    id: "UMP", name: "UMP45", category: "SMG", shape: "smg",
    damage: 26, headshotMult: 2.05, fireRate: 0.088, magSize: 32, startReserve: 128,
    reloadTime: 1.5, spread: 0.025, adsSpread: 0.009, range: 138, pellets: 1,
    auto: true, adsFov: 46, recoil: 0.008, color: 0x38bdf8, tracerColor: 0xbae6fd,
    gunBody: 0x2d3748, gunAccent: 0x38bdf8, barrelLen: 0.62,
  },
  P90: {
    id: "P90", name: "P90", category: "SMG", shape: "bullpup",
    damage: 21, headshotMult: 1.95, fireRate: 0.072, magSize: 50, startReserve: 150,
    reloadTime: 1.85, spread: 0.028, adsSpread: 0.011, range: 132, pellets: 1,
    auto: true, adsFov: 46, recoil: 0.0065, color: 0x22d3ee, tracerColor: 0xa5f3fc,
    gunBody: 0x334155, gunAccent: 0x22d3ee, barrelLen: 0.56,
  },
  M1887: {
    id: "M1887", name: "M1887", category: "SG", shape: "sg",
    damage: 22, headshotMult: 1.75, fireRate: 0.58, magSize: 2, startReserve: 24,
    reloadTime: 1.5, spread: 0.066, adsSpread: 0.042, range: 54, pellets: 7,
    auto: false, adsFov: 52, recoil: 0.03, color: 0xff4444, tracerColor: 0xff8c42,
    gunBody: 0x52301e, gunAccent: 0x9ca3af, barrelLen: 0.72,
  },
  M1014: {
    id: "M1014", name: "M1014", category: "SG", shape: "sg",
    damage: 18, headshotMult: 1.65, fireRate: 0.42, magSize: 6, startReserve: 30,
    reloadTime: 2.1, spread: 0.074, adsSpread: 0.048, range: 48, pellets: 6,
    auto: false, adsFov: 52, recoil: 0.026, color: 0xf97316, tracerColor: 0xfdba74,
    gunBody: 0x27272a, gunAccent: 0xf97316, barrelLen: 0.78,
  },
  AWM: {
    id: "AWM", name: "AWM ★", category: "SR", shape: "sniper",
    damage: 122, headshotMult: 2.5, fireRate: 1.1, magSize: 5, startReserve: 25,
    reloadTime: 2.25, spread: 0.04, adsSpread: 0.0006, range: 330, pellets: 1,
    auto: false, adsFov: 16, isSniper: true, recoil: 0.038, color: 0xc084fc, tracerColor: 0xffffff,
    gunBody: 0x3b4d34, gunAccent: 0x181c17, barrelLen: 1.06,
  },
  DEAGLE: {
    id: "DEAGLE", name: "D-EAGLE", category: "PISTOL", shape: "pistol",
    damage: 48, headshotMult: 2.4, fireRate: 0.34, magSize: 7, startReserve: 56,
    reloadTime: 1.35, spread: 0.024, adsSpread: 0.007, range: 125, pellets: 1,
    auto: false, adsFov: 48, recoil: 0.022, color: 0xe2e8f0, tracerColor: 0xfff3b0,
    gunBody: 0x94a3b8, gunAccent: 0x1e293b, barrelLen: 0.38,
  },
  KATANA: {
    id: "KATANA", name: "KATANA", category: "MELEE", shape: "katana",
    damage: 85, headshotMult: 1.5, fireRate: 0.44, magSize: 1, startReserve: 999,
    infiniteReserve: true, isMelee: true, speedBonus: 1.15,
    reloadTime: 0.1, spread: 0.0, adsSpread: 0.0, range: 3.6, pellets: 1,
    auto: false, adsFov: 60, recoil: 0.004, color: 0xffd700, tracerColor: 0x00e5ff,
    gunBody: 0xe2e8f0, gunAccent: 0xffb800, barrelLen: 1.05,
  },
};

export const POIS = [
  { name: "ALBAB PEAK",       x: 0,    z: 0,    r: 52 },
  { name: "CLOCK TOWER",      x: -128, z: -74,  r: 46 },
  { name: "FACTORY",          x: 146,  z: 82,   r: 48 },
  { name: "POCHINOK",         x: -96,  z: 138,  r: 44 },
  { name: "MILL",             x: 130,  z: -130, r: 44 },
  { name: "ALBAB HARBOR",     x: -202, z: 58,   r: 44 },
  { name: "BIMA SAKTI",       x: 38,   z: -158, r: 44 },
  { name: "KATULISTIWA",      x: 34,   z: 175,  r: 44 },
  { name: "OBSERVATORY",      x: -222, z: -134, r: 44 },
  { name: "SHIPYARD",         x: 12,   z: -258, r: 48 },
  { name: "MARS ELECTRIC",    x: 152,  z: 226,  r: 46 },
  { name: "RIM NAM VILLAGE",  x: -186, z: 196,  r: 44 },
  { name: "CAPE TOWN",        x: 256,  z: -22,  r: 46 },
  { name: "GRAVEYARD",        x: -242, z: -14,  r: 42 },
];

export const ZONE_PHASES = [
  { wait: 34, shrink: 32, targetRadius: 240, dps: 3 },
  { wait: 26, shrink: 28, targetRadius: 145, dps: 6 },
  { wait: 22, shrink: 26, targetRadius: 76,  dps: 11 },
  { wait: 16, shrink: 22, targetRadius: 28,  dps: 18 },
  { wait: 12, shrink: 20, targetRadius: 0,   dps: 28 },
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
  { name: "GRANDMASTER", minPts: 2500 },
];

export function getRankFromCareer(career) {
  const pts = (career.booyah || 0) * 100 + (career.kills || 0) * 20 + (career.matches || 0) * 15;
  let rank = RANK_TIERS[0].name;
  for (const t of RANK_TIERS) if (pts >= t.minPts) rank = t.name;
  return rank;
}

export function getLevelFromXp(xp = 0) {
  const level = Math.floor(xp / 250) + 1;
  const pct = Math.round(((xp % 250) / 250) * 100);
  return { level, pct };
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
