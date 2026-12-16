import { useMemo } from 'react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Info } from 'lucide-react';
import { runContinuityAudit } from '../data/sampleProject';
import type { StudioProject } from '../types/studio';
import { ChecklistView } from './ChecklistView';

interface ContinuityViewProps {
  project: StudioProject;
  onOpenShotInStudio: (shotId: string) => void;
  onUpdateProject: (updater: (prev: StudioProject) => StudioProject) => void;
}

export function ContinuityView({
  project,
  onOpenShotInStudio,
  onUpdateProject,
}: ContinuityViewProps) {
  const issues = useMemo(() => runContinuityAudit(project), [project]);
  const warnings = issues.filter((i) => i.severity === 'uyari').length;

  return (
    <div className="space-y-14">
      <section className="space-y-6">
        <div className="space-y-2 pb-5 border-b border-zinc-200">
          <p className="text-xs text-zinc-500">Aşama 9 · Devamlılık ve Kalite Denetimi</p>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-950">
            Devamlılık Tablosu
          </h1>
          <p className="text-sm text-zinc-600">
            180° bakış aksı, ışık yönü tutarlılığı, plan süresi (ASL) ve altyazı vurguları
            otomatik olarak denetlenir.
          </p>
        </div>

        {/* Audit Findings */}
        {issues.length === 0 ? (
          <div className="flex items-center gap-2.5 px-4 py-3 border border-zinc-200 rounded-sm bg-zinc-50 text-sm text-zinc-800">
            <CheckCircle2 className="w-4 h-4 text-zinc-900 shrink-0" />
            <span>Otomatik devamlılık denetiminde uyarı bulunmadı.</span>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-zinc-950">
              Otomatik Bulgular ({warnings} uyarı · {issues.length - warnings} bilgi)
            </p>
            <ul className="divide-y divide-zinc-200 border border-zinc-200 rounded-sm bg-white">
              {issues.map((issue) => (
                <li
                  key={issue.id}
                  className="px-4 py-2.5 flex items-start justify-between gap-4 text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    {issue.severity === 'uyari' ? (
                      <AlertTriangle className="w-4 h-4 text-red-800 shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-mono font-semibold text-zinc-950 mr-2">
                        {issue.shotCode}
                      </span>
                      <span className="text-zinc-500 mr-2">{issue.category}</span>
                      <span className="text-zinc-800">{issue.message}</span>
                    </div>
                  </div>
                  {issue.shotCode !== 'GENEL' && (
                    <button
                      type="button"
                      onClick={() => onOpenShotInStudio(issue.shotId)}
                      className="inline-flex items-center gap-0.5 text-zinc-700 hover:text-red-900 whitespace-nowrap shrink-0"
                    >
                      <span>Aç</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Continuity Matrix Table */}
        <div className="overflow-x-auto border border-zinc-200 rounded-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-600">
                <th className="py-2.5 px-3 font-medium">Plan</th>
                <th className="py-2.5 px-3 font-medium">Süre</th>
                <th className="py-2.5 px-3 font-medium">Mekân</th>
                <th className="py-2.5 px-3 font-medium">Ölçek</th>
                <th className="py-2.5 px-3 font-medium">Bakış</th>
                <th className="py-2.5 px-3 font-medium">Işık</th>
                <th className="py-2.5 px-3 font-medium">Geçiş</th>
                <th className="py-2.5 px-3 font-medium">Devamlılık Notu</th>
                <th className="py-2.5 px-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 bg-white">
              {project.shots.map((shot) => {
                const env = project.environments.find((e) => e.id === shot.environmentId);
                return (
                  <tr key={shot.id} className="hover:bg-zinc-50/70">
                    <td className="py-2 px-3 font-mono font-semibold text-zinc-950 whitespace-nowrap">
                      {shot.code}
                    </td>
                    <td className="py-2 px-3 font-mono text-zinc-700 tabular-nums whitespace-nowrap">
                      {shot.duration.toFixed(1)}s
                    </td>
                    <td className="py-2 px-3 text-zinc-700 whitespace-nowrap">{env?.code || '—'}</td>
                    <td className="py-2 px-3 font-mono text-zinc-700 whitespace-nowrap">
                      {shot.shotType}
                    </td>
                    <td className="py-2 px-3 text-zinc-700 whitespace-nowrap">{shot.gazeTarget}</td>
                    <td className="py-2 px-3 text-zinc-700 whitespace-nowrap">{shot.keyLightSide}</td>
                    <td className="py-2 px-3 text-zinc-700 whitespace-nowrap">{shot.transitionIn}</td>
                    <td className="py-2 px-3 min-w-[240px]">
                      <input
                        type="text"
                        value={shot.continuityNote}
                        onChange={(e) =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            shots: prev.shots.map((s) =>
                              s.id === shot.id ? { ...s, continuityNote: e.target.value } : s,
                            ),
                          }))
                        }
                        className="w-full px-2 py-1 border border-transparent hover:border-zinc-300 focus:border-zinc-500 rounded-xs bg-transparent focus:bg-white text-zinc-800"
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenShotInStudio(shot.id)}
                        className="inline-flex items-center gap-0.5 text-zinc-600 hover:text-red-900 whitespace-nowrap"
                      >
                        <span>Düzenle</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pt-8 border-t border-zinc-200">
        <ChecklistView />
      </section>
    </div>
  );
}
