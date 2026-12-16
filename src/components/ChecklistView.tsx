import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { QC_ITEMS } from '../data/analysisData';

const STORAGE_KEY = 'hibrit-25d-qc-checked-v1';

const CATEGORIES = [
  { id: 'ALL', label: 'Tümü' },
  { id: 'A', label: 'Görsel Dil' },
  { id: 'B', label: 'Işık ve Renk' },
  { id: 'C', label: 'Hareket ve Mimik' },
  { id: 'D', label: 'Kamera ve Ses' },
  { id: 'E', label: 'Devamlılık ve Özgünlük' },
] as const;

type CategoryFilter = (typeof CATEGORIES)[number]['id'];

export function ChecklistView() {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [filter, setFilter] = useState<CategoryFilter>('ALL');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetAll = () => setCheckedIds([]);

  const visibleItems =
    filter === 'ALL' ? QC_ITEMS : QC_ITEMS.filter((item) => item.category === filter);

  const completedCount = checkedIds.length;
  const totalCount = QC_ITEMS.length;
  const pct = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  return (
    <div className="space-y-10 max-w-4xl">
      <section className="space-y-3">
        <p className="text-xs text-zinc-500">Bölüm 12 · Çıktı öncesi doğrulama · Tarayıcıda saklanır</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-zinc-950">
          Üretim Kalite Kontrol Listesi
        </h1>
        <p className="text-[15px] leading-relaxed text-zinc-600 max-w-2xl">
          Yeni bir özgün videoyu dışa aktarmadan önce tüm stil, hareket, ses, devamlılık ve özgünlük
          maddelerini kontrol edin.
        </p>
      </section>

      {/* Progress & Filter */}
      <div className="space-y-5 pb-6 border-b border-zinc-200">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-sm font-medium text-zinc-950 tabular-nums">
              {completedCount} / {totalCount} madde tamamlandı (%{Math.round(pct)})
            </p>
          </div>
          <button
            type="button"
            onClick={resetAll}
            disabled={completedCount === 0}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 disabled:text-zinc-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Sıfırla</span>
          </button>
        </div>

        <svg viewBox="0 0 100 2" className="w-full h-1.5 rounded-xs overflow-hidden bg-zinc-100" aria-hidden="true">
          <rect x="0" y="0" width={pct} height="2" fill="#991B1B" />
        </svg>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-md w-fit">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                filter === c.id
                  ? 'bg-white text-zinc-950 border border-zinc-200'
                  : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist rows */}
      <ul className="divide-y divide-zinc-200 border-b border-zinc-200">
        {visibleItems.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <li key={item.id}>
              <label className="flex items-start gap-4 py-4 cursor-pointer hover:bg-zinc-50/70 px-2 transition-colors">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleItem(item.id)}
                  className="mt-1 w-4 h-4 accent-red-900 rounded-xs shrink-0 cursor-pointer"
                />
                <div className="space-y-0.5">
                  <span className="block text-xs text-zinc-500">{item.categoryLabel}</span>
                  <span
                    className={`block text-[15px] leading-relaxed ${
                      isChecked ? 'line-through text-zinc-400' : 'text-zinc-800'
                    }`}
                  >
                    {item.text}
                  </span>
                </div>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
