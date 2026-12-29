// ALBAB FIRE PRO v3.0 — Main Controller: Fullscreen, 4-Tab Pro Settings, Hero Loadout & Emotes, BGM, Online Room & Mobile HUD
import { SKINS, WEAPONS, OPENING_TIPS, DEFAULT_SETTINGS, getRankFromCareer } from "./config.js";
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
  damageVignette: $("damage-vignette"),
  zoneVignette: $("zone-vignette"),
  skillVignette: $("skill-vignette"),

  btnOpenProfile: $("btn-open-profile"),
  lobbyAvatarLetter: $("lobby-avatar-letter"),
  lobbyPlayerName: $("lobby-player-name"),
  lobbyRankBadge: $("lobby-rank-badge"),
  lobbyBooyahCount: $("lobby-booyah-count"),
  lobbyKillCount: $("lobby-kill-count"),
  heroSkinTitle: $("hero-skin-title"),
  heroRoleSub: $("hero-role-sub"),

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
  btnSoundLobby: $("btn-sound-lobby"),
  btnControlsHelp: $("btn-controls-help"),

  settingsModal: $("settings-modal"),
  settingsTabs: $("settings-tabs"),
  setBtnFullscreen: $("set-btn-fullscreen"),
  setAutoFs: $("set-auto-fs"),
  setQuality: $("set-quality"),
  setFps: $("set-fps"),
  setShowFps: $("set-show-fps"),
  setFov: $("set-fov"),
  valFov: $("val-fov"),
  setAimAssist: $("set-aim-assist"),
  setSensGen: $("set-sens-gen"),
  valSensGen: $("val-sens-gen"),
  setSensAds: $("set-sens-ads"),
  valSensAds: $("val-sens-ads"),
  setSensSniper: $("set-sens-sniper"),
  valSensSniper: $("val-sens-sniper"),
  setInvertY: $("set-invert-y"),
  setAutoLoot: $("set-auto-loot"),
  setAutoSprint: $("set-auto-sprint"),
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
  modalRank: $("modal-rank"),
  modalBooyah: $("modal-booyah"),
  modalKills: $("modal-kills"),
  modalMatches: $("modal-matches"),
  skinSelector: $("skin-selector"),
  helpModal: $("help-modal"),

  btnCreateRoom: $("btn-create-room"),
  btnOpenJoin: $("btn-open-join"),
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
  sliderBotsRoom: $("slider-bots-room"),
  labelBotsRoom: $("label-bots-room"),
  btnStartMatch: $("btn-start-match"),
  roomChatLog: $("room-chat-log"),
  inputChat: $("input-chat"),
  btnSendChat: $("btn-send-chat"),

  fullmapOverlay: $("fullmap-overlay"),
  btnCloseFullmap: $("btn-close-fullmap"),
  btnFullmapHud: $("btn-fullmap-hud"),
  minimapWrap: $("minimap-wrap"),

  hudPoi: $("hud-poi"),
  hudZoneTimer: $("hud-zone-timer"),
  hudAlive: $("hud-alive"),
  hudKills: $("hud-kills"),
  hudFpsPill: $("hud-fps-pill"),
  compassStrip: $("compass-strip"),
  streakBanner: $("streak-banner"),
  zoneAlert: $("zone-alert"),
  airdropAlert: $("airdrop-alert"),
  dropBanner: $("drop-banner"),
  dropPhaseTitle: $("drop-phase-title"),
  dropPhaseSub: $("drop-phase-sub"),
  btnDropAction: $("btn-drop-action"),
  altitudeBox: $("altitude-box"),
  altBarFill: $("alt-bar-fill"),
  altMeters: $("alt-meters"),
  altSpeed: $("alt-speed"),
  killFeed: $("kill-feed"),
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
  hudMedkits: $("hud-medkits"),
  hudGloo: $("hud-gloo"),
  hudGrenades: $("hud-grenades"),
  hudVestLv: $("hud-vest-lv"),
  hudArmorFill: $("hud-armor-fill"),
  hudArmorVal: $("hud-armor-val"),
  hudHpFill: $("hud-hp-fill"),
  hudHpVal: $("hud-hp-val"),
  wslots: [$("wslot-0"), $("wslot-1"), $("wslot-2")],

  touchControls: $("touch-controls"),
  touchJoyZone: $("touch-joy-zone"),
  touchJoyBase: $("touch-joy-base"),
  touchJoyKnob: $("touch-joy-knob"),
  touchLookZone: $("touch-look-zone"),
  touchFireLeft: $("touch-fire-left"),
  touchFireRight: $("touch-fire-right"),
  touchAds: $("touch-ads"),
  touchJump: $("touch-jump"),
  touchCrouch: $("touch-crouch"),
  touchReload: $("touch-reload"),

  endBadge: $("end-badge"),
  endTitle: $("end-title"),
  endSubtitle: $("end-subtitle"),
  statRank: $("stat-rank"),
  statKills: $("stat-kills"),
  statDamage: $("stat-damage"),
  statTime: $("stat-time"),
  btnPlayAgain: $("btn-play-again"),
  btnBackLobby: $("btn-back-lobby"),
};

// ==================== PERSISTENT STATE & SETTINGS ====================
let settings = { ...DEFAULT_SETTINGS };
try {
  const s = JSON.parse(localStorage.getItem("albab_settings_v3") || "null");
  if (s) settings = { ...settings, ...s };
} catch (_e) {}

let selectedSkin = parseInt(localStorage.getItem("albab_skin") || "0", 10) || 0;
let career = { booyah: 0, kills: 0, matches: 0 };
try {
  const c = JSON.parse(localStorage.getItem("albab_career") || "null");
  if (c) career = { ...career, ...c };
} catch (_e) {}

