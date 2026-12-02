/**
 * Portal API Transport Helper
 * Works seamlessly across:
 *  1. Node.js / Express backend (`server.ts`) via `/backend/*`
 *  2. Hostinger `public_html` PHP with `.htaccess` rewrite via `/backend/*`
 *  3. Hostinger `public_html` PHP WITHOUT `.htaccess` / mod_rewrite via `/backend/index.php?__route=*`
 */

let phpDirectRouterDetected: boolean | null = null;
let lastProbeDiagnostic: 'ok' | 'not_found' | 'php_not_executed' | 'network_error' | null = null;

export function toPhpRouterUrl(apiPath: string): string {
  if (!apiPath.startsWith('/backend/')) return apiPath;
  const withoutPrefix = apiPath.slice('/backend/'.length);
  const qIdx = withoutPrefix.indexOf('?');
  const route = qIdx === -1 ? withoutPrefix : withoutPrefix.slice(0, qIdx);
  const existingQuery = qIdx === -1 ? '' : withoutPrefix.slice(qIdx + 1);
  const encodedRoute = encodeURIComponent(route);
  return existingQuery
    ? `/backend/index.php?__route=${encodedRoute}&${existingQuery}`
    : `/backend/index.php?__route=${encodedRoute}`;
}

export function getResolvedApiUrl(apiPath: string): string {
  return phpDirectRouterDetected === true ? toPhpRouterUrl(apiPath) : apiPath;
}

export function getLastApiProbeDiagnostic():
  | 'ok'
  | 'not_found'
  | 'php_not_executed'
  | 'network_error'
  | null {
  return lastProbeDiagnostic;
}

export function resetApiRouterCache(): void {
  phpDirectRouterDetected = null;
  lastProbeDiagnostic = null;
}

export async function portalApiFetch(
  apiPath: string,
  init?: RequestInit
): Promise<Response> {
  if (phpDirectRouterDetected === true) {
    return fetch(toPhpRouterUrl(apiPath), init);
  }

  let firstRes: Response | null = null;
  try {
    firstRes = await fetch(apiPath, init);
    const ct = (firstRes.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('application/json')) {
      phpDirectRouterDetected = false;
      lastProbeDiagnostic = 'ok';
      return firstRes;
    }
  } catch {
    firstRes = null;
  }

  // Fallback: hit `/backend/index.php?__route=...` directly in case `.htaccess` was skipped or rewrite is disabled
  try {
    const phpRes = await fetch(toPhpRouterUrl(apiPath), init);
    const phpCt = (phpRes.headers.get('content-type') || '').toLowerCase();
    if (phpCt.includes('application/json')) {
      phpDirectRouterDetected = true;
      lastProbeDiagnostic = 'ok';
      return phpRes;
    }

    if (phpRes.status === 404) {
      lastProbeDiagnostic = 'not_found';
    } else {
      try {
        const preview = await phpRes.clone().text();
        if (preview.trimStart().startsWith('<?php')) {
          lastProbeDiagnostic = 'php_not_executed';
        } else {
          lastProbeDiagnostic = 'not_found';
        }
      } catch {
        lastProbeDiagnostic = 'not_found';
      }
    }
    return phpRes;
  } catch {
    lastProbeDiagnostic = firstRes ? 'not_found' : 'network_error';
    if (firstRes) return firstRes;
    throw new Error('Portal API unreachable');
  }
}
