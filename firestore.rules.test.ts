/**
 * Phase 0 Security Verification Matrix for EMRS Shahpur Firestore Rules
 * Validates that all "Dirty Dozen" adversarial payloads violate invariants and yield PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  expectedResult: 'PERMISSION_DENIED';
  rationale: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated gallery creation',
    collection: 'gallery_photos',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Fails isAdmin() -> request.auth != null check.',
  },
  {
    id: 2,
    name: 'Unverified email spoofing admin email',
    collection: 'notices',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Fails request.auth.token.email_verified == true.',
  },
  {
    id: 3,
    name: 'Non-admin authenticated user mutating campus snapshot',
    collection: 'portal_settings',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Fails isAdmin() email/allowlist check.',
  },
  {
    id: 4,
    name: 'Shadow field injection on gallery photo',
    collection: 'gallery_photos',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Rejected by keys().hasOnly(...) in isValidGalleryPhoto().',
  },
  {
    id: 5,
    name: 'Path variable ID poisoning with slashes/oversize string',
    collection: 'notices',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Rejected by isValidId(noticeId) regex ^[a-zA-Z0-9_\\-]+$.',
  },
  {
    id: 6,
    name: 'Backdated createdAt timestamp forgery on create',
    collection: 'custom_faculty',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Rejected by incoming().createdAt == request.time.',
  },
  {
    id: 7,
    name: 'Modifying immutable createdAt field on update',
    collection: 'notices',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Rejected by incoming().createdAt == existing().createdAt and affectedKeys().hasOnly(...).',
  },
  {
    id: 8,
    name: 'Spoofing updatedBy UID field',
    collection: 'faculty_photos',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Rejected by data.updatedBy == request.auth.uid.',
  },
  {
    id: 9,
    name: 'Oversized string payload exceeding 900KB boundary',
    collection: 'faculty_photos',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Rejected by data.photoUrl.size() <= 900000.',
  },
  {
    id: 10,
    name: 'Array length overflow in notice fullBodyEn',
    collection: 'notices',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Rejected by data.fullBodyEn.size() <= 50.',
  },
  {
    id: 11,
    name: 'Setting isPublic to false on public school resource',
    collection: 'notices',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Rejected by data.isPublic == true invariant.',
  },
  {
    id: 12,
    name: 'Non-admin self-promotion in /admins collection',
    collection: 'admins',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Only existing isAdmin() can create /admins/{adminUid}.',
  },
];