let roomPlayers = [];
let roomSquadMode = false;
let rosterHeartbeat = null;
let lastModeWasSolo = true;
let touchEnabled = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
let hitmarkerTimer = null, zoneAlertTimer = null, airdropTimer = null, streakTimer = null;

els.inputName.value = localStorage.getItem("albab_name") || ("ALBAB_" + Math.floor(10 + Math.random() * 89));
// On narrow phones, start hero detail card collapsed so the 3D hero stands 100% clear!
if (window.innerWidth < 820) els.heroDetailCard.classList.add("hidden");

// ==================== FULLSCREEN PRO MANAGER ====================
function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

async function toggleFullscreen(forceEnter = false) {
  try {
    if (!isFullscreen()) {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      if (settings.lockLandscape && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock("landscape").catch(() => {});
      }
    } else if (!forceEnter) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  } catch (_e) {}
  syncFullscreenUI();
}

function syncFullscreenUI() {
  const fs = isFullscreen();
  const icon = fs ? "🗗" : "⛶";
  els.btnFsLobby.textContent = icon;
  els.btnFsHud.textContent = icon;
  els.btnFsOpening.textContent = fs ? "🗗 KELUAR FULL" : "⛶ FULLSCREEN";
  els.setBtnFullscreen.textContent = fs ? "🗗 KELUAR FULLSCREEN" : "⛶ AKTIFKAN";
}
document.addEventListener("fullscreenchange", syncFullscreenUI);
document.addEventListener("webkitfullscreenchange", syncFullscreenUI);
els.btnFsOpening.addEventListener("click", () => toggleFullscreen(false));
els.btnFsLobby.addEventListener("click", () => toggleFullscreen(false));
els.btnFsHud.addEventListener("click", (e) => { e.stopPropagation(); toggleFullscreen(false); });
els.setBtnFullscreen.addEventListener("click", () => toggleFullscreen(false));

// ==================== APPLY SETTINGS EVERYWHERE ====================
function saveAndApplySettings() {
  localStorage.setItem("albab_settings_v3", JSON.stringify(settings));
  game.applySettings(settings);
  sound.setVolumes(settings.volMaster, settings.volSfx, settings.volBgm, settings.footstepsAudio);

  // Touch scale & opacity
  document.documentElement.style.setProperty("--touch-scale", String(settings.touchScale / 100));
  document.documentElement.style.setProperty("--touch-alpha", String(settings.touchOpacity / 100));
  document.documentElement.style.setProperty("--ch-color", settings.crosshairColor);

  // Crosshair style
  els.crosshair.classList.remove("style-dot", "style-circle");
  if (settings.crosshairStyle === "dot") els.crosshair.classList.add("style-dot");
  else if (settings.crosshairStyle === "circle") els.crosshair.classList.add("style-circle");

  // FPS counter visibility
  els.hudFpsPill.classList.toggle("hidden", !settings.showFps);
  syncSettingsControlsUI();
}

function syncSettingsControlsUI() {
  els.setAutoFs.checked = !!settings.autoFullscreen;
  els.setShowFps.checked = !!settings.showFps;
  els.setFov.value = settings.fov; els.valFov.textContent = `${settings.fov}°`;
  els.setSensGen.value = settings.sensGeneral; els.valSensGen.textContent = `${settings.sensGeneral}%`;
  els.setSensAds.value = settings.sensAds; els.valSensAds.textContent = `${settings.sensAds}%`;
  els.setSensSniper.value = settings.sensSniper; els.valSensSniper.textContent = `${settings.sensSniper}%`;
  els.setInvertY.checked = !!settings.invertY;
  els.setAutoLoot.checked = !!settings.autoLoot;
  els.setAutoSprint.checked = !!settings.autoSprint;
  els.setTouchScale.value = settings.touchScale; els.valTouchScale.textContent = `${settings.touchScale}%`;
  els.setTouchOpacity.value = settings.touchOpacity; els.valTouchOpacity.textContent = `${settings.touchOpacity}%`;
  els.setVolMaster.value = settings.volMaster; els.valVolMaster.textContent = `${settings.volMaster}%`;
  els.setVolSfx.value = settings.volSfx; els.valVolSfx.textContent = `${settings.volSfx}%`;
  els.setVolBgm.value = settings.volBgm; els.valVolBgm.textContent = `${settings.volBgm}%`;
  els.setFootsteps.checked = !!settings.footstepsAudio;

  const markSeg = (container, val) => {
    container.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.val === String(val)));
  };
  markSeg(els.setQuality, settings.quality);
  markSeg(els.setFps, settings.fpsLimit);
  markSeg(els.setAimAssist, settings.aimAssist);
  markSeg(els.setLeftFire, settings.leftFireMode);
  markSeg(els.setChStyle, settings.crosshairStyle);
  markSeg(els.setChColor, settings.crosshairColor);
}

// Settings modal tabs & listeners
els.settingsTabs.addEventListener("click", (e) => {
  const tab = e.target.closest(".stab");
  if (!tab) return;
  els.settingsTabs.querySelectorAll(".stab").forEach((b) => b.classList.toggle("active", b === tab));
  document.querySelectorAll(".settings-pane").forEach((p) => p.classList.toggle("hidden", p.id !== tab.dataset.tab));
});

function bindSeg(container, key, isInt = false) {
  container.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    settings[key] = isInt ? parseInt(btn.dataset.val, 10) : btn.dataset.val;
    saveAndApplySettings();
  });
}
bindSeg(els.setQuality, "quality");
bindSeg(els.setFps, "fpsLimit", true);
bindSeg(els.setAimAssist, "aimAssist");
bindSeg(els.setLeftFire, "leftFireMode");
bindSeg(els.setChStyle, "crosshairStyle");
bindSeg(els.setChColor, "crosshairColor");

