// ALBAB FIRE ZONE v7.0 — FREE FIRE MAX Controller: Drag-Headshot Fire, 3-Mode Joystick + Sprint Lock, Vending Arsenal, EP Bar, Prone, Quick-Swap & Custom HUD
import {
  SKINS, WEAPONS, WEAPON_SKINS, DAILY_MISSIONS, QUICK_CHATS, VENDING_ITEMS,
  OPENING_TIPS, DEFAULT_SETTINGS, CAMERA_VIEWS, SCOPE_LEVELS, DEFAULT_HUD_LAYOUT,
  getRankFromCareer, getLevelFromXp,
} from "./config.js";
import { NetworkManager, generateRoomCode } from "./network.js";
import { BattleRoyaleGame } from "./game.js";
import { sound } from "./audio.js";

const $ = (id) => document.getElementById(id);

const els = {
  canvas: $("game-canvas"),
  minimap: $("minimap-canvas"),
  fullmapCanvas: $("fullmap-canvas"),

  openingScreen: $("opening-screen"),
  openingEmbers: $("opening-embers"),
  openingLoader: $("opening-loader"),
  openingStatusText: $("opening-status-text"),
  openingPercent: $("opening-percent"),
  openingBar: $("opening-bar"),
  openingTip: $("opening-tip"),
  btnEnterArena: $("btn-enter-arena"),
  btnSkipOpening: $("btn-skip-opening"),
  btnFsOpening: $("btn-fs-opening"),

  lobbyOverlay: $("lobby-overlay"),
  hud: $("hud"),
  endOverlay: $("end-overlay"),
  scopeOverlay: $("scope-overlay"),
  scopeMagBadge: $("scope-mag-badge"),
  scopeRangeBadge: $("scope-range-badge"),
  scopeBreathBadge: $("scope-breath-badge"),
  teleZoomBar: $("tele-zoom-bar"),
  btnHoldBreath: $("btn-hold-breath"),
  damageVignette: $("damage-vignette"),
  zoneVignette: $("zone-vignette"),
  skillVignette: $("skill-vignette"),

  btnOpenProfile: $("btn-open-profile"),
  lobbyAvatarLetter: $("lobby-avatar-letter"),
  lobbyLevelTag: $("lobby-level-tag"),
  lobbyPlayerName: $("lobby-player-name"),
  lobbyRankBadge: $("lobby-rank-badge"),
  lobbyCoins: $("lobby-coins"),
  lobbyBooyahCount: $("lobby-booyah-count"),
  heroSkinTitle: $("hero-skin-title"),
  heroRoleSub: $("hero-role-sub"),

  btnOpenMissions: $("btn-open-missions"),
  missionDot: $("mission-dot"),
  missionsModal: $("missions-modal"),
  missionsCoins: $("missions-coins"),
  missionsLevel: $("missions-level"),
  missionsList: $("missions-list"),

  btnOpenArmory: $("btn-open-armory"),
  armoryModal: $("armory-modal"),
  armoryCoins: $("armory-coins"),
  armorySkinList: $("armory-skin-list"),

  btnEmoteSalute: $("btn-emote-salute"),
  btnEmoteJump: $("btn-emote-jump"),
  btnToggleHeroCard: $("btn-toggle-hero-card"),
  heroDetailCard: $("hero-detail-card"),
  btnCloseHeroCard: $("btn-close-hero-card"),
  hdcRole: $("hdc-role"),
  hdcName: $("hdc-name"),
  hdcLore: $("hdc-lore"),
  hdcSkillIcon: $("hdc-skill-icon"),
  hdcSkillName: $("hdc-skill-name"),
  hdcSkillCd: $("hdc-skill-cd"),
  hdcSkillDesc: $("hdc-skill-desc"),
  hdcPassiveText: $("hdc-passive-text"),
  hsHp: $("hs-hp"),
  hsSpd: $("hs-spd"),
  hsArm: $("hs-arm"),
  hsPwr: $("hs-pwr"),
  lobbyWeaponPicker: $("lobby-weapon-picker"),

  btnFsLobby: $("btn-fs-lobby"),
  btnSettingsLobby: $("btn-settings-lobby"),
  btnMusicLobby: $("btn-music-lobby"),
  btnSoundLobby: $("btn-sound-lobby"),
  btnControlsHelp: $("btn-controls-help"),

  settingsModal: $("settings-modal"),
  settingsTabs: $("settings-tabs"),
  setBtnFullscreen: $("set-btn-fullscreen"),
  setAutoFs: $("set-auto-fs"),
  setQuality: $("set-quality"),
  setFps: $("set-fps"),
  setShowFps: $("set-show-fps"),
  setCamView: $("set-cam-view"),
  setHeroSkin: $("set-hero-skin"),
  setFov: $("set-fov"),
  valFov: $("val-fov"),
  setAimAssist: $("set-aim-assist"),
  setGyro: $("set-gyro"),
  setGyroSens: $("set-gyro-sens"),
  valGyroSens: $("val-gyro-sens"),
  setDragSens: $("set-drag-sens"),
  valDragSens: $("val-drag-sens"),
  setSensGen: $("set-sens-gen"),
  valSensGen: $("val-sens-gen"),
  setSensAds: $("set-sens-ads"),
  valSensAds: $("val-sens-ads"),
  setSensSniper: $("set-sens-sniper"),
  valSensSniper: $("val-sens-sniper"),
  setInvertY: $("set-invert-y"),
  btnOpenHudEditor: $("btn-open-hud-editor"),
  setJoyMode: $("set-joy-mode"),
  setJoyX: $("set-joy-x"),
  valJoyX: $("val-joy-x"),
  setJoyY: $("set-joy-y"),
  valJoyY: $("val-joy-y"),
  setJoyScale: $("set-joy-scale"),
  valJoyScale: $("val-joy-scale"),
  setJoyOpacity: $("set-joy-opacity"),
  valJoyOpacity: $("val-joy-opacity"),
  setJoyDeadzone: $("set-joy-deadzone"),
  valJoyDeadzone: $("val-joy-deadzone"),
  setAutoLoot: $("set-auto-loot"),
  setAutoSprint: $("set-auto-sprint"),
  setHaptics: $("set-haptics"),
  setLeftFire: $("set-left-fire"),
  setTouchScale: $("set-touch-scale"),
  valTouchScale: $("val-touch-scale"),
  setTouchOpacity: $("set-touch-opacity"),
  valTouchOpacity: $("val-touch-opacity"),
  setChStyle: $("set-ch-style"),
  setChColor: $("set-ch-color"),
  setVolMaster: $("set-vol-master"),
  valVolMaster: $("val-vol-master"),
  setVolSfx: $("set-vol-sfx"),
  valVolSfx: $("val-vol-sfx"),
  setVolBgm: $("set-vol-bgm"),
  valVolBgm: $("val-vol-bgm"),
  setFootsteps: $("set-footsteps"),
  btnResetSettings: $("btn-reset-settings"),

  profileModal: $("profile-modal"),
  inputName: $("input-name"),
  modalLevel: $("modal-level"),
  modalXpPct: $("modal-xp-pct"),
  modalXpFill: $("modal-xp-fill"),
  modalRank: $("modal-rank"),
  modalBooyah: $("modal-booyah"),
  modalKills: $("modal-kills"),
  modalMatches: $("modal-matches"),
  skinSelector: $("skin-selector"),
  helpModal: $("help-modal"),

  btnCreateRoom: $("btn-create-room"),
  btnOpenJoin: $("btn-open-join"),
  btnPlayTraining: $("btn-play-training"),
  btnPlayDuel: $("btn-play-duel"),
  btnPlaySolo: $("btn-play-solo"),
  sliderBotsHome: $("slider-bots-home"),
  labelBotsHome: $("label-bots-home"),

  joinModal: $("join-modal"),
  inputRoomCode: $("input-room-code"),
  btnJoinRoom: $("btn-join-room"),
  joinStatusMsg: $("join-status-msg"),

  roomModal: $("room-modal"),
  roleBadge: $("role-badge"),
  btnLeaveRoom: $("btn-leave-room"),
  roomCodeText: $("room-code-text"),
  btnCopyCode: $("btn-copy-code"),
  btnCopyLink: $("btn-copy-link"),
  roomConnStatus: $("room-conn-status"),
  rosterCount: $("roster-count"),
  rosterList: $("roster-list"),
  hostControls: $("host-controls"),
  clientWaitBox: $("client-wait-box"),
  btnModeFfa: $("btn-mode-ffa"),
  btnModeSquad: $("btn-mode-squad"),
  btnModeDuel: $("btn-mode-duel"),
  duelTargetRow: $("duel-target-row"),
  setDuelTarget: $("set-duel-target"),
  botSettingRoomWrap: $("bot-setting-room-wrap"),
  sliderBotsRoom: $("slider-bots-room"),
  labelBotsRoom: $("label-bots-room"),
  btnStartMatch: $("btn-start-match"),
  roomChatLog: $("room-chat-log"),
  inputChat: $("input-chat"),
  btnSendChat: $("btn-send-chat"),

  fullmapOverlay: $("fullmap-overlay"),
  btnCloseFullmap: $("btn-close-fullmap"),
  btnCloseFullmapBottom: $("btn-close-fullmap-bottom"),
  vendingModal: $("vending-modal"),
  btnCloseVending: $("btn-close-vending"),
  btnCloseVendingBottom: $("btn-close-vending-bottom"),
  vendingCoins: $("vending-coins"),
  vendingItemList: $("vending-item-list"),
  btnFullmapHud: $("btn-fullmap-hud"),
  minimapWrap: $("minimap-wrap"),

  hudPoi: $("hud-poi"),
  hudZoneTimer: $("hud-zone-timer"),
  hudAliveLbl: $("hud-alive-lbl"),
  hudAlive: $("hud-alive"),
  hudKills: $("hud-kills"),
  hudFfCoins: $("hud-ff-coins"),
  hudFpsPill: $("hud-fps-pill"),
  hudPingPill: $("hud-ping-pill"),
  duelScoreboard: $("duel-scoreboard"),
  dsNameA: $("ds-name-a"),
  dsScoreA: $("ds-score-a"),
  dsNameB: $("ds-name-b"),
  dsScoreB: $("ds-score-b"),
  dsRoundLbl: $("ds-round-lbl"),
  dsTargetLbl: $("ds-target-lbl"),
  duelLoadoutBar: $("duel-loadout-bar"),
  compassStrip: $("compass-strip"),
  streakBanner: $("streak-banner"),
  quickchatToast: $("quickchat-toast"),
  zoneAlert: $("zone-alert"),
  airdropAlert: $("airdrop-alert"),
  dropStatusPill: $("drop-status-pill"),
  moveStatePill: $("move-state-pill"),
  dropActionDock: $("drop-action-dock"),
  btnDropAction: $("btn-drop-action"),
  btnDiveFast: $("btn-dive-fast"),
  altitudeBox: $("altitude-box"),
  altBarFill: $("alt-bar-fill"),
  altMeters: $("alt-meters"),
  altSpeed: $("alt-speed"),
  killFeed: $("kill-feed"),
  btnCamViewHud: $("btn-cam-view-hud"),
  btnHudEditorHud: $("btn-hud-editor-hud"),
  btnMusicHud: $("btn-music-hud"),
  btnQuickchatToggle: $("btn-quickchat-toggle"),
  quickchatMenu: $("quickchat-menu"),
  btnFsHud: $("btn-fs-hud"),
  btnSettingsHud: $("btn-settings-hud"),
  btnTouchToggle: $("btn-touch-toggle"),
  btnExitMatch: $("btn-exit-match"),

  damageArc: $("damage-arc"),
  crosshair: $("crosshair"),
  hitmarker: $("hitmarker"),
  damageNumbers: $("damage-numbers"),
  pointerLockHint: $("pointer-lock-hint"),
  btnVehicleAction: $("btn-vehicle-action"),
  btnLootAction: $("btn-loot-action"),
  healBarWrap: $("heal-bar-wrap"),
  healFill: $("heal-fill"),
  spectateBar: $("spectate-bar"),
  spectateTarget: $("spectate-target"),
  btnSpectateNext: $("btn-spectate-next"),
  btnSpectateLobby: $("btn-spectate-lobby"),

  btnUseSkill: $("btn-use-skill"),
  hudSkillIcon: $("hud-skill-icon"),
  hudSkillLabel: $("hud-skill-label"),
  btnUseMedkit: $("btn-use-medkit"),
  btnUseGloo: $("btn-use-gloo"),
  btnUseGrenade: $("btn-use-grenade"),
  btnUseSmoke: $("btn-use-smoke"),
  hudMedkits: $("hud-medkits"),
  hudGloo: $("hud-gloo"),
  hudGrenades: $("hud-grenades"),
  hudSmokes: $("hud-smokes"),
  hudVestLv: $("hud-vest-lv"),
  hudArmorFill: $("hud-armor-fill"),
  hudArmorVal: $("hud-armor-val"),
  hudEpFill: $("hud-ep-fill"),
  hudEpVal: $("hud-ep-val"),
  hudHpFill: $("hud-hp-fill"),
  hudHpVal: $("hud-hp-val"),
  wslots: [$("wslot-0"), $("wslot-1"), $("wslot-2")],

  touchControls: $("touch-controls"),
  touchJoyZone: $("touch-joy-zone"),
  touchJoyBase: $("touch-joy-base"),
  touchJoyKnob: $("touch-joy-knob"),
  joySprintLock: $("joy-sprint-lock"),
  touchLookZone: $("touch-look-zone"),
  touchSprint: $("touch-sprint"),
  touchGloo: $("touch-gloo"),
  touchGlooCnt: $("touch-gloo-cnt"),
  touchMedkit: $("touch-medkit"),
  touchMedkitCnt: $("touch-medkit-cnt"),
  touchFireLeft: $("touch-fire-left"),
  touchFireRight: $("touch-fire-right"),
  touchDragShot: $("touch-drag-shot"),
  touchAds: $("touch-ads"),
  touchZoomCycle: $("touch-zoom-cycle"),
  touchJump: $("touch-jump"),
  touchCrouch: $("touch-crouch"),
  touchProne: $("touch-prone"),
  touchReload: $("touch-reload"),
  touchQuickSwap: $("touch-quick-swap"),
  touchFreelook: $("touch-freelook"),

  hudEditorBar: $("hud-editor-bar"),
  heSelectedName: $("he-selected-name"),
  hePosVal: $("he-pos-val"),
  heScale: $("he-scale"),
  heScaleVal: $("he-scale-val"),
  heOpacity: $("he-opacity"),
  heOpacityVal: $("he-opacity-val"),
  heNudgeLeft: $("he-nudge-left"),
  heNudgeUp: $("he-nudge-up"),
  heNudgeDown: $("he-nudge-down"),
  heNudgeRight: $("he-nudge-right"),
  heBtnResetOne: $("he-btn-reset-one"),
  heBtnResetAll: $("he-btn-reset-all"),
  heBtnSave: $("he-btn-save"),

  endBadge: $("end-badge"),
  endTitle: $("end-title"),
  endDuelScore: $("end-duel-score"),
  endSubtitle: $("end-subtitle"),
  endMedals: $("end-medals"),
  statRank: $("stat-rank"),
  statKills: $("stat-kills"),
  statDamage: $("stat-damage"),
  statReward: $("stat-reward"),
  btnPlayAgain: $("btn-play-again"),
  btnBackLobby: $("btn-back-lobby"),
};

