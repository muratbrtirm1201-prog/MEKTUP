import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Lock, MessageCircle, PenLine, ShieldBan, Unlock, X } from 'lucide-react';
import { formatRelativeTime } from '../data/lettersPool';
import { CorrespondentThread, LetterExchangeItem } from '../types/letters';

interface ThreadsViewProps {
  threads: CorrespondentThread[];
  userUid: string;
  activeHistoryThreadId: string | null;
  activeMessages: LetterExchangeItem[];
  onSelectHistoryThread: (threadId: string | null) => void;
  onAdvanceStarter: (thread: CorrespondentThread, delta: number) => Promise<void>;
  onOpenDirectChat: (thread: CorrespondentThread) => void;
  onComposeTo: (handle: string) => void;
  onBlockHandle: (handle: string) => Promise<void>;
  onGoToSky: () => void;
}

type ThreadFilter = 'all' | 'active' | 'unlocked';

export const ThreadsView: React.FC<ThreadsViewProps> = ({
  threads,
  userUid,
  activeHistoryThreadId,
  activeMessages,
  onSelectHistoryThread,
  onAdvanceStarter,
  onOpenDirectChat,
  onComposeTo,
  onBlockHandle,
  onGoToSky,
}) => {
  const [filter, setFilter] = useState<ThreadFilter>('all');

  const historyTarget = useMemo(
    () => threads.find((t) => t.id === activeHistoryThreadId) || null,
    [threads, activeHistoryThreadId]
  );

  const filtered = useMemo(() => {
    if (filter === 'active') return threads.filter((c) => c.daysCompleted < 7);
    if (filter === 'unlocked') return threads.filter((c) => c.daysCompleted >= 7);
    return threads;
  }, [threads, filter]);

  const unlockedCount = threads.filter((c) => c.daysCompleted >= 7).length;

  return (
    <section className="h-full overflow-y-auto bg-slate-950 text-slate-100">
      <div className="max-w-5xl mx-auto px-4 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <h2 className="font-letter text-2xl font-semibold text-amber-50">
              7 Günlük Mektuplaşmalar
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Karşılık verdiğin kişiler burada birikir. 7 gün tamamlandığında doğrudan sohbet açılır.
            </p>
          </div>
          <div className="text-xs text-slate-400 tabular-nums shrink-0">
            {threads.length} kişi · {unlockedCount} açık sohbet
          </div>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-white/10">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filter === 'all' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Tümü ({threads.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('active')}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filter === 'active' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Sürenler ({threads.length - unlockedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unlocked')}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filter === 'unlocked' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Açık Sohbet ({unlockedCount})
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-6 text-center max-w-md mx-auto mt-6">
            <p className="font-letter text-xl text-amber-100 mb-2">
              {threads.length === 0
                ? 'Henüz mektuplaştığın biri yok'
                : 'Bu sekmede kayıt bulunamadı'}
            </p>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-5">
              Gökyüzünden bir zarf açıp karşılık yazdığında o kişinin rumuzu otomatik olarak buraya eklenir.
            </p>
            <button
              type="button"
              onClick={onGoToSky}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Gökyüzüne Dön</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((person) => {
              const isUnlocked = person.daysCompleted >= 7;
              const waitingForReply = person.lastTurnUid === userUid && !isUnlocked;

              return (
                <article
                  key={person.id}
                  className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-white">{person.partnerHandle}</h3>
                        <p className="text-xs text-slate-400 tabular-nums mt-0.5">
                          Son not · {formatRelativeTime(person.lastActivityAt)}
                          {waitingForReply && ' · Yanıt bekleniyor'}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                          isUnlocked ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            <span>7/7 Gün</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>{person.daysCompleted}/7 Gün</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div
                      className="grid grid-cols-7 gap-1.5"
                      aria-label={`7 günden ${person.daysCompleted} gün tamamlandı`}
                    >
                      {Array.from({ length: 7 }, (_, i) => {
                        const active = i < person.daysCompleted;
                        return (
                          <div
                            key={i}
                            className={`h-1.5 rounded-full transition-colors ${
                              active
                                ? isUnlocked
                                  ? 'bg-emerald-400'
                                  : 'bg-amber-400'
                                : 'bg-slate-800'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                      <span className="font-semibold text-slate-100">{person.lastMessageFrom}: </span>
                      “{person.lastMessagePreview}”
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectHistoryThread(person.id)}
                      className="min-h-[40px] px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Mektuplar</span>
                    </button>

                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => onOpenDirectChat(person)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Sohbeti Aç</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onComposeTo(person.partnerHandle)}
                          className="min-h-[40px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <PenLine className="w-3.5 h-3.5" />
                          <span>Mektup Yaz</span>
                        </button>
                        {person.isStarterThread && (
                          <button
                            type="button"
                            onClick={() => void onAdvanceStarter(person, 1)}
                            title="Başlangıç sohbetinde sonraki güne ilerle"
                            className="min-h-[40px] px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold tabular-nums transition-colors cursor-pointer"
                          >
                            +1 Gün
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Mektup Geçmişi Bottom Sheet */}
      {historyTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/80 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectHistoryThread(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="letter-paper animate-sheet-up w-full md:max-w-lg max-h-[88dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl shadow-2xl px-5 pt-3 pb-6 pb-safe">
            <div className="w-10 h-1.5 bg-amber-900/20 rounded-full mx-auto mb-3 md:hidden" />

            <div className="flex items-center justify-between gap-3 pb-3 border-b border-amber-900/15">
              <div>
                <h3 className="text-base font-bold text-slate-900">{historyTarget.partnerHandle}</h3>
                <p className="text-xs text-slate-600 tabular-nums">
                  {historyTarget.daysCompleted}/7 Gün tamamlandı
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {activeMessages.length} kayıt
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectHistoryThread(null)}
                aria-label="Kapat"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-600 hover:bg-amber-900/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              {activeMessages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">Mektuplar yükleniyor...</p>
              ) : (
                activeMessages.map((ex) => {
                  const isMe = ex.authorUid === userUid;
                  return (
                    <div
                      key={ex.id}
                      className={`rounded-2xl p-3.5 border ${
                        isMe
                          ? 'bg-indigo-50/90 border-indigo-200 ml-5'
                          : 'bg-white/90 border-amber-900/15 mr-5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 mb-1.5">
                        <span>{ex.fromHandle}</span>
                        <span className="tabular-nums">
                          Gün {ex.dayNumber} · {formatRelativeTime(ex.createdAt)}
                        </span>
                      </div>
                      <p className="font-letter text-lg leading-snug text-slate-900 select-text">
                        {ex.text}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-3 border-t border-amber-900/15 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  void onBlockHandle(historyTarget.partnerHandle);
                  onSelectHistoryThread(null);
                }}
                className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-rose-700 hover:bg-rose-500/10 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldBan className="w-3.5 h-3.5" />
                <span>Engelle</span>
              </button>

              <div className="flex items-center gap-2">
                {historyTarget.daysCompleted < 7 ? (
                  <>
                    {historyTarget.isStarterThread && (
                      <button
                        type="button"
                        onClick={() => void onAdvanceStarter(historyTarget, 7)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        7. Güne Tamamla
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const target = historyTarget.partnerHandle;
                        onSelectHistoryThread(null);
                        onComposeTo(target);
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Mektup Yaz
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const target = historyTarget;
                      onSelectHistoryThread(null);
                      onOpenDirectChat(target);
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Doğrudan Sohbete Geç
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