els.setAutoFs.addEventListener("change", () => { settings.autoFullscreen = els.setAutoFs.checked; saveAndApplySettings(); });
els.setShowFps.addEventListener("change", () => { settings.showFps = els.setShowFps.checked; saveAndApplySettings(); });
els.setInvertY.addEventListener("change", () => { settings.invertY = els.setInvertY.checked; saveAndApplySettings(); });
els.setAutoLoot.addEventListener("change", () => { settings.autoLoot = els.setAutoLoot.checked; saveAndApplySettings(); });
els.setAutoSprint.addEventListener("change", () => { settings.autoSprint = els.setAutoSprint.checked; saveAndApplySettings(); });
els.setFootsteps.addEventListener("change", () => { settings.footstepsAudio = els.setFootsteps.checked; saveAndApplySettings(); });

[
  [els.setFov, "fov"], [els.setSensGen, "sensGeneral"], [els.setSensAds, "sensAds"], [els.setSensSniper, "sensSniper"],
  [els.setTouchScale, "touchScale"], [els.setTouchOpacity, "touchOpacity"],
  [els.setVolMaster, "volMaster"], [els.setVolSfx, "volSfx"], [els.setVolBgm, "volBgm"],
].forEach(([el, key]) => {
  el.addEventListener("input", () => { settings[key] = parseInt(el.value, 10); saveAndApplySettings(); });
});

els.btnResetSettings.addEventListener("click", () => {
  settings = { ...DEFAULT_SETTINGS };
  saveAndApplySettings();
});

els.btnSettingsLobby.addEventListener("click", () => els.settingsModal.classList.remove("hidden"));
els.btnSettingsHud.addEventListener("click", (e) => {
  e.stopPropagation();
  if (document.pointerLockElement) document.exitPointerLock();
  els.settingsModal.classList.remove("hidden");
});

// ==================== CAREER & PROFILE ====================
function saveCareer() { localStorage.setItem("albab_career", JSON.stringify(career)); refreshProfileUI(); }
function refreshProfileUI() {
  const name = els.inputName.value.trim() || "ALBAB_Player";
  const rank = getRankFromCareer(career);
  els.lobbyPlayerName.textContent = name;
  els.lobbyAvatarLetter.textContent = name.charAt(0).toUpperCase();
  els.lobbyRankBadge.textContent = rank;
  els.lobbyBooyahCount.textContent = `🏆 ${career.booyah}`;
  els.lobbyKillCount.textContent = `💀 ${career.kills}`;
  els.modalRank.textContent = rank;
  els.modalBooyah.textContent = career.booyah;
  els.modalKills.textContent = career.kills;
  els.modalMatches.textContent = career.matches;
}

