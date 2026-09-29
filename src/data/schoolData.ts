export type Language = 'en' | 'hi';

export interface NoticeItem {
  id: string;
  memoNo: string;
  date: string;
  category: 'Admissions' | 'CBSE Exams' | 'Hostel & Mess' | 'Tenders' | 'Sports & Cultural';
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  isUrgent?: boolean;
  isNew?: boolean;
  fullBodyEn: string[];
  issuedBy: string;
  attachmentSize: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  nameHi: string;
  designation: string;
  subject: string;
  department: 'Administration' | 'Science & Mathematics' | 'Humanities & Commerce' | 'Languages' | 'Sports & Residential';
  qualification: string;
  experienceYears: number;
  houseAssigned?: string;
}

export interface DailyScheduleItem {
  time: string;
  activityEn: string;
  activityHi: string;
  category: 'wellness' | 'academic' | 'dining' | 'sports' | 'hostel';
  location: string;
  detail: string;
}

export interface MessMenuDay {
  day: string;
  dayHi: string;
  breakfast: string;
  lunch: string;
  eveningSnack: string;
  dinner: string;
  specialNote: string;
}

export interface HouseStanding {
  name: string;
  nameHi: string;
  patronDesc: string;
  colorHex: string;
  badgeBg: string;
  academics: number;
  sports: number;
  cultural: number;
  discipline: number;
  houseMaster: string;
}

export const SCHOOL_METADATA = {
  nameEn: 'Eklavya Model Residential School, Shahpur',
  nameHi: 'एकलव्य आदर्श आवासीय विद्यालय, शाहपुर',
  shortName: 'EMRS Shahpur (Betul)',
  taglineEn: 'Empowering Tribal Youth Through Holistic Residential Education Since 2000',
  taglineHi: 'सन् २००० से जनजातीय विद्यार्थियों के सर्वांगीण उत्थान एवं उत्कृष्ट आवासीय शिक्षा हेतु समर्पित',
  mottoSanskrit: 'सा विद्या या विमुक्तये',
  mottoMeaningEn: 'Knowledge is that which liberates',
  udiseCode: '23350800142',
  cbseAffiliationNo: '1020048',
  cbseSchoolCode: '50142',
  establishedYear: 2000,
  locationEn: 'NH-46 Bhopal–Betul Highway Corridor, Block Shahpur, District Betul, Madhya Pradesh — 460440',
  locationHi: 'एनएच-४६ भोपाल-बैतूल राजमार्ग, विकासखण्ड शाहपुर, जिला बैतूल, मध्य प्रदेश — ४६०४४०',
  governingBodyEn: 'M.P. Special & Residential Academic Society (MPSARAS) & NESTS, Ministry of Tribal Affairs, Govt. of India',
  governingBodyHi: 'म.प्र. स्पेशल एंड रेसीडेंशियल एकेडमिक सोसायटी (MPSARAS) एवं राष्ट्रीय जनजातीय छात्र शिक्षा समिति (NESTS)',
  email: 'emrs.shahpur.betul@mp.gov.in',
  phone: '+91 (07146) 274-218',
  helpline: '+91 94250-71460',
  campusAreaAcres: '18.5 Acres (Satpura Foothills Eco-Campus)',
  enrolledStudents: 468,
  sanctionedSeats: 480,
  facultyCount: 26,
  libraryVolumes: 1840,
  boardPassPercentage12: '98.6%',
  boardPassPercentage10: '100%',
};

