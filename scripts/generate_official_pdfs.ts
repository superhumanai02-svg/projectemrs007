import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PDFDocument, StandardFonts, rgb, PDFFont, PDFPage } from 'pdf-lib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UPLOADS = path.join(ROOT_DIR, 'public/uploads');
const DATA_UPLOADS = path.join(ROOT_DIR, 'data/uploads');
const LOGO_PATH = path.join(ROOT_DIR, 'public/emrs-logo.png');

if (!fs.existsSync(PUBLIC_UPLOADS)) fs.mkdirSync(PUBLIC_UPLOADS, { recursive: true });
if (!fs.existsSync(DATA_UPLOADS)) fs.mkdirSync(DATA_UPLOADS, { recursive: true });

interface CircularData {
  filename: string;
  memoNo: string;
  date: string;
  category: string;
  title: string;
  summary: string;
  sections: { title: string; paragraphs: string[]; table?: { headers: string[]; rows: string[][] } }[];
  issuedBy: string;
  designation: string;
  copyTo: string[];
}

function sanitizeAscii(text: string): string {
  return text
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/सक्षम शनिवार/g, 'Saksham Saturday')
    .replace(/छात्र शिकायत पेटी/g, 'Student Grievance Box')
    .replace(/सा विद्या या विमुक्तये/g, 'Sa Vidya Ya Vimuktaye')
    .replace(/[^\x00-\x7F]/g, '');
}

