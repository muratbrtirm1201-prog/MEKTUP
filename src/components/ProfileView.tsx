import React, { useState } from 'react';
import { Download, FileText, LogOut, Save, Smartphone, Trash2 } from 'lucide-react';
import { LegalDocId } from '../data/legalTexts';
import { MOOD_PALETTE } from '../data/lettersPool';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ArchivedLetter, CorrespondentThread, MoodId, UserProfile } from '../types/letters';
import { LegalDocumentModal } from './LegalDocumentModal';

interface ProfileViewProps {
  profile: UserProfile;
  userEmail: string | null;
  threads: CorrespondentThread[];
  archive: ArchivedLetter[];
  onUpdateProfile: (updates: { motto: string; preferredMood: MoodId }) => Promise<void>;
  onUnblockHandle: (handle: string) => Promise<void>;
  onExportData: () => void;
  onSignOut: () => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  userEmail,
  threads,
  archive,
  onUpdateProfile,
  onUnblockHandle,
  onExportData,
  onSignOut,
  onDeleteAccount,
}) => {
  const [mottoInput, setMottoInput] = useState(profile.motto);
  const [preferredMood, setPreferredMood] = useState<MoodId>(profile.preferredMood);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocId | null>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const sentCount = archive.filter((a) => a.direction === 'sent').length;
  const receivedCount = archive.filter((a) => a.direction === 'received').length;
  const unlockedCount = threads.filter((c) => c.daysCompleted >= 7).length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile({
        motto: mottoInput.trim() || 'Gece gökyüzüne içten notlar bırakıyor.',
        preferredMood,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="h-full overflow-y-auto bg-slate-950 text-slate-100">
      <div className="max-w-3xl mx-auto px-4 pt-4 pb-24 space-y-6">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <h2 className="font-letter text-2xl font-semibold text-amber-50">{profile.handle}</h2>
            <p className="text-xs text-slate-400 mt-1">
              {userEmail ? `${userEmail} · ` : ''}Yasal Onay Sürümü {profile.legalConsentVersion}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="min-h-[40px] px-3.5 rounded-xl bg-white/5 hover:bg-white/15 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Çıkış Yap</span>
          </button>
        </div>

        {/* İstatistik Özeti */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Bırakılan', value: sentCount },
            { label: 'Açılan', value: receivedCount },
            { label: 'Mektup Arkadaşı', value: threads.length },
            { label: 'Açık Sohbet', value: unlockedCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-slate-900/80 border border-white/10 p-3.5"
            >
              <div className="text-2xl font-bold text-white tabular-nums">{stat.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Profil Formu */}
        <form
          onSubmit={(e) => void handleSave(e)}
          className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 sm:p-5 space-y-4"
        >
          <div>
            <label htmlFor="profile-motto" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Kısa İmza Notu
            </label>
            <input
              id="profile-motto"
              type="text"
              maxLength={120}
              value={mottoInput}
              onChange={(e) => setMottoInput(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-slate-950 border border-white/15 px-3.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Varsayılan Ruh Halin
            </span>
            <div className="flex flex-wrap gap-2">
              {MOOD_PALETTE.map((mood) => {
                const selected = mood.id === preferredMood;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => setPreferredMood(mood.id)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {mood.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}</span>
            </button>
          </div>
        </form>

        {/* PWA Mobil Uygulama Yükleme */}
        {!isInstalled && (isInstallable || isIOS) && (
          <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Telefonuna Uygulama Olarak Ekle</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ana ekrana ekleyerek tam ekran ve çevrimdışı destekle kullan.
                </p>
              </div>
            </div>

            {isInstallable ? (
              <button
                type="button"
                onClick={() => void install()}
                className="min-h-[44px] px-4 rounded-xl bg-white text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Uygulamayı Yükle</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="min-h-[44px] px-4 rounded-xl bg-white text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>iPhone’a Ekle</span>
              </button>
            )}
          </div>
        )}

        {/* Engellenen Rumuzlar */}
        {profile.blockedHandles.length > 0 && (
          <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Engellenen Rumuzlar</h3>
            <div className="divide-y divide-white/10">
              {profile.blockedHandles.map((handle) => (
                <div key={handle} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-300">{handle}</span>
                  <button
                    type="button"
                    onClick={() => void onUnblockHandle(handle)}
                    className="min-h-[36px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
                  >
                    Engeli Kaldır
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Yasal Belgeler & KVKK Veri Hakları */}
        <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">Yasal Düzenlemeler ve Veri Hakları</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              6698 sayılı KVKK kapsamındaki haklarını ve sözleşme metinlerini buradan inceleyebilirsin.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'kvkk' as LegalDocId, label: 'KVKK Aydınlatma Metni' },
              { id: 'privacy' as LegalDocId, label: 'Gizlilik Politikası' },
              { id: 'terms' as LegalDocId, label: 'Kullanım Koşulları' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLegalDoc(item.id)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-950 border border-white/10 hover:border-white/25 text-xs font-medium text-slate-200 flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExportData}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Verilerimi İndir (JSON)</span>
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[44px] px-4 rounded-xl bg-white/5 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hesabımı Kalıcı Sil</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => {
                    setDeleting(true);
                    void onDeleteAccount().finally(() => setDeleting(false));
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {deleting ? 'Siliniyor...' : 'Evet, Hesabımı Sil'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowIOSGuide(false);
          }}
        >
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-white/15 p-5 space-y-3">
            <h3 className="text-base font-bold text-white">iPhone / iPad Ana Ekrana Ekle</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              1. Safari alt çubuğundaki <strong>Paylaş</strong> simgesine dokun.<br />
              2. Aşağı kaydırıp <strong>Ana Ekrana Ekle</strong> seçeneğini seç.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
            >
              Anladım
            </button>
          </div>
        </div>
      )}

      <LegalDocumentModal docId={legalDoc} onClose={() => setLegalDoc(null)} />
    </section>
  );
};
