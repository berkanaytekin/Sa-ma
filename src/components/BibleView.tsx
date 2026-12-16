import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import { COLOR_PALETTES } from '../data/analysisData';
import {
  buildCharacterSheetPrompt,
  buildEnvironmentSheetPrompt,
  createNewCharacter,
  createNewEnvironment,
} from '../data/sampleProject';
import { buildSpriteRigFromFile } from '../engine/cutoutUtil';
import {
  registerSpriteLoadListener,
  renderCharacterSheet,
  renderEnvironmentPreview,
} from '../engine/renderer25d';
import type {
  CharacterArchetype,
  CharacterDef,
  DistinctiveMark,
  EnvironmentDef,
  EnvironmentLayout,
  FacialHair,
  ForegroundFrame,
  HairStyle,
  OutfitPattern,
  ParticleType,
  StudioProject,
  TtsVoice,
} from '../types/studio';
import {
  ARCHETYPE_LABELS,
  FG_FRAME_LABELS,
  HAIR_LABELS,
  LAYOUT_LABELS,
  PARTICLE_LABELS,
  VOICE_LABELS,
} from '../types/studio';

interface BibleViewProps {
  project: StudioProject;
  onUpdateProject: (updater: (prev: StudioProject) => StudioProject) => void;
}

function CharacterSheetCanvas({ char }: { char: CharacterDef }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const paint = () => {
      const canvas = ref.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      renderCharacterSheet(ctx, canvas.width, canvas.height, char);
    };
    paint();
    return registerSpriteLoadListener(paint);
  }, [char]);
  return (
    <canvas
      ref={ref}
      width={600}
      height={260}
      className="w-full h-auto rounded-sm bg-zinc-800 block"
    />
  );
}

function EnvironmentCanvas({ env }: { env: EnvironmentDef }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderEnvironmentPreview(ctx, canvas.width, canvas.height, env);
  }, [env]);
  return (
    <canvas
      ref={ref}
      width={600}
      height={260}
      className="w-full h-auto rounded-sm bg-zinc-950 block"
    />
  );
}

