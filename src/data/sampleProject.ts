import { COLOR_PALETTES, STYLE_BLOCK_EN, STYLE_BLOCK_TR } from './analysisData';
import type {
  CharacterDef,
  ContinuityIssue,
  EnvironmentDef,
  ShotDef,
  StudioProject,
} from '../types/studio';
import {
  CAMERA_LABELS,
  EMOTION_LABELS,
  LAYOUT_LABELS,
  MOTION_LABELS,
  SHOT_TYPE_LABELS,
  TRANSITION_LABELS,
} from '../types/studio';

export function createEmineCharacter(): CharacterDef {
  return {
    id: 'char-emine',
    code: 'KAR-03',
    name: 'Emine',
    role: 'Yaşlı kıyı sakini',
    archetype: 'elder',
    headRatio: 1.0,
    shoulderWidth: 0.96,
    neckLength: 1.0,
    skinTone: '#D6A480',
    shadowTint: '#855C4A',
    hairStyle: 'headscarf',
    hairColor: '#3A3637',
    facialHair: 'none',
    distinctiveMark: 'none',
    outfitColor: '#1E1E1C',
    outfitAccent: '#423935',
    outfitPattern: 'vest',
    uncanny: false,
    voice: 'Kore',
    tokenSummary:
      '65 yaşlarında, sıcak esmer-buğday tenli, iri koyu kahverengi gözlü, hafif alın kırışıklıklı, krem oyalı koyu gri-kahve desenli başörtülü, düğmeli koyu antrasit örgü yelekli, çiçekli mat gömlekli ve koyu desenli şalvarlı yaşlı kadın.',
    spriteRig: {
      fullUrl: '/assets/rigs/emine_full.png',
      headUrl: '/assets/rigs/emine_head.png',
      bodyUrl: '/assets/rigs/emine_body.png',
      aspect: 394 / 1117,
      leftEye: { x: 0.416, y: 0.1065, rx: 0.044, ry: 0.0085 },
      rightEye: { x: 0.584, y: 0.1065, rx: 0.044, ry: 0.0085 },
      mouth: { x: 0.5, y: 0.16, rx: 0.072 },
      neckPivot: { x: 0.5, y: 0.206 },
      headSliceRatio: 270 / 1117,
      eyelidColor: '#8C5840',
      lipSkinColor: '#B38566',
      lipColor: '#90513F',
      browColor: '#624736',
      originalRefUrl: '/assets/aistudio/Woman_character_design_reference__7bd1c22a_f89a71e1.jpg',
      limbs: {
        refW: 394,
        refH: 1117,
        soleY: 1110,
        torsoUrl: '/assets/rigs/emine_torso.png',
        torsoOffsetY: 210,
        upperArmLUrl: '/assets/rigs/emine_arm_upper_l.png',
        upperArmRUrl: '/assets/rigs/emine_arm_upper_r.png',
        lowerArmLUrl: '/assets/rigs/emine_arm_lower_l.png',
        lowerArmRUrl: '/assets/rigs/emine_arm_lower_r.png',
        thighLUrl: '/assets/rigs/emine_thigh_l.png',
        thighRUrl: '/assets/rigs/emine_thigh_r.png',
        shinLUrl: '/assets/rigs/emine_shin_l.png',
        shinRUrl: '/assets/rigs/emine_shin_r.png',
      },
    },
  };
}

