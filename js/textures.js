// ALBAB FIRE — Procedural Canvas Textures (Zero network assets, instant mobile GPU performance)
import * as THREE from "../vendor/three.module.js";

function makeCanvasTex(size, drawFn, repeat = 1) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  if (repeat > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  tex.colorSpace = THREE.SRGBColorSpace || undefined;
  tex.anisotropy = 4;
  return tex;
}

let cached = null;

export function getTextures() {
  if (cached) return cached;

  // 1. Terrain micro-detail grain (multiplied with vertex colors)
  const groundTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = "#e8e8e8";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const v = 205 + Math.floor(Math.random() * 50);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
    ctx.strokeStyle = "rgba(0,0,0,0.06)";
    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      const x = Math.random() * s, y = Math.random() * s;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 18);
      ctx.stroke();
    }
  }, 24);

  // 2. Stylized shimmering ocean wave texture
  const waterTex = makeCanvasTex(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, "#1282a8");
    g.addColorStop(0.5, "#199ec7");
    g.addColorStop(1, "#1282a8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    for (let y = 12; y < s; y += 26) {
      ctx.beginPath();
      for (let x = 0; x <= s; x += 16) {
        const wy = y + Math.sin((x / s) * Math.PI * 4 + y) * 4;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
  }, 28);

  // 3. Building architectural concrete/brick wall with windows
  const wallTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = "#ececec";
    ctx.fillRect(0, 0, s, s);
    // Subtle plaster courses
    ctx.fillStyle = "rgba(0,0,0,0.06)";
    for (let y = 0; y < s; y += 32) {
      ctx.fillRect(0, y, s, 2);
    }
    // Lower weathered plinth
    ctx.fillStyle = "rgba(40,45,55,0.22)";
    ctx.fillRect(0, s - 42, s, 42);
    // Two tactical windows with frames
    [42, 152].forEach((wx) => {
      ctx.fillStyle = "#2b3545";
      ctx.fillRect(wx, 64, 62, 72);
      ctx.fillStyle = "#76a8cc";
      ctx.fillRect(wx + 6, 70, 50, 60);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.moveTo(wx + 6, 70);
      ctx.lineTo(wx + 36, 70);
      ctx.lineTo(wx + 6, 110);
      ctx.closePath();
      ctx.fill();
      // Mullion bars
      ctx.fillStyle = "#2b3545";
      ctx.fillRect(wx + 29, 64, 4, 72);
      ctx.fillRect(wx, 98, 62, 4);
    });
  });

  // 4. Corrugated roof tiles
  const roofTex = makeCanvasTex(128, (ctx, s) => {
    ctx.fillStyle = "#dcdcdc";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 12) {
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(i, 0, 4, s);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(i + 4, 0, 3, s);
    }
    for (let y = 0; y < s; y += 24) {
      ctx.fillStyle = "rgba(0,0,0,0.1)";
      ctx.fillRect(0, y, s, 2);
    }
  });

  // 5. Shipping container ribbed steel
  const containerTex = makeCanvasTex(128, (ctx, s) => {
    ctx.fillStyle = "#e8e8e8";
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 10) {
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(x, 6, 4, s - 12);
    }
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, s - 6, s - 6);
  });

  // 6. ALBAB Military Wooden Crate
  const crateTex = makeCanvasTex(128, (ctx, s) => {
    ctx.fillStyle = "#c08d4f";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#7a5224";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, s - 10, s - 10);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(10, 10); ctx.lineTo(s - 10, s - 10);
    ctx.moveTo(s - 10, 10); ctx.lineTo(10, s - 10);
    ctx.stroke();
    ctx.fillStyle = "#2b1d0e";
    ctx.fillRect(18, s / 2 - 14, s - 36, 28);
    ctx.fillStyle = "#ffd042";
    ctx.font = "900 18px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ALBAB", s / 2, s / 2 + 1);
  });

  // 7. Airdrop Crate Texture
  const airdropTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = "#c81d25";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1a202c";
    ctx.fillRect(0, 0, s, 32);
    ctx.fillRect(0, s - 32, s, 32);
    ctx.fillRect(0, 0, 26, s);
    ctx.fillRect(s - 26, 0, 26, s);
    // Hazard gold stripes
    ctx.fillStyle = "#ffb800";
    ctx.fillRect(26, 32, s - 52, 16);
    ctx.fillRect(26, s - 48, s - 52, 16);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 38px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ALBAB", s / 2, s / 2 - 14);
    ctx.fillStyle = "#ffe066";
    ctx.font = "900 24px sans-serif";
    ctx.fillText("AIRDROP", s / 2, s / 2 + 24);
  });

  // 8. Gloo Wall crystalline ice barrier texture
  const glooTex = makeCanvasTex(128, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, "#9bf6ff");
    g.addColorStop(0.5, "#38d9f5");
    g.addColorStop(1, "#0088cc");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      const x = Math.random() * s, y = Math.random() * s;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 44, y + (Math.random() - 0.5) * 44);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "900 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ALBAB", s / 2, s / 2 + 6);
  });

  // 9. Soft contact shadow disc (under characters/vehicles -> huge visual boost at 0 shadow cost!)
  const shadowTex = makeCanvasTex(64, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(0,0,0,0.52)");
    g.addColorStop(0.6, "rgba(0,0,0,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  // 10. Sky Dome tropical horizon gradient
  const skyTex = makeCanvasTex(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0.0, "#104c9c");
    g.addColorStop(0.32, "#2f8be8");
    g.addColorStop(0.49, "#9ce2ff");
    g.addColorStop(0.55, "#ffe4b5");
    g.addColorStop(0.62, "#197fa6");
    g.addColorStop(1.0, "#0b3b5c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  // 11. ALBAB FIRE ZONE Parachute Canopy Texture
  const parachuteTex = makeCanvasTex(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, "#ff4d00");
    g.addColorStop(0.5, "#ffb800");
    g.addColorStop(1, "#ff4d00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#101624";
    ctx.fillRect(0, s * 0.3, s, s * 0.4);
    ctx.fillStyle = "#ffe066";
    ctx.font = "900 40px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ALBAB", s / 2, s / 2 - 14);
    ctx.fillStyle = "#00e5ff";
    ctx.font = "900 22px sans-serif";
    ctx.fillText("FIRE ZONE", s / 2, s / 2 + 22);
  });

  // 12. Clock Tower face
  const clockTex = makeCanvasTex(128, (ctx, s) => {
    ctx.fillStyle = "#f7eedc";
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#b8860b";
    ctx.stroke();
    ctx.strokeStyle = "#1b1f29";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(s / 2, s / 2); ctx.lineTo(s / 2, s * 0.2);
    ctx.moveTo(s / 2, s / 2); ctx.lineTo(s * 0.74, s * 0.56);
    ctx.stroke();
  });

  // 13. ALBAB FIRE ZONE Helipad / Lobby Emblem floor texture
  const padTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = "#182133";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#ffb800";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.43, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(0,229,255,0.68)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffd042";
    ctx.font = "900 38px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ALBAB", s / 2, s / 2 - 14);
    ctx.fillStyle = "#00e5ff";
    ctx.font = "900 20px sans-serif";
    ctx.fillText("FIRE ZONE", s / 2, s / 2 + 24);
  });

  cached = {
    groundTex, waterTex, wallTex, roofTex, containerTex,
    crateTex, airdropTex, glooTex, shadowTex, skyTex,
    parachuteTex, clockTex, padTex,
  };
  return cached;
}

export function setTextureAnisotropy(maxAniso = 4) {
  if (!cached) getTextures();
  const level = Math.max(1, Math.min(8, maxAniso || 4));
  for (const t of Object.values(cached)) {
    if (t && t.isTexture) {
      t.anisotropy = level;
      t.needsUpdate = true;
    }
  }
}
