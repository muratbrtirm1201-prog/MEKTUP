# Security Specification — Gökyüzü Mektupları

## 1. Data Invariants
1. `users/{userId}` can only be read, created, updated, or deleted by the authenticated verified owner (`request.auth.uid == userId`), with `legalConsentAccepted == true` and `ageConfirmed == true` enforced on creation.
2. `handles/{handleKey}` ensures handle uniqueness; only the owner (`uid == request.auth.uid`) can claim or release their handle, and `list` is forbidden to prevent handle scraping.
3. `skyLetters/{letterId}` enforces `authorUid == request.auth.uid` on creation, strictly bounds `text` (6–280 chars), enforces `createdAt == request.time`, and restricts `update` strictly to marking a `floating` letter as `opened` by the opener.
4. `threads/{threadId}` allows access strictly to `request.auth.uid in participantUids`, guarantees `daysCompleted` only progresses monotonically (`1..7`), and forbids altering `participantUids`, `uidA`, `uidB`, or `createdAt`.
5. `threads/{threadId}/messages/{messageId}` enforces the Master Gate (`get()` on parent thread verifying membership) and blocks `kind == 'chat'` messages unless parent `daysCompleted >= 7`.
6. `users/{userId}/archive/{archiveId}` is strictly owner-only.
7. `reports/{reportId}` is write-only (`create`) for verified authenticated users with `reporterUid == request.auth.uid`; reads, updates, and deletes are denied to protect reporter privacy.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on User Create**: Creating `/users/victim_uid` while signed in as `attacker_uid` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Profile**: Creating `/users/attacker_uid` with extra ghost field `isAdmin: true` -> `PERMISSION_DENIED`.
3. **Consent Bypass**: Creating `/users/attacker_uid` with `legalConsentAccepted: false` or `ageConfirmed: false` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: Attempting any write with `email_verified: false` -> `PERMISSION_DENIED`.
5. **Handle Hijacking**: Creating `/handles/gece_kusu` when doc already exists or with `uid != request.auth.uid` -> `PERMISSION_DENIED`.
6. **Handle Scraping**: Running `list` query on `/handles` or `/users` -> `PERMISSION_DENIED`.
7. **Letter Author Spoofing**: Creating `/skyLetters/l1` with `authorUid: "someone_else"` -> `PERMISSION_DENIED`.
8. **Payload Poisoning / Denial of Wallet**: Creating `/skyLetters/l1` with `text` > 280 chars or invalid ID (`bad/id` or 500-char ID) -> `PERMISSION_DENIED`.
9. **Timestamp Forgery**: Creating `/skyLetters/l1` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
10. **Unauthorized Thread Snooping**: Reading or listing `/threads/{threadId}` when `request.auth.uid` is not in `participantUids` -> `PERMISSION_DENIED`.
11. **Day-7 Chat Bypass**: Creating a `kind: "chat"` message in `/threads/{threadId}/messages/{msgId}` when parent `daysCompleted < 7` -> `PERMISSION_DENIED`.
12. **Report Snooping / Tampering**: Reading, updating, or deleting `/reports/{reportId}` -> `PERMISSION_DENIED`.
