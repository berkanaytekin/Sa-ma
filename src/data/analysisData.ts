export interface ComparisonRow {
  metric: string;
  refA: string;
  refB: string;
  evidence: 'GÖZLEM' | 'ÇIKARIM' | 'GÖZLEM / ÇIKARIM';
}

export const VIDEO_COMPARISON: ComparisonRow[] = [
  { metric: 'En-boy oranı', refA: '9:16 (dikey)', refB: '16:9 (yatay)', evidence: 'GÖZLEM' },
  { metric: 'İncelenen akış çözünürlüğü', refA: '360 × 640 px', refB: '640 × 360 px', evidence: 'GÖZLEM' },
  { metric: 'Hedef ana üretim çözünürlüğü', refA: '1080 × 1920 px', refB: '1920 × 1080 px', evidence: 'ÇIKARIM' },
  { metric: 'Taşıyıcı kare hızı', refA: '30 fps (4.546 kare)', refB: '30 fps (21.519 kare)', evidence: 'GÖZLEM' },
  { metric: 'Toplam süre', refA: '151,57 sn (02:31)', refB: '717,36 sn (11:57)', evidence: 'GÖZLEM' },
  { metric: 'Renk uzayı', refA: 'bt709, yuv420p', refB: 'smpte170m / bt709', evidence: 'GÖZLEM' },
  { metric: 'Ses akışı', refA: 'AAC 48 kHz · 192 kbps', refB: 'AAC 44,1 kHz · 96 kbps', evidence: 'GÖZLEM' },
  { metric: 'Ort. / tepe ses şiddeti', refA: '-17,8 dB / -1,6 dB', refB: '-18,0 dB / -0,1 dB', evidence: 'GÖZLEM' },
  { metric: 'Majör kesme sayısı', refA: '40 (~48–52 toplam)', refB: '145 (~160–175 toplam)', evidence: 'GÖZLEM / ÇIKARIM' },
  { metric: 'Ortalama plan süresi (ASL)', refA: '~2,9–3,7 sn', refB: '4,91 sn (medyan 4,40 sn)', evidence: 'GÖZLEM / ÇIKARIM' },
  { metric: 'Siyah kare (≥0,08 sn)', refA: '3 adet', refB: '6 adet', evidence: 'GÖZLEM' },
];

export type PaletteGroup = 'tumu' | 'sicak' | 'soguk' | 'ozel';

export interface PaletteEntry {
  id: string;
  name: string;
  group: Exclude<PaletteGroup, 'tumu'>;
  groupLabel: string;
  luminance: number;
  saturation: number;
  darkPct: number;
  midPct: number;
  hiPct: number;
  shadowHex: string;
  midHex: string;
  hiHex: string;
  shadowClass: string;
  midClass: string;
  hiClass: string;
  usage: string;
}

