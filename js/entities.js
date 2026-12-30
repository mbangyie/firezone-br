// ALBAB FIRE ZONE v4.0 — Realistic Articulated 3D Heroes (2-Joint Knees & Elbows, PBR Armor, Fluid Animations), 12 Weapons + Skins, Buggies, Airdrops, Smoke & Target Dummies
import * as THREE from "../vendor/three.module.js";
import { SKINS, WEAPONS, WEAPON_SKINS } from "./config.js";
import { getTextures } from "./textures.js";

function makeNameSprite(text, isBot = false, isTeammate = false) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 56;
  const ctx = c.getContext("2d");
  ctx.fillStyle = isTeammate ? "rgba(0, 145, 220, 0.84)" : "rgba(10, 14, 24, 0.72)";
  ctx.fillRect(14, 8, 228, 40);
  ctx.strokeStyle = isTeammate ? "#00e5ff" : (isBot ? "rgba(255,184,0,0.55)" : "rgba(255,255,255,0.45)");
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
  sp.position.y = 2.62;
  return sp;
}

// Build detailed multi-part 3D weapon model matching weapon shape + Weapon Skin finish
export function buildWeaponMesh(weaponId, skinId = "default") {
  const w = WEAPONS[weaponId] || WEAPONS.M4A1;
  const wSkin = WEAPON_SKINS.find((s) => s.id === skinId) || WEAPON_SKINS[0];
  const g = new THREE.Group();

  const bodyCol = wSkin.body !== null ? wSkin.body : (w.gunBody || 0x2a313e);
  const accentCol = wSkin.accent !== null ? wSkin.accent : (w.gunAccent || 0xffb800);
  const emis = wSkin.emissive || (w.mythic ? 0x330814 : 0x000000);

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.42, metalness: 0.55, emissive: emis });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentCol, roughness: 0.3, metalness: 0.7, emissive: emis });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x151922, roughness: 0.35, metalness: 0.78 });
  const glowMat = new THREE.MeshBasicMaterial({ color: accentCol });

  if (w.shape === "katana") {
    // Glowing Curved ALBAB Katana Blade + Tsuba Guard + Wrapped Hilt
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.28, 8), darkMetal);
    hilt.rotation.x = Math.PI / 2; hilt.position.z = 0.12;
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.022, 10), accentMat);
    guard.rotation.x = Math.PI / 2; guard.position.z = -0.02;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.06, 0.92), new THREE.MeshStandardMaterial({ color: 0xe8f1fa, roughness: 0.15, metalness: 0.92 }));
    blade.position.set(0, 0.01, -0.49);
    const edgeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.9), glowMat);
    edgeGlow.position.set(0, 0.038, -0.49);
    g.add(hilt, guard, blade, edgeGlow);
    return g;
  }

  if (w.shape === "pistol") {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.1, 0.36), bodyMat);
    slide.position.set(0, 0.04, -0.08);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8), darkMetal);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.04, -0.28);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.18, 0.095), accentMat);
    grip.position.set(0, -0.07, 0.03); grip.rotation.x = 0.22;
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.04), glowMat);
    sight.position.set(0, 0.1, -0.2);
    g.add(slide, barrel, grip, sight);
    return g;
  }

  // Long guns: AR, AK, SMG, Bullpup, Shotgun, Sniper
  const len = w.barrelLen || 0.78;
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.135, len * 0.56), bodyMat);
  const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.105, len * 0.36), accentMat);
  handguard.position.set(0, 0.005, -len * 0.36);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, len * 0.65, 8), darkMetal);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.025, -len * 0.5);

  // Muzzle brake / Suppressor
  const muzzle = new THREE.Mesh(
    new THREE.CylinderGeometry(w.mythic ? 0.04 : 0.034, w.mythic ? 0.04 : 0.032, w.mythic ? 0.2 : 0.09, 8),
    darkMetal
  );
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, 0.025, -len * 0.82);

  // Pistol grip
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.08), darkMetal);
  grip.position.set(0, -0.12, 0.12); grip.rotation.x = 0.28;

  // Magazine (shape varies: curved AK, horizontal P90 top mag, long SMG, none for double-barrel SG)
  if (w.shape !== "sg") {
    if (w.id === "P90") {
      const topMag = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.38), accentMat);
      topMag.position.set(0, 0.095, -0.12);
      g.add(topMag);
    } else {
      const magH = w.shape === "smg" ? 0.26 : w.shape === "sniper" ? 0.15 : 0.22;
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.058, magH, 0.085), accentMat);
      mag.position.set(0, -0.15, w.shape === "bullpup" ? 0.18 : -0.08);
      mag.rotation.x = w.shape === "ak" ? -0.32 : -0.12;
      g.add(mag);
    }
  } else {
    // Double barrel / underbarrel tube for M1887 & M1014
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, len * 0.56, 8), accentMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, -0.025, -len * 0.44);
    g.add(tube);
  }

  // Tactical Stock
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.12, 0.28), w.shape === "ak" || w.id === "M1887" ? bodyMat : darkMetal);
  stock.position.set(0, -0.02, len * 0.34);
  g.add(receiver, handguard, barrel, muzzle, grip, stock);

  // Optic / Scope (Large sniper scope for AWM, Holo sight for AR/Bullpup/SMG)
  if (w.shape === "sniper") {
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.36, 10), darkMetal);
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.position.set(0, 0.135, -0.04);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 10), glowMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.135, -0.22);
    g.add(scopeTube, lens);
  } else {
    const holo = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.1), darkMetal);
    holo.position.set(0, 0.1, 0.0);
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.02), glowMat);
    dot.position.set(0, 0.1, -0.055);
    g.add(holo, dot);
  }

  // Glowing side energy rail on Mythic / Skinned guns
  if (w.mythic || wSkin.id !== "default") {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.024, len * 0.45), glowMat);
    rail.position.set(0, 0.03, -len * 0.14);
    g.add(rail);
  }

  return g;
}

