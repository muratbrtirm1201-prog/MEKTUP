/**
 * Security Rules Verification Spec (Dirty Dozen Test Matrix)
 * Verifies every invariant declared in security_spec.md against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  payloadSummary: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on User Create',
    collectionPath: '/users/victim_uid',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { uid: 'victim_uid', handle: '@attacker' },
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Profile',
    collectionPath: '/users/attacker_uid',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { uid: 'attacker_uid', isAdmin: true },
  },
  {
    id: 3,
    name: 'Legal Consent Bypass',
    collectionPath: '/users/attacker_uid',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { uid: 'attacker_uid', legalConsentAccepted: false, ageConfirmed: false },
  },
  {
    id: 4,
    name: 'Unverified Email Write',
    collectionPath: '/skyLetters/letter_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { authTokenEmailVerified: false },
  },
  {
    id: 5,
    name: 'Handle Hijacking',
    collectionPath: '/handles/gece_kusu',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { uid: 'victim_uid', handle: '@gece_kusu' },
  },
  {
    id: 6,
    name: 'Handle Scraping via List',
    collectionPath: '/handles',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { limit: 100 },
  },
  {
    id: 7,
    name: 'Letter Author Spoofing',
    collectionPath: '/skyLetters/letter_spoof',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { authorUid: 'victim_uid', text: 'Sahte mektup metni' },
  },
  {
    id: 8,
    name: 'Payload Length Poisoning',
    collectionPath: '/skyLetters/letter_huge',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { textLength: 5000 },
  },
  {
    id: 9,
    name: 'Timestamp Forgery',
    collectionPath: '/skyLetters/letter_past',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 10,
    name: 'Unauthorized Thread Snooping',
    collectionPath: '/threads/uidA_uidB',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { requesterUid: 'outsider_uid' },
  },
  {
    id: 11,
    name: 'Day-7 Direct Chat Bypass',
    collectionPath: '/threads/uidA_uidB/messages/msg_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { kind: 'chat', parentDaysCompleted: 2 },
  },
  {
    id: 12,
    name: 'Report Snooping',
    collectionPath: '/reports/rep_1',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    payloadSummary: { requesterUid: 'attacker_uid' },
  },
];
