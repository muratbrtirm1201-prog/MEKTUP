import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGrid, Pause, PenLine, Play, Sparkles } from 'lucide-react';
import { MOOD_PALETTE } from '../data/lettersPool';
import { MoodId, SkyLetter } from '../types/letters';
import { EnvelopeCard } from './EnvelopeCard';

interface SkyViewProps {
  letters: SkyLetter[];
  userUid: string;
  quota: number;
  starterSeeded: boolean;
  isModalOpen: boolean;
  onSelectLetter: (letter: SkyLetter) => void;
  onOpenCompose: () => void;
  onSeedStarters: () => Promise<void>;
}

type SkyFilter = 'all' | 'personal' | MoodId;

interface PhysicsState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  phase: number;
}

const STARS = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  size: ((i * 7) % 16) / 10 + 1.1,
  left: ((i * 37 + 13) % 96) + 2,
  top: ((i * 53 + 7) % 92) + 4,
  dur: ((i % 4) + 2.6).toFixed(1),
  delay: ((i % 5) * 0.65).toFixed(1),
}));

export const SkyView: React.FC<SkyViewProps> = ({
  letters,
  userUid,
  quota,
  starterSeeded,
  isModalOpen,
  onSelectLetter,
  onOpenCompose,
  onSeedStarters,
}) => {
  const [filter, setFilter] = useState<SkyFilter>('all');
  const [viewMode, setViewMode] = useState<'float' | 'grid'>('float');
  const [motionPaused, setMotionPaused] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const physicsRef = useRef<Record<string, PhysicsState>>({});

  const filteredLetters = useMemo(() => {
    return letters.filter((letter) => {
      if (filter === 'all') return true;
      if (filter === 'personal') return letter.targetUid === userUid;
      return letter.moodId === filter;
    });
  }, [letters, filter, userUid]);

  const personalCount = useMemo(
    () => letters.filter((l) => l.targetUid === userUid).length,
    [letters, userUid]
  );

  useEffect(() => {
    const stage = stageRef.current;
    const width = stage ? stage.clientWidth : window.innerWidth;
    const height = stage ? stage.clientHeight : window.innerHeight - 160;
    const envW = 164;
    const envH = 108;

    const activeIds = new Set(filteredLetters.map((l) => l.id));
    Object.keys(physicsRef.current).forEach((id) => {
      if (!activeIds.has(id)) {
        delete physicsRef.current[id];
      }
    });

    filteredLetters.forEach((letter, idx) => {
      if (!physicsRef.current[letter.id]) {
        const cols = Math.max(2, Math.floor((width - 24) / (envW + 12)));
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const startX = Math.min(
          Math.max(12, col * (envW + 14) + 14 + (Math.random() * 18 - 9)),
          Math.max(16, width - envW - 12)
        );
        const startY = Math.min(
          Math.max(12, row * (envH + 18) + 16 + (Math.random() * 18 - 9)),
          Math.max(24, height - envH - 24)
        );

        physicsRef.current[letter.id] = {
          x: startX,
          y: startY,
          vx: (Math.random() - 0.5) * 0.56,
          vy: (Math.random() - 0.5) * 0.48,
          rot: (Math.random() - 0.5) * 7,
          vRot: (Math.random() - 0.5) * 0.04,
          phase: Math.random() * Math.PI * 2,
        };
      }
    });
  }, [filteredLetters]);

  useEffect(() => {
    if (viewMode !== 'float') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const step = () => {
      const stage = stageRef.current;
      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        const envW = 164;
        const envH = 108;
        const minX = 12;
        const maxX = Math.max(minX + 4, w - envW - 12);
        const minY = 12;
        const maxY = Math.max(minY + 4, h - envH - 76);

        filteredLetters.forEach((letter) => {
          const p = physicsRef.current[letter.id];
          const el = itemRefs.current[letter.id];
          if (!p || !el) return;

          if (!motionPaused && !isModalOpen && !prefersReduced) {
            p.phase += 0.016;
            p.x += p.vx;
            p.y += p.vy + Math.sin(p.phase) * 0.22;
            p.rot += p.vRot;

            if (p.x < minX) {
              p.x = minX;
              p.vx = Math.abs(p.vx);
            } else if (p.x > maxX) {
              p.x = maxX;
              p.vx = -Math.abs(p.vx);
            }

            if (p.y < minY) {
              p.y = minY;
              p.vy = Math.abs(p.vy);
            } else if (p.y > maxY) {
              p.y = maxY;
              p.vy = -Math.abs(p.vy);
            }

            if (p.rot > 8 || p.rot < -8) {
              p.vRot *= -1;
            }
          } else {
            p.x = Math.min(Math.max(minX, p.x), maxX);
            p.y = Math.min(Math.max(minY, p.y), maxY);
          }

          el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.rot.toFixed(2)}deg)`;
        });
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [filteredLetters, viewMode, motionPaused, isModalOpen]);

  const handleSeedClick = async () => {
    setSeeding(true);
    try {
      await onSeedStarters();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section className="relative flex flex-col h-full w-full overflow-hidden">
      <div className="absolute inset-0 sky-backdrop pointer-events-none" aria-hidden="true">
        {STARS.map((star) => (
          <div
            key={star.id}
            className="star-dot absolute rounded-full bg-white"
            style={
              {
                width: `${star.size}px`,
                height: `${star.size}px`,
                left: `${star.left}%`,
                top: `${star.top}%`,
                '--twinkle-dur': `${star.dur}s`,
                '--twinkle-delay': `${star.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Üst Filtre & Görünüm Araç Çubuğu */}
      <div className="relative z-20 px-4 pt-2 pb-2 flex items-center justify-between gap-2 border-b border-white/10 bg-slate-950/35 backdrop-blur-sm">
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
          role="tablist"
          aria-label="Ruh hali filtreleri"
        >
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            Tümü ({letters.length})
          </button>

          {personalCount > 0 && (
            <button
              type="button"
              onClick={() => setFilter('personal')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                filter === 'personal'
                  ? 'bg-amber-400 text-slate-950 font-semibold'
                  : 'text-amber-200 hover:bg-amber-400/15'
              }`}
            >
              Sana Özel ({personalCount})
            </button>
          )}

          {MOOD_PALETTE.map((mood) => (
            <button
              key={mood.id}
              type="button"
              onClick={() => setFilter(mood.id)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                filter === mood.id
                  ? 'bg-white text-slate-900'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {mood.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {viewMode === 'float' && (
            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              aria-label={motionPaused ? 'Süzülmeyi başlat' : 'Süzülmeyi duraklat'}
              className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              {motionPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'float' ? 'grid' : 'float'))}
            aria-label={viewMode === 'float' ? 'Liste görünümüne geç' : 'Gökyüzü sahnesine geç'}
            className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            {viewMode === 'float' ? (
              <LayoutGrid className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Sahne Alanı */}
      <div ref={stageRef} className="relative z-10 flex-1 overflow-y-auto">
        {filteredLetters.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center px-6 text-center max-w-sm mx-auto">
            <p className="font-letter text-2xl text-amber-100 mb-2">
              Gökyüzü şu an sakin
            </p>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              {filter === 'all'
                ? 'Diğer kullanıcıların mektupları burada süzülür. İstersen ilk mektubu bırakabilir veya başlangıç mektuplarını çağırabilirsin.'
                : 'Seçtiğin ruh halinde açık mektup bulunamadı.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {!starterSeeded && filter === 'all' && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedClick()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{seeding ? 'Yükleniyor...' : 'Başlangıç Mektuplarını Getir'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenCompose}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <PenLine className="w-4 h-4" />
                <span>Mektup Bırak</span>
              </button>
            </div>
          </div>
        ) : viewMode === 'float' ? (
          <div className="relative w-full h-full min-h-[360px]">
            {filteredLetters.map((letter) => (
              <div
                key={letter.id}
                ref={(el) => {
                  itemRefs.current[letter.id] = el;
                }}
                className="absolute top-0 left-0 will-change-transform"
              >
                <EnvelopeCard
                  letter={letter}
                  userUid={userUid}
                  isLocked={quota <= 0}
                  onSelect={onSelectLetter}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLetters.map((letter) => (
              <EnvelopeCard
                key={letter.id}
                letter={letter}
                userUid={userUid}
                isLocked={quota <= 0}
                compact
                onSelect={onSelectLetter}
              />
            ))}
          </div>
        )}
      </div>

      {/* Başparmak Erişim Alanı */}
      <div className="pointer-events-none fixed bottom-20 inset-x-4 z-20 flex items-center justify-end max-w-5xl mx-auto">
        <button
          type="button"
          onClick={onOpenCompose}
          className="pointer-events-auto min-h-[48px] px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 text-sm font-bold shadow-xl shadow-slate-950/50 flex items-center gap-2 transition-all cursor-pointer"
        >
          <PenLine className="w-4 h-4" />
          <span>Mektup Bırak</span>
        </button>
      </div>
    </section>
  );
};
