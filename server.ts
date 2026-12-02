import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Generous body parsing limits for full-resolution photos and assets
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Directories for persistent data and uploaded images
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(__dirname, 'public/uploads');
const BACKUP_UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(BACKUP_UPLOADS_DIR)) fs.mkdirSync(BACKUP_UPLOADS_DIR, { recursive: true });

// Serve static uploads
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/uploads', express.static(BACKUP_UPLOADS_DIR));

// Guard: Never allow missing /uploads/* requests to fall through to Vite index.html fallback
app.use('/uploads', (req, res) => {
  res.status(404).json({ error: 'Upload file not found on server', requestedPath: req.path });
});

// Helper functions for reading and writing JSON files
function readJsonFile(filename: string): any {
  const filePath = path.join(DATA_DIR, filename);
  if (fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      console.error(`Error reading ${filename}:`, err);
    }
  }
  return null;
}

function writeJsonFile(filename: string, data: any): void {
  const filePath = path.join(DATA_DIR, filename);
  const tempPath = path.join(DATA_DIR, `${filename}.tmp`);
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, filePath);
}

// ---------------------------------------------------------------------------
// PERMANENT STORAGE REST APIS
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// DIRECT ADMIN EMAIL + PASSWORD AUTH (scrypt + HMAC-SHA256 Bearer Token)
// ---------------------------------------------------------------------------
const AUTHORIZED_ADMIN_EMAILS = [
  'superhumanai02@gmail.com',
  'emrslab2024@gmail.com',
] as const;

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const ADMIN_AUTH_FILE = 'admin_auth.json';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedBy: string;
  createdAt: number;
}

function isAuthorizedEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return AUTHORIZED_ADMIN_EMAILS.some((e) => e.toLowerCase() === normalized);
}

function hashPasswordScrypt(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPasswordScrypt(password: string, salt: string, expectedHashHex: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyEnvPassword(password: string, envPassword: string): boolean {
  const a = crypto.createHash('sha256').update(password).digest();
  const b = crypto.createHash('sha256').update(envPassword).digest();
  return crypto.timingSafeEqual(a, b);
}

function createPortalSessionToken(email: string): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ email, iat: now, exp: now + SESSION_TTL_MS }),
    'utf-8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifyPortalSessionToken(token: string): { email: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payloadB64, sigB64] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SIGNING_KEY)
      .update(payloadB64)
      .digest();
    const actualSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== actualSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) return null;

    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      email?: string;
      exp?: number;
    };
    if (!decoded?.email || typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
      return null;
    }
    if (!isAuthorizedEmail(decoded.email)) return null;
    return { email: decoded.email };
  } catch {
    return null;
  }
}

app.get('/backend/admin/status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PORTAL_PASSWORD?.trim());
  const stored = readJsonFile(ADMIN_AUTH_FILE) as StoredAdminCredential | null;
  const claimed = Boolean(stored?.hash && stored?.salt);
  res.json({
    configured: envConfigured || claimed,
    envConfigured,
    authorizedEmails: AUTHORIZED_ADMIN_EMAILS,
  });
});

