// ALBAB FIRE PRO v3.0 — Detailed 3D Heroes (Accessories + Skill VFX + Emotes), Multi-Part Weapons, Vehicles, Airdrops & Particles
import * as THREE from "../vendor/three.module.js";
import { SKINS, WEAPONS } from "./config.js";
import { getTextures } from "./textures.js";

function makeNameSprite(text, isBot = false, isTeammate = false) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 56;
  const ctx = c.getContext("2d");
  ctx.fillStyle = isTeammate ? "rgba(0, 145, 220, 0.8)" : "rgba(10, 14, 24, 0.7)";
  ctx.fillRect(14, 8, 228, 40);
  ctx.strokeStyle = isTeammate ? "#00e5ff" : (isBot ? "rgba(255,184,0,0.55)" : "rgba(255,255,255,0.4)");
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 8, 228, 40);
  ctx.font = "bold 23px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = isTeammate ? "#ffffff" : (isBot ? "#ffd580" : "#ffffff");
  ctx.fillText((isTeammate ? "★ " : "") + text.slice(0, 13), 128, 29);

  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true }));
  sp.scale.set(2.15, 0.48, 1);
  sp.position.y = 2.6;
  return sp;
}

export function createCharacterRig(skinId = 0, name = "", showLabel = false, isBot = false, isTeammate = false) {
  const tex = getTextures();
  const skin = SKINS[skinId % SKINS.length] || SKINS[0];
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Soft Ground Contact Shadow
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.55),
    new THREE.MeshBasicMaterial({ map: tex.shadowTex, transparent: true, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.05;
  root.add(shadowDisc);

  const bodyMats = [];
  const trackMat = (m) => { bodyMats.push(m); return m; };

  const primaryMat = trackMat(new THREE.MeshLambertMaterial({ color: skin.primary, flatShading: true }));
  const secondaryMat = trackMat(new THREE.MeshLambertMaterial({ color: skin.secondary, flatShading: true }));
  const skinMat = trackMat(new THREE.MeshLambertMaterial({ color: 0xe8be9e, flatShading: true }));
  const accentMat = trackMat(new THREE.MeshLambertMaterial({ color: skin.accent, flatShading: true }));
  const visorMat = trackMat(new THREE.MeshBasicMaterial({ color: skin.visor || skin.accent }));
  const armorMat = trackMat(new THREE.MeshLambertMaterial({ color: 0x38bdf8, flatShading: true }));

  // Torso + chest stripe + belt
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.32), primaryMat);
  torso.position.y = 1.12;
  bodyGroup.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.13, 0.34), accentMat);
  chestStripe.position.y = 1.24;
  bodyGroup.add(chestStripe);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.34), secondaryMat);
  belt.position.y = 0.82;
  bodyGroup.add(belt);

  // Tactical Armor Vest
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 0.38), armorMat);
  vest.position.y = 1.14;
  vest.visible = false;
  bodyGroup.add(vest);

  // Backpack + glowing core
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.22), secondaryMat);
  pack.position.set(0, 1.16, 0.25);
  const packGlow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.04), visorMat);
  packGlow.position.set(0, 1.28, 0.37);
  bodyGroup.add(pack, packGlow);

  // Head + Helmet + Glowing Tactical Visor
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
  head.position.y = 1.68;
  const helmet = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.25, 0.44),
    trackMat(new THREE.MeshLambertMaterial({ color: skin.helmet, flatShading: true }))
  );
  helmet.position.y = 1.81;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.06), visorMat);
  visor.position.set(0, 1.71, -0.2);
  bodyGroup.add(head, helmet, visor);

  // ==================== HERO-SPECIFIC SIGNATURE 3D ACCESSORIES ====================
  if (skin.accessory === "cape") {
    // ALBAB COMMANDER: Golden Crown Crest + Commander Cape
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 4), accentMat);
    crest.position.set(0, 2.02, -0.1);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.85, 0.05), accentMat);
    cape.position.set(0, 1.0, 0.36);
    cape.rotation.x = 0.14;
    bodyGroup.add(crest, cape);
  } else if (skin.accessory === "wings") {
    // CYBER STRIKER: Glowing Neon Cyan Exo-Wings
    [-0.42, 0.42].forEach((sx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.24), visorMat);
      fin.position.set(sx, 1.38, 0.34);
      fin.rotation.z = sx > 0 ? -0.45 : 0.45;
      fin.rotation.y = sx > 0 ? -0.3 : 0.3;
      bodyGroup.add(fin);
    });
  } else if (skin.accessory === "scarf") {
    // VIPER JUNGLE: Flowing Speed Scarf
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.44), accentMat);
    scarf.position.set(0, 1.48, 0.02);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.05), accentMat);
    tail.position.set(0.12, 1.24, 0.38);
    tail.rotation.x = 0.28;
    bodyGroup.add(scarf, tail);
  } else if (skin.accessory === "horns") {
    // SHADOW REAPER: Glowing Purple Cyber Horns
    [-0.18, 0.18].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 5), visorMat);
      horn.position.set(hx, 2.0, -0.05);
      horn.rotation.z = hx > 0 ? -0.35 : 0.35;
      bodyGroup.add(horn);
    });
  } else if (skin.accessory === "plates") {
    // CRIMSON FURY: Heavy Spiked Shoulder Plates
    [-0.44, 0.44].forEach((px) => {
      const spk = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), accentMat);
      spk.position.set(px, 1.56, 0);
      spk.rotation.z = px > 0 ? -0.5 : 0.5;
      bodyGroup.add(spk);
    });
  } else if (skin.accessory === "antenna") {
    // PHANTOM GHOST: Tactical Recon Antenna + Glowing Beacon
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.46, 5), secondaryMat);
    ant.position.set(0.24, 2.02, 0.04);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), visorMat);
    tip.position.set(0.24, 2.26, 0.04);
    bodyGroup.add(ant, tip);
  }

  // Legs with boots
  const legGeo = new THREE.BoxGeometry(0.21, 0.76, 0.22);
  const bootGeo = new THREE.BoxGeometry(0.23, 0.2, 0.28);
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.15, 0.78, 0);
  const leftLeg = new THREE.Mesh(legGeo, secondaryMat); leftLeg.position.y = -0.38;
  const leftBoot = new THREE.Mesh(bootGeo, accentMat); leftBoot.position.set(0, -0.68, -0.02);
  leftLegPivot.add(leftLeg, leftBoot);
  bodyGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.15, 0.78, 0);
  const rightLeg = new THREE.Mesh(legGeo, secondaryMat); rightLeg.position.y = -0.38;
  const rightBoot = new THREE.Mesh(bootGeo, accentMat); rightBoot.position.set(0, -0.68, -0.02);
  rightLegPivot.add(rightLeg, rightBoot);
  bodyGroup.add(rightLegPivot);

  // Arms with shoulder pads
  const armGeo = new THREE.BoxGeometry(0.17, 0.62, 0.17);
  const padGeo = new THREE.BoxGeometry(0.24, 0.18, 0.24);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.38, 1.38, 0);
  const leftArm = new THREE.Mesh(armGeo, primaryMat); leftArm.position.y = -0.26;
  const leftPad = new THREE.Mesh(padGeo, accentMat); leftPad.position.y = 0.02;
  leftArmPivot.add(leftArm, leftPad);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 1.38, 0);
  const rightArm = new THREE.Mesh(armGeo, primaryMat); rightArm.position.y = -0.26;
  const rightPad = new THREE.Mesh(padGeo, accentMat); rightPad.position.y = 0.02;
  rightArmPivot.add(rightArm, rightPad);
  bodyGroup.add(rightArmPivot);

  // Multi-Part 3D Weapon Assembly
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(-0.04, -0.64, 0.04);
  weaponGroup.rotation.x = Math.PI / 2;
  const gunBodyMat = new THREE.MeshLambertMaterial({ color: 0x2c3442 });
  const gunAccentMat = new THREE.MeshLambertMaterial({ color: 0xffb800 });
  const gunBarrelMat = new THREE.MeshLambertMaterial({ color: 0x161a22 });

  const gunReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 0.5), gunBodyMat);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.48, 6), gunBarrelMat);
  gunBarrel.rotation.x = Math.PI / 2; gunBarrel.position.set(0, 0.02, -0.36);
  const gunMag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.09), gunAccentMat);
  gunMag.position.set(0, -0.14, -0.06); gunMag.rotation.x = 0.2;
  const gunStock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.24), gunAccentMat);
  gunStock.position.set(0, -0.01, 0.32);
  const gunScope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.26, 6), gunBarrelMat);
  gunScope.rotation.x = Math.PI / 2; gunScope.position.set(0, 0.11, -0.04); gunScope.visible = false;

  weaponGroup.add(gunReceiver, gunBarrel, gunMag, gunStock, gunScope);
  rightArmPivot.add(weaponGroup);

  const muzzleFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0xffee66 })
  );
  muzzleFlash.position.set(-0.04, -1.18, 0.04);
  muzzleFlash.visible = false;
  rightArmPivot.add(muzzleFlash);

  // ==================== ACTIVE SKILL 3D VFX (AURA RING & CYBER DOME) ====================
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 2.05, 24),
    new THREE.MeshBasicMaterial({ color: skin.primary, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.12;
  auraRing.visible = false;
  root.add(auraRing);

  const cyberDome = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.28, wireframe: false, side: THREE.DoubleSide, depthWrite: false })
  );
  cyberDome.position.y = 1.2;
  cyberDome.visible = false;
  root.add(cyberDome);

  // ALBAB-branded 3D Parachute Canopy
  const chuteGroup = new THREE.Group();
  chuteGroup.position.set(0, 3.65, 0);
  const canopyCenter = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.26, 1.95), new THREE.MeshLambertMaterial({ map: tex.parachuteTex, side: THREE.DoubleSide }));
  const wingMat = new THREE.MeshLambertMaterial({ color: skin.primary, side: THREE.DoubleSide });
  const canopyLeft = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 1.85), wingMat);
  canopyLeft.position.set(-2.05, -0.38, 0); canopyLeft.rotation.z = 0.42;
  const canopyRight = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 1.85), wingMat);
  canopyRight.position.set(2.05, -0.38, 0); canopyRight.rotation.z = -0.42;
  chuteGroup.add(canopyCenter, canopyLeft, canopyRight);

  const cordPts = [
    [-2.3, -0.45, 0.65], [-0.2, -2.35, 0.1], [2.3, -0.45, 0.65], [0.2, -2.35, 0.1],
    [-2.3, -0.45, -0.65], [-0.2, -2.35, 0.1], [2.3, -0.45, -0.65], [0.2, -2.35, 0.1],
  ];
  const cordGeo = new THREE.BufferGeometry().setFromPoints(cordPts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  chuteGroup.add(new THREE.LineSegments(cordGeo, new THREE.LineBasicMaterial({ color: 0xf1f5f9 })));
  chuteGroup.visible = false;
  root.add(chuteGroup);

  let label = null;
  if (showLabel && name) {
    label = makeNameSprite(name, isBot, isTeammate);
    root.add(label);
  }

  return {
    root, bodyGroup, shadowDisc, vest, leftLegPivot, rightLegPivot,
    leftArmPivot, rightArmPivot, weaponGroup, muzzleFlash, chuteGroup,
    auraRing, cyberDome, label,
    animPhase: Math.random() * 10,
    flashTimer: 0,
    emoteTimer: 0,
    emoteType: "",
    _stealthApplied: false,

    setWeapon(weaponId) {
      const w = WEAPONS[weaponId] || WEAPONS.USP;
      gunBodyMat.color.setHex(w.gunBody || 0x2c3442);
      gunAccentMat.color.setHex(w.gunAccent || 0xffb800);
      weaponGroup.scale.set(1, 1, (w.barrelLen || 0.72) / 0.75);
      gunScope.visible = !!(w.isSniper || w.mythic);
      gunStock.visible = weaponId !== "USP";
    },

    triggerMuzzleFlash() {
      muzzleFlash.visible = true;
      this.flashTimer = 0.065;
    },

    triggerEmote(type = "salute") {
      this.emoteType = type;
      this.emoteTimer = 1.65;
    },

    setSkillFX(activeSkillId) {
      auraRing.visible = !!(activeSkillId && activeSkillId !== "cyber_dome" && activeSkillId !== "shadow_cloak");
      cyberDome.visible = activeSkillId === "cyber_dome";
      const wantStealth = activeSkillId === "shadow_cloak";
      if (wantStealth !== this._stealthApplied) {
        this._stealthApplied = wantStealth;
        for (const m of bodyMats) {
          m.transparent = wantStealth;
          m.opacity = wantStealth ? 0.34 : 1.0;
        }
      }
    },

    updateAnim(dt, speed, state, crouch = false, armor = 0) {
      vest.visible = armor > 0;
      if (this.flashTimer > 0) {
        this.flashTimer -= dt;
        if (this.flashTimer <= 0) muzzleFlash.visible = false;
      }
      if (auraRing.visible) {
        auraRing.rotation.z += dt * 3.2;
        const sc = 0.95 + Math.sin(performance.now() * 0.008) * 0.1;
        auraRing.scale.setScalar(sc);
      }
      if (cyberDome.visible) {
        cyberDome.rotation.y += dt * 1.4;
      }

      const airborne = state === "skydiving" || state === "parachuting" || state === "in_plane";
      shadowDisc.visible = !airborne && state !== "driving";
      chuteGroup.visible = state === "parachuting";

      // Lobby Emote playback
      if (this.emoteTimer > 0) {
        this.emoteTimer = Math.max(0, this.emoteTimer - dt);
        const t = 1 - this.emoteTimer / 1.65;
        if (this.emoteType === "jump") {
          bodyGroup.position.y = Math.sin(t * Math.PI) * 1.1;
          bodyGroup.rotation.y = t * Math.PI * 2;
          leftArmPivot.rotation.set(2.6, 0, -0.5);
          rightArmPivot.rotation.set(2.6, 0, 0.5);
        } else {
          // Victory Salute / Power Charge
          bodyGroup.position.y = Math.sin(t * Math.PI * 2) * 0.08;
          bodyGroup.rotation.y = 0;
          rightArmPivot.rotation.set(2.55, 0, 0.2);
          leftArmPivot.rotation.set(2.2, 0, -0.35);
          auraRing.visible = true;
        }
        if (this.emoteTimer <= 0) {
          bodyGroup.rotation.y = 0;
          bodyGroup.position.y = 0;
          auraRing.visible = false;
        }
        return;
      }

      if (state === "skydiving") {
        bodyGroup.rotation.x = -1.28; bodyGroup.position.y = 0.9;
        leftArmPivot.rotation.set(0, 0, -0.88); rightArmPivot.rotation.set(0, 0, 0.88);
        leftLegPivot.rotation.set(-0.35, 0, -0.25); rightLegPivot.rotation.set(-0.35, 0, 0.25);
        weaponGroup.visible = false;
        return;
      }
      if (state === "parachuting") {
        bodyGroup.rotation.x = -0.1; bodyGroup.position.y = 0;
        leftArmPivot.rotation.set(2.75, 0, -0.28); rightArmPivot.rotation.set(2.75, 0, 0.28);
        leftLegPivot.rotation.set(0.22, 0, 0); rightLegPivot.rotation.set(-0.15, 0, 0);
        weaponGroup.visible = false;
        chuteGroup.rotation.z = Math.sin(performance.now() * 0.0025) * 0.07;
        return;
      }
      if (state === "driving") {
        weaponGroup.visible = false;
        bodyGroup.rotation.x = 0; bodyGroup.position.y = -0.25;
        leftArmPivot.rotation.set(1.1, 0.2, 0); rightArmPivot.rotation.set(1.1, -0.2, 0);
        leftLegPivot.rotation.set(1.3, 0, 0); rightLegPivot.rotation.set(1.3, 0, 0);
        return;
      }

      weaponGroup.visible = true;
      bodyGroup.rotation.x = 0;
      const idleBreath = Math.sin(performance.now() * 0.003 + this.animPhase) * 0.02;
      bodyGroup.position.y = (crouch ? -0.35 : 0) + idleBreath;

      if (speed > 0.4) {
        this.animPhase += dt * Math.min(14, speed * 1.65);
        const swing = Math.sin(this.animPhase) * 0.68;
        leftLegPivot.rotation.set(swing, 0, 0);
        rightLegPivot.rotation.set(-swing, 0, 0);
      } else {
        leftLegPivot.rotation.set(crouch ? 0.35 : 0, 0, 0);
        rightLegPivot.rotation.set(crouch ? -0.2 : 0, 0, 0);
      }
      rightArmPivot.rotation.set(1.42, 0, 0);
      leftArmPivot.rotation.set(1.22, -0.35, 0);
    },
  };
}

