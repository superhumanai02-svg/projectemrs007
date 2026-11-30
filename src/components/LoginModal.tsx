/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
  LogOut,
  Building2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Language } from '../data/schoolData';

export type UserRole = 'staff' | 'student' | 'admin';

export interface UserSession {
  role: UserRole;
  username: string;
  name: string;
  title: string;
  idNumber: string;
  departmentOrClass: string;
  loginTime: string;
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  initialRole?: UserRole;
  currentSession: UserSession | null;
  onLogin: (session: UserSession) => void;
  onLogout: () => void;
}

const PRESET_ACCOUNTS: Record<
  UserRole,
  {
    roleLabelEn: string;
    roleLabelHi: string;
    defaultEmail: string;
    defaultPassword: string;
    nameEn: string;
    nameHi: string;
    titleEn: string;
    titleHi: string;
    idNumber: string;
    departmentEn: string;
    departmentHi: string;
    icon: typeof Briefcase;
    descriptionEn: string;
    descriptionHi: string;
    portalFeaturesEn: string[];
    portalFeaturesHi: string[];
  }
> = {
  staff: {
    roleLabelEn: 'Faculty & Staff Portal',
    roleLabelHi: 'शिक्षक एवं कर्मचारी पोर्टल',
    defaultEmail: 'faculty.shahpur@emrs.mp.gov.in',
    defaultPassword: 'StaffPassword@2025',
    nameEn: 'Dr. Rameshwar Uikey',
    nameHi: 'डॉ. रामेश्वर उइके',
    titleEn: 'PGT Computer Science & ICT Coordinator',
    titleHi: 'स्नातकोत्तर शिक्षक (कम्प्यूटर साइंस) एवं आईसीटी प्रभारी',
    idNumber: 'EMRS-EMP-0418',
    departmentEn: 'Department of Secondary & Sr. Secondary Education',
    departmentHi: 'माध्यमिक एवं उच्चतर माध्यमिक शिक्षा विभाग',
    icon: Briefcase,
    descriptionEn: 'Access daily attendance registers, CBSE internal assessment entry, syllabus tracking, and hostel duty rosters.',
    descriptionHi: 'दैनिक उपस्थिति पंजी, सीबीएसई आंतरिक मूल्यांकन, पाठ्यक्रम प्रगति एवं छात्रावास ड्यूटी रोस्टर तक पहुंच।',
    portalFeaturesEn: [
      'CBSE Internal Assessment & Term Marks Registry',
      'Daily Smart-Class Attendance & Leave Approvals',
      'Residential Hostel Warden Log & Mess Duty Roster',
      'NCERT/NESTS Curriculum Lesson Planning Repository',
    ],
    portalFeaturesHi: [
      'सीबीएसई आंतरिक मूल्यांकन एवं सत्रांत अंक प्रविष्टि',
      'दैनिक स्मार्ट-क्लास उपस्थिति एवं अवकाश अनुमोदन',
      'आवासीय छात्रावास वार्डन लॉग एवं मेस ड्यूटी रोस्टर',
      'एनसीईआरटी/नेस्ट्स पाठ योजना एवं अध्ययन सामग्री',
    ],
  },
  student: {
    roleLabelEn: 'Student & Parent Desk',
    roleLabelHi: 'छात्र एवं अभिभावक पोर्टल',
    defaultEmail: 'student.class10@emrs.mp.gov.in',
    defaultPassword: 'StudentPassword@2025',
    nameEn: 'Anjali Marawi',
    nameHi: 'अंजलि मरावी',
    titleEn: 'Class X-A • Board Roll: 104829',
    titleHi: 'कक्षा १०-अ • बोर्ड रोल: १०४८२९',
    idNumber: 'EMRSST-2022-841',
    departmentEn: 'Residential Scholar • Gondwana House',
    departmentHi: 'आवासीय छात्रा • गोंडवाना सदन',
    icon: GraduationCap,
    descriptionEn: 'Check semester report cards, mess diet schedule, daily homework assignments, and medical infirmary logs.',
    descriptionHi: 'सत्रांत अंकसूची, मेस आहार तालिका, दैनिक गृहकार्य एवं स्वास्थ्य परीक्षण रिकॉर्ड देखें।',
    portalFeaturesEn: [
      'Official CBSE Progress Report & Term Grade Sheet',
      'Weekly Nutritional Mess Menu & Daily Meal Timetable',
      'Library Digital Card & Issued Books Tracker',
      'Infirmary Health Card & Height/Weight Trackers',
    ],
    portalFeaturesHi: [
      'सीबीएसई प्रगति पत्रक एवं सत्रांत ग्रेड शीट',
      'साप्ताहिक पोषणयुक्त मेस मेनू एवं भोजन समय सारणी',
      'पुस्तकालय डिजिटल कार्ड एवं निर्गमित पुस्तकें',
      'आरोग्यशाला स्वास्थ्य पत्रक एवं शारीरिक माप विवरण',
    ],
  },
  admin: {
    roleLabelEn: 'Principal & Administration',
    roleLabelHi: 'प्राचार्य एवं प्रशासनिक डेस्क',
    defaultEmail: 'principal.shahpur@emrs.mp.gov.in',
    defaultPassword: 'AdminSecureKey@2025',
    nameEn: 'Shri S. K. Dhurwey',
    nameHi: 'श्री एस. के. धुर्वे',
    titleEn: 'Principal / Head of Institution',
    titleHi: 'प्राचार्य / संस्था प्रमुख',
    idNumber: 'MPTW-PRIN-082',
    departmentEn: 'Office of the Principal • EMRS Shahpur (Betul)',
    departmentHi: 'कार्यालय प्राचार्य • एकलव्य विद्यालय शाहपुर (बैतूल)',
    icon: ShieldCheck,
    descriptionEn: 'Manage UDISE+ submissions, CBSE OASIS verification, MPSARAS quota seats, and public statutory disclosures.',
    descriptionHi: 'यू-डायस+ आंकड़े, सीबीएसई ओएसिस प्रमाणीकरण, एमपीसरस आरक्षण सीटें एवं अनिवार्य प्रकटीकरण प्रबंधन।',
    portalFeaturesEn: [
      'UDISE+ 23420808204 Central MIS Synchronization',
      'CBSE Affiliation 1020083 Statutory Compliance Hub',
      'EMRSST Entrance Seat Allocation & Document Verification',
      'Financial Grants & Special Central Assistance Auditing',
    ],
    portalFeaturesHi: [
      'यू-डायस+ २३४२०८०८२०४ केंद्रीय एमआईएस सिंक',
      'सीबीएसई संबद्धता १०२००८३ वैधानिक अनुपालन केंद्र',
      'एकलव्य चयन परीक्षा सीट आवंटन एवं अभिलेख सत्यापन',
      'वित्तीय अनुदान एवं विशेष केंद्रीय सहायता लेखा परीक्षण',
    ],
  },
};

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  lang,
  initialRole = 'staff',
  currentSession,
  onLogin,
  onLogout,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loginSuccessView, setLoginSuccessView] = useState(false);

  // Sync selected role when modal opens with initial role
  React.useEffect(() => {
    if (isOpen) {
      if (!currentSession) {
        setSelectedRole(initialRole);
        setEmail('');
        setPassword('');
        setErrorMsg(null);
        setLoginSuccessView(false);
      }
    }
  }, [isOpen, initialRole, currentSession]);

  if (!isOpen) return null;

  const currentRoleConfig = PRESET_ACCOUNTS[selectedRole];

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg(null);
    setEmail('');
    setPassword('');
  };

  const handleApplyDemoCredentials = () => {
    setEmail(currentRoleConfig.defaultEmail);
    setPassword(currentRoleConfig.defaultPassword);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim()) {
      setErrorMsg(lang === 'hi' ? 'कृपया ई-मेल अथवा उपयोगकर्ता आईडी दर्ज करें।' : 'Please enter your email or institutional ID.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg(lang === 'hi' ? 'कृपया अपना पासवर्ड दर्ज करें।' : 'Please enter your password.');
      return;
    }

    setIsLoading(true);
    // Simulate real institutional authentication validation
    setTimeout(() => {
      setIsLoading(false);
      const isDemoMatch = email.trim().toLowerCase() === currentRoleConfig.defaultEmail.toLowerCase();

      const newSession: UserSession = {
        role: selectedRole,
        username: email.trim(),
        name: isDemoMatch ? (lang === 'hi' ? currentRoleConfig.nameHi : currentRoleConfig.nameEn) : email.split('@')[0],
        title: isDemoMatch ? (lang === 'hi' ? currentRoleConfig.titleHi : currentRoleConfig.titleEn) : `${currentRoleConfig.roleLabelEn} Member`,
        idNumber: isDemoMatch ? currentRoleConfig.idNumber : `EMRS-${Math.floor(1000 + Math.random() * 9000)}`,
        departmentOrClass: lang === 'hi' ? currentRoleConfig.departmentHi : currentRoleConfig.departmentEn,
        loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      };

      onLogin(newSession);
      setLoginSuccessView(true);
    }, 600);
  };

  const handleLogoutClick = () => {
    onLogout();
    setLoginSuccessView(false);
    setEmail('');
    setPassword('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#143628]/60 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-dialog-title"
    >
      <div className="relative w-full max-w-xl bg-[#FAF7F2] rounded-2xl border border-[#DCD3C2] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#143628] text-[#FAF7F2] px-5 sm:px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D99B26]/20 border border-[#D99B26]/40 flex items-center justify-center text-[#D99B26]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 id="login-dialog-title" className="text-base sm:text-lg font-serif font-semibold text-[#FAF7F2] flex items-center gap-2">
                {lang === 'hi' ? 'ईएमआरएस एकीकृत पोर्टल लॉगिन' : 'EMRS Integrated Portal Login'}
              </h2>
              <p className="text-[11px] text-[#FAF7F2]/70 font-sans">
                {lang === 'hi'
                  ? 'एकलव्य आदर्श आवासीय विद्यालय शाहपुर • शासकीय लॉगिन'
                  : 'Eklavya Model Residential School, Shahpur • Official Gateway'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#FAF7F2]/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Active Session Display if logged in */}
          {currentSession && !loginSuccessView ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white border border-[#DCD3C2] shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#143628]/10 text-[#143628] flex items-center justify-center">
                      <currentRoleConfig.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono-code tracking-wider text-[#C85A32] font-semibold">
                        {lang === 'hi' ? 'सक्रिय सत्र' : 'Active Authenticated Session'}
                      </span>
                      <h3 className="text-base font-serif font-bold text-[#143628]">{currentSession.name}</h3>
                      <p className="text-xs text-[#4A5550]">{currentSession.title}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#143628] text-[#FAF7F2]">
                    {PRESET_ACCOUNTS[currentSession.role]?.[lang === 'hi' ? 'roleLabelHi' : 'roleLabelEn']}
                  </span>
                </div>

                <div className="pt-2 border-t border-[#F3EDE2] grid grid-cols-2 gap-2 text-xs text-[#4A5550]">
                  <div>
                    <span className="text-[10px] uppercase text-[#7A8B82] block">{lang === 'hi' ? 'पहचान संख्या' : 'Institutional ID'}</span>
                    <span className="font-mono font-medium text-[#143628]">{currentSession.idNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-[#7A8B82] block">{lang === 'hi' ? 'लॉगिन समय' : 'Logged In At'}</span>
                    <span className="font-mono font-medium text-[#143628]">{currentSession.loginTime}</span>
                  </div>
                </div>

                <div className="pt-1">
                  <span className="text-[10px] uppercase text-[#7A8B82] block">{lang === 'hi' ? 'विभाग / प्रभाग' : 'Department / Division'}</span>
                  <span className="text-xs text-[#143628] font-medium">{currentSession.departmentOrClass}</span>
                </div>
              </div>

              {/* Portal Modules Access Links */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[#143628] uppercase tracking-wider">
                  {lang === 'hi' ? 'अधिकृत पोर्टल सेवाएं' : 'Authorized Portal Services'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PRESET_ACCOUNTS[currentSession.role][lang === 'hi' ? 'portalFeaturesHi' : 'portalFeaturesEn'].map((feat, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-[#F3EDE2] border border-[#DCD3C2] text-xs font-medium text-[#143628] flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#143628] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCD3C2]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg bg-[#143628] text-[#FAF7F2] text-xs font-semibold hover:bg-[#1C4D39] transition-colors"
                >
                  {lang === 'hi' ? 'पोर्टल जारी रखें' : 'Continue to Portal'}
                </button>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="px-4 py-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'सत्र समाप्त करें (लॉग आउट)' : 'End Session (Log Out)'}</span>
                </button>
              </div>
            </div>
          ) : loginSuccessView && currentSession ? (
            /* Login Success Screen */
            <div className="space-y-4 py-2 text-center animate-fade-in">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-serif font-bold text-[#143628]">
                  {lang === 'hi' ? 'लॉगिन सफल!' : 'Authentication Successful'}
                </h3>
                <p className="text-xs text-[#4A5550] mt-1">
                  {lang === 'hi'
                    ? `स्वागत है, ${currentSession.name}! आपका सत्र सक्रिय कर दिया गया है।`
                    : `Welcome, ${currentSession.name}! Your official session is active.`}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#DCD3C2] text-left text-xs space-y-2">
                <div className="flex justify-between items-center text-[#4A5550]">
                  <span>{lang === 'hi' ? 'भूमिका:' : 'Role:'}</span>
                  <span className="font-semibold text-[#143628]">
                    {PRESET_ACCOUNTS[currentSession.role][lang === 'hi' ? 'roleLabelHi' : 'roleLabelEn']}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[#4A5550]">
                  <span>{lang === 'hi' ? 'सत्र टोकन / आईडी:' : 'Session ID:'}</span>
                  <span className="font-mono font-medium text-[#143628]">{currentSession.idNumber}</span>
                </div>
                <div className="flex justify-between items-center text-[#4A5550]">
                  <span>{lang === 'hi' ? 'समय:' : 'Timestamp:'}</span>
                  <span className="font-mono text-[#143628]">{currentSession.loginTime}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-lg bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs font-semibold transition-colors cursor-pointer"
              >
                {lang === 'hi' ? 'पोर्टल पर आगे बढ़ें' : 'Proceed to Dashboard'}
              </button>
            </div>
          ) : (
            /* Login Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selector Tabs */}
              <div>
                <label className="text-xs font-semibold text-[#143628] uppercase tracking-wider block mb-2">
                  {lang === 'hi' ? 'पोर्टल का चयन करें:' : 'Select Portal Category:'}
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EBE4D5] rounded-xl border border-[#DCD3C2]">
                  {(['staff', 'student', 'admin'] as UserRole[]).map((role) => {
                    const cfg = PRESET_ACCOUNTS[role];
                    const Icon = cfg.icon;
                    const isActive = selectedRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleRoleChange(role)}
                        className={`py-2 px-2 rounded-lg text-xs font-medium transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                          isActive
                            ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                            : 'text-[#143628] hover:bg-[#FAF7F2]/60'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate w-full text-center text-[11px] leading-tight font-semibold">
                          {role === 'staff'
                            ? lang === 'hi' ? 'शिक्षक' : 'Faculty'
                            : role === 'student'
                            ? lang === 'hi' ? 'छात्र/पालक' : 'Student'
                            : lang === 'hi' ? 'प्राचार्य' : 'Principal'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Role Info Box */}
              <div className="p-3 rounded-xl bg-white border border-[#DCD3C2] text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-serif font-bold text-[#143628]">
                    {currentRoleConfig[lang === 'hi' ? 'roleLabelHi' : 'roleLabelEn']}
                  </span>
                  <button
                    type="button"
                    onClick={handleApplyDemoCredentials}
                    className="text-[11px] text-[#C85A32] hover:text-[#9A3412] font-semibold underline underline-offset-2 cursor-pointer flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{lang === 'hi' ? 'डेमो क्रेडेंशियल भरें' : 'Fill Demo Logins'}</span>
                  </button>
                </div>
                <p className="text-[#4A5550] text-[11px] leading-relaxed">
                  {currentRoleConfig[lang === 'hi' ? 'descriptionHi' : 'descriptionEn']}
                </p>
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Credentials Form Inputs */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#143628] block mb-1">
                    {selectedRole === 'staff'
                      ? lang === 'hi' ? 'कर्मचारी ई-मेल / आईडी' : 'Staff Email / Employee ID'
                      : selectedRole === 'student'
                      ? lang === 'hi' ? 'छात्र प्रवेश संख्या / ई-मेल' : 'Scholar Roll / Admission ID'
                      : lang === 'hi' ? 'प्रशासनिक ई-मेल' : 'Principal / Admin Email'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#7A8B82]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={currentRoleConfig.defaultEmail}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] placeholder-[#7A8B82]/60 focus:outline-none focus:border-[#143628] focus:ring-1 focus:ring-[#143628]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#143628] block mb-1">
                    {lang === 'hi' ? 'पासवर्ड / सुरक्षा पिन' : 'Password / Security PIN'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#7A8B82]">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-9 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] placeholder-[#7A8B82]/60 focus:outline-none focus:border-[#143628] focus:ring-1 focus:ring-[#143628]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7A8B82] hover:text-[#143628] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-lg bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {isLoading ? (
                    <span>{lang === 'hi' ? 'सत्यापित किया जा रहा है...' : 'Authenticating...'}</span>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>{lang === 'hi' ? 'सुरक्षित लॉगिन करें' : 'Sign In Securely'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Statutory external quick-links footer */}
              <div className="pt-2 border-t border-[#DCD3C2] text-[11px] text-[#4A5550] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#143628]">
                    {lang === 'hi' ? 'सीधे सरकारी पोर्टल लिंक:' : 'External Statutory Portals:'}
                  </span>
                  <span className="text-[10px] text-[#7A8B82]">{lang === 'hi' ? 'बाहरी वेबसाइट' : 'Govt. Portals'}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <a
                    href="https://mpsaras.mp.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-md bg-[#F3EDE2] hover:bg-[#EBE4D5] text-[10px] text-[#143628] font-medium text-center truncate flex items-center justify-center gap-1"
                  >
                    <span>MPSARAS MP</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
                  </a>
                  <a
                    href="https://tribal.nic.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-md bg-[#F3EDE2] hover:bg-[#EBE4D5] text-[10px] text-[#143628] font-medium text-center truncate flex items-center justify-center gap-1"
                  >
                    <span>NESTS Central</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
                  </a>
                  <a
                    href="https://cbse.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-md bg-[#F3EDE2] hover:bg-[#EBE4D5] text-[10px] text-[#143628] font-medium text-center truncate flex items-center justify-center gap-1"
                  >
                    <span>CBSE OASIS</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
                  </a>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