export function createEmineMotionTestProject(): StudioProject {
  const emine = createEmineCharacter();
  const env: EnvironmentDef = {
    id: 'env-white-test',
    code: 'MEK-TEST',
    name: 'Boş Beyaz Test Stüdyosu',
    layout: 'white_studio',
    paletteId: 'cold-day',
    fgFrame: 'none',
    floorPlanNote: 'Temiz beyaz stüdyo fonu, ince zemin çizgisi ve yalnızca kapı testi sırasında sahneye gelen ahşap kapı.',
    propList: 'Pirinç kollu ahşap test kapısı (yalnızca T04)',
    particleType: 'none',
    hasGodRays: false,
    hasFlicker: false,
  };

  const shots: ShotDef[] = [
    {
      id: 'test-01-walk',
      code: 'T01',
      chapter: '01 · YÜRÜME TESTİ',
      duration: 3.6,
      environmentId: env.id,
      shotType: 'WS',
      characterIds: [emine.id],
      primaryCharacterId: emine.id,
      characterPosition: 'center',
      facing: 'front',
      emotion: 'neutral',
      motionType: 'walk',
      easing: 'ease-in-out',
      gazeTarget: 'right',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'static',
      cameraIntensity: 0,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: '',
      subtitle: 'Yürüme — soldan sağa karşılıklı kol ve bacak salınımı',
      highlightWords: ['Yürüme'],
      foleyNote: 'Senkronize hafif adım sesi',
      motionDescription: '0,0–3,6 sn: Eklemli şalvar bacakları, diz bükülmesi ve ters kol salınımı ile soldan sağa yürüme.',
      continuityNote: 'Tam boy beyaz fon hareket testi.',
    },
    {
      id: 'test-02-jump',
      code: 'T02',
      chapter: '02 · ZIPLAMA TESTİ',
      duration: 2.6,
      environmentId: env.id,
      shotType: 'WS',
      characterIds: [emine.id],
      primaryCharacterId: emine.id,
      characterPosition: 'center',
      facing: 'front',
      emotion: 'joy',
      motionType: 'step_jump',
      easing: 'ease-in-out',
      gazeTarget: 'camera',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'static',
      cameraIntensity: 0,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: '',
      subtitle: 'Zıplama — çömelme hazırlığı, sıçrama ve yumuşak iniş',
      highlightWords: ['Zıplama'],
      foleyNote: 'İniş anında yumuşak ayak sesi',
      motionDescription: '0,0–2,6 sn: Diz bükülerek çömelme, kolları yukarı açarak sıçrama, gölge küçülmesi ve esnek iniş.',
      continuityNote: 'Ayak tabanları hazırlık ve inişte zemin çizgisine sabit.',
    },
    {
      id: 'test-03-arms',
      code: 'T03',
      chapter: '03 · KOLLARI AÇMA',
      duration: 2.8,
      environmentId: env.id,
      shotType: 'WS',
      characterIds: [emine.id],
      primaryCharacterId: emine.id,
      characterPosition: 'center',
      facing: 'front',
      emotion: 'joy',
      motionType: 'arms_open',
      easing: 'ease-in-out',
      gazeTarget: 'camera',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'static',
      cameraIntensity: 0,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: '',
      subtitle: 'Kolları açma — iki yana geniş omuz ve dirsek hareketi',
      highlightWords: ['Kolları', 'açma'],
      foleyNote: 'Sessiz stüdyo',
      motionDescription: '0,0–2,8 sn: Her iki kol iki yana tam açılır, kısa bekleme sonrası yavaşça iner.',
      continuityNote: 'Yelek kol oyuğu eklem geçiş kontrolü.',
    },
    {
      id: 'test-04-door',
      code: 'T04',
      chapter: '04 · KAPIYI AÇMA',
      duration: 4.2,
      environmentId: env.id,
      shotType: 'WS',
      characterIds: [emine.id],
      primaryCharacterId: emine.id,
      characterPosition: 'left',
      facing: 'front',
      emotion: 'neutral',
      motionType: 'open_door',
      easing: 'ease-in-out',
      gazeTarget: 'right',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'static',
      cameraIntensity: 0,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: '',
      subtitle: 'Kapı açma — pirinç kola uzanma, bastırma ve itip açma',
      highlightWords: ['Kapı', 'açma'],
      foleyNote: '1,55 sn metal kapı dili tıkırtısı',
      motionDescription: '0,0–4,2 sn: Sağ el 2-eklemli ters kinematik ile kapı kolunu yakalar, aşağı bastırır ve kapıyı içeri doğru açar.',
      continuityNote: 'El-kol teması kapı hareketi boyunca kilitli.',
    },
    {
      id: 'test-05-talk',
      code: 'T05',
      chapter: '05 · KONUŞMA VE SES',
      duration: 7.2,
      environmentId: env.id,
      shotType: 'CU',
      characterIds: [emine.id],
      primaryCharacterId: emine.id,
      characterPosition: 'center',
      facing: 'front',
      emotion: 'joy',
      motionType: 'talk',
      easing: 'ease-in-out',
      gazeTarget: 'camera',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'static',
      cameraIntensity: 0,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: 'EMİNE',
      subtitle: 'Ay evladım, bak bakalım... Yürüyorum, zıplıyorum, kapıyı da açtım. Nasıl olmuşum?',
      highlightWords: ['evladım', 'olmuşum'],
      foleyNote: 'Türkçe yaşlı teyze seslendirmesi (24 kHz WAV)',
      motionDescription: '0,0–7,2 sn: Gerçek yaşlı teyze sesine ve Türkçe fonetik dudak senkronuna bağlı yakın plan konuşma.',
      continuityNote: 'Doku esnetmeli dudak, çene, yanak ve kaş performansı.',
      audioUrl: '/assets/audio/emine_test_tr.wav',
    },
  ];

  return {
    id: 'proj-emine-motion-test',
    title: 'Emine — Hareket ve Ses Testi',
    logline: 'Boş beyaz stüdyo fonunda yürüme, zıplama, kolları açma, kapı açma ve Türkçe yaşlı teyze seslendirme testi.',
    format: '16:9',
    fps: 30,
    genre: 'Karakter Testi',
    hookNote: 'Tam boy eklemli hareket doğrulama sahnesi.',
    chapters: shots.map((s) => s.chapter),
    characters: [emine],
    environments: [env],
    shots,
    activeStage: 6,
    updatedAt: new Date().toISOString(),
  };
}

