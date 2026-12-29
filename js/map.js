// FIREZONE BR — Ultra-Fast Deterministic 3D Low-Poly Tropical Island Map (InstancedMesh Batched)
import * as THREE from "../vendor/three.module.js";
import { MAP_RADIUS, POIS, createRNG } from "./config.js";

// Continuous smooth terrain height function (deterministic, identical on all clients)
export function getTerrainHeight(x, z) {
  const dist = Math.hypot(x, z);
  const edgeT = Math.max(0, Math.min(1, (dist - (MAP_RADIUS - 42)) / 48));
  const islandMask = 1 - edgeT * edgeT * (3 - 2 * edgeT);

  const peak = Math.exp(-(x * x + z * z) / (75 * 75)) * 13.5;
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
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.colliders = [];
    this.lootSpawns = [];
    this.buildingsForMinimap = [];
    this.glooWalls = new Map();

    // InstancedMesh transform collectors -> reduces ~850 draw calls to ~12 draw calls!
    this._wallInsts = [];
    this._floorInsts = [];
    this._roofInsts = [];
    this._containerInsts = [];
    this._crateInsts = [];
    this._rockInsts = [];
    this._treeInsts = [];
    this._cloudInsts = [];

    this._buildSkyAndLights();
    this._buildOcean();
    this._buildTerrain();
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

  _buildSkyAndLights() {
    this.lightsGroup = new THREE.Group();
    this.scene.add(this.lightsGroup);

    this.scene.background = new THREE.Color(0x6ec3f4);
    this.scene.fog = new THREE.FogExp2(0x88cef5, 0.0021);

    const hemi = new THREE.HemisphereLight(0xd9f4ff, 0x5c7a45, 1.0);
    this.lightsGroup.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4d6, 1.35);
    sun.position.set(110, 165, 85);
    this.lightsGroup.add(sun);

    const fill = new THREE.DirectionalLight(0x90d5ff, 0.35);
    fill.position.set(-90, 60, -80);
    this.lightsGroup.add(fill);
  }

  _buildOcean() {
    const oceanGeo = new THREE.PlaneGeometry(1600, 1600);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshLambertMaterial({ color: 0x168aad });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = 0.0;
    this.group.add(ocean);
  }

  _buildTerrain() {
    const size = MAP_RADIUS * 2.2;
    const segs = 64;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = [];
    const cSand = new THREE.Color(0xe6cf95);
    const cGrass = new THREE.Color(0x5ea343);
    const cHighGrass = new THREE.Color(0x4b8935);
    const cRock = new THREE.Color(0x7c8279);
    const cRoad = new THREE.Color(0x9b8b72);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      let col = cGrass.clone();
      if (y < 1.35) col.copy(cSand);
      else if (y > 12.5) col.copy(cRock).lerp(cHighGrass, 0.45);
      else if (y > 7.5) col.lerp(cHighGrass, (y - 7.5) / 6);

      const onRoad =
        (Math.abs(x - Math.sin(z * 0.02) * 18) < 4.5 && Math.abs(z) < MAP_RADIUS - 35) ||
        (Math.abs(z - Math.cos(x * 0.02) * 16) < 4.5 && Math.abs(x) < MAP_RADIUS - 35);
      if (onRoad && y > 1.5) col.lerp(cRoad, 0.72);

      colors.push(col.r, col.g, col.b);
    }

    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.group.add(new THREE.Mesh(geo, mat));
  }

  _addBoxCollider(minX, maxX, minY, maxY, minZ, maxZ, meta = {}) {
    this.colliders.push({ minX, maxX, minY, maxY, minZ, maxZ, ...meta });
  }

  _queueHouse(x, z, w, d, h, wallColor, roofColor, doorSide = 0) {
    const baseY = getTerrainHeight(x, z) - 0.8;
    const t = 0.45;
    const doorW = 2.6;
    const floorTop = baseY + 1.2;

    this._floorInsts.push({ x, y: baseY + 0.6, z, sx: w, sy: 1.2, sz: d });

    const addWall = (cx, cy, cz, sx, sy, sz) => {
      this._wallInsts.push({ x: cx, y: cy, z: cz, sx, sy, sz, color: wallColor });
      this._addBoxCollider(
        cx - sx / 2, cx + sx / 2,
        cy - sy / 2, cy + sy / 2,
        cz - sz / 2, cz + sz / 2
      );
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

    const roofRad = Math.hypot(w, d) * 0.55;
    this._roofInsts.push({ x, y: floorTop + h + 1.35, z, r: roofRad, color: roofColor });

    this._addBoxCollider(
      x - w / 2, x + w / 2,
      floorTop + h - 0.2, floorTop + h + 0.5,
      z - d / 2, z + d / 2
    );

    this.buildingsForMinimap.push({ x, z, w, d });
    this.lootSpawns.push({ x: x + w * 0.18, y: floorTop + 0.4, z: z + d * 0.12 });
    this.lootSpawns.push({ x: x - w * 0.18, y: floorTop + 0.4, z: z - d * 0.15 });
  }

  _generatePropsAndPOIs() {
    const rng = createRNG(this.seed);
    const wallColors = [0xe8dcc8, 0xd9c5a3, 0xcfd6de, 0xe5cbb8, 0xc8d8cc];
    const roofColors = [0xb84333, 0x9e3b2b, 0x3b6387, 0x5c6670, 0xc46b29];
    const containerColors = [0xc93b2b, 0x1e6091, 0x2d6a4f, 0xd9822b];

    // Clouds
    for (let i = 0; i < 20; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 35 + rng() * 250;
      const s = 10 + rng() * 10;
      this._cloudInsts.push({
        x: Math.cos(ang) * rad,
        y: 120 + rng() * 32,
        z: Math.sin(ang) * rad,
        sx: s * 1.9, sy: s * 0.55, sz: s * 1.2,
      });
    }

    // POIs: houses, containers, crates
    for (const poi of POIS) {
      const count = poi.name === "PEAK" || poi.name === "FACTORY" ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + rng() * 0.5;
        const dist = 10 + rng() * 14;
        const bx = poi.x + Math.cos(ang) * dist;
        const bz = poi.z + Math.sin(ang) * dist;
        if (Math.hypot(bx, bz) > MAP_RADIUS - 36) continue;

        const w = 8 + Math.floor(rng() * 4);
        const d = 7 + Math.floor(rng() * 4);
        const h = 4.2 + rng() * 0.8;
        this._queueHouse(
          bx, bz, w, d, h,
          wallColors[Math.floor(rng() * wallColors.length)],
          roofColors[Math.floor(rng() * roofColors.length)],
          i % 4
        );
      }

      for (let c = 0; c < 2; c++) {
        const ang = rng() * Math.PI * 2;
        const dist = 16 + rng() * 15;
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
        const cx = poi.x + (rng() - 0.5) * 32;
        const cz = poi.z + (rng() - 0.5) * 32;
        if (Math.hypot(cx, cz) > MAP_RADIUS - 34) continue;
        const s = 1.5 + rng() * 0.6;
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
        sx: s * 1.2, sy: s * 0.85, sz: s * 1.05,
        rotY: rng() * Math.PI * 2,
      });
      const hr = s * 0.88;
      this._addBoxCollider(rx - hr, rx + hr, ry - 0.4, ry + s * 1.1, rz - hr, rz + hr);
    }

    // Low-poly Trees
    for (let i = 0; i < 120; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 16 + Math.sqrt(rng()) * (MAP_RADIUS - 36);
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad;
      const ty = getTerrainHeight(tx, tz);
      if (ty < 1.4) continue;

      let blocked = false;
      for (const b of this.buildingsForMinimap) {
        if (Math.abs(tx - b.x) < b.w * 0.72 + 2.5 && Math.abs(tz - b.z) < b.d * 0.72 + 2.5) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      const scale = 0.85 + rng() * 0.65;
      this._treeInsts.push({ x: tx, y: ty - 0.15, z: tz, scale });
      const tr = 0.55 * scale;
      this._addBoxCollider(tx - tr, tx + tr, ty, ty + 3.4 * scale, tz - tr, tz + tr);
    }

    // Open-field loot spawns
    for (let i = 0; i < 36; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 14 + rng() * (MAP_RADIUS - 55);
      const lx = Math.cos(ang) * rad;
      const lz = Math.sin(ang) * rad;
      const ly = getTerrainHeight(lx, lz);
      if (ly > 1.5) this.lootSpawns.push({ x: lx, y: ly + 0.4, z: lz });
    }
  }

  _flushInstancedMeshes() {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    // 1. House Floors
    if (this._floorInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshLambertMaterial({ color: 0x6f7378 }),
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

    // 2. House Walls (colored per instance)
    if (this._wallInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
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

    // 3. House Roofs
    if (this._roofInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.ConeGeometry(1, 2.8, 4),
        new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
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

    // 4. Shipping Containers
    if (this._containerInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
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

    // 5. Wooden Crates
    if (this._crateInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshLambertMaterial({ color: 0xb38246, flatShading: true }),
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

    // 6. Rocks
    if (this._rockInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(1, 0),
        new THREE.MeshLambertMaterial({ color: 0x767c80, flatShading: true }),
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

    // 7. Trees (Trunks + Lower Crown + Upper Crown = 3 draw calls for 120 trees!)
    if (this._treeInsts.length > 0) {
      const n = this._treeInsts.length;
      const imTrunk = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.28, 0.42, 3.2, 6),
        new THREE.MeshLambertMaterial({ color: 0x6b4a2b }),
        n
      );
      const imLeaf1 = new THREE.InstancedMesh(
        new THREE.ConeGeometry(2.3, 4.0, 6),
        new THREE.MeshLambertMaterial({ color: 0x2f7a32, flatShading: true }),
        n
      );
      const imLeaf2 = new THREE.InstancedMesh(
        new THREE.ConeGeometry(1.7, 3.2, 6),
        new THREE.MeshLambertMaterial({ color: 0x3b913b, flatShading: true }),
        n
      );
      this._treeInsts.forEach((t, i) => {
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(t.scale, t.scale, t.scale);

        dummy.position.set(t.x, t.y + 1.6 * t.scale, t.z);
        dummy.updateMatrix();
        imTrunk.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, t.y + 4.2 * t.scale, t.z);
        dummy.updateMatrix();
        imLeaf1.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, t.y + 6.0 * t.scale, t.z);
        dummy.updateMatrix();
        imLeaf2.setMatrixAt(i, dummy.matrix);
      });
      this.group.add(imTrunk, imLeaf1, imLeaf2);
    }

    // 8. Clouds
    if (this._cloudInsts.length > 0) {
      const im = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(1, 0),
        new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.82 }),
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
    const geo = new THREE.CylinderGeometry(1, 1, 180, 48, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00a8ff,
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
      color: 0x5ce8ff,
      emissive: 0x0b4c66,
      flatShading: true,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.35, 0.55), mat);
    body.position.y = 1.18;
    gGroup.add(body);

    const wingGeo = new THREE.BoxGeometry(1.1, 2.1, 0.48);
    const lw = new THREE.Mesh(wingGeo, mat);
    lw.position.set(-2.1, 1.05, 0.35);
    lw.rotation.y = 0.5;
    gGroup.add(lw);

    const rw = new THREE.Mesh(wingGeo, mat);
    rw.position.set(2.1, 1.05, 0.35);
    rw.rotation.y = -0.5;
    gGroup.add(rw);

    gGroup.position.set(x, y, z);
    gGroup.rotation.y = yaw;
    this.group.add(gGroup);

    const c = Math.abs(Math.cos(yaw));
    const s = Math.abs(Math.sin(yaw));
    const hx = 2.3 * c + 0.45 * s;
    const hz = 2.3 * s + 0.45 * c;
    const collider = {
      minX: x - hx, maxX: x + hx,
      minY: y - 0.2, maxY: y + 2.45,
      minZ: z - hz, maxZ: z + hz,
      isGloo: true, glooId: id, hp: 300,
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
          const px1 = pos.x - b.minX;
          const px2 = b.maxX - pos.x;
          const pz1 = pos.z - b.minZ;
          const pz2 = b.maxZ - pos.z;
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
    const size = 160;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    // Step by 2px for 4x faster minimap generation
    const img = ctx.createImageData(size, size);
    for (let py = 0; py < size; py += 2) {
      for (let px = 0; px < size; px += 2) {
        const wx = ((px / size) * 2 - 1) * MAP_RADIUS;
        const wz = ((py / size) * 2 - 1) * MAP_RADIUS;
        const y = getTerrainHeight(wx, wz);
        let r = 78, g = 138, b = 62;
        if (y <= 0.1) { r = 22; g = 115; b = 158; }
        else if (y < 1.35) { r = 216; g = 193; b = 134; }
        else if (y > 10.5) { r = 92; g = 116; b = 74; }

        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const idx = ((py + dy) * size + (px + dx)) * 4;
            img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    ctx.fillStyle = "rgba(245, 232, 200, 0.85)";
    for (const b of this.buildingsForMinimap) {
      const mx = ((b.x / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mz = ((b.z / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mw = Math.max(2, (b.w / (MAP_RADIUS * 2)) * size);
      const md = Math.max(2, (b.d / (MAP_RADIUS * 2)) * size);
      ctx.fillRect(mx - mw / 2, mz - md / 2, mw, md);
    }

    ctx.font = "bold 7.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    for (const p of POIS) {
      const mx = ((p.x / MAP_RADIUS) * 0.5 + 0.5) * size;
      const mz = ((p.z / MAP_RADIUS) * 0.5 + 0.5) * size;
      ctx.fillText(p.name, mx, mz);
    }
    return c;
  }
}
