// ALBAB FIRE — Main Controller: Cinematic Opening, Career Rank, Lobby 360° Swipe, Online Room + Chat, Mobile & PC Controls
import { SKINS, WEAPONS, OPENING_TIPS, getRankFromCareer } from "./config.js";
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

  lobbyOverlay: $("lobby-overlay"),
  hud: $("hud"),
  endOverlay: $("end-overlay"),
  scopeOverlay: $("scope-overlay"),
  damageVignette: $("damage-vignette"),
  zoneVignette: $("zone-vignette"),

  btnOpenProfile: $("btn-open-profile"),
  lobbyAvatarLetter: $("lobby-avatar-letter"),
  lobbyPlayerName: $("lobby-player-name"),
  lobbyRankBadge: $("lobby-rank-badge"),
  lobbyBooyahCount: $("lobby-booyah-count"),
  lobbyKillCount: $("lobby-kill-count"),
  heroSkinTitle: $("hero-skin-title"),

  profileModal: $("profile-modal"),
  inputName: $("input-name"),
  modalRank: $("modal-rank"),
  modalBooyah: $("modal-booyah"),
  modalKills: $("modal-kills"),
  modalMatches: $("modal-matches"),

  skinSelector: $("skin-selector"),
  btnQualityToggle: $("btn-quality-toggle"),
  btnSoundLobby: $("btn-sound-lobby"),
  btnControlsHelp: $("btn-controls-help"),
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
  btnSoundHud: $("btn-sound-hud"),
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

// Persistent Career & Profile
let selectedSkin = parseInt(localStorage.getItem("albab_skin") || "0", 10) || 0;
let career = { booyah: 0, kills: 0, matches: 0 };
try {
  const saved = JSON.parse(localStorage.getItem("albab_career") || "null");
  if (saved) career = { ...career, ...saved };
} catch (_e) {}

let roomPlayers = [];
let roomSquadMode = false;
let rosterHeartbeat = null;
let lastModeWasSolo = true;
let touchEnabled = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
let highQuality = true;
let hitmarkerTimer = null, zoneAlertTimer = null, airdropTimer = null, streakTimer = null;

els.inputName.value = localStorage.getItem("albab_name") || ("ALBAB_" + Math.floor(10 + Math.random() * 89));

function saveCareer() {
  localStorage.setItem("albab_career", JSON.stringify(career));
  refreshProfileUI();
}

function refreshProfileUI() {
  const name = els.inputName.value.trim() || "ALBAB_Player";
  const rank = getRankFromCareer(career);
  els.lobbyPlayerName.textContent = name;
  els.lobbyAvatarLetter.textContent = name.charAt(0).toUpperCase();
  els.lobbyRankBadge.textContent = rank;
  els.lobbyBooyahCount.textContent = `🏆 ${career.booyah} Booyah`;
  els.lobbyKillCount.textContent = `💀 ${career.kills} Kill`;
  els.modalRank.textContent = rank;
  els.modalBooyah.textContent = career.booyah;
  els.modalKills.textContent = career.kills;
  els.modalMatches.textContent = career.matches;
}

