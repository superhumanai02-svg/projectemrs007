import React, { useState } from 'react';
import {
  Clock,
  Utensils,
  Trophy,
  Building,
  Sun,
  Sunset,
  BookOpen,
  Shield,
  HeartPulse,
  Compass,
  Sparkles,
  Coffee,
  Moon,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  Cpu,
  Microscope,
  Shirt,
  Award,
  Check,
} from 'lucide-react';
import {
  DAILY_ROUTINE,
  WEEKLY_MESS_MENU,
  MESS_MENU_META,
  HOUSES_DATA,
  STUDENT_UNIFORM_DATA,
  Language,
} from '../data/schoolData';
import campusSnapshotImg from '../assets/images/campus_ict_lab_1791862731258.jpg';

interface ResidentialLifeSectionProps {
  lang: Language;
  campusSnapshotImgUrl?: string;
}

export const ResidentialLifeSection: React.FC<ResidentialLifeSectionProps> = ({
  lang,
  campusSnapshotImgUrl,
}) => {
  const [activeTab, setActiveTab] = useState<'routine' | 'mess' | 'uniform' | 'houses' | 'facilities'>('routine');
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [routineFilter, setRoutineFilter] = useState<string>('all');
  const [messViewMode, setMessViewMode] = useState<'table' | 'cards'>('table');

  const filteredRoutine =
    routineFilter === 'all'
      ? DAILY_ROUTINE
      : DAILY_ROUTINE.filter((item) => item.category === routineFilter);

  const selectedDayMenu = WEEKLY_MESS_MENU[selectedDayIdx];

  return (
    <section id="residential" className="py-16 sm:py-24 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#143628]/10 text-[#143628] font-mono-code text-xs font-semibold uppercase tracking-wider mb-3">
              <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>
                {lang === 'hi'
                  ? 'आवासीय परिसर एवं छात्र जीवन • सतपुड़ा की गोद में'
                  : '100% RESIDENTIAL CAMPUS LIFE • SATPURA ECO-CAMPUS'}
              </span>
            </div>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#143628] tracking-tight">
              {lang === 'hi'
                ? 'अनुशासन, संस्कार और सर्वांगीण विकास की आवासीय परंपरा'
                : 'A Gurukul of Discipline, Nutrition & Tribal Heritage'}
            </h2>
            <p className="mt-3 text-[#4A5550] text-base leading-relaxed">
              {lang === 'hi'
                ? 'ईएमआरएस शाहपुर में ४६८ से अधिक छात्र-छात्राएं पृथक बालक एवं बालिका छात्रावासों में निवासरत हैं। यहाँ प्रातः योग व दौड़ से लेकर रात्रिकालीन स्वाध्याय और  पौष्टिक आहार की सुव्यवस्थित दिनचर्या है।'
                : 'Home to 468 residential scholars across separate Boys and Girls hostels, EMRS Shahpur blends modern CBSE STEM pedagogy with national-level kabaddi training, Gond-Korku cultural preservation, and balanced Shree Anna millet nutrition.'}
            </p>
          </div>

          {/* Interactive Sub-Navigation Tabs */}
          <div className="flex flex-wrap gap-2 bg-[#F3EDE2] p-1.5 rounded-xl border border-[#DCD3C2]">
            {[
              { id: 'routine', icon: Clock, labelEn: 'Daily Routine', labelHi: 'दैनिक दिनचर्या' },
              { id: 'mess', icon: Utensils, labelEn: 'Mess & Diet Chart', labelHi: 'भोजन एवं श्री अन्न मेस' },
              { id: 'uniform', icon: Shirt, labelEn: 'School Dress & Uniform', labelHi: 'विद्यार्थी गणवेश (Dress)' },
              { id: 'houses', icon: Trophy, labelEn: '4-House System', labelHi: 'सदन प्रणाली (Houses)' },
              { id: 'facilities', icon: Building, labelEn: 'Hostels & Facilities', labelHi: 'छात्रावास सुविधाएं' },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628] hover:bg-[#FAF7F2]/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#D99B26]' : 'text-[#C85A32]'}`} />
                  <span>{lang === 'hi' ? tab.labelHi : tab.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: DAILY ROUTINE TIMELINE */}
        {activeTab === 'routine' && (
          <div className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#DCD3C2]">
              <div>
                <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#143628]">
                  {lang === 'hi'
                    ? 'आवासीय विद्यार्थी दैनिक समय-सारणी (06:00 AM – 10:00 PM)'
                    : 'Structured 24-Hour Residential Scholar Schedule'}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5550] mt-1">
                  Supervised by Resident House Masters, Wardens, and Physical Education Faculty
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All Hours (10)' },
                  { id: 'academic', label: 'Academics & Prep' },
                  { id: 'dining', label: 'Mess & Nutrition' },
                  { id: 'sports', label: 'RUNNING & Sports' },
                  { id: 'wellness', label: 'Yoga & Hostel' },
                ].map((flt) => (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setRoutineFilter(flt.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono-code font-semibold border transition-colors cursor-pointer ${
                      routineFilter === flt.id
                        ? 'bg-[#C85A32] text-[#FAF7F2] border-[#C85A32]'
                        : 'bg-[#FAF7F2] text-[#4A5550] border-[#DCD3C2] hover:border-[#143628]'
                    }`}
                  >
                    {flt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRoutine.map((slot, index) => (
                <div
                  key={index}
                  className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-4 sm:p-5 flex flex-col justify-between hover:border-[#143628] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-sm bg-[#143628] text-[#D99B26]">
                        {slot.time}
                      </span>
                      <span className="text-[11px] font-mono-code uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#F3EDE2] text-[#4A5550] border border-[#DCD3C2]">
                        {slot.location}
                      </span>
                    </div>
                    <h4 className="font-serif-editorial text-base sm:text-lg font-bold text-[#143628] mt-2">
                      {lang === 'hi' ? slot.activityHi : slot.activityEn}
                    </h4>
                    <p className="text-xs text-[#4A5550] mt-1.5 leading-relaxed">{slot.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: MESS & DIET CHART (UPDATED 07/10/2026) */}
        {activeTab === 'mess' && (
          <div className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl p-6 sm:p-8 space-y-6">
            {/* Header Banner */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#DCD3C2]">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#C85A32] font-bold">
                    ANNAPURNA CENTRAL DINING HALL • NESTS RESIDENTIAL NUTRITION
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1B6B45] text-[#FAF7F2] text-[10px] font-mono-code font-bold tracking-wide shadow-xs animate-pulse">
                    UPDATED {MESS_MENU_META.updatedDate}
                  </span>
                </div>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#143628]">
                  {lang === 'hi' ? MESS_MENU_META.titleHi : MESS_MENU_META.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5550] mt-1">
                  {lang === 'hi'
                    ? 'प्रातःकालीन चाय से लेकर रात्रिकालीन दुग्ध वितरण तक ६ पालियों में संतुलित एवं पौष्टिक आहार तालिका'
                    : 'Scheduled 6-slot daily dietary chart from early morning tea to night milk & Sunday feast'}
                </p>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-2 self-start lg:self-auto bg-[#FAF7F2] p-1 rounded-xl border border-[#DCD3C2] shrink-0">
                <button
                  type="button"
                  onClick={() => setMessViewMode('table')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    messViewMode === 'table'
                      ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628]'
                  }`}
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'सम्पूर्ण तालिका' : 'Official Table'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMessViewMode('cards')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    messViewMode === 'cards'
                      ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'दैनिक कार्ड दृश्य' : 'Day-Wise Cards'}</span>
                </button>
              </div>
            </div>

            {/* VIEW MODE 1: COMPLETE OFFICIAL TABLE (Exact Layout from Circular) */}
            {messViewMode === 'table' && (
              <div className="space-y-4">
                <div className="overflow-x-auto rounded-xl border-2 border-[#143628]/30 bg-white shadow-sm">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[920px]">
                    <thead>
                      <tr className="bg-[#143628] text-[#FAF7F2] font-mono-code text-[11px] sm:text-xs">
                        <th className="py-3 px-2.5 border border-[#1E4D39] text-center w-12 font-bold">क्रमांक</th>
                        <th className="py-3 px-3 border border-[#1E4D39] w-28 font-bold">दिन</th>
                        <th className="py-3 px-3 border border-[#1E4D39]">
                          <div className="font-bold">प्रातः 6:40</div>
                          <div className="text-[10px] text-[#D99B26]">6:45 - 7:15 am</div>
                        </th>
                        <th className="py-3 px-3 border border-[#1E4D39]">
                          <div className="font-bold">सुबह का नाश्ता</div>
                          <div className="text-[10px] text-[#D99B26]">9:10 - 9:50 am</div>
                        </th>
                        <th className="py-3 px-3 border border-[#1E4D39]">
                          <div className="font-bold">दोपहर का भोजन</div>
                          <div className="text-[10px] text-[#D99B26]">1:40 - 2:30 pm</div>
                        </th>
                        <th className="py-3 px-3 border border-[#1E4D39]">
                          <div className="font-bold">शाम का नाश्ता</div>
                          <div className="text-[10px] text-[#D99B26]">6:10 - 6:30 pm</div>
                        </th>
                        <th className="py-3 px-3 border border-[#1E4D39]">
                          <div className="font-bold">रात्रि का भोजन</div>
                          <div className="text-[10px] text-[#D99B26]">8:00 - 8:40 pm</div>
                        </th>
                        <th className="py-3 px-3 border border-[#1E4D39] text-center">
                          <div className="font-bold">दूध / विशेष</div>
                          <div className="text-[10px] text-[#D99B26]">8:40 - 9:00 pm</div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCD3C2] text-[#1A211E]">
                      {WEEKLY_MESS_MENU.map((item) => (
                        <tr
                          key={item.day}
                          className={`hover:bg-[#F3EDE2]/60 transition-colors ${
                            item.sNo % 2 === 0 ? 'bg-[#FAF7F2]' : 'bg-white'
                          }`}
                        >
                          <td className="py-3 px-2.5 border border-[#DCD3C2] text-center font-mono-code font-bold text-[#143628]">
                            {item.sNo}
                          </td>
                          <td className="py-3 px-3 border border-[#DCD3C2] font-bold text-[#143628]">
                            <div>{item.dayHi}</div>
                            <div className="text-[10px] font-mono-code text-[#4A5550]">{item.day}</div>
                          </td>
                          <td className="py-3 px-3 border border-[#DCD3C2] text-xs">
                            {item.earlyMorning}
                          </td>
                          <td className="py-3 px-3 border border-[#DCD3C2] font-semibold text-[#C85A32] text-xs">
                            {item.breakfast}
                          </td>
                          <td className="py-3 px-3 border border-[#DCD3C2] text-xs leading-relaxed">
                            {item.lunch}
                          </td>
                          <td className="py-3 px-3 border border-[#DCD3C2] text-xs font-medium text-[#9A6B10]">
                            {item.eveningSnack}
                          </td>
                          <td className="py-3 px-3 border border-[#DCD3C2] text-xs leading-relaxed">
                            {item.dinner}
                          </td>
                          <td className="py-3 px-3 border border-[#DCD3C2] text-center font-bold text-[#1B6B45] text-xs whitespace-nowrap bg-[#1B6B45]/5">
                            {item.nightMilk}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A5550] px-2 font-mono-code">
                  <span>* मेस मेनू का दैनिक निरीक्षण छात्र मेस समिति, कर्तव्यस्थ वार्डन एवं चिकित्सा अधिकारी द्वारा किया जाता है।</span>
                  <span className="text-[#143628] font-bold">स्वीकृत: प्राचार्य एवं छात्रावास अधीक्षक, ईएमआरएस शाहपुर</span>
                </div>
              </div>
            )}

            {/* VIEW MODE 2: DAY-BY-DAY INTERACTIVE CARDS */}
            {messViewMode === 'cards' && (
              <div className="space-y-6">
                {/* Day Selector Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {WEEKLY_MESS_MENU.map((item, idx) => (
                    <button
                      key={item.day}
                      type="button"
                      onClick={() => setSelectedDayIdx(idx)}
                      className={`py-3 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                        selectedDayIdx === idx
                          ? 'bg-[#143628] text-[#FAF7F2] border-[#143628] shadow-md scale-102'
                          : 'bg-[#FAF7F2] text-[#1A211E] border-[#DCD3C2] hover:border-[#143628]'
                      }`}
                    >
                      <p className="text-sm font-bold">{lang === 'hi' ? item.dayHi : item.day}</p>
                      <p
                        className={`text-[10px] font-mono-code mt-0.5 ${
                          selectedDayIdx === idx ? 'text-[#D99B26]' : 'text-[#4A5550]'
                        }`}
                      >
                        क्रमांक {item.sNo}
                      </p>
                    </button>
                  ))}
                </div>

                {/* 6 Meal Slots for Selected Day */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Slot 1: Early Morning Tea */}
                  <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-4.5 flex flex-col justify-between hover:border-[#143628] transition-colors">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code font-bold text-[#C85A32] mb-1">
                        <span>06:45 – 07:15 AM</span>
                        <Coffee className="w-3.5 h-3.5" />
                      </div>
                      <h4 className="font-serif-editorial text-base font-bold text-[#143628]">
                        {lang === 'hi' ? 'प्रातःकालीन चाय एवं बिस्कुट' : 'Early Morning Tea & Toast'}
                      </h4>
                      <p className="text-sm text-[#1A211E] mt-2 font-medium">
                        {selectedDayMenu.earlyMorning}
                      </p>
                    </div>
                  </div>

                  {/* Slot 2: Morning Breakfast */}
                  <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-4.5 flex flex-col justify-between hover:border-[#143628] transition-colors">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code font-bold text-[#C85A32] mb-1">
                        <span>09:10 – 09:50 AM</span>
                        <Sun className="w-3.5 h-3.5" />
                      </div>
                      <h4 className="font-serif-editorial text-base font-bold text-[#143628]">
                        {lang === 'hi' ? 'सुबह का नाश्ता' : 'Morning Breakfast'}
                      </h4>
                      <p className="text-sm text-[#1A211E] mt-2 font-semibold text-[#C85A32]">
                        {selectedDayMenu.breakfast}
                      </p>
                    </div>
                  </div>

                  {/* Slot 3: Mid-Day Lunch */}
                  <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-4.5 flex flex-col justify-between hover:border-[#143628] transition-colors">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code font-bold text-[#143628] mb-1">
                        <span>01:40 – 02:30 PM</span>
                        <Utensils className="w-3.5 h-3.5" />
                      </div>
                      <h4 className="font-serif-editorial text-base font-bold text-[#143628]">
                        {lang === 'hi' ? 'दोपहर का भोजन (लंच)' : 'Mid-Day Lunch'}
                      </h4>
                      <p className="text-sm text-[#1A211E] mt-2 leading-relaxed">
                        {selectedDayMenu.lunch}
                      </p>
                    </div>
                  </div>

                  {/* Slot 4: Evening Snack */}
                  <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-4.5 flex flex-col justify-between hover:border-[#143628] transition-colors">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code font-bold text-[#9A6B10] mb-1">
                        <span>06:10 – 06:30 PM</span>
                        <Sunset className="w-3.5 h-3.5" />
                      </div>
                      <h4 className="font-serif-editorial text-base font-bold text-[#143628]">
                        {lang === 'hi' ? 'शाम का नाश्ता (स्वल्पाहार)' : 'Evening Snacks'}
                      </h4>
                      <p className="text-sm text-[#1A211E] mt-2 font-medium">
                        {selectedDayMenu.eveningSnack}
                      </p>
                    </div>
                  </div>

                  {/* Slot 5: Dinner */}
                  <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-4.5 flex flex-col justify-between hover:border-[#143628] transition-colors">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code font-bold text-[#143628] mb-1">
                        <span>08:00 – 08:40 PM</span>
                        <Moon className="w-3.5 h-3.5" />
                      </div>
                      <h4 className="font-serif-editorial text-base font-bold text-[#143628]">
                        {lang === 'hi' ? 'रात्रि का भोजन' : 'Night Dinner'}
                      </h4>
                      <p className="text-sm text-[#1A211E] mt-2 leading-relaxed">
                        {selectedDayMenu.dinner}
                      </p>
                    </div>
                  </div>

                  {/* Slot 6: Night Milk / Sweet */}
                  <div className="bg-[#FAF7F2] border border-[#1B6B45]/40 rounded-xl p-4.5 flex flex-col justify-between hover:border-[#1B6B45] transition-colors bg-gradient-to-br from-[#FAF7F2] to-[#1B6B45]/5">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code font-bold text-[#1B6B45] mb-1">
                        <span>08:40 – 09:00 PM</span>
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      <h4 className="font-serif-editorial text-base font-bold text-[#1B6B45]">
                        {lang === 'hi' ? 'रात्रि दुग्ध / विशेष मिष्ठान्न' : 'Night Milk / Sweet'}
                      </h4>
                      <p className="text-sm font-bold text-[#1B6B45] mt-2">
                        {selectedDayMenu.nightMilk}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Day Highlight Box */}
                <div className="p-4 rounded-xl bg-[#143628] text-[#FAF7F2] flex flex-wrap items-center justify-between gap-4 shadow-xs">
                  <div className="text-xs sm:text-sm">
                    <span className="font-mono-code text-[#D99B26] font-bold uppercase mr-2">
                      [{selectedDayMenu.dayHi} ({selectedDayMenu.day}) विशेष]:
                    </span>
                    <span>{selectedDayMenu.specialNote}</span>
                  </div>
                  <span className="text-xs font-mono-code text-[#FAF7F2]/80">
                    Inspected daily by Student Mess Secretary & Duty Warden
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: SCHOOL DRESS & OFFICIAL UNIFORM (MATCHING REAL CLASSROOM PHOTO) */}
        {activeTab === 'uniform' && (
          <div className="space-y-8">
            {/* Header & Classroom Photo Showcase */}
            <div className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#DCD3C2]">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#143628]/10 text-[#143628] font-mono-code text-xs font-semibold uppercase tracking-wider mb-2">
                    <Shirt className="w-3.5 h-3.5 text-[#C85A32]" />
                    <span>NESTS • MINISTRY OF TRIBAL AFFAIRS GUIDELINES</span>
                  </div>
                  <h3 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#143628]">
                    {lang === 'hi'
                      ? 'विद्यार्थी विद्यालय गणवेश एवं ड्रेस कोड (School Dress)'
                      : 'Official Student School Dress & Uniform Code'}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5550] mt-2 leading-relaxed">
                    {lang === 'hi'
                      ? 'राष्ट्रीय जनजातीय छात्र शिक्षा समिति (NESTS) के दिशानिर्देशानुसार सभी ४८० छात्र-छात्राओं को विद्यालय गणवेश, खेलकूद ट्रैकसूट, शीतकालीन स्वेटर एवं जूते पूर्णतः निःशुल्क प्रदान किए जाते हैं।'
                      : 'As prescribed by NESTS, Ministry of Tribal Affairs, Govt. of India. All 480 residential scholars receive 100% free sets of official academic uniforms, winter knitwear, sports tracksuits, and formal footwear.'}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                  <div className="px-4 py-2.5 rounded-xl bg-[#143628] text-[#FAF7F2] text-xs font-mono-code font-bold flex items-center gap-2 shadow-xs">
                    <Award className="w-4 h-4 text-[#D99B26]" />
                    <span>100% FREE GOVT. DISTRIBUTION</span>
                  </div>
                </div>
              </div>

              {/* Real Classroom Photo Banner with Uniform Breakdown */}
              <div className="mt-6 rounded-2xl overflow-hidden border-2 border-[#143628]/30 shadow-md relative bg-black">
                <div className="relative h-64 sm:h-80 md:h-96 w-full">
                  <img
                    src={campusSnapshotImgUrl || campusSnapshotImg}
                    alt="EMRS Shahpur Students in Official School Uniform"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/50" />

                  {/* Photo Tags Overlay */}
                  <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-sm bg-[#0F291E]/90 border border-[#D99B26]/40 text-[#D99B26] font-mono-code text-xs font-bold shadow-sm">
                      REAL CLASSROOM REFERENCE • ICT LAB SESSION
                    </span>
                    <span className="px-3 py-1 rounded-sm bg-[#C85A32] text-white font-mono-code text-xs font-semibold shadow-sm">
                      EMRS SHAHPUR (BETUL)
                    </span>
                  </div>

                  {/* Callout Pins on Bottom of Photo */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="bg-black/75 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-mono-code text-[#D99B26] font-bold">
                          {lang === 'hi' ? 'वास्तविक कक्षा में विद्यार्थी गणवेश स्वरूप' : 'Live Classroom Uniform Reference'}
                        </div>
                        <p className="text-xs sm:text-sm text-[#FAF7F2] font-serif-editorial mt-0.5">
                          {lang === 'hi'
                            ? 'छात्र: हल्का क्रीम/बादामी शर्ट, मैरून टाई एवं मैरून पैंट | छात्राएं: गुलाबी/रानी पिंक कुर्ता, सलवार एवं दुपट्टा'
                            : 'Boys: Light Cream/Beige Shirt, Deep Maroon Tie & Trousers | Girls: Rose-Pink Kurti, Salwar & Pinned Dupatta'}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-md bg-[#143628] text-white shrink-0">
                        Session 2026–27
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Side-by-Side Detailed Uniform Specifications (Boys & Girls) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* BOYS UNIFORM CARD */}
              <div className="bg-[#FAF7F2] border-2 border-[#7A1C24]/30 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-[#DCD3C2] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#7A1C24] text-white flex items-center justify-center font-bold">
                        <Shirt className="w-5 h-5 text-[#D99B26]" />
                      </div>
                      <div>
                        <span className="text-[11px] font-mono-code uppercase font-bold text-[#7A1C24]">
                          CLASSES VI TO XII
                        </span>
                        <h4 className="font-serif-editorial text-xl font-bold text-[#143628]">
                          {lang === 'hi' ? 'छात्र गणवेश (बालक विभाग)' : 'Boys Official Academic Uniform'}
                        </h4>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-[#FDF6E2] border border-[#D6C8A8] text-[#7A1C24] font-mono-code text-[11px] font-bold">
                      Cream + Maroon
                    </span>
                  </div>

                  {/* Swatches & Items List */}
                  <div className="space-y-4 text-xs sm:text-sm">
                    {/* Shirt */}
                    <div className="p-3.5 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] flex items-start gap-3.5">
                      <div
                        className="w-9 h-9 rounded-lg border-2 border-[#D6C8A8] shrink-0 shadow-inner"
                        style={{ backgroundColor: STUDENT_UNIFORM_DATA.boys.shirt.hex }}
                        title="Light Cream Shirt Swatch"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <strong className="text-[#143628] font-bold text-sm">
                            {lang === 'hi' ? STUDENT_UNIFORM_DATA.boys.shirt.nameHi : STUDENT_UNIFORM_DATA.boys.shirt.nameEn}
                          </strong>
                          <span className="text-[10px] font-mono-code text-[#4A5550]">#FDF6E2</span>
                        </div>
                        <p className="text-xs text-[#4A5550] mt-1 leading-relaxed">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.boys.shirt.specHi : STUDENT_UNIFORM_DATA.boys.shirt.specEn}
                        </p>
                      </div>
                    </div>

                    {/* Tie */}
                    <div className="p-3.5 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] flex items-start gap-3.5">
                      <div
                        className="w-9 h-9 rounded-lg border-2 border-[#521016] shrink-0 shadow-inner"
                        style={{ backgroundColor: STUDENT_UNIFORM_DATA.boys.tie.hex }}
                        title="Deep Maroon Tie Swatch"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <strong className="text-[#143628] font-bold text-sm">
                            {lang === 'hi' ? STUDENT_UNIFORM_DATA.boys.tie.nameHi : STUDENT_UNIFORM_DATA.boys.tie.nameEn}
                          </strong>
                          <span className="text-[10px] font-mono-code text-[#4A5550]">#7A1C24</span>
                        </div>
                        <p className="text-xs text-[#4A5550] mt-1 leading-relaxed">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.boys.tie.specHi : STUDENT_UNIFORM_DATA.boys.tie.specEn}
                        </p>
                      </div>
                    </div>

                    {/* Trousers */}
                    <div className="p-3.5 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] flex items-start gap-3.5">
                      <div
                        className="w-9 h-9 rounded-lg border-2 border-[#400D12] shrink-0 shadow-inner"
                        style={{ backgroundColor: STUDENT_UNIFORM_DATA.boys.trousers.hex }}
                        title="Deep Maroon Trousers Swatch"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <strong className="text-[#143628] font-bold text-sm">
                            {lang === 'hi' ? STUDENT_UNIFORM_DATA.boys.trousers.nameHi : STUDENT_UNIFORM_DATA.boys.trousers.nameEn}
                          </strong>
                          <span className="text-[10px] font-mono-code text-[#4A5550]">#5E141B</span>
                        </div>
                        <p className="text-xs text-[#4A5550] mt-1 leading-relaxed">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.boys.trousers.specHi : STUDENT_UNIFORM_DATA.boys.trousers.specEn}
                        </p>
                      </div>
                    </div>

                    {/* Shoes & Winter */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-white border border-[#DCD3C2]">
                        <span className="block font-mono-code text-[11px] font-bold text-[#7A1C24] uppercase">
                          {lang === 'hi' ? 'जूते एवं मोजे' : 'Footwear'}
                        </span>
                        <p className="text-[#4A5550] mt-1">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.boys.footwear.specHi : STUDENT_UNIFORM_DATA.boys.footwear.specEn}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-white border border-[#DCD3C2]">
                        <span className="block font-mono-code text-[11px] font-bold text-[#7A1C24] uppercase">
                          {lang === 'hi' ? 'शीतकालीन पोशाक' : 'Winter Wear'}
                        </span>
                        <p className="text-[#4A5550] mt-1">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.boys.winter.specHi : STUDENT_UNIFORM_DATA.boys.winter.specEn}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[#DCD3C2] flex items-center justify-between text-xs font-mono-code text-[#7A1C24] font-semibold">
                  <span>● 2 Sets Distributed Annually</span>
                  <span>Free Tailoring & Alteration</span>
                </div>
              </div>

              {/* GIRLS UNIFORM CARD */}
              <div className="bg-[#FAF7F2] border-2 border-[#F29BB2]/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-[#DCD3C2] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F29BB2] text-white flex items-center justify-center font-bold">
                        <Shirt className="w-5 h-5 text-[#7A1C24]" />
                      </div>
                      <div>
                        <span className="text-[11px] font-mono-code uppercase font-bold text-[#C85A32]">
                          CLASSES VI TO XII
                        </span>
                        <h4 className="font-serif-editorial text-xl font-bold text-[#143628]">
                          {lang === 'hi' ? 'छात्रा गणवेश (बालिका विभाग)' : 'Girls Official Academic Uniform'}
                        </h4>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-[#FCE7ED] border border-[#E5BAC8] text-[#C85A32] font-mono-code text-[11px] font-bold">
                      Rose-Pink + White
                    </span>
                  </div>

                  {/* Swatches & Items List */}
                  <div className="space-y-4 text-xs sm:text-sm">
                    {/* Kurti */}
                    <div className="p-3.5 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] flex items-start gap-3.5">
                      <div
                        className="w-9 h-9 rounded-lg border-2 border-[#D97A93] shrink-0 shadow-inner"
                        style={{ backgroundColor: STUDENT_UNIFORM_DATA.girls.kurti.hex }}
                        title="Rose-Pink Kurti Swatch"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <strong className="text-[#143628] font-bold text-sm">
                            {lang === 'hi' ? STUDENT_UNIFORM_DATA.girls.kurti.nameHi : STUDENT_UNIFORM_DATA.girls.kurti.nameEn}
                          </strong>
                          <span className="text-[10px] font-mono-code text-[#4A5550]">#F29BB2</span>
                        </div>
                        <p className="text-xs text-[#4A5550] mt-1 leading-relaxed">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.girls.kurti.specHi : STUDENT_UNIFORM_DATA.girls.kurti.specEn}
                        </p>
                      </div>
                    </div>

                    {/* Salwar & Dupatta */}
                    <div className="p-3.5 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] flex items-start gap-3.5">
                      <div
                        className="w-9 h-9 rounded-lg border-2 border-[#E5BAC8] shrink-0 shadow-inner"
                        style={{ backgroundColor: STUDENT_UNIFORM_DATA.girls.salwar.hex }}
                        title="Salwar & Dupatta Swatch"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <strong className="text-[#143628] font-bold text-sm">
                            {lang === 'hi' ? STUDENT_UNIFORM_DATA.girls.salwar.nameHi : STUDENT_UNIFORM_DATA.girls.salwar.nameEn}
                          </strong>
                          <span className="text-[10px] font-mono-code text-[#4A5550]">#FCE7ED</span>
                        </div>
                        <p className="text-xs text-[#4A5550] mt-1 leading-relaxed">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.girls.salwar.specHi : STUDENT_UNIFORM_DATA.girls.salwar.specEn}
                        </p>
                      </div>
                    </div>

                    {/* Shoes & Winter */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-white border border-[#DCD3C2]">
                        <span className="block font-mono-code text-[11px] font-bold text-[#C85A32] uppercase">
                          {lang === 'hi' ? 'जूते, मोजे व हेयरबैंड' : 'Footwear & Hairband'}
                        </span>
                        <p className="text-[#4A5550] mt-1">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.girls.footwear.specHi : STUDENT_UNIFORM_DATA.girls.footwear.specEn}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-white border border-[#DCD3C2]">
                        <span className="block font-mono-code text-[11px] font-bold text-[#C85A32] uppercase">
                          {lang === 'hi' ? 'शीतकालीन कार्डिगन' : 'Winter Cardigan'}
                        </span>
                        <p className="text-[#4A5550] mt-1">
                          {lang === 'hi' ? STUDENT_UNIFORM_DATA.girls.winter.specHi : STUDENT_UNIFORM_DATA.girls.winter.specEn}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[#DCD3C2] flex items-center justify-between text-xs font-mono-code text-[#C85A32] font-semibold">
                  <span>● 2 Sets Distributed Annually</span>
                  <span>Modest Cultural Cut</span>
                </div>
              </div>
            </div>

            {/* Sports Tracksuit & Free Entitlements Table */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left 5 Cols: Wednesday & Saturday Sports Uniform */}
              <div className="lg:col-span-5 bg-[#143628] text-[#FAF7F2] rounded-2xl p-6 shadow-md border border-[#1E4D39] flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[#D99B26] font-mono-code text-xs font-bold uppercase mb-2">
                    <Trophy className="w-4 h-4" />
                    <span>WEDNESDAY & SATURDAY DRESS CODE</span>
                  </div>
                  <h4 className="font-serif-editorial text-xl font-bold text-white">
                    {lang === 'hi'
                      ? 'सदन खेलकूद एवं पीटी ट्रैकसूट गणवेश'
                      : 'House Sports & Physical Training Tracksuit'}
                  </h4>
                  <p className="text-xs text-[#FAF7F2]/80 mt-2 leading-relaxed">
                    {lang === 'hi'
                      ? STUDENT_UNIFORM_DATA.sports.specHi
                      : STUDENT_UNIFORM_DATA.sports.specEn}
                  </p>

                  <div className="mt-5 space-y-2.5 text-xs font-mono-code">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#0F291E]">
                      <span className="text-[#C85A32]">Brahmaputra House</span>
                      <span className="text-white">Terracotta Red Piping</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#0F291E]">
                      <span className="text-[#D99B26]">Godavari House</span>
                      <span className="text-white">Sunflower Gold Piping</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#0F291E]">
                      <span className="text-emerald-400">Ganga House</span>
                      <span className="text-white">Forest Green Piping</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#0F291E]">
                      <span className="text-blue-400">Tapi House</span>
                      <span className="text-white">Royal Blue Piping</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#1E4D39] text-xs text-[#FAF7F2]/70 font-mono-code">
                  Compulsory for morning Satpura jog, PT drills, and Saturday athletics.
                </div>
              </div>

              {/* Right 7 Cols: Ministry Entitlements (100% Free) */}
              <div className="lg:col-span-7 bg-[#FAF7F2] border border-[#DCD3C2] rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#DCD3C2]">
                  <div>
                    <span className="text-[11px] font-mono-code uppercase font-bold text-[#C85A32]">
                      GOVERNMENT OF INDIA WELFARE SCHEME
                    </span>
                    <h4 className="font-serif-editorial text-lg font-bold text-[#143628]">
                      {lang === 'hi'
                        ? 'विद्यार्थियों को निःशुल्क प्रदाय की जाने वाली सामग्री'
                        : 'Free Uniform & Clothing Entitlements per Scholar'}
                    </h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-sm bg-[#1B6B45] text-white font-mono-code text-[11px] font-bold">
                    Zero Cost
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#DCD3C2] text-[#4A5550] font-mono-code text-[11px]">
                        <th className="py-2 pr-4">ITEM DESCRIPTION (विवरण)</th>
                        <th className="py-2 text-right">ANNUAL QUOTA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCD3C2]/60">
                      {STUDENT_UNIFORM_DATA.freeEntitlements.map((item, idx) => (
                        <tr key={idx} className="hover:bg-[#F3EDE2]/50 transition-colors">
                          <td className="py-2.5 pr-4 text-[#1A211E]">
                            <div className="font-semibold text-[#143628]">
                              {lang === 'hi' ? item.itemHi : item.itemEn}
                            </div>
                            <span className="text-[11px] text-[#4A5550]">
                              {lang === 'hi' ? item.itemEn : item.itemHi}
                            </span>
                          </td>
                          <td className="py-2.5 text-right font-mono-code font-bold text-[#143628] whitespace-nowrap">
                            {item.qty}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 p-3 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] text-xs text-[#4A5550] leading-relaxed">
                  {lang === 'hi'
                    ? 'नोट: सभी गणवेश विद्यार्थियों की नाप के अनुसार प्रशिक्षित दर्जी द्वारा सिलवाए जाते हैं। वर्ष के मध्य में यदि किसी विद्यार्थी का आकार बढ़ता है तो निःशुल्क नवीनीकरण की सुविधा उपलब्ध है।'
                    : 'Note: All uniforms are tailored to each student’s exact measurements by empanelled vendors. Mid-session alterations and replacements are provided free of charge.'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 4-HOUSE SYSTEM */}
        {activeTab === 'houses' && (
          <div className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl p-6 sm:p-8">
            <div className="mb-6 pb-5 border-b border-[#DCD3C2] flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#143628]">
                  {lang === 'hi'
                    ? 'अंतर-सदन चैंपियनशिप अंक तालिका (सत्र २०२६-२७)'
                    : 'Inter-House Cock House Championship Standings (2026–27)'}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5550] mt-1">
                  Named after legendary tribal icons of India to instill pride, leadership, and healthy competition
                </p>
              </div>
              <span className="font-mono-code text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#DCD3C2] text-[#143628]">
                Updated: Post-Term I Cultural & Sports Meet
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {HOUSES_DATA.map((house) => {
                const totalScore =
                  house.academics + house.sports + house.cultural + house.discipline;
                return (
                  <div
                    key={house.name}
                    className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span
                            className={`inline-block text-xs font-mono-code font-bold px-2.5 py-1 rounded-sm border ${house.badgeBg}`}
                          >
                            {house.nameHi}
                          </span>
                          <h4 className="font-serif-editorial text-xl font-bold text-[#143628] mt-2">
                            {house.name}
                          </h4>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] font-mono-code uppercase text-[#4A5550] block">
                            TOTAL POINTS
                          </span>
                          <span className="font-mono-code text-2xl font-extrabold text-[#143628]">
                            {totalScore}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-[#4A5550] mt-2">{house.patronDesc}</p>

                      {/* 4 Pillars Breakdown */}
                      <div className="grid grid-cols-4 gap-2 mt-5 pt-4 border-t border-[#DCD3C2] text-center">
                        <div className="bg-[#F3EDE2] p-2 rounded-lg">
                          <span className="block text-[10px] font-mono-code text-[#4A5550]">ACADEMICS</span>
                          <span className="font-mono-code text-sm font-bold text-[#143628]">
                            {house.academics}
                          </span>
                        </div>
                        <div className="bg-[#F3EDE2] p-2 rounded-lg">
                          <span className="block text-[10px] font-mono-code text-[#4A5550]">SPORTS</span>
                          <span className="font-mono-code text-sm font-bold text-[#C85A32]">
                            {house.sports}
                          </span>
                        </div>
                        <div className="bg-[#F3EDE2] p-2 rounded-lg">
                          <span className="block text-[10px] font-mono-code text-[#4A5550]">CULTURAL</span>
                          <span className="font-mono-code text-sm font-bold text-[#9A6B10]">
                            {house.cultural}
                          </span>
                        </div>
                        <div className="bg-[#F3EDE2] p-2 rounded-lg">
                          <span className="block text-[10px] font-mono-code text-[#4A5550]">DISCIPLINE</span>
                          <span className="font-mono-code text-sm font-bold text-[#1B6B45]">
                            {house.discipline}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#DCD3C2]/60 flex items-center justify-between text-xs text-[#4A5550]">
                      <span>House Master: <strong className="text-[#1A211E]">{house.houseMaster}</strong></span>
                      <span className="font-mono-code text-[11px]">117 Scholars</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: HOSTELS & FACILITIES */}
        {activeTab === 'facilities' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                tag: 'SEPARATE GATED WINGS',
                titleEn: 'BRAHMAPUTRA,GODAVARI,GANGA,TAPI Boys & BRAHMAPUTRA,GODAVARI,GANGA,TAPI Girls Hostels',
                titleHi: 'ब्रह्मपुत्र,गोदावरी,गंगा,तापी,बालक एवं ब्रह्मपुत्र,गोदावरी,गंगा,तापी बालिका छात्रावास',
                desc: 'Spacious 4-bedded ventilated dormitories for 240 Boys and 240 Girls with individual study tables, lockers, solar water heaters, CCTV perimeter security, and 24x7 resident wardens.',
                metric: '480 Sanctioned Beds',
              },
              {
                icon: Compass,
                tag: 'EKLAVYA LEGACY SPORT',
                titleEn: '100m RUNNING Range & 400m Athletic Track',
                titleHi: '100 मीटर दौड़ परिसर एवं ४०० मीटर एथलेटिक ट्रैक',
                desc: 'Dedicated Indian Round & Kho-Kho, Kabaddi, and Volleyball courts producing National EMRS GIET medalists from Betul district.',
                metric: 'NIS Certified Coaching',
              },
              {
                icon: BookOpen,
                tag: 'STEM & DIGITAL PEDAGOGY',
                titleEn: 'ICT LAB & 10 Smart Classrooms',
                titleHi: 'आई.सी.टी. लैब एवं 10 स्मार्ट क्लासरूम',
                desc: 'Equipped with interactive flat panels,Physics/Chemistry/Biology labs, and a 1,840-volume Pandit Raghunath Shah Central Library.',
                metric: '50 Mbps FTTH Campus',
              },
              {
                icon: HeartPulse,
                tag: 'HEALTH & SICKLE CELL CARE',
                titleEn: '24x7 Medical Infirmary & Wellness Center',
                titleHi: '२४x७ चिकित्सा कक्ष एवं सिकल सेल परामर्श केंद्र',
                desc: 'Full-time resident Staff Nurse, periodic health checkups with CHC Shahpur, hemoglobin & sickle-cell tracking cards, and adolescent mental wellness counselling.',
                metric: 'Resident Staff Nurse',
              },
              {
                icon: Sun,
                tag: 'GREEN SATPURA INITIATIVE',
                titleEn: 'RO Plant & Kitchen Garden',
                titleHi: 'आरओ जल एवं जैविक पोषण वाटिका',
                desc: '45 kWp  power backup, 100 LPH UV+RO drinking water plant and a student-tended organic medicinal & vegetable garden.',
                metric: 'Zero-Outage Green Campus',
              },
              {
                icon: Trophy,
                tag: 'CULTURAL HERITAGE STUDIO',
                titleEn: 'Gond & Korku Tribal Art & Music Kala Kendra',
                titleHi: 'गोंड एवं कोरकू जनजातीय कला एवं संगीत केंद्र',
                desc: 'Dedicated studio preserving indigenous Betul Gondi & Korku folk paintings, bamboo craft, Gudumbaja & Dhandhar folk dance traditions alongside classical music.',
                metric: 'National Fest Winners',
              },
              {
                icon: Cpu,
                tag: 'COMPUTER SCIENCE & ICT LAB',
                titleEn: 'Hi-Tech Computer Science Lab & Internet Center',
                titleHi: 'उच्च-तकनीकी कम्प्यूटर विज्ञान लैब एवं डिजिटल केंद्र',
                desc: 'Air-conditioned 50-workstation laboratory with gigabit FTTH internet, Python/SQL programming environments, cyber safety learning, and supervised evening practical sessions for residential scholars.',
                metric: '35+15 Terminals • FTTH 50Mbps',
              },
            ].map((fac, i) => {
              const Icon = fac.icon;
              return (
                <div
                  key={i}
                  className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-xl p-6 flex flex-col justify-between hover:border-[#143628] transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-[#143628] text-[#D99B26] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#C85A32]">
                        {fac.tag}
                      </span>
                    </div>
                    <h4 className="font-serif-editorial text-xl font-bold text-[#143628]">
                      {lang === 'hi' ? fac.titleHi : fac.titleEn}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#4A5550] mt-2 leading-relaxed">
                      {fac.desc}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#DCD3C2] flex items-center justify-between">
                    <span className="text-xs font-mono-code font-bold text-[#143628]">
                      {fac.metric}
                    </span>
                    <span className="text-[11px] font-mono-code text-[#1B6B45] font-semibold">
                      ● Active Facility
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