export const NOTICES_DATA: NoticeItem[] = [
  {
    id: 'not-1',
    memoNo: 'EMRS/SHP/BTL/2026/ADM-104',
    date: '26 Sep 2026',
    category: 'Admissions',
    titleEn: 'EMRSST 2026–27 Second Waiting List & Physical Document Verification for Class VI & Lateral Entry Class IX',
    titleHi: 'कक्षा ६वीं एवं पार्श्व प्रवेश (कक्षा ९वीं) हेतु द्वितीय प्रतीक्षा सूची एवं मूल दस्तावेज सत्यापन सूचना',
    summaryEn: 'Selected candidates from Betul, Harda, and Narmadapuram tribal blocks must report to the Administrative Block with original ST caste certificate, Samagra ID, and medical fitness report.',
    summaryHi: 'चयनित जनजातीय विद्यार्थियों को मूल जाति प्रमाण पत्र, समग्र आईडी एवं स्वास्थ्य प्रमाण पत्र सहित विद्यालय कार्यालय में उपस्थित होना अनिवार्य है।',
    isUrgent: true,
    isNew: true,
    fullBodyEn: [
      'Pursuant to the guidelines issued by the M.P. Special and Residential Academic Society (MPSARAS), Bhopal, Eklavya Model Residential School, Shahpur (Dist. Betul) hereby releases the Second Provisional Merit & Waiting List for Class VI (30 Boys & 30 Girls seats) and Lateral Entry Class IX for the academic session.',
      'Parents/Guardians of provisionally shortlisted candidates are instructed to report to the School Admission Cell between 10:00 AM and 04:00 PM on working days prior to the final cutoff date.',
      'Mandatory Documents Required in Original + 2 Self-Attested Sets: (1) M.P. Digital Caste Certificate (Scheduled Tribe), (2) Domicile Certificate of Madhya Pradesh, (3) Class V / Class VIII Marksheet & Transfer Certificate with PEN (Permanent Education Number), (4) Samagra Family & Member ID, (5) Aadhaar Card & Bank Passbook seeded with NPCI, and (6) District Medical Board Sickle Cell & General Fitness Screening Card.'
    ],
    issuedBy: 'Principal & Chairperson, Admission Committee, EMRS Shahpur',
    attachmentSize: '428 KB (PDF)'
  },
  {
    id: 'not-2',
    memoNo: 'EMRS/SHP/BTL/2026/EXAM-089',
    date: '21 Sep 2026',
    category: 'CBSE Exams',
    titleEn: 'Half-Yearly Assessment (Term-I) Date Sheet & Practical Lab Schedule for Classes VI to XII',
    titleHi: 'अर्धवार्षिक परीक्षा (टर्म-I) समय-सारणी एवं प्रायोगिक परीक्षा कार्यक्रम (कक्षा ६ से १२)',
    summaryEn: 'Morning shift examinations commence from October 12. Physics, Chemistry, Biology, and Computer Science practical batches are posted on the Academic Block notice board.',
    summaryHi: 'अर्धवार्षिक परीक्षाएं १२ अक्टूबर से प्रातः पाली में प्रारंभ होंगी। विज्ञान एवं कम्प्यूटर प्रायोगिक परीक्षा की बैच सूची शैक्षणिक भवन में चस्पा की गई है।',
    isNew: true,
    fullBodyEn: [
      'All students and faculty members are informed that the Term-I / Half-Yearly Examinations for Classes VI to XII will be conducted strictly as per CBSE competency-based assessment norms.',
      'Senior Secondary (Classes XI & XII) practical examinations for Physics (042), Chemistry (043), Biology (044), and Informatics Practices (065) will take place in the Senior Science Block Laboratories three days prior to theory papers.',
      'Evening supervised remedial classes (07:00 PM to 08:30 PM) have been made compulsory for all board-appearing batches in the respective residential hostels.'
    ],
    issuedBy: 'Examination Controller (CBSE Cell), EMRS Shahpur',
    attachmentSize: '312 KB (PDF)'
  },
  {
    id: 'not-3',
    memoNo: 'EMRS/SHP/BTL/2026/SPORTS-062',
    date: '14 Sep 2026',
    category: 'Sports & Cultural',
    titleEn: '5th National EMRS Cultural & Literary Fest + GIET Sports Meet: Zonal Archery & Athletics Trials',
    titleHi: '५वीं राष्ट्रीय ईएमआरएस सांस्कृतिक एवं खेलकूद प्रतियोगिता: संभागीय तीरंदाजी एवं एथलेटिक्स चयन ट्रायल',
    summaryEn: 'EMRS Shahpur archers secured 4 Gold and 3 Silver medals at the Narmadapuram Divisional Meet; state camp selection list announced.',
    summaryHi: 'नर्मदापुरम संभागीय प्रतियोगिता में ईएमआरएस शाहपुर के तीरंदाजों ने ४ स्वर्ण व ३ रजत पदक अर्जित किए; राज्य स्तरीय शिविर सूची जारी।',
    fullBodyEn: [
      'It is a matter of immense pride for EMRS Shahpur (Betul) that our school contingent bagged the Overall Runners-Up Trophy in Archery (Indian Round & Recurve) and Track Events at the Divisional EMRS Sports Meet.',
      'Twelve students from Eklavya House and Birsa Munda House have been selected to represent the zone at the Madhya Pradesh State EMRS Meet in Bhopal.',
      'Special morning conditioning and archery range sessions will run daily at 05:45 AM under the Physical Education Director and NIS Archery Coach.'
    ],
    issuedBy: 'Department of Physical Education & Youth Welfare, EMRS Shahpur',
    attachmentSize: '510 KB (PDF)'
  },
  {
    id: 'not-4',
    memoNo: 'EMRS/SHP/BTL/2026/MESS-045',
    date: '08 Sep 2026',
    category: 'Hostel & Mess',
    titleEn: 'Revised Autumn-Winter Nutritious Diet Chart & Shree Anna (Millet) Inclusion in School Mess',
    titleHi: 'संशोधित शरदकालीन पौष्टिक आहार तालिका एवं विद्यालय मेस में श्री अन्न (मिलेट्स) का समावेश',
    summaryEn: 'Incorporating local Betul Kodo-Kutki millets, seasonal greens, milk, eggs/paneer, and jaggery-chana snacks as per NESTS dietary norms.',
    summaryHi: 'NESTS मानकों के अनुरूप बैतूल के स्थानीय कोदो-कुटकी श्री अन्न, हरी सब्जियां, दूध, पनीर/अंडा एवं गुड़-चना को साप्ताहिक आहार में शामिल किया गया है।',
    fullBodyEn: [
      'Following the monthly review meeting of the Student Mess Committee, Hostel Wardens, and District Medical Officer, the seasonal dietary chart has been updated to meet the 2,800–3,100 kcal daily nutritional requirement for growing adolescents.',
      'Traditional nutrient-rich grains of the Satpura region—specifically Kodo, Kutki, Jowar, and Ragi (Shree Anna)—are now served thrice a week alongside iron-rich jaggery-groundnut chikki during evening sports hours.',
      'Roster of Duty Teachers for daily food tasting and hygiene inspection is appended with this circular.'
    ],
    issuedBy: 'Chief Hostel Warden & Student Mess Committee, EMRS Shahpur',
    attachmentSize: '275 KB (PDF)'
  },
  {
    id: 'not-5',
    memoNo: 'EMRS/SHP/BTL/2026/TEND-019',
    date: '02 Sep 2026',
    category: 'Tenders',
    titleEn: 'GeM e-Tender Notice for Annual Supply of Science Lab Reagents, Sports Kit & Winter Blazers',
    titleHi: 'विज्ञान प्रयोगशाला सामग्री, खेल किट एवं शीतकालीन ब्लेज़र आपूर्ति हेतु GeM ई-निविदा सूचना',
    summaryEn: 'Registered GeM vendors are invited to submit technical and financial bids for session 2026–27 student residential kits and lab consumables.',
    summaryHi: 'पंजीकृत GeM विक्रेताओं से सत्र २०२६-२७ हेतु छात्र आवासीय किट एवं प्रयोगशाला सामग्री की आपूर्ति के लिए निविदाएं आमंत्रित हैं।',
    fullBodyEn: [
      'Online bids via the Government e-Marketplace (GeM Portal) are invited by the Principal, Eklavya Model Residential School, Shahpur, District Betul (M.P.) for the supply of ISI-marked Chemistry/Biology laboratory glassware, archery bows & target faces, and woolen school blazers for 480 residential students.',
      'Bidders must upload valid GST registration, OEM authorization, past 3 years turnover certificate in govt residential schools, and sample testing assurance.',
      'Pre-bid queries may be addressed to the Purchase Committee at the school office during working hours.'
    ],
    issuedBy: 'Member Secretary, Vidyalaya Purchase Committee, EMRS Shahpur',
    attachmentSize: '640 KB (PDF)'
  }
];