export const COLOR_PALETTES: PaletteEntry[] = [
  {
    id: 'warm-hearth',
    name: 'Sıcak İç Mekân (Ateş)',
    group: 'sicak',
    groupLabel: 'Sıcak',
    luminance: 13.1,
    saturation: 68.1,
    darkPct: 76.7,
    midPct: 23.0,
    hiPct: 0.3,
    shadowHex: '#2B130A',
    midHex: '#5C3723',
    hiHex: '#8E857F',
    shadowClass: 'bg-sw-warm-hearth-s',
    midClass: 'bg-sw-warm-hearth-m',
    hiClass: 'bg-sw-warm-hearth-h',
    usage: 'Ev içi toplanma, samimi gerilim ve gece sohbetleri',
  },
  {
    id: 'warm-port',
    name: 'Sıcak Portre (Yakın Lamba)',
    group: 'sicak',
    groupLabel: 'Sıcak',
    luminance: 18.5,
    saturation: 67.9,
    darkPct: 67.1,
    midPct: 24.6,
    hiPct: 8.3,
    shadowHex: '#23150A',
    midHex: '#6F4626',
    hiHex: '#CB8F58',
    shadowClass: 'bg-sw-warm-port-s',
    midClass: 'bg-sw-warm-port-m',
    hiClass: 'bg-sw-warm-port-h',
    usage: 'Yakın plan diyalog, uyarı ve dramatik itiraf anları',
  },
  {
    id: 'warm-lamp',
    name: 'Sıcak Aydınlık (Tezgâh)',
    group: 'sicak',
    groupLabel: 'Sıcak',
    luminance: 43.9,
    saturation: 54.5,
    darkPct: 16.3,
    midPct: 41.4,
    hiPct: 42.3,
    shadowHex: '#27180D',
    midHex: '#74532D',
    hiHex: '#C4A56D',
    shadowClass: 'bg-sw-warm-lamp-s',
    midClass: 'bg-sw-warm-lamp-m',
    hiClass: 'bg-sw-warm-lamp-h',
    usage: 'Sahte güven hissi ve sıcak iç mekân geçişleri',
  },
  {
    id: 'warm-fog',
    name: 'Sıcak Sisli Dış Koridor',
    group: 'sicak',
    groupLabel: 'Sıcak',
    luminance: 23.6,
    saturation: 48.9,
    darkPct: 46.2,
    midPct: 46.0,
    hiPct: 7.8,
    shadowHex: '#261B12',
    midHex: '#614934',
    hiHex: '#A98C71',
    shadowClass: 'bg-sw-warm-fog-s',
    midClass: 'bg-sw-warm-fog-m',
    hiClass: 'bg-sw-warm-fog-h',
    usage: 'Puslu gece sokağı, uzak silüet ve gizem kurulumu',
  },
  {
    id: 'warm-neut',
    name: 'Sıcak-Nötr Kapalı Mekân',
    group: 'sicak',
    groupLabel: 'Sıcak',
    luminance: 33.7,
    saturation: 37.1,
    darkPct: 19.3,
    midPct: 64.6,
    hiPct: 16.1,
    shadowHex: '#2F1C15',
    midHex: '#655144',
    hiHex: '#AB9987',
    shadowClass: 'bg-sw-warm-neut-s',
    midClass: 'bg-sw-warm-neut-m',
    hiClass: 'bg-sw-warm-neut-h',
    usage: 'Yarı aydınlık kapalı çalışma alanı ve depo sahneleri',
  },
  {
    id: 'cold-int',
    name: 'Soğuk Kapalı Mekân',
    group: 'soguk',
    groupLabel: 'Soğuk',
    luminance: 20.0,
    saturation: 31.4,
    darkPct: 59.4,
    midPct: 30.1,
    hiPct: 10.5,
    shadowHex: '#0F1011',
    midHex: '#5A524A',
    hiHex: '#9E968A',
    shadowClass: 'bg-sw-cold-int-s',
    midClass: 'bg-sw-cold-int-m',
    hiClass: 'bg-sw-cold-int-h',
    usage: 'Nemli taş mekân, klostrofobi ve tedirginlik',
  },
  {
    id: 'cold-night',
    name: 'Soğuk Gece Dış (Koyu)',
    group: 'soguk',
    groupLabel: 'Soğuk',
    luminance: 11.6,
    saturation: 34.2,
    darkPct: 89.1,
    midPct: 8.7,
    hiPct: 2.2,
    shadowHex: '#12161C',
    midHex: '#3A4C58',
    hiHex: '#95A4A9',
    shadowClass: 'bg-sw-cold-night-s',
    midClass: 'bg-sw-cold-night-m',
    hiClass: 'bg-sw-cold-night-h',
    usage: 'Gece girişi ve bilinmeyene adım anları',
  },
  {
    id: 'cold-snow',
    name: 'Soğuk Gece Dış (Açık/Kar)',
    group: 'soguk',
    groupLabel: 'Soğuk',
    luminance: 25.9,
    saturation: 32.6,
    darkPct: 28.1,
    midPct: 71.5,
    hiPct: 0.3,
    shadowHex: '#1A1E2B',
    midHex: '#484F67',
    hiHex: '#88848A',
    shadowClass: 'bg-sw-cold-snow-s',
    midClass: 'bg-sw-cold-snow-m',
    hiClass: 'bg-sw-cold-snow-h',
    usage: 'Geniş dış plan kurulumu ve mekânsal izolasyon',
  },
  {
    id: 'cold-moon',
    name: 'Soğuk Ay Işığı (Gece/Uyku)',
    group: 'soguk',
    groupLabel: 'Soğuk',
    luminance: 9.2,
    saturation: 34.0,
    darkPct: 80.6,
    midPct: 16.9,
    hiPct: 2.5,
    shadowHex: '#080504',
    midHex: '#5A5657',
    hiHex: '#8C9196',
    shadowClass: 'bg-sw-cold-moon-s',
    midClass: 'bg-sw-cold-moon-m',
    hiClass: 'bg-sw-cold-moon-h',
    usage: 'Gece uyanma ve sessiz tehdit sahneleri',
  },
  {
    id: 'cold-day',
    name: 'Soğuk Kapalı Gündüz',
    group: 'soguk',
    groupLabel: 'Soğuk',
    luminance: 35.0,
    saturation: 19.8,
    darkPct: 0.2,
    midPct: 95.9,
    hiPct: 4.0,
    shadowHex: '#272D35',
    midHex: '#505764',
    hiHex: '#8C96A6',
    shadowClass: 'bg-sw-cold-day-s',
    midClass: 'bg-sw-cold-day-m',
    hiClass: 'bg-sw-cold-day-h',
    usage: 'Ertesi gün, soğuk sonuç ve kapanış',
  },
  {
    id: 'dawn',
    name: 'Şafak / Sabah (Hüzün)',
    group: 'ozel',
    groupLabel: 'Özel',
    luminance: 40.6,
    saturation: 24.3,
    darkPct: 32.2,
    midPct: 24.4,
    hiPct: 43.4,
    shadowHex: '#140E0D',
    midHex: '#685760',
    hiHex: '#C2A9B0',
    shadowClass: 'bg-sw-dawn-s',
    midClass: 'bg-sw-dawn-m',
    hiClass: 'bg-sw-dawn-h',
    usage: 'Kayıp sonrası çözülme ve duygusal soğuma',
  },
  {
    id: 'shock',
    name: 'Ani Şok Flaşı',
    group: 'ozel',
    groupLabel: 'Özel',
    luminance: 6.6,
    saturation: 75.2,
    darkPct: 88.4,
    midPct: 11.6,
    hiPct: 0.0,
    shadowHex: '#000D0B',
    midHex: '#0C5044',
    hiHex: '—',
    shadowClass: 'bg-sw-shock-s',
    midClass: 'bg-sw-shock-m',
    hiClass: 'bg-sw-shock-h',
    usage: '0,15–0,40 sn süreli ani görsel darbe / zirve kesmesi',
  },
];

