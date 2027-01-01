// ALBAB FIRE ZONE v8.0 — Anti-Lag Mabar Netcode + 1v1 Clash Duel Scoreboard + Free Fire MAX Engine
import * as THREE from "../vendor/three.module.js";
import {
  MAP_RADIUS, PLANE_ALTITUDE, AUTO_CHUTE_AGL, BASE_MAX_HP, MAX_EP, DEFAULT_SETTINGS,
  SKINS, WEAPONS, POIS, ZONE_PHASES, BOT_NAMES, SCOPE_LEVELS, SCOPE_ORDER, VENDING_ITEMS, DUEL_LOADOUTS, createRNG,
} from "./config.js";

const ST_ENCODE = { playing: "p", skydiving: "s", parachuting: "c", driving: "d", in_plane: "a", dead: "x" };
const ST_DECODE = { p: "playing", s: "skydiving", c: "parachuting", d: "driving", a: "in_plane", x: "dead" };
function lerpAngle(cur, tgt, t) {
  let d = tgt - cur;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return cur + d * t;
}
import { IslandMap, getTerrainHeight } from "./map.js";
import {
  createCharacterRig, buildWeaponMesh, createCargoPlane, createVehicleBuggy,
  createAirdropCrate, createLootMesh, createTargetDummy, createSmokeCloud, ParticlePool,
} from "./entities.js";
import { getTextures, setTextureAnisotropy } from "./textures.js";
import { sound } from "./audio.js";

export class BattleRoyaleGame {
  constructor(canvas, minimapCanvas, fullmapCanvas, net, uiCallbacks) {
    this.canvas = canvas;
    this.minimapCanvas = minimapCanvas;
    this.minimapCtx = minimapCanvas.getContext("2d");
    this.fullmapCanvas = fullmapCanvas;
    this.fullmapCtx = fullmapCanvas.getContext("2d");
    this.net = net;
    this.ui = uiCallbacks;

    this.settings = { ...DEFAULT_SETTINGS };
    this.renderer = null;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(66, window.innerWidth / window.innerHeight, 0.14, 1180);
    this.scene.add(this.camera);
    this.fpWeaponGroup = new THREE.Group();
    this.fpWeaponGroup.visible = false;
    this.camera.add(this.fpWeaponGroup);
    const camLight = new THREE.PointLight(0xfff4df, 0.55, 7);
    camLight.position.set(0.3, 0.4, 0.5);
    this.camera.add(camLight);
    this.fpWeaponMesh = null;
    this.fpWeaponId = "";
    this.fpWeaponSkin = "";
    this.fpRecoilKick = 0;
    this.particles = new ParticlePool(this.scene);

    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());

    this.mode = "lobby"; // 'lobby' | 'match'
    this.isTrainingMode = false;
    this.isDuelMode = false;
    this.isOfflineSolo = false;
    this.isSquadMode = false;
    this.duel = {
      active: false, round: 1, targetWins: 5, phase: "fight", timer: 0,
      loadoutId: "sg_ar", pA: null, pB: null, scores: {},
    };
    this.localId = net.playerId;
    this.localName = "ALBAB_Player";
    this.localSkin = 0;
    this.weaponSkinId = "default";
    this.lobbyWeaponId = "GROZA";

    this.map = null;
    this.plane = null;
    this.planeData = null;
    this.combatants = new Map();
    this.lootItems = new Map();
    this.vehicles = new Map();
    this.airdrops = new Map();
    this.dummies = [];
    this.grenades = [];
    this.explosions = [];
    this.smokes = [];
    this.tracers = [];
    this.radarPings = [];

    this.zone = {
      cx: 0, cz: 0, r: MAP_RADIUS + 20,
      nx: 0, nz: 0, nr: 152,
      phase: 0, timer: 28, shrinking: false,
      startCx: 0, startCz: 0, startR: MAP_RADIUS + 20,
      dps: 3,
    };

    this.keys = {};
    this.input = { moveX: 0, moveZ: 0, fire: false, ads: false, jump: false, crouch: false, prone: false, sprint: false, autoRun: false, diveFast: false };
    this.pointerLocked = false;
    this.camYaw = 0;
    this.camPitch = 0.18;
    this.currentFov = 66;

    // v7.0 Free Fire MAX Systems: EP, Match FF Coins, UAV Drone, Launch Pad, Prone, Drag-Headshot
    this.matchCoins = 300;
    this.uavTimer = 0;
    this.epRegenAcc = 0;
    this.launchTimer = 0;
    this.launchVx = 0;
    this.launchVz = 0;
    this.lastActiveGunSlot = 0;

    // v5.0 Fluid Movement, Tactical Slide, Multi-Tele Scope & 360° Free-Look
    this.moveVelX = 0;
    this.moveVelZ = 0;
    this.slideTimer = 0;
    this.slideCooldown = 0;
    this.slideDirX = 0;
    this.slideDirZ = 0;
    this.crouchBlend = 0;
    this.landDip = 0;
    this.wasOnGround = true;
    this.bobPhase = 0;
    this.lastIsSprinting = false;

    this.zoomLevel = "2x";
    this.holdBreath = false;
    this.scopeRange = 0;
    this.scopeEnemyLock = false;
    this.freeLookActive = false;
    this.freeLookYaw = 0;
    this.freeLookPitch = 0;

    this.inventory = { slots: [null, null, null], activeSlot: 2, medkits: 1, glooCount: 2, grenades: 2, smokes: 2 };
    this.fireCooldown = 0;
    this.reloadState = { active: false, timer: 0, duration: 1.5 };
    this.healState = { active: false, timer: 0, duration: 3.0 };
    this.skillState = { active: false, timer: 0, cooldown: 0, firstShotBoost: false };
    this.recoilPitch = 0;
    this.spreadBloom = 0;
    this.damageFlash = 0;
    this.screenShake = 0;
    this.damageArc = { timer: 0, angleDeg: 0 };

    this.stepSoundAcc = 0;
    this.engineSoundAcc = 0;
    this.heartbeatAcc = 0;
    this.auraHealAcc = 0;
    this.fpsFrameCount = 0;
    this.fpsLastCheck = performance.now();
    this.currentFps = 60;
    this.lastRenderTime = 0;

    this.matchStartTime = 0;
    this.firstBloodDone = false;
    this.airdropTimer = 24;
    this.airdropSeq = 1;
    this.stats = { kills: 0, headshots: 0, damage: 0, rank: 1 };
    this.matchEnded = false;
    this.spectateId = null;
    this.fullMapOpen = false;

    this.netTickAcc = 0;
    this.netSnapSeq = 0;
    this.hudSyncAcc = 0;
    this.mapSyncAcc = 0;
    this.lastSentState = null;
    this.lastSentTime = 0;
    this.zoneDamageAcc = 0;
    this.lobbyHeroRot = Math.PI;
    this.lobbyAutoSpin = true;
    this.lobbyEmbers = [];

    this._setupLobbyPreview();