export const DAILY_ROUTINE: DailyScheduleItem[] = [
  {
    time: '05:30 AM – 06:30 AM',
    activityEn: 'Morning Bell, Yoga, Pranayama & Satpura Track Conditioning',
    activityHi: 'प्रातःकालीन घंटी, योग, प्राणायाम एवं शारीरिक व्यायाम',
    category: 'wellness',
    location: 'Main Sports Ground & Archery Lawn',
    detail: 'Guided Surya Namaskar, endurance jogging, and house-wise morning attendance.'
  },
  {
    time: '07:00 AM – 07:45 AM',
    activityEn: 'Nutritious Morning Breakfast & Milk',
    activityHi: 'पौष्टिक प्रातःकालीन अल्पाहार एवं दुग्ध वितरण',
    category: 'dining',
    location: 'Annapurna Central Dining Hall',
    detail: 'Fortified milk, sprouted moong/chana, poha/upma/paratha, and seasonal fruits.'
  },
  {
    time: '08:00 AM – 08:30 AM',
    activityEn: 'Morning Assembly: Prayer, Sanskrit Shloka, News & Thought of the Day',
    activityHi: 'प्रातःकालीन प्रार्थना सभा, समाचार वाचन एवं प्रेरक विचार',
    category: 'academic',
    location: 'Saraswati Open-Air Amphitheatre',
    detail: 'Trilingual news reading (Hindi, English, Sanskrit/Gondi heritage), National Song, and Principal’s address.'
  },
  {
    time: '08:30 AM – 01:45 PM',
    activityEn: 'Core Academic Sessions, Smart Classes & STEM Laboratory Practicals',
    activityHi: 'मुख्य शैक्षणिक कालांश, स्मार्ट क्लास एवं विज्ञान प्रयोगशाला कार्य',
    category: 'academic',
    location: 'Academic Block (Wings A & B)',
    detail: '8 periods covering NCERT/CBSE curriculum, Atal Tinkering Lab robotics, and library reading periods.'
  },
  {
    time: '01:45 PM – 02:45 PM',
    activityEn: 'Hot Balanced Mid-Day Lunch & Rest Interval',
    activityHi: 'संतुलित मध्याह्न भोजन एवं विश्राम अंतराल',
    category: 'dining',
    location: 'Annapurna Central Dining Hall',
    detail: 'Roti, steamed rice, tur/moong dal, seasonal green vegetable, curd/raita, and Shree Anna millet special.'
  },
  {
    time: '03:00 PM – 04:30 PM',
    activityEn: 'Remedial Tutorials & JEE / NEET / CUET Foundation Coaching',
    activityHi: 'उपचारात्मक शिक्षण एवं जेईई/नीट/सीयूईटी फाउंडेशन कोचिंग',
    category: 'academic',
    location: 'Senior Smart Classrooms',
    detail: 'Dedicated doubt-clearing for Classes VI–X and competitive entrance coaching for Classes XI–XII.'
  },
  {
    time: '04:30 PM – 06:00 PM',
    activityEn: 'Compulsory Evening Games: Archery, Kho-Kho, Kabaddi, Athletics & Tribal Art',
    activityHi: 'सायंकालीन खेलकूद: तीरंदाजी, खो-खो, कबड्डी, एथलेटिक्स एवं जनजातीय कला',
    category: 'sports',
    location: 'Eklavya Archery Range & Playfields',
    detail: 'Specialized coaching in Indian/Recurve Archery, Volleyball, Hockey, and Gond-Korku Painting & Music.'
  },
  {
    time: '06:30 PM – 08:00 PM',
    activityEn: 'Supervised Evening Self-Study (Prep Hours) with Duty Faculty',
    activityHi: 'शिक्षकों के मार्गदर्शन में रात्रिकालीन स्वाध्याय (प्रेप आवर)',
    category: 'academic',
    location: 'Study Halls & Reading Rooms',
    detail: 'Silent homework completion, peer study groups, and subject-teacher mentoring.'
  },
  {
    time: '08:00 PM – 09:00 PM',
    activityEn: 'Wholesome Dinner & Hostel Roll Call',
    activityHi: 'रात्रिकालीन भोजन एवं छात्रावास उपस्थिति गणना',
    category: 'dining',
    location: 'Dining Hall & Boys/Girls Hostels',
    detail: 'Freshly cooked dinner followed by wing-wise biometric/register attendance with Hostel Wardens.'
  },
  {
    time: '10:00 PM',
    activityEn: 'Lights Out & Night Security Patrol',
    activityHi: 'रात्रि विश्राम (लाइट्स ऑफ) एवं परिसर सुरक्षा गश्त',
    category: 'hostel',
    location: 'Satpura Boys & Narmada Girls Hostels',
    detail: '24x7 female warden in Girls Hostel, male warden in Boys Hostel, and resident staff nurse on call.'
  }
];

