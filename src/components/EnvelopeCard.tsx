import React from 'react';
import { formatRelativeTime, MOOD_MAP } from '../data/lettersPool';
import { SkyLetter } from '../types/letters';

interface EnvelopeCardProps {
  letter: SkyLetter;
  userUid: string;
  isLocked: boolean;
  compact?: boolean;
  onSelect: (letter: SkyLetter) => void;
}

export const EnvelopeCard: React.FC<EnvelopeCardProps> = ({
  letter,
  userUid,
  isLocked,
  compact = false,
  onSelect,
}) => {
  const mood = MOOD_MAP[letter.moodId];
  const isPersonalToMe = letter.targetUid === userUid;
  const isOwnLetter = letter.authorUid === userUid && !letter.isStarter;
  const effectiveLocked = isLocked && !isPersonalToMe && !isOwnLetter;
  const targetLabel = isPersonalToMe
    ? 'Sana Özel'
    : isOwnLetter
      ? 'Senin'
      : letter.targetHandle
        ? letter.targetHandle
        : 'Rastgele';

  return (
    <button
      type="button"
      onClick={() => onSelect(letter)}
      aria-label={`${mood.label} mektubu, ${targetLabel}, ${formatRelativeTime(letter.createdAt)}`}
      className={`group relative text-left transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
        compact ? 'w-full min-h-[112px]' : 'w-[164px] h-[108px]'
      } ${effectiveLocked ? 'opacity-50' : 'active:scale-95 hover:-translate-y-0.5'}`}
    >
      <div
        className="relative w-full h-full rounded-2xl overflow-hidden flex flex-col justify-between p-3 shadow-xl"
        style={{
          backgroundColor: mood.paperBg,
          border: isPersonalToMe ? '2px solid #f59e0b' : `1.5px solid ${mood.borderHex}`,
          boxShadow: isPersonalToMe
            ? '0 12px 28px rgba(245, 158, 11, 0.28)'
            : '0 12px 24px rgba(2, 6, 23, 0.42)',
        }}
      >
        <svg
          className="absolute top-0 left-0 w-full h-11 pointer-events-none"
          viewBox="0 0 164 46"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon points="0,0 164,0 82,36" fill="rgba(15, 23, 42, 0.07)" />
          <polygon points="0,0 164,0 82,33" fill={mood.paperBg} />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-700">
          <span className="tabular-nums truncate">{formatRelativeTime(letter.createdAt)}</span>
          <span
            className="truncate max-w-[84px] font-semibold"
            style={{ color: isPersonalToMe ? '#b45309' : mood.inkHex }}
          >
            {targetLabel}
          </span>
        </div>

        <div className="relative z-10 flex items-center justify-center my-0.5">
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] text-white shadow-sm"
            style={{ backgroundColor: isPersonalToMe ? '#d97706' : mood.borderHex }}
            aria-hidden="true"
          >
            {isPersonalToMe ? '★' : '✦'}
          </span>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-1.5 pt-1 border-t border-slate-900/10">
          <span className="text-xs font-bold truncate" style={{ color: mood.inkHex }}>
            {mood.label}
          </span>
          {effectiveLocked && (
            <span className="text-[10px] font-semibold text-slate-600 shrink-0">Kilitli</span>
          )}
        </div>
      </div>
    </button>
  );
};
