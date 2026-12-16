import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Loader2, Search, X } from 'lucide-react';
import skillMarkdown from '../SKILL.md?raw';
import { AnalysisView } from './components/AnalysisView';
import { BibleView } from './components/BibleView';
import { ChecklistView } from './components/ChecklistView';
import { ContinuityView } from './components/ContinuityView';
import { extractHeadings, MarkdownRenderer } from './components/MarkdownRenderer';
import { PromptTemplatesView } from './components/PromptTemplatesView';
import { StoryWizardView } from './components/StoryWizardView';
import { StudioView, type StudioViewHandle } from './components/StudioView';
import {
  createEmineCharacter,
  createEmineMotionTestProject,
  createEmineShowcaseShot,
  createStarterProject,
} from './data/sampleProject';
import type { StudioProject } from './types/studio';

type ActiveTab = 'studio' | 'wizard' | 'bible' | 'continuity' | 'skill';
type SkillSubTab = 'doc' | 'analysis' | 'prompts' | 'qc';
type DocMode = 'read' | 'raw';

const STORAGE_KEY = 'hibrit-25d-project-v1';
const PREV_PROJECT_KEY = 'hibrit-25d-prev-project-v1';
const EMINE_MIGRATION_KEY = 'hibrit-25d-emine-v1';
const EMINE_TEST_MIGRATION_KEY = 'hibrit-25d-emine-test-v1';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'studio', label: 'Stüdyo' },
  { id: 'wizard', label: 'Yeni Hikâye' },
  { id: 'bible', label: 'Varlıklar' },
  { id: 'continuity', label: 'Devamlılık' },
  { id: 'skill', label: 'SKILL.md' },
];

function upgradeEmineRig(proj: StudioProject): StudioProject {
  const freshEmine = createEmineCharacter();
  return {
    ...proj,
    characters: proj.characters.map((c) =>
      c.id === 'char-emine'
        ? { ...c, voice: freshEmine.voice, spriteRig: freshEmine.spriteRig }
        : c,
    ),
  };
}

function loadInitialProject(): StudioProject {
  if (typeof window === 'undefined') return createEmineMotionTestProject();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!window.localStorage.getItem(EMINE_TEST_MIGRATION_KEY)) {
      window.localStorage.setItem(EMINE_TEST_MIGRATION_KEY, '1');
      window.localStorage.setItem(EMINE_MIGRATION_KEY, '1');
      if (raw) {
        try {
          const prevParsed = JSON.parse(raw) as StudioProject;
          if (prevParsed && prevParsed.id !== 'proj-emine-motion-test') {
            window.localStorage.setItem(PREV_PROJECT_KEY, JSON.stringify(upgradeEmineRig(prevParsed)));
          }
        } catch {
          // ignore
        }
      }
      return createEmineMotionTestProject();
    }
    if (!raw) {
      window.localStorage.setItem(EMINE_MIGRATION_KEY, '1');
      return createStarterProject();
    }
    const parsed = JSON.parse(raw) as StudioProject;
    if (
      parsed &&
      Array.isArray(parsed.characters) &&
      Array.isArray(parsed.environments) &&
      Array.isArray(parsed.shots) &&
      parsed.shots.length > 0
    ) {
      if (
        !window.localStorage.getItem(EMINE_MIGRATION_KEY) &&
        !parsed.characters.some((c) => c.id === 'char-emine')
      ) {
        window.localStorage.setItem(EMINE_MIGRATION_KEY, '1');
        const envId =
          parsed.environments.find((e) => e.id === 'env-room')?.id ||
          parsed.environments[0]?.id ||
          'env-room';
        return {
          ...parsed,
          characters: [...parsed.characters, createEmineCharacter()],
          shots: [createEmineShowcaseShot(envId), ...parsed.shots],
          updatedAt: new Date().toISOString(),
        };
      }
      return upgradeEmineRig(parsed);
    }
  } catch {
    // ignore corrupt storage
  }
  return createEmineMotionTestProject();
}