// ==================== CINEMATIC ALBAB OPENING ====================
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
    { pct: 25, text: "Memuat Pulau ALBAB 3D & Landmark..." },
    { pct: 52, text: "Menyiapkan 6 Hero Skill & Emote..." },
    { pct: 78, text: "Memuat Audio Multi-Channel & Airdrop..." },
    { pct: 100, text: "ALBAB FIRE PRO Siap Dimainkan!" },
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
  }, 380);

  function enterLobby() {
    clearInterval(stepTimer);
    sound.ensureContext();
    sound.playOpeningTheme();
    setTimeout(() => { if (game.mode === "lobby") sound.startLobbyBgm(); }, 950);
    els.openingScreen.classList.add("fade-out");
    els.lobbyOverlay.classList.remove("hidden");
    setTimeout(() => els.openingScreen.classList.add("hidden"), 620);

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

// ==================== COMPASS & HUD CALLBACKS ====================
const COMPASS_LABELS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
function formatCompass(deg) {
  const idx = Math.round(deg / 45) % 8;
  return `${COMPASS_LABELS[(idx + 7) % 8]}  •  ${Math.round(deg)}° ${COMPASS_LABELS[idx]}  •  ${COMPASS_LABELS[(idx + 1) % 8]}`;
}

const net = new NetworkManager();

const uiCallbacks = {
  onMatchStarted(aliveCount, hero) {
    sound.stopLobbyBgm();
    if (settings.autoFullscreen) toggleFullscreen(true);
    els.lobbyOverlay.classList.add("hidden");
    els.roomModal.classList.add("hidden");
    els.joinModal.classList.add("hidden");
    els.endOverlay.classList.add("hidden");
    els.spectateBar.classList.add("hidden");
    els.fullmapOverlay.classList.add("hidden");
    els.hud.classList.remove("hidden");
    els.killFeed.innerHTML = "";
    els.hudAlive.textContent = aliveCount;
    els.hudKills.textContent = "0";
    if (hero) els.hudSkillIcon.textContent = hero.skill.icon;
    updateTouchVisibility();
    if (!touchEnabled) els.pointerLockHint.classList.remove("hidden");
  },

  updateHud(d) {
    els.hudAlive.textContent = d.alive;
    els.hudKills.textContent = d.kills;
    els.hudPoi.textContent = d.poiName;
    els.compassStrip.textContent = formatCompass(d.compassDeg);
    els.hudFpsPill.textContent = `${d.fps} FPS`;

    const mins = Math.floor(d.zoneTimer / 60);
    const secs = String(d.zoneTimer % 60).padStart(2, "0");
    els.hudZoneTimer.textContent = `${d.zoneShrinking ? "SUSUT" : "Z" + d.zonePhase} • ${mins}:${secs}`;

    els.hudHpVal.textContent = d.hp;
    els.hudHpFill.style.width = `${Math.max(0, Math.min(100, (d.hp / (d.maxHp || 200)) * 100))}%`;
    els.hudArmorVal.textContent = d.armor;
    els.hudArmorFill.style.width = `${Math.max(0, Math.min(100, d.armor))}%`;
    els.hudVestLv.textContent = `Lv.${d.vestLv}`;

    els.hudMedkits.textContent = d.inventory.medkits;
    els.hudGloo.textContent = d.inventory.glooCount;
    els.hudGrenades.textContent = d.inventory.grenades;

    // Active Hero Skill button state
    if (d.skillState) {
      els.btnUseSkill.classList.toggle("active", d.skillState.active);
      els.btnUseSkill.classList.toggle("ready", !d.skillState.active && d.skillState.cooldown <= 0);
      els.btnUseSkill.classList.toggle("cooldown", !d.skillState.active && d.skillState.cooldown > 0);
      if (d.skillState.active) els.hudSkillLabel.textContent = `${Math.ceil(d.skillState.timer)}d`;
      else if (d.skillState.cooldown > 0) els.hudSkillLabel.textContent = `${Math.ceil(d.skillState.cooldown)}s`;
      else els.hudSkillLabel.textContent = "SIAP";
      els.skillVignette.style.opacity = d.skillState.active ? "0.7" : "0";
    }

    // Left fire button mode (always / ads / off)
    if (touchEnabled) {
      const showLeft = settings.leftFireMode === "always" || (settings.leftFireMode === "ads" && d.ads);
      els.touchFireLeft.classList.toggle("hidden", !showLeft);
    }

    for (let i = 0; i < 3; i++) {
      const s = d.inventory.slots[i];
      const el = els.wslots[i];
      el.classList.toggle("active", d.inventory.activeSlot === i);
      const catEl = el.querySelector(".ws-cat");
      const nameEl = el.querySelector(".ws-name");
      const ammoEl = el.querySelector(".ws-ammo");
      if (s) {
        const w = WEAPONS[s.id];
        catEl.textContent = w.category;
        nameEl.textContent = w.name;
        ammoEl.textContent = (d.reloadState.active && d.inventory.activeSlot === i)
          ? "RELOAD..." : `${s.ammo}/${w.infiniteReserve ? "∞" : s.reserve}`;
      } else {
        catEl.textContent = i === 0 ? "UTAMA" : "KEDUA";
        nameEl.textContent = "KOSONG";
        ammoEl.textContent = "--";
      }
    }

    if (d.state === "in_plane") {
      els.dropBanner.classList.remove("hidden");
      els.dropPhaseTitle.textContent = "✈️ PESAWAT ALBAB-01 MELINTASI PULAU";
      els.dropPhaseSub.innerHTML = "Ketuk <b>TERJUN</b> atau tekan <b>SPASI</b> kapan saja!";
      els.btnDropAction.textContent = "🪂 TERJUN SEKARANG";
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else if (d.state === "skydiving") {
      els.dropBanner.classList.remove("hidden");
      els.dropPhaseTitle.textContent = "💨 TERJUN BEBAS — PULAU ALBAB";
      els.dropPhaseSub.innerHTML = "Arahkan mendarat • Ketuk untuk buka parasut!";
      els.btnDropAction.textContent = "🪂 BUKA PARASUT ALBAB";
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else if (d.state === "parachuting") {
      els.dropBanner.classList.add("hidden");
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else {
      els.dropBanner.classList.add("hidden");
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
    els.crosshair.style.width = `${chSize}px`;
    els.crosshair.style.height = `${chSize}px`;

    els.damageVignette.style.opacity = String(Math.min(1, d.damageFlash));
    els.zoneVignette.style.opacity = d.outsideZone ? "0.85" : "0";

    if (d.damageArc && d.damageArc.timer > 0) {
      els.damageArc.classList.remove("hidden");
      els.damageArc.style.transform = `rotate(${d.damageArc.angleDeg}deg)`;
      els.damageArc.style.opacity = String(Math.min(1, d.damageArc.timer * 1.4));
    } else els.damageArc.classList.add("hidden");
  },

  setScopeVisible(visible) { els.scopeOverlay.classList.toggle("hidden", !visible); },
  setVehiclePrompt(show, isDriving) {
    els.btnVehicleAction.classList.toggle("hidden", !show);
    els.btnVehicleAction.textContent = isDriving ? "🚗 [F] KELUAR BUGGY" : "🚗 [F] NAIK BUGGY";
  },
  setLootPrompt(item) {
    if (!item) { els.btnLootAction.classList.add("hidden"); return; }
    let lbl = "Item";
    if (item.type === "airdrop") lbl = "📦 BUKA AIRDROP ALBAB!";
    else if (item.type === "deathbox") lbl = "🧰 LOOT PETI MUSUH";
    else if (item.type === "weapon") lbl = `🔫 Ambil ${WEAPONS[item.weaponId]?.name || item.weaponId}`;
    else if (item.type === "medkit") lbl = "➕ Ambil Medkit";
    else if (item.type === "vest") lbl = `🛡️ Vest Lv.${item.level}`;
    else if (item.type === "gloo") lbl = "🧊 Gloo Wall x2";
    else if (item.type === "grenade") lbl = "💣 Granat x2";
    els.btnLootAction.textContent = lbl;
    els.btnLootAction.classList.remove("hidden");
  },
  showHitmarker(isHead) {
    els.hitmarker.classList.remove("hidden");
    els.hitmarker.classList.toggle("headshot", !!isHead);
    clearTimeout(hitmarkerTimer);
    hitmarkerTimer = setTimeout(() => els.hitmarker.classList.add("hidden"), 130);
  },
  spawnDamageNumber(x, y, dmg, isHead) {
    const el = document.createElement("div");
    el.className = "dmg-pop" + (isHead ? " hs" : "");
    el.textContent = isHead ? `${dmg}!` : `${dmg}`;
    el.style.left = `${x + (Math.random() - 0.5) * 18}px`;
    el.style.top = `${y - 10}px`;
    els.damageNumbers.appendChild(el);
    setTimeout(() => el.remove(), 660);
  },
  pushKillFeed(killer, victim, wep, isHead) {
    const row = document.createElement("div");
    row.className = "kf-item";
    const wepLabel = wep === "ZONE" ? "☠ ZONA" : `[${wep}]`;
    row.innerHTML = `<span>${escapeHtml(killer)}</span><span class="kf-wep">${wepLabel}</span><span>${escapeHtml(victim)}</span>${isHead ? '<span class="kf-hs">🎯HS</span>' : ""}`;
    els.killFeed.prepend(row);
    while (els.killFeed.children.length > 4) els.killFeed.lastChild.remove();
    setTimeout(() => row.remove(), 7500);
  },
  flashStreak(text) {
    els.streakBanner.textContent = text;
    els.streakBanner.classList.remove("hidden");
    clearTimeout(streakTimer);
    streakTimer = setTimeout(() => els.streakBanner.classList.add("hidden"), 2800);
  },
  flashZoneAlert(text) {
    els.zoneAlert.textContent = text;
    els.zoneAlert.classList.remove("hidden");
    clearTimeout(zoneAlertTimer);
    zoneAlertTimer = setTimeout(() => els.zoneAlert.classList.add("hidden"), 4200);
  },
  flashAirdropAlert(text) {
    els.airdropAlert.textContent = text;
    els.airdropAlert.classList.remove("hidden");
    clearTimeout(airdropTimer);
    airdropTimer = setTimeout(() => els.airdropAlert.classList.add("hidden"), 4800);
  },
  showSpectate(name) { els.spectateTarget.textContent = name; els.spectateBar.classList.remove("hidden"); },
  showMatchEnd({ isWin, rank, kills, damage, timeSec, winnerName }) {
    career.matches++; career.kills += kills; if (isWin) career.booyah++;
    saveCareer();
    els.spectateBar.classList.add("hidden");
    els.scopeOverlay.classList.add("hidden");
    els.fullmapOverlay.classList.add("hidden");
    els.skillVignette.style.opacity = "0";
    els.endOverlay.classList.remove("hidden");

    els.endTitle.textContent = isWin ? "ALBAB BOOYAH!" : "TERELIMINASI";
    els.endTitle.classList.toggle("lost", !isWin);
    els.endBadge.textContent = isWin ? "🏆 JUARA PERTAMA PULAU ALBAB" : `PERINGKAT #${rank}`;
    els.endSubtitle.textContent = isWin
      ? "Luar biasa! Kamu menguasai Pulau ALBAB!"
      : winnerName ? `Pemenang match: ${winnerName}` : "Coba lagi di pertandingan berikutnya!";
    els.statRank.textContent = `#${rank}`;
    els.statKills.textContent = kills;
    els.statDamage.textContent = damage;
    els.statTime.textContent = `${Math.floor(timeSec / 60)}:${String(timeSec % 60).padStart(2, "0")}`;
    els.btnPlayAgain.classList.toggle("hidden", !lastModeWasSolo && !net.isHost);
  },
};

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const game = new BattleRoyaleGame(els.canvas, els.minimap, els.fullmapCanvas, net, uiCallbacks);
game.setLocalProfile(els.inputName.value, selectedSkin);
saveAndApplySettings();
refreshProfileUI();
initOpeningSequence();

// ==================== LOBBY 360° ROTATION & HERO LOADOUT ====================
let lobbyDragX = null;
els.canvas.addEventListener("pointerdown", (e) => { if (game.mode === "lobby") lobbyDragX = e.clientX; });
window.addEventListener("pointermove", (e) => {
  if (game.mode === "lobby" && lobbyDragX !== null) { game.rotateLobbyHero(e.clientX - lobbyDragX); lobbyDragX = e.clientX; }
});
window.addEventListener("pointerup", () => { lobbyDragX = null; });

function renderHeroSelection() {
  const hero = SKINS[selectedSkin % SKINS.length] || SKINS[0];
  els.heroSkinTitle.textContent = hero.name;
  els.heroRoleSub.textContent = `${hero.role} — Geser 360°`;
  els.hdcRole.textContent = hero.role;
  els.hdcName.textContent = hero.name;
  els.hdcLore.textContent = hero.lore;
  els.hdcSkillIcon.textContent = hero.skill.icon;
  els.hdcSkillName.textContent = hero.skill.name;
  els.hdcSkillCd.textContent = `Skill Aktif [V] • CD ${hero.skill.cooldown} dtk`;
  els.hdcSkillDesc.textContent = hero.skill.desc;
  els.hdcPassiveText.textContent = hero.passive;
  els.hsHp.style.width = `${hero.stats.hp}%`;
  els.hsSpd.style.width = `${hero.stats.speed}%`;
  els.hsArm.style.width = `${hero.stats.armor}%`;
  els.hsPwr.style.width = `${hero.stats.power}%`;
  els.skinSelector.querySelectorAll(".skin-pill").forEach((btn) => {
    btn.classList.toggle("active", parseInt(btn.dataset.skin, 10) === selectedSkin);
  });
}
renderHeroSelection();

els.skinSelector.addEventListener("click", (e) => {
  const btn = e.target.closest(".skin-pill");
  if (!btn) return;
  sound.ensureContext(); sound.playPickup();
  selectedSkin = parseInt(btn.dataset.skin, 10);
  localStorage.setItem("albab_skin", String(selectedSkin));
  renderHeroSelection();
  game.setLocalProfile(els.inputName.value, selectedSkin);
});

els.lobbyWeaponPicker.addEventListener("click", (e) => {
  const btn = e.target.closest(".wchip");
  if (!btn) return;
  sound.ensureContext(); sound.playReload();
  els.lobbyWeaponPicker.querySelectorAll(".wchip").forEach((b) => b.classList.toggle("active", b === btn));
  game.setLobbyWeapon(btn.dataset.wep);
});

els.btnEmoteSalute.addEventListener("click", () => { sound.ensureContext(); game.triggerLobbyEmote("salute"); });
els.btnEmoteJump.addEventListener("click", () => { sound.ensureContext(); game.triggerLobbyEmote("jump"); });
els.btnToggleHeroCard.addEventListener("click", () => els.heroDetailCard.classList.toggle("hidden"));
els.btnCloseHeroCard.addEventListener("click", () => els.heroDetailCard.classList.add("hidden"));

els.btnOpenProfile.addEventListener("click", () => els.profileModal.classList.remove("hidden"));
els.btnOpenJoin.addEventListener("click", () => els.joinModal.classList.remove("hidden"));
els.btnControlsHelp.addEventListener("click", () => els.helpModal.classList.remove("hidden"));
document.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => $(btn.dataset.close)?.classList.add("hidden")));

els.inputName.addEventListener("input", () => {
  const val = els.inputName.value.trim() || "ALBAB_Player";
  localStorage.setItem("albab_name", val);
  game.setLocalProfile(val, selectedSkin);
  refreshProfileUI();
});
els.sliderBotsHome.addEventListener("input", () => { els.labelBotsHome.textContent = els.sliderBotsHome.value; });
els.sliderBotsRoom.addEventListener("input", () => { els.labelBotsRoom.textContent = els.sliderBotsRoom.value; });

// ==================== MULTIPLAYER ROOM + SQUAD + CHAT ====================
function appendChat(name, text) {
  const div = document.createElement("div");
  div.className = "chat-msg";
  div.innerHTML = `<strong>${escapeHtml(name)}:</strong>${escapeHtml(text)}`;
  els.roomChatLog.appendChild(div);
  els.roomChatLog.scrollTop = els.roomChatLog.scrollHeight;
}
function renderRoster() {
  els.rosterCount.textContent = String(roomPlayers.length);
  els.rosterList.innerHTML = "";
  for (const p of roomPlayers) {
    const sk = SKINS[p.skin % SKINS.length] || SKINS[0];
    const hex = "#" + sk.primary.toString(16).padStart(6, "0");
    const item = document.createElement("div");
    item.className = "roster-item";
    item.innerHTML = `<div><span class="roster-dot" style="background:${hex}"></span>${escapeHtml(p.name)} ${p.id === net.playerId ? "(Kamu)" : ""}</div><span style="font-size:10.5px;color:${p.isHost ? "#ffb800" : "#88f7a8"}">${p.isHost ? "HOST" : "SIAP"}</span>`;
    els.rosterList.appendChild(item);
  }
}
function broadcastRoster() { if (net.isHost && net.connected) net.broadcast({ t: "roster", players: roomPlayers, squad: roomSquadMode }); }

net.onStatus = (status, text) => {
  els.roomConnStatus.textContent = text;
  els.roomConnStatus.classList.toggle("warn", status !== "connected");
};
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
    roomPlayers = msg.players || []; roomSquadMode = !!msg.squad;
    if (roomPlayers.some((p) => p.id === net.playerId)) {
      net.stopJoinRetry();
      els.roomConnStatus.textContent = `Terhubung • Mode: ${roomSquadMode ? "SQUAD 1 TIM" : "SOLO FFA"}`;
      els.roomConnStatus.classList.remove("warn");
    }
    renderRoster(); return;
  }
  if (msg.t === "chat") { appendChat(msg.name, msg.text); if (net.isHost) net.broadcast(msg); return; }
  if (msg.t === "start" && !net.isHost) { lastModeWasSolo = false; game.startMatch(msg.config, false); return; }
  game.handleNetworkMessage(msg);
};

function enterRoomModal(code, isHost) {
  els.joinModal.classList.add("hidden"); els.roomModal.classList.remove("hidden");
  els.roomCodeText.textContent = code;
  els.roleBadge.textContent = isHost ? "HOST" : "PEMAIN";
  els.hostControls.classList.toggle("hidden", !isHost);
  els.btnStartMatch.classList.toggle("hidden", !isHost);
  els.clientWaitBox.classList.toggle("hidden", isHost);
  els.roomChatLog.innerHTML = "";
  appendChat("ALBAB", `Room ${code} siap! Bagikan Link WA untuk mabar.`);
  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost };
  roomPlayers = [me]; renderRoster();
  net.connect(code, isHost, me);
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
els.btnModeFfa.addEventListener("click", () => { roomSquadMode = false; els.btnModeFfa.classList.add("active"); els.btnModeSquad.classList.remove("active"); broadcastRoster(); });
els.btnModeSquad.addEventListener("click", () => { roomSquadMode = true; els.btnModeSquad.classList.add("active"); els.btnModeFfa.classList.remove("active"); broadcastRoster(); });

function sendChatMsg() {
  const txt = els.inputChat.value.trim(); if (!txt) return;
  els.inputChat.value = ""; appendChat(game.localName, txt);
  const msg = { t: "chat", name: game.localName, text: txt };
  if (net.isHost) net.broadcast(msg); else net.sendToHost(msg);
}
els.btnSendChat.addEventListener("click", sendChatMsg);
els.inputChat.addEventListener("keydown", (e) => { if (e.key === "Enter") sendChatMsg(); });

els.btnCopyCode.addEventListener("click", () => {
  navigator.clipboard?.writeText(net.roomCode || "").catch(() => {});
  els.btnCopyCode.textContent = "✓ Tersalin!"; setTimeout(() => (els.btnCopyCode.textContent = "📋 Salin Kode"), 1500);
});
els.btnCopyLink.addEventListener("click", () => {
  const url = `${location.origin}${location.pathname}?room=${encodeURIComponent(net.roomCode || "")}`;
  navigator.clipboard?.writeText(url).catch(() => {});
  els.btnCopyLink.textContent = "✓ Link WA Tersalin!"; setTimeout(() => (els.btnCopyLink.textContent = "🔗 Salin Link WA"), 1800);
});

function startHostOnlineMatch() {
  const botCount = parseInt(els.sliderBotsRoom.value, 10) || 0;
  const safeBots = roomSquadMode ? Math.max(4, botCount) : (roomPlayers.length + botCount < 2 ? 1 : botCount);
  const config = game.buildMatchConfig(roomPlayers, safeBots, roomSquadMode);
  lastModeWasSolo = false; net.broadcast({ t: "start", config }); game.startMatch(config, false);
}
els.btnStartMatch.addEventListener("click", () => { sound.ensureContext(); startHostOnlineMatch(); });

function startSoloOfflineMatch() {
  const botCount = parseInt(els.sliderBotsHome.value, 10) || 11;
  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost: true };
  lastModeWasSolo = true;
  game.startMatch(game.buildMatchConfig([me], botCount, false), true);
}
els.btnPlaySolo.addEventListener("click", () => { sound.ensureContext(); startSoloOfflineMatch(); });
els.btnPlayAgain.addEventListener("click", () => {
  sound.ensureContext();
  if (lastModeWasSolo) startSoloOfflineMatch(); else if (net.isHost) startHostOnlineMatch();
});