    window.addEventListener("resize", () => this._onResize());
    this.lastTime = performance.now();
    this._loop = this._loop.bind(this);
    setTimeout(() => {
      try {
        const isHighDpiMobile = (("ontouchstart" in window) || navigator.maxTouchPoints > 0) && (window.devicePixelRatio || 1) >= 2;
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: !isHighDpiMobile, powerPreference: "high-performance" });
        if (THREE.ACESFilmicToneMapping !== undefined) {
          this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
          this.renderer.toneMappingExposure = 1.15;
        }
        if (THREE.SRGBColorSpace !== undefined) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        const maxAniso = this.renderer.capabilities ? Math.min(4, this.renderer.capabilities.getMaxAnisotropy()) : 2;
        setTextureAnisotropy(maxAniso);
        this._applyQuality();
        this.renderer.shadowMap.enabled = false;
      } catch (e) {
        console.warn("WebGL init warning:", e);
      }
      requestAnimationFrame(this._loop);
    }, 30);
  }

  vibrate(ms = 20) {
    if (this.settings.haptics && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (_e) {}
    }
  }

  applySettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    this._applyQuality();
  }

  _applyQuality() {
    if (!this.renderer) return;
    const dpr = window.devicePixelRatio || 1;
    const isMobile = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
    const pr = this.settings.quality === "low" ? Math.min(dpr, 0.9)
      : this.settings.quality === "medium" ? Math.min(dpr, 1.2)
      : Math.min(dpr, isMobile ? 1.5 : 2.0);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this._applyQuality();
  }

  rotateLobbyHero(deltaX) { this.lobbyAutoSpin = false; this.lobbyHeroRot += deltaX * 0.012; }

  setWeaponSkin(skinId) {
    this.weaponSkinId = skinId || "default";
    if (this.lobbyRig) this.lobbyRig.setWeapon(this.lobbyWeaponId, this.weaponSkinId);
    const lp = this.getLocalPlayer();
    if (lp && lp.rig) lp.rig.setWeapon(lp.weaponId, this.weaponSkinId);
    this.fpWeaponSkin = ""; // force refresh on FPP viewmodel
  }

  _refreshFpWeapon(weaponId) {
    if (this.fpWeaponId === weaponId && this.fpWeaponSkin === this.weaponSkinId && this.fpWeaponMesh) return;
    if (this.fpWeaponMesh) { this.fpWeaponGroup.remove(this.fpWeaponMesh); this.fpWeaponMesh = null; }
    this.fpWeaponId = weaponId;
    this.fpWeaponSkin = this.weaponSkinId;
    const mesh = buildWeaponMesh(weaponId, this.weaponSkinId);
    mesh.scale.setScalar(0.9);
    this.fpWeaponMesh = mesh;
    this.fpWeaponGroup.add(mesh);
  }

  getActiveScopeConfig() {
    const slot = this.inventory.slots[this.inventory.activeSlot];
    const w = slot ? WEAPONS[slot.id] : null;
    if (!w || w.isMelee) return SCOPE_LEVELS["1x"];
    const lvl = this.zoomLevel in SCOPE_LEVELS ? this.zoomLevel : (w.isSniper ? "8x" : "2x");
    return SCOPE_LEVELS[lvl] || SCOPE_LEVELS["2x"];
  }

  setZoomLevel(lvl) {
    if (!SCOPE_LEVELS[lvl]) return;
    this.zoomLevel = lvl;
    sound.playScopeZoom(lvl);
    this.vibrate(12);
    this._syncHud();
  }

  cycleZoomLevel(dir = 1) {
    const slot = this.inventory.slots[this.inventory.activeSlot];
    const w = slot ? WEAPONS[slot.id] : null;
    const allowed = (w && w.shape === "sg") ? ["1x", "2x"] : SCOPE_ORDER;
    const idx = allowed.indexOf(this.zoomLevel);
    const next = allowed[(idx + dir + allowed.length) % allowed.length];
    this.setZoomLevel(next);
  }

  setHoldBreath(active) {
    this.holdBreath = !!active;
    if (this.holdBreath) { sound.playUiTap(); this.vibrate(10); }
  }

  setFreeLook(active) {
    this.freeLookActive = !!active;
    if (this.freeLookActive) sound.playUiTap();
  }

  addFreeLookDelta(dx, dy) {
    this.freeLookYaw = Math.max(-Math.PI, Math.min(Math.PI, this.freeLookYaw - dx));
    this.freeLookPitch = Math.max(-0.75, Math.min(0.85, this.freeLookPitch + dy));
  }

  applyGyroDelta(dyaw, dpitch) {
    if (this.mode !== "match" || this.matchEnded) return;
    const mode = this.settings.gyroscope;
    if (mode === "off" || (mode === "ads" && !this.input.ads)) return;
    const sens = (this.settings.gyroSens || 100) / 100;
    const scopeMult = this.input.ads ? this.getActiveScopeConfig().sensMult : 1.0;
    this.camYaw += dyaw * sens * scopeMult;
    this.camPitch = Math.max(-0.95, Math.min(1.15, this.camPitch + dpitch * sens * scopeMult));
  }

  triggerCrouchOrSlide() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return;
    if (this.input.prone) { this.input.prone = false; this.input.crouch = true; sound.playUiTap(); return; }
    const horizSpd = Math.hypot(this.moveVelX, this.moveVelZ);
    const groundY = getTerrainHeight(p.x, p.z);
    const onGround = p.y <= groundY + 0.14 && p.vy <= 0.1;
    if (onGround && horizSpd > 6.2 && !this.input.crouch && this.slideCooldown <= 0 && !this.healState.active) {
      const len = horizSpd || 1;
      this.slideDirX = this.moveVelX / len;
      this.slideDirZ = this.moveVelZ / len;
      this.slideTimer = 0.58;
      this.slideCooldown = 1.25;
      this.input.crouch = false;
      this.vibrate(24);
      sound.playSlide();
      this.particles.burst(p.x, p.y + 0.18, p.z, 0xd8c9a8, 7, 4.2, 8, 0.36, 0.85);
      return;
    }
    this.input.crouch = !this.input.crouch;
    sound.playUiTap();
  }

  toggleProne() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return;
    this.input.prone = !this.input.prone;
    if (this.input.prone) { this.input.crouch = false; this.input.autoRun = false; this.slideTimer = 0; }
    sound.playUiTap();
    this.vibrate(14);
  }

  toggleAutoRun() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return;
    this.input.autoRun = !this.input.autoRun;
    if (this.input.autoRun) { this.input.crouch = false; this.input.prone = false; }
    sound.playUiTap();
  }

  quickSwapWeapon() {
    const cur = this.inventory.activeSlot;
    if (cur === 0 && this.inventory.slots[1]) this.switchWeaponSlot(1);
    else if (cur === 1 && this.inventory.slots[0]) this.switchWeaponSlot(0);
    else if (cur === 2) {
      if (this.inventory.slots[0]) this.switchWeaponSlot(0);
      else if (this.inventory.slots[1]) this.switchWeaponSlot(1);
    } else if (this.inventory.slots[2]) this.switchWeaponSlot(2);
  }

  // FREE FIRE SIGNATURE DRAG-SHOT / DRAG-HEADSHOT ASSIST!
  applyDragShotAim(dx, dy, baseSens, ySign = 1) {
    const dragMult = (this.settings.dragShotSens || 120) / 100;
    const effSens = baseSens * dragMult;
    this.camYaw -= dx * effSens;
    this.camPitch = Math.max(-0.95, Math.min(1.15, this.camPitch + dy * effSens * ySign));

    // When dragging UP while firing (dy < -1.2), apply Free Fire style smooth vertical Headshot Lock!
    if (dy < -1.2 && this.settings.aimAssist !== "off") {
      const p = this.getLocalPlayer();
      if (!p || !p.alive || p.state !== "playing") return;
      const camOrigin = this.camera.position, camDir = new THREE.Vector3();
      this.camera.getWorldDirection(camDir);
      let bestTarget = null, bestDot = 0.982;
      const candidates = this.isTrainingMode ? this.dummies : [...this.combatants.values()];
      for (const t of candidates) {
        if (!this.isTrainingMode && (!t.alive || t.id === this.localId || t.state === "in_plane" || this.isFriendly(p, t))) continue;
        const headY = this.isTrainingMode ? (t.y + 1.88) : (t.y + (t.crouch ? 1.24 : 1.68));
        const toHead = new THREE.Vector3(t.x - camOrigin.x, headY - camOrigin.y, t.z - camOrigin.z);
        const dist = toHead.length();
        if (dist > 140 || dist < 1.5) continue;
        toHead.divideScalar(dist);
        const dot = camDir.dot(toHead);
        if (dot > bestDot) { bestDot = dot; bestTarget = { x: t.x, y: headY, z: t.z }; }
      }
      if (bestTarget) {
        const dxH = bestTarget.x - camOrigin.x, dzH = bestTarget.z - camOrigin.z, dyH = bestTarget.y - camOrigin.y;
        const tgtYaw = Math.atan2(-dxH, -dzH);
        const tgtPitch = Math.max(-0.9, Math.min(0.9, -Math.atan2(dyH, Math.hypot(dxH, dzH))));
        let dYaw = tgtYaw - this.camYaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        const pull = Math.min(0.45, Math.abs(dy) * 0.025 * (this.settings.aimAssist === "high" ? 1.3 : 1.0));
        this.camYaw += dYaw * pull * 0.55;
        this.camPitch += (tgtPitch - this.camPitch) * pull;
      }
    }
  }

  buyVendingItem(itemId) {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return false;
    const item = VENDING_ITEMS.find((v) => v.id === itemId);
    if (!item) return false;
    if (!this.isTrainingMode && this.matchCoins < item.cost) {
      this.ui.flashStreak(`🪙 KOIN KURANG! Butuh ${item.cost} Koin Perang`);
      sound.playUiTap();
      return false;
    }
    if (!this.isTrainingMode) this.matchCoins -= item.cost;

    if (itemId === "gloo3") this.inventory.glooCount = Math.min(9, this.inventory.glooCount + 3);
    else if (itemId === "med2") { this.inventory.medkits = Math.min(9, this.inventory.medkits + 2); p.ep = Math.min(MAX_EP, (p.ep || 0) + 100); }
    else if (itemId === "vest3") { p.vestLv = 3; p.armor = 100; }
    else if (itemId === "uav") { this.uavTimer = 12.0; sound.playSkill("phantom_scan"); }
    else if (itemId === "groza") {
      this.inventory.slots[0] = { id: "GROZA", ammo: WEAPONS.GROZA.magSize, reserve: 140 };
      this.switchWeaponSlot(0);
    } else if (itemId === "awm") {
      this.inventory.slots[1] = { id: "AWM", ammo: WEAPONS.AWM.magSize, reserve: 25 };
      this.switchWeaponSlot(1);
    }
    sound.playBooyah();
    this.vibrate(25);
    this.ui.flashStreak(`🏪 TERBELI: ${item.icon} ${item.name}!`);
    this._syncHud();
    return true;
  }

  useLaunchPad(pad) {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || !pad) return;
    p.state = "skydiving";
    this.input.crouch = false; this.input.prone = false; this.input.autoRun = false;
    p.y += 3.2;
    p.vy = 34;
    this.launchTimer = 2.6;
    this.launchVx = -Math.sin(pad.yaw) * 38;
    this.launchVz = -Math.cos(pad.yaw) * 38;
    this.camYaw = pad.yaw;
    sound.playExplosion(12);
    sound.playParachuteOpen();
    this.vibrate(45);
    this.particles.burst(pad.x, pad.y + 1.0, pad.z, 0x00f0ff, 14, 10, 6, 0.55, 1.4);
    this.ui.flashStreak("🚀 MELONTAR DARI LAUNCH PAD ALBAB!");
  }

  setLobbyWeapon(weaponId) {
    this.lobbyWeaponId = weaponId;
    if (this.lobbyRig) this.lobbyRig.setWeapon(weaponId, this.weaponSkinId);
  }

  triggerLobbyEmote(type) {
    if (this.lobbyRig) {
      this.lobbyRig.triggerEmote(type);
      sound.playSkill(type === "jump" ? "viper_dash" : "aura_albab");
    }
  }

  _setupLobbyPreview() {
    this.mode = "lobby";
    this.isTrainingMode = false;
    this._clearMatchEntities();
    if (this.map) { this.map.dispose(); this.map = null; }
    if (this.lobbyStage) this.scene.remove(this.lobbyStage);

    const tex = getTextures();
    this.scene.background = new THREE.Color(0x112038);
    this.scene.fog = new THREE.FogExp2(0x112038, 0.022);

    this.lobbyStage = new THREE.Group();
    const hemi = new THREE.HemisphereLight(0xffe6ba, 0x243347, 1.25);
    const sun = new THREE.DirectionalLight(0xffd79a, 1.65); sun.position.set(6, 12, 10);
    const rim = new THREE.DirectionalLight(0x00e5ff, 0.95); rim.position.set(-8, 6, -7);
    const fireLight = new THREE.DirectionalLight(0xff5500, 0.7); fireLight.position.set(5, 2, -6);
    this.lobbyStage.add(hemi, sun, rim, fireLight);

    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 2.25, 0.36, 20),
      new THREE.MeshStandardMaterial({ map: tex.padTex, roughness: 0.4, metalness: 0.45 })
    );
    ped.position.y = -0.18;
    this.lobbyStage.add(ped);

    this.lobbyOuterRing = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.055, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffb800 }));
    this.lobbyOuterRing.rotation.x = Math.PI / 2; this.lobbyOuterRing.position.y = 0.03;
    this.lobbyStage.add(this.lobbyOuterRing);

    this.lobbyCyanRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.03, 6, 32), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.7 }));
    this.lobbyCyanRing.rotation.x = Math.PI / 2; this.lobbyCyanRing.position.y = -0.18;
    this.lobbyStage.add(this.lobbyCyanRing);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(42, 28), new THREE.MeshStandardMaterial({ color: 0x162133, roughness: 0.85 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.37;
    this.lobbyStage.add(floor);

    const crateMat = new THREE.MeshStandardMaterial({ map: tex.crateTex, roughness: 0.7 });
    const airdropMat = new THREE.MeshStandardMaterial({ map: tex.airdropTex, roughness: 0.45, metalness: 0.35 });
    [[-3.2, 0.5, -2.8], [3.4, 0.65, -3.4], [2.2, 0.38, -4.1]].forEach(([x, s, z]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(s * 2, s * 2, s * 2), crateMat);
      m.position.set(x, s - 0.36, z); m.rotation.y = x * 0.45; this.lobbyStage.add(m);
    });
    const bgDrop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), airdropMat);
    bgDrop.position.set(-2.6, 0.34, -4.4); bgDrop.rotation.y = 0.55; this.lobbyStage.add(bgDrop);

    // Dual War Fire Braziers flanking the Hero Pedestal for dramatic HD battle lobby feel!
    const brazierMat = new THREE.MeshStandardMaterial({ color: 0x1e2536, metalness: 0.72, roughness: 0.35 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff7b00 });
    const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xffe478 });
    this.lobbyFlames = [];
    [-2.85, 2.85].forEach((bx) => {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.2, 10), brazierMat);
      stand.position.set(bx, 0.24, -1.35);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.24, 0.28, 10), brazierMat);
      bowl.position.set(bx, 0.92, -1.35);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 8), flameMat);
      flame.position.set(bx, 1.32, -1.35);
      const core = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 7), flameCoreMat);
      core.position.set(bx, 1.22, -1.35);
      this.lobbyStage.add(stand, bowl, flame, core);
      this.lobbyFlames.push(flame, core);
    });
    const gridHelper = new THREE.GridHelper(32, 24, 0xffb800, 0x1f3254);
    gridHelper.position.y = -0.35;
    this.lobbyStage.add(gridHelper);

    this.lobbyEmbers = [];
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const emberGeo = new THREE.BoxGeometry(0.07, 0.07, 0.07);
    for (let i = 0; i < 26; i++) {
      const em = new THREE.Mesh(emberGeo, emberMat);
      em.position.set((Math.random() - 0.5) * 6, Math.random() * 4.5, (Math.random() - 0.5) * 5 - 1);
      em.userData = { spd: 0.45 + Math.random() * 0.85, drift: (Math.random() - 0.5) * 0.4 };
      this.lobbyStage.add(em); this.lobbyEmbers.push(em);
    }
    this.scene.add(this.lobbyStage);

    this.lobbyRig = createCharacterRig(this.localSkin, "", false, false);
    this.lobbyRig.setWeapon(this.lobbyWeaponId, this.weaponSkinId);
    this.lobbyRig.root.position.set(0, 0, 0);
    this.scene.add(this.lobbyRig.root);
    this.lobbyAngle = 0; this.lobbyHeroRot = Math.PI; this.lobbyAutoSpin = true;
  }

  setLocalProfile(name, skin) {
    this.localName = (name || "ALBAB_Player").trim().slice(0, 14) || "ALBAB_Player";
    this.localSkin = skin;
    if (this.mode === "lobby" && this.lobbyRig) {
      const pos = this.lobbyRig.root.position.clone();
      this.scene.remove(this.lobbyRig.root);
      this.lobbyRig = createCharacterRig(this.localSkin, "", false, false);
      this.lobbyRig.setWeapon(this.lobbyWeaponId, this.weaponSkinId);
      this.lobbyRig.root.position.copy(pos);
      this.scene.add(this.lobbyRig.root);
    } else if (this.mode === "match") {
      const lp = this.getLocalPlayer();
      if (lp && lp.rig) {
        const wasVis = lp.rig.root.visible;
        const pos = lp.rig.root.position.clone();
        const rotY = lp.rig.root.rotation.y;
        this.scene.remove(lp.rig.root);
        lp.skin = this.localSkin;
        lp.name = this.localName;
        lp.rig = createCharacterRig(this.localSkin, this.localName, false, false, false);
        lp.rig.setWeapon(lp.weaponId, this.weaponSkinId);
        lp.rig.root.position.copy(pos);
        lp.rig.root.rotation.y = rotY;
        lp.rig.root.visible = wasVis;
        this.scene.add(lp.rig.root);
        this._syncHud();
      }
    }
  }

  _clearMatchEntities() {
    this.fpWeaponGroup.visible = false;
    this.slideTimer = 0; this.slideCooldown = 0; this.moveVelX = 0; this.moveVelZ = 0;
    this.freeLookActive = false; this.freeLookYaw = 0; this.freeLookPitch = 0; this.holdBreath = false;
    this.input.prone = false; this.input.crouch = false; this.input.autoRun = false;
    this.uavTimer = 0; this.launchTimer = 0;
    if (this.lobbyStage) { this.scene.remove(this.lobbyStage); this.lobbyStage = null; }
    if (this.lobbyRig) { this.scene.remove(this.lobbyRig.root); this.lobbyRig = null; }
    if (this.plane) { this.scene.remove(this.plane.mesh); this.plane = null; }
    for (const c of this.combatants.values()) if (c.rig) this.scene.remove(c.rig.root);
    this.combatants.clear();
    for (const item of this.lootItems.values()) if (item.meshObj) this.scene.remove(item.meshObj.group);
    this.lootItems.clear();
    for (const v of this.vehicles.values()) if (v.obj) this.scene.remove(v.obj.mesh);
    this.vehicles.clear();
    for (const ad of this.airdrops.values()) if (ad.obj) this.scene.remove(ad.obj.group);
    this.airdrops.clear();
    for (const d of this.dummies) this.scene.remove(d.mesh);
    this.dummies = [];
    for (const gr of this.grenades) this.scene.remove(gr.mesh);
    this.grenades = [];
    for (const ex of this.explosions) this.scene.remove(ex.group);
    this.explosions = [];
    for (const sm of this.smokes) this.scene.remove(sm.obj.group);
    this.smokes = [];
    for (const tr of this.tracers) this.scene.remove(tr.line);
    this.tracers = [];
    this.particles.clear();
    this.radarPings = [];
  }

  returnToLobby() {
    this.matchEnded = false; this.spectateId = null; this.fullMapOpen = false;
    this.isTrainingMode = false; this.isDuelMode = false; this.duel.active = false;
    if (document.pointerLockElement) document.exitPointerLock();
    this._setupLobbyPreview();
  }

  // ==================== 1v1 CLASH DUEL MODE (SCOREBOARD FIRST-TO-N WINS!) ====================
  buildDuelConfig(humanPlayers, targetWins = 5, loadoutId = "sg_ar") {
    const seed = Math.floor(Math.random() * 999999) + 1000;
    const p1 = humanPlayers[0] || { id: this.net.playerId, name: this.localName, skin: this.localSkin };
    const p2 = humanPlayers[1] || { id: "bot_duel_pro", name: "ALBAB_PRO_BOT", skin: (p1.skin + 2) % SKINS.length, isBot: true };
    return {
      isDuel: true,
      seed,
      targetWins: targetWins || 5,
      loadoutId: loadoutId || "sg_ar",
      fighters: [
        { id: p1.id, name: p1.name, skin: p1.skin || 0, isBot: !!p1.isBot, team: p1.id },
        { id: p2.id, name: p2.name, skin: p2.skin || 1, isBot: !!p2.isBot, team: p2.id },
      ],
    };
  }

  selectDuelLoadout(loadoutId) {
    const ld = DUEL_LOADOUTS.find((l) => l.id === loadoutId);
    if (!ld || !this.isDuelMode) return;
    this.duel.loadoutId = ld.id;
    const w0 = WEAPONS[ld.slot0], w1 = WEAPONS[ld.slot1];
    this.inventory.slots = [
      { id: w0.id, ammo: w0.magSize, reserve: w0.startReserve },
      { id: w1.id, ammo: w1.magSize, reserve: w1.startReserve },
      { id: "KATANA", ammo: 1, reserve: 999 },
    ];
    this.inventory.activeSlot = 0;
    const lp = this.getLocalPlayer();
    if (lp) { lp.weaponId = w0.id; lp.rig.setWeapon(w0.id, this.weaponSkinId); }
    sound.playWeaponEquip();
    this._syncHud(true);
  }

  startDuelMatch(config, isOfflineSolo = false) {
    this.isOfflineSolo = isOfflineSolo;
    this.isTrainingMode = false;
    this.isDuelMode = true;
    this.isSquadMode = false;
    this.localId = this.net.playerId;
    this.mode = "match";
    this.matchEnded = false;
    this.spectateId = null;
    this.fullMapOpen = false;
    this.matchStartTime = performance.now();
    this.firstBloodDone = false;
    this.stats = { kills: 0, headshots: 0, damage: 0, rank: 1 };
    this.matchCoins = 500;

    this._clearMatchEntities();
    if (this.map) this.map.dispose();
    this.map = new IslandMap(this.scene, config.seed || 888888);

    const [fA, fB] = config.fighters;
    this.duel = {
      active: true,
      round: 1,
      targetWins: config.targetWins || 5,
      phase: "countdown",
      timer: 3.0,
      loadoutId: config.loadoutId || "sg_ar",
      pA: { id: fA.id, name: fA.name },
      pB: { id: fB.id, name: fB.name },
      scores: { [fA.id]: 0, [fB.id]: 0 },
    };

    for (const u of [fA, fB]) {
      const isLocal = u.id === this.localId;
      const rig = createCharacterRig(u.skin, u.name, !isLocal, u.isBot, false);
      const unitMaxHp = (u.skin % SKINS.length) === 4 ? BASE_MAX_HP + 25 : BASE_MAX_HP;
      this.scene.add(rig.root);
      this.combatants.set(u.id, {
        id: u.id, name: u.name, skin: u.skin, isBot: !!u.isBot, isLocal,
        team: u.id, isTeammate: false, alive: true, state: "playing", vehicleId: null,
        x: 0, y: 15, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0,
        tx: 0, ty: 15, tz: 0, tyaw: 0, tvx: 0, tvz: 0,
        hp: unitMaxHp, maxHp: unitMaxHp, ep: 100, armor: 100, vestLv: 3, weaponId: "M4A1", crouch: false, prone: false,
        activeSkill: "", skillTimer: 0, rig,
        aiTimer: 0, aiFireCd: 0, aiStrafeDir: 1, aiTargetPos: null, aiGlooUsed: false, aiScanCd: 0, kills: 0,
      });
    }

    this._resetDuelRoundPositions(1);
    this.ui.onMatchStarted(2, this.getLocalHero(), false, this.duel);
    this.ui.flashStreak(`🥊 DUEL 1v1 • RONDE 1 (TARGET ${this.duel.targetWins} POIN)`);
    this._syncHud(true);
  }

  _resetDuelRoundPositions(roundNum) {
    if (this.map) this.map.clearGlooWalls();
    for (const gr of this.grenades) this.scene.remove(gr.mesh);
    this.grenades = [];
    for (const sm of this.smokes) this.scene.remove(sm.obj.group);
    this.smokes = [];

    this.duel.round = roundNum;
    this.duel.phase = "countdown";
    this.duel.timer = 3.0;
    this.reloadState.active = false;
    this.healState.active = false;
    this.skillState = { active: false, timer: 0, cooldown: 0, firstShotBoost: false };
    this.input.fire = false; this.input.ads = false; this.input.crouch = false; this.input.prone = false; this.input.autoRun = false;

    // Tight Clash Arena Safe Zone centered on ALBAB PEAK!
    this.zone = {
      cx: 0, cz: 0, r: 66, nx: 0, nz: 0, nr: 14,
      phase: 0, timer: 32, shrinking: false, startCx: 0, startCz: 0, startR: 66, dps: 8,
    };
    this.map.updateSafeZoneVisual(0, 0, 66);

    const swap = (roundNum % 2) === 0;
    const spA = swap ? { x: 24, z: 4, yaw: Math.PI / 2 } : { x: -24, z: -4, yaw: -Math.PI / 2 };
    const spB = swap ? { x: -24, z: -4, yaw: -Math.PI / 2 } : { x: 24, z: 4, yaw: Math.PI / 2 };

    const ld = DUEL_LOADOUTS.find((l) => l.id === this.duel.loadoutId) || DUEL_LOADOUTS[0];
    const w0 = WEAPONS[ld.slot0], w1 = WEAPONS[ld.slot1];
    this.inventory = {
      slots: [
        { id: w0.id, ammo: w0.magSize, reserve: w0.startReserve },
        { id: w1.id, ammo: w1.magSize, reserve: w1.startReserve },
        { id: "KATANA", ammo: 1, reserve: 999 },
      ],
      activeSlot: 0,
      medkits: 2,
      glooCount: 5,
      grenades: 1,
      smokes: 1,
    };

    const list = [
      [this.duel.pA.id, spA],
      [this.duel.pB.id, spB],
    ];
    for (const [id, sp] of list) {
      const c = this.combatants.get(id);
      if (!c) continue;
      const gy = getTerrainHeight(sp.x, sp.z);
      c.alive = true; c.state = "playing"; c.hp = c.maxHp; c.ep = 100; c.armor = 100; c.vestLv = 3;
      c.crouch = false; c.prone = false; c.activeSkill = ""; c.skillTimer = 0; c.aiGlooUsed = false;
      c.x = sp.x; c.y = gy; c.z = sp.z; c.vx = 0; c.vy = 0; c.vz = 0; c.yaw = sp.yaw;
      c.tx = sp.x; c.ty = gy; c.tz = sp.z; c.tyaw = sp.yaw; c.tvx = 0; c.tvz = 0;
      c.weaponId = c.isLocal ? w0.id : (roundNum % 2 === 0 ? "M4A1" : "MP40");
      c.rig.setWeapon(c.weaponId, c.isLocal ? this.weaponSkinId : "default");
      c.rig.setSkillFX("");
      c.rig.root.position.set(c.x, c.y, c.z);
      c.rig.root.rotation.y = c.yaw;
      c.rig.root.visible = true;
      if (c.isLocal) {
        this.camYaw = sp.yaw; this.camPitch = 0.05;
        this.moveVelX = 0; this.moveVelZ = 0;
      }
    }
    this.ui.updateDuelScoreboard(this.duel, this.localId);
    sound.playWeaponEquip();
  }

  buildMatchConfig(humanPlayers, botCount, isSquadMode = false) {
    const seed = Math.floor(Math.random() * 999999) + 1000;
    const rng = createRNG(seed);
    const ang = rng() * Math.PI * 2;
    const offset = (rng() - 0.5) * 75;
    const perpX = -Math.sin(ang) * offset, perpZ = Math.cos(ang) * offset;
    const span = MAP_RADIUS + 140;
    const plane = {
      sx: -Math.cos(ang) * span + perpX, sz: -Math.sin(ang) * span + perpZ,
      ex: Math.cos(ang) * span + perpX, ez: Math.sin(ang) * span + perpZ,
      duration: 28, elapsed: 0,
    };

    const bots = [];
    const used = new Set();
    for (let i = 0; i < botCount; i++) {
      let bName = BOT_NAMES[i % BOT_NAMES.length];
      if (used.has(bName)) bName = bName + (i + 1);
      used.add(bName);
      bots.push({ id: "bot_" + i, name: bName, skin: Math.floor(rng() * 6), isBot: true, team: "bot_" + i, jumpT: 0.14 + rng() * 0.68 });
    }
    const zAng = rng() * Math.PI * 2, zDist = rng() * 55;
    const players = humanPlayers.map((p) => ({ ...p, team: isSquadMode ? "SQUAD_ALBAB" : p.id }));
    return { seed, isSquadMode, plane, players, bots, initZone: { nx: Math.cos(zAng) * zDist, nz: Math.sin(zAng) * zDist } };
  }

  // ==================== TRAINING GROUND MODE (ALL 12 WEAPONS + TARGET DUMMIES!) ====================
  startTrainingGround() {
    this.isOfflineSolo = true;
    this.isTrainingMode = true;
    this.isDuelMode = false;
    this.duel.active = false;
    this.isSquadMode = false;
    this.localId = this.net.playerId;
    this.mode = "match";
    this.matchEnded = false;
    this.spectateId = null;
    this.fullMapOpen = false;
    this.matchStartTime = performance.now();
    this.stats = { kills: 0, headshots: 0, damage: 0, rank: 1 };

    this._clearMatchEntities();
    if (this.map) this.map.dispose();
    this.map = new IslandMap(this.scene, 777777);
    this._spawnVehicles();

    // Park a bonus Buggy right beside ALBAB PEAK training pad!
    const bObj = createVehicleBuggy();
    const by = getTerrainHeight(10, 6);
    bObj.mesh.position.set(10, by, 6); bObj.mesh.rotation.y = 0.6;
    this.scene.add(bObj.mesh);
    this.vehicles.set("veh_train", { id: "veh_train", x: 10, y: by, z: 6, yaw: 0.6, tx: 10, tz: 6, tyaw: 0.6, speed: 0, driverId: null, obj: bObj });

    // Line up ALL 11 ranged weapons in a neat glowing semicircle right at ALBAB PEAK!
    const allGuns = ["M4A1", "AK47", "SCAR", "GROZA", "MP40", "UMP", "P90", "M1887", "M1014", "AWM", "DEAGLE"];
    allGuns.forEach((wId, idx) => {
      const lx = -12 + idx * 2.4;
      const lz = -7;
      const ly = getTerrainHeight(lx, lz) + 0.35;
      const item = { id: "tr_" + wId, type: "weapon", weaponId: wId, x: lx, y: ly, z: lz, respawnable: true };
      const meshObj = createLootMesh(item);
      this.scene.add(meshObj.group);
      this.lootItems.set(item.id, { ...item, meshObj });
    });

    // Spawn 8 Shooting Range Target Dummies at 16m, 28m, 45m, 70m!
    const dummyCoords = [[-9, -18], [-3, -18], [3, -18], [9, -18], [-6, -32], [6, -32], [-4, -50], [4, -68]];
    dummyCoords.forEach(([dx, dz], idx) => {
      const dy = getTerrainHeight(dx, dz);
      const mesh = createTargetDummy();
      mesh.position.set(dx, dy, dz);
      this.scene.add(mesh);
      this.dummies.push({ id: "dum_" + idx, x: dx, y: dy, z: dz, baseX: dx, hp: 200, movePhase: idx * 1.1, moving: idx >= 4, mesh });
    });

    const myHero = this.getLocalHero();
    const maxHp = myHero.id === 4 ? BASE_MAX_HP + 25 : BASE_MAX_HP;
    const rig = createCharacterRig(this.localSkin, this.localName, false, false, false);
    rig.setWeapon("M4A1", this.weaponSkinId);
    const sy = getTerrainHeight(0, 4);
    rig.root.position.set(0, sy, 4);
    this.scene.add(rig.root);

    this.inventory = {
      slots: [
        { id: "M4A1", ammo: WEAPONS.M4A1.magSize, reserve: 999 },
        { id: "AWM", ammo: WEAPONS.AWM.magSize, reserve: 999 },
        { id: "KATANA", ammo: 1, reserve: 999 },
      ],
      activeSlot: 0,
      medkits: 99, glooCount: 99, grenades: 99, smokes: 99,
    };
    this.reloadState = { active: false, timer: 0, duration: 1.5 };
    this.healState = { active: false, timer: 0, duration: 3.0 };
    this.skillState = { active: false, timer: 0, cooldown: 0, firstShotBoost: false };

    this.matchCoins = 2000;
    this.combatants.set(this.localId, {
      id: this.localId, name: this.localName, skin: this.localSkin, isBot: false, isLocal: true,
      team: this.localId, isTeammate: false, alive: true, state: "playing", vehicleId: null,
      x: 0, y: sy, z: 4, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0,
      tx: 0, ty: sy, tz: 4, tyaw: 0, hp: maxHp, maxHp, ep: MAX_EP, armor: 100, vestLv: 3, weaponId: "M4A1", crouch: false, prone: false,
      activeSkill: "", skillTimer: 0, rig, kills: 0,
    });

    this.camYaw = 0; this.camPitch = 0.08;
    this.ui.onMatchStarted(this.dummies.length, myHero, true);
    this.ui.flashStreak("🎯 TRAINING GROUND — UJI 12 SENJATA!");
    this._syncHud();
  }

  // ==================== BATTLE ROYALE MATCH START ====================
  startMatch(config, isOfflineSolo = false) {
    if (config && config.isDuel) { this.startDuelMatch(config, isOfflineSolo); return; }
    this.isOfflineSolo = isOfflineSolo;
    this.isTrainingMode = false;
    this.isDuelMode = false;
    this.duel.active = false;
    this.isSquadMode = !!config.isSquadMode;
    this.localId = this.net.playerId;
    this.mode = "match";
    this.matchEnded = false;
    this.spectateId = null;
    this.fullMapOpen = false;
    this.matchStartTime = performance.now();
    this.firstBloodDone = false;
    this.airdropTimer = 22;
    this.airdropSeq = 1;
    this.stats = { kills: 0, headshots: 0, damage: 0, rank: 1 };

    this._clearMatchEntities();
    if (this.map) this.map.dispose();
    this.map = new IslandMap(this.scene, config.seed);
    this._spawnMapLoot(config.seed);
    this._spawnVehicles();

    this.planeData = { ...config.plane, elapsed: 0 };
    this.plane = createCargoPlane();
    this.plane.mesh.position.set(this.planeData.sx, PLANE_ALTITUDE, this.planeData.sz);
    const dx = this.planeData.ex - this.planeData.sx, dz = this.planeData.ez - this.planeData.sz;
    const planeYaw = Math.atan2(-dx, -dz);
    this.plane.mesh.rotation.y = planeYaw;
    this.scene.add(this.plane.mesh);

    this.zone = {
      cx: 0, cz: 0, r: MAP_RADIUS + 20,
      nx: config.initZone.nx, nz: config.initZone.nz, nr: ZONE_PHASES[0].targetRadius,
      phase: 0, timer: ZONE_PHASES[0].wait, shrinking: false,
      startCx: 0, startCz: 0, startR: MAP_RADIUS + 20, dps: ZONE_PHASES[0].dps,
    };
    this.map.updateSafeZoneVisual(this.zone.cx, this.zone.cz, this.zone.r);

    const myHero = this.getLocalHero();
    // Start with D-EAGLE (Slot 2) + KATANA ALBAB (Slot 3) so you can fight OR sprint immediately on touchdown!
    this.matchCoins = 300;
    this.inventory = {
      slots: [
        null,
        { id: "DEAGLE", ammo: WEAPONS.DEAGLE.magSize, reserve: 28 },
        { id: "KATANA", ammo: 1, reserve: 999 },
      ],
      activeSlot: 1,
      medkits: 2,
      glooCount: myHero.id === 0 ? 4 : 3,
      grenades: 2,
      smokes: 2,
    };
    this.reloadState = { active: false, timer: 0, duration: 1.5 };
    this.healState = { active: false, timer: 0, duration: 3.0 };
    this.skillState = { active: false, timer: 0, cooldown: 0, firstShotBoost: false };
    this.fireCooldown = 0;

    const myTeam = this.isSquadMode ? "SQUAD_ALBAB" : this.localId;
    const allUnits = [
      ...config.players.map((p) => ({ ...p, isBot: false })),
      ...config.bots.map((b) => ({ ...b, isBot: true })),
    ];

    for (const u of allUnits) {
      const isLocal = u.id === this.localId;
      const isTeammate = !isLocal && this.isSquadMode && u.team === myTeam;
      const rig = createCharacterRig(u.skin, u.name, !isLocal, u.isBot, isTeammate);
      rig.setWeapon("DEAGLE", isLocal ? this.weaponSkinId : "default");
      rig.root.visible = false;
      this.scene.add(rig.root);

      const unitMaxHp = (u.skin % SKINS.length) === 4 ? BASE_MAX_HP + 25 : BASE_MAX_HP;
      this.combatants.set(u.id, {
        id: u.id, name: u.name, skin: u.skin, isBot: !!u.isBot, isLocal,
        team: u.team || u.id, isTeammate,
        alive: true, state: "in_plane", vehicleId: null,
        x: this.planeData.sx, y: PLANE_ALTITUDE, z: this.planeData.sz,
        vx: 0, vy: 0, vz: 0, yaw: planeYaw, pitch: 0,
        tx: this.planeData.sx, ty: PLANE_ALTITUDE, tz: this.planeData.sz, tyaw: planeYaw, tvx: 0, tvz: 0,
        hp: unitMaxHp, maxHp: unitMaxHp, ep: 60, armor: 0, vestLv: 0, weaponId: "DEAGLE", crouch: false, prone: false,
        activeSkill: "", skillTimer: 0,
        rig, jumpT: u.jumpT || 0.4,
        aiTimer: 0, aiFireCd: 0, aiScanCd: 0, aiEnemyId: null, aiStrafeDir: Math.random() > 0.5 ? 1 : -1,
        aiTargetPos: null, aiGlooUsed: false, kills: 0,
      });
    }

    this.camYaw = planeYaw; this.camPitch = 0.25;
    this.ui.onMatchStarted(this.getAliveCount(), myHero, false);
    this._syncHud();
  }

  _spawnMapLoot(seed) {
    const rng = createRNG(seed + 555);
    const weaponPool = ["M4A1", "M4A1", "AK47", "SCAR", "MP40", "UMP", "P90", "M1887", "M1014", "AWM", "DEAGLE"];
    let idCounter = 1;
    for (const sp of this.map.lootSpawns) {
      const roll = rng();
      let item;
      if (roll < 0.36) item = { id: "l" + idCounter++, type: "weapon", weaponId: weaponPool[Math.floor(rng() * weaponPool.length)], x: sp.x, y: sp.y, z: sp.z };
      else if (roll < 0.52) item = { id: "l" + idCounter++, type: "ffcoin", amount: rng() < 0.35 ? 200 : 100, x: sp.x, y: sp.y, z: sp.z };
      else if (roll < 0.67) item = { id: "l" + idCounter++, type: "medkit", amount: 1, x: sp.x, y: sp.y, z: sp.z };
      else if (roll < 0.78) item = { id: "l" + idCounter++, type: "vest", level: rng() < 0.48 ? 1 : rng() < 0.8 ? 2 : 3, x: sp.x, y: sp.y, z: sp.z };
      else if (roll < 0.90) item = { id: "l" + idCounter++, type: "gloo", amount: 2, x: sp.x, y: sp.y, z: sp.z };
      else if (roll < 0.95) item = { id: "l" + idCounter++, type: "grenade", amount: 2, x: sp.x, y: sp.y, z: sp.z };
      else item = { id: "l" + idCounter++, type: "smoke", amount: 2, x: sp.x, y: sp.y, z: sp.z };
      const meshObj = createLootMesh(item);
      this.scene.add(meshObj.group);
      this.lootItems.set(item.id, { ...item, meshObj });
    }
  }

  _spawnVehicles() {
    this.map.vehicleSpawns.forEach((sp, i) => {
      const id = "veh_" + i;
      const obj = createVehicleBuggy();
      obj.mesh.position.set(sp.x, sp.y, sp.z); obj.mesh.rotation.y = sp.yaw;
      this.scene.add(obj.mesh);
      this.vehicles.set(id, { id, x: sp.x, y: sp.y, z: sp.z, yaw: sp.yaw, tx: sp.x, tz: sp.z, tyaw: sp.yaw, speed: 0, driverId: null, obj });
    });
  }

  _spawnAirdrop(id, x, z) {
    if (this.airdrops.has(id)) return;
    const obj = createAirdropCrate();
    obj.group.position.set(x, 118, z);
    this.scene.add(obj.group);
    this.airdrops.set(id, { id, x, y: 118, z, landed: false, opened: false, obj });
    sound.playAirdropAlert();
    this.ui.flashAirdropAlert("📦 AIRDROP ALBAB JATUH! (GROZA ★ & AWM ★)");
  }

  get isAuthority() { return this.isOfflineSolo || this.net.isHost; }
  getLocalPlayer() { return this.combatants.get(this.localId) || null; }
  getLocalHero() { return SKINS[this.localSkin % SKINS.length] || SKINS[0]; }
  getAliveCount() {
    if (this.isTrainingMode) return this.dummies.length;
    let n = 0; for (const c of this.combatants.values()) if (c.alive) n++; return n;
  }
  isFriendly(a, b) { return !!(a && b && a.id !== b.id && this.isSquadMode && a.team === b.team); }

  // ==================== TACTILE DROP / PARACHUTE TRIGGER ====================
  triggerDropAction() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive) return;
    if (p.state === "in_plane") {
      p.state = "skydiving";
      p.rig.root.visible = true;
      p.vy = -14;
      this.vibrate(35);
      sound.playUiTap();
      sound.playParachuteOpen();
      this.ui.flashStreak("💨 TERJUN BEBAS DARI ALBAB-01!");
      this._syncHud();
    } else if (p.state === "skydiving") {
      p.state = "parachuting";
      this.input.diveFast = false;
      this.vibrate(40);
      sound.playParachuteOpen();
      this.ui.flashStreak("🪂 PARASUT ALBAB TERBUKA!");
      this._syncHud();
    }
  }

  activateHeroSkill() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return;
    if (this.skillState.active || this.skillState.cooldown > 0) return;

    const hero = this.getLocalHero(), sk = hero.skill;
    this.skillState = { active: true, timer: sk.duration, cooldown: this.isTrainingMode ? 6 : sk.cooldown, firstShotBoost: sk.id === "shadow_cloak" };
    p.activeSkill = sk.id; p.skillTimer = sk.duration; p.rig.setSkillFX(sk.id);
    this.vibrate(30);
    sound.playSkill(sk.id);
    this.particles.burst(p.x, p.y + 1.1, p.z, hero.primary, 12, 6, 4, 0.55, 1.3);
    this.ui.flashStreak(`${sk.icon} ${sk.name} AKTIF!`);
    if (!this.isOfflineSolo) {
      const msg = { t: "skill", id: p.id, skillId: sk.id, dur: sk.duration };
      if (this.net.isHost) this.net.broadcast(msg); else this.net.sendToHost(msg);
    }
    this._syncHud();
  }

  sendQuickChat(text) {
    this.ui.showQuickChat(this.localName, text);
    sound.playUiTap();
    if (!this.isOfflineSolo) {
      const msg = { t: "qchat", name: this.localName, text };
      if (this.net.isHost) this.net.broadcast(msg); else this.net.sendToHost(msg);
    }
  }

  toggleVehicle() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive) return;
    if (p.state === "driving" && p.vehicleId) {
      const v = this.vehicles.get(p.vehicleId);
      if (v) { v.driverId = null; v.speed = 0; p.x = v.x + Math.cos(v.yaw) * 2.5; p.z = v.z - Math.sin(v.yaw) * 2.5; p.y = getTerrainHeight(p.x, p.z); }
      p.vehicleId = null; p.state = "playing"; sound.playUiTap(); return;
    }
    if (p.state !== "playing") return;
    const nearV = this._findNearestVehicle(p);
    if (nearV && !nearV.driverId) {
      nearV.driverId = p.id; p.vehicleId = nearV.id; p.state = "driving";
      this.healState.active = false; this.input.ads = false;
      this.vibrate(25); sound.playPickup();
    }
  }

  _findNearestVehicle(p) {
    let best = null, bestD = 4.8;
    for (const v of this.vehicles.values()) {
      const d = Math.hypot(v.x - p.x, v.z - p.z);
      if (d < bestD && (!v.driverId || v.driverId === p.id)) { bestD = d; best = v; }
    }
    return best;
  }

  switchWeaponSlot(idx) {
    if (idx < 0 || idx > 2 || !this.inventory.slots[idx] || this.inventory.activeSlot === idx) return;
    this.inventory.activeSlot = idx;
    this.reloadState.active = false;
    const p = this.getLocalPlayer();
    const w = WEAPONS[this.inventory.slots[idx].id];
    if (w && w.isSniper) this.zoomLevel = "8x";
    else if (w && w.shape === "sg" && (this.zoomLevel === "4x" || this.zoomLevel === "8x")) this.zoomLevel = "1x";
    if (p) { p.weaponId = this.inventory.slots[idx].id; p.rig.setWeapon(p.weaponId, this.weaponSkinId); }
    sound.playWeaponEquip();
    this._syncHud();
  }

  startReload() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing" || this.reloadState.active) return;
    const slot = this.inventory.slots[this.inventory.activeSlot];
    if (!slot) return;
    const w = WEAPONS[slot.id];
    if (w.isMelee || slot.ammo >= w.magSize || (!w.infiniteReserve && slot.reserve <= 0)) return;
    const dur = w.reloadTime * (this.getLocalHero().id === 1 ? 0.78 : 1.0);
    this.reloadState = { active: true, timer: dur, duration: dur };
    p.rig.triggerReloadAnim(dur);
    sound.playReload();
  }

  startHeal() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return;
    if (this.healState.active) return;
    if (this.inventory.medkits <= 0) { this.ui.flashStreak("➕ MEDKIT HABIS! CARI LOOT!"); sound.playUiTap(); return; }
    if (p.hp >= p.maxHp) { this.ui.flashStreak("✓ HP SUDAH PENUH!"); sound.playUiTap(); return; }
    this.healState = { active: true, timer: 2.6, duration: 2.6 };
    this.vibrate(18);
    sound.playHealStart();
    this.particles.burst(p.x, p.y + 0.9, p.z, 0x2ee568, 5, 2.5, -2, 0.5, 0.8);
  }

  deployGlooWall() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return;
    if (this.inventory.glooCount <= 0) { this.ui.flashStreak("🧊 GLOO WALL HABIS! CARI LOOT!"); sound.playUiTap(); return; }
    if (!this.isTrainingMode) this.inventory.glooCount--;
    const dist = 3.7;
    const gx = p.x - Math.sin(this.camYaw) * dist, gz = p.z - Math.cos(this.camYaw) * dist;
    const gy = getTerrainHeight(gx, gz);
    const gid = "gw_" + this.localId + "_" + Date.now().toString(36);
    this.map.addGlooWall(gid, gx, gy, gz, this.camYaw);
    this.particles.burst(gx, gy + 1.2, gz, 0x5ce8ff, 8, 4.5, 10, 0.4, 1.1);
    this.vibrate(25); sound.playGlooWall();
    if (!this.isOfflineSolo) {
      const msg = { t: "gloo", id: gid, x: gx, y: gy, z: gz, yaw: this.camYaw };
      if (this.net.isHost) this.net.broadcast(msg); else this.net.sendToHost(msg);
    }
    this._syncHud();
  }

  throwGrenade() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing" || this.inventory.grenades <= 0) return;
    if (!this.isTrainingMode) this.inventory.grenades--;
    const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir);
    const ox = p.x, oy = p.y + 1.55, oz = p.z;
    const vx = dir.x * 23, vy = Math.max(4.5, dir.y * 23 + 6.5), vz = dir.z * 23;
    this._spawnGrenade(p.id, ox, oy, oz, vx, vy, vz, "frag");
    this.vibrate(18); sound.playPickup();
    if (!this.isOfflineSolo) {
      const msg = { t: "nade", kind: "frag", id: p.id, ox: +ox.toFixed(1), oy: +oy.toFixed(1), oz: +oz.toFixed(1), vx: +vx.toFixed(1), vy: +vy.toFixed(1), vz: +vz.toFixed(1) };
      if (this.net.isHost) this.net.broadcast(msg); else this.net.sendToHost(msg);
    }
    this._syncHud();
  }

  throwSmoke() {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing" || this.inventory.smokes <= 0) return;
    if (!this.isTrainingMode) this.inventory.smokes--;
    const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir);
    const ox = p.x, oy = p.y + 1.55, oz = p.z;
    const vx = dir.x * 19, vy = Math.max(3.8, dir.y * 19 + 5.2), vz = dir.z * 19;
    this._spawnGrenade(p.id, ox, oy, oz, vx, vy, vz, "smoke");
    this.vibrate(15); sound.playPickup();
    if (!this.isOfflineSolo) {
      const msg = { t: "nade", kind: "smoke", id: p.id, ox: +ox.toFixed(1), oy: +oy.toFixed(1), oz: +oz.toFixed(1), vx: +vx.toFixed(1), vy: +vy.toFixed(1), vz: +vz.toFixed(1) };
      if (this.net.isHost) this.net.broadcast(msg); else this.net.sendToHost(msg);
    }
    this._syncHud();
  }

  _spawnGrenade(ownerId, x, y, z, vx, vy, vz, kind = "frag") {
    const mesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({ color: kind === "smoke" ? 0xcbd5e1 : 0xff5500, emissive: kind === "smoke" ? 0x334155 : 0x661a00 })
    );
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.grenades.push({ ownerId, kind, x, y, z, vx, vy, vz, fuse: kind === "smoke" ? 1.4 : 2.0, mesh });
  }

  _spawnSmokeCloud(x, y, z) {
    sound.playSmokeHiss();
    const obj = createSmokeCloud();
    obj.group.position.set(x, y, z);
    obj.group.scale.setScalar(0.35);
    this.scene.add(obj.group);
    this.smokes.push({ obj, age: 0, maxAge: 9.5 });
  }

  _spawnExplosionFX(x, y, z) {
    const lp = this.getLocalPlayer();
    const dist = lp ? Math.hypot(x - lp.x, z - lp.z) : 40;
    sound.playExplosion(dist);
    if (dist < 45) { this.screenShake = Math.max(this.screenShake, (1 - dist / 45) * 0.45); this.vibrate(60); }
    this.particles.burst(x, y + 1.0, z, 0xff7700, 14, 12, 16, 0.65, 1.6);

    const group = new THREE.Group(); group.position.set(x, y + 0.8, z);
    const core = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffcc33, transparent: true, opacity: 0.95 }));
    const fire = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0.72 }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.3, 20), new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    group.add(core, fire, ring);
    this.scene.add(group);
    this.explosions.push({ group, core, fire, ring, age: 0, maxAge: 0.55 });
  }

  tryPickupNearby(manual = false) {
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return null;

    // 1. Free Fire Launch Pad (🚀)
    for (const pad of this.map.launchPads) {
      if (Math.hypot(pad.x - p.x, pad.z - p.z) < 3.9) {
        if (manual) this.useLaunchPad(pad);
        return { type: "launchpad", id: pad.id };
      }
    }

    // 2. ALBAB Arsenal Vending Machine (🏪)
    for (const vm of this.map.vendingMachines) {
      if (Math.hypot(vm.x - p.x, vm.z - p.z) < 4.2) {
        if (manual) this.ui.openVendingShop(this.matchCoins, this.isTrainingMode);
        return { type: "vending", id: vm.id, name: vm.name };
      }
    }

    // 3. Free Fire EP Mushrooms (🍄)
    for (const m of this.map.mushrooms.values()) {
      if (!m.eaten && Math.hypot(m.x - p.x, m.z - p.z) < 2.8) {
        const autoEat = this.settings.autoLoot && (p.ep || 0) < MAX_EP;
        if (manual || autoEat) {
          const ate = this.map.eatMushroom(m.id);
          if (ate) {
            p.ep = Math.min(MAX_EP, (p.ep || 0) + ate.epGain);
            sound.playHealComplete();
            this.vibrate(15);
            this.particles.burst(ate.x, ate.y + 0.5, ate.z, 0xffb800, 7, 3.5, 4, 0.45, 0.9);
            this.ui.flashStreak(`🍄 JAMUR LV.${ate.lv}: +${ate.epGain} EP!`);
            this._syncHud();
          }
          return null;
        }
        return { type: "mushroom", lv: m.lv, epGain: m.epGain };
      }
    }

    // 4. Airdrop Crate
    for (const ad of this.airdrops.values()) {
      if (ad.landed && !ad.opened && Math.hypot(ad.x - p.x, ad.z - p.z) < 4.2) {
        if (manual) this._claimAirdrop(ad);
        return { type: "airdrop", id: ad.id };
      }
    }

    let best = null, bestDist = 3.2;
    for (const item of this.lootItems.values()) {
      const d = Math.hypot(item.x - p.x, item.z - p.z);
      if (d < bestDist && Math.abs(item.y - p.y) < 3.0) { bestDist = d; best = item; }
    }
    if (!best) return null;

    let shouldAuto = false;
    if (this.settings.autoLoot && !best.respawnable) {
      if (best.type === "ffcoin") shouldAuto = true;
      else if (best.type === "medkit" && this.inventory.medkits < 8) shouldAuto = true;
      else if (best.type === "gloo" && this.inventory.glooCount < 8) shouldAuto = true;
      else if (best.type === "grenade" && this.inventory.grenades < 5) shouldAuto = true;
      else if (best.type === "smoke" && this.inventory.smokes < 5) shouldAuto = true;
      else if (best.type === "vest" && best.level > p.vestLv) shouldAuto = true;
      else if (best.type === "deathbox") shouldAuto = true;
      else if (best.type === "weapon") {
        const hasSame = this.inventory.slots.some((s) => s && s.id === best.weaponId);
        if (!hasSame && (!this.inventory.slots[0] || !this.inventory.slots[1])) shouldAuto = true;
      }
    }
    if (manual || shouldAuto) this._requestLootPickup(best);
    return best;
  }

  _claimAirdrop(ad) {
    if (ad.opened) return;
    if (this.isAuthority) {
      this._applyAirdropOpen(this.localId, ad.id);
      if (!this.isOfflineSolo) this.net.broadcast({ t: "adOpen", pid: this.localId, aid: ad.id });
    } else this.net.sendToHost({ t: "adReq", pid: this.localId, aid: ad.id });
  }

  _applyAirdropOpen(pid, aid) {
    const ad = this.airdrops.get(aid), p = this.combatants.get(pid);
    if (!ad || ad.opened || !p || !p.alive) return;
    ad.opened = true; ad.obj.smoke.visible = false;
    this.particles.burst(ad.x, ad.y + 1.5, ad.z, 0xffd700, 14, 7, 10, 0.6, 1.3);
    if (pid === this.localId) {
      sound.playBooyah(); this.vibrate(40);
      const w = WEAPONS[Math.random() < 0.65 ? "GROZA" : "AWM"];
      this.inventory.slots[0] = { id: w.id, ammo: w.magSize, reserve: w.startReserve };
      this.switchWeaponSlot(0);
      p.vestLv = 3; p.armor = 100;
      this.inventory.medkits = Math.min(8, this.inventory.medkits + 2);
      this.inventory.glooCount = Math.min(8, this.inventory.glooCount + 2);
      this.inventory.grenades = Math.min(6, this.inventory.grenades + 2);
      this.ui.flashAirdropAlert(`★ AIRDROP DIAMBIL: ${w.name} + VEST LV.3!`);
      this._syncHud();
    } else { p.vestLv = 3; p.armor = 100; p.weaponId = "GROZA"; p.rig.setWeapon("GROZA"); }
  }

  _requestLootPickup(item) {
    if (item.respawnable) {
      // Training ground weapon rack: equip without removing from rack!
      this._equipPickedWeapon(item.weaponId, true);
      sound.playPickup();
      this._syncHud();
      return;
    }
    if (this.isAuthority) {
      this._applyLootPickup(this.localId, item.id);
      if (!this.isOfflineSolo) this.net.broadcast({ t: "lootOk", pid: this.localId, lid: item.id });
    } else this.net.sendToHost({ t: "lootReq", pid: this.localId, lid: item.id });
  }

  _applyLootPickup(pid, lid) {
    const item = this.lootItems.get(lid), p = this.combatants.get(pid);
    if (!item || !p || !p.alive) return;
    this.scene.remove(item.meshObj.group);
    this.lootItems.delete(lid);
    if (pid === this.localId) {
      sound.playPickup();
      if (item.type === "ffcoin") { this.matchCoins += item.amount || 100; }
      else if (item.type === "medkit") this.inventory.medkits = Math.min(9, this.inventory.medkits + (item.amount || 1));
      else if (item.type === "gloo") this.inventory.glooCount = Math.min(9, this.inventory.glooCount + (item.amount || 2));
      else if (item.type === "grenade") this.inventory.grenades = Math.min(6, this.inventory.grenades + (item.amount || 2));
      else if (item.type === "smoke") this.inventory.smokes = Math.min(6, this.inventory.smokes + (item.amount || 2));
      else if (item.type === "vest") { const lv = item.level || 1; p.vestLv = Math.max(p.vestLv, lv); p.armor = lv === 1 ? 45 : lv === 2 ? 75 : 100; }
      else if (item.type === "deathbox") {
        this.matchCoins += 150;
        this.inventory.medkits = Math.min(9, this.inventory.medkits + 1);
        this.inventory.glooCount = Math.min(9, this.inventory.glooCount + 1);
        this.inventory.grenades = Math.min(6, this.inventory.grenades + 1);
        for (const s of this.inventory.slots) if (s && !WEAPONS[s.id].infiniteReserve) s.reserve += WEAPONS[s.id].magSize;
        if (item.weaponId && !WEAPONS[item.weaponId]?.isMelee && (!this.inventory.slots[0] || !this.inventory.slots[1])) this._equipPickedWeapon(item.weaponId);
      } else if (item.type === "weapon") this._equipPickedWeapon(item.weaponId);
      this._syncHud();
    } else {
      if (item.type === "vest") { const lv = item.level || 1; p.vestLv = Math.max(p.vestLv, lv); p.armor = lv === 1 ? 45 : lv === 2 ? 75 : 100; }
      else if (item.type === "weapon") { p.weaponId = item.weaponId; p.rig.setWeapon(item.weaponId); }
    }
  }

  _equipPickedWeapon(weaponId, forcePrimary = false) {
    const w = WEAPONS[weaponId];
    if (!w) return;
    const reserve = this.isTrainingMode ? 999 : w.startReserve;
    const existing = this.inventory.slots.find((s) => s && s.id === w.id);
    if (existing && !forcePrimary) { existing.reserve += w.magSize * 2; return; }
    if (!this.inventory.slots[0] || (forcePrimary && this.inventory.activeSlot !== 1)) {
      this.inventory.slots[0] = { id: w.id, ammo: w.magSize, reserve };
      this.switchWeaponSlot(0);
      const p = this.getLocalPlayer(); if (p) { p.weaponId = w.id; p.rig.setWeapon(w.id, this.weaponSkinId); }
    } else if (!this.inventory.slots[1] || this.inventory.slots[1].id === "DEAGLE") {
      this.inventory.slots[1] = { id: w.id, ammo: w.magSize, reserve };
      this.switchWeaponSlot(1);
      const p = this.getLocalPlayer(); if (p) { p.weaponId = w.id; p.rig.setWeapon(w.id, this.weaponSkinId); }
    } else {
      const idx = this.inventory.activeSlot === 1 ? 1 : 0;
      this.inventory.slots[idx] = { id: w.id, ammo: w.magSize, reserve };
      this.switchWeaponSlot(idx);
      const p = this.getLocalPlayer(); if (p) { p.weaponId = w.id; p.rig.setWeapon(w.id, this.weaponSkinId); }
    }
  }

  // ==================== AIM ASSIST ====================
  _applyAimAssist(dt) {
    if (this.settings.aimAssist === "off" || (!this.input.fire && !this.input.ads)) return;
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing") return;
    const camOrigin = this.camera.position, camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    const maxAngle = this.settings.aimAssist === "high" ? 0.14 : 0.085;
    const pullStrength = this.settings.aimAssist === "high" ? 9.5 : 5.5;
    let bestTarget = null, bestDot = Math.cos(maxAngle);

    const targets = this.isTrainingMode ? this.dummies : [...this.combatants.values()];
    for (const other of targets) {
      if (!this.isTrainingMode && (!other.alive || other.id === p.id || other.state === "in_plane" || this.isFriendly(p, other) || other.activeSkill === "shadow_cloak")) continue;
      const tgt = new THREE.Vector3(other.x, other.y + 1.35, other.z);
      const toT = tgt.sub(camOrigin); const dist = toT.length();
      if (dist > 110 || dist < 1.5) continue;
      toT.divideScalar(dist);
      const dot = camDir.dot(toT);
      if (dot > bestDot && this.map.raycastWorld(camOrigin, toT, dist).distance >= dist - 1.0) { bestDot = dot; bestTarget = toT; }
    }
    if (bestTarget) {
      const targetYaw = Math.atan2(-bestTarget.x, -bestTarget.z);
      const targetPitch = Math.asin(Math.max(-0.9, Math.min(0.9, -bestTarget.y)));
      let dyaw = targetYaw - this.camYaw;
      while (dyaw > Math.PI) dyaw -= Math.PI * 2; while (dyaw < -Math.PI) dyaw += Math.PI * 2;
      const step = Math.min(1, dt * pullStrength);
      this.camYaw += dyaw * step;
      this.camPitch += (targetPitch - this.camPitch) * step;
    }
  }

  // ==================== SHOOTING, KATANA SLASH & TRAINING DUMMIES ====================
  _fireLocalWeapon() {
    if (this.isDuelMode && this.duel.phase !== "fight") return;
    const p = this.getLocalPlayer();
    if (!p || !p.alive || p.state !== "playing" || this.reloadState.active) return;
    const slot = this.inventory.slots[this.inventory.activeSlot];
    if (!slot) return;
    const w = WEAPONS[slot.id];
    if (!w.isMelee && slot.ammo <= 0) { this.startReload(); return; }

    this.healState.active = false;
    if (!w.isMelee) slot.ammo--;

    const hero = this.getLocalHero();
    const isRage = p.activeSkill === "crimson_rage";
    this.fireCooldown = w.fireRate * (isRage ? 0.78 : 1.0);
    const proneRecoil = p.prone ? 0.58 : 1.0;
    this.recoilPitch += w.recoil * proneRecoil * (hero.id === 5 ? 0.8 : 1.0) * (this.input.ads ? (this.holdBreath ? 0.48 : 0.65) : 1.0);
    this.fpRecoilKick = Math.min(0.18, this.fpRecoilKick + (w.isSniper || w.shape === "sg" ? 0.14 : 0.055));
    this.spreadBloom = Math.min(0.05, this.spreadBloom + 0.0075);
    if (w.isSniper || w.shape === "sg") { this.screenShake = Math.max(this.screenShake, 0.14); this.vibrate(22); }
    else this.vibrate(8);

    sound.playShot(w.id, 0);
    p.rig.triggerMuzzleFlash();

    if (!w.isMelee && this.settings.quality !== "low") {
      this.particles.burst(p.x + Math.cos(p.yaw) * 0.45, p.y + 1.45, p.z - Math.sin(p.yaw) * 0.45, 0xfbbf24, 1, 2.2, 16, 0.35, 0.45);
    }

    const camOrigin = this.camera.position.clone(), camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    const camHit = this.map.raycastWorld(camOrigin, camDir, w.range);
    const aimPoint = camOrigin.clone().addScaledVector(camDir, camHit.distance);

    const muzzleOrigin = new THREE.Vector3(p.x, p.y + (p.crouch ? 1.05 : 1.45), p.z);
    const baseDir = aimPoint.sub(muzzleOrigin).normalize();
    const breathMult = (this.input.ads && this.holdBreath) ? 0.45 : 1.0;
    const spread = ((this.input.ads ? w.adsSpread : w.spread) + this.spreadBloom) * breathMult;
    const hitTotals = new Map();

    let dmgMult = isRage ? 1.28 : 1.0;
    if (this.skillState.firstShotBoost) { dmgMult *= 1.35; this.skillState.firstShotBoost = false; }
    const hsBonus = hero.id === 5 ? 1.2 : 1.0;

    for (let pel = 0; pel < w.pellets; pel++) {
      const dir = baseDir.clone();
      dir.x += (Math.random() - 0.5) * spread * 2;
      dir.y += (Math.random() - 0.5) * spread * 2;
      dir.z += (Math.random() - 0.5) * spread * 2;
      dir.normalize();

      const worldRes = this.map.raycastWorld(muzzleOrigin, dir, w.range);
      let maxT = worldRes.distance;
      let hitVictim = null, hitDummy = null, isHead = false;

      if (this.isTrainingMode) {
        for (const d of this.dummies) {
          const hT = this._raySphere(muzzleOrigin, dir, d.x, d.y + 1.88, d.z, 0.34);
          if (hT > 0 && hT < maxT) { maxT = hT; hitDummy = d; isHead = true; }
          const bT = this._rayCylinder(muzzleOrigin, dir, d.x, d.y + 0.5, d.z, 0.48, 1.3);
          if (bT > 0 && bT < maxT) { maxT = bT; hitDummy = d; isHead = false; }
        }
      } else {
        for (const other of this.combatants.values()) {
          if (!other.alive || other.id === this.localId || other.state === "in_plane" || this.isFriendly(p, other)) continue;
          const hTest = this._raySphere(muzzleOrigin, dir, other.x, other.y + (other.crouch ? 1.25 : 1.66), other.z, 0.36);
          if (hTest > 0 && hTest < maxT) { maxT = hTest; hitVictim = other; isHead = true; }
          const bTest = this._rayCylinder(muzzleOrigin, dir, other.x, other.y, other.z, 0.5, other.crouch ? 1.15 : 1.5);
          if (bTest > 0 && bTest < maxT) { maxT = bTest; hitVictim = other; isHead = false; }
        }
      }

      const endPos = muzzleOrigin.clone().addScaledVector(dir, maxT);
      if (!w.isMelee) this._spawnTracer(muzzleOrigin, endPos, w.tracerColor);

      if (pel === 0 && !this.isOfflineSolo && !w.isMelee) {
        const sMsg = { t: "shot", id: this.localId, wep: w.id, ox: +muzzleOrigin.x.toFixed(1), oy: +muzzleOrigin.y.toFixed(1), oz: +muzzleOrigin.z.toFixed(1), tx: +endPos.x.toFixed(1), ty: +endPos.y.toFixed(1), tz: +endPos.z.toFixed(1) };
        if (this.net.isHost) this.net.broadcast(sMsg); else this.net.sendToHost(sMsg);
      }

      if (hitDummy) {
        const dmg = Math.round(w.damage * dmgMult * (isHead ? w.headshotMult * hsBonus : 1));
        this.particles.burst(endPos.x, endPos.y, endPos.z, isHead ? 0xff2a3c : 0xffe066, 5, 5, 14, 0.25, 0.75);
        sound.playHit(isHead); this.ui.showHitmarker(isHead); this._showDamagePopup(endPos, dmg, isHead);
        hitDummy.hp -= dmg;
        if (hitDummy.hp <= 0) {
          hitDummy.hp = 200;
          this.stats.kills++;
          sound.playStreak();
          this.particles.burst(hitDummy.x, hitDummy.y + 1.4, hitDummy.z, 0xffb800, 10, 7, 14, 0.45, 1.0);
        }
      } else if (hitVictim) {
        this.particles.burst(endPos.x, endPos.y, endPos.z, isHead ? 0xff2a3c : 0xffe066, 4, 4.5, 14, 0.25, 0.7);
        const dmg = Math.round(w.damage * dmgMult * (isHead ? w.headshotMult * hsBonus : 1));
        const prev = hitTotals.get(hitVictim.id) || { dmg: 0, hs: false, pt: endPos };
        prev.dmg += dmg; if (isHead) prev.hs = true; prev.pt = endPos;
        hitTotals.set(hitVictim.id, prev);
      } else if (worldRes.collider && worldRes.collider.isBarrel) {
        const boom = this.map.damageBarrel(worldRes.collider.barrelId, w.damage * dmgMult);
        this.particles.burst(endPos.x, endPos.y, endPos.z, 0xff5500, 5, 5, 14, 0.25, 0.8);
        if (boom) {
          this._spawnExplosionFX(boom.x, boom.y, boom.z);
          this.ui.flashStreak("💥 BAREL MELEDAK!");
          if (!this.isOfflineSolo) {
            const bm = { t: "barrel", id: worldRes.collider.barrelId, x: +boom.x.toFixed(1), y: +boom.y.toFixed(1), z: +boom.z.toFixed(1) };
            if (this.net.isHost) this.net.broadcast(bm); else this.net.sendToHost(bm);
          }
          if (this.isAuthority) {
            for (const c of this.combatants.values()) {
              if (!c.alive || c.state === "in_plane") continue;
              const d = Math.hypot(c.x - boom.x, c.z - boom.z);
              if (d < 12.5) this._applyDamageAuthority(this.localId, c.id, Math.round(180 * (1 - d / 13.5)), false, "BAREL");
            }
            for (const [gid, gw] of [...this.map.glooWalls.entries()]) {
              const cx = (gw.collider.minX + gw.collider.maxX) / 2, cz = (gw.collider.minZ + gw.collider.maxZ) / 2;
              if (Math.hypot(cx - boom.x, cz - boom.z) < 11 && this.map.damageGlooWall(gid, 400)) sound.playGlooShatter();
            }
          }
        }
      } else if (worldRes.collider && worldRes.collider.isGloo) {
        const gId = worldRes.collider.glooId;
        const broke = this.map.damageGlooWall(gId, w.damage * dmgMult);
        this.particles.burst(endPos.x, endPos.y, endPos.z, 0x5ce8ff, broke ? 14 : 4, broke ? 8 : 4, 15, broke ? 0.5 : 0.25, broke ? 1.3 : 0.7);
        if (broke) sound.playGlooShatter();
        if (!this.isOfflineSolo) {
          const gm = { t: "glooHit", id: gId, dmg: Math.round(w.damage * dmgMult) };
          if (this.net.isHost) this.net.broadcast(gm); else this.net.sendToHost(gm);
        }
      } else if (worldRes.collider && !w.isMelee) {
        this.particles.burst(endPos.x, endPos.y, endPos.z, 0xe2e8f0, 3, 3.8, 14, 0.22, 0.55);
      }
    }

    for (const [vid, info] of hitTotals.entries()) {
      sound.playHit(info.hs);
      if (info.hs) { this.vibrate(30); this.stats.headshots++; }
      this.ui.showHitmarker(info.hs);
      this._showDamagePopup(info.pt, info.dmg, info.hs);
      this.stats.damage += info.dmg;
      if (this.isAuthority) this._applyDamageAuthority(this.localId, vid, info.dmg, info.hs, w.id);
      else this.net.sendToHost({ t: "hit", from: this.localId, to: vid, dmg: info.dmg, hs: info.hs, wep: w.id });
    }

    if (!w.isMelee && slot.ammo <= 0) this.startReload();
    this._syncHud();
  }

  _raySphere(ro, rd, cx, cy, cz, r) {
    const ocx = ro.x - cx, ocy = ro.y - cy, ocz = ro.z - cz;
    const b = ocx * rd.x + ocy * rd.y + ocz * rd.z;
    const c = ocx * ocx + ocy * ocy + ocz * ocz - r * r;
    const disc = b * b - c;
    if (disc < 0) return -1;
    const t = -b - Math.sqrt(disc);
    return t > 0.1 ? t : -1;
  }

  _rayCylinder(ro, rd, cx, cy, cz, r, h) {
    const ox = ro.x - cx, oz = ro.z - cz;
    const a = rd.x * rd.x + rd.z * rd.z;
    if (a < 1e-6) return -1;
    const b = 2 * (ox * rd.x + oz * rd.z), c = ox * ox + oz * oz - r * r;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return -1;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    if (t < 0.1) return -1;
    const hitY = ro.y + rd.y * t;
    return hitY >= cy && hitY <= cy + h ? t : -1;
  }

  _spawnTracer(start, end, color = 0xffe066) {
    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.92 }));
    this.scene.add(line);
    this.tracers.push({ line, ttl: 0.085 });
  }

  _showDamagePopup(worldPos, dmg, isHead) {
    const v = worldPos.clone().project(this.camera);
    if (v.z > 1) return;
    this.ui.spawnDamageNumber((v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight, dmg, isHead);
  }

  _triggerDirectionalArc(attackerId) {
    const lp = this.getLocalPlayer(), atk = this.combatants.get(attackerId);
    if (!lp || !atk) return;
    const angleToAtk = Math.atan2(-(atk.x - lp.x), -(atk.z - lp.z));
    this.damageArc = { timer: 0.85, angleDeg: (-(angleToAtk - this.camYaw) * 180) / Math.PI };
  }

  _applyDamageAuthority(attackerId, victimId, rawDmg, isHead, weaponId) {
    const victim = this.combatants.get(victimId), attacker = this.combatants.get(attackerId);
    if (!victim || !victim.alive) return;
    if (attacker && this.isFriendly(attacker, victim)) return;

    let effDmg = (victim.activeSkill === "cyber_dome" && weaponId !== "ZONE") ? Math.max(1, Math.round(rawDmg * 0.25)) : rawDmg;
    let hpDmg = effDmg;
    if (victim.armor > 0 && !isHead && weaponId !== "ZONE") {
      const absorbed = Math.min(victim.armor, Math.round(effDmg * 0.42));
      victim.armor -= absorbed; hpDmg = effDmg - absorbed;
      if (victim.armor <= 0) victim.vestLv = 0;
    }
    victim.hp = Math.max(0, victim.hp - hpDmg);

    if (victim.id === this.localId) {
      this.damageFlash = 0.45; this.screenShake = Math.max(this.screenShake, 0.12);
      this.vibrate(25); this._triggerDirectionalArc(attackerId);
    }
    if (!this.isOfflineSolo && this.net.isHost) {
      this.net.broadcast({ t: "dmg", from: attackerId, to: victimId, dmg: hpDmg, hs: isHead, hp: victim.hp, ar: victim.armor, wep: weaponId });
    }
    if (victim.hp <= 0) this._eliminateCombatant(attackerId, victimId, weaponId, isHead);
  }

  _spawnDeathBox(id, x, y, z, weaponId) {
    if (this.lootItems.has(id)) return;
    const item = { id, type: "deathbox", weaponId: weaponId || "M4A1", x, y: y + 0.1, z };
    const meshObj = createLootMesh(item);
    this.scene.add(meshObj.group);
    this.lootItems.set(id, { ...item, meshObj });
  }

  _eliminateCombatant(attackerId, victimId, weaponId, isHead) {
    const victim = this.combatants.get(victimId);
    if (!victim || !victim.alive) return;
    if (victim.vehicleId) { const v = this.vehicles.get(victim.vehicleId); if (v) v.driverId = null; victim.vehicleId = null; }

    const rankIfLocal = this.getAliveCount();
    victim.alive = false; victim.state = "dead"; victim.hp = 0; victim.rig.root.visible = false;
    const boxId = "db_" + victimId + "_" + Date.now().toString(36);
    const by = getTerrainHeight(victim.x, victim.z);
    this._spawnDeathBox(boxId, victim.x, by, victim.z, victim.weaponId);

    const attacker = this.combatants.get(attackerId);
    const killerName = attacker ? attacker.name : (weaponId === "ZONE" ? "ZONA BIRU" : "Eliminasi");
    let streakLabel = "";
    if (!this.firstBloodDone && attacker) { this.firstBloodDone = true; streakLabel = "🩸 FIRST BLOOD!"; }
    if (attacker && attacker.id !== victimId) {
      attacker.kills = (attacker.kills || 0) + 1;
      if ((attacker.skin % SKINS.length) === 3 && attacker.alive) attacker.hp = Math.min(attacker.maxHp, attacker.hp + 35);
      if (attacker.id === this.localId) {
        this.stats.kills++; sound.playStreak(); this.vibrate(45);
        if (this.stats.kills === 2) streakLabel = "🔥 DOUBLE KILL!";
        else if (this.stats.kills === 3) streakLabel = "⚡ TRIPLE KILL!";
        else if (this.stats.kills === 4) streakLabel = "💥 QUADRA KILL!";
        else if (this.stats.kills >= 5) streakLabel = `👑 ALBAB RAMPAGE (${this.stats.kills})!`;
        if (streakLabel) this.ui.flashStreak(streakLabel);
      }
    }

    const aliveLeft = this.getAliveCount();
    this.ui.pushKillFeed(killerName, victim.name, weaponId, isHead);

    if (!this.isOfflineSolo && this.net.isHost) {
      this.net.broadcast({
        t: "kill", killer: attackerId, killerName, victim: victimId, victimName: victim.name,
        wep: weaponId, hs: isHead, alive: aliveLeft,
        box: { id: boxId, x: +victim.x.toFixed(1), y: +by.toFixed(1), z: +victim.z.toFixed(1), wep: victim.weaponId },
      });
    }

    // 1v1 CLASH DUEL ROUND SCORING SYSTEM!
    if (this.isDuelMode && this.duel.active && this.isAuthority && !this.matchEnded) {
      if (this.duel.phase !== "fight") return;
      const otherFighter = this.duel.pA.id === victimId ? this.duel.pB : this.duel.pA;
      const winnerId = otherFighter.id;
      const winnerName = otherFighter.name;
      this.duel.scores[winnerId] = (this.duel.scores[winnerId] || 0) + 1;
      const scoreA = this.duel.scores[this.duel.pA.id] || 0;
      const scoreB = this.duel.scores[this.duel.pB.id] || 0;
      const matchOver = this.duel.scores[winnerId] >= this.duel.targetWins;
      this.duel.phase = matchOver ? "done" : "intermission";
      this.duel.timer = 2.6;

      if (!this.isOfflineSolo && this.net.isHost) {
        this.net.broadcast({
          t: "duelRound", scores: this.duel.scores, round: this.duel.round,
          roundWinnerId: winnerId, roundWinnerName: winnerName, matchOver,
        });
      }
      this._handleDuelRoundEnd(winnerId, winnerName, matchOver, scoreA, scoreB);
      this._syncHud(true);
      return;
    }

    if (victimId === this.localId) {
      this.stats.rank = rankIfLocal;
      if (document.pointerLockElement) document.exitPointerLock();
      if (aliveLeft > 1 && !this.isOfflineSolo) this._enterSpectate();
      else this._finishMatch(false);
    }

    if (this.isAuthority && !this.matchEnded) {
      const aliveTeams = new Set(); let lastAlive = null;
      for (const c of this.combatants.values()) if (c.alive) { aliveTeams.add(c.team); lastAlive = c; }
      if (aliveTeams.size <= 1) {
        const winTeam = lastAlive ? lastAlive.team : "";
        const winName = this.isSquadMode && winTeam === "SQUAD_ALBAB" ? "SQUAD ALBAB" : (lastAlive ? lastAlive.name : "-");
        if (!this.isOfflineSolo && this.net.isHost) this.net.broadcast({ t: "end", winnerId: lastAlive ? lastAlive.id : "", winnerTeam: winTeam, winnerName: winName });
        const lp = this.getLocalPlayer();
        const didWeWin = !!(lp && ((this.isSquadMode && winTeam === lp.team) || (lastAlive && lastAlive.id === this.localId)));
        if (didWeWin) { this.stats.rank = 1; this._finishMatch(true, winName); }
        else if (!this.matchEnded) this._finishMatch(false, winName);
      }
    }
    this._syncHud(true);
  }

  _handleDuelRoundEnd(winnerId, winnerName, matchOver, scoreA, scoreB) {
    this.ui.updateDuelScoreboard(this.duel, this.localId);
    const localWonRound = winnerId === this.localId;
    if (localWonRound) sound.playBooyah(); else sound.playZoneWarning();
    this.ui.flashStreak(localWonRound
      ? `🏆 RONDE ${this.duel.round} MENANG! (SKOR ${scoreA} - ${scoreB})`
      : `💀 RONDE ${this.duel.round}: ${winnerName} (${scoreA} - ${scoreB})`);
    if (matchOver) {
      this.stats.rank = localWonRound ? 1 : 2;
      setTimeout(() => {
        if (this.mode === "match" && !this.matchEnded) {
          this._finishMatch(localWonRound, winnerName, { scoreA, scoreB, pA: this.duel.pA.name, pB: this.duel.pB.name });
        }
      }, 1500);
    }
  }

  _enterSpectate() {
    for (const c of this.combatants.values()) if (c.alive) { this.spectateId = c.id; this.ui.showSpectate(c.name); return; }
    this._finishMatch(false);
  }

  cycleSpectate() {
    const aliveList = [...this.combatants.values()].filter((c) => c.alive);
    if (!aliveList.length) return;
    const next = aliveList[(aliveList.findIndex((c) => c.id === this.spectateId) + 1) % aliveList.length];
    this.spectateId = next.id; this.ui.showSpectate(next.name);
  }

  _finishMatch(isWin, winnerName = "", duelSummary = null) {
    if (this.matchEnded) return;
    this.matchEnded = true; this.spectateId = null; this.fullMapOpen = false;
    if (document.pointerLockElement) document.exitPointerLock();
    if (isWin) { sound.playBooyah(); this.vibrate([50, 40, 80]); }
    const elapsedSec = Math.floor((performance.now() - this.matchStartTime) / 1000);
    this.ui.showMatchEnd({ isWin, rank: this.stats.rank, kills: this.stats.kills, headshots: this.stats.headshots, damage: this.stats.damage, timeSec: elapsedSec, winnerName, duelSummary });
  }

  // ==================== LOW-LATENCY NETWORK HANDLER ====================
  handleNetworkMessage(msg) {
    if (this.mode !== "match") return;
    if (msg.t === "qchat") {
      this.ui.showQuickChat(msg.name, msg.text);
      if (this.net.isHost) this.net.broadcast(msg);
      return;
    }
    if (this.net.isHost) {
      if (msg.t === "cstate") {
        const c = this.combatants.get(msg.id);
        if (c && c.alive) {
          c.tx = msg.x; c.ty = msg.y; c.tz = msg.z; c.tyaw = msg.yaw;
          c.tvx = msg.vx || 0; c.tvz = msg.vz || 0;
          c.state = ST_DECODE[msg.st] || msg.st || "playing";
          c.crouch = !!msg.cr; c.prone = !!msg.pr; c.vehicleId = msg.vid || null;
          if (msg.wep && c.weaponId !== msg.wep) { c.weaponId = msg.wep; c.rig.setWeapon(msg.wep); }
          c.rig.root.visible = c.state !== "in_plane";
          if (c.vehicleId) { const v = this.vehicles.get(c.vehicleId); if (v) { v.tx = msg.x; v.tz = msg.z; v.tyaw = msg.yaw; v.driverId = c.id; } }
        }
      } else if (msg.t === "shot") { this._handleRemoteShot(msg); this.net.broadcast(msg); }
      else if (msg.t === "hit") this._applyDamageAuthority(msg.from, msg.to, msg.dmg, msg.hs, msg.wep);
      else if (msg.t === "lootReq") { if (this.lootItems.has(msg.lid)) { this._applyLootPickup(msg.pid, msg.lid); this.net.broadcast({ t: "lootOk", pid: msg.pid, lid: msg.lid }); } }
      else if (msg.t === "adReq") { this._applyAirdropOpen(msg.pid, msg.aid); this.net.broadcast({ t: "adOpen", pid: msg.pid, aid: msg.aid }); }
      else if (msg.t === "gloo") { this.map.addGlooWall(msg.id, msg.x, msg.y, msg.z, msg.yaw); this.net.broadcast(msg); }
      else if (msg.t === "glooHit") { if (this.map.damageGlooWall(msg.id, msg.dmg)) sound.playGlooShatter(); this.net.broadcast(msg); }
      else if (msg.t === "barrel") { if (this.map.damageBarrel(msg.id, 999)) this._spawnExplosionFX(msg.x, msg.y, msg.z); this.net.broadcast(msg); }
      else if (msg.t === "nade") { this._spawnGrenade(msg.id, msg.ox, msg.oy, msg.oz, msg.vx, msg.vy, msg.vz, msg.kind || "frag"); this.net.broadcast(msg); }
      else if (msg.t === "skill") { this._applyRemoteSkill(msg); this.net.broadcast(msg); }
      else if (msg.t === "heal") { const c = this.combatants.get(msg.id); if (c && c.alive) c.hp = Math.min(c.maxHp, c.hp + msg.amount); }
      return;
    }

    if (msg.t === "snap") {
      if (msg.z) {
        const [cx, cz, r, nx, nz, nr, ph, tm, sh] = msg.z;
        this.zone.cx = cx; this.zone.cz = cz; this.zone.r = r; this.zone.nx = nx; this.zone.nz = nz; this.zone.nr = nr;
        this.zone.phase = ph; this.zone.timer = tm; this.zone.shrinking = !!sh;
        this.map.updateSafeZoneVisual(cx, cz, r);
      }
      if (msg.v) {
        for (const row of msg.v) {
          const [vid, x, z, yaw, drv] = row; const v = this.vehicles.get(vid);
          if (v && drv !== this.localId) { v.tx = x; v.tz = z; v.tyaw = yaw; v.driverId = drv || null; }
        }
      }
      if (msg.p) {
        for (const row of msg.p) {
          const [id, x, y, z, yaw, stCode, hp, ar, wep, flags, vx, vz] = row;
          const c = this.combatants.get(id);
          if (!c) continue;
          const st = ST_DECODE[stCode] || stCode || "playing";
          if (id === this.localId) { c.hp = hp; c.armor = ar; }
          else {
            c.tx = x; c.ty = y; c.tz = z; c.tyaw = yaw; c.tvx = vx || 0; c.tvz = vz || 0;
            c.state = st; c.hp = hp; c.armor = ar;
            c.crouch = !!(flags & 1); c.prone = !!(flags & 2); c.alive = true;
            if (wep && c.weaponId !== wep) { c.weaponId = wep; c.rig.setWeapon(wep); }
            c.rig.root.visible = c.alive && c.state !== "in_plane";
          }
        }
      }
    } else if (msg.t === "duelRound") {
      this.duel.scores = msg.scores || this.duel.scores;
      this.duel.round = msg.round || this.duel.round;
      this.duel.phase = msg.matchOver ? "done" : "intermission";
      const sA = this.duel.scores[this.duel.pA.id] || 0, sB = this.duel.scores[this.duel.pB.id] || 0;
      this._handleDuelRoundEnd(msg.roundWinnerId, msg.roundWinnerName, !!msg.matchOver, sA, sB);
    } else if (msg.t === "duelNext") {
      this._resetDuelRoundPositions(msg.round || (this.duel.round + 1));
    } else if (msg.t === "shot") this._handleRemoteShot(msg);
    else if (msg.t === "dmg") {
      const victim = this.combatants.get(msg.to);
      if (victim) { victim.hp = msg.hp; victim.armor = msg.ar; if (victim.id === this.localId) { this.damageFlash = 0.45; this.screenShake = Math.max(this.screenShake, 0.12); this._triggerDirectionalArc(msg.from); } }
    } else if (msg.t === "kill") {
      const v = this.combatants.get(msg.victim);
      if (v) { v.alive = false; v.state = "dead"; v.hp = 0; v.rig.root.visible = false; }
      if (msg.box && !this.isDuelMode) this._spawnDeathBox(msg.box.id, msg.box.x, msg.box.y, msg.box.z, msg.box.wep);
      if (msg.killer === this.localId && msg.victim !== this.localId) { this.stats.kills++; sound.playStreak(); }
      this.ui.pushKillFeed(msg.killerName, msg.victimName, msg.wep, msg.hs);
      if (msg.victim === this.localId && !this.isDuelMode) {
        this.stats.rank = (msg.alive || 1) + 1;
        if (document.pointerLockElement) document.exitPointerLock();
        if (msg.alive > 1) this._enterSpectate(); else this._finishMatch(false);
      }
    } else if (msg.t === "lootOk") this._applyLootPickup(msg.pid, msg.lid);
    else if (msg.t === "adSpawn") this._spawnAirdrop(msg.id, msg.x, msg.z);
    else if (msg.t === "adOpen") this._applyAirdropOpen(msg.pid, msg.aid);
    else if (msg.t === "gloo") this.map.addGlooWall(msg.id, msg.x, msg.y, msg.z, msg.yaw);
    else if (msg.t === "glooHit") { if (this.map.damageGlooWall(msg.id, msg.dmg)) sound.playGlooShatter(); }
    else if (msg.t === "barrel") { if (this.map.damageBarrel(msg.id, 999)) this._spawnExplosionFX(msg.x, msg.y, msg.z); }
    else if (msg.t === "nade") this._spawnGrenade(msg.id, msg.ox, msg.oy, msg.oz, msg.vx, msg.vy, msg.vz, msg.kind || "frag");
    else if (msg.t === "skill") this._applyRemoteSkill(msg);
    else if (msg.t === "end") {
      const lp = this.getLocalPlayer();
      const won = msg.winnerId === this.localId || (this.isSquadMode && lp && msg.winnerTeam === lp.team);
      if (won) this.stats.rank = 1;
      this._finishMatch(won, msg.winnerName);
    }
  }

  _applyRemoteSkill(msg) {
    const c = this.combatants.get(msg.id);
    if (!c || !c.alive) return;
    c.activeSkill = msg.skillId; c.skillTimer = msg.dur || 5; c.rig.setSkillFX(msg.skillId);
  }

  _handleRemoteShot(msg) {
    const shooter = this.combatants.get(msg.id), lp = this.getLocalPlayer();
    sound.playShot(msg.wep, lp ? Math.hypot(msg.ox - lp.x, msg.oz - lp.z) : 50);
    if (shooter && shooter.rig) shooter.rig.triggerMuzzleFlash();
    const w = WEAPONS[msg.wep] || WEAPONS.M4A1;
    this._spawnTracer(new THREE.Vector3(msg.ox, msg.oy, msg.oz), new THREE.Vector3(msg.tx, msg.ty, msg.tz), w.tracerColor);
    this.radarPings.push({ x: msg.ox, z: msg.oz, ttl: 2.2 });
  }

  // ==================== MAIN LOOP ====================
  _loop(now) {
    const minInterval = this.settings.fpsLimit > 0 ? 1000 / this.settings.fpsLimit : 0;
    if (minInterval > 0 && now - this.lastRenderTime < minInterval - 2) { requestAnimationFrame(this._loop); return; }
    this.lastRenderTime = now;

    this.fpsFrameCount++;
    if (now - this.fpsLastCheck >= 600) {
      this.currentFps = Math.round((this.fpsFrameCount * 1000) / (now - this.fpsLastCheck));
      this.fpsFrameCount = 0; this.fpsLastCheck = now;
    }

    const t0 = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.mode === "lobby") this._updateLobby(dt);
    else if (this.mode === "match") this._updateMatch(dt);

    if (this.renderer) this.renderer.render(this.scene, this.camera);

    const frameMs = performance.now() - t0;
    if (frameMs > 60) setTimeout(() => requestAnimationFrame(this._loop), 20);
    else requestAnimationFrame(this._loop);
  }

  _updateLobby(dt) {
    this.lobbyAngle += dt * 0.5;
    if (this.lobbyOuterRing) this.lobbyOuterRing.rotation.z += dt * 0.5;
    if (this.lobbyCyanRing) this.lobbyCyanRing.rotation.z -= dt * 0.7;
    if (this.lobbyFlames) {
      const ft = performance.now() * 0.015;
      this.lobbyFlames.forEach((fl, i) => {
        fl.scale.y = 0.85 + Math.sin(ft + i * 1.9) * 0.22;
        fl.scale.x = 0.9 + Math.cos(ft * 1.3 + i) * 0.14;
      });
    }
    for (const em of this.lobbyEmbers) {
      em.position.y += em.userData.spd * dt;
      em.position.x += Math.sin(this.lobbyAngle + em.position.y) * em.userData.drift * dt;
      em.rotation.x += dt * 2; em.rotation.y += dt * 2.5;
      if (em.position.y > 4.6) { em.position.y = -0.2; em.position.x = (Math.random() - 0.5) * 6; }
    }
    if (this.lobbyRig) {
      if (this.lobbyAutoSpin) this.lobbyHeroRot = Math.PI + Math.sin(this.lobbyAngle * 0.65) * 0.45;
      this.lobbyRig.root.rotation.y = this.lobbyHeroRot;
      this.lobbyRig.updateAnim(dt, 0, "playing", false, 50, 0, false);
      this.camera.position.set(Math.sin(this.lobbyAngle * 0.25) * 0.45, 1.48, 3.85);
      this.camera.lookAt(0, 1.02, 0);
    }
  }

  _updateMatch(dt) {
    this.map.update(dt);
    this.particles.update(dt);

    // Move moving dummies in Training Ground
    if (this.isTrainingMode) {
      const t = performance.now() * 0.0016;
      for (const d of this.dummies) {
        if (d.moving) {
          d.x = d.baseX + Math.sin(t + d.movePhase) * 6.5;
          d.y = getTerrainHeight(d.x, d.z);
          d.mesh.position.set(d.x, d.y, d.z);
        }
      }
    }

    if (this.plane && this.planeData) {
      this.planeData.elapsed += dt;
      const t = Math.min(1, this.planeData.elapsed / this.planeData.duration);
      const px = this.planeData.sx + (this.planeData.ex - this.planeData.sx) * t;
      const pz = this.planeData.sz + (this.planeData.ez - this.planeData.sz) * t;
      this.plane.mesh.position.set(px, PLANE_ALTITUDE, pz);
      this.plane.update(dt);
      if (t >= 1) this.plane.mesh.visible = false;
      for (const c of this.combatants.values()) {
        if (c.alive && c.state === "in_plane") {
          c.x = px; c.y = PLANE_ALTITUDE; c.z = pz;
          if (t >= 0.88 && (c.isLocal || (this.isAuthority && c.isBot))) {
            c.state = "skydiving"; c.rig.root.visible = true; c.vy = -12;
            if (c.isLocal) sound.playParachuteOpen();
          }
        }
      }
    }

    for (const c of this.combatants.values()) {
      if (c.skillTimer > 0) {
        c.skillTimer -= dt;
        if (c.skillTimer <= 0) { c.skillTimer = 0; c.activeSkill = ""; c.rig.setSkillFX(""); }
      }
    }

    // 1v1 Duel Round Countdown & Intermission Timers
    if (this.isDuelMode && this.duel.active && !this.matchEnded) {
      if (this.duel.phase === "countdown") {
        this.duel.timer -= dt;
        if (this.duel.timer <= 0) {
          this.duel.phase = "fight";
          this.duel.timer = 0;
          sound.playOpeningTheme();
          this.ui.flashStreak(`⚔️ RONDE ${this.duel.round} — TEMPUR!`);
          this.ui.updateDuelScoreboard(this.duel, this.localId);
        }
      } else if (this.duel.phase === "intermission" && this.isAuthority) {
        this.duel.timer -= dt;
        if (this.duel.timer <= 0) {
          const nextRound = this.duel.round + 1;
          this._resetDuelRoundPositions(nextRound);
          if (!this.isOfflineSolo && this.net.isHost) this.net.broadcast({ t: "duelNext", round: nextRound });
          this.ui.flashStreak(`🥊 RONDE ${nextRound} — SIAP!`);
        }
      }
    }

    this._applyAimAssist(dt);
    this._updateLocalPlayer(dt);

    if (this.isAuthority && !this.isTrainingMode) {
      if (!this.isDuelMode || this.duel.phase === "fight") {
        this._updateSafeZone(dt);
        this._updateBots(dt);
      }
      if (!this.isDuelMode) {
        this.airdropTimer -= dt;
        if (this.airdropTimer <= 0 && this.zone.r > 26) {
          this.airdropTimer = 46;
          const a = Math.random() * Math.PI * 2, r = Math.random() * (this.zone.r * 0.6);
          const ax = this.zone.cx + Math.cos(a) * r, az = this.zone.cz + Math.sin(a) * r;
          const aid = "ad_" + this.airdropSeq++;
          this._spawnAirdrop(aid, ax, az);
          if (!this.isOfflineSolo && this.net.isHost) this.net.broadcast({ t: "adSpawn", id: aid, x: +ax.toFixed(1), z: +az.toFixed(1) });
        }
      }
    }

    for (const ad of this.airdrops.values()) {
      if (!ad.landed) {
        ad.y -= 13.5 * dt;
        const gy = getTerrainHeight(ad.x, ad.z);
        if (ad.y <= gy) { ad.y = gy; ad.landed = true; ad.obj.chute.visible = false; ad.obj.smoke.visible = true; }
        ad.obj.group.position.set(ad.x, ad.y, ad.z);
      } else if (!ad.opened) ad.obj.smoke.rotation.y += dt * 1.4;
    }

    // Grenades (Frag + Smoke)
    for (let i = this.grenades.length - 1; i >= 0; i--) {
      const gr = this.grenades[i];
      gr.fuse -= dt; gr.vy -= 22 * dt;
      gr.x += gr.vx * dt; gr.y += gr.vy * dt; gr.z += gr.vz * dt;
      const gy = getTerrainHeight(gr.x, gr.z) + 0.2;
      if (gr.y < gy) { gr.y = gy; gr.vy = -gr.vy * 0.35; gr.vx *= 0.68; gr.vz *= 0.68; }
      gr.mesh.position.set(gr.x, gr.y, gr.z); gr.mesh.rotation.x += dt * 8; gr.mesh.rotation.z += dt * 6;
      if (gr.fuse <= 0) {
        this.scene.remove(gr.mesh); this.grenades.splice(i, 1);
        if (gr.kind === "smoke") {
          this._spawnSmokeCloud(gr.x, gy, gr.z);
        } else {
          this._spawnExplosionFX(gr.x, gr.y, gr.z);
          if (this.isAuthority) {
            for (const c of this.combatants.values()) {
              if (!c.alive || c.state === "in_plane") continue;
              const d = Math.hypot(c.x - gr.x, c.z - gr.z);
              if (d < 11.5) this._applyDamageAuthority(gr.ownerId, c.id, Math.round(165 * (1 - d / 12.5)), false, "GRANAT");
            }
            for (const [gid, gw] of [...this.map.glooWalls.entries()]) {
              const cx = (gw.collider.minX + gw.collider.maxX) / 2, cz = (gw.collider.minZ + gw.collider.maxZ) / 2;
              if (Math.hypot(cx - gr.x, cz - gr.z) < 10 && this.map.damageGlooWall(gid, 400)) sound.playGlooShatter();
            }
          }
        }
      }
    }

    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i]; ex.age += dt;
      const p = ex.age / ex.maxAge, s = 1 + p * 4.5;
      ex.core.scale.setScalar(s * 0.7); ex.fire.scale.setScalar(s); ex.ring.scale.setScalar(s * 1.6);
      ex.core.material.opacity = Math.max(0, 1 - p); ex.fire.material.opacity = Math.max(0, 0.75 * (1 - p)); ex.ring.material.opacity = Math.max(0, 0.7 * (1 - p));
      if (ex.age >= ex.maxAge) { this.scene.remove(ex.group); this.explosions.splice(i, 1); }
    }

    for (let i = this.smokes.length - 1; i >= 0; i--) {
      const sm = this.smokes[i]; sm.age += dt;
      const grow = Math.min(1.85, 0.35 + sm.age * 1.4);
      sm.obj.group.scale.setScalar(grow);
      sm.obj.group.rotation.y += dt * 0.22;
      if (sm.age > sm.maxAge - 2.0) sm.obj.mat.opacity = Math.max(0, 0.78 * ((sm.maxAge - sm.age) / 2.0));
      if (sm.age >= sm.maxAge) { this.scene.remove(sm.obj.group); this.smokes.splice(i, 1); }
    }

    // Smooth Dead-Reckoning + Shortest-Angle Interpolation for butter-smooth Mabar!
    const lerpF = Math.min(1, dt * 13);
    for (const v of this.vehicles.values()) {
      if (v.driverId && v.driverId !== this.localId && (!this.isAuthority || !this.combatants.get(v.driverId)?.isBot)) {
        v.x += (v.tx - v.x) * lerpF; v.z += (v.tz - v.z) * lerpF;
        v.y = getTerrainHeight(v.x, v.z); v.yaw = lerpAngle(v.yaw, v.tyaw, lerpF);
        v.obj.mesh.position.set(v.x, v.y, v.z); v.obj.mesh.rotation.y = v.yaw;
      }
    }
    for (const c of this.combatants.values()) {
      if (!c.alive || c.state === "in_plane" || c.isLocal) continue;
      if (!this.isAuthority || !c.isBot) {
        const prevX = c.x, prevZ = c.z;
        c.tx += (c.tvx || 0) * dt * 0.55;
        c.tz += (c.tvz || 0) * dt * 0.55;
        c.x += (c.tx - c.x) * lerpF; c.y += (c.ty - c.y) * lerpF; c.z += (c.tz - c.z) * lerpF;
        c.yaw = lerpAngle(c.yaw, c.tyaw, lerpF);
        c.rig.root.position.set(c.x, c.y, c.z); c.rig.root.rotation.y = c.yaw;
        c.rig.updateAnim(dt, Math.hypot(c.x - prevX, c.z - prevZ) / Math.max(dt, 0.001), c.state, c.crouch, c.armor, 0, false, { prone: !!c.prone });
      } else {
        c.rig.root.position.set(c.x, c.y, c.z); c.rig.root.rotation.y = c.yaw;
        c.rig.updateAnim(dt, Math.hypot(c.vx, c.vz), c.state, c.crouch, c.armor, 0, false);
      }
    }

    // Distance-culled loot spin animation (only within 45m of player -> saves huge mobile CPU!)
    const lp = this.getLocalPlayer();
    const lpX = lp ? lp.x : 0, lpZ = lp ? lp.z : 0;
    const timeSec = performance.now() * 0.003;
    for (const item of this.lootItems.values()) {
      const dxL = item.x - lpX, dzL = item.z - lpZ;
      if (dxL * dxL + dzL * dzL > 2025) continue;
      item.meshObj.itemMesh.rotation.y = timeSec;
      if (item.type !== "deathbox") item.meshObj.itemMesh.position.y = 0.52 + Math.sin(timeSec * 1.4 + item.x) * 0.11;
    }
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      this.tracers[i].ttl -= dt;
      if (this.tracers[i].ttl <= 0) { this.scene.remove(this.tracers[i].line); this.tracers[i].line.geometry.dispose(); this.tracers.splice(i, 1); }
    }
    for (let i = this.radarPings.length - 1; i >= 0; i--) {
      this.radarPings[i].ttl -= dt;
      if (this.radarPings[i].ttl <= 0) this.radarPings.splice(i, 1);
    }

    this._updateCamera(dt);
    // Optimized 10Hz Delta Netcode (zero MQTT queueing lag!)
    if (!this.isOfflineSolo && this.net.connected) {
      this.netTickAcc += dt;
      if (this.netTickAcc >= 0.1) { this.netTickAcc = 0; this._sendNetworkTick(); }
    }
    // Throttled 12Hz Minimap & 15Hz HUD DOM Sync (eliminates mobile 60Hz DOM thrashing!)
    this.mapSyncAcc += dt;
    if (this.mapSyncAcc >= 0.085) {
      this.mapSyncAcc = 0;
      this._renderMapCanvas(this.minimapCtx, this.minimapCanvas.width, false);
      if (this.fullMapOpen) this._renderMapCanvas(this.fullmapCtx, this.fullmapCanvas.width, true);
    }
    this.hudSyncAcc += dt;
    if (this.hudSyncAcc >= 0.065) {
      this.hudSyncAcc = 0;
      this._syncHud();
    }
  }

  _updateLocalPlayer(dt) {
    const p = this.getLocalPlayer();
    if (!p || !p.alive) return;

    if (this.skillState.active) {
      this.skillState.timer -= dt;
      if (p.activeSkill === "aura_albab") {
        this.auraHealAcc += dt;
        if (this.auraHealAcc >= 0.5) {
          this.auraHealAcc = 0; p.hp = Math.min(p.maxHp, p.hp + 4);
          this.particles.burst(p.x, p.y + 0.6, p.z, 0x2ee568, 2, 2.5, -3, 0.55, 0.7);
          if (!this.isOfflineSolo && !this.net.isHost) this.net.sendToHost({ t: "heal", id: p.id, amount: 4 });
        }
      }
      if (this.skillState.timer <= 0) { this.skillState.active = false; this.skillState.firstShotBoost = false; p.activeSkill = ""; p.rig.setSkillFX(""); }
    } else if (this.skillState.cooldown > 0) this.skillState.cooldown = Math.max(0, this.skillState.cooldown - dt);

    if (p.hp > 0 && p.hp < 50 && p.state === "playing") {
      this.heartbeatAcc += dt; if (this.heartbeatAcc >= 1.15) { this.heartbeatAcc = 0; sound.playHeartbeat(); }
    }
    if (this.recoilPitch > 0) { const rec = Math.min(this.recoilPitch, dt * 0.22); this.camPitch = Math.max(-0.95, this.camPitch - rec * 0.45); this.recoilPitch -= rec; }
    this.spreadBloom = Math.max(0, this.spreadBloom - dt * 0.06);
    this.damageFlash = Math.max(0, this.damageFlash - dt * 1.4);
    this.screenShake = Math.max(0, this.screenShake - dt * 1.6);
    if (this.damageArc.timer > 0) this.damageArc.timer = Math.max(0, this.damageArc.timer - dt);

    if (this.uavTimer > 0) this.uavTimer = Math.max(0, this.uavTimer - dt);

    // Free Fire EP -> HP Auto-Conversion (+3 HP/sec when EP > 0 and HP < Max!)
    if (p.state === "playing" && (p.ep || 0) > 0 && p.hp < p.maxHp) {
      this.epRegenAcc += dt;
      if (this.epRegenAcc >= 1.0) {
        this.epRegenAcc = 0;
        const conv = Math.min(3, p.ep, p.maxHp - p.hp);
        p.ep -= conv;
        p.hp = Math.min(p.maxHp, p.hp + conv);
      }
    }

    let fwd = 0, right = 0;
    if (this.keys["KeyW"] || this.keys["ArrowUp"]) fwd += 1;
    if (this.keys["KeyS"] || this.keys["ArrowDown"]) fwd -= 1;
    if (this.keys["KeyD"] || this.keys["ArrowRight"]) right += 1;
    if (this.keys["KeyA"] || this.keys["ArrowLeft"]) right -= 1;
    fwd += -this.input.moveZ; right += this.input.moveX;
    if (fwd < -0.25) this.input.autoRun = false;
    if (this.input.autoRun && fwd < 0.85) fwd = 1.0;
    const mag = Math.hypot(fwd, right);
    if (mag > 1) { fwd /= mag; right /= mag; }

    const sinY = Math.sin(this.camYaw), cosY = Math.cos(this.camYaw);
    const moveWorldX = -sinY * fwd + cosY * right, moveWorldZ = -cosY * fwd - sinY * right;

    if (p.state === "in_plane") return;

    if (p.state === "driving" && p.vehicleId) {
      const v = this.vehicles.get(p.vehicleId);
      if (v) {
        v.speed += fwd * 26 * dt; v.speed *= Math.pow(0.28, dt); v.speed = Math.max(-10, Math.min(22, v.speed));
        if (Math.abs(v.speed) > 0.6) v.yaw -= right * 2.1 * dt * (v.speed >= 0 ? 1 : -1);
        const distStep = v.speed * dt;
        v.x -= Math.sin(v.yaw) * distStep; v.z -= Math.cos(v.yaw) * distStep;
        const rDist = Math.hypot(v.x, v.z);
        if (rDist > MAP_RADIUS - 14) { v.x *= (MAP_RADIUS - 14) / rDist; v.z *= (MAP_RADIUS - 14) / rDist; v.speed *= 0.4; }
        v.y = getTerrainHeight(v.x, v.z);
        this.map.resolvePlayerCollisions(v, 1.45, 2.0);
        v.obj.mesh.position.set(v.x, v.y, v.z); v.obj.mesh.rotation.y = v.yaw; v.obj.spinWheels(distStep);
        p.x = v.x; p.y = v.y + 0.55; p.z = v.z; p.yaw = v.yaw;
        p.rig.root.position.set(p.x, p.y, p.z); p.rig.root.rotation.y = p.yaw;
        p.rig.updateAnim(dt, 0, "driving", false, p.armor, 0, false);

        this.engineSoundAcc += dt;
        if (this.engineSoundAcc >= 0.16 && Math.abs(v.speed) > 1.5) {
          this.engineSoundAcc = 0; sound.playEnginePulse(Math.abs(v.speed) / 22);
          if (this.settings.quality !== "low") this.particles.burst(v.x, v.y + 0.25, v.z, 0xd4c19a, 1, 1.5, 4, 0.3, 0.9);
        }
        if (Math.abs(v.speed) > 10) {
          for (const other of this.combatants.values()) {
            if (!other.alive || other.id === p.id || other.state !== "playing" || this.isFriendly(p, other)) continue;
            if (Math.hypot(other.x - v.x, other.z - v.z) < 2.3) {
              sound.playHit(true);
              if (this.isAuthority) this._applyDamageAuthority(p.id, other.id, 130, false, "BUGGY");
              else this.net.sendToHost({ t: "hit", from: p.id, to: other.id, dmg: 130, hs: false, wep: "BUGGY" });
            }
          }
        }
      }
      this.ui.setVehiclePrompt(true, true); this.ui.setLootPrompt(null); return;
    }

    const groundY = getTerrainHeight(p.x, p.z);
    if (p.state === "skydiving") {
      if (this.launchTimer > 0) {
        this.launchTimer = Math.max(0, this.launchTimer - dt);
        p.vy -= 18 * dt;
        p.vx = this.launchVx + moveWorldX * 8;
        p.vz = this.launchVz + moveWorldZ * 8;
        p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.yaw = this.camYaw;
      } else {
        const divingHard = fwd > 0.35 || this.input.diveFast;
        p.vx = moveWorldX * (divingHard ? 24 : 15.5); p.vz = moveWorldZ * (divingHard ? 24 : 15.5);
        p.vy = divingHard ? -38 : -20;
        p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.yaw = this.camYaw;
      }
      if (p.vy < 0 && p.y - groundY <= AUTO_CHUTE_AGL) {
        p.state = "parachuting"; this.input.diveFast = false; this.launchTimer = 0;
        sound.playParachuteOpen(); this.vibrate(35);
        this.ui.flashStreak("🪂 PARASUT ALBAB TERBUKA!");
      }
      p.rig.root.position.set(p.x, p.y, p.z); p.rig.root.rotation.y = p.yaw;
      p.rig.updateAnim(dt, 18, "skydiving", false, p.armor, 0, false);
      return;
    }
    if (p.state === "parachuting") {
      const effFwd = Math.max(0.28, fwd);
      p.vx = (-sinY * effFwd + cosY * right) * 14.5; p.vz = (-cosY * effFwd - sinY * right) * 14.5; p.vy = -8.0;
      p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.yaw = this.camYaw;
      if (p.y <= groundY + 0.15) { p.y = groundY; p.vy = 0; p.state = "playing"; sound.playFootstep(true); this.vibrate(20); }
      p.rig.root.position.set(p.x, p.y, p.z); p.rig.root.rotation.y = p.yaw;
      p.rig.updateAnim(dt, 14, "parachuting", false, p.armor, 0, false);
      return;
    }

    // Fluid Pro Movement: Momentum Acceleration, Tactical Slide, Smooth Crouch, Jump-Slide & Landing Cushion
    if (this.slideCooldown > 0) this.slideCooldown = Math.max(0, this.slideCooldown - dt);
    if (this.landDip > 0) this.landDip = Math.max(0, this.landDip - dt * 2.2);
    if (this.fpRecoilKick > 0) this.fpRecoilKick = Math.max(0, this.fpRecoilKick - dt * 0.9);

    const sliding = this.slideTimer > 0;
    if (sliding) {
      this.slideTimer = Math.max(0, this.slideTimer - dt);
      if (this.settings.quality !== "low" && Math.random() < 0.45) {
        this.particles.burst(p.x, p.y + 0.12, p.z, 0xd8c9a8, 1, 1.5, 4, 0.25, 0.65);
      }
    }

    p.prone = this.input.prone && !sliding;
    p.crouch = this.input.crouch || sliding || p.prone;
    const targetCrouchBlend = p.prone ? 2.35 : sliding ? 1.25 : this.input.crouch ? 1.0 : 0.0;
    this.crouchBlend += (targetCrouchBlend - this.crouchBlend) * Math.min(1, dt * 13);

    const hero = this.getLocalHero();
    const curSlot = this.inventory.slots[this.inventory.activeSlot];
    const curWep = curSlot ? WEAPONS[curSlot.id] : null;
    let speedMult = (hero.id === 2 ? 1.12 : 1.0) * (curWep && curWep.speedBonus ? curWep.speedBonus : 1.0);
    if (p.activeSkill === "viper_dash") speedMult *= 1.45;
    else if (p.activeSkill === "aura_albab") speedMult *= 1.18;
    else if (p.activeSkill === "cyber_dome") speedMult *= 1.12;

    const isSprinting = (this.keys["ShiftLeft"] || this.keys["ShiftRight"] || this.input.sprint || this.input.autoRun) && fwd > 0.3 && !this.input.crouch && !p.prone && !this.input.ads && !sliding;
    this.lastIsSprinting = isSprinting;
    let desiredSpeed = (p.prone ? 2.4 : this.input.crouch ? 4.0 : this.input.ads ? 4.6 : isSprinting ? 10.2 : 7.3) * speedMult;
    if (this.healState.active) desiredSpeed = 2.8;

    const prevGround = getTerrainHeight(p.x, p.z);
    const onGroundNow = p.y <= prevGround + 0.12 && p.vy <= 0.1;

    if (sliding) {
      const slideFrac = this.slideTimer / 0.58;
      const slideSpd = (6.6 + 6.4 * slideFrac) * speedMult;
      this.moveVelX = this.slideDirX * slideSpd;
      this.moveVelZ = this.slideDirZ * slideSpd;
    } else {
      const targetVx = moveWorldX * desiredSpeed;
      const targetVz = moveWorldZ * desiredSpeed;
      const accel = onGroundNow ? (mag > 0.05 ? 18.0 : 15.0) : 5.8;
      const f = Math.min(1, dt * accel);
      this.moveVelX += (targetVx - this.moveVelX) * f;
      this.moveVelZ += (targetVz - this.moveVelZ) * f;
      if (Math.hypot(this.moveVelX, this.moveVelZ) < 0.06 && mag < 0.05) { this.moveVelX = 0; this.moveVelZ = 0; }
    }

    p.vx = this.moveVelX; p.vz = this.moveVelZ;
    p.x += p.vx * dt; p.z += p.vz * dt;
    const rDist = Math.hypot(p.x, p.z);
    if (rDist > MAP_RADIUS - 8) { p.x *= (MAP_RADIUS - 8) / rDist; p.z *= (MAP_RADIUS - 8) / rDist; }

    const newGround = getTerrainHeight(p.x, p.z);
    const onGround = p.y <= newGround + 0.08 && p.vy <= 0;
    if (onGround) {
      if (!this.wasOnGround) { this.landDip = 0.26; sound.playFootstep(true); }
      p.y = newGround; p.vy = 0;
      if (this.keys["Space"] || this.input.jump) {
        p.vy = p.activeSkill === "viper_dash" ? 10.4 : (sliding ? 8.6 : 8.1);
        this.slideTimer = 0; // slide-jump cancel!
        this.input.crouch = false;
        this.input.prone = false;
        this.input.jump = false;
      }
    } else {
      p.vy -= 21.5 * dt; p.y += p.vy * dt;
      if (p.y < newGround) { p.y = newGround; p.vy = 0; this.landDip = 0.26; sound.playFootstep(true); }
    }
    this.wasOnGround = onGround;

    const horizSpd = Math.hypot(p.vx, p.vz);
    if (onGround && horizSpd > 1.2 && !sliding) {
      this.bobPhase += dt * (isSprinting ? 11.2 : 8.0);
    }
    if (onGround && horizSpd > 2.0 && !sliding) {
      this.stepSoundAcc += dt * (isSprinting ? 3.1 : 2.1);
      if (this.stepSoundAcc >= 1) {
        this.stepSoundAcc = 0; sound.playFootstep(isSprinting);
        if (isSprinting && this.settings.quality !== "low") {
          this.particles.burst(p.x, p.y + 0.15, p.z, p.activeSkill === "viper_dash" ? 0x2ee568 : 0xd6c7a1, 1, 1.4, 3, 0.28, 0.7);
        }
      }
    }

    // Subtle Scope Breathing Sway on 4x / 8x Tele (eliminated while Holding Breath!)
    if (this.input.ads && curWep && !curWep.isMelee && !this.holdBreath) {
      const sc = this.getActiveScopeConfig();
      if (sc.sway > 0) {
        const tSw = performance.now() * 0.0022;
        const cMult = p.crouch ? 0.5 : 1.0;
        this.camYaw += Math.sin(tSw) * sc.sway * cMult * dt * 14;
        this.camPitch += Math.cos(tSw * 1.35) * sc.sway * cMult * dt * 10;
      }
    }

    this.map.resolvePlayerCollisions(p, 0.48, p.prone ? 0.65 : p.crouch ? 1.2 : 1.75);
    p.yaw = this.camYaw; p.pitch = this.camPitch;
    p.rig.root.position.set(p.x, p.y, p.z); p.rig.root.rotation.y = p.yaw;
    p.rig.updateAnim(dt, horizSpd, "playing", p.crouch, p.armor, p.pitch, !onGround, { sliding, prone: p.prone, strafe: right, landDip: this.landDip });

    if (this.reloadState.active) {
      this.reloadState.timer -= dt;
      if (this.reloadState.timer <= 0) {
        this.reloadState.active = false;
        const slot = this.inventory.slots[this.inventory.activeSlot];
        if (slot) {
          const w = WEAPONS[slot.id];
          if (w.infiniteReserve || this.isTrainingMode) slot.ammo = w.magSize;
          else { const take = Math.min(w.magSize - slot.ammo, slot.reserve); slot.ammo += take; slot.reserve -= take; }
        }
      }
    }
    if (this.healState.active) {
      this.healState.timer -= dt;
      if (this.healState.timer <= 0) {
        this.healState.active = false;
        if (this.inventory.medkits > 0) {
          if (!this.isTrainingMode) this.inventory.medkits--;
          p.hp = Math.min(p.maxHp, p.hp + 75);
          sound.playHealComplete();
          this.vibrate(25);
          this.ui.flashStreak("➕ MEDKIT SELESAI (+75 HP)!");
          this.particles.burst(p.x, p.y + 1.0, p.z, 0x2ee568, 10, 3.8, -2, 0.55, 0.95);
          if (!this.isOfflineSolo && !this.net.isHost) this.net.sendToHost({ t: "heal", id: this.localId, amount: 75 });
        }
      }
    }

    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.input.fire && this.fireCooldown <= 0) {
      const slot = this.inventory.slots[this.inventory.activeSlot];
      const w = slot ? WEAPONS[slot.id] : null;
      this._fireLocalWeapon();
      if (w && !w.auto) this.input.fire = false;
    }

    const nearV = this._findNearestVehicle(p);
    this.ui.setVehiclePrompt(!!(nearV && !nearV.driverId), false);
    this.ui.setLootPrompt(this.tryPickupNearby(false));
  }

  _updateSafeZone(dt) {
    const z = this.zone;
    const phaseCfg = ZONE_PHASES[Math.min(z.phase, ZONE_PHASES.length - 1)];
    z.dps = phaseCfg.dps;
    if (!z.shrinking) {
      z.timer -= dt;
      if (z.timer <= 0) { z.shrinking = true; z.timer = phaseCfg.shrink; z.startCx = z.cx; z.startCz = z.cz; z.startR = z.r; sound.playZoneWarning(); this.ui.flashZoneAlert(`ZONA ${z.phase + 1} MULAI MENYUSUT!`); }
    } else {
      z.timer -= dt;
      const t = 1 - Math.max(0, z.timer) / Math.max(1, phaseCfg.shrink);
      z.cx = z.startCx + (z.nx - z.startCx) * t; z.cz = z.startCz + (z.nz - z.startCz) * t; z.r = z.startR + (z.nr - z.startR) * t;
      if (z.timer <= 0) {
        z.shrinking = false; z.cx = z.nx; z.cz = z.nz; z.r = z.nr;
        z.phase = Math.min(ZONE_PHASES.length - 1, z.phase + 1);
        const nextCfg = ZONE_PHASES[z.phase]; z.timer = nextCfg.wait;
        const ang = Math.random() * Math.PI * 2, shift = Math.random() * Math.max(0, (z.r - nextCfg.targetRadius) * 0.55);
        z.nx = z.cx + Math.cos(ang) * shift; z.nz = z.cz + Math.sin(ang) * shift; z.nr = nextCfg.targetRadius;
      }
    }
    this.map.updateSafeZoneVisual(z.cx, z.cz, z.r);
    this.zoneDamageAcc += dt;
    if (this.zoneDamageAcc >= 1.0) {
      this.zoneDamageAcc = 0;
      for (const c of this.combatants.values()) {
        if (!c.alive || (c.state !== "playing" && c.state !== "driving")) continue;
        if (Math.hypot(c.x - z.cx, c.z - z.cz) > z.r) this._applyDamageAuthority("ZONE", c.id, z.dps, false, "ZONE");
      }
    }
  }

  _updateBots(dt) {
    const planeT = this.planeData ? Math.min(1, this.planeData.elapsed / this.planeData.duration) : 1;
    for (const bot of this.combatants.values()) {
      if (!bot.isBot || !bot.alive) continue;
      if (bot.state === "in_plane") {
        if (planeT >= bot.jumpT) {
          bot.state = "skydiving"; bot.rig.root.visible = true;
          const poi = POIS[Math.floor(Math.random() * POIS.length)];
          bot.aiTargetPos = { x: poi.x + (Math.random() - 0.5) * 32, z: poi.z + (Math.random() - 0.5) * 32 };
        }
        continue;
      }
      const groundY = getTerrainHeight(bot.x, bot.z);
      if (bot.state === "skydiving" || bot.state === "parachuting") {
        const tgt = bot.aiTargetPos || { x: 0, z: 0 };
        const dx = tgt.x - bot.x, dz = tgt.z - bot.z, d = Math.hypot(dx, dz) || 1;
        const spd = bot.state === "skydiving" ? 15 : 10;
        bot.vx = (dx / d) * Math.min(spd, d); bot.vz = (dz / d) * Math.min(spd, d);
        bot.vy = bot.state === "skydiving" ? -24 : -8.5;
        bot.x += bot.vx * dt; bot.z += bot.vz * dt; bot.y += bot.vy * dt; bot.yaw = Math.atan2(-bot.vx, -bot.vz);
        if (bot.state === "skydiving" && bot.y - groundY <= AUTO_CHUTE_AGL) bot.state = "parachuting";
        if (bot.y <= groundY + 0.15) { bot.y = groundY; bot.vy = 0; bot.state = "playing"; }
        continue;
      }

      bot.aiTimer -= dt; if (bot.aiFireCd > 0) bot.aiFireCd -= dt;
      bot.aiScanCd = (bot.aiScanCd || 0) - dt;
      if (bot.aiScanCd <= 0) {
        bot.aiScanCd = 0.28 + Math.random() * 0.1;
        if (!this.isDuelMode) {
          for (const item of this.lootItems.values()) {
            if (Math.hypot(item.x - bot.x, item.z - bot.z) < 2.8) {
              if ((item.type === "weapon" && bot.weaponId === "DEAGLE") || (item.type === "vest" && item.level > bot.vestLv)) {
                this._applyLootPickup(bot.id, item.id);
                if (!this.isOfflineSolo && this.net.isHost) this.net.broadcast({ t: "lootOk", pid: bot.id, lid: item.id });
                break;
              }
            }
          }
        }
        let bestId = null, bestD = this.isDuelMode ? 120 : 84;
        for (const other of this.combatants.values()) {
          if (!other.alive || other.id === bot.id || (other.state !== "playing" && other.state !== "driving")) continue;
          if (other.activeSkill === "shadow_cloak" && Math.hypot(other.x - bot.x, other.z - bot.z) > 18) continue;
          const d = Math.hypot(other.x - bot.x, other.z - bot.z);
          if (d < bestD) { bestD = d; bestId = other.id; }
        }
        bot.aiEnemyId = bestId;
      }
      const cand = bot.aiEnemyId ? this.combatants.get(bot.aiEnemyId) : null;
      const enemy = (cand && cand.alive && (cand.state === "playing" || cand.state === "driving")) ? cand : null;

      let moveX = 0, moveZ = 0;
      const outsideSafe = Math.hypot(bot.x - this.zone.cx, bot.z - this.zone.cz) > this.zone.r - 12;
      if (outsideSafe) {
        const dx = this.zone.nx - bot.x, dz = this.zone.nz - bot.z, d = Math.hypot(dx, dz) || 1;
        moveX = dx / d; moveZ = dz / d; bot.yaw = Math.atan2(-moveX, -moveZ);
      } else if (enemy) {
        const dx = enemy.x - bot.x, dz = enemy.z - bot.z, d = Math.hypot(dx, dz) || 1;
        bot.yaw = Math.atan2(-dx, -dz);
        if (bot.aiTimer <= 0) { bot.aiTimer = 1.4 + Math.random() * 1.4; bot.aiStrafeDir *= -1; }
        const perpX = -dz / d, perpZ = dx / d, approach = d > 28 ? 0.65 : d < 12 ? -0.4 : 0.1;
        moveX = (dx / d) * approach + perpX * 0.72 * bot.aiStrafeDir;
        moveZ = (dz / d) * approach + perpZ * 0.72 * bot.aiStrafeDir;
        if (bot.hp < 95 && !bot.aiGlooUsed && d < 45) {
          bot.aiGlooUsed = true;
          const gx = bot.x + (dx / d) * 3.2, gz = bot.z + (dz / d) * 3.2, gid = "gw_" + bot.id;
          this.map.addGlooWall(gid, gx, getTerrainHeight(gx, gz), gz, bot.yaw);
          if (!this.isOfflineSolo && this.net.isHost) this.net.broadcast({ t: "gloo", id: gid, x: gx, y: getTerrainHeight(gx, gz), z: gz, yaw: bot.yaw });
        }
        if (bot.aiFireCd <= 0) {
          const origin = new THREE.Vector3(bot.x, bot.y + 1.4, bot.z), target = new THREE.Vector3(enemy.x, enemy.y + 1.25, enemy.z);
          const dir = target.clone().sub(origin), dist = dir.length(); dir.normalize();
          if (this.map.raycastWorld(origin, dir, dist).distance >= dist - 0.8) {
            const w = WEAPONS[bot.weaponId] || WEAPONS.DEAGLE;
            bot.aiFireCd = Math.max(0.32, w.fireRate * 2.6 + Math.random() * 0.25);
            const didHit = Math.random() < Math.max(0.16, 0.56 - dist / 145);
            const endPt = didHit ? target : target.clone().add(new THREE.Vector3((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3.5));
            bot.rig.triggerMuzzleFlash(); this._spawnTracer(origin, endPt, w.tracerColor);
            const lp = this.getLocalPlayer(); if (lp) sound.playShot(w.id, Math.hypot(bot.x - lp.x, bot.z - lp.z));
            this.radarPings.push({ x: bot.x, z: bot.z, ttl: 2.0 });
            if (!this.isOfflineSolo && this.net.isHost) {
              this.net.broadcast({ t: "shot", id: bot.id, wep: w.id, ox: +origin.x.toFixed(1), oy: +origin.y.toFixed(1), oz: +origin.z.toFixed(1), tx: +endPt.x.toFixed(1), ty: +endPt.y.toFixed(1), tz: +endPt.z.toFixed(1) });
            }
            if (didHit) { const isHs = Math.random() < 0.14; this._applyDamageAuthority(bot.id, enemy.id, Math.round(w.damage * 0.52 * (isHs ? 1.5 : 1)), isHs, w.id); }
          }
        }
      } else {
        if (bot.aiTimer <= 0 || !bot.aiTargetPos || Math.hypot(bot.aiTargetPos.x - bot.x, bot.aiTargetPos.z - bot.z) < 4) {
          bot.aiTimer = 4 + Math.random() * 4;
          const a = Math.random() * Math.PI * 2, r = Math.random() * Math.max(15, this.zone.nr * 0.8);
          bot.aiTargetPos = { x: this.zone.nx + Math.cos(a) * r, z: this.zone.nz + Math.sin(a) * r };
        }
        const dx = bot.aiTargetPos.x - bot.x, dz = bot.aiTargetPos.z - bot.z, d = Math.hypot(dx, dz) || 1;
        moveX = dx / d; moveZ = dz / d; bot.yaw = Math.atan2(-moveX, -moveZ);
      }
      const len = Math.hypot(moveX, moveZ), botSpeed = outsideSafe ? 7.4 : 5.4;
      if (len > 0.05) { bot.vx = (moveX / len) * botSpeed; bot.vz = (moveZ / len) * botSpeed; bot.x += bot.vx * dt; bot.z += bot.vz * dt; }
      else { bot.vx = 0; bot.vz = 0; }
      bot.y = getTerrainHeight(bot.x, bot.z);
      this.map.resolvePlayerCollisions(bot, 0.48, 1.75);
    }
  }

  _updateCamera(dt) {
    let target = this.getLocalPlayer();
    if ((!target || !target.alive) && this.spectateId) target = this.combatants.get(this.spectateId) || target;
    if (!target) return;

    // Smoothly return 360° Free-Look to forward view on release
    if (!this.freeLookActive) {
      const rf = Math.min(1, dt * 12);
      this.freeLookYaw += (0 - this.freeLookYaw) * rf;
      this.freeLookPitch += (0 - this.freeLookPitch) * rf;
      if (Math.abs(this.freeLookYaw) < 0.002) this.freeLookYaw = 0;
      if (Math.abs(this.freeLookPitch) < 0.002) this.freeLookPitch = 0;
    }

    const slot = this.inventory.slots[this.inventory.activeSlot];
    const w = slot ? WEAPONS[slot.id] : WEAPONS.DEAGLE;
    const isAds = this.input.ads && target.isLocal && target.state === "playing" && !w.isMelee;
    const scopeCfg = this.getActiveScopeConfig();
    const isTeleOptic = isAds && (scopeCfg.id === "2x" || scopeCfg.id === "4x" || scopeCfg.id === "8x");
    const camView = target.isLocal ? (this.settings.cameraView || "tpp") : "tpp";
    const isFirstPerson = camView === "fpp" || camView === "crosshair";

    const baseFov = this.settings.fov || 65;
    const targetFov = target.state === "in_plane" ? baseFov + 7
      : target.state === "driving" ? baseFov + 9
      : isAds ? scopeCfg.fov
      : (this.slideTimer > 0 ? baseFov + 6 : this.lastIsSprinting ? baseFov + 3.5 : baseFov);

    this.currentFov += (targetFov - this.currentFov) * Math.min(1, dt * 14);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.04) { this.camera.fov = this.currentFov; this.camera.updateProjectionMatrix(); }

    // Visibility of Local Character Rig & First-Person Weapon Viewmodel
    if (target.isLocal && target.rig) {
      const hideBody = target.state === "in_plane" || isTeleOptic || (target.state === "playing" && isFirstPerson);
      target.rig.root.visible = !hideBody;

      const showFpGun = camView === "fpp" && target.state === "playing" && !isTeleOptic;
      this.fpWeaponGroup.visible = showFpGun;
      if (showFpGun) {
        this._refreshFpWeapon(w.id);
        const horizSpd = Math.hypot(this.moveVelX, this.moveVelZ);
        const bobX = Math.sin(this.bobPhase) * Math.min(0.018, horizSpd * 0.0022);
        const bobY = Math.abs(Math.cos(this.bobPhase)) * Math.min(0.018, horizSpd * 0.0022);
        const targetX = isAds ? 0.0 : 0.25;
        const targetY = isAds ? -0.17 : -0.24;
        const targetZ = isAds ? -0.42 : -0.52;
        this.fpWeaponGroup.position.set(targetX + bobX, targetY - bobY - this.landDip * 0.12, targetZ + this.fpRecoilKick);
        this.fpWeaponGroup.rotation.set(this.fpRecoilKick * 0.85, isAds ? 0 : -0.06, this.slideTimer > 0 ? 0.22 : 0);
      }
    } else {
      this.fpWeaponGroup.visible = false;
    }

    const effYaw = this.camYaw + (isAds ? 0 : this.freeLookYaw);
    const effPitch = Math.max(-0.95, Math.min(1.15, this.camPitch + (isAds ? 0 : this.freeLookPitch)));
    const sinY = Math.sin(effYaw), cosY = Math.cos(effYaw), cosP = Math.cos(effPitch), sinP = Math.sin(effPitch);
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;

    if (target.state === "in_plane") {
      this.ui.setScopeState({ active: false });
      this.camera.position.set(target.x + sinY * cosP * 29, target.y + 8 + sinP * 29, target.z + cosY * cosP * 29);
      this.camera.lookAt(target.x, target.y, target.z); return;
    }
    if (target.state === "driving") {
      this.ui.setScopeState({ active: false });
      const dist = 7.6, cx = target.x + Math.sin(target.yaw + this.freeLookYaw) * dist, cz = target.z + Math.cos(target.yaw + this.freeLookYaw) * dist;
      const cy = Math.max(getTerrainHeight(cx, cz) + 1.5, target.y + 3.6);
      this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 8));
      this.camera.lookAt(target.x, target.y + 1.2, target.z); return;
    }
    if (target.state === "skydiving" || target.state === "parachuting") {
      this.ui.setScopeState({ active: false });
      const dist = target.state === "parachuting" ? 8.8 : 7.0;
      const cx = target.x + sinY * cosP * dist, cz = target.z + cosY * cosP * dist;
      this.camera.position.set(cx, Math.max(getTerrainHeight(cx, cz) + 1.2, target.y + 3.3 + sinP * dist), cz);
      this.camera.lookAt(target.x, target.y + 1.3, target.z); return;
    }

    const eyeH = 1.62 - this.crouchBlend * 0.44 - this.landDip * 0.28;
    const bobCam = isFirstPerson ? Math.sin(this.bobPhase * 2) * Math.min(0.032, Math.hypot(this.moveVelX, this.moveVelZ) * 0.0036) : 0;
    const pivotY = target.y + eyeH + bobCam;
    const rightOff = (isTeleOptic || isFirstPerson) ? 0 : (isAds ? 0.52 : (camView === "tpp_close" ? 0.64 : 0.78));
    const pivot = new THREE.Vector3(target.x + cosY * rightOff, pivotY, target.z - sinY * rightOff);
    const lookDir = new THREE.Vector3(-sinY * cosP, -sinP, -cosY * cosP).normalize();

    if (isTeleOptic || isFirstPerson) {
      this.camera.position.set(pivot.x + shakeX * 0.18, pivot.y + shakeY * 0.18, pivot.z);
      this.camera.lookAt(pivot.clone().addScaledVector(lookDir, 45));
    } else {
      const desiredDist = isAds ? 1.85 : (camView === "tpp_close" ? 2.65 : 4.2);
      const backDir = lookDir.clone().negate();
      const camHit = this.map.raycastWorld(pivot, backDir, desiredDist);
      const camPos = pivot.clone().addScaledVector(backDir, Math.max(0.7, camHit.distance - 0.35));
      camPos.y = Math.max(getTerrainHeight(camPos.x, camPos.z) + 0.55, camPos.y);
      this.camera.position.set(camPos.x + shakeX, camPos.y + shakeY, camPos.z);
      this.camera.lookAt(pivot.clone().addScaledVector(lookDir, 36));
    }

    // Live Rangefinder & Enemy Lock Detection while Scoping/ADS
    if (isAds) {
      const camOrigin = this.camera.position;
      const worldRes = this.map.raycastWorld(camOrigin, lookDir, w.range);
      let bestDist = worldRes.distance;
      let lockedEnemy = false;
      if (this.isTrainingMode) {
        for (const d of this.dummies) {
          const tHit = this._rayCylinder(camOrigin, lookDir, d.x, d.y + 0.4, d.z, 0.58, 1.7);
          if (tHit > 0 && tHit < bestDist) { bestDist = tHit; lockedEnemy = true; }
        }
      } else {
        for (const other of this.combatants.values()) {
          if (!other.alive || other.id === this.localId || other.state === "in_plane" || this.isFriendly(target, other)) continue;
          const tHit = this._rayCylinder(camOrigin, lookDir, other.x, other.y, other.z, 0.62, 1.8);
          if (tHit > 0 && tHit < bestDist) { bestDist = tHit; lockedEnemy = true; }
        }
      }
      this.scopeRange = Math.round(bestDist);
      this.scopeEnemyLock = lockedEnemy;
    } else {
      this.holdBreath = false;
      this.scopeRange = 0;
      this.scopeEnemyLock = false;
    }

    this.ui.setScopeState({
      active: isAds,
      zoomId: scopeCfg.id,
      scopeCfg,
      rangeMeters: this.scopeRange,
      enemyLock: this.scopeEnemyLock,
      holdBreath: this.holdBreath,
    });
  }

  _sendNetworkTick() {
    if (this.net.isHost) {
      this.netSnapSeq++;
      const pList = [];
      for (const c of this.combatants.values()) {
        if (!c.alive) continue;
        const flags = (c.crouch ? 1 : 0) | (c.prone ? 2 : 0);
        pList.push([
          c.id, +c.x.toFixed(1), +c.y.toFixed(1), +c.z.toFixed(1), +c.yaw.toFixed(2),
          ST_ENCODE[c.state] || "p", Math.round(c.hp), Math.round(c.armor), c.weaponId,
          flags, +(c.vx || 0).toFixed(1), +(c.vz || 0).toFixed(1),
        ]);
      }
      const pkt = { t: "snap", p: pList };
      const vList = [];
      for (const v of this.vehicles.values()) {
        if (v.driverId || Math.abs(v.speed) > 0.1) {
          vList.push([v.id, +v.x.toFixed(1), +v.z.toFixed(1), +v.yaw.toFixed(2), v.driverId || ""]);
        }
      }
      if (vList.length) pkt.v = vList;
      if (this.netSnapSeq % 5 === 1) {
        const z = this.zone;
        pkt.z = [+z.cx.toFixed(1), +z.cz.toFixed(1), +z.r.toFixed(1), +z.nx.toFixed(1), +z.nz.toFixed(1), +z.nr.toFixed(1), z.phase, Math.max(0, Math.ceil(z.timer)), z.shrinking ? 1 : 0];
      }
      this.net.broadcast(pkt);
    } else {
      const p = this.getLocalPlayer();
      if (!p || !p.alive) return;
      const now = performance.now();
      const nx = +p.x.toFixed(1), ny = +p.y.toFixed(1), nz = +p.z.toFixed(1), nyaw = +p.yaw.toFixed(2);
      const stCode = ST_ENCODE[p.state] || "p";
      const prev = this.lastSentState;
      const moved = !prev || prev.x !== nx || prev.y !== ny || prev.z !== nz || Math.abs(prev.yaw - nyaw) > 0.04
        || prev.st !== stCode || prev.wep !== p.weaponId || prev.cr !== !!p.crouch || prev.pr !== !!p.prone;
      if (!moved && now - this.lastSentTime < 800) return;
      this.lastSentState = { x: nx, y: ny, z: nz, yaw: nyaw, st: stCode, wep: p.weaponId, cr: !!p.crouch, pr: !!p.prone };
      this.lastSentTime = now;
      this.net.sendToHost({
        t: "cstate", id: this.localId, x: nx, y: ny, z: nz, yaw: nyaw,
        vx: +(p.vx || 0).toFixed(1), vz: +(p.vz || 0).toFixed(1),
        st: stCode, wep: p.weaponId, cr: p.crouch ? 1 : 0, pr: p.prone ? 1 : 0, vid: p.vehicleId || "",
      });
    }
  }

  _renderMapCanvas(ctx, size, isFull) {
    ctx.drawImage(this.map.minimapBaseCanvas, 0, 0, size, size);
    const toM = (wx, wz) => [((wx / MAP_RADIUS) * 0.5 + 0.5) * size, ((wz / MAP_RADIUS) * 0.5 + 0.5) * size];

    if (this.plane && this.plane.mesh.visible && this.planeData) {
      const [sx, sz] = toM(this.planeData.sx, this.planeData.sz), [ex, ez] = toM(this.planeData.ex, this.planeData.ez);
      ctx.save(); ctx.strokeStyle = "rgba(255,224,90,0.8)"; ctx.setLineDash([5, 5]); ctx.lineWidth = isFull ? 2.5 : 1.5;
      ctx.beginPath(); ctx.moveTo(sx, sz); ctx.lineTo(ex, ez); ctx.stroke();
      const [px, pz] = toM(this.plane.mesh.position.x, this.plane.mesh.position.z);
      ctx.fillStyle = "#ffdd33"; ctx.beginPath(); ctx.arc(px, pz, isFull ? 6 : 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    if (!this.isTrainingMode) {
      const [zcx, zcz] = toM(this.zone.cx, this.zone.cz);
      ctx.strokeStyle = "#00b4ff"; ctx.lineWidth = isFull ? 3 : 2;
      ctx.beginPath(); ctx.arc(zcx, zcz, Math.max(1, (this.zone.r / (MAP_RADIUS * 2)) * size), 0, Math.PI * 2); ctx.stroke();
      const [ncx, ncz] = toM(this.zone.nx, this.zone.nz);
      ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineWidth = isFull ? 2 : 1.3;
      ctx.beginPath(); ctx.arc(ncx, ncz, Math.max(1, (this.zone.nr / (MAP_RADIUS * 2)) * size), 0, Math.PI * 2); ctx.stroke();
    }

    for (const v of this.vehicles.values()) { const [vx, vz] = toM(v.x, v.z); ctx.fillStyle = "#00e5ff"; ctx.fillRect(vx - (isFull ? 4 : 2), vz - (isFull ? 4 : 2), isFull ? 8 : 4, isFull ? 8 : 4); }
    for (const ad of this.airdrops.values()) {
      if (ad.opened) continue;
      const [ax, az] = toM(ad.x, ad.z); ctx.fillStyle = "#ff2a3c"; ctx.strokeStyle = "#ffb800"; ctx.lineWidth = 1.5;
      const s = isFull ? 10 : 6; ctx.fillRect(ax - s / 2, az - s / 2, s, s); ctx.strokeRect(ax - s / 2, az - s / 2, s, s);
    }
    for (const c of this.combatants.values()) {
      if (!c.alive || !c.isTeammate) continue;
      const [tx, tz] = toM(c.x, c.z); ctx.fillStyle = "#00e5ff"; ctx.beginPath(); ctx.arc(tx, tz, isFull ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
    }

    // Vending Machines (🏪 gold diamonds) & Launch Pads (🚀 cyan dots) on map!
    for (const vm of this.map.vendingMachines) {
      const [vx, vz] = toM(vm.x, vm.z), r = isFull ? 4.5 : 2.6;
      ctx.fillStyle = "#ffb800"; ctx.strokeStyle = "#111"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(vx, vz - r); ctx.lineTo(vx + r, vz); ctx.lineTo(vx, vz + r); ctx.lineTo(vx - r, vz); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    for (const pad of this.map.launchPads) {
      const [lx, lz] = toM(pad.x, pad.z);
      ctx.fillStyle = "#22d3ee"; ctx.beginPath(); ctx.arc(lx, lz, isFull ? 4 : 2.2, 0, Math.PI * 2); ctx.fill();
    }

    const lp = this.getLocalPlayer();
    if (lp && (lp.activeSkill === "phantom_scan" || this.uavTimer > 0)) {
      const scanRange = this.uavTimer > 0 ? 320 : 145;
      for (const c of this.combatants.values()) {
        if (!c.alive || c.id === lp.id || this.isFriendly(lp, c)) continue;
        if (Math.hypot(c.x - lp.x, c.z - lp.z) <= scanRange) {
          const [ex, ez] = toM(c.x, c.z); ctx.fillStyle = "#ff253a"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(ex, ez, isFull ? 5.5 : 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
    }
    for (const ping of this.radarPings) {
      const [gx, gz] = toM(ping.x, ping.z); ctx.fillStyle = "rgba(255,45,55,0.92)"; ctx.beginPath(); ctx.arc(gx, gz, isFull ? 5 : 3, 0, Math.PI * 2); ctx.fill();
    }
    if (lp && lp.alive) {
      const [px, pz] = toM(lp.x, lp.z), sc = isFull ? 1.5 : 1;
      ctx.save(); ctx.translate(px, pz); ctx.rotate(-this.camYaw);
      ctx.fillStyle = "#ffb800"; ctx.strokeStyle = "#111"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(0, -6 * sc); ctx.lineTo(4.5 * sc, 5 * sc); ctx.lineTo(0, 2.5 * sc); ctx.lineTo(-4.5 * sc, 5 * sc);
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  _syncHud() {
    const p = this.getLocalPlayer();
    if (!p) return;
    let poiName = this.isTrainingMode ? "TRAINING" : "PULAU ALBAB";
    if (!this.isTrainingMode) for (const poi of POIS) { if (Math.hypot(p.x - poi.x, p.z - poi.z) < poi.r) { poiName = poi.name; break; } }
    const agl = Math.max(0, Math.round(p.y - getTerrainHeight(p.x, p.z)));
    const outsideZone = !this.isTrainingMode && p.alive && (p.state === "playing" || p.state === "driving") && Math.hypot(p.x - this.zone.cx, p.z - this.zone.cz) > this.zone.r;
    const deg = (((-this.camYaw * 180) / Math.PI) % 360 + 360) % 360;

    this.ui.updateHud({
      alive: this.getAliveCount(), isTraining: this.isTrainingMode, isDuel: this.isDuelMode,
      duel: this.isDuelMode ? this.duel : null, kills: this.stats.kills, fps: this.currentFps,
      pingMs: this.net.pingMs, isOnline: !this.isOfflineSolo && this.net.connected,
      hp: Math.round(p.hp), maxHp: p.maxHp, ep: Math.round(p.ep || 0), maxEp: MAX_EP,
      armor: Math.round(p.armor), vestLv: p.vestLv, matchCoins: this.matchCoins,
      state: p.state, agl, vSpeedKmh: Math.round(Math.abs(p.vy) * 3.6),
      poiName, compassDeg: deg,
      zonePhase: this.zone.phase + 1, zoneTimer: Math.max(0, Math.ceil(this.zone.timer)),
      zoneShrinking: this.zone.shrinking, outsideZone,
      damageFlash: this.damageFlash, damageArc: this.damageArc,
      inventory: this.inventory, reloadState: this.reloadState, healState: this.healState,
      skillState: this.skillState, hero: this.getLocalHero(),
      spreadBloom: this.spreadBloom, ads: this.input.ads,
      zoomLevel: this.zoomLevel, sliding: this.slideTimer > 0, prone: !!p.prone,
      sprinting: this.lastIsSprinting, autoRun: this.input.autoRun, uavTimer: Math.ceil(this.uavTimer),
      freeLookActive: this.freeLookActive, cameraView: this.settings.cameraView || "tpp",
    });
  }
}