// ==================== CINEMATIC ALBAB OPENING ====================
function initOpeningSequence() {
  // Spawn rising golden fire embers
  for (let i = 0; i < 26; i++) {
    const e = document.createElement("div");
    e.className = "ember";
    e.style.left = `${Math.random() * 100}%`;
    e.style.animationDuration = `${2.6 + Math.random() * 3.8}s`;
    e.style.animationDelay = `${Math.random() * 3}s`;
    e.style.width = e.style.height = `${3 + Math.random() * 4}px`;
    els.openingEmbers.appendChild(e);
  }

  const stages = [
    { pct: 22, text: "Memuat Tekstur Pulau ALBAB 3D..." },
    { pct: 48, text: "Menyiapkan Pesawat ALBAB-01 & Parasut..." },
    { pct: 76, text: "Mempersiapkan 8 Senjata, Airdrop & Buggy..." },
    { pct: 100, text: "ALBAB FIRE Siap Dimainkan!" },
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
  }, 420);

  function enterLobby() {
    clearInterval(stepTimer);
    sound.ensureContext();
    sound.playOpeningTheme();
    els.openingScreen.classList.add("fade-out");
    els.lobbyOverlay.classList.remove("hidden");
    setTimeout(() => els.openingScreen.classList.add("hidden"), 650);

    // If opened via ?room=XXXX invite link, pop open Join modal right away!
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

// ==================== COMPASS HELPER ====================
const COMPASS_LABELS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
function formatCompass(deg) {
  const idx = Math.round(deg / 45) % 8;
  const prev = COMPASS_LABELS[(idx + 7) % 8];
  const cur = COMPASS_LABELS[idx];
  const next = COMPASS_LABELS[(idx + 1) % 8];
  return `${prev}  •  ${Math.round(deg)}° ${cur}  •  ${next}`;
}

const net = new NetworkManager();

const uiCallbacks = {
  onMatchStarted(aliveCount) {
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
    updateTouchVisibility();
    if (!touchEnabled) els.pointerLockHint.classList.remove("hidden");
  },

  updateHud(d) {
    els.hudAlive.textContent = d.alive;
    els.hudKills.textContent = d.kills;
    els.hudPoi.textContent = d.poiName;
    els.compassStrip.textContent = formatCompass(d.compassDeg);

    const mins = Math.floor(d.zoneTimer / 60);
    const secs = String(d.zoneTimer % 60).padStart(2, "0");
    els.hudZoneTimer.textContent = `${d.zoneShrinking ? "SUSUT" : "Z" + d.zonePhase} • ${mins}:${secs}`;

    els.hudHpVal.textContent = d.hp;
    els.hudHpFill.style.width = `${Math.max(0, Math.min(100, (d.hp / 200) * 100))}%`;
    els.hudArmorVal.textContent = d.armor;
    els.hudArmorFill.style.width = `${Math.max(0, Math.min(100, d.armor))}%`;
    els.hudVestLv.textContent = `Lv.${d.vestLv}`;

    els.hudMedkits.textContent = d.inventory.medkits;
    els.hudGloo.textContent = d.inventory.glooCount;
    els.hudGrenades.textContent = d.inventory.grenades;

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
      const pct = ((d.healState.duration - d.healState.timer) / d.healState.duration) * 100;
      els.healFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    } else {
      els.healBarWrap.classList.add("hidden");
    }

    const chSize = d.ads ? 18 : Math.round(28 + d.spreadBloom * 500);
    els.crosshair.style.width = `${chSize}px`;
    els.crosshair.style.height = `${chSize}px`;

    els.damageVignette.style.opacity = String(Math.min(1, d.damageFlash));
    els.zoneVignette.style.opacity = d.outsideZone ? "0.85" : "0";

    if (d.damageArc && d.damageArc.timer > 0) {
      els.damageArc.classList.remove("hidden");
      els.damageArc.style.transform = `rotate(${d.damageArc.angleDeg}deg)`;
      els.damageArc.style.opacity = String(Math.min(1, d.damageArc.timer * 1.4));
    } else {
      els.damageArc.classList.add("hidden");
    }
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

  showSpectate(name) {
    els.spectateTarget.textContent = name;
    els.spectateBar.classList.remove("hidden");
  },

  showMatchEnd({ isWin, rank, kills, damage, timeSec, winnerName }) {
    career.matches++;
    career.kills += kills;
    if (isWin) career.booyah++;
    saveCareer();

    els.spectateBar.classList.add("hidden");
    els.scopeOverlay.classList.add("hidden");
    els.fullmapOverlay.classList.add("hidden");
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
refreshProfileUI();
initOpeningSequence();

// ==================== LOBBY 360° HERO ROTATION ====================
let lobbyDragX = null;
els.canvas.addEventListener("pointerdown", (e) => {
  if (game.mode === "lobby") lobbyDragX = e.clientX;
});
window.addEventListener("pointermove", (e) => {
  if (game.mode === "lobby" && lobbyDragX !== null) {
    game.rotateLobbyHero(e.clientX - lobbyDragX);
    lobbyDragX = e.clientX;
  }
});
window.addEventListener("pointerup", () => { lobbyDragX = null; });

// ==================== PROFILE, SKINS & MODALS ====================
function renderSkinSelection() {
  const sk = SKINS[selectedSkin % SKINS.length] || SKINS[0];
  els.heroSkinTitle.textContent = sk.name;
  els.skinSelector.querySelectorAll(".skin-pill").forEach((btn) => {
    btn.classList.toggle("active", parseInt(btn.dataset.skin, 10) === selectedSkin);
  });
}
renderSkinSelection();

els.skinSelector.addEventListener("click", (e) => {
  const btn = e.target.closest(".skin-pill");
  if (!btn) return;
  sound.ensureContext();
  sound.playPickup();
  selectedSkin = parseInt(btn.dataset.skin, 10);
  localStorage.setItem("albab_skin", String(selectedSkin));
  renderSkinSelection();
  game.setLocalProfile(els.inputName.value, selectedSkin);
});

els.btnOpenProfile.addEventListener("click", () => els.profileModal.classList.remove("hidden"));
els.btnOpenJoin.addEventListener("click", () => els.joinModal.classList.remove("hidden"));
els.btnControlsHelp.addEventListener("click", () => els.helpModal.classList.remove("hidden"));

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    $(btn.dataset.close)?.classList.add("hidden");
  });
});

