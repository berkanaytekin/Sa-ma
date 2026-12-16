import type { EmotionType } from '../types/studio';

export interface MouthPose {
  /** Subtle jaw hinge rotation / drop (0..1) */
  jaw: number;
  /** Vertical inner lip aperture opening (0..1) */
  open: number;
  /** Horizontal mouth corner spread (-1 narrow/puckered .. +1 wide smile/e/i) */
  width: number;
  /** Lip rounding / protrusion (0..1, peak on o, ö, u, ü) */
  round: number;
  /** Independent upper lip lift (0..1) */
  upperLift: number;
  /** Independent lower lip drop/roll (0..1) */
  lowerDrop: number;
  /** Lip funneling / horizontal compression (0..1) */
  funnel: number;
  /** Mouth corner vertical pull (-1 frown .. +1 gentle lift) */
  cornerPull: number;
  /** Bilabial lip-to-lip compression (0..1, peak on b, p, m) */
  press: number;
  /** Subtle upper teeth visibility (0..1, peak on f, v, s, z, e, i) */
  teethShow: number;
  /** Soft tongue hint behind aperture (0..1, peak on l, n, t, d) */
  tongueHint: number;
}

export interface FacePerformanceState {
  mouth: MouthPose;
  /** Cheek mound lift (0..1) */
  cheekRaise: number;
  /** Subtle nostril wing flare / upper-nose tension (0..1) */
  noseWrinkle: number;
  /** Inner brow vertical shift (-1 furrowed down .. +1 raised up) */
  browInner: number;
  /** Outer brow vertical shift (-1 drooped .. +1 raised) */
  browOuter: number;
  /** Left-right asymmetry for subtle curiosity / suspicion (-1..+1) */
  browAsym: number;
  /** Irregular natural blink closure (0 open .. 1 fully closed) */
  blink: number;
  /** Subtle lower-eyelid Duchenne squint (0..1) */
  squint: number;
  /** Expressive gaze offset (-1..+1) including micro-saccades */
  gazeX: number;
  gazeY: number;
  /** Subtle 2.5D head performance in radians / normalized units */
  headRoll: number;
  headYaw: number;
  headPitch: number;
  /** True while actively articulating speech */
  isSpeaking: boolean;
}

const REST_POSE: MouthPose = {
  jaw: 0,
  open: 0,
  width: 0,
  round: 0,
  upperLift: 0,
  lowerDrop: 0,
  funnel: 0,
  cornerPull: 0,
  press: 0,
  teethShow: 0,
  tongueHint: 0,
};

interface PhonemeEvent {
  start: number;
  end: number;
  pose: MouthPose;
  weight: number;
  stressed: boolean;
  isPause: boolean;
  isQuestionEnd: boolean;
}

const TURKISH_VOWELS = new Set(['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü', 'â', 'î', 'û']);

function lowerTr(text: string): string {
  return text
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase();
}

