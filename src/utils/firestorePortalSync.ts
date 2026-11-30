import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  type DocumentReference,
  type DocumentData,
} from 'firebase/firestore';
import {
  doc as liteDoc,
  setDoc as liteSetDoc,
  updateDoc as liteUpdateDoc,
  deleteDoc as liteDeleteDoc,
  serverTimestamp,
} from 'firebase/firestore/lite';
import {
  db,
  liteDb,
  auth,
  ensureAdminAuth,
  ensureAdminAuthDetailed,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { NoticeItem } from '../data/schoolData';
import type {
  StoredGalleryPhoto,
  CampusSnapshotData,
  CustomFacultyMember,
  GallerySectionMeta,
} from './photoStorage';

const MAX_INLINE_DATA_CHARS = 180_000;
const MAX_FACULTY_DATA_CHARS = 90_000;
const CHUNK_SIZE_CHARS = 500_000;

export const FIRESTORE_QUOTA_CONSOLE_URL =
  'https://console.firebase.google.com/project/agile-diorama-gpd8p/firestore/databases/ai-studio-emrsshahpureklav-9bba1c58-27fd-4759-be3b-7856634c1f50/data?openUpgradeDialog=true';

const QUOTA_COOLDOWN_KEY = 'emrs_firestore_quota_until';
const DEFAULT_QUOTA_COOLDOWN_MS = 6 * 60 * 60 * 1000;
const FIRESTORE_WRITE_TIMEOUT_MS = 6000;

let sessionQuotaExhausted = false;

function getQuotaResetUntilTimestamp(): number {
  try {
    const laDateStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const [y, m, d] = laDateStr.split('-').map(Number);
    // Daily Firestore free quota resets at midnight Pacific Time (+5 min buffer)
    const nextPtMidnightUtc = Date.UTC(y, m - 1, d + 1, 8, 5, 0);
    const diff = nextPtMidnightUtc - Date.now();
    if (diff > 30 * 60 * 1000 && diff <= 25 * 60 * 60 * 1000) {
      return Date.now() + diff;
    }
  } catch {
    // ignore Intl fallback
  }
  return Date.now() + DEFAULT_QUOTA_COOLDOWN_MS;
}

function readQuotaCooldownActive(): boolean {
  if (sessionQuotaExhausted) return true;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(QUOTA_COOLDOWN_KEY);
      if (raw) {
        const until = Number(raw);
        if (Number.isFinite(until) && Date.now() < until) {
          sessionQuotaExhausted = true;
          return true;
        }
        localStorage.removeItem(QUOTA_COOLDOWN_KEY);
      }
    }
  } catch {
    // ignore storage access issues
  }
  return false;
}

export function isFirestoreQuotaExhausted(): boolean {
  return readQuotaCooldownActive();
}

export function resetFirestoreQuotaFlag(): void {
  sessionQuotaExhausted = false;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(QUOTA_COOLDOWN_KEY);
    }
  } catch {
    // ignore
  }
}

export function isQuotaExceededError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  const code = (err as { code?: string } | null)?.code || '';
  return (
    code === 'resource-exhausted' ||
    code === 'quota-backoff-timeout' ||
    msg.includes('resource-exhausted') ||
    msg.toLowerCase().includes('quota exceeded') ||
    msg.toLowerCase().includes('quota limit exceeded')
  );
}

function notifyQuotaExhausted(): false {
  sessionQuotaExhausted = true;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(QUOTA_COOLDOWN_KEY, String(getQuotaResetUntilTimestamp()));
    }
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_cloud_sync_status', {
        detail: {
          synced: false,
          errorCode: 'quota_exceeded',
          upgradeUrl: FIRESTORE_QUOTA_CONSOLE_URL,
        },
      })
    );
  }
  return false;
}

function handleFirestoreWriteFailure(
  err: unknown,
  operationType: OperationType,
  path: string | null
): false {
  if (isQuotaExceededError(err)) {
    return notifyQuotaExhausted();
  }
  handleFirestoreError(err, operationType, path);
}