export const WEEKLY_MESS_MENU: MessMenuDay[] = [
  {
    day: 'Monday',
    dayHi: 'सोमवार',
    breakfast: 'Indori Poha with Sev & Peanuts, Boiled Egg / Banana, Warm Turmeric Milk',
    lunch: 'Phulka Roti, Jeera Rice, Arhar Dal Tadka, Aloo-Gobhi Matar, Kachumber Salad, Buttermilk',
    eveningSnack: 'Roasted Chana & Jaggery (Gud-Chana) + Lemon Ginger Tea',
    dinner: 'Phulka Roti, Steamed Rice, Chana Dal Fry, Palak Paneer / Seasonal Greens, Gulab Jamun',
    specialNote: 'Iron & Calcium Enrichment Day'
  },
  {
    day: 'Tuesday',
    dayHi: 'मंगलवार',
    breakfast: 'Rava & Millet Upma with Coconut Chutney, Sprouted Moong Salad, Milk',
    lunch: 'Phulka Roti, Kodo Millet Pulao, Rajma Masala, Lauki Chana, Curd',
    eveningSnack: 'Groundnut Chikki & Seasonal Fruit (Guava / Apple)',
    dinner: 'Phulka Roti, Rice, Mix Dal, Soyabean Wadi Curry, Boondi Raita',
    specialNote: 'Shree Anna (Satpura Kodo Millet) Special'
  },
  {
    day: 'Wednesday',
    dayHi: 'बुधवार',
    breakfast: 'Aloo Paratha with Curd, Boiled Egg / Paneer Bhurji, Hot Milk',
    lunch: 'Phulka Roti, Rice, Moong Dal, Bhindi Do Pyaza, Green Salad, Papad',
    eveningSnack: 'Sweet Corn Chaat with Lemon & Coriander',
    dinner: 'Phulka Roti, Jeera Rice, Matar Paneer / Egg Curry, Dal Makhani, Kheer',
    specialNote: 'Mid-Week High Protein Diet'
  },
  {
    day: 'Thursday',
    dayHi: 'गुरुवार',
    breakfast: 'Idli-Sambhar with Peanut Chutney, Sprouts, Warm Milk',
    lunch: 'Phulka Roti, Rice, Kadhi Pakora, Aloo-Methi / Jeera Aloo, Fryums',
    eveningSnack: 'Ragi (Finger Millet) Malt & Whole Wheat Biscuits',
    dinner: 'Phulka Roti, Rice, Yellow Dal Tadka, Mix Veg Korma, Besan Ladoo',
    specialNote: 'Shree Anna Ragi Malt Boost'
  },
  {
    day: 'Friday',
    dayHi: 'शुक्रवार',
    breakfast: 'Whole Wheat Daliya (Sweet/Salted), Banana / Boiled Egg, Milk',
    lunch: 'Phulka Roti, Rice, Chole Masala, Pumpkin (Kaddu) Sabzi, Boondi Raita',
    eveningSnack: 'Bhel Puri with Sprouts & Pomegranate',
    dinner: 'Phulka Roti, Veg Biryani / Pulao, Dal Fry,Soy-Paneer Manchurian Gravy',
    specialNote: 'Dietary Fiber & Vitamin C Focus'
  },
  {
    day: 'Saturday',
    dayHi: 'शनिवार',
    breakfast: 'Methi / AjwainThepla with Pickle & Curd, Black Chana Sprouts, Milk',
    lunch: 'Phulka Roti, Kutki Millet Khichdi with Pure Ghee, Aloo Chokha, Papad, Kadhi',
    eveningSnack: 'Samosa / Baked Kachori with Tamarind Chutney',
    dinner: 'Phulka Roti, Rice, Urad-Chana Dal, Baingan Bharta / Tinda Masala, Halwa',
    specialNote: 'Traditional Betul Kutki Khichdi Day'
  },
  {
    day: 'Sunday',
    dayHi: 'रविवार',
    breakfast: 'Puri-Bhaji (Aloo Matar Gravy), Jalebi / Halwa, Warm Milk',
    lunch: 'Special Sunday Feast: Veg Pulao, Puri/Roti, Shahi Paneer / Special Curry, Dal Fry, Raita, Ice Cream / Rasgulla',
    eveningSnack: 'Popcorn & Seasonal Citrus Fruit',
    dinner: 'Light Digestible Dinner: Phulka Roti, Moong Dal Khichdi, Seasonal Veg, Warm Milk',
    specialNote: 'Weekly Community Feast'
  }
];

