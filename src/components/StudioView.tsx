import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ImagePlus,
  Loader2,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { COLOR_PALETTES } from '../data/analysisData';
import { buildShotMasterPrompt, createNewShot } from '../data/sampleProject';
import { StudioAudioEngine } from '../engine/audioEngine';
import { registerSpriteLoadListener, renderFrame } from '../engine/renderer25d';
import type {
  BlinkMode,
  CameraMove,
  CharacterPosition,
  EasingType,
  EmotionType,
  FacingDir,
  GazeTarget,
  LightSide,
  MotionType,
  ShotDef,
  ShotType,
  StudioProject,
  TransitionType,
} from '../types/studio';
import {
  CAMERA_LABELS,
  EMOTION_LABELS,
  MOTION_LABELS,
  SHOT_TYPE_LABELS,
  TRANSITION_LABELS,
} from '../types/studio';

export interface StudioViewHandle {
  startExport: () => void;
}

interface StudioViewProps {
  project: StudioProject;
  selectedShotId: string;
  onSelectShot: (shotId: string) => void;
  onUpdateProject: (updater: (prev: StudioProject) => StudioProject) => void;
  onExportStateChange?: (exporting: boolean, progress: number) => void;
  isMotionTest?: boolean;
  onToggleMotionTest?: () => void;
}

type InspectorTab = 'scene' | 'motion' | 'audio' | 'prompt';