function wrapText(text: string, maxWidth: number, fontSize: number, font: PDFFont): string[] {
  const clean = sanitizeAscii(text);
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const width = font.widthOfTextAtSize(testLine, fontSize);
    if (width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

async function buildOfficialCircularPdf(data: CircularData): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontOblique = await doc.embedFont(StandardFonts.HelveticaOblique);

  let logoImage: any = null;
  if (fs.existsSync(LOGO_PATH)) {
    const logoBytes = fs.readFileSync(LOGO_PATH);
    logoImage = await doc.embedPng(logoBytes);
  }

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  let currentPage!: PDFPage;
  let y = 0;
  let pageNumber = 0;

  function addNewPage(isFirstPage = false) {
    pageNumber++;
    currentPage = doc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;

    // Draw header
    if (isFirstPage) {
      // Top Green Header Banner with Gold Trim
      currentPage.drawRectangle({
        x: margin,
        y: y - 68,
        width: contentWidth,
        height: 72,
        color: rgb(0.06, 0.16, 0.12), // Deep forest green
      });

      currentPage.drawRectangle({
        x: margin,
        y: y - 72,
        width: contentWidth,
        height: 4,
        color: rgb(0.85, 0.61, 0.15), // Gold accent
      });

      // Embed Official EMRS Logo
      if (logoImage) {
        currentPage.drawImage(logoImage, {
          x: margin + 10,
          y: y - 62,
          width: 58,
          height: 58,
        });
      }

      const textStartX = margin + 78;
      currentPage.drawText('NATIONAL EDUCATION SOCIETY FOR TRIBAL STUDENTS (NESTS)', {
        x: textStartX,
        y: y - 18,
        size: 9.5,
        font: fontBold,
        color: rgb(0.85, 0.61, 0.15),
      });

      currentPage.drawText('Ministry of Tribal Affairs, Government of India', {
        x: textStartX,
        y: y - 30,
        size: 8.5,
        font: fontRegular,
        color: rgb(0.95, 0.95, 0.95),
      });

      currentPage.drawText('EKLAVYA MODEL RESIDENTIAL SCHOOL (EMRS) SHAHPUR', {
        x: textStartX,
        y: y - 44,
        size: 11,
        font: fontBold,
        color: rgb(1, 1, 1),
      });

      currentPage.drawText('District Betul, Madhya Pradesh - 460440 | CBSE Aff. No: 1020008 | School Code: 52009', {
        x: textStartX,
        y: y - 58,
        size: 7.5,
        font: fontRegular,
        color: rgb(0.78, 0.88, 0.82),
      });

      y -= 88;

      // Letterhead Metadata Bar
      currentPage.drawRectangle({
        x: margin,
        y: y - 26,
        width: contentWidth,
        height: 26,
        color: rgb(0.95, 0.93, 0.89),
      });

      currentPage.drawText(`CIRCULAR / MEMO NO: ${data.memoNo}`, {
        x: margin + 10,
        y: y - 17,
        size: 8.5,
        font: fontBold,
        color: rgb(0.1, 0.15, 0.12),
      });

      currentPage.drawText(`DATE: ${data.date}`, {
        x: margin + contentWidth - 110,
        y: y - 17,
        size: 8.5,
        font: fontBold,
        color: rgb(0.1, 0.15, 0.12),
      });

      y -= 38;

      // Category & Target
      currentPage.drawText(`CLASSIFICATION: [${data.category.toUpperCase()}]`, {
        x: margin,
        y,
        size: 8,
        font: fontBold,
        color: rgb(0.78, 0.35, 0.2),
      });
      y -= 16;

      // Subject Box
      currentPage.drawText('SUBJECT / OFFICIAL NOTIFICATION:', {
        x: margin,
        y,
        size: 9.5,
        font: fontBold,
        color: rgb(0.08, 0.21, 0.16),
      });
      y -= 14;

      const titleLines = wrapText(data.title, contentWidth - 15, 10, fontBold);
      for (const line of titleLines) {
        currentPage.drawText(line, {
          x: margin + 5,
          y,
          size: 10,
          font: fontBold,
          color: rgb(0.1, 0.12, 0.1),
        });
        y -= 13;
      }
      y -= 6;

      // Summary Box
      if (data.summary) {
        const summaryLines = wrapText(`Executive Summary: ${data.summary}`, contentWidth - 24, 8.5, fontRegular);
        const boxHeight = summaryLines.length * 12 + 16;
        currentPage.drawRectangle({
          x: margin,
          y: y - boxHeight,
          width: contentWidth,
          height: boxHeight,
          color: rgb(0.96, 0.95, 0.93),
          borderColor: rgb(0.85, 0.61, 0.15),
          borderWidth: 1,
        });

        // Left accent bar
        currentPage.drawRectangle({
          x: margin,
          y: y - boxHeight,
          width: 4,
          height: boxHeight,
          color: rgb(0.78, 0.35, 0.2),
        });

        let sumY = y - 14;
        for (const sLine of summaryLines) {
          currentPage.drawText(sLine, {
            x: margin + 12,
            y: sumY,
            size: 8.5,
            font: fontRegular,
            color: rgb(0.15, 0.2, 0.18),
          });
          sumY -= 12;
        }
        y -= boxHeight + 14;
      }
    } else {
      // Continuation Header on Subsequent Pages
      currentPage.drawRectangle({
        x: margin,
        y: y - 24,
        width: contentWidth,
        height: 24,
        color: rgb(0.06, 0.16, 0.12),
      });

      if (logoImage) {
        currentPage.drawImage(logoImage, {
          x: margin + 5,
          y: y - 21,
          width: 18,
          height: 18,
        });
      }

      currentPage.drawText('EMRS SHAHPUR (NESTS) | OFFICIAL CIRCULAR CONTINUATION', {
        x: margin + 30,
        y: y - 16,
        size: 8,
        font: fontBold,
        color: rgb(0.85, 0.61, 0.15),
      });

      currentPage.drawText(`MEMO: ${data.memoNo}`, {
        x: margin + contentWidth - 140,
        y: y - 16,
        size: 7.5,
        font: fontRegular,
        color: rgb(0.95, 0.95, 0.95),
      });

      y -= 38;
    }
  }

  // Helper to ensure enough space on page or create a new page
  function ensureSpace(neededHeight: number) {
    if (y - neededHeight < 80) {
      addNewPage(false);
    }
  }

  // Initialize Page 1
  addNewPage(true);

  // Render Sections
  for (const section of data.sections) {
    ensureSpace(35);
    // Section Header
    currentPage.drawRectangle({
      x: margin,
      y: y - 18,
      width: contentWidth,
      height: 18,
      color: rgb(0.92, 0.95, 0.93),
    });

    currentPage.drawText(sanitizeAscii(section.title), {
      x: margin + 8,
      y: y - 13,
      size: 9,
      font: fontBold,
      color: rgb(0.08, 0.21, 0.16),
    });
    y -= 26;

    // Section Paragraphs
    for (const paragraph of section.paragraphs) {
      const pLines = wrapText(paragraph, contentWidth - 10, 8.5, fontRegular);
      for (const pLine of pLines) {
        ensureSpace(14);
        currentPage.drawText(pLine, {
          x: margin + 6,
          y,
          size: 8.5,
          font: fontRegular,
          color: rgb(0.12, 0.14, 0.12),
        });
        y -= 12.5;
      }
      y -= 5;
    }

    // Section Table if present
    if (section.table) {
      const { headers, rows } = section.table;
      const colWidth = contentWidth / headers.length;
      ensureSpace(headers.length * 20 + 30);

      // Header row
      currentPage.drawRectangle({
        x: margin,
        y: y - 16,
        width: contentWidth,
        height: 16,
        color: rgb(0.14, 0.35, 0.26),
      });

      for (let c = 0; c < headers.length; c++) {
        currentPage.drawText(sanitizeAscii(headers[c]), {
          x: margin + c * colWidth + 6,
          y: y - 12,
          size: 8,
          font: fontBold,
          color: rgb(1, 1, 1),
        });
      }
      y -= 18;

      // Data rows
      for (let r = 0; r < rows.length; r++) {
        ensureSpace(16);
        const isEven = r % 2 === 0;
        currentPage.drawRectangle({
          x: margin,
          y: y - 15,
          width: contentWidth,
          height: 15,
          color: isEven ? rgb(0.97, 0.96, 0.94) : rgb(1, 1, 1),
          borderColor: rgb(0.85, 0.85, 0.85),
          borderWidth: 0.5,
        });

        for (let c = 0; c < rows[r].length; c++) {
          currentPage.drawText(sanitizeAscii(rows[r][c]), {
            x: margin + c * colWidth + 6,
            y: y - 11,
            size: 7.5,
            font: fontRegular,
            color: rgb(0.15, 0.15, 0.15),
          });
        }
        y -= 15;
      }
      y -= 10;
    }
  }

  // End of Document: Signatory and Copy To Block
  ensureSpace(130);

  currentPage.drawLine({
    start: { x: margin, y },
    end: { x: margin + contentWidth, y },
    thickness: 1,
    color: rgb(0.85, 0.61, 0.15),
  });
  y -= 16;

  // Copy Forwarded To (Left Side)
  currentPage.drawText('Copy forwarded for information and necessary compliance to:', {
    x: margin,
    y,
    size: 7.5,
    font: fontBold,
    color: rgb(0.2, 0.25, 0.22),
  });
  y -= 11;

  for (let i = 0; i < data.copyTo.length; i++) {
    currentPage.drawText(`${i + 1}. ${data.copyTo[i]}`, {
      x: margin + 8,
      y,
      size: 7,
      font: fontRegular,
      color: rgb(0.3, 0.35, 0.32),
    });
    y -= 10;
  }

  // Signatory Block (Right Side)
  const sigBoxX = margin + contentWidth - 190;
  const sigBoxY = y + 25;

  currentPage.drawRectangle({
    x: sigBoxX,
    y: sigBoxY - 50,
    width: 190,
    height: 58,
    color: rgb(0.95, 0.97, 0.95),
    borderColor: rgb(0.2, 0.5, 0.3),
    borderWidth: 0.8,
  });

  currentPage.drawText('DIGITALLY VERIFIED OFFICIAL CIRCULAR', {
    x: sigBoxX + 10,
    y: sigBoxY - 12,
    size: 6.5,
    font: fontBold,
    color: rgb(0.15, 0.55, 0.35),
  });

  currentPage.drawText(`Sd/- ${data.issuedBy}`, {
    x: sigBoxX + 10,
    y: sigBoxY - 26,
    size: 8.5,
    font: fontBold,
    color: rgb(0.08, 0.21, 0.16),
  });

  currentPage.drawText(data.designation, {
    x: sigBoxX + 10,
    y: sigBoxY - 37,
    size: 7.5,
    font: fontRegular,
    color: rgb(0.3, 0.35, 0.32),
  });

  currentPage.drawText('Eklavya Model Residential School, Shahpur', {
    x: sigBoxX + 10,
    y: sigBoxY - 47,
    size: 7,
    font: fontRegular,
    color: rgb(0.4, 0.45, 0.42),
  });

  // Stamp circle indicator
  currentPage.drawCircle({
    x: sigBoxX + 165,
    y: sigBoxY - 30,
    size: 14,
    borderColor: rgb(0.15, 0.55, 0.35),
    borderWidth: 1,
  });
  currentPage.drawText('SEAL', {
    x: sigBoxX + 156,
    y: sigBoxY - 33,
    size: 6,
    font: fontBold,
    color: rgb(0.15, 0.55, 0.35),
  });

  // Footer on all pages
  const totalPages = doc.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const page = doc.getPage(i);
    page.drawLine({
      start: { x: margin, y: 35 },
      end: { x: margin + contentWidth, y: 35 },
      thickness: 0.6,
      color: rgb(0.8, 0.8, 0.8),
    });

    page.drawText('EKLAVYA MODEL RESIDENTIAL SCHOOL SHAHPUR (BETUL) • NESTS OFFICIAL GAZETTE', {
      x: margin,
      y: 24,
      size: 6.5,
      font: fontRegular,
      color: rgb(0.45, 0.5, 0.48),
    });

    page.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: margin + contentWidth - 55,
      y: 24,
      size: 7,
      font: fontBold,
      color: rgb(0.2, 0.25, 0.22),
    });
  }

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}

