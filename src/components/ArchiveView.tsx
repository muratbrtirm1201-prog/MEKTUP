import React, { useMemo, useState } from 'react';
import { Bookmark, Search, X } from 'lucide-react';
import { formatRelativeTime, MOOD_MAP } from '../data/lettersPool';
import { ArchivedLetter } from '../types/letters';

interface ArchiveViewProps {
  archive: ArchivedLetter[];
  onToggleFavorite: (id: string, currentVal: boolean) => Promise<void>;
}

type ArchiveTab = 'all' | 'received' | 'sent' | 'favorites';

export const ArchiveView: React.FC<ArchiveViewProps> = ({ archive, onToggleFavorite }) => {
  const [tab, setTab] = useState<ArchiveTab>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ArchivedLetter | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return archive.filter((item) => {
      if (tab === 'received' && item.direction !== 'received') return false;
      if (tab === 'sent' && item.direction !== 'sent') return false;
      if (tab === 'favorites' && !item.savedFavorite) return false;
      if (!q) return true;
      return (
        item.text.toLowerCase().includes(q) ||
        item.handle.toLowerCase().includes(q) ||
        (item.targetHandle && item.targetHandle.toLowerCase().includes(q))
      );
    });
  }, [archive, tab, query]);

  return (
    <section className="h-full overflow-y-auto bg-slate-950 text-slate-100">
      <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-5">
        <div className="pb-3 border-b border-white/10">
          <h2 className="font-letter text-2xl font-semibold text-amber-50">Mektup Sandığım</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Gökyüzüne bıraktığın ve açıp okuduğun tüm mektuplar hesabında güvenle saklanır.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-white/10 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'Tümü' },
              { id: 'received', label: 'Okuduklarım' },
              { id: 'sent', label: 'Bıraktıklarım' },
              { id: 'favorites', label: 'Favoriler' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as ArchiveTab)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === item.id ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mektup veya rumuz ara..."
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-6 text-center max-w-md mx-auto mt-6">
            <p className="font-letter text-xl text-amber-100 mb-2">Sandık şimdilik boş</p>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Gökyüzünden bir zarf açtığında veya kendi mektubunu bıraktığında burada kronolojik olarak birikir.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item) => {
              const mood = MOOD_MAP[item.moodId];
              return (
                <article
                  key={item.id}
                  className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 flex flex-col justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="text-left space-y-2 focus-visible:outline-none cursor-pointer"
                  >
                    <p className="text-xs text-slate-400 truncate">
                      <span className="font-semibold" style={{ color: mood.paperBg }}>
                        {mood.label}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.direction === 'sent' ? 'Gönderilen' : 'Açılan'}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatRelativeTime(item.createdAt)}</span>
                    </p>
                    <p className="font-letter text-lg leading-snug text-slate-100 line-clamp-3">
                      “{item.text}”
                    </p>
                  </button>

                  <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="truncate">
                      {item.direction === 'sent'
                        ? item.targetHandle
                          ? `Alıcı: ${item.targetHandle}`
                          : 'Rastgele havuz'
                        : `Gönderen: ${item.handle}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => void onToggleFavorite(item.id, item.savedFavorite)}
                      aria-label={item.savedFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                      className={`min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                        item.savedFavorite
                          ? 'text-amber-400 bg-amber-400/10'
                          : 'text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={item.savedFavorite ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/80 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="letter-paper animate-sheet-up w-full md:max-w-lg rounded-t-3xl md:rounded-3xl shadow-2xl px-5 pt-3 pb-6 pb-safe">
            <div className="w-10 h-1.5 bg-amber-900/20 rounded-full mx-auto mb-3 md:hidden" />
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-amber-900/15">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {MOOD_MAP[selected.moodId].label}
                </h3>
                <p className="text-xs text-slate-600">
                  {selected.handle}
                  {selected.targetHandle ? ` → ${selected.targetHandle}` : ''}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatRelativeTime(selected.createdAt)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Kapat"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-600 hover:bg-amber-900/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="font-letter text-2xl leading-relaxed text-slate-900 py-5 select-text">
              “{selected.text}”
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
