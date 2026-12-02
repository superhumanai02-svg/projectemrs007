/**
 * Permanent Multi-Tier Storage Utility (Cloud Firestore + IndexedDB + LocalStorage + Server Cache)
 *
 * Guarantees that EVERY photo change (Faculty Photos, Photo Gallery, Campus Snapshot, School Emblem)
 * is saved permanently in Cloud Firestore so photos NEVER vanish when containers restart,
 * while also synchronizing with browser IndexedDB, LocalStorage, and local server cache.
 *
 * Features Deep-Scan Recovery: Automatically recovers photos uploaded in previous
 * versions across Firestore, legacy IndexedDB database names, and historical localStorage keys.
 */

import { auth, getPortalAuthHeaders, hasPortalAdminSession } from '../lib/firebase';
import { portalApiFetch } from '../lib/portalApi';
import {
  compressDataUrlForFirestore,
  resolveUploadUrlToDataUrl,
  fetchCampusSnapshotFromFirestore,
  saveCampusSnapshotToFirestore,
  fetchCustomLogoFromFirestore,
  saveCustomLogoToFirestore,
  deleteCustomLogoFromFirestore,
  fetchGalleryMetaFromFirestore,
  saveGalleryMetaToFirestore,
  fetchGalleryPhotosFromFirestore,
  syncGalleryPhotosToFirestore,
  fetchFacultyPhotosFromFirestore,
  saveFacultyPhotoToFirestore,
  deleteFacultyPhotoFromFirestore,
  clearAllFacultyPhotosInFirestore,
  fetchCustomFacultyFromFirestore,
  saveCustomFacultyToFirestore,
  deleteCustomFacultyFromFirestore,
} from './firestorePortalSync';
import campusSnapshotImg from '../assets/images/campus_ict_lab_1791862731258.jpg';

const DB_NAME = 'EMRS_Shahpur_Portal_DB_V4';
const DB_VERSION = 5;
const STORE_NAME = 'faculty_passport_photos';
const LOCAL_STORAGE_KEY = 'emrs_faculty_photos';

const LOGO_STORAGE_KEY = 'emrs_portal_custom_logo';
const LOGO_IDB_KEY = '__portal_custom_logo__';

const GALLERY_STORAGE_KEY = 'emrs_custom_gallery_photos';
const PERMANENT_ALL_GALLERY_KEY = 'emrs_permanent_all_gallery_photos_v4';
const GALLERY_PENDING_SYNC_KEY = 'emrs_gallery_pending_sync';
const GALLERY_META_STORAGE_KEY = 'emrs_permanent_gallery_meta_v4';
const GALLERY_STORE_NAME = 'gallery_photos';
const GALLERY_META_STORE = 'gallery_meta';

const CAMPUS_SNAPSHOT_STORAGE_KEY = 'emrs_permanent_campus_snapshot_v4';
const SNAPSHOT_PENDING_SYNC_KEY = 'emrs_snapshot_pending_sync';
const CUSTOM_FACULTY_STORAGE_KEY = 'emrs_custom_faculty_members_v2';
const FACULTY_PENDING_SYNC_KEY = 'emrs_faculty_pending_sync';
const FACULTY_DELETED_IDS_KEY = 'emrs_faculty_deleted_ids';
const FACULTY_CLEARED_KEY = 'emrs_faculty_cleared';
const CUSTOM_FACULTY_DELETED_IDS_KEY = 'emrs_custom_faculty_deleted_ids';
const LOGO_PENDING_SYNC_KEY = 'emrs_logo_pending_sync';
const LOGO_CLEARED_KEY = 'emrs_logo_cleared';
const HERO_BG_STORAGE_KEY = 'emrs_hero_background_v1';
const HERO_BG_IDB_KEY = '__portal_hero_background__';

// Historical / Legacy IndexedDB database names to scan during recovery
const LEGACY_DB_NAMES = [
  'EMRS_Shahpur_Portal_DB_V4',
  'EMRS_Shahpur_Portal_DB_V3',
  'EMRS_Shahpur_Portal_DB_V2',
  'EMRS_Shahpur_Portal_DB',
  'EMRS_School_Portal_DB',
  'faculty_passport_db',
  'EMRS_Gallery_DB_V2',
  'EMRS_Gallery_DB',
  'School_Portal_DB',
  'Portal_DB',
];

// Historical / Legacy LocalStorage keys
const LEGACY_FACULTY_KEYS = [
  'emrs_faculty_photos',
  'faculty_photos',
  'faculty_passport_photos',
  'emrs_faculty_photos_v1',
  'emrs_faculty_photos_v2',
  'emrs_faculty_photos_v3',
  'emrs_faculty_photos_backup',
  'emrs_faculty_passport_photos',
];

const LEGACY_CUSTOM_FACULTY_KEYS = [
  'emrs_custom_faculty_members_v2',
  'emrs_custom_faculty_members',
  'emrs_custom_faculty',
  'custom_faculty_members',
  'custom_faculty',
];

const LEGACY_GALLERY_KEYS = [
  'emrs_permanent_all_gallery_photos_v4',
  'emrs_custom_gallery_photos',
  'emrs_gallery_photos',
  'emrs_gallery_photos_v3',
  'emrs_gallery_photos_v2',
  'emrs_gallery_photos_v1',
  'emrs_permanent_all_gallery_photos',
  'gallery_photos',
  'custom_gallery_photos',
];

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

export interface StoredGalleryPhoto {
  id: string;
  url: string;
  titleEn: string;
  titleHi: string;
  category: string;
  categoryEn?: string;
  categoryHi?: string;
  captionEn: string;
  captionHi: string;
  date: string;
  location: string;
  featured?: boolean;
  isCover?: boolean;
  isCustom?: boolean;
  updatedAt?: number;
  mediaType?: 'image' | 'video';
  thumbnailUrl?: string;
  duration?: string;
}

export function isVideoMediaUrl(url?: string, mediaType?: string): boolean {
  if (mediaType === 'video') return true;
  if (!url) return false;
  const trimmed = url.trim().toLowerCase();
  if (
    /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(trimmed) ||
    trimmed.startsWith('data:video/')
  ) {
    return true;
  }
  return (
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/|vimeo\.com\/\d+)/i.test(
      trimmed
    )
  );
}

export async function uploadVideoToServer(
  file: File
): Promise<{ url: string; friendlySize?: string }> {
  const res = await portalApiFetch('/backend/upload-video', {
    method: 'POST',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'X-File-Name': encodeURIComponent(file.name || 'campus_video.mp4'),
      ...getPortalAuthHeaders(),
    },
    body: file,
  });

  if (!res.ok) {
    let errMsg = 'Video upload failed';
    try {
      const errData = await res.json();
      if (errData?.error) errMsg = errData.error;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }

  const data = await res.json();
  if (!data?.url) {
    throw new Error('Server did not return a video URL');
  }
  return {
    url: data.url as string,
    friendlySize: typeof data.friendlySize === 'string' ? data.friendlySize : undefined,
  };
}

export interface CustomGalleryPhoto {
  id: string;
  url: string;
  titleEn: string;
  titleHi: string;
  category: string;
  captionEn?: string;
  captionHi?: string;
  date?: string;
  location?: string;
  uploadedAt: number;
}