// Lightweight Combat Particle Burst Pool (Sparks, Shell Casings, Dust Puffs, Heal Orbs, Gloo Ice Shards)
export class ParticlePool {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.boxGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  }

  burst(x, y, z, color, count = 6, speed = 5.5, gravity = 14, ttl = 0.42, scale = 1) {
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 90) break;
      const m = new THREE.Mesh(this.boxGeo, mat);
      m.position.set(x, y, z);
      m.scale.setScalar(scale * (0.7 + Math.random() * 0.6));
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * speed * 2,
        vy: Math.random() * speed * 1.2 + 1.2,
        vz: (Math.random() - 0.5) * speed * 2,
        gravity, ttl, maxTtl: ttl,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.ttl -= dt;
      if (p.ttl <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 5;
      p.mesh.scale.setScalar(Math.max(0.05, p.ttl / p.maxTtl));
    }
  }

  clear() {
    for (const p of this.particles) this.scene.remove(p.mesh);
    this.particles = [];
  }
}

export function createCargoPlane() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: 0x2f3c4e, flatShading: true });
  const stripeMat = new THREE.MeshLambertMaterial({ color: 0xff6a00, flatShading: true });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xffb800, flatShading: true });
  const propMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.4, 23), bodyMat);
  const bellyStripe = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.85, 22), goldMat);
  bellyStripe.position.y = -0.6;
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 3.0), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  cockpit.position.set(0, 1.0, -10.2);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.7, 5.6, 4), stripeMat);
  nose.rotation.x = -Math.PI / 2; nose.rotation.z = Math.PI / 4; nose.position.z = -14.1;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(32, 0.72, 5.8), bodyMat);
  wing.position.set(0, 1.3, -1);
  const wingTips = new THREE.Mesh(new THREE.BoxGeometry(32.5, 0.78, 1.4), stripeMat);
  wingTips.position.set(0, 1.3, -2.7);
  const tailV = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.6, 4.4), stripeMat);
  tailV.position.set(0, 4.0, 9.8);
  const tailH = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.5, 2.8), bodyMat);
  tailH.position.set(0, 1.4, 10.2);

  g.add(fuselage, bellyStripe, cockpit, nose, wing, wingTips, tailV, tailH);

  const props = [];
  [-7.8, 7.8].forEach((px) => {
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 3.5, 8), bodyMat);
    engine.rotation.x = Math.PI / 2; engine.position.set(px, 0.8, -3.5);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.36, 0.16), propMat);
    blade.position.set(px, 0.8, -5.4);
    g.add(engine, blade);
    props.push(blade);
  });

  return { mesh: g, update(dt) { for (const p of props) p.rotation.z += dt * 30; } };
}