app.post('/backend/admin/claim', (req, res) => {
  try {
    const envPassword = process.env.ADMIN_PORTAL_PASSWORD?.trim();
    const existing = readJsonFile(ADMIN_AUTH_FILE) as StoredAdminCredential | null;
    if (envPassword || (existing?.hash && existing?.salt)) {
      return res.status(409).json({
        error: 'Portal password is already configured. Please log in instead.',
        code: 'already_configured',
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isAuthorizedEmail(email)) {
      return res.status(403).json({
        error: 'Only authorized administrator emails can claim portal access.',
        code: 'unauthorized_email',
      });
    }

    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({
        error: 'Password must be between 6 and 128 characters.',
        code: 'weak_password',
      });
    }

    const { salt, hash } = hashPasswordScrypt(password);
    const record: StoredAdminCredential = {
      salt,
      hash,
      claimedBy: email,
      createdAt: Date.now(),
    };
    writeJsonFile(ADMIN_AUTH_FILE, record);

    const token = createPortalSessionToken(email);
    return res.json({ success: true, token, email });
  } catch (err) {
    console.error('Admin claim failed:', err);
    return res.status(500).json({ error: 'Unable to save portal password.' });
  }
});

app.post('/backend/admin/login', (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.', code: 'invalid_input' });
    }

    if (!isAuthorizedEmail(email)) {
      return res.status(401).json({ error: 'Invalid email or password.', code: 'invalid_credentials' });
    }

    const envPassword = process.env.ADMIN_PORTAL_PASSWORD?.trim();
    if (envPassword) {
      if (!verifyEnvPassword(password, envPassword)) {
        return res.status(401).json({ error: 'Invalid email or password.', code: 'invalid_credentials' });
      }
      const token = createPortalSessionToken(email);
      return res.json({ success: true, token, email });
    }

    const stored = readJsonFile(ADMIN_AUTH_FILE) as StoredAdminCredential | null;
    if (!stored?.hash || !stored?.salt) {
      return res.status(400).json({
        error: 'Portal password has not been set up yet.',
        code: 'not_configured',
      });
    }

    if (!verifyPasswordScrypt(password, stored.salt, stored.hash)) {
      return res.status(401).json({ error: 'Invalid email or password.', code: 'invalid_credentials' });
    }

    const token = createPortalSessionToken(email);
    return res.json({ success: true, token, email });
  } catch (err) {
    console.error('Admin login failed:', err);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

app.get('/backend/admin/me', (req, res) => {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verified = token ? verifyPortalSessionToken(token) : null;
  if (!verified) {
    return res.status(401).json({ authenticated: false });
  }
  return res.json({ authenticated: true, email: verified.email });
});

// System status and health check
app.get('/backend/status', (_req, res) => {
  res.json({
    status: 'online',
    portal: 'EMRS Shahpur Official Portal',
    timestamp: new Date().toISOString(),
    persistence: 'server-disk',
  });
});

// Helper to safely write base64 image to server disk
function saveBase64ImageToDisk(base64Payload: string, prefix = 'campus_photo'): string | null {
  try {
    if (!base64Payload || typeof base64Payload !== 'string') return null;
    if (base64Payload.startsWith('http://') || base64Payload.startsWith('https://') || base64Payload.startsWith('/uploads/')) {
      return base64Payload;
    }

    const commaIndex = base64Payload.indexOf(',');
    if (commaIndex === -1 || !base64Payload.startsWith('data:image/')) {
      return null;
    }

    const header = base64Payload.substring(0, commaIndex);
    const rawData = base64Payload.substring(commaIndex + 1).replace(/\s+/g, '');
    let ext = 'jpg';
    const typeMatch = header.match(/^data:image\/([a-zA-Z0-9+.-]+);base64/);
    if (typeMatch) {
      ext = typeMatch[1].toLowerCase();
      if (ext === 'jpeg') ext = 'jpg';
      if (ext === 'svg+xml') ext = 'svg';
    }

    const buffer = Buffer.from(rawData, 'base64');
    const cleanPrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 30);
    const uniqueFileName = `${cleanPrefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;

    const targetPath = path.join(UPLOADS_DIR, uniqueFileName);
    const backupPath = path.join(BACKUP_UPLOADS_DIR, uniqueFileName);

    fs.writeFileSync(targetPath, buffer);
    fs.writeFileSync(backupPath, buffer);

    return `/uploads/${uniqueFileName}`;
  } catch (err) {
    console.error('Failed to save base64 image to disk:', err);
    return null;
  }
}

// Helper to sanitize & repair DOCX files so Word never complains of "problem with its contents"
function repairDocxFile(filePath: string): boolean {
  try {
    if (!fs.existsSync(filePath)) return false;
    const pyScript = `import zipfile, io, re, xml.etree.ElementTree as ET
try:
    with open('${filePath}', 'rb') as f: in_b = f.read()
    zin = zipfile.ZipFile(io.BytesIO(in_b), 'r')
    out = io.BytesIO()
    zout = zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED)
    for it in zin.infolist():
        if it.filename.startswith('customXml/'): continue
        d = zin.read(it.filename)
        if it.filename == 'word/document.xml':
            d = re.sub(r'<w:p\\s*/>', '<w:p><w:pPr/></w:p>', d.decode('utf-8', errors='replace')).encode('utf-8')
        elif it.filename == 'word/_rels/document.xml.rels':
            root = ET.fromstring(d)
            for c in list(root):
                if 'customXml' in c.attrib.get('Type', '') or 'customXml' in c.attrib.get('Target', ''): root.remove(c)
            d = ET.tostring(root, encoding='utf-8', xml_declaration=True)
        elif it.filename == '[Content_Types].xml':
            root = ET.fromstring(d)
            for c in list(root):
                if 'customXml' in c.attrib.get('PartName', ''): root.remove(c)
            d = ET.tostring(root, encoding='utf-8', xml_declaration=True)
        zout.writestr(it.filename, d)
    zout.close()
    with open('${filePath}', 'wb') as f: f.write(out.getvalue())
except Exception as e:
    pass
`;
    execSync(`python3 -c "${pyScript.replace(/\n/g, ' ')}"`);
    return true;
  } catch (err) {
    console.warn('Docx repair notice:', err);
    return false;
  }
}

// Helper to safely write any base64 file (PDF, Excel, Word, Image) to server disk
function saveBase64FileToDisk(base64Payload: string, originalFileName = 'notice_attachment'): { url: string; ext: string; sizeBytes: number; friendlySize: string } | null {
  try {
    if (!base64Payload || typeof base64Payload !== 'string') return null;
    if (base64Payload.startsWith('http://') || base64Payload.startsWith('https://') || base64Payload.startsWith('/uploads/')) {
      const extMatch = path.extname(base64Payload).replace('.', '').toLowerCase() || 'file';
      return { url: base64Payload, ext: extMatch, sizeBytes: 0, friendlySize: 'Direct Link' };
    }

    const commaIndex = base64Payload.indexOf(',');
    let header = '';
    let rawData = base64Payload;
    if (commaIndex !== -1 && base64Payload.startsWith('data:')) {
      header = base64Payload.substring(0, commaIndex);
      rawData = base64Payload.substring(commaIndex + 1);
    }
    rawData = rawData.replace(/\s+/g, '');
    const buffer = Buffer.from(rawData, 'base64');

    let ext = 'pdf';
    if (originalFileName && originalFileName.includes('.')) {
      ext = originalFileName.split('.').pop()?.toLowerCase() || 'pdf';
    } else if (header) {
      if (header.includes('pdf')) ext = 'pdf';
      else if (header.includes('spreadsheetml') || header.includes('xlsx')) ext = 'xlsx';
      else if (header.includes('ms-excel') || header.includes('xls')) ext = 'xls';
      else if (header.includes('csv')) ext = 'csv';
      else if (header.includes('wordprocessingml') || header.includes('docx')) ext = 'docx';
      else if (header.includes('msword') || header.includes('doc')) ext = 'doc';
      else if (header.includes('png')) ext = 'png';
      else if (header.includes('jpeg') || header.includes('jpg')) ext = 'jpg';
      else if (header.includes('webp')) ext = 'webp';
      else if (header.includes('svg')) ext = 'svg';
    }

    const cleanBaseName = path.basename(originalFileName, path.extname(originalFileName))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .substring(0, 30) || 'notice_file';

    const uniqueFileName = `${cleanBaseName}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;
    const targetPath = path.join(UPLOADS_DIR, uniqueFileName);
    const backupPath = path.join(BACKUP_UPLOADS_DIR, uniqueFileName);

    fs.writeFileSync(targetPath, buffer);
    fs.writeFileSync(backupPath, buffer);

    if (ext === 'docx') {
      repairDocxFile(targetPath);
      repairDocxFile(backupPath);
    }

    const sizeInKB = Math.round(buffer.length / 1024);
    const friendlySize = sizeInKB > 1024 
      ? `${(sizeInKB / 1024).toFixed(1)} MB (${ext.toUpperCase()})` 
      : `${sizeInKB} KB (${ext.toUpperCase()})`;

    return {
      url: `/uploads/${uniqueFileName}`,
      ext,
      sizeBytes: buffer.length,
      friendlySize,
    };
  } catch (err) {
    console.error('Failed to save base64 file to disk:', err);
    return null;
  }
}

