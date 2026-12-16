import type { CharacterSpriteRig, EmotionType, LightSide } from '../types/studio';
import type { FacePerformanceState } from './turkishLipSync';

interface FaceWarpArgs {
  ctx: CanvasRenderingContext2D;
  sourceImg: HTMLImageElement;
  rig: CharacterSpriteRig;
  /** Sprite drawing rectangle in current ctx local coordinates */
  leftX: number;
  topY: number;
  totalW: number;
  totalH: number;
  /** Fraction of totalH contained in sourceImg (headSliceRatio for split head, 1 for full image) */
  sliceRatio: number;
  perf: FacePerformanceState;
  emotion: EmotionType;
  keyLightSide: LightSide;
  uncanny: boolean;
}

/** Safe clamped drawImage helper preventing IndexSizeError on any browser */
function safeDraw(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (iw < 2 || ih < 2 || dw <= 0.1 || dh <= 0.1 || sw <= 0.1 || sh <= 0.1) return;
  let csx = sx;
  let csy = sy;
  let csw = sw;
  let csh = sh;
  if (csx < 0) {
    csw += csx;
    csx = 0;
  }
  if (csy < 0) {
    csh += csy;
    csy = 0;
  }
  if (csx + csw > iw) csw = iw - csx;
  if (csy + csh > ih) csh = ih - csy;
  if (csw < 0.5 || csh < 0.5) return;
  ctx.drawImage(img, csx, csy, csw, csh, dx, dy, dw, dh);
}

/**
 * Renders anatomical 2.5D facial performance directly by warping the character's
 * real painted head pixels (jaw/chin drop, independent upper & lower lip strips,
 * recessed 3D-shaded inner mouth cavity behind the real lips, cheek lift, nose
 * micro-flare, real-hair eyebrow warping, and textured eyelid blinks + gaze).
 */