function getPhonemeSpec(ch: string): { pose: MouthPose; relDur: number; isPause: boolean } {
  switch (ch) {
    // Turkish 8 vowels (restrained cinematic articulatory targets — never cartoonish)
    case 'a':
    case 'â':
      return {
        pose: { jaw: 0.68, open: 0.72, width: 0.08, round: 0, upperLift: 0.28, lowerDrop: 0.68, funnel: 0, cornerPull: 0, press: 0, teethShow: 0.42, tongueHint: 0.12 },
        relDur: 2.35,
        isPause: false,
      };
    case 'e':
      return {
        pose: { jaw: 0.44, open: 0.48, width: 0.36, round: 0, upperLift: 0.24, lowerDrop: 0.42, funnel: 0, cornerPull: 0.14, press: 0, teethShow: 0.56, tongueHint: 0.18 },
        relDur: 2.15,
        isPause: false,
      };
    case 'ı':
      return {
        pose: { jaw: 0.28, open: 0.30, width: 0.14, round: 0, upperLift: 0.14, lowerDrop: 0.24, funnel: 0, cornerPull: 0, press: 0, teethShow: 0.40, tongueHint: 0.25 },
        relDur: 1.95,
        isPause: false,
      };
    case 'i':
    case 'î':
      return {
        pose: { jaw: 0.22, open: 0.26, width: 0.56, round: 0, upperLift: 0.20, lowerDrop: 0.20, funnel: 0, cornerPull: 0.24, press: 0, teethShow: 0.62, tongueHint: 0.16 },
        relDur: 2.0,
        isPause: false,
      };
    case 'o':
      return {
        pose: { jaw: 0.52, open: 0.52, width: -0.34, round: 0.76, upperLift: 0.20, lowerDrop: 0.48, funnel: 0.52, cornerPull: 0, press: 0, teethShow: 0.14, tongueHint: 0 },
        relDur: 2.25,
        isPause: false,
      };
    case 'ö':
      return {
        pose: { jaw: 0.38, open: 0.40, width: -0.44, round: 0.82, upperLift: 0.16, lowerDrop: 0.38, funnel: 0.64, cornerPull: 0, press: 0, teethShow: 0.10, tongueHint: 0 },
        relDur: 2.15,
        isPause: false,
      };
    case 'u':
    case 'û':
      return {
        pose: { jaw: 0.28, open: 0.28, width: -0.52, round: 0.90, upperLift: 0.14, lowerDrop: 0.26, funnel: 0.78, cornerPull: 0, press: 0, teethShow: 0, tongueHint: 0 },
        relDur: 2.05,
        isPause: false,
      };
    case 'ü':
      return {
        pose: { jaw: 0.22, open: 0.22, width: -0.58, round: 0.94, upperLift: 0.12, lowerDrop: 0.22, funnel: 0.84, cornerPull: 0, press: 0, teethShow: 0, tongueHint: 0 },
        relDur: 2.0,
        isPause: false,
      };

    // Bilabial closures (complete natural lip contact)
    case 'b':
    case 'p':
    case 'm':
      return {
        pose: { jaw: 0.02, open: 0, width: -0.04, round: 0.06, upperLift: -0.06, lowerDrop: -0.06, funnel: 0.08, cornerPull: 0, press: ch === 'p' ? 0.92 : 0.78, teethShow: 0, tongueHint: 0 },
        relDur: ch === 'm' ? 1.15 : 0.92,
        isPause: false,
      };

    // Labiodental (upper teeth gently touch lower lip)
    case 'f':
    case 'v':
      return {
        pose: { jaw: 0.12, open: 0.14, width: 0.08, round: 0.08, upperLift: 0.16, lowerDrop: 0.06, funnel: 0.12, cornerPull: 0, press: 0.22, teethShow: 0.68, tongueHint: 0 },
        relDur: 1.05,
        isPause: false,
      };

    // Sibilants
    case 's':
    case 'z':
      return {
        pose: { jaw: 0.12, open: 0.16, width: 0.24, round: 0, upperLift: 0.14, lowerDrop: 0.12, funnel: 0, cornerPull: 0.06, press: 0, teethShow: 0.74, tongueHint: 0.1 },
        relDur: 1.05,
        isPause: false,
      };
    case 'ş':
    case 'ç':
    case 'c':
    case 'j':
      return {
        pose: { jaw: 0.18, open: 0.22, width: -0.18, round: 0.36, upperLift: 0.18, lowerDrop: 0.18, funnel: 0.34, cornerPull: 0, press: 0, teethShow: 0.54, tongueHint: 0.18 },
        relDur: 1.0,
        isPause: false,
      };

    // Alveolar / dental / liquids
    case 't':
    case 'd':
    case 'n':
    case 'l':
    case 'r':
      return {
        pose: { jaw: 0.20, open: 0.24, width: 0.06, round: 0, upperLift: 0.10, lowerDrop: 0.20, funnel: 0, cornerPull: 0, press: 0, teethShow: 0.42, tongueHint: ch === 'l' || ch === 'n' ? 0.56 : 0.34 },
        relDur: ch === 'r' ? 0.8 : 0.9,
        isPause: false,
      };

    // Velar / palatal / glottal
    case 'k':
    case 'g':
    case 'h':
    case 'y':
      return {
        pose: { jaw: 0.24, open: 0.28, width: ch === 'y' ? 0.28 : 0.06, round: 0, upperLift: 0.08, lowerDrop: 0.24, funnel: 0, cornerPull: 0, press: 0, teethShow: 0.28, tongueHint: 0.14 },
        relDur: 0.88,
        isPause: false,
      };

    // Punctuation pauses
    case ',':
    case ';':
    case ':':
      return { pose: REST_POSE, relDur: 3.4, isPause: true };
    case '.':
    case '!':
    case '?':
    case '…':
      return { pose: REST_POSE, relDur: 4.2, isPause: true };
    case ' ':
      return { pose: REST_POSE, relDur: 0.62, isPause: true };
    default:
      return { pose: REST_POSE, relDur: 0.3, isPause: true };
  }
}