// 1. Upload & save images permanently to server disk
app.post('/backend/upload-image', (req, res) => {
  try {
    const { image, filename } = req.body;
    if (!image || typeof image !== 'string') {
      return res.status(400).json({ error: 'Missing image payload' });
    }

    // If it's already an HTTP / HTTPS or relative path, no need to convert
    if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/uploads/')) {
      return res.json({ success: true, url: image });
    }

    const savedUrl = saveBase64ImageToDisk(image, filename || 'campus_photo');
    if (!savedUrl) {
      return res.status(400).json({ error: 'Invalid image format (expected base64 data URL)' });
    }

    return res.json({ success: true, url: savedUrl });
  } catch (err: any) {
    console.error('Failed to process image upload:', err);
    return res.status(500).json({ error: err.message || 'Image processing failed' });
  }
});

// 1b. Upload & save arbitrary files (PDF, Excel, Word, Images) permanently to server disk
app.post('/backend/upload-file', (req, res) => {
  try {
    const { file, filename } = req.body;
    if (!file || typeof file !== 'string') {
      return res.status(400).json({ error: 'Missing file payload' });
    }

    if (file.startsWith('http://') || file.startsWith('https://') || file.startsWith('/uploads/')) {
      return res.json({ success: true, url: file, filename });
    }

    const saved = saveBase64FileToDisk(file, filename || 'notice_document');
    if (!saved) {
      return res.status(400).json({ error: 'Failed to process file format' });
    }

    return res.json({
      success: true,
      url: saved.url,
      ext: saved.ext,
      sizeBytes: saved.sizeBytes,
      friendlySize: saved.friendlySize,
      filename: path.basename(saved.url),
    });
  } catch (err: any) {
    console.error('Failed to process file upload:', err);
    return res.status(500).json({ error: err.message || 'File processing failed' });
  }
});

