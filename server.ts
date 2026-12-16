import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared Gemini clients (server-side only)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for TTS (gemini-3.8-flash-lite-tts)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const PALETTE_IDS = [
  'warm-hearth',
  'warm-port',
  'warm-lamp',
  'warm-fog',
  'warm-neut',
  'cold-int',
  'cold-night',
  'cold-snow',
  'cold-moon',
  'cold-day',
  'dawn',
  'shock',
] as const;

const SHOT_TYPES = [
  'WS',
  'MS',
  'MCU',
  'CU',
  'ECU_EYE',
  'ECU_MOUTH',
  'INSERT_HAND',
  'INSERT_LEGS',
  'INSERT_PROP',
  'OTS',
  'GROUP',
] as const;

const EMOTIONS = [
  'neutral',
  'suspicious',
  'anxious',
  'fear',
  'shock',
  'anger',
  'sad',
  'uncanny',
  'joy',
] as const;

const MOTIONS = [
  'idle',
  'talk',
  'walk',
  'run',
  'head_turn',
  'blur_turn',
  'gesture_point',
  'hand_reach',
  'hand_slide_bolt',
  'hand_tremble',
  'hand_hold_lantern',
  'sit_rise',
  'step_jump',
  'arms_open',
  'open_door',
  'spline_creep',
] as const;

const CAMERAS = [
  'push-in',
  'pull-back',
  'truck-left',
  'truck-right',
  'tilt-down',
  'tilt-up',
  'shake',
  'static',
] as const;

const TRANSITIONS = ['cut', 'fade-black', 'dissolve', 'blur-swap'] as const;
const LAYOUTS = [
  'exterior_two_buildings',
  'corridor_1pt',
  'interior_hearth',
  'interior_stone',
  'doorway_frame',
  'mirror_frame',
  'white_studio',
] as const;
const FG_FRAMES = ['none', 'doorframe', 'branches', 'fence', 'pillars'] as const;
const PARTICLES = ['none', 'dust', 'snow', 'fog', 'embers', 'rain'] as const;
const ARCHETYPES = ['adult_male', 'adult_female', 'elder', 'elongated'] as const;
const HAIRSTYLES = ['angular_short', 'parted_block', 'headscarf', 'cap', 'bald_sides', 'long_block'] as const;
const FACIAL_HAIRS = ['none', 'stubble', 'mustache', 'beard'] as const;
const MARKS = ['none', 'mole_left', 'mole_right', 'scar_left', 'glasses'] as const;
const PATTERNS = ['solid', 'stripes', 'dots', 'vest'] as const;
const VOICES = ['Charon', 'Kore', 'Fenrir', 'Puck', 'Zephyr'] as const;