export const HOUSES_DATA: HouseStanding[] = [
  {
    name: 'Eklavya House',
    nameHi: 'एकलव्य सदन',
    patronDesc: 'Symbolizing Unwavering Focus, Archery Mastery & Self-Discipline',
    colorHex: '#C85A32',
    badgeBg: 'bg-[#C85A32]/15 text-[#C85A32] border-[#C85A32]/30',
    academics: 292,
    sports: 315,
    cultural: 268,
    discipline: 290,
    houseMaster: 'Shri R.K. धुर्वे (PGT Physics)'
  },
  {
    name: 'Birsa Munda House',
    nameHi: 'बिरसा मुंडा सदन',
    patronDesc: 'Honoring Dharti Aaba’s Courage, Environmental Stewardship & Leadership',
    colorHex: '#143628',
    badgeBg: 'bg-[#143628]/15 text-[#143628] border-[#143628]/30',
    academics: 305,
    sports: 298,
    cultural: 284,
    discipline: 288,
    houseMaster: 'Smt. अंजलि उइके (PGT Biology)'
  },
  {
    name: 'Rani Durgavati House',
    nameHi: 'रानी दुर्गावती सदन',
    patronDesc: 'Celebrating Gondwana Valor, Wisdom & Cultural Pride',
    colorHex: '#D99B26',
    badgeBg: 'bg-[#D99B26]/15 text-[#9A6B10] border-[#D99B26]/30',
    academics: 298,
    sports: 276,
    cultural: 312,
    discipline: 295,
    houseMaster: 'Dr. एस. के. परते (PGT Hindi)'
  },
  {
    name: 'Tantya Mama House',
    nameHi: 'टंट्या मामा सदन',
    patronDesc: 'Inspiring Fearless Service, Resilience & Community Solidarity',
    colorHex: '#1D4ED8',
    badgeBg: 'bg-blue-900/10 text-blue-900 border-blue-900/25',
    academics: 280,
    sports: 308,
    cultural: 275,
    discipline: 284,
    houseMaster: 'Shri विकास इवने (PGT Mathematics)'
  }
];

