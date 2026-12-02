import React, { useState, useEffect } from 'react';
import {
  LogIn,
  LogOut,
  ShieldCheck,
  UserCheck,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Cloud,
  Lock,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  BOOTSTRAPPED_ADMIN_EMAILS,
  isBootstrappedAdminEmail,
  setPortalAdminSession,
  subscribeAdminAuthState,
  signInWithEmailAdmin,
  sendAdminEmailVerification,
  refreshCurrentUserVerification,
  sendAdminPasswordReset,
  signInWithGoogleAdminDetailed,
  signOutAdmin,
} from '../lib/firebase';
import { portalApiFetch, getLastApiProbeDiagnostic } from '../lib/portalApi';
import {
  migrateAllCurrentPortalDataToCloud,
  FIRESTORE_QUOTA_CONSOLE_URL,
  isFirestoreQuotaExhausted,
} from '../utils/firestorePortalSync';
import {
  loadPermanentGalleryPhotos,
  loadAllFacultyPhotos,
  loadCustomFacultyMembers,
  loadCampusSnapshot,
  loadCustomLogo,
  CampusSnapshotData,
} from '../utils/photoStorage';
import { loadNotices } from '../utils/noticeStorage';
import { NOTICES_DATA, SCHOOL_METADATA, Language } from '../data/schoolData';
import campusSnapshotImg from '../assets/images/campus_ict_lab_1791862731258.jpg';

const FALLBACK_CAMPUS_SNAPSHOT: CampusSnapshotData = {
  imageUrl: campusSnapshotImg,
  badgeTextEn: 'NH-46 CORRIDOR • SHAHPUR, BETUL',
  badgeTextHi: 'एनएच-४६ कॉरिडोर • शाहपुर, बैतूल',
  titleEn: 'Computer Science & ICT Lab, Smart Class & Satpura Eco-Campus',
  titleHi: 'शैक्षणिक भवन, कम्प्यूटर साइंस लैब एवं स्मार्ट क्लास',
  subtitleEn: 'CAMPUS SNAPSHOT • UDISE+ ' + SCHOOL_METADATA.udiseCode,
  subtitleHi: 'परिसर छायाचित्र • यू-डायस+ ' + SCHOOL_METADATA.udiseCode,
  fundingBadgeEn: '100% Govt. Funded',
  fundingBadgeHi: '१००% शासकीय वित्तपोषित',
};

interface HamburgerLoginSectionProps {
  lang: Language;
  onActionComplete?: () => void;
}