export function createEmineShowcaseShot(environmentId: string): ShotDef {
  return {
    id: 'shot-emine-intro',
    code: 'S00-P01',
    chapter: 'I. BÖLÜM: EKSİK SAYFA',
    duration: 5.0,
    environmentId,
    shotType: 'CU',
    characterIds: ['char-emine'],
    primaryCharacterId: 'char-emine',
    characterPosition: 'center',
    facing: 'front',
    emotion: 'anxious',
    motionType: 'talk',
    easing: 'ease-in-out',
    gazeTarget: 'camera',
    blinkMode: 'normal',
    decoupledShadow: false,
    showSweat: false,
    showTears: false,
    showBreath: false,
    cameraMove: 'push-in',
    cameraIntensity: 0.35,
    keyLightSide: 'right',
    transitionIn: 'cut',
    speakerLabel: 'EMİNE',
    subtitle: 'Bu feneri yirmi yıldır kimse açmadı, ama içeride ışık yanıyor.',
    highlightWords: ['yirmi', 'ışık'],
    foleyNote: 'Yağ lambası çıtırtısı ve uzaktan gelen hafif rüzgâr',
    motionDescription:
      '0,0–5,0 sn 2.5D doku esnetmeli yüz performansı: Türkçe fonetik dudak senkronu, çene/yanak mikro hareketleri, anlam odaklı kaş ve düzensiz doğal göz kırpma; kamera yavaşça yaklaşır.',
    continuityNote: 'Yüklenen özel karakter görselinden ayrıştırılmış canlı 2.5D kukla planı.',
  };
}