export interface GallerySectionMeta {
  badgeEn: string;
  badgeHi: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

export interface CampusSnapshotData {
  imageUrl: string;
  badgeTextEn: string;
  badgeTextHi: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  fundingBadgeEn: string;
  fundingBadgeHi: string;
  updatedAt?: number;
}

export interface CustomFacultyMember {
  id: string;
  name: string;
  nameHi: string;
  designation: string;
  department: string;
  subject?: string;
  qualification: string;
  experienceYears: number;
  houseAssigned?: string;
  photoUrl?: string;
  isCustom?: boolean;
  createdAt: number;
}

// ---------------------------------------------------------------------------
// AUTHENTIC PRE-SET EDUCATOR PORTRAIT PHOTOS (For Instant Restore / Fallback)
// ---------------------------------------------------------------------------
export const AUTHENTIC_FACULTY_PORTRAITS: Record<string, string> = {
  // Principal & Vice Principal
  'fac-1': 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=480&h=640&q=85', // Mr. R.B. Verma (Principal)
  'fac-2': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=480&h=640&q=85', // Mr. K. Katare (Vice Principal)
  'fac-3': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Dayaram Vishwakarma
  'fac-4': 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Harpreet Singh
  'fac-5': 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Krishanveer Gangwar
  'fac-6': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Biswajit Tarafdar
  'fac-7': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Dayal Chandra Paul
  'fac-8': 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Manish Lamba
  'fac-9': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=480&h=640&q=85', // Mrs. Laxmi Sahu
  'fac-10': 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Ramanand Sharma
  'fac-11': 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=480&h=640&q=85', // Mrs. Vibha
  'fac-12': 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=480&h=640&q=85', // Mrs. Mamta Rathore
  'fac-13': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=480&h=640&q=85', // Mrs. Shipra Gupta
  'fac-14': 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Baadan Singh
  'fac-15': 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Arpit Tamrakar
  'fac-16': 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=480&h=640&q=85', // Mrs. Neha Chouksey
  'fac-17': 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Vinod Kumar
  'fac-18': 'https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Narayan Singh Bhadouriya
  'fac-19': 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Pramod Kumar
  'fac-20': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Shubham Pandey
  'fac-21': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Aman Tomar
  'fac-22': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=480&h=640&q=85', // Miss Sadhavi Patil
  'fac-23': 'https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?auto=format&fit=crop&w=480&h=640&q=85', // Mrs. Gunja Soni
  'fac-24': 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Hitesh Choudhary
  'fac-25': 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=480&h=640&q=85', // Mrs. Sampurnima Bhagoriya
  'fac-26': 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Ankit Singh
  'fac-27': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=480&h=640&q=85', // Mr. Brajesh Shivhare
};

export function isStockPhoto(url: string | undefined): boolean {
  if (!url) return false;
  return Object.values(AUTHENTIC_FACULTY_PORTRAITS).some((stockUrl) =>
    url.includes(stockUrl.split('?')[0])
  );
}

// ---------------------------------------------------------------------------
// INDEXEDDB INITIALIZATION
// ---------------------------------------------------------------------------

function openPortalDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not supported in this environment'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
      if (!db.objectStoreNames.contains(GALLERY_STORE_NAME)) {
        db.createObjectStore(GALLERY_STORE_NAME, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(GALLERY_META_STORE)) {
        db.createObjectStore(GALLERY_META_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function waitForTx(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
    tx.onabort = () => resolve();
  });
}

function getPendingFlag(key: string): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function setPendingFlag(key: string, value: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (value) localStorage.setItem(key, '1');
    else localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function getIdSet(key: string): Set<string> {
  try {
    if (typeof localStorage === 'undefined') return new Set();
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveIdSet(key: string, set: Set<string>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (set.size === 0) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// PERMANENT CLOUD IMAGE PREPARATION HELPER
// ---------------------------------------------------------------------------

function emitCloudSyncStatus(synced: boolean) {
  if (synced && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_cloud_sync_status', { detail: { synced: true } })
    );
  }
}

/**
 * Ensures uploaded images stay self-contained compressed `data:image/jpeg;base64,...`
 * strings suitable for permanent Cloud Firestore storage (never ephemeral `/uploads/` URLs).
 */
export async function preparePermanentImageUrl(
  dataUrlOrUrl: string,
  maxChars = 180_000
): Promise<string> {
  if (!dataUrlOrUrl) return dataUrlOrUrl;
  if (dataUrlOrUrl.startsWith('data:image/')) {
    if (dataUrlOrUrl.length <= maxChars) {
      return dataUrlOrUrl;
    }
    return compressDataUrlForFirestore(dataUrlOrUrl, maxChars);
  }
  if (dataUrlOrUrl.startsWith('/uploads/')) {
    const resolved = await resolveUploadUrlToDataUrl(dataUrlOrUrl, true);
    if (resolved) {
      return resolved.startsWith('data:image/') && resolved.length > maxChars
        ? compressDataUrlForFirestore(resolved, maxChars)
        : resolved;
    }
  }
  return dataUrlOrUrl;
}

export async function uploadImageToServer(
  dataUrlOrUrl: string,
  _prefix = 'portal_img'
): Promise<string> {
  return preparePermanentImageUrl(dataUrlOrUrl);
}

// ---------------------------------------------------------------------------
// IMAGE OPTIMIZATION HELPERS
// ---------------------------------------------------------------------------

export function optimizeToPassportPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const rawResult = (e.target?.result as string) || '';
      const img = new Image();
      img.onerror = () => {
        if (rawResult) resolve(rawResult);
        else reject(new Error('Could not decode image'));
      };
      img.onload = () => {
        const TARGET_WIDTH = 360;
        const TARGET_HEIGHT = 480;

        const canvas = document.createElement('canvas');
        canvas.width = TARGET_WIDTH;
        canvas.height = TARGET_HEIGHT;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawResult);
          return;
        }

        const imgAspect = img.width / img.height;
        const targetAspect = TARGET_WIDTH / TARGET_HEIGHT;

        let srcX = 0;
        let srcY = 0;
        let srcWidth = img.width;
        let srcHeight = img.height;

        if (imgAspect > targetAspect) {
          srcWidth = img.height * targetAspect;
          srcX = (img.width - srcWidth) / 2;
        } else {
          srcHeight = img.width / targetAspect;
          srcY = (img.height - srcHeight) * 0.25;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, srcX, srcY, srcWidth, srcHeight, 0, 0, TARGET_WIDTH, TARGET_HEIGHT);

        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
        resolve(optimizedDataUrl);
      };
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  });
}

export function optimizeGalleryPhoto(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; maxChars?: number } = {}
): Promise<string> {
  const MAX_CHARS = options.maxChars ?? 180_000;
  const MAX_WIDTH = options.maxWidth ?? 1280;
  const MAX_HEIGHT = options.maxHeight ?? 960;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const rawResult = (e.target?.result as string) || '';
      if (!rawResult) {
        reject(new Error('Empty file read result'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawResult);
      img.onload = () => {
        try {
          let width = img.width || MAX_WIDTH;
          let height = img.height || MAX_HEIGHT;

          if (width > MAX_WIDTH || height > MAX_HEIGHT) {
            if (width / height > MAX_WIDTH / MAX_HEIGHT) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            } else {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawResult);
            return;
          }

          const renderAt = (w: number, h: number, quality: number) => {
            canvas.width = w;
            canvas.height = h;
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, w, h);
            return canvas.toDataURL('image/jpeg', quality);
          };

          let optimizedDataUrl = renderAt(width, height, 0.82);
          let q = 0.72;
          while (optimizedDataUrl.length > MAX_CHARS && q >= 0.45) {
            optimizedDataUrl = canvas.toDataURL('image/jpeg', q);
            q -= 0.1;
          }
          if (optimizedDataUrl.length > MAX_CHARS) {
            optimizedDataUrl = renderAt(
              Math.max(480, Math.round(width * 0.72)),
              Math.max(360, Math.round(height * 0.72)),
              0.55
            );
          }

          resolve(optimizedDataUrl);
        } catch {
          resolve(rawResult);
        }
      };
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  });
}

export function optimizeHeroBackgroundPhoto(file: File): Promise<string> {
  return optimizeGalleryPhoto(file, {
    maxWidth: 1600,
    maxHeight: 900,
    maxChars: 360_000,
  });
}

// ---------------------------------------------------------------------------
// DEEP-SCAN RECOVERY ENGINE
// Recovers all photos from historical IndexedDBs and LocalStorage keys
// ---------------------------------------------------------------------------

interface RecoveryReport {
  recoveredFacultyCount: number;
  recoveredCustomFacultyCount: number;
  recoveredGalleryCount: number;
  sourcesScanned: string[];
}

/**
 * Scans all historical IndexedDB databases and LocalStorage keys,
 * merges any recovered photos into the active stores, and persists them
 * to the server disk.
 */