export interface MovementItem {
  id: string;
  title: string;
  evidence: string;
  bodyParts: string;
  speed: string;
  easing: string;
  feel: string;
  centerOfGravity: string;
  reusability: string;
}

export const MOVEMENT_MATRIX: MovementItem[] = [
  {
    id: 'walk',
    title: 'Yürüme (3 ölçekli)',
    evidence: 'GÖZLEM',
    bodyParts: 'Uzakta makas bacak veya tek gövde; ortada üst gövde; yakında 3-segmentli bacak-diz-ayak.',
    speed: '1,2–1,8 adım/sn (temkinli: 0,8–1,1 adım/sn; 1 döngü ~34–48 kare).',
    easing: 'Doğalda 0,3 sn Ease-In-Out; uzun etekli tekinsiz geçişte doğrusal (Linear) kayma.',
    feel: 'Uzakta sade/hafif mekanik, yakında doğal-kontrollü, olağandışı figürde süzülen.',
    centerOfGravity: 'Yakında her adımda %1,5–%3 boy dikey salınım; uzakta ayak izi + foley ile desteklenir.',
    reusability: '40 karelik sabit şablon; time-stretch (%80–%130) ve sıfır foot-sliding eşlemesi.',
  },
  {
    id: 'run',
    title: 'Koşma (bölünmüş kesme)',
    evidence: 'GÖZLEM',
    bodyParts: 'İki ayrı plan: (a) yalnızca diz altı/ayaklar; (b) yalnızca nefes nefese yüz ve omuzlar.',
    speed: '2,8–3,8 adım/sn (1 döngü ~16–22 kare).',
    easing: 'Hareket ortasından sert kesmeyle giriş; bitişte sarsıntılı yüze hızlı kesme.',
    feel: 'Hafif sertleştirilmiş stilize; hız algısı kayan zemin ve partiküllerle verilir.',
    centerOfGravity: 'Gövde ~12°–18° öne eğik; yüz planında saniyede ~3 kez ±4–8 px dikey sarsıntı.',
    reusability: '1,5–2,0 sn alt-bacak döngüsü + 1,5–2,0 sn yüz planı eşleştirmesi.',
  },
  {
    id: 'lipsync',
    title: 'Konuşma (ağız / viseme)',
    evidence: 'GÖZLEM / ÇIKARIM',
    bodyParts: 'Mouth_Switch katmanı ve %1–%2 çok hafif çene esnemesi.',
    speed: 'Aktif konuşmada 8–15 viseme/sn (her poz 2–4 kare tutulur).',
    easing: 'Anlık hold keyframe veya 1 kare cross-fade; cümle sonunda 0,15 sn içinde kapanış.',
    feel: 'Ekonomik ve hafif stilize/mekanik; aşırı dudak abartısı yok.',
    centerOfGravity: 'Değişmez.',
    reusability: 'Tüm karakterlerde aynı 6–8 pozluk standart viseme haritası.',
  },
  {
    id: 'talk-head',
    title: 'Konuşma (baş ve gövde)',
    evidence: 'GÖZLEM',
    bodyParts: 'Baş (rotasyon + minimal posY), omuz ve üst gövde (hafif scaleY).',
    speed: 'Yavaş salınım 0,5–1,2 sn; vurgulu kelimede 0,25–0,40 sn mikro eğim.',
    easing: 'Yumuşak Ease-In-Out; cümle sonunda kısa tutma (hold).',
    feel: 'Doğal ve son derece kısıtlı (±2°–6° rotasyon sınırı).',
    centerOfGravity: 'Sabit; yalnızca öfke/kararlılıkta üst gövde %100 → %102,5 öne yüklenir.',
    reusability: 'Cümle başına en fazla 1–2 belirgin baş vurgusu.',
  },
  {
    id: 'gestures',
    title: 'El ve kol jestleri',
    evidence: 'GÖZLEM',
    bodyParts: 'Önkol ve el (dirsek pivotlu); üst kol çoğu zaman kadraj kenarında veya sabit.',
    speed: 'Kaldırma 0,4–0,7 sn, tutma 0,8–1,8 sn, indirme 0,5–0,8 sn.',
    easing: 'Ease-In-Out; zirvede 1–2 px yumuşak oturma.',
    feel: 'Tiyatral-ekonomik ve hafif kukla hisli.',
    centerOfGravity: 'Jest tarafındaki omuz 2–4 px hafif yükselir.',
    reusability: 'Tek el jesti + uzun tutma; iki kolu aynı anda sürekli oynatma.',
  },
  {
    id: 'props',
    title: 'Nesne tutma / kullanma',
    evidence: 'GÖZLEM',
    bodyParts: 'İzole önkol + yüksek detaylı el (Hand_Switch) + parent bağlı prop.',
    speed: 'Uzanma 0,5–1,0 sn, temas duraksaması 0,15 sn, eylem 0,4–1,2 sn (korkuda 1,5–2,5 sn).',
    easing: 'Uzanma Ease-Out, temasta duraksama + foley, korkuda 10–14 Hz 2–4 px wiggle.',
    feel: 'Net, anlaşılır ve hafif mekanik (Open → Grip swap).',
    centerOfGravity: 'Ağır nesnede yavaş kalkış (0,2 sn), bırakmada Ease-In hızlanma.',
    reusability: 'Her kritik etkileşim ayrı ECU/insert planına bölünür.',
  },
  {
    id: 'sit-stand',
    title: 'Oturma ve ayağa kalkma',
    evidence: 'BELİRSİZ / GÖZLEM',
    bodyParts: 'Üst gövde veya tüm gövde katmanı; tam eklem bükülmesi gözlemlenmedi.',
    speed: 'Yükselme/çıkış başlangıcı 0,4–0,8 sn, ardından kesme.',
    easing: 'Cut-on-action (hareket başında sert kesme) veya loş geniş planda kısa dissolve.',
    feel: 'Ekonomik/kestirme; 2.5D rig kısıtına uyumlu.',
    centerOfGravity: 'Kalkış başında hafif öne-yukarı çekiş.',
    reusability: 'Daima iki plana böl: başlangıç → kesme → yeni poz.',
  },
  {
    id: 'turn',
    title: 'Dönme (baş / beden)',
    evidence: 'GÖZLEM',
    bodyParts: 'Hafif dönüşte göz bebekleri + yüz grubu kayması; ani dönüşte tüm baş/gövde.',
    speed: 'Hafif/kalabalık dönüş 0,4–0,8 sn; ani tam dönüş 0,15–0,25 sn.',
    easing: 'Gözler başı 3–5 kare önden izler; ani dönüşte 2–3 kare directional blur + swap.',
    feel: 'Hafif dönüşte doğal, kalabalıkta ürkütücü-mekanik, ani dönüşte keskin.',
    centerOfGravity: 'Ani dönüşte omuzlar hafif yükselir ve bitişte sert sabitlenir.',
    reusability: 'Yavaş 2D scaleX ayna çevirmesinden kesinlikle kaçın.',
  },
  {
    id: 'emotions',
    title: 'Duygusal tepkiler',
    evidence: 'GÖZLEM / BELİRSİZ',
    bodyParts: 'Kaş, göz kapağı, göz bebeği, ağız, baş, omuz + ter/gözyaşı overlay.',
    speed: 'Şok 0,10–0,20 sn → donma 1–2,5 sn; öfke 0,20–0,35 sn; üzüntü 0,8–1,8 sn. (Sevinme gözlemlenmedi.)',
    easing: 'Şokta Fast-Out + hold; üzüntü ve tekinsiz gülümsemede yavaş Ease-In-Out.',
    feel: 'Normalde bastırılmış; zirve jumpscare anında abartılı siyah dikey ağız.',
    centerOfGravity: 'Şokta hafif geri (%98), öfkede ileri (%103), üzüntüde aşağı (+4–8 px).',
    reusability: 'Nötr (0,5 sn) → tepki → uzun tutma (1+ sn) üçlüsü.',
  },
  {
    id: 'listen',
    title: 'Dinleme hareketleri',
    evidence: 'GÖZLEM',
    bodyParts: 'Göz bebekleri, göz kapakları, kaşlar, nefes alan gövde.',
    speed: 'Çok yavaş (2–4 sn nefes, 0,4–0,8 sn bakış kaydırma veya kaş kalkışı).',
    easing: 'Kesintisiz sinüs eğrisi (Ease-In-Out).',
    feel: 'Son derece doğal ve incelikli.',
    centerOfGravity: 'Nefesle ±1–3 px dikey, neredeyse sabit.',
    reusability: 'Her kritik cümlede yalnızca 1 mikro değişiklik ekle.',
  },
  {
    id: 'idle',
    title: 'Hareketsizlik (Idle)',
    evidence: 'GÖZLEM',
    bodyParts: 'Gövde (scaleY), baş (rotasyon/posY), göz kapakları, gevşek saç/kumaş ucu.',
    speed: 'Nefes 3–4,5 sn (%100→%101,5); baş salınımı 4–7 sn (±0,5°–1,5°); kırpma 3–6 sn.',
    easing: 'Dikişsiz sinüs döngüsü (seamless loop).',
    feel: 'Bilinçdışı canlılık; tekinsiz figürde kasten sıfırlanır.',
    centerOfGravity: 'Sabit.',
    reusability: 'Her zaman yavaş kamera + partikül + ışık titremesi ile birlikte çalışır.',
  },
];

