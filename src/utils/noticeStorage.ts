import { NoticeItem, Language } from '../data/schoolData';
import { getPortalAuthHeaders } from '../lib/firebase';
import { portalApiFetch, getResolvedApiUrl, toPhpRouterUrl } from '../lib/portalApi';
import {
  fetchNoticesFromFirestore,
  syncNoticesToFirestore,
  reassembleNoticeFileFromFirestore,
  compressDataUrlForFirestore,
} from './firestorePortalSync';

const LOCAL_STORAGE_KEY = 'emrs_notices_data';
const NOTICES_PENDING_SYNC_KEY = 'emrs_notices_pending_sync';

function safeCacheNoticesToLocalStorage(notices: NoticeItem[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notices));
  } catch {
    // Strip large inline data: URLs from localStorage cache if quota exceeded (Firestore holds the full files)
    try {
      const compact = notices.map((n) =>
        n.attachmentUrl && n.attachmentUrl.startsWith('data:') && n.attachmentUrl.length > 150_000
          ? { ...n, attachmentUrl: `firestore-chunked://${n.id}` }
          : n
      );
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore localStorage quota error
    }
  }
}

/**
 * Load notices from Cloud Firestore first, falling back to server cache, localStorage, and defaults.
 */
export async function loadNotices(defaultNotices: NoticeItem[]): Promise<NoticeItem[]> {
  let hasPendingSync = false;
  try {
    hasPendingSync =
      typeof localStorage !== 'undefined' &&
      localStorage.getItem(NOTICES_PENDING_SYNC_KEY) === '1';
  } catch {
    hasPendingSync = false;
  }

  let serverPayload: { notices?: NoticeItem[] | null; resetToDefaults?: boolean; source?: string } | null = null;
  try {
    const res = await portalApiFetch('/backend/notices');
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      serverPayload = await res.json();
    }
  } catch (err) {
    console.warn('Could not fetch notices from server:', err);
  }

  // If Hostinger PHP backend has explicitly saved or reset notices, honor it directly
  if (serverPayload?.source === 'php' && !hasPendingSync) {
    if (serverPayload.resetToDefaults) {
      safeCacheNoticesToLocalStorage(defaultNotices);
      return defaultNotices;
    }
    if (Array.isArray(serverPayload.notices) && serverPayload.notices.length > 0) {
      safeCacheNoticesToLocalStorage(serverPayload.notices);
      return serverPayload.notices;
    }
  }

  let fsResult: { notices: NoticeItem[]; seeded: boolean } = { notices: [], seeded: false };

  try {
    fsResult = await fetchNoticesFromFirestore();
    if (fsResult.seeded && !hasPendingSync) {
      safeCacheNoticesToLocalStorage(fsResult.notices);
      return fsResult.notices;
    }
  } catch (err) {
    console.warn('Firestore notices fetch fallback:', err);
  }

  if (hasPendingSync) {
    try {
      const local = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
  }

  if (serverPayload && Array.isArray(serverPayload.notices) && serverPayload.notices.length > 0) {
    safeCacheNoticesToLocalStorage(serverPayload.notices);
    return serverPayload.notices;
  }

  // Fallback to localStorage
  try {
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }

  if (fsResult.notices.length > 0) {
    safeCacheNoticesToLocalStorage(fsResult.notices);
    return fsResult.notices;
  }

  return defaultNotices;
}

/**
 * Save notices permanently to localStorage, local cache server, and Cloud Firestore.
 */