function goBackToLobby() {
  els.hud.classList.add("hidden"); els.endOverlay.classList.add("hidden");
  els.spectateBar.classList.add("hidden"); els.scopeOverlay.classList.add("hidden");
  els.fullmapOverlay.classList.add("hidden"); els.skillVignette.style.opacity = "0";
  els.lobbyOverlay.classList.remove("hidden");
  game.returnToLobby();
  sound.startLobbyBgm();
}
els.btnBackLobby.addEventListener("click", goBackToLobby);
els.btnExitMatch.addEventListener("click", goBackToLobby);
els.btnSpectateLobby.addEventListener("click", goBackToLobby);
els.btnSpectateNext.addEventListener("click", () => game.cycleSpectate());

function toggleFullMap() {
  if (game.mode !== "match") return;
  game.fullMapOpen = !game.fullMapOpen;
  els.fullmapOverlay.classList.toggle("hidden", !game.fullMapOpen);
  if (game.fullMapOpen && document.pointerLockElement) document.exitPointerLock();
}
els.minimapWrap.addEventListener("click", (e) => { e.stopPropagation(); toggleFullMap(); });
els.btnFullmapHud.addEventListener("click", (e) => { e.stopPropagation(); toggleFullMap(); });
els.btnCloseFullmap.addEventListener("click", () => { game.fullMapOpen = false; els.fullmapOverlay.classList.add("hidden"); });