// ==================== PERSISTENT STATE: SETTINGS, HUD LAYOUT, CAREER, COINS, ARMORY, MISSIONS ====================
let settings = { ...DEFAULT_SETTINGS };
try {
  const s5 = JSON.parse(localStorage.getItem("albab_settings_v5") || localStorage.getItem("albab_settings_v4") || "null");
  if (s5) settings = { ...settings, ...s5 };
} catch (_e) {}

function cloneDefaultHudLayout() {
  const out = {};
  for (const [k, v] of Object.entries(DEFAULT_HUD_LAYOUT)) out[k] = { ...v };
  return out;
}
let hudLayout = cloneDefaultHudLayout();
try {
  const hl = JSON.parse(localStorage.getItem("albab_hud_layout_v7") || "null");
  if (hl) {
    for (const k of Object.keys(DEFAULT_HUD_LAYOUT)) {
      if (hl[k]) hudLayout[k] = { ...DEFAULT_HUD_LAYOUT[k], ...hl[k] };
    }
  }
} catch (_e) {}

let hudEditActive = false;
let hudEditOpenedFromLobby = false;
let hudEditSelectedKey = "joy";
let joyTouchId = null;
let joySprintLocked = false;
let scopeActiveNow = false;

const HUD_ELEMENT_MAP = {
  joy: els.touchJoyBase,
  sprint: els.touchSprint,
  gloo: els.touchGloo,
  medkit: els.touchMedkit,
  fireRight: els.touchFireRight,
  dragShot: els.touchDragShot,
  fireLeft: els.touchFireLeft,
  ads: els.touchAds,
  zoomCycle: els.touchZoomCycle,
  jump: els.touchJump,
  crouch: els.touchCrouch,
  prone: els.touchProne,
  reload: els.touchReload,
  quickSwap: els.touchQuickSwap,
  freelook: els.touchFreelook,
};
for (const [k, el] of Object.entries(HUD_ELEMENT_MAP)) {
  if (el && DEFAULT_HUD_LAYOUT[k]) el.dataset.hudLabel = DEFAULT_HUD_LAYOUT[k].label;
}

let selectedSkin = parseInt(localStorage.getItem("albab_skin") || "0", 10) || 0;
let career = { booyah: 0, kills: 0, matches: 0, xp: 0, coins: 250, claimed: [], ownedSkins: ["default"], equippedWeaponSkin: "default" };
try { const c = JSON.parse(localStorage.getItem("albab_career_v4") || "null"); if (c) career = { ...career, ...c }; } catch (_e) {}

let roomPlayers = [], roomMode = "ffa", duelTargetWins = 5, rosterHeartbeat = null, lastModeType = "solo";
let touchEnabled = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
let hitmarkerTimer = null, zoneAlertTimer = null, airdropTimer = null, streakTimer = null, qcTimer = null;

els.inputName.value = localStorage.getItem("albab_name") || ("ALBAB_" + Math.floor(10 + Math.random() * 89));
if (window.innerWidth < 820) els.heroDetailCard.classList.add("hidden");

// Helper: bind instant tactile button handler for BOTH touchstart and click (zero double-trigger, yields to HUD Editor!)
function bindTactileTap(el, fn) {
  let lastTap = 0;
  const run = (e) => {
    if (hudEditActive && el.classList.contains("hud-draggable")) return;
    e.preventDefault();
    e.stopPropagation();
    const now = performance.now();
    if (now - lastTap < 220) return;
    lastTap = now;
    fn(e);
  };
  el.addEventListener("touchstart", run, { passive: false });
  el.addEventListener("click", run);
}

// ==================== FULLSCREEN MANAGER ====================
function isFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
async function toggleFullscreen(forceEnter = false) {
  try {
    if (!isFullscreen()) {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      if (settings.lockLandscape && screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {});
    } else if (!forceEnter) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  } catch (_e) {}
  syncFullscreenUI();
}
function syncFullscreenUI() {
  const fs = isFullscreen();
  els.btnFsLobby.textContent = fs ? "🗗" : "⛶";
  els.btnFsHud.textContent = fs ? "🗗" : "⛶";
  els.btnFsOpening.textContent = fs ? "🗗 KELUAR" : "⛶ FULLSCREEN";
  els.setBtnFullscreen.textContent = fs ? "🗗 KELUAR FULLSCREEN" : "⛶ AKTIFKAN";
}
document.addEventListener("fullscreenchange", syncFullscreenUI);
document.addEventListener("webkitfullscreenchange", syncFullscreenUI);
els.btnFsOpening.addEventListener("click", () => toggleFullscreen(false));
els.btnFsLobby.addEventListener("click", () => toggleFullscreen(false));
bindTactileTap(els.btnFsHud, () => toggleFullscreen(false));
els.setBtnFullscreen.addEventListener("click", () => toggleFullscreen(false));