export function renderWarpedFace(args: FaceWarpArgs) {
  const {
    ctx,
    sourceImg,
    rig,
    leftX,
    topY,
    totalW,
    totalH,
    sliceRatio,
    perf,
    emotion,
    keyLightSide,
    uncanny,
  } = args;

  const iw = sourceImg.naturalWidth;
  const ih = sourceImg.naturalHeight;
  if (iw < 16 || ih < 16) return;

  const imgLocalH = totalH * sliceRatio;
  const toSx = (lx: number) => ((lx - leftX) / totalW) * iw;
  const toSy = (ly: number) => ((ly - topY) / imgLocalH) * ih;
  const scaleSx = iw / totalW;
  const scaleSy = ih / imgLocalH;

  const { mouth } = perf;
  const lightSign = keyLightSide === 'left' ? -1 : keyLightSide === 'right' ? 1 : 0;

  // Feature anchors in local coordinates
  const mx = leftX + rig.mouth.x * totalW;
  const my = topY + rig.mouth.y * totalH;
  const mrx = rig.mouth.rx * totalW;
  const neckY = topY + rig.neckPivot.y * totalH;

  const eyeL = {
    x: leftX + rig.leftEye.x * totalW,
    y: topY + rig.leftEye.y * totalH,
    rx: rig.leftEye.rx * totalW,
    ry: rig.leftEye.ry * totalH,
  };
  const eyeR = {
    x: leftX + rig.rightEye.x * totalW,
    y: topY + rig.rightEye.y * totalH,
    rx: rig.rightEye.rx * totalW,
    ry: rig.rightEye.ry * totalH,
  };
  const eyeMidY = (eyeL.y + eyeR.y) * 0.5;
  const noseX = mx;
  const noseY = eyeMidY + (my - eyeMidY) * 0.68;

  // ── 1. SUBTLE JAW & CHIN PIXEL DISPLACEMENT (real painted chin moving down) ──
  const jawDropPx = mouth.jaw * mrx * 0.24; // restrained: ~0..4.5 local units (~8-10px in CU)
  const chinSpan = Math.max(mrx * 0.9, neckY - my - mrx * 0.08);
  const mouthActive =
    mouth.open > 0.012 ||
    mouth.jaw > 0.015 ||
    mouth.press > 0.04 ||
    Math.abs(mouth.width) > 0.03 ||
    mouth.round > 0.04 ||
    Math.abs(mouth.cornerPull) > 0.04;

  if (jawDropPx > 0.15) {
    // Strip-warp the real painted chin region downward with smooth falloff into cheeks & neck knot
    const chinCols = 14;
    const chinHalfW = mrx * 1.95;
    const colW = (chinHalfW * 2) / chinCols;
    const srcTop = my + mrx * 0.14;
    const srcH = chinSpan;

    ctx.save();
    // Elliptical soft clip around lower jaw & chin
    ctx.beginPath();
    ctx.ellipse(mx, srcTop + srcH * 0.44, chinHalfW, srcH * 0.62, 0, 0, Math.PI * 2);
    ctx.clip();

    for (let i = 0; i < chinCols; i += 1) {
      const u = ((i + 0.5) / chinCols) * 2 - 1; // -1..+1
      const bell = Math.cos(Math.min(1, Math.abs(u)) * Math.PI * 0.5);
      const drop = jawDropPx * bell * bell;
      const sx = toSx(mx - chinHalfW + i * colW);
      const dx = mx - chinHalfW + i * colW;
      // Slightly compress lower end into scarf knot so chin never detaches from neck
      const dstH = Math.max(2, srcH + drop * 0.35);
      safeDraw(
        ctx,
        sourceImg,
        sx - 0.35,
        toSy(srcTop),
        colW * scaleSx + 0.7,
        srcH * scaleSy,
        dx - 0.25,
        srcTop + drop * 0.72,
        colW + 0.5,
        dstH,
      );
    }
    ctx.restore();

    // Subtle shifting under-chin ambient occlusion shadow onto headscarf edge
    ctx.save();
    const aoY = neckY - mrx * 0.28 + jawDropPx * 0.45;
    const aoGrad = ctx.createRadialGradient(mx, aoY, 1, mx, aoY, mrx * 1.25);
    aoGrad.addColorStop(0, `rgba(18, 9, 6, ${Math.min(0.28, mouth.jaw * 0.24)})`);
    aoGrad.addColorStop(1, 'rgba(18, 9, 6, 0)');
    ctx.fillStyle = aoGrad;
    ctx.beginPath();
    ctx.ellipse(mx, aoY, mrx * 1.28, mrx * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ── 2. SUBTLE CHEEK MOUND LIFT & NASOLABIAL FOLD SHADING ──────────────────
  if (perf.cheekRaise > 0.04) {
    const liftPx = perf.cheekRaise * mrx * 0.14;
    [-1, 1].forEach((side) => {
      const cx = mx + side * mrx * 1.48;
      const cy = my - mrx * 0.52;
      const crx = mrx * 0.62;
      const cry = mrx * 0.48;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy - liftPx * 0.5, crx, cry, side * -0.18, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = 0.55;
      safeDraw(
        ctx,
        sourceImg,
        toSx(cx - crx),
        toSy(cy - cry),
        crx * 2 * scaleSx,
        cry * 2 * scaleSy,
        cx - crx,
        cy - cry - liftPx,
        crx * 2,
        cry * 2,
      );
      // Soft skin highlight catch on lifted cheekbone
      const hl = ctx.createRadialGradient(cx, cy - cry * 0.35, 1, cx, cy - cry * 0.35, crx * 0.85);
      hl.addColorStop(0, `rgba(255, 224, 198, ${perf.cheekRaise * 0.09})`);
      hl.addColorStop(1, 'rgba(255, 224, 198, 0)');
      ctx.fillStyle = hl;
      ctx.fillRect(cx - crx, cy - cry - liftPx, crx * 2, cry * 2);
      ctx.restore();

      // Whisper-soft deepening of nasolabial fold (smile line) beside nose & mouth
      ctx.save();
      ctx.strokeStyle = `rgba(62, 32, 20, ${perf.cheekRaise * 0.14})`;
      ctx.lineWidth = Math.max(0.9, mrx * 0.06);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(noseX + side * mrx * 0.56, noseY + mrx * 0.12);
      ctx.quadraticCurveTo(
        mx + side * mrx * 1.12,
        my - mrx * 0.24 - liftPx * 0.4,
        mx + side * mrx * 1.06,
        my + mrx * 0.22 - liftPx * 0.3,
      );
      ctx.stroke();
      ctx.restore();
    });
  }

  // ── 3. SUBTLE NOSE WING (ALAE) MICRO-FLARE ────────────────────────────────
  if (perf.noseWrinkle > 0.06) {
    const flare = perf.noseWrinkle * mrx * 0.055;
    [-1, 1].forEach((side) => {
      const nx = noseX + side * mrx * 0.34;
      const ny = noseY;
      const nr = mrx * 0.24;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(nx + side * flare * 0.5, ny - flare * 0.4, nr, nr * 0.8, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = 0.55;
      safeDraw(
        ctx,
        sourceImg,
        toSx(nx - nr),
        toSy(ny - nr * 0.8),
        nr * 2 * scaleSx,
        nr * 1.6 * scaleSy,
        nx - nr + side * flare,
        ny - nr * 0.8 - flare * 0.5,
        nr * 2,
        nr * 1.6,
      );
      ctx.restore();
    });
  }

  // ── 4. REAL ANATOMICAL MOUTH (WARPED PAINTED LIPS + RECESSED 3D CAVITY) ───
  if (mouthActive) {
    // Horizontal scale reacts to vowel spread (e, i) and lip rounding (o, ö, u, ü)
    const widthScale = Math.max(0.6, Math.min(1.18, 1 + mouth.width * 0.18 - mouth.funnel * 0.34));
    const widthK = widthScale - 1;
    const outerRx = mrx * 1.48;
    const cornerU = (mrx * 0.94) / outerRx;
    // Pinned-boundary monotonic cubic remap: f(0)=0, f(±1)=±1 so outer cheeks stay 100% locked
    // while interior mouth corners pinch inward (o/ö/u/ü) or spread outward (e/i) smoothly.
    const remapX = (u: number) => {
      const cu = Math.max(-1, Math.min(1, u));
      return cu * (1 + widthK * (1 - cu * cu));
    };
    const lipUtoX = (lipU: number) => mx + remapX(lipU * cornerU) * outerRx;
    const curCornerRx = Math.abs(remapX(cornerU)) * outerRx;

    // Independent upper & lower vertical lip displacement (restrained & realistic)
    const maxOpen = mrx * (emotion === 'shock' ? 0.56 : 0.36);
    const upLiftPx = mouth.upperLift * mrx * 0.12 + mouth.open * maxOpen * 0.26;
    const lowDropPx = mouth.lowerDrop * mrx * 0.15 + mouth.open * maxOpen * 0.74;
    const cornerY = my - mouth.cornerPull * mrx * 0.15 + jawDropPx * 0.12;
    const apertureH = Math.max(0, upLiftPx + lowDropPx - mouth.press * mrx * 0.14);

    // Exact curved inner lip contour profiles for lipU in [-1..+1]
    const upperInnerY = (lipU: number) => {
      const au = Math.min(1, Math.abs(lipU));
      const arch = Math.pow(Math.max(0, 1 - au * au), 0.78);
      const bow = 1 - 0.1 * Math.exp(-Math.pow(lipU * 4.2, 2));
      const base = my + (cornerY - my) * (au * au);
      return base - upLiftPx * arch * bow;
    };

    const lowerInnerY = (lipU: number) => {
      const au = Math.min(1, Math.abs(lipU));
      const curve = Math.pow(Math.max(0, 1 - au * au), 0.72);
      const base = my + (cornerY - my) * (au * au);
      return base + lowDropPx * curve;
    };

    // 4A. Recessed 3D-shaded inner mouth cavity (aligned 1:1 with remapped lip contour)
    if (apertureH > 0.35) {
      const steps = 20;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(lipUtoX(-1), cornerY);
      for (let i = 1; i <= steps; i += 1) {
        const lu = -1 + (i / steps) * 2;
        ctx.lineTo(lipUtoX(lu), upperInnerY(lu) - 0.35);
      }
      for (let i = steps - 1; i >= 0; i -= 1) {
        const lu = -1 + (i / steps) * 2;
        ctx.lineTo(lipUtoX(lu), lowerInnerY(lu) + 0.35);
      }
      ctx.closePath();
      ctx.clip();

      const cavTop = my - upLiftPx - 1.2;
      const cavBot = my + lowDropPx + 1.2;
      const cavH = Math.max(1, cavBot - cavTop);

      // Warm dark organic oral cavity gradient (cylindrical depth: darker inside & corners)
      const cavGrad = ctx.createRadialGradient(
        mx,
        my + cavH * 0.08,
        curCornerRx * 0.12,
        mx,
        my + cavH * 0.08,
        Math.max(2, curCornerRx * 1.12),
      );
      cavGrad.addColorStop(0, '#2B110F');
      cavGrad.addColorStop(0.58, '#1B0908');
      cavGrad.addColorStop(1, '#0F0404');
      ctx.fillStyle = cavGrad;
      ctx.fillRect(mx - curCornerRx - 2, cavTop - 2, curCornerRx * 2 + 4, cavH + 4);

      // Soft recessed tongue (muted dusty rose, subtle on l/n/t/d/a)
      const tongueVis = Math.max(mouth.tongueHint * 0.72, mouth.open > 0.38 ? 0.34 : 0);
      if (tongueVis > 0.1 && apertureH > 1.7) {
        const ty = my + lowDropPx * (0.52 - mouth.tongueHint * 0.28);
        const tGrad = ctx.createRadialGradient(mx, ty, 0.8, mx, ty + 2, Math.max(2, curCornerRx * 0.6));
        tGrad.addColorStop(0, `rgba(128, 66, 62, ${Math.min(0.82, tongueVis)})`);
        tGrad.addColorStop(0.7, `rgba(74, 32, 30, ${Math.min(0.75, tongueVis)})`);
        tGrad.addColorStop(1, 'rgba(30, 10, 10, 0)');
        ctx.fillStyle = tGrad;
        ctx.beginPath();
        ctx.ellipse(mx, ty + 1.2, curCornerRx * 0.56, Math.max(1.2, lowDropPx * 0.5), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Natural warm-ivory upper teeth row (shaded cylindrically + upper lip cast AO shadow)
      if (mouth.teethShow > 0.08 && apertureH > 1.0) {
        const teethW = curCornerRx * 1.22;
        const teethH = Math.max(1.2, mrx * 0.18 * (0.55 + mouth.teethShow * 0.45));
        const teethTop = my - upLiftPx * 0.58 - mrx * 0.05;
        const teethGrad = ctx.createLinearGradient(mx - teethW * 0.5, teethTop, mx + teethW * 0.5, teethTop);
        teethGrad.addColorStop(0, '#7A6858');
        teethGrad.addColorStop(0.22, '#B8A692');
        teethGrad.addColorStop(0.5, '#CBBAA6');
        teethGrad.addColorStop(0.78, '#B4A28E');
        teethGrad.addColorStop(1, '#756455');

        ctx.fillStyle = teethGrad;
        ctx.globalAlpha = Math.min(0.92, mouth.teethShow * 1.05);
        ctx.beginPath();
        ctx.roundRect(mx - teethW * 0.5, teethTop, teethW, teethH, [1, 1, 2.2, 2.2]);
        ctx.fill();

        // Whisper-subtle vertical tooth edge dividers
        ctx.strokeStyle = 'rgba(72, 56, 46, 0.24)';
        ctx.lineWidth = 0.55;
        for (let k = -2; k <= 2; k += 1) {
          const tx = mx + k * (teethW * 0.16);
          ctx.beginPath();
          ctx.moveTo(tx, teethTop + teethH * 0.2);
          ctx.lineTo(tx, teethTop + teethH);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Ambient occlusion shadow cast by the overhanging upper lip onto teeth & cavity
      const aoTop = ctx.createLinearGradient(0, cavTop, 0, cavTop + Math.max(2.2, cavH * 0.52));
      aoTop.addColorStop(0, 'rgba(8, 2, 2, 0.78)');
      aoTop.addColorStop(0.45, 'rgba(12, 4, 4, 0.28)');
      aoTop.addColorStop(1, 'rgba(12, 4, 4, 0)');
      ctx.fillStyle = aoTop;
      ctx.fillRect(mx - curCornerRx - 2, cavTop - 1, curCornerRx * 2 + 4, cavH * 0.65);

      ctx.restore();
    }

    // 4B. Real painted upper & lower lip strip-mesh warp (24 pinned-boundary vertical strips)
    const strips = 24;
    const upperBandH = mrx * 0.42;
    const lowerBandH = mrx * 0.52;
    const seamInset = apertureH > 0.8 ? 0.18 : 0;

    for (let i = 0; i < strips; i += 1) {
      const u0 = -1 + (i / strips) * 2;
      const u1 = -1 + ((i + 1) / strips) * 2;
      const um = (u0 + u1) * 0.5;
      const au = Math.abs(um);

      // 100% opaque across full mouth + inner cheek ring (zero ghosting of original wide corners),
      // feathering smoothly only across the outermost untouched cheek ring [0.76..1.0].
      const alpha = au <= 0.76 ? 1 : Math.max(0, 1 - (au - 0.76) / 0.24);
      const edgeFade = Math.cos(Math.min(1, au) * Math.PI * 0.5);

      const sLeft = mx + u0 * outerRx;
      const sW = (u1 - u0) * outerRx;
      const dLeft = mx + remapX(u0) * outerRx;
      const dRight = mx + remapX(u1) * outerRx;
      const dW = Math.max(0.2, dRight - dLeft);

      let targetUpperSeam: number;
      let targetLowerSeam: number;
      if (au <= cornerU) {
        const lipU = um / cornerU;
        const lipBlend = Math.cos(Math.min(1, Math.abs(lipU)) * Math.PI * 0.5);
        const pressShift = mouth.press * mrx * 0.045 * lipBlend;
        targetUpperSeam = upperInnerY(lipU) + pressShift;
        targetLowerSeam = lowerInnerY(lipU) - pressShift;
      } else {
        // Continuous zero-gap stitch from mouth cornerY out to untouched cheek my
        const outT = (au - cornerU) / Math.max(0.001, 1 - cornerU);
        const smoothOut = 1 - outT * outT * (3 - 2 * outT);
        const stitchY = my + (cornerY - my) * smoothOut;
        targetUpperSeam = stitchY;
        targetLowerSeam = stitchY;
      }

      ctx.save();
      ctx.globalAlpha = alpha;

      // Upper lip + philtrum strip (top anchor fixed under nose, bottom tracks targetUpperSeam)
      const upAnchorTop = my - upperBandH;
      const upSrcH = Math.max(1, upperBandH - seamInset);
      const upDstH = Math.max(1.2, targetUpperSeam - upAnchorTop);
      safeDraw(
        ctx,
        sourceImg,
        toSx(sLeft) - 0.3,
        toSy(upAnchorTop),
        sW * scaleSx + 0.6,
        upSrcH * scaleSy,
        dLeft - 0.22,
        upAnchorTop,
        dW + 0.44,
        upDstH,
      );

      // Lower lip + chin-fold strip (top tracks targetLowerSeam, bottom anchored to dropped chin)
      const lowAnchorBot = my + lowerBandH + jawDropPx * 0.58 * edgeFade;
      const lowSrcTop = my + seamInset;
      const lowSrcH = Math.max(1, lowerBandH - seamInset);
      const lowDstH = Math.max(1.4, lowAnchorBot - targetLowerSeam);
      safeDraw(
        ctx,
        sourceImg,
        toSx(sLeft) - 0.3,
        toSy(lowSrcTop),
        sW * scaleSx + 0.6,
        lowSrcH * scaleSy,
        dLeft - 0.22,
        targetLowerSeam,
        dW + 0.44,
        lowDstH,
      );
      ctx.restore();
    }

    // 4C. Subtle anatomical lip-seam shadow, corner dimples & volumetric lip sheen
    ctx.save();
    [-1, 1].forEach((side) => {
      const cx = mx + side * curCornerRx;
      const cg = ctx.createRadialGradient(cx, cornerY, 0.3, cx, cornerY, mrx * 0.22);
      cg.addColorStop(0, `rgba(28, 12, 9, ${0.3 + mouth.open * 0.26 + mouth.press * 0.22})`);
      cg.addColorStop(1, 'rgba(28, 12, 9, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cornerY, mrx * 0.22, 0, Math.PI * 2);
      ctx.fill();
    });

    const strokeLipContour = (yFn: (lu: number) => number, segs = 16) => {
      ctx.beginPath();
      for (let i = 0; i <= segs; i += 1) {
        const lu = -0.96 + (i / segs) * 1.92;
        const px = lipUtoX(lu);
        const py = yFn(lu);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };

    if (mouth.press > 0.25 || apertureH <= 0.35) {
      // Pressed bilabial crease line when b/p/m or resting closure meets lips
      ctx.strokeStyle = `rgba(42, 18, 14, ${0.24 + mouth.press * 0.36})`;
      ctx.lineWidth = Math.max(0.75, mrx * 0.046);
      ctx.lineCap = 'round';
      strokeLipContour((lu) => my + (cornerY - my) * (lu * lu));
    } else {
      // Soft thin inner-lip occlusion border hugging the exact warped Cupid's bow contour
      ctx.strokeStyle = 'rgba(32, 12, 10, 0.42)';
      ctx.lineWidth = Math.max(0.7, mrx * 0.038);
      ctx.lineCap = 'round';
      strokeLipContour(upperInnerY);
      strokeLipContour(lowerInnerY);

      // Delicate wet specular highlight along the rolled lower lip edge
      const sheenX = mx + lightSign * curCornerRx * 0.16;
      const sheenY = my + lowDropPx + mrx * 0.08;
      const sg = ctx.createRadialGradient(sheenX, sheenY, 0.3, sheenX, sheenY, Math.max(2, curCornerRx * 0.44));
      sg.addColorStop(0, 'rgba(255, 226, 208, 0.18)');
      sg.addColorStop(1, 'rgba(255, 226, 208, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(sheenX, sheenY, curCornerRx * 0.44, mrx * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle lip-rounding vertical side-shadow when saying o, ö, u, ü
    if (mouth.funnel > 0.32) {
      const fa = (mouth.funnel - 0.32) * 0.24;
      [-1, 1].forEach((side) => {
        const px = mx + side * curCornerRx * 1.04;
        const pg = ctx.createRadialGradient(px, my, 0.5, px, my, mrx * 0.34);
        pg.addColorStop(0, `rgba(48, 24, 16, ${fa})`);
        pg.addColorStop(1, 'rgba(48, 24, 16, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(px, my, mrx * 0.22, mrx * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  // ── 5. REAL PIXEL-WARPED EYEBROWS (independent inner/outer meaning) ───────
  const browMoved =
    Math.abs(perf.browInner) > 0.04 ||
    Math.abs(perf.browOuter) > 0.04 ||
    Math.abs(perf.browAsym) > 0.04;
  if (browMoved) {
    const brows = [
      { eye: eyeL, side: -1 as const },
      { eye: eyeR, side: 1 as const },
    ];
    brows.forEach(({ eye, side }) => {
      const asym = side === 1 ? perf.browAsym * 0.35 : -perf.browAsym * 0.2;
      const innerShift = -(perf.browInner + asym) * eye.ry * 0.38;
      const outerShift = -(perf.browOuter + asym * 0.7) * eye.ry * 0.3;
      const bw = eye.rx * 2.55;
      const bx0 = eye.x - bw * 0.5;
      // Pinned two-band vertical warp so shifting a brow never exposes an unshifted ghost underneath
      const bandTop = eye.y - eye.ry * 3.15;
      const browMid = eye.y - eye.ry * 2.05;
      const bandBot = eye.y - eye.ry * 1.12;
      const topH = browMid - bandTop;
      const botH = bandBot - browMid;
      const cols = 10;
      const cw = bw / cols;

      for (let i = 0; i < cols; i += 1) {
        const frac = (i + 0.5) / cols; // 0 left .. 1 right
        const edgeDist = Math.min(frac, 1 - frac);
        const horizFade = edgeDist < 0.16 ? edgeDist / 0.16 : 1;
        const innerWeight = side === -1 ? frac : 1 - frac;
        const rawShift = outerShift + (innerShift - outerShift) * innerWeight;
        const shiftY = Math.max(-topH * 0.45, Math.min(botH * 0.42, rawShift * horizFade));
        const dx = bx0 + i * cw;

        ctx.save();
        ctx.globalAlpha = horizFade;
        // Forehead band above brow midpoint
        safeDraw(
          ctx,
          sourceImg,
          toSx(dx) - 0.3,
          toSy(bandTop),
          cw * scaleSx + 0.6,
          topH * scaleSy,
          dx - 0.2,
          bandTop,
          cw + 0.4,
          Math.max(1, topH + shiftY),
        );
        // Upper-lid skin band below brow midpoint
        safeDraw(
          ctx,
          sourceImg,
          toSx(dx) - 0.3,
          toSy(browMid),
          cw * scaleSx + 0.6,
          botH * scaleSy,
          dx - 0.2,
          browMid + shiftY,
          cw + 0.4,
          Math.max(1, botH - shiftY),
        );
        ctx.restore();
      }
    });

    // Subtle glabella frown shadow between brows on anger / sad / anxious
    if (perf.browInner < -0.2 || emotion === 'anxious') {
      const ga = emotion === 'anger' ? 0.22 : 0.1;
      const gx = (eyeL.x + eyeR.x) * 0.5;
      const gy = eyeMidY - eyeL.ry * 1.9;
      const gg = ctx.createRadialGradient(gx, gy, 0.5, gx, gy, eyeL.rx * 0.65);
      gg.addColorStop(0, `rgba(52, 26, 16, ${ga})`);
      gg.addColorStop(1, 'rgba(52, 26, 16, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.ellipse(gx, gy, eyeL.rx * 0.55, eyeL.ry * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ── 6. LIVING EYES (real sampled eyelid skin blink + gaze saccades + squint) ─
  const eyes = [
    { eye: eyeL, side: -1 as const },
    { eye: eyeR, side: 1 as const },
  ];

  eyes.forEach(({ eye, side }) => {
    const erx = eye.rx * 1.12;
    const ery = eye.ry * 1.24;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(eye.x, eye.y, erx, ery, 0, 0, Math.PI * 2);
    ctx.clip();

    // 6A. Subtle alive iris pixel shift with warm-ivory shaded sclera behind
    const shiftX = perf.gazeX * eye.rx * 0.19;
    const shiftY = perf.gazeY * eye.ry * 0.16;
    if (Math.abs(shiftX) > 0.12 || Math.abs(shiftY) > 0.12) {
      // Soft realistic shaded sclera backdrop (not stark flat white)
      const scGrad = ctx.createRadialGradient(eye.x, eye.y, eye.ry * 0.2, eye.x, eye.y, erx);
      scGrad.addColorStop(0, '#DDD2C4');
      scGrad.addColorStop(0.75, '#BFB0A0');
      scGrad.addColorStop(1, '#8C7B6C');
      ctx.fillStyle = scGrad;
      ctx.fillRect(eye.x - erx, eye.y - ery, erx * 2, ery * 2);

      // Draw her real painted eye slightly shifted
      safeDraw(
        ctx,
        sourceImg,
        toSx(eye.x - erx),
        toSy(eye.y - ery),
        erx * 2 * scaleSx,
        ery * 2 * scaleSy,
        eye.x - erx + shiftX,
        eye.y - ery + shiftY,
        erx * 2,
        ery * 2,
      );
    }

    // Subtle specular corneal glint responding to key light
    if (uncanny || emotion === 'uncanny') {
      ctx.fillStyle = 'rgba(10, 16, 15, 0.26)';
      ctx.beginPath();
      ctx.arc(eye.x + shiftX, eye.y + shiftY, eye.rx * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(220, 248, 238, 0.58)';
      ctx.beginPath();
      ctx.arc(eye.x + shiftX, eye.y + shiftY, eye.rx * 0.075, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 248, 234, 0.42)';
      ctx.beginPath();
      ctx.arc(
        eye.x + shiftX + (lightSign < 0 ? -eye.rx * 0.18 : eye.rx * 0.18),
        eye.y + shiftY - eye.ry * 0.28,
        Math.max(0.55, eye.rx * 0.085),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    // 6B. Upper eyelid closure using her ACTUAL painted eyelid skin sampled just above the eye!
    const emoDroop =
      emotion === 'anger'
        ? 0.28
        : emotion === 'suspicious'
          ? side === 1 ? 0.32 : 0.18
          : emotion === 'sad'
            ? 0.16
            : 0;
    const upperClose = Math.max(emoDroop, perf.blink);
    if (upperClose > 0.01) {
      const tilt = emotion === 'anger' ? side * -0.14 : emotion === 'sad' ? side * 0.1 : 0;
      const lidSrcTop = eye.y - ery * 1.56;
      const lidSrcH = ery * 0.54;
      const coverBottom = eye.y - ery * 1.02 + upperClose * ery * 1.92;

      ctx.save();
      ctx.translate(eye.x, eye.y);
      ctx.rotate(tilt);
      ctx.translate(-eye.x, -eye.y);

      safeDraw(
        ctx,
        sourceImg,
        toSx(eye.x - erx * 1.3),
        toSy(lidSrcTop),
        erx * 2.6 * scaleSx,
        lidSrcH * scaleSy,
        eye.x - erx * 1.3,
        eye.y - ery * 1.6,
        erx * 2.6,
        Math.max(1, coverBottom - (eye.y - ery * 1.6)),
      );

      // Soft warm shading gradient across the stretched eyelid fold
      const shade = ctx.createLinearGradient(0, eye.y - ery, 0, coverBottom);
      shade.addColorStop(0, 'rgba(38, 18, 12, 0.18)');
      shade.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(1, 'rgba(26, 12, 8, 0.42)');
      ctx.fillStyle = shade;
      ctx.fillRect(eye.x - erx * 1.3, eye.y - ery * 1.2, erx * 2.6, coverBottom - (eye.y - ery * 1.2));

      // Delicate curved lash line right along the eyelid rim
      ctx.strokeStyle = 'rgba(24, 13, 10, 0.72)';
      ctx.lineWidth = Math.max(0.85, ery * 0.14);
      ctx.beginPath();
      ctx.moveTo(eye.x - erx * 1.05, coverBottom);
      ctx.quadraticCurveTo(
        eye.x,
        coverBottom + ery * (0.14 + perf.blink * 0.18),
        eye.x + erx * 1.05,
        coverBottom,
      );
      ctx.stroke();
      ctx.restore();
    }

    // 6C. Lower eyelid gentle Duchenne rise (squint + natural blink)
    const lowerRise = Math.max(perf.squint * 0.45, perf.blink * 0.32);
    if (lowerRise > 0.02) {
      const lowSrcTop = eye.y + ery * 0.96;
      const lowSrcH = ery * 0.85;
      const riseTop = eye.y + ery * 1.04 - lowerRise * ery * 0.95;
      safeDraw(
        ctx,
        sourceImg,
        toSx(eye.x - erx * 1.25),
        toSy(lowSrcTop),
        erx * 2.5 * scaleSx,
        lowSrcH * scaleSy,
        eye.x - erx * 1.25,
        riseTop,
        erx * 2.5,
        Math.max(1, eye.y + ery * 1.6 - riseTop),
      );
    }

    ctx.restore();
  });
}
