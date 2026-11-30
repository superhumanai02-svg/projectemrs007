/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Bell,
  FileText,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Award,
  BookOpen,
  Users,
  Calendar,
  ArrowUpRight,
  Menu,
  X,
  CheckCircle2,
  Compass,
  Sparkles,
  Building2,
  ExternalLink,
  Search,
  ChevronRight,
  Camera,
  Pencil,
  RotateCcw,
  Plus,
  Download,
  FileSpreadsheet,
  Image as ImageIcon,
  Upload,
  Trash2,
} from 'lucide-react';
import {
  SCHOOL_METADATA,
  NOTICES_DATA,
  NoticeItem,
  Language,
} from './data/schoolData';
import {
  InstitutionalCrest,
  GondGeometricDivider,
} from './components/InstitutionalCrest';
import { NoticeModal } from './components/NoticeModal';
import { NoticeEditModal } from './components/NoticeEditModal';
import { MandatoryDisclosureModal } from './components/MandatoryDisclosureModal';
import { LogoChangeModal } from './components/LogoChangeModal';
import { AdmissionPortalSection } from './components/AdmissionPortalSection';
import { ResidentialLifeSection } from './components/ResidentialLifeSection';
import { AcademicsAndFacultySection } from './components/AcademicsAndFacultySection';
import { PhotoGallerySection } from './components/PhotoGallerySection';
import { CampusSnapshotModal } from './components/CampusSnapshotModal';
import { HeroBackgroundModal } from './components/HeroBackgroundModal';
import { HamburgerLoginSection } from './components/HamburgerLoginSection';
import { subscribeAdminAuthState } from './lib/firebase';
import {
  loadNotices,
  saveNotices,
  resetNotices,
  downloadOrOpenNoticeFile,
} from './utils/noticeStorage';
import {
  CampusSnapshotData,
  loadCampusSnapshot,
  saveCampusSnapshot,
  resetCampusSnapshot,
  loadHeroBackground,
  saveHeroBackground,
  resetHeroBackground,
} from './utils/photoStorage';
import campusSnapshotImg from './assets/images/campus_ict_lab_1791862731258.jpg';
import satpuraCampusHeroImg from './assets/images/satpura_campus_hero_1795054792179.jpg';

