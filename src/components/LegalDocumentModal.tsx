import React from 'react';
import { X } from 'lucide-react';
import { LEGAL_DOCUMENTS, LegalDocId } from '../data/legalTexts';

interface LegalDocumentModalProps {
  docId: LegalDocId | null;
  onClose: () => void;
}

export const LegalDocumentModal: React.FC<LegalDocumentModalProps> = ({ docId, onClose }) => {
  if (!docId) return null;
  const doc = LEGAL_DOCUMENTS[docId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/85 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-doc-title"
    >
      <div className="animate-sheet-up w-full md:max-w-xl max-h-[88dvh] flex flex-col rounded-t-3xl md:rounded-3xl bg-slate-900 border border-white/15 text-slate-100 shadow-2xl">
        <div className="w-10 h-1.5 bg-white/20 rounded-full mx-auto mt-3 md:hidden" />

        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 id="legal-doc-title" className="text-base font-bold text-white truncate">
              {doc.title}
            </h2>
            <p className="text-xs text-slate-400">{doc.updatedAtLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yasal metni kapat"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {doc.sections.map((section) => (
            <div key={section.heading} className="space-y-1.5">
              <h3 className="text-sm font-bold text-amber-200">{section.heading}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="px-5 py-3.5 pb-safe border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
          >
            Okudum, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