export function BibleView({ project, onUpdateProject }: BibleViewProps) {
  const [section, setSection] = useState<'characters' | 'environments'>('characters');
  const [selectedCharId, setSelectedCharId] = useState(
    () => project.characters.find((c) => c.spriteRig)?.id || project.characters[0]?.id || '',
  );
  const [selectedEnvId, setSelectedEnvId] = useState(project.environments[0]?.id || '');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rigLoading, setRigLoading] = useState(false);
  const [rigError, setRigError] = useState<string | null>(null);
  const rigInputRef = useRef<HTMLInputElement | null>(null);

  const activeChar =
    project.characters.find((c) => c.id === selectedCharId) || project.characters[0];
  const activeEnv =
    project.environments.find((e) => e.id === selectedEnvId) || project.environments[0];

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const updateChar = (patch: Partial<CharacterDef>) => {
    if (!activeChar) return;
    onUpdateProject((prev) => ({
      ...prev,
      characters: prev.characters.map((c) => (c.id === activeChar.id ? { ...c, ...patch } : c)),
    }));
  };

  const updateEnv = (patch: Partial<EnvironmentDef>) => {
    if (!activeEnv) return;
    onUpdateProject((prev) => ({
      ...prev,
      environments: prev.environments.map((e) => (e.id === activeEnv.id ? { ...e, ...patch } : e)),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
        <div className="space-y-1.5">
          <p className="text-xs text-zinc-500">Aşama 2 ve 3 · Kimlik ve Mekân Sabitleme</p>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-950">
            Varlık İncili
          </h1>
        </div>
        <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-md self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSection('characters')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm ${
              section === 'characters'
                ? 'bg-white text-zinc-950 border border-zinc-200'
                : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
            }`}
          >
            Karakterler ({project.characters.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('environments')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm ${
              section === 'environments'
                ? 'bg-white text-zinc-950 border border-zinc-200'
                : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
            }`}
          >
            Mekânlar ({project.environments.length})
          </button>
        </div>
      </div>

      {section === 'characters' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3 space-y-2">
            {project.characters.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCharId(c.id)}
                className={`w-full text-left px-3 py-2.5 rounded-sm border transition-colors ${
                  c.id === activeChar?.id
                    ? 'border-red-900 bg-zinc-50'
                    : 'border-zinc-200 hover:border-zinc-400 bg-white'
                }`}
              >
                <p className="font-mono text-[11px] text-zinc-500">{c.code}</p>
                <p className="text-sm font-medium text-zinc-950">{c.name}</p>
                <p className="text-xs text-zinc-500 truncate">{c.role}</p>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                const created = createNewCharacter(project.characters.length);
                onUpdateProject((prev) => ({ ...prev, characters: [...prev.characters, created] }));
                setSelectedCharId(created.id);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Karakter</span>
            </button>
          </div>

          {activeChar && (
            <div className="lg:col-span-9 space-y-6">
              <div className="space-y-2">
                <CharacterSheetCanvas char={activeChar} />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>
                    {activeChar.spriteRig
                      ? 'Görselden ayrıştırılmış canlı 2.5D rig (baş/gövde + göz + dudak senkronu)'
                      : 'Nötr referans sayfası (#3A3D42 · kontursuz 2.5D kukla)'}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={rigInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        if (file.size > 8 * 1024 * 1024) {
                          setRigError('Karakter görseli en fazla 8 MB olabilir.');
                          return;
                        }
                        setRigLoading(true);
                        setRigError(null);
                        try {
                          const rig = await buildSpriteRigFromFile(file);
                          updateChar({ spriteRig: rig });
                        } catch (err) {
                          setRigError(
                            err instanceof Error ? err.message : 'Görsel kuklaya dönüştürülemedi.',
                          );
                        } finally {
                          setRigLoading(false);
                        }
                      }}
                    />
                    <button
                      type="button"
                      disabled={rigLoading}
                      onClick={() => rigInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-zinc-900 bg-zinc-950 text-white rounded-sm hover:bg-zinc-800 disabled:opacity-60"
                    >
                      {rigLoading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <ImagePlus className="w-3 h-3" />
                      )}
                      <span>
                        {rigLoading ? 'Ayrıştırılıyor...' : 'Görselden 2.5D Kukla Yükle'}
                      </span>
                    </button>
                    {activeChar.spriteRig && (
                      <button
                        type="button"
                        onClick={() => updateChar({ spriteRig: undefined })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-zinc-300 rounded-sm text-zinc-700 hover:bg-zinc-50"
                      >
                        <X className="w-3 h-3" />
                        <span>Rig’i Kaldır</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => copyText(activeChar.id, buildCharacterSheetPrompt(activeChar))}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-zinc-300 rounded-sm text-zinc-800 hover:bg-zinc-50"
                    >
                      {copiedId === activeChar.id ? (
                        <Check className="w-3 h-3 text-red-900" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>
                        {copiedId === activeChar.id ? 'Kopyalandı' : 'Referans Promptunu Kopyala'}
                      </span>
                    </button>
                    {project.characters.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = project.characters.filter((c) => c.id !== activeChar.id);
                          onUpdateProject((prev) => ({ ...prev, characters: remaining }));
                          setSelectedCharId(remaining[0]?.id || '');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-zinc-300 rounded-sm text-red-800 hover:bg-red-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Sil</span>
                      </button>
                    )}
                  </div>
                </div>
                {rigError && <p className="text-xs text-red-800">{rigError}</p>}
                {activeChar.spriteRig && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs border border-zinc-200 rounded-sm p-3.5 bg-zinc-50">
                    <label className="space-y-1 block">
                      <span className="text-zinc-600">
                        Göz Yüksekliği ({activeChar.spriteRig.leftEye.y.toFixed(3)})
                      </span>
                      <input
                        type="range"
                        min={0.05}
                        max={0.45}
                        step={0.002}
                        value={activeChar.spriteRig.leftEye.y}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          const r = activeChar.spriteRig!;
                          updateChar({
                            spriteRig: {
                              ...r,
                              leftEye: { ...r.leftEye, y: v },
                              rightEye: { ...r.rightEye, y: v },
                            },
                          });
                        }}
                        className="w-full accent-zinc-950"
                      />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-zinc-600">
                        Ağız Yüksekliği ({activeChar.spriteRig.mouth.y.toFixed(3)})
                      </span>
                      <input
                        type="range"
                        min={0.1}
                        max={0.55}
                        step={0.002}
                        value={activeChar.spriteRig.mouth.y}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          const r = activeChar.spriteRig!;
                          updateChar({
                            spriteRig: { ...r, mouth: { ...r.mouth, y: v } },
                          });
                        }}
                        className="w-full accent-zinc-950"
                      />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-zinc-600">
                        Boyun Pivotu ({activeChar.spriteRig.neckPivot.y.toFixed(3)})
                      </span>
                      <input
                        type="range"
                        min={0.14}
                        max={0.65}
                        step={0.003}
                        value={activeChar.spriteRig.neckPivot.y}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          const r = activeChar.spriteRig!;
                          updateChar({
                            spriteRig: { ...r, neckPivot: { ...r.neckPivot, y: v } },
                          });
                        }}
                        className="w-full accent-zinc-950"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs border border-zinc-200 rounded-md p-5 bg-white">
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Ad</span>
                  <input
                    type="text"
                    value={activeChar.name}
                    onChange={(e) => updateChar({ name: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Kod</span>
                  <input
                    type="text"
                    value={activeChar.code}
                    onChange={(e) => updateChar({ code: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm font-mono"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Arketip</span>
                  <select
                    value={activeChar.archetype}
                    onChange={(e) => updateChar({ archetype: e.target.value as CharacterArchetype })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    {Object.entries(ARCHETYPE_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Saç / Başlık</span>
                  <select
                    value={activeChar.hairStyle}
                    onChange={(e) => updateChar({ hairStyle: e.target.value as HairStyle })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    {Object.entries(HAIR_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Sakal / Bıyık</span>
                  <select
                    value={activeChar.facialHair}
                    onChange={(e) => updateChar({ facialHair: e.target.value as FacialHair })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    <option value="none">Yok</option>
                    <option value="stubble">Kirli sakal</option>
                    <option value="mustache">Bıyık</option>
                    <option value="beard">Tam sakal</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Ayırt Edici İşaret</span>
                  <select
                    value={activeChar.distinctiveMark}
                    onChange={(e) =>
                      updateChar({ distinctiveMark: e.target.value as DistinctiveMark })
                    }
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    <option value="none">Yok</option>
                    <option value="glasses">İnce gözlük</option>
                    <option value="scar_left">Sol yanak izi</option>
                    <option value="mole_left">Sol ben</option>
                    <option value="mole_right">Sağ ben</option>
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Kıyafet Deseni</span>
                  <select
                    value={activeChar.outfitPattern}
                    onChange={(e) => updateChar({ outfitPattern: e.target.value as OutfitPattern })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    <option value="solid">Düz</option>
                    <option value="vest">Yelekli</option>
                    <option value="stripes">Yatay çizgili</option>
                    <option value="dots">Noktalı</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Seslendirme Sesi</span>
                  <select
                    value={activeChar.voice}
                    onChange={(e) => updateChar({ voice: e.target.value as TtsVoice })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    {Object.entries(VOICE_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 pt-5 text-zinc-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeChar.uncanny}
                    onChange={(e) => updateChar({ uncanny: e.target.checked })}
                    className="accent-red-900"
                  />
                  <span>Tekinsiz (0 kırpma, sabit nefes)</span>
                </label>

                {/* Color pickers */}
                <div className="sm:col-span-3 grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-zinc-100">
                  {(
                    [
                      { key: 'skinTone', label: 'Cilt' },
                      { key: 'shadowTint', label: 'Gölge' },
                      { key: 'hairColor', label: 'Saç' },
                      { key: 'outfitColor', label: 'Kıyafet' },
                      { key: 'outfitAccent', label: 'Vurgu' },
                    ] as const
                  ).map((c) => (
                    <label key={c.key} className="space-y-1 block">
                      <span className="text-zinc-600">{c.label}</span>
                      <input
                        type="color"
                        value={activeChar[c.key]}
                        onChange={(e) => updateChar({ [c.key]: e.target.value })}
                        className="w-full h-8 border border-zinc-300 rounded-sm cursor-pointer bg-white"
                      />
                    </label>
                  ))}
                </div>

                {/* Proportions */}
                <label className="space-y-1 block">
                  <span className="text-zinc-600">Boyun ({activeChar.neckLength.toFixed(2)})</span>
                  <input
                    type="range"
                    min={0.9}
                    max={1.35}
                    step={0.02}
                    value={activeChar.neckLength}
                    onChange={(e) => updateChar({ neckLength: Number(e.target.value) })}
                    className="w-full accent-zinc-950"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-zinc-600">
                    Omuz ({activeChar.shoulderWidth.toFixed(2)})
                  </span>
                  <input
                    type="range"
                    min={0.78}
                    max={1.2}
                    step={0.02}
                    value={activeChar.shoulderWidth}
                    onChange={(e) => updateChar({ shoulderWidth: Number(e.target.value) })}
                    className="w-full accent-zinc-950"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-zinc-600">Baş ({activeChar.headRatio.toFixed(2)})</span>
                  <input
                    type="range"
                    min={0.85}
                    max={1.15}
                    step={0.02}
                    value={activeChar.headRatio}
                    onChange={(e) => updateChar({ headRatio: Number(e.target.value) })}
                    className="w-full accent-zinc-950"
                  />
                </label>

                <label className="sm:col-span-3 space-y-1 block">
                  <span className="font-medium text-zinc-600">Sabit Kimlik Token Özeti</span>
                  <textarea
                    rows={2}
                    value={activeChar.tokenSummary}
                    onChange={(e) => updateChar({ tokenSummary: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      )}

      {section === 'environments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3 space-y-2">
            {project.environments.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setSelectedEnvId(e.id)}
                className={`w-full text-left px-3 py-2.5 rounded-sm border transition-colors ${
                  e.id === activeEnv?.id
                    ? 'border-red-900 bg-zinc-50'
                    : 'border-zinc-200 hover:border-zinc-400 bg-white'
                }`}
              >
                <p className="font-mono text-[11px] text-zinc-500">{e.code}</p>
                <p className="text-sm font-medium text-zinc-950">{e.name}</p>
                <p className="text-xs text-zinc-500 truncate">{LAYOUT_LABELS[e.layout]}</p>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                const created = createNewEnvironment(project.environments.length);
                onUpdateProject((prev) => ({
                  ...prev,
                  environments: [...prev.environments, created],
                }));
                setSelectedEnvId(created.id);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Mekân</span>
            </button>
          </div>

          {activeEnv && (
            <div className="lg:col-span-9 space-y-6">
              <div className="space-y-2">
                <EnvironmentCanvas env={activeEnv} />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>5 katmanlı 2.5D diorama önizlemesi</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(activeEnv.id, buildEnvironmentSheetPrompt(activeEnv))}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-zinc-300 rounded-sm text-zinc-800 hover:bg-zinc-50"
                    >
                      {copiedId === activeEnv.id ? (
                        <Check className="w-3 h-3 text-red-900" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>
                        {copiedId === activeEnv.id ? 'Kopyalandı' : 'Mekân Promptunu Kopyala'}
                      </span>
                    </button>
                    {project.environments.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = project.environments.filter((e) => e.id !== activeEnv.id);
                          onUpdateProject((prev) => ({ ...prev, environments: remaining }));
                          setSelectedEnvId(remaining[0]?.id || '');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-zinc-300 rounded-sm text-red-800 hover:bg-red-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Sil</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs border border-zinc-200 rounded-md p-5 bg-white">
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Mekân Adı</span>
                  <input
                    type="text"
                    value={activeEnv.name}
                    onChange={(e) => updateEnv({ name: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Kod</span>
                  <input
                    type="text"
                    value={activeEnv.code}
                    onChange={(e) => updateEnv({ code: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm font-mono"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Mimari Düzen</span>
                  <select
                    value={activeEnv.layout}
                    onChange={(e) => updateEnv({ layout: e.target.value as EnvironmentLayout })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    {Object.entries(LAYOUT_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Ön Plan Çerçevesi</span>
                  <select
                    value={activeEnv.fgFrame}
                    onChange={(e) => updateEnv({ fgFrame: e.target.value as ForegroundFrame })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    {Object.entries(FG_FRAME_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-medium text-zinc-600">Atmosfer Partikülü</span>
                  <select
                    value={activeEnv.particleType}
                    onChange={(e) => updateEnv({ particleType: e.target.value as ParticleType })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                  >
                    {Object.entries(PARTICLE_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex items-center gap-4 pt-5">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeEnv.hasGodRays}
                      onChange={(e) => updateEnv({ hasGodRays: e.target.checked })}
                      className="accent-zinc-950"
                    />
                    <span>Işık huzmesi</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeEnv.hasFlicker}
                      onChange={(e) => updateEnv({ hasFlicker: e.target.checked })}
                      className="accent-zinc-950"
                    />
                    <span>Titreme</span>
                  </label>
                </div>

                {/* 12 Measured Palettes Selector */}
                <div className="sm:col-span-3 space-y-2 pt-2 border-t border-zinc-100">
                  <span className="font-medium text-zinc-600 block">
                    Ölçümlü Renk Paleti (12 Mod)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {COLOR_PALETTES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => updateEnv({ paletteId: p.id })}
                        className={`p-2 text-left rounded-sm border transition-colors space-y-1.5 ${
                          activeEnv.paletteId === p.id
                            ? 'border-red-900 bg-zinc-50'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <div className="grid grid-cols-3 h-3 rounded-xs overflow-hidden">
                          <span className={p.shadowClass} />
                          <span className={p.midClass} />
                          <span className={p.hiClass} />
                        </div>
                        <p className="text-[11px] font-medium text-zinc-900 truncate">{p.name}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="sm:col-span-3 space-y-1 block">
                  <span className="font-medium text-zinc-600">Kat Planı / Yerleşim Notu</span>
                  <textarea
                    rows={2}
                    value={activeEnv.floorPlanNote}
                    onChange={(e) => updateEnv({ floorPlanNote: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
