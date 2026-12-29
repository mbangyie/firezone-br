// ALBAB FIRE — Detailed 3D Heroes, Multi-Part Weapons, ALBAB-01 Plane, Tactical Buggies, Airdrops & FX
import * as THREE from "../vendor/three.module.js";
import { SKINS, WEAPONS } from "./config.js";
import { getTextures } from "./textures.js";

function makeNameSprite(text, isBot = false, isTeammate = false) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 56;
  const ctx = c.getContext("2d");
  ctx.fillStyle = isTeammate ? "rgba(0, 145, 220, 0.78)" : "rgba(10, 14, 24, 0.68)";
  ctx.fillRect(14, 8, 228, 40);
  ctx.strokeStyle = isTeammate ? "#00e5ff" : (isBot ? "rgba(255,184,0,0.5)" : "rgba(255,255,255,0.35)");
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
  sp.position.y = 2.52;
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
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: tex.shadowTex, transparent: true, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.05;
  root.add(shadowDisc);

  const primaryMat = new THREE.MeshLambertMaterial({ color: skin.primary, flatShading: true });
  const secondaryMat = new THREE.MeshLambertMaterial({ color: skin.secondary, flatShading: true });
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xe8be9e, flatShading: true });
  const accentMat = new THREE.MeshLambertMaterial({ color: skin.accent, flatShading: true });
  const visorMat = new THREE.MeshBasicMaterial({ color: skin.visor || skin.accent });
  const armorMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8, flatShading: true });

  // Torso + chest stripe + belt
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.32), primaryMat);
  torso.position.y = 1.12;
  bodyGroup.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.34), accentMat);
  chestStripe.position.y = 1.24;
  bodyGroup.add(chestStripe);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.34), secondaryMat);
  belt.position.y = 0.82;
  bodyGroup.add(belt);

  // Tactical Armor Vest
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.5, 0.38), armorMat);
  vest.position.y = 1.14;
  vest.visible = false;
  bodyGroup.add(vest);

  // Backpack with accent strap
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.22), secondaryMat);
  pack.position.set(0, 1.16, 0.25);
  bodyGroup.add(pack);
  const packGlow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.04), visorMat);
  packGlow.position.set(0, 1.28, 0.37);
  bodyGroup.add(packGlow);

  // Head + Helmet + Glowing Tactical Visor
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
  head.position.y = 1.68;
  bodyGroup.add(head);

  const helmet = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.25, 0.44),
    new THREE.MeshLambertMaterial({ color: skin.helmet, flatShading: true })
  );
  helmet.position.y = 1.81;
  bodyGroup.add(helmet);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.06), visorMat);
  visor.position.set(0, 1.71, -0.2);
  bodyGroup.add(visor);

  // Legs with knee pads & boots
  const legGeo = new THREE.BoxGeometry(0.21, 0.76, 0.22);
  const bootGeo = new THREE.BoxGeometry(0.23, 0.2, 0.28);
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.15, 0.78, 0);
  const leftLeg = new THREE.Mesh(legGeo, secondaryMat);
  leftLeg.position.y = -0.38;
  const leftBoot = new THREE.Mesh(bootGeo, accentMat);
  leftBoot.position.set(0, -0.68, -0.02);
  leftLegPivot.add(leftLeg, leftBoot);
  bodyGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.15, 0.78, 0);
  const rightLeg = new THREE.Mesh(legGeo, secondaryMat);
  rightLeg.position.y = -0.38;
  const rightBoot = new THREE.Mesh(bootGeo, accentMat);
  rightBoot.position.set(0, -0.68, -0.02);
  rightLegPivot.add(rightLeg, rightBoot);
  bodyGroup.add(rightLegPivot);

  // Arms with armored shoulder pads
  const armGeo = new THREE.BoxGeometry(0.17, 0.62, 0.17);
  const padGeo = new THREE.BoxGeometry(0.23, 0.18, 0.23);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.38, 1.38, 0);
  const leftArm = new THREE.Mesh(armGeo, primaryMat);
  leftArm.position.y = -0.26;
  const leftPad = new THREE.Mesh(padGeo, accentMat);
  leftPad.position.y = 0.02;
  leftArmPivot.add(leftArm, leftPad);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 1.38, 0);
  const rightArm = new THREE.Mesh(armGeo, primaryMat);
  rightArm.position.y = -0.26;
  const rightPad = new THREE.Mesh(padGeo, accentMat);
  rightPad.position.y = 0.02;
  rightArmPivot.add(rightArm, rightPad);
  bodyGroup.add(rightArmPivot);

  // Detailed Multi-Part 3D Weapon Assembly attached to Right Arm
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(-0.04, -0.64, 0.04);
  weaponGroup.rotation.x = Math.PI / 2;

  const gunBodyMat = new THREE.MeshLambertMaterial({ color: 0x2c3442 });
  const gunAccentMat = new THREE.MeshLambertMaterial({ color: 0xffb800 });
  const gunBarrelMat = new THREE.MeshLambertMaterial({ color: 0x161a22 });

  const gunReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 0.5), gunBodyMat);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.48, 6), gunBarrelMat);
  gunBarrel.rotation.x = Math.PI / 2;
  gunBarrel.position.set(0, 0.02, -0.36);
  const gunMag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.09), gunAccentMat);
  gunMag.position.set(0, -0.14, -0.06);
  gunMag.rotation.x = 0.2;
  const gunStock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.24), gunAccentMat);
  gunStock.position.set(0, -0.01, 0.32);
  const gunScope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.26, 6), gunBarrelMat);
  gunScope.rotation.x = Math.PI / 2;
  gunScope.position.set(0, 0.11, -0.04);
  gunScope.visible = false;

  weaponGroup.add(gunReceiver, gunBarrel, gunMag, gunStock, gunScope);
  rightArmPivot.add(weaponGroup);

  const muzzleFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.2, 0),
    new THREE.MeshBasicMaterial({ color: 0xffee66 })
  );
  muzzleFlash.position.set(-0.04, -1.16, 0.04);
  muzzleFlash.visible = false;
  rightArmPivot.add(muzzleFlash);

  // ALBAB-branded 3D Parachute Canopy
  const chuteGroup = new THREE.Group();
  chuteGroup.position.set(0, 3.65, 0);
  const canopyMat = new THREE.MeshLambertMaterial({ map: tex.parachuteTex, side: THREE.DoubleSide });
  const wingMat = new THREE.MeshLambertMaterial({ color: skin.primary, side: THREE.DoubleSide });
  const canopyCenter = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.26, 1.95), canopyMat);
  const canopyLeft = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 1.85), wingMat);
  canopyLeft.position.set(-2.05, -0.38, 0);
  canopyLeft.rotation.z = 0.42;
  const canopyRight = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 1.85), wingMat);
  canopyRight.position.set(2.05, -0.38, 0);
  canopyRight.rotation.z = -0.42;
  chuteGroup.add(canopyCenter, canopyLeft, canopyRight);

  const cordPts = [
    [-2.3, -0.45, 0.65], [-0.2, -2.35, 0.1],
    [2.3, -0.45, 0.65], [0.2, -2.35, 0.1],
    [-2.3, -0.45, -0.65], [-0.2, -2.35, 0.1],
    [2.3, -0.45, -0.65], [0.2, -2.35, 0.1],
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
    leftArmPivot, rightArmPivot, weaponGroup, muzzleFlash, chuteGroup, label,
    animPhase: Math.random() * 10,
    flashTimer: 0,

    setWeapon(weaponId) {
      const w = WEAPONS[weaponId] || WEAPONS.USP;
      gunBodyMat.color.setHex(w.gunBody || 0x2c3442);
      gunAccentMat.color.setHex(w.gunAccent || 0xffb800);
      const lenScale = (w.barrelLen || 0.72) / 0.75;
      weaponGroup.scale.set(1, 1, lenScale);
      gunScope.visible = !!(w.isSniper || w.mythic);
      gunStock.visible = weaponId !== "USP";
    },

    triggerMuzzleFlash() {
      muzzleFlash.visible = true;
      this.flashTimer = 0.06;
    },

    updateAnim(dt, speed, state, crouch = false, armor = 0) {
      vest.visible = armor > 0;
      if (this.flashTimer > 0) {
        this.flashTimer -= dt;
        if (this.flashTimer <= 0) muzzleFlash.visible = false;
      }

      const airborne = state === "skydiving" || state === "parachuting" || state === "in_plane";
      shadowDisc.visible = !airborne && state !== "driving";
      chuteGroup.visible = state === "parachuting";

      if (state === "skydiving") {
        bodyGroup.rotation.x = -1.28;
        bodyGroup.position.y = 0.9;
        leftArmPivot.rotation.set(0, 0, -0.88);
        rightArmPivot.rotation.set(0, 0, 0.88);
        leftLegPivot.rotation.set(-0.35, 0, -0.25);
        rightLegPivot.rotation.set(-0.35, 0, 0.25);
        weaponGroup.visible = false;
        return;
      }

      if (state === "parachuting") {
        bodyGroup.rotation.x = -0.1;
        bodyGroup.position.y = 0;
        leftArmPivot.rotation.set(2.75, 0, -0.28);
        rightArmPivot.rotation.set(2.75, 0, 0.28);
        leftLegPivot.rotation.set(0.22, 0, 0);
        rightLegPivot.rotation.set(-0.15, 0, 0);
        weaponGroup.visible = false;
        chuteGroup.rotation.z = Math.sin(performance.now() * 0.0025) * 0.07;
        return;
      }

      if (state === "driving") {
        weaponGroup.visible = false;
        bodyGroup.rotation.x = 0;
        bodyGroup.position.y = -0.25;
        leftArmPivot.rotation.set(1.1, 0.2, 0);
        rightArmPivot.rotation.set(1.1, -0.2, 0);
        leftLegPivot.rotation.set(1.3, 0, 0);
        rightLegPivot.rotation.set(1.3, 0, 0);
        return;
      }

      weaponGroup.visible = true;
      bodyGroup.rotation.x = 0;
      bodyGroup.position.y = crouch ? -0.35 : 0;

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
  nose.rotation.x = -Math.PI / 2;
  nose.rotation.z = Math.PI / 4;
  nose.position.z = -14.1;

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
    engine.rotation.x = Math.PI / 2;
    engine.position.set(px, 0.8, -3.5);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.36, 0.16), propMat);
    blade.position.set(px, 0.8, -5.4);
    g.add(engine, blade);
    props.push(blade);
  });

  return {
    mesh: g,
    update(dt) {
      for (const p of props) p.rotation.z += dt * 30;
    },
  };
}