const PLAN_SCHEMA = {
  type: 'object',
  required: ['title', 'logline', 'hookNote', 'chapters', 'characters', 'environments', 'shots'],
  properties: {
    title: { type: 'string' },
    logline: { type: 'string' },
    hookNote: { type: 'string' },
    chapters: { type: 'array', items: { type: 'string' } },
    characters: {
      type: 'array',
      items: {
        type: 'object',
        required: [
          'id',
          'code',
          'name',
          'role',
          'archetype',
          'skinTone',
          'shadowTint',
          'hairStyle',
          'hairColor',
          'facialHair',
          'distinctiveMark',
          'outfitColor',
          'outfitAccent',
          'outfitPattern',
          'uncanny',
          'voice',
          'tokenSummary',
        ],
        properties: {
          id: { type: 'string' },
          code: { type: 'string' },
          name: { type: 'string' },
          role: { type: 'string' },
          archetype: { type: 'string', enum: [...ARCHETYPES] },
          headRatio: { type: 'number' },
          shoulderWidth: { type: 'number' },
          neckLength: { type: 'number' },
          skinTone: { type: 'string' },
          shadowTint: { type: 'string' },
          hairStyle: { type: 'string', enum: [...HAIRSTYLES] },
          hairColor: { type: 'string' },
          facialHair: { type: 'string', enum: [...FACIAL_HAIRS] },
          distinctiveMark: { type: 'string', enum: [...MARKS] },
          outfitColor: { type: 'string' },
          outfitAccent: { type: 'string' },
          outfitPattern: { type: 'string', enum: [...PATTERNS] },
          uncanny: { type: 'boolean' },
          voice: { type: 'string', enum: [...VOICES] },
          tokenSummary: { type: 'string' },
        },
      },
    },
    environments: {
      type: 'array',
      items: {
        type: 'object',
        required: [
          'id',
          'code',
          'name',
          'layout',
          'paletteId',
          'fgFrame',
          'floorPlanNote',
          'propList',
          'particleType',
          'hasGodRays',
          'hasFlicker',
        ],
        properties: {
          id: { type: 'string' },
          code: { type: 'string' },
          name: { type: 'string' },
          layout: { type: 'string', enum: [...LAYOUTS] },
          paletteId: { type: 'string', enum: [...PALETTE_IDS] },
          fgFrame: { type: 'string', enum: [...FG_FRAMES] },
          floorPlanNote: { type: 'string' },
          propList: { type: 'string' },
          particleType: { type: 'string', enum: [...PARTICLES] },
          hasGodRays: { type: 'boolean' },
          hasFlicker: { type: 'boolean' },
        },
      },
    },
    shots: {
      type: 'array',
      items: {
        type: 'object',
        required: [
          'id',
          'code',
          'chapter',
          'duration',
          'environmentId',
          'shotType',
          'characterIds',
          'primaryCharacterId',
          'characterPosition',
          'facing',
          'emotion',
          'motionType',
          'easing',
          'gazeTarget',
          'blinkMode',
          'decoupledShadow',
          'showSweat',
          'showTears',
          'showBreath',
          'cameraMove',
          'cameraIntensity',
          'keyLightSide',
          'transitionIn',
          'speakerLabel',
          'subtitle',
          'highlightWords',
          'foleyNote',
          'motionDescription',
          'continuityNote',
        ],
        properties: {
          id: { type: 'string' },
          code: { type: 'string' },
          chapter: { type: 'string' },
          duration: { type: 'number' },
          environmentId: { type: 'string' },
          paletteOverrideId: { type: 'string', enum: [...PALETTE_IDS] },
          shotType: { type: 'string', enum: [...SHOT_TYPES] },
          characterIds: { type: 'array', items: { type: 'string' } },
          primaryCharacterId: { type: 'string' },
          characterPosition: { type: 'string', enum: ['left', 'center', 'right'] },
          facing: { type: 'string', enum: ['front', 'left_34', 'right_34', 'back'] },
          emotion: { type: 'string', enum: [...EMOTIONS] },
          motionType: { type: 'string', enum: [...MOTIONS] },
          easing: { type: 'string', enum: ['ease-in-out', 'fast-out', 'linear'] },
          gazeTarget: { type: 'string', enum: ['right', 'left', 'down', 'up', 'camera'] },
          blinkMode: { type: 'string', enum: ['normal', 'none', 'single_at_end'] },
          decoupledShadow: { type: 'boolean' },
          showSweat: { type: 'boolean' },
          showTears: { type: 'boolean' },
          showBreath: { type: 'boolean' },
          cameraMove: { type: 'string', enum: [...CAMERAS] },
          cameraIntensity: { type: 'number' },
          keyLightSide: { type: 'string', enum: ['left', 'right', 'top', 'bottom'] },
          transitionIn: { type: 'string', enum: [...TRANSITIONS] },
          speakerLabel: { type: 'string' },
          subtitle: { type: 'string' },
          highlightWords: { type: 'array', items: { type: 'string' } },
          foleyNote: { type: 'string' },
          motionDescription: { type: 'string' },
          continuityNote: { type: 'string' },
        },
      },
    },
  },
};

const SYSTEM_INSTRUCTION = `Sen "Hibrit 2.5D Anlatı Animasyonu" (SKILL.md) üretim yönetmenisin.
Kullanıcının verdiği özgün hikâye fikrini, kontursuz (0 px), düzlemli mat 2.5D kukla/diorama sistemine göre eksiksiz ve doğrudan oynatılabilir JSON üretim planına dönüştür.

Kurallar:
1. Tüm başlıklar, logline, karakter adları, mekânlar, altyazılar, foley, hareket açıklamaları ve devamlılık notları doğal Türkçe olmalı.
2. Yalnızca kullanıcının hikâyesine uygun %100 özgün karakter ve mekânlar üret (2–3 karakter, 1–2 mekân).
3. İlk 3 saniyede mutlaka güçlü bir soğuk açılış kancası (ör. INSERT_HAND veya ECU_EYE veya gerilimli WS) kullan.
4. Plan süreleri: 9:16 için 2,5–4,2 sn (ASL ~3,3 sn); 16:9 için 3,2–5,5 sn (ASL ~4,4 sn). Dorukta daha kısa planlar seç.
5. Aynı mekândaki kesintisiz karşılıklı konuşmalarda (CU ↔ OTS) 180° bakış aksını koru (soldaki karakter sağa, sağdaki sola baksın) ve keyLightSide değerini tutarlı tut.
6. Geçişlerin çoğu "cut" olsun; yalnızca açılış/bölüm geçişinde "fade-black" veya "dissolve" kullan.
7. Her planda en fazla 1–2 kırmızı vurgu kelimesi (highlightWords) ver ve bu kelimeler mutlaka o planın subtitle metninde geçsin.
8. Renk kodları (skinTone, shadowTint, hairColor, outfitColor, outfitAccent) düşük-orta doygunluklu mat hex değerleri (#RRGGBB) olsun; neon renk kullanma.
9. motionDescription alanında saniye aralığı, vücut parçası, hız, easing ve göz kırpma/nefes bilgisini net yaz.
10. shot.environmentId, shot.primaryCharacterId ve shot.characterIds kesinlikle ürettiğin environments[].id ve characters[].id değerleriyle eşleşsin.
11. Karışık el etkileşimlerinde INSERT_HAND, yürüme/koşmada INSERT_LEGS, tekinsiz zirvelerde ECU_EYE veya decoupledShadow kullan.`;

