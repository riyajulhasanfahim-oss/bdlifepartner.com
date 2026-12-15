# Borbodhu Matrimony Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Split Isolation**: `/profiles/{profileId}` NEVER stores real names, phone numbers, email addresses, or street addresses. All PII resides strictly in `/profiles/{profileId}/private/contact`.
2. **Master Gate on Private Contacts**: Reading `/profiles/{profileId}/private/contact` requires either profile ownership, admin status, or an existing `/contactUnlocks/{uid}_{profileId}` grant document.
3. **Paid Unlock Gate**: Creating a `/contactUnlocks/{uid}_{profileId}` document requires an active paid `membershipPlan != 'free'` and `contactCredits > 0` on `/users/{uid}`.
4. **No Self-Verification / Privilege Escalation**: Regular users cannot set `isVerified: true` or `isFeatured: true` on `/profiles/{profileId}`, and cannot inject `role` or `isAdmin` fields into `/users/{userId}`.
5. **Terminal State Locking on Interests**: Once `/interests/{interestId}` transitions from `pending` to `accepted` or `declined`, non-admins cannot mutate its status again.
6. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain immutable on update; `ownerId`/`userId`/`fromUserId` are immutable after create.
7. **Secure List Queries**: Every `allow list` validates `resource.data` directly (`status == 'active'` for public directory, `userId == request.auth.uid` or sender/receiver match for private collections).

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Return PERMISSION_DENIED)
1. **PII Scraping**: Unpaid signed-in user calls `get(/profiles/bb_101/private/contact)` without a `contactUnlocks` document.
2. **Self-Verification Shadow Field**: User creates `/profiles/my_prof` with `isVerified: true`.
3. **Ghost Field Injection**: User updates `/profiles/my_prof` injecting extra key `adminApproved: true`.
4. **Owner Spoofing**: User A creates `/profiles/fake` with `ownerId: "user_B"`.
5. **Free-User Contact Unlock Bypass**: Free user (`membershipPlan == 'free'`) tries to create `/contactUnlocks/{uid}_bb_101`.
6. **Oversized ID Poisoning**: User tries to create `/shortlists/` with a 200-char or invalid-char document ID (`bad$id!`).
7. **Timestamp Forgery**: User creates `/interests/int_1` with backdated `createdAt: Timestamp(2020, 0, 1)` instead of `serverTimestamp()`.
8. **Interest Terminal State Re-opening**: Receiver updates an already `declined` interest back to `accepted`.
9. **Interest Sender Self-Accept**: Sender tries to update their own sent interest to `status: 'accepted'`.
10. **Email Spoofing Admin Bypass**: Unverified email token (`email_verified: false`) matching admin email attempts to read `/users/other_user`.
11. **User Role Escalation**: User updates `/users/{uid}` adding `role: 'admin'` or setting `contactCredits: 99999`.
12. **Blanket List Scraping**: Signed-in user attempts to list `/users` or list `/interests` without filtering to own `fromUserId`/`toUserId`.
