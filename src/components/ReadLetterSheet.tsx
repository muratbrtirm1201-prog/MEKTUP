import React, { useState } from 'react';
import { Flag, Send, X } from 'lucide-react';
import { formatRelativeTime, MOOD_MAP } from '../data/lettersPool';
import { ReportReason, SkyLetter } from '../types/letters';

interface ReadLetterSheetProps {
  letter: SkyLetter | null;
  userUid: string;
  onClose: () => void;
  onReply: (letter: SkyLetter, replyText: string) => Promise<boolean>;
  onReportAndBlock: (params: {
    targetHandle: string;
    targetLetterId: string;
    reason: ReportReason;
    details: string;
  }) => Promise<void>;
}

const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: 'inappropriate', label: 'Uygunsuz / Rahatsız edici içerik' },
  { id: 'harassment', label: 'Taciz veya nefret söylemi' },
  { id: 'spam', label: 'Spam / Reklam' },
  { id: 'personal_info', label: 'Kişisel veri paylaşımı' },
];

export const ReadLetterSheet: React.FC<ReadLetterSheetProps> = ({
  letter,
  userUid,
  onClose,
  onReply,
  onReportAndBlock,
}) => {
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('inappropriate');
  const [reportDetails, setReportDetails] = useState('');

  if (!letter) return null;

  const mood = MOOD_MAP[letter.moodId];
  const isPersonalToMe = letter.targetUid === userUid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ok = await onReply(letter, replyText);
      if (ok) {
        setReplyText('');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async () => {
    setSubmitting(true);
    try {
      await onReportAndBlock({
        targetHandle: letter.authorHandle,
        targetLetterId: letter.id,
        reason: reportReason,
        details: reportDetails.trim(),
      });
      setShowReportForm(false);
      setReportDetails('');
      onClose();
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
      aria-labelledby="read-letter-title"
    >
      <div className="letter-paper animate-sheet-up w-full md:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl shadow-2xl border border-amber-900/15 px-5 pt-3 pb-6 pb-safe">
        <div className="w-10 h-1.5 bg-amber-900/20 rounded-full mx-auto mb-3 md:hidden" />

        <div className="flex items-center justify-between gap-3 pb-3 border-b border-amber-900/15">
          <div className="min-w-0">
            <h2
              id="read-letter-title"
              className="text-sm font-bold truncate"
              style={{ color: mood.inkHex }}
            >
              {mood.label}
            </h2>
            <p className="text-xs text-slate-600 truncate">
              {letter.authorHandle}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">{formatRelativeTime(letter.createdAt)}</span>
              {isPersonalToMe && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-800">Sana Özel</span>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Mektubu kapat"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-amber-900/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-5">
          <p className="font-letter text-2xl sm:text-[26px] leading-relaxed text-slate-900 select-text">
            “{letter.text}”
          </p>
        </div>

        {/* Güvenlik ve Şikayet Bildirimi */}
        <div className="pb-4 border-b border-amber-900/15">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-600">Sandığına otomatik eklendi</span>
            <button
              type="button"
              onClick={() => setShowReportForm((v) => !v)}
              className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-slate-700 hover:text-rose-700 hover:bg-rose-500/10 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Şikayet Et & Engelle</span>
            </button>
          </div>

          {showReportForm && (
            <div className="mt-3 rounded-xl bg-white/90 border border-rose-200 p-3.5 space-y-2.5">
              <label htmlFor="report-reason" className="block text-xs font-semibold text-slate-800">
                Şikayet Sebebi ({letter.authorHandle})
              </label>
              <select
                id="report-reason"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value as ReportReason)}
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                maxLength={240}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Ek açıklama (isteğe bağlı)..."
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  className="min-h-[36px] px-3 rounded-lg bg-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleReportSubmit()}
                  className="min-h-[36px] px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white cursor-pointer"
                >
                  Bildir & Gizle
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Karşılık Verme Formu */}
        <form onSubmit={(e) => void handleSubmit(e)} className="pt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="reply-letter-input" className="text-xs font-semibold text-slate-700">
              Karşılık yaz ({letter.authorHandle} ile 7 günlük bağ başlar)
            </label>
            <span className="text-xs tabular-nums text-slate-500">
              {replyText.length}/180
            </span>
          </div>

          <textarea
            id="reply-letter-input"
            rows={3}
            maxLength={180}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="İçinden geçen kısa bir yanıt bırak..."
            className="w-full rounded-xl border border-amber-900/20 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none"
          />

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              Sessizce Kapat
            </button>
            <button
              type="submit"
              disabled={!replyText.trim() || submitting}
              className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Gönderiliyor...' : 'Karşılık Gönder'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
