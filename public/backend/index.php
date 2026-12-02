<?php
declare(strict_types=1);

/**
 * EMRS Shahpur Portal - Hostinger public_html PHP Backend
 * Drop-in compatible with server.ts /backend/* endpoints for Shared Hosting (no Node.js / no Firebase Console required).
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const AUTHORIZED_ADMIN_EMAILS = [
    'superhumanai02@gmail.com',
    'emrslab2024@gmail.com',
];
const SESSION_TTL_SECONDS = 86400; // 24 hours
const MAX_VIDEO_BYTES = 104857600; // 100 MB
const MAX_IMAGE_BYTES = 15728640;  // 15 MB
const MAX_FILE_BYTES  = 26214400;  // 25 MB

$ROOT_DIR = dirname(__DIR__);
$DATA_DIR = $ROOT_DIR . DIRECTORY_SEPARATOR . 'portal-data';
$UPLOADS_DIR = $ROOT_DIR . DIRECTORY_SEPARATOR . 'uploads';

if (!is_dir($DATA_DIR)) {
    @mkdir($DATA_DIR, 0750, true);
}
if (!is_dir($UPLOADS_DIR)) {
    @mkdir($UPLOADS_DIR, 0755, true);
}

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

function sendJson(int $status, array $payload): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function getRequestRoute(): string {
    if (isset($_GET['__route']) && is_string($_GET['__route'])) {
        $qRoute = trim($_GET['__route'], '/');
        if ($qRoute !== '' && $qRoute !== 'index.php') {
            return $qRoute;
        }
    }
    $uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $scriptDir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/backend/index.php')), '/');
    if ($scriptDir !== '' && strpos($uriPath, $scriptDir) === 0) {
        $uriPath = substr($uriPath, strlen($scriptDir));
    } elseif (strpos($uriPath, '/backend/') === 0) {
        $uriPath = substr($uriPath, 9);
    }
    $trimmed = trim($uriPath, '/');
    if (strpos($trimmed, 'index.php/') === 0) {
        $trimmed = substr($trimmed, strlen('index.php/'));
    } elseif ($trimmed === 'index.php') {
        $trimmed = '';
    }
    return trim($trimmed, '/');
}

function readJsonBody(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function safeDataPath(string $dataDir, string $filename): string {
    $clean = basename($filename);
    return $dataDir . DIRECTORY_SEPARATOR . $clean;
}

function readJsonFile(string $dataDir, string $filename) {
    $path = safeDataPath($dataDir, $filename);
    if (!is_file($path)) {
        return null;
    }
    $raw = @file_get_contents($path);
    if ($raw === false || $raw === '') {
        return null;
    }
    $decoded = json_decode($raw, true);
    return json_last_error() === JSON_ERROR_NONE ? $decoded : null;
}

function writeJsonFile(string $dataDir, string $filename, $data): bool {
    if (!is_dir($dataDir)) {
        @mkdir($dataDir, 0750, true);
    }
    $path = safeDataPath($dataDir, $filename);
    $tmpPath = $path . '.tmp.' . bin2hex(random_bytes(4));
    $encoded = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($encoded === false) {
        return false;
    }
    if (@file_put_contents($tmpPath, $encoded, LOCK_EX) === false) {
        return false;
    }
    return @rename($tmpPath, $path);
}

function isAuthorizedEmail(string $email): bool {
    $normalized = strtolower(trim($email));
    return in_array($normalized, AUTHORIZED_ADMIN_EMAILS, true);
}

function getSessionSecret(string $dataDir): string {
    $secretFile = $dataDir . DIRECTORY_SEPARATOR . '.session_secret';
    if (is_file($secretFile)) {
        $val = trim((string)@file_get_contents($secretFile));
        if (strlen($val) >= 32) {
            return $val;
        }
    }
    $secret = bin2hex(random_bytes(32));
    @file_put_contents($secretFile, $secret, LOCK_EX);
    @chmod($secretFile, 0600);
    return $secret;
}

function base64UrlEncode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data) {
    $remainder = strlen($data) % 4;
    if ($remainder) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function createPortalSessionToken(string $dataDir, string $email): string {
    $now = time();
    $payload = base64UrlEncode(json_encode([
        'email' => strtolower(trim($email)),
        'iat' => $now * 1000,
        'exp' => ($now + SESSION_TTL_SECONDS) * 1000,
    ]));
    $sig = hash_hmac('sha256', $payload, getSessionSecret($dataDir), true);
    return $payload . '.' . base64UrlEncode($sig);
}

function getAuthorizationHeader(): string {
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        return (string)$_SERVER['HTTP_AUTHORIZATION'];
    }
    if (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        return (string)$_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                if (strtolower((string)$k) === 'authorization') {
                    return (string)$v;
                }
            }
        }
    }
    return '';
}

function verifyPortalSessionToken(string $dataDir, string $token): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }
    [$payloadB64, $sigB64] = $parts;
    $expectedSig = hash_hmac('sha256', $payloadB64, getSessionSecret($dataDir), true);
    $actualSig = base64UrlDecode($sigB64);
    if ($actualSig === false || strlen($expectedSig) !== strlen($actualSig)) {
        return null;
    }
    if (!hash_equals($expectedSig, $actualSig)) {
        return null;
    }
    $decodedRaw = base64UrlDecode($payloadB64);
    if ($decodedRaw === false) {
        return null;
    }
    $decoded = json_decode($decodedRaw, true);
    if (!is_array($decoded) || empty($decoded['email']) || empty($decoded['exp'])) {
        return null;
    }
    if ((microtime(true) * 1000) > (float)$decoded['exp']) {
        return null;
    }
    if (!isAuthorizedEmail((string)$decoded['email'])) {
        return null;
    }
    return ['email' => strtolower(trim((string)$decoded['email']))];
}

function requirePortalAdmin(string $dataDir): array {
    $authHeader = getAuthorizationHeader();
    $token = '';
    if (stripos($authHeader, 'Bearer ') === 0) {
        $token = trim(substr($authHeader, 7));
    }
    $verified = $token !== '' ? verifyPortalSessionToken($dataDir, $token) : null;
    if ($verified === null) {
        sendJson(401, ['error' => 'Admin authorization required.', 'code' => 'unauthorized']);
    }
    return $verified;
}

function sanitizePrefix(string $raw, string $fallback = 'file'): string {
    $clean = preg_replace('/[^a-zA-Z0-9_-]/', '_', $raw) ?? '';
    $clean = substr($clean, 0, 32);
    return $clean !== '' ? $clean : $fallback;
}

function saveBase64ImageToDisk(string $uploadsDir, string $base64Payload, string $prefix = 'campus_photo'): ?string {
    if ($base64Payload === '') {
        return null;
    }
    if (
        strpos($base64Payload, 'http://') === 0 ||
        strpos($base64Payload, 'https://') === 0 ||
        strpos($base64Payload, '/uploads/') === 0
    ) {
        return $base64Payload;
    }
    $commaIdx = strpos($base64Payload, ',');
    if ($commaIdx === false || strpos($base64Payload, 'data:image/') !== 0) {
        return null;
    }
    $header = substr($base64Payload, 0, $commaIdx);
    $rawData = preg_replace('/\s+/', '', substr($base64Payload, $commaIdx + 1)) ?? '';

    if (!preg_match('/^data:image\/([a-zA-Z0-9+.-]+);base64$/i', $header, $m)) {
        return null;
    }
    $ext = strtolower($m[1]);
    if ($ext === 'jpeg') {
        $ext = 'jpg';
    }
    $allowedImageExts = ['jpg', 'png', 'webp', 'gif'];
    if (!in_array($ext, $allowedImageExts, true)) {
        return null;
    }

    $bytes = base64_decode($rawData, true);
    if ($bytes === false || $bytes === '' || strlen($bytes) > MAX_IMAGE_BYTES) {
        return null;
    }

    $uniqueName = sanitizePrefix($prefix, 'campus_photo') . '_' . (int)(microtime(true) * 1000) . '_' . bin2hex(random_bytes(3)) . '.' . $ext;
    $targetPath = $uploadsDir . DIRECTORY_SEPARATOR . $uniqueName;
    if (@file_put_contents($targetPath, $bytes, LOCK_EX) === false) {
        return null;
    }
    return '/uploads/' . $uniqueName;
}

function saveBase64FileToDisk(string $uploadsDir, string $base64Payload, string $originalName = 'notice_attachment'): ?array {
    if ($base64Payload === '') {
        return null;
    }
    if (
        strpos($base64Payload, 'http://') === 0 ||
        strpos($base64Payload, 'https://') === 0 ||
        strpos($base64Payload, '/uploads/') === 0
    ) {
        $ext = strtolower((string)pathinfo(parse_url($base64Payload, PHP_URL_PATH) ?: '', PATHINFO_EXTENSION)) ?: 'file';
        return ['url' => $base64Payload, 'ext' => $ext, 'sizeBytes' => 0, 'friendlySize' => 'Direct Link'];
    }

    $commaIdx = strpos($base64Payload, ',');
    $header = '';
    $rawData = $base64Payload;
    if ($commaIdx !== false && strpos($base64Payload, 'data:') === 0) {
        $header = substr($base64Payload, 0, $commaIdx);
        $rawData = substr($base64Payload, $commaIdx + 1);
    }
    $rawData = preg_replace('/\s+/', '', $rawData) ?? '';
    $bytes = base64_decode($rawData, true);
    if ($bytes === false || $bytes === '' || strlen($bytes) > MAX_FILE_BYTES) {
        return null;
    }

    $ext = '';
    $origExt = strtolower((string)pathinfo($originalName, PATHINFO_EXTENSION));
    if ($origExt !== '') {
        $ext = $origExt;
    } elseif ($header !== '') {
        if (stripos($header, 'pdf') !== false) $ext = 'pdf';
        elseif (stripos($header, 'spreadsheetml') !== false || stripos($header, 'xlsx') !== false) $ext = 'xlsx';
        elseif (stripos($header, 'ms-excel') !== false || stripos($header, 'xls') !== false) $ext = 'xls';
        elseif (stripos($header, 'csv') !== false) $ext = 'csv';
        elseif (stripos($header, 'wordprocessingml') !== false || stripos($header, 'docx') !== false) $ext = 'docx';
        elseif (stripos($header, 'msword') !== false || stripos($header, 'doc') !== false) $ext = 'doc';
        elseif (stripos($header, 'png') !== false) $ext = 'png';
        elseif (stripos($header, 'jpeg') !== false || stripos($header, 'jpg') !== false) $ext = 'jpg';
        elseif (stripos($header, 'webp') !== false) $ext = 'webp';
    }

    $allowedExts = ['pdf', 'xlsx', 'xls', 'csv', 'docx', 'doc', 'png', 'jpg', 'jpeg', 'webp'];
    if ($ext === 'jpeg') {
        $ext = 'jpg';
    }
    if (!in_array($ext, $allowedExts, true)) {
        return null;
    }

    $baseName = pathinfo($originalName, PATHINFO_FILENAME);
    $uniqueName = sanitizePrefix($baseName, 'notice_file') . '_' . (int)(microtime(true) * 1000) . '_' . bin2hex(random_bytes(3)) . '.' . $ext;
    $targetPath = $uploadsDir . DIRECTORY_SEPARATOR . $uniqueName;
    if (@file_put_contents($targetPath, $bytes, LOCK_EX) === false) {
        return null;
    }

    $sizeKB = (int)round(strlen($bytes) / 1024);
    $friendlySize = $sizeKB > 1024
        ? number_format($sizeKB / 1024, 1) . ' MB (' . strtoupper($ext) . ')'
        : max(1, $sizeKB) . ' KB (' . strtoupper($ext) . ')';

    return [
        'url' => '/uploads/' . $uniqueName,
        'ext' => $ext,
        'sizeBytes' => strlen($bytes),
        'friendlySize' => $friendlySize,
    ];
}

// ---------------------------------------------------------------------------
// ROUTER
// ---------------------------------------------------------------------------

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$route = getRequestRoute();

// 1. Admin Auth Routes
if ($route === 'admin/status' && $method === 'GET') {
    $stored = readJsonFile($DATA_DIR, 'admin_auth.json');
    $configured = is_array($stored) && !empty($stored['hash']);
    sendJson(200, [
        'configured' => $configured,
        'envConfigured' => false,
        'backend' => 'php',
        'authorizedEmails' => AUTHORIZED_ADMIN_EMAILS,
    ]);
}

if ($route === 'admin/claim' && $method === 'POST') {
    $existing = readJsonFile($DATA_DIR, 'admin_auth.json');
    if (is_array($existing) && !empty($existing['hash'])) {
        sendJson(409, [
            'error' => 'Portal password is already configured. Please log in instead.',
            'code' => 'already_configured',
        ]);
    }
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if (!isAuthorizedEmail($email)) {
        sendJson(403, [
            'error' => 'Only authorized administrator emails can claim portal access.',
            'code' => 'unauthorized_email',
        ]);
    }
    if (strlen($password) < 6 || strlen($password) > 128) {
        sendJson(400, [
            'error' => 'Password must be between 6 and 128 characters.',
            'code' => 'weak_password',
        ]);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $record = [
        'hash' => $hash,
        'claimedBy' => $email,
        'createdAt' => (int)(microtime(true) * 1000),
    ];
    if (!writeJsonFile($DATA_DIR, 'admin_auth.json', $record)) {
        sendJson(500, ['error' => 'Unable to save portal password on server.']);
    }

    $token = createPortalSessionToken($DATA_DIR, $email);
    sendJson(200, ['success' => true, 'token' => $token, 'email' => $email]);
}

if ($route === 'admin/login' && $method === 'POST') {
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if ($email === '' || $password === '') {
        sendJson(400, ['error' => 'Email and password are required.', 'code' => 'invalid_input']);
    }
    if (!isAuthorizedEmail($email)) {
        sendJson(401, ['error' => 'Invalid email or password.', 'code' => 'invalid_credentials']);
    }

    $stored = readJsonFile($DATA_DIR, 'admin_auth.json');
    if (!is_array($stored) || empty($stored['hash'])) {
        sendJson(400, ['error' => 'Portal password has not been set up yet.', 'code' => 'not_configured']);
    }

    if (!password_verify($password, (string)$stored['hash'])) {
        sendJson(401, ['error' => 'Invalid email or password.', 'code' => 'invalid_credentials']);
    }

    $token = createPortalSessionToken($DATA_DIR, $email);
    sendJson(200, ['success' => true, 'token' => $token, 'email' => $email]);
}

if ($route === 'admin/me' && $method === 'GET') {
    $authHeader = getAuthorizationHeader();
    $token = stripos($authHeader, 'Bearer ') === 0 ? trim(substr($authHeader, 7)) : '';
    $verified = $token !== '' ? verifyPortalSessionToken($DATA_DIR, $token) : null;
    if ($verified === null) {
        sendJson(401, ['authenticated' => false]);
    }
    sendJson(200, ['authenticated' => true, 'email' => $verified['email']]);
}

if ($route === 'status' && $method === 'GET') {
    sendJson(200, [
        'status' => 'online',
        'portal' => 'EMRS Shahpur Official Portal',
        'timestamp' => gmdate('c'),
        'persistence' => 'hostinger-php',
    ]);
}

// 2. Upload Routes (Authenticated Admin Only)
if ($route === 'upload-image' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $image = (string)($body['image'] ?? '');
    $filename = (string)($body['filename'] ?? 'campus_photo');
    if ($image === '') {
        sendJson(400, ['error' => 'Missing image payload']);
    }
    $savedUrl = saveBase64ImageToDisk($UPLOADS_DIR, $image, $filename);
    if ($savedUrl === null) {
        sendJson(400, ['error' => 'Invalid image format']);
    }
    sendJson(200, ['success' => true, 'url' => $savedUrl]);
}

if ($route === 'upload-file' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $file = (string)($body['file'] ?? '');
    $filename = (string)($body['filename'] ?? 'notice_document');
    if ($file === '') {
        sendJson(400, ['error' => 'Missing file payload']);
    }
    $saved = saveBase64FileToDisk($UPLOADS_DIR, $file, $filename);
    if ($saved === null) {
        sendJson(400, ['error' => 'Unsupported or invalid file format']);
    }
    sendJson(200, [
        'success' => true,
        'url' => $saved['url'],
        'ext' => $saved['ext'],
        'sizeBytes' => $saved['sizeBytes'],
        'friendlySize' => $saved['friendlySize'],
        'filename' => basename($saved['url']),
    ]);
}

if ($route === 'upload-video' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $rawHeader = (string)($_SERVER['HTTP_X_FILE_NAME'] ?? 'campus_video.mp4');
    $decodedName = rawurldecode($rawHeader);
    $contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));

    $ext = strtolower((string)pathinfo($decodedName, PATHINFO_EXTENSION));
    if ($ext === '') {
        if (strpos($contentType, 'webm') !== false) $ext = 'webm';
        elseif (strpos($contentType, 'quicktime') !== false) $ext = 'mov';
        elseif (strpos($contentType, 'ogg') !== false) $ext = 'ogg';
        elseif (strpos($contentType, 'x-m4v') !== false) $ext = 'm4v';
        elseif (strpos($contentType, 'mp4') !== false) $ext = 'mp4';
    }

    $allowedVideoExts = ['mp4', 'webm', 'mov', 'm4v', 'ogg'];
    if (!in_array($ext, $allowedVideoExts, true)) {
        sendJson(400, ['error' => 'Unsupported video format. Allowed: MP4, WebM, MOV, M4V, OGG.']);
    }

    $inStream = @fopen('php://input', 'rb');
    if ($inStream === false) {
        sendJson(400, ['error' => 'Unable to read video upload stream']);
    }

    $baseName = pathinfo($decodedName, PATHINFO_FILENAME);
    $uniqueName = sanitizePrefix($baseName, 'campus_video') . '_' . (int)(microtime(true) * 1000) . '_' . bin2hex(random_bytes(3)) . '.' . $ext;
    $targetPath = $UPLOADS_DIR . DIRECTORY_SEPARATOR . $uniqueName;
    $outStream = @fopen($targetPath, 'wb');
    if ($outStream === false) {
        fclose($inStream);
        sendJson(500, ['error' => 'Unable to open upload destination on server']);
    }

    $totalBytes = 0;
    while (!feof($inStream)) {
        $chunk = fread($inStream, 65536);
        if ($chunk === false) {
            break;
        }
        $totalBytes += strlen($chunk);
        if ($totalBytes > MAX_VIDEO_BYTES) {
            fclose($inStream);
            fclose($outStream);
            @unlink($targetPath);
            sendJson(413, ['error' => 'Video exceeds 100 MB limit']);
        }
        fwrite($outStream, $chunk);
    }
    fclose($inStream);
    fclose($outStream);

    if ($totalBytes === 0) {
        @unlink($targetPath);
        sendJson(400, ['error' => 'Missing or empty video payload']);
    }

    $sizeMB = $totalBytes / (1024 * 1024);
    $friendlySize = $sizeMB >= 1
        ? number_format($sizeMB, 1) . ' MB (' . strtoupper($ext) . ')'
        : max(1, (int)round($totalBytes / 1024)) . ' KB (' . strtoupper($ext) . ')';

    sendJson(200, [
        'success' => true,
        'url' => '/uploads/' . $uniqueName,
        'ext' => $ext,
        'sizeBytes' => $totalBytes,
        'friendlySize' => $friendlySize,
        'filename' => $uniqueName,
    ]);
}

// 3. Notices API
if ($route === 'notices' && $method === 'GET') {
    $data = readJsonFile($DATA_DIR, 'notices.json');
    if (is_array($data) && isset($data['resetToDefaults']) && $data['resetToDefaults'] === true) {
        sendJson(200, ['notices' => null, 'resetToDefaults' => true, 'source' => 'php']);
    }
    sendJson(200, ['notices' => is_array($data) ? $data : null, 'source' => 'php']);
}

if ($route === 'notices' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $notices = $body['notices'] ?? null;
    if (!is_array($notices)) {
        sendJson(400, ['error' => 'Notices payload must be an array']);
    }

    $sanitized = [];
    foreach ($notices as $index => $notice) {
        if (!is_array($notice)) {
            continue;
        }
        if (isset($notice['attachmentUrl']) && is_string($notice['attachmentUrl']) && strpos($notice['attachmentUrl'], 'data:') === 0) {
            $prefix = sanitizePrefix((string)($notice['attachmentFileName'] ?? $notice['memoNo'] ?? ('notice_' . $index)), 'notice');
            $saved = saveBase64FileToDisk($UPLOADS_DIR, $notice['attachmentUrl'], $prefix);
            if ($saved !== null) {
                $notice['attachmentUrl'] = $saved['url'];
                if (empty($notice['attachmentSize'])) {
                    $notice['attachmentSize'] = $saved['friendlySize'];
                }
                $notice['customFileUploaded'] = true;
            }
        }
        $sanitized[] = $notice;
    }

    writeJsonFile($DATA_DIR, 'notices.json', $sanitized);
    sendJson(200, ['success' => true, 'count' => count($sanitized), 'notices' => $sanitized]);
}

if ($route === 'reset-notices' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    writeJsonFile($DATA_DIR, 'notices.json', ['resetToDefaults' => true]);
    sendJson(200, ['success' => true]);
}

// 4. Safe Binary File Download Endpoint
if ($route === 'download-file' && $method === 'GET') {
    $rawUrl = (string)($_GET['url'] ?? '');
    $requestedName = (string)($_GET['name'] ?? '');
    if ($rawUrl === '') {
        http_response_code(400);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'File URL is required';
        exit;
    }
    $filename = basename((string)(parse_url($rawUrl, PHP_URL_PATH) ?: $rawUrl));
    $uploadsReal = realpath($UPLOADS_DIR);
    $candidate = $uploadsReal ? realpath($uploadsReal . DIRECTORY_SEPARATOR . $filename) : false;

    if ($candidate === false || !$uploadsReal || strpos($candidate, $uploadsReal . DIRECTORY_SEPARATOR) !== 0 || !is_file($candidate)) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Requested file not found on server.';
        exit;
    }

    $ext = strtolower((string)pathinfo($candidate, PATHINFO_EXTENSION));
    $downloadName = $requestedName !== ''
        ? (strpos($requestedName, '.') !== false ? $requestedName : $requestedName . ($ext ? '.' . $ext : ''))
        : basename($candidate);
    $downloadName = preg_replace('/[^a-zA-Z0-9._ -]/', '_', $downloadName) ?: 'download';

    header('Content-Description: File Transfer');
    header('Content-Type: application/octet-stream');
    header('Content-Disposition: attachment; filename="' . $downloadName . '"');
    header('Content-Length: ' . filesize($candidate));
    readfile($candidate);
    exit;
}

// 5. Gallery Photos & Videos API
if ($route === 'gallery-photos' && $method === 'GET') {
    $photos = readJsonFile($DATA_DIR, 'gallery_photos.json');
    sendJson(200, ['photos' => is_array($photos) ? $photos : null, 'source' => 'php']);
}

if ($route === 'gallery-photos' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $photos = $body['photos'] ?? null;
    if (!is_array($photos)) {
        sendJson(400, ['error' => 'Photos payload must be an array']);
    }

    $sanitized = [];
    foreach ($photos as $index => $photo) {
        if (!is_array($photo)) {
            continue;
        }
        if (isset($photo['url']) && is_string($photo['url']) && strpos($photo['url'], 'data:image/') === 0) {
            $slug = sanitizePrefix((string)($photo['titleEn'] ?? ('gallery_' . $index)), 'gallery');
            $diskUrl = saveBase64ImageToDisk($UPLOADS_DIR, $photo['url'], $slug);
            if ($diskUrl !== null) {
                $photo['url'] = $diskUrl;
                $photo['isCustom'] = true;
            }
        }
        $sanitized[] = $photo;
    }

    writeJsonFile($DATA_DIR, 'gallery_photos.json', $sanitized);
    sendJson(200, ['success' => true, 'count' => count($sanitized), 'photos' => $sanitized]);
}

if ($route === 'reset-gallery' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $path = safeDataPath($DATA_DIR, 'gallery_photos.json');
    if (is_file($path)) {
        @unlink($path);
    }
    sendJson(200, ['success' => true]);
}

// 6. Campus Snapshot API
if ($route === 'campus-snapshot' && $method === 'GET') {
    $snapshot = readJsonFile($DATA_DIR, 'campus_snapshot.json');
    sendJson(200, ['snapshot' => is_array($snapshot) ? $snapshot : null, 'source' => 'php']);
}

if ($route === 'campus-snapshot' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $snapshot = $body['snapshot'] ?? null;
    if (!is_array($snapshot)) {
        sendJson(400, ['error' => 'Invalid snapshot payload']);
    }
    if (isset($snapshot['imageUrl']) && is_string($snapshot['imageUrl']) && strpos($snapshot['imageUrl'], 'data:image/') === 0) {
        $diskUrl = saveBase64ImageToDisk($UPLOADS_DIR, $snapshot['imageUrl'], 'campus_snapshot');
        if ($diskUrl !== null) {
            $snapshot['imageUrl'] = $diskUrl;
        }
    }
    writeJsonFile($DATA_DIR, 'campus_snapshot.json', $snapshot);
    sendJson(200, ['success' => true, 'snapshot' => $snapshot]);
}

if ($route === 'reset-campus-snapshot' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $path = safeDataPath($DATA_DIR, 'campus_snapshot.json');
    if (is_file($path)) {
        @unlink($path);
    }
    sendJson(200, ['success' => true, 'snapshot' => null]);
}

// 7. Faculty Passport Photos API
if ($route === 'faculty-photos' && $method === 'GET') {
    $facultyPhotos = readJsonFile($DATA_DIR, 'faculty_photos.json');
    $hasRecord = is_array($facultyPhotos);
    sendJson(200, [
        'facultyPhotos' => $hasRecord ? $facultyPhotos : new stdClass(),
        'hasRecord' => $hasRecord,
        'source' => 'php',
    ]);
}

if ($route === 'faculty-photos' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $incoming = is_array($body['facultyPhotos'] ?? null) ? $body['facultyPhotos'] : [];
    $replaceAll = !empty($body['replaceAll']);

    if ($replaceAll) {
        writeJsonFile($DATA_DIR, 'faculty_photos.json', $incoming);
        sendJson(200, ['success' => true, 'count' => count($incoming)]);
    }

    $existing = readJsonFile($DATA_DIR, 'faculty_photos.json');
    $merged = array_merge(is_array($existing) ? $existing : [], $incoming);
    writeJsonFile($DATA_DIR, 'faculty_photos.json', $merged);
    sendJson(200, ['success' => true, 'count' => count($merged)]);
}

if ($route === 'clear-faculty-photos' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    writeJsonFile($DATA_DIR, 'faculty_photos.json', new stdClass());
    sendJson(200, ['success' => true]);
}

if (strpos($route, 'faculty-photos/') === 0 && $method === 'DELETE') {
    requirePortalAdmin($DATA_DIR);
    $id = rawurldecode(substr($route, strlen('faculty-photos/')));
    $existing = readJsonFile($DATA_DIR, 'faculty_photos.json');
    if (is_array($existing) && isset($existing[$id])) {
        unset($existing[$id]);
        writeJsonFile($DATA_DIR, 'faculty_photos.json', $existing);
    }
    sendJson(200, ['success' => true]);
}

// 8. Custom Faculty Members API
if ($route === 'custom-faculty' && $method === 'GET') {
    $customFaculty = readJsonFile($DATA_DIR, 'custom_faculty.json');
    $hasRecord = is_array($customFaculty);
    sendJson(200, [
        'customFaculty' => $hasRecord ? $customFaculty : [],
        'hasRecord' => $hasRecord,
        'source' => 'php',
    ]);
}

if ($route === 'custom-faculty' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $customFaculty = $body['customFaculty'] ?? [];
    if (is_array($customFaculty)) {
        writeJsonFile($DATA_DIR, 'custom_faculty.json', $customFaculty);
    }
    sendJson(200, ['success' => true, 'count' => is_array($customFaculty) ? count($customFaculty) : 0]);
}

// 9. Custom Logo API
if ($route === 'custom-logo' && $method === 'GET') {
    $logoData = readJsonFile($DATA_DIR, 'custom_logo.json');
    $hasRecord = is_array($logoData) && array_key_exists('logo', $logoData);
    sendJson(200, [
        'logo' => $hasRecord ? $logoData['logo'] : null,
        'hasLogoRecord' => $hasRecord,
        'source' => 'php',
    ]);
}

if ($route === 'custom-logo' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $logo = $body['logo'] ?? null;
    if (is_string($logo) && strpos($logo, 'data:image/') === 0) {
        $saved = saveBase64ImageToDisk($UPLOADS_DIR, $logo, 'school_logo');
        if ($saved !== null) {
            $logo = $saved;
        }
    }
    writeJsonFile($DATA_DIR, 'custom_logo.json', ['logo' => $logo ?: null]);
    sendJson(200, ['success' => true, 'logo' => $logo ?: null]);
}

// 10. Gallery Section Meta API
if ($route === 'gallery-meta' && $method === 'GET') {
    $meta = readJsonFile($DATA_DIR, 'gallery_meta.json');
    sendJson(200, ['meta' => is_array($meta) ? $meta : null, 'source' => 'php']);
}

if ($route === 'gallery-meta' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $meta = is_array($body['meta'] ?? null) ? $body['meta'] : [];
    writeJsonFile($DATA_DIR, 'gallery_meta.json', $meta);
    sendJson(200, ['success' => true]);
}

// 11. Front-Page Hero Background API
if ($route === 'hero-background' && $method === 'GET') {
    $data = readJsonFile($DATA_DIR, 'hero_background.json');
    sendJson(200, ['url' => is_array($data) ? ($data['url'] ?? null) : null, 'source' => 'php']);
}

if ($route === 'hero-background' && $method === 'POST') {
    requirePortalAdmin($DATA_DIR);
    $body = readJsonBody();
    $url = $body['url'] ?? null;
    if (!$url) {
        $path = safeDataPath($DATA_DIR, 'hero_background.json');
        if (is_file($path)) {
            @unlink($path);
        }
        sendJson(200, ['success' => true, 'url' => null]);
    }
    $finalUrl = (string)$url;
    if (strpos($finalUrl, 'data:image/') === 0) {
        $saved = saveBase64ImageToDisk($UPLOADS_DIR, $finalUrl, 'hero_bg');
        if ($saved !== null) {
            $finalUrl = $saved;
        }
    }
    writeJsonFile($DATA_DIR, 'hero_background.json', [
        'url' => $finalUrl,
        'updatedAt' => (int)(microtime(true) * 1000),
    ]);
    sendJson(200, ['success' => true, 'url' => $finalUrl]);
}

sendJson(404, ['error' => 'API endpoint not found', 'path' => $route]);
