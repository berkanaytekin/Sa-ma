import { useState } from 'react';
import {
  COLOR_PALETTES,
  MOVEMENT_MATRIX,
  PaletteGroup,
  VIDEO_COMPARISON,
} from '../data/analysisData';

const PALETTE_FILTERS: Array<{ id: PaletteGroup; label: string }> = [
  { id: 'tumu', label: 'Tümü' },
  { id: 'sicak', label: 'Sıcak' },
  { id: 'soguk', label: 'Soğuk' },
  { id: 'ozel', label: 'Özel' },
];

export function AnalysisView() {
  const [paletteFilter, setPaletteFilter] = useState<PaletteGroup>('tumu');
  const [selectedMovementId, setSelectedMovementId] = useState<string>(MOVEMENT_MATRIX[0].id);

  const filteredPalettes =
    paletteFilter === 'tumu'
      ? COLOR_PALETTES
      : COLOR_PALETTES.filter((p) => p.group === paletteFilter);

  const activeMovement =
    MOVEMENT_MATRIX.find((m) => m.id === selectedMovementId) ?? MOVEMENT_MATRIX[0];

  return (
    <div className="space-y-16">
      {/* Intro & Key Metrics Strip */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs text-zinc-500">
            Teknik ölçüm ve piksel analizi · İçerikten arındırılmış bulgular
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-zinc-950">
            Referans Videoların Sayısal ve Yapısal Özeti
          </h1>
          <p className="text-[15px] leading-relaxed text-zinc-600">
            Aşağıdaki veriler iki referans kaydın doğrudan video akışından, sahne kesme algılamasından
            ve temsili karelerin RGB parlaklık/doygunluk örnekleminden elde edilmiştir.
          </p>
        </div>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-b border-zinc-200 pb-6">
          <div className="space-y-1">
            <dt className="text-xs text-zinc-500">Taşıyıcı kare hızı</dt>
            <dd className="font-serif text-2xl font-medium text-zinc-950 tabular-nums">30 fps</dd>
            <p className="text-xs text-zinc-500">Her iki akışta sabit</p>
          </div>
          <div className="space-y-1">
            <dt className="text-xs text-zinc-500">Ortalama plan (9:16)</dt>
            <dd className="font-serif text-2xl font-medium text-zinc-950 tabular-nums">2,9–3,7 sn</dd>
            <p className="text-xs text-zinc-500">151,57 sn · ~50 plan</p>
          </div>
          <div className="space-y-1">
            <dt className="text-xs text-zinc-500">Ortalama plan (16:9)</dt>
            <dd className="font-serif text-2xl font-medium text-zinc-950 tabular-nums">4,91 sn</dd>
            <p className="text-xs text-zinc-500">717,36 sn · medyan 4,40 sn</p>
          </div>
          <div className="space-y-1">
            <dt className="text-xs text-zinc-500">Ağız / yüz ritmi</dt>
            <dd className="font-serif text-2xl font-medium text-zinc-950 tabular-nums">12–15 Hz</dd>
            <p className="text-xs text-zinc-500">59 geçişte 29 belirgin pik</p>
          </div>
        </dl>
      </section>

      {/* Comparison Table */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-medium text-zinc-950">
            01. Referans A ve Referans B Karşılaştırması
          </h2>
          <p className="text-sm text-zinc-600">
            Dikey kısa form ile yatay uzun form aynı görsel dili paylaşır; yalnızca kurgu temposu ve
            kadraj yerleşimi uyarlanır.
          </p>
        </div>

        <div className="overflow-x-auto border-t border-b border-zinc-200">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-300 bg-zinc-50">
                <th className="py-3 px-4 font-semibold text-zinc-900">Parametre</th>
                <th className="py-3 px-4 font-semibold text-zinc-900">Referans A (9:16)</th>
                <th className="py-3 px-4 font-semibold text-zinc-900">Referans B (16:9)</th>
                <th className="py-3 px-4 font-semibold text-zinc-900">Kanıt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {VIDEO_COMPARISON.map((row) => (
                <tr key={row.metric} className="hover:bg-zinc-50/70 transition-colors">
                  <td className="py-3 px-4 font-medium text-zinc-900">{row.metric}</td>
                  <td className="py-3 px-4 text-zinc-700 font-mono text-[13px] tabular-nums">{row.refA}</td>
                  <td className="py-3 px-4 text-zinc-700 font-mono text-[13px] tabular-nums">{row.refB}</td>
                  <td className="py-3 px-4 font-mono text-xs text-zinc-600 whitespace-nowrap">{row.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5-Layer 2.5D Depth Schematic */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-medium text-zinc-950">
            02. Beş Katmanlı 2.5D Diorama Mimarisi
          </h2>
          <p className="text-sm text-zinc-600 max-w-2xl">
            Derinlik algısı karmaşık 3D modellerden değil, Z-eksenine dizilmiş beş 2D düzlemin farklı
            bulanıklık ve paralaks hızlarıyla taranmasından doğar.
          </p>
        </div>

        <div className="border border-zinc-200 bg-zinc-50 rounded-md p-6 overflow-x-auto">
          <svg
            viewBox="0 0 920 270"
            className="w-full min-w-[680px] h-auto"
            role="img"
            aria-label="5 katmanlı 2.5D sahne derinlik şeması"
          >
            {/* Camera axis */}
            <line x1="65" y1="135" x2="865" y2="135" stroke="#D4D4D8" strokeWidth="1" strokeDasharray="4 4" />
            <rect x="24" y="114" width="48" height="42" rx="3" fill="#09090B" />
            <polygon points="72,126 88,116 88,154 72,144" fill="#09090B" />
            <text x="48" y="176" textAnchor="middle" fill="#52525B" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              Kamera
            </text>

            {/* Layer 5: FX Overlay */}
            <polygon points="145,42 195,28 195,212 145,226" fill="#FFFFFF" stroke="#A1A1AA" strokeWidth="1" strokeDasharray="3 3" />
            <text x="170" y="246" textAnchor="middle" fill="#09090B" fontSize="11" fontWeight="600">Z: 0 · FX Overlay</text>
            <text x="170" y="261" textAnchor="middle" fill="#71717A" fontSize="10">Gren, vignette, kar/toz</text>

            {/* Layer 1: ExtFG */}
            <polygon points="290,46 345,32 345,208 290,222" fill="#27272A" fillOpacity="0.88" />
            <text x="317" y="246" textAnchor="middle" fill="#09090B" fontSize="11" fontWeight="600">Z: 10 · Çok Ön Plan</text>
            <text x="317" y="261" textAnchor="middle" fill="#71717A" fontSize="10">Koyu, güçlü blur (%10–20)</text>

            {/* Layer 2: MG */}
            <polygon points="455,34 520,18 520,218 455,234" fill="#991B1B" fillOpacity="0.12" stroke="#991B1B" strokeWidth="1.5" />
            <circle cx="487" cy="96" r="10" fill="#991B1B" />
            <rect x="474" y="112" width="26" height="54" rx="4" fill="#991B1B" />
            <text x="487" y="246" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="600">Z: 50 · Orta Plan (Odak)</text>
            <text x="487" y="261" textAnchor="middle" fill="#71717A" fontSize="10">Keskin karakter &amp; prop</text>

            {/* Layer 3: BG */}
            <polygon points="635,44 700,28 700,210 635,226" fill="#D4D4D8" fillOpacity="0.7" stroke="#A1A1AA" strokeWidth="1" />
            <text x="667" y="246" textAnchor="middle" fill="#09090B" fontSize="11" fontWeight="600">Z: 120 · Arka Plan</text>
            <text x="667" y="261" textAnchor="middle" fill="#71717A" fontSize="10">Hafif blur, boş duvar (%40–60)</text>

            {/* Layer 4: Far BG */}
            <polygon points="805,54 865,40 865,198 805,212" fill="#E4E4E7" stroke="#D4D4D8" strokeWidth="1" />
            <text x="835" y="246" textAnchor="middle" fill="#09090B" fontSize="11" fontWeight="600">Z: 300+ · Uzak Plan</text>
            <text x="835" y="261" textAnchor="middle" fill="#71717A" fontSize="10">Sis, ufuk, düşük kontrast</text>
          </svg>
        </div>
      </section>

      {/* Sampled Color Palettes */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-medium text-zinc-950">
              03. Ölçülmüş Renk ve Parlaklık Paletleri
            </h2>
            <p className="text-sm text-zinc-600">
              12 temsili sahne modunun ortalama gölge, orta ton ve vurgu değerleri (GÖZLEM).
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-md self-start sm:self-auto">
            {PALETTE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPaletteFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900 ${
                  paletteFilter === f.id
                    ? 'bg-white text-zinc-950 border border-zinc-200'
                    : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPalettes.map((p) => (
            <article key={p.id} className="border border-zinc-200 rounded-md overflow-hidden bg-white flex flex-col">
              <div className="grid grid-cols-3 h-16">
                <div className={p.shadowClass} title={`Gölge: ${p.shadowHex}`} />
                <div className={p.midClass} title={`Orta ton: ${p.midHex}`} />
                <div className={p.hiClass} title={`Vurgu: ${p.hiHex}`} />
              </div>
              <div className="p-4 space-y-3 flex-1 flex flex-col">
                <div className="space-y-1">
                  <p className="text-xs text-zinc-500">
                    {p.groupLabel} · Parlaklık %{p.luminance.toFixed(1).replace('.', ',')} · Doygunluk %
                    {p.saturation.toFixed(1).replace('.', ',')}
                  </p>
                  <h3 className="text-[15px] font-semibold text-zinc-950">{p.name}</h3>
                </div>

                <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-zinc-600 tabular-nums pt-1 border-t border-zinc-100">
                  <span>{p.shadowHex}</span>
                  <span>{p.midHex}</span>
                  <span>{p.hiHex}</span>
                </div>

                <div className="space-y-1">
                  <svg viewBox="0 0 100 4" className="w-full h-1.5 rounded-xs overflow-hidden" aria-hidden="true">
                    <rect x="0" y="0" width={p.darkPct} height="4" fill="#18181B" />
                    <rect x={p.darkPct} y="0" width={p.midPct} height="4" fill="#71717A" />
                    <rect x={p.darkPct + p.midPct} y="0" width={p.hiPct} height="4" fill="#D4D4D8" />
                  </svg>
                  <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
                    Koyu %{p.darkPct.toFixed(0)} / Orta %{p.midPct.toFixed(0)} / Açık %{p.hiPct.toFixed(0)}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-zinc-600 pt-1 mt-auto">{p.usage}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Movement Matrix */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-medium text-zinc-950">
            04. Hareket Mekaniği İnceleyici (11 Kategori × 6 Soru)
          </h2>
          <p className="text-sm text-zinc-600">
            Bir hareket türü seçerek vücut parçaları, hız, easing, doğallık, ağırlık merkezi ve tekrar
            kullanım kurallarını inceleyin.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 border-t border-zinc-200 divide-y divide-zinc-200">
            {MOVEMENT_MATRIX.map((m, idx) => {
              const active = m.id === activeMovement.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMovementId(m.id)}
                  className={`w-full text-left py-3 px-3 flex items-center justify-between gap-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-zinc-900 ${
                    active ? 'bg-zinc-950 text-white font-medium' : 'text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className={`font-mono text-xs tabular-nums ${active ? 'text-zinc-400' : 'text-zinc-400'}`}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate">{m.title}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 border border-zinc-200 rounded-md p-6 sm:p-8 bg-white space-y-6">
            <div className="space-y-1 pb-4 border-b border-zinc-200">
              <p className="font-mono text-xs text-red-900">{activeMovement.evidence}</p>
              <h3 className="font-serif text-2xl font-medium text-zinc-950">{activeMovement.title}</h3>
            </div>

            <dl className="divide-y divide-zinc-200 text-sm">
              {[
                { q: '1. Hangi vücut parçalarıyla gerçekleştiriliyor?', a: activeMovement.bodyParts },
                { q: '2. Hareket ne kadar hızlı?', a: activeMovement.speed },
                { q: '3. Başlangıç ve bitiş geçişi nasıl?', a: activeMovement.easing },
                { q: '4. Abartılı mı, doğal mı, mekanik mi?', a: activeMovement.feel },
                { q: '5. Ağırlık merkezi nasıl değişiyor?', a: activeMovement.centerOfGravity },
                { q: '6. Farklı sahnelerde nasıl tutarlı kullanılır?', a: activeMovement.reusability },
              ].map((row) => (
                <div key={row.q} className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <dt className="sm:col-span-5 font-medium text-zinc-900">{row.q}</dt>
                  <dd className="sm:col-span-7 text-zinc-700 leading-relaxed">{row.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