// ==================== PRO SETTINGS & CUSTOM HUD LAYOUT ====================
function applyHudLayout() {
  const globalScale = (settings.touchScale || 100) / 100;
  const globalAlpha = (settings.touchOpacity || 88) / 100;
  for (const [k, el] of Object.entries(HUD_ELEMENT_MAP)) {
    if (!el || !hudLayout[k]) continue;
    const cfg = hudLayout[k];
    el.style.left = `${cfg.x}%`;
    el.style.top = `${cfg.y}%`;
    if (k === "joy") {
      const jScale = ((settings.joystickScale || 100) / 100) * (cfg.scale / 100);
      const jAlpha = ((settings.joystickOpacity || 90) / 100) * (cfg.opacity / 100);
      el.style.transform = `translate(-50%, -50%) scale(${jScale.toFixed(3)})`;
      el.style.opacity = String(Math.max(0.2, Math.min(1, jAlpha)));
      el.classList.toggle("floating-idle", settings.joystickMode === "floating" && !hudEditActive && joyTouchId === null);
    } else {
      const sc = globalScale * (cfg.scale / 100);
      const op = globalAlpha * (cfg.opacity / 100);
      el.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(3)})`;
      el.style.opacity = String(Math.max(0.2, Math.min(1, op)));
    }
  }
}

function saveHudLayout() {
  localStorage.setItem("albab_hud_layout_v7", JSON.stringify(hudLayout));
  applyHudLayout();
}

function updateCamViewButtonLabel() {
  const cv = CAMERA_VIEWS.find((c) => c.id === settings.cameraView) || CAMERA_VIEWS[0];
  els.btnCamViewHud.textContent = `👁️ ${cv.short}`;
}

function requestGyroPermissionIfNeeded() {
  if (settings.gyroscope === "off") return;
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    DeviceOrientationEvent.requestPermission().catch(() => {});
  }
}

function saveAndApplySettings() {
  localStorage.setItem("albab_settings_v5", JSON.stringify(settings));
  game.applySettings(settings);
  sound.setVolumes(settings.volMaster, settings.volSfx, settings.volBgm, settings.footstepsAudio);
  document.documentElement.style.setProperty("--touch-scale", String(settings.touchScale / 100));
  document.documentElement.style.setProperty("--touch-alpha", String(settings.touchOpacity / 100));
  document.documentElement.style.setProperty("--ch-color", settings.crosshairColor);
  els.crosshair.classList.remove("style-dot", "style-circle", "style-pro");
  if (settings.crosshairStyle === "dot") els.crosshair.classList.add("style-dot");
  else if (settings.crosshairStyle === "circle") els.crosshair.classList.add("style-circle");
  else if (settings.crosshairStyle === "pro") els.crosshair.classList.add("style-pro");
  els.hudFpsPill.classList.toggle("hidden", !settings.showFps);
  updateCamViewButtonLabel();
  applyHudLayout();
  syncSettingsControlsUI();
}

function syncSettingsControlsUI() {
  els.setAutoFs.checked = !!settings.autoFullscreen;
  els.setShowFps.checked = !!settings.showFps;
  els.setFov.value = settings.fov; els.valFov.textContent = `${settings.fov}°`;
  els.setGyroSens.value = settings.gyroSens; els.valGyroSens.textContent = `${settings.gyroSens}%`;
  els.setDragSens.value = settings.dragShotSens; els.valDragSens.textContent = `${settings.dragShotSens}%`;
  els.setSensGen.value = settings.sensGeneral; els.valSensGen.textContent = `${settings.sensGeneral}%`;
  els.setSensAds.value = settings.sensAds; els.valSensAds.textContent = `${settings.sensAds}%`;
  els.setSensSniper.value = settings.sensSniper; els.valSensSniper.textContent = `${settings.sensSniper}%`;
  els.setInvertY.checked = !!settings.invertY;
  const jx = Math.round(hudLayout.joy?.x ?? 11);
  const jy = Math.round(hudLayout.joy?.y ?? 78);
  els.setJoyX.value = Math.max(5, Math.min(45, jx)); els.valJoyX.textContent = `${jx}%`;
  els.setJoyY.value = Math.max(40, Math.min(92, jy)); els.valJoyY.textContent = `${jy}%`;
  els.setJoyScale.value = settings.joystickScale; els.valJoyScale.textContent = `${settings.joystickScale}%`;
  els.setJoyOpacity.value = settings.joystickOpacity; els.valJoyOpacity.textContent = `${settings.joystickOpacity}%`;
  els.setJoyDeadzone.value = settings.joystickDeadzone; els.valJoyDeadzone.textContent = `${settings.joystickDeadzone}%`;
  els.setAutoLoot.checked = !!settings.autoLoot;
  els.setAutoSprint.checked = !!settings.autoSprint;
  els.setHaptics.checked = !!settings.haptics;
  els.setTouchScale.value = settings.touchScale; els.valTouchScale.textContent = `${settings.touchScale}%`;
  els.setTouchOpacity.value = settings.touchOpacity; els.valTouchOpacity.textContent = `${settings.touchOpacity}%`;
  els.setVolMaster.value = settings.volMaster; els.valVolMaster.textContent = `${settings.volMaster}%`;
  els.setVolSfx.value = settings.volSfx; els.valVolSfx.textContent = `${settings.volSfx}%`;
  els.setVolBgm.value = settings.volBgm; els.valVolBgm.textContent = `${settings.volBgm}%`;
  els.setFootsteps.checked = !!settings.footstepsAudio;

  const markSeg = (c, v) => c.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.val === String(v)));
  markSeg(els.setQuality, settings.quality);
  markSeg(els.setFps, settings.fpsLimit);
  markSeg(els.setCamView, settings.cameraView);
  markSeg(els.setHeroSkin, selectedSkin);
  markSeg(els.setAimAssist, settings.aimAssist);
  markSeg(els.setGyro, settings.gyroscope);
  markSeg(els.setJoyMode, settings.joystickMode);
  markSeg(els.setLeftFire, settings.leftFireMode);
  markSeg(els.setChStyle, settings.crosshairStyle);
  markSeg(els.setChColor, settings.crosshairColor);
}

els.settingsTabs.addEventListener("click", (e) => {
  const tab = e.target.closest(".stab"); if (!tab) return;
  sound.playUiTap();
  els.settingsTabs.querySelectorAll(".stab").forEach((b) => b.classList.toggle("active", b === tab));
  document.querySelectorAll(".settings-pane").forEach((p) => p.classList.toggle("hidden", p.id !== tab.dataset.tab));
});
function bindSeg(c, k, isInt = false, onAfter = null) {
  c.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    sound.ensureContext(); sound.playUiTap();
    settings[k] = isInt ? parseInt(b.dataset.val, 10) : b.dataset.val;
    if (onAfter) onAfter();
    saveAndApplySettings();
  });
}
bindSeg(els.setQuality, "quality"); bindSeg(els.setFps, "fpsLimit", true);
bindSeg(els.setCamView, "cameraView", false, () => {
  const cv = CAMERA_VIEWS.find((c) => c.id === settings.cameraView);
  if (cv) {
    uiCallbacks.flashStreak(game.mode === "match" ? `👁️ TAMPILAN: ${cv.label.toUpperCase()}` : `👁️ KAMERA: ${cv.short} (Aktif di Arena)`);
  }
});
bindSeg(els.setAimAssist, "aimAssist");
bindSeg(els.setGyro, "gyroscope", false, requestGyroPermissionIfNeeded);
bindSeg(els.setJoyMode, "joystickMode");
bindSeg(els.setLeftFire, "leftFireMode");
bindSeg(els.setChStyle, "crosshairStyle"); bindSeg(els.setChColor, "crosshairColor");

function selectHeroSkin(skinId) {
  sound.ensureContext(); sound.playPickup();
  selectedSkin = ((skinId % SKINS.length) + SKINS.length) % SKINS.length;
  localStorage.setItem("albab_skin", String(selectedSkin));
  renderHeroSelection();
  game.setLocalProfile(els.inputName.value, selectedSkin);
  syncSettingsControlsUI();
  const hero = SKINS[selectedSkin];
  if (hero && game.mode === "match") uiCallbacks.flashStreak(`🦸 KARAKTER: ${hero.name}!`);
}
els.setHeroSkin.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  selectHeroSkin(parseInt(b.dataset.val, 10));
});

// Direct Manual Joystick X/Y Position Sliders inside Settings -> Kontrol
els.setJoyX.addEventListener("input", () => {
  const v = parseInt(els.setJoyX.value, 10);
  hudLayout.joy.x = v; els.valJoyX.textContent = `${v}%`;
  saveHudLayout();
});
els.setJoyY.addEventListener("input", () => {
  const v = parseInt(els.setJoyY.value, 10);
  hudLayout.joy.y = v; els.valJoyY.textContent = `${v}%`;
  saveHudLayout();
});
els.setAutoFs.addEventListener("change", () => { settings.autoFullscreen = els.setAutoFs.checked; saveAndApplySettings(); });
els.setShowFps.addEventListener("change", () => { settings.showFps = els.setShowFps.checked; saveAndApplySettings(); });
els.setInvertY.addEventListener("change", () => { settings.invertY = els.setInvertY.checked; saveAndApplySettings(); });
els.setAutoLoot.addEventListener("change", () => { settings.autoLoot = els.setAutoLoot.checked; saveAndApplySettings(); });
els.setAutoSprint.addEventListener("change", () => { settings.autoSprint = els.setAutoSprint.checked; saveAndApplySettings(); });
els.setHaptics.addEventListener("change", () => { settings.haptics = els.setHaptics.checked; saveAndApplySettings(); });
els.setFootsteps.addEventListener("change", () => { settings.footstepsAudio = els.setFootsteps.checked; saveAndApplySettings(); });
[
  [els.setFov, "fov"], [els.setGyroSens, "gyroSens"], [els.setDragSens, "dragShotSens"],
  [els.setSensGen, "sensGeneral"], [els.setSensAds, "sensAds"], [els.setSensSniper, "sensSniper"],
  [els.setJoyScale, "joystickScale"], [els.setJoyOpacity, "joystickOpacity"], [els.setJoyDeadzone, "joystickDeadzone"],
  [els.setTouchScale, "touchScale"], [els.setTouchOpacity, "touchOpacity"],
  [els.setVolMaster, "volMaster"], [els.setVolSfx, "volSfx"], [els.setVolBgm, "volBgm"],
].forEach(([el, k]) => el.addEventListener("input", () => { settings[k] = parseInt(el.value, 10); saveAndApplySettings(); }));
els.btnResetSettings.addEventListener("click", () => { settings = { ...DEFAULT_SETTINGS }; hudLayout = cloneDefaultHudLayout(); saveHudLayout(); saveAndApplySettings(); });
els.btnSettingsLobby.addEventListener("click", () => els.settingsModal.classList.remove("hidden"));
bindTactileTap(els.btnSettingsHud, () => { if (document.pointerLockElement) document.exitPointerLock(); els.settingsModal.classList.remove("hidden"); });

// ==================== INTERACTIVE CUSTOM HUD EDITOR (POINTER-CAPTURE DRAG + NUDGE + JOYSTICK X/Y!) ====================
function refreshHudEditorReadout() {
  const cfg = hudLayout[hudEditSelectedKey] || DEFAULT_HUD_LAYOUT.joy;
  els.heSelectedName.textContent = `Terpilih: ${cfg.label}`;
  els.hePosVal.textContent = `X:${Math.round(cfg.x)}% Y:${Math.round(cfg.y)}%`;
  els.heScale.value = cfg.scale; els.heScaleVal.textContent = `${cfg.scale}%`;
  els.heOpacity.value = cfg.opacity; els.heOpacityVal.textContent = `${cfg.opacity}%`;
}

function selectHudEditElement(key) {
  hudEditSelectedKey = key;
  for (const [k, el] of Object.entries(HUD_ELEMENT_MAP)) {
    if (el) el.classList.toggle("he-selected", k === key);
  }
  refreshHudEditorReadout();
}

function openHudEditor() {
  if (document.pointerLockElement) document.exitPointerLock();
  els.settingsModal.classList.add("hidden");
  hudEditOpenedFromLobby = game.mode === "lobby";
  hudEditActive = true;
  if (hudEditOpenedFromLobby) {
    els.lobbyOverlay.classList.add("hidden");
    els.hud.classList.remove("hidden");
  }
  els.hud.classList.add("hud-editing");
  els.touchControls.classList.remove("hidden");
  els.touchControls.classList.add("hud-edit-mode");
  els.touchFireLeft.classList.remove("hidden");
  els.hudEditorBar.classList.remove("hidden");
  applyHudLayout();
  selectHudEditElement(hudEditSelectedKey || "joy");
  sound.playUiTap();
}

function closeHudEditor() {
  hudEditActive = false;
  els.hud.classList.remove("hud-editing");
  els.touchControls.classList.remove("hud-edit-mode");
  els.hudEditorBar.classList.add("hidden");
  for (const el of Object.values(HUD_ELEMENT_MAP)) if (el) el.classList.remove("he-selected");
  saveHudLayout();
  syncSettingsControlsUI();
  if (hudEditOpenedFromLobby) {
    els.hud.classList.add("hidden");
    els.touchControls.classList.add("hidden");
    els.lobbyOverlay.classList.remove("hidden");
  } else {
    updateTouchVisibility();
  }
  sound.playBooyah();
}

bindTactileTap(els.btnOpenHudEditor, openHudEditor);
bindTactileTap(els.btnHudEditorHud, openHudEditor);
bindTactileTap(els.heBtnSave, closeHudEditor);
els.heScale.addEventListener("input", () => {
  const v = parseInt(els.heScale.value, 10);
  hudLayout[hudEditSelectedKey].scale = v;
  els.heScaleVal.textContent = `${v}%`;
  applyHudLayout();
});
els.heOpacity.addEventListener("input", () => {
  const v = parseInt(els.heOpacity.value, 10);
  hudLayout[hudEditSelectedKey].opacity = v;
  els.heOpacityVal.textContent = `${v}%`;
  applyHudLayout();
});
function nudgeHudElement(dx, dy) {
  const cfg = hudLayout[hudEditSelectedKey];
  if (!cfg) return;
  cfg.x = +Math.max(4, Math.min(96, cfg.x + dx)).toFixed(1);
  cfg.y = +Math.max(15, Math.min(94, cfg.y + dy)).toFixed(1);
  saveHudLayout();
  refreshHudEditorReadout();
  sound.playUiTap();
}
bindTactileTap(els.heNudgeLeft, () => nudgeHudElement(-2, 0));
bindTactileTap(els.heNudgeRight, () => nudgeHudElement(2, 0));
bindTactileTap(els.heNudgeUp, () => nudgeHudElement(0, -2));
bindTactileTap(els.heNudgeDown, () => nudgeHudElement(0, 2));

bindTactileTap(els.heBtnResetOne, () => {
  hudLayout[hudEditSelectedKey] = { ...DEFAULT_HUD_LAYOUT[hudEditSelectedKey] };
  selectHudEditElement(hudEditSelectedKey);
  saveHudLayout();
  sound.playUiTap();
});
bindTactileTap(els.heBtnResetAll, () => {
  hudLayout = cloneDefaultHudLayout();
  selectHudEditElement(hudEditSelectedKey);
  saveHudLayout();
  sound.playUiTap();
});

// Bulletproof Unified Pointer-Capture Dragging for Touch & Mouse (with Smooth Grab Offset!)
let hudDragState = null;
for (const [k, el] of Object.entries(HUD_ELEMENT_MAP)) {
  if (!el) continue;
  el.addEventListener("pointerdown", (e) => {
    if (!hudEditActive) return;
    e.preventDefault();
    e.stopPropagation();
    selectHudEditElement(k);
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    hudDragState = { key: k, pointerId: e.pointerId, offX: cx - e.clientX, offY: cy - e.clientY };
    if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (_err) {} }
  });
  el.addEventListener("pointermove", (e) => {
    if (!hudEditActive || !hudDragState || hudDragState.key !== k || hudDragState.pointerId !== e.pointerId) return;
    e.preventDefault();
    const nx = e.clientX + hudDragState.offX;
    const ny = e.clientY + hudDragState.offY;
    const xPct = Math.max(4, Math.min(96, (nx / window.innerWidth) * 100));
    const yPct = Math.max(15, Math.min(94, (ny / window.innerHeight) * 100));
    hudLayout[k].x = +xPct.toFixed(1);
    hudLayout[k].y = +yPct.toFixed(1);
    applyHudLayout();
    refreshHudEditorReadout();
  });
  const endPointerDrag = (e) => {
    if (!hudDragState || hudDragState.key !== k || hudDragState.pointerId !== e.pointerId) return;
    hudDragState = null;
    saveHudLayout();
    syncSettingsControlsUI();
  };
  el.addEventListener("pointerup", endPointerDrag);
  el.addEventListener("pointercancel", endPointerDrag);
}

// Quick Camera View Cycle Button (TPP -> BAHU -> FPP -> CROSSHAIR ONLY)
function cycleCameraView() {
  const idx = CAMERA_VIEWS.findIndex((c) => c.id === settings.cameraView);
  const next = CAMERA_VIEWS[(idx + 1) % CAMERA_VIEWS.length];
  settings.cameraView = next.id;
  saveAndApplySettings();
  sound.playUiTap();
  uiCallbacks.flashStreak(`👁️ TAMPILAN: ${next.label.toUpperCase()}`);
}
bindTactileTap(els.btnCamViewHud, cycleCameraView);

// ==================== CAREER, MISSIONS & ARMORY ====================
function saveCareer() {
  localStorage.setItem("albab_career_v4", JSON.stringify(career));
  refreshProfileUI();
  renderMissions();
  renderArmory();
}

function refreshProfileUI() {
  const name = els.inputName.value.trim() || "ALBAB_Player";
  const rank = getRankFromCareer(career);
  const { level, pct } = getLevelFromXp(career.xp);
  els.lobbyPlayerName.textContent = name;
  els.lobbyAvatarLetter.textContent = name.charAt(0).toUpperCase();
  els.lobbyLevelTag.textContent = `Lv.${level}`;
  els.lobbyRankBadge.textContent = rank;
  els.lobbyCoins.textContent = career.coins;
  els.lobbyBooyahCount.textContent = `🏆 ${career.booyah}`;
  els.modalLevel.textContent = level;
  els.modalXpPct.textContent = `${pct}%`;
  els.modalXpFill.style.width = `${pct}%`;
  els.modalRank.textContent = rank;
  els.modalBooyah.textContent = career.booyah;
  els.modalKills.textContent = career.kills;
  els.modalMatches.textContent = career.matches;
  els.missionsCoins.textContent = career.coins;
  els.missionsLevel.textContent = `Lv.${level}`;
  els.armoryCoins.textContent = career.coins;
}

function renderMissions() {
  els.missionsList.innerHTML = "";
  let claimable = false;
  for (const m of DAILY_MISSIONS) {
    const cur = Math.min(m.target, career[m.stat] || 0);
    const done = cur >= m.target;
    const claimed = career.claimed.includes(m.id);
    if (done && !claimed) claimable = true;

    const row = document.createElement("div");
    row.className = "mission-item";
    row.innerHTML = `
      <div class="mission-info">
        <strong>${m.title} (${cur}/${m.target})</strong>
        <small>${m.desc} • +${m.rewardCoins} 🪙 +${m.rewardXp} XP</small>
        <div class="m-prog-track"><div class="m-prog-fill" style="width:${(cur / m.target) * 100}%"></div></div>
      </div>
      <button class="mini-btn ${claimed ? "" : done ? "gold" : ""}" ${!done || claimed ? "disabled" : ""}>
        ${claimed ? "✓ KLAIM" : done ? "KLAIM!" : "PROSES"}
      </button>
    `;
    const btn = row.querySelector("button");
    if (done && !claimed) {
      btn.addEventListener("click", () => {
        career.claimed.push(m.id);
        career.coins += m.rewardCoins;
        career.xp += m.rewardXp;
        sound.playBooyah();
        saveCareer();
      });
    }
    els.missionsList.appendChild(row);
  }
  els.missionDot.classList.toggle("hidden", !claimable);
}

function renderArmory() {
  els.armorySkinList.innerHTML = "";
  for (const sk of WEAPON_SKINS) {
    const owned = career.ownedSkins.includes(sk.id);
    const eq = career.equippedWeaponSkin === sk.id;
    const row = document.createElement("div");
    row.className = "armory-item" + (eq ? " equipped" : "");
    row.innerHTML = `
      <div class="armory-swatch" style="background:${sk.swatch}"></div>
      <div class="mission-info">
        <strong>${sk.name}</strong>
        <small>${owned ? "Sudah Dimiliki" : `Harga: ${sk.cost} 🪙`}</small>
      </div>
      <button class="mini-btn ${eq ? "accent" : owned ? "gold" : ""}">
        ${eq ? "✓ DIPAKAI" : owned ? "PAKAI" : `BELI ${sk.cost}🪙`}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (owned) {
        career.equippedWeaponSkin = sk.id;
        game.setWeaponSkin(sk.id);
        sound.playReload();
        saveCareer();
      } else if (career.coins >= sk.cost) {
        career.coins -= sk.cost;
        career.ownedSkins.push(sk.id);
        career.equippedWeaponSkin = sk.id;
        game.setWeaponSkin(sk.id);
        sound.playBooyah();
        saveCareer();
      } else {
        sound.playUiTap();
      }
    });
    els.armorySkinList.appendChild(row);
  }
}

