---
name: "hibrit-25d-anlati-animasyonu"
description: >
  İki referans videonun (9:16 dikey kısa format ve 16:9 yatay uzun format)
  tersine mühendislik analizinden çıkarılan, yeniden kullanılabilir 2.5D hibrit
  cut-out (kukla/katmanlı) görsel anlatım, karakter tasarımı, ekonomik hareket
  mekaniği, düşük anahtarlı (low-key) ışıklandırma, kamera yönetmenliği,
  devamlılık ve prompt üretim metodolojisi. Tamamen özgün hikâyeler, karakterler
  ve mekânlarla tutarlı atmosferik animasyon videoları üretmek için kullanılır.
---

# Hibrit 2.5D Anlatı Animasyonu Üretim Sistemi

Bu dosya, iki referans videonun (bundan sonra **Referans A** ve **Referans B**) hikâye içeriğini, karakter kimliklerini veya yaratıcı fikri mülkiyetini kopyalamadan; yalnızca görsel dilini, karakter animasyon mekaniğini, sahne kurulumunu, kamera yönetmenliğini ve kurgu disiplinini çözümleyerek oluşturulmuş eksiksiz bir üretim kılavuzudur.

### Kanıt ve Kesinlik Etiketleme Standardı

Bu belgede yer alan her teknik tespit, bilgi kaynağına göre aşağıdaki üç etiketten biriyle işaretlenmiştir. Videolarda doğrudan görünmeyen hiçbir teknik kesin gerçek gibi sunulmaz:

- **GÖZLEM:** İki videonun karelerinde doğrudan görülen veya teknik akış/piksel/ses ölçümüyle (`ffprobe` / `ffmpeg`) doğrulanan somut bulgu.
- **ÇIKARIM:** Gözlemlenen görsel çıktıdan hareketle teknik/üretim mantığına dair kurulan güçlü mühendislik çıkarımı (ör. kaynak render çözünürlüğü, muhtemel katman/rig yöntemi, yazılım-bağımsız üretim tekniği).
- **BELİRSİZ:** Referans dosyalarda açıkça gözlemlenemeyen, sıkıştırma/karanlık nedeniyle kesinleştirilemeyen veya referans türü gereği hiç örneği bulunmayan konu.

---

## 1. Skill'in Amacı ve Kapsamı

### 1.1 Temel Hedef
Referans videoları yeniden incelemeye gerek kalmadan, tamamen farklı türde (dram, gizem, gerilim, tarihî anlatı, masal, psikolojik hikâye vb.) ve tamamen özgün karakter/mekânlarla:
1. Dış kontursuz, boyalı-dokulu, **2.5D katmanlı diorama** görsel kalitesini yeniden üretmek.
2. Ağır 3D hareket yakalama veya kare-kare el çizimi gerektirmeden, **ekonomik kukla (cut-out) animasyonu + detay planı (insert) + atmosferik canlılık** stratejisiyle yüksek sinematik etki elde etmek.
3. Hem **dikey kısa form (`9:16`)** hem **yatay uzun form (`16:9`)** kurgu ve kadraj disiplinini tek sistemde yönetmek.
4. Sahnedeki her karakteri, kıyafeti, prop'u, ışık yönünü ve kamera aksını tüm video boyunca görsel olarak tutarlı tutmak.
5. Yeni bir hikâyeyi 10 aşamalı iş akışıyla doğrudan görsel/video üretim promptlarına dönüştürmek.

### 1.2 Analiz Edilen Kaynakların Genel Profili (İçerikten Arındırılmış)

| Özellik | Referans A (Dikey Kısa Form) | Referans B (Yatay Uzun Form) | Kanıt |
| :--- | :--- | :--- | :--- |
| En-boy oranı | `9:16` (dikey) | `16:9` (yatay) | GÖZLEM |
| İncelenen dosya çözünürlüğü | `360 × 640 px` (önizleme akışı) | `640 × 360 px` (önizleme akışı) | GÖZLEM |
| Hedef ana üretim çözünürlüğü | `1080 × 1920 px` | `1920 × 1080 px` (veya `3840 × 2160`) | ÇIKARIM |
| Taşıyıcı kare hızı (FPS) | `30 fps` sabit (4.546 kare) | `30 fps` sabit (21.519 kare) | GÖZLEM |
| Toplam süre | `151,57 sn` (02:31) | `717,36 sn` (11:57) | GÖZLEM |
| Renk uzayı / derinlik | `bt709`, 8-bit `yuv420p` | `smpte170m` / `bt709`, 8-bit `yuv420p` | GÖZLEM |
| Ses akışı | AAC stereo, 48 kHz, 192 kbps | AAC stereo, 44,1 kHz, 96 kbps | GÖZLEM |
| Ortalama / tepe ses şiddeti | `-17,8 dB` / `-1,6 dB` | `-18,0 dB` / `-0,1 dB` | GÖZLEM |
| Algılanan majör kesme sayısı | 40 majör (karanlık kesmelerle ~48–52) | 145 majör (karanlık kesmelerle ~160–175) | GÖZLEM / ÇIKARIM |
| Ortalama plan süresi (ASL) | `~2,9–3,7 sn` | `4,91 sn` (medyan `4,40 sn`; iç kesmelerle `~4,1–4,5 sn`) | GÖZLEM / ÇIKARIM |
| Siyah kare / kararma sayısı (`≥0,08 sn`) | 3 adet (`0,20`, `0,83`, `0,67 sn`) | 6 adet (`0,30`, `1,30`, `0,13`, `0,10`, `0,90`, `0,13 sn`) | GÖZLEM |
| Anlatı biçimi | Dış anlatıcı + sınırlı karakter diyaloğu | Dış anlatıcı + düzenli karakter diyaloğu + bölüm başlıkları | GÖZLEM |

> **Önemli Not:** İki video birebir aynı üretim dilini, aynı karakter oranlarını, aynı doku zıtlığını, aynı ışıklandırma felsefesini ve aynı altyazı/ses tasarımını paylaşır. Temel fark yalnızca en-boy oranı (`9:16` vs `16:9`), plan süresi temposu ve uzun formdaki bölüm başlığı katmanıdır. (GÖZLEM)

---

## 2. Referans Videolardan Çıkarılan Genel Görsel Üretim Standartları

### 2.1 Temel Estetik Kimlik: "Kontursuz 2.5D Boyalı Kukla Dioraması"
Bu görsel stilin ayırt edici gücü, beş basit kuralın aynı anda ve tavizsiz uygulanmasından gelir:

1. **Sıfır Dış Kontur (Lineless / 0 px Outline):** Karakterlerde, eşyalarda ve mimaride siyah veya renkli çizgi roman konturu yoktur. Şekiller yalnızca ışık-gölge değer farkı (value contrast), yüzey dokusu ve yumuşak kenar ışığıyla (rim light) ayrılır. (GÖZLEM)
2. **İki Farklı Detay Seviyesinin Bilinçli Çarpışması (Doku Zıtlığı):**
   - *Yakın/Odak Uzuvlar (eller, parmaklar, ön kolun ucu, alt bacaklar/ayaklar):* Yarı-gerçekçi, boyalı/foto-dokulu, eklem çizgili, hafif damarlı ve cilt dokulu. (GÖZLEM)
   - *Gövde, Kıyafet ve Mimari Kütleler:* Sadeleştirilmiş, yumuşak gradient gölgeli, geometrik ve mat dokulu düzlemler. (GÖZLEM)
   - *Yüzler:* İkisinin ortasında — hafif düzlemli/köşeli (planar), oyma ahşap veya mat kil kuklayı andıran, ince gözenek/leke/kıl dokulu yarı-stilize portreler. (GÖZLEM)
3. **3D Uzayda Katmanlı 2D Düzlemler (2.5D):** Sahneler tam 3D fotogerçekçi render değildir; Z-ekseninde farklı derinliklere yerleştirilmiş 2D boyalı katmanların sanal bir kamera tarafından taranmasıyla paralaks ve alan derinliği (DoF) üretilir. (ÇIKARIM — katman kenarları, düz perspektif ve gölge/ışık davranışından desteklenmektedir)
4. **Görünür veya Yarı-Görünür Kukla Eklemleri:** Omuz, dirsek, bilek ve ayak bileğinde yuvarlak pivot dikişleri/kesimleri tamamen gizlenmeye çalışılmaz (Ref A `00:44–00:46`, `00:00–00:02`; Ref B `03:40–03:49`, `06:28–06:30`). Bu özellik yeni üretimlerde iki şekilde yönetilebilir:
   - *Stilize kukla hissini korumak için:* Yumuşak ama fark edilir dairesel eklem ayrımı korunur.
   - *Daha pürüzsüz bir görünüm için:* Eklem üstüne yumuşak gölge/kumaş kıvrımı bindirilerek dikiş gizlenir.