async function writeWithFastTimeout<T>(op: () => Promise<T>): Promise<T> {
  if (readQuotaCooldownActive()) {
    const err = new Error('Quota limit exceeded (cooldown active)') as Error & { code?: string };
    err.code = 'resource-exhausted';
    throw err;
  }
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    return await Promise.race([
      op(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          notifyQuotaExhausted();
          const err = new Error(
            'Firestore write timed out (quota limit exceeded or backend delay)'
          ) as Error & { code?: string };
          err.code = 'quota-backoff-timeout';
          reject(err);
        }, FIRESTORE_WRITE_TIMEOUT_MS);
      }),
    ]);
  } catch (err) {
    if (isQuotaExceededError(err)) {
      notifyQuotaExhausted();
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fsSetDoc<T extends DocumentData>(
  ref: DocumentReference<T>,
  data: Record<string, unknown>
): Promise<void> {
  return writeWithFastTimeout(() => liteSetDoc(liteDoc(liteDb, ref.path), data));
}

async function fsUpdateDoc<T extends DocumentData>(
  ref: DocumentReference<T>,
  data: Record<string, unknown>
): Promise<void> {
  return writeWithFastTimeout(() => liteUpdateDoc(liteDoc(liteDb, ref.path), data));
}

async function fsDeleteDoc<T extends DocumentData>(
  ref: DocumentReference<T>
): Promise<void> {
  return writeWithFastTimeout(() => liteDeleteDoc(liteDoc(liteDb, ref.path)));
}

async function runWriteTasksSafely(writeTasks: Array<() => Promise<unknown>>): Promise<void> {
  if (writeTasks.length === 0) return;
  if (isFirestoreQuotaExhausted()) return;

  // Probe the first write individually so a quota limit aborts cleanly on 1 request
  await writeTasks[0]();
  const BATCH_SIZE = 5;
  for (let idx = 1; idx < writeTasks.length; idx += BATCH_SIZE) {
    if (isFirestoreQuotaExhausted()) return;
    const batch = writeTasks.slice(idx, idx + BATCH_SIZE);
    await Promise.all(batch.map((task) => task()));
  }
}

export function sanitizeDocId(rawId: string): string {
  const cleaned = String(rawId || 'item')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);
  return cleaned || `item_${Date.now()}`;
}

/**
 * Compresses any data:image/... URL via Canvas so it fits safely inside a 1MB Firestore document.
 */
export async function compressDataUrlForFirestore(
  dataUrl: string,
  maxChars = MAX_INLINE_DATA_CHARS
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }
  if (dataUrl.length <= maxChars) {
    return dataUrl;
  }
  // Keep small SVG logos as-is if already under limit; otherwise rasterize to PNG/JPEG
  if (typeof document === 'undefined') {
    return dataUrl.slice(0, maxChars);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let maxW = 1400;
        let maxH = 1050;
        let quality = 0.82;

        const attemptEncode = (wLimit: number, hLimit: number, q: number): string => {
          let w = img.width || 1200;
          let h = img.height || 900;
          if (w > wLimit || h > hLimit) {
            if (w / h > wLimit / hLimit) {
              h = Math.round((h * wLimit) / w);
              w = wLimit;
            } else {
              w = Math.round((w * hLimit) / h);
              h = hLimit;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, w);
          canvas.height = Math.max(1, h);
          const ctx = canvas.getContext('2d');
          if (!ctx) return dataUrl;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/jpeg', q);
        };

        let result = attemptEncode(maxW, maxH, quality);
        while (result.length > maxChars && quality > 0.35) {
          quality -= 0.12;
          maxW = Math.round(maxW * 0.85);
          maxH = Math.round(maxH * 0.85);
          result = attemptEncode(maxW, maxH, quality);
        }
        resolve(result);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Fetches an ephemeral `/uploads/...` URL if it is still live on the current server
 * and converts it into a permanent base64 data URL so Firestore keeps the actual bytes.
 * Returns null if the `/uploads/` file already vanished (404 / HTML fallback).
 */
export async function resolveUploadUrlToDataUrl(
  url: string,
  compressAsImage = true
): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:')) {
    return compressAsImage && url.startsWith('data:image/')
      ? compressDataUrlForFirestore(url)
      : url;
  }
  if (!url.startsWith('/uploads/')) {
    return url;
  }

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html') || ct.includes('application/json')) {
      return null;
    }
    const blob = await res.blob();
    if (!blob || blob.size === 0) return null;

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    if (!dataUrl) return null;
    if (compressAsImage && dataUrl.startsWith('data:image/')) {
      return compressDataUrlForFirestore(dataUrl);
    }
    return dataUrl;
  } catch {
    return null;
  }
}