export async function saveNotices(notices: NoticeItem[]): Promise<boolean> {
  // 1. Always store local cache & update UI immediately first
  safeCacheNoticesToLocalStorage(notices);
  window.dispatchEvent(new CustomEvent('emrs-notices-updated', { detail: notices }));

  // 2. Save to local server cache
  try {
    await portalApiFetch('/backend/notices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getPortalAuthHeaders(),
      },
      body: JSON.stringify({ notices }),
    });
  } catch (err) {
    console.warn('Server notices cache save warning:', err);
  }

  // 3. Sync to Cloud Firestore (protected by 5s timeout & 15m quota cooldown)
  try {
    const cloudSynced = await syncNoticesToFirestore(notices, true);
    if (typeof localStorage !== 'undefined') {
      if (cloudSynced) {
        localStorage.removeItem(NOTICES_PENDING_SYNC_KEY);
      } else {
        localStorage.setItem(NOTICES_PENDING_SYNC_KEY, '1');
      }
    }
    if (cloudSynced) {
      window.dispatchEvent(
        new CustomEvent('emrs_cloud_sync_status', { detail: { synced: true } })
      );
    }
  } catch (err) {
    console.error('Firestore notices save error:', err);
    try {
      localStorage.setItem(NOTICES_PENDING_SYNC_KEY, '1');
    } catch {
      // ignore
    }
  }

  return true;
}

/**
 * Reset notices back to official defaults.
 */
export async function resetNotices(defaultNotices: NoticeItem[]): Promise<NoticeItem[]> {
  try {
    await portalApiFetch('/backend/reset-notices', {
      method: 'POST',
      headers: { ...getPortalAuthHeaders() },
    });
  } catch (err) {
    console.warn('Failed to call reset-notices on server:', err);
  }

  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem(NOTICES_PENDING_SYNC_KEY);
  } catch {
    // ignore
  }

  window.dispatchEvent(new CustomEvent('emrs-notices-updated', { detail: defaultNotices }));

  try {
    const synced = await syncNoticesToFirestore(defaultNotices, true);
    if (synced) {
      window.dispatchEvent(
        new CustomEvent('emrs_cloud_sync_status', { detail: { synced: true } })
      );
    } else {
      localStorage.setItem(NOTICES_PENDING_SYNC_KEY, '1');
    }
  } catch (err) {
    console.warn('Failed to reset notices in Firestore:', err);
  }

  return defaultNotices;
}

/**
 * Prepare a notice attachment (PDF, Excel, Image, Word document) as a permanent self-contained data URL
 * so Firestore persists the actual file bytes across container restarts.
 */
export async function uploadNoticeFile(
  base64Data: string,
  filename: string
): Promise<{ url: string; friendlySize: string; ext: string } | null> {
  const ext = filename.split('.').pop()?.toLowerCase() || 'pdf';
  let finalDataUrl = base64Data;

  if (base64Data.startsWith('data:image/')) {
    finalDataUrl = await compressDataUrlForFirestore(base64Data);
  }

  const approxBytes = Math.round((finalDataUrl.length * 3) / 4);
  const sizeInKB = Math.round(approxBytes / 1024);
  const friendlySize =
    sizeInKB > 1024
      ? `${(sizeInKB / 1024).toFixed(1)} MB (${ext.toUpperCase()})`
      : `${Math.max(1, sizeInKB)} KB (${ext.toUpperCase()})`;

  return {
    url: finalDataUrl,
    friendlySize,
    ext,
  };
}

/**
 * Safely converts a base64 Data URL to a native binary Blob
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binaryStr = atob(parts[1]);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Triggers a browser download using a verified binary Blob
 */
export function triggerBlobDownload(blob: Blob, filename: string) {
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
}

/**
 * Helper to download or open any notice file.
 * Handles server URLs, external links, data URLs, or generates an official printable circular PDF if none uploaded yet.
 */