// Full Official Circular Definitions
const CIRCULARS: CircularData[] = [
  {
    filename: 'SAKSHAM_SATURDAY_1793417224376_ef4sh.pdf',
    memoNo: 'NESTS/H-2/12/CAC/2025-26/1842',
    date: '01 June 2026',
    category: 'Admissions & Academic Reforms',
    title: 'Implementation of "10 Bagless Days" through "Saksham Saturday" (सक्षम शनिवार) in EMRSs and submission of monthly report thereof – reg.',
    summary: 'Pursuant to NEP 2020 guidelines, EMRS Shahpur hereby institutes "Saksham Saturday" as dedicated 10 Bagless Days for Classes VI to VIII. Students will participate in experiential learning, tribal crafts, environmental projects, and digital literacy without academic bag burden.',
    sections: [
      {
        title: '1.0 Background and NEP 2020 Policy Framework',
        paragraphs: [
          'In accordance with Paragraph 4.26 of the National Education Policy (NEP) 2020, every student will take a fun 10-day bagless period sometime during Grades 6-8, where they intern with local vocational experts such as potters, artists, agriculturists, and electricians.',
          'The National Education Society for Tribal Students (NESTS), Ministry of Tribal Affairs, has formulated "Saksham Saturday" (सक्षम शनिवार) to provide tribal students with meaningful, context-rich experiential learning outside textbook boundaries.',
          'This notification outlines the standard operating procedures, monthly thematic calendar, and mandatory monitoring protocol for EMRS Shahpur.',
        ],
      },
      {
        title: '2.0 Monthly Implementation Schedule & Timetable',
        paragraphs: [
          'Saksham Saturday shall be observed on the 2nd and 4th Saturdays of every academic month from July through February (totaling 10 days in the session).',
          'On these designated days, students of Classes VI, VII, and VIII will NOT carry school bags or textbooks to classrooms. The standard academic period timetable is suspended in favor of modular workshop blocks.',
        ],
        table: {
          headers: ['Month', 'Theme / Core Area', 'Key Activity & Venue', 'Lead Faculty'],
          rows: [
            ['July', 'Tribal Heritage & Crafts', 'Bamboo Craft & Clay Terracotta (Art Lab)', 'Craft Instructor & Art Master'],
            ['August', 'Environmental Stewardship', 'Medicinal Herbal Garden & Tree Census', 'Eco-Club Incharge & PGT Biology'],
            ['September', 'Vocational Electrical/Carpentry', 'Domestic Electrical Repair & Tool Safety', 'Work Experience Teacher'],
            ['October', 'Science in Daily Life', 'Water Testing, Soil pH & Rainwater Model', 'TGT Science & ATL Coordinator'],
            ['November', 'Indigenous Tribal Sports', 'Archery, Gendi, Tug of War & Yoga', 'PET (Male/Female)'],
            ['December', 'Digital Literacy & AI Lab', 'Basic Coding, Robotics & Atal Tinkering', 'PGT Computer Science'],
            ['January', 'Life Skills & Civic Literacy', 'Disaster Mock Drill, First Aid, Banking', 'NSS Coordinator & Staff Nurse'],
            ['February', 'Exhibition & Cultural Gala', 'Bagless Project Showcase for Parents', 'Vice Principal & All Mentors'],
          ],
        },
      },
      {
        title: '3.0 Age-Appropriate Activity Guidelines by Grade Level',
        paragraphs: [
          'Grade VI (Foundational Exploration): Orientation to local flora & fauna, paper mache, storytelling of Gond & Korku folklore, waste segregation, and campus orientation.',
          'Grade VII (Hands-on Technical Exposure): Basic electronics, multimeter usage, household carpentry, nutritional culinary arts using millets (Shree Anna), and organic composting.',
          'Grade VIII (Applied Vocational Mentorship): Visit to local tribal handloom cooperatives, Krishi Vigyan Kendra (KVK) Betul, digital photography, and introduction to computer spreadsheets.',
        ],
      },
      {
        title: '4.0 Assessment Protocol & Monthly NESTS Reporting',
        paragraphs: [
          'No formal written pen-and-paper tests or numerical marks shall be awarded on Saksham Saturdays.',
          'Assessment shall be entirely holistic, continuous, and qualitative, recorded in the CBSE Holistic Progress Card (HPC) across self-reflection, peer review, and teacher rubric scores.',
          'The School Coordinator shall compile a 2-page monthly consolidated photo-documentation report including attendance counts, student feedback, and uploaded to the NESTS PRASHAST/MIS portal by the 5th of every succeeding month without fail.',
        ],
      },
      {
        title: '5.0 Constitution of School Level Monitoring Committee',
        paragraphs: [
          'The monitoring committee for Saksham Saturday comprises: (1) Principal - Chairperson, (2) Vice Principal - Member Secretary, (3) Academic Incharge - Member, (4) Craft & PET Teachers - Field Coordinators, (5) Head Boy & Head Girl - Student Representatives.',
        ],
      },
    ],
    issuedBy: 'Principal & Head of Institution',
    designation: 'Principal, EMRS Shahpur, Betul',
    copyTo: [
      'The Commissioner, NESTS, Ministry of Tribal Affairs, New Delhi',
      'The Secretary, MPSARAS, Bhopal (M.P.)',
      'District Collector & Chairman Vidyalaya Management Committee, Betul',
      'Assistant Commissioner, Tribal Development Department, Betul',
      'All Faculty Members, Hostel Wardens & Student Notice Boards',
    ],
  },
  {
    filename: 'nests_circular_129_2025_26.pdf',
    memoNo: 'NESTS/NESTS-Circulars/129/2025-26',
    date: '31 August 2026',
    category: 'Administration & Infrastructure',
    title: 'Installation of Mandatory Functional Landline Telephone and Dedicated Internet Computer in Principal Chamber – reg.',
    summary: 'Administrative directive from NESTS instructing all EMRSs to ensure immediate installation and 24x7 upkeep of a dedicated landline telephone connection and computer system with broadband in the Principal Chamber for uninterrupted official communication.',
    sections: [
      {
        title: '1.0 Administrative Directive & Rationale',
        paragraphs: [
          'During recent state-level administrative review meetings convened by the Ministry of Tribal Affairs, it was observed that several EMRSs experience avoidable communication lags during emergency coordination, board exam monitoring, and virtual review meetings due to reliance solely on mobile networks.',
          'To institutionalize seamless, robust, and permanent communication channels, the competent authority has mandated the establishment of functional landline telephony and dedicated computer infrastructure in the Principal Chamber of every EMRS.',
        ],
      },
      {
        title: '2.0 Mandatory Requirements & Specifications',
        paragraphs: [
          '1. Landline Telephone: A reliable landline telephone connection (BSNL / MTNL / Registered Telecom Provider) must be operational with caller ID and intercom extension to administrative office.',
          '2. Dedicated Desktop Workstation: One high-speed core-i5/i7 computer workstation with dual display, UPS backup (minimum 2 hours), webcam, headset, and laser multifunction printer.',
          '3. High-Speed Broadband Connectivity: Dedicated wired optic fiber internet connection with a minimum symmetric speed of 100 Mbps, static IP, and failover cellular 4G/5G router.',
          '4. Telephone Directory Display: The official landline phone number shall be prominently displayed on the institution entry board, official letterheads, website, and shared with District Administration.',
        ],
      },
      {
        title: '3.0 Timeline & Compliance Certification',
        paragraphs: [
          'All procurement and installation procedures must be concluded strictly within fifteen (15) working days from the date of issuance of this circular.',
          'A certificate of compliance signed by the Principal along with the assigned landline phone number must be transmitted via email to nests-admin@gov.in and mpsaras@mp.gov.in.',
        ],
      },
    ],
    issuedBy: 'Joint Secretary (Administration), NESTS',
    designation: 'NESTS, Ministry of Tribal Affairs, New Delhi',
    copyTo: [
      'All Principals of Eklavya Model Residential Schools across India',
      'The Director / Secretary, All State Tribal Development Societies',
      'Office of the Union Minister for Tribal Affairs, New Delhi',
      'Administrative Officer, EMRS Shahpur',
    ],
  },
  {
    filename: 'GRIEVANCE_BOX_1793416925655_zfrfl.pdf',
    memoNo: 'NESTS/H-1/NESTS-Circulars/142/2025-26',
    date: '24 August 2026',
    category: 'Student Welfare & Child Safety',
    title: 'Guidelines for Installation, Operation and Monitoring of Student Grievance Box in Eklavya Model Residential Schools (EMRSs) – reg.',
    summary: 'Statutory guidelines under POCSO and RTE Act for establishment of secure, confidential Student Grievance Boxes in campus and residential hostels, constitution of Redressal Committee, and prompt weekly disposal mechanism.',
    sections: [
      {
        title: '1.0 Objective & Child Rights Protection',
        paragraphs: [
          'In alignment with the Protection of Children from Sexual Offences (POCSO) Act 2012, RTE Act 2009, and NCPCR directives, NESTS mandates the establishment of an accessible, confidential, and tamper-proof Student Grievance Redressal Mechanism in all residential schools.',
          'The objective is to provide every student a fear-free platform to express grievances related to academic difficulties, hostel amenities, mess food quality, emotional well-being, or any instance of bullying/harassment.',
        ],
      },
      {
        title: '2.0 Installation Protocols & Specifications',
        paragraphs: [
          '1. Dual Key Secure Metal Box: Heavy gauge steel box painted in distinctive golden-yellow with bold bilingual labeling ("छात्र शिकायत पेटी / Student Grievance Box").',
          '2. Strategic Placement: Installed at two prominent yet discreet locations: (a) Outside the Academic Library / Reading Hall, (b) Inside Boys and Girls Residential Hostel Common Rooms away from direct CCTV blind spots to preserve student anonymity.',
          '3. Anonymous Submission: Students may submit handwritten complaints without mentioning their name or roll number if they choose anonymity.',
        ],
      },
      {
        title: '3.0 Grievance Redressal Committee & Review Schedule',
        paragraphs: [
          'The Grievance Box shall be unlocked strictly every Monday at 10:00 AM in the presence of at least three committee members.',
          'The committee comprises: (1) Principal (Chairperson), (2) Senior Woman Teacher (Member Secretary), (3) Senior House Master, (4) Staff Nurse, (5) Head Boy and Head Girl.',
          'Action Taken Reports (ATR): Every grievance must be examined within 48 hours, resolved within 5 working days, and logged into the Confidential Grievance Register for periodic Collectorate audit.',
        ],
      },
    ],
    issuedBy: 'Principal & Chairperson, Child Safety Cell',
    designation: 'EMRS Shahpur, Betul (M.P.)',
    copyTo: [
      'District Child Protection Officer (DCPO), Betul',
      'Child Welfare Committee (CWC), Betul',
      'The Secretary, MPSARAS, Bhopal',
      'All Hostel Wardens, Caretakers & Student Notice Boards',
    ],
  },
  {
    filename: '1787908891_1793417595595_mrtys.pdf',
    memoNo: 'NESTS/Admin/MUS/388/2022-23/487',
    date: '31 October 2026',
    category: 'Sports & Cultural Excellence',
    title: 'Establishment and Functioning of School Music Band in Eklavya Model Residential Schools (EMRS) – reg.',
    summary: 'Standard operating guidelines for establishing an official 35-piece Brass & Pipe School Music Band in EMRS Shahpur, instrument procurement norms, student selection, and parade drill training.',
    sections: [
      {
        title: '1.0 Introduction and Cultural Mission',
        paragraphs: [
          'Music and band drills cultivate high discipline, rhythmic coordination, team spirit, leadership, and emotional balance among residential students. EMRS students have immense natural musical talent that deserves professional training and national platform.',
          'NESTS has sanctioned capital grant for full marching band instrumentation and professional coaching across all functional EMRSs.',
        ],
      },
      {
        title: '2.0 Band Composition & Instrumentation',
        paragraphs: [
          'The school band will consist of 35 dedicated cadets (18 Boys, 17 Girls) drawn from Classes VII to XI, structured as follows:',
          '• Percussion Section: 2 Bass Drums, 4 Side / Snare Drums, 2 Tenor Drums, 2 Pairs of Brass Cymbals.',
          '• Brass & Wind Section: 6 Trumpets / Bugles, 4 Cornets, 2 Trombones, 1 Euphonium, 4 Flutes / Fifes.',
          '• Band Master & Drum Major: 2 Student Leaders with ceremonial maces and custom band regalia.',
        ],
      },
      {
        title: '3.0 Training Schedule & Ceremonial Parade Participation',
        paragraphs: [
          'Training drills will be conducted four days a week (Tuesday, Thursday, Friday, Saturday) from 05:30 PM to 06:30 PM under the joint mentorship of the Music Teacher and Physical Education Teacher (PET).',
          'The Band will lead ceremonial parades during Independence Day, Republic Day, EMRS National Cultural Fest, Betul District March Past, and Annual Sports Day.',
        ],
      },
    ],
    issuedBy: 'Principal & Cultural Affairs Incharge',
    designation: 'EMRS Shahpur, Dist. Betul',
    copyTo: [
      'The Commissioner, NESTS, New Delhi',
      'MPSARAS State Cultural Coordinator, Bhopal',
      'District Youth Welfare & Sports Officer, Betul',
      'Music Teacher & PET Incharge, EMRS Shahpur',
    ],
  },
  {
    filename: 'EMRSST_2026_Waiting_List_Verification.pdf',
    memoNo: 'EMRS/SHP/BTL/2026/ADM-104',
    date: '26 August 2026',
    category: 'Admissions 2026–27',
    title: 'EMRSST 2026–27 Second Waiting List & Physical Document Verification for Class VI & Lateral Entry Class IX',
    summary: 'Official notification regarding publication of the Second Merit Waiting List for Class VI and Class IX admissions. Shortlisted tribal candidates must appear for physical document verification at the Administrative Block.',
    sections: [
      {
        title: '1.0 Provisional Allotment Notice',
        paragraphs: [
          'Pursuant to the centralized online merit lists issued by MPSARAS Bhopal for the EMRS Selection Test (EMRSST) 2026–27, the second provisional merit and waiting list is hereby released for unfilled ST quota seats (30 Boys and 30 Girls) in Class VI and Lateral Entry Class IX at EMRS Shahpur.',
          'Shortlisted students and their parents/guardians are directed to report in person between 10:00 AM and 04:00 PM on all working days prior to the final cutoff date.',
        ],
      },
      {
        title: '2.0 Mandatory Documents Required in Original + 2 Sets of Photocopies',
        paragraphs: [
          '1. M.P. Digital ST Caste Certificate issued by Sub-Divisional Officer (Revenue).',
          '2. Resident / Domicile Certificate of Madhya Pradesh.',
          '3. Previous Class Marksheet and Original Transfer Certificate (TC) with PEN number.',
          '4. Samagra Family ID and Member ID printout.',
          '5. Student and Parents Aadhaar Cards with linked active mobile number.',
          '6. Bank Passbook copy (student account or joint account with mother seeded with NPCI/DBT).',
          '7. Medical Fitness Certificate including Sickle Cell Anemia screening report from Government Civil Hospital.',
          '8. Six recent passport-size photographs in formal attire.',
        ],
      },
    ],
    issuedBy: 'Principal & Chairperson Admission Cell',
    designation: 'EMRS Shahpur, Betul (M.P.)',
    copyTo: [
      'District Collector & Chairman VMC, Betul',
      'Assistant Commissioner Tribal Development, Betul',
      'School Admission Notice Board & Official Website',
    ],
  },
  {
    filename: 'Term1_Assessment_Datesheet_2026.pdf',
    memoNo: 'EMRS/SHP/BTL/2026/EXAM-089',
    date: '01 September 2026',
    category: 'CBSE Academic & Examinations',
    title: 'Half-Yearly Assessment (Term-I) Date Sheet & Practical Lab Schedule for Classes VI to XII – Session 2026–27',
    summary: 'Comprehensive examination schedule, practical laboratory timetable, syllabus weightage, and guidelines for CBSE Term-I examinations commencing September 07, 2026.',
    sections: [
      {
        title: '1.0 General Examination Instructions',
        paragraphs: [
          'The Term-I Half-Yearly Theory Examinations for Classes VI through XII will be conducted in the Morning Shift from 08:30 AM to 11:30 AM in the Academic Block Examination Halls.',
          'Reporting time is strictly 08:00 AM. 15 minutes of mandatory reading time (08:15 AM to 08:30 AM) will be provided prior to writing.',
          'Mobile phones, programmable calculators, smart watches, and unauthorized stationery are strictly prohibited inside examination centers.',
        ],
      },
      {
        title: '2.0 Theory Examination Schedule (Classes IX to XII)',
        paragraphs: [
          'Date: 07.09.2026 (Monday) - English Core / Communicative (All Streams)',
          'Date: 09.09.2026 (Wednesday) - Mathematics / Applied Mathematics / Hindi Core',
          'Date: 11.09.2026 (Friday) - Physics / Accountancy / Political Science',
          'Date: 14.09.2026 (Monday) - Chemistry / Business Studies / History',
          'Date: 16.09.2026 (Wednesday) - Biology / Computer Science (083) / Economics',
          'Date: 18.09.2026 (Friday) - Physical Education / Informatics Practices (065)',
        ],
      },
    ],
    issuedBy: 'Controller of Examinations (CBSE Cell)',
    designation: 'EMRS Shahpur, Betul',
    copyTo: [
      'All Examination Room Superintendents & Invigilators',
      'Hostel Wardens for Supervised Study Hours Enforcement',
      'Main Academic Notice Board',
    ],
  },
];

async function run() {
  console.log('Generating high-resolution official circular PDFs with real logo...');
  for (const circ of CIRCULARS) {
    try {
      const pdfBuffer = await buildOfficialCircularPdf(circ);
      const publicPath = path.join(PUBLIC_UPLOADS, circ.filename);
      const dataPath = path.join(DATA_UPLOADS, circ.filename);

      fs.writeFileSync(publicPath, pdfBuffer);
      fs.writeFileSync(dataPath, pdfBuffer);
      console.log(`Generated ${circ.filename}: ${pdfBuffer.length} bytes`);
    } catch (err) {
      console.error(`Error generating ${circ.filename}:`, err);
    }
  }
  console.log('Finished generating official circular PDFs!');
}

run();