async function markSeedFlag(flag: 'noticesSeeded' | 'gallerySeeded', uid: string): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const ref = doc(db, 'portal_settings', 'seed_flags');
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existingData = snap.data();
      if (existingData?.[flag] === true) {
        return true; // Already marked; skip redundant write
      }
      await fsUpdateDoc(ref, {
        [flag]: true,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await fsSetDoc(ref, {
        id: 'seed_flags',
        type: 'seed_flags',
        isPublic: true,
        noticesSeeded: flag === 'noticesSeeded',
        gallerySeeded: flag === 'gallerySeeded',
        updatedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.WRITE, 'portal_settings/seed_flags');
  }
}

export async function getSeedFlags(): Promise<{ noticesSeeded: boolean; gallerySeeded: boolean }> {
  try {
    const snap = await getDoc(doc(db, 'portal_settings', 'seed_flags'));
    if (snap.exists()) {
      const data = snap.data();
      return {
        noticesSeeded: Boolean(data?.noticesSeeded),
        gallerySeeded: Boolean(data?.gallerySeeded),
      };
    }
  } catch {
    // ignore if uninitialized or offline
  }
  return { noticesSeeded: false, gallerySeeded: false };
}

// ---------------------------------------------------------------------------
// 1. CAMPUS SNAPSHOT FIRESTORE SYNC
// ---------------------------------------------------------------------------

export async function fetchCampusSnapshotFromFirestore(): Promise<CampusSnapshotData | null> {
  const path = 'portal_settings/campus_snapshot';
  try {
    const snap = await getDoc(doc(db, 'portal_settings', 'campus_snapshot'));
    if (!snap.exists()) return null;
    const d = snap.data();
    if (!d?.imageUrl && !d?.titleEn) return null;
    return {
      imageUrl: d.imageUrl || '/campus_snapshot.jpg',
      badgeTextEn: d.badgeTextEn || '',
      badgeTextHi: d.badgeTextHi || '',
      titleEn: d.titleEn || '',
      titleHi: d.titleHi || '',
      subtitleEn: d.subtitleEn || '',
      subtitleHi: d.subtitleHi || '',
      fundingBadgeEn: d.fundingBadgeEn || '',
      fundingBadgeHi: d.fundingBadgeHi || '',
      updatedAt: Date.now(),
    };
  } catch (err) {
    console.warn('Firestore campus snapshot read warning:', path, err);
    return null;
  }
}

export async function saveCampusSnapshotToFirestore(
  data: CampusSnapshotData
): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = await ensureAdminAuth();
  if (!user) return false;

  let permanentImageUrl = data.imageUrl;
  if (permanentImageUrl.startsWith('/uploads/')) {
    const resolved = await resolveUploadUrlToDataUrl(permanentImageUrl, true);
    if (resolved) permanentImageUrl = resolved;
  } else if (permanentImageUrl.startsWith('data:image/')) {
    permanentImageUrl = await compressDataUrlForFirestore(permanentImageUrl);
  }

  const ref = doc(db, 'portal_settings', 'campus_snapshot');
  const fields = {
    imageUrl: permanentImageUrl.slice(0, 900000),
    badgeTextEn: String(data.badgeTextEn || '').slice(0, 300),
    badgeTextHi: String(data.badgeTextHi || '').slice(0, 300),
    titleEn: String(data.titleEn || '').slice(0, 500),
    titleHi: String(data.titleHi || '').slice(0, 500),
    subtitleEn: String(data.subtitleEn || '').slice(0, 500),
    subtitleHi: String(data.subtitleHi || '').slice(0, 500),
    fundingBadgeEn: String(data.fundingBadgeEn || '').slice(0, 200),
    fundingBadgeHi: String(data.fundingBadgeHi || '').slice(0, 200),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existingData = snap.data() || {};
      const unchanged = Object.entries(fields).every(([k, v]) => existingData[k] === v);
      if (unchanged) return true;
      await fsUpdateDoc(ref, {
        ...fields,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await fsSetDoc(ref, {
        id: 'campus_snapshot',
        type: 'campus_snapshot',
        isPublic: true,
        ...fields,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.WRITE, 'portal_settings/campus_snapshot');
  }
}

// ---------------------------------------------------------------------------
// 2. CUSTOM LOGO FIRESTORE SYNC
// ---------------------------------------------------------------------------

export async function fetchCustomLogoFromFirestore(): Promise<string | null> {
  try {
    const snap = await getDoc(doc(db, 'portal_settings', 'custom_logo'));
    if (!snap.exists()) return null;
    const url = snap.data()?.imageUrl;
    return typeof url === 'string' && url.length > 0 ? url : null;
  } catch {
    return null;
  }
}

export async function saveCustomLogoToFirestore(logoUrl: string): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = await ensureAdminAuth();
  if (!user) return false;

  let permanentUrl = logoUrl;
  if (permanentUrl.startsWith('/uploads/')) {
    const resolved = await resolveUploadUrlToDataUrl(permanentUrl, true);
    if (resolved) permanentUrl = resolved;
  } else if (permanentUrl.startsWith('data:image/')) {
    permanentUrl = await compressDataUrlForFirestore(permanentUrl);
  }

  const finalLogoUrl = permanentUrl.slice(0, 900000);
  const ref = doc(db, 'portal_settings', 'custom_logo');
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      if (snap.data()?.imageUrl === finalLogoUrl) return true;
      await fsUpdateDoc(ref, {
        imageUrl: finalLogoUrl,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await fsSetDoc(ref, {
        id: 'custom_logo',
        type: 'custom_logo',
        isPublic: true,
        imageUrl: finalLogoUrl,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.WRITE, 'portal_settings/custom_logo');
  }
}

export async function deleteCustomLogoFromFirestore(): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = await ensureAdminAuth();
  if (!user) return false;
  try {
    await fsDeleteDoc(doc(db, 'portal_settings', 'custom_logo'));
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.DELETE, 'portal_settings/custom_logo');
  }
}

// ---------------------------------------------------------------------------
// 3. GALLERY SECTION META FIRESTORE SYNC
// ---------------------------------------------------------------------------

export async function fetchGalleryMetaFromFirestore(): Promise<GallerySectionMeta | null> {
  try {
    const snap = await getDoc(doc(db, 'portal_settings', 'gallery_meta'));
    if (!snap.exists()) return null;
    const d = snap.data();
    if (!d?.titleEn) return null;
    return {
      badgeEn: d.badgeTextEn || d.badgeEn || '',
      badgeHi: d.badgeTextHi || d.badgeHi || '',
      titleEn: d.titleEn || '',
      titleHi: d.titleHi || '',
      descEn: d.descEn || '',
      descHi: d.descHi || '',
    };
  } catch {
    return null;
  }
}

export async function saveGalleryMetaToFirestore(meta: GallerySectionMeta): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = await ensureAdminAuth();
  if (!user) return false;

  const ref = doc(db, 'portal_settings', 'gallery_meta');
  const fields = {
    badgeTextEn: String(meta.badgeEn || '').slice(0, 300),
    badgeTextHi: String(meta.badgeHi || '').slice(0, 300),
    titleEn: String(meta.titleEn || '').slice(0, 500),
    titleHi: String(meta.titleHi || '').slice(0, 500),
    descEn: String(meta.descEn || '').slice(0, 2000),
    descHi: String(meta.descHi || '').slice(0, 2000),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existingData = snap.data() || {};
      const unchanged = Object.entries(fields).every(([k, v]) => existingData[k] === v);
      if (unchanged) return true;
      await fsUpdateDoc(ref, {
        ...fields,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await fsSetDoc(ref, {
        id: 'gallery_meta',
        type: 'gallery_meta',
        isPublic: true,
        ...fields,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.WRITE, 'portal_settings/gallery_meta');
  }
}

// ---------------------------------------------------------------------------
// 4. GALLERY PHOTOS FIRESTORE SYNC
// ---------------------------------------------------------------------------

export async function fetchGalleryPhotosFromFirestore(): Promise<{
  photos: StoredGalleryPhoto[];
  seeded: boolean;
}> {
  try {
    const [flags, snap] = await Promise.all([
      getSeedFlags(),
      getDocs(query(collection(db, 'gallery_photos'), where('isPublic', '==', true))),
    ]);

    const photos: StoredGalleryPhoto[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (d && d.url) {
        photos.push({
          id: d.id || docSnap.id,
          url: d.url,
          titleEn: d.titleEn || '',
          titleHi: d.titleHi || '',
          category: d.category || 'Campus & Infrastructure',
          categoryEn: d.categoryEn,
          categoryHi: d.categoryHi,
          captionEn: d.captionEn || '',
          captionHi: d.captionHi || '',
          date: d.date || 'Session 2026–27',
          location: d.location || 'EMRS Shahpur Campus',
          featured: Boolean(d.featured),
          isCover: Boolean(d.isCover),
          isCustom: Boolean(d.isCustom),
          updatedAt: typeof d.sortOrder === 'number' ? d.sortOrder : Date.now(),
          ...(d.mediaType === 'video' || d.mediaType === 'image' ? { mediaType: d.mediaType } : {}),
          ...(typeof d.thumbnailUrl === 'string' && d.thumbnailUrl ? { thumbnailUrl: d.thumbnailUrl } : {}),
          ...(typeof d.duration === 'string' && d.duration ? { duration: d.duration } : {}),
        });
      }
    });

    return { photos, seeded: flags.gallerySeeded };
  } catch (err) {
    console.warn('Firestore gallery fetch warning:', err);
    return { photos: [], seeded: false };
  }
}

export async function syncGalleryPhotosToFirestore(
  photos: StoredGalleryPhoto[],
  forceAuth = false
): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = forceAuth ? await ensureAdminAuth() : auth.currentUser;
  if (!user) return false;

  try {
    const existingSnap = await getDocs(
      query(collection(db, 'gallery_photos'), where('isPublic', '==', true))
    );
    const existingMap = new Map(existingSnap.docs.map((d) => [d.id, d.data()]));
    const desiredIds = new Set(photos.map((p) => sanitizeDocId(p.id)));

    const writeTasks: Array<() => Promise<unknown>> = [];

    // Delete removed photos
    for (const d of existingSnap.docs) {
      if (!desiredIds.has(d.id)) {
        writeTasks.push(() => fsDeleteDoc(doc(db, 'gallery_photos', d.id)));
      }
    }

    // Order custom / recently updated items first so priority items write immediately
    const orderedPhotos = [...photos].sort((a, b) => {
      const aPri = a.isCustom ? 1 : 0;
      const bPri = b.isCustom ? 1 : 0;
      if (aPri !== bPri) return bPri - aPri;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    // Upsert ONLY changed or newly created items
    for (let i = 0; i < orderedPhotos.length; i++) {
      const p = orderedPhotos[i];
      const safeId = sanitizeDocId(p.id);
      const existingData = existingMap.get(safeId);
      let finalUrl = p.url;

      const isVideoItem =
        p.mediaType === 'video' ||
        /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(finalUrl) ||
        /(?:youtube\.com|youtu\.be|vimeo\.com)/i.test(finalUrl);

      if (!isVideoItem) {
        if (finalUrl.startsWith('/uploads/')) {
          if (existingData?.url && String(existingData.url).startsWith('data:image/')) {
            finalUrl = existingData.url;
          } else {
            const resolved = await resolveUploadUrlToDataUrl(finalUrl, true);
            if (resolved) finalUrl = resolved;
          }
        } else if (finalUrl.startsWith('data:image/') && finalUrl.length > MAX_INLINE_DATA_CHARS) {
          finalUrl = await compressDataUrlForFirestore(finalUrl, MAX_INLINE_DATA_CHARS);
        }
      }

      if (!finalUrl || finalUrl.length > 895_000) {
        continue;
      }

      const safeSortOrder =
        typeof p.updatedAt === 'number' && Number.isFinite(p.updatedAt)
          ? p.updatedAt
          : typeof existingData?.sortOrder === 'number' && Number.isFinite(existingData.sortOrder)
          ? existingData.sortOrder
          : Date.now() - i;

      const fields: Record<string, any> = {
        url: finalUrl,
        titleEn: String(p.titleEn || 'Campus Photo').slice(0, 400),
        titleHi: String(p.titleHi || 'छायाचित्र').slice(0, 400),
        category: String(p.category || 'Campus & Infrastructure').slice(0, 150),
        captionEn: String(p.captionEn || '').slice(0, 2000),
        captionHi: String(p.captionHi || '').slice(0, 2000),
        date: String(p.date || 'Session 2026–27').slice(0, 100),
        location: String(p.location || 'EMRS Shahpur Campus').slice(0, 200),
        featured: Boolean(p.featured),
        isCover: Boolean(p.isCover),
        isCustom: Boolean(p.isCustom),
        sortOrder: safeSortOrder,
      };
      if (p.categoryEn) fields.categoryEn = String(p.categoryEn).slice(0, 150);
      if (p.categoryHi) fields.categoryHi = String(p.categoryHi).slice(0, 150);
      if (isVideoItem) fields.mediaType = 'video';
      else if (p.mediaType === 'image') fields.mediaType = 'image';
      if (p.thumbnailUrl && p.thumbnailUrl.length <= 895_000) {
        fields.thumbnailUrl = String(p.thumbnailUrl);
      }
      if (p.duration) fields.duration = String(p.duration).slice(0, 50);

      if (existingData && existingData.createdAt) {
        const isUnchanged =
          existingData.url === fields.url &&
          existingData.titleEn === fields.titleEn &&
          existingData.titleHi === fields.titleHi &&
          existingData.category === fields.category &&
          existingData.captionEn === fields.captionEn &&
          existingData.captionHi === fields.captionHi &&
          existingData.date === fields.date &&
          existingData.location === fields.location &&
          Boolean(existingData.featured) === fields.featured &&
          Boolean(existingData.isCover) === fields.isCover &&
          Boolean(existingData.isCustom) === fields.isCustom &&
          (existingData.categoryEn || undefined) === fields.categoryEn &&
          (existingData.categoryHi || undefined) === fields.categoryHi &&
          (existingData.mediaType || undefined) === fields.mediaType &&
          (existingData.thumbnailUrl || undefined) === fields.thumbnailUrl &&
          (existingData.duration || undefined) === fields.duration;

        if (isUnchanged) {
          continue;
        }

        writeTasks.push(() =>
          fsUpdateDoc(doc(db, 'gallery_photos', safeId), {
            ...fields,
            updatedBy: user.uid,
            updatedAt: serverTimestamp(),
          })
        );
      } else {
        writeTasks.push(() =>
          fsSetDoc(doc(db, 'gallery_photos', safeId), {
            id: safeId,
            ...fields,
            isPublic: true,
            updatedBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    }

    // Execute changed writes safely (canary first, then parallel batches of 5)
    await runWriteTasksSafely(writeTasks);
    if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();

    await markSeedFlag('gallerySeeded', user.uid);
    return !isFirestoreQuotaExhausted();
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.WRITE, 'gallery_photos');
  }
}

// ---------------------------------------------------------------------------
// 5. FACULTY PASSPORT PHOTOS & CUSTOM FACULTY FIRESTORE SYNC
// ---------------------------------------------------------------------------

export async function fetchFacultyPhotosFromFirestore(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  try {
    const snap = await getDocs(
      query(collection(db, 'faculty_photos'), where('isPublic', '==', true))
    );
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (d?.facultyId && d?.photoUrl) {
        result[d.facultyId] = d.photoUrl;
      }
    });
  } catch (err) {
    console.warn('Firestore faculty photos read warning:', err);
  }
  return result;
}

export async function saveFacultyPhotoToFirestore(
  facultyId: string,
  photoUrl: string,
  forceAuth = true
): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = forceAuth ? await ensureAdminAuth() : auth.currentUser;
  if (!user) return false;

  const safeId = sanitizeDocId(facultyId);
  let finalUrl = photoUrl;
  if (finalUrl.startsWith('/uploads/')) {
    const resolved = await resolveUploadUrlToDataUrl(finalUrl, true);
    if (!resolved) return false;
    finalUrl = resolved;
  } else if (finalUrl.startsWith('data:image/') && finalUrl.length > MAX_FACULTY_DATA_CHARS) {
    finalUrl = await compressDataUrlForFirestore(finalUrl, MAX_FACULTY_DATA_CHARS);
  }

  const boundedUrl = finalUrl.slice(0, 900000);
  const ref = doc(db, 'faculty_photos', safeId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      if (snap.data()?.photoUrl === boundedUrl) return true;
      await fsUpdateDoc(ref, {
        photoUrl: boundedUrl,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await fsSetDoc(ref, {
        facultyId: safeId,
        photoUrl: boundedUrl,
        isPublic: true,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.WRITE, `faculty_photos/${safeId}`);
  }
}

export async function deleteFacultyPhotoFromFirestore(facultyId: string): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = await ensureAdminAuth();
  if (!user) return false;
  const safeId = sanitizeDocId(facultyId);
  try {
    await fsDeleteDoc(doc(db, 'faculty_photos', safeId));
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.DELETE, `faculty_photos/${safeId}`);
  }
}

export async function clearAllFacultyPhotosInFirestore(): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = await ensureAdminAuth();
  if (!user) return false;
  try {
    const snap = await getDocs(
      query(collection(db, 'faculty_photos'), where('isPublic', '==', true))
    );
    for (const d of snap.docs) {
      if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
      await fsDeleteDoc(doc(db, 'faculty_photos', d.id));
    }
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.DELETE, 'faculty_photos');
  }
}

export async function fetchCustomFacultyFromFirestore(): Promise<CustomFacultyMember[]> {
  const list: CustomFacultyMember[] = [];
  try {
    const snap = await getDocs(
      query(collection(db, 'custom_faculty'), where('isPublic', '==', true))
    );
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (d?.id && d?.name) {
        list.push({
          id: d.id,
          name: d.name,
          nameHi: d.nameHi || d.name,
          designation: d.designation || 'Faculty',
          department: d.department || 'Administration',
          subject: d.subject || '',
          qualification: d.qualification || '',
          experienceYears: typeof d.experienceYears === 'number' ? d.experienceYears : 1,
          houseAssigned: d.houseAssigned || '',
          photoUrl: d.photoUrl || '',
          isCustom: true,
          createdAt: Date.now(),
        });
      }
    });
  } catch (err) {
    console.warn('Firestore custom faculty read warning:', err);
  }
  return list;
}

export async function saveCustomFacultyToFirestore(
  member: CustomFacultyMember,
  forceAuth = true
): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = forceAuth ? await ensureAdminAuth() : auth.currentUser;
  if (!user) return false;

  const safeId = sanitizeDocId(member.id);
  let photoUrl = member.photoUrl || '';
  if (photoUrl.startsWith('/uploads/')) {
    const resolved = await resolveUploadUrlToDataUrl(photoUrl, true);
    photoUrl = resolved || '';
  } else if (photoUrl.startsWith('data:image/') && photoUrl.length > MAX_FACULTY_DATA_CHARS) {
    photoUrl = await compressDataUrlForFirestore(photoUrl, MAX_FACULTY_DATA_CHARS);
  }

  const ref = doc(db, 'custom_faculty', safeId);
  const fields: Record<string, any> = {
    name: String(member.name || 'Faculty').slice(0, 200),
    nameHi: String(member.nameHi || member.name || '').slice(0, 200),
    designation: String(member.designation || 'Educator').slice(0, 200),
    department: String(member.department || 'Administration').slice(0, 150),
    subject: String(member.subject || '').slice(0, 200),
    qualification: String(member.qualification || '').slice(0, 300),
    experienceYears: Number(member.experienceYears) || 0,
    houseAssigned: String(member.houseAssigned || '').slice(0, 150),
    photoUrl: photoUrl.slice(0, 900000),
    isCustom: true,
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existingData = snap.data() || {};
      const unchanged = Object.entries(fields).every(([k, v]) => existingData[k] === v);
      if (unchanged) return true;
      await fsUpdateDoc(ref, {
        ...fields,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await fsSetDoc(ref, {
        id: safeId,
        ...fields,
        isPublic: true,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.WRITE, `custom_faculty/${safeId}`);
  }
}

export async function deleteCustomFacultyFromFirestore(memberId: string): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = await ensureAdminAuth();
  if (!user) return false;
  const safeId = sanitizeDocId(memberId);
  try {
    await fsDeleteDoc(doc(db, 'custom_faculty', safeId));
    return true;
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.DELETE, `custom_faculty/${safeId}`);
  }
}

// ---------------------------------------------------------------------------
// 6. NOTICES & LARGE FILE CHUNKS FIRESTORE SYNC
// ---------------------------------------------------------------------------

export async function fetchNoticesFromFirestore(): Promise<{
  notices: NoticeItem[];
  seeded: boolean;
}> {
  try {
    const [flags, snap] = await Promise.all([
      getSeedFlags(),
      getDocs(query(collection(db, 'notices'), where('isPublic', '==', true))),
    ]);

    const items: (NoticeItem & { _sortOrder: number })[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (d && d.id) {
        items.push({
          id: d.id,
          memoNo: d.memoNo || '',
          date: d.date || '',
          category: d.category || 'Administration',
          titleEn: d.titleEn || '',
          titleHi: d.titleHi || d.titleEn || '',
          summaryEn: d.summaryEn || '',
          summaryHi: d.summaryHi || '',
          fullBodyEn: Array.isArray(d.fullBodyEn) ? d.fullBodyEn : [],
          issuedBy: d.issuedBy || 'Principal, EMRS Shahpur',
          attachmentSize: d.attachmentSize || '',
          fileType: d.fileType || 'pdf',
          attachmentUrl: d.attachmentUrl || undefined,
          attachmentFileName: d.attachmentFileName || undefined,
          customFileUploaded: Boolean(d.customFileUploaded),
          isCustom: Boolean(d.isCustom),
          isUrgent: Boolean(d.isUrgent),
          isNew: Boolean(d.isNew),
          _sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 0,
        });
      }
    });

    items.sort((a, b) => b._sortOrder - a._sortOrder);
    const notices: NoticeItem[] = items.map(({ _sortOrder, ...rest }) => rest);
    return { notices, seeded: flags.noticesSeeded };
  } catch (err) {
    console.warn('Firestore notices fetch warning:', err);
    return { notices: [], seeded: false };
  }
}