els.btnOpenMissions.addEventListener("click", () => { renderMissions(); els.missionsModal.classList.remove("hidden"); });
els.btnOpenArmory.addEventListener("click", () => { renderArmory(); els.armoryModal.classList.remove("hidden"); });

// ==================== OPENING SEQUENCE ====================
function initOpeningSequence() {
  for (let i = 0; i < 28; i++) {
    const e = document.createElement("div");
    e.className = "ember";
    e.style.left = `${Math.random() * 100}%`;
    e.style.animationDuration = `${2.4 + Math.random() * 3.8}s`;
    e.style.animationDelay = `${Math.random() * 3}s`;
    e.style.width = e.style.height = `${3 + Math.random() * 4}px`;
    els.openingEmbers.appendChild(e);
  }
  const stages = [
    { pct: 26, text: "Memuat Pulau ALBAB 3D & Vegetasi..." },
    { pct: 55, text: "Memuat 12 Senjata & 6 Karakter Realistis..." },
    { pct: 82, text: "Menyiapkan Training Ground & Armory..." },
    { pct: 100, text: "ALBAB FIRE ZONE Siap Dimainkan!" },
  ];
  let idx = 0;
  els.openingTip.textContent = OPENING_TIPS[Math.floor(Math.random() * OPENING_TIPS.length)];

  const stepTimer = setInterval(() => {
    if (idx < stages.length) {
      const st = stages[idx++];
      els.openingBar.style.width = `${st.pct}%`;
      els.openingPercent.textContent = `${st.pct}%`;
      els.openingStatusText.textContent = st.text;
      if (idx === 2) els.btnSkipOpening.classList.remove("hidden");
    } else {
      clearInterval(stepTimer);
      els.openingLoader.classList.add("hidden");
      els.btnEnterArena.classList.remove("hidden");
      els.btnSkipOpening.classList.add("hidden");
    }
  }, 360);

  function enterLobby() {
    clearInterval(stepTimer);
    sound.ensureContext();
    sound.playOpeningTheme();
    sound.startLobbyBgm();
    els.openingScreen.classList.add("fade-out");
    els.lobbyOverlay.classList.remove("hidden");
    setTimeout(() => els.openingScreen.classList.add("hidden"), 580);

    const invite = new URLSearchParams(window.location.search).get("room");
    if (invite) {
      els.inputRoomCode.value = invite.toUpperCase().slice(0, 8);
      els.joinStatusMsg.textContent = `Undangan Room ${els.inputRoomCode.value} terdeteksi! Klik MASUK KE ROOM.`;
      els.joinStatusMsg.classList.remove("hidden");
      els.joinModal.classList.remove("hidden");
    }
  }
  els.btnEnterArena.addEventListener("click", enterLobby);
  els.btnSkipOpening.addEventListener("click", enterLobby);
}

// ==================== QUICK-CHAT MENU ====================
QUICK_CHATS.forEach((txt) => {
  const b = document.createElement("button");
  b.className = "qc-opt";
  b.textContent = txt;
  bindTactileTap(b, () => {
    game.sendQuickChat(txt);
    els.quickchatMenu.classList.add("hidden");
  });
  els.quickchatMenu.appendChild(b);
});
bindTactileTap(els.btnQuickchatToggle, () => els.quickchatMenu.classList.toggle("hidden"));

// ==================== COMPASS & HUD CALLBACKS ====================
const COMPASS_LABELS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
function formatCompass(deg) {
  const idx = Math.round(deg / 45) % 8;
  return `${COMPASS_LABELS[(idx + 7) % 8]}  •  ${Math.round(deg)}° ${COMPASS_LABELS[idx]}  •  ${COMPASS_LABELS[(idx + 1) % 8]}`;
}

const net = new NetworkManager();

