# Firestore Security Architecture Specification (EMRS Shahpur Portal)

## 1. Data Invariants
1. **Public Read-Only School Showcase (`isPublic == true`)**: All school portal showcase documents (`portal_settings`, `gallery_photos`, `faculty_photos`, `custom_faculty`, `notices`, `notice_file_chunks`) MUST have `isPublic == true` so parents, students, and visitors can browse notices, gallery photos, and faculty profiles without logging in.
2. **Strict Admin-Only Mutations**: Only verified Google-authenticated administrators (`request.auth.token.email_verified == true` AND either a bootstrapped portal owner email (`superhumanai02@gmail.com` or `emrslab2024@gmail.com`) or an explicitly registered `/admins/{uid}` document) may `create`, `update`, or `delete` any school record.
3. **Zero PII Exposure**: Private user PII (`users` profiles, phone numbers, Aadhaar, personal email lists) is never stored in public collections. The `/admins` collection is readable only by the authenticated owner/admins.
4. **Immutable Ownership & Temporal Integrity**: Every mutation MUST bind `updatedBy == request.auth.uid`, enforce `createdAt == request.time` on creation, preserve `createdAt == existing().createdAt` on update, and enforce `updatedAt == request.time`.
5. **Strict Key & Volumetric Boundaries**: Every entity helper verifies `keys().hasAll(...)` and `keys().hasOnly(...)` to block ghost/shadow fields, constrains every string with explicit `.size()`, bounds arrays (`fullBodyEn.size() <= 50`), and enforces `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars) on all document IDs.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Gallery Upload**: Anonymous user attempts `create` on `/gallery_photos/photo_1` without `request.auth`. -> `PERMISSION_DENIED`
2. **Unverified Email Admin Spoof**: Signed-in user with `email_verified: false` and spoofed `email: "superhumanai02@gmail.com"` attempts `create` on `/notices/not_1`. -> `PERMISSION_DENIED`
3. **Non-Admin Verified User Write**: Verified user (`random@example.com`, not in `/admins`) attempts `update` on `/portal_settings/campus_snapshot`. -> `PERMISSION_DENIED`
4. **Shadow/Ghost Field Injection**: Admin attempts `create` on `/gallery_photos/p1` with extra undocumented field `{ isVerifiedAdmin: true }`. -> `PERMISSION_DENIED`
5. **ID Poisoning Attack**: Admin attempts `create` on `/notices/../../etc/passwd` or a 500-character ID. -> `PERMISSION_DENIED`
6. **Client Timestamp Forgery (Create)**: Admin sets `createdAt` to a backdated timestamp instead of `request.time`. -> `PERMISSION_DENIED`
7. **Immutable `createdAt` Mutation (Update)**: Admin attempts to modify `createdAt` during an `update` on `/notices/not_1`. -> `PERMISSION_DENIED`
8. **Author UID Spoofing**: Admin submits `updatedBy: "someone-else-uid"` != `request.auth.uid`. -> `PERMISSION_DENIED`
9. **Denial-of-Wallet Oversized String**: Admin attempts `create` on `/faculty_photos/fac_1` with a 1,500,000-byte string exceeding `900000` limit. -> `PERMISSION_DENIED`
10. **Array Bounds Overflow**: Admin submits `fullBodyEn` with >50 paragraphs on `/notices/not_1`. -> `PERMISSION_DENIED`
11. **Non-Public Record Injection**: Admin tries to create a `/notices/hidden` document with `isPublic: false` to bypass list visibility checks. -> `PERMISSION_DENIED`
12. **Self-Promotion to Admin**: Non-admin user attempts `create` on `/admins/<their-uid>` with `{ role: "admin" }`. -> `PERMISSION_DENIED`