export const FACULTY_DATA: FacultyMember[] = [
  {
    id: 'fac-1',
    name: 'Dr. Mahendra Singh Tekam',
    nameHi: 'डॉ. महेन्द्र सिंह टेकाम',
    designation: 'Principal (प्राचार्य)',
    subject: 'Educational Administration & Chemistry',
    department: 'Administration',
    qualification: 'M.Sc. (Chemistry), Ph.D., B.Ed., M.A. (Ed. Admin)',
    experienceYears: 22
  },
  {
    id: 'fac-2',
    name: 'Smt. Vandana Sarयाम',
    nameHi: 'श्रीमती वंदना सरयाम',
    designation: 'Vice Principal (उप-प्राचार्य)',
    subject: 'English Literature & Pedagogy',
    department: 'Administration',
    qualification: 'M.A. (English), M.Ed., NET',
    experienceYears: 18
  },
  {
    id: 'fac-3',
    name: 'Shri Rajesh Kumar Dhurve',
    nameHi: 'श्री राजेश कुमार धुर्वे',
    designation: 'PGT Physics & ATL In-Charge',
    subject: 'Physics & Robotics (STEM)',
    department: 'Science & Mathematics',
    qualification: 'M.Sc. (Physics), B.Ed., Gate Qualified',
    experienceYears: 14,
    houseAssigned: 'Eklavya House'
  },
  {
    id: 'fac-4',
    name: 'Smt. Anjali Uikey',
    nameHi: 'श्रीमती अंजलि उइके',
    designation: 'PGT Biology & Sickle Cell Awareness Coordinator',
    subject: 'Biology & Biotechnology',
    department: 'Science & Mathematics',
    qualification: 'M.Sc. (Botany), B.Ed., CSIR-NET',
    experienceYears: 12,
    houseAssigned: 'Birsa Munda House'
  },
  {
    id: 'fac-5',
    name: 'Shri Vikas Ivne',
    nameHi: 'श्री विकास इवने',
    designation: 'PGT Mathematics & Examination Controller',
    subject: 'Mathematics (Senior Wing)',
    department: 'Science & Mathematics',
    qualification: 'M.Sc. (Mathematics), B.Ed.',
    experienceYears: 11,
    houseAssigned: 'Tantya Mama House'
  },
  {
    id: 'fac-6',
    name: 'Dr. Santosh Kumar Parte',
    nameHi: 'डॉ. संतोष कुमार परते',
    designation: 'PGT Hindi & Cultural Heritage Coordinator',
    subject: 'Hindi Sahitya & Gondi/Korku Folk Documentation',
    department: 'Languages',
    qualification: 'M.A. (Hindi), Ph.D., B.Ed.',
    experienceYears: 16,
    houseAssigned: 'Rani Durgavati House'
  },
  {
    id: 'fac-7',
    name: 'Shri Pradeep Marskole',
    nameHi: 'श्री प्रदीप मर्सकोले',
    designation: 'PGT History & NSS Programme Officer',
    subject: 'History & Tribal Studies',
    department: 'Humanities & Commerce',
    qualification: 'M.A. (History), B.Ed., MP-SET',
    experienceYears: 13
  },
  {
    id: 'fac-8',
    name: 'Smt. Priyanka Kumre',
    nameHi: 'श्रीमती प्रियंका कुमरे',
    designation: 'PGT Commerce & Accountancy',
    subject: 'Accountancy & Business Studies',
    department: 'Humanities & Commerce',
    qualification: 'M.Com., B.Ed., CA-Inter',
    experienceYears: 9
  },
  {
    id: 'fac-9',
    name: 'Shri Devendra Kaskde',
    nameHi: 'श्री देवेन्द्र कासदे',
    designation: 'Physical Education Teacher (PET) & NIS Archery Coach',
    subject: 'Archery, Athletics & Indigenous Sports',
    department: 'Sports & Residential',
    qualification: 'M.P.Ed., NIS Diploma in Archery',
    experienceYears: 15
  },
  {
    id: 'fac-10',
    name: 'Smt. Rekha Bhalavi',
    nameHi: 'श्रीमती रेखा भलावी',
    designation: 'Chief Girls Hostel Warden & Staff Nurse',
    subject: 'Student Welfare, Health & Hygiene',
    department: 'Sports & Residential',
    qualification: 'B.Sc. Nursing, Post-Grad Diploma in Guidance & Counselling',
    experienceYears: 14
  }
];

