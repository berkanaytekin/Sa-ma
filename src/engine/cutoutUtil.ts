import type { CharacterSpriteRig } from '../types/studio';

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`;
}

/**
 * Converts a user-uploaded front-facing character image (e.g. from Google Flow)
 * on a uniform/light background into a trimmed, anti-aliased transparent 2.5D
 * head+body cut-out rig directly in the browser.
 */
export async function buildSpriteRigFromFile(file: File): Promise<CharacterSpriteRig> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Görsel okunamadı.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Görsel çözümlenemedi.'));
    el.src = dataUrl;
  });

  // Scale down to max height 960px for crisp fast rendering
  const maxH = 960;
  const scale = img.naturalHeight > maxH ? maxH / img.naturalHeight : 1;
  const w = Math.max(64, Math.round(img.naturalWidth * scale));
  const h = Math.max(64, Math.round(img.naturalHeight * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d');
  if (!ctx) throw new Error('Canvas bağlamı oluşturulamadı.');
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Sample average corner color (supports white or any uniform solid studio background)
  const corners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let bgA = 0;
  corners.forEach((ci) => {
    bgR += d[ci];
    bgG += d[ci + 1];
    bgB += d[ci + 2];
    bgA += d[ci + 3];
  });
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;
  const alreadyTransparent = bgA / 4 < 40;

  const isBg = new Uint8Array(w * h);
  if (alreadyTransparent) {
    for (let i = 0; i < w * h; i += 1) {
      if (d[i * 4 + 3] < 24) isBg[i] = 1;
    }
  } else {
    const thresh = 28;
    const matchesBg = (idx: number) => {
      const dr = d[idx * 4] - bgR;
      const dg = d[idx * 4 + 1] - bgG;
      const db = d[idx * 4 + 2] - bgB;
      return dr * dr + dg * dg + db * db <= thresh * thresh * 3;
    };

    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;
    const push = (idx: number) => {
      if (!isBg[idx] && matchesBg(idx)) {
        isBg[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    };

    for (let x = 0; x < w; x += 1) {
      push(x);
      push((h - 1) * w + x);
    }
    for (let y = 0; y < h; y += 1) {
      push(y * w);
      push(y * w + (w - 1));
    }

    while (head < tail) {
      const i = queue[head];
      head += 1;
      const x = i % w;
      const y = (i - x) / w;
      if (x > 0) push(i - 1);
      if (x + 1 < w) push(i + 1);
      if (y > 0) push(i - w);
      if (y + 1 < h) push(i + w);
    }

    // Apply soft alpha + slight defringe on 1px border touching background
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x;
        if (isBg[i]) {
          d[i * 4 + 3] = 0;
          continue;
        }
        let near = false;
        if (x > 0 && isBg[i - 1]) near = true;
        else if (x + 1 < w && isBg[i + 1]) near = true;
        else if (y > 0 && isBg[i - w]) near = true;
        else if (y + 1 < h && isBg[i + w]) near = true;
        if (near) {
          const dr = d[i * 4] - bgR;
          const dg = d[i * 4 + 1] - bgG;
          const db = d[i * 4 + 2] - bgB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          const a = Math.max(0.15, Math.min(1, (dist - 14) / 72));
          d[i * 4 + 3] = Math.round(a * 240);
          if (bgR > 210 && bgG > 210 && bgB > 210 && a > 0.25) {
            d[i * 4] = Math.max(0, Math.min(255, Math.round((d[i * 4] - 255 * (1 - a)) / a)));
            d[i * 4 + 1] = Math.max(0, Math.min(255, Math.round((d[i * 4 + 1] - 255 * (1 - a)) / a)));
            d[i * 4 + 2] = Math.max(0, Math.min(255, Math.round((d[i * 4 + 2] - 255 * (1 - a)) / a)));
          }
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // Tight bounding box
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (d[(y * w + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = w - 1;
    maxY = h - 1;
  }

  const pad = 4;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;

  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = cw;
  fullCanvas.height = ch;
  const fctx = fullCanvas.getContext('2d')!;
  fctx.drawImage(work, minX, minY, cw, ch, 0, 0, cw, ch);
  const fullData = fctx.getImageData(0, 0, cw, ch);

  // Sample average skin color near center-upper face
  const sampleBox = (nx0: number, ny0: number, nx1: number, ny1: number, fallback: string) => {
    const x0 = Math.floor(nx0 * cw);
    const x1 = Math.ceil(nx1 * cw);
    const y0 = Math.floor(ny0 * ch);
    const y1 = Math.ceil(ny1 * ch);
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let n = 0;
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const i = (y * cw + x) * 4;
        if (fullData.data[i + 3] > 200) {
          sr += fullData.data[i];
          sg += fullData.data[i + 1];
          sb += fullData.data[i + 2];
          n += 1;
        }
      }
    }
    return n > 0 ? rgbToHex(sr / n, sg / n, sb / n) : fallback;
  };

  // Detect whether full body or bust/portrait from aspect ratio
  const aspect = cw / ch;
  const isBust = aspect > 0.62;
  const neckY = isBust ? 0.56 : 0.21;
  const eyeY = isBust ? 0.30 : 0.11;
  const mouthY = isBust ? 0.44 : 0.16;

  // Split into feathered head & body canvases
  const headSliceRatio = Math.min(0.75, neckY + 0.06);
  const headH = Math.max(16, Math.round(ch * headSliceRatio));
  const headCanvas = document.createElement('canvas');
  headCanvas.width = cw;
  headCanvas.height = headH;
  const hctx = headCanvas.getContext('2d')!;
  const hImg = hctx.createImageData(cw, headH);

  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = cw;
  bodyCanvas.height = ch;
  const bctx = bodyCanvas.getContext('2d')!;
  const bImg = bctx.createImageData(cw, ch);

  const fw = 0.01;
  for (let y = 0; y < ch; y += 1) {
    const ny = y / ch;
    for (let x = 0; x < cw; x += 1) {
      const i = (y * cw + x) * 4;
      const r = fullData.data[i];
      const g = fullData.data[i + 1];
      const b = fullData.data[i + 2];
      const a = fullData.data[i + 3];
      if (y < headH) {
        const th = Math.max(0, Math.min(1, (neckY + fw - ny) / (2 * fw)));
        hImg.data[i] = r;
        hImg.data[i + 1] = g;
        hImg.data[i + 2] = b;
        hImg.data[i + 3] = Math.round(a * th);
      }
      const nx = x / cw;
      const inNeck = Math.abs(nx - 0.5) < 0.15;
      const cutY = neckY - (inNeck ? 0.016 : 0);
      const tb = ny < cutY ? 0 : ny < cutY + fw ? (ny - cutY) / fw : 1;
      bImg.data[i] = r;
      bImg.data[i + 1] = g;
      bImg.data[i + 2] = b;
      bImg.data[i + 3] = Math.round(a * tb);
    }
  }
  hctx.putImageData(hImg, 0, 0);
  bctx.putImageData(bImg, 0, 0);

  return {
    fullUrl: fullCanvas.toDataURL('image/png'),
    headUrl: headCanvas.toDataURL('image/png'),
    bodyUrl: bodyCanvas.toDataURL('image/png'),
    aspect,
    leftEye: { x: 0.42, y: eyeY, rx: 0.044, ry: isBust ? 0.022 : 0.0085 },
    rightEye: { x: 0.58, y: eyeY, rx: 0.044, ry: isBust ? 0.022 : 0.0085 },
    mouth: { x: 0.5, y: mouthY, rx: 0.072 },
    neckPivot: { x: 0.5, y: neckY },
    headSliceRatio,
    eyelidColor: sampleBox(0.39, eyeY - 0.015, 0.45, eyeY - 0.005, '#9d6c52'),
    lipSkinColor: sampleBox(0.45, mouthY - 0.015, 0.55, mouthY - 0.005, '#b88b6d'),
    lipColor: sampleBox(0.46, mouthY - 0.003, 0.54, mouthY + 0.004, '#8c5342'),
    browColor: '#3f3028',
  };
}
