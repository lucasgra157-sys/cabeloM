import React from 'react';
import { Film, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { COLORS, HAIR_STYLES, SCENARIOS } from '../data/catalog';
import { SceneItem } from '../types/studio';
import { CharacterMiniSvg, HairMiniSvg } from './MiniPreviewSvg';

interface SceneStoryboardProps {
  scenes: SceneItem[];
  activeSceneIndex: number;
  playingSceneIndex: number | null;
  totalDurationSec: number;
  onSelectScene: (idx: number) => void;
  onAddScene: () => void;
  onDeleteScene: (idx: number) => void;
  onGenerate30Scenes: () => void;
  onResetSingleScene: () => void;
}

function formatTotal(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export const SceneStoryboard: React.FC<SceneStoryboardProps> = ({
  scenes,
  activeSceneIndex,
  playingSceneIndex,
  totalDurationSec,
  onSelectScene,
  onAddScene,
  onDeleteScene,
  onGenerate30Scenes,
  onResetSingleScene,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Film className="w-4 h-4 text-[#FF0033]" />
          <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
            Cenas do Vídeo
          </h2>
          <span className="text-xs font-extrabold text-slate-500 tabular-nums">
            {scenes.length}/30 cenas · {formatTotal(totalDurationSec)}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onGenerate30Scenes}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-[#FFC83A] hover:bg-[#F5B81D] text-[#2A1B00] text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
            title="Criar automaticamente 30 cenas diferentes para um vídeo completo!"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Montar 30 Cenas</span>
          </button>

          <button
            type="button"
            onClick={onAddScene}
            disabled={scenes.length >= 30}
            className="flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-xl bg-[#1D9BC4] hover:bg-[#1787AC] disabled:opacity-45 text-white text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Cena</span>
          </button>

          {scenes.length > 1 && (
            <button
              type="button"
              onClick={onResetSingleScene}
              className="flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              title="Voltar para apenas 1 cena"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Só 1</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid/Strip of up to 30 scenes */}
      <div
        className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2 ${
          scenes.length > 12 ? 'max-h-[340px] overflow-y-auto pt-2 pr-1' : ''
        }`}
      >
        {scenes.map((sc, idx) => {
          const isEditing = idx === activeSceneIndex;
          const isNowPlaying = playingSceneIndex === idx;
          const styleInfo =
            HAIR_STYLES.find((h) => h.id === sc.config.style) || HAIR_STYLES[0];
          const scenarioInfo =
            SCENARIOS.find((s) => s.id === sc.config.scenario) || SCENARIOS[0];
          const clayColor =
            sc.config.color < 0
              ? '#ff6fae'
              : COLORS[sc.config.color]?.[1] || '#ffd21f';

          return (
            <div
              key={sc.id}
              className={`relative group rounded-xl border-2 transition-all ${
                isNowPlaying
                  ? 'border-[#FF0033] bg-[#FFF1F2] ring-2 ring-[#FF0033]/25'
                  : isEditing
                  ? 'border-[#1D9BC4] bg-[#E0F2FE]'
                  : 'border-slate-200 bg-slate-50 hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectScene(idx)}
                className="w-full p-2 text-left flex flex-col items-center gap-1 cursor-pointer"
              >
                <div
                  className="w-full h-11 rounded-lg flex items-center justify-center overflow-hidden border border-black/10"
                  style={{ background: scenarioInfo.bgPreview }}
                >
                  <div className="scale-75 flex items-center -space-x-3">
                    <CharacterMiniSvg charId={sc.config.character} />
                    <HairMiniSvg styleId={sc.config.style} color={clayColor} />
                  </div>
                </div>
                <div className="w-full flex items-center justify-between gap-1 px-0.5">
                  <span className="text-[11px] font-extrabold text-slate-900 tabular-nums shrink-0">
                    Cena {idx + 1}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 truncate">
                    {styleInfo.name}
                    {sc.config.facialHair === 'mustache'
                      ? ' · Bigode'
                      : sc.config.facialHair === 'beard'
                      ? ' · Barba'
                      : sc.config.facialHair === 'beard_mustache'
                      ? ' · Barba+'
                      : ''}
                  </span>
                </div>
              </button>

              {scenes.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteScene(idx);
                  }}
                  aria-label={`Remover Cena ${idx + 1}`}
                  className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-white border border-slate-300 text-slate-500 hover:bg-rose-500 hover:text-white hover:border-rose-500 flex items-center justify-center shadow-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
