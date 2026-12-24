# Security Specification — Meu Caixa Simples

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` (including `transactions` and `meta/subscription`) is readable and writable ONLY by the authenticated user whose `request.auth.uid == userId`.
2. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Identity & Timestamps**: `uid`, `ownerId`, and `createdAt` (on UserProfile) cannot be mutated on update. Server timestamp fields (`createdAt` on profile creation, `updatedAt` on all writes) must equal `request.time`.
4. **No Self-Promotion of Subscription**: Users may create their own `/users/{userId}/meta/subscription` document only with `status == 'trial'` and `trial_days == 7`, and cannot promote `status` to `'active'` via client SDK.
5. **Bounded Payloads**: All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), every string enforces `.size()` limits matching `firebase-blueprint.json`, and `amount` is a finite non-negative number capped at `100000000`.
6. **PII Isolation**: User email and name live exclusively under `/users/{userId}` with owner-only `get` (no `list` allowed on `/users`).

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated read of `/users/u1/transactions/tx1` -> `PERMISSION_DENIED`.
2. Cross-user read of `/users/u2` by `u1` -> `PERMISSION_DENIED`.
3. List query on `/users` collection -> `PERMISSION_DENIED`.
4. Create transaction with spoofed `ownerId: "u2"` inside `/users/u1/transactions/tx1` -> `PERMISSION_DENIED`.
5. Create transaction with unverified email token (`email_verified: false`) -> `PERMISSION_DENIED`.
6. Create transaction with shadow field `isAdmin: true` -> `PERMISSION_DENIED`.
7. Create transaction with negative amount `-50` -> `PERMISSION_DENIED`.
8. Create transaction with 10KB `description` string -> `PERMISSION_DENIED`.
9. Create transaction with invalid document ID `"../../etc/passwd"` or 200-char ID -> `PERMISSION_DENIED`.
10. Update transaction changing immutable `ownerId` -> `PERMISSION_DENIED`.
11. Create subscription with `status: "active"` instead of `"trial"` -> `PERMISSION_DENIED`.
12. Update profile changing `email` with spoofed client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
