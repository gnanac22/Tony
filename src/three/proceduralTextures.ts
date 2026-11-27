import QRCode from "qrcode";
import * as THREE from "three";

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isSRGB = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createMarbleTextures(
  baseHex: string,
  veinHex: string,
  repeatX = 2,
  repeatY = 2
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const [rCanvas, rCtx] = makeCanvas(size, size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  rCtx.fillStyle = "#262626"; // smooth polished stone
  rCtx.fillRect(0, 0, size, size);

  // Soft cloudy depth variation
  for (let i = 0; i < 42; i++) {
    const x = ((i * 97) % size);
    const y = ((i * 151) % size);
    const rad = 60 + (i % 5) * 28;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, rad);
    grad.addColorStop(0, "rgba(255,255,255,0.035)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  // Flowing natural marble veins
  for (let v = 0; v < 18; v++) {
    const startY = (v / 18) * size;
    ctx.beginPath();
    rCtx.beginPath();
    ctx.moveTo(0, startY);
    rCtx.moveTo(0, startY);

    let y = startY;
    for (let x = 0; x <= size; x += 16) {
      y += Math.sin(x * 0.02 + v * 1.7) * 7 + Math.cos(x * 0.055 - v) * 4;
      ctx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }

    const alpha = v % 3 === 0 ? 0.62 : 0.24;
    ctx.strokeStyle = veinHex;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = v % 4 === 0 ? 2.6 : 1.0;
    ctx.stroke();

    rCtx.strokeStyle = "#525252";
    rCtx.globalAlpha = alpha;
    rCtx.lineWidth = v % 4 === 0 ? 2.4 : 1.0;
    rCtx.stroke();
  }
  ctx.globalAlpha = 1;
  rCtx.globalAlpha = 1;

  return {
    map: finalizeTexture(canvas, repeatX, repeatY, true),
    roughnessMap: finalizeTexture(rCanvas, repeatX, repeatY, false),
  };
}

export function createFloorTexture(
  mode: "terrazzo-dark" | "oak-chevron" | "carrara-stone",
  repeat = 6
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const [rCanvas, rCtx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);

  if (mode === "oak-chevron") {
    ctx.fillStyle = "#4d3321";
    ctx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#5c5c5c";
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    const plankW = 64;
    const plankH = 128;
    for (let row = 0; row < size / plankH + 1; row++) {
      for (let col = 0; col < size / plankW + 1; col++) {
        const x = col * plankW;
        const y = row * plankH;
        const shade = ((row * 7 + col * 13) % 5) * 4 - 8;
        ctx.fillStyle = `rgb(${78 + shade}, ${52 + shade}, ${34 + shade})`;
        ctx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

        // Wood grain lines
        ctx.strokeStyle = "rgba(28, 16, 8, 0.25)";
        ctx.lineWidth = 1;
        for (let g = 4; g < plankW - 4; g += 7) {
          ctx.beginPath();
          ctx.moveTo(x + g, y + 2);
          ctx.bezierCurveTo(
            x + g + 3,
            y + plankH * 0.33,
            x + g - 3,
            y + plankH * 0.66,
            x + g,
            y + plankH - 2
          );
          ctx.stroke();
        }

        // Grout seams
        bCtx.strokeStyle = "#303030";
        bCtx.lineWidth = 2;
        bCtx.strokeRect(x, y, plankW, plankH);
      }
    }
  } else {
    const isLight = mode === "carrara-stone";
    ctx.fillStyle = isLight ? "#ded9d0" : "#151413";
    ctx.fillRect(0, 0, size, size);
    rCtx.fillStyle = isLight ? "#363636" : "#242424";
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#888888";
    bCtx.fillRect(0, 0, size, size);

    // Subtle terrazzo mineral flecks
    for (let i = 0; i < 420; i++) {
      const px = (i * 73) % size;
      const py = (i * 139) % size;
      const rad = 1 + (i % 4) * 0.85;
      ctx.fillStyle =
        i % 7 === 0
          ? "rgba(212, 175, 110, 0.35)"
          : isLight
            ? "rgba(85, 80, 74, 0.16)"
            : "rgba(240, 232, 220, 0.14)";
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Large architectural stone slabs with fine brass inlay joints
    const tile = 256;
    ctx.strokeStyle = isLight ? "rgba(180, 148, 92, 0.55)" : "rgba(212, 175, 110, 0.35)";
    ctx.lineWidth = 2;
    bCtx.strokeStyle = "#353535";
    bCtx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x, size);
      bCtx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(size, y);
      bCtx.stroke();
    }
  }

  return {
    map: finalizeTexture(canvas, repeat, repeat, true),
    roughnessMap: finalizeTexture(rCanvas, repeat, repeat, false),
    bumpMap: finalizeTexture(bCanvas, repeat, repeat, false),
  };
}

export function createFlutedWoodTexture(
  baseHex: string,
  grainHex: string,
  repeatX = 4,
  repeatY = 1
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  const slatCount = 16;
  const slatW = size / slatCount;
  for (let i = 0; i < slatCount; i++) {
    const x = i * slatW;
    const grad = ctx.createLinearGradient(x, 0, x + slatW, 0);
    grad.addColorStop(0, grainHex);
    grad.addColorStop(0.25, baseHex);
    grad.addColorStop(0.75, baseHex);
    grad.addColorStop(1, grainHex);
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, slatW - 3, size);

    ctx.fillStyle = "#0a0807";
    ctx.fillRect(x + slatW - 3, 0, 3, size);

    const bGrad = bCtx.createLinearGradient(x, 0, x + slatW, 0);
    bGrad.addColorStop(0, "#404040");
    bGrad.addColorStop(0.3, "#e0e0e0");
    bGrad.addColorStop(0.7, "#e0e0e0");
    bGrad.addColorStop(1, "#202020");
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x, 0, slatW, size);
  }

  return {
    map: finalizeTexture(canvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bCanvas, repeatX, repeatY, false),
  };
}

