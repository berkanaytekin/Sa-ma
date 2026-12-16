export type VideoFormat = '16:9' | '9:16';

export type CharacterArchetype = 'adult_male' | 'adult_female' | 'elder' | 'elongated';

export type HairStyle =
  | 'angular_short'
  | 'parted_block'
  | 'headscarf'
  | 'cap'
  | 'bald_sides'
  | 'long_block';

export type FacialHair = 'none' | 'stubble' | 'mustache' | 'beard';

export type DistinctiveMark = 'none' | 'mole_left' | 'mole_right' | 'scar_left' | 'glasses';

export type OutfitPattern = 'solid' | 'stripes' | 'dots' | 'vest';

export type EnvironmentLayout =
  | 'exterior_two_buildings'
  | 'corridor_1pt'
  | 'interior_hearth'
  | 'interior_stone'
  | 'doorway_frame'
  | 'mirror_frame'
  | 'white_studio';

export type ForegroundFrame = 'none' | 'doorframe' | 'branches' | 'fence' | 'pillars';

export type ParticleType = 'none' | 'dust' | 'snow' | 'fog' | 'embers' | 'rain';

export type ShotType =
  | 'WS'
  | 'MS'
  | 'MCU'
  | 'CU'
  | 'ECU_EYE'
  | 'ECU_MOUTH'
  | 'INSERT_HAND'
  | 'INSERT_LEGS'
  | 'INSERT_PROP'
  | 'OTS'
  | 'GROUP';

export type CharacterPosition = 'left' | 'center' | 'right';

export type FacingDir = 'front' | 'left_34' | 'right_34' | 'back';

export type EmotionType =
  | 'neutral'
  | 'suspicious'
  | 'anxious'
  | 'fear'
  | 'shock'
  | 'anger'
  | 'sad'
  | 'uncanny'
  | 'joy';

export type MotionType =
  | 'idle'
  | 'talk'
  | 'walk'
  | 'run'
  | 'head_turn'
  | 'blur_turn'
  | 'gesture_point'
  | 'hand_reach'
  | 'hand_slide_bolt'
  | 'hand_tremble'
  | 'hand_hold_lantern'
  | 'sit_rise'
  | 'step_jump'
  | 'arms_open'
  | 'open_door'
  | 'spline_creep';

export type EasingType = 'ease-in-out' | 'fast-out' | 'linear';

export type GazeTarget = 'right' | 'left' | 'down' | 'up' | 'camera';

export type BlinkMode = 'normal' | 'none' | 'single_at_end';

export type CameraMove =
  | 'push-in'
  | 'pull-back'
  | 'truck-left'
  | 'truck-right'
  | 'tilt-down'
  | 'tilt-up'
  | 'shake'
  | 'static';

export type LightSide = 'left' | 'right' | 'top' | 'bottom';

export type TransitionType = 'cut' | 'fade-black' | 'dissolve' | 'blur-swap';

export type TtsVoice = 'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr';

export interface CharacterSpriteRig {
  fullUrl: string;
  headUrl?: string;
  bodyUrl?: string;
  aspect: number;
  leftEye: { x: number; y: number; rx: number; ry: number };
  rightEye: { x: number; y: number; rx: number; ry: number };
  mouth: { x: number; y: number; rx: number };
  neckPivot: { x: number; y: number };
  headSliceRatio?: number;
  eyelidColor: string;
  lipSkinColor: string;
  lipColor: string;
  browColor: string;
  originalRefUrl?: string;
  /** Optional multi-part articulated limb rig (in original reference pixel coordinates) */
  limbs?: {
    refW: number;
    refH: number;
    soleY: number;
    torsoUrl: string;
    torsoOffsetY: number;
    upperArmLUrl: string;
    upperArmRUrl: string;
    lowerArmLUrl: string;
    lowerArmRUrl: string;
    thighLUrl: string;
    thighRUrl: string;
    shinLUrl: string;
    shinRUrl: string;
  };
}

export interface CharacterDef {
  id: string;
  code: string;
  name: string;
  role: string;
  archetype: CharacterArchetype;
  headRatio: number;
  shoulderWidth: number;
  neckLength: number;
  skinTone: string;
  shadowTint: string;
  hairStyle: HairStyle;
  hairColor: string;
  facialHair: FacialHair;
  distinctiveMark: DistinctiveMark;
  outfitColor: string;
  outfitAccent: string;
  outfitPattern: OutfitPattern;
  uncanny: boolean;
  voice: TtsVoice;
  tokenSummary: string;
  spriteRig?: CharacterSpriteRig;
}

