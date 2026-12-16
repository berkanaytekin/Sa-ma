import type { CharacterSpriteRig, EmotionType, LightSide, MotionType } from '../types/studio';
import { renderWarpedFace } from './faceWarp';
import type { FacePerformanceState } from './turkishLipSync';

export const ARTICULATED_MOTIONS = new Set<MotionType>([
  'walk',
  'run',
  'step_jump',
  'arms_open',
  'open_door',
  'gesture_point',
  'hand_reach',
]);

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return -(Math.cos(Math.PI * x) - 1) * 0.5;
}

/**
 * Exact 2-bone analytical IK solver in Canvas coordinates (+X right, +Y down).
 * Angle 0 points straight down (+Y); positive angle rotates toward viewer-left (-X).
 */
function solveArmIK(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  bendSign: 1 | -1,
): { shoulder: number; elbowRel: number } {
  const dx = tx - sx;
  const dy = ty - sy;
  const rawDist = Math.hypot(dx, dy);
  const maxD = (l1 + l2) * 0.992;
  const minD = Math.abs(l1 - l2) + 2;
  const d = Math.max(minD, Math.min(maxD, rawDist));
  const base = Math.atan2(-dx, dy);
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const alpha = Math.acos(cosA);
  const cosB = Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)));
  const beta = Math.acos(cosB);
  const shoulder = base - bendSign * alpha;
  const elbowRel = bendSign * (Math.PI - beta);
  return { shoulder, elbowRel };
}

export interface DoorAnimationState {
  /** 0 = closed, 1 = wide open (64 deg inward) */
  openProgress: number;
  /** 0 = horizontal, 1 = lever fully depressed downward */
  leverPress: number;
  /** World canvas coordinates of the brass lever handle grip */
  handleX: number;
  handleY: number;
  /** Hinge vertical X on canvas */
  hingeX: number;
  /** Closed door leaf width & height on canvas */
  doorW: number;
  doorH: number;
  /** Door frame bottom Y (equals floorY) */
  floorY: number;
  /** Weight 0..1 of character's hand actively grasping the lever */
  gripWeight: number;
  /** Slight forward step of character in pixels toward doorway */
  stepX: number;
}

/** Computes shared deterministic door & lever handle state so door + character IK stay 100% locked. */
export function computeDoorState(
  w: number,
  h: number,
  localTime: number,
  floorY: number,
  charHeightPx: number,
  puppetBaseX: number,
): DoorAnimationState {
  const doorH = charHeightPx * 1.12;
  const doorW = charHeightPx * 0.44;
  // Place closed lever edge comfortably within Emine's ergonomic right-arm reach
  const closedLatchX = Math.min(w * 0.72, puppetBaseX + charHeightPx * 0.255);
  const hingeX = closedLatchX + doorW;

  // Timeline (4.2s shot):
  // 0.00–0.45: notice door, prepare step
  // 0.45–1.30: step slightly closer + extend right arm onto brass lever
  // 1.30–1.80: press lever down (triggers click at ~1.55s)
  // 1.80–3.25: push/swing door open inward while hand follows lever then releases
  // 3.25–4.20: hold open doorway & return arm naturally
  const reachIn = smoothstep(0.42, 1.28, localTime);
  const releaseOut = 1 - smoothstep(2.65, 3.25, localTime);
  const gripWeight = reachIn * releaseOut;

  const leverDown = smoothstep(1.28, 1.72, localTime);
  const leverUp = 1 - smoothstep(2.35, 2.75, localTime);
  const leverPress = leverDown * leverUp;

  const openProgress = easeInOutSine(clamp01((localTime - 1.75) / 1.48));
  const openAngle = openProgress * 1.12; // 0 -> ~64 deg

  const handleInset = doorW * 0.14;
  const handleDistFromHinge = (doorW - handleInset) * Math.cos(openAngle);
  const handleX = hingeX - handleDistFromHinge;
  const baseHandleY = floorY - charHeightPx * 0.59;
  const handleY = baseHandleY + leverPress * 7.5 - Math.sin(openAngle) * doorH * 0.008;

  const stepIn = smoothstep(0.35, 1.2, localTime) * (charHeightPx * 0.065);
  const stepPush = smoothstep(1.75, 2.9, localTime) * (charHeightPx * 0.055);
  const stepX = stepIn + stepPush;

  return {
    openProgress,
    leverPress,
    handleX,
    handleY,
    hingeX,
    doorW,
    doorH,
    floorY,
    gripWeight,
    stepX,
  };
}