els.inputName.addEventListener("input", () => {
  const val = els.inputName.value.trim() || "ALBAB_Player";
  localStorage.setItem("albab_name", val);
  game.setLocalProfile(val, selectedSkin);
  refreshProfileUI();
});

els.sliderBotsHome.addEventListener("input", () => { els.labelBotsHome.textContent = els.sliderBotsHome.value; });
els.sliderBotsRoom.addEventListener("input", () => { els.labelBotsRoom.textContent = els.sliderBotsRoom.value; });

els.btnQualityToggle.addEventListener("click", () => {
  highQuality = !highQuality;
  game.setQuality(highQuality);
  els.btnQualityToggle.textContent = highQuality ? "✨ HD" : "⚡ LITE";
});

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

function broadcastRoster() {
  if (!net.isHost || !net.connected) return;
  net.broadcast({ t: "roster", players: roomPlayers, squad: roomSquadMode });
}

net.onStatus = (status, text) => {
  els.roomConnStatus.textContent = text;
  els.roomConnStatus.classList.toggle("warn", status !== "connected");
};

net.onMessage = (msg) => {
  if (msg.t === "join" && net.isHost) {
    if (game.mode === "match") return;
    if (!roomPlayers.some((p) => p.id === msg.id) && roomPlayers.length < 16) {
      roomPlayers.push({ id: msg.id, name: msg.name || "Pemain", skin: msg.skin || 0, isHost: false });
      renderRoster();
      appendChat("SISTEM", `${msg.name || "Pemain"} bergabung ke Room ALBAB!`);
    }
    broadcastRoster();
    return;
  }
  if (msg.t === "leave" && net.isHost) {
    roomPlayers = roomPlayers.filter((p) => p.id !== msg.id);
    renderRoster();
    broadcastRoster();
    return;
  }
  if (msg.t === "roster" && !net.isHost) {
    roomPlayers = msg.players || [];
    roomSquadMode = !!msg.squad;
    if (roomPlayers.some((p) => p.id === net.playerId)) {
      net.stopJoinRetry();
      els.roomConnStatus.textContent = `Terhubung • Mode: ${roomSquadMode ? "SQUAD 1 TIM" : "SOLO FFA"}`;
      els.roomConnStatus.classList.remove("warn");
    }
    renderRoster();
    return;
  }
  if (msg.t === "chat") {
    appendChat(msg.name, msg.text);
    if (net.isHost) net.broadcast(msg);
    return;
  }
  if (msg.t === "start" && !net.isHost) {
    lastModeWasSolo = false;
    game.startMatch(msg.config, false);
    return;
  }
  game.handleNetworkMessage(msg);
};

