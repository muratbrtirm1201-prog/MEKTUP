import React, { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { MOOD_PALETTE } from '../data/lettersPool';
import { CorrespondentThread, MoodId } from '../types/letters';

interface ComposeLetterSheetProps {
  isOpen: boolean;
  userHandle: string;
  defaultMood: MoodId;
  threads: CorrespondentThread[];
  initialTarget?: string | null;
  onClose: () => void;
  onSubmit: (params: {
    text: string;
    moodId: MoodId;
    targetHandle: string | null;
  }) => Promise<boolean>;
}

export const ComposeLetterSheet: React.FC<ComposeLetterSheetProps> = ({
  isOpen,
  userHandle,
  defaultMood,
  threads,
  initialTarget = null,
  onClose,
  onSubmit,
}) => {
  const [text, setText] = useState('');
  const [moodId, setMoodId] = useState<MoodId>(defaultMood);
  const [target, setTarget] = useState<string>(initialTarget || 'RANDOM');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTarget(initialTarget || 'RANDOM');
      setMoodId(defaultMood);
    }
  }, [isOpen, initialTarget, defaultMood]);

  if (!isOpen) return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ok = await onSubmit({
        text,
        moodId,
        targetHandle: target === 'RANDOM' ? null : target,
      });
      if (ok) {
        setText('');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="compose-sheet-title"
    >
      <div className="letter-paper animate-sheet-up w-full md:max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl shadow-2xl border border-amber-900/15 px-5 pt-3 pb-6 pb-safe">
        <div className="w-10 h-1.5 bg-amber-900/20 rounded-full mx-auto mb-3 md:hidden" />

        <div className="flex items-center justify-between gap-3 pb-3 border-b border-amber-900/15">
          <div>
            <h2 id="compose-sheet-title" className="text-base font-bold text-slate-900">
              Gökyüzüne Mektup Bırak
            </h2>
            <p className="text-xs text-slate-600">
              Gönderen: <span className="font-semibold text-slate-800">{userHandle}</span> · +1 açma hakkı kazanırsın
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-amber-900/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleFormSubmit(e)} className="pt-4 space-y-4">
          <div>
            <label htmlFor="compose-target" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kime Gitsin?
            </label>
            <select
              id="compose-target"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-amber-900/20 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="RANDOM">Rastgele Herkese (Gökyüzü Havuzu)</option>
              {threads.map((t) => (
                <option key={t.id} value={t.partnerHandle}>
                  {t.partnerHandle} · {t.daysCompleted}/7 Gün
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Ruh Hali (Zarfın üstünde görünür)
            </span>
            <div className="flex flex-wrap gap-2">
              {MOOD_PALETTE.map((mood) => {
                const selected = mood.id === moodId;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => setMoodId(mood.id)}
                    style={{
                      backgroundColor: mood.paperBg,
                      color: mood.inkHex,
                      borderColor: selected ? mood.borderHex : 'transparent',
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all cursor-pointer ${
                      selected ? 'shadow-sm scale-[1.02]' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    {mood.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="compose-letter-body" className="text-xs font-semibold text-slate-700">
                Mektup Metni
              </label>
              <span className="text-xs tabular-nums text-slate-500">
                {text.length}/280
              </span>
            </div>
            <textarea
              id="compose-letter-body"
              rows={4}
              maxLength={280}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tanımadığın birine veya mektup arkadaşına satırlarını bırak..."
              className="font-letter w-full rounded-xl border border-amber-900/20 bg-white px-3.5 py-3 text-xl leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={text.trim().length < 6 || submitting}
              className="min-h-[44px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Gönderiliyor...' : 'Gökyüzüne Bırak'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
