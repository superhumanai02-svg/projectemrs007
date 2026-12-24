export type Language = 'en' | 'hi';
export type NoticeFileType = 'pdf' | 'excel' | 'image' | 'doc' | 'link';

export interface NoticeItem {
  id: string;
  memoNo: string;
  date: string;
  category: 'Administration' | 'Admissions' | 'CBSE Exams' | 'Hostel & Mess' | 'Tenders' | 'Sports & Cultural';
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  isUrgent?: boolean;
  isNew?: boolean;
  fullBodyEn: string[];
  issuedBy: string;
  attachmentSize: string;
  fileType?: NoticeFileType;
  attachmentUrl?: string;
  attachmentFileName?: string;
  customFileUploaded?: boolean;
  isCustom?: boolean;
}

export interface FacultyMember {
  id: string;
  name: string;
  nameHi: string;
  designation: string;
  subject: string;
  department: 'Administration' | 'Computer Science' | 'Science & Mathematics' | 'Humanities & Commerce' | 'Languages' | 'Sports & Residential' | string;
  qualification: string;
  experienceYears?: number;
  houseAssigned?: string;
  photoUrl?: string;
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
  sNo: number;
  day: string;
  dayHi: string;
  earlyMorning: string;
  breakfast: string;
  lunch: string;
  eveningSnack: string;
  dinner: string;
  nightMilk: string;
  specialNote?: string;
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
  udiseCode: '23351003913',
  cbseAffiliationNo: '1020008',
  cbseSchoolCode: '52009',
  establishedYear: 2000,
  locationEn: 'NH-46 Bhopal–Betul Highway Corridor, Block Shahpur, District Betul, Madhya Pradesh — 460440',
  locationHi: 'एनएच-४६ भोपाल-बैतूल राजमार्ग, विकासखण्ड शाहपुर, जिला बैतूल, मध्य प्रदेश — ४६०४४०',
  governingBodyEn: 'M.P. Special & Residential Academic Society (MPSARAS) & NESTS, Ministry of Tribal Affairs, Govt. of India',
  governingBodyHi: 'म.प्र. स्पेशल एंड रेसीडेंशियल एकेडमिक सोसायटी (MPSARAS) एवं राष्ट्रीय जनजातीय छात्र शिक्षा समिति (NESTS)',
  email: 'pemrsshp@gmail.com',
  phone: '+91 xxxxxxxxxx',
  helpline: '+91 xxxxxxxxxx',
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
    id: 'not-admin-1',
    memoNo: 'EMRS/SHP/ADMIN/2026-27/08',
    date: '31 Aug 2026',
    category: 'Administration',
    titleEn: 'Installation of Landline Telephone, High-Speed Broadband & Dedicated Computer in Principal Chamber',
    titleHi: 'प्राचार्य कक्ष एवं प्रशासनिक कार्यालय में लैंडलाइन टेलीफोन और समर्पित कंप्यूटर की स्थापना के संबंध में',
    summaryEn: 'Mandatory installation of functional BSNL landline telephone and dedicated internet-connected workstation in the Principal Chamber for official communications, virtual meetings, and administrative coordination.',
    summaryHi: 'आधिकारिक पत्राचार एवं समीक्षा बैठकों हेतु प्राचार्य कक्ष में अनिवार्य रूप से चालू लैंडलाइन टेलीफोन और इंटरनेट-युक्त समर्पित कंप्यूटर की स्थापना।',
    isUrgent: false,
    isNew: true,
    fullBodyEn: [
      'According to the official administrative directive from NESTS (National Education Society for Tribal Students, Ministry of Tribal Affairs, Govt. of India) and MPSARAS Bhopal, it is mandatory that all EMRSs maintain a dedicated communication setup in the Principal Chamber.',
      'Principals and administrative heads are strictly instructed to install an active BSNL landline telephone connection immediately and publish the number on the school web portal and official stationery.',
      'A high-speed desktop terminal with uninterrupted FTTH internet connectivity shall remain functional in the administrative block for daily MIS reporting and prompt coordination with District Administration Betul and State Authorities.'
    ],
    issuedBy: 'Principal & Office Superintendent, EMRS Shahpur',
    attachmentSize: '367 KB (PDF)',
    fileType: 'pdf',
    attachmentFileName: 'Administrative_Office_Setup_NESTS.pdf',
  },
  {
    id: 'not-1',
    memoNo: 'EMRS/SHP/BTL/2026/ADM-104',
    date: '26 August 2026',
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
    attachmentSize: '428 KB (PDF)',
    fileType: 'pdf',
    attachmentFileName: 'EMRSST_2026_Waiting_List_Verification.pdf',
  },
  {
    id: 'not-2',
    memoNo: 'EMRS/SHP/BTL/2026/EXAM-089',
    date: '01 Sep 2026',
    category: 'CBSE Exams',
    titleEn: 'Half-Yearly Assessment (Term-I) Date Sheet & Practical Lab Schedule for Classes VI to XII',
    titleHi: 'अर्धवार्षिक परीक्षा (टर्म-I) समय-सारणी एवं प्रायोगिक परीक्षा कार्यक्रम (कक्षा ६ से १२)',
    summaryEn: 'Morning shift examinations commence from October 12. Physics, Chemistry, Biology, and Computer Science practical batches are posted on the Academic Block notice board.',
    summaryHi: 'अर्धवार्षिक परीक्षाएं 07 सितम्बर  से प्रातः पाली में प्रारंभ होंगी। विज्ञान एवं कम्प्यूटर प्रायोगिक परीक्षा की बैच सूची शैक्षणिक भवन में चस्पा की गई है।',
    isNew: true,
    fullBodyEn: [
      'All students and faculty members are informed that the Term-I / Half-Yearly Examinations for Classes VI to XII will be conducted strictly as per CBSE competency-based assessment norms.',
      'Senior Secondary (Classes XI & XII) practical examinations for Physics (042), Chemistry (043), Biology (044), and Informatics Practices (065) will take place in the Senior Science Block Laboratories three days prior to theory papers.',
      'Evening supervised remedial classes (07:00 PM to 08:30 PM) have been made compulsory for all board-appearing batches in the respective residential hostels.'
    ],
    issuedBy: 'Examination Controller (CBSE Cell), EMRS Shahpur',
    attachmentSize: '312 KB (PDF)',
    fileType: 'pdf',
    attachmentFileName: 'Term1_Assessment_Datesheet_2026.pdf',
  },
  {
    id: 'not-3',
    memoNo: 'EMRS/SHP/BTL/2026/SPORTS-062',
    date: '14 Sep 2026',
    category: 'Sports & Cultural',
    titleEn: '5th National EMRS Cultural & Literary Fest + GIET Sports Meet: Zonal Kabaddi & Athletics Trials',
    titleHi: '५वीं राष्ट्रीय ईएमआरएस सांस्कृतिक एवं खेलकूद प्रतियोगिता: संभागीय कबड्डी एवं एथलेटिक्स चयन ट्रायल',
    summaryEn: 'EMRS Shahpur Kabaddi team secured Championship and 4 Gold medals at the Narmadapuram Divisional Meet; state camp selection list announced.',
    summaryHi: 'नर्मदापुरम संभागीय प्रतियोगिता में ईएमआरएस शाहपुर के कबड्डी खिलाड़ियों ने चैम्पियनशिप एवं स्वर्ण पदक अर्जित किए; राज्य स्तरीय शिविर सूची जारी।',
    fullBodyEn: [
      'It is a matter of immense pride for EMRS Shahpur (Betul) that our school contingent bagged the Overall Runners-Up Trophy in Kabaddi and Track Events at the Divisional EMRS Sports Meet.',
      'Twelve students from Eklavya House (all house) have been selected to represent the zone at the Madhya Pradesh State EMRS Meet in Bhopal.',
      'Special morning conditioning and kabaddi court practice sessions will run daily at 05:45 AM under the Physical Education Director and NIS Kabaddi Coach.'
    ],
    issuedBy: 'Department of Physical Education & Youth Welfare, EMRS Shahpur',
    attachmentSize: '510 KB (JPG)',
    fileType: 'image',
    attachmentFileName: 'Zonal_Kabaddi_Championship_Selection.jpg',
  },
  {
    id: 'not-4',
    memoNo: 'EMRS/SHP/BTL/2026/MESS-045',
    date: '08 Sep 2026',
    category: 'Hostel & Mess',
    titleEn: 'Revised Autumn-Winter Nutritious Diet Chart & Shree Anna (Millet) Inclusion in School Mess',
    titleHi: 'संशोधित शरदकालीन पौष्टिक आहार तालिका एवं विद्यालय मेस में श्री अन्न (मिलेट्स) का समावेश',
    summaryEn: 'Incorporating local Betul seasonal greens Vagitables, milk, eggs/paneer, and jaggery-chana snacks as per NESTS dietary norms.',
    summaryHi: 'NESTS मानकों के अनुरूप बैतूल के स्थानीय हरी सब्जियां, दूध, पनीर/अंडा एवं गुड़-चना को साप्ताहिक आहार में शामिल किया गया है।',
    fullBodyEn: [
      'Following the monthly review meeting of the Student Mess Committee, Hostel Wardens, and District Medical Officer, the seasonal dietary chart has been updated to meet the 2,800–3,100 kcal daily nutritional requirement for growing adolescents.',
      'Traditional nutrient-rich grains of the Satpura region—specifically Kodo, Kutki, Jowar, and Ragi (Shree Anna)—are now served thrice a week alongside iron-rich jaggery-groundnut chikki during evening sports hours.',
      'Roster of Duty Teachers for daily food tasting and hygiene inspection is appended with this circular.'
    ],
    issuedBy: 'Hostel Warden & Student Mess Committee, EMRS Shahpur',
    attachmentSize: '195 KB (XLSX)',
    fileType: 'excel',
    attachmentFileName: 'EMRS_Nutritious_Diet_Chart_Autumn_2026.xlsx',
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
      'Online bids via the Government e-Marketplace (GeM Portal) are invited by the Principal, Eklavya Model Residential School, Shahpur, District Betul (M.P.) for the supply of ISI-marked Chemistry/Biology laboratory glassware,target faces, and woolen school blazers for 480 residential students.',
      'Bidders must upload valid GST registration, OEM authorization, past 3 years turnover certificate in govt residential schools, and sample testing assurance.',
      'Pre-bid queries may be addressed to the Purchase Committee at the school office during working hours.'
    ],
    issuedBy: 'Member Secretary, Vidyalaya Purchase Committee, EMRS Shahpur',
    attachmentSize: '640 KB (PDF)',
    fileType: 'pdf',
    attachmentFileName: 'GeM_Tender_Lab_Consumables_2026.pdf',
  }
];

