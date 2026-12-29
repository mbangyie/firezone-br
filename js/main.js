// FIREZONE BR — Main Entrypoint: Lobby, Multiplayer Rooms, PC & Touch Controls, HUD Wiring
import { SKINS, WEAPONS } from "./config.js";
import { NetworkManager, generateRoomCode } from "./network.js";
import { BattleRoyaleGame } from "./game.js";
import { sound } from "./audio.js";

const $ = (id) => document.getElementById(id);

const els = {
  canvas: $("game-canvas"),
  minimap: $("minimap-canvas"),
  lobbyOverlay: $("lobby-overlay"),
  hud: $("hud"),
  endOverlay: $("end-overlay"),
  scopeOverlay: $("scope-overlay"),
  damageVignette: $("damage-vignette"),
  zoneVignette: $("zone-vignette"),

  inputName: $("input-name"),
  skinSelector: $("skin-selector"),
  menuHome: $("menu-home"),
  menuRoom: $("menu-room"),
  btnCreateRoom: $("btn-create-room"),
  inputRoomCode: $("input-room-code"),
  btnJoinRoom: $("btn-join-room"),
  btnPlaySolo: $("btn-play-solo"),
  sliderBotsHome: $("slider-bots-home"),
  labelBotsHome: $("label-bots-home"),
  lobbyStatusMsg: $("lobby-status-msg"),

  roomCodeText: $("room-code-text"),
  btnCopyCode: $("btn-copy-code"),
  btnCopyLink: $("btn-copy-link"),
  btnLeaveRoom: $("btn-leave-room"),
  roomConnStatus: $("room-conn-status"),
  rosterCount: $("roster-count"),
  rosterList: $("roster-list"),
  roleBadge: $("role-badge"),
  hostControls: $("host-controls"),
  clientWaitBox: $("client-wait-box"),
  sliderBotsRoom: $("slider-bots-room"),
  labelBotsRoom: $("label-bots-room"),
  btnStartMatch: $("btn-start-match"),

  btnSoundLobby: $("btn-sound-lobby"),
  btnSoundHud: $("btn-sound-hud"),
  btnControlsHelp: $("btn-controls-help"),
  helpModal: $("help-modal"),
  btnCloseHelp: $("btn-close-help"),
  btnTouchToggle: $("btn-touch-toggle"),
  btnExitMatch: $("btn-exit-match"),

  hudPoi: $("hud-poi"),
  hudZoneTimer: $("hud-zone-timer"),
  hudAlive: $("hud-alive"),
  hudKills: $("hud-kills"),
  killFeed: $("kill-feed"),
  zoneAlert: $("zone-alert"),
  dropBanner: $("drop-banner"),
  dropPhaseTitle: $("drop-phase-title"),
  dropPhaseSub: $("drop-phase-sub"),
  btnDropAction: $("btn-drop-action"),
  altitudeBox: $("altitude-box"),
  altBarFill: $("alt-bar-fill"),
  altMeters: $("alt-meters"),
  altSpeed: $("alt-speed"),

  crosshair: $("crosshair"),
  hitmarker: $("hitmarker"),
  damageNumbers: $("damage-numbers"),
  pointerLockHint: $("pointer-lock-hint"),
  lootPrompt: $("loot-prompt"),
  healBarWrap: $("heal-bar-wrap"),
  healFill: $("heal-fill"),
  spectateBar: $("spectate-bar"),
  spectateTarget: $("spectate-target"),
  btnSpectateNext: $("btn-spectate-next"),
  btnSpectateLobby: $("btn-spectate-lobby"),

  btnUseMedkit: $("btn-use-medkit"),
  btnUseGloo: $("btn-use-gloo"),
  hudMedkits: $("hud-medkits"),
  hudGloo: $("hud-gloo"),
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

// State
let selectedSkin = parseInt(localStorage.getItem("fz_skin") || "0", 10) || 0;
let roomPlayers = [];
let rosterHeartbeat = null;
let lastModeWasSolo = true;
let touchEnabled = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
let hitmarkerTimer = null;
let zoneAlertTimer = null;

// Init profile from localStorage
els.inputName.value = localStorage.getItem("fz_name") || ("Survivor" + Math.floor(10 + Math.random() * 89));

const net = new NetworkManager();

// UI Callbacks passed into 3D Game Engine
const uiCallbacks = {
  onMatchStarted(aliveCount) {
    els.lobbyOverlay.classList.add("hidden");
    els.endOverlay.classList.add("hidden");
    els.spectateBar.classList.add("hidden");
    els.hud.classList.remove("hidden");
    els.killFeed.innerHTML = "";
    els.hudAlive.textContent = aliveCount;
    els.hudKills.textContent = "0";
    updateTouchVisibility();
    if (!touchEnabled) {
      els.pointerLockHint.classList.remove("hidden");
    }
  },

  updateHud(d) {
    els.hudAlive.textContent = d.alive;
    els.hudKills.textContent = d.kills;
    els.hudPoi.textContent = d.poiName;

    const mins = Math.floor(d.zoneTimer / 60);
    const secs = String(d.zoneTimer % 60).padStart(2, "0");
    els.hudZoneTimer.textContent = `${d.zoneShrinking ? "MENYUSUT" : "ZONA " + d.zonePhase} • ${mins}:${secs}`;

    els.hudHpVal.textContent = d.hp;
    els.hudHpFill.style.width = `${Math.max(0, Math.min(100, (d.hp / 200) * 100))}%`;
    els.hudArmorVal.textContent = d.armor;
    els.hudArmorFill.style.width = `${Math.max(0, Math.min(100, d.armor))}%`;
    els.hudVestLv.textContent = `Lv.${d.vestLv}`;

    els.hudMedkits.textContent = d.inventory.medkits;
    els.hudGloo.textContent = d.inventory.glooCount;

    // Weapon slots
    for (let i = 0; i < 3; i++) {
      const s = d.inventory.slots[i];
      const el = els.wslots[i];
      el.classList.toggle("active", d.inventory.activeSlot === i);
      const nameEl = el.querySelector(".ws-name");
      const ammoEl = el.querySelector(".ws-ammo");
      if (s) {
        const w = WEAPONS[s.id];
        nameEl.textContent = w.name;
        if (d.reloadState.active && d.inventory.activeSlot === i) {
          ammoEl.textContent = "RELOAD...";
        } else {
          ammoEl.textContent = `${s.ammo}/${w.infiniteReserve ? "∞" : s.reserve}`;
        }
      } else {
        nameEl.textContent = "KOSONG";
        ammoEl.textContent = "--";
      }
    }

    // Plane / Skydive / Parachute HUD
    if (d.state === "in_plane") {
      els.dropBanner.classList.remove("hidden");
      els.dropPhaseTitle.textContent = "✈️ PESAWAT MELINTASI PULAU";
      els.dropPhaseSub.innerHTML = "Tekan <b>SPASI / F</b> atau ketuk tombol untuk <b>TERJUN</b>!";
      els.btnDropAction.textContent = "🪂 TERJUN SEKARANG";
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else if (d.state === "skydiving") {
      els.dropBanner.classList.remove("hidden");
      els.dropPhaseTitle.textContent = "💨 TERJUN BEBAS (SKYDIVE)";
      els.dropPhaseSub.innerHTML = "Arahkan dengan <b>WASD</b> • Tekan <b>SPASI</b> untuk buka parasut!";
      els.btnDropAction.textContent = "🪂 BUKA PARASUT";
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else if (d.state === "parachuting") {
      els.dropBanner.classList.add("hidden");
      els.altitudeBox.classList.remove("hidden");
      els.crosshair.classList.add("hidden");
    } else {
      els.dropBanner.classList.add("hidden");
      els.altitudeBox.classList.add("hidden");
      els.crosshair.classList.toggle("hidden", d.state === "dead");
    }

    if (d.state === "in_plane" || d.state === "skydiving" || d.state === "parachuting") {
      els.altMeters.textContent = `${d.agl}m`;
      els.altSpeed.textContent = `${d.vSpeedKmh} km/j`;
      els.altBarFill.style.height = `${Math.max(0, Math.min(100, (d.agl / 140) * 100))}%`;
    }

    // Healing bar
    if (d.healState.active) {
      els.healBarWrap.classList.remove("hidden");
      const pct = ((d.healState.duration - d.healState.timer) / d.healState.duration) * 100;
      els.healFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    } else {
      els.healBarWrap.classList.add("hidden");
    }

    // Dynamic crosshair spread
    const chSize = d.ads ? 20 : Math.round(30 + d.spreadBloom * 520);
    els.crosshair.style.width = `${chSize}px`;
    els.crosshair.style.height = `${chSize}px`;

    // Damage & Zone vignettes
    els.damageVignette.style.opacity = String(Math.min(1, d.damageFlash));
    els.zoneVignette.style.opacity = d.outsideZone ? "0.85" : "0";
  },

  setScopeVisible(visible) {
    els.scopeOverlay.classList.toggle("hidden", !visible);
  },

  setLootPrompt(item) {
    if (!item) {
      els.lootPrompt.classList.add("hidden");
      return;
    }
    let label = "";
    if (item.type === "weapon") label = `Senjata ${item.weaponId}`;
    else if (item.type === "medkit") label = "Medkit";
    else if (item.type === "vest") label = `Vest Lv.${item.level}`;
    else if (item.type === "gloo") label = "Gloo Wall x2";
    els.lootPrompt.textContent = `[E] Ambil ${label}`;
    els.lootPrompt.classList.remove("hidden");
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
    while (els.killFeed.children.length > 4) {
      els.killFeed.lastChild.remove();
    }
    setTimeout(() => row.remove(), 7500);
  },

  flashZoneAlert(text) {
    els.zoneAlert.textContent = text;
    els.zoneAlert.classList.remove("hidden");
    clearTimeout(zoneAlertTimer);
    zoneAlertTimer = setTimeout(() => els.zoneAlert.classList.add("hidden"), 4500);
  },

  showSpectate(name) {
    els.spectateTarget.textContent = name;
    els.spectateBar.classList.remove("hidden");
  },

  showMatchEnd({ isWin, rank, kills, damage, timeSec, winnerName }) {
    els.spectateBar.classList.add("hidden");
    els.scopeOverlay.classList.add("hidden");
    els.endOverlay.classList.remove("hidden");

    els.endTitle.textContent = isWin ? "BOOYAH!" : "TERELIMINASI";
    els.endTitle.classList.toggle("lost", !isWin);
    els.endBadge.textContent = isWin ? "🏆 JUARA PERTAMA" : `PERINGKAT #${rank}`;
    els.endSubtitle.textContent = isWin
      ? "Kamu adalah survivor terakhir di pulau!"
      : winnerName ? `Pemenang match: ${winnerName}` : "Coba lagi di pertandingan berikutnya!";

    els.statRank.textContent = `#${rank}`;
    els.statKills.textContent = kills;
    els.statDamage.textContent = damage;
    const m = Math.floor(timeSec / 60);
    const s = String(timeSec % 60).padStart(2, "0");
    els.statTime.textContent = `${m}:${s}`;

    // Only Host or Solo can immediately trigger Play Again
    els.btnPlayAgain.classList.toggle("hidden", !lastModeWasSolo && !net.isHost);
  },
};

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const game = new BattleRoyaleGame(els.canvas, els.minimap, net, uiCallbacks);
game.setLocalProfile(els.inputName.value, selectedSkin);

// ==================== PROFILE & SKIN UI ====================
function renderSkinSelection() {
  els.skinSelector.querySelectorAll(".skin-card").forEach((btn) => {
    btn.classList.toggle("active", parseInt(btn.dataset.skin, 10) === selectedSkin);
  });
}
renderSkinSelection();

els.skinSelector.addEventListener("click", (e) => {
  const btn = e.target.closest(".skin-card");
  if (!btn) return;
  selectedSkin = parseInt(btn.dataset.skin, 10);
  localStorage.setItem("fz_skin", String(selectedSkin));
  renderSkinSelection();
  game.setLocalProfile(els.inputName.value, selectedSkin);
});

els.inputName.addEventListener("input", () => {
  const val = els.inputName.value.trim() || "Survivor";
  localStorage.setItem("fz_name", val);
  game.setLocalProfile(val, selectedSkin);
});

els.sliderBotsHome.addEventListener("input", () => {
  els.labelBotsHome.textContent = els.sliderBotsHome.value;
});
els.sliderBotsRoom.addEventListener("input", () => {
  els.labelBotsRoom.textContent = els.sliderBotsRoom.value;
});

function showLobbyStatus(text) {
  els.lobbyStatusMsg.textContent = text;
  els.lobbyStatusMsg.classList.remove("hidden");
}

// ==================== MULTIPLAYER ROOM LOGIC ====================
function renderRoster() {
  els.rosterCount.textContent = String(roomPlayers.length);
  els.rosterList.innerHTML = "";
  for (const p of roomPlayers) {
    const sk = SKINS[p.skin % SKINS.length] || SKINS[0];
    const hex = "#" + sk.primary.toString(16).padStart(6, "0");
    const item = document.createElement("div");
    item.className = "roster-item";
    item.innerHTML = `
      <div><span class="roster-dot" style="background:${hex}"></span>${escapeHtml(p.name)} ${p.id === net.playerId ? "(Kamu)" : ""}</div>
      <span style="font-size:11px;color:${p.isHost ? "#ffb800" : "#88f7a8"}">${p.isHost ? "HOST" : "SIAP"}</span>
    `;
    els.rosterList.appendChild(item);
  }
}

function broadcastRoster() {
  if (!net.isHost || !net.connected) return;
  net.broadcast({ t: "roster", players: roomPlayers });
}

net.onStatus = (status, text) => {
  els.roomConnStatus.textContent = text;
  els.roomConnStatus.classList.toggle("warn", status !== "connected");
  if (status === "error") {
    showLobbyStatus(text);
  }
};

net.onMessage = (msg) => {
  // Lobby room messages
  if (msg.t === "join" && net.isHost) {
    if (game.mode === "match") return; // Ignore late join mid-match
    if (!roomPlayers.some((p) => p.id === msg.id) && roomPlayers.length < 16) {
      roomPlayers.push({ id: msg.id, name: msg.name || "Pemain", skin: msg.skin || 0, isHost: false });
      renderRoster();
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
    if (roomPlayers.some((p) => p.id === net.playerId)) {
      net.stopJoinRetry();
      els.roomConnStatus.textContent = "Terhubung ke Room • Siap main bareng!";
      els.roomConnStatus.classList.remove("warn");
    }
    renderRoster();
    return;
  }

  if (msg.t === "start" && !net.isHost) {
    lastModeWasSolo = false;
    game.startMatch(msg.config, false);
    return;
  }

  // Forward in-match messages to engine
  game.handleNetworkMessage(msg);
};

function enterRoomUI(code, isHost) {
  els.menuHome.classList.add("hidden");
  els.menuRoom.classList.remove("hidden");
  els.roomCodeText.textContent = code;
  els.roleBadge.textContent = isHost ? "HOST" : "PEMAIN";
  els.hostControls.classList.toggle("hidden", !isHost);
  els.clientWaitBox.classList.toggle("hidden", isHost);

  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost };
  roomPlayers = [me];
  renderRoster();

  net.connect(code, isHost, me);
  clearInterval(rosterHeartbeat);
  if (isHost) {
    rosterHeartbeat = setInterval(() => {
      if (game.mode === "lobby") broadcastRoster();
    }, 2000);
  }
}

function leaveRoom() {
  clearInterval(rosterHeartbeat);
  net.disconnect();
  roomPlayers = [];
  els.menuRoom.classList.add("hidden");
  els.menuHome.classList.remove("hidden");
}

els.btnCreateRoom.addEventListener("click", () => {
  sound.ensureContext();
  const code = generateRoomCode();
  enterRoomUI(code, true);
});

els.btnJoinRoom.addEventListener("click", () => {
  sound.ensureContext();
  const code = els.inputRoomCode.value.trim().toUpperCase();
  if (code.length < 3) {
    showLobbyStatus("Masukkan kode room terlebih dahulu (contoh: FZ482).");
    return;
  }
  enterRoomUI(code, false);
});

els.btnLeaveRoom.addEventListener("click", leaveRoom);

els.btnCopyCode.addEventListener("click", () => {
  navigator.clipboard?.writeText(net.roomCode || "").catch(() => {});
  els.btnCopyCode.textContent = "Tersalin!";
  setTimeout(() => (els.btnCopyCode.textContent = "Salin Kode"), 1500);
});

els.btnCopyLink.addEventListener("click", () => {
  const url = `${location.origin}${location.pathname}?room=${encodeURIComponent(net.roomCode || "")}`;
  navigator.clipboard?.writeText(url).catch(() => {});
  els.btnCopyLink.textContent = "✓ Link Tersalin!";
  setTimeout(() => (els.btnCopyLink.textContent = "🔗 Salin Link"), 1800);
});

function startHostOnlineMatch() {
  const botCount = parseInt(els.sliderBotsRoom.value, 10) || 0;
  // Ensure at least 2 total combatants
  const safeBots = roomPlayers.length + botCount < 2 ? 1 : botCount;
  const config = game.buildMatchConfig(roomPlayers, safeBots);
  lastModeWasSolo = false;
  net.broadcast({ t: "start", config });
  game.startMatch(config, false);
}

els.btnStartMatch.addEventListener("click", () => {
  sound.ensureContext();
  startHostOnlineMatch();
});

function startSoloOfflineMatch() {
  const botCount = parseInt(els.sliderBotsHome.value, 10) || 11;
  const me = { id: net.playerId, name: game.localName, skin: selectedSkin, isHost: true };
  const config = game.buildMatchConfig([me], botCount);
  lastModeWasSolo = true;
  game.startMatch(config, true);
}

els.btnPlaySolo.addEventListener("click", () => {
  sound.ensureContext();
  startSoloOfflineMatch();
});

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
  els.lobbyOverlay.classList.remove("hidden");
  game.returnToLobby();
}

els.btnBackLobby.addEventListener("click", goBackToLobby);
els.btnExitMatch.addEventListener("click", goBackToLobby);
els.btnSpectateLobby.addEventListener("click", goBackToLobby);
els.btnSpectateNext.addEventListener("click", () => game.cycleSpectate());

// Sound & Help buttons
function updateSoundBtns() {
  const icon = sound.muted ? "🔇" : "🔊";
  els.btnSoundLobby.textContent = icon;
  els.btnSoundHud.textContent = icon;
}
els.btnSoundLobby.addEventListener("click", () => { sound.toggleMute(); updateSoundBtns(); });
els.btnSoundHud.addEventListener("click", () => { sound.toggleMute(); updateSoundBtns(); });
els.btnControlsHelp.addEventListener("click", () => els.helpModal.classList.remove("hidden"));
els.btnCloseHelp.addEventListener("click", () => els.helpModal.classList.add("hidden"));

// Auto-fill invite room link ?room=XXXX
const urlParams = new URLSearchParams(window.location.search);
const inviteRoom = urlParams.get("room");
if (inviteRoom) {
  els.inputRoomCode.value = inviteRoom.toUpperCase().slice(0, 6);
  showLobbyStatus(`Kode Room ${els.inputRoomCode.value} terdeteksi dari link! Klik GABUNG untuk masuk.`);
}

// ==================== PC KEYBOARD & MOUSE CONTROLS ====================
document.addEventListener("keydown", (e) => {
  if (game.mode !== "match") return;
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;

  game.keys[e.code] = true;

  if (e.code === "Space" || e.code === "KeyF") {
    const p = game.getLocalPlayer();
    if (p && (p.state === "in_plane" || p.state === "skydiving")) {
      e.preventDefault();
      game.triggerDropAction();
    }
  }
  if (e.code === "KeyR") game.startReload();
  if (e.code === "KeyH") game.startHeal();
  if (e.code === "KeyG") game.deployGlooWall();
  if (e.code === "KeyE") game.tryPickupNearby(true);
  if (e.code === "KeyC") game.input.crouch = !game.input.crouch;
  if (e.code === "Digit1") game.switchWeaponSlot(0);
  if (e.code === "Digit2") game.switchWeaponSlot(1);
  if (e.code === "Digit3") game.switchWeaponSlot(2);
});

document.addEventListener("keyup", (e) => {
  game.keys[e.code] = false;
});

els.canvas.addEventListener("click", () => {
  if (game.mode !== "match" || touchEnabled || game.matchEnded) return;
  sound.ensureContext();
  if (document.pointerLockElement !== els.canvas && els.canvas.requestPointerLock) {
    els.canvas.requestPointerLock();
  }
});

document.addEventListener("pointerlockchange", () => {
  game.pointerLocked = document.pointerLockElement === els.canvas;
  if (game.mode === "match" && !touchEnabled) {
    els.pointerLockHint.classList.toggle("hidden", game.pointerLocked);
  }
});

document.addEventListener("mousemove", (e) => {
  if (game.mode !== "match") return;
  if (!game.pointerLocked) return;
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

document.addEventListener("contextmenu", (e) => {
  if (game.mode === "match") e.preventDefault();
});

// Clickable HUD buttons (work on both PC & Mobile)
els.btnDropAction.addEventListener("click", (e) => {
  e.stopPropagation();
  sound.ensureContext();
  game.triggerDropAction();
});
els.btnUseMedkit.addEventListener("click", (e) => {
  e.stopPropagation();
  game.startHeal();
});
els.btnUseGloo.addEventListener("click", (e) => {
  e.stopPropagation();
  game.deployGlooWall();
});
els.wslots.forEach((slotEl, idx) => {
  slotEl.addEventListener("click", (e) => {
    e.stopPropagation();
    game.switchWeaponSlot(idx);
  });
});

// ==================== MOBILE / TOUCH CONTROLS ====================
function updateTouchVisibility() {
  els.touchControls.classList.toggle("hidden", !touchEnabled || game.mode !== "match");
  if (touchEnabled) els.pointerLockHint.classList.add("hidden");
}

els.btnTouchToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  touchEnabled = !touchEnabled;
  updateTouchVisibility();
});

// Virtual Joystick
let joyTouchId = null;
let joyCenter = { x: 0, y: 0 };
const JOY_MAX = 42;

els.touchJoyZone.addEventListener("touchstart", (e) => {
  if (joyTouchId !== null) return;
  const t = e.changedTouches[0];
  joyTouchId = t.identifier;
  const rect = els.touchJoyBase.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  updateJoy(t.clientX, t.clientY);
}, { passive: false });

els.touchJoyZone.addEventListener("touchmove", (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      e.preventDefault();
      updateJoy(t.clientX, t.clientY);
    }
  }
}, { passive: false });

