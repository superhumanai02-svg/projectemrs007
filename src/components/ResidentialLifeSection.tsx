import React, { useState } from 'react';
import {
  Clock,
  Utensils,
  Trophy,
  Building,
  Sun,
  BookOpen,
  Shield,
  HeartPulse,
  Compass,
  Sparkles,
} from 'lucide-react';
import {
  DAILY_ROUTINE,
  WEEKLY_MESS_MENU,
  HOUSES_DATA,
  Language,
} from '../data/schoolData';

interface ResidentialLifeSectionProps {
  lang: Language;
}

export const ResidentialLifeSection: React.FC<ResidentialLifeSectionProps> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<'routine' | 'mess' | 'houses' | 'facilities'>('routine');
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [routineFilter, setRoutineFilter] = useState<string>('all');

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
                ? 'ईएमआरएस शाहपुर में ४६८ से अधिक छात्र-छात्राएं पृथक बालक एवं बालिका छात्रावासों में निवासरत हैं। यहाँ प्रातः योग व तीरंदाजी से लेकर रात्रिकालीन स्वाध्याय और श्री अन्न (कोदो-कुटकी) युक्त पौष्टिक आहार की सुव्यवस्थित दिनचर्या है।'
                : 'Home to 468 residential scholars across separate Boys and Girls hostels, EMRS Shahpur blends modern CBSE STEM pedagogy with national-level archery training, Gond-Korku cultural preservation, and balanced Shree Anna millet nutrition.'}
            </p>
          </div>

          {/* Interactive Sub-Navigation Tabs */}
          <div className="flex flex-wrap gap-2 bg-[#F3EDE2] p-1.5 rounded-xl border border-[#DCD3C2]">
            {[
              { id: 'routine', icon: Clock, labelEn: 'Daily Routine', labelHi: 'दैनिक दिनचर्या' },
              { id: 'mess', icon: Utensils, labelEn: 'Mess & Diet Chart', labelHi: 'भोजन एवं श्री अन्न मेस' },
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
                    ? 'आवासीय विद्यार्थी दैनिक समय-सारणी (05:30 AM – 10:00 PM)'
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
                  { id: 'sports', label: 'Archery & Sports' },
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

        {/* TAB 2: MESS & DIET CHART */}
        {activeTab === 'mess' && (
          <div className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#DCD3C2]">
              <div>
                <span className="text-xs font-mono-code uppercase tracking-wider text-[#C85A32] font-semibold">
                  ANNAPURNA CENTRAL DINING HALL • NESTS DIETARY STANDARDS
                </span>
                <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#143628] mt-0.5">
                  {lang === 'hi'
                    ? 'साप्ताहिक पौष्टिक आहार एवं श्री अन्न (मिलेट) मेस तालिका'
                    : 'Weekly Nutritious Diet Chart & Shree Anna Millet Menu'}
                </h3>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1B6B45]/10 border border-[#1B6B45]/30 text-[#1B6B45] text-xs font-mono-code font-semibold">
                <Sparkles className="w-4 h-4" />
                <span>3,000+ kcal/day • Zero Junk Food • Local Betul Kodo-Kutki</span>
              </div>
            </div>

            {/* Day Selector Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-6">
              {WEEKLY_MESS_MENU.map((item, idx) => (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`py-2.5 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                    selectedDayIdx === idx
                      ? 'bg-[#143628] text-[#FAF7F2] border-[#143628] shadow-xs'
                      : 'bg-[#FAF7F2] text-[#1A211E] border-[#DCD3C2] hover:border-[#143628]'
                  }`}
                >
                  <p className="text-xs font-bold">{lang === 'hi' ? item.dayHi : item.day}</p>
                  <p
                    className={`text-[10px] font-mono-code mt-0.5 ${
                      selectedDayIdx === idx ? 'text-[#D99B26]' : 'text-[#4A5550]'
                    }`}
                  >
                    {lang === 'hi' ? item.day : item.dayHi}
                  </p>
                </button>
              ))}
            </div>

            {/* Selected Day Meal Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-5">
                <span className="text-[11px] font-mono-code uppercase font-bold text-[#C85A32]">
                  07:00 AM • BREAKFAST
                </span>
                <h4 className="font-serif-editorial text-lg font-bold text-[#143628] mt-1">
                  {lang === 'hi' ? 'प्रातःकालीन अल्पाहार' : 'Morning Breakfast'}
                </h4>
                <p className="text-sm text-[#1A211E] mt-2 leading-relaxed">
                  {selectedDayMenu.breakfast}
                </p>
              </div>

              <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-5">
                <span className="text-[11px] font-mono-code uppercase font-bold text-[#143628]">
                  01:45 PM • MID-DAY LUNCH
                </span>
                <h4 className="font-serif-editorial text-lg font-bold text-[#143628] mt-1">
                  {lang === 'hi' ? 'मध्याह्न भोजन' : 'Balanced Lunch'}
                </h4>
                <p className="text-sm text-[#1A211E] mt-2 leading-relaxed">
                  {selectedDayMenu.lunch}
                </p>
              </div>

              <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-5">
                <span className="text-[11px] font-mono-code uppercase font-bold text-[#9A6B10]">
                  04:30 PM • SPORTS REFRESHMENT
                </span>
                <h4 className="font-serif-editorial text-lg font-bold text-[#143628] mt-1">
                  {lang === 'hi' ? 'सायंकालीन स्वल्पाहार' : 'Pre-Sports Energy Snack'}
                </h4>
                <p className="text-sm text-[#1A211E] mt-2 leading-relaxed">
                  {selectedDayMenu.eveningSnack}
                </p>
              </div>

              <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-xl p-5">
                <span className="text-[11px] font-mono-code uppercase font-bold text-[#1B6B45]">
                  08:00 PM • DINNER
                </span>
                <h4 className="font-serif-editorial text-lg font-bold text-[#143628] mt-1">
                  {lang === 'hi' ? 'रात्रिकालीन भोजन' : 'Evening Dinner'}
                </h4>
                <p className="text-sm text-[#1A211E] mt-2 leading-relaxed">
                  {selectedDayMenu.dinner}
                </p>
              </div>
            </div>

            <div className="mt-5 p-4 rounded-xl bg-[#143628] text-[#FAF7F2] flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs sm:text-sm">
                <span className="font-mono-code text-[#D99B26] font-bold uppercase mr-2">
                  [{selectedDayMenu.day} Highlight]:
                </span>
                <span>{selectedDayMenu.specialNote}</span>
              </div>
              <span className="text-xs font-mono-code text-[#FAF7F2]/80">
                Inspected daily by Student Mess Secretary & Duty Warden
              </span>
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
                titleEn: 'Satpura Boys & Narmada Girls Hostels',
                titleHi: 'सतपुड़ा बालक एवं नर्मदा बालिका छात्रावास',
                desc: 'Spacious 4-bedded ventilated dormitories for 240 Boys and 240 Girls with individual study tables, lockers, solar water heaters, CCTV perimeter security, and 24x7 resident wardens.',
                metric: '480 Sanctioned Beds',
              },
              {
                icon: Compass,
                tag: 'EKLAVYA LEGACY SPORT',
                titleEn: '50m Archery Range & 400m Athletic Track',
                titleHi: '५० मीटर तीरंदाजी परिसर एवं ४०० मीटर एथलेटिक ट्रैक',
                desc: 'Dedicated Indian Round & Recurve archery target lanes, Kho-Kho, Kabaddi, and Volleyball courts producing National EMRS GIET medalists from Betul district.',
                metric: 'NIS Certified Coaching',
              },
              {
                icon: BookOpen,
                tag: 'STEM & DIGITAL PEDAGOGY',
                titleEn: 'Atal Tinkering Lab & 16 Smart Classrooms',
                titleHi: 'अटल टिंकरिंग लैब एवं १६ स्मार्ट क्लासरूम',
                desc: 'Equipped with interactive flat panels, 3D printers, Arduino robotics kits, Physics/Chemistry/Biology labs, and a 1,840-volume Pandit Raghunath Shah Central Library.',
                metric: '200 Mbps FTTH Campus',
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
                titleEn: 'Solar Rooftop, RO Plant & Kitchen Garden',
                titleHi: 'सौर ऊर्जा संयंत्र, आरओ जल एवं जैविक पोषण वाटिका',
                desc: '45 kWp solar power backup, 1000 LPH UV+RO drinking water plant, rainwater harvesting recharge pits, and a student-tended organic medicinal & vegetable garden.',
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
