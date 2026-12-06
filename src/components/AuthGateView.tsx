import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Check, LogOut, Mail, ShieldCheck } from 'lucide-react';
import { LEGAL_VERSION, LegalDocId } from '../data/legalTexts';
import { MOOD_PALETTE } from '../data/lettersPool';
import { MoodId } from '../types/letters';
import { LegalDocumentModal } from './LegalDocumentModal';

interface AuthGateViewProps {
  firebaseUser: User | null;
  authLoading: boolean;
  needsOnboarding: boolean;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onCompleteOnboarding: (params: {
    handleInput: string;
    motto: string;
    preferredMood: MoodId;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export const AuthGateView: React.FC<AuthGateViewProps> = ({
  firebaseUser,
  authLoading,
  needsOnboarding,
  onGoogleSignIn,
  onSignOut,
  onCompleteOnboarding,
}) => {
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<LegalDocId | null>(null);

  // Onboarding state
  const [handleInput, setHandleInput] = useState('gece_yolcusu');
  const [motto, setMotto] = useState('');
  const [preferredMood, setPreferredMood] = useState<MoodId>('sincere');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLoginClick = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Giriş yapılamadı.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Giriş penceresi kapatıldı. Devam etmek için tekrar deneyin.');
      } else {
        setAuthError('Google ile giriş sırasında bir hata oluştu. Lütfen tekrar deneyin.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!ageConfirmed || !termsAccepted || !kvkkAccepted) {
      setAuthError('Devam etmek için yaş sınırı ve tüm yasal metin onaylarını işaretlemelisin.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await onCompleteOnboarding({
        handleInput,
        motto: motto.trim() || 'Gece gökyüzüne içten notlar bırakıyor.',
        preferredMood,
      });
      if (!res.ok) {
        setAuthError(res.error || 'Profil oluşturulamadı.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[100dvh] sky-backdrop flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-letter text-2xl text-amber-100">Gökyüzü Mektupları</p>
          <p className="text-xs text-slate-400">Oturum kontrol ediliyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] sky-backdrop text-slate-100 flex flex-col justify-between p-5 pb-safe">
      <div className="flex-1 flex items-center justify-center py-4">
        {!firebaseUser ? (
          <div className="w-full max-w-md rounded-3xl bg-slate-950/75 backdrop-blur-md border border-white/15 p-6 sm:p-7 space-y-6 shadow-2xl">
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-amber-400/15 text-amber-300 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h1 className="font-letter text-3xl font-semibold text-white">
                Gökyüzü Mektupları
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Ruh haline göre anonim mektuplar aç, karşılık vererek yeni bir @rumuz ile tanış.
                7 gün süren mektuplaşmanın ardından doğrudan sohbet açılır.
              </p>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300 border-y border-white/10 py-4">
              <p>01. Gerçek kimliğin gizli kalır, yalnızca @rumuzun görünür.</p>
              <p>02. Mektup bıraktıkça yeni zarf açma hakkı kazanırsın.</p>
              <p>03. 7 gün boyunca yazıştığın kişiyle anlık sohbet kilidi açılır.</p>
            </div>

            {authError && (
              <p className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-xl px-3.5 py-2.5">
                {authError}
              </p>
            )}

            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleLoginClick()}
              className="w-full min-h-[48px] px-5 rounded-2xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-950 text-sm font-bold flex items-center justify-center gap-3 shadow-lg transition-colors cursor-pointer"
            >
              <span>{signingIn ? 'Bağlanıyor...' : 'Google ile Giriş Yap'}</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-slate-400 pt-1">
              <button
                type="button"
                onClick={() => setLegalModal('kvkk')}
                className="underline-offset-4 hover:underline hover:text-slate-200 cursor-pointer"
              >
                KVKK Aydınlatma
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="underline-offset-4 hover:underline hover:text-slate-200 cursor-pointer"
              >
                Gizlilik Politikası
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="underline-offset-4 hover:underline hover:text-slate-200 cursor-pointer"
              >
                Kullanım Koşulları
              </button>
            </div>
          </div>
        ) : needsOnboarding ? (
          <form
            onSubmit={handleOnboardingSubmit}
            className="w-full max-w-lg rounded-3xl bg-slate-950/85 backdrop-blur-md border border-white/15 p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <h1 className="font-letter text-2xl font-semibold text-white">
                  Rumuzunu ve Onaylarını Tamamla
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Diğer kullanıcılar seni yalnızca seçeceğin @rumuz ile tanıyacak.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onSignOut()}
                aria-label="Çıkış yap"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="onboard-handle" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Rumuzun (3-24 karakter, küçük harf, rakam ve _)
              </label>
              <div className="flex items-center rounded-xl bg-slate-900 border border-white/15 px-3.5 focus-within:ring-2 focus-within:ring-amber-400">
                <span className="text-sm font-bold text-amber-300 mr-1">@</span>
                <input
                  id="onboard-handle"
                  type="text"
                  maxLength={24}
                  required
                  value={handleInput.replace(/^@/, '')}
                  onChange={(e) =>
                    setHandleInput(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                  }
                  placeholder="gece_yolcusu"
                  className="w-full min-h-[44px] bg-transparent text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="onboard-motto" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Kısa İmza Notu (İsteğe bağlı)
              </label>
              <input
                id="onboard-motto"
                type="text"
                maxLength={90}
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                placeholder="Örn. Gece vardiyasında çay ve satırlar"
                className="w-full min-h-[44px] rounded-xl bg-slate-900 border border-white/15 px-3.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-300 mb-1.5">
                Varsayılan Ruh Halin
              </span>
              <div className="flex flex-wrap gap-2">
                {MOOD_PALETTE.map((mood) => (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => setPreferredMood(mood.id)}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      preferredMood === mood.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-900 text-slate-300 border border-white/10'
                    }`}
                  >
                    {mood.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Zorunlu Yasal Onaylar */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Yasal Onaylar (Sürüm {LEGAL_VERSION})</span>
              </p>

              <label className="flex items-start gap-3 py-1.5 cursor-pointer">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={ageConfirmed}
                  onClick={() => setAgeConfirmed((v) => !v)}
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    ageConfirmed
                      ? 'bg-amber-400 border-amber-400 text-slate-950'
                      : 'border-white/30 bg-slate-900'
                  }`}
                >
                  {ageConfirmed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>
                <span className="text-xs text-slate-300 leading-relaxed">
                  18 yaşından büyük olduğumu beyan ediyorum.
                </span>
              </label>

              <div className="flex items-start gap-3 py-1.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={termsAccepted}
                  onClick={() => setTermsAccepted((v) => !v)}
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    termsAccepted
                      ? 'bg-amber-400 border-amber-400 text-slate-950'
                      : 'border-white/30 bg-slate-900'
                  }`}
                >
                  {termsAccepted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>
                <span className="text-xs text-slate-300 leading-relaxed">
                  <button
                    type="button"
                    onClick={() => setLegalModal('terms')}
                    className="text-amber-300 underline underline-offset-2 cursor-pointer"
                  >
                    Kullanım Koşulları ve Topluluk Kuralları
                  </button>
                  ’nı okudum, kabul ediyorum.
                </span>
              </div>

              <div className="flex items-start gap-3 py-1.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={kvkkAccepted}
                  onClick={() => setKvkkAccepted((v) => !v)}
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    kvkkAccepted
                      ? 'bg-amber-400 border-amber-400 text-slate-950'
                      : 'border-white/30 bg-slate-900'
                  }`}
                >
                  {kvkkAccepted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>
                <span className="text-xs text-slate-300 leading-relaxed">
                  <button
                    type="button"
                    onClick={() => setLegalModal('kvkk')}
                    className="text-amber-300 underline underline-offset-2 cursor-pointer"
                  >
                    KVKK Aydınlatma Metni
                  </button>{' '}
                  ve{' '}
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="text-amber-300 underline underline-offset-2 cursor-pointer"
                  >
                    Gizlilik Politikası
                  </button>
                  ’nı okudum, kişisel verilerimin belirtilen kapsamda işlenmesine onay veriyorum.
                </span>
              </div>
            </div>

            {authError && (
              <p className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-xl px-3.5 py-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
            >
              {submitting ? 'Kaydediliyor...' : 'Onayla ve Gökyüzüne Gir'}
            </button>
          </form>
        ) : null}
      </div>

      <LegalDocumentModal docId={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
};