const uiCallbacks = {
  onMatchStarted(aliveCount, hero, isTraining = false, duel = null) {
    sound.startBattleBgm();
    if (settings.autoFullscreen) toggleFullscreen(true);
    els.lobbyOverlay.classList.add("hidden");
    els.roomModal.classList.add("hidden");
    els.joinModal.classList.add("hidden");
    els.endOverlay.classList.add("hidden");
    els.spectateBar.classList.add("hidden");
    els.fullmapOverlay.classList.add("hidden");
    els.vendingModal.classList.add("hidden");
    els.quickchatMenu.classList.add("hidden");
    els.hud.classList.remove("hidden");
    els.killFeed.innerHTML = "";
    els.hudAliveLbl.textContent = isTraining ? "TARGET" : duel ? "DUEL" : "HIDUP";
    els.hudAlive.textContent = aliveCount;
    els.hudKills.textContent = "0";
    els.duelScoreboard.classList.toggle("hidden", !duel);
    els.duelLoadoutBar.classList.toggle("hidden", !duel);
    if (duel) uiCallbacks.updateDuelScoreboard(duel, net.playerId);
    if (hero) els.hudSkillIcon.textContent = hero.skill.icon;
    updateTouchVisibility();
    if (!touchEnabled) els.pointerLockHint.classList.remove("hidden");
  },

  updateDuelScoreboard(duel, localId) {
    if (!duel || !duel.active) {
      els.duelScoreboard.classList.add("hidden");
      els.duelLoadoutBar.classList.add("hidden");
      return;
    }
    els.duelScoreboard.classList.remove("hidden");
    els.duelLoadoutBar.classList.toggle("hidden", duel.phase !== "countdown");
    const isA = duel.pA.id === localId;
    const leftP = isA ? duel.pA : duel.pB;
    const rightP = isA ? duel.pB : duel.pA;
    els.dsNameA.textContent = leftP.name;
    els.dsScoreA.textContent = String(duel.scores[leftP.id] || 0);
    els.dsNameB.textContent = rightP.name;
    els.dsScoreB.textContent = String(duel.scores[rightP.id] || 0);
    els.dsRoundLbl.textContent = duel.phase === "countdown"
      ? `RONDE ${duel.round} • ${Math.max(1, Math.ceil(duel.timer))}d`
      : `RONDE ${duel.round}`;
    els.dsTargetLbl.textContent = `TARGET ${duel.targetWins}`;
    els.duelLoadoutBar.querySelectorAll(".dl-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.ld === duel.loadoutId);
    });
  },

  updateHud(d) {
    els.hudAlive.textContent = d.alive;
    els.hudKills.textContent = d.kills;
    els.hudFfCoins.textContent = d.isTraining ? "∞" : d.matchCoins;
    els.hudPoi.textContent = d.poiName;
    els.compassStrip.textContent = formatCompass(d.compassDeg);
    els.hudFpsPill.textContent = `${d.fps} FPS`;

    if (d.isOnline) {
      els.hudPingPill.classList.remove("hidden");
      if (net.isHost) {
        els.hudPingPill.textContent = "📶 HOST";
        els.hudPingPill.classList.remove("warn", "bad");
      } else {
        const ms = d.pingMs || 0;
        els.hudPingPill.textContent = ms > 0 ? `📶 ${ms}ms` : "📶 ...";
        els.hudPingPill.classList.toggle("warn", ms >= 85 && ms < 165);
        els.hudPingPill.classList.toggle("bad", ms >= 165);
      }
    } else {
      els.hudPingPill.classList.add("hidden");
    }
    if (d.isDuel && d.duel) uiCallbacks.updateDuelScoreboard(d.duel, net.playerId);

    const mins = Math.floor(d.zoneTimer / 60), secs = String(d.zoneTimer % 60).padStart(2, "0");
    els.hudZoneTimer.textContent = d.isTraining ? "LATIHAN" : `${d.zoneShrinking ? "SUSUT" : "Z" + d.zonePhase} • ${mins}:${secs}`;

    els.hudHpVal.textContent = d.hp;
    els.hudHpFill.style.width = `${Math.max(0, Math.min(100, (d.hp / (d.maxHp || 200)) * 100))}%`;
    els.hudEpVal.textContent = d.ep || 0;
    els.hudEpFill.style.width = `${Math.max(0, Math.min(100, ((d.ep || 0) / (d.maxEp || 200)) * 100))}%`;
    els.hudArmorVal.textContent = d.armor;
    els.hudArmorFill.style.width = `${Math.max(0, Math.min(100, d.armor))}%`;
    els.hudVestLv.textContent = `Lv.${d.vestLv}`;

    els.hudMedkits.textContent = d.isTraining ? "∞" : d.inventory.medkits;
    els.hudGloo.textContent = d.isTraining ? "∞" : d.inventory.glooCount;
    els.touchMedkitCnt.textContent = d.isTraining ? "∞" : d.inventory.medkits;
    els.touchGlooCnt.textContent = d.isTraining ? "∞" : d.inventory.glooCount;
    els.hudGrenades.textContent = d.isTraining ? "∞" : d.inventory.grenades;
    els.hudSmokes.textContent = d.isTraining ? "∞" : d.inventory.smokes;

    if (d.skillState) {
      els.btnUseSkill.classList.toggle("active", d.skillState.active);
      els.btnUseSkill.classList.toggle("ready", !d.skillState.active && d.skillState.cooldown <= 0);
      els.btnUseSkill.classList.toggle("cooldown", !d.skillState.active && d.skillState.cooldown > 0);
      if (d.skillState.active) els.hudSkillLabel.textContent = `${Math.ceil(d.skillState.timer)}d`;
      else if (d.skillState.cooldown > 0) els.hudSkillLabel.textContent = `${Math.ceil(d.skillState.cooldown)}s`;
      else els.hudSkillLabel.textContent = "SIAP";
      els.skillVignette.style.opacity = d.skillState.active ? "0.7" : "0";
    }

    if (touchEnabled) {
      const showLeft = settings.leftFireMode === "always" || (settings.leftFireMode === "ads" && d.ads);
      els.touchFireLeft.classList.toggle("hidden", !showLeft);
    }

    for (let i = 0; i < 3; i++) {
      const s = d.inventory.slots[i];
      const el = els.wslots[i];
      el.classList.toggle("active", d.inventory.activeSlot === i);
      const catEl = el.querySelector(".ws-cat"), nameEl = el.querySelector(".ws-name"), ammoEl = el.querySelector(".ws-ammo");
      if (s) {
        const w = WEAPONS[s.id];
        catEl.textContent = w.category; nameEl.textContent = w.name;
        ammoEl.textContent = w.isMelee ? "MELEE" : (d.reloadState.active && d.inventory.activeSlot === i) ? "RELOAD..." : `${s.ammo}/${w.infiniteReserve || d.isTraining ? "∞" : s.reserve}`;
      } else { catEl.textContent = i === 0 ? "UTAMA" : "KEDUA"; nameEl.textContent = "KOSONG"; ammoEl.textContent = "--"; }
    }

    // FIXED DEDICATED TACTILE DROP & PARACHUTE DOCK
    if (d.state === "in_plane") {
      els.dropStatusPill.textContent = "✈️ PESAWAT ALBAB-01 • Pilih lokasi mendarat";
      els.dropStatusPill.classList.remove("hidden");
      els.dropActionDock.classList.remove("hidden");
      els.btnDropAction.classList.remove("hidden");
      els.btnDropAction.textContent = "🪂 TERJUN DARI PESAWAT!";
      els.btnDiveFast.classList.add("hidden");
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else if (d.state === "skydiving") {
      els.dropStatusPill.textContent = "💨 TERJUN BEBAS • Ketuk tombol untuk buka parasut";
      els.dropStatusPill.classList.remove("hidden");
      els.dropActionDock.classList.remove("hidden");
      els.btnDropAction.classList.remove("hidden");
      els.btnDropAction.textContent = "🪂 BUKA PARASUT SEKARANG!";
      els.btnDiveFast.classList.remove("hidden");
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else if (d.state === "parachuting") {
      els.dropStatusPill.textContent = "✓ PARASUT ALBAB TERBUKA • Arahkan pendaratan";
      els.dropStatusPill.classList.remove("hidden");
      els.dropActionDock.classList.add("hidden");
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else {
      els.dropStatusPill.classList.add("hidden");
      els.dropActionDock.classList.add("hidden");
      els.altitudeBox.classList.add("hidden");
      els.crosshair.classList.toggle("hidden", d.state === "dead" || d.state === "driving");
    }

    if (d.state === "in_plane" || d.state === "skydiving" || d.state === "parachuting") {
      els.altMeters.textContent = `${d.agl}m`;
      els.altSpeed.textContent = `${d.vSpeedKmh} km/j`;
      els.altBarFill.style.height = `${Math.max(0, Math.min(100, (d.agl / 140) * 100))}%`;
    }

    if (d.healState.active) {
      els.healBarWrap.classList.remove("hidden");
      els.healFill.style.width = `${Math.max(0, Math.min(100, ((d.healState.duration - d.healState.timer) / d.healState.duration) * 100))}%`;
    } else els.healBarWrap.classList.add("hidden");

    const chSize = d.ads ? 18 : Math.round(28 + d.spreadBloom * 500);
    els.crosshair.style.width = `${chSize}px`; els.crosshair.style.height = `${chSize}px`;
    if (scopeActiveNow) els.crosshair.classList.add("hidden");
    els.damageVignette.style.opacity = String(Math.min(1, d.damageFlash));
    els.zoneVignette.style.opacity = d.outsideZone ? "0.85" : "0";
    if (d.damageArc && d.damageArc.timer > 0) {
      els.damageArc.classList.remove("hidden");
      els.damageArc.style.transform = `rotate(${d.damageArc.angleDeg}deg)`;
      els.damageArc.style.opacity = String(Math.min(1, d.damageArc.timer * 1.4));
    } else els.damageArc.classList.add("hidden");

    // Live Zoom Button Label, Sprint/Prone active glow & Tactical Move-State Pill
    const scLabel = (SCOPE_LEVELS[d.zoomLevel] || SCOPE_LEVELS["2x"]).label;
    els.touchZoomCycle.textContent = scLabel;
    els.touchSprint.classList.toggle("active", !!d.autoRun);
    els.touchProne.classList.toggle("active", !!d.prone);
    if (d.uavTimer > 0) {
      els.moveStatePill.textContent = `📡 UAV RADAR AKTIF (${d.uavTimer}s)`;
      els.moveStatePill.classList.remove("hidden");
    } else if (d.sliding) {
      els.moveStatePill.textContent = "⚡ TACTICAL SLIDE";
      els.moveStatePill.classList.remove("hidden");
    } else if (d.prone) {
      els.moveStatePill.textContent = "🛌 TIARAP (RECOIL -40%)";
      els.moveStatePill.classList.remove("hidden");
    } else if (d.freeLookActive) {
      els.moveStatePill.textContent = "👁️ 360° FREE-LOOK";
      els.moveStatePill.classList.remove("hidden");
    } else if (d.autoRun && d.state === "playing") {
      els.moveStatePill.textContent = "🔒 AUTO-SPRINT LOCK";
      els.moveStatePill.classList.remove("hidden");
    } else if (d.sprinting && d.state === "playing") {
      els.moveStatePill.textContent = "🏃 SPRINT";
      els.moveStatePill.classList.remove("hidden");
    } else {
      els.moveStatePill.classList.add("hidden");
    }
  },

  openVendingShop(coins, isTraining = false) {
    if (document.pointerLockElement) document.exitPointerLock();
    els.vendingCoins.textContent = isTraining ? "∞ (GRATIS)" : String(coins);
    els.vendingItemList.innerHTML = "";
    for (const item of VENDING_ITEMS) {
      const canBuy = isTraining || coins >= item.cost;
      const row = document.createElement("div");
      row.className = "mission-item";
      row.innerHTML = `
        <div class="mission-info">
          <strong>${item.icon} ${item.name}</strong>
          <small>${item.desc}</small>
        </div>
        <button class="mini-btn ${canBuy ? "gold" : ""}" ${canBuy ? "" : "disabled"}>
          ${isTraining ? "AMBIL" : `🪙 ${item.cost}`}
        </button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        if (game.buyVendingItem(item.id)) {
          uiCallbacks.openVendingShop(game.matchCoins, game.isTrainingMode);
        }
      });
      els.vendingItemList.appendChild(row);
    }
    els.vendingModal.classList.remove("hidden");
    sound.playUiTap();
  },

  setScopeState(info) {
    const active = !!(info && info.active);
    scopeActiveNow = active;
    els.scopeOverlay.classList.toggle("hidden", !active);
    els.teleZoomBar.classList.toggle("hidden", !active || hudEditActive);
    if (!active) return;

    const cfg = info.scopeCfg || SCOPE_LEVELS["2x"];
    els.scopeOverlay.classList.remove("scope-reddot", "scope-2x", "scope-4x", "scope-8x");
    els.scopeOverlay.classList.add(`scope-${cfg.overlay}`);
    els.scopeMagBadge.textContent = `ALBAB ${cfg.name}`;
    els.scopeRangeBadge.textContent = info.enemyLock ? `🎯 MUSUH ${info.rangeMeters}m` : `📍 ${info.rangeMeters}m`;
    els.scopeRangeBadge.classList.toggle("enemy-lock", !!info.enemyLock);
    els.scopeBreathBadge.classList.toggle("hidden", !info.holdBreath);
    els.btnHoldBreath.classList.toggle("holding", !!info.holdBreath);
    els.teleZoomBar.querySelectorAll("[data-zoom]").forEach((b) => {
      b.classList.toggle("active", b.dataset.zoom === info.zoomId);
    });
  },
  setVehiclePrompt(show, isDriving) {
    els.btnVehicleAction.classList.toggle("hidden", !show);
    els.btnVehicleAction.textContent = isDriving ? "🚗 [F] KELUAR BUGGY" : "🚗 [F] NAIK BUGGY";
  },
  setLootPrompt(item) {
    if (!item) { els.btnLootAction.classList.add("hidden"); return; }
    let lbl = "Item";
    if (item.type === "launchpad") lbl = "🚀 [E] LONTAR MELINTASI PULAU!";
    else if (item.type === "vending") lbl = `🏪 [E] BUKA ARSENAL ${item.name || "ALBAB"}`;
    else if (item.type === "mushroom") lbl = `🍄 [E] Makan Jamur Lv.${item.lv} (+${item.epGain} EP)`;
    else if (item.type === "ffcoin") lbl = `🪙 Ambil +${item.amount || 100} Koin Perang`;
    else if (item.type === "airdrop") lbl = "📦 BUKA AIRDROP ALBAB!";
    else if (item.type === "deathbox") lbl = "🧰 LOOT PETI MUSUH (+150🪙)";
    else if (item.type === "weapon") lbl = `🔫 Ambil ${WEAPONS[item.weaponId]?.name || item.weaponId}`;
    else if (item.type === "medkit") lbl = "➕ Ambil Medkit";
    else if (item.type === "vest") lbl = `🛡️ Vest Lv.${item.level}`;
    else if (item.type === "gloo") lbl = "🧊 Gloo Wall x2";
    else if (item.type === "grenade") lbl = "💣 Granat x2";
    else if (item.type === "smoke") lbl = "💨 Smoke x2";
    els.btnLootAction.textContent = lbl;
    els.btnLootAction.classList.remove("hidden");
  },
  showHitmarker(isHead) {
    els.hitmarker.classList.remove("hidden"); els.hitmarker.classList.toggle("headshot", !!isHead);
    clearTimeout(hitmarkerTimer); hitmarkerTimer = setTimeout(() => els.hitmarker.classList.add("hidden"), 130);
  },
  spawnDamageNumber(x, y, dmg, isHead) {
    const el = document.createElement("div");
    el.className = "dmg-pop" + (isHead ? " hs" : "");
    el.textContent = isHead ? `${dmg}!` : `${dmg}`;
    el.style.left = `${x + (Math.random() - 0.5) * 18}px`; el.style.top = `${y - 10}px`;
    els.damageNumbers.appendChild(el); setTimeout(() => el.remove(), 660);
  },
  pushKillFeed(killer, victim, wep, isHead) {
    const row = document.createElement("div"); row.className = "kf-item";
    const wepLabel = wep === "ZONE" ? "☠ ZONA" : `[${wep}]`;
    row.innerHTML = `<span>${escapeHtml(killer)}</span><span class="kf-wep">${wepLabel}</span><span>${escapeHtml(victim)}</span>${isHead ? '<span class="kf-hs">🎯HS</span>' : ""}`;
    els.killFeed.prepend(row); while (els.killFeed.children.length > 4) els.killFeed.lastChild.remove();
    setTimeout(() => row.remove(), 7500);
  },
  showQuickChat(name, text) {
    els.quickchatToast.textContent = `${name}: ${text}`;
    els.quickchatToast.classList.remove("hidden");
    clearTimeout(qcTimer); qcTimer = setTimeout(() => els.quickchatToast.classList.add("hidden"), 3400);
  },
  flashStreak(text) {
    els.streakBanner.textContent = text; els.streakBanner.classList.remove("hidden");
    clearTimeout(streakTimer); streakTimer = setTimeout(() => els.streakBanner.classList.add("hidden"), 2600);
  },
  flashZoneAlert(text) {
    els.zoneAlert.textContent = text; els.zoneAlert.classList.remove("hidden");
    clearTimeout(zoneAlertTimer); zoneAlertTimer = setTimeout(() => els.zoneAlert.classList.add("hidden"), 4200);
  },
  flashAirdropAlert(text) {
    els.airdropAlert.textContent = text; els.airdropAlert.classList.remove("hidden");
    clearTimeout(airdropTimer); airdropTimer = setTimeout(() => els.airdropAlert.classList.add("hidden"), 4800);
  },
  showSpectate(name) { els.spectateTarget.textContent = name; els.spectateBar.classList.remove("hidden"); },
  showMatchEnd({ isWin, rank, kills, headshots, damage, timeSec, winnerName, duelSummary = null }) {
    const earnedCoins = (isWin ? 150 : 40) + kills * 25;
    const earnedXp = (isWin ? 180 : 60) + kills * 30;
    career.matches++; career.kills += kills; career.coins += earnedCoins; career.xp += earnedXp;
    if (isWin) career.booyah++;
    saveCareer();

    els.spectateBar.classList.add("hidden"); els.scopeOverlay.classList.add("hidden");
    els.teleZoomBar.classList.add("hidden"); els.moveStatePill.classList.add("hidden");
    els.duelScoreboard.classList.add("hidden"); els.duelLoadoutBar.classList.add("hidden");
    els.fullmapOverlay.classList.add("hidden"); els.vendingModal.classList.add("hidden"); els.skillVignette.style.opacity = "0";
    els.endOverlay.classList.remove("hidden");

    if (duelSummary) {
      els.endTitle.textContent = isWin ? "JUARA DUEL 1v1!" : "KALAH DUEL 1v1";
      els.endBadge.textContent = isWin ? "🥊 PEMENANG CLASH 1v1 ALBAB" : "🥊 DUEL 1v1 SELESAI";
      els.endDuelScore.textContent = `${duelSummary.pA}  ${duelSummary.scoreA}  —  ${duelSummary.scoreB}  ${duelSummary.pB}`;
      els.endDuelScore.classList.remove("hidden");
      els.endSubtitle.textContent = isWin ? "Kamu mendominasi duel satu lawan satu!" : `Pemenang Duel: ${winnerName}`;
    } else {
      els.endDuelScore.classList.add("hidden");
      els.endTitle.textContent = isWin ? "ALBAB BOOYAH!" : "TERELIMINASI";
      els.endBadge.textContent = isWin ? "🏆 JUARA ALBAB FIRE ZONE" : `PERINGKAT #${rank}`;
      els.endSubtitle.textContent = isWin ? "Luar biasa! Kamu menguasai Pulau ALBAB!" : winnerName ? `Pemenang: ${winnerName}` : "Terus berlatih di Training Ground!";
    }
    els.endTitle.classList.toggle("lost", !isWin);

    // MVP Medal Badges
    const medals = [];
    if (isWin) medals.push(duelSummary ? "🥊 DUEL CHAMPION" : "🏆 ALBAB MVP");
    if (headshots >= 2) medals.push("🎯 SHARPSHOOTER");
    if (kills >= 4) medals.push("🔥 BERSERKER");
    if (timeSec >= 120) medals.push("🛡️ SURVIVOR");
    els.endMedals.innerHTML = medals.map((m) => `<span class="medal-pill">${m}</span>`).join("");

    els.statRank.textContent = duelSummary ? (isWin ? "WIN" : "LOSE") : `#${rank}`;
    els.statKills.textContent = kills;
    els.statDamage.textContent = damage;
    els.statReward.textContent = `+${earnedCoins} 🪙`;
    els.btnPlayAgain.classList.toggle("hidden", lastModeType === "online" && !net.isHost);
  },
};

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const game = new BattleRoyaleGame(els.canvas, els.minimap, els.fullmapCanvas, net, uiCallbacks);
game.setLocalProfile(els.inputName.value, selectedSkin);
game.setWeaponSkin(career.equippedWeaponSkin || "default");
saveAndApplySettings();
refreshProfileUI();
renderMissions();
renderArmory();
initOpeningSequence();

// ==================== LOBBY 360° ROTATION & HERO LOADOUT ====================
let lobbyDragX = null;
els.canvas.addEventListener("pointerdown", (e) => { if (game.mode === "lobby") lobbyDragX = e.clientX; });
window.addEventListener("pointermove", (e) => { if (game.mode === "lobby" && lobbyDragX !== null) { game.rotateLobbyHero(e.clientX - lobbyDragX); lobbyDragX = e.clientX; } });
window.addEventListener("pointerup", () => { lobbyDragX = null; });

function renderHeroSelection() {
  const hero = SKINS[selectedSkin % SKINS.length] || SKINS[0];
  els.heroSkinTitle.textContent = hero.name;
  els.heroRoleSub.textContent = `${hero.role} — Geser 360°`;
  els.hdcRole.textContent = hero.role; els.hdcName.textContent = hero.name; els.hdcLore.textContent = hero.lore;
  els.hdcSkillIcon.textContent = hero.skill.icon; els.hdcSkillName.textContent = hero.skill.name;
  els.hdcSkillCd.textContent = `Skill Aktif [V] • CD ${hero.skill.cooldown} dtk`;
  els.hdcSkillDesc.textContent = hero.skill.desc; els.hdcPassiveText.textContent = hero.passive;
  els.hsHp.style.width = `${hero.stats.hp}%`; els.hsSpd.style.width = `${hero.stats.speed}%`;
  els.hsArm.style.width = `${hero.stats.armor}%`; els.hsPwr.style.width = `${hero.stats.power}%`;
  els.skinSelector.querySelectorAll(".skin-pill").forEach((b) => b.classList.toggle("active", parseInt(b.dataset.skin, 10) === selectedSkin));
}
renderHeroSelection();

els.skinSelector.querySelectorAll(".skin-pill").forEach((btn) => {
  bindTactileTap(btn, () => selectHeroSkin(parseInt(btn.dataset.skin, 10)));
});
els.lobbyWeaponPicker.addEventListener("click", (e) => {
  const btn = e.target.closest(".wchip"); if (!btn) return;
  sound.ensureContext(); sound.playReload();
  els.lobbyWeaponPicker.querySelectorAll(".wchip").forEach((b) => b.classList.toggle("active", b === btn));
  game.setLobbyWeapon(btn.dataset.wep);
});
els.btnEmoteSalute.addEventListener("click", () => { sound.ensureContext(); game.triggerLobbyEmote("salute"); });
els.btnEmoteJump.addEventListener("click", () => { sound.ensureContext(); game.triggerLobbyEmote("jump"); });
els.btnToggleHeroCard.addEventListener("click", () => els.heroDetailCard.classList.toggle("hidden"));
els.btnCloseHeroCard.addEventListener("click", () => els.heroDetailCard.classList.add("hidden"));
els.btnOpenProfile.addEventListener("click", () => { refreshProfileUI(); els.profileModal.classList.remove("hidden"); });
els.btnOpenJoin.addEventListener("click", () => els.joinModal.classList.remove("hidden"));
els.btnControlsHelp.addEventListener("click", () => els.helpModal.classList.remove("hidden"));
document.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => $(btn.dataset.close)?.classList.add("hidden")));