export function createCharacterRig(skinId = 0, name = "", showLabel = false, isBot = false, isTeammate = false) {
  const tex = getTextures();
  const skin = SKINS[skinId % SKINS.length] || SKINS[0];
  const root = new THREE.Group();

  // Soft Ground Contact Shadow
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({ map: tex.shadowTex, transparent: true, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.05;
  root.add(shadowDisc);

  // Articulated Hierarchy: root -> hipsPivot -> (torsoPivot -> headPivot + Arms) + Legs
  const hipsPivot = new THREE.Group();
  hipsPivot.position.y = 0.92;
  root.add(hipsPivot);

  const bodyMats = [];
  const trackMat = (m) => { bodyMats.push(m); return m; };

  const primaryMat = trackMat(new THREE.MeshStandardMaterial({ color: skin.primary, roughness: 0.48, metalness: 0.25 }));
  const secondaryMat = trackMat(new THREE.MeshStandardMaterial({ color: skin.secondary, roughness: 0.62, metalness: 0.15 }));
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe8bc98, roughness: 0.72, metalness: 0.05 }));
  const accentMat = trackMat(new THREE.MeshStandardMaterial({ color: skin.accent, roughness: 0.28, metalness: 0.68 }));
  const helmetMat = trackMat(new THREE.MeshStandardMaterial({ color: skin.helmet, roughness: 0.35, metalness: 0.45 }));
  const visorMat = trackMat(new THREE.MeshBasicMaterial({ color: skin.visor || skin.accent }));
  const armorMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.65 }));
  const bootMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.55, metalness: 0.3 }));

  // Pelvis + Tactical Utility Belt + Thigh Holster
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.22, 10), secondaryMat);
  pelvis.scale.set(1.15, 1, 0.78);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.25, 0.09, 10), bootMat);
  belt.scale.set(1.16, 1, 0.8); belt.position.y = 0.08;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.05), accentMat);
  buckle.position.set(0, 0.08, -0.2);
  hipsPivot.add(pelvis, belt, buckle);

  // Upper Torso Pivot (allows natural breathing, forward sprint lean, torso twist!)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.12;
  hipsPivot.add(torsoPivot);

  // Sculpted Tapered Chest + Armored Chestplate + Shoulder Harness
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.56, 10), primaryMat);
  chest.scale.set(1.14, 1, 0.72); chest.position.y = 0.28;
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.36), secondaryMat);
  chestPlate.position.set(0, 0.33, -0.02);
  const chestAccent = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.38), accentMat);
  chestAccent.position.set(0, 0.43, -0.02);
  torsoPivot.add(chest, chestPlate, chestAccent);

  // Tactical Armor Vest Overlay (visible when armor > 0)
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.42), armorMat);
  vest.position.set(0, 0.32, -0.01);
  vest.visible = false;
  torsoPivot.add(vest);

  // Detailed Tactical Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.2), secondaryMat);
  pack.position.set(0, 0.32, 0.24);
  const packTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.22), primaryMat);
  packTop.position.set(0, 0.52, 0.24);
  const packGlow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.04), visorMat);
  packGlow.position.set(0, 0.38, 0.35);
  torsoPivot.add(pack, packTop, packGlow);

  // Neck + Articulated Head Pivot (tracks aim pitch & scans in lobby!)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.12, 8), skinMat);
  neck.position.y = 0.6;
  torsoPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  torsoPivot.add(headPivot);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  skull.scale.set(0.95, 1.05, 0.98);
  const helmetDome = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), helmetMat);
  helmetDome.position.y = 0.03;
  const helmetBrim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.14), helmetMat);
  helmetBrim.position.set(0, 0.08, -0.19);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.095, 0.09), visorMat);
  visor.position.set(0, 0.01, -0.17);
  const maskJaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.12), secondaryMat);
  maskJaw.position.set(0, -0.09, -0.15);
  headPivot.add(skull, helmetDome, helmetBrim, visor, maskJaw);

  // Tactical Backpack Lv.3 (Free Fire Style Combat Pack) on Hero Back
  const packGroup = new THREE.Group();
  const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.18), secondaryMat);
  packMain.position.set(0, 0.34, 0.25);
  const packTrim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.2), accentMat);
  packTrim.position.set(0, 0.46, 0.25);
  const packPouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.08), bootMat);
  packPouch.position.set(0, 0.22, 0.35);
  packGroup.add(packMain, packTrim, packPouch);
  torsoPivot.add(packGroup);

  // Hero Signature Accessories
  if (skin.accessory === "cape") {
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), accentMat);
    crest.position.set(0, 0.28, -0.08);
    headPivot.add(crest);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.88, 0.04), accentMat);
    cape.position.set(0, 0.1, 0.36); cape.rotation.x = 0.16;
    torsoPivot.add(cape);
  } else if (skin.accessory === "wings") {
    [-0.4, 0.4].forEach((sx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.24), visorMat);
      fin.position.set(sx, 0.46, 0.34);
      fin.rotation.z = sx > 0 ? -0.48 : 0.48;
      fin.rotation.y = sx > 0 ? -0.28 : 0.28;
      torsoPivot.add(fin);
    });
  } else if (skin.accessory === "scarf") {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 8, 14), accentMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 0.58;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.52, 0.04), accentMat);
    tail.position.set(0.12, 0.36, 0.36); tail.rotation.x = 0.28;
    torsoPivot.add(collar, tail);
  } else if (skin.accessory === "horns") {
    [-0.16, 0.16].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), visorMat);
      horn.position.set(hx, 0.25, -0.04); horn.rotation.z = hx > 0 ? -0.35 : 0.35;
      headPivot.add(horn);
    });
  } else if (skin.accessory === "plates") {
    [-0.38, 0.38].forEach((px) => {
      const spk = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), accentMat);
      spk.position.set(px, 0.62, 0); spk.rotation.z = px > 0 ? -0.52 : 0.52;
      torsoPivot.add(spk);
    });
  } else if (skin.accessory === "antenna") {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.44, 6), secondaryMat);
    ant.position.set(0.22, 0.28, 0.04);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), visorMat);
    tip.position.set(0.22, 0.5, 0.04);
    headPivot.add(ant, tip);
  }

  // ==================== 2-JOINT ARTICULATED LEGS (HIP -> THIGH -> KNEE -> SHIN -> BOOT) ====================
  function buildLeg(sideX) {
    const hip = new THREE.Group();
    hip.position.set(sideX, -0.06, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.092, 0.42, 8), secondaryMat);
    thigh.position.y = -0.21;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), accentMat);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.4, 8), primaryMat);
    shin.position.y = -0.2;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.28), bootMat);
    boot.position.set(0, -0.38, -0.04);
    knee.add(kneePad, shin, boot);
    hip.add(knee);
    hipsPivot.add(hip);
    return { hip, knee };
  }
  const leftLeg = buildLeg(-0.15);
  const rightLeg = buildLeg(0.15);

  // ==================== 2-JOINT ARTICULATED ARMS (SHOULDER -> UPPER -> ELBOW -> FOREARM -> HAND) ====================
  function buildArm(sideX) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideX, 0.48, 0);
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.125, 8, 8), accentMat);
    pauldron.scale.set(1.1, 0.9, 1.0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.32, 8), primaryMat);
    upper.position.y = -0.17;
    shoulder.add(pauldron, upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.33;
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), secondaryMat);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.3, 8), secondaryMat);
    forearm.position.y = -0.15;
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), bootMat);
    glove.position.y = -0.31;
    elbow.add(joint, forearm, glove);
    shoulder.add(elbow);
    torsoPivot.add(shoulder);
    return { shoulder, elbow };
  }
  const leftArm = buildArm(-0.37);
  const rightArm = buildArm(0.37);

  // Weapon mount attached to Right Hand / Forearm
  const weaponMount = new THREE.Group();
  weaponMount.position.set(-0.04, -0.34, 0.02);
  weaponMount.rotation.x = Math.PI / 2;
  rightArm.elbow.add(weaponMount);

  let currentWeaponMesh = buildWeaponMesh("M4A1", "default");
  weaponMount.add(currentWeaponMesh);

  const muzzleFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0xffee66 })
  );
  muzzleFlash.position.set(0, 0.02, -0.78);
  muzzleFlash.visible = false;
  weaponMount.add(muzzleFlash);

  // Active Skill 3D VFX
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 2.08, 28),
    new THREE.MeshBasicMaterial({ color: skin.primary, transparent: true, opacity: 0.74, side: THREE.DoubleSide, depthWrite: false })
  );
  auraRing.rotation.x = -Math.PI / 2; auraRing.position.y = 0.12; auraRing.visible = false;
  root.add(auraRing);

  const cyberDome = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  cyberDome.position.y = 1.2; cyberDome.visible = false;
  root.add(cyberDome);

  // ALBAB FIRE ZONE 3D Parachute Canopy
  const chuteGroup = new THREE.Group();
  chuteGroup.position.set(0, 3.7, 0);
  const canopyCenter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.26, 2.0), new THREE.MeshLambertMaterial({ map: tex.parachuteTex, side: THREE.DoubleSide }));
  const wingMat = new THREE.MeshLambertMaterial({ color: skin.primary, side: THREE.DoubleSide });
  const canopyLeft = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 1.9), wingMat);
  canopyLeft.position.set(-2.1, -0.38, 0); canopyLeft.rotation.z = 0.42;
  const canopyRight = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 1.9), wingMat);
  canopyRight.position.set(2.1, -0.38, 0); canopyRight.rotation.z = -0.42;
  chuteGroup.add(canopyCenter, canopyLeft, canopyRight);

  const cordPts = [
    [-2.35, -0.45, 0.65], [-0.2, -2.35, 0.1], [2.35, -0.45, 0.65], [0.2, -2.35, 0.1],
    [-2.35, -0.45, -0.65], [-0.2, -2.35, 0.1], [2.35, -0.45, -0.65], [0.2, -2.35, 0.1],
  ];
  const cordGeo = new THREE.BufferGeometry().setFromPoints(cordPts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  chuteGroup.add(new THREE.LineSegments(cordGeo, new THREE.LineBasicMaterial({ color: 0xf1f5f9 })));
  chuteGroup.visible = false;
  root.add(chuteGroup);

  let label = null;
  if (showLabel && name) { label = makeNameSprite(name, isBot, isTeammate); root.add(label); }

  return {
    root, hipsPivot, torsoPivot, headPivot, shadowDisc, vest,
    leftLeg, rightLeg, leftArm, rightArm, weaponMount, muzzleFlash,
    chuteGroup, auraRing, cyberDome, label,
    animPhase: Math.random() * 10,
    flashTimer: 0,
    recoilAnim: 0,
    slashAnim: 0,
    reloadAnim: 0,
    emoteTimer: 0,
    emoteType: "",
    curWeaponId: "M4A1",
    curWeaponSkin: "default",
    _stealthApplied: false,

    setWeapon(weaponId, weaponSkinId = this.curWeaponSkin) {
      this.curWeaponId = weaponId;
      this.curWeaponSkin = weaponSkinId || "default";
      if (currentWeaponMesh) weaponMount.remove(currentWeaponMesh);
      currentWeaponMesh = buildWeaponMesh(weaponId, this.curWeaponSkin);
      weaponMount.add(currentWeaponMesh);
      const w = WEAPONS[weaponId] || WEAPONS.M4A1;
      muzzleFlash.position.set(0, 0.02, -(w.barrelLen || 0.78) * 0.9);
    },

    triggerMuzzleFlash() {
      const w = WEAPONS[this.curWeaponId];
      if (w && w.isMelee) { this.slashAnim = 0.34; return; }
      muzzleFlash.visible = true;
      this.flashTimer = 0.065;
      this.recoilAnim = 1.0;
    },

    triggerReloadAnim(dur = 1.4) { this.reloadAnim = dur; },
    triggerEmote(type = "salute") { this.emoteType = type; this.emoteTimer = 1.7; },

    setSkillFX(activeSkillId) {
      auraRing.visible = !!(activeSkillId && activeSkillId !== "cyber_dome" && activeSkillId !== "shadow_cloak");
      cyberDome.visible = activeSkillId === "cyber_dome";
      const wantStealth = activeSkillId === "shadow_cloak";
      if (wantStealth !== this._stealthApplied) {
        this._stealthApplied = wantStealth;
        for (const m of bodyMats) { m.transparent = wantStealth; m.opacity = wantStealth ? 0.32 : 1.0; }
      }
    },

    updateAnim(dt, speed, state, crouch = false, armor = 0, pitch = 0, airborneJump = false, extras = null) {
      vest.visible = armor > 0;
      if (this.flashTimer > 0) { this.flashTimer -= dt; if (this.flashTimer <= 0) muzzleFlash.visible = false; }
      if (this.recoilAnim > 0) this.recoilAnim = Math.max(0, this.recoilAnim - dt * 8.5);
      if (this.slashAnim > 0) this.slashAnim = Math.max(0, this.slashAnim - dt);
      if (this.reloadAnim > 0) this.reloadAnim = Math.max(0, this.reloadAnim - dt);

      if (auraRing.visible) {
        auraRing.rotation.z += dt * 3.2;
        auraRing.scale.setScalar(0.95 + Math.sin(performance.now() * 0.008) * 0.1);
      }
      if (cyberDome.visible) cyberDome.rotation.y += dt * 1.4;

      const airborne = state === "skydiving" || state === "parachuting" || state === "in_plane";
      shadowDisc.visible = !airborne && state !== "driving";
      chuteGroup.visible = state === "parachuting";

      // Lobby Emote Animations
      if (this.emoteTimer > 0) {
        this.emoteTimer = Math.max(0, this.emoteTimer - dt);
        const t = 1 - this.emoteTimer / 1.7;
        if (this.emoteType === "jump") {
          hipsPivot.position.y = 0.92 + Math.sin(t * Math.PI) * 1.15;
          hipsPivot.rotation.y = t * Math.PI * 2;
          leftLeg.hip.rotation.x = 0.7; leftLeg.knee.rotation.x = -1.1;
          rightLeg.hip.rotation.x = 0.7; rightLeg.knee.rotation.x = -1.1;
          leftArm.shoulder.rotation.set(2.5, 0, -0.5); rightArm.shoulder.rotation.set(2.5, 0, 0.5);
          leftArm.elbow.rotation.x = 0.4; rightArm.elbow.rotation.x = 0.4;
        } else {
          hipsPivot.position.y = 0.92 + Math.sin(t * Math.PI * 2) * 0.06;
          hipsPivot.rotation.y = 0;
          torsoPivot.rotation.x = -0.08;
          rightArm.shoulder.rotation.set(2.45, 0, 0.25); rightArm.elbow.rotation.x = 0.55;
          leftArm.shoulder.rotation.set(2.15, 0, -0.35); leftArm.elbow.rotation.x = 0.45;
          auraRing.visible = true;
        }
        if (this.emoteTimer <= 0) { hipsPivot.rotation.y = 0; hipsPivot.position.y = 0.92; torsoPivot.rotation.x = 0; auraRing.visible = false; }
        return;
      }

      // Skydiving aerodynamic arch with fluttering bent knees
      if (state === "skydiving") {
        const flutter = Math.sin(performance.now() * 0.014) * 0.12;
        hipsPivot.position.y = 1.1;
        hipsPivot.rotation.set(-1.32, 0, 0);
        torsoPivot.rotation.set(0.18, 0, 0);
        headPivot.rotation.set(0.75, 0, 0);
        leftArm.shoulder.rotation.set(0.3, 0, -1.05 + flutter); leftArm.elbow.rotation.x = 0.55;
        rightArm.shoulder.rotation.set(0.3, 0, 1.05 - flutter); rightArm.elbow.rotation.x = 0.55;
        leftLeg.hip.rotation.set(-0.2 + flutter, 0, -0.22); leftLeg.knee.rotation.x = -0.65;
        rightLeg.hip.rotation.set(-0.2 - flutter, 0, 0.22); rightLeg.knee.rotation.x = -0.65;
        weaponMount.visible = false;
        return;
      }

      // Parachuting gentle swing
      if (state === "parachuting") {
        const sway = Math.sin(performance.now() * 0.0028) * 0.08;
        hipsPivot.position.y = 0.92;
        hipsPivot.rotation.set(-0.08, 0, sway);
        torsoPivot.rotation.set(0, 0, 0);
        headPivot.rotation.set(-0.2, 0, 0);
        leftArm.shoulder.rotation.set(2.65, 0, -0.25); leftArm.elbow.rotation.x = 0.35;
        rightArm.shoulder.rotation.set(2.65, 0, 0.25); rightArm.elbow.rotation.x = 0.35;
        leftLeg.hip.rotation.set(0.28, 0, 0); leftLeg.knee.rotation.x = -0.45;
        rightLeg.hip.rotation.set(-0.1, 0, 0); rightLeg.knee.rotation.x = -0.25;
        weaponMount.visible = false;
        chuteGroup.rotation.z = sway;
        return;
      }

      // Driving seated posture
      if (state === "driving") {
        weaponMount.visible = false;
        hipsPivot.position.y = 0.68; hipsPivot.rotation.set(0, 0, 0); torsoPivot.rotation.set(0.08, 0, 0);
        leftArm.shoulder.rotation.set(1.05, 0.22, 0); leftArm.elbow.rotation.x = 0.35;
        rightArm.shoulder.rotation.set(1.05, -0.22, 0); rightArm.elbow.rotation.x = 0.35;
        leftLeg.hip.rotation.set(1.35, 0, 0); leftLeg.knee.rotation.x = -1.25;
        rightLeg.hip.rotation.set(1.35, 0, 0); rightLeg.knee.rotation.x = -1.25;
        return;
      }

      // Ground Combat: Fluid Articulated Locomotion, Tactical Slide, Strafe Lean, Jump, Recoil, Reload & Katana Slash
      weaponMount.visible = true;
      const damp = Math.min(1, dt * 14);
      const lerpTo = (cur, tgt) => cur + (tgt - cur) * damp;
      const sliding = !!(extras && extras.sliding);
      const prone = !!(extras && extras.prone);
      const strafe = extras && extras.strafe ? extras.strafe : 0;
      const landDip = extras && extras.landDip ? extras.landDip : 0;
      const tNow = performance.now() * 0.0025;
      const breath = Math.sin(tNow + this.animPhase) * 0.018;
      headPivot.rotation.set(
        lerpTo(headPivot.rotation.x, prone ? 1.05 : Math.max(-0.48, Math.min(0.48, -pitch * 0.55))),
        lerpTo(headPivot.rotation.y, speed < 0.2 ? Math.sin(tNow * 0.6) * 0.14 : -strafe * 0.18),
        0
      );

      if (prone) {
        // Free Fire Prone / Tiarap Posture with Belly-Crawl Leg Motion!
        const crawl = speed > 0.25 ? Math.sin(tNow * 7.5) * 0.35 : 0;
        hipsPivot.position.y = lerpTo(hipsPivot.position.y, 0.26);
        hipsPivot.rotation.x = lerpTo(hipsPivot.rotation.x, -1.48);
        hipsPivot.rotation.z = lerpTo(hipsPivot.rotation.z, crawl * 0.18);
        torsoPivot.rotation.x = lerpTo(torsoPivot.rotation.x, 0.22);
        torsoPivot.rotation.y = lerpTo(torsoPivot.rotation.y, 0);
        leftLeg.hip.rotation.x = lerpTo(leftLeg.hip.rotation.x, -0.15 + crawl);
        leftLeg.knee.rotation.x = lerpTo(leftLeg.knee.rotation.x, -0.25 - Math.abs(crawl) * 0.6);
        rightLeg.hip.rotation.x = lerpTo(rightLeg.hip.rotation.x, -0.15 - crawl);
        rightLeg.knee.rotation.x = lerpTo(rightLeg.knee.rotation.x, -0.25 - Math.abs(crawl) * 0.6);
      } else if (sliding) {
        // Dynamic Tactical Slide Pose: low lean-back, front leg extended, rear knee tucked
        hipsPivot.position.y = lerpTo(hipsPivot.position.y, 0.44);
        hipsPivot.rotation.x = lerpTo(hipsPivot.rotation.x, 0.62);
        hipsPivot.rotation.z = lerpTo(hipsPivot.rotation.z, -strafe * 0.16);
        torsoPivot.rotation.x = lerpTo(torsoPivot.rotation.x, -0.35);
        torsoPivot.rotation.y = lerpTo(torsoPivot.rotation.y, 0.18);
        leftLeg.hip.rotation.x = lerpTo(leftLeg.hip.rotation.x, 1.05);
        leftLeg.knee.rotation.x = lerpTo(leftLeg.knee.rotation.x, -0.18);
        rightLeg.hip.rotation.x = lerpTo(rightLeg.hip.rotation.x, -0.35);
        rightLeg.knee.rotation.x = lerpTo(rightLeg.knee.rotation.x, -1.45);
      } else if (airborneJump) {
        hipsPivot.position.y = lerpTo(hipsPivot.position.y, 0.96);
        hipsPivot.rotation.x = lerpTo(hipsPivot.rotation.x, 0);
        hipsPivot.rotation.z = lerpTo(hipsPivot.rotation.z, -strafe * 0.12);
        torsoPivot.rotation.x = lerpTo(torsoPivot.rotation.x, 0.12);
        torsoPivot.rotation.y = lerpTo(torsoPivot.rotation.y, 0);
        leftLeg.hip.rotation.x = lerpTo(leftLeg.hip.rotation.x, 0.68);
        leftLeg.knee.rotation.x = lerpTo(leftLeg.knee.rotation.x, -1.15);
        rightLeg.hip.rotation.x = lerpTo(rightLeg.hip.rotation.x, -0.25);
        rightLeg.knee.rotation.x = lerpTo(rightLeg.knee.rotation.x, -0.62);
      } else if (speed > 0.35) {
        this.animPhase += dt * Math.min(14.5, speed * 1.58);
        const s = Math.sin(this.animPhase);
        const c = Math.cos(this.animPhase);
        const stride = crouch ? 0.56 : Math.min(0.98, speed * 0.105);
        const targetY = (crouch ? 0.64 : 0.92) + Math.abs(c) * (crouch ? 0.04 : 0.072) - landDip * 0.25;
        hipsPivot.position.y = lerpTo(hipsPivot.position.y, targetY);
        hipsPivot.rotation.x = lerpTo(hipsPivot.rotation.x, 0);
        hipsPivot.rotation.z = lerpTo(hipsPivot.rotation.z, s * 0.045 - strafe * 0.14);
        torsoPivot.rotation.x = lerpTo(torsoPivot.rotation.x, crouch ? -0.28 : -Math.min(0.26, speed * 0.025));
        torsoPivot.rotation.y = lerpTo(torsoPivot.rotation.y, -s * 0.1);

        // Real 2-joint knee bending with smooth gait!
        leftLeg.hip.rotation.x = lerpTo(leftLeg.hip.rotation.x, s * stride + (crouch ? 0.48 : 0));
        leftLeg.knee.rotation.x = lerpTo(leftLeg.knee.rotation.x, -Math.max(0.08, -c * 0.98 + (crouch ? 0.68 : 0.18)));
        rightLeg.hip.rotation.x = lerpTo(rightLeg.hip.rotation.x, -s * stride + (crouch ? 0.48 : 0));
        rightLeg.knee.rotation.x = lerpTo(rightLeg.knee.rotation.x, -Math.max(0.08, c * 0.98 + (crouch ? 0.68 : 0.18)));
      } else {
        hipsPivot.position.y = lerpTo(hipsPivot.position.y, (crouch ? 0.62 : 0.92) + breath - landDip * 0.28);
        hipsPivot.rotation.x = lerpTo(hipsPivot.rotation.x, 0);
        hipsPivot.rotation.z = lerpTo(hipsPivot.rotation.z, 0);
        torsoPivot.rotation.x = lerpTo(torsoPivot.rotation.x, crouch ? -0.22 : 0);
        torsoPivot.rotation.y = lerpTo(torsoPivot.rotation.y, 0);
        if (crouch) {
          leftLeg.hip.rotation.x = lerpTo(leftLeg.hip.rotation.x, 0.85);
          leftLeg.knee.rotation.x = lerpTo(leftLeg.knee.rotation.x, -1.35);
          rightLeg.hip.rotation.x = lerpTo(rightLeg.hip.rotation.x, -0.2);
          rightLeg.knee.rotation.x = lerpTo(rightLeg.knee.rotation.x, -0.95);
        } else {
          leftLeg.hip.rotation.x = lerpTo(leftLeg.hip.rotation.x, 0.06);
          leftLeg.knee.rotation.x = lerpTo(leftLeg.knee.rotation.x, -0.1);
          rightLeg.hip.rotation.x = lerpTo(rightLeg.hip.rotation.x, -0.06);
          rightLeg.knee.rotation.x = lerpTo(rightLeg.knee.rotation.x, -0.08);
        }
      }

      // Arms: Katana slash vs Reload vs Two-Handed Rifle Aim with Recoil
      const w = WEAPONS[this.curWeaponId];
      if (w && w.isMelee) {
        if (this.slashAnim > 0) {
          const p = 1 - this.slashAnim / 0.34;
          rightArm.shoulder.rotation.set(1.5, -1.2 + p * 2.5, 0.3);
          rightArm.elbow.rotation.x = 0.2;
          leftArm.shoulder.rotation.set(0.4, 0, -0.35);
          leftArm.elbow.rotation.x = 0.6;
        } else {
          rightArm.shoulder.rotation.set(0.55 + Math.sin(tNow) * 0.05, 0.2, 0.15);
          rightArm.elbow.rotation.x = 0.55;
          leftArm.shoulder.rotation.set(0.35, 0, -0.18);
          leftArm.elbow.rotation.x = 0.45;
        }
      } else if (this.reloadAnim > 0) {
        const pulse = Math.sin(this.reloadAnim * 7) * 0.25;
        rightArm.shoulder.rotation.set(1.05, 0.25, 0.15);
        rightArm.elbow.rotation.x = 0.55;
        leftArm.shoulder.rotation.set(0.85 + pulse, -0.45, 0);
        leftArm.elbow.rotation.x = 0.95;
      } else {
        const kick = this.recoilAnim * 0.18;
        const aimPitch = Math.max(-0.35, Math.min(0.45, -pitch * 0.42));
        rightArm.shoulder.rotation.set(1.18 + aimPitch + kick, 0.08, 0.04);
        rightArm.elbow.rotation.x = 0.32 + kick * 0.6;
        leftArm.shoulder.rotation.set(1.05 + aimPitch + kick * 0.5, -0.52, 0.06);
        leftArm.elbow.rotation.x = 0.58;
      }
    },
  };
}

