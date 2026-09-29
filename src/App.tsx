/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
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
import { MandatoryDisclosureModal } from './components/MandatoryDisclosureModal';
import { AdmissionPortalSection } from './components/AdmissionPortalSection';
import { ResidentialLifeSection } from './components/ResidentialLifeSection';
import { AcademicsAndFacultySection } from './components/AcademicsAndFacultySection';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [fontScale, setFontScale] = useState<'normal' | 'large'>('normal');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Notice Board Filter & Modal State
  const [selectedNoticeCategory, setSelectedNoticeCategory] = useState<string>('All');
  const [noticeSearch, setNoticeSearch] = useState<string>('');
  const [activeNoticeModal, setActiveNoticeModal] = useState<NoticeItem | null>(null);

  // Mandatory Public Disclosure Modal State
  const [isDisclosureOpen, setIsDisclosureOpen] = useState<boolean>(false);

  const noticeCategories = [
    'All',
    'Admissions',
    'CBSE Exams',
    'Hostel & Mess',
    'Sports & Cultural',
    'Tenders',
  ];

  const filteredNotices = NOTICES_DATA.filter((item) => {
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
              <span>CBSE AFF. NO: {SCHOOL_METADATA.cbseAffiliationNo}</span>
              <span>|</span>
              <span>SCHOOL CODE: {SCHOOL_METADATA.cbseSchoolCode}</span>
              <span>|</span>
              <span>UDISE+: {SCHOOL_METADATA.udiseCode}</span>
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
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#DCD3C2] shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-3.5 gap-4">
            {/* School Crest & Title Block */}
            <a href="#top" className="flex items-center gap-3.5 group">
              <InstitutionalCrest className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 transition-transform group-hover:scale-105" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] sm:text-[11px] font-mono-code uppercase tracking-widest text-[#C85A32] font-bold">
                    ESTD. 2000 • SHAHPUR, DIST. BETUL (M.P.)
                  </span>
                  <span className="hidden sm:inline-block px-2 py-0.2 rounded-xs bg-[#143628]/10 text-[#143628] font-mono-code text-[10px] font-semibold">
                    {SCHOOL_METADATA.mottoSanskrit}
                  </span>
                </div>
                <h1 className="font-serif-editorial text-lg sm:text-xl lg:text-2xl font-bold text-[#143628] leading-tight">
                  {lang === 'hi' ? SCHOOL_METADATA.nameHi : SCHOOL_METADATA.nameEn}
                </h1>
                <p className="text-xs text-[#4A5550] font-medium hidden sm:block">
                  {lang === 'hi' ? SCHOOL_METADATA.nameEn : SCHOOL_METADATA.nameHi}
                </p>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-1" aria-label="Main Navigation">
              {[
                { href: '#about', labelEn: 'About EMRS', labelHi: 'विद्यालय परिचय' },
                { href: '#notices', labelEn: 'Notice Board', labelHi: 'सूचना पटल' },
                { href: '#academics', labelEn: 'Academics & Results', labelHi: 'शैक्षणिक एवं परिणाम' },
                { href: '#residential', labelEn: 'Residential Life', labelHi: 'आवासीय जीवन' },
                { href: '#admissions', labelEn: 'Admissions (EMRSST)', labelHi: 'प्रवेश (EMRSST)' },
                { href: '#faculty', labelEn: 'Faculty', labelHi: 'शिक्षक मंडल' },
                { href: '#contact', labelEn: 'Contact', labelHi: 'संपर्क' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-[#1A211E] hover:bg-[#F3EDE2] hover:text-[#143628] transition-colors"
                >
                  {lang === 'hi' ? link.labelHi : link.labelEn}
                </a>
              ))}
              <a
                href="#admissions"
                className="ml-2 px-4 py-2.5 rounded-lg bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <span>{lang === 'hi' ? 'प्रवेश पात्रता जांचें' : 'Check Eligibility'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#D99B26]" />
              </a>
            </nav>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2.5 rounded-lg border border-[#DCD3C2] bg-[#F3EDE2] text-[#143628] cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="xl:hidden py-4 border-t border-[#DCD3C2] space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { href: '#about', labelEn: 'About EMRS Shahpur', labelHi: 'विद्यालय परिचय' },
                  { href: '#notices', labelEn: 'Notice Board', labelHi: 'सूचना पटल' },
                  { href: '#academics', labelEn: 'Academics & CBSE', labelHi: 'शैक्षणिक एवं परिणाम' },
                  { href: '#residential', labelEn: 'Hostel & Mess Menu', labelHi: 'आवासीय एवं मेस' },
                  { href: '#admissions', labelEn: 'Admissions Portal', labelHi: 'प्रवेश पोर्टल' },
                  { href: '#faculty', labelEn: 'Faculty Directory', labelHi: 'शिक्षक निर्देशिका' },
                  { href: '#contact', labelEn: 'Location & Contact', labelHi: 'संपर्क सूत्र' },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-lg bg-[#F3EDE2] text-xs font-semibold text-[#143628] flex items-center justify-between"
                  >
                    <span>{lang === 'hi' ? link.labelHi : link.labelEn}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#C85A32]" />
                  </a>
                ))}
              </div>
              <div className="pt-2 flex items-center justify-between text-[11px] font-mono-code text-[#4A5550] px-1">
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
              {[...NOTICES_DATA, ...NOTICES_DATA].map((item, idx) => (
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
      <section id="top" className="relative pt-10 pb-16 sm:py-20 satpura-grid-bg border-b border-[#DCD3C2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                  ? 'सन् २००० में स्थापित एकलव्य आदर्श आवासीय विद्यालय (EMRS), शाहपुर (जिला बैतूल, म.प्र.) केंद्रीय माध्यमिक शिक्षा बोर्ड (CBSE) से संबद्ध एक पूर्णतः आवासीय संस्थान है। यहाँ अनुसूचित जनजाति के प्रतिभाशाली छात्र-छात्राओं को कक्षा ६ से १२ तक निःशुल्क आधुनिक शिक्षा, विज्ञान प्रयोगशालाएं, राष्ट्रीय स्तर की तीरंदाजी एवं संस्कारयुक्त छात्रावास जीवन प्रदान किया जाता है।'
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
                  <span>{lang === 'hi' ? 'आधिकारिक परिपत्र देखें' : 'Official Circulars (5)'}</span>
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
                    {lang === 'hi' ? 'सतपुड़ा हरित परिसर' : 'Satpura Green Campus'}
                  </p>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Architectural & Heritage Campus Showcase Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#143628] text-[#FAF7F2] rounded-2xl overflow-hidden border-2 border-[#143628] shadow-xl">
                {/* Illustrated Satpura Campus Architectural Banner */}
                <div className="relative h-64 sm:h-72 bg-gradient-to-br from-[#0F291E] via-[#143628] to-[#1E4D39] p-6 flex flex-col justify-between overflow-hidden">
                  {/* Decorative Satpura Hills & Sun Vector Art */}
                  <svg
                    className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
                    viewBox="0 0 500 300"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle cx="390" cy="75" r="42" fill="#D99B26" fillOpacity="0.5" />
                    <path
                      d="M0 240 L110 130 L210 200 L330 105 L450 190 L500 155 L500 300 L0 300 Z"
                      fill="#0F291E"
                    />
                    <path
                      d="M0 260 L80 190 L185 245 L290 160 L410 235 L500 195 L500 300 L0 300 Z"
                      fill="#C85A32"
                      fillOpacity="0.35"
                    />
                    {/* School Building Silhouette */}
                    <rect x="130" y="185" width="240" height="65" fill="#FAF7F2" fillOpacity="0.15" stroke="#D99B26" strokeWidth="1.5" />
                    <polygon points="210,185 250,155 290,185" fill="#C85A32" fillOpacity="0.45" stroke="#D99B26" strokeWidth="1.5" />
                  </svg>

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-sm bg-[#0F291E]/90 border border-[#D99B26]/40 text-[#D99B26] font-mono-code text-[11px] font-bold">
                      NH-46 CORRIDOR • SHAHPUR, BETUL
                    </span>
                    <span className="px-2.5 py-1 rounded-sm bg-[#1B6B45] text-white font-mono-code text-[11px] font-semibold">
                      100% Govt. Funded
                    </span>
                  </div>

                  <div className="relative z-10 space-y-1.5">
                    <p className="text-xs font-mono-code uppercase tracking-widest text-[#D99B26]">
                      CAMPUS SNAPSHOT • UDISE+ {SCHOOL_METADATA.udiseCode}
                    </p>
                    <h3 className="font-serif-editorial text-2xl font-bold text-[#FAF7F2] leading-snug">
                      {lang === 'hi'
                        ? 'शैक्षणिक भवन, अटल टिंकरिंग लैब एवं तीरंदाजी परिसर'
                        : 'Academic Block, Smart Labs & Eklavya Archery Complex'}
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
                        Dr. Mahendra Singh Tekam (प्राचार्य)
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

            {/* Search Input */}
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#4A5550] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={noticeSearch}
                onChange={(e) => setNoticeSearch(e.target.value)}
                placeholder={lang === 'hi' ? 'परिपत्र या मेमो नंबर खोजें...' : 'Search circular or memo no...'}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#DCD3C2] bg-[#F3EDE2] text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
              />
            </div>
          </div>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {noticeCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedNoticeCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  selectedNoticeCategory === cat
                    ? 'bg-[#143628] text-[#FAF7F2] border-[#143628]'
                    : 'bg-[#F3EDE2] text-[#4A5550] border-[#DCD3C2] hover:border-[#143628]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Notices List */}
          <div className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl divide-y divide-[#DCD3C2] overflow-hidden">
            {filteredNotices.map((notice) => (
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
                      {notice.category}
                    </span>
                    <span className="text-[#4A5550]">Memo: {notice.memoNo}</span>
                    {notice.isUrgent && (
                      <span className="px-2 py-0.5 rounded-xs bg-[#B91C1C] text-white font-bold uppercase text-[10px]">
                        IMPORTANT / URGENT
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif-editorial text-lg sm:text-xl font-bold text-[#143628]">
                    {lang === 'hi' ? notice.titleHi : notice.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5550] leading-relaxed">
                    {lang === 'hi' ? notice.summaryHi : notice.summaryEn}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveNoticeModal(notice)}
                    className="px-4 py-2.5 rounded-xl bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#D99B26]" />
                    <span>{lang === 'hi' ? 'पूरा परिपत्र पढ़ें' : 'Read Official Circular'}</span>
                  </button>
                </div>
              </div>
            ))}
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
                    Renowned across Madhya Pradesh for its champion Indian-round and Recurve archers, folk dancers, and Atal Tinkering Lab student innovators.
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
                  { k: 'Board Affiliation', v: 'CBSE New Delhi (Aff. No. 1020048)' },
                  { k: 'UDISE+ Code', v: '23350800142 (Block: Shahpur)' },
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
        onOpenDisclosure={() => setIsDisclosureOpen(true)}
      />

      {/* 8. RESIDENTIAL CAMPUS LIFE, DAILY SCHEDULE, MESS MENU & 4 HOUSES */}
      <ResidentialLifeSection lang={lang} />

      {/* 9. ADMISSIONS & EMRSST ELIGIBILITY PORTAL */}
      <AdmissionPortalSection lang={lang} />

      {/* 10. LOCATION, HOW TO REACH & OFFICIAL FOOTER */}
      <footer id="contact" className="bg-[#0F291E] text-[#FAF7F2] border-t-4 border-[#D99B26]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#1E4D39]">
            {/* Col 1: School Identity (4 Cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <InstitutionalCrest className="w-12 h-12 shrink-0" />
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
                  <span>Office: {SCHOOL_METADATA.phone} | Helpdesk: {SCHOOL_METADATA.helpline}</span>
                </p>
                <p className="flex items-center gap-2.5 font-mono-code">
                  <Mail className="w-4 h-4 text-[#D99B26] shrink-0" />
                  <span>{SCHOOL_METADATA.email}</span>
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#143628] border border-[#1E4D39] text-[11px] text-[#FAF7F2]/80 font-mono-code space-y-1">
                <p>• <strong>By Road:</strong> Directly on NH-46 (36 km North of Betul, 32 km South of Itarsi)</p>
                <p>• <strong>Nearest Railhead:</strong> Bhoura (11 km) / घोड़ाडोंगरी (18 km) / Betul Junction (36 km)</p>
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
              © {new Date().getFullYear()} Eklavya Model Residential School (EMRS), Shahpur, Dist. Betul (M.P.). All Rights Reserved.
            </p>
            <p>Office Hours: 09:00 AM to 05:00 PM (Mon–Sat)</p>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <NoticeModal
        notice={activeNoticeModal}
        onClose={() => setActiveNoticeModal(null)}
        lang={lang}
      />

      <MandatoryDisclosureModal
        isOpen={isDisclosureOpen}
        onClose={() => setIsDisclosureOpen(false)}
        lang={lang}
      />
    </div>
  );
}