els.inputName.addEventListener("input", () => {
  const val = els.inputName.value.trim() || "ALBAB_Player";
  localStorage.setItem("albab_name", val); game.setLocalProfile(val, selectedSkin); refreshProfileUI();
});
els.sliderBotsHome.addEventListener("input", () => { els.labelBotsHome.textContent = els.sliderBotsHome.value; });
els.sliderBotsRoom.addEventListener("input", () => { els.labelBotsRoom.textContent = els.sliderBotsRoom.value; });

// ==================== MULTIPLAYER ROOM ====================
function appendChat(name, text) {
  const div = document.createElement("div"); div.className = "chat-msg";
  div.innerHTML = `<strong>${escapeHtml(name)}:</strong>${escapeHtml(text)}`;
  els.roomChatLog.appendChild(div); els.roomChatLog.scrollTop = els.roomChatLog.scrollHeight;
}
function renderRoster() {
  els.rosterCount.textContent = String(roomPlayers.length); els.rosterList.innerHTML = "";
  for (const p of roomPlayers) {
    const sk = SKINS[p.skin % SKINS.length] || SKINS[0];
    const hex = "#" + sk.primary.toString(16).padStart(6, "0");
    const item = document.createElement("div"); item.className = "roster-item";
    item.innerHTML = `<div><span class="roster-dot" style="background:${hex}"></span>${escapeHtml(p.name)} ${p.id === net.playerId ? "(Kamu)" : ""}</div><span style="font-size:10.5px;color:${p.isHost ? "#ffb800" : "#88f7a8"}">${p.isHost ? "HOST" : "SIAP"}</span>`;
    els.rosterList.appendChild(item);
  }
}
function broadcastRoster() { if (net.isHost && net.connected) net.broadcast({ t: "roster", players: roomPlayers, mode: roomMode, targetWins: duelTargetWins }); }
net.onStatus = (status, text) => { els.roomConnStatus.textContent = text; els.roomConnStatus.classList.toggle("warn", status !== "connected"); };
net.onMessage = (msg) => {
  if (msg.t === "join" && net.isHost) {
    if (game.mode === "match") return;
    if (!roomPlayers.some((p) => p.id === msg.id) && roomPlayers.length < 16) {
      roomPlayers.push({ id: msg.id, name: msg.name || "Pemain", skin: msg.skin || 0, isHost: false });
      renderRoster(); appendChat("SISTEM", `${msg.name || "Pemain"} bergabung ke Room ALBAB!`);
    }
    broadcastRoster(); return;
  }
  if (msg.t === "leave" && net.isHost) { roomPlayers = roomPlayers.filter((p) => p.id !== msg.id); renderRoster(); broadcastRoster(); return; }
  if (msg.t === "roster" && !net.isHost) {
    roomPlayers = msg.players || []; roomMode = msg.mode || "ffa"; duelTargetWins = msg.targetWins || 5;
    if (roomPlayers.some((p) => p.id === net.playerId)) {
      net.stopJoinRetry();
      const mLbl = roomMode === "duel" ? `🥊 DUEL 1v1 (Target ${duelTargetWins} Poin)` : roomMode === "squad" ? "🛡️ SQUAD 1 TIM" : "⚔️ SOLO BR";
      els.roomConnStatus.textContent = `Terhubung • Mode: ${mLbl}`;
      els.roomConnStatus.classList.remove("warn");
    }
    renderRoster(); return;
  }
  if (msg.t === "chat") { appendChat(msg.name, msg.text); if (net.isHost) net.broadcast(msg); return; }
  if (msg.t === "start" && !net.isHost) { lastModeType = "online"; game.startMatch(msg.config, false); return; }
  game.handleNetworkMessage(msg);
};

function enterRoomModal(code, isHost) {
  els.joinModal.classList.add("hidden"); els.roomModal.classList.remove("hidden");
  els.roomCodeText.textContent = code; els.roleBadge.textContent = isHost ? "HOST" : "PEMAIN";
  els.hostControls.classList.toggle("hidden", !isHost); els.btnStartMatch.classList.toggle("hidden", !isHost);
  els.clientWaitBox.classList.toggle("hidden", isHost); els.roomChatLog.innerHTML = "";
  appendChat("ALBAB", `Room ${code} siap! Bagikan Link WA untuk mabar.`);
  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost };
  roomPlayers = [me]; renderRoster(); net.connect(code, isHost, me);
  clearInterval(rosterHeartbeat);
  if (isHost) rosterHeartbeat = setInterval(() => { if (game.mode === "lobby") broadcastRoster(); }, 2000);
}
function leaveRoom() { clearInterval(rosterHeartbeat); net.disconnect(); roomPlayers = []; els.roomModal.classList.add("hidden"); }

els.btnCreateRoom.addEventListener("click", () => { sound.ensureContext(); enterRoomModal(generateRoomCode(), true); });
els.btnJoinRoom.addEventListener("click", () => {
  sound.ensureContext();
  const code = els.inputRoomCode.value.trim().toUpperCase();
  if (code.length < 3) { els.joinStatusMsg.textContent = "Masukkan kode room valid (cth: ALB7K)."; els.joinStatusMsg.classList.remove("hidden"); return; }
  enterRoomModal(code, false);
});
els.btnLeaveRoom.addEventListener("click", leaveRoom);
function setRoomModeUI(mode) {
  roomMode = mode;
  els.btnModeFfa.classList.toggle("active", mode === "ffa");
  els.btnModeSquad.classList.toggle("active", mode === "squad");
  els.btnModeDuel.classList.toggle("active", mode === "duel");
  els.duelTargetRow.classList.toggle("hidden", mode !== "duel");
  els.botSettingRoomWrap.classList.toggle("hidden", mode === "duel");
  broadcastRoster();
}
els.btnModeFfa.addEventListener("click", () => setRoomModeUI("ffa"));
els.btnModeSquad.addEventListener("click", () => setRoomModeUI("squad"));
els.btnModeDuel.addEventListener("click", () => setRoomModeUI("duel"));
els.setDuelTarget.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  duelTargetWins = parseInt(b.dataset.val, 10) || 5;
  els.setDuelTarget.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
  broadcastRoster();
});

els.duelLoadoutBar.querySelectorAll(".dl-btn").forEach((b) => {
  bindTactileTap(b, () => game.selectDuelLoadout(b.dataset.ld));
});
function sendChatMsg() {
  const txt = els.inputChat.value.trim(); if (!txt) return;
  els.inputChat.value = ""; appendChat(game.localName, txt);
  const msg = { t: "chat", name: game.localName, text: txt };
  if (net.isHost) net.broadcast(msg); else net.sendToHost(msg);
}
els.btnSendChat.addEventListener("click", sendChatMsg);
els.inputChat.addEventListener("keydown", (e) => { if (e.key === "Enter") sendChatMsg(); });
els.btnCopyCode.addEventListener("click", () => { navigator.clipboard?.writeText(net.roomCode || "").catch(() => {}); els.btnCopyCode.textContent = "✓ Tersalin!"; setTimeout(() => (els.btnCopyCode.textContent = "📋 Salin Kode"), 1500); });
els.btnCopyLink.addEventListener("click", () => { const url = `${location.origin}${location.pathname}?room=${encodeURIComponent(net.roomCode || "")}`; navigator.clipboard?.writeText(url).catch(() => {}); els.btnCopyLink.textContent = "✓ Link WA Tersalin!"; setTimeout(() => (els.btnCopyLink.textContent = "🔗 Salin Link WA"), 1800); });