// Drivable 3D ALBAB Tactical Off-Road Buggy
export function createVehicleBuggy() {
  const tex = getTextures();
  const g = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 5.6),
    new THREE.MeshBasicMaterial({ map: tex.shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.06;
  g.add(shadow);

  const chassisMat = new THREE.MeshLambertMaterial({ color: 0xe86b15, flatShading: true });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e2532, flatShading: true });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xffb800 });
  const wheelMat = new THREE.MeshLambertMaterial({ color: 0x14171f });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 4.1), chassisMat);
  body.position.y = 0.82;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 1.35), darkMat);
  hood.position.set(0, 1.24, -1.15);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.32, 0.35), goldMat);
  bumper.position.set(0, 0.65, -2.1);

  // Roll cage
  const cageTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.85), darkMat);
  cageTop.position.set(0, 2.08, 0.15);
  [[-0.85, 1.62, -0.7], [0.85, 1.62, -0.7], [-0.85, 1.62, 1.0], [0.85, 1.62, 1.0]].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), darkMat);
    post.position.set(px, py, pz);
    g.add(post);
  });

  // Headlights
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), lightMat);
    hl.position.set(lx, 0.95, -2.06);
    g.add(hl);
  });

  g.add(body, hood, bumper, cageTop);

  // 4 Wheels
  const wheels = [];
  const wGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 10);
  wGeo.rotateZ(Math.PI / 2);
  [[-1.2, 0.5, -1.35], [1.2, 0.5, -1.35], [-1.2, 0.5, 1.35], [1.2, 0.5, 1.35]].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wGeo, wheelMat);
    w.position.set(wx, wy, wz);
    g.add(w);
    wheels.push(w);
  });

  return {
    mesh: g,
    spinWheels(distDelta) {
      for (const w of wheels) w.rotation.x -= distDelta * 1.9;
    },
  };
}

