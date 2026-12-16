import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  PROMPT_FIELDS,
  PROMPT_TEMPLATES,
  STYLE_BLOCK_EN,
  STYLE_BLOCK_TR,
} from '../data/analysisData';

type StyleLang = 'tr' | 'en' | 'none';

export function PromptTemplatesView() {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(PROMPT_TEMPLATES[0].id);
  const [styleLang, setStyleLang] = useState<StyleLang>('tr');
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const template =
    PROMPT_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? PROMPT_TEMPLATES[0];

  const assembledPrompt = useMemo(() => {
    const body = template.build(values);
    if (styleLang === 'tr') return `${body}\n\n[STİL BLOĞU - TR]\n${STYLE_BLOCK_TR}`;
    if (styleLang === 'en') return `${body}\n\n[STYLE BLOCK - EN]\n${STYLE_BLOCK_EN}`;
    return body;
  }, [template, values, styleLang]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(assembledPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setValues({});
  };

  return (
    <div className="space-y-12">
      <section className="max-w-2xl space-y-3">
        <p className="text-xs text-zinc-500">Bölüm 11 · Üretime hazır şablonlar ve canlı doldurma</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-zinc-950">
          Prompt Üretim Şablonları
        </h1>
        <p className="text-[15px] leading-relaxed text-zinc-600">
          Aşağıdaki alanları kendi özgün hikâyenizin kodlarıyla doldurarak sabit 2.5D stil bloğuyla
          birlikte kopyalayabilirsiniz. Boş bırakılan alanlarda şablon yer tutucuları korunur.
        </p>
      </section>

      {/* Template selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-md">
          {PROMPT_TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTemplateId(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900 ${
                selectedTemplateId === t.id
                  ? 'bg-white text-zinc-950 border border-zinc-200'
                  : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-zinc-600">
          <span>Stil bloğu:</span>
          <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-md">
            {[
              { id: 'tr' as const, label: 'Türkçe' },
              { id: 'en' as const, label: 'İngilizce' },
              { id: 'none' as const, label: 'Ekleme' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStyleLang(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  styleLang === opt.id
                    ? 'bg-white text-zinc-950 border border-zinc-200'
                    : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Builder grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-950">Değişken Alanlar</h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Temizle</span>
            </button>
          </div>

          <div className="space-y-3.5">
            {PROMPT_FIELDS.map((field) => (
              <label key={field.key} className="block space-y-1.5">
                <span className="text-xs font-medium text-zinc-700">{field.label}</span>
                {field.multiline ? (
                  <textarea
                    rows={4}
                    value={values[field.key] ?? ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md bg-white text-zinc-950 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-zinc-950"
                  />
                ) : (
                  <input
                    type="text"
                    value={values[field.key] ?? ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md bg-white text-zinc-950 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-zinc-950"
                  />
                )}
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 border border-zinc-200 rounded-md bg-zinc-50 overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-white border-b border-zinc-200">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-zinc-950 truncate">{template.label}</h2>
              <p className="text-xs text-zinc-500 truncate">{template.summary}</p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-zinc-950 text-white rounded-md hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Kopyalandı' : 'Promptu Kopyala'}</span>
            </button>
          </div>
          <pre className="p-5 font-mono text-[13px] leading-relaxed text-zinc-800 whitespace-pre-wrap overflow-x-auto">
            {assembledPrompt}
          </pre>
        </div>
      </div>

      {/* Bad vs Good motion guidance */}
      <section className="space-y-4 pt-6 border-t border-zinc-200">
        <h2 className="font-serif text-2xl font-medium text-zinc-950">
          Hareket Tarifi Standardı: Yüzeysel ve Detaylı Farkı
        </h2>
        <div className="overflow-x-auto border-t border-b border-zinc-200">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-300 bg-zinc-50">
                <th className="py-3 px-4 font-semibold text-zinc-900 w-1/4">Yüzeysel (Kaçın)</th>
                <th className="py-3 px-4 font-semibold text-zinc-900">Üretime Hazır Tarif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              <tr>
                <td className="py-3 px-4 text-zinc-500 align-top">“Karakter konuşur.”</td>
                <td className="py-3 px-4 text-zinc-700 leading-relaxed">
                  Gövde ve omuzlar neredeyse sabit (3,5 sn, %1 nefes salınımı). Ağız 6 pozluk basamaklı
                  viseme geçişleriyle (~12 Hz) kontrollü açılıp kapanır. 1,4. sn vurgulu kelimede baş
                  Ease-In-Out ile 4° sağa-aşağı eğilip 0,5 sn sonra döner; 2,2. sn tek 0,16 sn göz kırpma.
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-zinc-500 align-top">“Karakter korkar.”</td>
                <td className="py-3 px-4 text-zinc-700 leading-relaxed">
                  0,0–0,5 sn nötr dinleme. 0,5–0,7 sn ani Fast-Out ile kaşlar 18° içten yukarı kalkar,
                  üst-alt göz akı görünür, ağız küçük oval aralanır, omuzlar 4 px yükselir. 1,8 sn
                  donakalma (sıfır kırpma); yalnızca ter damlaları ve yavaş kamera push-in aktif.
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-zinc-500 align-top">“Karakter yürür.”</td>
                <td className="py-3 px-4 text-zinc-700 leading-relaxed">
                  Yalnızca diz altı alçak açı yan/3/4 insert. 3-segmentli kukla pivotu (diz, bilek) ile
                  1,3 adım/sn temkinli yürüyüş; zemin dokusu ayak hızıyla kaymasız sola akar. Temas
                  anında 1–2 px ağırlık çöküşü; üst gövde kadraj dışı.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
