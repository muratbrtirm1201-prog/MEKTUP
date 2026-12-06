export type MoodId = 'sincere' | 'curious' | 'joy' | 'night' | 'journey';

export interface MoodConfig {
  id: MoodId;
  label: string;
  paperBg: string;
  borderHex: string;
  accentHex: string;
  inkHex: string;
  description: string;
}

export interface SkyLetter {
  id: string;
  authorUid: string;
  authorHandle: string;
  targetUid: string | null;
  targetHandle: string | null;
  moodId: MoodId;
  text: string;
  status: 'floating' | 'opened';
  openedByUid?: string | null;
  isStarter: boolean;
  createdAt: number;
}

export interface LetterExchangeItem {
  id: string;
  authorUid: string;
  dayNumber: number;
  fromHandle: string;
  text: string;
  createdAt: number;
  moodId: MoodId;
  kind: 'letter' | 'chat';
}

export interface CorrespondentThread {
  id: string;
  participantUids: string[];
  partnerUid: string;
  partnerHandle: string;
  isStarterThread: boolean;
  daysCompleted: number;
  lastTurnUid: string;
  lastDayDate: string;
  lastMessagePreview: string;
  lastMessageFrom: string;
  lastActivityAt: number;
}

export interface ArchivedLetter {
  id: string;
  ownerUid: string;
  direction: 'sent' | 'received';
  moodId: MoodId;
  handle: string;
  targetHandle: string | null;
  text: string;
  savedFavorite: boolean;
  createdAt: number;
}

export interface UserProfile {
  uid: string;
  handle: string;
  motto: string;
  preferredMood: MoodId;
  quota: number;
  lastQuotaDate: string;
  blockedHandles: string[];
  starterSeeded: boolean;
  legalConsentVersion: string;
  legalConsentAccepted: boolean;
  ageConfirmed: boolean;
  createdAt: number;
}

export type ReportReason = 'spam' | 'harassment' | 'inappropriate' | 'personal_info';

export type AppTab = 'sky' | 'threads' | 'archive' | 'profile';
