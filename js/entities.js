// FIREZONE BR — 3D Character Rigs, Cargo Plane, Parachute, Loot Pickups & FX
import * as THREE from "../vendor/three.module.js";
import { SKINS, WEAPONS } from "./config.js";

function makeNameSprite(text, isBot = false) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 56;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(10, 14, 24, 0.65)";
  ctx.roundRect ? ctx.roundRect(14, 8, 228, 40, 10) : ctx.fillRect(14, 8, 228, 40);
  ctx.fill();
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = isBot ? "#ffd580" : "#ffffff";
  ctx.fillText(text.slice(0, 14), 128, 29);

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(2.1, 0.46, 1);
  sp.position.y = 2.45;
  return sp;
}

export function createCharacterRig(skinId = 0, name = "", showLabel = false, isBot = false) {
  const skin = SKINS[skinId % SKINS.length] || SKINS[0];
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const primaryMat = new THREE.MeshLambertMaterial({ color: skin.primary, flatShading: true });
  const secondaryMat = new THREE.MeshLambertMaterial({ color: skin.secondary, flatShading: true });
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xe8be9e, flatShading: true });
  const accentMat = new THREE.MeshLambertMaterial({ color: skin.accent, flatShading: true });
  const armorMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8, flatShading: true });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.3), primaryMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Tactical vest overlay (visible when armor > 0)
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.36), armorMat);
  vest.position.y = 1.14;
  vest.visible = false;
  bodyGroup.add(vest);

  // Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.2), secondaryMat);
  pack.position.set(0, 1.16, 0.24);
  pack.castShadow = true;
  bodyGroup.add(pack);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
  head.position.y = 1.68;
  head.castShadow = true;
  bodyGroup.add(head);

  // Tactical helmet / headband
  const helmet = new THREE.Mesh(
    new THREE.BoxGeometry(0.43, 0.22, 0.43),
    new THREE.MeshLambertMaterial({ color: skin.helmet, flatShading: true })
  );
  helmet.position.y = 1.8;
  bodyGroup.add(helmet);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.06), accentMat);
  visor.position.set(0, 1.71, -0.2);
  bodyGroup.add(visor);

  // Limbs (pivoted from shoulder/hip)
  const legGeo = new THREE.BoxGeometry(0.21, 0.76, 0.22);
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.15, 0.78, 0);
  const leftLeg = new THREE.Mesh(legGeo, secondaryMat);
  leftLeg.position.y = -0.38;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);
  bodyGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.15, 0.78, 0);
  const rightLeg = new THREE.Mesh(legGeo, secondaryMat);
  rightLeg.position.y = -0.38;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);
  bodyGroup.add(rightLegPivot);

  const armGeo = new THREE.BoxGeometry(0.17, 0.62, 0.17);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.37, 1.38, 0);
  const leftArm = new THREE.Mesh(armGeo, primaryMat);
  leftArm.position.y = -0.26;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.37, 1.38, 0);
  const rightArm = new THREE.Mesh(armGeo, primaryMat);
  rightArm.position.y = -0.26;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  bodyGroup.add(rightArmPivot);

  // Weapon mesh attached to right arm (extends along local -Y which points world -Z when aiming)
  const weaponMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.12, 0.72),
    new THREE.MeshLambertMaterial({ color: 0x262c36 })
  );
  weaponMesh.position.set(-0.04, -0.68, 0.04);
  weaponMesh.rotation.x = Math.PI / 2;
  rightArmPivot.add(weaponMesh);

  // Muzzle flash sphere
  const muzzleFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshBasicMaterial({ color: 0xffee66 })
  );
  muzzleFlash.position.set(-0.04, -1.08, 0.04);
  muzzleFlash.visible = false;
  rightArmPivot.add(muzzleFlash);

  // Deployable 3D Parachute Canopy + Straps
  const chuteGroup = new THREE.Group();
  chuteGroup.position.set(0, 3.6, 0);
  const canopyMat = new THREE.MeshLambertMaterial({
    color: skin.primary,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const canopyAccentMat = new THREE.MeshLambertMaterial({
    color: skin.accent,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const canopyCenter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 1.85), canopyMat);
  chuteGroup.add(canopyCenter);
  const canopyLeft = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 1.75), canopyAccentMat);
  canopyLeft.position.set(-1.95, -0.38, 0);
  canopyLeft.rotation.z = 0.42;
  chuteGroup.add(canopyLeft);
  const canopyRight = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 1.75), canopyAccentMat);
  canopyRight.position.set(1.95, -0.38, 0);
  canopyRight.rotation.z = -0.42;
  chuteGroup.add(canopyRight);

  // Parachute riser cords
  const cordMat = new THREE.LineBasicMaterial({ color: 0xeeeeee });
  const cordPoints = [
    [-2.2, -0.45, 0.6], [-0.2, -2.3, 0.1],
    [2.2, -0.45, 0.6], [0.2, -2.3, 0.1],
    [-2.2, -0.45, -0.6], [-0.2, -2.3, 0.1],
    [2.2, -0.45, -0.6], [0.2, -2.3, 0.1],
  ];
  const cordGeo = new THREE.BufferGeometry().setFromPoints(
    cordPoints.map((p) => new THREE.Vector3(p[0], p[1], p[2]))
  );
  chuteGroup.add(new THREE.LineSegments(cordGeo, cordMat));
  chuteGroup.visible = false;
  root.add(chuteGroup);

  let label = null;
  if (showLabel && name) {
    label = makeNameSprite(name, isBot);
    root.add(label);
  }

  return {
    root,
    bodyGroup,
    vest,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    weaponMesh,
    muzzleFlash,
    chuteGroup,
    label,
    animPhase: Math.random() * 10,
    flashTimer: 0,

    setWeapon(weaponId) {
      const w = WEAPONS[weaponId] || WEAPONS.USP;
      weaponMesh.scale.set(
        w.modelScale[0] / 0.1,
        w.modelScale[1] / 0.12,
        w.modelScale[2] / 0.72
      );
      weaponMesh.material.color.setHex(weaponId === "AWM" ? 0x3b4a33 : weaponId === "M1887" ? 0x4a2c1d : 0x262c36);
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

      chuteGroup.visible = state === "parachuting";

      if (state === "skydiving") {
        // Horizontal belly-down skydiving pose facing forward (-Z)
        bodyGroup.rotation.x = -1.28;
        bodyGroup.position.y = 0.9;
        leftArmPivot.rotation.set(0, 0, -0.85);
        rightArmPivot.rotation.set(0, 0, 0.85);
        leftLegPivot.rotation.set(-0.35, 0, -0.25);
        rightLegPivot.rotation.set(-0.35, 0, 0.25);
        weaponMesh.visible = false;
        return;
      }

      if (state === "parachuting") {
        bodyGroup.rotation.x = -0.1;
        bodyGroup.position.y = 0;
        leftArmPivot.rotation.set(2.75, 0, -0.28);
        rightArmPivot.rotation.set(2.75, 0, 0.28);
        leftLegPivot.rotation.set(0.25, 0, 0);
        rightLegPivot.rotation.set(-0.15, 0, 0);
        weaponMesh.visible = false;
        chuteGroup.rotation.z = Math.sin(performance.now() * 0.0025) * 0.07;
        return;
      }

      weaponMesh.visible = true;
      bodyGroup.rotation.x = 0;
      bodyGroup.position.y = crouch ? -0.35 : 0;

      if (speed > 0.4) {
        this.animPhase += dt * Math.min(14, speed * 1.65);
        const swing = Math.sin(this.animPhase) * 0.65;
        leftLegPivot.rotation.set(swing, 0, 0);
        rightLegPivot.rotation.set(-swing, 0, 0);
      } else {
        leftLegPivot.rotation.set(crouch ? 0.35 : 0, 0, 0);
        rightLegPivot.rotation.set(crouch ? -0.2 : 0, 0, 0);
      }

      // Aiming rifle posture (arms raised forward toward -Z)
      rightArmPivot.rotation.set(1.42, 0, 0);
      leftArmPivot.rotation.set(1.22, -0.35, 0);
    },
  };
}