function loadSkillDigest(): string {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'SKILL.md'), 'utf-8');
    // Keep concise verified summary from frontmatter + headings + key metrics
    const headings = raw
      .split('\n')
      .filter((l) => l.startsWith('## ') || l.startsWith('### '))
      .slice(0, 36)
      .join('\n');
    return `Aktif SKILL.md başlıkları:\n${headings}`;
  } catch {
    return '';
  }
}

const skillDigest = loadSkillDigest();

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(min, Math.min(max, n));
}

function isHex(v: unknown): v is string {
  return typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/studio/generate-plan', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'GEMINI_API_KEY sunucu ortamında tanımlı değil.' });
      return;
    }

    const { story, format, genre, targetShotCount } = req.body ?? {};
    if (typeof story !== 'string' || story.trim().length < 15) {
      res.status(400).json({ error: 'Lütfen en az 15 karakterlik bir hikâye özeti girin.' });
      return;
    }
    if (story.length > 4000) {
      res.status(400).json({ error: 'Hikâye özeti en fazla 4000 karakter olabilir.' });
      return;
    }

    const safeFormat = format === '9:16' ? '9:16' : '16:9';
    const safeGenre = typeof genre === 'string' && genre.trim() ? genre.trim().slice(0, 80) : 'Atmosferik Gizem';
    const safeCount = Math.round(clampNum(Number(targetShotCount), 4, 12, 8));

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: `${SYSTEM_INSTRUCTION}\n\n${skillDigest}`,
        input: `Hikâye özeti:\n${story.trim()}\n\nHedef format: ${safeFormat}\nTür / ton: ${safeGenre}\nTam olarak ${safeCount} plan üret.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: PLAN_SCHEMA,
        },
        store: false,
      });

      const text = interaction.output_text;
      if (!text) {
        res.status(502).json({ error: 'Model boş yanıt döndürdü.' });
        return;
      }

      const parsed = JSON.parse(text) as Record<string, unknown>;
      const rawChars = Array.isArray(parsed.characters) ? parsed.characters : [];
      const rawEnvs = Array.isArray(parsed.environments) ? parsed.environments : [];
      const rawShots = Array.isArray(parsed.shots) ? parsed.shots : [];

      if (!rawChars.length || !rawEnvs.length || !rawShots.length) {
        res.status(502).json({ error: 'Üretilen planda eksik varlık veya sahne bulunuyor.' });
        return;
      }

      const characters = rawChars.slice(0, 4).map((c: Record<string, unknown>, idx) => ({
        ...c,
        id: typeof c.id === 'string' && c.id ? c.id : `char-${idx + 1}`,
        code: typeof c.code === 'string' && c.code ? c.code : `KAR-0${idx + 1}`,
        headRatio: clampNum(c.headRatio, 0.85, 1.15, 1.0),
        shoulderWidth: clampNum(c.shoulderWidth, 0.78, 1.2, 1.0),
        neckLength: clampNum(c.neckLength, 0.9, 1.35, 1.08),
        skinTone: isHex(c.skinTone) ? c.skinTone : '#BFA089',
        shadowTint: isHex(c.shadowTint) ? c.shadowTint : '#5E4434',
        hairColor: isHex(c.hairColor) ? c.hairColor : '#2B2624',
        outfitColor: isHex(c.outfitColor) ? c.outfitColor : '#343B42',
        outfitAccent: isHex(c.outfitAccent) ? c.outfitAccent : '#7B644D',
        voice: VOICES.includes(c.voice as (typeof VOICES)[number]) ? c.voice : 'Charon',
      }));

      const charIds = new Set(characters.map((c) => c.id));
      const environments = rawEnvs.slice(0, 3).map((e: Record<string, unknown>, idx) => ({
        ...e,
        id: typeof e.id === 'string' && e.id ? e.id : `env-${idx + 1}`,
        code: typeof e.code === 'string' && e.code ? e.code : `MEK-0${idx + 1}`,
      }));
      const envIds = new Set(environments.map((e) => e.id));

      const shots = rawShots.slice(0, 12).map((s: Record<string, unknown>, idx) => {
        const listed = Array.isArray(s.characterIds)
          ? s.characterIds.filter((id): id is string => typeof id === 'string' && charIds.has(id))
          : [];
        const primary =
          typeof s.primaryCharacterId === 'string' && charIds.has(s.primaryCharacterId)
            ? s.primaryCharacterId
            : listed[0] || characters[0].id;
        const envId =
          typeof s.environmentId === 'string' && envIds.has(s.environmentId)
            ? s.environmentId
            : environments[0].id;
        return {
          ...s,
          id: typeof s.id === 'string' && s.id ? s.id : `shot-${idx + 1}`,
          code: typeof s.code === 'string' && s.code ? s.code : `S01-P${String(idx + 1).padStart(2, '0')}`,
          duration: clampNum(s.duration, 1.2, 8.0, safeFormat === '9:16' ? 3.2 : 4.2),
          cameraIntensity: clampNum(s.cameraIntensity, 0, 1, 0.35),
          environmentId: envId,
          characterIds: listed.length ? listed : [primary],
          primaryCharacterId: primary,
          highlightWords: Array.isArray(s.highlightWords)
            ? s.highlightWords.filter((w): w is string => typeof w === 'string' && w.trim().length > 0).slice(0, 2)
            : [],
          speakerLabel: typeof s.speakerLabel === 'string' ? s.speakerLabel.slice(0, 28) : '',
          subtitle: typeof s.subtitle === 'string' ? s.subtitle.slice(0, 240) : '',
        };
      });

      res.json({
        project: {
          id: `proj-${Date.now()}`,
          title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : 'Yeni 2.5D Yapım',
          logline: typeof parsed.logline === 'string' ? parsed.logline.trim() : story.trim().slice(0, 200),
          format: safeFormat,
          fps: 30,
          genre: safeGenre,
          hookNote: typeof parsed.hookNote === 'string' ? parsed.hookNote.trim() : '',
          chapters: Array.isArray(parsed.chapters)
            ? parsed.chapters.filter((ch): ch is string => typeof ch === 'string' && ch.trim().length > 0)
            : ['I. BÖLÜM'],
          characters,
          environments,
          shots,
          activeStage: 4,
          updatedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bilinmeyen sunucu hatası.';
      res.status(502).json({ error: `Üretim planı oluşturulamadı: ${message}` });
    }
  });

  app.post('/api/studio/generate-voice', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'GEMINI_API_KEY sunucu ortamında tanımlı değil.' });
      return;
    }

    const { text, voice, emotion, persona, archetype } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Seslendirilecek metin boş olamaz.' });
      return;
    }
    if (text.length > 400) {
      res.status(400).json({ error: 'Tek plan seslendirme metni en fazla 400 karakter olabilir.' });
      return;
    }

    const safeVoice = VOICES.includes(voice as (typeof VOICES)[number]) ? (voice as string) : 'Charon';
    const styleMap: Record<string, string> = {
      neutral: 'Calm, restrained, atmospheric Turkish documentary narrator',
      suspicious: 'Low, cautious, suspicious restrained voice',
      anxious: 'Quiet, tense, slightly hesitant Turkish voice',
      fear: 'Hushed, breathless, fearful narrative voice',
      shock: 'Sudden tense, sharp surprised voice',
      anger: 'Firm, stern, low-pitched controlled anger',
      sad: 'Soft, melancholic, slow reflective voice',
      uncanny: 'Unnervingly flat, slow, emotionless voice',
      joy: 'Warm, gentle, understated relieved voice',
    };
    const baseStyle = styleMap[typeof emotion === 'string' ? emotion : 'neutral'] || styleMap.neutral;
    const isElderFemale = archetype === 'elder' && (safeVoice === 'Kore' || safeVoice === 'Zephyr');
    const customPersona =
      typeof persona === 'string' && persona.trim()
        ? persona.trim().slice(0, 220)
        : isElderFemale
          ? 'Warm, affectionate, slightly raspy 68-year-old Turkish grandmother (yaşlı Anadolu teyzesi) voice, gentle unhurried natural speech, authentic elderly female timbre'
          : '';
    const style = customPersona ? `${customPersona}. Delivery tone: ${baseStyle}` : baseStyle;
    const ttsModel = customPersona ? 'gemini-3.8-flash-tts' : 'gemini-3.8-flash-lite-tts';

    try {
      const interaction = await audioAi.interactions.create({
        model: ttsModel,
        input: [
          {
            type: 'text',
            text: text.trim(),
            annotations: [{ type: 'speech_metadata', style }],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ language: 'tr-TR', voice: safeVoice }],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Ses verisi alınamadı.' });
        return;
      }

      res.json({
        audioUrl: `data:audio/wav;base64,${audio.data}`,
        mimeType: 'audio/wav',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bilinmeyen ses hatası.';
      res.status(502).json({ error: `Seslendirme üretilemedi: ${message}` });
    }
  });

  if (IS_PROD) {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    app.use(express.static(path.join(__dirname, 'public')));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