function enterRoomModal(code, isHost) {
  els.joinModal.classList.add("hidden");
  els.roomModal.classList.remove("hidden");
  els.roomCodeText.textContent = code;
  els.roleBadge.textContent = isHost ? "HOST" : "PEMAIN";
  els.hostControls.classList.toggle("hidden", !isHost);
  els.btnStartMatch.classList.toggle("hidden", !isHost);
  els.clientWaitBox.classList.toggle("hidden", isHost);
  els.roomChatLog.innerHTML = "";
  appendChat("ALBAB", `Selamat datang di Room ${code}! Bagikan link WA untuk mabar.`);

  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost };
  roomPlayers = [me];
  renderRoster();
  net.connect(code, isHost, me);
  clearInterval(rosterHeartbeat);
  if (isHost) rosterHeartbeat = setInterval(() => { if (game.mode === "lobby") broadcastRoster(); }, 2000);
}

function leaveRoom() {
  clearInterval(rosterHeartbeat);
  net.disconnect();
  roomPlayers = [];
  els.roomModal.classList.add("hidden");
}

els.btnCreateRoom.addEventListener("click", () => { sound.ensureContext(); enterRoomModal(generateRoomCode(), true); });
els.btnJoinRoom.addEventListener("click", () => {
  sound.ensureContext();
  const code = els.inputRoomCode.value.trim().toUpperCase();
  if (code.length < 3) {
    els.joinStatusMsg.textContent = "Masukkan kode room yang valid (contoh: ALB7K).";
    els.joinStatusMsg.classList.remove("hidden");
    return;
  }
  enterRoomModal(code, false);
});
els.btnLeaveRoom.addEventListener("click", leaveRoom);

els.btnModeFfa.addEventListener("click", () => {
  roomSquadMode = false;
  els.btnModeFfa.classList.add("active"); els.btnModeSquad.classList.remove("active");
  broadcastRoster();
});
els.btnModeSquad.addEventListener("click", () => {
  roomSquadMode = true;
  els.btnModeSquad.classList.add("active"); els.btnModeFfa.classList.remove("active");
  broadcastRoster();
});

function sendChatMsg() {
  const txt = els.inputChat.value.trim();
  if (!txt) return;
  els.inputChat.value = "";
  appendChat(game.localName, txt);
  const msg = { t: "chat", name: game.localName, text: txt };
  if (net.isHost) net.broadcast(msg); else net.sendToHost(msg);
}
els.btnSendChat.addEventListener("click", sendChatMsg);
els.inputChat.addEventListener("keydown", (e) => { if (e.key === "Enter") sendChatMsg(); });

els.btnCopyCode.addEventListener("click", () => {
  navigator.clipboard?.writeText(net.roomCode || "").catch(() => {});
  els.btnCopyCode.textContent = "✓ Tersalin!";
  setTimeout(() => (els.btnCopyCode.textContent = "📋 Salin Kode"), 1500);
});
els.btnCopyLink.addEventListener("click", () => {
  const url = `${location.origin}${location.pathname}?room=${encodeURIComponent(net.roomCode || "")}`;
  navigator.clipboard?.writeText(url).catch(() => {});
  els.btnCopyLink.textContent = "✓ Link WA Tersalin!";
  setTimeout(() => (els.btnCopyLink.textContent = "🔗 Salin Link WA"), 1800);
});