function startHostOnlineMatch() {
  lastModeType = "online";
  if (roomMode === "duel") {
    const config = game.buildDuelConfig(roomPlayers, duelTargetWins, "sg_ar");
    net.broadcast({ t: "start", config });
    game.startDuelMatch(config, false);
    return;
  }
  const botCount = parseInt(els.sliderBotsRoom.value, 10) || 0;
  const isSquad = roomMode === "squad";
  const safeBots = isSquad ? Math.max(4, botCount) : (roomPlayers.length + botCount < 2 ? 1 : botCount);
  const config = game.buildMatchConfig(roomPlayers, safeBots, isSquad);
  net.broadcast({ t: "start", config });
  game.startMatch(config, false);
}
els.btnStartMatch.addEventListener("click", () => { sound.ensureContext(); startHostOnlineMatch(); });

function startSoloOfflineMatch() {
  const botCount = parseInt(els.sliderBotsHome.value, 10) || 15;
  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost: true };
  lastModeType = "solo";
  game.startMatch(game.buildMatchConfig([me], botCount, false), true);
}
function startSoloDuelMatch() {
  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost: true };
  lastModeType = "duel_solo";
  game.startDuelMatch(game.buildDuelConfig([me], duelTargetWins, "sg_ar"), true);
}
els.btnPlaySolo.addEventListener("click", () => { sound.ensureContext(); startSoloOfflineMatch(); });
els.btnPlayDuel.addEventListener("click", () => { sound.ensureContext(); startSoloDuelMatch(); });
els.btnPlayTraining.addEventListener("click", () => { sound.ensureContext(); lastModeType = "solo"; game.startTrainingGround(); });
els.btnPlayAgain.addEventListener("click", () => {
  sound.ensureContext();
  if (lastModeType === "duel_solo") startSoloDuelMatch();
  else if (lastModeType === "solo") startSoloOfflineMatch();
  else if (net.isHost) startHostOnlineMatch();
});

function goBackToLobby() {
  if (hudEditActive) closeHudEditor();
  scopeActiveNow = false;
  els.hud.classList.add("hidden"); els.endOverlay.classList.add("hidden");
  els.spectateBar.classList.add("hidden"); els.scopeOverlay.classList.add("hidden");
  els.teleZoomBar.classList.add("hidden"); els.moveStatePill.classList.add("hidden");
  els.duelScoreboard.classList.add("hidden"); els.duelLoadoutBar.classList.add("hidden"); els.hudPingPill.classList.add("hidden");
  els.fullmapOverlay.classList.add("hidden"); els.vendingModal.classList.add("hidden"); els.skillVignette.style.opacity = "0";
  els.lobbyOverlay.classList.remove("hidden");
  game.returnToLobby(); sound.startLobbyBgm();
}
els.btnBackLobby.addEventListener("click", goBackToLobby);
bindTactileTap(els.btnExitMatch, goBackToLobby);
bindTactileTap(els.btnSpectateLobby, goBackToLobby);
bindTactileTap(els.btnSpectateNext, () => game.cycleSpectate());

// ==================== FIXED FULLSCREEN MAP OPEN / CLOSE (TOP, BOTTOM, BACKDROP & KEY!) ====================
function closeFullMap() {
  game.fullMapOpen = false;
  els.fullmapOverlay.classList.add("hidden");
  sound.playUiTap();
}
function toggleFullMap() {
  if (game.mode !== "match") return;
  game.fullMapOpen = !game.fullMapOpen;
  els.fullmapOverlay.classList.toggle("hidden", !game.fullMapOpen);
  if (game.fullMapOpen && document.pointerLockElement) document.exitPointerLock();
  sound.playUiTap();
}
bindTactileTap(els.minimapWrap, toggleFullMap);
bindTactileTap(els.btnFullmapHud, toggleFullMap);
bindTactileTap(els.btnCloseFullmap, closeFullMap);
bindTactileTap(els.btnCloseFullmapBottom, closeFullMap);
els.fullmapOverlay.addEventListener("click", (e) => { if (e.target === els.fullmapOverlay) closeFullMap(); });

function closeVendingModal() { els.vendingModal.classList.add("hidden"); sound.playUiTap(); }
bindTactileTap(els.btnCloseVending, closeVendingModal);
bindTactileTap(els.btnCloseVendingBottom, closeVendingModal);
els.vendingModal.addEventListener("click", (e) => { if (e.target === els.vendingModal) closeVendingModal(); });

function toggleWarMusic() {
  sound.ensureContext();
  const muted = sound.toggleMusic();
  els.btnMusicLobby.textContent = muted ? "🔇" : "🎵";
  els.btnMusicHud.textContent = muted ? "🔇" : "🎵";
  els.btnMusicLobby.style.opacity = muted ? "0.55" : "1";
  els.btnMusicHud.style.opacity = muted ? "0.55" : "1";
  if (!muted && game.mode === "lobby") sound.startLobbyBgm();
  if (!muted && game.mode === "match") sound.startBattleBgm();
}
els.btnMusicLobby.addEventListener("click", toggleWarMusic);
bindTactileTap(els.btnMusicHud, toggleWarMusic);

// Auto-unlock Epic War Lobby Music on first screen touch/click!
function unlockAudioOnce() {
  sound.ensureContext();
  if (game.mode === "lobby") sound.startLobbyBgm();
  window.removeEventListener("pointerdown", unlockAudioOnce);
  window.removeEventListener("touchstart", unlockAudioOnce);
}
window.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
window.addEventListener("touchstart", unlockAudioOnce, { passive: true });

els.btnSoundLobby.addEventListener("click", () => { const m = sound.toggleMute(); els.btnSoundLobby.textContent = m ? "🔇" : "🔊"; });

// ==================== SENSITIVITY & PC CONTROLS ====================
function getLookSensitivity(isTouch) {
  let pct = settings.sensGeneral;
  let scopeMult = 1.0;
  if (game.input.ads) {
    const sc = game.getActiveScopeConfig();
    pct = (sc.id === "4x" || sc.id === "8x") ? settings.sensSniper : settings.sensAds;
    scopeMult = sc.sensMult;
  }
  return (isTouch ? 0.0052 : 0.0024) * (pct / 100) * scopeMult;
}

document.addEventListener("keydown", (e) => {
  if (game.mode !== "match" || hudEditActive) return;
  if (e.code === "Escape") {
    if (game.fullMapOpen) { closeFullMap(); return; }
    if (!els.vendingModal.classList.contains("hidden")) { closeVendingModal(); return; }
  }
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;
  game.keys[e.code] = true;
  if (e.code === "Space") {
    const p = game.getLocalPlayer();
    if (p && (p.state === "in_plane" || p.state === "skydiving")) { e.preventDefault(); game.triggerDropAction(); }
  }
  if (e.code === "Tab") { e.preventDefault(); game.cycleZoomLevel(1); }
  if (e.code === "KeyB") cycleCameraView();
  if (e.code === "KeyZ") game.toggleProne();
  if (e.code === "KeyU" || e.code === "Backquote") game.quickSwapWeapon();
  if (e.code === "Equal") game.toggleAutoRun();
  if (e.code === "AltLeft" || e.code === "AltRight") { e.preventDefault(); game.setFreeLook(true); }
  if ((e.code === "ShiftLeft" || e.code === "ShiftRight") && game.input.ads) game.setHoldBreath(true);
  if (e.code === "KeyF") {
    const p = game.getLocalPlayer();
    if (p && (p.state === "in_plane" || p.state === "skydiving")) game.triggerDropAction();
    else game.toggleVehicle();
  }
  if (e.code === "KeyV") game.activateHeroSkill();
  if (e.code === "KeyR") game.startReload();
  if (e.code === "KeyH") game.startHeal();
  if (e.code === "KeyG") game.deployGlooWall();
  if (e.code === "KeyQ") game.throwGrenade();
  if (e.code === "KeyX") game.throwSmoke();
  if (e.code === "KeyE") game.tryPickupNearby(true);
  if (e.code === "KeyM") toggleFullMap();
  if (e.code === "KeyC") game.triggerCrouchOrSlide();
  if (e.code === "Digit1") game.switchWeaponSlot(0);
  if (e.code === "Digit2") game.switchWeaponSlot(1);
  if (e.code === "Digit3") game.switchWeaponSlot(2);
});
document.addEventListener("keyup", (e) => {
  game.keys[e.code] = false;
  if (e.code === "AltLeft" || e.code === "AltRight") game.setFreeLook(false);
  if (e.code === "ShiftLeft" || e.code === "ShiftRight") game.setHoldBreath(false);
});
document.addEventListener("wheel", (e) => {
  if (game.mode !== "match" || !game.input.ads || hudEditActive) return;
  game.cycleZoomLevel(e.deltaY > 0 ? -1 : 1);
}, { passive: true });

els.canvas.addEventListener("click", () => {
  if (game.mode !== "match" || touchEnabled || game.matchEnded || game.fullMapOpen || hudEditActive || !els.settingsModal.classList.contains("hidden")) return;
  sound.ensureContext();
  if (document.pointerLockElement !== els.canvas && els.canvas.requestPointerLock) els.canvas.requestPointerLock();
});
document.addEventListener("pointerlockchange", () => {
  game.pointerLocked = document.pointerLockElement === els.canvas;
  if (game.mode === "match" && !touchEnabled) els.pointerLockHint.classList.toggle("hidden", game.pointerLocked);
});
document.addEventListener("mousemove", (e) => {
  if (game.mode !== "match" || !game.pointerLocked || hudEditActive) return;
  const sens = getLookSensitivity(false), ySign = settings.invertY ? -1 : 1;
  if (game.freeLookActive) {
    game.addFreeLookDelta(e.movementX * sens, e.movementY * sens * ySign);
  } else {
    game.camYaw -= e.movementX * sens;
    game.camPitch = Math.max(-0.95, Math.min(1.15, game.camPitch + e.movementY * sens * ySign));
  }
});
document.addEventListener("mousedown", (e) => { if (game.mode !== "match" || !game.pointerLocked) return; if (e.button === 0) game.input.fire = true; if (e.button === 2) game.input.ads = true; });
document.addEventListener("mouseup", (e) => { if (e.button === 0) game.input.fire = false; if (e.button === 2) game.input.ads = false; });
document.addEventListener("contextmenu", (e) => { if (game.mode === "match") e.preventDefault(); });

// ==================== FIXED TACTILE PARACHUTE, DIVE & HUD ACTION BUTTONS ====================
bindTactileTap(els.btnDropAction, () => { sound.ensureContext(); game.triggerDropAction(); });
const startDive = (e) => { e.preventDefault(); e.stopPropagation(); game.input.diveFast = true; els.btnDiveFast.classList.add("diving"); sound.playUiTap(); };
const stopDive = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } game.input.diveFast = false; els.btnDiveFast.classList.remove("diving"); };
els.btnDiveFast.addEventListener("touchstart", startDive, { passive: false });
els.btnDiveFast.addEventListener("touchend", stopDive, { passive: false });
els.btnDiveFast.addEventListener("touchcancel", stopDive);
els.btnDiveFast.addEventListener("mousedown", startDive);
els.btnDiveFast.addEventListener("mouseup", stopDive);
els.btnDiveFast.addEventListener("mouseleave", stopDive);

bindTactileTap(els.btnVehicleAction, () => game.toggleVehicle());
bindTactileTap(els.btnLootAction, () => game.tryPickupNearby(true));
bindTactileTap(els.btnUseSkill, () => game.activateHeroSkill());
bindTactileTap(els.btnUseMedkit, () => game.startHeal());
bindTactileTap(els.btnUseGloo, () => game.deployGlooWall());
bindTactileTap(els.btnUseGrenade, () => game.throwGrenade());
bindTactileTap(els.btnUseSmoke, () => game.throwSmoke());
els.wslots.forEach((slotEl, idx) => bindTactileTap(slotEl, () => game.switchWeaponSlot(idx)));

// ==================== TELE ZOOM BAR & HOLD BREATH ====================
els.teleZoomBar.querySelectorAll("[data-zoom]").forEach((btn) => {
  bindTactileTap(btn, () => game.setZoomLevel(btn.dataset.zoom));
});
const startBreath = (e) => { e.preventDefault(); e.stopPropagation(); game.setHoldBreath(true); };
const stopBreath = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } game.setHoldBreath(false); };
els.btnHoldBreath.addEventListener("touchstart", startBreath, { passive: false });
els.btnHoldBreath.addEventListener("touchend", stopBreath, { passive: false });
els.btnHoldBreath.addEventListener("touchcancel", stopBreath);
els.btnHoldBreath.addEventListener("mousedown", startBreath);
els.btnHoldBreath.addEventListener("mouseup", stopBreath);
els.btnHoldBreath.addEventListener("mouseleave", stopBreath);