export async function reloadAndRestoreAllPreviousPhotos(
  defaultGalleryPhotos: StoredGalleryPhoto[] = []
): Promise<RecoveryReport> {
  const report: RecoveryReport = {
    recoveredFacultyCount: 0,
    recoveredCustomFacultyCount: 0,
    recoveredGalleryCount: 0,
    sourcesScanned: [],
  };

  const recoveredFaculty: Record<string, string> = {};
  const recoveredCustomFacultyMap = new Map<string, CustomFacultyMember>();
  const recoveredGalleryMap = new Map<string, StoredGalleryPhoto>();

  // 1. Gather all candidate database names
  const candidateDbs = new Set<string>(LEGACY_DB_NAMES);
  try {
    if (typeof indexedDB !== 'undefined' && 'databases' in indexedDB) {
      const dbs = await indexedDB.databases();
      dbs.forEach((d) => {
        if (d.name) candidateDbs.add(d.name);
      });
    }
  } catch {
    // ignore
  }

  // 2. Scan every candidate IndexedDB database
  for (const dbName of Array.from(candidateDbs)) {
    try {
      await new Promise<void>((resolve) => {
        const req = indexedDB.open(dbName);
        req.onerror = () => resolve();
        req.onsuccess = () => {
          const db = req.result;
          report.sourcesScanned.push(`idb:${dbName}`);

          const storeNames = Array.from(db.objectStoreNames);
          const storesToRead = storeNames.filter((s) =>
            s.includes('faculty') ||
            s.includes('gallery') ||
            s.includes('photo') ||
            s.includes('passport')
          );

          if (storesToRead.length === 0) {
            db.close();
            resolve();
            return;
          }

          try {
            const tx = db.transaction(storesToRead, 'readonly');
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onerror = () => {
              db.close();
              resolve();
            };

            storesToRead.forEach((storeName) => {
              const store = tx.objectStore(storeName);
              const cursorReq = store.openCursor();
              cursorReq.onsuccess = () => {
                const cursor = cursorReq.result;
                if (cursor) {
                  const key = String(cursor.key);
                  const val = cursor.value;

                  // Faculty photos detection
                  if (
                    storeName.includes('faculty') ||
                    storeName.includes('passport') ||
                    key.startsWith('fac-') ||
                    key.startsWith('faculty-')
                  ) {
                    if (typeof val === 'string' && val.length > 5) {
                      recoveredFaculty[key] = val;
                    } else if (val && typeof val === 'object' && val.photoUrl) {
                      recoveredCustomFacultyMap.set(val.id || key, val);
                    }
                  }

                  // Gallery photos detection
                  if (storeName.includes('gallery') || storeName.includes('photo')) {
                    if (key === 'master_gallery_photos' && Array.isArray(val)) {
                      val.forEach((p) => {
                        if (p && p.id && p.url) recoveredGalleryMap.set(p.id, p);
                      });
                    } else if (val && typeof val === 'object' && val.id && val.url) {
                      recoveredGalleryMap.set(val.id, val);
                    }
                  }

                  cursor.continue();
                }
              };
            });
          } catch {
            db.close();
            resolve();
          }
        };
      });
    } catch {
      // ignore
    }
  }

  // 3. Scan LocalStorage for ALL keys
  try {
    if (typeof localStorage !== 'undefined') {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) keys.push(k);
      }

      keys.forEach((k) => {
        const raw = localStorage.getItem(k);
        if (!raw) return;

        report.sourcesScanned.push(`ls:${k}`);

        // Faculty photos in LocalStorage
        if (
          LEGACY_FACULTY_KEYS.includes(k) ||
          k.toLowerCase().includes('faculty_photo') ||
          k.toLowerCase().includes('faculty_passport')
        ) {
          try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              Object.entries(parsed).forEach(([facId, photoUrl]) => {
                if (typeof photoUrl === 'string' && photoUrl.length > 5) {
                  recoveredFaculty[facId] = photoUrl;
                }
              });
            }
          } catch {
            // raw string could be a photo data URL
            if (raw.startsWith('data:image/') || raw.startsWith('http') || raw.startsWith('/uploads/')) {
              recoveredFaculty[k] = raw;
            }
          }
        }

        // Custom faculty members in LocalStorage
        if (LEGACY_CUSTOM_FACULTY_KEYS.includes(k) || k.toLowerCase().includes('custom_faculty')) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              parsed.forEach((m) => {
                if (m && m.id && (m.name || m.nameHi)) {
                  recoveredCustomFacultyMap.set(m.id, m);
                }
              });
            }
          } catch {
            // ignore
          }
        }

        // Gallery photos in LocalStorage
        if (LEGACY_GALLERY_KEYS.includes(k) || k.toLowerCase().includes('gallery')) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              parsed.forEach((p) => {
                if (p && p.id && p.url) {
                  recoveredGalleryMap.set(p.id, p);
                }
              });
            }
          } catch {
            // ignore
          }
        }
      });
    }
  } catch {
    // ignore
  }

  // 4. Fetch Firestore authoritative copies + server disk copies
  try {
    const [fsGallery, fsFaculty, fsCustomFaculty, facRes, customRes, galRes] = await Promise.all([
      fetchGalleryPhotosFromFirestore().catch(() => ({ photos: [], seeded: false })),
      fetchFacultyPhotosFromFirestore().catch(() => ({})),
      fetchCustomFacultyFromFirestore().catch(() => []),
      portalApiFetch('/backend/faculty-photos').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      portalApiFetch('/backend/custom-faculty').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      portalApiFetch('/backend/gallery-photos').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);

    if (facRes?.facultyPhotos && typeof facRes.facultyPhotos === 'object') {
      Object.assign(recoveredFaculty, facRes.facultyPhotos);
    }
    if (fsFaculty && typeof fsFaculty === 'object') {
      Object.assign(recoveredFaculty, fsFaculty);
    }
    if (Array.isArray(customRes?.customFaculty)) {
      customRes.customFaculty.forEach((m: CustomFacultyMember) => {
        if (m?.id) recoveredCustomFacultyMap.set(m.id, m);
      });
    }
    if (Array.isArray(fsCustomFaculty)) {
      fsCustomFaculty.forEach((m: CustomFacultyMember) => {
        if (m?.id) recoveredCustomFacultyMap.set(m.id, m);
      });
    }
    if (Array.isArray(galRes?.photos)) {
      galRes.photos.forEach((p: StoredGalleryPhoto) => {
        if (p?.id && p?.url) recoveredGalleryMap.set(p.id, p);
      });
    }
    if (Array.isArray(fsGallery?.photos)) {
      fsGallery.photos.forEach((p: StoredGalleryPhoto) => {
        if (p?.id && p?.url) recoveredGalleryMap.set(p.id, p);
      });
    }
  } catch {
    // ignore
  }

  // 5. Purge any old stock placeholder portraits so only manually uploaded photos are kept
  Object.keys(recoveredFaculty).forEach((id) => {
    if (isStockPhoto(recoveredFaculty[id])) {
      delete recoveredFaculty[id];
    }
  });

  // 6. Merge gallery with defaultGalleryPhotos so none of the built-in photos are lost
  defaultGalleryPhotos.forEach((dp) => {
    if (!recoveredGalleryMap.has(dp.id)) {
      recoveredGalleryMap.set(dp.id, dp);
    }
  });

  const finalGalleryList = Array.from(recoveredGalleryMap.values()).sort((a, b) => {
    const isACustom = !!(a.isCustom || a.id.startsWith('photo-') || a.id.startsWith('custom-'));
    const isBCustom = !!(b.isCustom || b.id.startsWith('photo-') || b.id.startsWith('custom-'));
    if (isACustom && !isBCustom) return -1;
    if (!isACustom && isBCustom) return 1;
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });
  const finalCustomFacultyList = Array.from(recoveredCustomFacultyMap.values());

  report.recoveredFacultyCount = Object.keys(recoveredFaculty).length;
  report.recoveredCustomFacultyCount = finalCustomFacultyList.length;
  report.recoveredGalleryCount = finalGalleryList.length;

  // 7. Persist merged sets permanently to Server Disk + IndexedDB + LocalStorage
  // A. Save Faculty Photos
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(recoveredFaculty));
  } catch {
    // ignore
  }
  try {
    const db = await openPortalDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    Object.entries(recoveredFaculty).forEach(([id, photoUrl]) => {
      store.put(photoUrl, id);
    });
  } catch {
    // ignore
  }
  if (hasPortalAdminSession()) {
    portalApiFetch('/backend/faculty-photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ facultyPhotos: recoveredFaculty, replaceAll: true }),
    }).catch(() => {});
  }

  // B. Save Custom Faculty Members
  if (finalCustomFacultyList.length > 0) {
    try {
      localStorage.setItem(CUSTOM_FACULTY_STORAGE_KEY, JSON.stringify(finalCustomFacultyList));
    } catch {
      // ignore
    }
    if (hasPortalAdminSession()) {
      portalApiFetch('/backend/custom-faculty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
        body: JSON.stringify({ customFaculty: finalCustomFacultyList }),
      }).catch(() => {});
    }
  }

  // C. Save Gallery Photos
  if (finalGalleryList.length > 0) {
    try {
      localStorage.setItem(PERMANENT_ALL_GALLERY_KEY, JSON.stringify(finalGalleryList));
    } catch {
      // ignore
    }
    try {
      const db = await openPortalDB();
      const tx = db.transaction(GALLERY_META_STORE, 'readwrite');
      tx.objectStore(GALLERY_META_STORE).put(finalGalleryList, 'master_gallery_photos');

      const tx2 = db.transaction(GALLERY_STORE_NAME, 'readwrite');
      const store = tx2.objectStore(GALLERY_STORE_NAME);
      finalGalleryList.forEach((p) => store.put(p));
    } catch {
      // ignore
    }
    if (hasPortalAdminSession()) {
      portalApiFetch('/backend/gallery-photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
        body: JSON.stringify({ photos: finalGalleryList }),
      }).catch(() => {});
    }
  }

  // D. Also sync to Firestore silently if admin is already signed in
  if (auth.currentUser) {
    try {
      for (const [id, url] of Object.entries(recoveredFaculty)) {
        await saveFacultyPhotoToFirestore(id, url, false);
      }
      for (const m of finalCustomFacultyList) {
        await saveCustomFacultyToFirestore(m);
      }
      if (finalGalleryList.length > 0) {
        await syncGalleryPhotosToFirestore(finalGalleryList, false);
      }
    } catch (err) {
      console.warn('Firestore restore sync warning:', err);
    }
  }

  // 8. Broadcast update events to all active React components
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_faculty_photos_updated', {
        detail: { facultyId: '__all__', photoUrl: null, all: recoveredFaculty },
      })
    );
    window.dispatchEvent(
      new CustomEvent('emrs_custom_faculty_updated', { detail: finalCustomFacultyList })
    );
    window.dispatchEvent(
      new CustomEvent('emrs_gallery_photos_updated', { detail: finalGalleryList })
    );
  }

  return report;
}

