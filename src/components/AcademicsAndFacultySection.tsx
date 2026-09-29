import React, { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Award,
  Users,
  Microscope,
  Cpu,
  Calculator,
  Globe,
  Search,
  CheckCircle,
} from 'lucide-react';
import {
  FACULTY_DATA,
  MANDATORY_DISCLOSURE_TABLES,
  Language,
} from '../data/schoolData';

interface AcademicsAndFacultySectionProps {
  lang: Language;
  onOpenDisclosure: () => void;
}

const ACADEMIC_WINGS = [
  {
    id: 'middle',
    badge: 'CLASSES VI – VIII',
    titleEn: 'Middle Stage (Foundational & Preparatory)',
    titleHi: 'माध्यमिक विभाग (कक्षा ६ से ८)',
    icon: BookOpen,
    subjects: ['English', 'Hindi', 'Sanskrit', 'Mathematics', 'Integrated Science', 'Social Science', 'Coding & Art Education'],
    highlightEn: 'NEP 2020 Competency-Based Learning, Bridge Course for Rural Scholars & Compulsory Archery/Sports.',
    highlightHi: 'नई शिक्षा नीति २०२० आधारित शिक्षण, ग्रामीण छात्रों हेतु विशेष ब्रिज कोर्स एवं बुनियादी भाषा कौशल।',
    intake: '60 Seats / Class (30 Boys + 30 Girls)',
  },
  {
    id: 'secondary',
    badge: 'CLASSES IX – X (CBSE)',
    titleEn: 'Secondary Board Wing',
    titleHi: 'हाईस्कूल बोर्ड विभाग (कक्षा ९ से १०)',
    icon: Cpu,
    subjects: ['English Lang & Lit (184)', 'Hindi Course-A (002)', 'Mathematics Standard (041)', 'Science (086)', 'Social Science (087)', 'Information Technology (402)'],
    highlightEn: '100% CBSE Class X Board Pass Record with Atal Tinkering Lab Robotics & NTSE/Olympiad Mentoring.',
    highlightHi: 'सीबीएसई कक्षा १०वीं में १००% परीक्षा परिणाम, अटल टिंकरिंग लैब एवं ओलंपियाड मार्गदर्शन।',
    intake: '120 Enrolled Scholars',
  },
  {
    id: 'science',
    badge: 'CLASSES XI – XII (SCIENCE)',
    titleEn: 'Senior Secondary — Science Stream (PCM & PCB)',
    titleHi: 'उच्चतर माध्यमिक — विज्ञान संकाय (गणित एवं जीवविज्ञान)',
    icon: Microscope,
    subjects: ['Physics (042)', 'Chemistry (043)', 'Mathematics (041) / Biology (044)', 'English Core (301)', 'Informatics Practices (065) / Physical Ed. (048)'],
    highlightEn: 'Integrated Afternoon JEE (Main/Adv) & NEET-UG Coaching with Digital Smart Boards & Well-Equipped Labs.',
    highlightHi: 'दोपहर के सत्र में निःशुल्क जेईई (JEE) एवं नीट (NEET) कोचिंग तथा आधुनिक प्रयोगशालाएं।',
    intake: '40 Seats per Batch',
  },
  {
    id: 'commerce-arts',
    badge: 'CLASSES XI – XII (COMMERCE & ARTS)',
    titleEn: 'Senior Secondary — Commerce & Humanities',
    titleHi: 'उच्चतर माध्यमिक — वाणिज्य एवं कला संकाय',
    icon: Calculator,
    subjects: ['Accountancy', 'Business Studies', 'Economics', 'History', 'Political Science', 'Geography', 'Hindi Core / English Core'],
    highlightEn: 'Focused preparation for CUET-UG, CLAT, CA Foundation, and Civil Services Foundation.',
    highlightHi: 'सीयूईटी (CUET), क्लैट, सीए फाउंडेशन एवं सिविल सेवा प्रारंभिक मार्गदर्शन।',
    intake: '40 Seats per Batch',
  },
];