const ALLOWED_NOTICE_CATEGORIES = new Set([
  'Administration',
  'Admissions',
  'CBSE Exams',
  'Hostel & Mess',
  'Tenders',
  'Sports & Cultural',
]);

function normalizeNoticeCategory(cat: unknown): NoticeItem['category'] {
  const s = String(cat || '').trim();
  if (ALLOWED_NOTICE_CATEGORIES.has(s)) {
    return s as NoticeItem['category'];
  }
  return 'Administration';
}

async function deleteChunksForNoticeById(safeNoticeId: string, knownChunkCount = 0): Promise<void> {
  let total = knownChunkCount;
  if (total <= 0) {
    try {
      const firstSnap = await getDoc(doc(db, 'notice_file_chunks', `${safeNoticeId}_chunk_0`));
      if (firstSnap.exists()) {
        total = Math.min(Math.max(Number(firstSnap.data()?.totalChunks) || 1, 1), 50);
      }
    } catch (err) {
      if (isQuotaExceededError(err)) throw err;
      total = 0;
    }
  }
  for (let i = 0; i < total; i++) {
    if (isFirestoreQuotaExhausted()) {
      const err = new Error('Quota limit exceeded') as Error & { code?: string };
      err.code = 'resource-exhausted';
      throw err;
    }
    try {
      await fsDeleteDoc(doc(db, 'notice_file_chunks', `${safeNoticeId}_chunk_${i}`));
    } catch (err) {
      if (isQuotaExceededError(err)) throw err;
      // ignore missing chunk
    }
  }
}

