import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  onIdTokenChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  getDoc,
} from 'firebase/firestore';
import { getFirestore as getLiteFirestore } from 'firebase/firestore/lite';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const liteDb = getLiteFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'superhumanai02@gmail.com',
  'emrslab2024@gmail.com',
] as const;
export const BOOTSTRAPPED_ADMIN_EMAIL = BOOTSTRAPPED_ADMIN_EMAILS[0];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate Firestore connection on initial boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration (client is offline).');
    }
  }
}
testConnection();

export function isBootstrappedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return BOOTSTRAPPED_ADMIN_EMAILS.some((e) => e.toLowerCase() === normalized);
}

export async function isAuthorizedAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (isBootstrappedAdminEmail(user.email)) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists() && adminSnap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export interface AdminAuthResult {
  user: User | null;
  errorCode?: 'cancelled' | 'unauthorized_email';
  emailTried?: string | null;
}

export type EmailSignInErrorCode =
  | 'invalid_input'
  | 'provider_disabled'
  | 'invalid_credentials'
  | 'unauthorized_domain'
  | 'network_error'
  | 'too_many_requests'
  | 'unknown';

export interface EmailSignInResult {
  user: User | null;
  errorCode?: EmailSignInErrorCode;
}

export async function signInWithEmailAdmin(
  email: string,
  password: string
): Promise<EmailSignInResult> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !password) {
    return { user: null, errorCode: 'invalid_input' };
  }
  try {
    const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return { user: credential.user };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/operation-not-allowed') {
      return { user: null, errorCode: 'provider_disabled' };
    }
    if (code === 'auth/unauthorized-domain') {
      return { user: null, errorCode: 'unauthorized_domain' };
    }
    if (code === 'auth/network-request-failed') {
      return { user: null, errorCode: 'network_error' };
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found' ||
      code === 'auth/invalid-email'
    ) {
      return { user: null, errorCode: 'invalid_credentials' };
    }
    if (code === 'auth/too-many-requests') {
      return { user: null, errorCode: 'too_many_requests' };
    }
    return { user: null, errorCode: 'unknown' };
  }
}

export async function sendAdminEmailVerification(user: User): Promise<boolean> {
  try {
    await sendEmailVerification(user);
    return true;
  } catch (err) {
    console.warn('Email verification send failed:', err);
    return false;
  }
}

export async function refreshCurrentUserVerification(): Promise<{
  user: User | null;
  isAdmin: boolean;
}> {
  if (!auth.currentUser) return { user: null, isAdmin: false };
  await auth.currentUser.reload();
  await auth.currentUser.getIdToken(true);
  const ok = await isAuthorizedAdminUser(auth.currentUser);
  return { user: auth.currentUser, isAdmin: ok };
}

export async function sendAdminPasswordReset(
  email: string
): Promise<'sent' | 'unauthorized' | 'provider_disabled' | 'error'> {
  const cleanEmail = email.trim();
  if (!isBootstrappedAdminEmail(cleanEmail)) {
    return 'unauthorized';
  }
  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return 'sent';
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/operation-not-allowed') {
      return 'provider_disabled';
    }
    return 'error';
  }
}

let portalAdminSession: { token: string; email: string } | null = null;
let lastFirebaseUser: User | null = null;
let lastFirebaseAdmin = false;

type AuthStateListener = (state: {
  user: User | null;
  isAdmin: boolean;
  portalEmail: string | null;
}) => void;

const authStateListeners = new Set<AuthStateListener>();

function emitAuthStateToAll(): void {
  const portalEmail =
    portalAdminSession && isBootstrappedAdminEmail(portalAdminSession.email)
      ? portalAdminSession.email
      : null;
  const effectiveIsAdmin = lastFirebaseAdmin || Boolean(portalEmail);
  authStateListeners.forEach((cb) =>
    cb({
      user: lastFirebaseUser,
      isAdmin: effectiveIsAdmin,
      portalEmail,
    })
  );
}

export function setPortalAdminSession(token: string, email: string): void {
  if (!token || !isBootstrappedAdminEmail(email)) return;
  portalAdminSession = { token, email: email.trim().toLowerCase() };
  emitAuthStateToAll();
}