export interface EnvironmentDef {
  id: string;
  code: string;
  name: string;
  layout: EnvironmentLayout;
  paletteId: string;
  fgFrame: ForegroundFrame;
  floorPlanNote: string;
  propList: string;
  particleType: ParticleType;
  hasGodRays: boolean;
  hasFlicker: boolean;
}

export interface ShotDef {
  id: string;
  code: string;
  chapter: string;
  duration: number;
  environmentId: string;
  paletteOverrideId?: string;
  shotType: ShotType;
  characterIds: string[];
  primaryCharacterId: string;
  characterPosition: CharacterPosition;
  facing: FacingDir;
  emotion: EmotionType;
  motionType: MotionType;
  easing: EasingType;
  gazeTarget: GazeTarget;
  blinkMode: BlinkMode;
  decoupledShadow: boolean;
  showSweat: boolean;
  showTears: boolean;
  showBreath: boolean;
  cameraMove: CameraMove;
  cameraIntensity: number;
  keyLightSide: LightSide;
  transitionIn: TransitionType;
  speakerLabel: string;
  subtitle: string;
  highlightWords: string[];
  foleyNote: string;
  motionDescription: string;
  continuityNote: string;
  customBackdropUrl?: string;
  audioUrl?: string;
}

export interface StudioProject {
  id: string;
  title: string;
  logline: string;
  format: VideoFormat;
  fps: 30;
  genre: string;
  hookNote: string;
  chapters: string[];
  characters: CharacterDef[];
  environments: EnvironmentDef[];
  shots: ShotDef[];
  activeStage: number;
  updatedAt: string;
}

export interface ContinuityIssue {
  id: string;
  shotId: string;
  shotCode: string;
  severity: 'uyari' | 'bilgi';
  category: string;
  message: string;
}

export interface WorkflowStageDef {
  step: number;
  title: string;
  summary: string;
  targetTab: 'wizard' | 'bible' | 'studio' | 'continuity' | 'skill';
}

export const WORKFLOW_STAGES: WorkflowStageDef[] = [
  { step: 1, title: 'Hikâye ve Format', summary: 'Özgün senaryo, 9:16 veya 16:9 ve kanca.', targetTab: 'wizard' },
  { step: 2, title: 'Karakter İncili', summary: 'Kimlik tokenları, oranlar ve 3 açılı sayfa.', targetTab: 'bible' },
  { step: 3, title: 'Mekân ve Palet', summary: '5 katmanlı diorama ve 12 ölçümlü palet.', targetTab: 'bible' },
  { step: 4, title: 'Plan Listesi', summary: 'Sahne akışı, ASL süresi ve kesme ritmi.', targetTab: 'studio' },
  { step: 5, title: 'Ana Kare Kompozisyonu', summary: 'Üçte bir kuralı, ölçek ve bakış aksı.', targetTab: 'studio' },
  { step: 6, title: 'Hareket ve Mimik', summary: 'Çift kadans, viseme, göz kırpma ve insert.', targetTab: 'studio' },
  { step: 7, title: 'Kamera ve Paralaks', summary: 'Yavaş itme/çekme, kaydırma ve geçişler.', targetTab: 'studio' },
  { step: 8, title: 'Işık, FX ve Ses', summary: 'Chiaroscuro, partikül, foley ve seslendirme.', targetTab: 'studio' },
  { step: 9, title: 'Devamlılık ve QC', summary: '180° aks, ışık tutarlılığı ve kontrol listesi.', targetTab: 'continuity' },
  { step: 10, title: 'Dışa Aktarım', summary: '30 fps WebM video, JSON proje ve prompt paketi.', targetTab: 'studio' },
];

export const SHOT_TYPE_LABELS: Record<ShotType, string> = {
  WS: 'Genel Plan (WS)',
  MS: 'Orta Plan (MS)',
  MCU: 'Orta Yakın (MCU)',
  CU: 'Yakın Plan (CU)',
  ECU_EYE: 'Aşırı Yakın Göz (ECU)',
  ECU_MOUTH: 'Aşırı Yakın Ağız (ECU)',
  INSERT_HAND: 'Detay: El (Insert)',
  INSERT_LEGS: 'Detay: Bacaklar (Insert)',
  INSERT_PROP: 'Detay: Nesne (Insert)',
  OTS: 'Omuz Üstü (OTS)',
  GROUP: 'Grup Planı (2–3)',
};

