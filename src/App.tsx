import { useState } from 'react';
import { Archive, Mail, MessageSquareHeart, Sparkles, User, WifiOff } from 'lucide-react';
import { ArchiveView } from './components/ArchiveView';
import { AuthGateView } from './components/AuthGateView';
import { ComposeLetterSheet } from './components/ComposeLetterSheet';
import { DirectChatView } from './components/DirectChatView';
import { ProfileView } from './components/ProfileView';
import { ReadLetterSheet } from './components/ReadLetterSheet';
import { SkyView } from './components/SkyView';
import { ThreadsView } from './components/ThreadsView';
import { useLettersStore } from './hooks/useLettersStore';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { AppTab, SkyLetter } from './types/letters';

export default function App() {
  const store = useLettersStore();
  const isOnline = useOnlineStatus();

  const [activeTab, setActiveTab] = useState<AppTab>('sky');
  const [readingLetter, setReadingLetter] = useState<SkyLetter | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTarget, setComposeTarget] = useState<string | null>(null);
  const [historyThreadId, setHistoryThreadId] = useState<string | null>(null);
  const [directChatThreadId, setDirectChatThreadId] = useState<string | null>(null);

  // Gate until authenticated and legal consents + handle onboarding completed
  if (!store.authReady || !store.firebaseUser || !store.profileChecked || !store.profile) {
    return (
      <AuthGateView
        firebaseUser={store.firebaseUser}
        authLoading={!store.authReady || (Boolean(store.firebaseUser) && !store.profileChecked)}
        needsOnboarding={store.needsOnboarding}
        onGoogleSignIn={store.signInWithGoogle}
        onSignOut={store.signOutUser}
        onCompleteOnboarding={store.completeOnboarding}
      />
    );
  }

  const profile = store.profile;
  const activeChatThread = directChatThreadId
    ? store.threads.find((t) => t.id === directChatThreadId) || null
    : null;

  const handleSelectEnvelope = async (letter: SkyLetter) => {
    const result = await store.openSkyLetter(letter);
    if (result.allowed && result.letter) {
      setReadingLetter(result.letter);
    }
  };

  const handleOpenCompose = (targetHandle: string | null = null) => {
    setComposeTarget(targetHandle);
    setComposeOpen(true);
  };

  const handleSelectHistoryThread = (threadId: string | null) => {
    setHistoryThreadId(threadId);
    store.setActiveThreadId(threadId);
  };

  const handleOpenDirectChat = (threadId: string) => {
    setDirectChatThreadId(threadId);
    store.setActiveThreadId(threadId);
  };

  const handleBackFromChat = () => {
    setDirectChatThreadId(null);
    store.setActiveThreadId(null);
  };

  const unlockedThreadsCount = store.threads.filter((c) => c.daysCompleted >= 7).length;

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#090d1e] text-slate-100 overflow-hidden">
      {!activeChatThread && (
        <header className="shrink-0 h-13 pt-safe px-4 bg-slate-950/85 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-4 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-8 h-8 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Mail className="w-4 h-4" />
            </span>
            <h1 className="font-letter text-base sm:text-lg font-semibold tracking-tight text-white truncate">
              Gökyüzü Mektupları
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              if (profile.quota <= 0) {
                handleOpenCompose(null);
              } else {
                store.showToast(
                  `Bugün ${profile.quota} mektup açma hakkın var. Yeni hak için gökyüzüne mektup bırakabilirsin.`
                );
              }
            }}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              profile.quota > 0
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25'
                : 'bg-rose-500/15 text-rose-300 border border-rose-400/25'
            }`}
          >
            {profile.quota > 0 ? `Açma Hakkı: ${profile.quota}` : 'Hak Bitti · +1 Kazan'}
          </button>
        </header>
      )}

      {store.toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-15 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900/95 border border-white/15 text-slate-100 text-xs sm:text-sm font-medium shadow-2xl max-w-[92vw] text-center"
        >
          {store.toastMessage}
        </div>
      )}

      {!isOnline && (
        <div className="shrink-0 bg-amber-500/95 text-slate-950 px-4 py-1.5 text-xs font-semibold flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Çevrimdışı Mod — Bağlantı geldiğinde senkronize edilecek.</span>
        </div>
      )}

      <main className="flex-1 min-h-0 overflow-hidden relative">
        {activeChatThread ? (
          <DirectChatView
            thread={activeChatThread}
            messages={store.activeThreadMessages}
            userUid={profile.uid}
            onBack={handleBackFromChat}
            onSendMessage={store.sendDirectChatMessage}
            onBlockHandle={store.blockHandleOnly}
          />
        ) : activeTab === 'sky' ? (
          <SkyView
            letters={store.skyLetters}
            userUid={profile.uid}
            quota={profile.quota}
            starterSeeded={profile.starterSeeded}
            isModalOpen={Boolean(readingLetter) || composeOpen}
            onSelectLetter={(l) => void handleSelectEnvelope(l)}
            onOpenCompose={() => handleOpenCompose(null)}
            onSeedStarters={store.seedStarterLetters}
          />
        ) : activeTab === 'threads' ? (
          <ThreadsView
            threads={store.threads}
            userUid={profile.uid}
            activeHistoryThreadId={historyThreadId}
            activeMessages={store.activeThreadMessages}
            onSelectHistoryThread={handleSelectHistoryThread}
            onAdvanceStarter={store.advanceStarterThread}
            onOpenDirectChat={(t) => handleOpenDirectChat(t.id)}
            onComposeTo={(handle) => handleOpenCompose(handle)}
            onBlockHandle={store.blockHandleOnly}
            onGoToSky={() => setActiveTab('sky')}
          />
        ) : activeTab === 'archive' ? (
          <ArchiveView
            archive={store.archive}
            onToggleFavorite={store.toggleFavoriteArchive}
          />
        ) : (
          <ProfileView
            profile={profile}
            userEmail={store.firebaseUser.email}
            threads={store.threads}
            archive={store.archive}
            onUpdateProfile={store.updateProfile}
            onUnblockHandle={store.unblockHandle}
            onExportData={store.exportMyData}
            onSignOut={store.signOutUser}
            onDeleteAccount={store.deleteMyAccount}
          />
        )}
      </main>

      {!activeChatThread && (
        <nav
          aria-label="Ana gezinme"
          className="shrink-0 bg-slate-950/95 backdrop-blur-md border-t border-white/10 pb-safe z-30"
        >
          <div className="max-w-3xl mx-auto grid grid-cols-4 h-15">
            <button
              type="button"
              onClick={() => setActiveTab('sky')}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                activeTab === 'sky' ? 'text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">Gökyüzü</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('threads')}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                activeTab === 'threads' ? 'text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <MessageSquareHeart className="w-5 h-5" />
                {store.threads.length > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unlockedThreadsCount > 0 ? unlockedThreadsCount : store.threads.length}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium whitespace-nowrap">Mektuplar</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('archive')}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                activeTab === 'archive' ? 'text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Archive className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">Sandık</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                activeTab === 'profile' ? 'text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">Profil</span>
            </button>
          </div>
        </nav>
      )}

      <ReadLetterSheet
        letter={readingLetter}
        userUid={profile.uid}
        onClose={() => setReadingLetter(null)}
        onReply={store.replyToLetter}
        onReportAndBlock={store.reportAndBlock}
      />

      <ComposeLetterSheet
        isOpen={composeOpen}
        userHandle={profile.handle}
        defaultMood={profile.preferredMood}
        threads={store.threads}
        initialTarget={composeTarget}
        onClose={() => setComposeOpen(false)}
        onSubmit={store.composeLetter}
      />
    </div>
  );
}