export async function downloadOrOpenNoticeFile(notice: NoticeItem, lang: Language) {
  // Determine clean file extension
  let cleanExt = 'pdf';
  if (notice.fileType === 'excel' || notice.attachmentUrl?.endsWith('.xlsx') || notice.attachmentUrl?.endsWith('.xls')) {
    cleanExt = 'xlsx';
  } else if (notice.fileType === 'image' || notice.attachmentUrl?.match(/\.(png|jpe?g|webp|svg)$/i)) {
    cleanExt = notice.attachmentUrl?.split('.').pop()?.toLowerCase() || 'jpg';
  } else if (notice.fileType === 'doc' || notice.attachmentUrl?.endsWith('.docx') || notice.attachmentUrl?.endsWith('.doc')) {
    cleanExt = notice.attachmentUrl?.endsWith('.doc') ? 'doc' : 'docx';
  }

  let downloadName = notice.attachmentFileName || `${notice.memoNo.replace(/[^a-zA-Z0-9_-]/g, '_')}_Official_Circular`;
  if (!downloadName.toLowerCase().endsWith(`.${cleanExt}`)) {
    const baseWithoutExt = downloadName.replace(/\.[a-zA-Z0-9]+$/, '');
    downloadName = `${baseWithoutExt}.${cleanExt}`;
  }

  if (notice.attachmentUrl) {
    // 0. If it's a chunked file stored permanently in Cloud Firestore
    if (notice.attachmentUrl.startsWith('firestore-chunked://')) {
      try {
        const reassembled = await reassembleNoticeFileFromFirestore(notice.id);
        if (reassembled) {
          const blob = dataUrlToBlob(reassembled);
          triggerBlobDownload(blob, downloadName);
          return;
        }
      } catch (err) {
        console.error('Failed to download chunked notice attachment:', err);
      }
    }

    // 1. If it's a data URL (base64 string): convert directly in memory (avoids 414 URI Too Long)
    if (notice.attachmentUrl.startsWith('data:')) {
      try {
        const blob = dataUrlToBlob(notice.attachmentUrl);
        triggerBlobDownload(blob, downloadName);
        return;
      } catch (err) {
        console.error('Failed to parse base64 notice attachment:', err);
      }
    }

    // 2. If it's an external web link
    if (notice.attachmentUrl.startsWith('http://') || notice.attachmentUrl.startsWith('https://')) {
      window.open(notice.attachmentUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    // 3. If it's a server file (/uploads/...): fetch binary through download API
    if (notice.attachmentUrl.startsWith('/uploads/')) {
      try {
        const downloadApiUrl = `/backend/download-file?url=${encodeURIComponent(notice.attachmentUrl)}&name=${encodeURIComponent(downloadName)}`;
        let res = await fetch(getResolvedApiUrl(downloadApiUrl));
        let contentType = res.headers.get('content-type') || '';
        if (!res.ok || contentType.includes('text/html') || contentType.includes('application/json')) {
          const phpUrl = toPhpRouterUrl(downloadApiUrl);
          if (phpUrl !== getResolvedApiUrl(downloadApiUrl)) {
            res = await fetch(phpUrl);
            contentType = res.headers.get('content-type') || '';
          }
        }
        if (res.ok) {
          if (!contentType.includes('text/html') && !contentType.includes('application/json')) {
            const blob = await res.blob();
            triggerBlobDownload(blob, downloadName);
            return;
          }
        }
      } catch (err) {
        console.warn('API download failed, checking direct URL:', err);
      }

      // Fallback direct static URL
      try {
        const res = await fetch(notice.attachmentUrl);
        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (!contentType.includes('text/html') && !contentType.includes('application/json')) {
            const blob = await res.blob();
            triggerBlobDownload(blob, downloadName);
            return;
          }
        }
      } catch (err) {
        console.warn('Direct static download failed:', err);
      }
    }
  }

  // 4. Generate a comprehensive multi-page official PDF with embedded official logo
  try {
    const pdfBlob = await generateNoticePdfBlob(notice);
    triggerBlobDownload(pdfBlob, `${notice.memoNo.replace(/[^a-zA-Z0-9_-]/g, '_')}_Official_Circular.pdf`);
  } catch (err) {
    console.error('PDF generation fallback error:', err);
  }
}

function sanitizeAscii(text: string): string {
  return text
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/[^\x00-\x7F]/g, '');
}

