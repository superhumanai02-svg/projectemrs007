import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  ClipboardCheck,
  CalendarCheck,
  Award,
  Sparkles,
  FileCheck,
  UserCheck,
  ArrowRight,
} from 'lucide-react';
import { Language } from '../data/schoolData';

interface AdmissionPortalSectionProps {
  lang: Language;
}

const REQUIRED_DOCUMENTS = [
  {
    id: 'doc-st',
    titleEn: 'Permanent Scheduled Tribe (ST / PVTG) Digital Caste Certificate issued by SDM (M.P.)',
    titleHi: 'अनुसूचित जनजाति (ST / विशेष पिछड़ी जनजाति) का डिजिटल स्थायी जाति प्रमाण पत्र',
    mandatory: true,
  },
  {
    id: 'doc-domicile',
    titleEn: 'Madhya Pradesh Mool Niwasi (Domicile) Certificate',
    titleHi: 'मध्य प्रदेश का मूल निवासी प्रमाण पत्र',
    mandatory: true,
  },
  {
    id: 'doc-marksheet',
    titleEn: 'Previous Class (Class V / VIII / X) Passed Marksheet & Transfer Certificate with PEN',
    titleHi: 'पूर्व कक्षा उत्तीर्ण अंकसूची एवं स्थानांतरण प्रमाण पत्र (PEN नंबर सहित)',
    mandatory: true,
  },
  {
    id: 'doc-samagra',
    titleEn: 'M.P. Samagra Family & 9-Digit Student Member ID + Shiksha Portal Mapping',
    titleHi: 'समग्र परिवार एवं ९-अंकीय विद्यार्थी समग्र आईडी',
    mandatory: true,
  },
  {
    id: 'doc-aadhaar',
    titleEn: 'Student Aadhaar Card & Active Bank Passbook (NPCI / DBT Enabled for Stipend)',
    titleHi: 'आधार कार्ड एवं डीबीटी (DBT) सक्रिय बैंक पासबुक की छायाप्रति',
    mandatory: true,
  },
  {
    id: 'doc-medical',
    titleEn: 'CHC Shahpur / District Hospital Betul Medical Fitness & Sickle Cell Screening Card',
    titleHi: 'सामुदायिक स्वास्थ्य केंद्र शाहपुर / जिला चिकित्सालय बैतूल द्वारा जारी स्वास्थ्य एवं सिकल सेल कार्ड',
    mandatory: true,
  },
];