export function createStarterProject(): StudioProject {
  const characters: CharacterDef[] = [
    {
      id: 'char-salih',
      code: 'KAR-01',
      name: 'Salih',
      role: 'Emekli fener bekçisi',
      archetype: 'elder',
      headRatio: 1.0,
      shoulderWidth: 1.04,
      neckLength: 1.05,
      skinTone: '#B88F73',
      shadowTint: '#593C2C',
      hairStyle: 'cap',
      hairColor: '#3A3E44',
      facialHair: 'beard',
      distinctiveMark: 'scar_left',
      outfitColor: '#2B3942',
      outfitAccent: '#7C6247',
      outfitPattern: 'vest',
      uncanny: false,
      voice: 'Charon',
      tokenSummary:
        '60 yaşlarında, köşeli çeneli, sol yanağında ince çizgi izi bulunan, kır sakallı, koyu lacivert yün kasketli ve kahverengi yelekli deniz feneri bekçisi.',
    },
    {
      id: 'char-defne',
      code: 'KAR-02',
      name: 'Defne',
      role: 'Genç kıyı haritacısı',
      archetype: 'adult_female',
      headRatio: 0.96,
      shoulderWidth: 0.86,
      neckLength: 1.18,
      skinTone: '#C8A48B',
      shadowTint: '#6A4D3D',
      hairStyle: 'parted_block',
      hairColor: '#27201E',
      facialHair: 'none',
      distinctiveMark: 'glasses',
      outfitColor: '#4E443B',
      outfitAccent: '#8F6F4E',
      outfitPattern: 'stripes',
      uncanny: false,
      voice: 'Kore',
      tokenSummary:
        '28 yaşlarında, ince uzun boyunlu, ince yuvarlak gözlüklü, koyu kahverengi ayrık saçlı, toprak tonlu çizgili kazak ve mat palto giyen haritacı.',
    },
    createEmineCharacter(),
  ];

  const environments: EnvironmentDef[] = [
    {
      id: 'env-courtyard',
      code: 'MEK-01',
      name: 'Kıyı Feneri Avlusu',
      layout: 'exterior_two_buildings',
      paletteId: 'cold-night',
      fgFrame: 'fence',
      floorPlanNote:
        'Solda alçak taş depo, sağda yüksek fener kulesi girişi; ortada ıslak taş patika ve sisli deniz ufku.',
      propList: 'Ahşap korkuluk, paslı demir baba, ağır meşe kapı, uzak fener ışık huzmesi',
      particleType: 'fog',
      hasGodRays: true,
      hasFlicker: false,
    },
    {
      id: 'env-room',
      code: 'MEK-02',
      name: 'Fener Odası',
      layout: 'interior_hearth',
      paletteId: 'warm-port',
      fgFrame: 'doorframe',
      floorPlanNote:
        'Arka duvarın %55 bölümü gölge düşümü için düz sıvalı taş; sağda pirinç yağ lambası, solda küçük yuvarlak lomboz ve ahşap harita masası.',
      propList: 'Pirinç pusula, deri ciltli seyir defteri, yağ lambası, pirinç kapı sürgüsü',
      particleType: 'dust',
      hasGodRays: true,
      hasFlicker: true,
    },
  ];

  const shots: ShotDef[] = [
    createEmineShowcaseShot('env-room'),
    {
      id: 'shot-1',
      code: 'S01-P01',
      chapter: 'I. BÖLÜM: EKSİK SAYFA',
      duration: 3.4,
      environmentId: 'env-room',
      shotType: 'INSERT_HAND',
      characterIds: ['char-defne'],
      primaryCharacterId: 'char-defne',
      characterPosition: 'center',
      facing: 'front',
      emotion: 'anxious',
      motionType: 'hand_tremble',
      easing: 'ease-in-out',
      gazeTarget: 'down',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'push-in',
      cameraIntensity: 0.45,
      keyLightSide: 'right',
      transitionIn: 'fade-black',
      speakerLabel: '',
      subtitle: 'Defterdeki son tarih yirmi yıl öncesine aitti.',
      highlightWords: ['yirmi', 'öncesine'],
      foleyNote: 'Hafif kağıt hışırtısı ve yağ lambası çıtırtısı',
      motionDescription:
        '0,0–1,2 sn detaylı sağ el açık seyir defterine uzanır; 1,2–3,4 sn pirinç pusulanın yanında 12 Hz mikro titreme ile bekler.',
      continuityNote: 'Soğuk açılış kancası. Sağdan gelen sıcak lamba ışığı tüm oda sahnesinde korunur.',
    },
    {
      id: 'shot-2',
      code: 'S01-P02',
      chapter: 'I. BÖLÜM: EKSİK SAYFA',
      duration: 4.2,
      environmentId: 'env-room',
      shotType: 'CU',
      characterIds: ['char-salih'],
      primaryCharacterId: 'char-salih',
      characterPosition: 'left',
      facing: 'right_34',
      emotion: 'suspicious',
      motionType: 'talk',
      easing: 'ease-in-out',
      gazeTarget: 'right',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'push-in',
      cameraIntensity: 0.3,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: 'SALİH',
      subtitle: 'O gece feneri söndüren rüzgâr değildi.',
      highlightWords: ['rüzgâr'],
      foleyNote: 'Boğuk ahşap gıcırtısı, düşük oda tonu',
      motionDescription:
        '0,0–4,2 sn 12 Hz basamaklı viseme konuşma; 1,8 sn vurgulu kelimede baş 3° öne eğilir; 3,1 sn tek 0,16 sn göz kırpma.',
      continuityNote: 'Salih solda, sağa bakıyor. Bir sonraki karşı planda Defne sağda olup sola bakacak (180° kuralı).',
    },
    {
      id: 'shot-3',
      code: 'S01-P03',
      chapter: 'I. BÖLÜM: EKSİK SAYFA',
      duration: 3.8,
      environmentId: 'env-room',
      shotType: 'OTS',
      characterIds: ['char-defne', 'char-salih'],
      primaryCharacterId: 'char-defne',
      characterPosition: 'right',
      facing: 'left_34',
      emotion: 'anxious',
      motionType: 'talk',
      easing: 'ease-in-out',
      gazeTarget: 'left',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'push-in',
      cameraIntensity: 0.25,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: 'DEFNE',
      subtitle: 'Peki koparılan harita neden hâlâ ıslak?',
      highlightWords: ['ıslak?'],
      foleyNote: 'Dışarıdan gelen uzak dalga uğultusu',
      motionDescription:
        'Sol ön planda Salih’in bulanık omzu sabit. Defne 0,2–3,2 sn konuşur, 2,4 sn kaşlar 8° içten yukarı kalkar.',
      continuityNote: 'Bakış aksı ve sağ lamba ışık yönü S01-P02 ile uyumlu.',
    },
    {
      id: 'shot-4',
      code: 'S01-P04',
      chapter: 'I. BÖLÜM: EKSİK SAYFA',
      duration: 2.8,
      environmentId: 'env-room',
      shotType: 'INSERT_HAND',
      characterIds: ['char-salih'],
      primaryCharacterId: 'char-salih',
      characterPosition: 'center',
      facing: 'front',
      emotion: 'suspicious',
      motionType: 'hand_slide_bolt',
      easing: 'fast-out',
      gazeTarget: 'camera',
      blinkMode: 'none',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'static',
      cameraIntensity: 0.2,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: '',
      subtitle: 'Sürgüyü yavaşça kapattı ve pencereye döndü.',
      highlightWords: ['Sürgüyü'],
      foleyNote: 'Net metal sürgü sürtünmesi ve sert kilit tıkı',
      motionDescription:
        '0,0–0,6 sn el sürgüye temas eder; 0,6–1,8 sn pirinç sürgü sağa kayar; 1,8–2,8 sn sabit tutma.',
      continuityNote: 'Oda kapısı artık sürgülü durumda.',
    },
    {
      id: 'shot-5',
      code: 'S02-P01',
      chapter: 'II. BÖLÜM: SİSİN ARDINDAN',
      duration: 4.5,
      environmentId: 'env-courtyard',
      shotType: 'WS',
      characterIds: ['char-defne'],
      primaryCharacterId: 'char-defne',
      characterPosition: 'center',
      facing: 'front',
      emotion: 'anxious',
      motionType: 'walk',
      easing: 'ease-in-out',
      gazeTarget: 'camera',
      blinkMode: 'normal',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: true,
      cameraMove: 'truck-right',
      cameraIntensity: 0.45,
      keyLightSide: 'left',
      transitionIn: 'dissolve',
      speakerLabel: '',
      subtitle: 'Rıhtımda sis, kendi adımlarını bile yutuyordu.',
      highlightWords: ['sis,'],
      foleyNote: 'Islak taşta ağır adım sesleri ve kıyı rüzgârı',
      motionDescription:
        'İki yapı arasında 5 katmanlı paralaks kaydırma; Defne temkinli hızda (1,1 adım/sn) ilerler, her nefeste soğuk buhar çıkar.',
      continuityNote: 'Sıcak iç mekândan soğuk gece dış mekâna geçiş. Ay ışığı soldan gelir.',
    },
    {
      id: 'shot-6',
      code: 'S02-P02',
      chapter: 'II. BÖLÜM: SİSİN ARDINDAN',
      duration: 3.0,
      environmentId: 'env-courtyard',
      shotType: 'INSERT_LEGS',
      characterIds: ['char-defne'],
      primaryCharacterId: 'char-defne',
      characterPosition: 'center',
      facing: 'right_34',
      emotion: 'fear',
      motionType: 'walk',
      easing: 'linear',
      gazeTarget: 'right',
      blinkMode: 'none',
      decoupledShadow: false,
      showSweat: false,
      showTears: false,
      showBreath: false,
      cameraMove: 'truck-right',
      cameraIntensity: 0.6,
      keyLightSide: 'left',
      transitionIn: 'cut',
      speakerLabel: '',
      subtitle: 'Fakat her adımdan sonra ikinci bir yankı geliyordu.',
      highlightWords: ['ikinci'],
      foleyNote: 'Çift ritimli taş adım sesi ve rüzgâr',
      motionDescription:
        '3-segmentli diz-ayak döngüsü kayan taş zemine birebir kilitli (sıfır foot sliding); 1,5 adım/sn tempo.',
      continuityNote: 'Defne soldan sağa doğru taş avluyu geçer.',
    },
    {
      id: 'shot-7',
      code: 'S02-P03',
      chapter: 'II. BÖLÜM: SİSİN ARDINDAN',
      duration: 4.4,
      environmentId: 'env-room',
      paletteOverrideId: 'cold-int',
      shotType: 'MS',
      characterIds: ['char-salih'],
      primaryCharacterId: 'char-salih',
      characterPosition: 'left',
      facing: 'right_34',
      emotion: 'fear',
      motionType: 'hand_hold_lantern',
      easing: 'ease-in-out',
      gazeTarget: 'right',
      blinkMode: 'single_at_end',
      decoupledShadow: true,
      showSweat: true,
      showTears: false,
      showBreath: true,
      cameraMove: 'push-in',
      cameraIntensity: 0.5,
      keyLightSide: 'right',
      transitionIn: 'cut',
      speakerLabel: 'SALİH',
      subtitle: 'Arkadaki duvara sakın bakma.',
      highlightWords: ['sakın', 'bakma.'],
      foleyNote: 'Düşük uğultu dronesu yükselir, fener hafifçe tıklar',
      motionDescription:
        'Salih neredeyse donuk şekilde feneri tutar; arka duvardaki bağımsız gölge kendi başına yavaşça sağa doğru hareket eder.',
      continuityNote: 'Lamba kısıldığı için soğuk taş palete geçildi. Bağımsız gölge aktif.',
    },
    {
      id: 'shot-8',
      code: 'S02-P04',
      chapter: 'II. BÖLÜM: SİSİN ARDINDAN',
      duration: 3.2,
      environmentId: 'env-courtyard',
      paletteOverrideId: 'cold-moon',
      shotType: 'ECU_EYE',
      characterIds: ['char-defne'],
      primaryCharacterId: 'char-defne',
      characterPosition: 'center',
      facing: 'front',
      emotion: 'shock',
      motionType: 'head_turn',
      easing: 'fast-out',
      gazeTarget: 'camera',
      blinkMode: 'none',
      decoupledShadow: false,
      showSweat: true,
      showTears: false,
      showBreath: false,
      cameraMove: 'push-in',
      cameraIntensity: 0.7,
      keyLightSide: 'left',
      transitionIn: 'fade-black',
      speakerLabel: '',
      subtitle: 'Kule ışığı yandığında avlu boş değildi.',
      highlightWords: ['boş', 'değildi.'],
      foleyNote: '0,4 sn tam sessizlik → ardından derin tek darbe',
      motionDescription:
        '0,0–1,4 sn göz bebekleri sabit ve kırpmadan büyür; 1,4–3,2 sn ani yakınlaşma ile donuk kalış.',
      continuityNote: 'Bölüm kapanış kancası. 0 kırpma kuralı uygulanır.',
    },
  ];

  return {
    id: 'proj-lighthouse-demo',
    title: 'Fener Bekçisinin Defteri',
    logline:
      '1920’lerin sisli bir kıyı fenerinde eksik bir seyir sayfasını arayan haritacı, fenerin yirmi yıl önce neden söndüğünü keşfeder.',
    format: '16:9',
    fps: 30,
    genre: 'Atmosferik Gizem',
    hookNote: 'İlk 3 saniyede titreyen el ve yirmi yıllık eksik tarih ile soğuk açılış.',
    chapters: ['I. BÖLÜM: EKSİK SAYFA', 'II. BÖLÜM: SİSİN ARDINDAN'],
    characters,
    environments,
    shots,
    activeStage: 4,
    updatedAt: new Date().toISOString(),
  };
}