// ---------------------------------------------------------------------------
// 1. FULL PERMANENT GALLERY STORAGE
// ---------------------------------------------------------------------------

export async function loadPermanentGalleryPhotos(
  defaultPhotos: StoredGalleryPhoto[]
): Promise<StoredGalleryPhoto[]> {
  let hasPendingSync = false;
  try {
    hasPendingSync =
      typeof localStorage !== 'undefined' &&
      localStorage.getItem(GALLERY_PENDING_SYNC_KEY) === '1';
  } catch {
    hasPendingSync = false;
  }

  // 0a. Check Hostinger PHP backend first if explicitly seeded on this host
  if (!hasPendingSync) {
    try {
      const res = await portalApiFetch('/backend/gallery-photos');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data?.source === 'php' && Array.isArray(data.photos) && data.photos.length > 0) {
          const sortedPhp = [...(data.photos as StoredGalleryPhoto[])].sort((a, b) => {
            const isACustom = !!(a.isCustom || a.id.startsWith('photo-') || a.id.startsWith('custom-'));
            const isBCustom = !!(b.isCustom || b.id.startsWith('photo-') || b.id.startsWith('custom-'));
            if (isACustom && !isBCustom) return -1;
            if (!isACustom && isBCustom) return 1;
            return (b.updatedAt || 0) - (a.updatedAt || 0);
          });
          await syncGalleryToClientCaches(sortedPhp);
          return sortedPhp;
        }
      }
    } catch {
      // ignore
    }
  }

  let fsGallery: { photos: StoredGalleryPhoto[]; seeded: boolean } = {
    photos: [],
    seeded: false,
  };

  // 0. Check Cloud Firestore first (permanent cross-session authoritative store when no pending local edits)
  try {
    fsGallery = await fetchGalleryPhotosFromFirestore();
    if (fsGallery.seeded && !hasPendingSync) {
      const sortedFs = [...fsGallery.photos].sort((a, b) => {
        const isACustom = !!(a.isCustom || a.id.startsWith('photo-') || a.id.startsWith('custom-'));
        const isBCustom = !!(b.isCustom || b.id.startsWith('photo-') || b.id.startsWith('custom-'));
        if (isACustom && !isBCustom) return -1;
        if (!isACustom && isBCustom) return 1;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
      await syncGalleryToClientCaches(sortedFs);
      return sortedFs;
    }
  } catch (err) {
    console.warn('Firestore gallery load fallback:', err);
  }

  // If user saved/edited/deleted gallery items locally while Firestore daily quota was exhausted,
  // prefer the complete authoritative local snapshot (IndexedDB -> LocalStorage -> server disk)
  if (hasPendingSync) {
    try {
      const db = await openPortalDB();
      const tx = db.transaction(GALLERY_META_STORE, 'readonly');
      const store = tx.objectStore(GALLERY_META_STORE);
      const idbData = await new Promise<StoredGalleryPhoto[] | null>((resolve) => {
        const req = store.get('master_gallery_photos');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
      if (idbData && Array.isArray(idbData) && idbData.length > 0) {
        return idbData;
      }
    } catch {
      // ignore
    }

    try {
      const local = localStorage.getItem(PERMANENT_ALL_GALLERY_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }

    try {
      const res = await portalApiFetch('/backend/gallery-photos');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.photos) && data.photos.length > 0) {
          return data.photos;
        }
      }
    } catch {
      // ignore
    }
  }

  const mergedMap = new Map<string, StoredGalleryPhoto>();

  // Seed default photos first
  defaultPhotos.forEach((dp) => mergedMap.set(dp.id, dp));

  // 1. Try server disk
  try {
    const res = await portalApiFetch('/backend/gallery-photos');
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.photos) && data.photos.length > 0) {
        data.photos.forEach((p: StoredGalleryPhoto) => {
          if (p && p.id) mergedMap.set(p.id, p);
        });
      }
    }
  } catch (err) {
    console.warn('Server gallery fetch failed, checking client databases:', err);
  }

  // 2. Try IndexedDB
  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readonly');
    const store = tx.objectStore(GALLERY_META_STORE);
    const idbData = await new Promise<StoredGalleryPhoto[] | null>((resolve) => {
      const req = store.get('master_gallery_photos');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });

    if (idbData && Array.isArray(idbData) && idbData.length > 0) {
      idbData.forEach((p) => {
        if (p && p.id) mergedMap.set(p.id, p);
      });
    }
  } catch (err) {
    console.warn('IndexedDB gallery read failed:', err);
  }

  // 3. Try LocalStorage (both modern and legacy keys)
  for (const k of LEGACY_GALLERY_KEYS) {
    try {
      const local = localStorage.getItem(k);
      if (local) {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach((p: any) => {
            if (p && p.id && p.url) {
              mergedMap.set(p.id, {
                id: p.id,
                url: p.url,
                titleEn: p.titleEn || 'Campus Photograph',
                titleHi: p.titleHi || 'छायाचित्र',
                category: p.category || 'Campus & Infrastructure',
                captionEn: p.captionEn || '',
                captionHi: p.captionHi || '',
                date: p.date || 'Session 2026–27',
                location: p.location || 'EMRS Shahpur Campus',
                featured: p.featured,
                isCover: p.isCover,
                isCustom: p.isCustom,
                updatedAt: p.updatedAt || p.uploadedAt,
                mediaType: p.mediaType || (isVideoMediaUrl(p.url) ? 'video' : 'image'),
                thumbnailUrl: p.thumbnailUrl,
                duration: p.duration,
              });
            }
          });
        }
      }
    } catch {
      // ignore
    }
  }

  // 4. Overlay any Firestore photos recovered so far (even if partially seeded)
  if (fsGallery.photos.length > 0) {
    fsGallery.photos.forEach((p) => {
      if (p && p.id) {
        const existing = mergedMap.get(p.id);
        if (!existing || (p.updatedAt || 0) >= (existing.updatedAt || 0)) {
          mergedMap.set(p.id, p);
        }
      }
    });
  }

  const rawPhotos = Array.from(mergedMap.values());
  // Place custom and user-uploaded photos at the very top of the gallery grid
  const result = rawPhotos.sort((a, b) => {
    const isACustom = !!(a.isCustom || a.id.startsWith('photo-') || a.id.startsWith('custom-'));
    const isBCustom = !!(b.isCustom || b.id.startsWith('photo-') || b.id.startsWith('custom-'));
    if (isACustom && !isBCustom) return -1;
    if (!isACustom && isBCustom) return 1;
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });

  // Synchronize result to client caches & authenticated server disk
  syncGalleryToClientCaches(result);
  if (hasPortalAdminSession()) {
    portalApiFetch('/backend/gallery-photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ photos: result }),
    }).catch(() => {});
  }

  return result;
}

async function syncGalleryToClientCaches(photos: StoredGalleryPhoto[]): Promise<void> {
  // Save in IndexedDB and wait for transactions to commit cleanly
  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readwrite');
    tx.objectStore(GALLERY_META_STORE).put(photos, 'master_gallery_photos');

    const tx2 = db.transaction(GALLERY_STORE_NAME, 'readwrite');
    const store = tx2.objectStore(GALLERY_STORE_NAME);
    store.clear();
    photos.forEach((photo) => store.put(photo));

    await Promise.all([waitForTx(tx), waitForTx(tx2)]);
  } catch {
    // ignore
  }

  // Save in LocalStorage safely
  try {
    localStorage.setItem(PERMANENT_ALL_GALLERY_KEY, JSON.stringify(photos));
  } catch {
    // Do not wipe existing cache if over 5MB quota — IndexedDB already holds full list
  }
}