export const AdmissionPortalSection: React.FC<AdmissionPortalSectionProps> = ({ lang }) => {
  // Eligibility Checker State
  const [targetClass, setTargetClass] = useState<'6' | '9' | '11'>('6');
  const [category, setCategory] = useState<'ST' | 'PVTG' | 'STAFF_WARD' | 'OTHER'>('ST');
  const [domicileMP, setDomicileMP] = useState<boolean>(true);
  const [ageYears, setAgeYears] = useState<number>(11);
  const [prevPercentage, setPrevPercentage] = useState<number>(75);

  // Document Checklist State
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({
    'doc-st': true,
    'doc-domicile': true,
    'doc-marksheet': false,
    'doc-samagra': false,
    'doc-aadhaar': false,
    'doc-medical': false,
  });

  // Counselling Appointment Form State
  const [studentName, setStudentName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [villageBlock, setVillageBlock] = useState('Shahpur Block, Betul');
  const [mobileNo, setMobileNo] = useState('');
  const [applyingFor, setApplyingFor] = useState('Class VI (EMRSST Entrance)');
  const [appointmentSubmitted, setAppointmentSubmitted] = useState<{
    tokenNo: string;
    student: string;
    block: string;
    slot: string;
  } | null>(null);

  const toggleDoc = (id: string) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(checkedDocs).filter(Boolean).length;
  const readinessPercentage = Math.round((completedCount / REQUIRED_DOCUMENTS.length) * 100);

  // Compute Eligibility Verdict
  const evaluateEligibility = () => {
    if (!domicileMP) {
      return {
        eligible: false,
        title:
          lang === 'hi'
            ? 'मध्य प्रदेश मूल निवासी होना अनिवार्य है'
            : 'Madhya Pradesh Domicile Required',
        detail:
          lang === 'hi'
            ? 'MPSARAS नियमों के अनुसार आवेदक मध्य प्रदेश का मूल निवासी होना चाहिए।'
            : 'As per MPSARAS & NESTS norms, candidates applying to EMRS Shahpur must hold a valid Madhya Pradesh domicile certificate.',
      };
    }

    if (category === 'OTHER') {
      return {
        eligible: false,
        title:
          lang === 'hi'
            ? 'केवल अनुसूचित जनजाति (ST/PVTG) एवं पात्र कोटा हेतु आरक्षित'
            : 'Reserved for Scheduled Tribe (ST / PVTG) & Eligible Sub-Quotas',
        detail:
          lang === 'hi'
            ? 'ईएमआरएस में सीटें अनुसूचित जनजाति (ST), विशेष पिछड़ी जनजाति (PVTG - भारिया, बैगा, सहरिया) तथा ५% विद्यालय स्टाफ/विशेष श्रेणी हेतु आरक्षित हैं।'
            : 'Seats at EMRS are reserved for Scheduled Tribe (ST) students, PVTGs (Bharia, Baiga, Sahariya), children of LWE/insurgency affected families, and EMRS staff wards as per NESTS guidelines.',
      };
    }

    const expectedAgeRange =
      targetClass === '6'
        ? [10, 13]
        : targetClass === '9'
          ? [13, 16]
          : [15, 18];

    if (ageYears < expectedAgeRange[0] || ageYears > expectedAgeRange[1]) {
      return {
        eligible: false,
        title:
          lang === 'hi'
            ? `कक्षा ${targetClass} हेतु आयु सीमा (${expectedAgeRange[0]}–${expectedAgeRange[1]} वर्ष) से बाहर`
            : `Age Outside Standard Bracket (${expectedAgeRange[0]}–${expectedAgeRange[1]} Years for Class ${targetClass})`,
        detail:
          lang === 'hi'
            ? `चयन परीक्षा तिथि को कक्षा ${targetClass} हेतु आयु ${expectedAgeRange[0]} से ${expectedAgeRange[1]} वर्ष के मध्य होनी चाहिए (दिव्यांग विद्यार्थियों को २ वर्ष की छूट)।`
            : `For Class ${targetClass} admission, the student must be between ${expectedAgeRange[0]} and ${expectedAgeRange[1]} years old as on March 31 of the admission year (2-year relaxation for Divyangjan students).`,
      };
    }

    if (targetClass === '11' && prevPercentage < 60) {
      return {
        eligible: false,
        title:
          lang === 'hi'
            ? 'कक्षा ११वीं पार्श्व प्रवेश हेतु न्यूनतम ६०% अंक आवश्यक'
            : 'Minimum 60% Marks Required in Class X Board for Class XI Lateral Entry',
        detail:
          lang === 'hi'
            ? 'कक्षा ११वीं (विज्ञान/वाणिज्य/कला) में रिक्त सीटों पर मेरिट के आधार पर प्रवेश हेतु कक्षा १०वीं में न्यूनतम ६०% अंक अपेक्षित हैं।'
            : 'Lateral admission to Class XI streams (Science PCM/PCB, Commerce, Humanities) against vacant seats requires at least 60% aggregate in Class X Board Exams.',
      };
    }

    return {
      eligible: true,
      title:
        lang === 'hi'
          ? 'बधाई! विद्यार्थी ईएमआरएस शाहपुर प्रवेश परीक्षा (EMRSST) हेतु पूर्णतः पात्र है'
          : 'Eligible for EMRS Shahpur Selection Test (EMRSST) & 100% Free Residential Seat',
      detail:
        category === 'PVTG'
          ? lang === 'hi'
            ? 'विशेष पिछड़ी जनजाति (PVTG) कोटा के अंतर्गत प्राथमिकता सीट एवं निःशुल्क छात्रावास, गणवेश, पुस्तकें व भोजन की पात्रता।'
            : 'Qualifies under Priority PVTG Quota with 100% free CBSE education, residential hostel, mess diet, uniforms, textbooks, and tablet/digital learning access.'
          : lang === 'hi'
            ? 'MPTAAS पोर्टल के माध्यम से ऑनलाइन आवेदन करें। ६० सीटों (३० बालक + ३० बालिका) पर मेरिट अनुसार प्रवेश दिया जाता है।'
            : 'Qualifies to apply via the MPTAAS Portal. Admission is granted strictly on merit in the District Level EMRS Selection Test (30 Boys + 30 Girls seats in Class VI).',
    };
  };

  const verdict = evaluateEligibility();

  const handleBookCounselling = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !mobileNo.trim()) return;
    const randomToken = `SHP-ADM-${Math.floor(1000 + Math.random() * 9000)}`;
    setAppointmentSubmitted({
      tokenNo: randomToken,
      student: studentName.trim(),
      block: villageBlock,
      slot: '10:30 AM – 01:30 PM (Next Working Day, Admin Block Room 02)',
    });
  };

  return (
    <section id="admissions" className="py-16 sm:py-24 bg-[#F3EDE2] border-y border-[#DCD3C2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#C85A32]/15 text-[#C85A32] font-mono-code text-xs font-semibold uppercase tracking-wider mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>
              {lang === 'hi'
                ? 'प्रवेश प्रक्रिया एवं पात्रता जांच (सत्र २०२६-२७)'
                : 'ADMISSIONS & EMRSST SELECTION PORTAL • 100% FREE EDUCATION'}
            </span>
          </div>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#143628] tracking-tight">
            {lang === 'hi'
              ? 'प्रवेश पात्रता जांचें एवं आवश्यक दस्तावेज तैयार करें'
              : 'Admission Eligibility & Document Readiness Desk'}
          </h2>
          <p className="mt-3 text-[#4A5550] text-base sm:text-lg leading-relaxed">
            {lang === 'hi'
              ? 'ईएमआरएस शाहपुर में कक्षा ६वीं में प्रवेश परीक्षा (३० छात्र + ३० छात्राएं) तथा कक्षा ७, ८, ९ एवं ११वीं में रिक्त सीटों पर पार्श्व प्रवेश (Lateral Entry) दिया जाता है। संपूर्ण शिक्षा, आवास, भोजन एवं निर्धारित गणवेश (छात्र: क्रीम शर्ट-मैरून पैंट; छात्रा: गुलाबी कुर्ता-सलवार) पूर्णतः निःशुल्क है।'
              : 'EMRS Shahpur admits 60 scholars (30 Boys + 30 Girls) every year in Class VI via the state-level EMRS Selection Test (EMRSST) on the MPTAAS portal, plus Lateral Entry in Classes IX & XI. Education, boarding, mess, official uniforms (Boys: Cream Shirt + Maroon Trousers; Girls: Rose-Pink Kurti), and books are 100% government-funded.'}
          </p>
        </div>

        {/* 3-Column Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Column 1: Interactive Eligibility Calculator (5 Cols) */}
          <div className="lg:col-span-5 bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#DCD3C2] pb-4 mb-5">
              <div>
                <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#C85A32] font-semibold">
                  STEP 01 • INSTANT CHECKER
                </span>
                <h3 className="font-serif-editorial text-xl font-bold text-[#143628]">
                  {lang === 'hi' ? 'EMRSST पात्रता कैलकुलेटर' : 'Check Student Eligibility'}
                </h3>
              </div>
              <UserCheck className="w-6 h-6 text-[#143628]" />
            </div>

            <div className="space-y-4">
              {/* Class Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5550] mb-1.5">
                  {lang === 'hi' ? 'प्रवेश हेतु कक्षा चुनें' : 'Target Entry Class'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: '6', label: 'Class VI (Fresh)' },
                    { val: '9', label: 'Class IX (Lateral)' },
                    { val: '11', label: 'Class XI (Stream)' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => {
                        setTargetClass(item.val as '6' | '9' | '11');
                        if (item.val === '6') setAgeYears(11);
                        if (item.val === '9') setAgeYears(14);
                        if (item.val === '11') setAgeYears(16);
                      }}
                      className={`py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        targetClass === item.val
                          ? 'bg-[#143628] text-[#FAF7F2] border-[#143628]'
                          : 'bg-[#F3EDE2] text-[#1A211E] border-[#DCD3C2] hover:border-[#143628]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5550] mb-1.5">
                  {lang === 'hi' ? 'विद्यार्थी की श्रेणी (Category)' : 'Reservation Category'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full rounded-lg border border-[#DCD3C2] bg-[#F3EDE2] px-3.5 py-2.5 text-sm font-medium text-[#1A211E] focus:outline-none focus:border-[#143628]"
                >
                  <option value="ST">Scheduled Tribe (ST — Gond, Korku, etc.)</option>
                  <option value="PVTG">PVTG (Bharia, Baiga, Sahariya Special Quota)</option>
                  <option value="STAFF_WARD">EMRS Staff Ward / LWE Affected Quota (5%)</option>
                  <option value="OTHER">Other General / Non-Eligible Category</option>
                </select>
              </div>

              {/* Age & Previous Marks */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5550] mb-1.5">
                    {lang === 'hi' ? 'आयु (वर्षों में)' : 'Age ( as on 31 Mar)'}
                  </label>
                  <input
                    type="number"
                    min={8}
                    max={20}
                    value={ageYears}
                    onChange={(e) => setAgeYears(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#DCD3C2] bg-[#F3EDE2] px-3 py-2 text-sm font-mono-code font-bold text-[#143628] focus:outline-none focus:border-[#143628]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5550] mb-1.5">
                    {lang === 'hi' ? 'पूर्व कक्षा प्राप्तांक %' : 'Previous Class %'}
                  </label>
                  <input
                    type="number"
                    min={33}
                    max={100}
                    value={prevPercentage}
                    onChange={(e) => setPrevPercentage(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#DCD3C2] bg-[#F3EDE2] px-3 py-2 text-sm font-mono-code font-bold text-[#143628] focus:outline-none focus:border-[#143628]"
                  />
                </div>
              </div>

              {/* Domicile Toggle */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-medium text-[#1A211E]">
                  {lang === 'hi'
                    ? 'क्या विद्यार्थी मध्य प्रदेश का मूल निवासी है?'
                    : 'Holds valid Madhya Pradesh Domicile?'}
                </span>
                <button
                  type="button"
                  onClick={() => setDomicileMP(!domicileMP)}
                  className={`px-3 py-1 rounded-md text-xs font-mono-code font-semibold cursor-pointer transition-colors ${
                    domicileMP
                      ? 'bg-[#1B6B45] text-white'
                      : 'bg-[#B91C1C]/15 text-[#B91C1C]'
                  }`}
                >
                  {domicileMP ? 'YES (M.P. Resident)' : 'NO'}
                </button>
              </div>

              {/* Result Box */}
              <div
                className={`mt-4 p-4 rounded-xl border-l-4 ${
                  verdict.eligible
                    ? 'bg-[#1B6B45]/10 border-[#1B6B45] text-[#143628]'
                    : 'bg-[#B91C1C]/10 border-[#B91C1C] text-[#7F1D1D]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {verdict.eligible ? (
                    <CheckCircle2 className="w-5 h-5 text-[#1B6B45] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h4 className="text-sm font-bold leading-snug">{verdict.title}</h4>
                    <p className="text-xs mt-1 leading-relaxed opacity-90">{verdict.detail}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Interactive Document Readiness Checklist (4 Cols) */}
          <div className="lg:col-span-4 bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#DCD3C2] pb-4 mb-4">
              <div>
                <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#143628] font-semibold">
                  STEP 02 • VERIFICATION FOLDER
                </span>
                <h3 className="font-serif-editorial text-xl font-bold text-[#143628]">
                  {lang === 'hi' ? 'आवश्यक दस्तावेज जांच सूची' : 'Document Checklist'}
                </h3>
              </div>
              <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-md bg-[#143628] text-[#D99B26]">
                {completedCount}/{REQUIRED_DOCUMENTS.length} Ready
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs font-mono-code text-[#4A5550] mb-1">
                <span>Folder Readiness</span>
                <span className="font-bold text-[#143628]">{readinessPercentage}%</span>
              </div>
              <div className="w-full h-2 bg-[#E8E0D2] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C85A32] transition-all duration-300"
                  style={{ width: `${readinessPercentage}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {REQUIRED_DOCUMENTS.map((doc) => {
                const isChecked = !!checkedDocs[doc.id];
                return (
                  <label
                    key={doc.id}
                    onClick={() => toggleDoc(doc.id)}
                    className={`flex items-start gap-3 p-3 rounded-lg border text-xs cursor-pointer transition-all select-none ${
                      isChecked
                        ? 'bg-[#143628]/5 border-[#143628]/40 text-[#1A211E]'
                        : 'bg-[#F3EDE2]/60 border-[#DCD3C2] text-[#4A5550] hover:border-[#143628]/30'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="mt-0.5 h-4 w-4 accent-[#143628] rounded-xs shrink-0"
                    />
                    <span className={`leading-relaxed ${isChecked ? 'font-semibold text-[#143628]' : ''}`}>
                      {lang === 'hi' ? doc.titleHi : doc.titleEn}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Column 3: Parent Counselling & Campus Visit Booking (3 Cols) */}
          <div className="lg:col-span-3 bg-[#143628] text-[#FAF7F2] rounded-xl p-6 shadow-md border border-[#1E4D39]">
            <div className="border-b border-[#1E4D39] pb-4 mb-4">
              <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#D99B26] font-semibold">
                STEP 03 • PARENT HELPDESK
              </span>
              <h3 className="font-serif-editorial text-xl font-bold text-[#FAF7F2] mt-0.5">
                {lang === 'hi' ? 'प्रवेश परामर्श स्लॉट बुक करें' : 'Book Admission Counselling'}
              </h3>
              <p className="text-xs text-[#FAF7F2]/75 mt-1">
                {lang === 'hi'
                  ? 'ग्रामीण अभिभावकों की सहायता हेतु विद्यालय में निःशुल्क सहायता केंद्र उपलब्ध है (हेल्पडेस्क: ९०३९०८५३२८)।'
                  : 'Need help with registration? Call Helpdesk: 9039085328 or book a desk slot below.'}
              </p>
            </div>

            {appointmentSubmitted ? (
              <div className="bg-[#1E4D39] border border-[#D99B26]/50 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2 text-[#D99B26] font-mono-code text-xs font-bold">
                  <Sparkles className="w-4 h-4" />
                  <span>TOKEN CONFIRMED: {appointmentSubmitted.tokenNo}</span>
                </div>
                <p className="text-xs text-[#FAF7F2]/90 leading-relaxed">
                  <strong>Student:</strong> {appointmentSubmitted.student}
                  <br />
                  <strong>Block:</strong> {appointmentSubmitted.block}
                  <br />
                  <strong>Reporting Slot:</strong> {appointmentSubmitted.slot}
                </p>
                <p className="text-[11px] text-[#D99B26] font-mono-code">
                  Please bring original Aadhaar & Samagra ID to Admission Cell, EMRS Shahpur.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAppointmentSubmitted(null);
                    setStudentName('');
                    setGuardianName('');
                    setMobileNo('');
                  }}
                  className="w-full py-2 rounded-lg bg-[#FAF7F2] text-[#143628] text-xs font-bold hover:bg-[#D99B26] transition-colors cursor-pointer"
                >
                  Book Another Slot
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookCounselling} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-mono-code uppercase text-[#FAF7F2]/80 mb-1">
                    {lang === 'hi' ? 'विद्यार्थी का नाम *' : 'Student Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Aarav Uikey"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full rounded-lg bg-[#0F291E] border border-[#1E4D39] px-3 py-2 text-xs text-[#FAF7F2] placeholder-[#FAF7F2]/40 focus:outline-none focus:border-[#D99B26]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono-code uppercase text-[#FAF7F2]/80 mb-1">
                    {lang === 'hi' ? 'अभिभावक का नाम' : 'Parent / Guardian Name'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Shri Ramesh Uikey"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="w-full rounded-lg bg-[#0F291E] border border-[#1E4D39] px-3 py-2 text-xs text-[#FAF7F2] placeholder-[#FAF7F2]/40 focus:outline-none focus:border-[#D99B26]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono-code uppercase text-[#FAF7F2]/80 mb-1">
                    {lang === 'hi' ? 'विकासखण्ड / ग्राम' : 'Tribal Block (Dist. Betul)'}
                  </label>
                  <select
                    value={villageBlock}
                    onChange={(e) => setVillageBlock(e.target.value)}
                    className="w-full rounded-lg bg-[#0F291E] border border-[#1E4D39] px-3 py-2 text-xs text-[#FAF7F2] focus:outline-none focus:border-[#D99B26]"
                  >
                    <option value="Shahpur Block, Betul">Shahpur Block (शाहपुर)</option>
                    <option value="Bhimpur Block, Betul">Bhimpur Block (भीमपुर)</option>
                    <option value="Chicholi Block, Betul">Chicholi Block (चिचोली)</option>
                    <option value="Ghodadongri Block, Betul">Ghodadongri Block (घोड़ाडोंगरी)</option>
                    <option value="Betul / Amla / Multai">Betul / Amla / Multai / Athner</option>
                    <option value="Other MP Tribal District">Other M.P. District</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-code uppercase text-[#FAF7F2]/80 mb-1">
                    {lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={mobileNo}
                    onChange={(e) => setMobileNo(e.target.value)}
                    className="w-full rounded-lg bg-[#0F291E] border border-[#1E4D39] px-3 py-2 text-xs font-mono-code text-[#FAF7F2] placeholder-[#FAF7F2]/40 focus:outline-none focus:border-[#D99B26]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#C85A32] hover:bg-[#D99B26] hover:text-[#143628] text-[#FAF7F2] font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>
                    {lang === 'hi' ? 'निःशुल्क सहायता टोकन प्राप्त करें' : 'Generate Visit & Help Token'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