export function createNewShot(project: StudioProject, afterIndex?: number): ShotDef {
  const num = project.shots.length + 1;
  const code = `S0${Math.max(1, Math.ceil(num / 4))}-P0${((num - 1) % 4) + 1}`;
  const refShot =
    afterIndex !== undefined && project.shots[afterIndex]
      ? project.shots[afterIndex]
      : project.shots[project.shots.length - 1];
  const envId = refShot?.environmentId || project.environments[0]?.id || '';
  const charId = refShot?.primaryCharacterId || project.characters[0]?.id || '';

  return {
    id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    code,
    chapter: refShot?.chapter || 'I. BÖLÜM: YENİ SAHNE',
    duration: project.format === '9:16' ? 3.2 : 4.2,
    environmentId: envId,
    shotType: 'MCU',
    characterIds: charId ? [charId] : [],
    primaryCharacterId: charId,
    characterPosition: 'center',
    facing: 'front',
    emotion: 'neutral',
    motionType: 'idle',
    easing: 'ease-in-out',
    gazeTarget: 'camera',
    blinkMode: 'normal',
    decoupledShadow: false,
    showSweat: false,
    showTears: false,
    showBreath: false,
    cameraMove: 'push-in',
    cameraIntensity: 0.3,
    keyLightSide: refShot?.keyLightSide || 'right',
    transitionIn: 'cut',
    speakerLabel: '',
    subtitle: 'Yeni plan altyazısını buraya yazın.',
    highlightWords: [],
    foleyNote: 'Düşük oda tonu',
    motionDescription:
      '0,0–4,0 sn yavaş nefes döngüsü (%1), 2,5 sn tek göz kırpma; kamera %100 → %106 yaklaşır.',
    continuityNote: 'Önceki plandan ışık yönü ve kıyafet korunur.',
  };
}