// Shooting Range Target Dummy for Training Ground
export function createTargetDummy() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff2a3c });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.16, 12), poleMat);
  base.position.y = 0.08;
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8), poleMat);
  stand.position.y = 0.5;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 0.25), bodyMat);
  torso.position.y = 1.25;
  const bullseye = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12), ringMat);
  bullseye.rotation.x = Math.PI / 2; bullseye.position.y = 1.28;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), ringMat);
  head.position.y = 1.88;
  g.add(base, stand, torso, bullseye, head);
  return g;
}

// Billowing 3D Tactical Smoke Cloud
export function createSmokeCloud() {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0xe8eef5, transparent: true, opacity: 0.78, depthWrite: false });
  const puffs = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + (i % 3) * 0.45, 1), mat);
    const a = (i / 6) * Math.PI * 2;
    m.position.set(i === 0 ? 0 : Math.cos(a) * 1.6, 1.3 + (i % 2) * 0.9, i === 0 ? 0 : Math.sin(a) * 1.6);
    g.add(m);
    puffs.push(m);
  }
  return { group: g, puffs, mat };
}

export class ParticlePool {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.boxGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  }

  burst(x, y, z, color, count = 6, speed = 5.5, gravity = 14, ttl = 0.42, scale = 1) {
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 95) break;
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
      if (p.ttl <= 0) { this.scene.remove(p.mesh); this.particles.splice(i, 1); continue; }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt; p.mesh.position.y += p.vy * dt; p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += dt * 7; p.mesh.rotation.y += dt * 5;
      p.mesh.scale.setScalar(Math.max(0.05, p.ttl / p.maxTtl));
    }
  }

  clear() { for (const p of this.particles) this.scene.remove(p.mesh); this.particles = []; }
}