els.btnSoundLobby.addEventListener("click", () => {
  const m = sound.toggleMute();
  els.btnSoundLobby.textContent = m ? "🔇" : "🔊";
});

// ==================== SENSITIVITY HELPER ====================
function getLookSensitivity(isTouch) {
  const slot = game.inventory.slots[game.inventory.activeSlot];
  const w = slot ? WEAPONS[slot.id] : null;
  let pct = settings.sensGeneral;
  if (game.input.ads) pct = (w && w.isSniper) ? settings.sensSniper : settings.sensAds;
  const base = isTouch ? 0.0052 : 0.0024;
  return base * (pct / 100);
}

// ==================== PC KEYBOARD & MOUSE ====================
document.addEventListener("keydown", (e) => {
  if (game.mode !== "match") return;
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;
  game.keys[e.code] = true;
  if (e.code === "Space") {
    const p = game.getLocalPlayer();
    if (p && (p.state === "in_plane" || p.state === "skydiving")) { e.preventDefault(); game.triggerDropAction(); }
  }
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
  if (e.code === "KeyE") game.tryPickupNearby(true);
  if (e.code === "KeyM") toggleFullMap();
  if (e.code === "KeyC") game.input.crouch = !game.input.crouch;
  if (e.code === "Digit1") game.switchWeaponSlot(0);
  if (e.code === "Digit2") game.switchWeaponSlot(1);
  if (e.code === "Digit3") game.switchWeaponSlot(2);
});
document.addEventListener("keyup", (e) => { game.keys[e.code] = false; });