export function createNewCharacter(index: number): CharacterDef {
  const code = `KAR-${String(index + 1).padStart(2, '0')}`;
  return {
    id: `char-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    code,
    name: `Karakter ${index + 1}`,
    role: 'Yan karakter',
    archetype: 'adult_male',
    headRatio: 1.0,
    shoulderWidth: 1.0,
    neckLength: 1.05,
    skinTone: '#BFA089',
    shadowTint: '#624838',
    hairStyle: 'angular_short',
    hairColor: '#2E2926',
    facialHair: 'none',
    distinctiveMark: 'none',
    outfitColor: '#3E4349',
    outfitAccent: '#7A6B5C',
    outfitPattern: 'solid',
    uncanny: false,
    voice: 'Fenrir',
    tokenSummary: 'Düzlemli mat yüz, sade geometrik kıyafet, kontursuz 2.5D kukla.',
  };
}

export function createNewEnvironment(index: number): EnvironmentDef {
  const code = `MEK-${String(index + 1).padStart(2, '0')}`;
  return {
    id: `env-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    code,
    name: `Mekân ${index + 1}`,
    layout: 'corridor_1pt',
    paletteId: 'cold-int',
    fgFrame: 'doorframe',
    floorPlanNote: '1-noktalı simetrik perspektif, gölge düşümü için geniş boş duvar.',
    propList: 'Ahşap kapı, duvar askısı, zemin taşları',
    particleType: 'dust',
    hasGodRays: false,
    hasFlicker: false,
  };
}

export function getPaletteById(id?: string) {
  return COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES[6];
}

