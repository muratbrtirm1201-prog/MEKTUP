import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send, ShieldBan } from 'lucide-react';
import { formatRelativeTime } from '../data/lettersPool';
import { CorrespondentThread, LetterExchangeItem } from '../types/letters';

interface DirectChatViewProps {
  thread: CorrespondentThread;
  messages: LetterExchangeItem[];
  userUid: string;
  onBack: () => void;
  onSendMessage: (thread: CorrespondentThread, text: string) => Promise<boolean>;
  onBlockHandle: (handle: string) => Promise<void>;
}

export const DirectChatView: React.FC<DirectChatViewProps> = ({
  thread,
  messages,
  userUid,
  onBack,
  onSendMessage,
  onBlockHandle,
}) => {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending) return;
    setSending(true);
    try {
      const sent = await onSendMessage(thread, message);
      if (sent) setMessage('');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="flex flex-col h-full bg-slate-950 text-slate-100">
      <div className="px-4 py-2.5 border-b border-white/10 bg-slate-900/90 backdrop-blur-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Mektuplaşmalara dön"
            className="min-h-[44px] min-w-[44px] -ml-2 rounded-xl flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-white truncate">
              {thread.partnerHandle}
            </h2>
            <p className="text-xs text-emerald-400 font-medium">
              7/7 Gün Tamamlandı · Doğrudan İletişim
            </p>
          </div>
        </div>

        {!confirmBlock ? (
          <button
            type="button"
            onClick={() => setConfirmBlock(true)}
            aria-label="Kullanıcıyı engelle"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ShieldBan className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConfirmBlock(false)}
              className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 text-xs text-slate-300 cursor-pointer"
            >
              İptal
            </button>
            <button
              type="button"
              onClick={() => {
                void onBlockHandle(thread.partnerHandle);
                onBack();
              }}
              className="min-h-[36px] px-2.5 rounded-lg bg-rose-600 text-xs font-semibold text-white cursor-pointer"
            >
              Engelle
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-w-3xl w-full mx-auto">
        {messages.map((msg) => {
          const isMe = msg.authorUid === userUid;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed select-text ${
                  isMe
                    ? 'bg-amber-400 text-slate-950 rounded-br-sm font-medium'
                    : 'bg-slate-800 text-slate-100 border border-white/10 rounded-bl-sm'
                }`}
              >
                {msg.kind === 'letter' && (
                  <p className="text-[11px] font-semibold opacity-70 mb-1">
                    Gün {msg.dayNumber} Mektubu
                  </p>
                )}
                <p>{msg.text}</p>
              </div>
              <span className="text-[11px] text-slate-500 mt-1 px-1 tabular-nums">
                {msg.fromHandle} · {formatRelativeTime(msg.createdAt)}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="px-4 py-3 pb-safe border-t border-white/10 bg-slate-900/95 backdrop-blur-md"
      >
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <input
            type="text"
            maxLength={280}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`${thread.partnerHandle} kişisine yaz...`}
            className="flex-1 min-h-[44px] rounded-xl bg-slate-800 border border-white/10 px-4 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <button
            type="submit"
            disabled={!message.trim() || sending}
            aria-label="Mesaj gönder"
            className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline text-xs">Gönder</span>
          </button>
        </div>
      </form>
    </section>
  );
};