const timelineCache = new Map<string, PhonemeEvent[]>();

function buildTimeline(text: string, duration: number, highlightWords: string[]): PhonemeEvent[] {
  const key = `${text}|${duration.toFixed(2)}|${highlightWords.join(',')}`;
  const cached = timelineCache.get(key);
  if (cached) return cached;

  const trimmed = text.trim();
  if (!trimmed) return [];

  const hlSet = new Set(highlightWords.map((w) => lowerTr(w.trim()).replace(/[.,!?;:"'’]/g, '')).filter(Boolean));
  const rawTokens = trimmed.split(/(\s+)/);

  const items: Array<{ pose: MouthPose; relDur: number; stressed: boolean; isPause: boolean; isQuestionEnd: boolean }> = [];

  for (const tok of rawTokens) {
    if (!tok) continue;
    if (/^\s+$/.test(tok)) {
      items.push({ pose: REST_POSE, relDur: 0.58, stressed: false, isPause: true, isQuestionEnd: false });
      continue;
    }
    const clean = lowerTr(tok).replace(/[.,!?;:"'’]/g, '');
    const isStressedWord = hlSet.has(clean);
    const endsQuestion = tok.includes('?');
    const chars = Array.from(lowerTr(tok));

    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i];
      if (ch === 'ğ') {
        // Authentic Turkish yumuşak g lengthens the preceding vowel
        if (items.length > 0 && !items[items.length - 1].isPause) {
          items[items.length - 1].relDur += 1.45;
        }
        continue;
      }
      const spec = getPhonemeSpec(ch);
      const isVowel = TURKISH_VOWELS.has(ch);
      // Slight Turkish final-syllable & stressed-word prominence
      const isLastVowel = isVowel && !chars.slice(i + 1).some((c) => TURKISH_VOWELS.has(c));
      const amp = isStressedWord && isVowel ? 1.18 : isLastVowel && isVowel ? 1.06 : 1.0;

      const pose: MouthPose = {
        jaw: Math.min(0.88, spec.pose.jaw * amp),
        open: Math.min(0.92, spec.pose.open * amp),
        width: Math.max(-0.78, Math.min(0.74, spec.pose.width * amp)),
        round: Math.min(0.98, spec.pose.round * amp),
        upperLift: Math.min(0.55, spec.pose.upperLift * amp),
        lowerDrop: Math.min(0.88, spec.pose.lowerDrop * amp),
        funnel: Math.min(0.94, spec.pose.funnel * amp),
        cornerPull: spec.pose.cornerPull,
        press: spec.pose.press,
        teethShow: spec.pose.teethShow,
        tongueHint: spec.pose.tongueHint,
      };
      items.push({
        pose,
        relDur: spec.relDur * (isStressedWord && isVowel ? 1.14 : 1.0),
        stressed: isStressedWord && isVowel,
        isPause: spec.isPause,
        isQuestionEnd: endsQuestion && isLastVowel,
      });
    }
  }

  // Natural anticipatory coarticulation: slightly pre-round consonants before o/ö/u/ü
  for (let i = 0; i < items.length - 1; i += 1) {
    const cur = items[i];
    const nxt = items[i + 1];
    if (!cur.isPause && !nxt.isPause && cur.pose.press < 0.5 && nxt.pose.round > 0.6) {
      cur.pose.round = Math.max(cur.pose.round, nxt.pose.round * 0.42);
      cur.pose.funnel = Math.max(cur.pose.funnel, nxt.pose.funnel * 0.35);
      cur.pose.width = cur.pose.width * 0.55 + nxt.pose.width * 0.45;
    }
  }

  const totalRel = items.reduce((s, it) => s + it.relDur, 0) || 1;
  // Leave subtle natural lead-in (0.18s) and resting settle tail (0.34s)
  const leadIn = Math.min(0.22, duration * 0.08);
  const tailOut = Math.min(0.42, duration * 0.14);
  const speakDur = Math.max(0.4, duration - leadIn - tailOut);

  let cursor = leadIn;
  const events: PhonemeEvent[] = items.map((it) => {
    const seg = (it.relDur / totalRel) * speakDur;
    const ev: PhonemeEvent = {
      start: cursor,
      end: cursor + seg,
      pose: it.pose,
      weight: seg,
      stressed: it.stressed,
      isPause: it.isPause,
      isQuestionEnd: it.isQuestionEnd,
    };
    cursor += seg;
    return ev;
  });

  if (timelineCache.size > 64) timelineCache.clear();
  timelineCache.set(key, events);
  return events;
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Irregular, organic human blinking (fast close ~0.065s, softer open ~0.12s,
 * variable 2.1s–6.1s intervals with occasional realistic double-blink).
 */
export function computeNaturalBlink(
  localTime: number,
  duration: number,
  blinkMode: 'normal' | 'none' | 'single_at_end',
  uncanny: boolean,
  seed: number,
): number {
  if (uncanny || blinkMode === 'none') return 0;

  const evalPulse = (dt: number) => {
    // Fast downward closure, gentle slower eyelid lift
    const closeT = 0.065;
    const holdT = 0.025;
    const openT = 0.125;
    if (dt < 0 || dt > closeT + holdT + openT) return 0;
    if (dt < closeT) {
      const u = dt / closeT;
      return u * u * (3 - 2 * u);
    }
    if (dt < closeT + holdT) return 1;
    const u = (dt - closeT - holdT) / openT;
    return 1 - (1 - Math.pow(1 - u, 2.2));
  };

  if (blinkMode === 'single_at_end') {
    const target = Math.max(0.65, duration - 0.85);
    return evalPulse(localTime - target);
  }

  // Walk deterministic irregular intervals up to localTime
  let t = 0.85 + hash01(seed + 1) * 1.35;
  let k = 0;
  let maxVal = 0;
  while (t < localTime + 0.3 && k < 40) {
    maxVal = Math.max(maxVal, evalPulse(localTime - t));
    // Occasional natural double-blink (~16% chance)
    if (hash01(seed * 13 + k * 7.3) < 0.16) {
      maxVal = Math.max(maxVal, evalPulse(localTime - (t + 0.27)));
    }
    const gap = 2.1 + hash01(seed * 5.7 + k * 19.1) * 3.9;
    t += gap;
    k += 1;
  }
  return maxVal;
}

export function evaluateFacePerformance(params: {
  text: string;
  duration: number;
  localTime: number;
  isTalkingShot: boolean;
  emotion: EmotionType;
  highlightWords: string[];
  blinkMode: 'normal' | 'none' | 'single_at_end';
  uncanny: boolean;
  gazeTarget: 'right' | 'left' | 'down' | 'up' | 'camera';
  seed: number;
  /** Optional live RMS amplitude (0..1) from playing TTS audio; null when no TTS */
  voiceLevel?: number | null;
}): FacePerformanceState {
  const {
    text,
    duration,
    localTime,
    isTalkingShot,
    emotion,
    highlightWords,
    blinkMode,
    uncanny,
    gazeTarget,
    seed,
    voiceLevel,
  } = params;

  const mouth: MouthPose = { ...REST_POSE };
  let stressImpulse = 0;
  let questionImpulse = 0;
  let isSpeaking = false;

  if (isTalkingShot && text.trim().length > 0) {
    const events = buildTimeline(text, Math.max(0.5, duration), highlightWords);
    // Smooth raised-cosine coarticulation blending kernel (~72 ms half-width)
    const kernel = 0.072;
    let wSum = 0;
    let activeW = 0;

    for (let i = 0; i < events.length; i += 1) {
      const ev = events[i];
      if (localTime < ev.start - kernel || localTime > ev.end + kernel) continue;

      let w = 1;
      if (localTime < ev.start) {
        const u = (localTime - (ev.start - kernel)) / kernel;
        w = 0.5 - 0.5 * Math.cos(u * Math.PI);
      } else if (localTime > ev.end) {
        const u = (ev.end + kernel - localTime) / kernel;
        w = 0.5 - 0.5 * Math.cos(u * Math.PI);
      }
      // Give bilabial closures (b,p,m) crisper weight so lips reliably meet
      const boost = ev.pose.press > 0.6 ? 1.65 : 1.0;
      const bw = w * boost;
      wSum += bw;
      if (!ev.isPause) activeW += w;

      mouth.jaw += ev.pose.jaw * bw;
      mouth.open += ev.pose.open * bw;
      mouth.width += ev.pose.width * bw;
      mouth.round += ev.pose.round * bw;
      mouth.upperLift += ev.pose.upperLift * bw;
      mouth.lowerDrop += ev.pose.lowerDrop * bw;
      mouth.funnel += ev.pose.funnel * bw;
      mouth.cornerPull += ev.pose.cornerPull * bw;
      mouth.press += ev.pose.press * bw;
      mouth.teethShow += ev.pose.teethShow * bw;
      mouth.tongueHint += ev.pose.tongueHint * bw;

      if (ev.stressed) stressImpulse = Math.max(stressImpulse, w);
      if (ev.isQuestionEnd) questionImpulse = Math.max(questionImpulse, w);
    }

    // Blend smoothly toward resting pose at start/end boundaries
    if (wSum > 0) {
      const denom = Math.max(1, wSum);
      mouth.jaw /= denom;
      mouth.open /= denom;
      mouth.width /= denom;
      mouth.round /= denom;
      mouth.upperLift /= denom;
      mouth.lowerDrop /= denom;
      mouth.funnel /= denom;
      mouth.cornerPull /= denom;
      mouth.press /= denom;
      mouth.teethShow /= denom;
      mouth.tongueHint /= denom;
    }

    // If real TTS audio is playing, modulate vertical opening cleanly by live voice energy
    if (typeof voiceLevel === 'number' && Number.isFinite(voiceLevel)) {
      const gate = Math.max(0, Math.min(1.25, (voiceLevel - 0.015) * 4.8));
      const smoothGate = 0.15 + 0.85 * Math.min(1, gate);
      mouth.jaw *= smoothGate;
      mouth.open *= smoothGate;
      mouth.lowerDrop *= smoothGate;
      mouth.upperLift *= 0.35 + 0.65 * Math.min(1, gate);
      isSpeaking = gate > 0.08;
    } else {
      isSpeaking = activeW > 0.18;
    }

    // Subtle jaw relaxation & lip closure on pauses
    if (activeW < 0.08 && mouth.open < 0.08) {
      mouth.open *= activeW * 4;
      mouth.jaw *= activeW * 4;
    }
  }

  // Emotional baseline mouth coloring (subtle & anatomically grounded)
  if (emotion === 'shock') {
    const onset = Math.min(1, localTime / 0.18);
    mouth.jaw = Math.max(mouth.jaw, 0.88 * onset);
    mouth.open = Math.max(mouth.open, 0.92 * onset);
    mouth.lowerDrop = Math.max(mouth.lowerDrop, 0.86 * onset);
    mouth.upperLift = Math.max(mouth.upperLift, 0.34 * onset);
    mouth.round = Math.max(mouth.round, 0.42 * onset);
    mouth.width -= 0.16 * onset;
  } else if (emotion === 'fear') {
    mouth.cornerPull -= 0.18;
    mouth.jaw = Math.max(mouth.jaw, 0.14);
    mouth.open = Math.max(mouth.open, 0.12);
    mouth.width += 0.06;
  } else if (emotion === 'anxious') {
    mouth.cornerPull -= 0.12;
  } else if (emotion === 'sad') {
    mouth.cornerPull -= 0.24;
  } else if (emotion === 'anger') {
    mouth.cornerPull -= 0.16;
    mouth.upperLift += 0.06 * (isSpeaking ? 1 : 0.4);
    mouth.width -= 0.04;
  } else if (emotion === 'joy') {
    mouth.cornerPull += 0.34;
    mouth.width += 0.14;
  } else if (emotion === 'uncanny') {
    mouth.cornerPull += 0.44;
    mouth.width += 0.22;
  }

  // Secondary cheek & nose coupling (physical anatomy linkage)
  const cheekRaise = Math.max(
    0,
    Math.min(
      1,
      Math.max(0, mouth.width) * 0.55 +
        Math.max(0, mouth.cornerPull) * 0.72 +
        stressImpulse * 0.22 +
        (emotion === 'joy' ? 0.28 : 0),
    ),
  );
  const noseWrinkle = Math.max(
    0,
    Math.min(
      1,
      mouth.upperLift * 0.42 +
        stressImpulse * 0.2 +
        (emotion === 'anger' ? 0.32 : emotion === 'anxious' ? 0.16 : 0),
    ),
  );

  // Expressive eyebrow choreography reflecting dialogue meaning & prosody
  let browInner = 0;
  let browOuter = 0;
  let browAsym = 0;
  if (emotion === 'anxious' || emotion === 'sad') {
    browInner = 0.38;
    browOuter = -0.18;
  } else if (emotion === 'fear') {
    browInner = 0.62;
    browOuter = 0.28;
  } else if (emotion === 'shock') {
    browInner = 0.78;
    browOuter = 0.64;
  } else if (emotion === 'anger') {
    browInner = -0.58;
    browOuter = 0.12;
  } else if (emotion === 'suspicious') {
    browInner = -0.22;
    browOuter = -0.08;
    browAsym = 0.52;
  } else if (emotion === 'joy') {
    browInner = 0.18;
    browOuter = 0.22;
  }

  // Dialogue prosody impulse on eyebrows (never robotic looping)
  const prosodyLift = stressImpulse * 0.34 + questionImpulse * 0.42 + (isSpeaking ? Math.sin(localTime * 2.1 + seed) * 0.08 : 0);
  if (!uncanny) {
    browInner = Math.max(-0.85, Math.min(0.95, browInner + prosodyLift * 0.78));
    browOuter = Math.max(-0.7, Math.min(0.85, browOuter + prosodyLift * 0.55));
  }

  // Blinking & subtle Duchenne squint
  const blink = computeNaturalBlink(localTime, duration, blinkMode, uncanny, seed);
  const squint = Math.max(
    0,
    Math.min(
      0.48,
      cheekRaise * 0.28 +
        (emotion === 'suspicious' ? 0.28 : emotion === 'anger' ? 0.18 : 0),
    ),
  );

  // Alive gaze with organic micro-saccades
  let baseGx = 0;
  let baseGy = 0;
  if (gazeTarget === 'left') baseGx = -0.78;
  else if (gazeTarget === 'right') baseGx = 0.78;
  else if (gazeTarget === 'up') baseGy = -0.62;
  else if (gazeTarget === 'down') baseGy = 0.62;

  let sacX = 0;
  let sacY = 0;
  if (!uncanny && emotion !== 'shock') {
    const slot = Math.floor(localTime / 1.7 + seed);
    const frac = (localTime / 1.7 + seed) - slot;
    const blend = Math.min(1, frac / 0.12); // crisp 0.2s saccade settle
    const ease = blend * blend * (3 - 2 * blend);
    const px = (hash01(slot - 1 + seed * 3) - 0.5) * 0.26;
    const py = (hash01(slot + 40 + seed * 3) - 0.5) * 0.18;
    const nx = (hash01(slot + seed * 3) - 0.5) * 0.26;
    const ny = (hash01(slot + 41 + seed * 3) - 0.5) * 0.18;
    sacX = px + (nx - px) * ease;
    sacY = py + (ny - py) * ease;
  }

  // Restrained, expressive head movements synchronized with phrasing
  const breathDrift = uncanny ? 0 : Math.sin(localTime * 1.15 + seed) * 0.011;
  const talkRoll = isSpeaking && !uncanny
    ? Math.sin(localTime * 2.1 + seed) * 0.018 + questionImpulse * 0.028
    : 0;
  const talkPitch = isSpeaking && !uncanny
    ? stressImpulse * 0.42 + mouth.jaw * 0.16 - questionImpulse * 0.22
    : 0;
  const talkYaw = isSpeaking && !uncanny
    ? Math.sin(localTime * 1.45 + seed * 2) * 0.28
    : baseGx * 0.14;

  return {
    mouth,
    cheekRaise,
    noseWrinkle,
    browInner,
    browOuter,
    browAsym,
    blink,
    squint,
    gazeX: Math.max(-1, Math.min(1, baseGx + sacX)),
    gazeY: Math.max(-1, Math.min(1, baseGy + sacY)),
    headRoll: breathDrift + talkRoll,
    headYaw: talkYaw,
    headPitch: talkPitch,
    isSpeaking,
  };
}