export async function savePermanentGalleryPhotos(
  photos: StoredGalleryPhoto[]
): Promise<StoredGalleryPhoto[]> {
  // Only compress/resolve images that actually need shrinking or `/uploads/` resolution
  // Never run canvas image compression on video entries!
  const processedPhotos: StoredGalleryPhoto[] = await Promise.all(
    photos.map(async (photo) => {
      const isVideo = isVideoMediaUrl(photo.url, photo.mediaType);
      if (isVideo) {
        let finalThumb = photo.thumbnailUrl;
        if (
          finalThumb &&
          (finalThumb.startsWith('/uploads/') ||
            (finalThumb.startsWith('data:image/') && finalThumb.length > 180_000))
        ) {
          finalThumb = await preparePermanentImageUrl(finalThumb);
        }
        return {
          ...photo,
          mediaType: 'video',
          ...(finalThumb ? { thumbnailUrl: finalThumb } : {}),
        };
      }

      const needsPrepare =
        photo.url.startsWith('/uploads/') ||
        (photo.url.startsWith('data:image/') && photo.url.length > 180_000);
      if (!needsPrepare) return photo;
      const permanentUrl = await preparePermanentImageUrl(photo.url);
      return { ...photo, url: permanentUrl };
    })
  );

  // 1. Save LOCAL-FIRST so UI & disk persist immediately without waiting on cloud backoff
  await syncGalleryToClientCaches(processedPhotos);

  try {
    await portalApiFetch('/backend/gallery-photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ photos: processedPhotos }),
    });
  } catch (err) {
    console.warn('Failed to save gallery photos to server cache:', err);
  }

  // 2. Dispatch update event immediately so all UI components reflect the saved gallery right away
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_gallery_photos_updated', { detail: processedPhotos })
    );
  }

  // 3. Sync to Cloud Firestore (protected by 5s fast timeout + 15m quota cooldown)
  let cloudSynced = false;
  try {
    cloudSynced = await syncGalleryPhotosToFirestore(processedPhotos, true);
    if (typeof localStorage !== 'undefined') {
      if (cloudSynced) {
        localStorage.removeItem(GALLERY_PENDING_SYNC_KEY);
      } else {
        localStorage.setItem(GALLERY_PENDING_SYNC_KEY, '1');
      }
    }
    emitCloudSyncStatus(cloudSynced);
  } catch (err) {
    console.warn('Firestore gallery save warning:', err);
    try {
      localStorage.setItem(GALLERY_PENDING_SYNC_KEY, '1');
    } catch {
      // ignore
    }
    emitCloudSyncStatus(false);
  }

  return processedPhotos;
}

export async function resetPermanentGalleryPhotos(
  defaultPhotos: StoredGalleryPhoto[]
): Promise<void> {
  try {
    await portalApiFetch('/backend/reset-gallery', {
      method: 'POST',
      headers: { ...getPortalAuthHeaders() },
    });
  } catch {
    // ignore
  }

  try {
    LEGACY_GALLERY_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }

  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readwrite');
    tx.objectStore(GALLERY_META_STORE).delete('master_gallery_photos');
    const tx2 = db.transaction(GALLERY_STORE_NAME, 'readwrite');
    tx2.objectStore(GALLERY_STORE_NAME).clear();
  } catch {
    // ignore
  }

  await savePermanentGalleryPhotos(defaultPhotos);
}

// ---------------------------------------------------------------------------
// 2. CAMPUS SNAPSHOT PERMANENT STORAGE
// ---------------------------------------------------------------------------

async function readLocalSnapshotCaches(): Promise<CampusSnapshotData | null> {
  // Check IndexedDB first (higher capacity than localStorage)
  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readonly');
    const store = tx.objectStore(GALLERY_META_STORE);
    const snap = await new Promise<CampusSnapshotData | null>((resolve) => {
      const req = store.get('campus_snapshot');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (snap && (snap.imageUrl || snap.titleEn)) {
      return snap;
    }
  } catch {
    // ignore
  }

  try {
    const local = localStorage.getItem(CAMPUS_SNAPSHOT_STORAGE_KEY) || localStorage.getItem('emrs_campus_snapshot');
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed && (parsed.imageUrl || parsed.titleEn)) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }

  try {
    const res = await portalApiFetch('/backend/campus-snapshot');
    if (res.ok) {
      const data = await res.json();
      if (data && data.snapshot && (data.snapshot.imageUrl || data.snapshot.titleEn)) {
        return data.snapshot;
      }
    }
  } catch {
    // ignore
  }

  return null;
}

export async function loadCampusSnapshot(
  defaults: CampusSnapshotData
): Promise<CampusSnapshotData> {
  const hasPendingSnapshotSync = getPendingFlag(SNAPSHOT_PENDING_SYNC_KEY);

  if (!hasPendingSnapshotSync) {
    try {
      const res = await portalApiFetch('/backend/campus-snapshot');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (
          data?.source === 'php' &&
          data?.snapshot &&
          (data.snapshot.imageUrl || data.snapshot.titleEn)
        ) {
          const mergedPhp = { ...defaults, ...data.snapshot };
          await syncSnapshotToClientCaches(mergedPhp);
          return mergedPhp;
        }
      }
    } catch {
      // ignore
    }
  }

  const localSnap = await readLocalSnapshotCaches();

  if (hasPendingSnapshotSync && localSnap) {
    return { ...defaults, ...localSnap };
  }

  // Try Cloud Firestore
  try {
    const fsSnapshot = await fetchCampusSnapshotFromFirestore();
    if (fsSnapshot && (fsSnapshot.imageUrl || fsSnapshot.titleEn)) {
      const fsUpdated = fsSnapshot.updatedAt || 0;
      const localUpdated = localSnap?.updatedAt || 0;
      // Ignore server default placeholder timestamp unless it matches a real edit
      const isServerPlaceholder = localSnap?.imageUrl === '/uploads/campus_snapshot_primary.jpg';
      if (!localSnap || isServerPlaceholder || fsUpdated >= localUpdated) {
        const merged = { ...defaults, ...fsSnapshot };
        await syncSnapshotToClientCaches(merged);
        return merged;
      }
      return { ...defaults, ...localSnap };
    }
  } catch {
    // ignore
  }

  if (localSnap) {
    await syncSnapshotToClientCaches(localSnap);
    return { ...defaults, ...localSnap };
  }

  return defaults;
}

async function syncSnapshotToClientCaches(data: CampusSnapshotData): Promise<void> {
  try {
    localStorage.setItem(CAMPUS_SNAPSHOT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }

  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readwrite');
    tx.objectStore(GALLERY_META_STORE).put(data, 'campus_snapshot');
    await waitForTx(tx);
  } catch {
    // ignore
  }
}

export async function saveCampusSnapshot(
  data: CampusSnapshotData
): Promise<CampusSnapshotData> {
  const finalImageUrl = await preparePermanentImageUrl(data.imageUrl);

  const payload: CampusSnapshotData = {
    ...data,
    imageUrl: finalImageUrl,
    updatedAt: Date.now(),
  };

  // 1. Mark pending BEFORE async cloud calls so quick reloads never overwrite with stale cloud data
  setPendingFlag(SNAPSHOT_PENDING_SYNC_KEY, true);
  await syncSnapshotToClientCaches(payload);

  try {
    await portalApiFetch('/backend/campus-snapshot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ snapshot: payload }),
    });
  } catch (err) {
    console.warn('Failed to save snapshot to server cache:', err);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_campus_snapshot_updated', { detail: payload })
    );
  }

  // 2. Save permanently to Cloud Firestore
  try {
    const synced = await saveCampusSnapshotToFirestore(payload);
    setPendingFlag(SNAPSHOT_PENDING_SYNC_KEY, !synced);
    emitCloudSyncStatus(synced);
  } catch (err) {
    console.warn('Firestore campus snapshot save warning:', err);
    setPendingFlag(SNAPSHOT_PENDING_SYNC_KEY, true);
    emitCloudSyncStatus(false);
  }

  return payload;
}

