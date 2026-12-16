import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  HandHeart,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  PartyPopper,
  Pause,
  Play,
  Shuffle,
  Sparkles,
  Square,
  Star,
  ThumbsUp,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHARACTERS,
  FORMATS,
  HAIR_EFFECTS,
  HAIR_STYLES,
  SCENARIOS,
} from '../data/catalog';
import {
  CanvasToolMode,
  EpisodeConfig,
  FloatingBurst,
  FormatId,
  GincanaModeId,
  SceneItem,
} from '../types/studio';
import { GincanaPanel } from './GincanaPanel';
import { CharacterMiniSvg } from './MiniPreviewSvg';
import { SceneStoryboard } from './SceneStoryboard';

interface VideoPlayerStageProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  config: EpisodeConfig;
  scenes: SceneItem[];
  activeSceneIndex: number;
  playingSceneIndex: number | null;
  playing: boolean;
  isRecording: boolean;
  progress: number;
  currentTimeSec: number;
  totalTimeSec: number;
  statusMessage: string;
  toolMode: CanvasToolMode;
  stampsCount: number;
  bursts: FloatingBurst[];
  likesCount: number;
  likedPulse: boolean;
  theaterMode: boolean;
  recordedUrl: string | null;
  narrationScript: string;
  isSpeaking: boolean;
  onCanvasPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onTogglePlay: () => void;
  onSurprise: () => void;
  onToggleMusic: () => void;
  onChangeFormat: (fmt: FormatId) => void;
  onToggleTheater: () => void;
  onSetToolMode: (mode: CanvasToolMode) => void;
  onClearStamps: () => void;
  onSelectScene: (idx: number) => void;
  onAddScene: () => void;
  onDeleteScene: (idx: number) => void;
  onGenerate30Scenes: () => void;
  onResetSingleScene: () => void;
  onLike: () => void;
  onCelebrateParty: () => void;
  onOpenSeo: () => void;
  onDownloadVideo: () => void;
  onToggleSpeakScript: () => void;
  onCopyScript: () => void;
  gincanaMode: GincanaModeId;
  mysteryRevealed: boolean;
  beforeAfterRatio: number;
  paradeTrophyAwarded: boolean;
  onChangeGincanaMode: (mode: GincanaModeId) => void;
  onRevealMystery: () => void;
  onHideMystery: () => void;
  onChangeBeforeAfter: (ratio: number) => void;
  onAwardParadeTrophy: () => void;
  onRaffleApply: () => void;
  onNextScene: () => void;
  onCheerBattle: (winnerTitle: string) => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export const VideoPlayerStage: React.FC<VideoPlayerStageProps> = ({
  canvasRef,
  config,
  scenes,
  activeSceneIndex,
  playingSceneIndex,
  playing,
  isRecording,
  progress,
  currentTimeSec,
  totalTimeSec,
  statusMessage,
  toolMode,
  stampsCount,
  bursts,
  likesCount,
  likedPulse,
  theaterMode,
  recordedUrl,
  narrationScript,
  isSpeaking,
  onCanvasPointerDown,
  onTogglePlay,
  onSurprise,
  onToggleMusic,
  onChangeFormat,
  onToggleTheater,
  onSetToolMode,
  onClearStamps,
  onSelectScene,
  onAddScene,
  onDeleteScene,
  onGenerate30Scenes,
  onResetSingleScene,
  onLike,
  onCelebrateParty,
  onOpenSeo,
  onDownloadVideo,
  onToggleSpeakScript,
  onCopyScript,
  gincanaMode,
  mysteryRevealed,
  beforeAfterRatio,
  paradeTrophyAwarded,
  onChangeGincanaMode,
  onRevealMystery,
  onHideMystery,
  onChangeBeforeAfter,
  onAwardParadeTrophy,
  onRaffleApply,
  onNextScene,
  onCheerBattle,
}) => {
  const [copied, setCopied] = useState(false);
  const [scriptOpen, setScriptOpen] = useState(true);

  const fmtInfo = FORMATS.find((f) => f.id === config.fmt) || FORMATS[0];
  const charInfo =
    CHARACTERS.find((c) => c.id === config.character) || CHARACTERS[0];
  const styleInfo =
    HAIR_STYLES.find((s) => s.id === config.style) || HAIR_STYLES[0];
  const scenarioInfo =
    SCENARIOS.find((s) => s.id === config.scenario) || SCENARIOS[0];
  const effectInfo =
    HAIR_EFFECTS.find((e) => e.id === (config.effect || 'none')) ||
    HAIR_EFFECTS[0];

  const handleCopy = () => {
    onCopyScript();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col gap-4 min-w-0">
      {/* YouTube Video Player Frame */}
      <div className="bg-[#0F172A] rounded-2xl overflow-hidden shadow-md border border-slate-800">
        <div className="relative flex items-center justify-center bg-gradient-to-b from-slate-900 to-black p-2 sm:p-3 min-h-[260px]">
          <canvas
            ref={canvasRef}
            width={fmtInfo.w}
            height={fmtInfo.h}
            onPointerDown={onCanvasPointerDown}
            aria-label="Palco interativo do episódio de massinha"
            className="block rounded-xl cursor-pointer touch-manipulation select-none shadow-lg max-w-full"
            style={{
              aspectRatio: `${fmtInfo.w} / ${fmtInfo.h}`,
              width:
                config.fmt === 'ver'
                  ? 'min(100%, 340px)'
                  : config.fmt === 'sq'
                  ? 'min(100%, 520px)'
                  : '100%',
              maxHeight: theaterMode ? '72vh' : '58vh',
              objectFit: 'contain',
            }}
          />

          {/* Floating animated bursts when kids tap the canvas */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {bursts.map((b) => (
              <div
                key={b.id}
                className="absolute animate-float-star font-display font-extrabold text-lg sm:text-xl drop-shadow"
                style={{ left: `${b.x}%`, top: `${b.y}%`, color: b.color }}
              >
                {b.label}
              </div>
            ))}
          </div>

          {/* Recording indicator only when actively recording */}
          {isRecording && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-[#FF0033] text-white px-3 py-1 rounded-full text-xs font-extrabold shadow">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span>GRAVANDO</span>
            </div>
          )}
        </div>

        {/* YouTube Player Controls Bar */}
        <div className="bg-[#0F172A] px-3 sm:px-4 pt-1 pb-3 flex flex-col gap-2">
          {/* Timeline Scrubber */}
          <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#FF0033] transition-all duration-100"
              style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onTogglePlay}
                className="flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl bg-[#FF0033] hover:bg-[#D9002B] text-white font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {playing ? (
                  <>
                    <Square className="w-4 h-4 fill-white" />
                    <span>Parar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Ver Episódio</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onSurprise}
                className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#FFC83A] hover:bg-[#F5B81D] text-[#2A1B00] font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap"
                title="Criar combinação surpresa!"
              >
                <Shuffle className="w-4 h-4" />
                <span>Surpresa!</span>
              </button>

              <button
                type="button"
                onClick={onToggleMusic}
                aria-pressed={config.music}
                className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                title={config.music ? 'Desligar música e sons' : 'Ligar música e sons'}
              >
                {config.music ? (
                  <Volume2 className="w-4 h-4 text-[#43BFE8]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                <span className="hidden sm:inline">
                  {config.music ? 'Som' : 'Mudo'}
                </span>
              </button>

              <span className="text-xs font-bold text-slate-300 tabular-nums px-1.5 whitespace-nowrap">
                {formatClock(currentTimeSec)} / {formatClock(totalTimeSec)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Format Quick Selector */}
              <div className="flex items-center bg-slate-800 rounded-xl p-1 gap-0.5">
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChangeFormat(f.id)}
                    className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      config.fmt === f.id
                        ? 'bg-[#1D9BC4] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {f.badge}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleTheater}
                aria-label={theaterMode ? 'Sair do modo cinema' : 'Modo cinema'}
                title={theaterMode ? 'Layout padrão' : 'Modo cinema'}
                className="hidden lg:flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
              >
                {theaterMode ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Kids Interactive Canvas Tools Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-slate-500 px-1">
            Brincar na tela:
          </span>
          <button
            type="button"
            onClick={() => onSetToolMode('tickle')}
            className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-sm font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap ${
              toolMode === 'tickle'
                ? 'bg-[#FFF3CD] border-[#FFC83A] text-[#5C3D00] scale-[1.02]'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <HandHeart className="w-4 h-4 text-[#FF6B5B]" />
            <span>Fazer Cócegas</span>
          </button>

          <button
            type="button"
            onClick={() => onSetToolMode('stamp_ball')}
            className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-sm font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap ${
              toolMode === 'stamp_ball'
                ? 'bg-[#E0F2FE] border-[#1D9BC4] text-[#0C4A6E] scale-[1.02]'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#1D9BC4]" />
            <span>Colar Bolinha</span>
          </button>

          <button
            type="button"
            onClick={() => onSetToolMode('stamp_star')}
            className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-sm font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap ${
              toolMode === 'stamp_star'
                ? 'bg-[#FCE7F3] border-[#EC4899] text-[#831843] scale-[1.02]'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <Star className="w-4 h-4 text-[#EC4899] fill-[#EC4899]" />
            <span>Colar Estrela</span>
          </button>

          {stampsCount > 0 && (
            <button
              type="button"
              onClick={onClearStamps}
              className="flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-xl text-xs font-extrabold bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar ({stampsCount})</span>
            </button>
          )}
        </div>

        <p className="text-xs font-bold text-slate-500 px-1" role="status">
          {statusMessage}
        </p>
      </div>

      {/* Modos de Gincana Segura */}
      <GincanaPanel
        mode={gincanaMode}
        config={config}
        scenes={scenes}
        activeSceneIndex={activeSceneIndex}
        mysteryRevealed={mysteryRevealed}
        beforeAfterRatio={beforeAfterRatio}
        paradeTrophyAwarded={paradeTrophyAwarded}
        onChangeMode={onChangeGincanaMode}
        onRevealMystery={onRevealMystery}
        onHideMystery={onHideMystery}
        onChangeBeforeAfter={onChangeBeforeAfter}
        onAwardParadeTrophy={onAwardParadeTrophy}
        onRaffleApply={onRaffleApply}
        onNextScene={onNextScene}
        onCheerBattle={onCheerBattle}
      />

      {/* Multi-scene Storyboard (1 to 30 scenes) */}
      <SceneStoryboard
        scenes={scenes}
        activeSceneIndex={activeSceneIndex}
        playingSceneIndex={playingSceneIndex}
        totalDurationSec={totalTimeSec}
        onSelectScene={onSelectScene}
        onAddScene={onAddScene}
        onDeleteScene={onDeleteScene}
        onGenerate30Scenes={onGenerate30Scenes}
        onResetSingleScene={onResetSingleScene}
      />

      {/* YouTube Watch Info & Channel Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight text-balance">
            {config.title || 'Cabelo Maluco de Massinha!'}
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mt-1 flex-wrap">
            <span>{charInfo.name}</span>
            <span aria-hidden="true">·</span>
            <span>Penteado {styleInfo.name}</span>
            <span aria-hidden="true">·</span>
            <span>Cenário {scenarioInfo.name}</span>
            {effectInfo.id !== 'none' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#7C3AED]">Efeito {effectInfo.name}</span>
              </>
            )}
            {config.facialHair !== 'none' && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {config.facialHair === 'mustache'
                    ? 'Com Bigode'
                    : config.facialHair === 'beard'
                    ? 'Com Barba'
                    : 'Com Barba e Bigode'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
          {/* Channel Avatar & Name */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#E6F4FA] border-2 border-[#1D9BC4] flex items-center justify-center overflow-hidden shrink-0">
              <CharacterMiniSvg charId={config.character} />
            </div>
            <div>
              <div className="font-display font-extrabold text-base text-slate-900 leading-tight">
                Canal Massinha Kids
              </div>
              <div className="text-xs font-bold text-slate-500">
                Estúdio Infantil · Episódios Criativos
              </div>
            </div>
          </div>

          {/* YouTube Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onLike}
              className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-sm transition-transform cursor-pointer whitespace-nowrap ${
                likedPulse ? 'scale-110 bg-[#FFE4E6] text-[#E11D48]' : ''
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Curtir</span>
              <span className="tabular-nums text-xs text-slate-500">
                · {likesCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onCelebrateParty}
              className="flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <PartyPopper className="w-4 h-4 text-[#D97706]" />
              <span>Festa!</span>
            </button>

            <button
              type="button"
              onClick={onOpenSeo}
              className="flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0C4A6E] font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <ImageIcon className="w-4 h-4 text-[#0284C7]" />
              <span>Capa & SEO</span>
            </button>
          </div>
        </div>

        {/* Recorded Video Box (appears right after recording) */}
        {recordedUrl && (
          <div className="mt-2 p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <video
                src={recordedUrl}
                controls
                playsInline
                className="w-28 h-20 rounded-lg bg-black object-contain shrink-0"
              />
              <div>
                <div className="font-display font-extrabold text-emerald-900 text-base">
                  Seu vídeo está pronto!
                </div>
                <p className="text-xs font-bold text-emerald-700">
                  Arquivo .webm pronto para postar no YouTube ou editar.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDownloadVideo}
              className="flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Salvar Vídeo (.webm)</span>
            </button>
          </div>
        )}

        {/* YouTube Description / Narration Script Accordion */}
        <div className="mt-1 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setScriptOpen((v) => !v)}
              className="font-display font-extrabold text-sm text-slate-800 hover:text-[#1D9BC4] transition-colors cursor-pointer"
            >
              {scriptOpen
                ? '▼ Roteiro para Narrar o Episódio'
                : '▶ Ver Roteiro para Narrar'}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleSpeakScript}
                className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  isSpeaking
                    ? 'bg-[#FF6B5B] text-white'
                    : 'bg-white border border-slate-300 text-slate-700 hover:border-[#1D9BC4]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Parar Voz</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#1D9BC4]" />
                    <span>Ouvir Roteiro</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white border border-slate-300 hover:border-[#1D9BC4] text-slate-700 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          </div>
          {scriptOpen && (
            <pre className="mt-2.5 text-xs sm:text-sm font-semibold text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
              {narrationScript}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