export function buildShotMasterPrompt(
  project: StudioProject,
  shot: ShotDef,
  includeEnStyle = true,
): string {
  const env = project.environments.find((e) => e.id === shot.environmentId);
  const palette = getPaletteById(shot.paletteOverrideId || env?.paletteId);
  const chars = shot.characterIds
    .map((id) => project.characters.find((c) => c.id === id))
    .filter((c): c is CharacterDef => Boolean(c));
  const charDesc = chars.length
    ? chars.map((c) => `${c.code} (${c.name} — ${c.tokenSummary})`).join(' | ')
    : 'Karaktersiz plan';

  const lines = [
    `### PLAN: ${shot.code} | BÖLÜM: ${shot.chapter} | SÜRE: ${shot.duration.toFixed(1)} sn | FORMAT: ${project.format}`,
    '',
    `1. Karakter Görünümü: ${charDesc}`,
    `2. Sahnedeki Konum: ${shot.characterPosition} bölge, yön: ${shot.facing}, bakış: ${shot.gazeTarget}.`,
    `3. Yapılan Hareket (Ne): ${MOTION_LABELS[shot.motionType]}${shot.decoupledShadow ? ' + arka duvarda bağımsız hareket eden gölge' : ''}.`,
    `4. Hareket Mekaniği (Nasıl): ${shot.motionDescription} (Easing: ${shot.easing}, göz kırpma: ${shot.blinkMode}).`,
    `5. Yüz İfadesi: ${EMOTION_LABELS[shot.emotion]}${shot.showSweat ? ', ter damlası' : ''}${shot.showTears ? ', gözyaşı' : ''}${shot.showBreath ? ', soğuk nefes buharı' : ''}.`,
    `6. Beden Dili: Kontrollü ve ekonomik 2.5D kukla duruşu; baş vurgusu ±2°–6° sınırında.`,
    `7. Mekân Özellikleri: ${env ? `${env.code} (${env.name}, ${LAYOUT_LABELS[env.layout]})` : 'Belirsiz'}; ${env?.floorPlanNote || ''} Proplar: ${env?.propList || 'yok'}.`,
    `8. Kamera Açısı ve Ölçeği: ${SHOT_TYPE_LABELS[shot.shotType]}, göz hizası, düz cephesel 2.5D derinlik.`,
    `9. Kamera Hareketi: ${CAMERA_LABELS[shot.cameraMove]} (şiddet: ${Math.round(shot.cameraIntensity * 100)}%).`,
    `10. Işıklandırma ve Renk Modu: ${palette.name} (${palette.shadowHex} / ${palette.midHex} / ${palette.hiHex}), ana ışık yönü: ${shot.keyLightSide}, yarım-yüz gölge, ince rim light${env?.hasFlicker ? ', hafif flicker' : ''}${env?.hasGodRays ? ', hacimsel ışık huzmesi' : ''}.`,
    `11. Başlangıç ve Bitiş / Geçiş: Giriş geçişi: ${TRANSITION_LABELS[shot.transitionIn]}. Altyazı: "${shot.subtitle || '—'}" | Foley: ${shot.foleyNote || '—'}.`,
    `12. Devamlılık Notu: ${shot.continuityNote || 'Kıyafet, ışık yönü ve bakış aksı korunur.'}`,
    '',
    `[STİL BLOĞU TR] ${STYLE_BLOCK_TR}`,
  ];
  if (includeEnStyle) {
    lines.push('', `[STYLE BLOCK EN] ${STYLE_BLOCK_EN}`);
  }
  return lines.join('\n');
}

export function buildCharacterSheetPrompt(char: CharacterDef): string {
  return `${char.code} (${char.name}) karakter referans sayfası, 16:9 yatay. Aynı karakterin yan yana üç görünümü: tam cephe (0°), hafif üç çeyrek (25°) ve tam arka (180°). Düz nötr koyu-orta gri arka plan (#3A3D42). Tanım: ${char.tokenSummary} Cilt: ${char.skinTone}, gölge: ${char.shadowTint}, kıyafet: ${char.outfitColor} / ${char.outfitAccent} (${char.outfitPattern}). Oranlar: uzun dar boyun (${char.neckLength.toFixed(2)}), omuz (${char.shoulderWidth.toFixed(2)}), kafa (${char.headRatio.toFixed(2)}). Yüz ifadesi tamamen nötr, gözler karşıya bakıyor${char.uncanny ? ' (tekinsiz, 0 kırpma)' : ''}. Alt köşede yüksek detaylı yarı-gerçekçi sağ el (açık ve kavrama pozu).\n\n${STYLE_BLOCK_EN}`;
}

export function buildEnvironmentSheetPrompt(env: EnvironmentDef): string {
  const palette = getPaletteById(env.paletteId);
  return `${env.code} (${env.name}) boş sahne arka planı, karaktersiz. Düzen: ${LAYOUT_LABELS[env.layout]}. Plan: ${env.floorPlanNote} Proplar: ${env.propList}. Ön plan çerçeve: ${env.fgFrame}. Partikül: ${env.particleType}. Palet: ${palette.name} (${palette.shadowHex} / ${palette.midHex} / ${palette.hiHex}).\n\n${STYLE_BLOCK_EN}`;
}