export async function restoreOfficialCampusSnapshot(
  defaults: CampusSnapshotData
): Promise<CampusSnapshotData> {
  let restored: CampusSnapshotData = {
    ...defaults,
    imageUrl: campusSnapshotImg,
    updatedAt: Date.now(),
  };

  try {
    const res = await portalApiFetch('/backend/reset-campus-snapshot', {
      method: 'POST',
      headers: { ...getPortalAuthHeaders() },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.snapshot) {
        const resolvedUrl = await preparePermanentImageUrl(data.snapshot.imageUrl || campusSnapshotImg);
        restored = {
          ...defaults,
          ...data.snapshot,
          imageUrl: resolvedUrl || campusSnapshotImg,
          updatedAt: Date.now(),
        };
      }
    }
  } catch (err) {
    console.warn('Failed to call reset campus snapshot endpoint:', err);
  }

  setPendingFlag(SNAPSHOT_PENDING_SYNC_KEY, true);
  await syncSnapshotToClientCaches(restored);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_campus_snapshot_updated', { detail: restored })
    );
  }

  try {
    const synced = await saveCampusSnapshotToFirestore(restored);
    setPendingFlag(SNAPSHOT_PENDING_SYNC_KEY, !synced);
    emitCloudSyncStatus(synced);
  } catch {
    setPendingFlag(SNAPSHOT_PENDING_SYNC_KEY, true);
    emitCloudSyncStatus(false);
  }

  return restored;
}

export async function resetCampusSnapshot(
  defaults: CampusSnapshotData
): Promise<CampusSnapshotData> {
  return restoreOfficialCampusSnapshot(defaults);
}

// ---------------------------------------------------------------------------
// 3. FACULTY PASSPORT PHOTOS & CUSTOM FACULTY MEMBERS PERMANENT STORAGE
// ---------------------------------------------------------------------------

async function readLocalFacultyPhotos(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};

  LEGACY_FACULTY_KEYS.forEach((k) => {
    try {
      const local = localStorage.getItem(k);
      if (local) {
        const parsed = JSON.parse(local);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          Object.assign(result, parsed);
        }
      }
    } catch {
      // ignore
    }
  });

  try {
    const db = await openPortalDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const photosFromIDB = await new Promise<Record<string, string>>((resolve) => {
      const records: Record<string, string> = {};
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          if (cursor.key !== LOGO_IDB_KEY) {
            records[cursor.key as string] = cursor.value as string;
          }
          cursor.continue();
        } else {
          resolve(records);
        }
      };
      cursorReq.onerror = () => resolve({});
    });
    Object.assign(result, photosFromIDB);
  } catch {
    // ignore
  }

  try {
    const res = await portalApiFetch('/backend/faculty-photos');
    if (res.ok) {
      const data = await res.json();
      if (data && data.facultyPhotos && typeof data.facultyPhotos === 'object') {
        Object.assign(result, data.facultyPhotos as Record<string, string>);
      }
    }
  } catch {
    // ignore
  }

  return result;
}

/**
 * Load all permanently saved faculty photos.
 * Respects pending local uploads/deletions so newer local edits are never overwritten by stale Firestore data.
 */
export async function loadAllFacultyPhotos(): Promise<Record<string, string>> {
  const hasPendingFaculty = getPendingFlag(FACULTY_PENDING_SYNC_KEY);
  const wasClearedLocally = getPendingFlag(FACULTY_CLEARED_KEY);
  const deletedIds = getIdSet(FACULTY_DELETED_IDS_KEY);

  let phpAuthoritative: Record<string, string> | null = null;
  if (!hasPendingFaculty && !wasClearedLocally) {
    try {
      const res = await portalApiFetch('/backend/faculty-photos');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data?.source === 'php' && data?.hasRecord && data.facultyPhotos && typeof data.facultyPhotos === 'object') {
          phpAuthoritative = data.facultyPhotos as Record<string, string>;
        }
      }
    } catch {
      // ignore
    }
  }

  if (phpAuthoritative !== null) {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(phpAuthoritative));
    } catch {
      // ignore
    }
    return phpAuthoritative;
  }

  const localResult = await readLocalFacultyPhotos();
  let result: Record<string, string> = {};

  let fsPhotos: Record<string, string> = {};
  try {
    const fetched = await fetchFacultyPhotosFromFirestore();
    if (fetched && typeof fetched === 'object') {
      fsPhotos = fetched;
    }
  } catch {
    // ignore
  }

  if (hasPendingFaculty || wasClearedLocally) {
    // If cleared locally while cloud quota exhausted, start only from local additions since clear
    if (!wasClearedLocally) {
      Object.assign(result, fsPhotos);
    }
    Object.assign(result, localResult);
  } else {
    Object.assign(result, localResult, fsPhotos);
  }

  // Remove any explicitly deleted IDs pending cloud sync
  deletedIds.forEach((id) => {
    delete result[id];
  });

  // Purge any old stock placeholder portraits so only manually uploaded photos are kept
  let hasOldStock = false;
  Object.keys(result).forEach((id) => {
    if (isStockPhoto(result[id])) {
      delete result[id];
      hasOldStock = true;
    }
  });

  if (hasOldStock && hasPortalAdminSession()) {
    portalApiFetch('/backend/faculty-photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ facultyPhotos: result, replaceAll: true }),
    }).catch(() => {});
  }

  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }

  return result;
}

/**
 * Permanently save/update a single faculty photo
 */
export async function saveFacultyPhoto(
  facultyId: string,
  photoDataUrl: string
): Promise<string> {
  const finalUrl = await preparePermanentImageUrl(photoDataUrl, 90_000);

  setPendingFlag(FACULTY_PENDING_SYNC_KEY, true);
  const deletedIds = getIdSet(FACULTY_DELETED_IDS_KEY);
  deletedIds.delete(facultyId);
  saveIdSet(FACULTY_DELETED_IDS_KEY, deletedIds);

  // 1. Save in IndexedDB & await commit
  try {
    const db = await openPortalDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(finalUrl, facultyId);
    await waitForTx(tx);
  } catch (e) {
    console.warn('IDB faculty photo save error:', e);
  }

  // 2. Merge with existing photos and save in LocalStorage
  const all = await loadAllFacultyPhotos();
  all[facultyId] = finalUrl;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(all));
  } catch (e) {
    console.warn('LocalStorage faculty photo save error:', e);
  }

  // 3. Save to server cache
  try {
    await portalApiFetch('/backend/faculty-photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ facultyPhotos: all, replaceAll: true }),
    });
  } catch (e) {
    console.warn('Server faculty photos save error:', e);
  }

  // 4. Dispatch broadcast event so UI updates immediately
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_faculty_photos_updated', {
        detail: { facultyId, photoUrl: finalUrl, all },
      })
    );
  }

  // 5. Save permanently in Cloud Firestore
  try {
    const synced = await saveFacultyPhotoToFirestore(facultyId, finalUrl, true);
    if (synced) {
      setPendingFlag(FACULTY_PENDING_SYNC_KEY, false);
      setPendingFlag(FACULTY_CLEARED_KEY, false);
    }
    emitCloudSyncStatus(synced);
  } catch (e) {
    console.warn('Firestore faculty photo save warning:', e);
    emitCloudSyncStatus(false);
  }

  return finalUrl;
}

/**
 * Clear all faculty photos permanently across Firestore, server cache, IndexedDB, and LocalStorage
 */
export async function clearAllFacultyPhotos(): Promise<void> {
  setPendingFlag(FACULTY_PENDING_SYNC_KEY, true);
  setPendingFlag(FACULTY_CLEARED_KEY, true);

  try {
    LEGACY_FACULTY_KEYS.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // ignore
  }

  try {
    const db = await openPortalDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    // Preserve custom logo entry while clearing faculty passport entries
    const req = store.openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        if (cursor.key !== LOGO_IDB_KEY) {
          cursor.delete();
        }
        cursor.continue();
      }
    };
    await waitForTx(tx);
  } catch {
    // ignore
  }

  try {
    await portalApiFetch('/backend/clear-faculty-photos', {
      method: 'POST',
      headers: { ...getPortalAuthHeaders() },
    });
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_faculty_photos_updated', {
        detail: { facultyId: '__all__', photoUrl: null, all: {} },
      })
    );
  }

  try {
    const cleared = await clearAllFacultyPhotosInFirestore();
    if (cleared) {
      setPendingFlag(FACULTY_PENDING_SYNC_KEY, false);
      setPendingFlag(FACULTY_CLEARED_KEY, false);
      saveIdSet(FACULTY_DELETED_IDS_KEY, new Set());
    }
    emitCloudSyncStatus(cleared);
  } catch {
    emitCloudSyncStatus(false);
  }
}