const DEFAULT_CAMPUS_SNAPSHOT: CampusSnapshotData = {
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

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [fontScale, setFontScale] = useState<'normal' | 'large'>('normal');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signedInUserEmail, setSignedInUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const hamburgerContainerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeAdminAuthState(({ user, isAdmin: ok, portalEmail }) => {
      setSignedInUserEmail(user?.email || portalEmail || null);
      setIsAdmin(ok);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setIsLogoModalOpen(false);
      setIsHeroBgModalOpen(false);
      setIsSnapshotEditOpen(false);
      setIsNoticeEditOpen(false);
      setNoticeToEdit(null);
      setDeleteConfirmNoticeId(null);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        hamburgerContainerRef.current &&
        !hamburgerContainerRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [mobileMenuOpen]);

  // Notice Board Data, Filter & Modal State
  const [notices, setNotices] = useState<NoticeItem[]>(NOTICES_DATA);
  const [selectedNoticeCategory, setSelectedNoticeCategory] = useState<string>('All');
  const [noticeSearch, setNoticeSearch] = useState<string>('');
  const [activeNoticeModal, setActiveNoticeModal] = useState<NoticeItem | null>(null);
  const [isNoticeEditOpen, setIsNoticeEditOpen] = useState<boolean>(false);
  const [noticeToEdit, setNoticeToEdit] = useState<NoticeItem | null>(null);
  const [deleteConfirmNoticeId, setDeleteConfirmNoticeId] = useState<string | null>(null);

  // Load notices from server JSON storage on mount and listen to updates
  useEffect(() => {
    loadNotices(NOTICES_DATA).then((loaded) => {
      setNotices(loaded);
    });

    const handleNoticesUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<NoticeItem[]>;
      if (customEvent.detail && Array.isArray(customEvent.detail)) {
        setNotices(customEvent.detail);
      }
    };

    window.addEventListener('emrs-notices-updated', handleNoticesUpdated);
    return () => {
      window.removeEventListener('emrs-notices-updated', handleNoticesUpdated);
    };
  }, []);

  const handleSaveNotice = async (savedItem: NoticeItem) => {
    const existingIndex = notices.findIndex((n) => n.id === savedItem.id);
    let updatedList: NoticeItem[];
    if (existingIndex >= 0) {
      updatedList = [...notices];
      updatedList[existingIndex] = savedItem;
    } else {
      updatedList = [savedItem, ...notices];
    }
    setNotices(updatedList);
    await saveNotices(updatedList);

    if (activeNoticeModal && activeNoticeModal.id === savedItem.id) {
      setActiveNoticeModal(savedItem);
    }
  };

  const handleDeleteNotice = async (noticeId: string) => {
    const updatedList = notices.filter((n) => n.id !== noticeId);
    setNotices(updatedList);
    setDeleteConfirmNoticeId(null);
    await saveNotices(updatedList);
    if (activeNoticeModal && activeNoticeModal.id === noticeId) {
      setActiveNoticeModal(null);
    }
    if (noticeToEdit && noticeToEdit.id === noticeId) {
      setNoticeToEdit(null);
      setIsNoticeEditOpen(false);
    }
  };

  const handleResetAllNotices = async () => {
    const restored = await resetNotices(NOTICES_DATA);
    setNotices(restored);
  };

  // Mandatory Public Disclosure Modal State
  const [isDisclosureOpen, setIsDisclosureOpen] = useState<boolean>(false);

  // Logo Change Modal State
  const [isLogoModalOpen, setIsLogoModalOpen] = useState<boolean>(false);

  // Campus Snapshot State & Modals
  const [campusSnapshot, setCampusSnapshot] = useState<CampusSnapshotData>(DEFAULT_CAMPUS_SNAPSHOT);
  const [isSnapshotLightboxOpen, setIsSnapshotLightboxOpen] = useState<boolean>(false);
  const [isSnapshotEditOpen, setIsSnapshotEditOpen] = useState<boolean>(false);

  // Front-Page Hero Background State & Modal
  const [heroBgUrl, setHeroBgUrl] = useState<string | null>(null);
  const [isHeroBgModalOpen, setIsHeroBgModalOpen] = useState<boolean>(false);

  // Load saved snapshot and hero background on mount and listen to updates
  useEffect(() => {
    loadCampusSnapshot(DEFAULT_CAMPUS_SNAPSHOT).then((data) => {
      setCampusSnapshot(data);
    });
    loadHeroBackground().then((bg) => {
      if (bg) setHeroBgUrl(bg);
    });

    const handleSnapshotUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<CampusSnapshotData>;
      if (customEvent.detail) {
        setCampusSnapshot(customEvent.detail);
      }
    };

    const handleHeroBgUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<string | null>;
      setHeroBgUrl(customEvent.detail || null);
    };

    window.addEventListener('emrs_campus_snapshot_updated', handleSnapshotUpdated);
    window.addEventListener('emrs_hero_bg_updated', handleHeroBgUpdated);
    return () => {
      window.removeEventListener('emrs_campus_snapshot_updated', handleSnapshotUpdated);
      window.removeEventListener('emrs_hero_bg_updated', handleHeroBgUpdated);
    };
  }, []);

  const handleSaveCampusSnapshot = async (updated: CampusSnapshotData) => {
    const saved = await saveCampusSnapshot(updated);
    setCampusSnapshot(saved);
  };

  const handleResetCampusSnapshot = async () => {
    const restored = await resetCampusSnapshot(DEFAULT_CAMPUS_SNAPSHOT);
    setCampusSnapshot(restored);
  };

  const handleSaveHeroBackground = async (url: string) => {
    const savedUrl = await saveHeroBackground(url);
    setHeroBgUrl(savedUrl);
  };

  const handleResetHeroBackground = async () => {
    await resetHeroBackground();
    setHeroBgUrl(null);
  };

  const noticeCategories = [
    'All',
    'Administration',
    'Admissions',
    'CBSE Exams',
    'Hostel & Mess',
    'Sports & Cultural',
    'Tenders',
  ];

  const filteredNotices = notices.filter((item) => {
    const matchesCat =
      selectedNoticeCategory === 'All' || item.category === selectedNoticeCategory;
    const matchesSearch =
      item.titleEn.toLowerCase().includes(noticeSearch.toLowerCase()) ||
      item.titleHi.includes(noticeSearch) ||
      item.memoNo.toLowerCase().includes(noticeSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#FAF7F2] text-[#1A211E] ${
        fontScale === 'large' ? 'text-[106%]' : ''
      }`}
    >
      {/* 1. TOP GOVERNMENT & STATUTORY RIBBON */}
      <div className="bg-[#0F291E] text-[#FAF7F2] border-b border-[#1E4D39] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-medium text-[#FAF7F2]/90">
              {lang === 'hi'
                ? 'जनजातीय कार्य मंत्रालय, भारत सरकार एवं म.प्र. शासन (MPSARAS) के अंतर्गत संचालित'
                : 'Ministry of Tribal Affairs, Govt. of India & MPSARAS (Govt. of M.P.)'}
            </span>
            <span className="hidden md:inline text-[#D99B26]">•</span>
            <div className="hidden sm:flex items-center gap-3 font-mono-code text-[11px] text-[#D99B26]">
              <span>CBSE AFF: {SCHOOL_METADATA.cbseAffiliationNo}</span>
              <span>|</span>
              <span>UDISE+: {SCHOOL_METADATA.udiseCode}</span>
              <span>|</span>
              <a href="tel:XXXXXXXXXX" className="hover:underline flex items-center gap-1 text-white">
                <span>HELPDESK:</span> <strong className="text-[#D99B26]">XXXXXXXXXX</strong>
              </a>
              <span>|</span>
              <a href={`mailto:${SCHOOL_METADATA.email}`} className="hover:underline text-[#FAF7F2]/90">
                {SCHOOL_METADATA.email}
              </a>
            </div>
          </div>

          {/* Right Utility Controls: Mandatory Disclosure, Font Scale, Language Switcher */}
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={() => setIsDisclosureOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#C85A32] hover:bg-[#D99B26] hover:text-[#0F291E] text-[#FAF7F2] font-mono-code text-[11px] font-bold transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {lang === 'hi' ? 'अनिवार्य प्रकटीकरण (CBSE)' : 'Mandatory Public Disclosure'}
              </span>
            </button>

            {/* Font Size Toggle */}
            <div className="hidden sm:flex items-center border border-[#1E4D39] rounded-sm overflow-hidden font-mono-code text-[11px]">
              <button
                type="button"
                onClick={() => setFontScale('normal')}
                className={`px-2 py-0.5 cursor-pointer ${
                  fontScale === 'normal'
                    ? 'bg-[#D99B26] text-[#0F291E] font-bold'
                    : 'text-[#FAF7F2]/80 hover:bg-[#1E4D39]'
                }`}
                title="Standard Text Size"
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontScale('large')}
                className={`px-2 py-0.5 cursor-pointer ${
                  fontScale === 'large'
                    ? 'bg-[#D99B26] text-[#0F291E] font-bold'
                    : 'text-[#FAF7F2]/80 hover:bg-[#1E4D39]'
                }`}
                title="Larger Text Size"
              >
                A+
              </button>
            </div>

            {/* Bilingual Toggle */}
            <div className="flex items-center bg-[#143628] border border-[#D99B26]/40 rounded-md p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-0.5 rounded-xs text-[11px] font-semibold transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#D99B26] text-[#0F291E]'
                    : 'text-[#FAF7F2]/80 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2.5 py-0.5 rounded-xs text-[11px] font-semibold transition-colors cursor-pointer ${
                  lang === 'hi'
                    ? 'bg-[#D99B26] text-[#0F291E]'
                    : 'text-[#FAF7F2]/80 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. STICKY INSTITUTIONAL MASTHEAD & NAVIGATION */}
      <header
        ref={hamburgerContainerRef}
        className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#DCD3C2] shadow-2xs"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex items-center justify-between py-3.5 gap-4">
            {/* School Crest & Title Block */}
            <div className="flex items-center gap-3.5">
              <div className="relative shrink-0 group">
                <a href="#top" aria-label="EMRS Shahpur Home">
                  <InstitutionalCrest className="w-14 h-14 sm:w-16 sm:h-16 transition-transform group-hover:scale-105" />
                </a>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setIsLogoModalOpen(true)}
                    className="absolute -bottom-1 -right-1 p-1 rounded-full bg-[#143628] hover:bg-[#C85A32] text-white shadow-xs border border-white cursor-pointer transition-transform hover:scale-110"
                    title={lang === 'hi' ? 'लोगो बदलें / अपलोड लिंक' : 'Change Logo / Upload Link'}
                    aria-label="Change Logo"
                  >
                    <Camera className="w-3 h-3 text-[#D99B26]" />
                  </button>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] sm:text-[11px] font-mono-code uppercase tracking-widest text-[#C85A32] font-bold">
                    ESTD. 2000 • SHAHPUR, DIST. BETUL (M.P.)
                  </span>
                  <span className="hidden sm:inline-block px-2 py-0.2 rounded-xs bg-[#143628]/10 text-[#143628] font-mono-code text-[10px] font-semibold">
                    {SCHOOL_METADATA.mottoSanskrit}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setIsLogoModalOpen(true)}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-[#C85A32]/10 hover:bg-[#C85A32] text-[#C85A32] hover:text-white font-mono-code text-[10px] font-semibold transition-colors cursor-pointer"
                      title={lang === 'hi' ? 'लोगो बदलें / अपलोड लिंक' : 'Change Logo / Upload Link'}
                    >
                      <Camera className="w-2.5 h-2.5" />
                      <span>{lang === 'hi' ? 'लोगो बदलें' : 'Change Logo'}</span>
                    </button>
                  )}
                </div>
                <a href="#top">
                  <h1 className="font-serif-editorial text-lg sm:text-xl lg:text-2xl font-bold text-[#143628] leading-tight hover:text-[#C85A32] transition-colors">
                    {lang === 'hi' ? SCHOOL_METADATA.nameHi : SCHOOL_METADATA.nameEn}
                  </h1>
                </a>
                <p className="text-xs text-[#4A5550] font-medium hidden sm:block">
                  {lang === 'hi' ? SCHOOL_METADATA.nameEn : SCHOOL_METADATA.nameHi}
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-1" aria-label="Main Navigation">
              {[
                { href: '#about', labelEn: 'About EMRS', labelHi: 'विद्यालय परिचय' },
                { href: '#notices', labelEn: 'Notice Board', labelHi: 'सूचना पटल' },
                { href: '#academics', labelEn: 'Academics & Results', labelHi: 'शैक्षणिक एवं परिणाम' },
                { href: '#faculty', labelEn: 'Faculty', labelHi: 'शिक्षक मंडल' },
                { href: '#gallery', labelEn: 'Photo Gallery', labelHi: 'छायाचित्र वीथिका' },
                { href: '#residential', labelEn: 'Residential Life', labelHi: 'आवासीय जीवन' },
                { href: '#admissions', labelEn: 'Admissions (EMRSST)', labelHi: 'प्रवेश (EMRSST)' },
                { href: '#contact', labelEn: 'Contact', labelHi: 'संपर्क' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="px-2.5 py-2 rounded-lg text-xs font-semibold text-[#1A211E] hover:bg-[#F3EDE2] hover:text-[#143628] transition-colors"
                >
                  {lang === 'hi' ? link.labelHi : link.labelEn}
                </a>
              ))}
              <a
                href="#admissions"
                className="ml-1.5 px-3.5 py-2.5 rounded-lg bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <span>{lang === 'hi' ? 'प्रवेश पात्रता' : 'Eligibility'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#D99B26]" />
              </a>
            </nav>

            {/* Hamburger Menu Toggle (Desktop & Mobile — houses Login Section & Navigation) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`relative p-2.5 rounded-lg border transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                mobileMenuOpen
                  ? 'border-[#143628] bg-[#143628] text-[#FAF7F2]'
                  : isAdmin
                  ? 'border-emerald-600/50 bg-emerald-50 text-[#143628] hover:bg-emerald-100'
                  : signedInUserEmail
                  ? 'border-amber-500/50 bg-amber-50 text-[#143628] hover:bg-amber-100'
                  : 'border-[#DCD3C2] bg-[#F3EDE2] text-[#143628] hover:bg-[#EAE1D0]'
              }`}
              aria-label="Toggle Portal Menu & Login"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Desktop Hamburger Dropdown Panel (shown on xl+ screens under the hamburger icon) */}
          {mobileMenuOpen && (
            <div className="hidden xl:block absolute right-8 top-full mt-2 w-96 bg-[#FAF7F2] border border-[#DCD3C2] rounded-2xl shadow-2xl p-4 space-y-4 z-50">
              <HamburgerLoginSection lang={lang} />

              <div className="pt-2 border-t border-[#DCD3C2] space-y-2">
                <div className="text-[10px] uppercase font-mono-code tracking-wider text-[#7A8B82] font-bold px-1">
                  {lang === 'hi' ? 'पोर्टल त्वरित विकल्प' : 'PORTAL QUICK CONTROLS'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsDisclosureOpen(true);
                    }}
                    className="px-3 py-2 rounded-lg bg-[#F3EDE2] hover:bg-[#EBE4D5] text-xs font-semibold text-[#143628] text-left cursor-pointer transition-colors"
                  >
                    {lang === 'hi' ? 'CBSE प्रकटीकरण' : 'CBSE Disclosure'}
                  </button>
                  <a
                    href="#gallery"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg bg-[#F3EDE2] hover:bg-[#EBE4D5] text-xs font-semibold text-[#143628] text-left transition-colors"
                  >
                    {lang === 'hi' ? 'छायाचित्र वीथिका' : 'Photo Gallery'}
                  </a>
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setIsLogoModalOpen(true);
                        }}
                        className="px-3 py-2 rounded-lg bg-[#143628]/10 hover:bg-[#143628]/20 text-xs font-semibold text-[#143628] text-left cursor-pointer transition-colors"
                      >
                        {lang === 'hi' ? 'लोगो बदलें' : 'Change Logo'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setIsHeroBgModalOpen(true);
                        }}
                        className="px-3 py-2 rounded-lg bg-[#143628]/10 hover:bg-[#143628]/20 text-xs font-semibold text-[#143628] text-left cursor-pointer transition-colors"
                      >
                        {lang === 'hi' ? 'पृष्ठभूमि बदलें' : 'Hero Background'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Mobile & Tablet Hamburger Drawer */}
          {mobileMenuOpen && (
            <div className="xl:hidden py-4 border-t border-[#DCD3C2] space-y-4">
              {/* Login Section under Hamburger Icon */}
              <HamburgerLoginSection lang={lang} />

              {isAdmin && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsLogoModalOpen(true);
                    }}
                    className="px-3 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] text-xs font-semibold text-center cursor-pointer"
                  >
                    {lang === 'hi' ? 'लोगो बदलें' : 'Change Logo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsHeroBgModalOpen(true);
                    }}
                    className="px-3 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] text-xs font-semibold text-center cursor-pointer"
                  >
                    {lang === 'hi' ? 'पृष्ठभूमि बदलें' : 'Hero Background'}
                  </button>
                </div>
              )}

              {/* Quick Navigation Links */}
              <div>
                <div className="text-[10px] uppercase font-mono-code tracking-wider text-[#7A8B82] font-bold px-1 mb-2">
                  {lang === 'hi' ? 'त्वरित नेविगेशन' : 'QUICK NAVIGATION'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { href: '#about', labelEn: 'About EMRS Shahpur', labelHi: 'विद्यालय परिचय' },
                    { href: '#notices', labelEn: 'Notice Board', labelHi: 'सूचना पटल' },
                    { href: '#academics', labelEn: 'Academics & CBSE', labelHi: 'शैक्षणिक एवं परिणाम' },
                    { href: '#faculty', labelEn: 'Faculty Directory', labelHi: 'शिक्षक निर्देशिका' },
                    { href: '#gallery', labelEn: 'Photo Gallery', labelHi: 'छायाचित्र वीथिका' },
                    { href: '#residential', labelEn: 'Hostel & Mess Menu', labelHi: 'आवासीय एवं मेस' },
                    { href: '#admissions', labelEn: 'Admissions Portal', labelHi: 'प्रवेश पोर्टल' },
                    { href: '#contact', labelEn: 'Location & Contact', labelHi: 'संपर्क सूत्र' },
                  ].map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-2.5 rounded-lg bg-[#F3EDE2] text-xs font-semibold text-[#143628] flex items-center justify-between hover:bg-[#EBE4D5] transition-colors"
                    >
                      <span className="truncate mr-1">{lang === 'hi' ? link.labelHi : link.labelEn}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Direct links to external statutory portals */}
              <div className="p-3 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] flex items-center justify-between text-[11px] text-[#4A5550]">
                <span className="font-semibold text-[#143628]">{lang === 'hi' ? 'केंद्रीय पोर्टल:' : 'Central Portals:'}</span>
                <div className="flex items-center gap-2 font-mono">
                  <a
                    href="https://mpsaras.mp.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#143628] underline underline-offset-2 flex items-center gap-0.5"
                  >
                    MPSARAS <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <span>·</span>
                  <a
                    href="https://tribal.nic.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#143628] underline underline-offset-2 flex items-center gap-0.5"
                  >
                    NESTS <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <span>·</span>
                  <a
                    href="https://cbse.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#143628] underline underline-offset-2 flex items-center gap-0.5"
                  >
                    CBSE <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              {/* Statutory UDISE and CBSE Affiliation Badges */}
              <div className="pt-1 flex items-center justify-between text-[11px] font-mono-code text-[#4A5550] px-1">
                <span>UDISE+: {SCHOOL_METADATA.udiseCode}</span>
                <span>CBSE Aff: {SCHOOL_METADATA.cbseAffiliationNo}</span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* 3. LIVE RUNNING CIRCULARS TICKER */}
      <div className="bg-[#F3EDE2] border-b border-[#DCD3C2] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <div className="bg-[#C85A32] text-[#FAF7F2] px-3 py-2 text-[11px] font-mono-code font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0 z-10">
            <Bell className="w-3.5 h-3.5 animate-bounce" />
            <span>{lang === 'hi' ? 'ताज़ा सूचनाएं' : 'LIVE CIRCULARS'}</span>
          </div>
          <div className="overflow-hidden relative w-full py-2 pl-4">
            <div className="animate-marquee flex items-center gap-10 text-xs font-medium text-[#143628]">
              {[...(notices.length > 0 ? notices : NOTICES_DATA), ...(notices.length > 0 ? notices : NOTICES_DATA)].map((item, idx) => (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  onClick={() => setActiveNoticeModal(item)}
                  className="inline-flex items-center gap-2 hover:text-[#C85A32] transition-colors cursor-pointer shrink-0"
                >
                  <span className="font-mono-code text-[11px] font-bold px-1.5 py-0.5 rounded-xs bg-[#143628]/10 text-[#143628]">
                    {item.date}
                  </span>
                  <span className="underline decoration-[#DCD3C2] underline-offset-4">
                    {lang === 'hi' ? item.titleHi : item.titleEn}
                  </span>
                  {item.isUrgent && (
                    <span className="px-1.5 py-0.2 bg-[#B91C1C] text-white text-[10px] font-mono-code rounded-xs uppercase">
                      NEW
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. ASYMMETRIC EDITORIAL HERO SECTION */}
      <section id="top" className="relative overflow-hidden pt-10 pb-16 sm:py-20 border-b border-[#DCD3C2]">
        {/* Full-bleed Front-Page Campus Landscape Background Image */}
        <img
          src={heroBgUrl || satpuraCampusHeroImg}
          alt=""
          aria-hidden="true"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = satpuraCampusHeroImg;
          }}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />
        {/* High-legibility warm editorial veil over campus scene */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/92 via-[#FAF7F2]/80 to-[#FAF7F2]/48 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FAF7F2]/80 to-transparent pointer-events-none" />

        {/* Subtle front-page background customization trigger (Admin Only) */}
        {isAdmin && (
          <button
            type="button"
            onClick={() => setIsHeroBgModalOpen(true)}
            className="relative sm:absolute z-20 sm:bottom-4 sm:right-6 ml-4 mb-4 sm:m-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F291E]/85 hover:bg-[#143628] text-[#FAF7F2] border border-[#D99B26]/50 shadow-md font-mono-code text-[11px] font-semibold backdrop-blur-xs transition-colors cursor-pointer"
            title={lang === 'hi' ? 'फ्रंट पेज बैकग्राउंड फ़ोटो बदलें' : 'Change Front-Page Background Photo'}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#D99B26]" />
            <span>{lang === 'hi' ? 'पृष्ठभूमि बदलें' : 'Change Background'}</span>
          </button>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 7 Columns: Editorial Authority */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#143628] text-[#FAF7F2] text-xs font-mono-code">
                <Sparkles className="w-3.5 h-3.5 text-[#D99B26]" />
                <span>CO-EDUCATIONAL FULLY RESIDENTIAL CBSE SCHOOL (CLASSES VI TO XII)</span>
              </div>

              <h2 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-[#143628] leading-[1.1] tracking-tight">
                {lang === 'hi' ? (
                  <>
                    सतपुड़ा अंचल के जनजातीय विद्यार्थियों की{' '}
                    <span className="text-[#C85A32] underline decoration-[#D99B26]/60">
                      उत्कृष्ट आवासीय
                    </span>{' '}
                    शिक्षा स्थली
                  </>
                ) : (
                  <>
                    Nurturing Tribal Excellence in the Heart of{' '}
                    <span className="text-[#C85A32]">Satpura Valley, Shahpur</span>
                  </>
                )}
              </h2>

              <p className="text-base sm:text-lg text-[#4A5550] leading-relaxed max-w-2xl">
                {lang === 'hi'
                  ? 'सन् २००० में स्थापित एकलव्य आदर्श आवासीय विद्यालय (EMRS), शाहपुर (जिला बैतूल, म.प्र.) केंद्रीय माध्यमिक शिक्षा बोर्ड (CBSE) से संबद्ध एक पूर्णतः आवासीय संस्थान है। यहाँ अनुसूचित जनजाति के प्रतिभाशाली छात्र-छात्राओं को कक्षा ६ से १२ तक निःशुल्क आधुनिक शिक्षा, विज्ञान प्रयोगशालाएं, राष्ट्रीय स्तर की कबड्डी एवं संस्कारयुक्त छात्रावास जीवन प्रदान किया जाता है।'
                  : 'Established in 2000 in Shahpur block of Betul district (Madhya Pradesh), Eklavya Model Residential School (EMRS) Shahpur is a flagship CBSE-affiliated residential institution empowering Scheduled Tribe scholars from Classes VI to XII with 100% free modern STEM education, competitive coaching, and national-level sports facilities.'}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#admissions"
                  className="px-6 py-3.5 rounded-xl bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2] font-semibold text-sm flex items-center gap-2.5 shadow-sm transition-all"
                >
                  <span>
                    {lang === 'hi'
                      ? 'प्रवेश प्रक्रिया एवं पात्रता (EMRSST)'
                      : 'Explore Admissions & Eligibility'}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#D99B26]" />
                </a>

                <a
                  href="#notices"
                  className="px-5 py-3.5 rounded-xl bg-[#F3EDE2] hover:bg-[#E8E0D2] text-[#143628] border border-[#DCD3C2] font-semibold text-sm flex items-center gap-2 transition-all"
                >
                  <FileText className="w-4 h-4 text-[#C85A32]" />
                  <span>{lang === 'hi' ? `आधिकारिक परिपत्र देखें (${notices.length})` : `Official Circulars (${notices.length})`}</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsDisclosureOpen(true)}
                  className="px-4 py-3.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#4A5550] hover:text-[#143628] border border-[#DCD3C2] font-mono-code text-xs font-semibold transition-all cursor-pointer"
                >
                  CBSE Appendix-IX
                </button>
              </div>

              {/* 4 Key Institutional Counters */}
              <div className="pt-6 border-t border-[#DCD3C2] grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-[#F3EDE2]/90 border border-[#DCD3C2] rounded-xl p-3.5">
                  <span className="font-mono-code text-2xl sm:text-3xl font-extrabold text-[#143628]">
                    2000
                  </span>
                  <p className="text-xs text-[#4A5550] font-medium mt-0.5">
                    {lang === 'hi' ? 'स्थापना वर्ष (शाहपुर)' : 'Year Established'}
                  </p>
                </div>

                <div className="bg-[#F3EDE2]/90 border border-[#DCD3C2] rounded-xl p-3.5">
                  <span className="font-mono-code text-2xl sm:text-3xl font-extrabold text-[#C85A32]">
                    468
                  </span>
                  <p className="text-xs text-[#4A5550] font-medium mt-0.5">
                    {lang === 'hi' ? 'आवासीय छात्र-छात्राएं' : 'Residential Scholars'}
                  </p>
                </div>

                <div className="bg-[#F3EDE2]/90 border border-[#DCD3C2] rounded-xl p-3.5">
                  <span className="font-mono-code text-2xl sm:text-3xl font-extrabold text-[#1B6B45]">
                    100%
                  </span>
                  <p className="text-xs text-[#4A5550] font-medium mt-0.5">
                    {lang === 'hi' ? 'कक्षा १०वीं बोर्ड परिणाम' : 'CBSE Class X Result'}
                  </p>
                </div>

                <div className="bg-[#F3EDE2]/90 border border-[#DCD3C2] rounded-xl p-3.5">
                  <span className="font-mono-code text-2xl sm:text-3xl font-extrabold text-[#143628]">
                    18.5 <span className="text-base font-normal">Ac</span>
                  </span>
                  <p className="text-xs text-[#4A5550] font-medium mt-0.5">
                    {lang === 'hi' ? 'EMRS हरित परिसर' : 'EMRS Green Campus'}
                  </p>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Architectural & Heritage Campus Showcase Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#143628] text-[#FAF7F2] rounded-2xl overflow-hidden border-2 border-[#143628] shadow-xl">
                {/* Illustrated Satpura Campus Architectural Banner with Campus Snapshot Background */}
                <div 
                  className="relative h-64 sm:h-72 p-6 flex flex-col justify-between overflow-hidden group cursor-pointer"
                  onClick={() => setIsSnapshotLightboxOpen(true)}
                  title={lang === 'hi' ? 'परिसर चित्र बड़ा करके देखें' : 'Click to view full campus snapshot'}
                >
                  {/* Campus Snapshot Real Image */}
                  <img
                    src={campusSnapshot.imageUrl}
                    alt={lang === 'hi' ? campusSnapshot.titleHi : campusSnapshot.titleEn}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = campusSnapshotImg;
                    }}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Gradient Overlays for High Legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F291E]/95 via-[#0F291E]/50 to-[#0F291E]/70 pointer-events-none" />
                  <div className="absolute inset-0 bg-black/20 pointer-events-none" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-sm bg-[#0F291E]/90 border border-[#D99B26]/40 text-[#D99B26] font-mono-code text-[11px] font-bold shadow">
                      {lang === 'hi' ? campusSnapshot.badgeTextHi : campusSnapshot.badgeTextEn}
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      <span className="px-2.5 py-1 rounded-sm bg-[#1B6B45] text-white font-mono-code text-[11px] font-semibold shadow hidden sm:inline-block">
                        {lang === 'hi' ? campusSnapshot.fundingBadgeHi : campusSnapshot.fundingBadgeEn}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await handleResetCampusSnapshot();
                          }}
                          className="px-2 py-1 rounded-sm bg-black/60 hover:bg-black/80 border border-white/20 text-[#FAF7F2] font-mono-code text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                          title={lang === 'hi' ? 'मूल ईएमआरएस शाहपुर परिसर फोटो पुनर्स्थापित करें' : 'Restore original authentic campus snapshot'}
                        >
                          <RotateCcw className="w-3 h-3 text-[#D99B26]" />
                          <span>{lang === 'hi' ? 'मूल फोटो' : 'Restore'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsSnapshotLightboxOpen(true);
                        }}
                        className="px-2 py-1 rounded-sm bg-black/60 hover:bg-black/80 border border-white/20 text-[#FAF7F2] font-mono-code text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                        title={lang === 'hi' ? 'बड़ा देखें' : 'Zoom photo'}
                      >
                        <Camera className="w-3 h-3 text-[#D99B26]" />
                        <span>{lang === 'hi' ? 'देखें' : 'View'}</span>
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsSnapshotEditOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-sm bg-[#D99B26] hover:bg-[#b8801b] text-[#0F291E] font-mono-code text-[11px] font-bold flex items-center gap-1 shadow transition-colors cursor-pointer"
                          title={lang === 'hi' ? 'परिसर चित्र व विवरण बदलें' : 'Edit campus snapshot & details'}
                        >
                          <Pencil className="w-3 h-3 text-[#0F291E]" />
                          <span>{lang === 'hi' ? 'बदलें' : 'Edit'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 space-y-1.5">
                    <p className="text-xs font-mono-code uppercase tracking-widest text-[#D99B26] flex items-center gap-1.5 drop-shadow">
                      <Camera className="w-3.5 h-3.5 text-[#D99B26]" />
                      {lang === 'hi' ? campusSnapshot.subtitleHi : campusSnapshot.subtitleEn}
                    </p>
                    <h3 className="font-serif-editorial text-2xl font-bold text-[#FAF7F2] leading-snug drop-shadow-md">
                      {lang === 'hi' ? campusSnapshot.titleHi : campusSnapshot.titleEn}
                    </h3>
                  </div>
                </div>

                {/* Principal's Desk & Quick Verification Card */}
                <div className="p-6 bg-[#FAF7F2] text-[#1A211E] space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#C85A32]/15 border border-[#C85A32]/30 text-[#C85A32] flex items-center justify-center font-serif-editorial font-bold text-lg shrink-0">
                      MT
                    </div>
                    <div>
                      <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#C85A32] font-bold">
                        FROM THE PRINCIPAL’S DESK
                      </span>
                      <h4 className="font-serif-editorial text-base font-bold text-[#143628]">
                        Mr. Ram Bahadur Verma (प्राचार्य)
                      </h4>
                      <p className="text-xs text-[#4A5550] mt-1 leading-relaxed italic">
                        {lang === 'hi'
                          ? '“हमारा ध्येय बैतूल एवं सतपुड़ा अंचल के प्रत्येक जनजातीय विद्यार्थी को अपनी सांस्कृतिक जड़ों से जोड़े रखते हुए विज्ञान, तकनीक और खेलों में राष्ट्रीय शिखर तक पहुँचाना है।”'
                          : '“Our mission at EMRS Shahpur is to empower every tribal child from remote forest villages of Betul with top-tier CBSE scientific temper while celebrating their Gond and Korku heritage.”'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#DCD3C2] grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-[#F3EDE2] border border-[#DCD3C2]">
                      <span className="block text-[10px] font-mono-code text-[#4A5550]">HOSTEL CAPACITY</span>
                      <strong className="text-[#143628] font-mono-code">240 Boys + 240 Girls</strong>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F3EDE2] border border-[#DCD3C2]">
                      <span className="block text-[10px] font-mono-code text-[#4A5550]">SENIOR STREAMS</span>
                      <strong className="text-[#143628] font-mono-code">PCM • PCB • Comm • Arts</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OFFICIAL NOTICE BOARD & CIRCULARS ARCHIVE */}
      <section id="notices" className="py-16 sm:py-20 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#C85A32]/15 text-[#C85A32] font-mono-code text-xs font-semibold uppercase tracking-wider mb-2.5">
                <Bell className="w-3.5 h-3.5" />
                <span>
                  {lang === 'hi'
                    ? 'आधिकारिक सूचना पटल एवं परिपत्र (CIRCULARS & ORDERS)'
                    : 'OFFICIAL VIDYALAYA NOTICE BOARD & GAZETTE CIRCULARS'}
                </span>
              </div>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#143628] tracking-tight">
                {lang === 'hi'
                  ? 'प्रवेश सूची, परीक्षा कार्यक्रम एवं निविदा सूचनाएं'
                  : 'Recent Orders, Merit Lists & Examination Schedules'}
              </h2>
            </div>

            {/* Actions & Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setNoticeToEdit(null);
                      setIsNoticeEditOpen(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                    title={lang === 'hi' ? 'नया परिपत्र या आदेश जोड़ें' : 'Add new circular or notice'}
                  >
                    <Plus className="w-4 h-4 text-[#D99B26]" />
                    <span>{lang === 'hi' ? '+ नया परिपत्र / फाइल जोड़ें' : '+ Add / Update Notice'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetAllNotices}
                    className="px-3 py-2.5 rounded-xl border border-[#DCD3C2] bg-white hover:bg-[#F3EDE2] text-[#4A5550] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title={lang === 'hi' ? 'मूल परिपत्र सूची पुनर्स्थापित करें' : 'Restore official default notices'}
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span className="hidden sm:inline">{lang === 'hi' ? 'रीसेट' : 'Reset'}</span>
                  </button>
                </>
              )}

              {/* Search Input */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#4A5550] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={noticeSearch}
                  onChange={(e) => setNoticeSearch(e.target.value)}
                  placeholder={lang === 'hi' ? 'परिपत्र या मेमो नंबर खोजें...' : 'Search circular or memo no...'}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
                />
              </div>
            </div>
          </div>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {noticeCategories.map((cat) => {
              let label = cat;
              if (lang === 'hi') {
                if (cat === 'All') label = 'सभी परिपत्र (All)';
                else if (cat === 'Administration') label = 'प्रशासन (Administration)';
                else if (cat === 'Admissions') label = 'प्रवेश (Admissions)';
                else if (cat === 'CBSE Exams') label = 'परीक्षा (CBSE Exams)';
                else if (cat === 'Hostel & Mess') label = 'छात्रावास (Hostel)';
                else if (cat === 'Sports & Cultural') label = 'खेलकूद (Sports)';
                else if (cat === 'Tenders') label = 'निविदाएं (Tenders)';
              }
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedNoticeCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    selectedNoticeCategory === cat
                      ? 'bg-[#143628] text-[#FAF7F2] border-[#143628] shadow-xs'
                      : 'bg-[#F3EDE2] text-[#4A5550] border-[#DCD3C2] hover:border-[#143628]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Notices List */}
          <div className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl divide-y divide-[#DCD3C2] overflow-hidden">
            {filteredNotices.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-[#7A8B82]">
                  {lang === 'hi' ? 'कोई परिपत्र नहीं मिला।' : 'No notices match your filter criteria.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setNoticeSearch('');
                    setSelectedNoticeCategory('All');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#143628] text-white text-xs font-semibold"
                >
                  {lang === 'hi' ? 'सभी फिल्टर हटाएं' : 'Clear Filters'}
                </button>
              </div>
            ) : (
              filteredNotices.map((notice) => {
                const isExcel = notice.fileType === 'excel' || notice.attachmentFileName?.endsWith('.xlsx') || notice.attachmentFileName?.endsWith('.xls');
                const isImage = notice.fileType === 'image' || notice.attachmentFileName?.match(/\.(png|jpe?g|webp|svg)$/i);
                const isDoc = notice.fileType === 'doc' || notice.attachmentFileName?.match(/\.(docx?)$/i);

                return (
                  <div
                    key={notice.id}
                    className="p-5 sm:p-6 hover:bg-[#FAF7F2] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 max-w-4xl">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-code">
                        <span className="px-2.5 py-0.5 rounded-xs bg-[#143628] text-[#D99B26] font-bold">
                          {notice.date}
                        </span>
                        <span className="px-2 py-0.5 rounded-xs bg-[#FAF7F2] border border-[#DCD3C2] text-[#143628] font-semibold">
                          {lang === 'hi' && notice.category === 'Administration'
                            ? 'प्रशासन (Administration)'
                            : notice.category}
                        </span>
                        <span className="text-[#4A5550]">Memo: {notice.memoNo}</span>
                        {notice.isUrgent && (
                          <span className="px-2 py-0.5 rounded-xs bg-[#B91C1C] text-white font-bold uppercase text-[10px]">
                            IMPORTANT / URGENT
                          </span>
                        )}
                        {notice.isNew && (
                          <span className="px-2 py-0.5 rounded-xs bg-emerald-700 text-white font-bold uppercase text-[10px]">
                            NEW
                          </span>
                        )}

                        {/* File Type Indicator Badge */}
                        <span
                          className={`px-2 py-0.5 rounded-xs text-[11px] font-mono flex items-center gap-1 font-semibold ${
                            isExcel
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : isImage
                              ? 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                              : isDoc
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-red-100 text-red-800 border border-red-300'
                          }`}
                        >
                          {isExcel ? (
                            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                          ) : isImage ? (
                            <ImageIcon className="w-3.5 h-3.5 text-indigo-700" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-red-700" />
                          )}
                          <span>
                            {isExcel
                              ? 'Excel (.xlsx)'
                              : isImage
                              ? 'Image Doc'
                              : isDoc
                              ? 'Word Doc'
                              : 'PDF Circular'}
                          </span>
                        </span>
                      </div>

                      <h3 className="font-serif-editorial text-lg sm:text-xl font-bold text-[#143628]">
                        {lang === 'hi' ? notice.titleHi : notice.titleEn}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4A5550] leading-relaxed">
                        {lang === 'hi' ? notice.summaryHi : notice.summaryEn}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
                      {/* Read Full Circular Modal */}
                      <button
                        type="button"
                        onClick={() => setActiveNoticeModal(notice)}
                        className="px-3.5 py-2 rounded-xl bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#D99B26]" />
                        <span>{lang === 'hi' ? 'परिपत्र पढ़ें' : 'Read'}</span>
                      </button>

                      {/* Download or Open Attached File */}
                      <button
                        type="button"
                        onClick={() => downloadOrOpenNoticeFile(notice, lang)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                          isExcel
                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300'
                            : isImage
                            ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-300'
                            : 'bg-white hover:bg-[#FAF7F2] text-[#143628] border-[#DCD3C2]'
                        }`}
                        title={
                          isExcel
                            ? 'Download Excel spreadsheet'
                            : isImage
                            ? 'Open image document'
                            : 'Download circular file'
                        }
                      >
                        <Download className="w-3.5 h-3.5 text-[#C85A32]" />
                        <span>
                          {isExcel
                            ? lang === 'hi' ? 'एक्सेल' : 'Excel'
                            : isImage
                            ? lang === 'hi' ? 'फोटो' : 'Image'
                            : lang === 'hi' ? 'फाइल' : 'File'}
                        </span>
                      </button>

                      {isAdmin && (
                        <>
                          {/* Edit Notice & Attachment Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setNoticeToEdit(notice);
                              setIsNoticeEditOpen(true);
                            }}
                            className="px-3 py-2 rounded-xl border border-[#D99B26] bg-[#FAF7F2] hover:bg-[#D99B26] hover:text-[#0F291E] text-[#143628] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                            title={lang === 'hi' ? 'परिपत्र व फाइल में बदलाव करें' : 'Edit circular & change file'}
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#C85A32]" />
                            <span>{lang === 'hi' ? 'बदलें' : 'Edit'}</span>
                          </button>

                          {/* Direct Delete Notice Button with Inline Confirmation (no window.confirm) */}
                          {deleteConfirmNoticeId === notice.id ? (
                            <div className="flex items-center gap-1.5 bg-red-50 border border-red-300 rounded-xl px-2.5 py-1.5 shadow-2xs">
                              <span className="text-[11px] font-bold text-red-800">
                                {lang === 'hi' ? 'हटाएं?' : 'Delete?'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteNotice(notice.id)}
                                className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                {lang === 'hi' ? 'हाँ' : 'Yes'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmNoticeId(null)}
                                className="px-2 py-1 rounded-lg bg-white hover:bg-gray-100 text-[#1A211E] border border-[#DCD3C2] text-[11px] font-semibold transition-colors cursor-pointer"
                              >
                                {lang === 'hi' ? 'नहीं' : 'No'}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmNoticeId(notice.id)}
                              className="px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                              title={lang === 'hi' ? 'परिपत्र हटाएं' : 'Delete circular'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{lang === 'hi' ? 'हटाएं' : 'Delete'}</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <GondGeometricDivider />

      {/* 6. ABOUT EMRS SHAHPUR & INSTITUTIONAL HERITAGE */}
      <section id="about" className="py-16 sm:py-20 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#143628]/10 text-[#143628] font-mono-code text-xs font-semibold uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5 text-[#C85A32]" />
                <span>INSTITUTIONAL LEGACY • SHAHPUR BLOCK, DISTRICT BETUL</span>
              </div>

              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#143628] tracking-tight">
                {lang === 'hi'
                  ? 'दो दशकों से जनजातीय शिक्षा एवं आत्मनिर्भरता का अग्रदूत'
                  : '25+ Years of Transforming Tribal Lives in Betul District'}
              </h2>

              <p className="text-sm sm:text-base text-[#1A211E] leading-relaxed">
                {lang === 'hi'
                  ? 'भारत सरकार के जनजातीय कार्य मंत्रालय की महत्वाकांक्षी योजना के अंतर्गत सन् २००० में स्थापित एकलव्य आदर्श आवासीय विद्यालय (EMRS), शाहपुर प्रदेश के प्रारंभिक एवं प्रतिष्ठित आवासीय विद्यालयों में से एक है। भोपाल-नागपुर राष्ट्रीय राजमार्ग (NH-46) पर सतपुड़ा की सुरम्य पहाड़ियों में स्थित यह परिसर १८.५ एकड़ में विस्तृत है।'
                  : 'Founded in the year 2000 among the earliest flagship Eklavya Model Residential Schools in Madhya Pradesh, EMRS Shahpur serves Scheduled Tribe (Gond, Korku, and PVTG) boys and girls from across Betul and neighboring tribal blocks. Situated along the scenic NH-46 Bhopal–Betul corridor in the Satpura foothills, the school provides an inspiring Gurukul-style residential environment paired with modern digital infrastructure.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2]">
                  <h3 className="font-serif-editorial text-lg font-bold text-[#143628]">
                    {lang === 'hi' ? '१००% निःशुल्क आवासीय सुविधाएं' : 'Zero-Fee Holistic Support'}
                  </h3>
                  <p className="text-xs text-[#4A5550] mt-1 leading-relaxed">
                    Every enrolled student receives free CBSE schooling, hostel accommodation, 4 daily nutritious meals, school uniforms, tracksuits, winter blazers, NCERT textbooks, stationery, and medical care.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2]">
                  <h3 className="font-serif-editorial text-lg font-bold text-[#143628]">
                    {lang === 'hi' ? 'गोंड एवं कोरकू संस्कृति संरक्षण' : 'Cultural & Sports Powerhouse'}
                  </h3>
                  <p className="text-xs text-[#4A5550] mt-1 leading-relaxed">
                    Renowned across Madhya Pradesh for its champion state-level Kabaddi team, folk dancers, and ICT Lab student innovators.
                  </p>
                </div>
              </div>
            </div>

            {/* Institutional Quick Fact Sheet Table (5 Cols) */}
            <div className="lg:col-span-5 bg-[#F3EDE2] border-2 border-[#143628] rounded-2xl p-6">
              <div className="border-b border-[#DCD3C2] pb-3 mb-4 flex items-center justify-between">
                <h3 className="font-serif-editorial text-xl font-bold text-[#143628]">
                  {lang === 'hi' ? 'विद्यालय एक नज़र में (Fact Sheet)' : 'Institutional Fact Sheet'}
                </h3>
                <span className="font-mono-code text-xs px-2 py-0.5 bg-[#143628] text-[#D99B26] rounded-xs font-bold">
                  GOVT. OF M.P.
                </span>
              </div>

              <dl className="divide-y divide-[#DCD3C2] text-xs sm:text-sm">
                {[
                  { k: 'Official Name', v: 'EMRS Shahpur, Dist. Betul (M.P.)' },
                  { k: 'Year of Establishment', v: '2000 (26 Years of Excellence)' },
                  { k: 'Governing Society', v: 'MPSARAS Bhopal & NESTS New Delhi' },
                  { k: 'Board Affiliation', v: 'CBSE New Delhi (Aff. No. 1020008)' },
                  { k: 'UDISE+ Code', v: '23351003913 (Block: Shahpur)' },
                  { k: 'Classes & Gender', v: 'Classes VI to XII (Co-Educational)' },
                  { k: 'Medium of Instruction', v: 'English & Hindi (Bilingual Transition)' },
                  { k: 'Sanctioned Enrolment', v: '480 Seats (240 Boys + 240 Girls)' },
                ].map((row) => (
                  <div key={row.k} className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#4A5550] font-medium">{row.k}</dt>
                    <dd className="font-mono-code font-bold text-[#143628] text-right">{row.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ACADEMICS, CBSE RESULTS & FACULTY DIRECTORY */}
      <AcademicsAndFacultySection
        lang={lang}
        isAdmin={isAdmin}
        onOpenDisclosure={() => setIsDisclosureOpen(true)}
      />

      {/* 8. CAMPUS LIFE & INFRASTRUCTURE PHOTO GALLERY */}
      <PhotoGallerySection lang={lang} isAdmin={isAdmin} />

      {/* 9. RESIDENTIAL CAMPUS LIFE, DAILY SCHEDULE, MESS MENU & 4 HOUSES */}
      <ResidentialLifeSection lang={lang} campusSnapshotImgUrl={campusSnapshot.imageUrl} />

      {/* 9. ADMISSIONS & EMRSST ELIGIBILITY PORTAL */}
      <AdmissionPortalSection lang={lang} />

      {/* 10. LOCATION, HOW TO REACH & OFFICIAL FOOTER */}
      <footer id="contact" className="bg-[#0F291E] text-[#FAF7F2] border-t-4 border-[#D99B26]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#1E4D39]">
            {/* Col 1: School Identity (4 Cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="shrink-0 text-center">
                  <InstitutionalCrest className="w-15 h-15" />
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setIsLogoModalOpen(true)}
                      className="mt-1 block text-[9px] font-mono-code text-[#D99B26] hover:underline cursor-pointer"
                    >
                      {lang === 'hi' ? 'लोगो बदलें' : 'Change Logo'}
                    </button>
                  )}
                </div>
                <div>
                  <span className="text-[10px] font-mono-code uppercase tracking-widest text-[#D99B26] block">
                    UDISE+: {SCHOOL_METADATA.udiseCode}
                  </span>
                  <h3 className="font-serif-editorial text-lg font-bold text-[#FAF7F2]">
                    {SCHOOL_METADATA.nameEn}
                  </h3>
                  <p className="text-xs text-[#FAF7F2]/75">{SCHOOL_METADATA.nameHi}</p>
                </div>
              </div>
              <p className="text-xs text-[#FAF7F2]/80 leading-relaxed">
                Managed by Madhya Pradesh Special & Residential Academic Society (MPSARAS), Tribal Welfare Department, Govt. of M.P., under National Education Society for Tribal Students (NESTS), Ministry of Tribal Affairs, Govt. of India.
              </p>
              <div className="pt-1 flex flex-wrap gap-2 font-mono-code text-[11px]">
                <span className="px-2.5 py-1 rounded-sm bg-[#143628] border border-[#1E4D39] text-[#D99B26]">
                  CBSE Aff: {SCHOOL_METADATA.cbseAffiliationNo}
                </span>
                <span className="px-2.5 py-1 rounded-sm bg-[#143628] border border-[#1E4D39] text-[#FAF7F2]">
                  School Code: {SCHOOL_METADATA.cbseSchoolCode}
                </span>
              </div>
            </div>

            {/* Col 2: How to Reach Shahpur Campus (4 Cols) */}
            <div className="lg:col-span-4 space-y-3">
              <h4 className="font-mono-code text-xs uppercase tracking-wider text-[#D99B26] font-bold">
                {lang === 'hi' ? 'विद्यालय परिसर का पता एवं पहुँच मार्ग' : 'CAMPUS ADDRESS & CONNECTIVITY'}
              </h4>
              <div className="space-y-2.5 text-xs text-[#FAF7F2]/85">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
                  <span>{SCHOOL_METADATA.locationEn}</span>
                </p>
                <p className="flex items-center gap-2.5 font-mono-code">
                  <Phone className="w-4 h-4 text-[#D99B26] shrink-0" />
                  <span>
                    Helpdesk / Contact:{' '}
                    <a href="tel:XXXXXXXXXX" className="text-[#D99B26] hover:underline font-bold">
                      XXXXXXXXXX
                    </a>
                  </span>
                </p>
                <p className="flex items-center gap-2.5 font-mono-code">
                  <Mail className="w-4 h-4 text-[#D99B26] shrink-0" />
                  <a
                    href={`mailto:${SCHOOL_METADATA.email}`}
                    className="hover:text-[#D99B26] hover:underline transition-colors"
                  >
                    {SCHOOL_METADATA.email}
                  </a>
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#143628] border border-[#1E4D39] text-[11px] text-[#FAF7F2]/80 font-mono-code space-y-1">
                <p>• <strong>By Road:</strong> Directly on NH-46 (1km Shahpur Bus Stand ,36 km North of Betul, 52 km South of Itarsi)</p>
                <p>• <strong>Nearest Railhead:</strong>Ghoradongari (18 km) / Betul Railhead (36 km) / Itarsi Junction (52 km)</p>
              </div>
            </div>

            {/* Col 3: Statutory & External Portals (4 Cols) */}
            <div className="lg:col-span-4 space-y-3">
              <h4 className="font-mono-code text-xs uppercase tracking-wider text-[#D99B26] font-bold">
                {lang === 'hi' ? 'महत्वपूर्ण शासकीय पोर्टल एवं लिंक' : 'IMPORTANT STATUTORY PORTALS'}
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => setIsDisclosureOpen(true)}
                    className="text-[#FAF7F2]/85 hover:text-[#D99B26] flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span>CBSE Mandatory Public Disclosure (Appendix-IX)</span>
                  </button>
                </li>
                <li>
                  <a
                    href="https://nests.tribal.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#FAF7F2]/85 hover:text-[#D99B26] flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span>NESTS — Ministry of Tribal Affairs, Govt. of India</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.tribal.mp.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#FAF7F2]/85 hover:text-[#D99B26] flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span>MPTAAS & Tribal Welfare Department, Madhya Pradesh</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.cbse.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#FAF7F2]/85 hover:text-[#D99B26] flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span>Central Board of Secondary Education (CBSE), New Delhi</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://betul.nic.in"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#FAF7F2]/85 hover:text-[#D99B26] flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span>District Administration Betul (M.P.) Official Portal</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF7F2]/65 font-mono-code">
            <p>
              ©{new Date().getFullYear()} EMRS,Shahpur,Dist.Betul(M.P.).All Rights Reserved.|Designed By Ashok Narre(LAB ASST.) & Krishanveer Gangwar(PGT C.S).
            </p>
            <p>Office Hours: 09:00 AM to 04:00 PM (Mon–Sat)</p>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <NoticeModal
        notice={activeNoticeModal}
        onClose={() => setActiveNoticeModal(null)}
        lang={lang}
        onEditNotice={
          isAdmin
            ? (item) => {
                setNoticeToEdit(item);
                setIsNoticeEditOpen(true);
              }
            : undefined
        }
        onDeleteNotice={isAdmin ? handleDeleteNotice : undefined}
      />

      <MandatoryDisclosureModal
        isOpen={isDisclosureOpen}
        onClose={() => setIsDisclosureOpen(false)}
        lang={lang}
      />

      <LogoChangeModal
        isOpen={isLogoModalOpen}
        onClose={() => setIsLogoModalOpen(false)}
        lang={lang}
      />

      {/* Campus Snapshot Lightbox Modal */}
      {isSnapshotLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setIsSnapshotLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#143628] rounded-2xl overflow-hidden shadow-2xl border border-[#D99B26]/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 bg-[#0F291E] border-b border-[#D99B26]/20">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#D99B26]" />
                <h3 className="font-serif-editorial text-lg font-bold text-[#FAF7F2]">
                  {lang === 'hi' ? campusSnapshot.subtitleHi : campusSnapshot.subtitleEn}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsSnapshotLightboxOpen(false);
                      setIsSnapshotEditOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#D99B26] hover:bg-[#b8801b] text-[#0F291E] text-xs font-mono-code font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title={lang === 'hi' ? 'परिसर छायाचित्र व विवरण बदलें' : 'Edit campus snapshot & details'}
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#0F291E]" />
                    <span>{lang === 'hi' ? 'बदलें (Edit)' : 'Edit Snapshot'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsSnapshotLightboxOpen(false)}
                  className="p-1.5 rounded-lg text-[#FAF7F2]/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close photo preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={campusSnapshot.imageUrl}
                alt={lang === 'hi' ? campusSnapshot.titleHi : campusSnapshot.titleEn}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = campusSnapshotImg;
                }}
                className="w-full h-auto max-h-[75vh] object-contain"
              />
            </div>

            <div className="p-4 bg-[#0F291E] border-t border-[#D99B26]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#FAF7F2]/80 font-mono-code">
              <div>
                <span className="text-[#D99B26] font-bold">
                  {lang === 'hi' ? campusSnapshot.badgeTextHi : campusSnapshot.badgeTextEn}
                </span>{' '}
                • {lang === 'hi' ? campusSnapshot.titleHi : campusSnapshot.titleEn}
              </div>
              <span className="text-white/60">UDISE+ {SCHOOL_METADATA.udiseCode}</span>
            </div>
          </div>
        </div>
      )}

      {/* Editable Campus Snapshot Modal */}
      <CampusSnapshotModal
        isOpen={isSnapshotEditOpen}
        onClose={() => setIsSnapshotEditOpen(false)}
        lang={lang}
        snapshotData={campusSnapshot}
        onSave={handleSaveCampusSnapshot}
        onReset={handleResetCampusSnapshot}
      />

      {/* Front-Page Hero Background Modal */}
      <HeroBackgroundModal
        isOpen={isHeroBgModalOpen}
        onClose={() => setIsHeroBgModalOpen(false)}
        lang={lang}
        currentUrl={heroBgUrl}
        onSave={handleSaveHeroBackground}
        onReset={handleResetHeroBackground}
      />

      {/* Notice Edit / Add & File Attachment Modal */}
      <NoticeEditModal
        isOpen={isNoticeEditOpen}
        onClose={() => {
          setIsNoticeEditOpen(false);
          setNoticeToEdit(null);
        }}
        noticeToEdit={noticeToEdit}
        onSaveNotice={handleSaveNotice}
        onDeleteNotice={handleDeleteNotice}
        lang={lang}
      />
    </div>
  );
}
