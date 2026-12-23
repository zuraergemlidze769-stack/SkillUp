# SkillUp Firestore Security Specification

## 1. Data Invariants
- Every user profile document at `/users/{userId}` strictly belongs to `request.auth.uid == userId`.
- No user can read, list, create, update, or delete another user's profile or private PII record.
- Collection listing (`allow list`) is strictly denied on `/users` and `/users/{userId}/private`.
- `uid` and `createdAt` are immutable once created.
- `createdAt` and `updatedAt` must equal `request.time`.
- `totalScore` is bounded to `0..2100`, `completedCount` to `0..7`, `unlockedLevel` to `1..7`, `lastPlayedLevel` to `1..7`.
- `levelProgress` keys are strictly limited to `'1'..'7'`.
- `level1FoundClues` is strictly bounded to at most 4 valid clue IDs (`'books'`, `'student'`, `'window'`, `'notes'`).
- PII (`email`) is strictly isolated in `/users/{userId}/private/account`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/userA` with `auth == null`.
2. **Cross-User Read**: `GET /users/userA` with `auth.uid == 'userB'`.
3. **Collection Scrape**: `LIST /users` with `auth.uid == 'userA'`.
4. **Cross-User PII Read**: `GET /users/userA/private/account` with `auth.uid == 'userB'`.
5. **Identity Spoofing on Create**: `CREATE /users/userA` with `{ uid: 'userB', ... }` as `userA`.
6. **Shadow / Ghost Field Injection**: `CREATE /users/userA` with `{ ..., isAdmin: true }`.
7. **Score Overflow Attack**: `UPDATE /users/userA` with `{ totalScore: 999999 }`.
8. **Unlocked Level Poisoning**: `UPDATE /users/userA` with `{ unlockedLevel: 99 }`.
9. **Immutable UID Tampering**: `UPDATE /users/userA` with `{ uid: 'userB' }`.
10. **Client Timestamp Forgery**: `CREATE /users/userA` with `{ ..., createdAt: Timestamp(2020-01-01) }`.
11. **Unbounded Array / Invalid Clue Poisoning**: `UPDATE /users/userA` with `{ level1FoundClues: ['a','b','c','d','e'] }`.
12. **Invalid Path ID Poisoning**: `GET /users/invalid$id!with/symbols` (or `size > 128`).