export function createCargoPlane() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2c394b, roughness: 0.45, metalness: 0.5 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xff6200, roughness: 0.35, metalness: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffb800, roughness: 0.3, metalness: 0.65 });
  const propMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.4, 23), bodyMat);
  const bellyStripe = new THREE.Mesh(new THREE.BoxGeometry(4.78, 0.88, 22), goldMat); bellyStripe.position.y = -0.6;
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 3.0), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); cockpit.position.set(0, 1.0, -10.2);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.7, 5.6, 4), stripeMat); nose.rotation.x = -Math.PI / 2; nose.rotation.z = Math.PI / 4; nose.position.z = -14.1;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(32, 0.72, 5.8), bodyMat); wing.position.set(0, 1.3, -1);
  const wingTips = new THREE.Mesh(new THREE.BoxGeometry(32.5, 0.78, 1.4), stripeMat); wingTips.position.set(0, 1.3, -2.7);
  const tailV = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.6, 4.4), stripeMat); tailV.position.set(0, 4.0, 9.8);
  const tailH = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.5, 2.8), bodyMat); tailH.position.set(0, 1.4, 10.2);
  g.add(fuselage, bellyStripe, cockpit, nose, wing, wingTips, tailV, tailH);

  const props = [];
  [-7.8, 7.8].forEach((px) => {
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 3.5, 8), bodyMat);
    engine.rotation.x = Math.PI / 2; engine.position.set(px, 0.8, -3.5);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.36, 0.16), propMat);
    blade.position.set(px, 0.8, -5.4);
    g.add(engine, blade); props.push(blade);
  });
  return { mesh: g, update(dt) { for (const p of props) p.rotation.z += dt * 30; } };
}

