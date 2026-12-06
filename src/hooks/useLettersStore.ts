import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { LEGAL_VERSION } from '../data/legalTexts';
import { CURATED_LETTER_POOL, DIRECT_CHAT_REPLIES, LETTER_REPLY_BANK } from '../data/lettersPool';
import { auth, db, googleProvider, handleFirestoreError, OperationType, testConnection } from '../lib/firebase';
import {
  ArchivedLetter,
  CorrespondentThread,
  LetterExchangeItem,
  MoodId,
  ReportReason,
  SkyLetter,
  UserProfile,
} from '../types/letters';

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 24);
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export function useLettersStore() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileChecked, setProfileChecked] = useState(false);
  const [publicSky, setPublicSky] = useState<SkyLetter[]>([]);
  const [personalSky, setPersonalSky] = useState<SkyLetter[]>([]);
  const [threads, setThreads] = useState<CorrespondentThread[]>([]);
  const [archive, setArchive] = useState<ArchivedLetter[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [activeThreadMessages, setActiveThreadMessages] = useState<LetterExchangeItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  if (asyncError) {
    throw asyncError;
  }

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // 1. Startup connection test & Auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setProfile(null);
        setProfileChecked(true);
        setPublicSky([]);
        setPersonalSky([]);
        setThreads([]);
        setArchive([]);
        setActiveThreadId(null);
        setActiveThreadMessages([]);
      } else {
        setProfileChecked(false);
      }
    });
    return unsub;
  }, []);

  // 2. Load User Profile once authenticated
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const userRef = doc(db, 'users', uid);

    const unsub = onSnapshot(
      userRef,
      (snap) => {
        if (!snap.exists()) {
          setProfile(null);
          setProfileChecked(true);
          return;
        }
        const data = snap.data();
        const loaded: UserProfile = {
          uid: data.uid,
          handle: data.handle,
          motto: data.motto || '',
          preferredMood: data.preferredMood || 'sincere',
          quota: typeof data.quota === 'number' ? data.quota : 2,
          lastQuotaDate: data.lastQuotaDate || getTodayKey(),
          blockedHandles: Array.isArray(data.blockedHandles) ? data.blockedHandles : [],
          starterSeeded: Boolean(data.starterSeeded),
          legalConsentVersion: data.legalConsentVersion || LEGAL_VERSION,
          legalConsentAccepted: Boolean(data.legalConsentAccepted),
          ageConfirmed: Boolean(data.ageConfirmed),
          createdAt: toMillis(data.createdAt),
        };
        setProfile(loaded);
        setProfileChecked(true);

        const today = getTodayKey();
        if (loaded.lastQuotaDate !== today) {
          void updateDoc(userRef, {
            quota: Math.max(2, loaded.quota),
            lastQuotaDate: today,
            updatedAt: serverTimestamp(),
          }).catch((err) => setAsyncError(err as Error));
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        } catch (wrapped) {
          setAsyncError(wrapped as Error);
        }
      }
    );

    return unsub;
  }, [authReady, firebaseUser]);

  // 3. Live listeners for Sky Letters, Threads, and Archive
  useEffect(() => {
    if (!authReady || !firebaseUser || !profile) return;
    const uid = firebaseUser.uid;

    const qPublic = query(
      collection(db, 'skyLetters'),
      where('status', '==', 'floating'),
      limit(25)
    );
    const unsubPublic = onSnapshot(
      qPublic,
      (snap) => {
        const list: SkyLetter[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorUid: data.authorUid,
            authorHandle: data.authorHandle,
            targetUid: data.targetUid ?? null,
            targetHandle: data.targetHandle ?? null,
            moodId: data.moodId,
            text: data.text,
            status: data.status,
            openedByUid: data.openedByUid ?? null,
            isStarter: Boolean(data.isStarter),
            createdAt: toMillis(data.createdAt),
          };
        });
        setPublicSky(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'skyLetters(floating)');
        } catch (wrapped) {
          setAsyncError(wrapped as Error);
        }
      }
    );

    const qPersonal = query(
      collection(db, 'users', uid, 'inbox'),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const unsubPersonal = onSnapshot(
      qPersonal,
      (snap) => {
        const list: SkyLetter[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorUid: data.authorUid,
            authorHandle: data.authorHandle,
            targetUid: data.targetUid ?? uid,
            targetHandle: data.targetHandle ?? profile.handle,
            moodId: data.moodId,
            text: data.text,
            status: 'floating',
            openedByUid: null,
            isStarter: false,
            createdAt: toMillis(data.createdAt),
          };
        });
        setPersonalSky(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/inbox`);
        } catch (wrapped) {
          setAsyncError(wrapped as Error);
        }
      }
    );

    const qThreads = query(
      collection(db, 'threads'),
      where('participantUids', 'array-contains', uid),
      limit(50)
    );
    const unsubThreads = onSnapshot(
      qThreads,
      (snap) => {
        const list: CorrespondentThread[] = snap.docs
          .map((d) => {
            const data = d.data();
            const isA = data.uidA === uid;
            const partnerUid = isA ? data.uidB : data.uidA;
            const partnerHandle = isA ? data.handleB : data.handleA;
            return {
              id: d.id,
              participantUids: data.participantUids || [],
              partnerUid,
              partnerHandle,
              isStarterThread: String(partnerUid).startsWith('starter_'),
              daysCompleted: data.daysCompleted || 1,
              lastTurnUid: data.lastTurnUid,
              lastDayDate: data.lastDayDate,
              lastMessagePreview: data.lastMessagePreview,
              lastMessageFrom: data.lastMessageFrom,
              lastActivityAt: toMillis(data.lastActivityAt),
            };
          })
          .sort((a, b) => b.lastActivityAt - a.lastActivityAt);
        setThreads(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'threads');
        } catch (wrapped) {
          setAsyncError(wrapped as Error);
        }
      }
    );

    const qArchive = query(
      collection(db, 'users', uid, 'archive'),
      orderBy('createdAt', 'desc'),
      limit(80)
    );
    const unsubArchive = onSnapshot(
      qArchive,
      (snap) => {
        const list: ArchivedLetter[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerUid: data.ownerUid,
            direction: data.direction,
            moodId: data.moodId,
            handle: data.handle,
            targetHandle: data.targetHandle ?? null,
            text: data.text,
            savedFavorite: Boolean(data.savedFavorite),
            createdAt: toMillis(data.createdAt),
          };
        });
        setArchive(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/archive`);
        } catch (wrapped) {
          setAsyncError(wrapped as Error);
        }
      }
    );

    return () => {
      unsubPublic();
      unsubPersonal();
      unsubThreads();
      unsubArchive();
    };
  }, [authReady, firebaseUser, profile]);

  // 4. Live listener ONLY for the currently opened thread's messages
  useEffect(() => {
    if (!authReady || !firebaseUser || !profile || !activeThreadId) {
      setActiveThreadMessages([]);
      return;
    }
    const path = `threads/${activeThreadId}/messages`;
    const qMsgs = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
    const unsub = onSnapshot(
      qMsgs,
      (snap) => {
        const list: LetterExchangeItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorUid: data.authorUid,
            dayNumber: data.dayNumber || 1,
            fromHandle: data.fromHandle,
            text: data.text,
            createdAt: toMillis(data.createdAt),
            moodId: data.moodId || 'sincere',
            kind: data.kind || 'letter',
          };
        });
        setActiveThreadMessages(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch (wrapped) {
          setAsyncError(wrapped as Error);
        }
      }
    );
    return unsub;
  }, [authReady, firebaseUser, profile, activeThreadId]);

  const blockedSet = new Set(profile?.blockedHandles || []);
  const skyLetters = [...personalSky, ...publicSky].filter(
    (l) => !blockedSet.has(l.authorHandle)
  );
  const visibleThreads = threads.filter((t) => !blockedSet.has(t.partnerHandle));

  // Auth Actions
  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const completeOnboarding = useCallback(
    async (params: { handleInput: string; motto: string; preferredMood: MoodId }) => {
      if (!firebaseUser) return { ok: false, error: 'Önce giriş yapmalısın.' };
      const slug = normalizeSlug(params.handleInput);
      if (slug.length < 3) {
        return { ok: false, error: 'Rumuz en az 3 karakter olmalı (a-z, 0-9, _).' };
      }

      const fullHandle = `@${slug}`;
      const handleRef = doc(db, 'handles', slug);
      const userRef = doc(db, 'users', firebaseUser.uid);

      try {
        const existingHandle = await getDoc(handleRef);
        if (existingHandle.exists() && existingHandle.data().uid !== firebaseUser.uid) {
          return { ok: false, error: `${fullHandle} rumuzu başka bir kullanıcı tarafından alınmış.` };
        }

        const batch = writeBatch(db);
        if (!existingHandle.exists()) {
          batch.set(handleRef, {
            uid: firebaseUser.uid,
            handle: fullHandle,
            createdAt: serverTimestamp(),
          });
        }
        batch.set(userRef, {
          uid: firebaseUser.uid,
          handle: fullHandle,
          motto: params.motto.slice(0, 120),
          preferredMood: params.preferredMood,
          quota: 2,
          lastQuotaDate: getTodayKey(),
          blockedHandles: [],
          starterSeeded: false,
          legalConsentVersion: LEGAL_VERSION,
          legalConsentAccepted: true,
          ageConfirmed: true,
          legalConsentAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        return { ok: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser]
  );

  // Explicit user-triggered starter pool seeding (runs at most once)
  const seedStarterLetters = useCallback(async () => {
    if (!firebaseUser || !profile) return;
    if (profile.starterSeeded) {
      showToast('Başlangıç mektupları daha önce eklendi.');
      return;
    }
    try {
      const batch = writeBatch(db);
      CURATED_LETTER_POOL.slice(0, 5).forEach((entry) => {
        const ref = doc(collection(db, 'skyLetters'));
        batch.set(ref, {
          authorUid: firebaseUser.uid,
          authorHandle: entry.handle,
          targetUid: null,
          targetHandle: null,
          moodId: entry.moodId,
          text: entry.text,
          status: 'floating',
          openedByUid: null,
          isStarter: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      batch.update(doc(db, 'users', firebaseUser.uid), {
        starterSeeded: true,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast('Gökyüzüne 5 başlangıç mektubu bırakıldı.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'skyLetters');
    }
  }, [firebaseUser, profile, showToast]);

  const openSkyLetter = useCallback(
    async (letter: SkyLetter): Promise<{ allowed: boolean; letter?: SkyLetter }> => {
      if (!firebaseUser || !profile) return { allowed: false };
      const uid = firebaseUser.uid;
      const isOwnNonStarter = letter.authorUid === uid && !letter.isStarter;
      const isPersonalToMe = letter.targetUid === uid;

      if (isOwnNonStarter) {
        showToast('Kendi bıraktığın mektubu Sandık sekmesinden görebilirsin.');
        return { allowed: false };
      }

      if (!isPersonalToMe && profile.quota <= 0) {
        showToast('Açma hakkın bitti. Yeni hak kazanmak için gökyüzüne mektup bırak.');
        return { allowed: false };
      }

      try {
        if (isPersonalToMe) {
          await deleteDoc(doc(db, 'users', uid, 'inbox', letter.id));
        } else {
          await updateDoc(doc(db, 'skyLetters', letter.id), {
            status: 'opened',
            openedByUid: uid,
            updatedAt: serverTimestamp(),
          });

          await updateDoc(doc(db, 'users', uid), {
            quota: Math.max(0, profile.quota - 1),
            updatedAt: serverTimestamp(),
          });
        }

        await addDoc(collection(db, 'users', uid, 'archive'), {
          ownerUid: uid,
          direction: 'received',
          moodId: letter.moodId,
          handle: letter.authorHandle,
          targetHandle: letter.targetHandle ?? null,
          text: letter.text,
          savedFavorite: false,
          createdAt: serverTimestamp(),
        });

        return { allowed: true, letter };
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
          showToast('Bu zarf az önce başka biri tarafından açılmış olabilir.');
          return { allowed: false };
        }
        handleFirestoreError(err, OperationType.UPDATE, `skyLetters/${letter.id}`);
      }
    },
    [firebaseUser, profile, showToast]
  );

  const replyToLetter = useCallback(
    async (letter: SkyLetter, replyText: string): Promise<boolean> => {
      if (!firebaseUser || !profile) return false;
      const trimmed = replyText.trim();
      if (!trimmed) {
        showToast('Önce kısa bir karşılık yazmalısın.');
        return false;
      }

      const uid = firebaseUser.uid;
      const partnerUid = letter.isStarter
        ? `starter_${normalizeSlug(letter.authorHandle)}`
        : letter.authorUid;
      const partnerHandle = letter.authorHandle;
      const sorted = [uid, partnerUid].sort();
      const threadId = `${sorted[0]}__${sorted[1]}`;
      const todayKey = getTodayKey();
      const threadRef = doc(db, 'threads', threadId);

      try {
        const existingSnap = await getDoc(threadRef);
        let nextDay = 1;

        if (!existingSnap.exists()) {
          await writeBatch(db)
            .set(threadRef, {
              participantUids: sorted,
              uidA: sorted[0],
              uidB: sorted[1],
              handleA: sorted[0] === uid ? profile.handle : partnerHandle,
              handleB: sorted[1] === uid ? profile.handle : partnerHandle,
              daysCompleted: 1,
              lastTurnUid: uid,
              lastDayDate: todayKey,
              lastMessagePreview: trimmed.slice(0, 140),
              lastMessageFrom: profile.handle,
              createdAt: serverTimestamp(),
              lastActivityAt: serverTimestamp(),
            })
            .commit();

          await setDoc(doc(db, 'threads', threadId, 'messages', 'seed_letter'), {
            authorUid: partnerUid,
            fromHandle: partnerHandle,
            text: letter.text,
            dayNumber: 1,
            kind: 'letter',
            moodId: letter.moodId,
            createdAt: serverTimestamp(),
          });
        } else {
          const prevData = existingSnap.data();
          const shouldAdvance =
            prevData.lastDayDate !== todayKey || prevData.lastTurnUid !== uid;
          nextDay = shouldAdvance
            ? Math.min(7, (prevData.daysCompleted || 1) + 1)
            : prevData.daysCompleted || 1;

          await updateDoc(threadRef, {
            daysCompleted: nextDay,
            lastTurnUid: uid,
            lastDayDate: todayKey,
            lastMessagePreview: trimmed.slice(0, 140),
            lastMessageFrom: profile.handle,
            lastActivityAt: serverTimestamp(),
          });
        }

        await addDoc(collection(db, 'threads', threadId, 'messages'), {
          authorUid: uid,
          fromHandle: profile.handle,
          text: trimmed,
          dayNumber: nextDay,
          kind: 'letter',
          moodId: letter.moodId,
          createdAt: serverTimestamp(),
        });

        await addDoc(collection(db, 'users', uid, 'archive'), {
          ownerUid: uid,
          direction: 'sent',
          moodId: letter.moodId,
          handle: profile.handle,
          targetHandle: partnerHandle,
          text: trimmed,
          savedFavorite: false,
          createdAt: serverTimestamp(),
        });

        if (!letter.isStarter) {
          await addDoc(collection(db, 'users', partnerUid, 'inbox'), {
            authorUid: uid,
            authorHandle: profile.handle,
            targetUid: partnerUid,
            targetHandle: partnerHandle,
            moodId: letter.moodId,
            text: trimmed,
            createdAt: serverTimestamp(),
          });
        }

        showToast(`${partnerHandle} ile mektuplaşma bağlandı. Yanıtın gönderildi.`);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `threads/${threadId}`);
      }
    },
    [firebaseUser, profile, showToast]
  );

  const composeLetter = useCallback(
    async (params: { text: string; moodId: MoodId; targetHandle: string | null }): Promise<boolean> => {
      if (!firebaseUser || !profile) return false;
      const trimmed = params.text.trim();
      if (trimmed.length < 6) {
        showToast('En az 6 karakterlik bir mektup yazmalısın.');
        return false;
      }

      const uid = firebaseUser.uid;
      try {
        let targetUid: string | null = null;
        let matchedThread: CorrespondentThread | undefined;

        if (params.targetHandle) {
          matchedThread = threads.find((t) => t.partnerHandle === params.targetHandle);
          if (matchedThread) {
            targetUid = matchedThread.partnerUid;
          } else {
            const slug = normalizeSlug(params.targetHandle);
            const hSnap = await getDoc(doc(db, 'handles', slug));
            if (hSnap.exists()) {
              targetUid = hSnap.data().uid;
            }
          }
        }

        if (targetUid === uid) {
          showToast('Kendine mektup gönderemezsin.');
          return false;
        }

        const isStarterTarget = Boolean(targetUid && targetUid.startsWith('starter_'));

        if (!isStarterTarget) {
          if (targetUid && params.targetHandle) {
            await addDoc(collection(db, 'users', targetUid, 'inbox'), {
              authorUid: uid,
              authorHandle: profile.handle,
              targetUid,
              targetHandle: params.targetHandle,
              moodId: params.moodId,
              text: trimmed,
              createdAt: serverTimestamp(),
            });
          } else {
            await addDoc(collection(db, 'skyLetters'), {
              authorUid: uid,
              authorHandle: profile.handle,
              targetUid: null,
              targetHandle: null,
              moodId: params.moodId,
              text: trimmed,
              status: 'floating',
              openedByUid: null,
              isStarter: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        if (matchedThread) {
          const todayKey = getTodayKey();
          const shouldAdvance =
            matchedThread.lastDayDate !== todayKey || matchedThread.lastTurnUid !== uid;
          const nextDay = shouldAdvance
            ? Math.min(7, matchedThread.daysCompleted + 1)
            : matchedThread.daysCompleted;

          await updateDoc(doc(db, 'threads', matchedThread.id), {
            daysCompleted: nextDay,
            lastTurnUid: uid,
            lastDayDate: todayKey,
            lastMessagePreview: trimmed.slice(0, 140),
            lastMessageFrom: profile.handle,
            lastActivityAt: serverTimestamp(),
          });

          await addDoc(collection(db, 'threads', matchedThread.id, 'messages'), {
            authorUid: uid,
            fromHandle: profile.handle,
            text: trimmed,
            dayNumber: nextDay,
            kind: 'letter',
            moodId: params.moodId,
            createdAt: serverTimestamp(),
          });
        }

        await addDoc(collection(db, 'users', uid, 'archive'), {
          ownerUid: uid,
          direction: 'sent',
          moodId: params.moodId,
          handle: profile.handle,
          targetHandle: params.targetHandle,
          text: trimmed,
          savedFavorite: false,
          createdAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'users', uid), {
          quota: Math.min(10, profile.quota + 1),
          updatedAt: serverTimestamp(),
        });

        showToast(
          params.targetHandle
            ? `${params.targetHandle} kişisine mektubun gönderildi (+1 açma hakkı).`
            : 'Mektubun gökyüzüne bırakıldı. +1 açma hakkı kazandın.'
        );
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'skyLetters');
      }
    },
    [firebaseUser, profile, threads, showToast]
  );

  // Advance day for starter threads (demo/testing) or simulate next day reply
  const advanceStarterThread = useCallback(
    async (thread: CorrespondentThread, delta: number) => {
      if (!firebaseUser) return;
      const nextDays = Math.min(7, thread.daysCompleted + delta);
      const bank = LETTER_REPLY_BANK[nextDays] || LETTER_REPLY_BANK[7];
      const replyText = bank[Math.floor(Math.random() * bank.length)];

      try {
        await updateDoc(doc(db, 'threads', thread.id), {
          daysCompleted: nextDays,
          lastTurnUid: thread.partnerUid,
          lastDayDate: getTodayKey(),
          lastMessagePreview: replyText.slice(0, 140),
          lastMessageFrom: thread.partnerHandle,
          lastActivityAt: serverTimestamp(),
        });

        await addDoc(collection(db, 'threads', thread.id, 'messages'), {
          authorUid: thread.partnerUid,
          fromHandle: thread.partnerHandle,
          text: replyText,
          dayNumber: nextDays,
          kind: 'letter',
          moodId: 'sincere',
          createdAt: serverTimestamp(),
        });

        if (nextDays >= 7) {
          showToast(`${thread.partnerHandle} ile 7 gün tamamlandı! Doğrudan sohbet açıldı.`);
        } else {
          showToast(`${thread.partnerHandle} ile ${nextDays}. güne ilerledin.`);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `threads/${thread.id}`);
      }
    },
    [firebaseUser, showToast]
  );

  const sendDirectChatMessage = useCallback(
    async (thread: CorrespondentThread, text: string): Promise<boolean> => {
      if (!firebaseUser || !profile) return false;
      const trimmed = text.trim();
      if (!trimmed || thread.daysCompleted < 7) return false;

      try {
        await addDoc(collection(db, 'threads', thread.id, 'messages'), {
          authorUid: firebaseUser.uid,
          fromHandle: profile.handle,
          text: trimmed,
          dayNumber: 7,
          kind: 'chat',
          moodId: 'sincere',
          createdAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'threads', thread.id), {
          lastTurnUid: firebaseUser.uid,
          lastDayDate: getTodayKey(),
          lastMessagePreview: trimmed.slice(0, 140),
          lastMessageFrom: profile.handle,
          lastActivityAt: serverTimestamp(),
        });

        if (thread.isStarterThread) {
          window.setTimeout(() => {
            const reply =
              DIRECT_CHAT_REPLIES[Math.floor(Math.random() * DIRECT_CHAT_REPLIES.length)];
            void addDoc(collection(db, 'threads', thread.id, 'messages'), {
              authorUid: thread.partnerUid,
              fromHandle: thread.partnerHandle,
              text: reply,
              dayNumber: 7,
              kind: 'chat',
              moodId: 'sincere',
              createdAt: serverTimestamp(),
            });
          }, 900);
        }
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `threads/${thread.id}/messages`);
      }
    },
    [firebaseUser, profile]
  );

  const toggleFavoriteArchive = useCallback(
    async (archiveId: string, currentVal: boolean) => {
      if (!firebaseUser) return;
      const path = `users/${firebaseUser.uid}/archive/${archiveId}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid, 'archive', archiveId), {
          savedFavorite: !currentVal,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [firebaseUser]
  );

  const reportAndBlock = useCallback(
    async (params: {
      targetHandle: string;
      targetLetterId: string;
      reason: ReportReason;
      details: string;
    }) => {
      if (!firebaseUser || !profile) return;
      try {
        await addDoc(collection(db, 'reports'), {
          reporterUid: firebaseUser.uid,
          targetHandle: params.targetHandle,
          targetLetterId: params.targetLetterId,
          reason: params.reason,
          details: params.details.slice(0, 240),
          createdAt: serverTimestamp(),
        });

        if (!profile.blockedHandles.includes(params.targetHandle) && profile.blockedHandles.length < 50) {
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            blockedHandles: [...profile.blockedHandles, params.targetHandle],
            updatedAt: serverTimestamp(),
          });
        }
        showToast(`${params.targetHandle} bildirildi ve gizlendi.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'reports');
      }
    },
    [firebaseUser, profile, showToast]
  );

  const blockHandleOnly = useCallback(
    async (targetHandle: string) => {
      if (!firebaseUser || !profile) return;
      if (profile.blockedHandles.includes(targetHandle)) return;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          blockedHandles: [...profile.blockedHandles.slice(0, 49), targetHandle],
          updatedAt: serverTimestamp(),
        });
        showToast(`${targetHandle} engellendi.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, profile, showToast]
  );

  const unblockHandle = useCallback(
    async (targetHandle: string) => {
      if (!firebaseUser || !profile) return;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          blockedHandles: profile.blockedHandles.filter((h) => h !== targetHandle),
          updatedAt: serverTimestamp(),
        });
        showToast(`${targetHandle} engeli kaldırıldı.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, profile, showToast]
  );

  const updateProfile = useCallback(
    async (updates: { motto: string; preferredMood: MoodId }) => {
      if (!firebaseUser || !profile) return;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          motto: updates.motto.slice(0, 120),
          preferredMood: updates.preferredMood,
          updatedAt: serverTimestamp(),
        });
        showToast('Profil bilgilerin güncellendi.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, profile, showToast]
  );

  // KVKK Madde 11: Veri Taşınabilirliği (JSON Dışa Aktar)
  const exportMyData = useCallback(() => {
    if (!profile) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      legalConsentVersion: profile.legalConsentVersion,
      profile,
      threads,
      archive,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gokyuzu_verilerim_${normalizeSlug(profile.handle)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Kişisel verilerin JSON olarak indirildi.');
  }, [profile, threads, archive, showToast]);

  // KVKK Madde 11: Hesap ve Kişisel Verileri Kalıcı Silme
  const deleteMyAccount = useCallback(async () => {
    if (!firebaseUser || !profile) return;
    const uid = firebaseUser.uid;
    try {
      const archiveSnap = await getDocs(query(collection(db, 'users', uid, 'archive'), limit(200)));
      const inboxSnap = await getDocs(query(collection(db, 'users', uid, 'inbox'), limit(200)));
      const batch = writeBatch(db);
      archiveSnap.docs.forEach((d) => batch.delete(d.ref));
      inboxSnap.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(doc(db, 'handles', normalizeSlug(profile.handle)));
      batch.delete(doc(db, 'users', uid));
      await batch.commit();

      try {
        await firebaseUser.delete();
      } catch {
        await signOut(auth);
      }
      showToast('Hesabın ve kişisel verilerin kalıcı olarak silindi.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
    }
  }, [firebaseUser, profile, showToast]);

  return {
    firebaseUser,
    authReady,
    profileChecked,
    needsOnboarding: Boolean(authReady && firebaseUser && profileChecked && !profile),
    profile,
    skyLetters,
    threads: visibleThreads,
    archive,
    activeThreadId,
    setActiveThreadId,
    activeThreadMessages,
    toastMessage,
    showToast,
    signInWithGoogle,
    signOutUser,
    completeOnboarding,
    seedStarterLetters,
    openSkyLetter,
    replyToLetter,
    composeLetter,
    advanceStarterThread,
    sendDirectChatMessage,
    toggleFavoriteArchive,
    reportAndBlock,
    blockHandleOnly,
    unblockHandle,
    updateProfile,
    exportMyData,
    deleteMyAccount,
  };
}