export const AcademicsAndFacultySection: React.FC<AcademicsAndFacultySectionProps> = ({
  lang,
  onOpenDisclosure,
}) => {
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const departments = [
    'All',
    'Administration',
    'Science & Mathematics',
    'Humanities & Commerce',
    'Languages',
    'Sports & Residential',
  ];

  const filteredFaculty = FACULTY_DATA.filter((member) => {
    const matchesDept = selectedDept === 'All' || member.department === selectedDept;
    const matchesQuery =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.designation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesQuery;
  });

  return (
    <section id="academics" className="py-16 sm:py-24 bg-[#FAF7F2] border-t border-[#DCD3C2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* PART 1: ACADEMIC STREAMS & CBSE CURRICULUM */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#143628]/10 text-[#143628] font-mono-code text-xs font-semibold uppercase tracking-wider mb-3">
                <GraduationCap className="w-4 h-4 text-[#C85A32]" />
                <span>
                  {lang === 'hi'
                    ? 'सीबीएसई पाठ्यक्रम एवं शैक्षणिक संकाय (कक्षा ६ से १२)'
                    : 'CBSE AFFILIATION NO: 1020048 • ENGLISH & HINDI MEDIUM'}
                </span>
              </div>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#143628] tracking-tight">
                {lang === 'hi'
                  ? 'उत्कृष्ट शैक्षणिक संकाय एवं प्रतियोगी परीक्षा मार्गदर्शन'
                  : 'Academic Wings, Streams & Board Excellence'}
              </h2>
              <p className="mt-3 text-[#4A5550] text-base leading-relaxed">
                {lang === 'hi'
                  ? 'राष्ट्रीय शैक्षिक अनुसंधान और प्रशिक्षण परिषद (NCERT) एवं सीबीएसई (CBSE) नई दिल्ली के पाठ्यक्रम पर आधारित गुणवत्तापूर्ण शिक्षा।'
                  : 'Delivering rigorous NCERT & CBSE curriculum from Class VI to XII with dedicated afternoon remedial tutorials and competitive entrance preparation for tribal scholars of Betul district.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenDisclosure}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F3EDE2] border border-[#143628]/30 text-[#143628] text-xs sm:text-sm font-semibold hover:bg-[#143628] hover:text-[#FAF7F2] transition-colors shrink-0 cursor-pointer"
            >
              <Award className="w-4 h-4 text-[#C85A32]" />
              <span>
                {lang === 'hi'
                  ? 'सीबीएसई अनिवार्य प्रकटीकरण देखें'
                  : 'View CBSE Mandatory Disclosure'}
              </span>
            </button>
          </div>

          {/* 4 Academic Wing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ACADEMIC_WINGS.map((wing) => {
              const Icon = wing.icon;
              return (
                <div
                  key={wing.id}
                  className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-[#143628] transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="font-mono-code text-xs font-bold px-3 py-1 rounded-sm bg-[#143628] text-[#D99B26]">
                        {wing.badge}
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-[#FAF7F2] border border-[#DCD3C2] flex items-center justify-center text-[#C85A32]">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#143628]">
                      {lang === 'hi' ? wing.titleHi : wing.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4A5550] mt-2 leading-relaxed">
                      {lang === 'hi' ? wing.highlightHi : wing.highlightEn}
                    </p>

                    {/* Subject Chips */}
                    <div className="mt-4 pt-4 border-t border-[#DCD3C2]">
                      <span className="block text-[11px] font-mono-code uppercase text-[#4A5550] mb-2">
                        Core CBSE Subjects Offered:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {wing.subjects.map((sub) => (
                          <span
                            key={sub}
                            className="text-xs px-2.5 py-1 rounded-md bg-[#FAF7F2] border border-[#DCD3C2] text-[#1A211E] font-medium"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#DCD3C2] flex items-center justify-between text-xs font-mono-code text-[#143628]">
                    <span className="font-semibold">Sanctioned Strength: {wing.intake}</span>
                    <span className="text-[#1B6B45] flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Smart Class Enabled
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CBSE Board Results Banner */}
          <div className="mt-8 bg-[#143628] text-[#FAF7F2] rounded-2xl p-6 sm:p-8 border-2 border-[#D99B26]/40">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5">
                <span className="text-xs font-mono-code uppercase tracking-widest text-[#D99B26]">
                  ACADEMIC TRACK RECORD • CBSE NEW DELHI
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl font-bold mt-1">
                  {lang === 'hi'
                    ? 'सीबीएसई बोर्ड परीक्षा में निरंतर शत-प्रतिशत सफलता'
                    : 'Consistent Top-Tier Board Results in Betul District'}
                </h3>
                <p className="text-xs sm:text-sm text-[#FAF7F2]/80 mt-2 leading-relaxed">
                  Our residential scholars consistently outperform national averages, securing admissions into NITs, Government Medical Colleges, IGNTU Amarkantak, and RIE Bhopal.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {MANDATORY_DISCLOSURE_TABLES.boardResults.map((res) => (
                  <div
                    key={res.year}
                    className="bg-[#0F291E] border border-[#1E4D39] rounded-xl p-4"
                  >
                    <span className="font-mono-code text-xs text-[#D99B26] font-bold">
                      SESSION {res.year}
                    </span>
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#FAF7F2]/70">Class X Pass:</span>
                        <span className="font-mono-code font-bold text-[#4ADE80]">{res.classXPercent}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-[#FAF7F2]/70">Class XII Pass:</span>
                        <span className="font-mono-code font-bold text-[#FAF7F2]">{res.classXIIPercent}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#1E4D39] text-[11px] text-[#FAF7F2]/90">
                      <span className="block text-[#D99B26] font-mono-code text-[10px]">SCHOOL TOPPER:</span>
                      <strong className="line-clamp-1">{res.schoolTopper}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PART 2: FACULTY & ADMINISTRATION DIRECTORY */}
        <div id="faculty">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#C85A32]/15 text-[#C85A32] font-mono-code text-xs font-semibold uppercase tracking-wider mb-3">
                <Users className="w-3.5 h-3.5" />
                <span>
                  {lang === 'hi'
                    ? 'समर्पित शिक्षक एवं आवासीय संरक्षक मंडल'
                    : 'FACULTY & RESIDENTIAL MENTORS • 1:18 TEACHER-STUDENT RATIO'}
                </span>
              </div>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#143628] tracking-tight">
                {lang === 'hi' ? 'प्रशासनिक एवं शैक्षणिक स्टाफ निर्देशिका' : 'Academic Faculty & Hostel Administration'}
              </h2>
            </div>

            {/* Search & Department Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#4A5550] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === 'hi' ? 'शिक्षक या विषय खोजें...' : 'Search teacher or subject...'}
                  className="pl-9 pr-4 py-2 rounded-lg border border-[#DCD3C2] bg-[#F3EDE2] text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628] w-full sm:w-60"
                />
              </div>
            </div>
          </div>

          {/* Department Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedDept === dept
                    ? 'bg-[#143628] text-[#FAF7F2] border-[#143628]'
                    : 'bg-[#F3EDE2] text-[#4A5550] border-[#DCD3C2] hover:border-[#143628]'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          {/* Faculty Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFaculty.map((member) => (
              <div
                key={member.id}
                className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-xl p-5 flex flex-col justify-between hover:border-[#143628] transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono-code font-bold px-2.5 py-0.5 rounded-sm bg-[#143628]/10 text-[#143628]">
                      {member.department}
                    </span>
                    <span className="text-xs font-mono-code text-[#C85A32] font-semibold">
                      {member.experienceYears} Yrs Exp.
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-lg font-bold text-[#143628]">
                    {lang === 'hi' ? member.nameHi : member.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#C85A32] mt-0.5">{member.designation}</p>

                  <div className="mt-3 pt-3 border-t border-[#DCD3C2] space-y-1.5 text-xs text-[#4A5550]">
                    <p>
                      <strong className="text-[#1A211E]">Specialization:</strong> {member.subject}
                    </p>
                    <p>
                      <strong className="text-[#1A211E]">Qualification:</strong> {member.qualification}
                    </p>
                  </div>
                </div>

                {member.houseAssigned && (
                  <div className="mt-4 pt-2.5 border-t border-[#DCD3C2]/60 flex items-center justify-between text-[11px] font-mono-code text-[#143628]">
                    <span>Residential Duty:</span>
                    <span className="font-bold">{member.houseAssigned}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