export function createBrandSignTexture(
  title = "TONI&GUY",
  subtitle = "FLAGSHIP ATELIER · LONDON · SALON & HEAD SPA"
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = "#0b0908";
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle brass border frame
  ctx.strokeStyle = "rgba(212, 175, 110, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 988, 220);

  // Glowing TONI&GUY wordmark
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(240, 201, 135, 0.7)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#f7eedb";
  ctx.font = "700 84px Georgia, 'Times New Roman', serif";
  ctx.fillText(title, 512, 112);

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#d4af6e";
  ctx.font = "600 20px system-ui, -apple-system, sans-serif";
  ctx.fillText(subtitle, 512, 188);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export async function createGoogleReviewPlaqueTexture(
  reviewUrl: string
): Promise<THREE.CanvasTexture> {
  const [canvas, ctx] = makeCanvas(512, 640);

  // Deep obsidian background
  ctx.fillStyle = "#0e0c0a";
  ctx.fillRect(0, 0, 512, 640);

  // Champagne gold luxury border
  ctx.strokeStyle = "#d4af6e";
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 476, 604);

  ctx.textAlign = "center";
  ctx.fillStyle = "#d4af6e";
  ctx.font = "700 26px Georgia, serif";
  ctx.fillText("TONI&GUY", 256, 72);

  ctx.fillStyle = "#f5f1ea";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText("SHARE YOUR STUDIO REVIEW", 256, 116);

  // Gold 5 stars
  ctx.fillStyle = "#f5c451";
  ctx.font = "700 30px system-ui, sans-serif";
  ctx.fillText("★ ★ ★ ★ ★", 256, 160);

  // Generate crisp real scannable QR code on offscreen canvas
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, reviewUrl, {
    width: 280,
    margin: 2,
    color: {
      dark: "#0d0b0a",
      light: "#fbf8f1",
    },
  });

  // Rounded ivory card backing for QR
  ctx.fillStyle = "#fbf8f1";
  ctx.fillRect(104, 188, 304, 304);
  ctx.drawImage(qrCanvas, 116, 200, 280, 280);

  ctx.fillStyle = "#d4af6e";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText("SCAN QR OR TAP NFC AT CONCIERGE", 256, 542);

  ctx.fillStyle = "#a69c8e";
  ctx.font = "500 15px system-ui, sans-serif";
  ctx.fillText("Verified Google Business Review Pedestal", 256, 574);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createEditorialPortraitTexture(variant: 0 | 1 | 2): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 720);

  // Gallery charcoal backdrop with warm editorial spotlight gradient
  const grad = ctx.createRadialGradient(256, 280, 30, 256, 360, 420);
  grad.addColorStop(0, variant === 1 ? "#362b22" : "#2b2825");
  grad.addColorStop(1, "#0b0a09");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 720);

  // Minimalist mat border
  ctx.strokeStyle = "rgba(212, 175, 110, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 464, 672);

  // Avant-garde salon hair silhouette / architectural line art
  ctx.strokeStyle = "#f2e7d5";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";

  if (variant === 0) {
    // Editorial sculpted wave silhouette
    ctx.fillStyle = "#171412";
    ctx.beginPath();
    ctx.ellipse(256, 300, 95, 140, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d4af6e";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(175 + i * 18, 170);
      ctx.bezierCurveTo(
        140 + i * 22,
        290,
        280 + i * 12,
        390,
        200 + i * 16,
        520
      );
      ctx.stroke();
    }
  } else if (variant === 1) {
    // Architectural geometric bob profile
    ctx.fillStyle = "#e8dccb";
    ctx.beginPath();
    ctx.arc(256, 270, 96, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(352, 430);
    ctx.lineTo(160, 400);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d4af6e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 300, 145, -0.4, Math.PI + 0.4);
    ctx.stroke();
  } else {
    // Minimalist continuous line contour
    ctx.strokeStyle = "#f5ebd9";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(190, 530);
    ctx.bezierCurveTo(170, 390, 175, 220, 260, 175);
    ctx.bezierCurveTo(355, 130, 375, 295, 315, 395);
    ctx.bezierCurveTo(280, 450, 320, 510, 345, 555);
    ctx.stroke();

    ctx.strokeStyle = "#d4af6e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(265, 295, 110, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#d4af6e";
  ctx.font = "600 18px Georgia, serif";
  ctx.fillText(
    variant === 0
      ? "LONDON COLLECTION · I"
      : variant === 1
        ? "AVANT-GARDE · II"
        : "ATELIER FORM · III",
    256,
    632
  );
  ctx.fillStyle = "#8a8072";
  ctx.font = "500 12px system-ui, sans-serif";
  ctx.fillText("TONI&GUY EDITORIAL ARCHIVE", 256, 660);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