export async function saveNoticeAttachmentChunks(
  noticeId: string,
  dataUrl: string,
  uid: string,
  knownOldChunkCount = 0
): Promise<{ attachmentUrl: string; chunkCount: number }> {
  const safeNoticeId = sanitizeDocId(noticeId);

  if (knownOldChunkCount > 0 || dataUrl.length <= 750_000) {
    await deleteChunksForNoticeById(safeNoticeId, knownOldChunkCount);
  }

  if (dataUrl.length <= 750_000) {
    return { attachmentUrl: dataUrl, chunkCount: 0 };
  }

  // Split into 500KB chunks (max 50 chunks supported by rules)
  const commaIdx = dataUrl.indexOf(',');
  const header = commaIdx > -1 ? dataUrl.slice(0, commaIdx) : 'data:application/octet-stream;base64';
  const body = commaIdx > -1 ? dataUrl.slice(commaIdx + 1) : dataUrl;

  const chunks: string[] = [];
  for (let i = 0; i < body.length; i += CHUNK_SIZE_CHARS) {
    chunks.push(body.slice(i, i + CHUNK_SIZE_CHARS));
  }

  if (chunks.length > 50) {
    console.warn(`Notice file too large (${chunks.length} chunks > 50 max); skipping chunked upload.`);
    return { attachmentUrl: '', chunkCount: 0 };
  }

  for (let i = 0; i < chunks.length; i++) {
    if (isFirestoreQuotaExhausted()) {
      const err = new Error('Quota limit exceeded') as Error & { code?: string };
      err.code = 'resource-exhausted';
      throw err;
    }
    const chunkId = `${safeNoticeId}_chunk_${i}`;
    await fsSetDoc(doc(db, 'notice_file_chunks', chunkId), {
      noticeId: safeNoticeId,
      chunkIndex: i,
      totalChunks: chunks.length,
      mimeType: header.slice(0, 150),
      data: chunks[i],
      isPublic: true,
      updatedBy: uid,
      createdAt: serverTimestamp(),
    });
  }

  return {
    attachmentUrl: `firestore-chunked://${safeNoticeId}`,
    chunkCount: chunks.length,
  };
}