export async function deleteFacultyPhoto(facultyId: string): Promise<void> {
  setPendingFlag(FACULTY_PENDING_SYNC_KEY, true);
  const deletedIds = getIdSet(FACULTY_DELETED_IDS_KEY);
  deletedIds.add(facultyId);
  saveIdSet(FACULTY_DELETED_IDS_KEY, deletedIds);

  try {
    const db = await openPortalDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(facultyId);
    await waitForTx(tx);
  } catch {
    // ignore
  }

  const all = await loadAllFacultyPhotos();
  delete all[facultyId];
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }

  try {
    await portalApiFetch(`/backend/faculty-photos/${encodeURIComponent(facultyId)}`, {
      method: 'DELETE',
      headers: { ...getPortalAuthHeaders() },
    });
    await portalApiFetch('/backend/faculty-photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ facultyPhotos: all, replaceAll: true }),
    });
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_faculty_photos_updated', {
        detail: { facultyId, photoUrl: null, all },
      })
    );
  }

  try {
    const deleted = await deleteFacultyPhotoFromFirestore(facultyId);
    if (deleted) {
      const remaining = getIdSet(FACULTY_DELETED_IDS_KEY);
      remaining.delete(facultyId);
      saveIdSet(FACULTY_DELETED_IDS_KEY, remaining);
      if (remaining.size === 0) setPendingFlag(FACULTY_PENDING_SYNC_KEY, false);
    }
    emitCloudSyncStatus(deleted);
  } catch {
    emitCloudSyncStatus(false);
  }
}

export async function loadCustomFacultyMembers(): Promise<CustomFacultyMember[]> {
  const memberMap = new Map<string, CustomFacultyMember>();
  const deletedIds = getIdSet(CUSTOM_FACULTY_DELETED_IDS_KEY);

  // 0. Check Hostinger PHP backend first if explicitly saved
  try {
    const res = await portalApiFetch('/backend/custom-faculty');
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data?.source === 'php' && data?.hasRecord && Array.isArray(data.customFaculty)) {
        const phpMembers = (data.customFaculty as CustomFacultyMember[]).filter(
          (m) => m && m.id && !deletedIds.has(m.id)
        );
        try {
          localStorage.setItem(CUSTOM_FACULTY_STORAGE_KEY, JSON.stringify(phpMembers));
        } catch {
          // ignore
        }
        return phpMembers;
      }
      if (Array.isArray(data?.customFaculty)) {
        data.customFaculty.forEach((m: CustomFacultyMember) => {
          if (m && m.id && !deletedIds.has(m.id)) memberMap.set(m.id, m);
        });
      }
    }
  } catch {
    // ignore
  }

  // 1. Fetch Cloud Firestore records
  let fsMembers: CustomFacultyMember[] = [];
  try {
    fsMembers = await fetchCustomFacultyFromFirestore();
  } catch {
    // ignore
  }
  fsMembers.forEach((m) => {
    if (m && m.id && !deletedIds.has(m.id)) memberMap.set(m.id, m);
  });

  LEGACY_CUSTOM_FACULTY_KEYS.forEach((k) => {
    try {
      const local = localStorage.getItem(k);
      if (local) {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) {
          parsed.forEach((m) => {
            if (m && m.id && !deletedIds.has(m.id)) memberMap.set(m.id, m);
          });
        }
      }
    } catch {
      // ignore
    }
  });

  const result = Array.from(memberMap.values());
  try {
    localStorage.setItem(CUSTOM_FACULTY_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }

  return result;
}

export async function saveCustomFacultyMember(
  member: CustomFacultyMember
): Promise<CustomFacultyMember> {
  const photo = member.photoUrl ? await preparePermanentImageUrl(member.photoUrl, 90_000) : undefined;

  const prepared: CustomFacultyMember = {
    ...member,
    photoUrl: photo,
  };

  const deletedIds = getIdSet(CUSTOM_FACULTY_DELETED_IDS_KEY);
  deletedIds.delete(prepared.id);
  saveIdSet(CUSTOM_FACULTY_DELETED_IDS_KEY, deletedIds);

  const current = await loadCustomFacultyMembers();
  const idMap = new Map(current.map((m) => [m.id, m]));
  idMap.set(prepared.id, prepared);
  const updatedList = Array.from(idMap.values());

  // Save to LocalStorage & server cache first
  try {
    localStorage.setItem(CUSTOM_FACULTY_STORAGE_KEY, JSON.stringify(updatedList));
  } catch {
    // ignore
  }

  try {
    await portalApiFetch('/backend/custom-faculty', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ customFaculty: updatedList }),
    });
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_custom_faculty_updated', { detail: updatedList })
    );
  }

  // Also sync photo in faculty photos store
  if (photo) {
    await saveFacultyPhoto(prepared.id, photo);
  }

  // Save to Cloud Firestore
  try {
    const synced = await saveCustomFacultyToFirestore(prepared);
    emitCloudSyncStatus(synced);
  } catch (err) {
    console.warn('Firestore custom faculty save warning:', err);
    emitCloudSyncStatus(false);
  }

  return prepared;
}

export async function deleteCustomFacultyMember(memberId: string): Promise<void> {
  const deletedIds = getIdSet(CUSTOM_FACULTY_DELETED_IDS_KEY);
  deletedIds.add(memberId);
  saveIdSet(CUSTOM_FACULTY_DELETED_IDS_KEY, deletedIds);

  const current = await loadCustomFacultyMembers();
  const filtered = current.filter((m) => m.id !== memberId);

  try {
    localStorage.setItem(CUSTOM_FACULTY_STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // ignore
  }

  try {
    await portalApiFetch('/backend/custom-faculty', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ customFaculty: filtered }),
    });
  } catch {
    // ignore
  }

  await deleteFacultyPhoto(memberId);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('emrs_custom_faculty_updated', { detail: filtered })
    );
  }

  try {
    const deleted = await deleteCustomFacultyFromFirestore(memberId);
    if (deleted) {
      const remaining = getIdSet(CUSTOM_FACULTY_DELETED_IDS_KEY);
      remaining.delete(memberId);
      saveIdSet(CUSTOM_FACULTY_DELETED_IDS_KEY, remaining);
    }
    emitCloudSyncStatus(deleted);
  } catch {
    emitCloudSyncStatus(false);
  }
}

// ---------------------------------------------------------------------------
// 4. CUSTOM SCHOOL EMBLEM / LOGO PERMANENT STORAGE
// ---------------------------------------------------------------------------

async function readLocalLogo(): Promise<string | null> {
  try {
    const db = await openPortalDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const idbLogo = await new Promise<string | null>((resolve) => {
      const req = store.get(LOGO_IDB_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (idbLogo) return idbLogo;
  } catch {
    // ignore
  }

  try {
    const local = localStorage.getItem(LOGO_STORAGE_KEY) || localStorage.getItem('custom_logo');
    if (local) return local;
  } catch {
    // ignore
  }

  try {
    const res = await portalApiFetch('/backend/custom-logo');
    if (res.ok) {
      const data = await res.json();
      if (data && data.logo) return data.logo;
    }
  } catch {
    // ignore
  }

  return null;
}

export async function loadCustomLogo(): Promise<string | null> {
  if (getPendingFlag(LOGO_CLEARED_KEY)) {
    return null;
  }

  if (getPendingFlag(LOGO_PENDING_SYNC_KEY)) {
    const localLogo = await readLocalLogo();
    if (localLogo) return localLogo;
  }

  // Check Hostinger PHP backend first if explicitly saved
  try {
    const res = await portalApiFetch('/backend/custom-logo');
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data?.source === 'php' && data?.hasLogoRecord) {
        if (data.logo) {
          try {
            localStorage.setItem(LOGO_STORAGE_KEY, data.logo);
          } catch {
            // ignore
          }
          return data.logo;
        }
        return null;
      }
    }
  } catch {
    // ignore
  }

  // Try Cloud Firestore
  try {
    const fsLogo = await fetchCustomLogoFromFirestore();
    if (fsLogo) {
      try {
        localStorage.setItem(LOGO_STORAGE_KEY, fsLogo);
      } catch {
        // ignore
      }
      return fsLogo;
    }
  } catch {
    // ignore
  }

  return readLocalLogo();
}

export async function saveCustomLogo(logoDataUrlOrLink: string): Promise<string> {
  const finalUrl = await preparePermanentImageUrl(logoDataUrlOrLink);

  setPendingFlag(LOGO_CLEARED_KEY, false);
  setPendingFlag(LOGO_PENDING_SYNC_KEY, true);

  // 1. LocalStorage + IndexedDB + server cache first
  try {
    localStorage.setItem(LOGO_STORAGE_KEY, finalUrl);
  } catch {
    // ignore
  }

  try {
    const db = await openPortalDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(finalUrl, LOGO_IDB_KEY);
    await waitForTx(tx);
  } catch {
    // ignore
  }

  try {
    await portalApiFetch('/backend/custom-logo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ logo: finalUrl }),
    });
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('emrs_logo_updated', { detail: finalUrl }));
  }

  // 2. Save permanently to Cloud Firestore
  try {
    const synced = await saveCustomLogoToFirestore(finalUrl);
    if (synced) setPendingFlag(LOGO_PENDING_SYNC_KEY, false);
    emitCloudSyncStatus(synced);
  } catch (err) {
    console.warn('Firestore custom logo save warning:', err);
    emitCloudSyncStatus(false);
  }

  return finalUrl;
}