export const HamburgerLoginSection: React.FC<HamburgerLoginSectionProps> = ({
  lang,
  onActionComplete,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [portalEmail, setPortalEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [portalConfigured, setPortalConfigured] = useState<boolean | null>(null);
  const [backendAvailable, setBackendAvailable] = useState<boolean | null>(null);
  const [emailInput, setEmailInput] = useState<string>('emrslab2024@gmail.com');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isEmailLoading, setIsEmailLoading] = useState<boolean>(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAdminAuthState(({ user: u, isAdmin: ok, portalEmail: pe }) => {
      setUser(u);
      setPortalEmail(pe);
      setIsAdmin(ok);
    });

    portalApiFetch('/backend/admin/status')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data && typeof data.configured === 'boolean') {
          setBackendAvailable(true);
          setPortalConfigured(data.configured);
        } else {
          setBackendAvailable(false);
          setPortalConfigured(null);
        }
      })
      .catch(() => {
        setBackendAvailable(false);
        setPortalConfigured(null);
      });

    if (isFirestoreQuotaExhausted()) {
      setSyncStatus({
        type: 'warning',
        text:
          lang === 'hi'
            ? 'आज का निशुल्क Cloud कोटा पूरा हो गया है (कल स्वतः रीसेट होगा)। बदलाव अभी स्थानीय रूप से सुरक्षित हैं।'
            : 'Daily free Cloud quota reached (resets tomorrow). Edits still save locally.',
      });
    }

    const handleSyncEvent = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          synced: boolean;
          errorCode?: 'cancelled' | 'unauthorized_email' | 'quota_exceeded';
          emailTried?: string | null;
        }>
      ).detail;

      if (!detail) return;

      if (detail.synced) {
        setSyncStatus({
          type: 'success',
          text:
            lang === 'hi'
              ? 'क्लाउड डेटाबेस में स्थायी रूप से सुरक्षित कर दिया गया!'
              : 'Permanently synced to Cloud Firestore!',
        });
      } else if (detail.errorCode === 'quota_exceeded') {
        setSyncStatus({
          type: 'warning',
          text:
            lang === 'hi'
              ? 'आज का निशुल्क Cloud कोटा पूरा हो गया है (कल रीसेट होगा)। बदलाव स्थानीय रूप से सुरक्षित हैं।'
              : 'Daily free Cloud write limit reached (resets tomorrow). Changes saved locally.',
        });
      }
    };

    window.addEventListener('emrs_cloud_sync_status', handleSyncEvent);
    return () => {
      unsubscribe();
      window.removeEventListener('emrs_cloud_sync_status', handleSyncEvent);
    };
  }, [lang]);

  const isAnyLoading = isEmailLoading || isGoogleLoading;

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEmailLoading(true);
    setAuthError(null);
    setAuthInfo(null);
    setSyncStatus(null);
    try {
      const cleanEmail = emailInput.trim().toLowerCase();
      if (!cleanEmail || !passwordInput) {
        setAuthError(
          lang === 'hi'
            ? 'कृपया ईमेल आईडी और पासवर्ड दोनों दर्ज करें।'
            : 'Please enter both Email ID and Password.'
        );
        return;
      }

      if (!isBootstrappedAdminEmail(cleanEmail)) {
        setAuthError(
          lang === 'hi'
            ? `केवल अधिकृत एडमिन ईमेल (${BOOTSTRAPPED_ADMIN_EMAILS.join(' या ')}) से लॉगिन करें।`
            : `Only authorized admin emails (${BOOTSTRAPPED_ADMIN_EMAILS.join(' or ')}) are allowed.`
        );
        return;
      }

      const tryClaimPassword = async (): Promise<'claimed' | 'already_configured' | 'handled_error' | 'unavailable'> => {
        if (passwordInput.length < 6) {
          setAuthError(
            lang === 'hi'
              ? 'पासवर्ड कम से कम 6 अक्षरों का रखें।'
              : 'Please choose a password of at least 6 characters.'
          );
          return 'handled_error';
        }
        try {
          const claimRes = await portalApiFetch('/backend/admin/claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: cleanEmail, password: passwordInput }),
          });
          const claimContentType = claimRes.headers.get('content-type') || '';
          if (claimContentType.includes('application/json')) {
            const claimData = await claimRes.json().catch(() => ({}));
            if (claimRes.ok && claimData?.token) {
              setBackendAvailable(true);
              setPortalConfigured(true);
              setPortalAdminSession(claimData.token, claimData.email || cleanEmail);
              setPasswordInput('');
              setAuthInfo(
                lang === 'hi'
                  ? '✓ पासवर्ड सेव हो गया और एडमिन लॉगिन सक्रिय है (बिना 2-स्टेप वेरिफिकेशन)!'
                  : '✓ Portal password saved & Admin unlocked (no 2-step verification)!'
              );
              if (onActionComplete) onActionComplete();
              return 'claimed';
            }
            if (claimData?.code === 'already_configured') {
              setPortalConfigured(true);
              return 'already_configured';
            }
            if (claimRes.status >= 400 && claimRes.status < 500 && claimRes.status !== 404 && claimRes.status !== 405) {
              setAuthError(
                claimData?.error ||
                  (lang === 'hi'
                    ? 'पासवर्ड सेट नहीं हो सका। कृपया पुनः प्रयास करें।'
                    : 'Unable to set portal password.')
              );
              return 'handled_error';
            }
          }
          setBackendAvailable(false);
          return 'unavailable';
        } catch {
          setBackendAvailable(false);
          return 'unavailable';
        }
      };

      // 1. If direct portal password is not yet configured on server, perform one-time claim
      if (backendAvailable !== false && portalConfigured === false) {
        const claimOutcome = await tryClaimPassword();
        if (claimOutcome === 'claimed' || claimOutcome === 'handled_error') {
          return;
        }
      }

      // 2. Verify direct portal Email + Password against Node / Hostinger PHP server
      let apiUnavailable = backendAvailable === false;
      let serverRejectedCredentials = false;

      if (!apiUnavailable) {
        try {
          const loginRes = await portalApiFetch('/backend/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: cleanEmail, password: passwordInput }),
          });
          const loginContentType = loginRes.headers.get('content-type') || '';
          if (loginContentType.includes('application/json')) {
            setBackendAvailable(true);
            const loginData = await loginRes.json().catch(() => ({}));
            if (loginRes.ok && loginData?.token) {
              setPortalAdminSession(loginData.token, loginData.email || cleanEmail);
              setPasswordInput('');
              if (onActionComplete) onActionComplete();
              return;
            }
            if (loginRes.status === 400 && loginData?.code === 'not_configured') {
              setPortalConfigured(false);
              const claimOutcome = await tryClaimPassword();
              if (claimOutcome === 'claimed' || claimOutcome === 'handled_error') {
                return;
              }
            }
            if (loginRes.status === 401) {
              serverRejectedCredentials = true;
            } else if (loginRes.status === 404 || loginRes.status === 405 || loginRes.status >= 500) {
              apiUnavailable = true;
            }
          } else {
            apiUnavailable = true;
            setBackendAvailable(false);
          }
        } catch {
          apiUnavailable = true;
          setBackendAvailable(false);
        }
      }

      // 3. Fallback / Static-Host path: Firebase Email/Password auth
      const fbResult = await signInWithEmailAdmin(cleanEmail, passwordInput);
      if (fbResult.user) {
        setPasswordInput('');
        if (fbResult.user.emailVerified && onActionComplete) {
          onActionComplete();
        }
        return;
      }

      const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';

      if (fbResult.errorCode === 'too_many_requests') {
        setAuthError(
          lang === 'hi'
            ? 'बहुत अधिक बार गलत प्रयास हुए। कृपया कुछ मिनट बाद पुनः प्रयास करें।'
            : 'Too many login attempts. Please wait a few minutes and try again.'
        );
        return;
      }

      if (fbResult.errorCode === 'unauthorized_domain') {
        setAuthError(
          lang === 'hi'
            ? `लाइव डोमेन (${currentHost}) Firebase Authorized Domains में जुड़ा नहीं है। Firebase Console → Authentication → Settings → Authorized domains में इसे जोड़ें।`
            : `Live domain (${currentHost}) is not listed in Firebase Console → Authentication → Settings → Authorized domains.`
        );
        return;
      }

      if (apiUnavailable && fbResult.errorCode === 'provider_disabled') {
        const diag = getLastApiProbeDiagnostic();
        if (diag === 'php_not_executed') {
          setAuthError(
            lang === 'hi'
              ? `इस डोमेन (${currentHost}) पर PHP चल नहीं रहा है। जांचें कि वेबसाइट Hostinger public_html (PHP) से खुल रही है, या Firebase Email/Password चालू करें।`
              : `PHP is not executing on "${currentHost}". Verify your domain points to Hostinger public_html (not static GitHub Pages), or enable Firebase Email/Password.`
          );
        } else {
          setAuthError(
            lang === 'hi'
              ? `इस डोमेन (${currentHost}) पर /backend/index.php फ़ाइल नहीं मिली (404)। जांचें कि डोमेन Hostinger public_html से ही खुल रहा है और GitHub Actions में FTP_SERVER_DIR सही public_html फ़ोल्डर में अपलोड कर रहा है।`
              : `Could not reach /backend/index.php on "${currentHost}" (404). Verify your domain points to Hostinger public_html and FTP_SERVER_DIR uploads into the site root.`
          );
        }
        return;
      }

      if (apiUnavailable && !serverRejectedCredentials) {
        setAuthError(
          lang === 'hi'
            ? 'पासवर्ड गलत है या इस ईमेल के लिए Firebase में पासवर्ड सेट नहीं है। नीचे "पासवर्ड मदद?" से सेट/रीसेट करें या Hostinger पर Node सर्वर चलाएं।'
            : 'Incorrect password, or no Firebase password is set for this email on static hosting. Click "Password Help?" to set/reset it, or run the Node server.'
        );
        return;
      }

      setAuthError(
        lang === 'hi'
          ? 'गलत ईमेल या पासवर्ड। कृपया सही पासवर्ड दर्ज करें।'
          : 'Invalid email or password. Please check your password and try again.'
      );
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setIsEmailLoading(true);
    setAuthError(null);
    setAuthInfo(null);
    try {
      const status = await sendAdminPasswordReset(emailInput);
      if (status === 'sent') {
        setAuthInfo(
          lang === 'hi'
            ? `${emailInput.trim()} पर पासवर्ड सेट/रीसेट लिंक भेज दिया गया है। अपना इनबॉक्स देखें।`
            : `Password setup/reset link sent to ${emailInput.trim()}. Please check your inbox.`
        );
      } else if (status === 'unauthorized') {
        setAuthError(
          lang === 'hi'
            ? `पासवर्ड रीसेट केवल अधिकृत ईमेल (${BOOTSTRAPPED_ADMIN_EMAILS.join(' या ')}) के लिए उपलब्ध है।`
            : `Password reset is only available for authorized admin emails (${BOOTSTRAPPED_ADMIN_EMAILS.join(' or ')}).`
        );
      } else if (status === 'provider_disabled') {
        setAuthError(
          lang === 'hi'
            ? 'Firebase Console → Authentication → Sign-in method में Email/Password चालू करने के बाद ही ईमेल पासवर्ड सेट/रीसेट लिंक काम करेगा।'
            : 'Enable Email/Password in Firebase Console → Authentication → Sign-in method first to send password setup/reset links (or set ADMIN_PORTAL_PASSWORD on the Node server).'
        );
      } else {
        setAuthError(
          lang === 'hi'
            ? 'पासवर्ड रीसेट लिंक नहीं भेजा जा सका। Node सर्वर के लिए ADMIN_PORTAL_PASSWORD सेट करें या Firebase Console जांचें।'
            : 'Unable to send reset email. Check Firebase Console Email/Password settings or set ADMIN_PORTAL_PASSWORD on the Node server.'
        );
      }
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleSendVerification = async () => {
    if (!user) return;
    setIsEmailLoading(true);
    setAuthError(null);
    setAuthInfo(null);
    try {
      const sent = await sendAdminEmailVerification(user);
      if (sent) {
        setAuthInfo(
          lang === 'hi'
            ? `${user.email} पर वेरिफिकेशन लिंक भेज दिया गया है। इनबॉक्स में लिंक पर क्लिक करके नीचे "रिफ्रेश करें" दबाएं।`
            : `Verification link sent to ${user.email}. Click the link in your inbox, then click Refresh below.`
        );
      } else {
        setAuthError(
          lang === 'hi'
            ? 'वेरिफिकेशन ईमेल भेजने में त्रुटि हुई। कृपया कुछ क्षण बाद प्रयास करें।'
            : 'Failed to send verification email. Please wait a moment and try again.'
        );
      }
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleRefreshVerification = async () => {
    setIsEmailLoading(true);
    setAuthError(null);
    setAuthInfo(null);
    try {
      const res = await refreshCurrentUserVerification();
      setUser(res.user);
      setIsAdmin(res.isAdmin);
      if (res.isAdmin) {
        setAuthInfo(
          lang === 'hi'
            ? '✓ ईमेल सत्यापित हो गया और एडमिन विकल्प अनलॉक हो गए!'
            : '✓ Email verified and Admin controls unlocked!'
        );
        if (onActionComplete) onActionComplete();
      } else {
        setAuthError(
          lang === 'hi'
            ? 'ईमेल अभी सत्यापित नहीं हुआ है। कृपया इनबॉक्स में प्राप्त लिंक पर क्लिक करें।'
            : 'Email is not verified yet. Please click the verification link in your inbox first.'
        );
      }
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setAuthError(null);
    setAuthInfo(null);
    setSyncStatus(null);
    try {
      const res = await signInWithGoogleAdminDetailed();
      if (!res.user) {
        const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
        if (res.errorCode === 'unauthorized_domain') {
          setAuthError(
            lang === 'hi'
              ? `इस डोमेन (${currentHost}) को Firebase Console → Authentication → Settings → Authorized domains में जोड़ना ज़रूरी है। उसके बाद ही लाइव वेबसाइट पर Google लॉगिन काम करेगा।`
              : `Domain "${currentHost}" is not authorized for Google Sign-In. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
          );
        } else if (res.errorCode === 'popup_blocked') {
          setAuthError(
            lang === 'hi'
              ? 'ब्राउज़र ने Google लॉगिन पॉप-अप ब्लॉक कर दिया है। पॉप-अप अनुमति दें या ऊपर ईमेल व पासवर्ड से लॉगिन करें।'
              : 'Browser blocked the Google sign-in popup. Allow popups or sign in with Email & Password above.'
          );
        } else if (res.errorCode === 'provider_disabled') {
          setAuthError(
            lang === 'hi'
              ? 'Firebase Console में Google साइन-इन चालू नहीं है।'
              : 'Google Sign-In is disabled in Firebase Console.'
          );
        } else if (res.errorCode === 'network_error') {
          setAuthError(
            lang === 'hi'
              ? 'नेटवर्क त्रुटि के कारण Google लॉगिन नहीं हो सका। इंटरनेट जांचें।'
              : 'Network error during Google sign-in. Please check your connection.'
          );
        } else {
          setAuthError(
            lang === 'hi'
              ? 'Google लॉगिन रद्द या बंद हो गया। ऊपर ईमेल व पासवर्ड से सीधा लॉगिन करें।'
              : 'Google sign-in was cancelled or closed. You can log in directly using Email & Password above.'
          );
        }
      } else if (onActionComplete) {
        onActionComplete();
      }
    } catch {
      setAuthError(
        lang === 'hi'
          ? 'लॉगिन करने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
          : 'Sign-in failed. Please try again.'
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsEmailLoading(true);
    setAuthError(null);
    setAuthInfo(null);
    setSyncStatus(null);
    try {
      await signOutAdmin();
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleSyncAllToCloud = async () => {
    setIsSyncing(true);
    setSyncStatus(null);
    try {
      const [
        galleryPhotos,
        facultyPhotos,
        customFaculty,
        campusSnapshot,
        notices,
        customLogo,
      ] = await Promise.all([
        loadPermanentGalleryPhotos([]),
        loadAllFacultyPhotos(),
        loadCustomFacultyMembers(),
        loadCampusSnapshot(FALLBACK_CAMPUS_SNAPSHOT),
        loadNotices(NOTICES_DATA),
        loadCustomLogo(),
      ]);

      const result = await migrateAllCurrentPortalDataToCloud({
        galleryPhotos,
        facultyPhotos,
        customFaculty,
        campusSnapshot,
        notices,
        customLogo,
      });

      if (result.errorCode === 'quota_exceeded') {
        setSyncStatus({
          type: 'warning',
          text:
            lang === 'hi'
              ? `निशुल्क Firestore कोटा पूरा हुआ (${result.syncedItems} आइटम सिंक हुए)। कल पुनः प्रयास करें।`
              : `Daily free Firestore quota exceeded (${result.syncedItems} synced). Resets tomorrow.`,
        });
        return;
      }

      if (result.errorCode === 'unauthorized_email' || result.errorCode === 'cancelled') {
        const adminEmailsEn = BOOTSTRAPPED_ADMIN_EMAILS.join(' or ');
        const adminEmailsHi = BOOTSTRAPPED_ADMIN_EMAILS.join(' या ');
        setSyncStatus({
          type: 'error',
          text:
            lang === 'hi'
              ? `केवल अधिकृत एडमिन ईमेल (${adminEmailsHi}) क्लाउड सिंक कर सकते हैं।`
              : `Only ${adminEmailsEn} can sync changes to Cloud Firestore.`,
        });
        return;
      }

      setSyncStatus({
        type: 'success',
        text:
          lang === 'hi'
            ? `✓ सफलतापूर्वक ${result.syncedItems} आइटम क्लाउड में सुरक्षित हो गए!`
            : `✓ Synced ${result.syncedItems} portal items permanently to Cloud!`,
      });
    } catch (err) {
      console.error('Cloud migration failed:', err);
      setSyncStatus({
        type: 'error',
        text:
          lang === 'hi'
            ? 'क्लाउड सिंक के दौरान त्रुटि हुई।'
            : 'Error syncing data to Cloud Firestore.',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const activeEmail = user?.email || portalEmail;
  const isSignedInAny = Boolean(user || portalEmail);
  const isUnverifiedCandidate =
    Boolean(user) && !user?.emailVerified && isBootstrappedAdminEmail(user?.email) && !portalEmail;

  const initials = (user?.displayName || activeEmail || 'E')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="p-3.5 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] uppercase font-mono-code tracking-wider text-[#C85A32] font-bold flex items-center gap-1">
          {isAdmin ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          ) : (
            <Lock className="w-3 h-3 text-[#C85A32]" />
          )}
          <span>
            {lang === 'hi' ? 'एडमिन लॉगिन व वेबसाइट नियंत्रण' : 'ADMIN LOGIN & SITE CONTROLS'}
          </span>
        </span>
        {isSignedInAny && (
          <span
            className={`px-2 py-0.5 rounded-xs font-mono-code text-[10px] font-bold ${
              isAdmin
                ? 'bg-emerald-700 text-white'
                : 'bg-amber-600 text-white'
            }`}
          >
            {isAdmin
              ? lang === 'hi'
                ? 'एडमिन सक्रिय'
                : 'ADMIN'
              : isUnverifiedCandidate
              ? lang === 'hi'
                ? 'सत्यापन शेष'
                : 'VERIFY EMAIL'
              : lang === 'hi'
              ? 'केवल पठन'
              : 'VIEW ONLY'}
          </span>
        )}
      </div>

      {isSignedInAny ? (
        <div className="space-y-2.5">
          <div className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-[#DCD3C2]">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Account avatar'}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-[#143628]/25 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#143628] text-[#FAF7F2] font-mono-code text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#143628] truncate">
                {user?.displayName || (lang === 'hi' ? 'ईएमआरएस एडमिन खाता' : 'EMRS Admin Account')}
              </p>
              <p className="text-[11px] font-mono-code text-[#4A5550] truncate">
                {activeEmail}
              </p>
              <p className="text-[10px] mt-0.5 flex items-center gap-1 font-medium">
                {isAdmin ? (
                  <>
                    <ShieldCheck className="w-3 h-3 shrink-0 text-emerald-700" />
                    <span className="text-emerald-800">
                      {lang === 'hi'
                        ? 'सभी एडिट व अपलोड विकल्प अनलॉक हैं'
                        : 'All website edit & upload controls unlocked'}
                    </span>
                  </>
                ) : isUnverifiedCandidate ? (
                  <>
                    <Mail className="w-3 h-3 shrink-0 text-amber-700" />
                    <span className="text-amber-800">
                      {lang === 'hi'
                        ? 'केवल 1 बार ईमेल लिंक सत्यापित करें (कोई 2-स्टेप OTP नहीं)'
                        : 'One-time email link verification required'}
                    </span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-3 h-3 shrink-0 text-[#C85A32]" />
                    <span className="text-[#B91C1C]">
                      {lang === 'hi'
                        ? `बदलाव हेतु ${BOOTSTRAPPED_ADMIN_EMAILS.join(' या ')} से लॉगिन करें`
                        : `Sign in with ${BOOTSTRAPPED_ADMIN_EMAILS.join(' or ')} to edit`}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          {isUnverifiedCandidate && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 space-y-2">
              <p className="text-[11px] text-amber-900 leading-relaxed">
                {lang === 'hi'
                  ? 'एडमिन सुरक्षा हेतु ईमेल पर एक बार सत्यापन लिंक क्लिक करें, फिर रिफ्रेश दबाएं।'
                  : 'For admin database security, click the one-time verification link sent to your email, then click Refresh.'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSendVerification}
                  disabled={isAnyLoading}
                  className="flex-1 px-2.5 py-1.5 rounded-md bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                >
                  {lang === 'hi' ? 'लिंक भेजें' : 'Send Email Link'}
                </button>
                <button
                  type="button"
                  onClick={handleRefreshVerification}
                  disabled={isAnyLoading}
                  className="flex-1 px-2.5 py-1.5 rounded-md bg-[#143628] hover:bg-[#1E4D39] text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                >
                  {lang === 'hi' ? 'सत्यापित / रिफ्रेश' : 'Verify & Refresh'}
                </button>
              </div>
            </div>
          )}

          {isAdmin && user && (
            <button
              type="button"
              onClick={handleSyncAllToCloud}
              disabled={isSyncing}
              className="w-full px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 shadow-2xs"
            >
              {isSyncing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Cloud className="w-3.5 h-3.5" />
              )}
              <span>
                {isSyncing
                  ? lang === 'hi'
                    ? 'क्लाउड सिंक हो रहा है...'
                    : 'Syncing All Data to Cloud...'
                  : lang === 'hi'
                  ? 'सभी डेटा क्लाउड में सिंक करें'
                  : 'Sync All Changes to Cloud'}
              </span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isAnyLoading}
              className="flex-1 px-3 py-2 rounded-lg border border-[#DCD3C2] bg-white hover:bg-[#FAF7F2] text-[#143628] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#C85A32] ${isGoogleLoading ? 'animate-spin' : ''}`} />
              <span>{lang === 'hi' ? 'Google से बदलें' : 'Switch via Google'}</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={isAnyLoading}
              className="flex-1 px-3 py-2 rounded-lg bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5 text-[#D99B26]" />
              <span>{lang === 'hi' ? 'लॉग आउट' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {portalConfigured === false ? (
            <div className="p-2 rounded-lg bg-amber-50 border border-amber-300 text-[11px] text-amber-950 leading-relaxed">
              {lang === 'hi'
                ? 'पहली बार सेटअप: नीचे अपनी एडमिन ईमेल आईडी व नया पासवर्ड डालकर सीधा लॉगिन शुरू करें (कोई 2-स्टेप वेरिफिकेशन नहीं)।'
                : 'First-time setup: enter your admin email and choose a portal password below for direct login (no 2-step verification).'}
            </div>
          ) : (
            <p className="text-xs text-[#4A5550] leading-relaxed">
              {lang === 'hi'
                ? 'केवल एडमिन ईमेल आईडी व पासवर्ड से सीधा लॉगिन करें (बिना 2-स्टेप वेरिफिकेशन के)।'
                : 'Sign in directly with your Administrator Email ID and Password (no 2-step verification).'}
            </p>
          )}

          <form onSubmit={handleEmailSignIn} className="space-y-2">
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-[#7A8B82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="emrslab2024@gmail.com"
                autoComplete="email"
                required
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-white border border-[#DCD3C2] focus:border-[#143628] focus:outline-none text-xs text-[#143628] font-mono-code"
              />
            </div>

            <div className="relative">
              <KeyRound className="w-3.5 h-3.5 text-[#7A8B82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={
                  portalConfigured === false
                    ? lang === 'hi'
                      ? 'नया पासवर्ड बनाएं (कम से कम 6 अक्षर)'
                      : 'Create Portal Password (min 6 chars)'
                    : lang === 'hi'
                    ? 'पासवर्ड दर्ज करें'
                    : 'Enter Password'
                }
                autoComplete={portalConfigured === false ? 'new-password' : 'current-password'}
                required
                className="w-full pl-8 pr-9 py-2 rounded-lg bg-white border border-[#DCD3C2] focus:border-[#143628] focus:outline-none text-xs text-[#143628]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8B82] hover:text-[#143628] cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] px-0.5">
              <span className="text-[#7A8B82] font-mono-code truncate max-w-[60%]">
                {BOOTSTRAPPED_ADMIN_EMAILS.join(' / ')}
              </span>
              {portalConfigured !== false && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={isAnyLoading}
                  className="text-[#C85A32] hover:text-[#143628] font-semibold underline cursor-pointer disabled:opacity-50"
                >
                  {lang === 'hi' ? 'पासवर्ड मदद?' : 'Password Help?'}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isAnyLoading}
              className="w-full px-4 py-2.5 rounded-lg bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer disabled:opacity-60"
            >
              <LogIn className="w-4 h-4 text-[#D99B26]" />
              <span>
                {isEmailLoading
                  ? lang === 'hi'
                    ? 'लॉगिन हो रहा है...'
                    : 'Signing in...'
                  : portalConfigured === false
                  ? lang === 'hi'
                    ? 'पासवर्ड सेट करें व लॉगिन करें'
                    : 'Set Password & Login Directly'
                  : lang === 'hi'
                  ? 'ईमेल व पासवर्ड से लॉगिन करें'
                  : 'Login with Email & Password'}
              </span>
            </button>
          </form>

          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-[#DCD3C2]" />
            <span className="text-[10px] font-mono-code uppercase text-[#7A8B82]">
              {lang === 'hi' ? 'या' : 'or'}
            </span>
            <div className="h-px flex-1 bg-[#DCD3C2]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isAnyLoading}
            className="w-full px-3 py-2 rounded-lg border border-[#DCD3C2] bg-white hover:bg-[#FAF7F2] text-[#143628] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>
              {isGoogleLoading
                ? lang === 'hi'
                  ? 'Google लॉगिन खुल रहा है...'
                  : 'Signing in with Google...'
                : lang === 'hi'
                ? 'Google खाते से लॉगिन करें'
                : 'Continue with Google'}
            </span>
          </button>
        </div>
      )}

      {syncStatus && (
        <div
          className={`p-2 rounded-lg border text-[11px] font-medium flex items-start gap-1.5 ${
            syncStatus.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : syncStatus.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          {syncStatus.type === 'success' ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <span className="block">{syncStatus.text}</span>
            {syncStatus.type === 'warning' && (
              <a
                href={FIRESTORE_QUOTA_CONSOLE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold text-[#143628] hover:text-[#C85A32] inline-block"
              >
                {lang === 'hi' ? 'Firestore कोटा देखें' : 'View Firestore Quota'}
              </a>
            )}
          </div>
        </div>
      )}

      {authInfo && (
        <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-start gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-700" />
          <span>{authInfo}</span>
        </div>
      )}

      {authError && (
        <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-800 text-[11px] flex items-start gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-700" />
          <span>{authError}</span>
        </div>
      )}
    </div>
  );
};