export default function App() {
  const [project, setProject] = useState<StudioProject>(loadInitialProject);
  const [selectedShotId, setSelectedShotId] = useState<string>(() => project.shots[0]?.id || '');
  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [skillSubTab, setSkillSubTab] = useState<SkillSubTab>('doc');
  const [docMode, setDocMode] = useState<DocMode>('read');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedFull, setCopiedFull] = useState(false);
  const [exportState, setExportState] = useState({ exporting: false, progress: 0 });

  const studioRef = useRef<StudioViewHandle | null>(null);
  const pendingExportRef = useRef(false);

  const headings = useMemo(() => extractHeadings(skillMarkdown), []);

  // Save project safely to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      // Fallback without huge inline data URLs if quota exceeded (keep /assets/ file paths)
      try {
        const slim: StudioProject = {
          ...project,
          characters: project.characters.map((c) =>
            c.spriteRig && c.spriteRig.fullUrl.startsWith('data:')
              ? { ...c, spriteRig: undefined }
              : c,
          ),
          shots: project.shots.map((s) => ({
            ...s,
            audioUrl: s.audioUrl?.startsWith('data:') ? undefined : s.audioUrl,
            customBackdropUrl: s.customBackdropUrl?.startsWith('data:')
              ? undefined
              : s.customBackdropUrl,
          })),
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch {
        // ignore if storage unavailable
      }
    }
  }, [project]);

  const handleUpdateProject = useCallback((updater: (prev: StudioProject) => StudioProject) => {
    setProject((prev) => ({
      ...updater(prev),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const handleLoadProject = useCallback((next: StudioProject) => {
    setProject({ ...next, updatedAt: new Date().toISOString() });
    setSelectedShotId(next.shots[0]?.id || '');
  }, []);

  const handleToggleMotionTest = useCallback(() => {
    setProject((prev) => {
      if (prev.id === 'proj-emine-motion-test') {
        try {
          const saved = window.localStorage.getItem(PREV_PROJECT_KEY);
          if (saved) {
            const parsed = JSON.parse(saved) as StudioProject;
            if (parsed?.shots?.length) {
              setSelectedShotId(parsed.shots[0].id);
              return upgradeEmineRig(parsed);
            }
          }
        } catch {
          // ignore
        }
        const starter = createStarterProject();
        setSelectedShotId(starter.shots[0]?.id || '');
        return starter;
      }
      try {
        window.localStorage.setItem(PREV_PROJECT_KEY, JSON.stringify(prev));
      } catch {
        // ignore quota errors
      }
      const testProj = createEmineMotionTestProject();
      setSelectedShotId(testProj.shots[0]?.id || '');
      return testProj;
    });
  }, []);

  const handleTabChange = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenShotInStudio = useCallback((shotId: string) => {
    setSelectedShotId(shotId);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleTriggerExport = useCallback(() => {
    if (exportState.exporting) return;
    if (activeTab === 'studio' && studioRef.current) {
      studioRef.current.startExport();
    } else {
      pendingExportRef.current = true;
      setActiveTab('studio');
    }
  }, [activeTab, exportState.exporting]);

  useEffect(() => {
    if (activeTab === 'studio' && pendingExportRef.current) {
      pendingExportRef.current = false;
      window.setTimeout(() => studioRef.current?.startExport(), 120);
    }
  }, [activeTab]);

  const handleDownloadSkill = () => {
    const blob = new Blob([skillMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'SKILL.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyFull = async () => {
    try {
      await navigator.clipboard.writeText(skillMarkdown);
      setCopiedFull(true);
      window.setTimeout(() => setCopiedFull(false), 1800);
    } catch {
      setCopiedFull(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-950 flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-zinc-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('studio');
            }}
            className="font-serif text-lg font-semibold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
          >
            Animasyon Metodolojisi
          </a>

          <nav aria-label="Ana gezinme" className="hidden md:flex items-center gap-7 text-sm">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
                    active
                      ? 'text-zinc-950 font-medium border-red-900'
                      : 'text-zinc-600 hover:text-zinc-950 border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleTriggerExport}
            disabled={exportState.exporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-zinc-950 rounded-md hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
          >
            {exportState.exporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>
              {exportState.exporting
                ? `Kaydediliyor %${exportState.progress}`
                : 'Videoyu Dışa Aktar'}
            </span>
          </button>
        </div>

        {/* Compact mobile navigation row */}
        <nav
          aria-label="Mobil gezinme"
          className="md:hidden border-t border-zinc-100 px-4 py-2 flex items-center gap-5 overflow-x-auto text-xs"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b ${
                  active
                    ? 'text-zinc-950 font-semibold border-red-900'
                    : 'text-zinc-600 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main
        id="top"
        className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
      >
        {activeTab === 'studio' && (
          <StudioView
            ref={studioRef}
            project={project}
            selectedShotId={selectedShotId}
            onSelectShot={setSelectedShotId}
            onUpdateProject={handleUpdateProject}
            onExportStateChange={(exporting, progress) => setExportState({ exporting, progress })}
            isMotionTest={project.id === 'proj-emine-motion-test'}
            onToggleMotionTest={handleToggleMotionTest}
          />
        )}

        {activeTab === 'wizard' && (
          <StoryWizardView
            project={project}
            onLoadProject={handleLoadProject}
            onNavigateTab={handleTabChange}
          />
        )}

        {activeTab === 'bible' && (
          <BibleView project={project} onUpdateProject={handleUpdateProject} />
        )}

        {activeTab === 'continuity' && (
          <ContinuityView
            project={project}
            onOpenShotInStudio={handleOpenShotInStudio}
            onUpdateProject={handleUpdateProject}
          />
        )}

        {activeTab === 'skill' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-md self-start">
                {(
                  [
                    { id: 'doc', label: 'Skill Belgesi' },
                    { id: 'analysis', label: 'Analiz Özeti' },
                    { id: 'prompts', label: 'Prompt Şablonları' },
                    { id: 'qc', label: 'Kalite Kontrol' },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSkillSubTab(sub.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                      skillSubTab === sub.id
                        ? 'bg-white text-zinc-950 border border-zinc-200'
                        : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleDownloadSkill}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-zinc-800 border border-zinc-300 rounded-md hover:bg-zinc-50 self-start sm:self-auto"
              >
                <Download className="w-3.5 h-3.5" />
                <span>SKILL.md İndir</span>
              </button>
            </div>

            {skillSubTab === 'doc' && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-md">
                      <button
                        type="button"
                        onClick={() => setDocMode('read')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-sm ${
                          docMode === 'read'
                            ? 'bg-white text-zinc-950 border border-zinc-200'
                            : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                        }`}
                      >
                        Okuma Görünümü
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocMode('raw')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-sm ${
                          docMode === 'raw'
                            ? 'bg-white text-zinc-950 border border-zinc-200'
                            : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                        }`}
                      >
                        Ham Markdown
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyFull}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-800 border border-zinc-300 rounded-md hover:bg-zinc-50"
                    >
                      {copiedFull ? (
                        <Check className="w-3.5 h-3.5 text-red-900" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedFull ? 'Kopyalandı' : 'Markdown Kopyala'}</span>
                    </button>
                  </div>

                  {docMode === 'read' && (
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Belge içinde ara..."
                        aria-label="Belge içinde ara"
                        className="w-full pl-9 pr-8 py-2 text-sm border border-zinc-300 rounded-md bg-white text-zinc-950 placeholder:text-zinc-400"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Aramayı temizle"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-800"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {docMode === 'raw' ? (
                  <section className="border border-zinc-200 rounded-md bg-zinc-50 overflow-hidden">
                    <pre className="p-6 font-mono text-[13px] leading-relaxed text-zinc-800 whitespace-pre-wrap overflow-x-auto">
                      {skillMarkdown}
                    </pre>
                  </section>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-4">
                      <p className="text-xs font-semibold text-zinc-950 pb-2 border-b border-zinc-200">
                        İçindekiler
                      </p>
                      <nav aria-label="Bölüm listesi" className="space-y-2 text-[13px] leading-snug">
                        {headings.map((h) => (
                          <a
                            key={h.id}
                            href={`#${h.id}`}
                            className="block text-zinc-600 hover:text-red-900 transition-colors py-0.5"
                          >
                            {h.text}
                          </a>
                        ))}
                      </nav>
                    </aside>
                    <article className="lg:col-span-9 min-w-0">
                      <MarkdownRenderer markdown={skillMarkdown} searchQuery={searchQuery} />
                    </article>
                  </div>
                )}
              </div>
            )}

            {skillSubTab === 'analysis' && <AnalysisView />}
            {skillSubTab === 'prompts' && <PromptTemplatesView />}
            {skillSubTab === 'qc' && <ChecklistView />}
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-200 mt-14">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
          <span>Hibrit 2.5D Anlatı Animasyonu · Üretim Stüdyosu</span>
          <span>Özgün içerik üretimi içindir; projeler tarayıcınızda saklanır.</span>
        </div>
      </footer>
    </div>
  );
}
