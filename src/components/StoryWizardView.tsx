import { useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  FileJson,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { buildAllPromptsMarkdown, createStarterProject } from '../data/sampleProject';
import type { StudioProject, VideoFormat } from '../types/studio';
import { WORKFLOW_STAGES } from '../types/studio';

interface StoryWizardViewProps {
  project: StudioProject;
  onLoadProject: (project: StudioProject) => void;
  onNavigateTab: (tab: 'studio' | 'wizard' | 'bible' | 'continuity' | 'skill') => void;
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function StoryWizardView({
  project,
  onLoadProject,
  onNavigateTab,
}: StoryWizardViewProps) {
  const [story, setStory] = useState('');
  const [format, setFormat] = useState<VideoFormat>(project.format);
  const [genre, setGenre] = useState('Atmosferik Gizem');
  const [shotCount, setShotCount] = useState(8);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (story.trim().length < 15) {
      setError('Lütfen en az 15 karakterlik bir hikâye özeti yazın.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/studio/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ story, format, genre, targetShotCount: shotCount }),
      });
      const data = (await res.json()) as { project?: StudioProject; error?: string };
      if (!res.ok || !data.project) {
        setError(data.error || 'Üretim planı oluşturulamadı.');
        return;
      }
      onLoadProject(data.project);
      onNavigateTab('studio');
    } catch {
      setError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StudioProject;
        if (
          !parsed ||
          !Array.isArray(parsed.characters) ||
          !Array.isArray(parsed.environments) ||
          !Array.isArray(parsed.shots) ||
          parsed.shots.length === 0
        ) {
          setError('Geçersiz proje JSON dosyası.');
          return;
        }
        setError(null);
        onLoadProject(parsed);
        onNavigateTab('studio');
      } catch {
        setError('JSON dosyası okunamadı.');
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div className="space-y-12">
      <section className="space-y-3 pb-6 border-b border-zinc-200 max-w-3xl">
        <p className="text-xs text-zinc-500">10 Aşamalı Üretim Hattı · SKILL.md</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-zinc-950">
          Yeni Özgün Hikâye Kurulumu
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
          Kendi hikâyenizi yazın; sistem karakter incilini, mekân paletlerini, 180° bakış aksına
          uygun plan listesini ve doğrudan oynatılabilir 2.5D sahneleri SKILL.md kurallarına göre
          oluştursun.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Story Generator Form */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-7 border border-zinc-200 rounded-md p-6 space-y-5 bg-white"
        >
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-zinc-950">Hikâye / Senaryo Özeti</span>
            <textarea
              rows={6}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Örn: Karlı bir gece, terk edilmiş bir taş saat kulesinde eski mekanizmayı tamir eden genç bir çırak, kule saatinin her gece üçte kendiliğinden geri çalıştığını fark eder..."
              className="w-full px-3 py-2.5 text-sm border border-zinc-300 rounded-sm bg-white text-zinc-950 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-zinc-950"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 block text-xs">
              <span className="font-semibold text-zinc-950">Format</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as VideoFormat)}
                className="w-full px-2.5 py-2 border border-zinc-300 rounded-sm bg-white"
              >
                <option value="16:9">16:9 Yatay (ASL ~4,4 sn)</option>
                <option value="9:16">9:16 Dikey (ASL ~3,3 sn)</option>
              </select>
            </label>

            <label className="space-y-1.5 block text-xs">
              <span className="font-semibold text-zinc-950">Tür / Ton</span>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full px-2.5 py-2 border border-zinc-300 rounded-sm bg-white"
              >
                <option value="Atmosferik Gizem">Atmosferik Gizem</option>
                <option value="Gerilim / Anlatı">Gerilim / Anlatı</option>
                <option value="Tarihi Dram">Tarihi Dram</option>
                <option value="Karanlık Masal">Karanlık Masal</option>
                <option value="Polisiye">Polisiye</option>
              </select>
            </label>

            <label className="space-y-1.5 block text-xs">
              <span className="font-semibold text-zinc-950">Hedef Plan Sayısı ({shotCount})</span>
              <input
                type="range"
                min={4}
                max={12}
                step={1}
                value={shotCount}
                onChange={(e) => setShotCount(Number(e.target.value))}
                className="w-full mt-2 accent-red-900"
              />
            </label>
          </div>

          {error && (
            <p className="text-xs text-red-800 border border-red-200 bg-red-50/60 px-3 py-2 rounded-sm">
              {error}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-sm transition-colors disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{loading ? 'Üretim Planı Hazırlanıyor...' : 'Üretim Planını Oluştur'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onLoadProject(createStarterProject());
                onNavigateTab('studio');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-zinc-800 border border-zinc-300 rounded-sm hover:bg-zinc-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Örnek Projeyi Yükle</span>
            </button>
          </div>

          {/* Export / Import Project Bundle */}
          <div className="pt-5 border-t border-zinc-200 flex flex-wrap items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={() =>
                downloadText(
                  `${project.title.toLowerCase().replace(/[^a-z0-9çğıöşü]+/gi, '-') || 'proje'}-promptlar.md`,
                  buildAllPromptsMarkdown(project),
                  'text/markdown;charset=utf-8',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-200 rounded-sm text-zinc-800 hover:bg-zinc-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tüm Promptları İndir (.md)</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadText(
                  `${project.title.toLowerCase().replace(/[^a-z0-9çğıöşü]+/gi, '-') || 'proje'}.json`,
                  JSON.stringify(project, null, 2),
                  'application/json;charset=utf-8',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-200 rounded-sm text-zinc-800 hover:bg-zinc-50"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>Proje JSON İndir</span>
            </button>

            <input
              ref={importRef}
              type="file"
              accept="application/json"
              onChange={(e) => handleImportJson(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-200 rounded-sm text-zinc-800 hover:bg-zinc-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Proje JSON Yükle</span>
            </button>
          </div>
        </form>

        {/* 10-Stage Workflow Tracker */}
        <aside className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-semibold text-zinc-950 pb-2 border-b border-zinc-200">
            Aktif Proje Aşamaları
          </h2>
          <ol className="divide-y divide-zinc-200 border-b border-zinc-200">
            {WORKFLOW_STAGES.map((stage) => {
              const ready =
                (stage.step === 1 && Boolean(project.title)) ||
                (stage.step === 2 && project.characters.length > 0) ||
                (stage.step === 3 && project.environments.length > 0) ||
                (stage.step >= 4 && stage.step <= 8 && project.shots.length > 0);
              return (
                <li key={stage.step}>
                  <button
                    type="button"
                    onClick={() => onNavigateTab(stage.targetTab)}
                    className="w-full py-2.5 flex items-start justify-between gap-3 text-left hover:bg-zinc-50 px-1.5 transition-colors group"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`font-mono text-xs tabular-nums pt-0.5 ${
                          ready ? 'text-red-900 font-semibold' : 'text-zinc-400'
                        }`}
                      >
                        {String(stage.step).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="text-xs font-medium text-zinc-950">{stage.title}</p>
                        <p className="text-[11px] text-zinc-500">{stage.summary}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-800 shrink-0 mt-1" />
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