export function clearPortalAdminSession(): void {
  if (!portalAdminSession) return;
  portalAdminSession = null;
  emitAuthStateToAll();
}

export function hasPortalAdminSession(): boolean {
  return Boolean(
    portalAdminSession && isBootstrappedAdminEmail(portalAdminSession.email)
  );
}

export function getPortalAuthHeaders(): Record<string, string> {
  if (portalAdminSession?.token && isBootstrappedAdminEmail(portalAdminSession.email)) {
    return { Authorization: `Bearer ${portalAdminSession.token}` };
  }
  return {};
}

export function getPortalAdminEmail(): string | null {
  return hasPortalAdminSession() ? portalAdminSession!.email : null;
}

export type GoogleSignInErrorCode =
  | 'unauthorized_domain'
  | 'popup_blocked'
  | 'popup_closed'
  | 'provider_disabled'
  | 'network_error'
  | 'unknown';

export interface GoogleSignInResult {
  user: User | null;
  errorCode?: GoogleSignInErrorCode;
  rawCode?: string;
}

export async function signInWithGoogleAdminDetailed(): Promise<GoogleSignInResult> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { user: result.user };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    console.warn('Google sign-in error:', code || err);
    if (code === 'auth/unauthorized-domain') {
      return { user: null, errorCode: 'unauthorized_domain', rawCode: code };
    }
    if (code === 'auth/popup-blocked') {
      return { user: null, errorCode: 'popup_blocked', rawCode: code };
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return { user: null, errorCode: 'popup_closed', rawCode: code };
    }
    if (code === 'auth/operation-not-allowed') {
      return { user: null, errorCode: 'provider_disabled', rawCode: code };
    }
    if (code === 'auth/network-request-failed') {
      return { user: null, errorCode: 'network_error', rawCode: code };
    }
    return { user: null, errorCode: 'unknown', rawCode: code || undefined };
  }
}

export async function signInWithGoogleAdmin(): Promise<User | null> {
  const res = await signInWithGoogleAdminDetailed();
  return res.user;
}

export async function signOutAdmin(): Promise<void> {
  clearPortalAdminSession();
  try {
    await signOut(auth);
  } catch (err) {
    console.warn('Sign out error:', err);
  }
}

export async function ensureAdminAuthDetailed(): Promise<AdminAuthResult> {
  if (auth.currentUser) {
    const ok = await isAuthorizedAdminUser(auth.currentUser);
    if (ok) return { user: auth.currentUser };
  }
  const user = await signInWithGoogleAdmin();
  if (!user) return { user: null, errorCode: 'cancelled' };
  const ok = await isAuthorizedAdminUser(user);
  if (!ok) {
    const tried = user.email;
    await signOutAdmin();
    return { user: null, errorCode: 'unauthorized_email', emailTried: tried };
  }
  return { user };
}

export async function ensureAdminAuth(): Promise<User | null> {
  if (!auth.currentUser && hasPortalAdminSession()) {
    return null;
  }
  const res = await ensureAdminAuthDetailed();
  if (typeof window !== 'undefined' && !res.user) {
    window.dispatchEvent(
      new CustomEvent('emrs_cloud_sync_status', {
        detail: {
          synced: false,
          errorCode: res.errorCode || 'cancelled',
          emailTried: res.emailTried || null,
        },
      })
    );
  }
  return res.user;
}

let idTokenSubscriptionActive = false;

export function subscribeAdminAuthState(callback: AuthStateListener): () => void {
  authStateListeners.add(callback);

  if (!idTokenSubscriptionActive) {
    idTokenSubscriptionActive = true;
    onIdTokenChanged(auth, async (user) => {
      lastFirebaseUser = user;
      lastFirebaseAdmin = user ? await isAuthorizedAdminUser(user) : false;
      emitAuthStateToAll();
    });
  }

  // Emit current snapshot immediately
  const portalEmail = getPortalAdminEmail();
  callback({
    user: lastFirebaseUser,
    isAdmin: lastFirebaseAdmin || Boolean(portalEmail),
    portalEmail,
  });

  return () => {
    authStateListeners.delete(callback);
  };
}