/**
 * Generate a full multi-page official circular PDF with official EMRS logo embedded
 */
export async function generateNoticePdfBlob(notice: NoticeItem): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  // Attempt to fetch and embed the official logo image
  let logoImage: any = null;
  try {
    const logoRes = await fetch('/emrs-logo.png');
    if (logoRes.ok) {
      const logoBuffer = await logoRes.arrayBuffer();
      logoImage = await doc.embedPng(logoBuffer);
    }
  } catch (e) {
    console.warn('Could not embed logo image in PDF:', e);
  }

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  let currentPage = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  let pageNumber = 1;

  function addNewPage() {
    pageNumber++;
    currentPage = doc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;

    // Header on subsequent pages
    currentPage.drawRectangle({
      x: margin,
      y: y - 24,
      width: contentWidth,
      height: 24,
      color: rgb(0.06, 0.16, 0.12),
    });

    if (logoImage) {
      currentPage.drawImage(logoImage, {
        x: margin + 6,
        y: y - 21,
        width: 18,
        height: 18,
      });
    }

    currentPage.drawText('EMRS SHAHPUR (NESTS) | OFFICIAL CIRCULAR (CONTINUATION)', {
      x: margin + 30,
      y: y - 16,
      size: 8,
      font: fontBold,
      color: rgb(0.85, 0.61, 0.15),
    });

    currentPage.drawText(`MEMO: ${sanitizeAscii(notice.memoNo || 'EMRS/SHP/2026')}`, {
      x: margin + contentWidth - 130,
      y: y - 16,
      size: 7.5,
      font: fontRegular,
      color: rgb(0.95, 0.95, 0.95),
    });

    y -= 38;
  }

  function ensureSpace(neededHeight: number) {
    if (y - neededHeight < 80) {
      addNewPage();
    }
  }

  function wrapLines(text: string, maxW: number, size: number, font: any): string[] {
    const clean = sanitizeAscii(text);
    const words = clean.split(/\s+/);
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (font.widthOfTextAtSize(test, size) > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // Draw Page 1 Top Banner
  currentPage.drawRectangle({
    x: margin,
    y: y - 68,
    width: contentWidth,
    height: 72,
    color: rgb(0.06, 0.16, 0.12),
  });

  currentPage.drawRectangle({
    x: margin,
    y: y - 72,
    width: contentWidth,
    height: 4,
    color: rgb(0.85, 0.61, 0.15),
  });

  if (logoImage) {
    currentPage.drawImage(logoImage, {
      x: margin + 8,
      y: y - 64,
      width: 58,
      height: 58,
    });
  }

  const textStartX = margin + 74;
  currentPage.drawText('NATIONAL EDUCATION SOCIETY FOR TRIBAL STUDENTS (NESTS)', {
    x: textStartX,
    y: y - 18,
    size: 9.5,
    font: fontBold,
    color: rgb(0.85, 0.61, 0.15),
  });

  currentPage.drawText('Ministry of Tribal Affairs, Government of India', {
    x: textStartX,
    y: y - 30,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.95, 0.95, 0.95),
  });

  currentPage.drawText('EKLAVYA MODEL RESIDENTIAL SCHOOL (EMRS) SHAHPUR', {
    x: textStartX,
    y: y - 44,
    size: 11,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  currentPage.drawText('District Betul, Madhya Pradesh - 460440 | CBSE Aff. No: 1020008 | School Code: 52009', {
    x: textStartX,
    y: y - 58,
    size: 7.5,
    font: fontRegular,
    color: rgb(0.78, 0.88, 0.82),
  });

  y -= 88;

  // Metadata Bar
  currentPage.drawRectangle({
    x: margin,
    y: y - 26,
    width: contentWidth,
    height: 26,
    color: rgb(0.95, 0.93, 0.89),
  });

  currentPage.drawText(`CIRCULAR / MEMO NO: ${sanitizeAscii(notice.memoNo || 'EMRS/SHP/2026')}`, {
    x: margin + 10,
    y: y - 17,
    size: 8.5,
    font: fontBold,
    color: rgb(0.1, 0.15, 0.12),
  });

  currentPage.drawText(`DATE: ${sanitizeAscii(notice.date || '2026')}`, {
    x: margin + contentWidth - 110,
    y: y - 17,
    size: 8.5,
    font: fontBold,
    color: rgb(0.1, 0.15, 0.12),
  });

  y -= 38;

  currentPage.drawText(`CLASSIFICATION: [${sanitizeAscii((notice.category || 'General').toUpperCase())}]`, {
    x: margin,
    y,
    size: 8,
    font: fontBold,
    color: rgb(0.78, 0.35, 0.2),
  });
  y -= 16;

  currentPage.drawText('SUBJECT / OFFICIAL NOTIFICATION:', {
    x: margin,
    y,
    size: 9.5,
    font: fontBold,
    color: rgb(0.08, 0.21, 0.16),
  });
  y -= 14;

  const rawTitle = notice.titleEn || notice.titleHi || 'Official Circular';
  const titleLines = wrapLines(rawTitle, contentWidth - 15, 10, fontBold);
  for (const line of titleLines) {
    currentPage.drawText(line, {
      x: margin + 5,
      y,
      size: 10,
      font: fontBold,
      color: rgb(0.1, 0.12, 0.1),
    });
    y -= 13;
  }
  y -= 6;

  // Executive Summary Box
  const rawSummary = notice.summaryEn || notice.summaryHi;
  if (rawSummary) {
    const summaryLines = wrapLines(`Executive Summary: ${rawSummary}`, contentWidth - 24, 8.5, fontRegular);
    const boxHeight = summaryLines.length * 12 + 16;
    currentPage.drawRectangle({
      x: margin,
      y: y - boxHeight,
      width: contentWidth,
      height: boxHeight,
      color: rgb(0.96, 0.95, 0.93),
      borderColor: rgb(0.85, 0.61, 0.15),
      borderWidth: 1,
    });

    currentPage.drawRectangle({
      x: margin,
      y: y - boxHeight,
      width: 4,
      height: boxHeight,
      color: rgb(0.78, 0.35, 0.2),
    });

    let sumY = y - 14;
    for (const sLine of summaryLines) {
      currentPage.drawText(sLine, {
        x: margin + 12,
        y: sumY,
        size: 8.5,
        font: fontRegular,
        color: rgb(0.15, 0.2, 0.18),
      });
      sumY -= 12;
    }
    y -= boxHeight + 14;
  }

  // Draw All Paragraphs with Multi-Page support
  const paras = Array.isArray(notice.fullBodyEn) && notice.fullBodyEn.length > 0
    ? notice.fullBodyEn
    : [notice.summaryEn || 'Official administrative circular notification.'];

  for (let idx = 0; idx < paras.length; idx++) {
    const prefix = `[${idx + 1}.0] `;
    const pLines = wrapLines(prefix + paras[idx], contentWidth - 10, 8.5, fontRegular);
    for (const pLine of pLines) {
      ensureSpace(14);
      currentPage.drawText(pLine, {
        x: margin + 6,
        y,
        size: 8.5,
        font: fontRegular,
        color: rgb(0.12, 0.14, 0.12),
      });
      y -= 12.5;
    }
    y -= 6;
  }

  // Signatory & Seal Block
  ensureSpace(110);
  currentPage.drawLine({
    start: { x: margin, y },
    end: { x: margin + contentWidth, y },
    thickness: 1,
    color: rgb(0.85, 0.61, 0.15),
  });
  y -= 16;

  currentPage.drawText('Copy forwarded for information to District Collector, AC Tribal & Notice Boards.', {
    x: margin,
    y,
    size: 7.5,
    font: fontRegular,
    color: rgb(0.4, 0.45, 0.42),
  });

  const sigBoxX = margin + contentWidth - 190;
  const sigBoxY = y + 10;

  currentPage.drawRectangle({
    x: sigBoxX,
    y: sigBoxY - 48,
    width: 190,
    height: 54,
    color: rgb(0.95, 0.97, 0.95),
    borderColor: rgb(0.2, 0.5, 0.3),
    borderWidth: 0.8,
  });

  currentPage.drawText('DIGITALLY VERIFIED OFFICIAL CIRCULAR', {
    x: sigBoxX + 10,
    y: sigBoxY - 12,
    size: 6.5,
    font: fontBold,
    color: rgb(0.15, 0.55, 0.35),
  });

  currentPage.drawText(`Sd/- ${sanitizeAscii(notice.issuedBy || 'Principal')}`, {
    x: sigBoxX + 10,
    y: sigBoxY - 26,
    size: 8.5,
    font: fontBold,
    color: rgb(0.08, 0.21, 0.16),
  });

  currentPage.drawText('Eklavya Model Residential School, Shahpur', {
    x: sigBoxX + 10,
    y: sigBoxY - 38,
    size: 7,
    font: fontRegular,
    color: rgb(0.3, 0.35, 0.32),
  });

  // Footer on all pages
  const totalPages = doc.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const page = doc.getPage(i);
    page.drawLine({
      start: { x: margin, y: 35 },
      end: { x: margin + contentWidth, y: 35 },
      thickness: 0.6,
      color: rgb(0.8, 0.8, 0.8),
    });

    page.drawText('EKLAVYA MODEL RESIDENTIAL SCHOOL SHAHPUR (BETUL) • NESTS OFFICIAL GAZETTE', {
      x: margin,
      y: 24,
      size: 6.5,
      font: fontRegular,
      color: rgb(0.45, 0.5, 0.48),
    });

    page.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: margin + contentWidth - 55,
      y: 24,
      size: 7,
      font: fontBold,
      color: rgb(0.2, 0.25, 0.22),
    });
  }

  const pdfBytes = await doc.save();
  return new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
}

