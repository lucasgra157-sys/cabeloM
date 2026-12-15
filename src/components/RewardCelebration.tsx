import React from 'react';
import { Sparkles, Star } from 'lucide-react';
import { RAINBOW } from '../data/catalog';

export interface CelebrationBannerData {
  id: number;
  title: string;
  subtitle: string;
  starsAdded: number;
}

interface RewardCelebrationProps {
  banner: CelebrationBannerData | null;
  confettiKey: number;
  onDismiss: () => void;
}

export const RewardCelebration: React.FC<RewardCelebrationProps> = ({
  banner,
  confettiKey,
  onDismiss,
}) => {
  if (!banner && confettiKey === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {/* Confetti shower when triggered */}
      {confettiKey > 0 && (
        <div key={confettiKey} className="absolute inset-x-0 top-0 h-56">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="absolute top-0 w-3 h-3 rounded-sm animate-confetti-fall"
              style={{
                left: `${4 + ((i * 4.1) % 92)}%`,
                backgroundColor: RAINBOW[i % RAINBOW.length],
                animationDelay: `${(i % 6) * 60}ms`,
              }}
            />
          ))}
        </div>
      )}

      {/* Bouncy Toast Notification */}
      {banner && (
        <div className="pointer-events-auto fixed bottom-5 right-5 max-w-sm bg-white border-2 border-[#FFC83A] rounded-2xl shadow-xl p-3.5 flex items-center gap-3 animate-bounce">
          <div className="w-12 h-12 rounded-xl bg-[#FFC83A] flex items-center justify-center shrink-0">
            <Star className="w-7 h-7 text-white fill-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FF6B5B] shrink-0" />
              <span className="font-display font-extrabold text-sm text-slate-900 truncate">
                {banner.title}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-600 truncate">
              {banner.subtitle}
            </p>
            {banner.starsAdded > 0 && (
              <div className="text-xs font-extrabold text-[#B45309] mt-0.5">
                +{banner.starsAdded} estrelinhas ganhas!
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="text-xs font-extrabold text-slate-400 hover:text-slate-700 px-2 py-1 cursor-pointer"
          >
            OK
          </button>
        </div>
      )}
    </div>
  );
};