function startHostOnlineMatch() {
  const botCount = parseInt(els.sliderBotsRoom.value, 10) || 0;
  const safeBots = roomSquadMode ? Math.max(4, botCount) : (roomPlayers.length + botCount < 2 ? 1 : botCount);
  const config = game.buildMatchConfig(roomPlayers, safeBots, roomSquadMode);
  lastModeWasSolo = false;
  net.broadcast({ t: "start", config });
  game.startMatch(config, false);
}
els.btnStartMatch.addEventListener("click", () => { sound.ensureContext(); startHostOnlineMatch(); });

function startSoloOfflineMatch() {
  const botCount = parseInt(els.sliderBotsHome.value, 10) || 11;
  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost: true };
  const config = game.buildMatchConfig([me], botCount, false);
  lastModeWasSolo = true;
  game.startMatch(config, true);
}
els.btnPlaySolo.addEventListener("click", () => { sound.ensureContext(); startSoloOfflineMatch(); });

els.btnPlayAgain.addEventListener("click", () => {
  sound.ensureContext();
  if (lastModeWasSolo) startSoloOfflineMatch();
  else if (net.isHost) startHostOnlineMatch();
});

function goBackToLobby() {
  els.hud.classList.add("hidden");
  els.endOverlay.classList.add("hidden");
  els.spectateBar.classList.add("hidden");
  els.scopeOverlay.classList.add("hidden");
  els.fullmapOverlay.classList.add("hidden");
  els.lobbyOverlay.classList.remove("hidden");
  game.returnToLobby();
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

function updateSoundBtns() {
  const icon = sound.muted ? "🔇" : "🔊";
  els.btnSoundLobby.textContent = icon;
  els.btnSoundHud.textContent = icon;
}
els.btnSoundLobby.addEventListener("click", () => { sound.toggleMute(); updateSoundBtns(); });
els.btnSoundHud.addEventListener("click", () => { sound.toggleMute(); updateSoundBtns(); });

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
  if (game.mode !== "match" || touchEnabled || game.matchEnded || game.fullMapOpen) return;
  sound.ensureContext();
  if (document.pointerLockElement !== els.canvas && els.canvas.requestPointerLock) els.canvas.requestPointerLock();
});
document.addEventListener("pointerlockchange", () => {
  game.pointerLocked = document.pointerLockElement === els.canvas;
  if (game.mode === "match" && !touchEnabled) els.pointerLockHint.classList.toggle("hidden", game.pointerLocked);
});
document.addEventListener("mousemove", (e) => {
  if (game.mode !== "match" || !game.pointerLocked) return;
  const sens = game.input.ads ? 0.0014 : 0.0024;
  game.camYaw -= e.movementX * sens;
  game.camPitch = Math.max(-0.95, Math.min(1.15, game.camPitch + e.movementY * sens));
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

// Clickable HUD action buttons
els.btnDropAction.addEventListener("click", (e) => { e.stopPropagation(); sound.ensureContext(); game.triggerDropAction(); });
els.btnVehicleAction.addEventListener("click", (e) => { e.stopPropagation(); game.toggleVehicle(); });
els.btnLootAction.addEventListener("click", (e) => { e.stopPropagation(); game.tryPickupNearby(true); });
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
  game.input.sprint = dist > JOY_MAX * 0.85 && dy < -14;
}

let lookTouchId = null, lastLook = { x: 0, y: 0 };
els.touchLookZone.addEventListener("touchstart", (e) => {
  if (lookTouchId !== null) return;
  const t = e.changedTouches[0];
  lookTouchId = t.identifier;
  lastLook = { x: t.clientX, y: t.clientY };
}, { passive: false });
els.touchLookZone.addEventListener("touchmove", (e) => {
  for (const t of e.changedTouches) if (t.identifier === lookTouchId) {
    e.preventDefault();
    const dx = t.clientX - lastLook.x, dy = t.clientY - lastLook.y;
    lastLook = { x: t.clientX, y: t.clientY };
    const sens = game.input.ads ? 0.003 : 0.0052;
    game.camYaw -= dx * sens;
    game.camPitch = Math.max(-0.95, Math.min(1.15, game.camPitch + dy * sens));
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