/** Draws a crisp minimalist 2.5D wooden test door with 1-point perspective swing and brass lever handle. */
export function renderStudioTestDoor(ctx: CanvasRenderingContext2D, d: DoorAnimationState) {
  const { hingeX, doorW, doorH, floorY, openProgress, leverPress } = d;
  const leftX = hingeX - doorW;
  const topY = floorY - doorH;
  const frameT = Math.max(8, doorW * 0.075);
  const openAngle = openProgress * 1.12;
  const cosA = Math.cos(openAngle);
  const sinA = Math.sin(openAngle);
  const leafW = doorW * cosA;
  const perspY = sinA * doorH * 0.048;

  ctx.save();

  // 1. Subtle contact shadow along door threshold
  const shGrad = ctx.createLinearGradient(leftX - 18, floorY, hingeX + 18, floorY);
  shGrad.addColorStop(0, 'rgba(24, 24, 27, 0)');
  shGrad.addColorStop(0.2, 'rgba(24, 24, 27, 0.12)');
  shGrad.addColorStop(0.8, 'rgba(24, 24, 27, 0.12)');
  shGrad.addColorStop(1, 'rgba(24, 24, 27, 0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(leftX + doorW * 0.5, floorY + 2, doorW * 0.62, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Revealed soft interior doorway space behind swinging door leaf
  const innerGrad = ctx.createLinearGradient(leftX, topY, hingeX, floorY);
  innerGrad.addColorStop(0, '#E4E7EC');
  innerGrad.addColorStop(0.65, '#ECEFF3');
  innerGrad.addColorStop(1, '#D4D9E2');
  ctx.fillStyle = innerGrad;
  ctx.fillRect(leftX, topY, doorW, doorH);

  // Subtle floor depth line inside the doorway when opened
  if (openProgress > 0.04) {
    ctx.strokeStyle = `rgba(82, 82, 91, ${0.14 * openProgress})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(leftX, floorY - 12);
    ctx.lineTo(hingeX, floorY - 12);
    ctx.stroke();

    // Soft cast shadow from the swinging door onto the white studio floor inside
    ctx.fillStyle = `rgba(39, 39, 42, ${0.14 * openProgress})`;
    ctx.beginPath();
    ctx.moveTo(hingeX, floorY);
    ctx.lineTo(hingeX - leafW, floorY - perspY);
    ctx.lineTo(hingeX - leafW - 14 * sinA, floorY + 1);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Outer wooden door casing/frame (left, top, right)
  ctx.fillStyle = '#3E2E22';
  ctx.fillRect(leftX - frameT, topY - frameT, doorW + frameT * 2, frameT);
  ctx.fillRect(leftX - frameT, topY, frameT, doorH);
  ctx.fillRect(hingeX, topY, frameT, doorH);
  // Subtle inner jamb highlight
  ctx.fillStyle = '#564131';
  ctx.fillRect(leftX - 2, topY, 2, doorH);
  ctx.fillRect(hingeX, topY, 2, doorH);

  // 4. Swinging 2.5D wooden door leaf (trapezoid foreshortening inward toward right hinge)
  const lx = hingeX - leafW;
  const ltY = topY + perspY;
  const lbY = floorY - perspY;
  const leafGrad = ctx.createLinearGradient(lx, topY, hingeX, topY);
  const darkShift = Math.round(sinA * 18);
  leafGrad.addColorStop(0, `rgb(${118 - darkShift}, ${88 - darkShift}, ${64 - darkShift})`);
  leafGrad.addColorStop(0.55, `rgb(${102 - darkShift}, ${75 - darkShift}, ${54 - darkShift})`);
  leafGrad.addColorStop(1, `rgb(${84 - darkShift}, ${61 - darkShift}, ${44 - darkShift})`);

  ctx.fillStyle = leafGrad;
  ctx.beginPath();
  ctx.moveTo(lx, ltY);
  ctx.lineTo(hingeX, topY);
  ctx.lineTo(hingeX, floorY);
  ctx.lineTo(lx, lbY);
  ctx.closePath();
  ctx.fill();

  // Visible latch-side wooden door edge thickness as it rotates open
  if (sinA > 0.06) {
    const edgeW = Math.max(2, 10 * sinA);
    ctx.fillStyle = '#4A3628';
    ctx.beginPath();
    ctx.moveTo(lx - edgeW, ltY + 1);
    ctx.lineTo(lx, ltY);
    ctx.lineTo(lx, lbY);
    ctx.lineTo(lx - edgeW, lbY - 1);
    ctx.closePath();
    ctx.fill();
  }

  // Two recessed classic wooden door panels
  const drawPanel = (yFrac0: number, yFrac1: number) => {
    const padX = 0.16;
    const x0 = hingeX - leafW * (1 - padX);
    const x1 = hingeX - leafW * padX;
    const lerpY = (uFrac: number, yF: number) => {
      const top = topY + perspY * uFrac;
      const bot = floorY - perspY * uFrac;
      return top + (bot - top) * yF;
    };
    ctx.fillStyle = 'rgba(42, 29, 20, 0.24)';
    ctx.beginPath();
    ctx.moveTo(x0, lerpY(1 - padX, yFrac0));
    ctx.lineTo(x1, lerpY(padX, yFrac0));
    ctx.lineTo(x1, lerpY(padX, yFrac1));
    ctx.lineTo(x0, lerpY(1 - padX, yFrac1));
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(156, 122, 92, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  };
  if (cosA > 0.16) {
    drawPanel(0.08, 0.44);
    drawPanel(0.54, 0.90);
  }

  // Brass hinges on right edge
  ctx.fillStyle = '#9C7E49';
  [0.18, 0.5, 0.82].forEach((yf) => {
    ctx.fillRect(hingeX - 2, topY + doorH * yf - 6, 4.5, 12);
  });

  // 5. Metallic brass backplate & rotating lever handle
  const hx = d.handleX;
  const hy = d.floorY - (d.doorH / 1.12) * 0.59;
  const plateW = Math.max(4, 11 * Math.max(0.4, cosA));
  ctx.fillStyle = '#B89552';
  ctx.beginPath();
  ctx.roundRect(hx - plateW * 0.5, hy - 14, plateW, 32, 3);
  ctx.fill();
  ctx.strokeStyle = '#6E5629';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Lever shaft rotates down cleanly when depressed
  const leverAngle = leverPress * 0.46; // ~26 deg downward
  const leverLen = Math.max(12, doorW * 0.15 * Math.max(0.45, cosA));
  ctx.save();
  ctx.translate(hx, hy - 1);
  ctx.rotate(leverAngle);
  ctx.fillStyle = '#D4B06A';
  ctx.beginPath();
  ctx.roundRect(-2, -3.5, leverLen + 4, 7, 3.2);
  ctx.fill();
  ctx.strokeStyle = '#755B2B';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // Soft specular glint on brass lever
  ctx.fillStyle = 'rgba(255, 246, 218, 0.55)';
  ctx.fillRect(2, -2, leverLen - 2, 1.8);
  ctx.restore();

  // Keyhole dot below lever
  ctx.fillStyle = '#2B2016';
  ctx.beginPath();
  ctx.arc(hx, hy + 10, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export interface ArticulatedDrawArgs {
  ctx: CanvasRenderingContext2D;
  rig: CharacterSpriteRig;
  getSprite: (url?: string) => HTMLImageElement | null;
  /** Puppet horizontal center on canvas */
  x: number;
  /** Exact floor contact Y on canvas (shoes rest here when jumpLift = 0) */
  floorY: number;
  /** Target total standing height on canvas (corresponding to refH pixels) */
  charHeightPx: number;
  motionType: MotionType;
  localTime: number;
  duration: number;
  perf: FacePerformanceState | null;
  emotion: EmotionType;
  keyLightSide: LightSide;
  uncanny: boolean;
  isWhiteStudio: boolean;
  /** Optional world-space door handle target for open_door 2-bone IK */
  doorState?: DoorAnimationState | null;
}

/**
 * Renders Emine's articulated multi-part 2.5D sprite rig (legs split into thigh+shin,
 * arms split into upper+forearm with hand, torso, and pixel-warped expressive head).
 * Returns false if any limb image is still loading so caller can fall back to the intact sprite.
 */
export function renderArticulatedSpritePuppet(args: ArticulatedDrawArgs): boolean {
  const {
    ctx,
    rig,
    getSprite,
    x,
    floorY,
    charHeightPx,
    motionType,
    localTime,
    perf,
    emotion,
    keyLightSide,
    uncanny,
    doorState,
  } = args;

  const limbs = rig.limbs;
  if (!limbs) return false;

  const headImg = getSprite(rig.headUrl);
  const torsoImg = getSprite(limbs.torsoUrl);
  const uArmL = getSprite(limbs.upperArmLUrl);
  const uArmR = getSprite(limbs.upperArmRUrl);
  const lArmL = getSprite(limbs.lowerArmLUrl);
  const lArmR = getSprite(limbs.lowerArmRUrl);
  const thighL = getSprite(limbs.thighLUrl);
  const thighR = getSprite(limbs.thighRUrl);
  const shinL = getSprite(limbs.shinLUrl);
  const shinR = getSprite(limbs.shinRUrl);

  const all = [headImg, torsoImg, uArmL, uArmR, lArmL, lArmR, thighL, thighR, shinL, shinR];
  if (all.some((img) => !img || !img.complete || img.naturalWidth === 0)) {
    return false;
  }

  // Scale factor from reference pixel space (394 x 1117) directly to canvas pixels
  const u = charHeightPx / limbs.refH;
  const cx = limbs.refW * 0.5; // 197
  const soleY = limbs.soleY; // 1110

  // ── Procedural Pose Parameters (in reference pixel units & radians) ─────────
  let pelvisX = 0;
  let pelvisY = 0; // negative = higher (jump), positive = lower (crouch)
  let torsoLean = 0; // positive = lean viewer-right? Wait: canvas rotate(+a) rotates -Y (up) toward +X (right)!
  let torsoScaleY = 1;
  let torsoScaleX = 1;
  let headTiltExtra = 0;
  let jumpAirHeight = 0; // pixels lifted above ground (for shadow shrink)

  // Joint angles: 0 = straight down (+Y), + = viewer-left (-X), - = viewer-right (+X)
  let hipL = 0.02;
  let kneeL = 0;
  let hipR = -0.02;
  let kneeR = 0;
  let shL = 0.14; // gently relaxed away from vest hips
  let elL = -0.18;
  let shR = -0.14;
  let elR = 0.18;
  let rightFront = true;
  let facingSign = 1; // +1 facing front/right, -1 mirrored

  const breath = uncanny ? 0 : Math.sin(localTime * 1.9);
  torsoScaleY = 1 + breath * 0.009;
  torsoScaleX = 1 - breath * 0.005;

  if (motionType === 'walk' || motionType === 'run') {
    const isRun = motionType === 'run';
    const freq = isRun ? 9.2 : 5.4;
    const phase = localTime * freq;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const amp = isRun ? 0.56 : 0.34;

    // Gentle ease-in on first 0.25s so walking starts smoothly instead of snapping
    const blend = smoothstep(0.0, 0.25, localTime);
    const a = amp * blend;

    // Opposite leg pendulum swing (viewer-right is forward, so negative angle = forward)
    hipL = s * a;
    hipR = -s * a;
    // Knee bends cleanly during the forward passing swing (when hip angle is decreasing toward -X)
    kneeL = Math.max(0, -c) * (isRun ? 0.62 : 0.34) * blend + 0.04 * blend;
    kneeR = Math.max(0, c) * (isRun ? 0.62 : 0.34) * blend + 0.04 * blend;

    // Inverted-pendulum stride bounce (highest at passing mid-stance |c|=1, lowest at wide stride |s|=1)
    pelvisY = -Math.abs(c) * (isRun ? 24 : 11) * blend + (isRun ? 10 : 7) * blend;
    jumpAirHeight = Math.abs(c) * (isRun ? 12 : 4) * blend;
    pelvisX = s * 3.5 * blend;

    // Slight forward lean & gentle natural hip/shoulder counter-sway
    torsoLean = ((isRun ? 0.12 : 0.055) + c * 0.028) * blend;
    headTiltExtra = -c * 0.025 * blend;

    // Opposite arm swing!
    const armAmp = isRun ? 0.72 : 0.38;
    shL = 0.14 - s * armAmp * blend;
    shR = -0.14 + s * armAmp * blend;
    elL = -(0.22 + Math.max(0, s) * 0.26) * blend - 0.08;
    elR = -(0.22 + Math.max(0, -s) * 0.26) * blend - 0.08;

    rightFront = hipR < hipL;
  } else if (motionType === 'step_jump') {
    // Classic 12-principles joyful test jump (2.6s):
    // 0.00–0.45: crouch anticipation
    // 0.45–0.70: explosive push-off upward
    // 0.70–1.50: parabolic airborne arc (apex at 1.10s)
    // 1.50–1.85: cushioned squash landing
    // 1.85–2.60: smooth spring settle back to standing
    const crouchIn = smoothstep(0.06, 0.44, localTime) * (1 - smoothstep(0.44, 0.68, localTime));
    const airT = clamp01((localTime - 0.62) / 0.94);
    const inAir = localTime > 0.62 && localTime < 1.56 ? Math.sin(airT * Math.PI) : 0;
    const landSquash =
      smoothstep(1.52, 1.72, localTime) * (1 - smoothstep(1.72, 2.28, localTime));
    const squash = crouchIn * 0.95 + landSquash * 0.85;

    const airPx = Math.pow(inAir, 0.86) * 240; // ~86px real canvas jump height
    jumpAirHeight = airPx;

    // Knees bend outward symmetrically during crouch & tuck cleanly at apex of jump
    const bend = squash * 0.56 + inAir * 0.34;
    hipL = 0.04 + bend * 0.72;
    hipR = -0.04 - bend * 0.72;
    kneeL = -bend * 1.24;
    kneeR = bend * 1.24;

    // Keep shoes accurately planted right on floorY during crouch anticipation and landing squash
    const crouchHip = 0.04 + squash * 0.56 * 0.72;
    const crouchKnee = -squash * 0.56 * 1.24;
    const standingLegH = 214 + 240;
    const crouchedLegH = 214 * Math.cos(crouchHip) + 240 * Math.cos(crouchHip + crouchKnee);
    const groundDrop = Math.max(0, standingLegH - crouchedLegH);
    pelvisY = groundDrop - airPx;

    // Subtle squash & stretch for lively organic weight
    torsoScaleY = 1 - squash * 0.065 + (inAir > 0.05 ? (1 - inAir) * 0.05 : 0);
    torsoScaleX = 1 + squash * 0.05 - (inAir > 0.05 ? (1 - inAir) * 0.03 : 0);
    torsoLean = crouchIn * 0.055 - inAir * 0.03 + landSquash * 0.04;
    headTiltExtra = -inAir * 0.045 + crouchIn * 0.03;

    // Arms swing down-back on crouch, then burst joyfully outward & upward in air!
    const armUp = inAir * 1.15 - crouchIn * 0.25 + landSquash * 0.18;
    shL = 0.18 + Math.max(-0.08, armUp * 1.18);
    shR = -0.18 - Math.max(-0.08, armUp * 1.18);
    elL = -0.15 + inAir * 0.28;
    elR = 0.15 - inAir * 0.28;
  } else if (motionType === 'arms_open') {
    // Welcoming wide open-arms pose (2.8s): raise 0.2..1.0, hold 1.0..1.9, gentle lower 1.9..2.65
    const up = easeOutCubic((localTime - 0.18) / 0.82);
    const down = 1 - easeInOutSine((localTime - 1.92) / 0.72);
    const open = up * down;
    const breathFloat = Math.sin(localTime * 2.8) * 0.04 * open;

    shL = 0.14 + open * (1.28 + breathFloat); // wide out to viewer-left (~82°)
    shR = -0.14 - open * (1.28 + breathFloat); // wide out to viewer-right (~82°)
    elL = -0.16 * (1 - open) + open * 0.14;
    elR = 0.16 * (1 - open) - open * 0.14;

    pelvisY = -open * 10;
    torsoScaleY = 1 + open * 0.025 + breath * 0.008;
    headTiltExtra = Math.sin(localTime * 1.6) * 0.045 * open;
  } else if (motionType === 'open_door') {
    const ds = doorState;
    const grip = ds ? ds.gripWeight : 0;
    const stepAnim = smoothstep(0.35, 1.15, localTime) * (1 - smoothstep(1.15, 1.38, localTime));
    const pushLean = ds ? smoothstep(0.6, 1.35, localTime) * (1 - smoothstep(2.85, 3.5, localTime)) : 0;

    // Gentle forward lean toward the brass lever
    torsoLean = pushLean * 0.13 + (ds ? ds.openProgress * 0.04 : 0);
    pelvisY = stepAnim * -8 + pushLean * 6;
    headTiltExtra = pushLean * 0.06;

    // Subtle stabilizing stride while stepping to open door
    const stride = smoothstep(0.35, 1.25, localTime) * 0.14;
    hipL = 0.04 + stride * 0.85;
    hipR = -0.04 - stride;
    kneeL = stride * 0.45;
    kneeR = stride * 0.55;

    // Left arm balances naturally at her side
    shL = 0.18 + pushLean * 0.18;
    elL = -0.22;

    // Right arm base relaxed pose (blended into exact 2-bone IK onto the moving brass lever below)
    shR = -0.18;
    elR = 0.14;
    void grip;
  } else if (motionType === 'gesture_point' || motionType === 'hand_reach') {
    const raise = smoothstep(0.15, 0.85, localTime) * (1 - smoothstep(2.6, 3.2, localTime));
    shR = -0.14 - raise * 1.18;
    elR = 0.18 - raise * 0.12;
    shL = 0.16;
    elL = -0.2;
    torsoLean = raise * 0.05;
  }

  // Exact world-to-reference helper (maps a pixel inside 394x1117 to canvas coords)
  const originX = x;
  const originY = floorY;

  // Pivot anchors in reference pixel coords (relative to pelvis center (197, 656))
  const pelvisRefY = 656;
  const hipLRefX = 122 - cx; // -75
  const hipRRefX = 272 - cx; // +75
  const hipRefY = 656 - pelvisRefY; // 0
  const shLRefX = 78 - cx; // -119
  const shRRefX = 316 - cx; // +119
  const shRefY = 290 - pelvisRefY; // -366
  const neckRefY = 230 - pelvisRefY; // -426

  // If open_door has a live doorState, solve exact 2-bone IK from world-space right shoulder -> brass lever!
  let armReachScale = 1.0;
  if (motionType === 'open_door' && doorState && doorState.gripWeight > 0.005) {
    // Compute exact transformed right shoulder in canvas space
    const pWorldX = originX + pelvisX * u * facingSign;
    const pWorldY = originY - (soleY - pelvisRefY) * u + pelvisY * u;
    const cosL = Math.cos(torsoLean);
    const sinL = Math.sin(torsoLean);
    const sxLocal = shRRefX * torsoScaleX;
    const syLocal = shRefY * torsoScaleY;
    const shWorldX = pWorldX + (sxLocal * cosL - syLocal * sinL) * u;
    const shWorldY = pWorldY + (sxLocal * sinL + syLocal * cosL) * u;

    // Slight natural 1.08x stretch allowance at full reach so palm rests cleanly on the lever
    armReachScale = 1 + doorState.gripWeight * 0.1;
    const l1 = 132 * u * armReachScale;
    const l2 = 130 * u * armReachScale; // to palm grip center

    const ik = solveArmIK(shWorldX, shWorldY, doorState.handleX + 5, doorState.handleY, l1, l2, -1);
    const g = doorState.gripWeight;
    // Subtract torsoLean because right arm is rendered inside the torso transform
    const targetSh = ik.shoulder - torsoLean;
    shR = shR * (1 - g) + targetSh * g;
    elR = elR * (1 - g) + ik.elbowRel * g;
  }

  // ── 1. Soft elliptical ground contact shadow (shrinks & softens as Emine jumps) ──
  ctx.save();
  const shadowFactor = Math.max(0.42, 1 - jumpAirHeight / 340);
  const shadowRx = 148 * u * shadowFactor;
  const shadowRy = 14 * u * shadowFactor;
  const shadowAlpha = 0.22 * shadowFactor * shadowFactor;
  const sg = ctx.createRadialGradient(x, floorY + 2, 2, x, floorY + 2, shadowRx);
  sg.addColorStop(0, `rgba(24, 24, 27, ${shadowAlpha})`);
  sg.addColorStop(0.65, `rgba(24, 24, 27, ${shadowAlpha * 0.45})`);
  sg.addColorStop(1, 'rgba(24, 24, 27, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.ellipse(x + pelvisX * u * 0.4, floorY + 2, shadowRx, shadowRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ── 2. Draw Articulated Skeleton directly in high-DPI canvas space ──────────
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // Place coordinate origin at pelvis center in canvas pixels, scaled by u
  ctx.translate(originX + pelvisX * u, originY - (soleY - pelvisRefY) * u + pelvisY * u);
  ctx.scale(u * facingSign, u);

  const drawLeg = (side: 'l' | 'r') => {
    const isL = side === 'l';
    const hipX = isL ? hipLRefX : hipRRefX;
    const hipAng = isL ? hipL : hipR;
    const kneeAng = isL ? kneeL : kneeR;
    const tImg = isL ? thighL! : thighR!;
    const sImg = isL ? shinL! : shinR!;
    const pivotInThighX = isL ? 86 : 80;
    const pivotInThighY = 32;
    const kneeDist = 214;
    const pivotInShinX = isL ? 86 : 80;
    const pivotInShinY = 16;

    ctx.save();
    ctx.translate(hipX, hipRefY);
    ctx.rotate(hipAng);

    // Shin + shoe hinged at knee (0, kneeDist)
    ctx.save();
    ctx.translate(0, kneeDist);
    ctx.rotate(kneeAng);
    ctx.drawImage(sImg, -pivotInShinX, -pivotInShinY);
    ctx.restore();

    // Thigh drawn on top of feathered shin knee edge for seamless overlap
    ctx.drawImage(tImg, -pivotInThighX, -pivotInThighY);
    ctx.restore();
  };

  // Legs (back leg first)
  if (rightFront) {
    drawLeg('l');
    drawLeg('r');
  } else {
    drawLeg('r');
    drawLeg('l');
  }

  // Torso group (pivots from pelvis center)
  ctx.save();
  ctx.rotate(torsoLean);
  ctx.scale(torsoScaleX, torsoScaleY);

  const drawArm = (side: 'l' | 'r', reachMul: number) => {
    const isL = side === 'l';
    const shX = isL ? shLRefX : shRRefX;
    const shAng = isL ? shL : shR;
    const elAng = isL ? elL : elR;
    const upImg = isL ? uArmL! : uArmR!;
    const loImg = isL ? lArmL! : lArmR!;

    ctx.save();
    ctx.translate(shX, shRefY);
    ctx.rotate(shAng);
    // Upper arm (shoulder pivot at (48, 30), elbow at (48, 162)); scale per-bone to avoid elbow shear
    ctx.save();
    ctx.scale(1, reachMul);
    ctx.drawImage(upImg, -48, -30);
    ctx.restore();

    // Forearm + hand hinged at elbow (0, 132 * reachMul)
    ctx.translate(0, 132 * reachMul);
    ctx.rotate(elAng);
    ctx.scale(1, reachMul);
    ctx.drawImage(loImg, -48, -26);
    ctx.restore();
  };

  // Arms tuck cleanly behind the sleeveless knit vest armholes
  drawArm('l', 1.0);
  drawArm('r', armReachScale);

  // Knit vest torso (cropped from (0, 210) -> relative to (cx=197, pelvisRefY=656))
  ctx.drawImage(torsoImg!, -cx, limbs.torsoOffsetY - pelvisRefY);

  // Head + real pixel-warped facial performance (blinks, saccades, cheeks, brows, lip-sync)
  const headRoll = (perf ? perf.headRoll : 0) + headTiltExtra;
  const headPitchY = perf ? perf.headPitch * 4.2 : 0;
  const headYawX = perf ? perf.headYaw * 2.5 : 0;
  ctx.save();
  ctx.translate(headYawX, neckRefY + headPitchY);
  ctx.rotate(headRoll);
  ctx.translate(-cx, -230); // back to full sprite (0,0) corner
  ctx.drawImage(headImg!, 0, 0, limbs.refW, headImg!.naturalHeight);

  if (perf) {
    renderWarpedFace({
      ctx,
      sourceImg: headImg!,
      rig,
      leftX: 0,
      topY: 0,
      totalW: limbs.refW,
      totalH: limbs.refH,
      sliceRatio: rig.headSliceRatio ?? headImg!.naturalHeight / limbs.refH,
      perf,
      emotion,
      keyLightSide,
      uncanny,
    });
  }
  ctx.restore(); // end head

  ctx.restore(); // end torso
  ctx.restore(); // end puppet

  return true;
}