export const STYLE_BLOCK_TR = `Kontursuz (0 px dış çizgi) 2.5D hibrit boyalı kukla/cut-out animasyon stili. Düzlemli (planar), hafif köşeli, mat kil/ahşap kukla dokulu yarı-stilize yüzler; ince cilt gözenekleri ve düşük-orta doygunluk. Eller ve alt bacaklar yarı-gerçekçi boyalı/detaylı, gövde ve kıyafetler sade geometrik ve mat dokulu. 3D kamera uzayında katmanlanmış 2D diorama derinliği, ön planda bulanık çerçeveleme, arkada sığ alan derinliği. Düşük anahtarlı (low-key) chiaroscuro aydınlatma, tek yönlü kaynaklı ışık, ince kenar ayrım ışığı (rim light), hafif film greyni, yumuşak vignette. Karikatür konturu, parlak plastik 3D veya anime estetiği yok.`;

export const STYLE_BLOCK_EN = `Lineless 2.5D hybrid painted cut-out puppet animation style, zero black outlines. Semi-stylized planar matte faces with subtle wood/clay-puppet sculpting, fine matte skin texture, muted low-to-mid saturation. Hands and lower limbs are rendered with heightened semi-realistic painted detail, contrasting with simplified geometric matte-textured torsos and clothing. Layered 2D diorama depth with shallow depth of field, dark blurred foreground framing, and soft atmospheric haze. Low-key chiaroscuro motivated lighting, split/Rembrandt face shading, subtle rim light, fine film grain, soft vignette. No ink outlines, no glossy 3D plastic, no anime, no cartoon exaggeration.`;