export const EMOTION_LABELS: Record<EmotionType, string> = {
  neutral: 'Nötr / Dinleme',
  suspicious: 'Şüpheci',
  anxious: 'Tedirgin',
  fear: 'Korku',
  shock: 'Ani Şok',
  anger: 'Öfke',
  sad: 'Üzüntü',
  uncanny: 'Tekinsiz',
  joy: 'Hafif Sevinç',
};

export const MOTION_LABELS: Record<MotionType, string> = {
  idle: 'Hareketsiz (Nefes)',
  talk: 'Konuşma (Viseme)',
  walk: 'Yürüme',
  run: 'Koşma',
  head_turn: 'Hafif Baş Dönüşü',
  blur_turn: 'Ani Bulanık Dönüş',
  gesture_point: 'İşaret Jesti',
  hand_reach: 'El Uzanma',
  hand_slide_bolt: 'Sürgü Çekme',
  hand_tremble: 'Titreyen El (12 Hz)',
  hand_hold_lantern: 'Fener Tutma',
  sit_rise: 'Doğrulma / Kalkış',
  step_jump: 'Sıçrama / Zıplama',
  arms_open: 'Kolları Açma',
  open_door: 'Kapı Kolu Tutup Açma',
  spline_creep: 'Sürünen İp / Şerit',
};

export const CAMERA_LABELS: Record<CameraMove, string> = {
  'push-in': 'Yavaş Yaklaşma (Push-In)',
  'pull-back': 'Yavaş Uzaklaşma (Pull-Back)',
  'truck-left': 'Sola Kaydırma (Truck-L)',
  'truck-right': 'Sağa Kaydırma (Truck-R)',
  'tilt-down': 'Aşağı Eğim (Tilt-D)',
  'tilt-up': 'Yukarı Eğim (Tilt-U)',
  shake: 'Sarsıntı (Shake)',
  static: 'Sabit (Static)',
};

export const TRANSITION_LABELS: Record<TransitionType, string> = {
  cut: 'Sert Kesme (Cut)',
  'fade-black': 'Siyahtan Açılma',
  dissolve: 'Yumuşak Geçiş (Dissolve)',
  'blur-swap': 'Bulanık Değişim',
};

export const LAYOUT_LABELS: Record<EnvironmentLayout, string> = {
  exterior_two_buildings: 'İki Yapılı Dış Avlu',
  corridor_1pt: '1-Noktalı Koridor',
  interior_hearth: 'Sıcak Ocaklı Oda',
  interior_stone: 'Soğuk Taş Oda',
  doorway_frame: 'Kapı Eşiği Çerçevesi',
  mirror_frame: 'Ayna / Pencere Çerçevesi',
  white_studio: 'Boş Beyaz Test Stüdyosu',
};

export const FG_FRAME_LABELS: Record<ForegroundFrame, string> = {
  none: 'Yok',
  doorframe: 'Kapı Sövesi',
  branches: 'Karanlık Dallar',
  fence: 'Ahşap Çit / Korkuluk',
  pillars: 'Taş Sütunlar',
};

export const PARTICLE_LABELS: Record<ParticleType, string> = {
  none: 'Yok',
  dust: 'Yüzen Toz',
  snow: 'Yağan Kar',
  fog: 'Sürüklenen Sis',
  embers: 'Kıvılcım / Kor',
  rain: 'Yağmur',
};

export const HAIR_LABELS: Record<HairStyle, string> = {
  angular_short: 'Köşeli Kısa',
  parted_block: 'Ayrık Blok',
  headscarf: 'Örtü / Atkı',
  cap: 'Denizci Kasketi',
  bald_sides: 'Yanları Dolu',
  long_block: 'Uzun Blok',
};

export const ARCHETYPE_LABELS: Record<CharacterArchetype, string> = {
  adult_male: 'Yetişkin Erkek',
  adult_female: 'Yetişkin Kadın',
  elder: 'Yaşlı Figür',
  elongated: 'Uzun İnce Figür',
};

export const VOICE_LABELS: Record<TtsVoice, string> = {
  Charon: 'Charon (Derin, ağır)',
  Fenrir: 'Fenrir (Tok, kararlı)',
  Puck: 'Puck (Orta, canlı)',
  Kore: 'Kore (Dengeli, net)',
  Zephyr: 'Zephyr (Yumuşak, sakin)',
};