function formatTimecode(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = Math.floor(safe % 60);
  const frames = Math.floor((safe - Math.floor(safe)) * 30);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

function durationFlexClass(duration: number): string {
  if (duration <= 2.2) return 'min-w-[88px] flex-[2]';
  if (duration <= 3.2) return 'min-w-[112px] flex-[3]';
  if (duration <= 4.3) return 'min-w-[138px] flex-[4]';
  if (duration <= 5.5) return 'min-w-[162px] flex-[5]';
  return 'min-w-[188px] flex-[6]';
}

export const StudioView = forwardRef<StudioViewHandle, StudioViewProps>(function StudioView(
  {
    project,
    selectedShotId,
    onSelectShot,
    onUpdateProject,
    onExportStateChange,
    isMotionTest,
    onToggleMotionTest,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<StudioAudioEngine | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => {
    let cursor = 0;
    for (const s of project.shots) {
      if (s.id === selectedShotId) {
        return cursor + Math.min(0.85, s.duration * 0.3);
      }
      cursor += Math.max(0.5, s.duration);
    }
    const first = project.shots[0];
    return first ? Math.min(0.85, first.duration * 0.3) : 0;
  });
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('scene');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);

  const playingRef = useRef(playing);
  playingRef.current = playing;
  const exportingRef = useRef(exporting);
  exportingRef.current = exporting;
  const projectRef = useRef(project);
  projectRef.current = project;
  const currentTimeRef = useRef(currentTime);
  currentTimeRef.current = currentTime;
  const activeShotIdRef = useRef(selectedShotId);
  activeShotIdRef.current = selectedShotId;

  // Compute shot start/end offsets
  const timeline = useMemo(() => {
    let cursor = 0;
    const entries = project.shots.map((shot, index) => {
      const start = cursor;
      const end = cursor + Math.max(0.5, shot.duration);
      cursor = end;
      const isChapterStart = index === 0 || project.shots[index - 1].chapter !== shot.chapter;
      return { shot, index, start, end, isChapterStart };
    });
    return { entries, totalDuration: Math.max(0.5, cursor) };
  }, [project.shots]);

  const timelineRef = useRef(timeline);
  timelineRef.current = timeline;

  const selectedEntry = useMemo(
    () => timeline.entries.find((e) => e.shot.id === selectedShotId) || timeline.entries[0],
    [timeline.entries, selectedShotId],
  );
  const selectedShot = selectedEntry?.shot;
  const selectedEnv = useMemo(
    () => project.environments.find((e) => e.id === selectedShot?.environmentId) || project.environments[0],
    [project.environments, selectedShot?.environmentId],
  );
  const isWhiteStudio = selectedEnv?.layout === 'white_studio';

  const canvasW = project.format === '9:16' ? 540 : 960;
  const canvasH = project.format === '9:16' ? 960 : 540;

  // Resolve cached HTMLImageElement for optional custom backdrops
  const getCustomImage = useCallback((url?: string): HTMLImageElement | null => {
    if (!url) return null;
    const cached = imageCacheRef.current.get(url);
    if (cached) return cached;
    const img = new Image();
    img.src = url;
    imageCacheRef.current.set(url, img);
    return img;
  }, []);

  // Initialize audio engine once
  useEffect(() => {
    audioRef.current = new StudioAudioEngine();
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setMuted(muted);
  }, [muted]);

  // Draw a specific global timestamp
  const drawAtTime = useCallback(
    (t: number, isPlaying: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const tl = timelineRef.current;
      const clamped = Math.max(0, Math.min(tl.totalDuration - 0.001, t));
      const entry =
        tl.entries.find((e) => clamped >= e.start && clamped < e.end) ||
        tl.entries[tl.entries.length - 1];
      if (!entry) return;

      const localTime = clamped - entry.start;
      const prevEntry = entry.index > 0 ? tl.entries[entry.index - 1] : null;

      const env = projectRef.current.environments.find((e) => e.id === entry.shot.environmentId);
      audioRef.current?.updateFrame(entry.shot, env, localTime, isPlaying);
      const voiceLevel = isPlaying ? (audioRef.current?.getVoiceLevel() ?? null) : null;

      renderFrame(ctx, canvas.width, canvas.height, {
        project: projectRef.current,
        shot: entry.shot,
        localTime,
        showChapterTitle: entry.isChapterStart,
        customImage: getCustomImage(entry.shot.customBackdropUrl),
        prevShot: prevEntry?.shot || null,
        prevCustomImage: prevEntry ? getCustomImage(prevEntry.shot.customBackdropUrl) : null,
        voiceLevel,
      });

      if (isPlaying && activeShotIdRef.current !== entry.shot.id) {
        activeShotIdRef.current = entry.shot.id;
        onSelectShot(entry.shot.id);
      }
    },
    [getCustomImage, onSelectShot],
  );

  // Redraw immediately when paused and project/time/format changes
  useEffect(() => {
    if (!playing) {
      drawAtTime(currentTime, false);
    }
  }, [project, currentTime, canvasW, canvasH, playing, drawAtTime]);

  // Repaint as soon as async 2.5D sprite-rig PNGs finish loading
  useEffect(() => {
    return registerSpriteLoadListener(() => {
      if (!playingRef.current) {
        drawAtTime(currentTimeRef.current, false);
      }
    });
  }, [drawAtTime]);

  // Animation loop when playing
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const next = currentTimeRef.current + dt;
      const total = timelineRef.current.totalDuration;

      if (next >= total) {
        currentTimeRef.current = total;
        setCurrentTime(total);
        drawAtTime(total - 0.01, false);
        setPlaying(false);
        audioRef.current?.stopPlayback();
        return;
      }

      currentTimeRef.current = next;
      drawAtTime(next, true);

      if (now - lastUiSync > 50) {
        lastUiSync = now;
        setCurrentTime(next);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      audioRef.current?.stopPlayback();
    };
  }, [playing, drawAtTime]);

  const prevProjectIdRef = useRef(project.id);
  useEffect(() => {
    if (prevProjectIdRef.current !== project.id) {
      prevProjectIdRef.current = project.id;
      setPlaying(false);
      audioRef.current?.stopPlayback();
      const first = project.shots[0];
      const startT = first ? Math.min(0.9, first.duration * 0.28) : 0;
      currentTimeRef.current = startT;
      setCurrentTime(startT);
    }
  }, [project.id, project.shots]);

  const togglePlay = () => {
    if (exporting) return;
    audioRef.current?.ensureStarted();
    // Preload any attached voice clips right on the user gesture for seamless lip-sync playback
    projectRef.current.shots.forEach((s) => {
      if (s.audioUrl) {
        void audioRef.current?.preloadVoice(s.audioUrl);
      }
    });
    if (!playing && currentTimeRef.current >= timeline.totalDuration - 0.05) {
      currentTimeRef.current = 0;
      setCurrentTime(0);
    }
    setPlaying((p) => !p);
  };

  const seekTo = (t: number) => {
    if (exporting) return;
    const clamped = Math.max(0, Math.min(timeline.totalDuration, t));
    currentTimeRef.current = clamped;
    setCurrentTime(clamped);
    const entry = timeline.entries.find((e) => clamped >= e.start && clamped <= e.end);
    if (entry && entry.shot.id !== selectedShotId) {
      onSelectShot(entry.shot.id);
    }
    drawAtTime(clamped, playingRef.current);
  };

  const jumpToShot = (shotId: string) => {
    const entry = timeline.entries.find((e) => e.shot.id === shotId);
    if (!entry) return;
    onSelectShot(shotId);
    const target = entry.start + Math.min(0.75, entry.shot.duration * 0.3);
    currentTimeRef.current = target;
    setCurrentTime(target);
    drawAtTime(target, playingRef.current);
  };

  // Sync canvas frame when selectedShotId changes externally (e.g., add/duplicate shot or Continuity jump) while paused
  useEffect(() => {
    if (playingRef.current || exportingRef.current) return;
    const entry = timeline.entries.find((e) => e.shot.id === selectedShotId);
    if (!entry) return;
    if (currentTimeRef.current < entry.start || currentTimeRef.current >= entry.end) {
      const target = entry.start + Math.min(0.75, entry.shot.duration * 0.3);
      currentTimeRef.current = target;
      setCurrentTime(target);
      drawAtTime(target, false);
    }
  }, [selectedShotId, timeline, drawAtTime]);

  const handleStepShot = (delta: -1 | 1) => {
    if (!selectedEntry) return;
    const nextIdx = Math.max(0, Math.min(timeline.entries.length - 1, selectedEntry.index + delta));
    jumpToShot(timeline.entries[nextIdx].shot.id);
  };

  // Real-time 30 fps WebM export via Canvas captureStream + MediaRecorder
  const startExport = useCallback(() => {
    if (exportingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      setExportError('Bu tarayıcı video kaydını (MediaRecorder) desteklemiyor.');
      return;
    }

    setExportError(null);
    setPlaying(false);
    audioRef.current?.stopPlayback();
    audioRef.current?.ensureStarted();

    const mimeCandidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

    const videoStream = canvas.captureStream(30);
    const audioStream = audioRef.current?.getExportStream();
    const combined = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...(audioStream ? audioStream.getAudioTracks() : []),
    ]);

    let recorder: MediaRecorder;
    try {
      recorder = mimeType
        ? new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 4_500_000 })
        : new MediaRecorder(combined, { videoBitsPerSecond: 4_500_000 });
    } catch {
      setExportError('Video kayıt oturumu başlatılamadı.');
      return;
    }

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = projectRef.current.title
        .toLowerCase()
        .replace(/[^a-z0-9çğıöşü]+/gi, '-')
        .replace(/^-|-$/g, '') || 'animasyon';
      a.href = url;
      a.download = `${slug}-${projectRef.current.format.replace(':', 'x')}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setExporting(false);
      setExportProgress(0);
      onExportStateChange?.(false, 0);
      audioRef.current?.stopPlayback();
    };

    setExporting(true);
    setExportProgress(1);
    onExportStateChange?.(true, 1);

    const total = timelineRef.current.totalDuration;
    const startWall = performance.now();
    currentTimeRef.current = 0;
    drawAtTime(0, true);
    recorder.start(250);

    const step = (now: number) => {
      const elapsed = (now - startWall) / 1000;
      const pct = Math.min(100, Math.round((elapsed / total) * 100));
      setExportProgress(pct);
      onExportStateChange?.(true, pct);

      if (elapsed >= total) {
        drawAtTime(total - 0.01, false);
        recorder.stop();
        return;
      }

      currentTimeRef.current = elapsed;
      setCurrentTime(elapsed);
      drawAtTime(elapsed, true);
      window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }, [drawAtTime, onExportStateChange]);

  useImperativeHandle(ref, () => ({ startExport }), [startExport]);

  // Shot mutation helpers
  const updateShot = (patch: Partial<ShotDef>) => {
    if (!selectedShot) return;
    onUpdateProject((prev) => ({
      ...prev,
      shots: prev.shots.map((s) => (s.id === selectedShot.id ? { ...s, ...patch } : s)),
    }));
  };

  const addShot = () => {
    const newShot = createNewShot(project, selectedEntry?.index);
    const insertAt = selectedEntry ? selectedEntry.index + 1 : project.shots.length;
    onUpdateProject((prev) => {
      const next = [...prev.shots];
      next.splice(insertAt, 0, newShot);
      return { ...prev, shots: next };
    });
    onSelectShot(newShot.id);
  };

  const duplicateShot = () => {
    if (!selectedShot || !selectedEntry) return;
    const copy: ShotDef = {
      ...selectedShot,
      id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: `${selectedShot.code}b`,
      highlightWords: [...selectedShot.highlightWords],
      characterIds: [...selectedShot.characterIds],
    };
    onUpdateProject((prev) => {
      const next = [...prev.shots];
      next.splice(selectedEntry.index + 1, 0, copy);
      return { ...prev, shots: next };
    });
    onSelectShot(copy.id);
  };

  const deleteShot = () => {
    if (!selectedShot || project.shots.length <= 1) return;
    const idx = selectedEntry?.index ?? 0;
    onUpdateProject((prev) => ({
      ...prev,
      shots: prev.shots.filter((s) => s.id !== selectedShot.id),
    }));
    const fallback = project.shots[idx > 0 ? idx - 1 : 1];
    if (fallback) onSelectShot(fallback.id);
  };

  const moveShot = (delta: -1 | 1) => {
    if (!selectedEntry) return;
    const from = selectedEntry.index;
    const to = from + delta;
    if (to < 0 || to >= project.shots.length) return;
    onUpdateProject((prev) => {
      const next = [...prev.shots];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return { ...prev, shots: next };
    });
  };

  const handleBackdropUpload = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 4 * 1024 * 1024) {
      setTtsError('Özel arka plan görseli en fazla 4 MB olabilir.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateShot({ customBackdropUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateVoice = async () => {
    if (!selectedShot || !selectedShot.subtitle.trim() || ttsLoading) return;
    setTtsLoading(true);
    setTtsError(null);
    const primaryChar = project.characters.find((c) => c.id === selectedShot.primaryCharacterId);
    try {
      const res = await fetch('/api/studio/generate-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedShot.subtitle,
          voice: primaryChar?.voice || 'Charon',
          emotion: selectedShot.emotion,
          archetype: primaryChar?.archetype,
        }),
      });
      const data = (await res.json()) as { audioUrl?: string; error?: string };
      if (!res.ok || !data.audioUrl) {
        setTtsError(data.error || 'Seslendirme üretilemedi.');
        return;
      }
      updateShot({ audioUrl: data.audioUrl });
      void audioRef.current?.preloadVoice(data.audioUrl);
    } catch {
      setTtsError('Sunucuya bağlanılamadı.');
    } finally {
      setTtsLoading(false);
    }
  };

  const masterPrompt = useMemo(
    () => (selectedShot ? buildShotMasterPrompt(project, selectedShot, true) : ''),
    [project, selectedShot],
  );

  const handleCopyPrompt = async () => {
    if (!masterPrompt) return;
    try {
      await navigator.clipboard.writeText(masterPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      setCopiedPrompt(false);
    }
  };

  const asl = project.shots.length ? timeline.totalDuration / project.shots.length : 0;

  return (
    <div className="space-y-8">
      {/* Compact project title bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500">
            <span>{project.genre}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.shots.length} Plan</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{timeline.totalDuration.toFixed(1)} sn</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">ASL {asl.toFixed(2)} sn</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">30 fps</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-zinc-950 truncate">
            {project.title}
          </h1>
        </div>

        {/* Mode toggle & Format switch */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
          {onToggleMotionTest && (
            <button
              type="button"
              disabled={exporting}
              onClick={onToggleMotionTest}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950 transition-colors whitespace-nowrap disabled:opacity-60"
            >
              {isMotionTest ? 'Ana Projeye Dön' : 'Hareket Testi'}
            </button>
          )}
          <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-md">
            {(['16:9', '9:16'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                disabled={exporting}
                onClick={() => onUpdateProject((prev) => ({ ...prev, format: fmt }))}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap tabular-nums ${
                  project.format === fmt
                    ? 'bg-white text-zinc-950 border border-zinc-200'
                    : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main workspace grid: Canvas Stage (left/center) + Shot Inspector (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          {/* 2.5D Viewport Stage (clean bright frame for white_studio test backdrop) */}
          <div
            className={
              isWhiteStudio
                ? 'bg-zinc-100 border border-zinc-200 rounded-md p-3 sm:p-4 flex flex-col items-center justify-center overflow-hidden'
                : 'bg-zinc-950 rounded-md p-3 sm:p-4 flex flex-col items-center justify-center overflow-hidden'
            }
          >
            <canvas
              ref={canvasRef}
              width={canvasW}
              height={canvasH}
              className={
                project.format === '9:16'
                  ? `h-[480px] sm:h-[540px] w-auto max-w-full rounded-xs block ${isWhiteStudio ? 'bg-white border border-zinc-200' : 'bg-black'}`
                  : `w-full h-auto aspect-video rounded-xs block ${isWhiteStudio ? 'bg-white border border-zinc-200' : 'bg-black'}`
              }
            />
          </div>

          {/* Transport controls & Scrubber */}
          <div className="border border-zinc-200 rounded-md bg-zinc-50 px-4 py-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => seekTo(0)}
                  disabled={exporting}
                  aria-label="Başa sar"
                  className="p-2 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200/70 rounded-sm transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepShot(-1)}
                  disabled={exporting}
                  aria-label="Önceki plan"
                  className="p-2 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200/70 rounded-sm transition-colors"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  disabled={exporting}
                  aria-label={playing ? 'Duraklat' : 'Oynat'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-sm transition-colors"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{playing ? 'Duraklat' : 'Oynat'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepShot(1)}
                  disabled={exporting}
                  aria-label="Sonraki plan"
                  className="p-2 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200/70 rounded-sm transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
                  className="p-2 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200/70 rounded-sm transition-colors"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-zinc-700 tabular-nums">
                  {formatTimecode(currentTime)} / {formatTimecode(timeline.totalDuration)}
                </span>
                <button
                  type="button"
                  onClick={startExport}
                  disabled={exporting}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-900 border border-zinc-300 bg-white hover:bg-zinc-100 rounded-sm transition-colors disabled:opacity-60"
                >
                  {exporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{exporting ? `Kaydediliyor %${exportProgress}` : 'WebM İndir'}</span>
                </button>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={timeline.totalDuration}
              step={0.03}
              value={Math.min(currentTime, timeline.totalDuration)}
              disabled={exporting}
              aria-label="Zaman çizelgesi"
              onChange={(e) => seekTo(Number(e.target.value))}
              className="w-full accent-red-900 cursor-pointer"
            />

            {exporting && (
              <div className="space-y-1">
                <progress value={exportProgress} max={100} className="w-full h-1.5 accent-red-900" />
                <p className="text-xs text-zinc-600">
                  Gerçek zamanlı 30 fps WebM dışa aktarılıyor; bitene kadar bu sekmeyi kapatmayın.
                </p>
              </div>
            )}
            {exportError && <p className="text-xs text-red-800">{exportError}</p>}
          </div>

          {/* Horizontal Shot Timeline */}
          <div className="border border-zinc-200 rounded-md p-4 space-y-3 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-zinc-950">Zaman Çizelgesi</h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveShot(-1)}
                  disabled={!selectedEntry || selectedEntry.index === 0}
                  aria-label="Sola taşı"
                  className="p-1.5 text-zinc-700 border border-zinc-200 rounded-sm hover:bg-zinc-50 disabled:opacity-40"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveShot(1)}
                  disabled={!selectedEntry || selectedEntry.index === project.shots.length - 1}
                  aria-label="Sağa taşı"
                  className="p-1.5 text-zinc-700 border border-zinc-200 rounded-sm hover:bg-zinc-50 disabled:opacity-40"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={duplicateShot}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-zinc-800 border border-zinc-200 rounded-sm hover:bg-zinc-50"
                >
                  <Copy className="w-3 h-3" />
                  <span>Çoğalt</span>
                </button>
                <button
                  type="button"
                  onClick={deleteShot}
                  disabled={project.shots.length <= 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-zinc-800 border border-zinc-200 rounded-sm hover:bg-zinc-50 disabled:opacity-40"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Sil</span>
                </button>
                <button
                  type="button"
                  onClick={addShot}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-zinc-950 rounded-sm hover:bg-zinc-800"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Plan Ekle</span>
                </button>
              </div>
            </div>

            <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
              {timeline.entries.map(({ shot }) => {
                const active = shot.id === selectedShot?.id;
                const env = project.environments.find((e) => e.id === shot.environmentId);
                const pal =
                  COLOR_PALETTES.find((p) => p.id === (shot.paletteOverrideId || env?.paletteId)) ||
                  COLOR_PALETTES[6];
                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => jumpToShot(shot.id)}
                    className={`${durationFlexClass(shot.duration)} text-left p-2.5 rounded-sm border transition-colors flex flex-col justify-between gap-2 ${
                      active
                        ? 'border-red-900 bg-zinc-50'
                        : 'border-zinc-200 bg-white hover:border-zinc-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-zinc-950">
                        {shot.code}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                        {shot.duration.toFixed(1)}s
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-600 line-clamp-2 leading-snug">
                      {shot.subtitle || SHOT_TYPE_LABELS[shot.shotType]}
                    </p>
                    <div className="flex items-center justify-between gap-1 text-[10px] text-zinc-500">
                      <span className="truncate">{shot.shotType}</span>
                      <span className="inline-flex items-center gap-0.5 shrink-0">
                        <span className={`w-2.5 h-2.5 inline-block ${pal.shadowClass}`} />
                        <span className={`w-2.5 h-2.5 inline-block ${pal.midClass}`} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel: Compact Shot Inspector */}
        {selectedShot && (
          <aside className="xl:col-span-4 border border-zinc-200 rounded-md bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-zinc-950">{selectedShot.code}</p>
                <p className="text-[11px] text-zinc-500 truncate max-w-[200px]">
                  {selectedShot.chapter}
                </p>
              </div>
              <span className="font-mono text-xs text-zinc-600 tabular-nums">
                {selectedShot.duration.toFixed(1)} sn
              </span>
            </div>

            <div className="grid grid-cols-4 border-b border-zinc-200 text-xs">
              {(
                [
                  { id: 'scene', label: 'Sahne' },
                  { id: 'motion', label: 'Hareket' },
                  { id: 'audio', label: 'Metin' },
                  { id: 'prompt', label: 'Prompt' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInspectorTab(tab.id)}
                  className={`py-2.5 font-medium border-b-2 transition-colors ${
                    inspectorTab === tab.id
                      ? 'border-red-900 text-zinc-950 bg-white'
                      : 'border-transparent text-zinc-500 hover:text-zinc-900 bg-zinc-50/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 space-y-4 text-xs max-h-[600px] overflow-y-auto">
              {inspectorTab === 'scene' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1 block">
                      <span className="text-zinc-600 font-medium">Plan Kodu</span>
                      <input
                        type="text"
                        value={selectedShot.code}
                        onChange={(e) => updateShot({ code: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                      />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-zinc-600 font-medium">Süre (sn)</span>
                      <input
                        type="number"
                        min={0.5}
                        max={12}
                        step={0.1}
                        value={selectedShot.duration}
                        onChange={(e) =>
                          updateShot({ duration: Math.max(0.5, Math.min(12, Number(e.target.value) || 1)) })
                        }
                        className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white tabular-nums"
                      />
                    </label>
                  </div>

                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Bölüm Başlığı</span>
                    <input
                      type="text"
                      value={selectedShot.chapter}
                      onChange={(e) => updateShot({ chapter: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Mekân</span>
                    <select
                      value={selectedShot.environmentId}
                      onChange={(e) => updateShot({ environmentId: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    >
                      {project.environments.map((env) => (
                        <option key={env.id} value={env.id}>
                          {env.code} — {env.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Palet Geçersiz Kılma</span>
                    <select
                      value={selectedShot.paletteOverrideId || ''}
                      onChange={(e) =>
                        updateShot({ paletteOverrideId: e.target.value || undefined })
                      }
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    >
                      <option value="">Mekân varsayılanı</option>
                      {COLOR_PALETTES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Plan Ölçeği</span>
                    <select
                      value={selectedShot.shotType}
                      onChange={(e) => updateShot({ shotType: e.target.value as ShotType })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    >
                      {Object.entries(SHOT_TYPE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="space-y-1.5">
                    <span className="text-zinc-600 font-medium block">Sahnedeki Karakterler</span>
                    <div className="space-y-1">
                      {project.characters.map((c) => {
                        const included = selectedShot.characterIds.includes(c.id);
                        return (
                          <div key={c.id} className="flex items-center justify-between gap-2">
                            <label className="inline-flex items-center gap-2 text-zinc-800 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={included}
                                onChange={(e) => {
                                  const nextIds = e.target.checked
                                    ? [...selectedShot.characterIds, c.id]
                                    : selectedShot.characterIds.filter((id) => id !== c.id);
                                  updateShot({
                                    characterIds: nextIds,
                                    primaryCharacterId: nextIds.includes(selectedShot.primaryCharacterId)
                                      ? selectedShot.primaryCharacterId
                                      : nextIds[0] || '',
                                  });
                                }}
                                className="accent-zinc-950"
                              />
                              <span>
                                {c.code} · {c.name}
                              </span>
                            </label>
                            {included && (
                              <button
                                type="button"
                                onClick={() => updateShot({ primaryCharacterId: c.id })}
                                className={`text-[11px] ${
                                  selectedShot.primaryCharacterId === c.id
                                    ? 'text-red-900 font-semibold'
                                    : 'text-zinc-400 hover:text-zinc-800'
                                }`}
                              >
                                {selectedShot.primaryCharacterId === c.id ? 'Birincil' : 'Birincil yap'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1 block">
                      <span className="text-zinc-600 font-medium">Konum</span>
                      <select
                        value={selectedShot.characterPosition}
                        onChange={(e) =>
                          updateShot({ characterPosition: e.target.value as CharacterPosition })
                        }
                        className="w-full px-2 py-1.5 border border-zinc-300 rounded-sm bg-white"
                      >
                        <option value="left">Sol</option>
                        <option value="center">Orta</option>
                        <option value="right">Sağ</option>
                      </select>
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-zinc-600 font-medium">Yön</span>
                      <select
                        value={selectedShot.facing}
                        onChange={(e) => updateShot({ facing: e.target.value as FacingDir })}
                        className="w-full px-2 py-1.5 border border-zinc-300 rounded-sm bg-white"
                      >
                        <option value="front">Cephe (0°)</option>
                        <option value="right_34">Sağa 3/4</option>
                        <option value="left_34">Sola 3/4</option>
                        <option value="back">Arka (180°)</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1 block">
                      <span className="text-zinc-600 font-medium">Işık Yönü</span>
                      <select
                        value={selectedShot.keyLightSide}
                        onChange={(e) => updateShot({ keyLightSide: e.target.value as LightSide })}
                        className="w-full px-2 py-1.5 border border-zinc-300 rounded-sm bg-white"
                      >
                        <option value="left">Sol</option>
                        <option value="right">Sağ</option>
                        <option value="top">Üst</option>
                        <option value="bottom">Alt</option>
                      </select>
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-zinc-600 font-medium">Giriş Geçişi</span>
                      <select
                        value={selectedShot.transitionIn}
                        onChange={(e) =>
                          updateShot({ transitionIn: e.target.value as TransitionType })
                        }
                        className="w-full px-2 py-1.5 border border-zinc-300 rounded-sm bg-white"
                      >
                        {Object.entries(TRANSITION_LABELS).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleBackdropUpload(e.target.files?.[0])}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-zinc-300 rounded-sm text-zinc-800 hover:bg-zinc-50"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Özel Arka Plan Yükle</span>
                    </button>
                    {selectedShot.customBackdropUrl && (
                      <button
                        type="button"
                        onClick={() => updateShot({ customBackdropUrl: undefined })}
                        className="inline-flex items-center gap-1 text-red-800 hover:underline"
                      >
                        <X className="w-3 h-3" />
                        <span>Kaldır</span>
                      </button>
                    )}
                  </div>
                </>
              )}

              {inspectorTab === 'motion' && (
                <>
                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Duygu / Mimik</span>
                    <select
                      value={selectedShot.emotion}
                      onChange={(e) => updateShot({ emotion: e.target.value as EmotionType })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    >
                      {Object.entries(EMOTION_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Birincil Hareket</span>
                    <select
                      value={selectedShot.motionType}
                      onChange={(e) => updateShot({ motionType: e.target.value as MotionType })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    >
                      {Object.entries(MOTION_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1 block">
                      <span className="text-zinc-600 font-medium">Easing</span>
                      <select
                        value={selectedShot.easing}
                        onChange={(e) => updateShot({ easing: e.target.value as EasingType })}
                        className="w-full px-2 py-1.5 border border-zinc-300 rounded-sm bg-white"
                      >
                        <option value="ease-in-out">Ease-In-Out</option>
                        <option value="fast-out">Fast-Out</option>
                        <option value="linear">Doğrusal (Linear)</option>
                      </select>
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-zinc-600 font-medium">Bakış Yönü</span>
                      <select
                        value={selectedShot.gazeTarget}
                        onChange={(e) => updateShot({ gazeTarget: e.target.value as GazeTarget })}
                        className="w-full px-2 py-1.5 border border-zinc-300 rounded-sm bg-white"
                      >
                        <option value="camera">Kamera</option>
                        <option value="left">Sol</option>
                        <option value="right">Sağ</option>
                        <option value="up">Yukarı</option>
                        <option value="down">Aşağı</option>
                      </select>
                    </label>
                  </div>

                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Göz Kırpma</span>
                    <select
                      value={selectedShot.blinkMode}
                      onChange={(e) => updateShot({ blinkMode: e.target.value as BlinkMode })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    >
                      <option value="normal">Normal (3–5 sn)</option>
                      <option value="single_at_end">Sonda tek kırpma</option>
                      <option value="none">Kırpmasız (0 kırpma)</option>
                    </select>
                  </label>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {(
                      [
                        { key: 'decoupledShadow', label: 'Bağımsız duvar gölgesi' },
                        { key: 'showSweat', label: 'Ter damlası' },
                        { key: 'showTears', label: 'Gözyaşı' },
                        { key: 'showBreath', label: 'Soğuk nefes' },
                      ] as const
                    ).map((item) => (
                      <label
                        key={item.key}
                        className="inline-flex items-center gap-2 text-zinc-800 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedShot[item.key]}
                          onChange={(e) => updateShot({ [item.key]: e.target.checked })}
                          className="accent-zinc-950"
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>

                  <label className="space-y-1 block pt-2 border-t border-zinc-100">
                    <span className="text-zinc-600 font-medium">Kamera Hareketi</span>
                    <select
                      value={selectedShot.cameraMove}
                      onChange={(e) => updateShot({ cameraMove: e.target.value as CameraMove })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    >
                      {Object.entries(CAMERA_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1 block">
                    <div className="flex justify-between">
                      <span className="text-zinc-600 font-medium">Kamera Şiddeti</span>
                      <span className="font-mono text-zinc-500 tabular-nums">
                        %{Math.round(selectedShot.cameraIntensity * 100)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={selectedShot.cameraIntensity}
                      onChange={(e) => updateShot({ cameraIntensity: Number(e.target.value) })}
                      className="w-full accent-zinc-950"
                    />
                  </label>
                </>
              )}

              {inspectorTab === 'audio' && (
                <>
                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Konuşmacı Etiketi (opsiyonel)</span>
                    <input
                      type="text"
                      value={selectedShot.speakerLabel}
                      onChange={(e) => updateShot({ speakerLabel: e.target.value })}
                      placeholder="Örn. SALİH"
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Altyazı / Diyalog</span>
                    <textarea
                      rows={3}
                      value={selectedShot.subtitle}
                      onChange={(e) => updateShot({ subtitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">
                      Kırmızı Vurgu Kelimeleri (virgülle, en fazla 2)
                    </span>
                    <input
                      type="text"
                      value={selectedShot.highlightWords.join(', ')}
                      onChange={(e) =>
                        updateShot({
                          highlightWords: e.target.value
                            .split(',')
                            .map((w) => w.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Örn. rüzgâr, ıslak"
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    />
                  </label>

                  <div className="pt-2 border-t border-zinc-100 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleGenerateVoice}
                        disabled={ttsLoading || !selectedShot.subtitle.trim()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-sm disabled:opacity-50"
                      >
                        {ttsLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Mic className="w-3.5 h-3.5" />
                        )}
                        <span>{ttsLoading ? 'Üretiliyor...' : 'Seslendir (TTS)'}</span>
                      </button>
                      {selectedShot.audioUrl && (
                        <button
                          type="button"
                          onClick={() => updateShot({ audioUrl: undefined })}
                          className="text-red-800 hover:underline"
                        >
                          Sesi temizle
                        </button>
                      )}
                    </div>
                    {selectedShot.audioUrl && (
                      <audio controls src={selectedShot.audioUrl} className="w-full h-8" />
                    )}
                    {ttsError && <p className="text-red-800">{ttsError}</p>}
                  </div>

                  <label className="space-y-1 block pt-2 border-t border-zinc-100">
                    <span className="text-zinc-600 font-medium">Foley / Ses Notu</span>
                    <input
                      type="text"
                      value={selectedShot.foleyNote}
                      onChange={(e) => updateShot({ foleyNote: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    />
                  </label>
                </>
              )}

              {inspectorTab === 'prompt' && (
                <>
                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Hareket Mekaniği (6 Soru)</span>
                    <textarea
                      rows={3}
                      value={selectedShot.motionDescription}
                      onChange={(e) => updateShot({ motionDescription: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-zinc-600 font-medium">Devamlılık Notu</span>
                    <textarea
                      rows={2}
                      value={selectedShot.continuityNote}
                      onChange={(e) => updateShot({ continuityNote: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded-sm bg-white"
                    />
                  </label>
                  <div className="space-y-2 pt-2 border-t border-zinc-100">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-600 font-medium">12 Alanlı Ana Prompt</span>
                      <button
                        type="button"
                        onClick={handleCopyPrompt}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-zinc-300 rounded-sm hover:bg-zinc-50"
                      >
                        {copiedPrompt ? (
                          <Check className="w-3 h-3 text-red-900" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedPrompt ? 'Kopyalandı' : 'Kopyala'}</span>
                      </button>
                    </div>
                    <pre className="p-3 bg-zinc-50 border border-zinc-200 rounded-sm font-mono text-[11px] leading-relaxed text-zinc-800 whitespace-pre-wrap max-h-60 overflow-y-auto">
                      {masterPrompt}
                    </pre>
                  </div>
                </>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
});