export async function reassembleNoticeFileFromFirestore(noticeId: string): Promise<string | null> {
  const safeNoticeId = sanitizeDocId(noticeId);
  try {
    // Fast path: read deterministic chunk IDs directly without any composite index
    const firstSnap = await getDoc(doc(db, 'notice_file_chunks', `${safeNoticeId}_chunk_0`));
    if (firstSnap.exists()) {
      const firstData = firstSnap.data();
      const total = Math.min(Math.max(Number(firstData?.totalChunks) || 1, 1), 50);
      const header = firstData?.mimeType || 'data:application/pdf;base64';
      const parts: string[] = [firstData?.data || ''];

      if (total > 1) {
        const restSnaps = await Promise.all(
          Array.from({ length: total - 1 }, (_, idx) =>
            getDoc(doc(db, 'notice_file_chunks', `${safeNoticeId}_chunk_${idx + 1}`))
          )
        );
        for (const s of restSnaps) {
          if (!s.exists()) return null;
          parts.push(s.data()?.data || '');
        }
      }
      return `${header},${parts.join('')}`;
    }

    // Fallback: single-filter query on isPublic and filter by noticeId in JS
    const snap = await getDocs(
      query(collection(db, 'notice_file_chunks'), where('isPublic', '==', true))
    );
    const matching = snap.docs
      .map((d) => d.data())
      .filter((d) => d?.noticeId === safeNoticeId)
      .sort((a, b) => (a.chunkIndex || 0) - (b.chunkIndex || 0));

    if (matching.length === 0) return null;
    const header = matching[0]?.mimeType || 'data:application/pdf;base64';
    const joined = matching.map((c) => c.data || '').join('');
    return `${header},${joined}`;
  } catch (err) {
    console.warn('Failed to reassemble chunked file from Firestore:', err);
    return null;
  }
}