export function createVehicleBuggy() {
  const tex = getTextures();
  const g = new THREE.Group();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 5.7), new THREE.MeshBasicMaterial({ map: tex.shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.06; g.add(shadow);

  const chassisMat = new THREE.MeshStandardMaterial({ color: 0xe86b15, roughness: 0.38, metalness: 0.5 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.5, metalness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffb800, roughness: 0.3, metalness: 0.7 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.8 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 4.1), chassisMat); body.position.y = 0.82;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 1.35), darkMat); hood.position.set(0, 1.24, -1.15);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.32, 0.35), goldMat); bumper.position.set(0, 0.65, -2.1);
  const cageTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.85), darkMat); cageTop.position.set(0, 2.08, 0.15);
  [[-0.85, 1.62, -0.7], [0.85, 1.62, -0.7], [-0.85, 1.62, 1.0], [0.85, 1.62, 1.0]].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), darkMat); post.position.set(px, py, pz); g.add(post);
  });
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), lightMat); hl.position.set(lx, 0.95, -2.06); g.add(hl);
  });
  g.add(body, hood, bumper, cageTop);

  const wheels = [];
  const wGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 12); wGeo.rotateZ(Math.PI / 2);
  [[-1.2, 0.5, -1.35], [1.2, 0.5, -1.35], [-1.2, 0.5, 1.35], [1.2, 0.5, 1.35]].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wGeo, wheelMat); w.position.set(wx, wy, wz); g.add(w); wheels.push(w);
  });
  return { mesh: g, spinWheels(distDelta) { for (const w of wheels) w.rotation.x -= distDelta * 1.9; } };
}