export function createCargoPlane() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: 0x3b4859, flatShading: true });
  const stripeMat = new THREE.MeshLambertMaterial({ color: 0xff6a00, flatShading: true });
  const propMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

  // Fuselage
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.2, 22), bodyMat);
  g.add(fuselage);

  // Nose cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.5, 4), stripeMat);
  nose.rotation.x = -Math.PI / 2;
  nose.rotation.z = Math.PI / 4;
  nose.position.z = -13.6;
  g.add(nose);

  // Wings
  const wing = new THREE.Mesh(new THREE.BoxGeometry(30, 0.7, 5.6), bodyMat);
  wing.position.set(0, 1.3, -1);
  g.add(wing);

  const wingTips = new THREE.Mesh(new THREE.BoxGeometry(30.6, 0.75, 1.4), stripeMat);
  wingTips.position.set(0, 1.3, -2.6);
  g.add(wingTips);

  // Tail fin & horizontal stabilizer
  const tailV = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.2, 4.2), stripeMat);
  tailV.position.set(0, 3.8, 9.5);
  g.add(tailV);

  const tailH = new THREE.Mesh(new THREE.BoxGeometry(11, 0.5, 2.8), bodyMat);
  tailH.position.set(0, 1.4, 9.8);
  g.add(tailH);

  // 2 Spinning Propellers
  const props = [];
  [-7.5, 7.5].forEach((px) => {
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.4, 8), bodyMat);
    engine.rotation.x = Math.PI / 2;
    engine.position.set(px, 0.8, -3.5);
    g.add(engine);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 0.15), propMat);
    blade.position.set(px, 0.8, -5.3);
    g.add(blade);
    props.push(blade);
  });

  return {
    mesh: g,
    update(dt) {
      for (const p of props) p.rotation.z += dt * 28;
    },
  };
}

export function createLootMesh(item) {
  const g = new THREE.Group();
  let color = 0xffb800;
  let boxGeo;

  if (item.type === "weapon") {
    const w = WEAPONS[item.weaponId] || WEAPONS.M4A1;
    color = w.color;
    boxGeo = new THREE.BoxGeometry(0.24, 0.24, 1.05);
  } else if (item.type === "medkit") {
    color = 0x2ee568;
    boxGeo = new THREE.BoxGeometry(0.55, 0.36, 0.55);
  } else if (item.type === "vest") {
    color = 0x38bdf8;
    boxGeo = new THREE.BoxGeometry(0.55, 0.62, 0.32);
  } else if (item.type === "gloo") {
    color = 0x00e5ff;
    boxGeo = new THREE.BoxGeometry(0.52, 0.52, 0.25);
  } else {
    color = 0xffd166;
    boxGeo = new THREE.BoxGeometry(0.45, 0.35, 0.45);
  }

  const itemMesh = new THREE.Mesh(
    boxGeo,
    new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.25 })
  );
  itemMesh.position.y = 0.45;
  g.add(itemMesh);

  // Glowing vertical beacon ring so loot is easy to spot like Free Fire
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.35, 2.2, 8, 1, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beam.position.y = 1.1;
  g.add(beam);

  g.position.set(item.x, item.y, item.z);
  return { group: g, itemMesh };
}