els.canvas.addEventListener("click", () => {
  if (game.mode !== "match" || touchEnabled || game.matchEnded || game.fullMapOpen || !els.settingsModal.classList.contains("hidden")) return;
  sound.ensureContext();
  if (document.pointerLockElement !== els.canvas && els.canvas.requestPointerLock) els.canvas.requestPointerLock();
});
document.addEventListener("pointerlockchange", () => {
  game.pointerLocked = document.pointerLockElement === els.canvas;
  if (game.mode === "match" && !touchEnabled) els.pointerLockHint.classList.toggle("hidden", game.pointerLocked);
});
document.addEventListener("mousemove", (e) => {
  if (game.mode !== "match" || !game.pointerLocked) return;
  const sens = getLookSensitivity(false);
  const ySign = settings.invertY ? -1 : 1;
  game.camYaw -= e.movementX * sens;
  game.camPitch = Math.max(-0.95, Math.min(1.15, game.camPitch + e.movementY * sens * ySign));
});
document.addEventListener("mousedown", (e) => {
  if (game.mode !== "match" || !game.pointerLocked) return;
  if (e.button === 0) game.input.fire = true;
  if (e.button === 2) game.input.ads = true;
});
document.addEventListener("mouseup", (e) => {
  if (e.button === 0) game.input.fire = false;
  if (e.button === 2) game.input.ads = false;
});
document.addEventListener("contextmenu", (e) => { if (game.mode === "match") e.preventDefault(); });

