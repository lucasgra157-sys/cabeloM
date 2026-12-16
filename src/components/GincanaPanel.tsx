import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Eye,
  HelpCircle,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import {
  CHARACTERS,
  GINCANA_MODES,
  HAIR_EFFECTS,
  HAIR_STYLES,
} from '../data/catalog';
import { EpisodeConfig, GincanaModeId, SceneItem } from '../types/studio';
import { CharacterMiniSvg, HairMiniSvg } from './MiniPreviewSvg';

interface GincanaPanelProps {
  mode: GincanaModeId;
  config: EpisodeConfig;
  scenes: SceneItem[];
  activeSceneIndex: number;
  mysteryRevealed: boolean;
  beforeAfterRatio: number;
  paradeTrophyAwarded: boolean;
  onChangeMode: (mode: GincanaModeId) => void;
  onRevealMystery: () => void;
  onHideMystery: () => void;
  onChangeBeforeAfter: (ratio: number) => void;
  onAwardParadeTrophy: () => void;
  onRaffleApply: () => void;
  onNextScene: () => void;
  onCheerBattle: (winnerTitle: string) => void;
}

export const GincanaPanel: React.FC<GincanaPanelProps> = ({
  mode,
  config,
  scenes,
  activeSceneIndex,
  mysteryRevealed,
  beforeAfterRatio,
  paradeTrophyAwarded,
  onChangeMode,
  onRevealMystery,
  onHideMystery,
  onChangeBeforeAfter,
  onAwardParadeTrophy,
  onRaffleApply,
  onNextScene,
  onCheerBattle,
}) => {
  const [spinning, setSpinning] = useState(false);
  const [spinPreviewIdx, setSpinPreviewIdx] = useState(0);
  const [battleVotes, setBattleVotes] = useState<{ left: number; right: number }>({
    left: 3,
    right: 3,
  });

  const activeStyle =
    HAIR_STYLES.find((s) => s.id === config.style) || HAIR_STYLES[0];
  const activeChar =
    CHARACTERS.find((c) => c.id === config.character) || CHARACTERS[0];
  const activeEffect =
    HAIR_EFFECTS.find((e) => e.id === (config.effect || 'none')) ||
    HAIR_EFFECTS[0];

  const challengerScene =
    scenes.length > 1
      ? scenes[(activeSceneIndex + 1) % scenes.length].config
      : {
          ...config,
          character:
            CHARACTERS[
              (CHARACTERS.findIndex((c) => c.id === config.character) + 3) %
                CHARACTERS.length
            ].id,
          style:
            HAIR_STYLES[
              (HAIR_STYLES.findIndex((s) => s.id === config.style) + 7) %
                HAIR_STYLES.length
            ].id,
        };
  const challengerChar =
    CHARACTERS.find((c) => c.id === challengerScene.character) || CHARACTERS[1];
  const challengerStyle =
    HAIR_STYLES.find((s) => s.id === challengerScene.style) || HAIR_STYLES[1];

  useEffect(() => {
    if (!spinning) return;
    const iv = window.setInterval(() => {
      setSpinPreviewIdx((prev) => (prev + 1) % HAIR_STYLES.length);
    }, 90);
    const done = window.setTimeout(() => {
      window.clearInterval(iv);
      setSpinning(false);
      onRaffleApply();
    }, 1150);
    return () => {
      window.clearInterval(iv);
      window.clearTimeout(done);
    };
  }, [spinning, onRaffleApply]);

  const activeModeInfo =
    GINCANA_MODES.find((m) => m.id === mode) || GINCANA_MODES[0];

  return (
    <section
      aria-label="Modos de Gincana Segura"
      className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#D97706]" />
          <h2 className="font-display font-extrabold text-base text-slate-900">
            Modos de Gincana
          </h2>
          <span className="text-xs font-bold text-emerald-700">
            · Competição segura: todo mundo brilha!
          </span>
        </div>
        <span className="text-xs font-extrabold text-slate-500">
          {activeModeInfo.shortDesc}
        </span>
      </div>

      {/* Mode Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
        {GINCANA_MODES.map((m) => {
          const selected = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChangeMode(m.id)}
              className={`px-2.5 py-2 min-h-[44px] rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer text-center whitespace-nowrap truncate ${
                selected
                  ? 'bg-[#FFFBEB] border-[#FFC83A] text-[#5C3D00] shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#1D9BC4] hover:bg-white'
              }`}
              title={m.shortDesc}
            >
              {m.name}
            </button>
          );
        })}
      </div>

      {/* Mode Workspace */}
      {mode === 'parade' && (
        <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#FFC83A] text-[#2A1B00] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm text-[#5C3D00]">
                Passarela: {activeChar.name} com {activeStyle.name}
              </div>
              <p className="text-xs font-bold text-amber-800">
                {paradeTrophyAwarded
                  ? 'Troféu entregue! Todos os participantes ganharam aplausos!'
                  : 'Desfile sem eliminação: celebre este penteado e passe para o próximo amigo.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onAwardParadeTrophy}
              className="flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-4 h-4" />
              <span>
                {paradeTrophyAwarded ? 'Mais Palmas!' : 'Entregar Troféu (+5 ⭐)'}
              </span>
            </button>
            {scenes.length > 1 && (
              <button
                type="button"
                onClick={onNextScene}
                className="flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-white border border-amber-300 hover:bg-amber-50 text-amber-900 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Próximo da Fila</span>
              </button>
            )}
          </div>
        </div>
      )}

      {mode === 'battle' && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 font-display font-extrabold text-sm text-slate-900">
              <Swords className="w-4 h-4 text-[#FF0033]" />
              <span>Batalha Amigável de Torcida</span>
            </div>
            <span className="text-xs font-bold text-emerald-700">
              Os dois estilos vencem com alegria!
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setBattleVotes((v) => ({ ...v, left: v.left + 1 }));
                onCheerBattle(`${activeChar.name}: Campeão da Criatividade!`);
              }}
              className="flex items-center justify-between gap-2 p-2.5 min-h-[58px] rounded-xl bg-white border-2 border-[#1D9BC4] hover:bg-[#E0F2FE] transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-2 min-w-0">
                <CharacterMiniSvg charId={activeChar.id} />
                <div className="min-w-0">
                  <div className="font-extrabold text-xs text-slate-900 truncate">
                    {activeChar.name} · {activeStyle.name}
                  </div>
                  <div className="text-[11px] font-bold text-[#0284C7]">
                    Torcer por este (+2 ⭐)
                  </div>
                </div>
              </div>
              <span className="font-display font-extrabold text-base text-[#0284C7] tabular-nums px-2">
                {battleVotes.left}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBattleVotes((v) => ({ ...v, right: v.right + 1 }));
                onCheerBattle(
                  `${challengerChar.name}: Campeão da Super Alegria!`
                );
              }}
              className="flex items-center justify-between gap-2 p-2.5 min-h-[58px] rounded-xl bg-white border-2 border-[#FF6B5B] hover:bg-[#FFF1F2] transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-2 min-w-0">
                <CharacterMiniSvg charId={challengerChar.id} />
                <div className="min-w-0">
                  <div className="font-extrabold text-xs text-slate-900 truncate">
                    {challengerChar.name} · {challengerStyle.name}
                  </div>
                  <div className="text-[11px] font-bold text-[#E11D48]">
                    Torcer por este (+2 ⭐)
                  </div>
                </div>
              </div>
              <span className="font-display font-extrabold text-base text-[#E11D48] tabular-nums px-2">
                {battleVotes.right}
              </span>
            </button>
          </div>
        </div>
      )}

      {mode === 'raffle' && (
        <div className="rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-white border border-purple-200 flex items-center justify-center shrink-0">
              <HairMiniSvg
                styleId={
                  spinning
                    ? HAIR_STYLES[spinPreviewIdx].id
                    : activeStyle.id
                }
                color="#a46bff"
              />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm text-purple-950">
                {spinning
                  ? `Sorteando... ${HAIR_STYLES[spinPreviewIdx].name}!`
                  : `Resultado: ${activeChar.name} · ${activeStyle.name}`}
              </div>
              <p className="text-xs font-bold text-purple-700">
                Efeito atual: {activeEffect.name} · Gire a roleta para criar um desafio surpresa!
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={spinning}
            onClick={() => setSpinning(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-60 text-white text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shuffle className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
            <span>{spinning ? 'Sorteando...' : 'Girar Sorteio!'}</span>
          </button>
        </div>
      )}

      {mode === 'mystery' && (
        <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm text-emerald-950">
                {mysteryRevealed
                  ? `Revelado! É o Cabelo ${activeStyle.name}!`
                  : `Dica Secreta: "${activeStyle.shortDesc}"`}
              </div>
              <p className="text-xs font-bold text-emerald-800">
                {mysteryRevealed
                  ? 'Que surpresa divertida! Você pode esconder outro penteado quando quiser.'
                  : 'Peça para as crianças adivinharem antes de abrir a cortina vermelha na tela!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!mysteryRevealed ? (
              <button
                type="button"
                onClick={onRevealMystery}
                className="flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-4 h-4" />
                <span>Revelar Surpresa! (+3 ⭐)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onHideMystery}
                className="flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>Novo Mistério</span>
              </button>
            )}
          </div>
        </div>
      )}

      {mode === 'before_after' && (
        <div className="rounded-xl bg-[#E0F2FE] border border-[#BAE6FD] p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm text-[#0C4A6E]">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Comparar Antes e Depois na Tela</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChangeBeforeAfter(0.85)}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-white text-[#0C4A6E] text-xs font-extrabold border border-sky-200 hover:border-[#1D9BC4] cursor-pointer whitespace-nowrap"
              >
                Ver Antes
              </button>
              <button
                type="button"
                onClick={() => onChangeBeforeAfter(0.5)}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-[#1D9BC4] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                50% / 50%
              </button>
              <button
                type="button"
                onClick={() => onChangeBeforeAfter(0.15)}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-white text-[#0C4A6E] text-xs font-extrabold border border-sky-200 hover:border-[#1D9BC4] cursor-pointer whitespace-nowrap"
              >
                Ver Depois
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-extrabold text-[#0C4A6E] whitespace-nowrap">
              Antes
            </span>
            <input
              type="range"
              min={10}
              max={90}
              value={Math.round(beforeAfterRatio * 100)}
              onChange={(e) => onChangeBeforeAfter(Number(e.target.value) / 100)}
              aria-label="Divisória Antes e Depois"
              className="w-full accent-[#0284C7] h-2 cursor-pointer"
            />
            <span className="text-xs font-extrabold text-[#0C4A6E] whitespace-nowrap flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Depois
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