export function createVehicleBuggy() {
  const tex = getTextures();
  const g = new THREE.Group();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.6), new THREE.MeshBasicMaterial({ map: tex.shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.06; g.add(shadow);

  const chassisMat = new THREE.MeshLambertMaterial({ color: 0xe86b15, flatShading: true });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e2532, flatShading: true });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xffb800 });
  const wheelMat = new THREE.MeshLambertMaterial({ color: 0x14171f });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 4.1), chassisMat); body.position.y = 0.82;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 1.35), darkMat); hood.position.set(0, 1.24, -1.15);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.32, 0.35), goldMat); bumper.position.set(0, 0.65, -2.1);
  const cageTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.85), darkMat); cageTop.position.set(0, 2.08, 0.15);
  [[-0.85, 1.62, -0.7], [0.85, 1.62, -0.7], [-0.85, 1.62, 1.0], [0.85, 1.62, 1.0]].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), darkMat);
    post.position.set(px, py, pz); g.add(post);
  });
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), lightMat);
    hl.position.set(lx, 0.95, -2.06); g.add(hl);
  });
  g.add(body, hood, bumper, cageTop);

  const wheels = [];
  const wGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 10); wGeo.rotateZ(Math.PI / 2);
  [[-1.2, 0.5, -1.35], [1.2, 0.5, -1.35], [-1.2, 0.5, 1.35], [1.2, 0.5, 1.35]].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wGeo, wheelMat); w.position.set(wx, wy, wz); g.add(w); wheels.push(w);
  });

  return { mesh: g, spinWheels(distDelta) { for (const w of wheels) w.rotation.x -= distDelta * 1.9; } };
}