els.btnDropAction.addEventListener("click", (e) => { e.stopPropagation(); sound.ensureContext(); game.triggerDropAction(); });
els.btnVehicleAction.addEventListener("click", (e) => { e.stopPropagation(); game.toggleVehicle(); });
els.btnLootAction.addEventListener("click", (e) => { e.stopPropagation(); game.tryPickupNearby(true); });
els.btnUseSkill.addEventListener("click", (e) => { e.stopPropagation(); game.activateHeroSkill(); });
els.btnUseMedkit.addEventListener("click", (e) => { e.stopPropagation(); game.startHeal(); });
els.btnUseGloo.addEventListener("click", (e) => { e.stopPropagation(); game.deployGlooWall(); });
els.btnUseGrenade.addEventListener("click", (e) => { e.stopPropagation(); game.throwGrenade(); });
els.wslots.forEach((slotEl, idx) => slotEl.addEventListener("click", (e) => { e.stopPropagation(); game.switchWeaponSlot(idx); }));

// ==================== MOBILE TOUCH CONTROLS ====================
function updateTouchVisibility() {
  els.touchControls.classList.toggle("hidden", !touchEnabled || game.mode !== "match");
  if (touchEnabled) els.pointerLockHint.classList.add("hidden");
}
els.btnTouchToggle.addEventListener("click", (e) => { e.stopPropagation(); touchEnabled = !touchEnabled; updateTouchVisibility(); });

let joyTouchId = null, joyCenter = { x: 0, y: 0 };
const JOY_MAX = 40;
els.touchJoyZone.addEventListener("touchstart", (e) => {
  if (joyTouchId !== null) return;
  const t = e.changedTouches[0];
  joyTouchId = t.identifier;
  const rect = els.touchJoyBase.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  updateJoy(t.clientX, t.clientY);
}, { passive: false });
els.touchJoyZone.addEventListener("touchmove", (e) => {
  for (const t of e.changedTouches) if (t.identifier === joyTouchId) { e.preventDefault(); updateJoy(t.clientX, t.clientY); }
}, { passive: false });
function resetJoy(e) {
  for (const t of e.changedTouches) if (t.identifier === joyTouchId) {
    joyTouchId = null; game.input.moveX = 0; game.input.moveZ = 0; game.input.sprint = false;
    els.touchJoyKnob.style.transform = "translate(0px, 0px)";
  }
}
els.touchJoyZone.addEventListener("touchend", resetJoy);
els.touchJoyZone.addEventListener("touchcancel", resetJoy);
function updateJoy(cx, cy) {
  let dx = cx - joyCenter.x, dy = cy - joyCenter.y;
  const dist = Math.hypot(dx, dy);
  if (dist > JOY_MAX) { dx = (dx / dist) * JOY_MAX; dy = (dy / dist) * JOY_MAX; }
  els.touchJoyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  game.input.moveX = dx / JOY_MAX;
  game.input.moveZ = dy / JOY_MAX;
  game.input.sprint = settings.autoSprint && dist > JOY_MAX * 0.85 && dy < -14;
}

let lookTouchId = null, lastLook = { x: 0, y: 0 };
els.touchLookZone.addEventListener("touchstart", (e) => {
  if (lookTouchId !== null) return;
  const t = e.changedTouches[0]; lookTouchId = t.identifier;
  lastLook = { x: t.clientX, y: t.clientY };
}, { passive: false });
els.touchLookZone.addEventListener("touchmove", (e) => {
  for (const t of e.changedTouches) if (t.identifier === lookTouchId) {
    e.preventDefault();
    const dx = t.clientX - lastLook.x, dy = t.clientY - lastLook.y;
    lastLook = { x: t.clientX, y: t.clientY };
    const sens = getLookSensitivity(true);
    const ySign = settings.invertY ? -1 : 1;
    game.camYaw -= dx * sens;
    game.camPitch = Math.max(-0.95, Math.min(1.15, game.camPitch + dy * sens * ySign));
  }
}, { passive: false });
function resetLook(e) { for (const t of e.changedTouches) if (t.identifier === lookTouchId) lookTouchId = null; }
els.touchLookZone.addEventListener("touchend", resetLook);
els.touchLookZone.addEventListener("touchcancel", resetLook);

function bindHoldBtn(el, onDown, onUp) {
  el.addEventListener("touchstart", (e) => { e.preventDefault(); sound.ensureContext(); onDown(); }, { passive: false });
  el.addEventListener("touchend", (e) => { e.preventDefault(); onUp(); }, { passive: false });
  el.addEventListener("touchcancel", onUp);
}
bindHoldBtn(els.touchFireLeft, () => (game.input.fire = true), () => (game.input.fire = false));
bindHoldBtn(els.touchFireRight, () => (game.input.fire = true), () => (game.input.fire = false));

els.touchAds.addEventListener("touchstart", (e) => {
  e.preventDefault();
  game.input.ads = !game.input.ads;
  els.touchAds.style.borderColor = game.input.ads ? "#ffb800" : "rgba(255,255,255,0.35)";
}, { passive: false });
els.touchJump.addEventListener("touchstart", (e) => {
  e.preventDefault();
  const p = game.getLocalPlayer();
  if (p && (p.state === "in_plane" || p.state === "skydiving")) game.triggerDropAction();
  else game.input.jump = true;
}, { passive: false });
els.touchCrouch.addEventListener("touchstart", (e) => { e.preventDefault(); game.input.crouch = !game.input.crouch; }, { passive: false });
els.touchReload.addEventListener("touchstart", (e) => { e.preventDefault(); game.startReload(); }, { passive: false });