export function buildAllPromptsMarkdown(project: StudioProject): string {
  const totalSec = project.shots.reduce((acc, s) => acc + s.duration, 0);
  const parts: string[] = [
    `# ${project.title}`,
    '',
    `> ${project.logline}`,
    '',
    `- **Format:** ${project.format} · **FPS:** ${project.fps} · **Tür:** ${project.genre} · **Toplam Plan:** ${project.shots.length} · **Toplam Süre:** ${totalSec.toFixed(1)} sn`,
    `- **Açılış Kancası:** ${project.hookNote}`,
    '',
    '## 1. Karakter Referans Promptları',
    '',
    ...project.characters.flatMap((c) => [`### ${c.code} — ${c.name}`, '', buildCharacterSheetPrompt(c), '']),
    '## 2. Mekân / Arka Plan Promptları',
    '',
    ...project.environments.flatMap((e) => [`### ${e.code} — ${e.name}`, '', buildEnvironmentSheetPrompt(e), '']),
    '## 3. Plan Listesi (12 Alanlı Ana Promptlar)',
    '',
    ...project.shots.flatMap((s) => [buildShotMasterPrompt(project, s, true), '', '---', '']),
  ];
  return parts.join('\n');
}

export function runContinuityAudit(project: StudioProject): ContinuityIssue[] {
  const issues: ContinuityIssue[] = [];
  const targetMax = project.format === '9:16' ? 5.5 : 7.5;
  let nonCutCount = 0;

  project.shots.forEach((shot, i) => {
    const prev = i > 0 ? project.shots[i - 1] : null;
    if (i > 0 && shot.transitionIn !== 'cut') nonCutCount += 1;

    if (shot.duration > targetMax) {
      issues.push({
        id: `dur-${shot.id}`,
        shotId: shot.id,
        shotCode: shot.code,
        severity: 'uyari',
        category: 'Tempo / ASL',
        message: `${shot.duration.toFixed(1)} sn süresi ${project.format} önerilen üst sınırı (${targetMax.toFixed(1)} sn) aşıyor.`,
      });
    }

    if (shot.duration < 0.8) {
      issues.push({
        id: `short-${shot.id}`,
        shotId: shot.id,
        shotCode: shot.code,
        severity: 'bilgi',
        category: 'Tempo / ASL',
        message: `${shot.duration.toFixed(1)} sn çok kısa; yalnızca ani şok kesmesi için önerilir.`,
      });
    }

    if (shot.highlightWords.length > 2) {
      issues.push({
        id: `hl-${shot.id}`,
        shotId: shot.id,
        shotCode: shot.code,
        severity: 'uyari',
        category: 'Altyazı',
        message: `Cümle başına en fazla 2 kırmızı vurgu kelimesi önerilir (şu an ${shot.highlightWords.length}).`,
      });
    }

    if (shot.motionType === 'talk' && !shot.subtitle.trim()) {
      issues.push({
        id: `sub-${shot.id}`,
        shotId: shot.id,
        shotCode: shot.code,
        severity: 'uyari',
        category: 'Konuşma',
        message: 'Konuşma hareketi seçili ancak altyazı metni boş.',
      });
    }

    if (shot.characterIds.length > 0 && !project.characters.some((c) => c.id === shot.primaryCharacterId)) {
      issues.push({
        id: `char-${shot.id}`,
        shotId: shot.id,
        shotCode: shot.code,
        severity: 'uyari',
        category: 'Varlık',
        message: 'Birincil karakter listede bulunamıyor.',
      });
    }

    if (prev && prev.environmentId === shot.environmentId && prev.transitionIn === 'cut' && shot.transitionIn === 'cut') {
      if (prev.keyLightSide !== shot.keyLightSide) {
        issues.push({
          id: `light-${shot.id}`,
          shotId: shot.id,
          shotCode: shot.code,
          severity: 'uyari',
          category: 'Işık Yönü',
          message: `Aynı mekânda kesintisiz kesmede ışık yönü ${prev.keyLightSide} → ${shot.keyLightSide} değişti.`,
        });
      }

      if (
        prev.primaryCharacterId &&
        shot.primaryCharacterId &&
        prev.primaryCharacterId !== shot.primaryCharacterId &&
        (prev.gazeTarget === 'left' || prev.gazeTarget === 'right') &&
        prev.gazeTarget === shot.gazeTarget
      ) {
        issues.push({
          id: `axis-${shot.id}`,
          shotId: shot.id,
          shotCode: shot.code,
          severity: 'uyari',
          category: '180° Bakış Aksı',
          message: `Karşılıklı planda iki karakter de aynı yöne (${shot.gazeTarget}) bakıyor.`,
        });
      }
    }
  });

  if (project.shots.length >= 4 && nonCutCount / (project.shots.length - 1) > 0.3) {
    issues.push({
      id: 'cut-ratio',
      shotId: project.shots[0].id,
      shotCode: 'GENEL',
      severity: 'bilgi',
      category: 'Kurgu',
      message: `Kesme dışı geçiş oranı yüksek (%${Math.round((nonCutCount / (project.shots.length - 1)) * 100)}). Kılavuzda geçişlerin çoğu sert kesmedir.`,
    });
  }

  return issues;
}