export async function syncNoticesToFirestore(
  notices: NoticeItem[],
  forceAuth = true
): Promise<boolean> {
  if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
  const user = forceAuth ? await ensureAdminAuth() : auth.currentUser;
  if (!user) return false;

  try {
    const existingSnap = await getDocs(
      query(collection(db, 'notices'), where('isPublic', '==', true))
    );
    const existingMap = new Map(existingSnap.docs.map((d) => [d.id, d.data()]));
    const desiredIds = new Set(notices.map((n) => sanitizeDocId(n.id)));

    // Delete removed notices & their deterministic file chunks without scanning all chunks
    for (const d of existingSnap.docs) {
      if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
      if (!desiredIds.has(d.id)) {
        const chunkCount = Number(d.data()?.chunkCount) || 0;
        await fsDeleteDoc(doc(db, 'notices', d.id));
        await deleteChunksForNoticeById(d.id, chunkCount);
      }
    }

    const maxExistingSortOrder = existingSnap.docs.reduce((max, d) => {
      const s = Number(d.data()?.sortOrder) || 0;
      return s > max ? s : max;
    }, notices.length);

    const writeTasks: Array<() => Promise<unknown>> = [];

    for (let i = 0; i < notices.length; i++) {
      if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();
      const n = notices[i];
      const safeId = sanitizeDocId(n.id);
      const existingData = existingMap.get(safeId);

      let attUrl = n.attachmentUrl || '';
      let chunkCount = existingData ? Number(existingData.chunkCount) || 0 : 0;

      // Skip re-chunking if attachment reference is already persisted in Firestore
      if (attUrl.startsWith('firestore-chunked://') && existingData?.attachmentUrl === attUrl) {
        // Keep existing chunks & attachmentUrl untouched
      } else if (
        existingData?.attachmentUrl === `firestore-chunked://${safeId}` &&
        Number(existingData?.chunkCount || 0) > 0 &&
        existingData?.attachmentFileName === String(n.attachmentFileName || '').slice(0, 300) &&
        existingData?.attachmentSize === String(n.attachmentSize || '').slice(0, 100) &&
        attUrl.startsWith('data:')
      ) {
        // Same large chunked attachment already in Firestore
        attUrl = existingData.attachmentUrl;
        chunkCount = Number(existingData.chunkCount) || 0;
      } else if (attUrl.startsWith('data:')) {
        if (attUrl.startsWith('data:image/') && attUrl.length > MAX_INLINE_DATA_CHARS) {
          attUrl = await compressDataUrlForFirestore(attUrl);
        }
        if (existingData?.attachmentUrl !== attUrl) {
          const res = await saveNoticeAttachmentChunks(safeId, attUrl, user.uid, chunkCount);
          attUrl = res.attachmentUrl;
          chunkCount = res.chunkCount;
        }
      } else if (attUrl.startsWith('/uploads/')) {
        if (existingData?.attachmentUrl && (existingData.attachmentUrl.startsWith('data:') || existingData.attachmentUrl.startsWith('firestore-chunked://'))) {
          attUrl = existingData.attachmentUrl;
          chunkCount = Number(existingData.chunkCount) || 0;
        } else {
          const resolved = await resolveUploadUrlToDataUrl(attUrl, n.fileType === 'image');
          if (resolved) {
            const res = await saveNoticeAttachmentChunks(safeId, resolved, user.uid, chunkCount);
            attUrl = res.attachmentUrl;
            chunkCount = res.chunkCount;
          }
        }
      }

      const bodyArr = (Array.isArray(n.fullBodyEn) ? n.fullBodyEn : [])
        .slice(0, 50)
        .map((p) => String(p));

      const preservedSortOrder =
        typeof existingData?.sortOrder === 'number' && Number.isFinite(existingData.sortOrder)
          ? existingData.sortOrder
          : maxExistingSortOrder + (notices.length - i);

      const fields: Record<string, any> = {
        memoNo: String(n.memoNo || 'EMRS/SHP/2026').slice(0, 150),
        date: String(n.date || '2026').slice(0, 100),
        category: normalizeNoticeCategory(n.category),
        titleEn: String(n.titleEn || n.titleHi || 'Official Circular').slice(0, 500),
        titleHi: String(n.titleHi || '').slice(0, 500),
        summaryEn: String(n.summaryEn || '').slice(0, 2000),
        summaryHi: String(n.summaryHi || '').slice(0, 2000),
        issuedBy: String(n.issuedBy || 'Principal, EMRS Shahpur').slice(0, 300),
        attachmentSize: String(n.attachmentSize || '').slice(0, 100),
        fileType: n.fileType || 'pdf',
        attachmentUrl: attUrl.slice(0, 850000),
        attachmentFileName: String(n.attachmentFileName || '').slice(0, 300),
        chunkCount,
        fullBodyEn: bodyArr,
        isUrgent: Boolean(n.isUrgent),
        isNew: Boolean(n.isNew),
        customFileUploaded: Boolean(n.customFileUploaded),
        isCustom: Boolean(n.isCustom),
        sortOrder: preservedSortOrder,
      };

      if (existingData && existingData.createdAt) {
        const existingBody = Array.isArray(existingData.fullBodyEn) ? existingData.fullBodyEn : [];
        const isUnchanged =
          existingData.memoNo === fields.memoNo &&
          existingData.date === fields.date &&
          existingData.category === fields.category &&
          existingData.titleEn === fields.titleEn &&
          existingData.titleHi === fields.titleHi &&
          existingData.summaryEn === fields.summaryEn &&
          existingData.summaryHi === fields.summaryHi &&
          existingData.issuedBy === fields.issuedBy &&
          existingData.attachmentSize === fields.attachmentSize &&
          existingData.fileType === fields.fileType &&
          existingData.attachmentUrl === fields.attachmentUrl &&
          existingData.attachmentFileName === fields.attachmentFileName &&
          Number(existingData.chunkCount || 0) === fields.chunkCount &&
          Boolean(existingData.isUrgent) === fields.isUrgent &&
          Boolean(existingData.isNew) === fields.isNew &&
          Boolean(existingData.customFileUploaded) === fields.customFileUploaded &&
          Boolean(existingData.isCustom) === fields.isCustom &&
          Number(existingData.sortOrder || 0) === fields.sortOrder &&
          existingBody.length === bodyArr.length &&
          existingBody.every((val: unknown, idx: number) => val === bodyArr[idx]);

        if (isUnchanged) {
          continue;
        }

        writeTasks.push(() =>
          fsUpdateDoc(doc(db, 'notices', safeId), {
            ...fields,
            updatedBy: user.uid,
            updatedAt: serverTimestamp(),
          })
        );
      } else {
        writeTasks.push(() =>
          fsSetDoc(doc(db, 'notices', safeId), {
            id: safeId,
            ...fields,
            isPublic: true,
            updatedBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    }

    await runWriteTasksSafely(writeTasks);
    if (isFirestoreQuotaExhausted()) return notifyQuotaExhausted();

    await markSeedFlag('noticesSeeded', user.uid);
    return !isFirestoreQuotaExhausted();
  } catch (err) {
    return handleFirestoreWriteFailure(err, OperationType.WRITE, 'notices');
  }
}

// ---------------------------------------------------------------------------
// 7. ONE-CLICK CLOUD MIGRATION FOR ANY EXISTING LOCAL/SERVER PHOTOS
// ---------------------------------------------------------------------------

export async function migrateAllCurrentPortalDataToCloud(params: {
  galleryPhotos: StoredGalleryPhoto[];
  facultyPhotos: Record<string, string>;
  customFaculty: CustomFacultyMember[];
  campusSnapshot: CampusSnapshotData;
  notices: NoticeItem[];
  customLogo: string | null;
}): Promise<{
  syncedItems: number;
  errorCode?: 'cancelled' | 'unauthorized_email' | 'quota_exceeded';
  emailTried?: string | null;
}> {
  resetFirestoreQuotaFlag();

  const authRes = await ensureAdminAuthDetailed();
  if (!authRes.user) {
    return {
      syncedItems: 0,
      errorCode: authRes.errorCode || 'cancelled',
      emailTried: authRes.emailTried || null,
    };
  }

  let syncedItems = 0;

  // 1. Campus snapshot
  if (await saveCampusSnapshotToFirestore(params.campusSnapshot)) syncedItems++;
  if (isFirestoreQuotaExhausted()) return { syncedItems, errorCode: 'quota_exceeded' };

  // 2. Custom logo
  if (params.customLogo) {
    if (await saveCustomLogoToFirestore(params.customLogo)) syncedItems++;
    if (isFirestoreQuotaExhausted()) return { syncedItems, errorCode: 'quota_exceeded' };
  }

  // 3. Faculty photos (skip any already identical in Firestore)
  const existingFacultyPhotos = await fetchFacultyPhotosFromFirestore();
  for (const [facId, url] of Object.entries(params.facultyPhotos)) {
    if (!url) continue;
    const compressed = url.startsWith('data:image/')
      ? await compressDataUrlForFirestore(url, MAX_FACULTY_DATA_CHARS)
      : url;
    if (existingFacultyPhotos[facId] === compressed) {
      syncedItems++;
      continue;
    }
    const ok = await saveFacultyPhotoToFirestore(facId, compressed, false);
    if (ok) syncedItems++;
    if (isFirestoreQuotaExhausted()) return { syncedItems, errorCode: 'quota_exceeded' };
  }

  // 4. Custom faculty members
  for (const member of params.customFaculty) {
    const ok = await saveCustomFacultyToFirestore(member, false);
    if (ok) syncedItems++;
    if (isFirestoreQuotaExhausted()) return { syncedItems, errorCode: 'quota_exceeded' };
  }

  // 5. Gallery photos (delta-diff skips unchanged photos)
  if (params.galleryPhotos.length > 0) {
    const ok = await syncGalleryPhotosToFirestore(params.galleryPhotos, false);
    if (ok) syncedItems += params.galleryPhotos.length;
    if (isFirestoreQuotaExhausted()) return { syncedItems, errorCode: 'quota_exceeded' };
  }

  // 6. Notices (delta-diff skips unchanged notices & chunks)
  if (params.notices.length > 0) {
    const ok = await syncNoticesToFirestore(params.notices, false);
    if (ok) syncedItems += params.notices.length;
    if (isFirestoreQuotaExhausted()) return { syncedItems, errorCode: 'quota_exceeded' };
  }

  return { syncedItems };
}
