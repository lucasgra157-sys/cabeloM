import React from 'react';
import { Play, Search, Star, Video, X } from 'lucide-react';
import { REWARD_LEVELS } from '../data/catalog';

interface YouTubeHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  stars: number;
  starPulse: boolean;
  onOpenRewards: () => void;
  onRecord: () => void;
  isRecording: boolean;
}

export const YouTubeHeader: React.FC<YouTubeHeaderProps> = ({
  searchQuery,
  onSearchChange,
  stars,
  starPulse,
  onOpenRewards,
  onRecord,
  isRecording,
}) => {
  const currentLevel =
    [...REWARD_LEVELS].reverse().find((l) => stars >= l.minStars) ||
    REWARD_LEVELS[0];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-6 py-2.5">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand mark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="w-10 h-7 rounded-lg bg-[#FF0033] flex items-center justify-center shadow-sm"
            aria-hidden="true"
          >
            <Play className="w-4 h-4 text-white fill-white ml-0.5" />
          </div>
          <span className="font-display text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
            Massinha <span className="text-[#FF0033]">TV</span>
          </span>
        </div>

        {/* Zone 2: YouTube-style Search */}
        <div className="hidden sm:flex flex-1 max-w-xl items-center">
          <div className="relative w-full flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar cabelo, personagem, cenário ou episódio..."
              aria-label="Buscar no estúdio"
              className="w-full h-10 pl-10 pr-9 rounded-full border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#1D9BC4] focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpar busca"
                className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Zone 3: Reward Chest & Primary Record Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenRewards}
            className={`flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-full border-2 border-[#FFC83A] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#78350F] font-extrabold text-sm transition-transform cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-[#FFC83A] ${
              starPulse ? 'scale-110' : 'scale-100'
            }`}
            title="Abrir Baú de Recompensas e Figurinhas"
          >
            <Star
              className={`w-4 h-4 fill-[#FFC83A] text-[#D97706] transition-transform ${
                starPulse ? 'rotate-45 scale-125' : ''
              }`}
            />
            <span className="tabular-nums">{stars}</span>
            <span className="hidden md:inline text-xs font-bold text-[#92400E]">
              · Nível {currentLevel.level}
            </span>
          </button>

          <button
            type="button"
            onClick={onRecord}
            disabled={isRecording}
            className="flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full bg-[#FF0033] hover:bg-[#D9002B] disabled:opacity-60 text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-[#FFC83A]"
          >
            <Video className="w-4 h-4" />
            <span>{isRecording ? 'Gravando...' : 'Gravar'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