export interface PromptTemplateDef {
  id: string;
  label: string;
  summary: string;
  build: (v: Record<string, string>) => string;
}

export const PROMPT_FIELDS: Array<{ key: string; label: string; placeholder: string; multiline?: boolean }> = [
  { key: 'planId', label: 'Plan Kodu', placeholder: 'S01-P01' },
  { key: 'format', label: 'Format', placeholder: '16:9' },
  { key: 'duration', label: 'Süre', placeholder: '4,0 sn' },
  { key: 'charCode', label: 'Karakter Kodu', placeholder: 'KAR-01 (Kiyafet_A)' },
  { key: 'envCode', label: 'Mekân Kodu', placeholder: 'MEK-01 (Taş Koridor)' },
  { key: 'shotScale', label: 'Plan Ölçeği', placeholder: 'Orta yakın plan (MCU), göz hizası' },
  { key: 'cameraMove', label: 'Kamera Hareketi', placeholder: 'Slow push-in (%100 → %108)' },
  { key: 'lightMode', label: 'Işık / Renk Modu', placeholder: 'Sıcak Portre (sağ-alt lamba, #23150A / #6F4626 / #CB8F58)' },
  {
    key: 'action',
    label: 'Detaylı Hareket & İfade',
    placeholder:
      '0,0–1,2 sn yavaş nefes (%1) ve nötr dinleme; 1,2–1,5 sn göz bebekleri sola kayar, kaşlar 10° içten yukarı kalkar; 2,8 sn tek 0,16 sn göz kırpma.',
    multiline: true,
  },
];

