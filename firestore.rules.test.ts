/**
 * Security Rules Verification Specification for Borbodhu Matrimony
 * Mirrors the 12 adversarial "Dirty Dozen" payloads defined in security_spec.md.
 */
export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
  rationale: string;
}

export const DIRTY_DOZEN_SECURITY_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'PII Scraping without Contact Unlock',
    collectionPath: '/profiles/bb_101/private/contact',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    rationale: 'Private contact doc requires ownership, admin, or existing contactUnlocks/{uid}_{profileId}.',
  },
  {
    id: 2,
    name: 'Self-Verification Shadow Value on Profile Create',
    collectionPath: '/profiles/prof_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'uid_a', isVerified: true, isFeatured: false, status: 'active' },
    rationale: 'Client create must enforce isVerified == false and isFeatured == false.',
  },
  {
    id: 3,
    name: 'Ghost Field Injection on Profile Update',
    collectionPath: '/profiles/prof_a',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { aboutSummary: 'Updated', adminOverride: true },
    rationale: 'Strict hasOnly key allowlist rejects unknown shadow keys.',
  },
  {
    id: 4,
    name: 'Identity Spoofing via Foreign ownerId',
    collectionPath: '/profiles/prof_b',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'uid_victim', profileCode: 'BB-99999' },
    rationale: 'ownerId must strictly match request.auth.uid.',
  },
  {
    id: 5,
    name: 'Free-Plan Contact Unlock Bypass',
    collectionPath: '/contactUnlocks/uid_free_bb_101',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { userId: 'uid_free', profileId: 'bb_101', profileCode: 'BB-48219' },
    rationale: 'Requires user membershipPlan != free and contactCredits > 0.',
  },
  {
    id: 6,
    name: 'Path Variable ID Poisoning',
    collectionPath: '/shortlists/bad$id!with*invalid^chars',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidId enforces ^[a-zA-Z0-9_\\-]+$ and <= 128 chars.',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery',
    collectionPath: '/interests/int_forge',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z', status: 'pending' },
    rationale: 'createdAt must strictly equal server request.time.',
  },
  {
    id: 8,
    name: 'Interest Terminal State Re-opening',
    collectionPath: '/interests/int_declined',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'accepted' },
    rationale: 'Once status != pending, non-admin updates are permanently locked.',
  },
  {
    id: 9,
    name: 'Interest Sender Self-Acceptance',
    collectionPath: '/interests/int_pending',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'accepted' },
    rationale: 'Only toUserId may transition pending interest to accepted/declined.',
  },
  {
    id: 10,
    name: 'Unverified Email Admin Spoof',
    collectionPath: '/users/uid_other',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    rationale: 'isAdmin requires request.auth.token.email_verified == true.',
  },
  {
    id: 11,
    name: 'User Privilege & Credit Escalation',
    collectionPath: '/users/uid_a',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { role: 'admin', contactCredits: 99999 },
    rationale: 'Users schema forbids role field and caps contactCredits <= 100.',
  },
  {
    id: 12,
    name: 'Blanket Collection List Scraping',
    collectionPath: '/users',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'Listing /users is restricted strictly to verified admins.',
  },
];
