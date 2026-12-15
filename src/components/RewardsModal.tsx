import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Rocket,
  RotateCcw,
  Scissors,
  Sparkles,
  Star,
  Trophy,
  Tv,
  X,
} from 'lucide-react';
import { CHALLENGES, REWARD_LEVELS, STICKERS } from '../data/catalog';
import { RewardState, StickerReward } from '../types/studio';

interface RewardsModalProps {
  open: boolean;
  rewardState: RewardState;
  onClose: () => void;
  onStickerTap: (sticker: StickerReward) => void;
  onResetRewards: () => void;
}

function StickerIcon({
  iconKey,
  unlocked,
}: {
  iconKey: StickerReward['iconKey'];
  unlocked: boolean;
}) {
  const cls = `w-8 h-8 ${unlocked ? 'text-white' : 'text-slate-400'}`;
  switch (iconKey) {
    case 'scissors':
      return <Scissors className={cls} />;
    case 'clay':
      return <Sparkles className={cls} />;
    case 'youtube':
      return <Tv className={cls} />;
    case 'rainbow':
      return <Award className={cls} />;
    case 'dino':
      return <Flame className={cls} />;
    case 'rocket':
      return <Rocket className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'trophy':
      return <Trophy className={cls} />;
  }
}

export const RewardsModal: React.FC<RewardsModalProps> = ({
  open,
  rewardState,
  onClose,
  onStickerTap,
  onResetRewards,
}) => {
  const [bouncingId, setBouncingId] = useState<string | null>(null);

  if (!open) return null;

  const currentLevelIdx = REWARD_LEVELS.reduce(
    (acc, lvl, idx) => (rewardState.stars >= lvl.minStars ? idx : acc),
    0
  );
  const currentLevel = REWARD_LEVELS[currentLevelIdx];
  const nextLevel = REWARD_LEVELS[currentLevelIdx + 1];
  const progressToNext = nextLevel
    ? Math.min(
        100,
        Math.round(
          ((rewardState.stars - currentLevel.minStars) /
            (nextLevel.minStars - currentLevel.minStars)) *
            100
        )
      )
    : 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rewards-title"
    >
      <div className="bg-white border-2 border-[#FFC83A] rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2
              id="rewards-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900"
            >
              Baú de Recompensas Kids
            </h2>
            <p className="text-sm font-bold text-slate-500">
              Brinque, crie cabelos malucos e desbloqueie todas as figurinhas!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar baú"
            className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Level Progress Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border border-[#FDE68A] p-4 mb-5">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FFC83A] flex items-center justify-center shadow-xs animate-sticker-bounce">
                <Star className="w-7 h-7 text-white fill-white" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-[#92400E]">
                  Nível {currentLevel.level}
                </div>
                <div className="font-display text-xl font-extrabold text-[#78350F]">
                  {currentLevel.name}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="font-display text-2xl font-extrabold text-[#B45309] tabular-nums">
                {rewardState.stars} estrelas
              </div>
              <div className="text-xs font-bold text-[#92400E]">
                {nextLevel
                  ? `Faltam ${nextLevel.minStars - rewardState.stars} para "${nextLevel.name}"`
                  : 'Nível máximo alcançado!'}
              </div>
            </div>
          </div>

          <div className="w-full h-3.5 bg-white/80 rounded-full overflow-hidden border border-[#FCD34D]">
            <div
              className="h-full bg-gradient-to-r from-[#FF8A1F] to-[#FF4A4A] transition-all duration-300"
              style={{ width: `${progressToNext}%` }}
            />
          </div>
        </div>

        {/* Animated Sticker Album */}
        <div className="mb-6">
          <h3 className="font-display text-lg font-extrabold text-slate-900 mb-2.5">
            Álbum de Figurinhas ({rewardState.unlockedStickers.length}/
            {STICKERS.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STICKERS.map((st) => {
              const unlocked = rewardState.stars >= st.requiredStars;
              const isBouncing = bouncingId === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    if (unlocked) {
                      setBouncingId(st.id);
                      onStickerTap(st);
                      setTimeout(() => setBouncingId(null), 700);
                    }
                  }}
                  className={`flex flex-col items-center text-center p-3 rounded-2xl border-2 transition-transform cursor-pointer ${
                    unlocked
                      ? 'bg-white border-slate-200 hover:border-[#FFC83A] shadow-xs hover:scale-105'
                      : 'bg-slate-50 border-slate-200 opacity-75 cursor-default'
                  } ${isBouncing ? 'scale-110 -rotate-3' : ''}`}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-2 shadow-xs ${
                      unlocked ? 'animate-sticker-bounce' : 'bg-slate-200'
                    }`}
                    style={unlocked ? { backgroundColor: st.color } : undefined}
                  >
                    {unlocked ? (
                      <StickerIcon iconKey={st.iconKey} unlocked />
                    ) : (
                      <Lock className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="font-extrabold text-xs text-slate-900">
                    {st.title}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 mt-0.5">
                    {unlocked
                      ? st.description
                      : `${st.requiredStars} estrelas`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fun Challenges */}
        <div className="mb-4">
          <h3 className="font-display text-lg font-extrabold text-slate-900 mb-2.5">
            Missões Divertidas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CHALLENGES.map((ch) => {
              const done = rewardState.completedChallenges.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`flex items-center justify-between gap-2 p-3 rounded-xl border ${
                    done
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        done ? 'text-emerald-600' : 'text-slate-300'
                      }`}
                    />
                    <span className="text-xs font-extrabold leading-snug">
                      {ch.title}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-[#B45309] tabular-nums whitespace-nowrap shrink-0">
                    +{ch.starsReward} ⭐
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onResetRewards}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Recomeçar estrelas</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1D9BC4] hover:bg-[#1787AC] text-white font-extrabold text-sm cursor-pointer"
          >
            Voltar a brincar!
          </button>
        </div>
      </div>
    </div>
  );
};