export async function deleteCustomLogo(): Promise<void> {
  setPendingFlag(LOGO_CLEARED_KEY, true);
  setPendingFlag(LOGO_PENDING_SYNC_KEY, true);

  try {
    await portalApiFetch('/backend/custom-logo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ logo: null }),
    });
  } catch {
    // ignore
  }

  try {
    localStorage.removeItem(LOGO_STORAGE_KEY);
  } catch {
    // ignore
  }

  try {
    const db = await openPortalDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(LOGO_IDB_KEY);
    await waitForTx(tx);
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('emrs_logo_updated', { detail: null }));
  }

  try {
    const deleted = await deleteCustomLogoFromFirestore();
    if (deleted) {
      setPendingFlag(LOGO_CLEARED_KEY, false);
      setPendingFlag(LOGO_PENDING_SYNC_KEY, false);
    }
    emitCloudSyncStatus(deleted);
  } catch {
    emitCloudSyncStatus(false);
  }
}

// ---------------------------------------------------------------------------
// 4b. FRONT-PAGE HERO BACKGROUND IMAGE PERMANENT STORAGE
// ---------------------------------------------------------------------------

export async function loadHeroBackground(): Promise<string | null> {
  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readonly');
    const store = tx.objectStore(GALLERY_META_STORE);
    const idbVal = await new Promise<string | null>((resolve) => {
      const req = store.get(HERO_BG_IDB_KEY);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => resolve(null);
    });
    if (idbVal) return idbVal;
  } catch {
    // ignore
  }

  try {
    const local = localStorage.getItem(HERO_BG_STORAGE_KEY);
    if (local) return local;
  } catch {
    // ignore
  }

  try {
    const res = await portalApiFetch('/backend/hero-background');
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.url === 'string' && data.url) {
        return data.url;
      }
    }
  } catch {
    // ignore
  }

  return null;
}

export async function saveHeroBackground(imageUrl: string): Promise<string> {
  const preparedUrl = await preparePermanentImageUrl(imageUrl, 360_000);

  try {
    localStorage.setItem(HERO_BG_STORAGE_KEY, preparedUrl);
  } catch {
    // ignore
  }

  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readwrite');
    tx.objectStore(GALLERY_META_STORE).put(preparedUrl, HERO_BG_IDB_KEY);
    await waitForTx(tx);
  } catch {
    // ignore
  }

  try {
    await portalApiFetch('/backend/hero-background', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ url: preparedUrl }),
    });
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('emrs_hero_bg_updated', { detail: preparedUrl }));
  }

  return preparedUrl;
}

export async function resetHeroBackground(): Promise<void> {
  try {
    localStorage.removeItem(HERO_BG_STORAGE_KEY);
  } catch {
    // ignore
  }

  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readwrite');
    tx.objectStore(GALLERY_META_STORE).delete(HERO_BG_IDB_KEY);
    await waitForTx(tx);
  } catch {
    // ignore
  }

  try {
    await portalApiFetch('/backend/hero-background', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ url: null }),
    });
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('emrs_hero_bg_updated', { detail: null }));
  }
}

// ---------------------------------------------------------------------------
// 5. GALLERY SECTION METADATA PERMANENT STORAGE
// ---------------------------------------------------------------------------

export async function loadGallerySectionMeta(
  defaults: GallerySectionMeta
): Promise<GallerySectionMeta> {
  let serverMeta: GallerySectionMeta | null = null;
  let isPhpMeta = false;
  try {
    const res = await portalApiFetch('/backend/gallery-meta');
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data?.meta && data.meta.titleEn) {
        serverMeta = data.meta as GallerySectionMeta;
        isPhpMeta = data.source === 'php';
      }
    }
  } catch {
    // ignore
  }

  if (isPhpMeta && serverMeta) {
    try {
      localStorage.setItem(GALLERY_META_STORAGE_KEY, JSON.stringify(serverMeta));
    } catch {
      // ignore
    }
    return serverMeta;
  }

  // 0. Try Cloud Firestore first
  try {
    const fsMeta = await fetchGalleryMetaFromFirestore();
    if (fsMeta && fsMeta.titleEn) {
      try {
        localStorage.setItem(GALLERY_META_STORAGE_KEY, JSON.stringify(fsMeta));
      } catch {
        // ignore
      }
      return fsMeta;
    }
  } catch {
    // ignore
  }

  // 1. Try server
  if (serverMeta) {
    try {
      localStorage.setItem(GALLERY_META_STORAGE_KEY, JSON.stringify(serverMeta));
    } catch {
      // ignore
    }
    return serverMeta;
  }

  // 2. Try LocalStorage
  try {
    const local = localStorage.getItem(GALLERY_META_STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed && parsed.titleEn) return parsed;
    }
  } catch {
    // ignore
  }

  // 3. Try IndexedDB
  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readonly');
    const store = tx.objectStore(GALLERY_META_STORE);
    const meta = await new Promise<GallerySectionMeta | null>((resolve) => {
      const req = store.get('section_meta');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (meta && meta.titleEn) return meta;
  } catch {
    // ignore
  }

  return defaults;
}

export async function saveGallerySectionMeta(
  meta: GallerySectionMeta
): Promise<void> {
  // 1. LocalStorage + IndexedDB + server cache first
  try {
    localStorage.setItem(GALLERY_META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }

  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readwrite');
    tx.objectStore(GALLERY_META_STORE).put(meta, 'section_meta');
  } catch {
    // ignore
  }

  try {
    await portalApiFetch('/backend/gallery-meta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getPortalAuthHeaders() },
      body: JSON.stringify({ meta }),
    });
  } catch {
    // ignore
  }

  // 2. Cloud Firestore
  try {
    const synced = await saveGalleryMetaToFirestore(meta);
    emitCloudSyncStatus(synced);
  } catch (err) {
    console.warn('Firestore gallery meta save warning:', err);
    emitCloudSyncStatus(false);
  }
}

export async function resetGallerySectionMeta(
  defaults: GallerySectionMeta
): Promise<void> {
  try {
    localStorage.removeItem(GALLERY_META_STORAGE_KEY);
  } catch {
    // ignore
  }
  try {
    const db = await openPortalDB();
    const tx = db.transaction(GALLERY_META_STORE, 'readwrite');
    tx.objectStore(GALLERY_META_STORE).delete('section_meta');
  } catch {
    // ignore
  }
  await saveGallerySectionMeta(defaults);
}

// ---------------------------------------------------------------------------
// LEGACY COMPATIBILITY HELPERS
// ---------------------------------------------------------------------------

export async function loadCustomGalleryPhotos(): Promise<CustomGalleryPhoto[]> {
  const all = await loadPermanentGalleryPhotos([]);
  return all
    .filter((p) => p.isCustom)
    .map((p) => ({
      id: p.id,
      url: p.url,
      titleEn: p.titleEn,
      titleHi: p.titleHi,
      category: p.category,
      captionEn: p.captionEn,
      captionHi: p.captionHi,
      date: p.date,
      location: p.location,
      uploadedAt: p.updatedAt || Date.now(),
    }));
}

export async function saveCustomGalleryPhoto(photo: CustomGalleryPhoto): Promise<void> {
  const current = await loadPermanentGalleryPhotos([]);
  const item: StoredGalleryPhoto = {
    id: photo.id,
    url: photo.url,
    titleEn: photo.titleEn,
    titleHi: photo.titleHi,
    category: photo.category,
    captionEn: photo.captionEn || '',
    captionHi: photo.captionHi || '',
    date: photo.date || 'Session 2026–27',
    location: photo.location || 'EMRS Shahpur Campus',
    isCustom: true,
    updatedAt: photo.uploadedAt,
  };
  await savePermanentGalleryPhotos([item, ...current.filter((c) => c.id !== item.id)]);
}

export async function deleteCustomGalleryPhoto(photoId: string): Promise<void> {
  const current = await loadPermanentGalleryPhotos([]);
  await savePermanentGalleryPhotos(current.filter((c) => c.id !== photoId));
}
