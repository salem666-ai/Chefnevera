# ChefNevera Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched (`/app_users/{userKey}`, `/admins/{adminUid}`) is unconditionally denied (`allow read, write: if false`).
2. **Verified Identity Required**: All read/write operations require an authenticated Firebase Auth user with `request.auth.token.email_verified == true`.
3. **Strict Admin Control Over User Provisioning**: Only the bootstrapped owner (`salem666@gmail.com` with verified email) or a UID listed in `/admins/{uid}` can create, delete, list all records, or modify privileges (`role`, `planTier`, `status`, `displayName`, `notes`) in `/app_users/{userKey}`.
4. **PII Isolation**: Non-admin users can read (`get` or `list`) ONLY the single `/app_users` record matching their own verified lowercase email (`resource.data.email == request.auth.token.email.lower()`). They can never enumerate or inspect other users' emails or profiles.
5. **Immutable Identity & Audit Fields**: `email`, `createdByUid`, and `createdAt` in `/app_users/{userKey}` are immutable after creation. `uid`, `email`, `grantedByUid`, and `createdAt` in `/admins/{adminUid}` are immutable after creation.
6. **Self-Login Sync Scope**: An active authorized user may update ONLY `['uid', 'lastLoginAt', 'updatedAt']` on their own `/app_users/{userKey}` record, and only with `incoming().uid == request.auth.uid` and server timestamps (`request.time`). Suspended users cannot update their record.
7. **Temporal Integrity**: `createdAt`, `updatedAt`, and `lastLoginAt` must strictly equal `request.time`.
8. **Path & Payload Hardening**: Document IDs must match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), every string enforces explicit `.size()` bounds, and shadow/unknown keys are rejected via `hasOnly()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Create**: Admin creates `/app_users/u1` with an extra ghost field `isSuperAdmin: true`. -> Must be `PERMISSION_DENIED`.
2. **Self-Privilege Escalation (Role)**: Authorized user attempts to update `role: 'admin'` on their own `/app_users/{userKey}`. -> Must be `PERMISSION_DENIED`.
3. **Self-Plan Escalation**: Authorized user attempts to update `planTier: 'hogar'` on their own `/app_users/{userKey}`. -> Must be `PERMISSION_DENIED`.
4. **Email Spoofing (Unverified Admin Email)**: Attacker authenticates with `email: 'salem666@gmail.com'` and `email_verified: false`. -> Must be `PERMISSION_DENIED`.
5. **PII Cross-User Read (`get`)**: Authenticated user A requests `get` on user B's `/app_users/{userKey}`. -> Must be `PERMISSION_DENIED`.
6. **PII Blanket Collection Scrape (`list`)**: Non-admin authenticated user attempts an unfiltered `list` on `/app_users`. -> Must be `PERMISSION_DENIED`.
7. **Suspended User Self-Reactivation**: Suspended user attempts to update `status: 'active'` or even `lastLoginAt`. -> Must be `PERMISSION_DENIED`.
8. **Client-Spoofed Timestamp**: Admin or user submits a backdated client timestamp for `createdAt` or `updatedAt` instead of `request.time`. -> Must be `PERMISSION_DENIED`.
9. **Immutable Email Mutation**: Admin attempts to mutate `email` or `createdAt` during an update on `/app_users/{userKey}`. -> Must be `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Attacker attempts `create` with a 150-char or symbol-injected document ID (`../../admins/evil`). -> Must be `PERMISSION_DENIED`.
11. **Value Poisoning (Oversized String)**: Admin or attacker submits a 10KB `displayName` or `notes` string exceeding `maxLength`. -> Must be `PERMISSION_DENIED`.
12. **Unauthorized Admin Self-Promotion**: Regular user attempts `create` on `/admins/{theirUid}` to grant themselves admin rights. -> Must be `PERMISSION_DENIED`.
