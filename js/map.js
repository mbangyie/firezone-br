// ALBAB FIRE ZONE v7.0 — Expanded 760m Realistic 3D Island (14 POIs, Launch Pads, Vending Machines, Explosive Barrels, EP Mushrooms, InstancedMesh 60 FPS)
import * as THREE from "../vendor/three.module.js";
import { MAP_RADIUS, POIS, createRNG } from "./config.js";
import { getTextures } from "./textures.js";

export function getTerrainHeight(x, z) {
  const dist = Math.hypot(x, z);
  const edgeT = Math.max(0, Math.min(1, (dist - (MAP_RADIUS - 58)) / 66));
  const islandMask = 1 - edgeT * edgeT * (3 - 2 * edgeT);

  const peak = Math.exp(-(x * x + z * z) / (115 * 115)) * 16.5;
  const obsHill = Math.exp(-((x + 222) * (x + 222) + (z + 134) * (z + 134)) / (85 * 85)) * 9.5;
  const millHill = Math.exp(-((x - 130) * (x - 130) + (z + 130) * (z + 130)) / (78 * 78)) * 8.0;
  const hills =
    Math.sin(x * 0.017) * Math.cos(z * 0.016) * 4.6 +
    Math.sin(x * 0.041 + 1.3) * Math.sin(z * 0.036 + 0.7) * 2.1 +
    Math.cos((x + z) * 0.024) * 1.6;

  const base = (3.8 + peak + obsHill + millHill + hills) * islandMask - 2.6 * (1 - islandMask);
  return Math.max(-2.4, base);
}

export class IslandMap {
  constructor(scene, seed = 202612) {
    this.scene = scene;
    this.seed = seed;
    this.tex = getTextures();
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.colliders = [];
    this.colliderGrid = new Map();
    this.gridCellSize = 24;
    this.lootSpawns = [];
    this.vehicleSpawns = [];
    this.buildingsForMinimap = [];
    this.glooWalls = new Map();
    this.vendingMachines = [];
    this.launchPads = [];
    this.explosiveBarrels = new Map();
    this.mushrooms = new Map();

    this._wallInsts = [];
    this._floorInsts = [];
    this._roofInsts = [];
    this._containerInsts = [];
    this._crateInsts = [];
    this._rockInsts = [];
    this._pineInsts = [];
    this._palmInsts = [];
    this._grassInsts = [];
    this._cloudInsts = [];

    this._buildSkyAndLights();
    this._buildOcean();
    this._buildTerrain();
    this._buildIconicLandmarks();
    this._buildInteractiveWorldFeatures();
    this._generatePropsAndPOIs();
    this._flushInstancedMeshes();
    this._buildSafeZoneVisual();
    this.minimapBaseCanvas = this._renderMinimapBase();
  }

  dispose() {
    this.scene.remove(this.group);
    if (this.zoneMesh) this.scene.remove(this.zoneMesh);
    if (this.lightsGroup) this.scene.remove(this.lightsGroup);
  }

  update(dt) {
    // Shimmering animated ocean water
    if (this.tex.waterTex) {
      this.tex.waterTex.offset.x = (this.tex.waterTex.offset.x + dt * 0.035) % 1;
      this.tex.waterTex.offset.y = (this.tex.waterTex.offset.y + dt * 0.02) % 1;
    }
    const tNow = performance.now() * 0.004;
    if (this.beaconLight) {
      const pulse = 0.55 + 0.45 * Math.sin(tNow * 1.5);
      this.beaconLight.scale.setScalar(0.85 + pulse * 0.45);
    }
    if (this.radarDish) this.radarDish.rotation.y += dt * 0.9;
    if (this.lighthouseBeacon) this.lighthouseBeacon.rotation.y += dt * 2.2;
    for (const lp of this.launchPads) {
      if (lp.ring) lp.ring.rotation.z += dt * 2.1;
    }
    for (const vm of this.vendingMachines) {
      if (vm.sign) vm.sign.rotation.y += dt * 1.4;
    }
  }

  _buildSkyAndLights() {
    this.lightsGroup = new THREE.Group();
    this.scene.add(this.lightsGroup);

    this.scene.background = new THREE.Color(0x4eaef0);
    this.scene.fog = new THREE.FogExp2(0x9bd7f8, 0.00118);

    // Rich Gradient Sky Dome expanded for 760m island
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(880, 22, 16),
      new THREE.MeshBasicMaterial({ map: this.tex.skyTex, side: THREE.BackSide, fog: false })
    );
    this.group.add(sky);