export const PROMPT_TEMPLATES: PromptTemplateDef[] = [
  {
    id: 'master',
    label: 'Ana Plan (12 Alan)',
    summary: 'Yeni bir sahnenin görsel, hareket, kamera, ışık ve devamlılık bilgisini eksiksiz tanımlar.',
    build: (v) =>
      `### PLAN: ${v.planId || 'S01-P01'} | SÜRE: ${v.duration || '4,0 sn'} | FORMAT: ${v.format || '16:9'}

1. Karakter Görünümü: ${v.charCode || 'KAR-01 (sabit referans tokenı, yüz yapısı, saç/başlık, ayırt edici işaret, Kiyafet_A)'}
2. Sahnedeki Konum: Sol/merkez (üçte bir çizgisi), hafif 25° 3/4 dönük, bakış sağa/objektif yanına; baş yüksekliği karenin %45'i.
3. Yapılan Hareket (Ne): [Tek bir birincil eylem + varsa ikincil mikro eylem]
4. Hareket Mekaniği (Nasıl): ${v.action || '[Vücut parçası, 0,0–X,X sn aralığı, hız, easing, ağırlık merkezi, göz kırpma, nefes döngüsü]'}
5. Yüz İfadesi: [Göz kapakları, göz bebeği yönü, kaş açısı, ağız şekli, ter/gözyaşı/nefes overlay]
6. Beden Dili: [Duruş, omuz gerginliği, baş eğimi, el pozu (ör. 04_Grip)]
7. Mekân Özellikleri: ${v.envCode || 'MEK-01'}; ön planda koyu bulanık çerçeveleme, orta planda net 2–3 prop, arkada geniş boş duvar.
8. Kamera Açısı ve Ölçeği: ${v.shotScale || 'MCU, göz hizası, düz cephesel perspektif'}
9. Kamera Hareketi: ${v.cameraMove || 'Slow push-in (%100 → %108)'}, hafif 2.5D paralaks.
10. Işıklandırma ve Renk Modu: ${v.lightMode || 'Sıcak Portre (sağ-alt fener, #23150A / #6F4626 / #CB8F58)'}, yarım-yüz gölge, ince rim light, hafif flicker, yüzen toz.
11. Başlangıç ve Bitiş Durumu: İlk kare (t=0): [...] | Son kare (t=son): [...] | Geçiş: Sert kesme.
12. Devamlılık Notu: Önceki plandan kıyafet, ışık yönü, bakış aksı ve prop durumu korunur → sonraki plana aktarılır.`,
  },
  {
    id: 'char',
    label: 'Karakter Referans',
    summary: 'Tüm sahnelerde kimliği sabitlemek için 3 açılı karakter referans sayfası.',
    build: (v) =>
      `${v.charCode || 'KAR-01'} karakter referans sayfası, 16:9 yatay. Aynı karakterin yan yana üç görünümü: tam cephe (0°), hafif üç çeyrek (25°) ve tam arka (180°). Düz nötr koyu-orta gri arka plan (#3A3D42). Karakter özellikleri: [yaş, cinsiyet, kafa/çene şekli, boyun oranı, saç/başlık, 1–2 özgün ayırt edici işaret]. Oranlar: uzun dar boyun, [omuz genişliği] omuz, ince konik kollar, sade geometrik [kıyafet seti ve mat renkler]. Yüz ifadesi tamamen nötr, gözler karşıya bakıyor. Yumuşak dengeli nötr aydınlatma (dramatik gölge yok). Alt köşede aynı karakterin yüksek detaylı yarı-gerçekçi sağ eli (açık ve kavrama pozu).`,
  },
  {
    id: 'env',
    label: 'Mekân / Arka Plan',
    summary: '5 katmanlı 2.5D diorama düzeniyle karaktersiz boş sahne arka planı.',
    build: (v) =>
      `${v.envCode || 'MEK-01'} sahne arka planı, ${v.format || '16:9'}, karaktersiz (boş sahne). [Düz cephesel / simetrik 1-noktalı] perspektif. Katmanlar: Çok ön planda koyu bulanık [kapı sövesi / dal / kiriş]; orta planda net [zemin dokusu ve 2–3 sade anlatı prop'u]; arka planda geniş boş [duvar dokusu — gölge düşümü için %40–%60 açık] ve [kapı/pencere açıklığı]; uzak planda sisli [ufuk / gece gökyüzü]. Renk ve ışık modu: ${v.lightMode || 'Soğuk Gece Dış (#1A1E2B / #484F67 / #88848A)'}, yumuşak hacimsel ışık huzmesi, düşük doygunluk.`,
  },
  {
    id: 'still',
    label: 'Ana Kare (Keyframe)',
    summary: 'Image-to-video veya rig animasyonu öncesi tek kare kompozisyon promptu.',
    build: (v) =>
      `${v.shotScale || 'Orta yakın plan (MCU), göz hizası'}, ${v.format || '16:9'}. ${v.charCode || 'KAR-01'} (referansla birebir aynı yüz, saç ve kıyafet) karenin [sol/orta/sağ] tarafında, [cephe / 25° 3/4] dönük, [bakış yönü]. Baş yüksekliği karenin [%45]'i, gözler üst üçte bir çizgisinde. İfade ve beden dili: ${v.action || '[göz/kaş/ağız ve duruş detayı]'}. Mekân: ${v.envCode || 'MEK-01'}, ön planda bulanık çerçeveleme öğesi, arkada hafif bulanık arka plan. Işıklandırma: ${v.lightMode || 'Sıcak Portre'}, yüzün bir yarısı aydınlık, diğer yarısı derin gölgede, ince rim light. Alt güvenli alan altyazı için sakin bırakılmış.`,
  },
  {
    id: 'video',
    label: 'Video / Hareket',
    summary: 'Onaylı ana kareden 30 fps 2.5D hareket üretmek için animasyon promptu.',
    build: (v) =>
      `Referans ana kareden başlayan ${v.duration || '4,0 sn'}, 30 fps 2.5D kukla animasyonu (${v.planId || 'S01-P01'}). ${v.charCode || 'KAR-01'} kimliği, kıyafeti, ışık yönü ve ${v.envCode || 'MEK-01'} düzeni boyunca kesinlikle değişmez. Karakter hareketi: ${v.action || '[0,0–X,X sn arasında hangi uzuv nasıl, hangi hızda ve hangi easing ile hareket eder; ağız konuşuyorsa basamaklı viseme; göz kırpma zamanı; nefes döngüsü]'}. Ekstra gereksiz hareket veya şekil bozulması (morphing) yok. Atmosfer hareketi: yüzen toz/kar/buhar, ışık kaynağında çok hafif titreme. Kamera: ${v.cameraMove || 'Slow push-in (%100 → %108)'}, son derece yumuşak ve sabit. Bitiş: son karede net duruş ve sabit ifade.`,
  },
  {
    id: 'insert',
    label: 'Detay / Insert',
    summary: 'El, alt bacak veya odak nesnesi etkileşimleri için aşırı yakın plan promptu.',
    build: (v) =>
      `Aşırı yakın plan (ECU insert), ${v.format || '16:9'}, ${v.duration || '2,5 sn'}. Odak: [Yalnızca sağ önkol+el / alt bacaklar / hero prop]. El/uzuv yarı-gerçekçi boyalı, belirgin eklem çizgileri ve mat cilt dokusuyla, ${v.charCode || 'KAR-01'}'e ait kumaş/kol ucu. Eylem: ${v.action || '[Başlangıç konumu → hareket yönü, hızı, easing, temas/duraksama anı → bitiş konumu]'}. Arka plan: koyu, güçlü bulanık, sade doku. Işık: ${v.lightMode || 'odak nesnesi üzerinde net sıcak vurgu, çevresi derin gölgede'}. Kamera: ${v.cameraMove || 'Sabit veya çok yavaş push-in'}.`,
  },
];