function resetJoy(e) {
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      joyTouchId = null;
      game.input.moveX = 0;
      game.input.moveZ = 0;
      game.input.sprint = false;
      els.touchJoyKnob.style.transform = "translate(0px, 0px)";
    }
  }
}
els.touchJoyZone.addEventListener("touchend", resetJoy);
els.touchJoyZone.addEventListener("touchcancel", resetJoy);

function updateJoy(cx, cy) {
  let dx = cx - joyCenter.x;
  let dy = cy - joyCenter.y;
  const dist = Math.hypot(dx, dy);
  if (dist > JOY_MAX) {
    dx = (dx / dist) * JOY_MAX;
    dy = (dy / dist) * JOY_MAX;
  }
  els.touchJoyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  game.input.moveX = dx / JOY_MAX;
  game.input.moveZ = dy / JOY_MAX;
  game.input.sprint = dist > JOY_MAX * 0.85 && dy < -15;
}

// Right-side Touch Look Drag
let lookTouchId = null;
let lastLook = { x: 0, y: 0 };

els.touchLookZone.addEventListener("touchstart", (e) => {
  if (lookTouchId !== null) return;
  const t = e.changedTouches[0];
  lookTouchId = t.identifier;
  lastLook = { x: t.clientX, y: t.clientY };
}, { passive: false });

els.touchLookZone.addEventListener("touchmove", (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      e.preventDefault();
      const dx = t.clientX - lastLook.x;
      const dy = t.clientY - lastLook.y;
      lastLook = { x: t.clientX, y: t.clientY };
      const sens = game.input.ads ? 0.0032 : 0.0055;
      game.camYaw -= dx * sens;
      game.camPitch = Math.max(-0.95, Math.min(1.15, game.camPitch + dy * sens));
    }
  }
}, { passive: false });

function resetLook(e) {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) lookTouchId = null;
  }
}
els.touchLookZone.addEventListener("touchend", resetLook);
els.touchLookZone.addEventListener("touchcancel", resetLook);

// Touch action buttons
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
  if (p && (p.state === "in_plane" || p.state === "skydiving")) {
    game.triggerDropAction();
  } else {
    game.input.jump = true;
  }
}, { passive: false });

els.touchCrouch.addEventListener("touchstart", (e) => {
  e.preventDefault();
  game.input.crouch = !game.input.crouch;
}, { passive: false });

els.touchReload.addEventListener("touchstart", (e) => {
  e.preventDefault();
  game.startReload();
}, { passive: false });