    // Glowing Tropical Sun + Halo
    const sunGroup = new THREE.Group();
    sunGroup.position.set(340, 360, 230);
    sunGroup.add(new THREE.Mesh(
      new THREE.SphereGeometry(24, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xfff8d6, fog: false })
    ));
    sunGroup.add(new THREE.Mesh(
      new THREE.SphereGeometry(44, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.26, fog: false })
    ));
    this.group.add(sunGroup);

    const hemi = new THREE.HemisphereLight(0xdff4ff, 0x4b6b38, 1.15);
    const sun = new THREE.DirectionalLight(0xfff0c8, 1.85);
    sun.position.set(160, 220, 120);
    const fill = new THREE.DirectionalLight(0x7acbff, 0.58);
    fill.position.set(-140, 82, -120);
    const warmRim = new THREE.DirectionalLight(0xffb454, 0.36);
    warmRim.position.set(110, 48, -160);
    this.lightsGroup.add(hemi, sun, fill, warmRim);
  }

  _buildOcean() {
    const oceanGeo = new THREE.PlaneGeometry(2500, 2500);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      map: this.tex.waterTex,
      roughness: 0.22,
      metalness: 0.38,
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = 0.0;
    this.group.add(ocean);

    // Subtle coastal surf foam ring around island
    const foam = new THREE.Mesh(
      new THREE.RingGeometry(MAP_RADIUS - 48, MAP_RADIUS - 34, 64),
      new THREE.MeshBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = 0.08;
    this.group.add(foam);
  }

  _buildTerrain() {
    const size = MAP_RADIUS * 2.18;
    const segs = 108;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = [];
    const cSand = new THREE.Color(0xf0d89e);
    const cGrass = new THREE.Color(0x5aa640);
    const cHighGrass = new THREE.Color(0x3f802e);
    const cRock = new THREE.Color(0x7c847d);
    const cRoad = new THREE.Color(0x6e737b);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      let col = cGrass.clone();
      if (y < 1.65) col.copy(cSand);
      else if (y > 14.2) col.copy(cRock).lerp(cHighGrass, 0.35);
      else if (y > 8.2) col.lerp(cHighGrass, (y - 8.2) / 7);

      // Cross-island asphalt highways + outer coastal ring road!
      const dist = Math.hypot(x, z);
      const onCrossRoad =
        (Math.abs(x - Math.sin(z * 0.014) * 24) < 5.8 && Math.abs(z) < MAP_RADIUS - 52) ||
        (Math.abs(z - Math.cos(x * 0.014) * 22) < 5.8 && Math.abs(x) < MAP_RADIUS - 52);
      const onRingRoad = Math.abs(dist - 192) < 5.2;
      if ((onCrossRoad || onRingRoad) && y > 1.6) col.lerp(cRoad, 0.82);

      colors.push(col.r, col.g, col.b);
    }

    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      map: this.tex.groundTex,
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.04,
      flatShading: true,
    });
    this.group.add(new THREE.Mesh(geo, mat));
  }

  _gridKey(cx, cz) { return `${cx},${cz}`; }

  _indexCollider(box) {
    const cs = this.gridCellSize;
    const x0 = Math.floor(box.minX / cs), x1 = Math.floor(box.maxX / cs);
    const z0 = Math.floor(box.minZ / cs), z1 = Math.floor(box.maxZ / cs);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const k = this._gridKey(cx, cz);
        let arr = this.colliderGrid.get(k);
        if (!arr) { arr = []; this.colliderGrid.set(k, arr); }
        arr.push(box);
      }
    }
  }

  _unindexCollider(box) {
    const cs = this.gridCellSize;
    const x0 = Math.floor(box.minX / cs), x1 = Math.floor(box.maxX / cs);
    const z0 = Math.floor(box.minZ / cs), z1 = Math.floor(box.maxZ / cs);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const arr = this.colliderGrid.get(this._gridKey(cx, cz));
        if (!arr) continue;
        const idx = arr.indexOf(box);
        if (idx >= 0) arr.splice(idx, 1);
      }
    }
  }

  _addBoxCollider(minX, maxX, minY, maxY, minZ, maxZ, meta = {}) {
    const box = { minX, maxX, minY, maxY, minZ, maxZ, ...meta };
    this.colliders.push(box);
    this._indexCollider(box);
    return box;
  }

  _buildIconicLandmarks() {
    // 1. ALBAB PEAK Helipad & Tactical Radio Tower Landmark (center summit)
    const py = getTerrainHeight(0, 0);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.8, 0.6, 20),
      new THREE.MeshLambertMaterial({ map: this.tex.padTex })
    );
    pad.position.set(0, py + 0.1, 0);
    this.group.add(pad);
    this.lootSpawns.push({ x: 0, y: py + 0.7, z: 0 });
    this.lootSpawns.push({ x: 4, y: py + 0.7, z: -3 });

    // ALBAB Radio Tower beside helipad with blinking red aviation beacon
    const rtY = getTerrainHeight(11, -9);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 1.35, 24, 4),
      new THREE.MeshLambertMaterial({ color: 0xc83e32, flatShading: true })
    );
    mast.position.set(11, rtY + 11.5, -9);
    this.group.add(mast);
    this.beaconLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff2233 })
    );
    this.beaconLight.position.set(11, rtY + 23.8, -9);
    this.group.add(this.beaconLight);
    this._addBoxCollider(9.8, 12.2, rtY - 1, rtY + 12, -10.2, -7.8);

    // 1b. ALBAB HARBOR Wooden Pier extending into turquoise sea (-202, 58)
    const pierMat = new THREE.MeshStandardMaterial({ color: 0x8b6239, roughness: 0.85 });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(30, 0.6, 6.0), pierMat);
    pier.position.set(-MAP_RADIUS + 46, 1.15, 58);
    this.group.add(pier);
    [-12, -4, 4, 12].forEach((ox) => {
      [-2.5, 2.5].forEach((oz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.4, 6), pierMat);
        post.position.set(-MAP_RADIUS + 46 + ox, 0.1, 58 + oz);
        this.group.add(post);
      });
    });
    this.lootSpawns.push({ x: -MAP_RADIUS + 38, y: 1.8, z: 58 });

    // 1c. Strategic Watchtowers & Sandbag Bunkers (8 tactical outposts across 760m map!)
    const wtMat = new THREE.MeshStandardMaterial({ color: 0x6b533b, roughness: 0.82 });
    const sbMat = new THREE.MeshStandardMaterial({ color: 0xc9b486, roughness: 0.9 });
    [[54, 62], [-64, -98], [86, -48], [-116, 78], [168, -94], [-156, -182], [95, 165], [-195, -55]].forEach(([wx, wz]) => {
      const wy = getTerrainHeight(wx, wz);
      const wt = new THREE.Group();
      [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([px, pz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.4, 0.32), wtMat);
        leg.position.set(px, 3.2, pz);
        wt.add(leg);
      });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 4.4), wtMat);
      deck.position.y = 4.3;
      const topRoof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.9, 4), new THREE.MeshStandardMaterial({ color: 0x3b6c94, roughness: 0.7 }));
      topRoof.position.y = 7.2; topRoof.rotation.y = Math.PI / 4;
      wt.add(deck, topRoof);
      wt.position.set(wx, wy - 0.2, wz);
      this.group.add(wt);
      this._addBoxCollider(wx - 1.8, wx + 1.8, wy, wy + 4.4, wz - 1.8, wz + 1.8);

      const sb = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 0.85), sbMat);
      sb.position.set(wx + 4.4, getTerrainHeight(wx + 4.4, wz) + 0.5, wz);
      this.group.add(sb);
      this._addBoxCollider(wx + 2.6, wx + 6.2, wy - 0.5, wy + 1.25, wz - 0.5, wz + 0.5);
    });

    // 1d. Distant Volcanic Archipelago Islands on the ocean horizon
    const farMat = new THREE.MeshLambertMaterial({ color: 0x456b6e, flatShading: true });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.35;
      const dist = 620 + (i % 2) * 75;
      const h = 48 + (i % 3) * 24;
      const r = 64 + (i % 2) * 32;
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), farMat);
      m.position.set(Math.cos(ang) * dist, h * 0.4 - 2, Math.sin(ang) * dist);
      this.group.add(m);
    }

    // 2. CLOCK TOWER Landmark (-128, -74)
    const cty = getTerrainHeight(-128, -74);
    const towerBase = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 18, 7.2),
      new THREE.MeshStandardMaterial({ map: this.tex.wallTex, color: 0xe6d3b8, roughness: 0.8 })
    );
    towerBase.position.set(-128, cty + 8.5, -74);
    this.group.add(towerBase);
    this._addBoxCollider(-131.6, -124.4, cty - 1, cty + 18, -77.6, -70.4);

    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(5.8, 7.2, 4),
      new THREE.MeshStandardMaterial({ map: this.tex.roofTex, color: 0xa6382b, roughness: 0.72 })
    );
    spire.position.set(-128, cty + 21, -74);
    spire.rotation.y = Math.PI / 4;
    this.group.add(spire);

    const faceMat = new THREE.MeshBasicMaterial({ map: this.tex.clockTex });
    [[0, 0, 3.66, 0], [0, 0, -3.66, Math.PI], [3.66, 0, 0, Math.PI / 2], [-3.66, 0, 0, -Math.PI / 2]].forEach(([ox, _oy, oz, ry]) => {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), faceMat);
      f.position.set(-128 + ox, cty + 14.2, -74 + oz);
      f.rotation.y = ry;
      this.group.add(f);
    });
    this.buildingsForMinimap.push({ x: -128, z: -74, w: 8, d: 8 });

    // 3. FACTORY Smokestacks Landmark (146, 82)
    const fy = getTerrainHeight(146, 82);
    const stackMat = new THREE.MeshStandardMaterial({ color: 0xb8bec7, roughness: 0.7, metalness: 0.35 });
    const redBand = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.5 });
    [[138, 76], [154, 88]].forEach(([sx, sz]) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, 22, 10), stackMat);
      st.position.set(sx, fy + 10.5, sz);
      this.group.add(st);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 2.5, 10), redBand);
      band.position.set(sx, fy + 17.5, sz);
      this.group.add(band);
      this._addBoxCollider(sx - 2.2, sx + 2.2, fy - 1, fy + 21, sz - 2.2, sz + 2.2);
    });

    // 4. OBSERVATORY Giant White Dome + Rotating Radar (-222, -134)
    const oy = getTerrainHeight(-222, -134);
    const obsBase = new THREE.Mesh(
      new THREE.CylinderGeometry(9.5, 10.5, 6.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.65 })
    );
    obsBase.position.set(-222, oy + 2.6, -134);
    const obsDome = new THREE.Mesh(
      new THREE.SphereGeometry(9.4, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.38, metalness: 0.25 })
    );
    obsDome.position.set(-222, oy + 5.6, -134);
    this.radarDish = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 1.5, 10),
      new THREE.MeshStandardMaterial({ color: 0x00e5ff, metalness: 0.6, roughness: 0.3 })
    );
    this.radarDish.position.set(-212, oy + 9.2, -128);
    this.radarDish.rotation.x = 0.7;
    this.group.add(obsBase, obsDome, this.radarDish);
    this._addBoxCollider(-231, -213, oy - 1, oy + 12, -143, -125);
    this.buildingsForMinimap.push({ x: -222, z: -134, w: 18, d: 18 });

    // 5. SHIPYARD Giant Harbor Gantry Crane (12, -258)
    const sy = getTerrainHeight(12, -258);
    const craneMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.55, roughness: 0.45 });
    const cLeg1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 19, 1.4), craneMat);
    cLeg1.position.set(4, sy + 9, -258);
    const cLeg2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 19, 1.4), craneMat);
    cLeg2.position.set(20, sy + 9, -258);
    const cBeam = new THREE.Mesh(new THREE.BoxGeometry(26, 2.0, 2.4), craneMat);
    cBeam.position.set(12, sy + 18.5, -258);
    this.group.add(cLeg1, cLeg2, cBeam);
    this._addBoxCollider(3, 5, sy - 1, sy + 18, -259, -257);
    this._addBoxCollider(19, 21, sy - 1, sy + 18, -259, -257);

    // 6. MARS ELECTRIC High-Voltage Transmission Towers (152, 226)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.4 });
    [[140, 220], [166, 232]].forEach(([mx, mz]) => {
      const my = getTerrainHeight(mx, mz);
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.6, 24, 4), steelMat);
      pylon.position.set(mx, my + 11.5, mz);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(10, 0.7, 0.7), steelMat);
      arm.position.set(mx, my + 19.5, mz);
      this.group.add(pylon, arm);
      this._addBoxCollider(mx - 2.2, mx + 2.2, my - 1, my + 12, mz - 2.2, mz + 2.2);
    });

    // 7. CAPE TOWN Coastal Lighthouse with Rotating Gold Beacon (256, -22)
    const ly = getTerrainHeight(256, -22);
    const lhBody = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 3.6, 22, 12),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    lhBody.position.set(256, ly + 10.5, -22);
    const lhBand = new THREE.Mesh(
      new THREE.CylinderGeometry(2.85, 3.15, 5.5, 12),
      redBand
    );
    lhBand.position.set(256, ly + 11, -22);
    this.lighthouseBeacon = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.8, 2.8),
      new THREE.MeshBasicMaterial({ color: 0xffd700 })
    );
    this.lighthouseBeacon.position.set(256, ly + 22.4, -22);
    this.group.add(lhBody, lhBand, this.lighthouseBeacon);
    this._addBoxCollider(252.5, 259.5, ly - 1, ly + 22, -25.5, -18.5);
    this.buildingsForMinimap.push({ x: 256, z: -22, w: 7, d: 7 });

    // 8. 10 Vehicle spawn spots along highways & ring road!
    const roadSpots = [
      { x: 14, z: -78, yaw: 0.2 },
      { x: -18, z: 86, yaw: 2.8 },
      { x: 88, z: -12, yaw: -1.4 },
      { x: -94, z: 16, yaw: 1.5 },
      { x: 142, z: -110, yaw: 0.8 },
      { x: -148, z: 112, yaw: -0.9 },
      { x: 28, z: -210, yaw: 1.6 },
      { x: -24, z: 204, yaw: -1.6 },
      { x: 210, z: 32, yaw: 3.0 },
      { x: -212, z: -38, yaw: 0.1 },
    ];
    for (const sp of roadSpots) {
      this.vehicleSpawns.push({ x: sp.x, y: getTerrainHeight(sp.x, sp.z), z: sp.z, yaw: sp.yaw });
    }
  }

  // ==================== FREE FIRE MAX INTERACTIVE WORLD FEATURES ====================
  _buildInteractiveWorldFeatures() {
    const rng = createRNG(this.seed + 909);

    // 1. 7 ALBAB Arsenal Vending Machines (🏪) across major POIs!
    const vendingSpots = [
      { name: "ALBAB PEAK", x: -9, z: 11 },
      { name: "CLOCK TOWER", x: -116, z: -64 },
      { name: "FACTORY", x: 132, z: 92 },
      { name: "BIMA SAKTI", x: 48, z: -148 },
      { name: "POCHINOK", x: -84, z: 128 },
      { name: "SHIPYARD", x: 26, z: -242 },
      { name: "MARS ELECTRIC", x: 144, z: 208 },
    ];
    const vmBodyMat = new THREE.MeshStandardMaterial({ color: 0x102542, metalness: 0.6, roughness: 0.35 });
    const vmScreenMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const vmGoldMat = new THREE.MeshBasicMaterial({ color: 0xffb800 });

    vendingSpots.forEach((sp, idx) => {
      const y = getTerrainHeight(sp.x, sp.z);
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 1.1), vmBodyMat);
      body.position.y = 1.3;
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.25), vmScreenMat);
      screen.position.set(0, 1.65, 0.56);
      const sign = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), vmGoldMat);
      sign.position.set(0, 3.25, 0);
      g.add(body, screen, sign);
      g.position.set(sp.x, y, sp.z);
      this.group.add(g);
      this._addBoxCollider(sp.x - 0.9, sp.x + 0.9, y, y + 2.6, sp.z - 0.7, sp.z + 0.7);
      this.vendingMachines.push({ id: "vm_" + idx, x: sp.x, y, z: sp.z, name: sp.name, sign });
    });

    // 2. 6 Free Fire Launch Pads / Ketapel Lontar (🚀) pointing toward center/adjacent POIs!
    const padSpots = [
      { x: 22, z: -24, yaw: -0.6 },
      { x: -162, z: -96, yaw: -2.1 },
      { x: 184, z: 62, yaw: 1.8 },
      { x: -135, z: 168, yaw: -0.5 },
      { x: 224, z: -48, yaw: 1.45 },
      { x: -28, z: -222, yaw: 3.05 },
    ];
    const lpBaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
    const lpGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide });
    padSpots.forEach((sp, idx) => {
      const y = getTerrainHeight(sp.x, sp.z);
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 0.45, 14), lpBaseMat);
      base.position.y = 0.22;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.14, 8, 20), lpGlowMat);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.55;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 2.8), new THREE.MeshBasicMaterial({ color: 0xffb800 }));
      rail.position.set(0, 0.95, -0.4); rail.rotation.x = 0.48;
      g.add(base, ring, rail);
      g.position.set(sp.x, y, sp.z);
      g.rotation.y = sp.yaw;
      this.group.add(g);
      this.launchPads.push({ id: "lp_" + idx, x: sp.x, y, z: sp.z, yaw: sp.yaw, ring });
    });

    // 3. 22 Explosive Red Oil Barrels (🛢️) across combat zones!
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45, metalness: 0.4 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let i = 0; i < 22; i++) {
      const poi = POIS[i % POIS.length];
      const ang = rng() * Math.PI * 2;
      const dist = 8 + rng() * 24;
      const bx = poi.x + Math.cos(ang) * dist;
      const bz = poi.z + Math.sin(ang) * dist;
      const by = getTerrainHeight(bx, bz);
      if (by < 1.4) continue;

      const bg = new THREE.Group();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.25, 10), barrelMat);
      cyl.position.y = 0.62;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.24, 10), stripeMat);
      band.position.y = 0.65;
      bg.add(cyl, band);
      bg.position.set(bx, by, bz);
      this.group.add(bg);

      const id = "brl_" + i;
      const collider = this._addBoxCollider(
        bx - 0.55, bx + 0.55, by, by + 1.35, bz - 0.55, bz + 0.55,
        { isBarrel: true, barrelId: id, hp: 55 }
      );
      this.explosiveBarrels.set(id, { id, x: bx, y: by, z: bz, hp: 55, alive: true, mesh: bg, collider });
    }

    // 4. 28 Glowing Free Fire EP Mushrooms (🍄 Lv.1 / Lv.2 / Lv.3) across island!
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
    const capColors = [0xff8c00, 0xff2a55, 0xeab308];
    for (let i = 0; i < 28; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 16 + Math.sqrt(rng()) * (MAP_RADIUS - 72);
      const mx = Math.cos(ang) * rad;
      const mz = Math.sin(ang) * rad;
      const my = getTerrainHeight(mx, mz);
      if (my < 1.7) continue;

      const lv = i % 5 === 0 ? 3 : i % 2 === 0 ? 2 : 1;
      const epGain = lv === 3 ? 120 : lv === 2 ? 75 : 45;
      const sc = 0.75 + lv * 0.22;
      const mg = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * sc, 0.18 * sc, 0.42 * sc, 7), stemMat);
      stem.position.y = 0.21 * sc;
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.42 * sc, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: capColors[lv - 1], emissive: capColors[lv - 1], emissiveIntensity: 0.28, roughness: 0.4 })
      );
      cap.position.y = 0.36 * sc;
      mg.add(stem, cap);
      mg.position.set(mx, my, mz);
      this.group.add(mg);

      const id = "mush_" + i;
      this.mushrooms.set(id, { id, x: mx, y: my, z: mz, lv, epGain, eaten: false, mesh: mg });
    }
  }

  damageBarrel(id, amount) {
    const brl = this.explosiveBarrels.get(id);
    if (!brl || !brl.alive) return null;
    brl.hp -= amount;
    if (brl.hp <= 0) {
      brl.alive = false;
      this.group.remove(brl.mesh);
      this._unindexCollider(brl.collider);
      const idx = this.colliders.indexOf(brl.collider);
      if (idx >= 0) this.colliders.splice(idx, 1);
      this.explosiveBarrels.delete(id);
      return { x: brl.x, y: brl.y + 0.6, z: brl.z };
    }
    return null;
  }

  eatMushroom(id) {
    const m = this.mushrooms.get(id);
    if (!m || m.eaten) return null;
    m.eaten = true;
    this.group.remove(m.mesh);
    this.mushrooms.delete(id);
    return m;
  }

  _queueHouse(x, z, w, d, h, wallColor, roofColor, doorSide = 0) {
    const baseY = getTerrainHeight(x, z) - 0.8;
    const t = 0.45;
    const doorW = 2.7;
    const floorTop = baseY + 1.2;

    this._floorInsts.push({ x, y: baseY + 0.6, z, sx: w, sy: 1.2, sz: d });

    const addWall = (cx, cy, cz, sx, sy, sz) => {
      this._wallInsts.push({ x: cx, y: cy, z: cz, sx, sy, sz, color: wallColor });
      this._addBoxCollider(cx - sx / 2, cx + sx / 2, cy - sy / 2, cy + sy / 2, cz - sz / 2, cz + sz / 2);
    };

    const wallMidY = floorTop + h / 2;
    const buildWallWithDoor = (isZ, sign, hasDoor) => {
      if (!hasDoor) {
        if (isZ) addWall(x, wallMidY, z + sign * (d / 2 - t / 2), w, h, t);
        else addWall(x + sign * (w / 2 - t / 2), wallMidY, z, t, h, d);
      } else {
        const span = isZ ? w : d;
        const sideLen = Math.max(1.2, (span - doorW) / 2);
        const offset = doorW / 2 + sideLen / 2;
        if (isZ) {
          addWall(x - offset, wallMidY, z + sign * (d / 2 - t / 2), sideLen, h, t);
          addWall(x + offset, wallMidY, z + sign * (d / 2 - t / 2), sideLen, h, t);
          addWall(x, floorTop + h - 0.55, z + sign * (d / 2 - t / 2), doorW, 1.1, t);
        } else {
          addWall(x + sign * (w / 2 - t / 2), wallMidY, z - offset, t, h, sideLen);
          addWall(x + sign * (w / 2 - t / 2), wallMidY, z + offset, t, h, sideLen);
          addWall(x + sign * (w / 2 - t / 2), floorTop + h - 0.55, z, t, 1.1, doorW);
        }
      }
    };

    buildWallWithDoor(true, 1, doorSide === 0 || doorSide === 1);
    buildWallWithDoor(true, -1, doorSide === 1);
    buildWallWithDoor(false, 1, doorSide === 2);
    buildWallWithDoor(false, -1, doorSide === 3);

    this._roofInsts.push({ x, y: floorTop + h + 1.35, z, r: Math.hypot(w, d) * 0.55, color: roofColor });
    this._addBoxCollider(x - w / 2, x + w / 2, floorTop + h - 0.2, floorTop + h + 0.5, z - d / 2, z + d / 2);

    this.buildingsForMinimap.push({ x, z, w, d });
    this.lootSpawns.push({ x: x + w * 0.18, y: floorTop + 0.4, z: z + d * 0.12 });
    this.lootSpawns.push({ x: x - w * 0.18, y: floorTop + 0.4, z: z - d * 0.15 });
  }

  _generatePropsAndPOIs() {
    const rng = createRNG(this.seed);
    const wallColors = [0xf2e6d5, 0xe3cfb1, 0xd8e0e8, 0xedd5c5, 0xd2e2d6];
    const roofColors = [0xc44536, 0xa83e2d, 0x3b6c94, 0x5c6670, 0xd1742c];
    const containerColors = [0xd63c2d, 0x1e6091, 0x2d6a4f, 0xe0862b];

    // Clouds across expanded 760m sky
    for (let i = 0; i < 34; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 45 + rng() * 440;
      const s = 12 + rng() * 14;
      this._cloudInsts.push({
        x: Math.cos(ang) * rad, y: 145 + rng() * 45, z: Math.sin(ang) * rad,
        sx: s * 2.1, sy: s * 0.52, sz: s * 1.3,
      });
    }

    // 14 Expanded POIs!
    for (const poi of POIS) {
      const count = (poi.name === "ALBAB PEAK" || poi.name === "FACTORY" || poi.name === "CLOCK TOWER" || poi.name === "SHIPYARD") ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + rng() * 0.45;
        const dist = 15 + rng() * 18;
        const bx = poi.x + Math.cos(ang) * dist;
        const bz = poi.z + Math.sin(ang) * dist;
        if (Math.hypot(bx, bz) > MAP_RADIUS - 48) continue;

        const w = 8 + Math.floor(rng() * 5);
        const d = 7 + Math.floor(rng() * 4);
        const h = 4.5 + rng() * 1.1;
        this._queueHouse(
          bx, bz, w, d, h,
          wallColors[Math.floor(rng() * wallColors.length)],
          roofColors[Math.floor(rng() * roofColors.length)],
          i % 4
        );
      }

      for (let c = 0; c < 2; c++) {
        const ang = rng() * Math.PI * 2;
        const dist = 20 + rng() * 18;
        const cx = poi.x + Math.cos(ang) * dist;
        const cz = poi.z + Math.sin(ang) * dist;
        if (Math.hypot(cx, cz) > MAP_RADIUS - 46) continue;
        const rot90 = rng() > 0.5;
        const sx = rot90 ? 3.2 : 7.6;
        const sz = rot90 ? 7.6 : 3.2;
        const sy = 3.1;
        const baseY = getTerrainHeight(cx, cz);
        this._containerInsts.push({
          x: cx, y: baseY + sy / 2 - 0.2, z: cz, sx, sy, sz,
          color: containerColors[Math.floor(rng() * containerColors.length)],
        });
        this._addBoxCollider(cx - sx / 2, cx + sx / 2, baseY - 0.5, baseY + sy - 0.2, cz - sz / 2, cz + sz / 2);
        this.buildingsForMinimap.push({ x: cx, z: cz, w: sx, d: sz });
        this.lootSpawns.push({ x: cx + 4.5, y: getTerrainHeight(cx + 4.5, cz) + 0.5, z: cz });
      }

      for (let k = 0; k < 3; k++) {
        const cx = poi.x + (rng() - 0.5) * 42;
        const cz = poi.z + (rng() - 0.5) * 42;
        if (Math.hypot(cx, cz) > MAP_RADIUS - 46) continue;
        const s = 1.6 + rng() * 0.6;
        const baseY = getTerrainHeight(cx, cz);
        this._crateInsts.push({ x: cx, y: baseY + s / 2 - 0.1, z: cz, s });
        this._addBoxCollider(cx - s / 2, cx + s / 2, baseY - 0.2, baseY + s - 0.1, cz - s / 2, cz + s / 2);
      }
    }

    // Tactical Boulders across 760m map
    for (let i = 0; i < 95; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 22 + Math.sqrt(rng()) * (MAP_RADIUS - 56);
      const rx = Math.cos(ang) * rad;
      const rz = Math.sin(ang) * rad;
      const ry = getTerrainHeight(rx, rz);
      if (ry < 1.3) continue;

      const s = 1.7 + rng() * 2.5;
      this._rockInsts.push({
        x: rx, y: ry + s * 0.45, z: rz,
        sx: s * 1.25, sy: s * 0.88, sz: s * 1.1, rotY: rng() * Math.PI * 2,
      });
      const hr = s * 0.88;
      this._addBoxCollider(rx - hr, rx + hr, ry - 0.4, ry + s * 1.1, rz - hr, rz + hr);
    }

    // Pine Trees (inland hills) & Tropical Palm Trees (coastal beaches!)
    for (let i = 0; i < 230; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 20 + Math.sqrt(rng()) * (MAP_RADIUS - 48);
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad;
      const ty = getTerrainHeight(tx, tz);
      if (ty < 0.8) continue;

      let blocked = false;
      for (const b of this.buildingsForMinimap) {
        if (Math.abs(tx - b.x) < b.w * 0.75 + 3.0 && Math.abs(tz - b.z) < b.d * 0.75 + 3.0) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      const scale = 0.85 + rng() * 0.72;
      if (ty < 3.8 || rad > MAP_RADIUS - 105) {
        this._palmInsts.push({ x: tx, y: ty - 0.15, z: tz, scale, rotY: rng() * Math.PI * 2 });
      } else {
        this._pineInsts.push({ x: tx, y: ty - 0.15, z: tz, scale });
      }
      const tr = 0.52 * scale;
      this._addBoxCollider(tx - tr, tx + tr, ty, ty + 3.6 * scale, tz - tr, tz + tr);
    }

    // Open-field loot spawns & lush instanced grass tufts across 760m hills
    for (let i = 0; i < 68; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 18 + rng() * (MAP_RADIUS - 72);
      const lx = Math.cos(ang) * rad;
      const lz = Math.sin(ang) * rad;
      const ly = getTerrainHeight(lx, lz);
      if (ly > 1.6) this.lootSpawns.push({ x: lx, y: ly + 0.4, z: lz });
    }
    for (let i = 0; i < 310; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 12 + Math.sqrt(rng()) * (MAP_RADIUS - 62);
      const gx = Math.cos(ang) * rad;
      const gz = Math.sin(ang) * rad;
      const gy = getTerrainHeight(gx, gz);
      if (gy > 1.8 && gy < 14.5) {
        this._grassInsts.push({ x: gx, y: gy + 0.28, z: gz, s: 0.72 + rng() * 0.9, rotY: rng() * Math.PI });
      }
    }
  }

  _flushInstancedMeshes() {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    if (this._floorInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshLambertMaterial({ color: 0x6b7078 }),
        this._floorInsts.length
      );
      this._floorInsts.forEach((f, i) => {
        dummy.position.set(f.x, f.y, f.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(f.sx, f.sy, f.sz);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      this.group.add(im);
    }

    if (this._wallInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshLambertMaterial({ map: this.tex.wallTex, color: 0xffffff }),
        this._wallInsts.length
      );
      this._wallInsts.forEach((w, i) => {
        dummy.position.set(w.x, w.y, w.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(w.sx, w.sy, w.sz);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, col.setHex(w.color));
      });
      this.group.add(im);
    }

    if (this._roofInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.ConeGeometry(1, 2.8, 4),
        new THREE.MeshLambertMaterial({ map: this.tex.roofTex, color: 0xffffff, flatShading: true }),
        this._roofInsts.length
      );
      this._roofInsts.forEach((r, i) => {
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0, Math.PI / 4, 0);
        dummy.scale.set(r.r, 1, r.r);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, col.setHex(r.color));
      });
      this.group.add(im);
    }

    if (this._containerInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshLambertMaterial({ map: this.tex.containerTex, color: 0xffffff }),
        this._containerInsts.length
      );
      this._containerInsts.forEach((c, i) => {
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(c.sx, c.sy, c.sz);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, col.setHex(c.color));
      });
      this.group.add(im);
    }

    if (this._crateInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshLambertMaterial({ map: this.tex.crateTex }),
        this._crateInsts.length
      );
      this._crateInsts.forEach((c, i) => {
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(c.s, c.s, c.s);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      this.group.add(im);
    }

    if (this._rockInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(1, 0),
        new THREE.MeshLambertMaterial({ color: 0x777e84, flatShading: true }),
        this._rockInsts.length
      );
      this._rockInsts.forEach((r, i) => {
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0.3, r.rotY, 0.2);
        dummy.scale.set(r.sx, r.sy, r.sz);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      this.group.add(im);
    }

    // Pine trees (3 draw calls)
    if (this._pineInsts.length > 0) {
      const n = this._pineInsts.length;
      const imT = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.44, 3.2, 6), new THREE.MeshLambertMaterial({ color: 0x6b4a2b }), n);
      const imL1 = new THREE.InstancedMesh(new THREE.ConeGeometry(2.3, 4.0, 6), new THREE.MeshLambertMaterial({ color: 0x2c7a32, flatShading: true }), n);
      const imL2 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.7, 3.2, 6), new THREE.MeshLambertMaterial({ color: 0x3b963b, flatShading: true }), n);
      this._pineInsts.forEach((t, i) => {
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.position.set(t.x, t.y + 1.6 * t.scale, t.z); dummy.updateMatrix(); imT.setMatrixAt(i, dummy.matrix);
        dummy.position.set(t.x, t.y + 4.2 * t.scale, t.z); dummy.updateMatrix(); imL1.setMatrixAt(i, dummy.matrix);
        dummy.position.set(t.x, t.y + 6.0 * t.scale, t.z); dummy.updateMatrix(); imL2.setMatrixAt(i, dummy.matrix);
      });
      this.group.add(imT, imL1, imL2);
    }

    // Tropical Beach Palm Trees (2 draw calls: leaning trunk + star palm crown!)
    if (this._palmInsts.length > 0) {
      const n = this._palmInsts.length;
      const imPT = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.36, 5.4, 6), new THREE.MeshLambertMaterial({ color: 0x87623d }), n);
      const imPL = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 3.1, 1.35, 6), new THREE.MeshLambertMaterial({ color: 0x43a83c, flatShading: true }), n);
      this._palmInsts.forEach((t, i) => {
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.rotation.set(0.12, t.rotY, 0.08);
        dummy.position.set(t.x, t.y + 2.6 * t.scale, t.z); dummy.updateMatrix(); imPT.setMatrixAt(i, dummy.matrix);
        dummy.rotation.set(0, t.rotY, 0);
        dummy.position.set(t.x + Math.sin(t.rotY) * 0.45 * t.scale, t.y + 5.3 * t.scale, t.z + Math.cos(t.rotY) * 0.45 * t.scale);
        dummy.updateMatrix(); imPL.setMatrixAt(i, dummy.matrix);
      });
      this.group.add(imPT, imPL);
    }

    if (this._grassInsts.length > 0) {
      const imG = new THREE.InstancedMesh(
        new THREE.ConeGeometry(0.45, 0.7, 4),
        new THREE.MeshLambertMaterial({ color: 0x4ca338, flatShading: true }),
        this._grassInsts.length
      );
      this._grassInsts.forEach((g, i) => {
        dummy.position.set(g.x, g.y, g.z);
        dummy.rotation.set(0, g.rotY, 0);
        dummy.scale.set(g.s * 1.25, g.s, g.s * 1.25);
        dummy.updateMatrix();
        imG.setMatrixAt(i, dummy.matrix);
      });
      this.group.add(imG);
    }

    if (this._cloudInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(1, 0),
        new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
        this._cloudInsts.length
      );
      this._cloudInsts.forEach((c, i) => {
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(c.sx, c.sy, c.sz);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      this.group.add(im);
    }
  }

  _buildSafeZoneVisual() {
    const geo = new THREE.CylinderGeometry(1, 1, 190, 48, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00b0ff,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.zoneMesh = new THREE.Mesh(geo, mat);
    this.zoneMesh.position.set(0, 75, 0);
    this.zoneMesh.scale.set(MAP_RADIUS + 20, 1, MAP_RADIUS + 20);
    this.scene.add(this.zoneMesh);
  }

  updateSafeZoneVisual(cx, cz, radius) {
    const r = Math.max(0.5, radius);
    this.zoneMesh.position.set(cx, 75, cz);
    this.zoneMesh.scale.set(r, 1, r);
  }

  addGlooWall(id, x, y, z, yaw) {
    if (this.glooWalls.has(id)) return;
    const gGroup = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({
      map: this.tex.glooTex,
      emissive: 0x0b4c66,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.45, 0.55), mat);
    body.position.y = 1.22;
    gGroup.add(body);

    const wingGeo = new THREE.BoxGeometry(1.15, 2.2, 0.48);
    const lw = new THREE.Mesh(wingGeo, mat);
    lw.position.set(-2.2, 1.1, 0.35);
    lw.rotation.y = 0.5;
    gGroup.add(lw);

    const rw = new THREE.Mesh(wingGeo, mat);
    rw.position.set(2.2, 1.1, 0.35);
    rw.rotation.y = -0.5;
    gGroup.add(rw);

    gGroup.position.set(x, y, z);
    gGroup.rotation.y = yaw;
    this.group.add(gGroup);

    const c = Math.abs(Math.cos(yaw));
    const s = Math.abs(Math.sin(yaw));
    const hx = 2.4 * c + 0.45 * s;
    const hz = 2.4 * s + 0.45 * c;
    const collider = this._addBoxCollider(
      x - hx, x + hx, y - 0.2, y + 2.55, z - hz, z + hz,
      { isGloo: true, glooId: id, hp: 320 }
    );
    this.glooWalls.set(id, { mesh: gGroup, collider });
  }

  clearGlooWalls() {
    for (const gw of this.glooWalls.values()) {
      this.group.remove(gw.mesh);
      this._unindexCollider(gw.collider);
      const idx = this.colliders.indexOf(gw.collider);
      if (idx >= 0) this.colliders.splice(idx, 1);
    }
    this.glooWalls.clear();
  }

  damageGlooWall(id, amount) {
    const gw = this.glooWalls.get(id);
    if (!gw) return false;
    gw.collider.hp -= amount;
    if (gw.collider.hp <= 0) {
      this.group.remove(gw.mesh);
      this._unindexCollider(gw.collider);
      const idx = this.colliders.indexOf(gw.collider);
      if (idx >= 0) this.colliders.splice(idx, 1);
      this.glooWalls.delete(id);
      return true;
    }
    return false;
  }

  resolvePlayerCollisions(pos, radius = 0.48, height = 1.78) {
    const cs = this.gridCellSize;
    const cx0 = Math.floor((pos.x - radius) / cs), cx1 = Math.floor((pos.x + radius) / cs);
    const cz0 = Math.floor((pos.z - radius) / cs), cz1 = Math.floor((pos.z + radius) / cs);
    for (let cx = cx0; cx <= cx1; cx++) {
      for (let cz = cz0; cz <= cz1; cz++) {
        const list = this.colliderGrid.get(this._gridKey(cx, cz));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const b = list[i];
          if (pos.y + height < b.minY + 0.1 || pos.y > b.maxY - 0.1) continue;
          const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
          const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
          const dx = pos.x - closestX;
          const dz = pos.z - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < radius * radius) {
            if (distSq > 1e-6) {
              const dist = Math.sqrt(distSq);
              const push = radius - dist;
              pos.x += (dx / dist) * push;
              pos.z += (dz / dist) * push;
            } else {
              const px1 = pos.x - b.minX, px2 = b.maxX - pos.x;
              const pz1 = pos.z - b.minZ, pz2 = b.maxZ - pos.z;
              const m = Math.min(px1, px2, pz1, pz2);
              if (m === px1) pos.x = b.minX - radius;
              else if (m === px2) pos.x = b.maxX + radius;
              else if (m === pz1) pos.z = b.minZ - radius;
              else pos.z = b.maxZ + radius;
            }
          }
        }
      }
    }
  }

  raycastWorld(origin, dir, maxDist) {
    let closest = maxDist;
    let hitCollider = null;

    const invX = Math.abs(dir.x) > 1e-7 ? 1 / dir.x : 1e9;
    const invY = Math.abs(dir.y) > 1e-7 ? 1 / dir.y : 1e9;
    const invZ = Math.abs(dir.z) > 1e-7 ? 1 / dir.z : 1e9;

    const minRx = Math.min(origin.x, origin.x + dir.x * maxDist) - 1;
    const maxRx = Math.max(origin.x, origin.x + dir.x * maxDist) + 1;
    const minRz = Math.min(origin.z, origin.z + dir.z * maxDist) - 1;
    const maxRz = Math.max(origin.z, origin.z + dir.z * maxDist) + 1;

    for (let i = 0; i < this.colliders.length; i++) {
      const b = this.colliders[i];
      if (b.maxX < minRx || b.minX > maxRx || b.maxZ < minRz || b.minZ > maxRz) continue;
      const tx1 = (b.minX - origin.x) * invX;
      const tx2 = (b.maxX - origin.x) * invX;
      let tmin = Math.min(tx1, tx2);
      let tmax = Math.max(tx1, tx2);

      const ty1 = (b.minY - origin.y) * invY;
      const ty2 = (b.maxY - origin.y) * invY;
      tmin = Math.max(tmin, Math.min(ty1, ty2));
      tmax = Math.min(tmax, Math.max(ty1, ty2));

      const tz1 = (b.minZ - origin.z) * invZ;
      const tz2 = (b.maxZ - origin.z) * invZ;
      tmin = Math.max(tmin, Math.min(tz1, tz2));
      tmax = Math.min(tmax, Math.max(tz1, tz2));

      if (tmax >= Math.max(0, tmin) && tmin < closest && tmin > 0.05) {
        closest = tmin;
        hitCollider = b;
      }
    }

    const steps = Math.min(28, Math.ceil(closest / 5.5));
    for (let s = 1; s <= steps; s++) {
      const t = (s / steps) * closest;
      const rx = origin.x + dir.x * t;
      const ry = origin.y + dir.y * t;
      const rz = origin.z + dir.z * t;
      if (ry <= getTerrainHeight(rx, rz)) {
        closest = t;
        hitCollider = { isTerrain: true };
        break;
      }
    }
    return { distance: closest, collider: hitCollider };
  }

  _renderMinimapBase() {
    const size = 384;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    const img = ctx.createImageData(size, size);
    for (let py = 0; py < size; py += 2) {
      for (let px = 0; px < size; px += 2) {
        const wx = ((px / size) * 2 - 1) * MAP_RADIUS;
        const wz = ((py / size) * 2 - 1) * MAP_RADIUS;
        const y = getTerrainHeight(wx, wz);
        let r = 76, g = 144, b = 62;
        if (y <= 0.1) { r = 16; g = 108; b = 156; }
        else if (y < 1.65) { r = 232; g = 207; b = 148; }
        else if (y > 12.5) { r = 102; g = 122; b = 82; }
        const dist = Math.hypot(wx, wz);
        if (y > 1.6 && (Math.abs(dist - 192) < 5.5 || Math.abs(wx - Math.sin(wz * 0.014) * 24) < 5.5 || Math.abs(wz - Math.cos(wx * 0.014) * 22) < 5.5)) {
          r = 122; g = 126; b = 132;
        }
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const idx = ((py + dy) * size + (px + dx)) * 4;
            img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    ctx.fillStyle = "rgba(255, 240, 210, 0.92)";
    for (const b of this.buildingsForMinimap) {
      const mx = ((b.x / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mz = ((b.z / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mw = Math.max(2.5, (b.w / (MAP_RADIUS * 2)) * size);
      const md = Math.max(2.5, (b.d / (MAP_RADIUS * 2)) * size);
      ctx.fillRect(mx - mw / 2, mz - md / 2, mw, md);
    }

    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(0,0,0,0.82)";
    ctx.lineWidth = 3;
    for (const p of POIS) {
      const mx = ((p.x / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mz = ((p.z / MAP_RADIUS) * 0.5 + 0.5) * size;
      ctx.strokeText(p.name, mx, mz);
      ctx.fillText(p.name, mx, mz);
    }
    return c;
  }
}