export interface QcItem {
  id: string;
  category: 'A' | 'B' | 'C' | 'D' | 'E';
  categoryLabel: string;
  text: string;
}

export const QC_ITEMS: QcItem[] = [
  { id: 'a1', category: 'A', categoryLabel: 'Görsel Dil', text: 'Hiçbir karakterde, eşyada veya arka planda siyah/renkli dış kontur yok.' },
  { id: 'a2', category: 'A', categoryLabel: 'Görsel Dil', text: 'Doku zıtlığı tutarlı: eller/alt bacaklar detaylı boyalı, gövde/kıyafetler sade geometrik, yüzler düzlemli mat.' },
  { id: 'a3', category: 'A', categoryLabel: 'Görsel Dil', text: 'Tüm karakterler aynı evrenden görünüyor (göz stili, burun soyutlaması, cilt greyni ve doygunluk tavanı eşit).' },
  { id: 'a4', category: 'A', categoryLabel: 'Görsel Dil', text: 'Parlak/plastik 3D parlama veya aşırı doygun neon renkler yok.' },
  { id: 'a5', category: 'A', categoryLabel: 'Görsel Dil', text: 'Tüm karelerde ince film greyni ve yumuşak vignette tutarlı.' },

  { id: 'b1', category: 'B', categoryLabel: 'Işık ve Renk', text: 'Her ışık kaynağının sahne içi mantıklı bir motivasyonu var (fener, pencere, ay, ateş vb.).' },
  { id: 'b2', category: 'B', categoryLabel: 'Işık ve Renk', text: 'Dramatik ve gece sahneleri gerçekten düşük anahtarlı (%10–%35 ortalama parlaklık).' },
  { id: 'b3', category: 'B', categoryLabel: 'Işık ve Renk', text: 'Sıcak–soğuk renk kontrastı anlatıyı destekliyor.' },
  { id: 'b4', category: 'B', categoryLabel: 'Işık ve Renk', text: 'Koyu arka plan önündeki karakterler ince rim light veya ton farkıyla net ayrılıyor.' },
  { id: 'b5', category: 'B', categoryLabel: 'Işık ve Renk', text: 'Altyazı bölgesi (9:16 alt %22, 16:9 alt %14) kritik yüz/el/nesne detayını kapatmıyor.' },

  { id: 'c1', category: 'C', categoryLabel: 'Hareket ve Mimik', text: 'Hiçbir plan tamamen donuk değil (3+1 kuralı: karakter + kamera + atmosfer aktif).' },
  { id: 'c2', category: 'C', categoryLabel: 'Hareket ve Mimik', text: 'Aynı karede birbiriyle yarışan iki büyük eylem yok.' },
  { id: 'c3', category: 'C', categoryLabel: 'Hareket ve Mimik', text: 'Konuşma sırasında ağız hareketi sese senkron; baş vurgusu kısıtlı ve doğal (±2°–6°).' },
  { id: 'c4', category: 'C', categoryLabel: 'Hareket ve Mimik', text: 'Yürüme planlarında ayak kayması (foot sliding) yok.' },
  { id: 'c5', category: 'C', categoryLabel: 'Hareket ve Mimik', text: 'Karmaşık el etkileşimleri ve koşu/oturma anları insert veya cut-on-action ile çözülmüş.' },
  { id: 'c6', category: 'C', categoryLabel: 'Hareket ve Mimik', text: 'Sıradan karakterler düzenli göz kırpıyor; kasıtlı tekinsiz figürler kırpmama kuralına uyuyor.' },
  { id: 'c7', category: 'C', categoryLabel: 'Hareket ve Mimik', text: '2D yüzlerde karton gibi yavaş scaleX çevirmesi veya yapay morphing yok.' },

  { id: 'd1', category: 'D', categoryLabel: 'Kamera ve Ses', text: 'Kamera hareketleri yavaş ve yumuşak (sarsıntı yalnızca şok/darbe anında).' },
  { id: 'd2', category: 'D', categoryLabel: 'Kamera ve Ses', text: 'Ortalama plan süresi hedef formata uygun (9:16: ~3–4 sn, 16:9: ~4–5 sn), dorukta hızlanıyor.' },
  { id: 'd3', category: 'D', categoryLabel: 'Kamera ve Ses', text: 'Süslemeli geçiş yok; geçişlerin %90+ bölümü sert kesme.' },
  { id: 'd4', category: 'D', categoryLabel: 'Kamera ve Ses', text: 'Her yakın insert eyleminin karşılık gelen foley sesi var.' },
  { id: 'd5', category: 'D', categoryLabel: 'Kamera ve Ses', text: 'Kritik ifşa veya şok öncesi kısa müzik/ses kesintisi kullanılmış.' },
  { id: 'd6', category: 'D', categoryLabel: 'Kamera ve Ses', text: 'Ses miksajı dengeli (~ -18 dBFS ortalama, kırpma/clipping yok).' },
  { id: 'd7', category: 'D', categoryLabel: 'Kamera ve Ses', text: 'Altyazılar okunaklı, kutusuz ve cümle başına en fazla 1–2 kırmızı vurgu kelimesi içeriyor.' },

  { id: 'e1', category: 'E', categoryLabel: 'Devamlılık ve Özgünlük', text: 'Karakter yüzleri, kıyafetleri, asimetrik işaretleri ve oranları tüm sahnelerde sabit.' },
  { id: 'e2', category: 'E', categoryLabel: 'Devamlılık ve Özgünlük', text: '180° bakış aksı ve diyalog ışık yönleri tutarlı.' },
  { id: 'e3', category: 'E', categoryLabel: 'Devamlılık ve Özgünlük', text: 'Açık/kapalı kapı, yanan/sönen ışık ve taşınan prop durumları sahneler arasında kopmuyor.' },
  { id: 'e4', category: 'E', categoryLabel: 'Devamlılık ve Özgünlük', text: 'Referans videolardan hiçbir hikâye, isim, diyalog, kostüm, yaratık veya imza motif kopyalanmadı.' },
];