// ==================== MOBILE TOUCH CONTROLS (FIXED + FLOATING JOYSTICK + FREE-LOOK + GYRO) ====================
function updateTouchVisibility() {
  if (hudEditActive) return;
  els.touchControls.classList.toggle("hidden", !touchEnabled || game.mode !== "match");
  if (touchEnabled) { els.pointerLockHint.classList.add("hidden"); applyHudLayout(); }
}
bindTactileTap(els.btnTouchToggle, () => { touchEnabled = !touchEnabled; updateTouchVisibility(); });

let joyCenter = { x: 0, y: 0 };
function getJoyRadius() {
  const jScale = ((settings.joystickScale || 100) / 100) * ((hudLayout.joy?.scale || 100) / 100);
  return Math.max(28, 42 * jScale);
}
function startJoyTouch(e) {
  if (hudEditActive || joyTouchId !== null) return;
  const t = e.changedTouches[0];
  if (settings.joystickMode === "fixed") {
    const rect = els.touchJoyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    if (e.currentTarget === els.touchJoyZone && Math.hypot(t.clientX - cx, t.clientY - cy) > 130) return;
    e.preventDefault();
    joyTouchId = t.identifier;
    joyCenter = { x: cx, y: cy };
  } else {
    e.preventDefault();
    joyTouchId = t.identifier;
    els.touchJoyBase.style.left = `${t.clientX}px`;
    els.touchJoyBase.style.top = `${t.clientY}px`;
    els.touchJoyBase.classList.remove("floating-idle");
    joyCenter = { x: t.clientX, y: t.clientY };
  }
  updateJoy(t.clientX, t.clientY);
}
els.touchJoyZone.addEventListener("touchstart", startJoyTouch, { passive: false });
els.touchJoyBase.addEventListener("touchstart", startJoyTouch, { passive: false });

function moveJoyTouch(e) {
  if (hudEditActive || joyTouchId === null) return;
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) { e.preventDefault(); updateJoy(t.clientX, t.clientY); }
  }
}
window.addEventListener("touchmove", moveJoyTouch, { passive: false });

function resetJoy(e) {
  if (joyTouchId === null) return;
  for (const t of e.changedTouches) if (t.identifier === joyTouchId) {
    joyTouchId = null; game.input.moveX = 0; game.input.moveZ = 0; game.input.sprint = false;
    if (joySprintLocked) { game.input.autoRun = true; joySprintLocked = false; }
    els.touchJoyKnob.style.transform = "translate(0px, 0px)";
    els.joySprintLock.classList.add("hidden");
    if (settings.joystickMode !== "fixed") applyHudLayout();
  }
}
window.addEventListener("touchend", resetJoy);
window.addEventListener("touchcancel", resetJoy);

function updateJoy(cx, cy) {
  const joyMax = getJoyRadius();
  let dx = cx - joyCenter.x, dy = cy - joyCenter.y;
  const dist = Math.hypot(dx, dy);

  // SEMI-DRAG Joystick Mode: base gently follows thumb when pulled past outer rim!
  if (settings.joystickMode === "semidrag" && dist > joyMax) {
    const excess = dist - joyMax;
    const nx = joyCenter.x + (dx / dist) * excess * 0.72;
    const ny = joyCenter.y + (dy / dist) * excess * 0.72;
    joyCenter.x = Math.max(40, Math.min(window.innerWidth * 0.45, nx));
    joyCenter.y = Math.max(100, Math.min(window.innerHeight - 40, ny));
    els.touchJoyBase.style.left = `${joyCenter.x}px`;
    els.touchJoyBase.style.top = `${joyCenter.y}px`;
    dx = cx - joyCenter.x; dy = cy - joyCenter.y;
  }

  const clampedDist = Math.hypot(dx, dy);
  if (clampedDist > joyMax) { dx = (dx / clampedDist) * joyMax; dy = (dy / clampedDist) * joyMax; }
  const jScale = ((settings.joystickScale || 100) / 100) * ((hudLayout.joy?.scale || 100) / 100);
  els.touchJoyKnob.style.transform = `translate(${dx / Math.max(0.5, jScale)}px, ${dy / Math.max(0.5, jScale)}px)`;

  const normDist = Math.min(1, clampedDist / joyMax);
  const deadzone = (settings.joystickDeadzone || 12) / 100;
  if (normDist < deadzone) {
    game.input.moveX = 0; game.input.moveZ = 0; game.input.sprint = false;
    joySprintLocked = false;
    els.joySprintLock.classList.add("hidden");
    return;
  }
  const scaled = Math.min(1, (normDist - deadzone) / Math.max(0.1, 1 - deadzone));
  const ang = Math.atan2(dy, dx);
  game.input.moveX = Math.cos(ang) * scaled;
  game.input.moveZ = Math.sin(ang) * scaled;
  if (dy > 10) game.input.autoRun = false;

  const sprinting = !!(settings.autoSprint && normDist > 0.82 && dy < -joyMax * 0.35);
  game.input.sprint = sprinting;
  joySprintLocked = !!(settings.autoSprint && clampedDist > joyMax * 0.96 && dy < -joyMax * 0.68);
  els.joySprintLock.classList.toggle("hidden", !sprinting);
  els.joySprintLock.textContent = joySprintLocked ? "🔒" : "⚡";
}

let lookTouchId = null, lastLook = { x: 0, y: 0 };
els.touchLookZone.addEventListener("touchstart", (e) => {
  if (hudEditActive || lookTouchId !== null) return;
  const t = e.changedTouches[0]; lookTouchId = t.identifier;
  lastLook = { x: t.clientX, y: t.clientY };
}, { passive: false });
els.touchLookZone.addEventListener("touchmove", (e) => {
  if (hudEditActive) return;
  for (const t of e.changedTouches) if (t.identifier === lookTouchId) {
    e.preventDefault();
    const dx = t.clientX - lastLook.x, dy = t.clientY - lastLook.y;
    lastLook = { x: t.clientX, y: t.clientY };
    const sens = getLookSensitivity(true), ySign = settings.invertY ? -1 : 1;
    game.camYaw -= dx * sens;
    game.camPitch = Math.max(-0.95, Math.min(1.15, game.camPitch + dy * sens * ySign));
  }
}, { passive: false });
function resetLook(e) { for (const t of e.changedTouches) if (t.identifier === lookTouchId) lookTouchId = null; }
els.touchLookZone.addEventListener("touchend", resetLook);
els.touchLookZone.addEventListener("touchcancel", resetLook);

// 360° Free-Look Eye Button (Hold & Drag to look around while running!)
let flTouchId = null, lastFl = { x: 0, y: 0 };
els.touchFreelook.addEventListener("touchstart", (e) => {
  if (hudEditActive || flTouchId !== null) return;
  e.preventDefault(); e.stopPropagation();
  const t = e.changedTouches[0]; flTouchId = t.identifier;
  lastFl = { x: t.clientX, y: t.clientY };
  game.setFreeLook(true);
  els.touchFreelook.classList.add("looking");
}, { passive: false });
els.touchFreelook.addEventListener("touchmove", (e) => {
  if (hudEditActive) return;
  for (const t of e.changedTouches) if (t.identifier === flTouchId) {
    e.preventDefault(); e.stopPropagation();
    const dx = t.clientX - lastFl.x, dy = t.clientY - lastFl.y;
    lastFl = { x: t.clientX, y: t.clientY };
    const sens = getLookSensitivity(true) * 1.2, ySign = settings.invertY ? -1 : 1;
    game.addFreeLookDelta(dx * sens, dy * sens * ySign);
  }
}, { passive: false });
function endFlTouch(e) {
  for (const t of e.changedTouches) if (t.identifier === flTouchId) {
    flTouchId = null; game.setFreeLook(false); els.touchFreelook.classList.remove("looking");
  }
}
els.touchFreelook.addEventListener("touchend", endFlTouch);
els.touchFreelook.addEventListener("touchcancel", endFlTouch);

function bindHoldBtn(el, onDown, onUp) {
  el.addEventListener("touchstart", (e) => { if (hudEditActive) return; e.preventDefault(); e.stopPropagation(); sound.ensureContext(); onDown(); }, { passive: false });
  el.addEventListener("touchend", (e) => { if (hudEditActive) return; e.preventDefault(); e.stopPropagation(); onUp(); }, { passive: false });
  el.addEventListener("touchcancel", onUp);
}
bindHoldBtn(els.touchFireLeft, () => (game.input.fire = true), () => (game.input.fire = false));

// FREE FIRE MAX DRAG-FIRE & DEDICATED DRAG-HEADSHOT BUTTONS (DRAG UP ON FIRE BUTTON = AUTO HEADSHOT PULL!)
function bindDragFireBtn(el, boostUpBias = false) {
  let dfTouchId = null, lastPt = { x: 0, y: 0 };
  el.addEventListener("touchstart", (e) => {
    if (hudEditActive || dfTouchId !== null) return;
    e.preventDefault(); e.stopPropagation(); sound.ensureContext();
    const t = e.changedTouches[0]; dfTouchId = t.identifier;
    lastPt = { x: t.clientX, y: t.clientY };
    game.input.fire = true;
    el.classList.add("dragging-fire");
    if (boostUpBias) {
      game.applyDragShotAim(0, -6.5, getLookSensitivity(true), settings.invertY ? -1 : 1);
    }
  }, { passive: false });
  el.addEventListener("touchmove", (e) => {
    if (hudEditActive) return;
    for (const t of e.changedTouches) if (t.identifier === dfTouchId) {
      e.preventDefault(); e.stopPropagation();
      const dx = t.clientX - lastPt.x, dy = t.clientY - lastPt.y;
      lastPt = { x: t.clientX, y: t.clientY };
      game.applyDragShotAim(dx, dy * (boostUpBias ? 1.35 : 1.0), getLookSensitivity(true), settings.invertY ? -1 : 1);
    }
  }, { passive: false });
  const endDragFire = (e) => {
    for (const t of e.changedTouches) if (t.identifier === dfTouchId) {
      dfTouchId = null; game.input.fire = false; el.classList.remove("dragging-fire");
    }
  };
  el.addEventListener("touchend", endDragFire);
  el.addEventListener("touchcancel", endDragFire);
}
bindDragFireBtn(els.touchFireRight, false);
bindDragFireBtn(els.touchDragShot, true);

bindTactileTap(els.touchSprint, () => { if (!hudEditActive) game.toggleAutoRun(); });
bindTactileTap(els.touchProne, () => { if (!hudEditActive) game.toggleProne(); });
bindTactileTap(els.touchQuickSwap, () => { if (!hudEditActive) game.quickSwapWeapon(); });
bindTactileTap(els.touchGloo, () => { if (!hudEditActive) { sound.ensureContext(); game.deployGlooWall(); } });
bindTactileTap(els.touchMedkit, () => { if (!hudEditActive) { sound.ensureContext(); game.startHeal(); } });
bindTactileTap(els.touchAds, () => {
  if (hudEditActive) return;
  game.input.ads = !game.input.ads;
  els.touchAds.style.borderColor = game.input.ads ? "#ffb800" : "rgba(255,255,255,0.38)";
  sound.playScopeZoom(game.zoomLevel);
});
bindTactileTap(els.touchZoomCycle, () => {
  if (hudEditActive) return;
  game.cycleZoomLevel(1);
});
bindTactileTap(els.touchJump, () => {
  if (hudEditActive) return;
  const p = game.getLocalPlayer();
  if (p && (p.state === "in_plane" || p.state === "skydiving")) game.triggerDropAction();
  else game.input.jump = true;
});
bindTactileTap(els.touchCrouch, () => { if (!hudEditActive) game.triggerCrouchOrSlide(); });
bindTactileTap(els.touchReload, () => { if (!hudEditActive) game.startReload(); });

// ==================== GYROSCOPE SENSOR AIMING (PHONE TILT) ====================
let lastGyro = null;
window.addEventListener("deviceorientation", (e) => {
  if (settings.gyroscope === "off" || game.mode !== "match" || hudEditActive) { lastGyro = null; return; }
  if (e.alpha === null || e.beta === null || e.gamma === null) return;
  if (!lastGyro) { lastGyro = { a: e.alpha, b: e.beta, g: e.gamma }; return; }
  let da = e.alpha - lastGyro.a;
  if (da > 180) da -= 360;
  if (da < -180) da += 360;
  const db = e.beta - lastGyro.b;
  const dg = e.gamma - lastGyro.g;
  lastGyro = { a: e.alpha, b: e.beta, g: e.gamma };

  const angle = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  const isLand = Math.abs(angle) === 90;
  const dyaw = Math.max(-0.08, Math.min(0.08, da * 0.012));
  const rawPitch = isLand ? (angle === 90 ? -dg : dg) : db;
  const dpitch = Math.max(-0.08, Math.min(0.08, rawPitch * 0.01 * (settings.invertY ? -1 : 1)));
  if (Math.abs(dyaw) > 0.0004 || Math.abs(dpitch) > 0.0004) game.applyGyroDelta(dyaw, dpitch);
});