// 1b-2. Upload & save campus gallery videos (MP4, WebM, MOV, M4V, OGG up to 100 MB) to server disk
const ALLOWED_VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'mov', 'm4v', 'ogg']);

app.post(
  '/backend/upload-video',
  express.raw({ type: ['video/*', 'application/octet-stream'], limit: '100mb' }),
  (req, res) => {
    try {
      const buffer = req.body;
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        return res.status(400).json({ error: 'Missing or empty video payload' });
      }

      const rawNameHeader = String(req.headers['x-file-name'] || 'campus_video.mp4');
      let decodedName = rawNameHeader;
      try {
        decodedName = decodeURIComponent(rawNameHeader);
      } catch {
        // fallback to raw header
      }

      const contentType = String(req.headers['content-type'] || '').toLowerCase();
      let ext = path.extname(decodedName).replace('.', '').toLowerCase();
      if (!ext) {
        if (contentType.includes('webm')) ext = 'webm';
        else if (contentType.includes('quicktime')) ext = 'mov';
        else if (contentType.includes('ogg')) ext = 'ogg';
        else if (contentType.includes('x-m4v')) ext = 'm4v';
        else if (contentType.includes('mp4')) ext = 'mp4';
      }

      if (!ALLOWED_VIDEO_EXTENSIONS.has(ext)) {
        return res.status(400).json({
          error: 'Unsupported video format. Allowed: MP4, WebM, MOV, M4V, OGG.',
        });
      }

      const cleanBaseName =
        path
          .basename(decodedName, path.extname(decodedName))
          .replace(/[^a-zA-Z0-9_-]/g, '_')
          .substring(0, 32) || 'campus_video';

      const uniqueFileName = `${cleanBaseName}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;
      const targetPath = path.join(UPLOADS_DIR, uniqueFileName);
      const backupPath = path.join(BACKUP_UPLOADS_DIR, uniqueFileName);

      fs.writeFileSync(targetPath, buffer);
      fs.writeFileSync(backupPath, buffer);

      const sizeInMB = buffer.length / (1024 * 1024);
      const friendlySize =
        sizeInMB >= 1
          ? `${sizeInMB.toFixed(1)} MB (${ext.toUpperCase()})`
          : `${Math.max(1, Math.round(buffer.length / 1024))} KB (${ext.toUpperCase()})`;

      return res.json({
        success: true,
        url: `/uploads/${uniqueFileName}`,
        ext,
        sizeBytes: buffer.length,
        friendlySize,
        filename: uniqueFileName,
      });
    } catch (err: any) {
      console.error('Failed to process video upload:', err);
      return res.status(500).json({ error: err.message || 'Video upload failed' });
    }
  }
);

// 1c. Official Notices API (Permanent Storage)
app.get('/backend/notices', (_req, res) => {
  const notices = readJsonFile('notices.json');
  res.json({ notices });
});

app.post('/backend/notices', (req, res) => {
  try {
    const { notices } = req.body;
    if (!Array.isArray(notices)) {
      return res.status(400).json({ error: 'Notices payload must be an array' });
    }

    // Automatically inspect and extract any base64 attachments to permanent files on disk
    const sanitizedNotices = notices.map((notice: any, index: number) => {
      if (notice && typeof notice.attachmentUrl === 'string' && notice.attachmentUrl.startsWith('data:')) {
        const filePrefix = (notice.attachmentFileName || notice.memoNo || `notice_${index}`)
          .replace(/[^a-zA-Z0-9_-]/g, '_');
        const saved = saveBase64FileToDisk(notice.attachmentUrl, filePrefix);
        if (saved) {
          return {
            ...notice,
            attachmentUrl: saved.url,
            attachmentSize: notice.attachmentSize || saved.friendlySize,
            customFileUploaded: true,
          };
        }
      }
      return notice;
    });

    writeJsonFile('notices.json', sanitizedNotices);
    res.json({ success: true, count: sanitizedNotices.length, notices: sanitizedNotices });
  } catch (err: any) {
    console.error('Error saving notices:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/backend/reset-notices', (_req, res) => {
  try {
    const filePath = path.join(DATA_DIR, 'notices.json');
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 1d. Safe Binary File Download Endpoint (with RFC Content-Disposition, MIME headers, and fallback)
app.get('/backend/download-file', (req, res) => {
  try {
    const rawUrl = String(req.query.url || '');
    const requestedName = String(req.query.name || '');
    if (!rawUrl) {
      return res.status(400).send('File URL is required');
    }

    const filename = path.basename(rawUrl);
    let filePath = path.join(UPLOADS_DIR, filename);
    if (!fs.existsSync(filePath)) {
      filePath = path.join(BACKUP_UPLOADS_DIR, filename);
    }

    if (!fs.existsSync(filePath)) {
      // Check if a PDF version of this file exists
      const baseName = path.basename(filename, path.extname(filename));
      const pdfCandidate = path.join(UPLOADS_DIR, `${baseName}.pdf`);
      const backupPdfCandidate = path.join(BACKUP_UPLOADS_DIR, `${baseName}.pdf`);
      if (fs.existsSync(pdfCandidate)) {
        filePath = pdfCandidate;
      } else if (fs.existsSync(backupPdfCandidate)) {
        filePath = backupPdfCandidate;
      } else {
        return res.status(404).send('Requested file not found on server.');
      }
    }

    const ext = path.extname(filePath);
    let downloadFilename = requestedName
      ? (requestedName.includes('.') ? requestedName : `${requestedName}${ext}`)
      : path.basename(filePath);

    // Sanitize download filename for HTTP header
    downloadFilename = downloadFilename.replace(/[^a-zA-Z0-9._ -]/g, '_');

    res.download(filePath, downloadFilename);
  } catch (err: any) {
    console.error('Error downloading file:', err);
    res.status(500).send('Error downloading file');
  }
});

// 2. Gallery Photos API (Permanent)
app.get('/backend/gallery-photos', (_req, res) => {
  const photos = readJsonFile('gallery_photos.json');
  res.json({ photos });
});

app.post('/backend/gallery-photos', (req, res) => {
  try {
    const { photos } = req.body;
    if (!Array.isArray(photos)) {
      return res.status(400).json({ error: 'Photos payload must be an array' });
    }

    // Automatically inspect and convert any base64 data URLs to disk files
    const sanitizedPhotos = photos.map((photo: any, index: number) => {
      if (photo && typeof photo.url === 'string' && photo.url.startsWith('data:image/')) {
        const titleSlug = (photo.titleEn || `gallery_${index}`).replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 25);
        const diskUrl = saveBase64ImageToDisk(photo.url, titleSlug);
        if (diskUrl) {
          return {
            ...photo,
            url: diskUrl,
            isCustom: true,
          };
        }
      }
      return photo;
    });

    writeJsonFile('gallery_photos.json', sanitizedPhotos);
    res.json({ success: true, count: sanitizedPhotos.length, photos: sanitizedPhotos });
  } catch (err: any) {
    console.error('Error saving gallery photos:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/backend/reset-gallery', (_req, res) => {
  try {
    const filePath = path.join(DATA_DIR, 'gallery_photos.json');
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

const OFFICIAL_DEFAULT_SNAPSHOT = {
  imageUrl: '/uploads/campus_snapshot_primary.jpg',
  badgeTextEn: 'NH-46 CORRIDOR • SHAHPUR, BETUL',
  badgeTextHi: 'एनएच-४६ कॉरिडोर • शाहपुर, बैतूल',
  titleEn: 'Computer Science & ICT Lab, Smart Class & Satpura Eco-Campus',
  titleHi: 'शैक्षणिक भवन, कम्प्यूटर साइंस लैब एवं स्मार्ट क्लास',
  subtitleEn: 'CAMPUS SNAPSHOT • UDISE+ 23310709007',
  subtitleHi: 'परिसर छायाचित्र • यू-डायस+ 23310709007',
  fundingBadgeEn: '100% Govt. Funded',
  fundingBadgeHi: '१००% शासकीय वित्तपोषित',
  updatedAt: 1792638000000,
};

// 3. Campus Snapshot API (Permanent)
app.get('/backend/campus-snapshot', (_req, res) => {
  let snapshot = readJsonFile('campus_snapshot.json');
  if (!snapshot || !snapshot.imageUrl) {
    snapshot = OFFICIAL_DEFAULT_SNAPSHOT;
    writeJsonFile('campus_snapshot.json', snapshot);
  }
  res.json({ snapshot });
});

app.post('/backend/campus-snapshot', (req, res) => {
  try {
    const { snapshot } = req.body;
    if (!snapshot || typeof snapshot !== 'object') {
      return res.status(400).json({ error: 'Invalid snapshot payload' });
    }

    // Auto-extract base64 image data URL to permanent disk file
    if (snapshot.imageUrl && typeof snapshot.imageUrl === 'string' && snapshot.imageUrl.startsWith('data:image/')) {
      const diskUrl = saveBase64ImageToDisk(snapshot.imageUrl, 'campus_snapshot');
      if (diskUrl) {
        snapshot.imageUrl = diskUrl;
      }
    }

    writeJsonFile('campus_snapshot.json', snapshot);
    res.json({ success: true, snapshot });
  } catch (err: any) {
    console.error('Error saving campus snapshot:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/backend/reset-campus-snapshot', (_req, res) => {
  try {
    writeJsonFile('campus_snapshot.json', OFFICIAL_DEFAULT_SNAPSHOT);
    res.json({ success: true, snapshot: OFFICIAL_DEFAULT_SNAPSHOT });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Faculty Passport Photos API (Permanent)
app.get('/backend/faculty-photos', (_req, res) => {
  const facultyPhotos = readJsonFile('faculty_photos.json') || {};
  res.json({ facultyPhotos });
});

app.post('/backend/faculty-photos', (req, res) => {
  try {
    const { facultyPhotos, replaceAll } = req.body;
    if (replaceAll) {
      writeJsonFile('faculty_photos.json', facultyPhotos || {});
      return res.json({ success: true, count: Object.keys(facultyPhotos || {}).length });
    }
    const existing = readJsonFile('faculty_photos.json') || {};
    const merged = { ...existing, ...(facultyPhotos || {}) };
    writeJsonFile('faculty_photos.json', merged);
    res.json({ success: true, count: Object.keys(merged).length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/backend/clear-faculty-photos', (_req, res) => {
  try {
    writeJsonFile('faculty_photos.json', {});
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/backend/faculty-photos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const existing = readJsonFile('faculty_photos.json') || {};
    delete existing[id];
    writeJsonFile('faculty_photos.json', existing);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4b. Custom Faculty Members API (Permanent)
app.get('/backend/custom-faculty', (_req, res) => {
  const customFaculty = readJsonFile('custom_faculty.json') || [];
  res.json({ customFaculty });
});

app.post('/backend/custom-faculty', (req, res) => {
  try {
    const { customFaculty } = req.body;
    if (Array.isArray(customFaculty)) {
      writeJsonFile('custom_faculty.json', customFaculty);
    }
    res.json({ success: true, count: customFaculty?.length || 0 });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Custom Logo API (Permanent)
app.get('/backend/custom-logo', (_req, res) => {
  const logoData = readJsonFile('custom_logo.json');
  res.json({ logo: logoData?.logo || null });
});

app.post('/backend/custom-logo', (req, res) => {
  try {
    const { logo } = req.body;
    writeJsonFile('custom_logo.json', { logo: logo || null });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Gallery Section Meta API (Permanent)
app.get('/backend/gallery-meta', (_req, res) => {
  const meta = readJsonFile('gallery_meta.json');
  res.json({ meta });
});

app.post('/backend/gallery-meta', (req, res) => {
  try {
    const { meta } = req.body;
    writeJsonFile('gallery_meta.json', meta || {});
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Front-Page Hero Background API (Permanent)
app.get('/backend/hero-background', (_req, res) => {
  const data = readJsonFile('hero_background.json');
  res.json({ url: data?.url || null });
});

app.post('/backend/hero-background', (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      const filePath = path.join(DATA_DIR, 'hero_background.json');
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.json({ success: true, url: null });
    }
    let finalUrl = url;
    if (typeof url === 'string' && url.startsWith('data:image/')) {
      const diskUrl = saveBase64ImageToDisk(url, 'hero_bg');
      if (diskUrl) finalUrl = diskUrl;
    }
    writeJsonFile('hero_background.json', { url: finalUrl, updatedAt: Date.now() });
    res.json({ success: true, url: finalUrl });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// VITE DEV SERVER OR PRODUCTION STATIC SERVING
// ---------------------------------------------------------------------------
app.use('/backend', (req, res) => {
  res.status(404).json({ error: 'Backend endpoint not found', path: req.path });
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    // Development mode: Mount Vite middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: PORT },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: Serve dist folder
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EMRS Shahpur Full-Stack Portal running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