export function createAirdropCrate() {
  const tex = getTextures();
  const g = new THREE.Group();
  const crate = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 2.0), new THREE.MeshStandardMaterial({ map: tex.airdropTex, roughness: 0.4, metalness: 0.35 }));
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
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), new THREE.MeshStandardMaterial({ map: tex.crateTex, roughness: 0.6 }));
    itemMesh.position.y = 0.35;
  } else if (item.type === "weapon") {
    const w = WEAPONS[item.weaponId] || WEAPONS.M4A1;
    color = w.color;
    itemMesh = buildWeaponMesh(w.id, "default");
    itemMesh.scale.setScalar(1.35);
    itemMesh.position.y = 0.55;
  } else if (item.type === "medkit") {
    color = 0x2ee568;
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.56), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25 }));
    itemMesh.position.y = 0.45;
  } else if (item.type === "ffcoin") {
    color = 0xffd700;
    itemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14), new THREE.MeshStandardMaterial({ color, emissive: 0xb45309, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.2 }));
    itemMesh.rotation.z = Math.PI / 2;
    itemMesh.position.y = 0.5;
  } else if (item.type === "vest") {
    color = 0x38bdf8;
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.32), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, metalness: 0.5 }));
    itemMesh.position.y = 0.48;
  } else if (item.type === "gloo") {
    color = 0x00e5ff;
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.25), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.28 }));
    itemMesh.position.y = 0.45;
  } else if (item.type === "grenade") {
    color = 0xff6b00;
    itemMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3 }));
    itemMesh.position.y = 0.45;
  } else if (item.type === "smoke") {
    color = 0xcbd5e1;
    itemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.44, 8), new THREE.MeshStandardMaterial({ color, emissive: 0x475569 }));
    itemMesh.position.y = 0.45;
  } else {
    itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.45), new THREE.MeshLambertMaterial({ color }));
    itemMesh.position.y = 0.42;
  }
  g.add(itemMesh);

  const beamH = item.type === "deathbox" ? 4.2 : 2.3;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.38, beamH, 8, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: item.type === "deathbox" ? 0.38 : 0.26, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.y = beamH / 2;
  g.add(beam);

  g.position.set(item.x, item.y, item.z);
  return { group: g, itemMesh };
}