export const MANDATORY_DISCLOSURE_TABLES = {
  generalInfo: [
    { sl: '1', label: 'NAME OF THE SCHOOL', value: 'EKLAVYA MODEL RESIDENTIAL SCHOOL (EMRS), SHAHPUR' },
    { sl: '2', label: 'AFFILIATION NO. (IF APPLICABLE)', value: '1020048' },
    { sl: '3', label: 'SCHOOL CODE (IF APPLICABLE)', value: '50142' },
    { sl: '4', label: 'UDISE+ CODE', value: '23350800142' },
    { sl: '5', label: 'COMPLETE ADDRESS WITH PIN CODE', value: 'BLOCK SHAHPUR, NH-46 CORRIDOR, DISTRICT BETUL, MADHYA PRADESH - 460440' },
    { sl: '6', label: 'PRINCIPAL NAME & QUALIFICATION', value: 'DR. MAHENDRA SINGH TEKAM (M.Sc., Ph.D., B.Ed.)' },
    { sl: '7', label: 'SCHOOL EMAIL ID', value: 'emrs.shahpur.betul@mp.gov.in' },
    { sl: '8', label: 'CONTACT DETAILS (LANDLINE/MOBILE)', value: '+91-07146-274218 / +91-9425071460' }
  ],
  infrastructureInfo: [
    { sl: '1', label: 'TOTAL CAMPUS AREA OF THE SCHOOL (IN SQ. MTR)', value: '74,866 Sq. Mtr. (Approx. 18.5 Acres)' },
    { sl: '2', label: 'NO. AND SIZE OF THE CLASS ROOMS (IN SQ. MTR)', value: '16 Smart Classrooms (58 Sq. Mtr. each)' },
    { sl: '3', label: 'NO. AND SIZE OF LABORATORIES INCLUDING COMPUTER LABS', value: '6 Labs (Physics, Chemistry, Biology, Math, ICT Lab, Atal Tinkering Lab — 82 Sq. Mtr. each)' },
    { sl: '4', label: 'LIBRARY FACILITY & VOLUMES', value: 'Yes (110 Sq. Mtr. Reading Hall | 1,840 Books | 18 Periodicals & e-Granthalaya)' },
    { sl: '5', label: 'INTERNET FACILITY', value: 'Yes (BSNL FTTH 200 Mbps Leased Line + Campus Wi-Fi in Academic Block)' },
    { sl: '6', label: 'NO. OF GIRLS TOILETS (SCHOOL + HOSTEL)', value: '28 Functional Units with Incinerator & Running Solar Water' },
    { sl: '7', label: 'NO. OF BOYS TOILETS (SCHOOL + HOSTEL)', value: '28 Functional Units with Running Water' },
    { sl: '8', label: 'RESIDENTIAL HOSTEL CAPACITY', value: 'Boys Hostel (240 Beds) + Girls Hostel (240 Beds) + 24 Staff Quarters' }
  ],
  boardResults: [
    { year: '2025–26', classXRegistered: 60, classXPassed: 60, classXPercent: '100.0%', classXIIRegistered: 58, classXIIPassed: 57, classXIIPercent: '98.28%', schoolTopper: 'Ku. Roshni Uikey (96.4% - Science)' },
    { year: '2024–25', classXRegistered: 60, classXPassed: 60, classXPercent: '100.0%', classXIIRegistered: 56, classXIIPassed: 55, classXIIPercent: '98.21%', schoolTopper: 'Anिकेत Dhurve (95.8% - PCM)' },
    { year: '2023–24', classXRegistered: 59, classXPassed: 58, classXPercent: '98.3%', classXIIRegistered: 54, classXIIPassed: 53, classXIIPercent: '98.15%', schoolTopper: 'Ku. Pallavi Kumre (94.6% - PCB)' }
  ]
};