export function createAirdropCrate() {
  const tex = getTextures();
  const g = new THREE.Group();
  const crate = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 2.0), new THREE.MeshLambertMaterial({ map: tex.airdropTex }));
  crate.position.y = 1.0; g.add(crate);
  const chute = new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xf8fafc, side: THREE.DoubleSide }));
  chute.position.y = 4.6; g.add(chute);
  const smoke = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.35, 72, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xff2a3c, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }));
  smoke.position.y = 36; smoke.visible = false; g.add(smoke);
  return { group: g, chute, smoke };
}

export function createLootMesh(item) {
  const tex = getTextures();
  const g = new THREE.Group();
  let color = 0xffb800, itemMesh;

  if (item.type === "deathbox") {
    color = 0xff5500;
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), new THREE.MeshLambertMaterial({ map: tex.crateTex }));
    itemMesh.position.y = 0.35;
  } else if (item.type === "weapon") {
    const w = WEAPONS[item.weaponId] || WEAPONS.M4A1;
    color = w.color;
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, w.barrelLen ? w.barrelLen * 1.25 : 0.95), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.34 }));
    itemMesh.position.y = 0.48;
  } else if (item.type === "medkit") {
    color = 0x2ee568;
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.56), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.28 }));
    itemMesh.position.y = 0.45;
  } else if (item.type === "vest") {
    color = 0x38bdf8;
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.32), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.28 }));
    itemMesh.position.y = 0.48;
  } else if (item.type === "gloo") {
    color = 0x00e5ff;
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.25), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.3 }));
    itemMesh.position.y = 0.45;
  } else if (item.type === "grenade") {
    color = 0xff6b00;
    itemMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.32 }));
    itemMesh.position.y = 0.45;
  } else {
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.45), new THREE.MeshLambertMaterial({ color }));
    itemMesh.position.y = 0.42;
  }
  g.add(itemMesh);

  const beamH = item.type === "deathbox" ? 4.2 : 2.3;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.38, beamH, 8, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: item.type === "deathbox" ? 0.38 : 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.y = beamH / 2;
  g.add(beam);

  g.position.set(item.x, item.y, item.z);
  return { group: g, itemMesh };
}
