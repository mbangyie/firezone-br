// ALBAB FIRE — Upgraded 3D Textured ALBAB ISLAND (Sky Dome, Landmarks, Palm & Pine Trees, InstancedMesh)
import * as THREE from "../vendor/three.module.js";
import { MAP_RADIUS, POIS, createRNG } from "./config.js";
import { getTextures } from "./textures.js";

export function getTerrainHeight(x, z) {
  const dist = Math.hypot(x, z);
  const edgeT = Math.max(0, Math.min(1, (dist - (MAP_RADIUS - 42)) / 48));
  const islandMask = 1 - edgeT * edgeT * (3 - 2 * edgeT);

  const peak = Math.exp(-(x * x + z * z) / (76 * 76)) * 13.8;
  const hills =
    Math.sin(x * 0.024) * Math.cos(z * 0.022) * 4.2 +
    Math.sin(x * 0.055 + 1.3) * Math.sin(z * 0.048 + 0.7) * 1.9 +
    Math.cos((x + z) * 0.032) * 1.5;

  const base = (3.6 + peak + hills) * islandMask - 2.4 * (1 - islandMask);
  return Math.max(-2.2, base);
}

export class IslandMap {
  constructor(scene, seed = 202612) {
    this.scene = scene;
    this.seed = seed;
    this.tex = getTextures();
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.colliders = [];
    this.lootSpawns = [];
    this.vehicleSpawns = [];
    this.buildingsForMinimap = [];
    this.glooWalls = new Map();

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
    // Blinking aviation beacon on ALBAB PEAK radar tower
    if (this.beaconLight) {
      const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.006);
      this.beaconLight.scale.setScalar(0.85 + pulse * 0.45);
    }
  }

  _buildSkyAndLights() {
    this.lightsGroup = new THREE.Group();
    this.scene.add(this.lightsGroup);

    this.scene.background = new THREE.Color(0x52b0ef);
    this.scene.fog = new THREE.FogExp2(0x9bd7f8, 0.00175);

    // Rich Gradient Sky Dome
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(560, 20, 14),
      new THREE.MeshBasicMaterial({ map: this.tex.skyTex, side: THREE.BackSide, fog: false })
    );
    this.group.add(sky);

    // Glowing Tropical Sun + Halo
    const sunGroup = new THREE.Group();
    sunGroup.position.set(220, 250, 160);
    sunGroup.add(new THREE.Mesh(
      new THREE.SphereGeometry(18, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff8d6, fog: false })
    ));
    sunGroup.add(new THREE.Mesh(
      new THREE.SphereGeometry(32, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.25, fog: false })
    ));
    this.group.add(sunGroup);

    const hemi = new THREE.HemisphereLight(0xdff4ff, 0x4b6b38, 1.15);
    const sun = new THREE.DirectionalLight(0xfff0c8, 1.85);
    sun.position.set(130, 185, 100);
    const fill = new THREE.DirectionalLight(0x7acbff, 0.58);
    fill.position.set(-110, 68, -95);
    const warmRim = new THREE.DirectionalLight(0xffb454, 0.36);
    warmRim.position.set(80, 40, -130);
    this.lightsGroup.add(hemi, sun, fill, warmRim);
  }

  _buildOcean() {
    const oceanGeo = new THREE.PlaneGeometry(1700, 1700);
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
      new THREE.RingGeometry(MAP_RADIUS - 34, MAP_RADIUS - 24, 56),
      new THREE.MeshBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = 0.08;
    this.group.add(foam);
  }

  _buildTerrain() {
    const size = MAP_RADIUS * 2.2;
    const segs = 84;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = [];
    const cSand = new THREE.Color(0xf0d89e);
    const cGrass = new THREE.Color(0x5fa844);
    const cHighGrass = new THREE.Color(0x468834);
    const cRock = new THREE.Color(0x7c847d);
    const cRoad = new THREE.Color(0xa69478);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      let col = cGrass.clone();
      if (y < 1.55) col.copy(cSand);
      else if (y > 12.5) col.copy(cRock).lerp(cHighGrass, 0.4);
      else if (y > 7.4) col.lerp(cHighGrass, (y - 7.4) / 6);

      const onRoad =
        (Math.abs(x - Math.sin(z * 0.02) * 18) < 5.0 && Math.abs(z) < MAP_RADIUS - 36) ||
        (Math.abs(z - Math.cos(x * 0.02) * 16) < 5.0 && Math.abs(x) < MAP_RADIUS - 36);
      if (onRoad && y > 1.5) col.lerp(cRoad, 0.78);

      colors.push(col.r, col.g, col.b);
    }

    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshLambertMaterial({
      map: this.tex.groundTex,
      vertexColors: true,
      flatShading: true,
    });
    this.group.add(new THREE.Mesh(geo, mat));
  }

  _addBoxCollider(minX, maxX, minY, maxY, minZ, maxZ, meta = {}) {
    this.colliders.push({ minX, maxX, minY, maxY, minZ, maxZ, ...meta });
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

    // 1b. ALBAB HARBOR Wooden Pier extending into turquoise sea
    const pierMat = new THREE.MeshLambertMaterial({ color: 0x8b6239, flatShading: true });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(24, 0.55, 5.4), pierMat);
    pier.position.set(-MAP_RADIUS + 26, 1.05, 34);
    this.group.add(pier);
    [-10, -4, 2, 8].forEach((ox) => {
      [-2.2, 2.2].forEach((oz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.2, 6), pierMat);
        post.position.set(-MAP_RADIUS + 26 + ox, 0.1, 34 + oz);
        this.group.add(post);
      });
    });
    this.lootSpawns.push({ x: -MAP_RADIUS + 20, y: 1.7, z: 34 });

    // 1c. Strategic Watchtowers & Sandbag Bunkers
    const wtMat = new THREE.MeshLambertMaterial({ color: 0x6b533b, flatShading: true });
    const sbMat = new THREE.MeshLambertMaterial({ color: 0xc9b486, flatShading: true });
    [[34, 42], [-44, -68], [52, -32], [-66, 48]].forEach(([wx, wz]) => {
      const wy = getTerrainHeight(wx, wz);
      const wt = new THREE.Group();
      [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([px, pz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.2, 0.32), wtMat);
        leg.position.set(px, 3.1, pz);
        wt.add(leg);
      });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 4.2), wtMat);
      deck.position.y = 4.2;
      const topRoof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.8, 4), new THREE.MeshLambertMaterial({ color: 0x3b6c94 }));
      topRoof.position.y = 7.1; topRoof.rotation.y = Math.PI / 4;
      wt.add(deck, topRoof);
      wt.position.set(wx, wy - 0.2, wz);
      this.group.add(wt);
      this._addBoxCollider(wx - 1.8, wx + 1.8, wy, wy + 4.4, wz - 1.8, wz + 1.8);

      // Adjacent sandbag cover bunker
      const sb = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 0.85), sbMat);
      sb.position.set(wx + 4.2, getTerrainHeight(wx + 4.2, wz) + 0.5, wz);
      this.group.add(sb);
      this._addBoxCollider(wx + 2.5, wx + 5.9, wy - 0.5, wy + 1.25, wz - 0.5, wz + 0.5);
    });

    // 1d. Distant Volcanic Archipelago Islands on the ocean horizon for AAA depth
    const farMat = new THREE.MeshLambertMaterial({ color: 0x456b6e, flatShading: true });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.35;
      const dist = 420 + (i % 2) * 55;
      const h = 36 + (i % 3) * 18;
      const r = 48 + (i % 2) * 26;
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), farMat);
      m.position.set(Math.cos(ang) * dist, h * 0.4 - 2, Math.sin(ang) * dist);
      this.group.add(m);
    }

    // 2. CLOCK TOWER Landmark (-80, -42)
    const cty = getTerrainHeight(-80, -42);
    const towerBase = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 16, 6.5),
      new THREE.MeshLambertMaterial({ map: this.tex.wallTex, color: 0xe6d3b8 })
    );
    towerBase.position.set(-80, cty + 7.5, -42);
    this.group.add(towerBase);
    this._addBoxCollider(-83.3, -76.7, cty - 1, cty + 16, -45.3, -38.7);

    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(5.2, 6.5, 4),
      new THREE.MeshLambertMaterial({ map: this.tex.roofTex, color: 0xa6382b })
    );
    spire.position.set(-80, cty + 18.6, -42);
    spire.rotation.y = Math.PI / 4;
    this.group.add(spire);

    // 4 Glowing Clock Faces
    const faceMat = new THREE.MeshBasicMaterial({ map: this.tex.clockTex });
    [[0, 0, 3.32, 0], [0, 0, -3.32, Math.PI], [3.32, 0, 0, Math.PI / 2], [-3.32, 0, 0, -Math.PI / 2]].forEach(([ox, _oy, oz, ry]) => {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), faceMat);
      f.position.set(-80 + ox, cty + 12.6, -42 + oz);
      f.rotation.y = ry;
      this.group.add(f);
    });
    this.buildingsForMinimap.push({ x: -80, z: -42, w: 7, d: 7 });

    // 3. FACTORY Smokestacks Landmark (88, 48)
    const fy = getTerrainHeight(88, 48);
    const stackMat = new THREE.MeshLambertMaterial({ color: 0xb8bec7, flatShading: true });
    const redBand = new THREE.MeshLambertMaterial({ color: 0xd93829 });
    [[82, 44], [94, 52]].forEach(([sx, sz]) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.0, 17, 10), stackMat);
      st.position.set(sx, fy + 8, sz);
      this.group.add(st);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.65, 2.2, 10), redBand);
      band.position.set(sx, fy + 13.5, sz);
      this.group.add(band);
      this._addBoxCollider(sx - 2, sx + 2, fy - 1, fy + 16, sz - 2, sz + 2);
    });

    // 4. Vehicle spawn spots along cross-island roads
    const roadSpots = [
      { x: 12, z: -66, yaw: 0.2 },
      { x: -16, z: 72, yaw: 2.8 },
      { x: 64, z: -8, yaw: -1.4 },
      { x: -74, z: 14, yaw: 1.5 },
    ];
    for (const sp of roadSpots) {
      this.vehicleSpawns.push({
        x: sp.x,
        y: getTerrainHeight(sp.x, sp.z),
        z: sp.z,
        yaw: sp.yaw,
      });
    }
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

    // Clouds
    for (let i = 0; i < 22; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 35 + rng() * 265;
      const s = 10 + rng() * 11;
      this._cloudInsts.push({
        x: Math.cos(ang) * rad, y: 122 + rng() * 34, z: Math.sin(ang) * rad,
        sx: s * 2.0, sy: s * 0.5, sz: s * 1.25,
      });
    }

    // POIs
    for (const poi of POIS) {
      const count = poi.name === "ALBAB PEAK" || poi.name === "FACTORY" ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + rng() * 0.45;
        const dist = 13 + rng() * 14;
        const bx = poi.x + Math.cos(ang) * dist;
        const bz = poi.z + Math.sin(ang) * dist;
        if (Math.hypot(bx, bz) > MAP_RADIUS - 36) continue;

        const w = 8 + Math.floor(rng() * 4);
        const d = 7 + Math.floor(rng() * 4);
        const h = 4.3 + rng() * 0.8;
        this._queueHouse(
          bx, bz, w, d, h,
          wallColors[Math.floor(rng() * wallColors.length)],
          roofColors[Math.floor(rng() * roofColors.length)],
          i % 4
        );
      }

      for (let c = 0; c < 2; c++) {
        const ang = rng() * Math.PI * 2;
        const dist = 18 + rng() * 15;
        const cx = poi.x + Math.cos(ang) * dist;
        const cz = poi.z + Math.sin(ang) * dist;
        if (Math.hypot(cx, cz) > MAP_RADIUS - 34) continue;
        const rot90 = rng() > 0.5;
        const sx = rot90 ? 3.2 : 7.4;
        const sz = rot90 ? 7.4 : 3.2;
        const sy = 3.0;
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
        const cx = poi.x + (rng() - 0.5) * 34;
        const cz = poi.z + (rng() - 0.5) * 34;
        if (Math.hypot(cx, cz) > MAP_RADIUS - 34) continue;
        const s = 1.55 + rng() * 0.55;
        const baseY = getTerrainHeight(cx, cz);
        this._crateInsts.push({ x: cx, y: baseY + s / 2 - 0.1, z: cz, s });
        this._addBoxCollider(cx - s / 2, cx + s / 2, baseY - 0.2, baseY + s - 0.1, cz - s / 2, cz + s / 2);
      }
    }

    // Tactical Boulders
    for (let i = 0; i < 55; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 18 + Math.sqrt(rng()) * (MAP_RADIUS - 42);
      const rx = Math.cos(ang) * rad;
      const rz = Math.sin(ang) * rad;
      const ry = getTerrainHeight(rx, rz);
      if (ry < 1.2) continue;

      const s = 1.6 + rng() * 2.3;
      this._rockInsts.push({
        x: rx, y: ry + s * 0.45, z: rz,
        sx: s * 1.2, sy: s * 0.85, sz: s * 1.05, rotY: rng() * Math.PI * 2,
      });
      const hr = s * 0.88;
      this._addBoxCollider(rx - hr, rx + hr, ry - 0.4, ry + s * 1.1, rz - hr, rz + hr);
    }

    // Pine Trees (inland hills) & Tropical Palm Trees (near beaches!)
    for (let i = 0; i < 130; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 16 + Math.sqrt(rng()) * (MAP_RADIUS - 34);
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad;
      const ty = getTerrainHeight(tx, tz);
      if (ty < 0.7) continue;

      let blocked = false;
      for (const b of this.buildingsForMinimap) {
        if (Math.abs(tx - b.x) < b.w * 0.75 + 2.8 && Math.abs(tz - b.z) < b.d * 0.75 + 2.8) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      const scale = 0.85 + rng() * 0.65;
      if (ty < 3.6 || rad > MAP_RADIUS - 78) {
        this._palmInsts.push({ x: tx, y: ty - 0.15, z: tz, scale, rotY: rng() * Math.PI * 2 });
      } else {
        this._pineInsts.push({ x: tx, y: ty - 0.15, z: tz, scale });
      }
      const tr = 0.52 * scale;
      this._addBoxCollider(tx - tr, tx + tr, ty, ty + 3.6 * scale, tz - tr, tz + tr);
    }

    // Open-field loot spawns & lush instanced grass tufts across hills
    for (let i = 0; i < 42; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 14 + rng() * (MAP_RADIUS - 55);
      const lx = Math.cos(ang) * rad;
      const lz = Math.sin(ang) * rad;
      const ly = getTerrainHeight(lx, lz);
      if (ly > 1.5) this.lootSpawns.push({ x: lx, y: ly + 0.4, z: lz });
    }
    for (let i = 0; i < 180; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 10 + Math.sqrt(rng()) * (MAP_RADIUS - 44);
      const gx = Math.cos(ang) * rad;
      const gz = Math.sin(ang) * rad;
      const gy = getTerrainHeight(gx, gz);
      if (gy > 1.8 && gy < 12.2) {
        this._grassInsts.push({ x: gx, y: gy + 0.28, z: gz, s: 0.7 + rng() * 0.85, rotY: rng() * Math.PI });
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
    const collider = {
      minX: x - hx, maxX: x + hx,
      minY: y - 0.2, maxY: y + 2.55,
      minZ: z - hz, maxZ: z + hz,
      isGloo: true, glooId: id, hp: 320,
    };
    this.colliders.push(collider);
    this.glooWalls.set(id, { mesh: gGroup, collider });
  }

  damageGlooWall(id, amount) {
    const gw = this.glooWalls.get(id);
    if (!gw) return false;
    gw.collider.hp -= amount;
    if (gw.collider.hp <= 0) {
      this.group.remove(gw.mesh);
      const idx = this.colliders.indexOf(gw.collider);
      if (idx >= 0) this.colliders.splice(idx, 1);
      this.glooWalls.delete(id);
      return true;
    }
    return false;
  }

  resolvePlayerCollisions(pos, radius = 0.48, height = 1.78) {
    for (let i = 0; i < this.colliders.length; i++) {
      const b = this.colliders[i];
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

  raycastWorld(origin, dir, maxDist) {
    let closest = maxDist;
    let hitCollider = null;

    const invX = Math.abs(dir.x) > 1e-7 ? 1 / dir.x : 1e9;
    const invY = Math.abs(dir.y) > 1e-7 ? 1 / dir.y : 1e9;
    const invZ = Math.abs(dir.z) > 1e-7 ? 1 / dir.z : 1e9;

    for (let i = 0; i < this.colliders.length; i++) {
      const b = this.colliders[i];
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
    const size = 256;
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
        let r = 82, g = 148, b = 66;
        if (y <= 0.1) { r = 18; g = 112; b = 158; }
        else if (y < 1.55) { r = 230; g = 205; b = 146; }
        else if (y > 10.5) { r = 98; g = 122; b = 80; }
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const idx = ((py + dy) * size + (px + dx)) * 4;
            img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    ctx.fillStyle = "rgba(255, 240, 210, 0.9)";
    for (const b of this.buildingsForMinimap) {
      const mx = ((b.x / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mz = ((b.z / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mw = Math.max(2.5, (b.w / (MAP_RADIUS * 2)) * size);
      const md = Math.max(2.5, (b.d / (MAP_RADIUS * 2)) * size);
      ctx.fillRect(mx - mw / 2, mz - md / 2, mw, md);
    }

    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(0,0,0,0.75)";
    ctx.lineWidth = 2.5;
    for (const p of POIS) {
      const mx = ((p.x / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mz = ((p.z / MAP_RADIUS) * 0.5 + 0.5) * size;
      ctx.strokeText(p.name, mx, mz);
      ctx.fillText(p.name, mx, mz);
    }
    return c;
  }
}