// Parachuting Supply Airdrop Crate with Tall Red Smoke Pillar
export function createAirdropCrate() {
  const tex = getTextures();
  const g = new THREE.Group();

  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 2.0, 2.0),
    new THREE.MeshLambertMaterial({ map: tex.airdropTex })
  );
  crate.position.y = 1.0;
  g.add(crate);

  // Parachute during descent
  const chute = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })
  );
  chute.position.y = 4.6;
  g.add(chute);

  // Tall glowing red smoke beacon visible from anywhere on the island!
  const smoke = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 1.35, 68, 8, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xff2a3c,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  smoke.position.y = 35;
  smoke.visible = false;
  g.add(smoke);

  return { group: g, chute, smoke };
}

export function createLootMesh(item) {
  const tex = getTextures();
  const g = new THREE.Group();
  let color = 0xffb800;
  let itemMesh;

  if (item.type === "deathbox") {
    color = 0xff5500;
    itemMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.65, 0.95),
      new THREE.MeshLambertMaterial({ map: tex.crateTex })
    );
    itemMesh.position.y = 0.35;
  } else if (item.type === "weapon") {
    const w = WEAPONS[item.weaponId] || WEAPONS.M4A1;
    color = w.color;
    itemMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.24, w.barrelLen ? w.barrelLen * 1.25 : 0.95),
      new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.32 })
    );
    itemMesh.position.y = 0.48;
  } else if (item.type === "medkit") {
    color = 0x2ee568;
    itemMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.36, 0.56),
      new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.28 })
    );
    itemMesh.position.y = 0.45;
  } else if (item.type === "vest") {
    color = 0x38bdf8;
    itemMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.62, 0.32),
      new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.28 })
    );
    itemMesh.position.y = 0.48;
  } else if (item.type === "gloo") {
    color = 0x00e5ff;
    itemMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.52, 0.25),
      new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.3 })
    );
    itemMesh.position.y = 0.45;
  } else if (item.type === "grenade") {
    color = 0xff6b00;
    itemMesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.26, 0),
      new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.32 })
    );
    itemMesh.position.y = 0.45;
  } else {
    itemMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.35, 0.45),
      new THREE.MeshLambertMaterial({ color })
    );
    itemMesh.position.y = 0.42;
  }
  g.add(itemMesh);

  const beamH = item.type === "deathbox" ? 4.2 : 2.3;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.38, beamH, 8, 1, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: item.type === "deathbox" ? 0.38 : 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beam.position.y = beamH / 2;
  g.add(beam);

  g.position.set(item.x, item.y, item.z);
  return { group: g, itemMesh };
}