5. **Çift Hızlı Animasyon Ritimlemesi (Dual-Cadence):**
   - *30 fps Akıcı Katman:* Kamera itme/çekme/kaydırma, kar/toz/buhar/kıvılcım partikülleri, ışık titremesi (flicker), sahne geçişleri. (GÖZLEM — 150/150 karede sürekli piksel değişimi)
   - *~10–15 fps Basamaklı/Tetiklemeli Katman:* Konuşma ağız şekilleri (viseme swap), bazı el/parmak poz geçişleri ve ani bakış/tepkiler. (GÖZLEM — Ref B `01:19–01:21` yüz kırpımında 59 kare geçişinin 29'unda belirgin pik, arada 1–3 kare tutma)

### 2.2 Temel Çıktı ve Ses-Görüntü Teknik Standartları
- **Zaman Tabanı:** `30 fps` (tüm kompozisyonlar ve export).
- **Renk Derinliği ve Uzayı:** Çalışma alanı 16-bit (karanlık gradientlerde renk şeritlenmesini/banding'i önlemek için — ÇIKARIM), dağıtım `Rec.709` 8-bit.
- **Film Greyni ve Atmosfer:** Her karenin üzerine düşük opaklıklı (`%3–%7`) ince gren ve kenarlarda yumuşak karartma (`vignette`) eklenir; böylece düz dijital yüzeyler birleşik bir dokuya kavuşur ve koyu tonlarda banding azalır. (GÖZLEM / ÇIKARIM)
- **Ses Miksajı Prensibi:**
  - *Konuşma / Anlatıcı:* En önde, temiz, düşük-orta frekanslı sıcak ton, ortalanmış.
  - *Ortam (Ambience):* Sürekli ama bastırılmış (rüzgâr, oda tonu, uzaktan uğultu, ateş çıtırtısı).
  - *Foley (Eylem Sesi):* Her yakın insert eylemi (sürgü, kilit, adım, sıvı dökme, kumaş hışırtısı, kağıt) mutlaka belirgin bir foley sesiyle eşleştirilir; bu, ekonomik 2D hareketin "ağırlık" hissini iki katına çıkarır. (GÖZLEM)
  - *Sessizlik / Vurgu:* Kritik ifşadan `0,3–1,0 sn` önce müzik tamamen kesilir; ardından ani vurgu sesi (stinger) veya yalnızca nefes sesi girer (Ref A `00:39`, `01:13`, `01:31`, `02:08`; Ref B `09:27–09:32`, `11:43–11:44`). (GÖZLEM)
  - *Hedef Seviye:* Ortalama `~ -18 dBFS` RMS (tepe `≤ -1 dBFS` / gerçek tepe `-1 dBTP`). (GÖZLEM)

### 2.3 Tipografi ve Altyazı Standardı
- **Konum:**
  - `9:16` dikey: Alt kenardan yaklaşık `%12–%22` yukarıda (platform arayüz güvenli alanının üstünde), sola veya ortaya hizalı, en fazla 2–3 kısa satır. (GÖZLEM)
  - `16:9` yatay: Alt kenardan yaklaşık `%5–%14` yukarıda, sola hizalı blok veya alt orta, en fazla 2 satır. (GÖZLEM)
- **Yazı Tipi:** Kalın/yarı-kalın, yüksek okunabilirlikli geometrik/insancıl sans-serif; düz beyaz metin + yumuşak koyu gölge (arka plan kutusu/kapsülü **yok**). (GÖZLEM)
- **Anlamsal Vurgu:** Her cümlede yalnızca **1–2 kritik anahtar kelime** yüksek kontrastlı kırmızı/kızıl vurgu rengiyle (`~#DC3522–#E53935`) boyanır. (GÖZLEM)
- **Konuşmacı Etiketi:** Dış anlatıcı konuşurken etiket yoktur. Karakter konuşurken altyazının hemen üstünde küçük, hafif aralıklı, büyük harfli, soluk krem/gri tek satırlık konuşmacı rol/isim etiketi görünür. (GÖZLEM)
- **Bölüm Başlığı (Yalnızca Uzun Format):** Sol üst köşede küçük, geniş harf aralıklı, kutusuz, yumuşak soluk beyaz metin; ~3–4 sn ekranda kalıp eriyerek kaybolur (Ref B `00:59`, `01:42`, `02:30`, `03:39`, `05:15`, `06:04`, `07:39`, `08:36`, `09:43`, `10:59`). (GÖZLEM)

---

## 3. Karakter Tasarım Sistemi

Bu bölüm, referans videolardaki karakterlerin hiçbirini taklit etmeden **aynı görsel aileye ait özgün karakterler** üretmek için zorunlu geometrik ve görsel kuralları tanımlar.

### 3.1 Genel Vücut Oranları (Baş Birimi = 1,0 BH)

| Bölge / Ölçüm | Yetişkin Erkek (Nötr) | Yetişkin Kadın (Nötr) | Yaşlı Figür | Olağandışı / Uzatılmış Figür | Kanıt |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Toplam boy (tam/uzak plan) | `6,8 – 7,5 BH` | `6,5 – 7,2 BH` | `6,2 – 6,8 BH` (hafif kambur) | `9,0 – 11,5 BH` | GÖZLEM |
| Baş yükseklik : genişlik | `1,35 – 1,45 : 1` | `1,30 – 1,40 : 1` | `1,25 – 1,35 : 1` | `1,45 – 1,60 : 1` | GÖZLEM |
| Boyun uzunluğu | `0,30 – 0,38 BH` | `0,32 – 0,40 BH` | `0,22 – 0,30 BH` | `0,45 – 0,60 BH` | GÖZLEM |
| Boyun kalınlığı (baş gen. oranı) | `%40 – %48` | `%34 – %42` | `%44 – %52` | `%28 – %35` | GÖZLEM |
| Omuz genişliği | `2,4 – 2,9 BH` (paltoyla `3,0`) | `2,0 – 2,3 BH` | `2,2 – 2,6 BH` | `2,2 – 2,6 BH` (düşük/sivri) | GÖZLEM |
| Gövde (omuz–kalça) | `2,3 – 2,6 BH` | `2,2 – 2,5 BH` | `2,1 – 2,4 BH` | `3,0 – 3,8 BH` | ÇIKARIM |
| Kol kalınlığı | İnce boru/konik (omuz gen. `%14–18`) | Çok ince (omuz gen. `%12–15`) | İnce | Aşırı uzun, diz/baldır altı | GÖZLEM |
| Bacak (kalça–topuk) | `3,2 – 3,7 BH` (aşağı sivrilen) | `3,2 – 3,6 BH` (genelde uzun etek altı) | `3,0 – 3,4 BH` | `4,2 – 5,5 BH` | GÖZLEM |
| Yakın plan el ölçeği | Gerçek oranın `1,05 – 1,15×`'i | Gerçek oranın `1,0 – 1,1×`'i | Gerçek oranın `1,1×`'i (damarlı) | Parmaklar `1,8 – 2,5×` uzatılmış | GÖZLEM |

### 3.2 Yüz Mimarisi ve Şekil Dili
1. **Kafa Silüeti:** Yumuşak köşeli uzun dikdörtgen veya ters yumurta-kare melezi. Çene sivri değil, **küt ve sağlamdır** (Ref A `00:04`, `00:08`, `01:08`; Ref B `01:12`, `05:10`, `05:54`). (GÖZLEM)
2. **Düzlemsel (Planar) Gölgelendirme:** Yüz yumuşak bir balon gibi değil; elmacık kemiği, şakak, burun köprüsü ve çene altı boyunca hafif kırılan düzlemler gibi boyanır. (GÖZLEM)
3. **Gözler:**
   - Dikey konum: Çene–tepe hattının **`%46–%52`** arası.
   - Yatay aralık: İki göz arası yaklaşık `0,85–1,0` göz genişliği.
   - Şekil: Badem ile yuvarlak arası; sakin anlarda üst kapak irisin üst `%15–20`'sini örter. Gerilim/tekinsizlik anlarında iris tamamen veya neredeyse tamamen açığa çıkar (üst ve alt akı görünür). (GÖZLEM)
   - Parıltı (Catchlight): Her zaman sahnedeki ana ışık kaynağının yönünde **1 adet küçük, keskin parlak nokta**.
4. **Kaşlar:** İnce, keskin kenarlı ama fırça dokulu iki şerit. Yaşlı figürlerde kır/açık gri ve hafif kalın; genç/kadın figürlerde ince ve koyu. (GÖZLEM)
5. **Burun:** Uzun, dar, düz sırtlı; burun kanatları çok minimalisttir. Çizgi yoktur; yalnızca gölge tarafında uzun ince bir ton şeridi ve burun ucunda/deliklerinde koyu yumuşak vurgu bulunur. (GÖZLEM)
6. **Ağız:** Küçük ve dar (genişliği yaklaşık iki gözün iç köşesi kadar). Üst dudak alt dudaktan hafif koyu/gölgeli; burun–üst dudak arası (`philtrum`) orta-uzun. (GÖZLEM)
7. **Cilt Dokusu:** Düz plastik/pürüzsüz renk **yasaktır**. Her yüzde düşük kontrastlı mat cilt dokusu, ince gözenek/kumlanma, göz altında hafif morumsu-kahverengi çöküklük ve karaktere özgü 1–2 ayırt edici işaret (ben, hafif çil, kırışıklık, kısa sakal noktaları, yara izi vb.) bulunur. (GÖZLEM)
8. **Saç ve Başlık:** Saç telleri tek tek çizilmez; **köşeli/düzlemli koyu kütleler** (ahşap oyması gibi testere/fırça kenarlı perçem veya düz blok) + üstüne birkaç ince ton çizgisi ile çözülür (Ref A `00:04`, `01:05`; Ref B `05:10`, `10:30`). (GÖZLEM)

### 3.3 2.5D Rig ve Katman Anatomisi (Standart Karakter Paketi)
Yeni bir özgün karakter tasarlanırken tek bir düz görsel değil, aşağıdaki **16 bağımsız katman** (pivot noktalarıyla) hazırlanır (ÇIKARIM — görülen eklem ayrışmaları ve bağımsız hareketlerden türetilmiştir):

1. `Head_Base` (Kafatası + yüz + kulaklar — pivot: boyun-kafatası birleşimi)
2. `Hair_Back` / `Headgear_Back` (Arka saç veya şapka/örtü arkası)
3. `Hair_Front` / `Headgear_Front` (Ön saç/perçem veya başlık önü)
4. `Brow_L` ve `Brow_R` (Bağımsız kaşlar — pivot: orta nokta)
5. `Eye_L_Sclera` / `Pupil` / `Lid_Upper` / `Lid_Lower` (Maskeli grup)
6. `Eye_R_Sclera` / `Pupil` / `Lid_Upper` / `Lid_Lower` (Maskeli grup)
7. `Mouth_Switch` (6–8 pozluk viseme/ifade anahtar katmanı)
8. `Face_FX` (Ter damlaları, gözyaşı, kızarıklık, nefes buharı spawn noktası)
9. `Neck` (Boyun — pivot: göğüs/köprücük üstü)
10. `Torso` (Üst gövde + kıyafet — pivot: bel/kalça)
11. `Arm_L_Upper` / `Arm_L_Lower` / `Hand_L_Switch` (Pivotlar: omuz, dirsek, bilek)
12. `Arm_R_Upper` / `Arm_R_Lower` / `Hand_R_Switch` (Pivotlar: omuz, dirsek, bilek)
13. `Pelvis_Skirt` (Kalça veya uzun alt giysi/palto eteği)
14. `Leg_L_Upper` / `Leg_L_Lower` / `Foot_L` (Yalnızca alt gövde görünen sahneler için)
15. `Leg_R_Upper` / `Leg_R_Lower` / `Foot_R`
16. `Lighting_Rim_Mask` ve `Shadow_Overlay` (Sahne ışık yönüne göre açılıp kapanan yarım-yüz gölge + kenar ışığı katmanları)

**El Pose Kütüphanesi (`Hand_Switch` — Minimum 5 Poz):**
- `01_Relaxed` (Hafif kıvrık doğal açık el)
- `02_Open_Flat` (Tam açık, parmaklar hafif ayrık — tutma/itme/şok)
- `03_Pinch` (Başparmak + işaret parmağı kıskaç — küçük nesne tutma)
- `04_Grip_Cylinder` (Silindir kavrama — fener sapı, alet, sürgü, kulp)
- `05_Point` (İşaret parmağı uzatılmış — uyarı/işaret/sayma)
- `06_Fist` (Sıkılı yumruk — öfke/nesne saklama/gerginlik)

**Gerekli Açı Varyantları (Tam 3D Dönüşten Kaçınma):**
- *Zorunlu:* Tam Cephe (`0°`) ve Hafif 3/4 (`±20°–30°`, biri ayna simetriyle elde edilebilir — ancak yüzdeki asimetrik işaretler ve ışık yönü ayna sonrası düzeltilmelidir!).
- *İsteğe Bağlı:* Tam Arka (`180°`, özellikle uzak takip ve omuz-üstü/dönüş öncesi planlar için) ve Profil Silüet (`90°`, yan yürüme ve uzak planlar için).
- *Yüksek Detay Insert Uzuvları:* Standart rig elleri küçük/orta plan içindir. Aşırı yakın plan (ECU) için aynı karakterin **yüksek çözünürlüklü, daha detaylı boyalı önkol+el ve alt bacak+ayak** katmanları ayrıca hazırlanır. (GÖZLEM)

### 3.4 Yardımcı Figür ve Silüet Ölçekleme Kuralı
- **İkincil / Kalabalık Figürler:** Aynı kafa oranı ve kontursuz boyalı dil korunur; ancak **renk doygunluğu `%30–%50` düşürülür**, cilt dokusu sadeleştirilir ve yalnızca baş eğimi + göz bakışı rig'lenir (Ref A `00:40–00:51`). (GÖZLEM)
- **Uzak Plan Silüet Figürler:** Yüz detayı tamamen silinir; koyu tek ton (`#0B0D10`–`#181512`), ince yumuşak kenar ışığı ve gerektiğinde iki küçük parlak göz noktası (Ref A `00:14–00:19`, `01:40–01:46`; Ref B `01:11`, `07:24`). (GÖZLEM)
- **Hayvan / Canlı Figürler (Gerektiğinde):** Aynı prensip uygulanır — dış kontur yok, boyalı/düzlemli kafa ve boyun, parlak tek catchlight'lı göz, sınırlı pivot (boyun eğimi, kulak seğirmesi, göz kırpma, ağız açılma, burundan buhar — Ref B `01:06–01:22`, `02:34–02:36`, `08:49–09:00`). (GÖZLEM)

### 3.5 Farklı Karakterler Arasında Görsel Tutarlılık Kuralları
Yeni bir hikâyede 3–6 karakter üretildiğinde hepsinin **aynı evrenden** görünmesi için şu 6 parametre tüm karakterlerde **sabit (kilitli)** tutulur:
1. Kontur kalınlığı (`0 px`).
2. Göz-akı parlaklığı ve iris catchlight boyutu/keskinliği.
3. Cilt gölge sıcaklığı ve mat doku/gren yoğunluğu.
4. Burun çizim soyutlaması (yalnızca gölge şeridi, çizgisiz).
5. Eklem geçiş tarzı ve doku zıtlığı oranı (detaylı el/ayak vs. sade geometrik gövde).
6. Kıyafet doygunluk tavanı (tüm kıyafetler **düşük-orta doygunluklu, kirli/topraksı veya soğuk-soluk** tonlarda tutulur; saf parlak birincil renkler yalnızca tek bir anlatısal odak rengi hariç kullanılmaz).

Karakterleri birbirinden **ayıran** unsurlar ise şunlarla sınırlandırılır: çene/yüz genişliği, yaş/cilt dokusu, saç/başlık silüeti, omuz oranı, bıyık/sakal/gözlük/ben gibi 1–2 ikonik işaret ve kıyafet renk değeri.

---

## 4. Karakter Hareket ve Animasyon Sistemi

Bu metodolojide hareketin altın kuralı: **"Büyük ve pahalı hareketten kaçın; küçük, amaçlı, ağırlıklı ve sesle desteklenmiş hareketi büyüt."**

### 4.1 Genel Hareket Fiziği ve Easing Kuralları
- **Genel Karakter:** **Doğal-kısıtlı ile hafif kukla/mekanik arasında.** Karikatür abartısı (squash-and-stretch, lastik kollar) **yoktur**. Ağır, temkinli, ölçülü ve zaman zaman tekinsiz derecede kontrollüdür. (GÖZLEM)
- **Zamanlama Eğrileri (Easing):**
  - *Doğal insan hareketi (baş eğme, el uzatma, kapak açma):* `Ease-In-Out` (yumuşak kalkış, yumuşak duruş; cubic-bezier yaklaşık `(0.42, 0, 0.58, 1)` veya `(0.25, 0.1, 0.25, 1)`). (ÇIKARIM)
  - *Ani tepki / şok / darbe / gerilme:* `Fast-Out / Snappy` (ilk 2–3 karede hızlı çıkış, sonra sert duruş veya kısa titreşim — `(0.0, 0.9, 0.2, 1.0)`). (ÇIKARIM)
  - *Tekinsiz / irade dışı / süzülen hareket:* `Linear` (sabit hız, ivmesiz, başlangıçta ve bitişte yumuşatma yok — Ref B `03:36–03:38`, `08:12–08:16`). Bu, izleyiciye anında "insan dışı / mekanik" hissi verir. (GÖZLEM / ÇIKARIM)
- **Hazırlık ve Takip (Anticipation & Follow-Through):**
  - *Anticipation:* Çok minimal (`2–4 kare`). Örneğin bir nesneyi çekmeden veya kapıyı itmeden önce elin `2–4 px` geri çekilip sonra ilerlemesi. (ÇIKARIM)
  - *Follow-Through:* Baş, gövdenin nefes/duruş hareketini `4–6 kare (0,13–0,20 sn)` geriden takip eder; gevşek saç/kumaş/fener sapı hareket durduktan sonra `0,2–0,4 sn` hafifçe sönümlenerek salınır. (GÖZLEM / ÇIKARIM)

### 4.2 Hareket Kategorileri — 6 Soruluk Detaylı Mekanik Matrisi

#### 1. Yürüme (Walk) — 3 Ölçekli Sistem
*(Referans: Ref A `00:00–00:02`, `00:24`, `00:52–00:56`; Ref B `01:03`, `03:33–03:37`, `07:07`, `08:24–08:34`, `08:45`)*
1. **Hangi vücut parçaları?**
   - *Uzak plan:* Bacak çifti (basit makas pivotu) veya uzun etek/palto altında yalnızca tüm gövde katmanı; varsa fener tutan kol hafif sabit ileri.
   - *Orta/kapı geçişi:* Tüm üst gövde + hafif baş/omuz salınımı (ayaklar kadraj dışı).
   - *Yakın alt-bacak planı:* Üst bacak + alt bacak + ayak (3-segmentli rig; diz ve bilek pivotlu).
2. **Ne kadar hızlı?** Yavaş-orta yürüyüş: `1,2 – 1,8 adım/sn` (1 tam 2 adımlık döngü `~34–48 kare @30fps`). Temkinli/sürüklenen yürüyüş: `0,8 – 1,1 adım/sn`.
3. **Başlangıç ve bitiş geçişi?** Doğal yürüyüşte ilk 1 adım yavaş ivmelenir (`0,3 sn`), duruşta ayak yere düz basar ve gövde `0,2 sn` öne-geri sönümlenir. Uzun/tekinsiz etekli geçişte neredeyse doğrusal (`linear`) kayma.
4. **Abartılı mı, doğal mı, mekanik mi?** Uzak planda sade/hafif mekanik; yakın alt-bacak planında doğal-kontrollü; olağandışı figürlerde kasten mekanik/süzülen.
5. **Ağırlık merkezi nasıl değişiyor?** Yakın ve orta planda her adımda dikey olarak yalnızca **`%1,5–%3` boy** kadar yükselip alçalır (temas anında en düşük, geçiş anında en yüksek). Uzak planda dikey salınım minimaldir; ilerleme hissi **zeminde yeni beliren ayak izi katmanları** ve foley adım sesleriyle tamamlanır.
6. **Farklı sahnelerde tutarlılık:** Sabit bir `40 karelik` yürüme döngüsü şablonu oluştur; farklı hızlar için yalnızca zaman ölçeğini (`time-stretch %80–%130`) değiştir. Zemin dokusunun yatay kayma hızını mutlaka ayak yere temas mesafesine eşitle (**foot sliding / kayma olmasın**).

#### 2. Koşma (Run) — Bölünmüş Kesme Tekniği
*(Referans: Ref A `01:16–01:19`)*
1. **Hangi vücut parçaları?** Tam vücut koşu yerine **iki ayrı plan** kullanılır: (a) Yalnızca alt bacak/ayaklar (diz + bilek); (b) Yalnızca yüz + omuzlar (nefes nefese).
2. **Ne kadar hızlı?** Hızlı: `2,8 – 3,8 adım/sn` (1 döngü `~16–22 kare @30fps`).
3. **Başlangıç ve bitiş geçişi?** Çoğunlukla hareketin ortasından sert kesmeyle girilir (başlangıç yok); bitişte hızlıca kesilip nefes nefese yakın yüz planına geçilir.
4. **Abartılı mı, doğal mı, mekanik mi?** Hafif sertleştirilmiş doğal-stilize; hız algısı bacak hızından çok **hızlı kayan zemin, yatay uçuşan partiküller ve hareket bulanıklığı** ile verilir.
5. **Ağırlık merkezi nasıl değişiyor?** Alt bacak planında gövde öne `~12°–18°` eğik, her adımda havada kalma (flight) hissi verecek şekilde diz yüksek çekilir; yüz planında saniyede `~3 kez` `±4–8 px` dikey sarsıntı.
6. **Tutarlılık:** Her koşu sekansında `1,5–2,0 sn` alt-bacak döngüsü + `1,5–2,0 sn` sarsıntılı yüz yakın planı + hızlı kesme kombinasyonunu koru.

#### 3. Konuşurken Ağız Hareketleri (Lip-Sync)
*(Referans: Ref A `00:08–00:12`, `01:05–01:12`, `01:20–01:22`; Ref B `01:18–01:22`, `01:58–02:21`, `03:51–04:01`)*
1. **Hangi vücut parçaları?** `Mouth_Switch` katmanı + çok hafif çene/alt yanak esnemesi (`%1–%2`).
2. **Ne kadar hızlı?** Konuşma temposunda saniyede `8–15` viseme değişimi (her şekil ortalama `2–4 kare` tutulur; sessiz aralıklarda `01_Closed` pozunda kalır).
3. **Başlangıç ve bitiş geçişi?** Anlık (hold keyframe / 0 kare geçiş) veya çok kısa `1 karelik` cross-fade. Cümle bitiminde ağız `0,15 sn` içinde nötr kapalı veya hafif aralık (endişe/nefes) pozuna döner.
4. **Abartılı mı, doğal mı, mekanik mi?** Ekonomik ve hafif stilize/mekanik (dudak uçları aşırı bükülmez; geniş açılış yalnızca bağırma/çığlıkta).
5. **Ağırlık merkezi nasıl değişiyor?** Değişmez.
6. **Tutarlılık:** Tüm karakterler için aynı **6–8 pozluk standart viseme haritasını** kullan (`Kapalı`, `Dar-I/E`, `Orta-A`, `Yuvarlak-O/U`, `Diş-F/V`, `Gergin-Açık`, `Çığlık-Max`).

#### 4. Konuşurken Baş ve Gövde Hareketi
*(Referans: Ref B `01:18–01:22`, `02:15–02:21`, `03:26–03:32`, `06:49–06:56`)*
1. **Hangi vücut parçaları?** Baş (`rotation` + minimal `posY`), omuz/üst gövde (çok hafif `scaleY` ve `posY`).
2. **Ne kadar hızlı?** Yavaş: `0,5 – 1,2 sn` süren yumuşak salınımlar; vurgulu kelimede `0,25–0,4 sn` mikro baş eğimi.
3. **Başlangıç ve bitiş geçişi?** Yumuşak `Ease-In-Out`; cümle sonunda hafif duraksama (`hold`).
4. **Abartılı mı, doğal mı, mekanik mi?** Son derece doğal ve **kısıtlı** (baş dönüşü `±2°–6°` aralığını nadiren aşar; daha büyük dönüşler yalnızca şiddetli tepkide olur).
5. **Ağırlık merkezi nasıl değişiyor?** İhmal edilebilir; yalnızca kararlı/öfkeli cümlede tüm üst gövde `scale %100 → %102,5` hafif öne yüklenir.
6. **Tutarlılık:** Cümle başına en fazla **1–2 belirgin baş vurgusu** koy; sürekli kafa sallayan "yaylı oyuncak" etkisinden kaçın.

#### 5. El ve Kol Jestleri (Konuşma / İşaret / Duygu)
*(Referans: Ref B `00:59`, `01:42–01:45`, `02:59–03:01`, `03:55–04:01`, `04:14–04:16`)*
1. **Hangi vücut parçaları?** Önkol + el (`dirsek` pivotlu); üst kol çoğu zaman kadraj kenarından görünmez veya çok az döner.
2. **Ne kadar hızlı?** Yavaş-orta: kaldırma `0,4–0,7 sn`, vurguda tutma `0,8–1,8 sn`, indirme `0,5–0,8 sn`. Uyarı/parmak sallamada `0,25–0,35 sn` kısa aralık.
3. **Başlangıç ve bitiş geçişi?** `Ease-In-Out`; en üst noktada `1–2 px` yumuşak oturma (overshoot yok veya minimal).
4. **Abartılı mı, doğal mı, mekanik mi?** Tiyatral-ekonomik ve hafif küt/kukla hisli (yalnızca anlam taşıyan tek bir jest).
5. **Ağırlık merkezi nasıl değişiyor?** Omuz jestin yapıldığı tarafta `2–4 px` hafif yükselir.
6. **Tutarlılık:** Aynı sahnede iki kolu birden sürekli oynatma. Tek el jesti + uzun tutma = daha ağırbaşlı ve yüksek kaliteli görünüm.

#### 6. Nesne Tutma, Bırakma ve Kullanma (Insert Planları)
*(Referans: Ref A `00:28–00:30`, `00:37–00:39`, `00:44–00:47`, `01:03–01:04`, `01:51–01:52`, `01:57–01:58`; Ref B `00:11–00:14`, `01:28–01:31`, `01:51–01:57`, `02:22–02:27`, `06:04–06:21`, `07:45–07:47`, `10:15–10:19`, `11:06–11:09`, `11:29–11:34`)*
1. **Hangi vücut parçaları?** İzole önkol + el (`Hand_Switch`) + etkileşimdeki prop katmanı (temas anında prop el katmanına parent'lanır veya aynı hızda kaydırılır).
2. **Ne kadar hızlı?** Temkinli ve net: uzanma `0,5–1,0 sn`, kavrama anı `0,15 sn` duraksama, eylem (itme/çekme/çevirme/kaldırma) `0,4–1,2 sn`. Korku/tereddüt anında `1,5–2,5 sn`'ye kadar uzatılır.
3. **Başlangıç ve bitiş geçişi?** Uzanma `Ease-Out`, kavrama/temas anında **kısa duraksama + belirgin foley sesi**, eylem bitiminde sert/net duruş (sürgü/kilit) veya yumuşak sönümleme (bırakma).
4. **Abartılı mı, doğal mı, mekanik mi?** Net, anlaşılır ve hafif mekanik (parmakların karmaşık bükülmesinden kaçınılır; `02_Open → 04_Grip` swap'ı yapılır). Korku varsa ele `10–14 Hz, 2–4 px` rastgele titreşim (`wiggle`) eklenir.
5. **Ağırlık merkezi nasıl değişiyor?** Ağır nesne (fener, ahşap sürgü, kalas) kaldırılırken ilk `0,2 sn` yavaş başlar, bırakılırken hızlanıp (`Ease-In`) zeminde `1–2 px` durur.
6. **Tutarlılık:** Her önemli nesne etkileşimini **ayrı bir ECU/insert planına** böl. Geniş planda karmaşık parmak animasyonu yapma.

#### 7. Oturma ve Ayağa Kalkma
*(Referans: Ref B `07:42–07:43`, `08:12–08:14`; Ref A `00:48–00:51`, `01:11–01:14`)*
1. **Hangi vücut parçaları?** Tam vücut eklem bükülmesi yerine üst gövde/tüm gövde katmanı + kadraj dışı kesme.
2. **Ne kadar hızlı?** Hızlı yükselme/çıkış `0,4–0,8 sn`; ardından yeni plana sert kesme.
3. **Başlangıç ve bitiş geçişi?** Çoğunlukla `oturan plan → dikey hareketin başlangıcı → kesme → ayakta plan` (cut-on-action) veya loş geniş planda kısa erime (`dissolve`) ile çözülür.
4. **Abartılı mı, doğal mı, mekanik mi?** Sadeleştirilmiş/kestirme (ekonomik 2.5D kısıtlarına uyumlu).
5. **Ağırlık merkezi nasıl değişiyor?** Kalkış başında öne hafif eğilme ve yukarı çekiş (`posY` yukarı); tam kalça-diz açılması gösterilmez.
6. **Tutarlılık:** **Tam vücut kesintisiz oturma-kalkma animasyonu iki videoda da gözlemlenmedi (BELİRSİZ / GÖZLEM).** Aynı kalite ve ekonomiyi korumak için bu hareketi her zaman `cut-on-action` veya `el/ayak insert` kesmesiyle ikiye böl.

#### 8. Bir Karakterin Diğerine / Arkaya Dönmesi
*(Referans: Ref A `00:48–00:51`; Ref B `04:11–04:15`, `07:21–07:22`, `10:47–10:50`)*
1. **Hangi vücut parçaları?**
   - *Hafif dönüş (15°–30°):* Önce göz bebekleri, ardından yüz özellikleri (göz-burun-ağız grubu yatay kaydırılır — 2.5D fake head turn) ve baş hafif eğilir.
   - *Ani tam dönüş (90°–180°):* Tüm baş/gövde katmanı.
2. **Ne kadar hızlı?**
   - *Hafif/kalabalık dönüş:* `0,4–0,8 sn`.
   - *Ani şok dönüşü:* `0,15–0,25 sn` (5–8 kare).
3. **Başlangıç ve bitiş geçişi?** Gözler başı **`3–5 kare (0,10–0,16 sn)`** önceden takip eder (eye-lead). Ani tam dönüşte orta 2–3 kareye güçlü yatay hareket bulanıklığı (`directional blur`) eklenip yeni açı çizimine geçilir (Ref B `07:22`).
4. **Abartılı mı, doğal mı, mekanik mi?** Hafif dönüş doğal-kısıtlı; kalabalık senkron dönüşü ürkütücü/hafif mekanik; ani dönüş keskin ve dinamik.
5. **Ağırlık merkezi nasıl değişiyor?** Ani dönüşte omuzlar hafif yükselir, kafa bitişte `1–2 kare` sert sabitlenir.
6. **Tutarlılık:** Asla 2D yüzü sadece `scaleX: 100% → -100%` ters çevirip yavaşça oynatma (karton gibi görünür). Ya `±15°–30°` özellik kaydırması yap, ya `directional blur` ile hızlı swap yap, ya da kesme (cut) kullan.

#### 9. Duygusal Tepkiler (Şaşırma, Korku, Öfke, Üzüntü, Sevinme)
*(Referans: Ref A `01:15`, `02:01`, `02:09–02:11`; Ref B `00:08`, `00:36`, `02:59`, `03:12`, `07:25`, `08:20`, `09:41`, `09:50`, `10:20`, `11:45`)*
1. **Hangi vücut parçaları?** Kaşlar, göz kapakları, göz bebekleri, ağız, baş, omuzlar + gerektiğinde ter/gözyaşı overlay'i.
2. **Ne kadar hızlı?**
   - *Şaşırma / Korku:* Ani fırlama `0,10–0,20 sn` (3–6 kare) → uzun donakalma (`1,0–2,5 sn`).
   - *Öfke / Uyarı:* Hızlı sertleşme `0,20–0,35 sn` + öne eğilme + parmak jesti.
   - *Üzüntü / Yıkım:* Çok yavaş çöküş `0,8–1,8 sn`.
   - *Tekinsiz Gülümseme:* Yavaş, gerici kıvrılma `0,8–1,5 sn` (Ref A `02:09–02:11`).
   - *Sevinme / Neşe:* **Referans videolarda doğrudan gözlemlenmedi (BELİRSİZ — tür gerilim/dram).** Çıkarımsal kural olarak aynı ölçülü dilde uygulanmalıdır: yumuşak kaş yükselmesi, hafif göz kısılması (alt kapak yukarı), ölçülü kapalı/yarı açık gülümseme, başın hafif yukarı-yana eğilmesi (`0,4–0,6 sn`).
3. **Başlangıç ve bitiş geçişi?** Şokta `Fast-Out` + donma; üzüntü ve tekinsiz gülümsemede yavaş `Ease-In-Out`.
4. **Abartılı mı, doğal mı, mekanik mi?** Normal sahnelerde bastırılmış ve doğal; yalnızca **zirve jumpscare/çığlık anında** ağız boşluğu doğal boyutun ötesine uzayan siyah bir dikey ovale açılır (Ref B `09:41`, `11:45`).
5. **Ağırlık merkezi nasıl değişiyor?** Şokta hafif geri/yukarı (`scale %100 → %98`, omuzlar `+3–5 px`); öfkede ileri (`%100 → %103`); üzüntüde aşağı (`posY +4–8 px`, baş `8°–12°` eğik).
6. **Tutarlılık:** Aynı sahnede iki tepkiyi üst üste bindirme; önce `0,5 sn` nötr/dinleme → tepki → `1,0+ sn` tutma (hold).

#### 10. Dinleme Sırasında Küçük Beden Hareketleri
*(Referans: Ref A `01:24–01:29`; Ref B `02:10–02:14`, `02:15–02:18`, `03:51–03:54`, `06:57–06:59`)*
1. **Hangi vücut parçaları?** Göz bebekleri, göz kapakları, kaşlar, gövde (nefes), baş (çok hafif).
2. **Ne kadar hızlı?** Çok yavaş (`2–4 sn` nefes, `0,2 sn` göz kırpma, `0,4–0,8 sn` yavaş bakış kaydırma veya kaş hareketi).
3. **Başlangıç ve bitiş geçişi?** Kesintisiz sinüs eğrisi (`Ease-In-Out`).
4. **Abartılı mı, doğal mı, mekanik mi?** Son derece doğal ve incelikli.
5. **Ağırlık merkezi nasıl değişiyor?** Nefesle birlikte `±1–3 px` dikey, neredeyse sabit.
6. **Tutarlılık:** Dinleyen karakter konuşanın her kritik sözünde yalnızca **1 mikro değişiklik** yapsın (ör. tek bir yutkunma/nefes, gözlerin hafifçe kayması veya kaşların `2 px` kalkması).

#### 11. Hareketsiz Anlardaki Doğal Mikro Hareketler (Idle)
*(Referans: Tüm portre ve kurulum planları)*
1. **Hangi vücut parçaları?** Gövde (`scaleY`), baş (`posY` + `rotation`), göz kapakları, göz bebekleri, varsa gevşek saç/kumaş ucu.
2. **Ne kadar hızlı?**
   - Nefes döngüsü: `3,0 – 4,5 sn` / döngü (`%100 → %101,5 scaleY`).
   - Baş mikro salınımı: `4,0 – 7,0 sn` (`±0,5° – 1,5°`).
   - Göz kırpma: Her `3,0 – 6,0 sn`'de bir (süre: `0,13 – 0,20 sn`).
   - Göz bebeği mikro sabitleme (saccade): Her `2,0 – 4,0 sn`'de `0,5 – 1,5 px` kayma (tekinsiz figürde **kapalı!**).
3. **Başlangıç ve bitiş geçişi?** Dikişsiz döngü (seamless sine loop).
4. **Abartılı mı, doğal mı, mekanik mi?** Doğal; izleyici bilinçli olarak fark etmez ama yokluğunu hemen "donuk resim" olarak hisseder.
5. **Ağırlık merkezi nasıl değişiyor?** Sabit.
6. **Tutarlılık:** Bu 3 parametreye ek olarak **sahne atmosferi de (yavaş kamera, yüzen toz/kar, ışık titremesi) daima aktif** tutulur. Bir karakteri tekinsiz/olağandışı göstermek istediğinde *yalnızca onun* göz kırpmasını ve baş salınımını sıfırla; atmosferi çalışır bırak.

### 4.3 Özel Tekrar Eden Anlatısal Hareketler (Stilize Mekanikler)
- **Ayrışmış / Bağımsız Gölge (Decoupled Shadow):** Karakterin kendi gövdesi ve elleri tamamen sabitken, duvara veya zemine düşen 2D siyah/yarı-saydam gölge katmanı bağımsız bir rig gibi yavaşça hareket eder (Ref B `00:16–00:19`, `00:29–00:32`, `03:11–03:18`, `06:45–06:48`, `07:29–07:31`). Psikolojik gerilim veya iç çatışma anlatmak için genel bir mekanik olarak kullanılabilir. (GÖZLEM)
- **Eğri-Yol (Spline / Trim-Path) Üzerinde İlerleyen Nesne:** Uzun, esnek, tekrarlı dokulu nesneler (ip, kablo, zincir, duman şeridi, sarmaşık, kurdele vb.) bir vektör yol boyunca `Trim Paths` + hafif sinüs dalgası ile sürünür veya bir bileğe/nesneye dolanır (Ref B `04:49–04:53`, `06:00–06:03`, `07:00–07:04`, `08:07–08:11`). (GÖZLEM / ÇIKARIM)
- **Kademeli Yaklaşım (Step-Jump Progression):** Bir tehdidin veya kalabalığın yürümesini kare-kare çizmek yerine, aynı perspektif kadrajında `1,5–2,0 sn` arayla 3–4 kez sert kesme yaparak figürlerin ölçeğini büyüt ve ön plana yaklaştır (Ref A `01:40`, `01:42`, `01:44`). (GÖZLEM)

---

## 5. Mimik ve Beden Dili Sistemi

### 5.1 Duygu – Yüz/Beden Eşleştirme Matrisi

| Duygu / Durum | Göz Kapakları & Akı | Göz Bebeği & Kırpma | Kaşlar | Ağız | Baş & Omuz | Ek Overlay |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Nötr / Sakin** | Üst kapak irisin `%15–20`'sini örter | Sabit, 3–6 sn'de bir kırpma | Yatay, nötr | Kapalı, gevşek çizgi | Dik, yavaş nefes | — |
| **Şüphe / Dikkat** | Üst kapak `%25–30`, alt kapak hafif kalkık | Yavaş yana/aşağı kayış, kırpma seyrelir | Hafif içten aşağı (`-5°`), biri hafif farklı | Kapalı, düz | `2°–4°` yana eğik | — |
| **Endişe / Tedirginlik** | Normal-açık (`%5–10` örtü) | Hızlı kısa kaymalar | İç uçlar yukarı (`+8°..+14°`) | Hafif aralık veya gergin kapalı | Omuzlar hafif içe/yukarı | Hafif soğuk nefes |
| **Korku / Dehşet** | Tam açık; üst ve alt akı görünür | Sabit kilitli veya hafif titrek, çok seyrek kırpma | Yüksek, iç uçlar yukarı (`+15°..+22°`) | Aralanmış oval, titrek | Hafif geri çekilmiş, donuk | Alın/yanak ter damlaları |
| **Ani Şok / Zirve** | Maksimum açık | Çok küçük algılanan odak / fırlamış | En üst konum | Normal dışı derin siyah dikey oval | Ani sarsıntı + geri sıçrama | Kısa kamera shake, flaş |
| **Öfke / Otorite** | Hafif kısık (`%25–30`) | Doğrudan hedefe kilitli | İç uçlar sert aşağı (`-10°..-16°`) | Gergin açık veya sıkılı düz | Hafif öne eğik, tek parmak jesti | Keskin nefes buharı |
| **Üzüntü / Çöküş** | Ağır, üst kapak `%30–40` düşük | Aşağı/boşluğa dönük, yavaş kırpma | İç uçlar yumuşak yukarı (`+12°..+18°`) | Köşeler aşağı, hafif aralık | `8°–12°` aşağı-yana eğik, düşük omuz | Kızarmış göz altı + gözyaşı |
| **Tekinsiz / İfade-Dışı** | Tam açık, alt-üst akı belirgin | **0 kırpma**, **0 kayma**, kameraya/hedefe sabit | Tam simetrik, donuk yatay | Kapalı, hareketsiz (veya çok yavaş genişleyen gülümseme) | Tamamen kıpırtısız | Karanlıkta parlak göz noktası (ops.) |
| **Sevinme (ÇIKARIM)** | Alt kapak hafif kalkık | Sıcak, doğal kırpma | Yumuşak kalkık (`+5°..+8°`) | Ölçülü yukarı kıvrık, küçük | `3°–5°` hafif yana eğik | — |

### 5.2 Göz Kırpmama ve Bakış Yönü Kuralları
- **Kırpma Kontrastı:** Sıradan insan karakterin konuşma/dinleme sırasında kırpma yapması zorunludur; aksi hâlde tüm karakterler tekinsiz görünür ve özel bir karakteri vurgulama gücü kaybolur. (ÇIKARIM)
- **Kameraya Bakış (Breaking the Fourth Wall):** Diyalog ve gözlem sahnelerinde karakterler objektifin hemen yanına (`5°–15°` sağa/sola) bakar. **Doğrudan objektifin içine bakış** yalnızca çok özel tehdit, ifşa veya izleyiciyi doğrudan hedef alan final anlarında kullanılır (Ref A `02:09`, `02:29`; Ref B `00:20`, `11:36`). (GÖZLEM)
- **Konuşma – Beden Uyumu:** Hareket daima **düşünceden hemen sonra, sözle aynı anda veya 2–4 kare önce** gelir; söz bittikten sonra gecikmeli hareket (kasıtlı tepki hariç) yapay görünür.

---

## 6. Sahne ve Mekân Tasarım Sistemi

### 6.1 5 Katmanlı 2.5D Diorama Standardı
Her sahne aşağıdaki Z-derinliği hiyerarşisiyle kurulur. (GÖZLEM / ÇIKARIM)

```
[Kamera]
  ├── Katman 5: FX & Lens Overlay   (Z: 0)    — Gren, vignette, toz/kar/kıvılcım, god rays, bloom
  ├── Katman 1: Çok Ön Plan (ExtFG) (Z: 10)   — Koyu, güçlü blur (kapı sövesi, OTS omuz, dal, çit)
  ├── Katman 2: Orta Plan (MG)      (Z: 50)   — KESKİN ODAK: Ana karakter, hero prop, pratik ışık
  ├── Katman 3: Arka Plan (BG)      (Z: 120)  — Hafif-orta blur: Duvarlar, açıklıklar, ikincil figürler
  └── Katman 4: Uzak Plan (Far BG)  (Z: 300+) — Yüksek sis/düşük kontrast: Gökyüzü, ufuk, ay, silüetler
```

- **Alan Derinliği (DoF) Kuralı:** `ExtFG` güçlü bulanık (yaklaşık %10–20 blur), `MG` %100 keskin, `BG` hafif-orta bulanık (%3–10 blur; karakterden uzaklaştıkça artar), `Far BG` bulanık ve atmosferik sisle kontrastı bastırılmış. (GÖZLEM)
- **Çerçeve İçinde Çerçeve (Frame-Within-a-Frame):** Referansların en sık kullandığı derinlik aracıdır — kapı eşiği, pencere açıklığı, iki bina arası koridor, iki karakterin omzu veya aralık bir kapıdan bakış (Ref A `00:13–00:20`, `00:23–00:25`, `02:18`, `02:29`; Ref B `00:05`, `01:32`, `03:33`, `05:54`, `07:24`, `09:44`, `10:23`). (GÖZLEM)

### 6.2 Detay Ekonomisi ve Prop Yerleşimi
- **Minimalist / Tiyatral Doluluk:** Her mekânda yalnızca anlatıya hizmet eden **2–5 ana öğe** bulunur (ör. 1 ışık kaynağı, 1 kapı/pencere, 1–2 mobilya/yapısal yüzey). (GÖZLEM)
- **Boş Duvar Kuralı:** Duvarların en az **`%40–%60`'ı** büyük dekorlardan arındırılır; burası **ışık huzmelerinin, titreyen parlaklığın ve karakter gölgelerinin** okunacağı yüzeydir. (GÖZLEM)
- **Yüzey Dokuları:** Taş, sıva, ahşap kalas, fayans, kar, toprak ve metal — tümü **mat, hafif yıpranmış/eskitilmiş ve fırça/boyalı görünümlüdür**. Parlak/ayna-cilalı yüzeylerden (küçük metal odak nesnesi, cam ve ıslak/ter noktası hariç) kaçınılır. (GÖZLEM)
- **Prop–Karakter Ölçeği:** Mekân öğeleri (kapılar, pencereler, duvarlar) gerçek orana göre **`%10–%15` daha büyük** tutularak karakterin küçük/savunmasız görünmesi sağlanır; yakın plandaki odak nesneleri ise okunabilirlik için **`%10–%20` daha iri** gösterilir. (GÖZLEM / ÇIKARIM)

### 6.3 Işıklandırma ve Gölge Standardı (Low-Key Chiaroscuro)
- **Pratik Işık Kaynakları (Motivated Lighting):** Sahnedeki her ışığın görsel bir kaynağı vardır — el feneri, masa lambası, ocak/ateş, ay ışığı, kapı/pencere aralığı, tavan deliği veya sokak lambası. Kaynağı belirsiz düz beyaz "stüdyo ışığı" **kullanılmaz**. (GÖZLEM)
- **Yarım-Yüz Aydınlatması (Split / Rembrandt):** Portrelerde yüzün `%45–%60`'ı sıcak/soğuk anahtar ışıkla aydınlanır; karşı yarı derin gölgede bırakılır (yaklaşık `1:4 – 1:8` kontrast oranı — ÇIKARIM).
- **Rim Light (Kenar Ayrım Işığı):** Koyu arka planla koyu kıyafet/saç karışmasın diye karakterin gölge veya arka kenarında `1–6 px` yumuşak ışık halesi kullanılır. (GÖZLEM)
- **Hacimsel Işık (God Rays):** Kapı aralığından, pencereden, tavan açıklığından veya fenerden çıkan düşük opaklıklı (`%8–%22`) yarı-saydam diyagonal ışık konileri/huzmeleri. (GÖZLEM)
- **Işık Titremesi (Flicker):** Ateş/lamba/fener kaynaklı sahnelerde ışık opaklığına ve renk sıcaklığına çok hafif, düzensiz titreşim (`±%3–%8` parlaklık, `2–6 Hz`) verilir. (GÖZLEM / ÇIKARIM)

### 6.4 Ölçülmüş Renk Paleti ve Parlaklık Standartları (`ffmpeg` Piksel Analizi — GÖZLEM)

Aşağıdaki değerler iki referans videodan alınan temsili karelerin doğrudan RGB/parlaklık/doygunluk analizinden elde edilmiştir. Yeni hikâyelerde **aynı renk/parlaklık disiplinini** (aynı ton ailesi, düşük-orta doygunluk, yüksek karanlık oranı) koruyarak kendi paletini kur:

| Sahne / Atmosfer Modu | Ort. Parlaklık | Ort. Doygunluk | Ton Dağılımı (Koyu / Orta / Açık) | Gölge Ort. | Orta Ton Ort. | Vurgu Ort. | Kullanım Amacı |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Sıcak İç Mekân (Ateş/Ocak)** | `%13,1` | `%68,1` | `%76,7 / %23,0 / %0,3` | `#2B130A` | `#5C3723` | `#8E857F` | Ev içi, toplanma, samimi gerilim |
| **Sıcak Portre (Yakın Lamba)** | `%18,5` | `%67,9` | `%67,1 / %24,6 / %8,3` | `#23150A` | `#6F4626` | `#CB8F58` | Diyalog, uyarı, dramatik itiraf |
| **Sıcak Aydınlık (Tezgâh/Fener)** | `%43,9` | `%54,5` | `%16,3 / %41,4 / %42,3` | `#27180D` | `#74532D` | `#C4A56D` | Sahte güven / sıcak iç geçiş |
| **Sıcak Sisli Dış Koridor** | `%23,6` | `%48,9` | `%46,2 / %46,0 / %7,8` | `#261B12` | `#614934` | `#A98C71` | Puslu gece sokağı, gizem |
| **Sıcak-Nötr Kapalı Mekân** | `%33,7` | `%37,1` | `%19,3 / %64,6 / %16,1` | `#2F1C15` | `#655144` | `#AB9987` | Yarı aydınlık kapalı çalışma/depo |
| **Soğuk Kapalı Mekân (Nemli/Taş)** | `%20,0` | `%31,4` | `%59,4 / %30,1 / %10,5` | `#0F1011` | `#5A524A` | `#9E968A` | Klostrofobi, yabancılaşma, tedirginlik |
| **Soğuk Gece Dış (Koyu)** | `%11,6` | `%34,2` | `%89,1 / %8,7 / %2,2` | `#12161C` | `#3A4C58` | `#95A4A9` | Gece girişi, bilinmeyene adım |
| **Soğuk Gece Dış (Karlı/Açık)** | `%25,9` | `%32,6` | `%28,1 / %71,5 / %0,3` | `#1A1E2B` | `#484F67` | `#88848A` | Geniş dış kurulum, izolasyon |
| **Soğuk Ay Işığı (Uyku/Gece)** | `%9,2` | `%34,0` | `%80,6 / %16,9 / %2,5` | `#080504` | `#5A5657` | `#8C9196` | Gece uyanma, sessiz tehdit |
| **Soğuk Kapalı Gündüz / Kar** | `%35,0` | `%19,8` | `%0,2 / %95,9 / %4,0` | `#272D35` | `#505764` | `#8C96A6` | Ertesi gün, soğuk sonuç |
| **Şafak / Sabah (Hüzün)** | `%40,6` | `%24,3` | `%32,2 / %24,4 / %43,4` | `#140E0D` | `#685760` | `#C2A9B0` | Kayıp sonrası, çözülme |
| **Ani Şok Flaşı (Jumpscare)** | `%6,6` | `%75,2` | `%88,4 / %11,6 / %0,0` | `#000D0B` | `#0C5044` | — | 0,15–0,4 sn ani görsel darbe |

- **Sıcak–Soğuk Hikâye Anlatımı:** Güvenli/içerideki alanlar **amber/sıcak kahve**, tehlikeli/dışarıdaki/bilinmeyen alanlar **barut mavisi/arduvaz/soğuk gri** olarak kodlanır. Aynı kare içinde iki sıcaklığın birleşmesi (ör. sıcak iç mekândan soğuk gece penceresine bakış veya soğuk sokakta sıcak el feneri) anında yüksek sinematik derinlik üretir. (GÖZLEM)
- **Zaman Atlamasında Renk Geçişi:** Gece → sabah veya geçmiş → günümüz geçişlerinde ışık sıcaklığı net biçimde değişir (soğuk mavi → pastel mor-pembe şafak → nötr-soğuk gri). (GÖZLEM)

### 6.5 Perspektif ve Derinlik Kuralları
- **Varsayılan:** Düz cephesel (frontal) veya hafif tek noktalı (1-point) perspektif. (GÖZLEM)
- **Koridor / Avlu / Kapı:** Simetrik tek noktalı perspektif (kaçış noktası karenin tam ortasında veya dikey/yatay üçte bir çizgisinde). (GÖZLEM)
- **Kaçınılanlar:** Geniş açılı aşırı balık-gözü, dinamik 3-noktalı dönen kamera (orbit) ve karmaşık kuşbakışı açılar — bunlar 2.5D düzlemlerin "düzlüğünü" ifşa eder. (ÇIKARIM)

---

## 7. Kamera Yönetimi

### 7.1 Ana Kural: "Sürekli Ama Fısıldayan Hareket"
Neredeyse hiçbir plan `%100` sabit (kilitli) değildir. Kamera hareketi izleyicinin dikkatini dağıtmayacak kadar **yavaş**, ancak karenin fotoğraf değil film olduğunu hissettirecek kadar **sürekli** olmalıdır. (GÖZLEM)

| Kamera Hareketi | Hız / Ölçek Aralığı | Kullanım Amacı | Örnek Referans |
| :--- | :--- | :--- | :--- |
| **Slow Push-In** (Yavaş Yaklaşma) | `3–6 sn`'de `%100 → %104–%112` | Odaklanma, gerilim artışı, önemli itiraf, yakın tehdit (en yaygın hareket) | Ref A `00:08–00:13`, `01:24–01:29`; Ref B `00:20–00:24`, `02:56–02:58` |
| **Slow Pull-Back** (Yavaş Uzaklaşma) | `3–6 sn`'de `%108–%115 → %100` | İzolasyon, yeni bağlam/gölge açığa çıkarma, bölüm sonu | Ref B `00:28–00:32`, `07:07–07:09`, `10:53–11:02` |
| **Slow Truck / Pan** (Yavaş Yatay Kayma) | Karenin `%5–%15`'i / `3–5 sn` | 2.5D paralaks gösterme, mekân/sıra tarama, ilerleyen nesne takibi | Ref A `00:57–01:02`; Ref B `05:15–05:24`, `06:01–06:03`, `08:56–09:05` |
| **Slow Tilt** (Yavaş Dikey Kayma) | Karenin `%10–%25`'i / `2–4 sn` | Yüzden ayağa/nesneye iniş veya elde tutulan nesneden yüze/duvara çıkış | Ref A `01:30–01:32`; Ref B `04:49–04:53`, `06:13–06:16`, `09:09–09:11` |
| **Handheld / Impact Shake** (Sarsıntı) | `0,2–0,6 sn`, `6–18 px`, yüksek frekans | Yalnızca şok, çığlık, ani darbe, koşu nefes nefese anı | Ref A `01:15`, `01:18`; Ref B `02:34`, `09:22`, `09:41`, `11:45` |
| **Statik (Nadir)** | `0` hareket (yalnızca partikül/ışık aktif) | Kilitli gözlem, soğuk mesafe, simetrik kapı/ayna kompozisyonu | Ref A `01:40–01:46`; Ref B `01:32–01:36`, `11:35–11:44` |

### 7.2 Plan Ölçekleri ve Kullanım Oranları (Tahmini Dağılım — ÇIKARIM)
1. **Geniş / Çok Geniş Plan (WS / ELS — ~%10–15):** Mekân ve hava durumu kurulumu, zaman atlaması, iki yapı arası yürüyüş, yalnızlık.
2. **Orta Plan (MS — ~%15–20):** Grup konuşmaları, karakter + duvardaki gölge/arka plan ilişkisi, kapıdan giriş-çıkış.
3. **Orta Yakın / Yakın Plan (MCU / CU — ~%45–55):** Anlatının omurgası. Tüm diyaloglar, iç gerilim, anlatıcı destek planları ve tepkiler.
4. **Aşırı Yakın / Detay Planı (ECU / Insert — ~%15–20):** Eller, nesneler, alt bacak/ayaklar, kırpmayan gözler, kilitler, kritik tek kelimelik ağız planları.

### 7.3 İki ve Üç Karakterli Diyalog Yönetimi
- **Tekli Kesme (Shot / Reverse-Shot):** Ana yöntemdir. Karakter A konuşurken MCU/CU, karakter B dinlerken/cevaplarken MCU/CU.
- **180° Aks Kuralı:** A soldan sağa bakıyorsa, B sağdan sola bakar. Sahne içinde nedensiz yön değişimi yapılmaz. (GÖZLEM)
- **Omuz Üstü (OTS):** Ön planda karenin `%15–%25`'ini kaplayan koyu, bulanık diğer karakter omzu/başı; arka planda keskin konuşan veya dinleyen karakter. Mekânsal yakınlığı ve iki karakterin gerçekten aynı odada olduğunu kanıtlar (Ref A `01:20`; Ref B `00:08`, `02:15`, `03:26`, `09:53`). (GÖZLEM)
- **Tepki Planı (Reaction Shot):** Önemli bir cümleden sonra `0,8–2,0 sn` boyunca yalnızca dinleyenin yüzüne kes; hiçbir şey söylemeden kaş/göz/nefes tepkisini ver. (GÖZLEM)
- **Üçlü / İkili Grup Planı (2-Shot / 3-Shot):** Yalnızca konuşmanın başında mekânsal düzeni kurmak, gizli bir fısıldaşmayı göstermek veya arka plandaki üçüncü figürü/gölgeyi aynı karede tutmak için kullanılır (Ref B `01:42`, `03:51`, `04:11`, `05:07`, `06:45`). (GÖZLEM)

### 7.4 `9:16` Dikey vs `16:9` Yatay Kadraj Uyarlama Kuralları

| Parametre | `9:16` Dikey (Kısa Form) | `16:9` Yatay (Uzun Form) |
| :--- | :--- | :--- |
| Portrede baş yüksekliği | Karenin `%35–%48`'i | Karenin `%40–%55`'i |
| Portrede göz çizgisi (üstten) | `%32–%40` | `%28–%36` |
| Karakter yatay yerleşimi | Çoğunlukla merkez (`%45–%55`) | Üçte bir çizgisi (`%33` veya `%67`), bakış boşluğu (lead room) bırak |
| İki karakter düzeni | OTS veya arka-arkaya derinlik (ön/arka); yan yana zor sığar | Yan yana (2-shot), üçgen (3-shot) veya OTS rahatça kullanılır |
| Kamera hareketi baskınlığı | `Push-in` ve `Tilt` (dikey aks avantajı) | `Push-in`, `Pull-back` ve `Truck/Pan` (yatay paralaks avantajı) |
| Alt güvenli alan (altyazı için) | Alt `%22` boş/düşük kritik detay | Alt `%14` boş/düşük kritik detay |

---

## 8. Sahne Akışı, Zamanlama ve Sahne Geçişleri

### 8.1 Makro Anlatı ve Tempo Mimarisi
1. **Soğuk Açılış (Cold Open / Hook):**
   - *Kısa form (`9:16`):* İlk `6–10 sn` (2 plan: çarpıcı detay + şok/gerilim portresi). (GÖZLEM — Ref A `00:00–00:08`)
   - *Uzun form (`16:9`):* İlk `35–50 sn` (doruk sahnesinden kısa montaj + gerilimli kesme + başlık/tema kartı). (GÖZLEM — Ref B `00:00–00:58`)
2. **Ritim Eğrisi (Plan Süresi):**
   - *Kurulum / Açıklama / Diyalog:* `4,0 – 7,5 sn` / plan.
   - *Gizem / Keşif / Araştırma:* `2,5 – 4,5 sn` / plan.
   - *Tırmanış / Takip / Yüzleşme:* `1,2 – 2,5 sn` / plan.
   - *Doruk / Şok / Darbe:* `0,3 – 1,2 sn` / plan (öncesinde `0,5–1,5 sn` nefes tutan sessizlik/hold).
   - *Kapanış / Son Çengel:* `3,0 – 5,0 sn` dingin/tekinsiz plan → `0,15–0,8 sn` ani final darbesi → siyah ekran. (GÖZLEM)
3. **Bölümleme (Uzun Form):** Her `60–95 sn`'de bir sol üstte tek/iki kelimelik tematik bölüm başlığı ile izleyiciye ritmik nefes ve ilerleme hissi verilir (Ref B'de ~12 dakikada 10 bölüm başlığı + açılış). (GÖZLEM)

### 8.2 Sahne Geçiş Kuralları
- **Sert Kesme (`Hard Cut` — ~%90+):** Varsayılan geçiş. Süslemeli geçişler (zoom-spin, glitch-wipe, sayfa çevirme, 3D küp) **kesinlikle yasaktır**. (GÖZLEM)
- **Siyaha Kararma / Siyahtan Açılma (`Dip/Fade to Black` — ~%3–5):** Yalnızca büyük yapısal kırılmalarda (soğuk açılış sonu, ağır zaman atlaması, şok/çığlık sonrası, final). Süre: `0,2 – 1,3 sn`. (GÖZLEM)
- **Yumuşak Erime (`Cross-Dissolve` — ~%3–5):** Gece→sabah, yıl atlaması, iki aynı kadrajlı mekânın dönüşümü (Ref B `09:44→09:49`, `10:58→10:59`) veya nesne/figür form değişimi (Ref B `02:51→02:52`). Süre: `0,5 – 1,2 sn`. (GÖZLEM)
- **Hareket Bulanıklıklı Ani Dönüş / Kesme (`Whip/Blur Swap` — nadir):** Karakterin aniden arkasına dönmesi gibi ani yön değişimlerinde `0,15–0,25 sn` (Ref B `07:22`). (GÖZLEM)
- **Ses Köprüsü (`J-Cut / L-Cut`):** Bir sonraki sahnenin ses efekti veya anlatıcı cümlesi, görsel kesmeden `0,2–0,8 sn` önce başlar (veya önceki sahnenin ortam sesi yeni sahneye taşar); böylece sert kesmeler yumuşak ve akıcı hissedilir. (GÖZLEM)

### 8.3 Donukluğu Önleme ve Kalabalıktan Kaçınma Dengesi (3+1 Kuralı)
Her aktif planda aynı anda:
- **En az 1** mikro/makro **karakter hareketi** (nefes + konuşma/bakış/el veya kasıtlı dondurulmuş bakış),
- **En az 1** yavaş **kamera hareketi** (`push-in`, `pull-back`, `pan`, `tilt`),
- **En az 1** **atmosfer hareketi** (yüzen partikül, kar, buhar veya ışık titremesi),
- **En fazla 1** **birincil dikkat çekici eylem** (izleyici aynı anda hem karmaşık el jesti hem aşırı kafa sallama hem hızlı arka plan hareketi izlememeli) bulunmalıdır.

### 8.4 Referans A — Tam Sahne-Sahne Mekanik Dökümü (`00:00–02:31`, Soyutlanmış)
*Not: Hikâye, isim ve özgün motifler tamamen arındırılmıştır. Yalnızca yapı, kamera, karakter sayısı, hareket, nesne ve geçiş mekaniği belgelenmiştir.*

| # | Zaman (yak.) | Karakter / Konum | Temel Hareket & Başlangıç–Bitiş | Kamera Ölçeği, Açı & Hareket | Kullanılan Nesneler | Sonlandırma & Geçiş |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `00:00–00:03.5` | 1 (kısmi/alt gövde), merkez | Alt bacak yakın yürüme/ağırlık aktarma döngüsü; adım ortasından girer, yavaşça sürer | Alçak açı ECU, yan/3/4; çok yavaş `push-in` | Alt giysi, zemin karosu | Sert kesme (soğuk açılış 1) |
| 2 | `00:03.5–00:07.9` | 1 + dışarıdan 1 kol, merkez | Gövde sabit, göz bebekleri tedirgin yana/yukarı kayar; haricî el omuz/sırtta yavaşça hareket eder | Göz hizası CU; yavaş `push-in` | Kumaş/el aksesuarı | Kısa siyaha kararma (`0,2 sn`) |
| 3 | `00:08.0–00:13.5` | 1 (yaşlı tip), merkez | Fonem tabanlı konuşma, minimal baş eğimi, gözler hafif yana kayıp döner; sıcak yan ışık | Göz hizası CU; yavaş `push-in` | Başlık, sade üst giysi | Sert kesme (geriye dönüş başı) |
| 4 | `00:13.5–00:20.6` | 1 uzak merkez + 1 uzak sol + ExtFG | Uzak silüet neredeyse sabit; ExtFG'de bulanık figür kenarı/kapı; sisli koridor | 1-noktalı WS (frame-in-frame); yavaş `push-in` | Sokak lambaları, sis | Sert kesme (J-cut ses köprüsü) |
| 5 | `00:20.6–00:22.7` | 1 (kısmi/kol), sol alt | El yukarı kalkıp kapı üstündeki metalik nesneye doğru uzanır, kısa tutma | Hafif alçak açı MS/MCU; yavaş `push-in` | Duvar üstü metalik nesne | Sert kesme |
| 6 | `00:22.7–00:25.9` | 1, sağ/merkez kapı önü | Figür kapıyı aralayıp parlak-soğuk iç mekâna doğru yan adımla girer, kapı kapanır | Düz WS/MS dış çekim; yavaş `push-in` | Kapı, ışıklı pencere | Sert kesme (dış→iç) |
| 7 | `00:25.9–00:28.3` | 1 (arkadan) + haricî el, merkez | Sırt sabit/nefesli; haricî el sırt üstünde küçük dairesel/dikey hareket yapar | Arka MS/MCU; çok yavaş `push-in` | El aksesuarı | Sert kesme (eyleme yakınlaşma) |
| 8 | `00:28.3–00:31.4` | 1 (kısmi/kol), sağ alt | El boş kabı geniş havza içine daldırır, kısa duraksar (boşluk vurgusu), hafif kaldırır | Yüksek açı (`~45°`) insert; sabit/yavaş `push-in` | Metalik kap, taş hazne, musluk | Sert kesme |
| 9 | `00:31.4–00:34.2` | 3+ (arkadan), derinlikli | Figürler başlarının üstünde kapları aynı anda yavaşça eğip boşaltır | Arka MS; çok yavaş `push-in` | Çoklu metalik kap | Sert kesme |
| 10 | `00:34.2–00:36.8` | 0 (yalnızca nesne), merkez | Kap yukarıdan ışık dairesine düşer, 1–2 kez sekip yana yatarak durur (metalik foley) | Hafif yüksek açı insert; sabit | Metalik kap, tek ışık huzmesi | Sert kesme |
| 11 | `00:36.8–00:40.4` | 1 alt bacak (sol) + 1 el (sağ) | Alt bacak sabit; sağdan uzanan el yere düşen kaba ulaşmadan hemen önce donar | Alçak açı insert/CU; yavaş `push-in` | Metalik kap, zemin | Sert kesme + ani ses stinger |
| 12 | `00:40.4–00:44.0` | 7–8 (kalabalık), tüm kadraj | Tüm figürler donuk, tek yöne kilitli; yalnızca nefes/atmosfer aktif | Göz hizası grup MS; yavaş `push-in` | Işık huzmeleri | Sert kesme |
| 13 | `00:44.0–00:48.4` | 1 (ön merkez) + 3 (arka bulanık) | İki kol (görünür eklemli) yukarıda kabı tutar; gözler korkuyla kapanır, kap eğilir | Ön MCU; yavaş `push-in` | Metalik kap | Sert kesme |
| 14 | `00:48.4–00:52.2` | 7–8 (kalabalık), tüm kadraj | Başlar 2.5D hafif yatay kaymayla geri döner; ön-sağdaki 1 figür hafif yükselir | Grup MS; çok yavaş `pan` | — | Sert kesme |
| 15 | `00:52.2–00:56.9` | 1 alt bacak (ön) + 1 (arka) | Ön figür hızlıca yürür; arka karanlıktan ikinci çift ayak/terlik belirir | Alçak açı insert; yavaş yatay takip | Alt giysi, ayakkabı, ışık şeridi | Sert kesme |
| 16 | `00:56.9–01:03.0` | 1, sağ arka (tezgâh ardı) | Figür sakin oturur/nefes alır; ön planda masa lambası sıcak ışık yayar | MS; yavaş yatay `truck/pan` (paralaks) | Masa lambası, askıda giysi | Sert kesme |
| 17 | `01:03.0–01:08.3` | 1 (el insert → yüz CU), merkez | Insert: ibrikten bardağa sıvı dökülür (`~1,1 sn`) → CU: bardak yüze yaklaşır, konuşma başlar | Insert → Göz hizası CU; yavaş `push-in` | İbrik, cam bardak | Sert kesme (shot/reverse-shot) |
| 18 | `01:08.3–01:11.3` | 1 (protagonist), merkez | Hızlı, panik dolu konuşma, ter damlaları, geniş açık gözler; arkada bulanık silüet | Göz hizası CU; yavaş `push-in` | Çizgili üst giysi | Sert kesme |
| 19 | `01:11.3–01:14.8` | 1 (gövde/eller → alt bacak) | İki el tezgâha dayalı hafif gerilir → alt açıya sert kesme, ani görsel ifşa | Insert → Alçak açı ECU; `push-in` | Tezgâh, saat zinciri | Sert kesme + stinger |
| 20 | `01:14.8–01:19.3` | 1 (yüz → alt bacak → yüz) | Çığlık/sarsıntı (`~1,5 sn`) → hızlı koşan alt bacak (`~2 sn`) → nefes nefese koşan yüz + arka silüet | CU (shake) → ECU → CU | Partiküller, nefes buharı | Sert kesme |
| 21 | `01:19.3–01:29.7` | 2 (OTS → CU reverse-shot) | Yeni figür feneri yukarıda tutar, konuşur → protagonist susar, göz bebekleri yavaşça aşağı kayar | OTS CU ↔ CU; yavaş `push-in` | El feneri, başlık | Sert kesme |
| 22 | `01:29.7–01:33.6` | 1 (yüz → dikey tilt → alt bacak) | Fener tutan el aşağı iner; kamera tilt ile ayaklara iner, kısa donma | CU → `tilt down` → ECU | El feneri, ayakkabı | Sert kesme |
| 23 | `01:33.6–01:39.8` | 1 (ön) + kalabalık silüet (arka) | Panik halinde nefes nefese yüz; arka karanlıkta çok sayıda silüet görünür | CU; yavaş `push-in` | Ter damlaları, nefes | Sert kesme |
| 24 | `01:39.8–01:46.9` | Kalabalık silüet, 1-noktalı sokak | 3 kademeli sert kesme (`~2,3 sn` aralık); her kesmede silüetler daha büyük ve yakın | 1-noktalı WS; statik / mikro `push-in` | Sokak lambası, ay, sis | Sert kesme |
| 25 | `01:46.9–02:01.0` | 2 (yaşlı tip + el insertleri) | Kapıda el feneri → alt açıya kesme, fener ayaklara iner → kısa acil konuşma → el metal sürgüyü iter → kapı altından uzun gölgeler durur | CU → ECU → CU → Insert → Alçak açı insert | Fener, sürgü, kapı | Sert kesme |
| 26 | `02:01.0–02:11.6` | 1 (yüz) → 1 (alt bacak) → 1 (yüz) | Rahatlama nefesi → yaşlı tip ayakkabısını çıkarır, fener aşağı iner (sessizlik/gerilim) → çok yakın yüz, yavaş tekinsiz gülümseme | CU → ECU → ECU; `push-in` | Ayakkabı, fener | Siyaha kararma (`0,83 sn`) |
| 27 | `02:11.6–02:31.5` | 0 (dış kapı → iç kapı → kapı) → 1 ECU | Soğuk gündüz kapıda kar/ayak izi (`dissolve/cut`) → kırık kapı, yerde boş ayakkabı → gece kapı altından gölge yaklaşır → aralıktan tek göz + 4 parmak | WS → MS (1-point) → MS (`push-in`) → ECU | Kapı, kırık tahta, ayakkabı | Sert kesme + siyaha kararma (`0,67 sn`) |

### 8.5 Referans B — Yapısal Bölüm Haritası (`00:00–11:57`, Soyutlanmış)

| Bölüm | Zaman | Süre | Baskın Işık / Mod | Temel Mekanik & Kurgu İşlevi | Geçiş |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **0. Soğuk Açılış** | `00:00–00:58` | `58 sn` | Soğuk dış → Sıcak iç | Geniş kış kurulumu (paralaks + kar) → pencereye push-in → karanlıkta lamba → doruk anından kısa diyalog + bağımsız gölge + titreyen el insert → ani hayvan tepkisi → başlık kartı | Siyaha kararma (`1,3 sn`) + erime |
| **1. Kurulum** | `00:59–01:41` | `42 sn` | Soğuk dış → Sıcak iç | İki yapılı avlu geniş planı, uzak figür yürüyüşü (kar izi) → karakter ve hayvan tanıtımı → sorun/ipucu insertleri (el, sürgü) → açık kapıdan karlı dışarıya bakış | Sert kesme + sol üst başlık |
| **2. Planlama** | `01:42–02:29` | `47 sn` | Sıcak iç (ateş) | 3-shot aile/grup toplantısı → prop insertleri → shot/reverse-shot itiraz-cevap → eylem hazırlığı inserti (fırça) → fenerin üflenip sönmesi (bölüm kapanış işareti!) | Işık sönmesi / sert kesme |
| **3. Kırılma / Olay** | `02:30–03:39` | `69 sn` | Soğuk gece → Sıcak fener | Karanlıkta ani tepki (shake) → mücadele inserti → kilit eylem inserti → kısa erime ile form/durum dönüşümü → yakın göz (0 kırpma) → duvarda bağımsız dev gölge → kapı eşiği geçişi (linear süzülme) | Sert kesme + sol üst başlık |
| **4. Yeni Düzen** | `03:39–05:14` | `95 sn` | Sıcak iç ↔ Soğuk gece | Hızlı iş montajı (`~1,5–2 sn` insert/MS planları) → uyarı diyaloğu → tekinsiz mikro detay inserti → gece ay ışığında uyanma → sabah boş yatak + bilek inserti (`tilt down`) | Sert kesme + sol üst başlık |
| **5. İpucu / Keşif** | `05:15–06:03` | `48 sn` | Soğuk/nötr iç | Yatay pan ile dizili nesne taraması → eski fotoğraf/belge inserti (yaklaşma) → açıklama diyaloğu + tepki planları → gece tekrar eden tehdit (`pan` ile uzayan yol) | Sert kesme + sol üst başlık |
| **6. Tırmanış** | `06:04–07:38` | `94 sn` | Sıcak iç ↔ Soğuk dış | Karşı-önlem insertleri (makas, ip bağlama, sabah boş ilmek) → avluda uzak figür → tartışma + duvarda dev gölge → gece takip (`pan` + geniş avlu yürüyüşü) → ani arkaya dönüş (`blur swap`) → eşikte silüet + içeri uzanan gölge → anlaşma diyaloğu | Sert kesme + sol üst başlık |
| **7. Karar / Eşik** | `07:39–08:35` | `56 sn` | Sıcak iç → Soğuk dış | Soğuk açılıştaki sahnenin tam tekrarı ve devamı → titreyen el → kritik eylem gerçekleşir → ilk kez tek göz kırpma → zincirleme çözüm insertleri → avluda figürün her adımda uzaması (`scaleY` artışı) | Sert kesme + sol üst başlık |
| **8. Doruk / Yüzleşme** | `08:36–09:42` | `66 sn` | Sıcak iç → Koyu iç | Boş oda + açık kapı → uyandırma → geniş avluda takip (kar izi) → yatay pan ile uzun bağlantı takibi → gerilme/kopma (shake) → ani sessizlik (`4 sn`) → karanlıkta fener kaldırma → **jumpscare** (parlayan göz + siyah dikey ağız + shake) | Kısa siyaha kararma (`0,13 sn`) |
| **9. Ertesi Gün / Sonuç** | `09:43–10:58` | `75 sn` | Şafak → Soğuk gece | Açık kapıda silüet → erime ile şafak ışığı → gözyaşlı yakın portreler → tek tek sayma inserti → yıl atlaması → kapı eşiğinde tanıdık yüz (0 kırpma) → kapının kalasla kapatılması + `pull-back` | Erime (`cross-dissolve`) |
| **10. Epilog / Modern Çengel** | `10:59–11:57` | `58 sn` | Nötr-soğuk dış/iç | Aynı kadrajda eski→yeni yapı dönüşümü (`dissolve` + `pull-back`) → yeni nesne insertleri → kapak açma inserti → dikiz aynası (frame-in-frame) diyalog → **son jumpscare** (camgöbeği flaş `#0C5044`) → siyah ekran (`0,9 sn`) → sessiz son ayna görüntüsü | Siyaha kararma (`0,9 sn` + bitiş) |

---

## 9. Görsel Devamlılık (Continuity) Kuralları

Yeni bir hikâye üretilirken sahneler arası görsel kopukluğu (özellikle yapay zekâ tabanlı veya çok kişili üretimde) önlemek için aşağıdaki **6 kilit kuralı** zorunlu tut:

### 9.1 Karakter ve Kıyafet Kilitleri
1. **Karakter Kimlik Kartı (Character Sheet):** Her karakter için sabit bir **görsel kimlik kodu** (ör. `KAR-01`) ve 3 açıdan (cephe, 3/4, arka) tek renk nötr arka planlı referans görseli üretilmeden sahne üretimine geçilmez.
2. **Kıyafet Durum Değişkeni:** Her sahnede karakterin giysi seti açıkça etiketlenir (`Kiyafet_A: Ev içi`, `Kiyafet_B: Gece/Uyku`, `Kiyafet_C: Dış/Kış`). Aynı akşam içinde sahneden sahneye kıyafet deseni, düğme sayısı, yaka rengi veya başlık değişmez.
3. **Asimetrik İşaret Koruması:** Yüzdeki ben, yara, saç ayrımı veya yakadaki nesne daima **aynı anatomik tarafta** (ör. karakterin kendi sağ/solu) kalır. Ayna simetri (`flip`) kullanılırsa bu katman mutlaka orijinal tarafına geri taşınır.
4. **Hasar / İz / Ter Devamlılığı:** Bir sahnede kıyafette leke oluştuysa, yüzde ter başladıysa veya bir nesne eklendiyse, o sekans bitene (veya temizlenene) kadar tüm sonraki planlarda korunur.

### 9.2 Mekân, Işık ve Nesne Devamlılığı
5. **Master Kat Planı (Floor Plan):** Her ana mekân için basit bir kuşbakışı kroki çizilir: kapı nerede, pencere nerede, ışık kaynağı nerede, kamera hangi açılardan bakıyor. Böylece ters açıya (reverse-shot) geçildiğinde arka plandaki pencere/duvar tutarlı kalır.
6. **Işık Yönü Kilidi:** Aynı sahne içinde anahtar ışık (ör. fener) karakter A'nın sağ yüzünü aydınlatıyorsa, karşısındaki karakter B'nin sol yüzü aydınlanır (ışık aralarındaysa) veya feneri tutan tarafa göre tutarlı yön korunur.
7. **Nesne Konum ve Durum Kilidi:** Bir kapı açıldıysa kapanana kadar açıktır; bir lamba söndüyse oda karanlık kalır; bir prop yere düştüyse sonraki geniş planda da yerde durur.

### 9.3 Sahne Devamlılık Takip Tablosu Şablonu
Her sahne üretiminden önce aşağıdaki satır doldurulur:

```markdown
| Plan ID | Mekân & Zaman | Karakter(ler) + Kıyafet | Konum (Ekran Sol/Orta/Sağ) | Bakış Yönü | Ana Işık Yönü & Modu | Aktif Prop(lar) & Durumu | Önceki Plandan Taşınan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| S01-P01 | MEK-01 / Gece | KAR-01 (Kiyafet_A) | Sol (1/3) | Sağa | Sağ-alt, Sıcak Lamba | Fener (yanıyor, sağ el) | — |
| S01-P02 | MEK-01 / Gece | KAR-02 (Kiyafet_A) | Sağ (1/3) | Sola | Sol-alt, Sıcak Lamba | Yok | Kapı aralık, KAR-01 feneri açık |
```

---

## 10. Yeni Hikâyeleri Üretime Dönüştürme Yöntemi (10 Aşamalı İş Akışı)

Yeni bir özgün hikâye verildiğinde tam olarak şu sırayı izle. Her aşama tamamlanıp **kapı kontrolünden** geçmeden bir sonrakine geçme.

### Aşama 1: Yeni Hikâyenin Analiz Edilmesi
- **Girdi:** Ham hikâye/konu özeti + hedef format (`9:16` kısa veya `16:9` uzun).
- **İşlem:** Türü, temayı, duygusal yayı, zaman dilimlerini, sıcak-soğuk atmosfer kontrastlarını ve **Soğuk Açılış (Hook)** için en güçlü 1–2 anı belirle. Uzun formdaysa hikâyeyi `60–90 sn`'lik bölümlere ayır ve her bölüme 1–2 kelimelik başlık ver.
- **Özgünlük Kontrolü:** Bölüm 13'teki yasaklı öğelerle hiçbir örtüşme olmadığını doğrula.
- **Çıktı:** Hikâye özet kartı, bölüm listesi, toplam tahmini süre ve plan sayısı.

### Aşama 2: Özgün Karakterlerin Oluşturulması
- **Girdi:** Hikâye karakter listesi.
- **İşlem:** Her karaktere bir kod (`KAR-01`, `KAR-02`...) ata. Bölüm 3'teki oran kurallarını ve 6 sabit evren kuralını koruyarak; her biri için **özgün** yüz silüeti, yaş dokusu, saç/başlık, 1–2 ayırt edici işaret, kıyafet setleri ve baskın renk değeri tanımla.
- **Çıktı:** Karakter tasarım sözlüğü (her karakter için 1 paragraf + sabit görsel token listesi).

### Aşama 3: Karakter Referanslarının Hazırlanması
- **Girdi:** Karakter tasarım sözlüğü.
- **İşlem:** Her ana karakter için: (a) Nötr ışıklı cephe + 3/4 + arka referans kartı; (b) 4–6 temel duygu ifadesi (nötr, endişe, korku/şok, öfke/üzüntü); (c) Yüksek detaylı ECU el ve alt bacak/ayak referansları üret/hazırla.
- **Çıktı:** Onaylı `Character Bible` (tüm üretimde değişmez referans).

### Aşama 4: Mekânların ve Ana Prop'ların Tasarlanması
- **Girdi:** Hikâyedeki mekân ve önemli nesne listesi.
- **İşlem:** Her mekâna kod (`MEK-01`, `MEK-02`...) ata. Kuşbakışı basit kat planı çıkar, **5 katmanlı 2.5D yapısını** (ExtFG, MG, BG, Far BG, FX) ve ışık/renk modunu (Bölüm 6.4 tablosundan) belirle. Hero prop'lar için ayrı referanslar hazırla.
- **Çıktı:** Onaylı `Environment & Prop Bible`.

### Aşama 5: Hikâyenin Sahnelere ve Planlara (Shot List) Ayrılması
- **Girdi:** Senaryo/anlatı metni + diyaloglar.
- **İşlem:** Metni önce sahnelere (`S01, S02...`), sonra her sahneyi `1,5–6 sn`'lik tekil planlara (`S01-P01, S01-P02...`) böl. Karmaşık fiziksel eylemleri (tutma, açma, oturma, koşma) **insert/ECU planlarına** ve `cut-on-action` kesmelerine böl. Her plan için `Anlatıcı/Diyalog`, `Süre`, `Plan Ölçeği` ve `Geçiş` belirle.
- **Çıktı:** Numaralı Shot List tablosu.

### Aşama 6: Her Plan İçin Görsel Üretim Talimatlarının Hazırlanması
- **Girdi:** Shot List + Character/Environment Bible.
- **İşlem:** Bölüm 11'deki şablonu kullanarak her planın **başlangıç ana karesi (keyframe)** için eksiksiz görsel prompt yaz (karakter tokenları, konum, duruş, ifade, mekân katmanları, ışık yönü/hex modu, lens/DoF).
- **Çıktı:** Plan bazlı görsel üretim prompt seti.

### Aşama 7: Karakter Hareketlerinin Ayrı Ayrı Tanımlanması
- **Girdi:** Onaylı görsel promptlar / ana kareler.
- **İşlem:** Her plandaki hareketi **Bölüm 4'teki 6 soruya göre** mikro düzeyde yaz. "Karakter yürür / konuşur" gibi yüzeysel ifadeleri yasakla. Vücut parçası, yön, mesafe/açı, süre, easing (`Ease-In-Out` / `Linear` / `Fast-Out`), göz kırpma durumu, nefes/idle ve bitiş durumunu açıkça belirt.
- **Çıktı:** Plan bazlı hareket/animasyon yönergesi.

### Aşama 8: Kamera Hareketlerinin ve Atmosferin Belirlenmesi
- **Girdi:** Hareket yönergeleri.
- **İşlem:** Her plana **Bölüm 7.1'den** bir kamera hareketi (`slow push-in`, `pull-back`, `truck`, `tilt`, `shake` veya kasıtlı `statik`), başlangıç/bitiş ölçeği, atmosferik partiküller (toz, kar, buhar, kıvılcım) ve ışık titremesi ekle.
- **Çıktı:** Birleşik nihai video/animasyon üretim promptları + ses/foley notları.

### Aşama 9: Sahne Devamlılığının Kontrol Edilmesi
- **Girdi:** Tüm üretilmiş kareler/klipler + Devamlılık Tablosu (Bölüm 9.3).
- **İşlem:** Klipleri sırayla yan yana diz; kıyafet, yüz işareti, 180° bakış aksı, ışık yönü, prop durumu, renk sıcaklığı tutarlılığını ve ses köprülerini (J/L-cut) denetle. Hatalı planları yeniden üret.
- **Çıktı:** Devamlılık onaylı ham kurgu.

### Aşama 10: Son Kalite Kontrolü ve Çıktı
- **Girdi:** Kurgu + ses miksajı + altyazı.
- **İşlem:** Altyazıları (Bölüm 2.3), bölüm başlıklarını (uzun formda), genel gren/vignette geçişini ve ses seviyelerini (`~ -18 dBFS`) uygula. **Bölüm 12'deki Kalite Kontrol Listesi**'nin tüm maddelerini tek tek işaretle.
- **Çıktı:** Yayına hazır `30 fps` master video (`1080×1920` veya `1920×1080`).

---

## 11. Prompt Üretim Standartları ve Şablonları

### 11.1 Zorunlu Sabit Stil Bloğu (Tüm Görsel/Video Promptlarına Eklenir)
Bu bloğu her promptun sonuna veya başına tutarlı biçimde yerleştir (İngilizce üretim motorları için İngilizce karşılığı da verilmiştir):

```text
[STİL BLOĞU - TR]
Kontursuz (0 px dış çizgi) 2.5D hibrit boyalı kukla/cut-out animasyon stili. Düzlemli (planar),
hafif köşeli, mat kil/ahşap kukla dokulu yarı-stilize yüzler; ince cilt gözenekleri ve düşük-orta
doygunluk. Eller ve alt bacaklar yarı-gerçekçi boyalı/detaylı, gövde ve kıyafetler sade geometrik
ve mat dokulu. 3D kamera uzayında katmanlanmış 2D diorama derinliği, ön planda bulanık çerçeveleme,
arkada sığ alan derinliği. Düşük anahtarlı (low-key) chiaroscuro aydınlatma, tek yönlü kaynaklı
ışık, ince kenar ayrım ışığı (rim light), hafif film greyni, yumuşak vignette. Karikatür konturu,
parlak plastik 3D veya anime estetiği yok.
```

```text
[STYLE BLOCK - EN]
Lineless 2.5D hybrid painted cut-out puppet animation style, zero black outlines. Semi-stylized
planar matte faces with subtle wood/clay-puppet sculpting, fine matte skin texture, muted low-to-mid
saturation. Hands and lower limbs are rendered with heightened semi-realistic painted detail,
contrasting with simplified geometric matte-textured torsos and clothing. Layered 2D diorama depth
with shallow depth of field, dark blurred foreground framing, and soft atmospheric haze. Low-key
chiaroscuro motivated lighting, split/Rembrandt face shading, subtle rim light, fine film grain,
soft vignette. No ink outlines, no glossy 3D plastic, no anime, no cartoon exaggeration.
```

### 11.2 Hareket Tarifi Kalite Standardı (Kötü vs. İyi)

| Yüzeysel / Yasaklı Tarif | Üretime Hazır / Detaylı Tarif |
| :--- | :--- |
| "Karakter konuşur." | "Gövde ve omuzlar neredeyse sabit (3,5 sn'lik çok hafif `%1` nefes salınımı). Ağız, sese uyumlu 6 pozluk basamaklı viseme geçişleriyle (`~12 Hz`) küçük ve kontrollü açılıp kapanır; çene çok az esner. 1,4. saniyede vurgulu kelimede baş yumuşak `Ease-In-Out` ile `4°` sağa-aşağı eğilip `0,5 sn` sonra merkeze döner. Gözler karşıdakine kilitli, 2,2. saniyede tek bir `0,16 sn`'lik göz kırpma yapar." |
| "Karakter korkar." | "İlk `0,5 sn` nötr dinleme (yavaş nefes). `0,5–0,7 sn` arasında ani `Fast-Out` geçişle iki kaş `18°` içten yukarı kalkar, göz kapakları tamamen açılarak üst-alt göz akı görünür, ağız küçük bir oval şeklinde aralanır, omuzlar `4 px` yükselip gövde `%2` geri çekilir. Ardından `1,8 sn` boyunca tamamen donuk (`hold`, sıfır göz kırpma); yalnızca alındaki ter damlaları ve yavaş kamera `push-in` hareket eder." |
| "Karakter yürür." | "Yalnızca diz altı görünüm (yan/3/4 alçak açı insert). Sağ ve sol bacak 3-segmentli kukla pivotuyla (diz, bilek) yavaş ve temkinli tempoda (`1,3 adım/sn`) ilerler; her adımda topuk önce temas eder, taban düz basar, zemin dokusu ayak hızıyla kayma olmadan (`no foot sliding`) sola akar. Adım temas anında `1–2 px` hafif ağırlık çöküşü; üst gövde kadraj dışındadır." |
| "Karakter kapıyı kilitler." | "Yakın insert planı; yalnızca sağ önkol ve yarı-gerçekçi boyalı el görünür. El `0,5 sn`'de soldan yatay olarak `Ease-Out` ile gelip metal sürgüyü `Grip` pozunda kavrar, `0,15 sn` duraksar, ardından `0,45 sn`'de sağa doğru sert ve kararlı biçimde iter (sürgü yuvaya girerken net `stop`). Hafif gerginlik için elin kavrama anında `2 px` kısa duraksaması; arka planda titreyen sıcak lamba ışığı." |

### 11.3 12 Zorunlu Alanlı Ana Plan Prompt Şablonu

```markdown
### PLAN: [S00-P00] | SÜRE: [X,X sn] | FORMAT: [9:16 / 16:9] | BÖLÜM: [Bölüm Adı]

1. **Karakter Görünümü:** [KAR-XX sabit kimlik tokenı — yüz yapısı, yaş, saç/başlık, ayırt edici işaret, kıyafet seti ve renk değerleri]
2. **Sahnedeki Konum:** [Yatay/dikey konum (sol 1/3, merkez, sağ 1/3), vücut yönü (cephe / 25° 3/4 / arka), kadraj içi ölçek (%)]
3. **Yapılan Hareket (Ne):** [Tek bir birincil eylem + varsa ikincil mikro eylem]
4. **Hareket Mekaniği (Nasıl):** [Hangi vücut parçaları, zaman aralığı (0,0–X,X sn), hız, easing (Ease-In-Out / Linear / Fast-Out), ağırlık merkezi, göz kırpma sayısı, idle nefes]
5. **Yüz İfadesi:** [Göz kapakları, göz bebeği yönü, kaş açısı/yüksekliği, ağız şekli, ter/gözyaşı/nefes overlay]
6. **Beden Dili:** [Duruş, omuz gerginliği, baş eğimi, kol/el pozisyonu (ör. `04_Grip`)]
7. **Mekân Özellikleri:** [MEK-XX; ExtFG bulanık öğe, MG odak yüzeyi ve prop'lar, BG mimari, Far BG atmosfer; toplam 2–5 öğe, boş duvar oranı]
8. **Kamera Açısı ve Ölçeği:** [WS / MS / MCU / CU / ECU / OTS; göz hizası / alçak / yüksek açı; perspektif (düz / 1-noktalı)]
9. **Kamera Hareketi:** [Slow push-in / pull-back / truck / tilt / shake / statik; başlangıç→bitiş ölçeği veya kayma oranı; paralaks]
10. **Işıklandırma ve Renk Modu:** [Bölüm 6.4 modu; anahtar ışık kaynağı ve yönü (sağ/sol/üst/alt); gölge yönü/oranı; rim light; hacimsel ışık; flicker; partiküller]
11. **Başlangıç ve Bitiş Durumu:** [İlk kare (`t=0`): ... | Son kare (`t=son`): ... | Geçiş: Sert kesme / Kararma / Erime]
12. **Devamlılık Notu:** [Önceki plandan korunanlar (kıyafet, bakış aksı, ışık yönü, prop durumu, iz/ter) → Sonraki plana aktarılanlar]
13. **Ses / Foley / Altyazı (Opsiyonel ama Önerilen):** [Anlatıcı/diyalog metni (kırmızı vurgu kelimesi işaretli), foley sesi, ortam, müzik durumu]
```

### 11.4 Özelleştirilmiş Hızlı Prompt Şablonları

#### Şablon A — Karakter Referans Kartı (Character Sheet)
```text
[KAR-XX] karakter referans sayfası, 16:9 yatay. Aynı karakterin yan yana üç görünümü:
tam cephe (0°), hafif üç çeyrek (25°) ve tam arka (180°). Düz nötr koyu-orta gri arka plan (#3A3D42).
Karakter özellikleri: [yaş, cinsiyet, kafa/çene şekli, boyun oranı, saç/başlık, 1-2 özgün ayırt edici işaret].
Oranlar: uzun dar boyun, [omuz genişliği] omuz, ince konik kollar, sade geometrik [kıyafet seti ve mat renkler].
Yüz ifadesi tamamen nötr, gözler karşıya bakıyor. Yumuşak dengeli nötr aydınlatma (dramatik gölge yok,
tüm detaylar net). Alt köşede aynı karakterin yüksek detaylı yarı-gerçekçi sağ eli (açık ve kavrama pozu).
[STİL BLOĞU]
```

#### Şablon B — Mekân / Arka Plan Katmanı (Environment Sheet)
```text
[MEK-XX] sahne arka planı, [9:16 / 16:9], karaktersiz (boş sahne). [Düz cephesel / simetrik 1-noktalı]
perspektif. Katmanlar: Çok ön planda koyu bulanık [kapı sövesi / dal / kiriş]; orta planda net
[zemin dokusu ve 2-3 sade anlatı prop'u]; arka planda geniş boş [duvar dokusu — gölge düşümü için açık]
ve [kapı/pencere açıklığı]; uzak planda sisli [ufuk / gece gökyüzü]. Renk ve ışık modu: [Bölüm 6.4 modu
ve hex aralıkları], anahtar ışık [kaynak ve yön], yumuşak hacimsel ışık huzmesi, düşük doygunluk.
[STİL BLOĞU]
```

#### Şablon C — Ana Kare (Still Keyframe — Image-to-Video Öncesi)
```text
[Plan ölçeği ve açı], [9:16 / 16:9]. [KAR-XX] (referansla birebir aynı yüz, saç ve [Kiyafet_X])
karenin [sol/orta/sağ] tarafında, [cephe / 25° 3/4] dönük, [bakış yönü]. Baş yüksekliği karenin
[%XX]'i, gözler üst üçte bir çizgisinde. İfade: [göz/kaş/ağız detayı]. Beden dili: [duruş/el pozu].
Mekân: [MEK-XX], ön planda bulanık [ExtFG öğesi], arkada hafif bulanık [BG öğesi].
Işıklandırma: [Anahtar ışık kaynağı ve yönü], yüzün [sağ/sol] yarısı aydınlık, diğer yarısı derin gölgede,
ince [sıcak/soğuk] rim light. [Partikül/buhar/ter detayı]. Alt [%14/%22] altyazı için sakin bırakılmış.
[STİL BLOĞU]
```

#### Şablon D — Video / Hareket Animasyon Promptu (Image-to-Video / Rig)
```text
Referans ana kareden başlayan [X,X sn], 30 fps 2.5D kukla animasyonu. Karakter kimliği, kıyafeti,
ışık yönü ve mekân düzeni boyunca kesinlikle değişmez.
Karakter hareketi: [0,0–X,X sn arasında hangi uzuv nasıl, hangi hızda ve hangi easing ile hareket eder;
ağız konuşuyorsa basamaklı viseme; göz kırpma zamanı; nefes döngüsü]. Ekstra gereksiz hareket veya
şekil bozulması (morphing) yok.
Atmosfer hareketi: [Yüzen toz/kar/buhar, lamba ışığında çok hafif titreme].
Kamera: [Slow push-in %100→%108 / slow pan / tilt / shake], son derece yumuşak ve sabit.
Bitiş: [Son karedeki tam poz ve ifade].
[STİL BLOĞU — kısa]
```

#### Şablon E — Detay / Insert Plan Promptu (El, Ayak veya Prop)
```text
Aşırı yakın plan (ECU insert), [9:16 / 16:9]. Odak: [Yalnızca sağ önkol+el / alt bacaklar / hero prop].
El/uzuv yarı-gerçekçi boyalı, belirgin eklem çizgileri ve mat cilt dokusuyla, [KAR-XX]'e ait [kumaş/kol ucu].
Eylem: [Başlangıç konumu → hareket yönü, hızı, easing, temas/duraksama anı → bitiş konumu].
Arka plan: Koyu, güçlü bulanık, sade [renk/doku]. Işık: Odak nesnesi üzerinde net [sıcak/soğuk] vurgu,
çevresi derin gölgede, küçük metalik yüzeyde tek keskin parlama. Kamera: [Sabit veya çok yavaş push-in].
[STİL BLOĞU]
```

---

## 12. Kalite Kontrol Listesi

Her yeni video çıktısından önce aşağıdaki maddeleri tek tek doğrula:

### A. Görsel Dil ve Stil
- [ ] Hiçbir karakterde, eşyada veya arka planda siyah/renkli dış kontur (ink outline) yok.
- [ ] Doku zıtlığı tutarlı: eller/alt bacaklar detaylı boyalı, gövde/kıyafetler sade geometrik, yüzler düzlemli mat.
- [ ] Tüm karakterler aynı evrenden görünüyor (göz stili, burun soyutlaması, cilt greyni ve doygunluk tavanı eşit).
- [ ] Parlak/plastik 3D parlama veya aşırı doygun neon/çizgi film renkleri yok.
- [ ] Tüm karelerde ince film greyni ve yumuşak vignette tutarlı.

### B. Işıklandırma, Renk ve Kompozisyon
- [ ] Her ışık kaynağının sahne içi mantıklı bir motivasyonu var (fener, pencere, ay, ateş vb.).
- [ ] Ortalama parlaklık sahne moduna uygun (dramatik/gece sahneleri gerçekten low-key, `%10–%35`).
- [ ] Sıcak–soğuk renk kontrastı anlatıyı destekliyor.
- [ ] Koyu arka plan önündeki karakterler ince rim light veya ton farkıyla net ayrılıyor.
- [ ] Altyazı bölgesi (`9:16` alt `%22`, `16:9` alt `%14`) kritik yüz/el/nesne detayını kapatmıyor.

### C. Hareket, Animasyon ve Mimik
- [ ] Hiçbir plan tamamen "ölü fotoğraf" değil (3+1 kuralı: karakter + kamera + atmosfer aktif).
- [ ] Aynı karede birbiriyle yarışan iki büyük eylem yok (görsel gürültü yok).
- [ ] Konuşma sırasında ağız hareketi sese senkron; baş vurgusu kısıtlı ve doğal (`±2°–6°`).
- [ ] Yürüme planlarında ayak kayması (foot sliding) yok.
- [ ] Karmaşık el/nesne etkileşimleri ve koşu/oturma anları insert veya `cut-on-action` ile temiz çözülmüş.
- [ ] Sıradan karakterler düzenli göz kırpıyor; kasıtlı tekinsiz figürler kırpmama kuralına uyuyor.
- [ ] 2D yüzlerde karton gibi yavaş `scaleX` çevirmesi veya yapay morphing/erime yok.

### D. Kamera, Kurgu ve Ses
- [ ] Kamera hareketleri yavaş ve yumuşak (sarsıntı yalnızca şok/darbe anında).
- [ ] Ortalama plan süresi hedef formata uygun (`9:16`: `~3–4 sn`, `16:9`: `~4–5 sn`), dorukta hızlanıyor.
- [ ] Süslemeli/ucuz geçiş yok; geçişlerin `%90+`'ı sert kesme.
- [ ] Her yakın insert eyleminin karşılık gelen foley sesi var.
- [ ] Kritik ifşa/şok öncesi kısa müzik/ses kesintisi kullanılmış.
- [ ] Ses miksajı dengeli (`~ -18 dBFS` ortalama, kırpma/clipping yok).
- [ ] Altyazılar okunaklı, kutusuz, yazım hatasız ve cümle başına en fazla 1–2 kırmızı vurgu kelimesi içeriyor.

### E. Görsel Devamlılık ve Özgünlük
- [ ] Karakter yüzleri, kıyafetleri, asimetrik işaretleri (ben/yara/saç) ve oranları tüm sahnelerde sabit.
- [ ] 180° bakış aksı ve diyalog ışık yönleri tutarlı.
- [ ] Açık/kapalı kapı, yanan/sönen ışık ve taşınan prop durumları sahneler arasında kopmuyor.
- [ ] Referans videolardan hiçbir hikâye, isim, diyalog, özgün kostüm, yaratık veya imza motif kopyalanmadı.

---

## 13. Yapılmaması Gereken Hatalar ve Kopyalanmayacak Öğeler

### 13.1 Referans Videolardan Kesinlikle Kopyalanmayacak Öğeler (Kırmızı Çizgiler)

| Kategori | Yasak (Kopyalanmaz) | İzin Verilen (Soyutlanmış Üretim İlkesi) |
| :--- | :--- | :--- |
| **Hikâye & Olay Örgüsü** | İki videodaki olay dizileri, kurallar, ters köşe finaller ve epilog kurguları | Soğuk açılış → geriye dönüş → kademeli tırmanış → ters köşe/çengel anlatı yapısı |
| **Senaryo & Diyaloglar** | Cümleler, replikler, uyarı sözleri, kapanış sorusu metinleri | Kısa, ekonomik replikler + dış anlatıcı dengesi + son izleyici sorusu formatı |
| **Karakter Kimlikleri** | İsimler, akrabalık bağları, meslek/rol kombinasyonları, özgün yüz tasarımları | Baş-gövde oranları, düzlemli mat boyama tekniği, 6 sabit evren kuralı |
| **Ayırt Edici Kostümler** | Birebir kıyafet, desen, başlık, ayakkabı ve renk kombinasyonları | Sade geometrik kıyafet silüeti + düşük-orta doygunluk + ince 2D desen tekniği |
| **Folklor / Yaratık / Motifler** | Videolardaki doğaüstü varlık konseptleri, fiziksel anomali motifleri, belirli tılsım/engel nesneleri | "Anatomik anomali ECU ifşası", "küçük parlak metalik hero prop", "bağımsız duvar gölgesi" mekaniği |
| **Mekân Spesifikleri** | Aynı mekân türlerinin birebir planı, kombinasyonu veya dönüşüm fikri | 5 katmanlı 2.5D diorama, frame-in-frame, sıcak-iç / soğuk-dış kontrastı |
| **Kanal / Seri Markalaması** | Kanal adı, logo, seri başlıkları, rozet metinleri, intro/outro kalıpları | Sol üst sade bölüm başlığı ve kutusuz vurgu-kelimeli altyazı yerleşimi |

### 13.2 En Yaygın 12 Üretim Hatası ve Çözümü

1. **Dış kontur eklemek:** Çizgi kalınlığı geldiği anda stil ucuz Flash çizgi filmine kayar. → *Çözüm:* Konturu sıfırla; ayrımı ton ve rim light ile sağla.
2. **Düz/plastik boyama yapmak:** Cilt ve duvarlarda doku yoksa kareler yapay ve ucuz görünür. → *Çözüm:* Her yüzeye mat boya/kâğıt/gözenek dokusu ve genel film greyni ekle.
3. **Sahneleri fazla aydınlatmak:** Gölge oranını `%50`'nin altına düşürmek atmosferi ve dramatik ağırlığı yok eder. → *Çözüm:* Low-key kal; pratik ışık dışı alanları karanlığa bırak.
4. **Tam vücut karmaşık animasyona zorlamak:** 2.5D kuklayla uzun koşu, dövüş veya kesintisiz oturma-kalkma yapmak eklem kırılmalarına yol açar. → *Çözüm:* Alt-bacak/el insert planı + `cut-on-action` + reaksiyon yüzü kesmesi kullan.
5. **Karakteri tamamen dondurmak:** Anlatıcı konuşurken sabit duran portre "slayt gösterisi" hissi verir. → *Çözüm:* 3+1 kuralını (nefes/kırpma + yavaş kamera + partikül/flicker) uygula.
6. **Her şeyi aynı anda aşırı oynatmak:** Sürekli kafa sallayan, iki elini savuran karakterler tekinsiz/komik ve yorucu görünür. → *Çözüm:* Cümle başına 1 mikro vurgu; el jestini yalnızca kritik anlara sakla.
7. **Yavaş 2D ayna çevirmesi (`scaleX`):** Yüzü yatayda büzüp ters çevirmek karton hissini ifşa eder. → *Çözüm:* Küçük açıda özellik kaydırması (2.5D fake turn), büyük açıda `blur swap` veya kesme yap.
8. **Ayak kayması (foot sliding):** Karakterin yürüme hızı ile zemin kayma hızı tutmazsa ağırlık hissi çöker. → *Çözüm:* Temas karesinde ayağı zemin noktasına kilitle; zemini tam adım mesafesi kadar kaydır.
9. **Altyazıyı kapsül/kutu içine almak veya her kelimeyi kırmızı yapmak:** Görsel bütünlüğü bozar ve vurguyu öldürür. → *Çözüm:* Kutusuz beyaz metin + koyu gölge; cümlede yalnızca 1–2 kritik kelime kırmızı.
10. **Foley seslerini atlamak:** Sessiz bir kapı sürgüsü veya adımsız yürüyüş 2.5D hareketi hafif ve sahte gösterir. → *Çözüm:* Her yakın insert eylemine net, zamanlı foley sesi bağla.
11. **Aşırı dekorla arka planı doldurmak:** Duvar kalabalıklaşırsa hem gölge oyunu okunmaz hem karakter kaybolur. → *Çözüm:* Sahne başına 2–5 prop; duvarın `%40–%60`'ı boş.
12. **Yüzeysel prompt yazmak:** "Üzgün bakar ve yürür" gibi promptlar farklı modellerde ve sahnelerde tutarsız, kontrolsüz çıktılar üretir. → *Çözüm:* Bölüm 11.3'teki 12 zorunlu alanı ve sabit stil bloğunu eksiksiz doldur.