export const DAILY_ROUTINE: DailyScheduleItem[] = [
  {
    time: '06:00 AM – 06:30 AM',
    activityEn: 'Morning Bell, Yoga, Pranayama & Satpura Track Conditioning',
    activityHi: 'प्रातःकालीन घंटी, योग, प्राणायाम एवं शारीरिक व्यायाम',
    category: 'wellness',
    location: 'Main Sports Ground',
    detail: 'Guided Surya Namaskar, endurance jogging, and house-wise morning attendance.'
  },
  {
    time: '06:40 AM – 07:00 AM',
    activityEn: 'Morning Bell, Tea, toast/biscuit',
    activityHi: 'प्रातःकालीन घंटी,चाय, टोस्ट/बिस्किट ',
    category:  'dining',
    location: 'Annapurna Central Dining hall',
    detail: 'fresh Milk Tea,branded toat/biscuit.'
  },
  {
    time: '07:30 AM – 07:50 AM',
    activityEn: 'Morning Assembly: Prayer, Sanskrit Shloka, News & Thought of the Day',
    activityHi: 'प्रातःकालीन प्रार्थना सभा, समाचार वाचन एवं प्रेरक विचार',
    category: 'academic',
    location: 'Saraswati Open-Air Amphitheatre',
    detail: 'Trilingual news reading (Hindi, English, Sanskrit/Gondi heritage), National Song, and Principal’s address.'
  },
   {
    time: '09:10 AM – 09:50 AM',
    activityEn: 'Nutritious Morning Breakfast & Milk',
    activityHi: 'पौष्टिक प्रातःकालीन अल्पाहार एवं दुग्ध वितरण',
    category: 'dining',
    location: 'Annapurna Central Dining Hall',
    detail: 'Fortified milk, sprouted moong/chana, poha/upma/paratha, and seasonal fruits.'
  },
  {
    time: '07:50 AM – 01:40 PM',
    activityEn: 'Core Academic Sessions, Smart Classes & STEM Laboratory Practicals',
    activityHi: 'मुख्य शैक्षणिक कालांश, स्मार्ट क्लास एवं विज्ञान प्रयोगशाला कार्य',
    category: 'academic',
    location: 'Academic Block (Wings A & B)',
    detail: '8 periods covering NCERT/CBSE curriculum,Ict lab, and library reading periods.'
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
    time: '03:00 PM – 04:10 PM',
    activityEn: 'Remedial Tutorials & JEE / NEET / CUET Foundation Coaching',
    activityHi: 'उपचारात्मक शिक्षण एवं जेईई/नीट/सीयूईटी फाउंडेशन कोचिंग',
    category: 'academic',
    location: 'Senior Smart Classrooms',
    detail: 'Dedicated doubt-clearing for Classes VI–X and competitive entrance coaching for Classes XI–XII.'
  },
  {
    time: '05:00 PM – 06:00 PM',
    activityEn: 'Compulsory Evening Games: Kho-Kho, Kabaddi, Athletics & Tribal Art',
    activityHi: 'सायंकालीन खेलकूद: खो-खो, कबड्डी, एथलेटिक्स एवं जनजातीय कला',
    category: 'sports',
    location: 'Eklavya Kabaddi Court & Playfields',
    detail: 'Specialized coaching in Indian Volleyball, Hockey, and Gond-Korku Painting & Music.'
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

export const MESS_MENU_META = {
  titleHi: 'एकलव्य आदर्श आवासीय विद्यालय हेतु निर्धारित मेस मेनू',
  titleEn: 'Prescribed Mess & Diet Chart for Eklavya Model Residential School',
  updatedDate: '07/10/2026',
  mealSlots: [
    { id: 'earlyMorning', labelHi: 'प्रातः 6:40', labelEn: 'Early Morning Tea', time: '6:45 – 7:15 AM' },
    { id: 'breakfast', labelHi: 'सुबह का नाश्ता', labelEn: 'Morning Breakfast', time: '9:10 – 9:50 AM' },
    { id: 'lunch', labelHi: 'दोपहर का भोजन', labelEn: 'Mid-Day Lunch', time: '1:40 – 2:30 PM' },
    { id: 'eveningSnack', labelHi: 'शाम का नाश्ता', labelEn: 'Evening Snacks', time: '6:10 – 6:30 PM' },
    { id: 'dinner', labelHi: 'रात्रि का भोजन', labelEn: 'Night Dinner', time: '8:00 – 8:40 PM' },
    { id: 'nightMilk', labelHi: 'दूध / विशेष मिष्ठान्न', labelEn: 'Night Milk / Sweet', time: '8:40 – 9:00 PM' },
  ]
};

export const WEEKLY_MESS_MENU: MessMenuDay[] = [
  {
    sNo: 1,
    day: 'Monday',
    dayHi: 'सोमवार',
    earlyMorning: 'चाय, बिस्कुट/टोस्ट',
    breakfast: 'पोहा',
    lunch: 'चावल, दाल - (मूँग), सब्जी (पत्ता गोभी, आलू) / सेव टमाटर',
    eveningSnack: 'नमकीन',
    dinner: 'रोटी, चावल, दाल - (चना), सब्जी (कद्दू, आलू सब्जी)',
    nightMilk: 'दूध (100 मिली)',
    specialNote: 'पत्ता गोभी आलू / सेव टमाटर एवं चना दाल'
  },
  {
    sNo: 2,
    day: 'Tuesday',
    dayHi: 'मंगलवार',
    earlyMorning: 'चाय, बिस्कुट/टोस्ट',
    breakfast: 'पुलाव',
    lunch: 'रोटी, चावल, दाल - (मसूर), राजमा एवं आलू सब्जी',
    eveningSnack: 'स्प्राउट्स (चना, मूंगफली, मूंग)',
    dinner: 'रोटी, चावल, दाल - (उड़द), सब्जी - (लौकी एवं आलू)',
    nightMilk: 'दूध (100 मिली)',
    specialNote: 'स्प्राउट्स (चना, मूंगफली, मूंग) एवं राजमा-आलू'
  },
  {
    sNo: 3,
    day: 'Wednesday',
    dayHi: 'बुधवार',
    earlyMorning: 'चाय, बिस्कुट/टोस्ट',
    breakfast: 'दलिया',
    lunch: 'रोटी, चावल, दाल - (तुवर), सब्जी (अण्डा करी और मटर पनीर)',
    eveningSnack: 'मौसमी फल',
    dinner: 'रोटी, चावल, दाल - (मसूर), सब्जी - सोया बड़ी एवं आलू',
    nightMilk: 'दूध (100 मिली)',
    specialNote: 'अण्डा करी और मटर पनीर विशेष प्रोटीन आहार'
  },
  {
    sNo: 4,
    day: 'Thursday',
    dayHi: 'गुरुवार',
    earlyMorning: 'चाय, बिस्कुट/टोस्ट',
    breakfast: 'फ्राइड चने',
    lunch: 'रोटी, चावल, दाल - (तूअर), सब्जी (भिण्डी एवं आलू सब्जी)',
    eveningSnack: 'नमकीन',
    dinner: 'रोटी, चावल, दाल - (मूँग), सब्जी - (गिलकी एवं आलू सब्जी)',
    nightMilk: 'दूध (100 मिली)',
    specialNote: 'फ्राइड चने, भिण्डी-आलू एवं गिलकी-आलू'
  },
  {
    sNo: 5,
    day: 'Friday',
    dayHi: 'शुक्रवार',
    earlyMorning: 'चाय, बिस्कुट/टोस्ट',
    breakfast: 'पुलाव',
    lunch: 'रोटी, चावल, कढ़ी - सब्जी (शिमला मिर्च एवं आलू सब्जी)',
    eveningSnack: 'मुरमुरा भेल',
    dinner: 'रोटी, चावल, दाल - (मूँग), सब्जी (मौसमी हरी सब्जी)',
    nightMilk: 'दूध (100 मिली)',
    specialNote: 'कढ़ी-चावल, शिमला मिर्च आलू एवं मुरमुरा भेल'
  },
  {
    sNo: 6,
    day: 'Saturday',
    dayHi: 'शनिवार',
    earlyMorning: 'चाय, बिस्कुट/टोस्ट',
    breakfast: 'दलिया',
    lunch: 'रोटी, चावल, दाल - (तुवर), सब्जी (छोले एवं आलू)',
    eveningSnack: 'आलू बड़ा',
    dinner: 'रोटी, चावल, दाल - (उड़द), सब्जी - सोया बड़ी एवं आलू',
    nightMilk: 'दूध (100 मिली)',
    specialNote: 'छोले-आलू, शाम का गरमागरम आलू बड़ा एवं उड़द दाल'
  },
  {
    sNo: 7,
    day: 'Sunday',
    dayHi: 'रविवार',
    earlyMorning: 'चाय, उपमा',
    breakfast: 'चाय, उपमा',
    lunch: 'मटर पनीर, पूड़ी, पुलाव, बूँदी रायता',
    eveningSnack: 'मौसमी फल',
    dinner: 'चावल, दाल - (तुवर), अचार, पापड़',
    nightMilk: 'खीर',
    specialNote: 'रविवार विशेष दावत: मटर पनीर, पूड़ी, बूँदी रायता एवं रात्रि खीर'
  }
];

export const HOUSES_DATA: HouseStanding[] = [
  {
    name: 'Brahmaputra Senior House (male)',
    nameHi: 'ब्रह्मपुत्र सदन वरिष्ठ (बालक)',
    patronDesc: 'Symbolizing Unwavering Focus, Self-Discipline',
    colorHex: '#C85A32',
    badgeBg: 'bg-[#C85A32]/15 text-[#C85A32] border-[#C85A32]/30',
    academics: 292,
    sports: 315,
    cultural: 268,
    discipline: 290,
    houseMaster: 'Mr. Biswajit Tarafdar (PGT Sanskrit)'
  },
  {
    name: 'Brahmaputra Junior House (male)',
    nameHi: 'ब्रह्मपुत्र सदन कनिष्ठ (बालक)',
    patronDesc: 'Symbolizing Unwavering Focus,& Self-Discipline',
    colorHex: '#C85A32',
    badgeBg: 'bg-[#C85A32]/15 text-[#C85A32] border-[#C85A32]/30',
    academics: 292,
    sports: 315,
    cultural: 268,
    discipline: 290,
    houseMaster: 'Mr.NARAYAN SINGH BHADORIYA (TGT ENGLISH)'
  },
  {
    name: 'Ganga House Senior (male)',
    nameHi: 'गंगा सदन वरिष्ठ (बालक)',
    patronDesc: 'Honoring Dharti Aaba’s Courage, Environmental Stewardship & Leadership',
    colorHex: '#143628',
    badgeBg: 'bg-[#143628]/15 text-[#143628] border-[#143628]/30',
    academics: 305,
    sports: 298,
    cultural: 284,
    discipline: 288,
    houseMaster: 'Mr. Dayal Chandra Paul (PGT Geography)'
  },
  {
    name: 'Ganga House Junior (male)',
    nameHi: 'गंगा सदन कनिष्ठ (बालक)',
    patronDesc: 'Honoring Dharti Aaba’s Courage, Environmental Stewardship & Leadership',
    colorHex: '#143628',
    badgeBg: 'bg-[#143628]/15 text-[#143628] border-[#143628]/30',
    academics: 305,
    sports: 298,
    cultural: 284,
    discipline: 288,
    houseMaster: 'Mr. SHUBHAM PANDEY (TGT SANSKRIT)'
  },
  {
    name: 'Godavari Senior House (male)',
    nameHi: 'गोदावरी सदन वरिष्ठ (बालक)',
    patronDesc: 'Celebrating Gondwana Valor, Wisdom & Cultural Pride',
    colorHex: '#D99B26',
    badgeBg: 'bg-[#D99B26]/15 text-[#9A6B10] border-[#D99B26]/30',
    academics: 298,
    sports: 276,
    cultural: 312,
    discipline: 295,
    houseMaster: 'Mr. Krishanveer Gangwar (PGT C.S)'
  },
  {
    name: 'Godavari Junior House (male)',
    nameHi: 'गोदावरी सदन कनिष्ठ (बालक)',
    patronDesc: 'Celebrating Gondwana Valor, Wisdom & Cultural Pride',
    colorHex: '#D99B26',
    badgeBg: 'bg-[#D99B26]/15 text-[#9A6B10] border-[#D99B26]/30',
    academics: 298,
    sports: 276,
    cultural: 312,
    discipline: 295,
    houseMaster: 'Mr. ARPIT TAMRAKAR (TGT SST)'
  },
  {
    name: 'Tapi Senior House (Male)',
    nameHi: 'तापी सदन वरिष्ठ (बालक)',
    patronDesc: 'Inspiring Fearless Service, Resilience & Community Solidarity',
    colorHex: '#1D4ED8',
    badgeBg: 'bg-blue-900/10 text-blue-900 border-blue-900/25',
    academics: 280,
    sports: 308,
    cultural: 275,
    discipline: 284,
    houseMaster: 'Mr. Harpreet Singh (PGT Mathematics)'
  },
  {
    name: 'Tapi Junior House(Male)',
    nameHi: 'तापी सदन कनिष्ठ (बालक)',
    patronDesc: 'Inspiring Fearless Service, Resilience & Community Solidarity',
    colorHex: '#1D4ED8',
    badgeBg: 'bg-blue-900/10 text-blue-900 border-blue-900/25',
    academics: 280,
    sports: 308,
    cultural: 275,
    discipline: 284,
    houseMaster: 'Mr. VINOD KUMAR (TGT Mathematics)'
  },
  {
    name: 'Brahmaputra Senior House (Female)',
    nameHi: 'ब्रह्मपुत्र सदन वरिष्ठ (बालिका)',
    patronDesc: 'Symbolizing Unwavering Focus, Kabaddi Excellence & Self-Discipline',
    colorHex: '#C85A32',
    badgeBg: 'bg-[#C85A32]/15 text-[#C85A32] border-[#C85A32]/30',
    academics: 292,
    sports: 315,
    cultural: 268,
    discipline: 290,
    houseMaster: 'MRS. LAXMI SAHU (PGT BIOLOGY)'
  },
  {
    name: 'Brahmaputr Junior House (Female)',
    nameHi: 'ब्रह्मपुत्र सदन कनिष्ठ (बालिका)',
    patronDesc: 'Symbolizing Unwavering Focus, Kabaddi Excellence & Self-Discipline',
    colorHex: '#C85A32',
    badgeBg: 'bg-[#C85A32]/15 text-[#C85A32] border-[#C85A32]/30',
    academics: 292,
    sports: 315,
    cultural: 268,
    discipline: 290,
    houseMaster: 'MRS. SADHVI PATIL (TGT MUSIC)'
  },
  {
    name: 'Ganga House Senior (Female)',
    nameHi: 'गंगा सदन वरिष्ठ (बालिका)',
    patronDesc: 'Honoring Dharti Aaba’s Courage, Environmental Stewardship & Leadership',
    colorHex: '#143628',
    badgeBg: 'bg-[#143628]/15 text-[#143628] border-[#143628]/30',
    academics: 305,
    sports: 298,
    cultural: 284,
    discipline: 288,
    houseMaster: 'Mrs. SHIPRA GUPTA (TGT ENGLISH)'
  },
  {
    name: 'Ganga House Junior (Female)',
    nameHi: 'गंगा सदन कनिष्ठ (बालिका)',
    patronDesc: 'Honoring Dharti Aaba’s Courage, Environmental Stewardship & Leadership',
    colorHex: '#143628',
    badgeBg: 'bg-[#143628]/15 text-[#143628] border-[#143628]/30',
    academics: 305,
    sports: 298,
    cultural: 284,
    discipline: 288,
    houseMaster: 'Mrs.NEHA CHOUKSEY (TGT SCIENCE)'
  },
  {
    name: 'Godavari Senior House (Female)',
    nameHi: 'गोदावरी सदन वरिष्ठ (बालिका)',
    patronDesc: 'Celebrating Gondwana Valor, Wisdom & Cultural Pride',
    colorHex: '#D99B26',
    badgeBg: 'bg-[#D99B26]/15 text-[#9A6B10] border-[#D99B26]/30',
    academics: 298,
    sports: 276,
    cultural: 312,
    discipline: 295,
    houseMaster: 'MRS. MAMTA RATHORE (TGT SANSKRIT)',
  },
  {
    name: 'Godavari Junior House (Female)',
    nameHi: 'गोदावरी सदन कनिष्ठ (बालिका)',
    patronDesc: 'Celebrating Gondwana Valor, Wisdom & Cultural Pride',
    colorHex: '#D99B26',
    badgeBg: 'bg-[#D99B26]/15 text-[#9A6B10] border-[#D99B26]/30',
    academics: 298,
    sports: 276,
    cultural: 312,
    discipline: 295,
    houseMaster: 'MRS. VIBHA (TGT SCIENCE)',
  },
  {
    name: 'Tapi Senior House(Female)',
    nameHi: 'तापी सदन वरिष्ठ (बालिका)',
    patronDesc: 'Inspiring Fearless Service, Resilience & Community Solidarity',
    colorHex: '#1D4ED8',
    badgeBg: 'bg-blue-900/10 text-blue-900 border-blue-900/25',
    academics: 280,
    sports: 308,
    cultural: 275,
    discipline: 284,
    houseMaster: 'Mrs.GUNJA SONI (TGT PET)'
  },
  {
    name: 'Tapi Junior House(Female)',
    nameHi: 'तापी सदन कनिष्ठ (बालिका)',
    patronDesc: 'Inspiring Fearless Service, Resilience & Community Solidarity',
    colorHex: '#1D4ED8',
    badgeBg: 'bg-blue-900/10 text-blue-900 border-blue-900/25',
    academics: 280,
    sports: 308,
    cultural: 275,
    discipline: 284,
    houseMaster: 'Mrs.NEHA'
  },
];

export const FACULTY_DATA: FacultyMember[] = [
  {
    id: 'fac-1',
    name: 'Mr. R.B. Verma',
    nameHi: 'श्री.आर.बी.वर्मा',
    designation: 'Principal (प्राचार्य)',
    subject: 'Educational Administration',
    department: 'Administration',
    qualification: 'M.A. (History),B.Ed.(Ed.Admin)',
    experienceYears: 22
  },
  {
    id: 'fac-2',
    name: 'Mr. K. Katare',
    nameHi: 'श्री.के.कटारे',
    designation: 'Vice Principal (उप-प्राचार्य)',
    subject: 'BUSINESS STUDIES,ACCOUNTS',
    department: 'Administration',
    qualification: 'M.com., B.Ed.',
    experienceYears: 14
  },
  {
    id: 'fac-3',
    name: 'Mr. Dayaram Vishwakarma',
    nameHi: 'श्री.दयाराम विश्वकर्मा',
    designation: 'PGT Hindi',
    subject: 'Hindi Literature',
    department: 'Languages,NSS',
    qualification: 'M.A. (Hindi, Urdu, Sanskrit, English), B.Ed.',
    experienceYears: 28,
  },
  {
    id: 'fac-4',
    name: 'Mr. Harpreet Singh',
    nameHi: 'श्री.हरप्रीत सिंह',
    designation: 'PGT Mathematics',
    subject: 'Mathematics',
    department: 'Science & Mathematics',
    qualification: 'M.Sc. (Mathematics), B.Ed.',
    experienceYears: 4,
    houseAssigned: 'Tapi House (MALE)'
  },
  {
    id: 'fac-5',
    name: 'Mr. Krishanveer Gangwar',
    nameHi: 'श्री.कृशनवीर गंगवार',
    designation: 'PGT Computer Science ',
    subject: 'Computer Science (Senior Wing)',
    department: 'Computer Science',
    qualification: 'M.Tech. (Computer Science)',
    experienceYears: 7,
    houseAssigned: 'Godavari House (MALE)'
  },
  {
    id: 'fac-6',
    name: 'Mr.Biswajit Tarafdar',
    nameHi: 'श्री.बिश्वजीत तरफदार',
    designation: 'PGT Sanskrit',
    subject: 'Sanskrit & Indian Languages',
    department: 'Languages,Local Examination Controller',
    qualification: 'M.A. (Sanskrit), B.Ed.Net With JRF',
    experienceYears: 4,
    houseAssigned: 'Brahmaputra House (MALE)'
  },
  {
    id: 'fac-7',
    name: 'Mr.Dayal Chandra Paul',
    nameHi: 'श्री. दयालचंद्र पॉल',
    designation: 'PGT Geography',
    subject: 'Geography',
    department: 'Humanities & Commerce',
    qualification: 'M.A., B.Ed., NET with JRF and SET (WB)',
    experienceYears: 2,
    houseAssigned: 'Ganga SENIOR House (MALE)'
  },
  {
    id: 'fac-8',
    name: 'Mr. Manish Lamba',
    nameHi: 'श्री. मनीष लांबा',
    designation: 'PGT Physics',
    subject: 'Physics',
    department: 'Science & Mathematics',
    qualification: 'M.Sc. (Physics), B.Ed.',
    experienceYears: 2
  },
  {
    id: 'fac-9',
    name: 'Mrs.Laxmi Sahu',
    nameHi: 'श्रीमती लक्ष्मी साहू',
    designation: 'PGT Biology',
    subject: 'Biology',
    department: 'Science & Mathematics',
    qualification: 'M.Sc., B.Ed.',
    houseAssigned : 'BRAHMAPUTRA SENIOR HOUSE (FEMALE)',
    experienceYears: 2
  },
  {
    id: 'fac-10',
    name: 'Mr. Ramanand Sharma',
    nameHi: 'श्री.रामानंद शर्मा',
    designation: 'PGT History',
    subject: 'History',
    department: 'Humanities & Commerce',
    qualification: 'M.A., B.Ed.',
    experienceYears: 2
  },
  {
    id: 'fac-11',
    name: 'Mrs. Vibha',
    nameHi: 'श्रीमती विभा',
    designation: 'TGT Science',
    subject: 'Science',
    department: 'Science & Mathematics',
    qualification: 'Post graduation in Chemistry, B.Ed.',
    houseAssigned : 'GODAVARI JUNIOR HOUSE (FEMALE)',
    experienceYears: 3
  },
  {
    id: 'fac-12',
    name: 'Mrs. Mamta Rathore',
    nameHi: 'श्रीमती ममता राठौर',
    designation: 'TGT SANSKRIT',
    subject: 'SANSKRIT',
    department: 'LANGUAE',
    qualification: 'M.A., B.Ed.',
    houseAssigned : 'GODAVARI SENIOR HOUSE (FEMALE)',
    experienceYears: 16
  },
  {
    id: 'fac-13',
    name: 'Mrs.Shipra Gupta',
    nameHi: 'श्रीमती शिप्रा गुप्ता',
    designation: 'TGT English',
    subject: 'English',
    department: 'Languages',
    qualification: 'Post graduation in English, B.Ed.',
    houseAssigned : 'GANGA SENIOR HOUSE (FEMALE)',
    experienceYears: 2
  },
  {
    id: 'fac-14',
    name: 'Mr. Badan Singh',
    nameHi: 'श्री.बदन सिंह',
    designation: 'TGT SST',
    subject: 'SST',
    department: 'HUMANITIES',
    qualification: 'M.A., B.Ed.',
    experienceYears: 3
  },
  {
    id: 'fac-15',
    name: 'Mr. Arpit Tamrakar',
    nameHi: 'श्री.अर्पित ताम्रकर',
    designation: 'TGT Social Science',
    subject: 'Social Science (SST)',
    department: 'Humanities',
    qualification: 'M.A., B.Ed.',
    houseAssigned : 'GODAVARI JUNIOR HOUSE (MALE)',
    experienceYears: 2
  },
  {
    id: 'fac-16',
    name: 'Mrs.Neha Chouksey',
    nameHi: 'श्रीमती नेहा चौकसे  ',
    designation: 'TGT Science',
    subject: 'Science',
    department: 'Science & Mathematics',
    qualification: 'M.Sc., B.Ed.',
    houseAssigned : 'GANGA SENIOR HOUSE (FEMALE)',
    experienceYears: 3
  },
  {
    id: 'fac-17',
    name: 'Mr. Vinod Kumar',
    nameHi: 'श्री.विनोद कुमार',
    designation: 'TGT Maths',
    subject: 'Mathematics',
    department: 'Science & Mathematics,& CBSE Examination Controller',
    qualification: 'B.Sc., B.Ed.',
    houseAssigned : 'TAPI JUNIOR HOUSE (MALE)',
    experienceYears: 2
  },
  {
    id: 'fac-18',
    name: 'Mr. Narayan Singh Bhadouriya',
    nameHi: 'श्री.नारायण सिंह भदौरिया',
    designation: 'TGT English',
    subject: 'English',
    department: 'Languages',
    qualification: 'Master of Arts (English Literature), Bachelor of Education',
    experienceYears: 3,
    houseAssigned: 'BRAHMAPUTRA SINIOR HOUSE (MALE)'
  },
  {
    id: 'fac-19',
    name: 'Mr. Pramod Kumar',
    nameHi: 'श्री.प्रमोद कुमार',
    designation: 'TGT Librarian',
    subject: 'Library',
    department: 'HUMANITIES',
    qualification: 'B.Lib., M.Lib.',
    experienceYears: 2
  },
  {
    id: 'fac-20',
    name: 'Mr. Shubham Pandey',
    nameHi: 'श्री.शुभम पांडे',
    designation: 'TGT Sanskrit',
    subject: 'Sanskrit & Indian Languages',
    department: 'Languages',
    qualification: 'M.A. (Sanskrit), B.Ed.',
    experienceYears: 3,
    houseAssigned: 'GANGA JUNIOR HOUSE (MALE)'
  },
  {
    id: 'fac-21',
    name: 'Mr. Aman Tomar',
    nameHi: 'श्री.अमन तोमर',
    designation: 'TGT PET / Sports',
    subject: 'Physical Education & Sports',
    department: 'Sports & Residential',
    qualification: 'B.P.Ed., M.P.Ed.,UGC NET,JRF',
    experienceYears: 2
  },
  {
    id: 'fac-22',
    name: 'Miss.Sadhavi Patil',
    nameHi: 'कु.साध्वी पाटील',
    designation: 'TGT Music',
    subject: 'Music & Performing Arts',
    department: 'Sports & Residential',
    qualification: 'M.A. in Music',
    houseAssigned : 'BRAHMAPUTRA JUNIOR HOUSE (FEMALE)',
    experienceYears: 2
  },
  {
    id: 'fac-23',
    name: 'Mrs. Gunja Soni',
    nameHi: 'श्रीमती गुंजा सोनी',
    designation: 'TGT PET',
    subject: 'Physical Education',
    department: 'Sports & Residential',
    qualification: 'Masters in Physical Education (M.P.Ed.)',
    houseAssigned : 'TAPI SENIOR HOUSE (FEMALE)',
    experienceYears: 2
  },
  {
    id: 'fac-24',
    name: 'Mr. Hitesh Choudhary',
    nameHi: 'श्री.हितेश चौधरी',
    designation: 'TGT Art',
    subject: 'Art & Cultural Heritage',
    department: 'Sports & Residential',
    qualification: 'BFA, MFA',
    experienceYears: 2
  },
  {
    id: 'fac-25',
    name: 'Mrs.Sampurnima Bhagoriya',
    nameHi: 'श्रीमती संपूर्णिमा भगोरिया',
    designation: 'Hostel Warden (Female)',
    subject: 'Hostel Administration & Student Welfare',
    department: 'Sports & Residential',
    qualification: 'B.Sc. (Maths, Science)',
    experienceYears: 2
  },
  {
    id: 'fac-26',
    name: 'Mr.Ankit Singh',
    nameHi: 'श्री.अंकित सिंह',
    designation: 'Hostel Warden (Male)',
    subject: 'Hostel Administration & Student Welfare',
    department: 'Sports & Residential',
    qualification: 'B.Tech.',
    experienceYears: 2
  },
  {
    id: 'fac-27',
    name: 'Mr.Brajendra Shivhare',
    nameHi: 'श्री.ब्रजेन्द्र शिवहरे',
    designation: 'Accountant',
    subject: 'School Accounts & Audit',
    department: 'Administration',
    qualification: 'B.Com., M.Com., B.Ed.',
    experienceYears: 2
  },
  {
    id: 'fac-28',
    name: 'Mr. Amar Singh',
    nameHi: 'श्री.अमर सिंह',
    designation: 'Junior Secretariat Assistant (JSA)',
    subject: 'Office Administration',
    department: 'Administration',
    qualification: 'Graduation',
    experienceYears: 3
  },
  {
    id: 'fac-29',
    name: 'Mr. Yatish Samadhiya',
    nameHi: 'श्री.यतीश समाधिया',
    designation: 'Junior Secretariat Assistant (JSA)',
    subject: 'Office Administration',
    department: 'Administration',
    qualification: '12th',
    experienceYears: 2
  },
  {
    id: 'fac-30',
    name: 'Mrs. Neha',
    nameHi: 'श्रीमती नेहा',
    designation: 'Lab',
    subject: 'Science Laboratory Maintenance',
    department: 'Science & Mathematics',
    qualification: '12th',
    houseAssigned : 'TAPI JUNIOR HOUSE (FEMALE)',
    experienceYears: 2
  },
  {
    id: 'fac-31',
    name: 'Mrs. Veena Sahu',
    nameHi: 'श्रीमती वीणा साहू',
    designation: 'PGT Chemistry',
    subject: 'Chemistry',
    department: 'Science & Mathematics',
    qualification: 'M.Sc., B.Ed.',
    experienceYears: 3
  },
  {
    id: 'fac-32',
    name: 'Mrs. Sonam Rai',
    nameHi: 'श्रीमती सोनम राय',
    designation: 'PGT English',
    subject: 'English',
    department: 'Languages',
    qualification: 'M.A., B.Ed.',
    experienceYears: 3
  },
  {
    id: 'fac-33',
    name: 'Mr. Rohit Jain',
    nameHi: 'श्री.रोहित जैन',
    designation: 'PGT Economics',
    subject: 'Economics',
    department: 'Humanities & Commerce',
    qualification: 'M.A., B.Ed.',
    experienceYears: 3
  },
  {
    id: 'fac-34',
    name: 'Mr. Bheram Singh Bhinde',
    nameHi: 'श्री.भेरम सिंह भिंडे',
    designation: 'TGT Hindi',
    subject: 'Hindi',
    department: 'Languages',
    qualification: 'M.A., B.Ed.',
    experienceYears: 3
  },
  {
    id: 'fac-35',
    name: 'Mr. Naresh Barse',
    nameHi: 'श्री.नरेश बरसे',
    designation: 'TGT Hindi',
    subject: 'HINDI',
    department: 'HINDI CULTURAL',
    qualification: 'B.A., B.Ed., M.A. (Geography)',
    experienceYears: 6
  },
  {
    id: 'fac-36',
    name: 'Mrs. Savita Jhade',
    nameHi: 'श्रीमती सविता झाड़े',
    designation: 'TGT Maths',
    subject: 'Mathematics',
    department: 'Science & Mathematics',
    qualification: 'M.Sc., B.Ed.',
    experienceYears: 3
  },
  {
    id: 'fac-37',
    name: 'Mr. Vishal Kushwaha',
    nameHi: 'श्री.विशाल कुशवाह',
    designation: 'TGT Computer Science',
    subject: 'Computer Science',
    department: 'Computer Science',
    qualification: 'B.Tech,M.Tech',
    experienceYears: 4
  },
  {
    id: 'fac-38',
    name: 'Mr. Ashok Narre',
    nameHi: 'श्री.अशोक नर्रे',
    designation: 'Lab Assistant / ICT',
    subject: 'Computer Lab / ICT',
    department: 'Computer Science',
    qualification: 'B.Tech.',
    experienceYears: 1
  }, 
  {
    id: 'fac-39',
    name: 'Miss Maya Sahu',
    nameHi: 'सुश्री माया साहू',
    designation: 'Retail Teacher',
    subject: 'Retail',
    department: 'Humanities & Commerce',
    qualification: 'M.Com., B.Ed., MPSET',
    experienceYears: 10
  }, 
  {
    id: 'fac-40',
    name: 'Mrs. Sonal kapse ',
    nameHi: 'श्रीमती सोनल कपसे ',
    designation: 'Counsellor',
    subject: 'Counsellor',
    department: 'Humanities & Counseling',
    qualification: 'M.A.and PG Diploma in Guidance and Counseling',
    experienceYears: 2
  }, 
];
export const MANDATORY_DISCLOSURE_TABLES = {
  generalInfo: [
    { sl: '1', label: 'NAME OF THE SCHOOL', value: 'EKLAVYA MODEL RESIDENTIAL SCHOOL (EMRS), SHAHPUR' },
    { sl: '2', label: 'AFFILIATION NO. (IF APPLICABLE)', value: '1020008' },
    { sl: '3', label: 'SCHOOL CODE (IF APPLICABLE)', value: '52009' },
    { sl: '4', label: 'UDISE+ CODE', value: '23351003913' },
    { sl: '5', label: 'COMPLETE ADDRESS WITH PIN CODE', value: 'BLOCK SHAHPUR, NH-46 CORRIDOR, DISTRICT BETUL, MADHYA PRADESH - 460440' },
    { sl: '6', label: 'PRINCIPAL NAME & QUALIFICATION', value: 'Mr. RAM BAHADUR VERMA (M.A, B.Ed.)' },
    { sl: '7', label: 'SCHOOL EMAIL ID', value: 'pemrsshp@gmail.com' },
    { sl: '8', label: 'CONTACT DETAILS (LANDLINE/MOBILE)', value: '+91 9039085328' }
  ],
  infrastructureInfo: [
    { sl: '1', label: 'TOTAL CAMPUS AREA OF THE SCHOOL (IN SQ. MTR)', value: '74,866 Sq. Mtr. (Approx. 18.5 Acres)' },
    { sl: '2', label: 'NO. AND SIZE OF THE CLASS ROOMS (IN SQ. MTR)', value: '10 Smart Classrooms (58 Sq. Mtr. each)' },
    { sl: '3', label: 'NO. AND SIZE OF LABORATORIES INCLUDING COMPUTER LABS', value: '7 Labs (Physics, Chemistry, Biology, Math, Computer, Arts, Retail Lab — 82 Sq. Mtr. each)' },
    { sl: '4', label: 'LIBRARY FACILITY & VOLUMES', value: 'Yes (110 Sq. Mtr. Reading Hall | 1,840 Books | 18 Periodicals & e-Granthalaya)' },
    { sl: '5', label: 'INTERNET FACILITY', value: 'Yes (BSNL FTTH 50 Mbps Leased Line + Campus Wi-Fi in Academic Block)' },
    { sl: '6', label: 'NO. OF GIRLS TOILETS (SCHOOL + HOSTEL)', value: '28 Functional Units with Incinerator ' },
    { sl: '7', label: 'NO. OF BOYS TOILETS (SCHOOL + HOSTEL)', value: '28 Functional Units with Running Water' },
    { sl: '8', label: 'RESIDENTIAL HOSTEL CAPACITY', value: 'Boys Hostel (240 Beds) + Girls Hostel (240 Beds) + 15 Staff Quarters' }
  ],
  boardResults: [
    { year: '2025–26', classXRegistered: 60, classXPassed: 60, classXPercent: '100.0%', classXTopper: 'Anish Salukar (89.1%)', classXIIRegistered: 58, classXIIPassed: 57, classXIIPercent: '98.28%', schoolTopper: 'Ku.Varsha Baraskar (84.20% - arts)' },
    { year: '2024–25', classXRegistered: 60, classXPassed: 60, classXPercent: '100.0%', classXTopper: 'Prabhu Chouhan (85.1%)', classXIIRegistered: 56, classXIIPassed: 55, classXIIPercent: '98.21%', schoolTopper: 'Sourabh Bhalavi (77.20% - humanities)' },
    { year: '2023–24', classXRegistered: 59, classXPassed: 58, classXPercent: '98.3%', classXTopper: 'Mahak Uikey (80.40%)', classXIIRegistered: 54, classXIIPassed: 53, classXIIPercent: '98.15%', schoolTopper: 'Ku.kalpna Bhalavi (80.20% - PCB)' }
  ]
};

export const STUDENT_UNIFORM_DATA = {
  titleEn: 'Official Student School Uniform & Dress Code',
  titleHi: 'विद्यार्थी विद्यालय गणवेश (ड्रेस कोड)',
  subtitleEn: 'Prescribed as per National Education Society for Tribal Students (NESTS), Ministry of Tribal Affairs, Govt. of India. 100% Free of Cost for all 480 Residential Scholars.',
  subtitleHi: 'राष्ट्रीय जनजातीय छात्र शिक्षा समिति (NESTS), जनजातीय कार्य मंत्रालय, भारत सरकार के नियमानुसार निर्धारित। सभी ४८० छात्र-छात्राओं हेतु पूर्णतः निःशुल्क।',
  boys: {
    titleEn: 'Boys Academic Uniform (छात्र गणवेश)',
    titleHi: 'छात्र गणवेश (बालक विभाग)',
    shirt: {
      nameEn: 'Light Cream / Beige Collared Shirt',
      nameHi: 'हल्का क्रीम / बादामी कॉलर शर्ट',
      specEn: 'Full / half-sleeve formal light cream button-down shirt with front pocket embroidered with the official EMRS crest insignia.',
      specHi: 'हल्के क्रीम / बादामी रंग का कॉलरदार बटनदार शर्ट, बाईं जेब पर विद्यालय का आधिकारिक ईएमआरएस मोनोग्राम।',
      hex: '#FDF6E2',
      borderHex: '#D6C8A8',
      textSample: 'Light Cream / Beige',
    },
    tie: {
      nameEn: 'Deep Maroon Formal Tie',
      nameHi: 'गहरे मैरून रंग की टाई',
      specEn: 'Woven deep maroon necktie featuring diagonal micro-stripes and official EMRS emblem badge.',
      specHi: 'गहरे मैरून रंग की औपचारिक टाई, विद्यालय लोगो सहित।',
      hex: '#7A1C24',
      borderHex: '#521016',
      textSample: 'Deep Maroon Tie',
    },
    trousers: {
      nameEn: 'Deep Maroon Tailored Trousers',
      nameHi: 'गहरे मैरून रंग का पैंट / ट्राउज़र',
      specEn: 'Comfortable tailored deep maroon formal trousers with dual side pockets, sturdy belt loops, and reinforced seams.',
      specHi: 'गहरे मैरून रंग का पैंट, औपचारिक कट, बेल्ट लूप एवं दो जेब सहित।',
      hex: '#5E141B',
      borderHex: '#400D12',
      textSample: 'Deep Maroon Trousers',
    },
    footwear: {
      nameEn: 'Black Leather School Shoes & Dark Socks',
      nameHi: 'काले लेदर जूते एवं गहरे मोजे',
      specEn: 'Standard black formal oxford/derby school shoes with black/dark maroon cotton socks.',
      specHi: 'काले औपचारिक लेदर जूते एवं काले/मैरून सूती मोजे।',
      hex: '#1F1F1F',
      borderHex: '#111111',
      textSample: 'Black Shoes & Dark Socks',
    },
    winter: {
      nameEn: 'Maroon V-Neck Sweater / Navy Blazer',
      nameHi: 'मैरून वी-नेक ऊनी स्वेटर / ब्लेज़र',
      specEn: 'Heavy wool-blend deep maroon V-neck sweater with gold-accented collar trim and embroidered chest crest.',
      specHi: 'गहरे मैरून रंग का ऊनी वी-नेक स्वेटर, छाती पर स्कूल का कढ़ाईदार लोगो।',
      hex: '#5C161D',
      borderHex: '#3D0D13',
      textSample: 'Maroon Woolen Sweater',
    },
  },
  girls: {
    titleEn: 'Girls Academic Uniform (छात्रा गणवेश)',
    titleHi: 'छात्रा गणवेश (बालिका विभाग)',
    kurti: {
      nameEn: 'Rose-Pink / Soft Rani Pink Kurti',
      nameHi: 'गुलाबी / रानी पिंक कुर्ता',
      specEn: 'Modest tailored rose-pink kurti with mandarin/round neckline, side slits, and official EMRS crest embroidered on left chest.',
      specHi: 'गुलाबी / रानी पिंक रंग का शालीन कुर्ता, कॉलरदार गला, बाईं ओर आधिकारिक ईएमआरएस लोगो।',
      hex: '#F29BB2',
      borderHex: '#D97A93',
      textSample: 'Rose-Pink Kurti',
    },
    salwar: {
      nameEn: 'Matching / White Salwar & Pinned Dupatta',
      nameHi: 'सलवार एवं सुव्यवस्थित दुपट्टा',
      specEn: 'Matching rose-pink or crisp white salwar bottom with lightweight cotton dupatta neatly folded and pinned on both shoulders.',
      specHi: 'मैचिंग गुलाबी या सफेद सलवार तथा दोनों कंधों पर करीने से पिन किया हुआ सूती दुपट्टा।',
      hex: '#FCE7ED',
      borderHex: '#E5BAC8',
      textSample: 'Salwar & Pinned Dupatta',
    },
    footwear: {
      nameEn: 'Black School Shoes & White/Black Socks',
      nameHi: 'काले स्कूल जूते, मोजे एवं हेयरबैंड',
      specEn: 'Black buckled/laced school shoes with white/black cotton socks and black hairband or white ribbon.',
      specHi: 'काले औपचारिक जूते, सफेद/काले मोजे तथा ब्लैक हेयरबैंड या सफेद रिबन।',
      hex: '#1F1F1F',
      borderHex: '#111111',
      textSample: 'Black Shoes & Ribbon',
    },
    winter: {
      nameEn: 'Maroon Woolen Cardigan / Blazer',
      nameHi: 'मैरून ऊनी कार्डिगन / ब्लेज़र',
      specEn: 'Full-sleeve buttoned heavy maroon woolen cardigan with official school monogram.',
      specHi: 'मैरून रंग का बटनदार ऊनी कार्डिगन, विद्यालय मोनोग्राम सहित।',
      hex: '#5C161D',
      borderHex: '#3D0D13',
      textSample: 'Maroon Woolen Cardigan',
    },
  },
  sports: {
    titleEn: 'House Sports & Activity Tracksuit',
    titleHi: 'सदन खेलकूद एवं पीटी ट्रैकसूट (बुधवार एवं शनिवार)',
    specEn: 'White breathable dry-fit sports polo t-shirt with respective House color collar/piping (Brahmaputra: Terracotta Red, Godavari: Sunflower Gold, Ganga: Forest Green, Tapi: Royal Blue) paired with navy blue track pants and white athletic sneakers.',
    specHi: 'सफेद ड्राई-फिट स्पोर्ट्स पोलो टी-शर्ट (सदन अनुसार रंगीन कॉलर: ब्रह्मपुत्र-लाल, गोदावरी-पीला, गंगा-हरा, तापी-नीला), नेवी ब्लू ट्रैक पैंट एवं सफेद खेलकूद जूते।',
  },
  freeEntitlements: [
    {
      itemEn: '2 Sets of Regular Academic Uniform',
      itemHi: '२ सेट नियमित शैक्षणिक गणवेश (बालक: क्रीम शर्ट + मैरून पैंट | बालिका: गुलाबी कुर्ता + सलवार)',
      qty: '2 Sets / Year',
    },
    {
      itemEn: '1 Official Deep Maroon Tie with Crest (Boys)',
      itemHi: '१ आधिकारिक मैरून टाई (लोगो सहित, छात्रों हेतु)',
      qty: '1 Pc',
    },
    {
      itemEn: '1 Set House Sports Tracksuit & T-Shirt',
      itemHi: '१ सेट सदन खेलकूद ट्रैकसूट एवं टी-शर्ट',
      qty: '1 Set / Year',
    },
    {
      itemEn: '1 Heavy Woolen Winter Sweater / Cardigan',
      itemHi: '१ भारी ऊनी शीतकालीन स्वेटर / कार्डिगन',
      qty: '1 Pc / Year',
    },
    {
      itemEn: '2 Pairs of Shoes (1 Black Formal + 1 White Sports)',
      itemHi: '२ जोड़ी जूते (१ जोड़ी काले लेदर + १ जोड़ी सफेद स्पोर्ट्स)',
      qty: '2 Pairs / Year',
    },
    {
      itemEn: '4 Pairs of Cotton School Socks',
      itemHi: '४ जोड़ी सूती मोजे',
      qty: '4 Pairs / Year',
    },
    {
      itemEn: '1 Heavy-Duty School Backpack',
      itemHi: '१ मजबूत विद्यालय बैग',
      qty: '1 Set / Year',
    },
  ],
};