/**
 * Get a viewable URL for the notice (direct server link, base64 object URL, or generated official PDF blob URL)
 */
export async function getNoticeViewableUrl(notice: NoticeItem): Promise<string> {
  if (notice.attachmentUrl) {
    if (notice.attachmentUrl.startsWith('firestore-chunked://')) {
      try {
        const reassembled = await reassembleNoticeFileFromFirestore(notice.id);
        if (reassembled) {
          const blob = dataUrlToBlob(reassembled);
          return URL.createObjectURL(blob);
        }
      } catch (err) {
        console.warn('Could not reassemble chunked notice file for preview:', err);
      }
    }
    if (notice.attachmentUrl.startsWith('data:')) {
      try {
        const blob = dataUrlToBlob(notice.attachmentUrl);
        return URL.createObjectURL(blob);
      } catch {
        return notice.attachmentUrl;
      }
    }
    if (notice.attachmentUrl.startsWith('/uploads/') || notice.attachmentUrl.startsWith('http://') || notice.attachmentUrl.startsWith('https://')) {
      return notice.attachmentUrl;
    }
  }

  // Generate full PDF blob on the fly
  try {
    const blob = await generateNoticePdfBlob(notice);
    return URL.createObjectURL(blob);
  } catch (err) {
    console.error('Failed to create viewable URL for notice:', err);
    return '';
  }
}

/**
 * Open notice PDF directly in browser tab so users don't need external Acrobat Reader
 */
export async function openNoticePdfInBrowser(notice: NoticeItem, lang: Language) {
  try {
    const url = await getNoticeViewableUrl(notice);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
  } catch (err) {
    console.warn('Could not open notice URL directly:', err);
  }

  // Otherwise trigger standard download
  downloadOrOpenNoticeFile(notice, lang);
}
