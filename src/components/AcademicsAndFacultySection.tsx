import React, { useState, useEffect } from 'react';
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
  Camera,
  Upload,
  X,
  Trash2,
  ShieldCheck,
  Loader2,
  Plus,
  Link as LinkIcon,
  Sparkles,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import {
  FACULTY_DATA,
  MANDATORY_DISCLOSURE_TABLES,
  Language,
} from '../data/schoolData';
import {
  loadAllFacultyPhotos,
  saveFacultyPhoto,
  deleteFacultyPhoto,
  optimizeToPassportPhoto,
  loadCustomFacultyMembers,
  saveCustomFacultyMember,
  deleteCustomFacultyMember,
  CustomFacultyMember,
  reloadAndRestoreAllPreviousPhotos,
  clearAllFacultyPhotos,
} from '../utils/photoStorage';

interface AcademicsAndFacultySectionProps {
  lang: Language;
  isAdmin: boolean;
  onOpenDisclosure: () => void;
}

const ACADEMIC_WINGS = [
  {
    id: 'middle',
    badge: 'CLASSES VI – VIII',
    titleEn: 'Middle Stage (Foundational & Preparatory)',
    titleHi: 'माध्यमिक विभाग (कक्षा ६ से ८)',
    icon: BookOpen,
    subjects: ['English (181)', 'Hindi (002)', 'Sanskrit (122)', 'CT & AI', 'Mathematics (041)', 'Integrated Science (086)', 'Social Science (087)', 'Coding & Art Education'],
    highlightEn: 'NEP 2020 Competency-Based Learning, Bridge Course for Rural Scholars & Compulsory Kabaddi/Sports.',
    highlightHi: 'नई शिक्षा नीति २०२० आधारित शिक्षण, ग्रामीण छात्रों हेतु विशेष ब्रिज कोर्स एवं बुनियादी भाषा कौशल।',
    intake: '60 Seats / Class (30 Boys + 30 Girls)',
  },
  {
    id: 'secondary',
    badge: 'CLASSES IX – X (CBSE)',
    titleEn: 'Secondary Board Wing',
    titleHi: 'हाईस्कूल बोर्ड विभाग (कक्षा ९ से १०)',
    icon: Cpu,
    subjects: ['English Lang & Lit (184)', 'Hindi Course-A (002)', 'Artificial intelligence (417) / Retail (401)/Sanskrit (122)', 'Mathematics Standard (041)', 'Science (086)', 'Social Science (087)', 'PAT (418)'],
    highlightEn: '100% CBSE Class X Board Pass Record with ICT Lab & NTSE/Olympiad Mentoring.',
    highlightHi: 'सीबीएसई कक्षा १०वीं में १००% परीक्षा परिणाम, आईसीटी लैब एवं ओलंपियाड मार्गदर्शन।',
    intake: '120 Enrolled Scholars',
  },
  {
    id: 'science',
    badge: 'CLASSES XI – XII (SCIENCE)',
    titleEn: 'Senior Secondary — Science Stream (PCM & PCB)',
    titleHi: 'उच्चतर माध्यमिक — विज्ञान संकाय (गणित एवं जीवविज्ञान)',
    icon: Microscope,
    subjects: ['Physics (042)', 'Chemistry (043)', 'Mathematics (041) / Biology (044)', 'English Core (301)', 'Computer Science (083) / HINDI(302)', 'PAT (845)'],
    highlightEn: 'Integrated Afternoon JEE (Main/Adv) & NEET-UG Coaching with Digital Smart Boards & Well-Equipped Labs.',
    highlightHi: 'दोपहर के सत्र में निःशुल्क जेईई (JEE) एवं नीट (NEET) कोचिंग तथा आधुनिक प्रयोगशालाएं।',
    intake: '40 Seats per Batch',
  },
  {
    id: 'humanities',
    badge: 'CLASSES XI – XII (ARTS & COMMERCE)',
    titleEn: 'Senior Secondary — Humanities & Commerce',
    titleHi: 'उच्चतर माध्यमिक — कला एवं वाणिज्य संकाय',
    icon: Globe,
    subjects: ['History (027)','Economics (030)', 'Geography (029)', 'Accountancy (055)', 'Business Studies (054)', 'Computer Science (083) / HINDI(302)', 'PAT (845)'],
    highlightEn: 'Foundation Coaching for Civil Services, State PSCs, CUET & Tribology Field Studies.',
    highlightHi: 'प्रतियोगी परीक्षाओं (UPSC/MPPSC/CUET) की पूर्व तैयारी एवं जनजातीय संस्कृति अनुसंधान।',
    intake: '40 Seats per Batch',
  },
];

export const AcademicsAndFacultySection: React.FC<AcademicsAndFacultySectionProps> = ({
  lang,
  isAdmin,
  onOpenDisclosure,
}) => {
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Permanently saved faculty photos map
  const [facultyPhotos, setFacultyPhotos] = useState<Record<string, string>>({});
  // Custom added faculty members
  const [customFaculty, setCustomFaculty] = useState<CustomFacultyMember[]>([]);
  // Tracking broken image loads per member id so layout never breaks
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  // Active inline photo editing state
  const [editingPhotoFor, setEditingPhotoFor] = useState<string | null>(null);
  const [photoUrlInput, setPhotoUrlInput] = useState<string>('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Add Faculty Member Modal State
  const [isAddFacultyOpen, setIsAddFacultyOpen] = useState<boolean>(false);
  const [addNameEn, setAddNameEn] = useState<string>('');
  const [addNameHi, setAddNameHi] = useState<string>('');
  const [addDesignation, setAddDesignation] = useState<string>('PGT Teacher');
  const [addDepartment, setAddDepartment] = useState<string>('Science & Mathematics');
  const [addSubject, setAddSubject] = useState<string>('');
  const [addQualification, setAddQualification] = useState<string>('');
  const [addExperience, setAddExperience] = useState<number>(3);
  const [addPhotoFile, setAddPhotoFile] = useState<File | null>(null);
  const [addPhotoUrl, setAddPhotoUrl] = useState<string>('');
  const [addPreviewUrl, setAddPreviewUrl] = useState<string | null>(null);
  const [isSubmittingAdd, setIsSubmittingAdd] = useState<boolean>(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Reloading & restore state
  const [isReloading, setIsReloading] = useState<boolean>(false);
  const [deleteConfirmMemberId, setDeleteConfirmMemberId] = useState<string | null>(null);
  const [clearAllConfirm, setClearAllConfirm] = useState<boolean>(false);

  useEffect(() => {
    if (!isAdmin) {
      setEditingPhotoFor(null);
      setIsAddFacultyOpen(false);
      setDeleteConfirmMemberId(null);
      setClearAllConfirm(false);
    }
  }, [isAdmin]);

  const handleReloadPreviousPhotos = async () => {
    setIsReloading(true);
    try {
      await reloadAndRestoreAllPreviousPhotos();
      const updatedPhotos = await loadAllFacultyPhotos();
      const updatedCustom = await loadCustomFacultyMembers();
      setFacultyPhotos(updatedPhotos);
      setCustomFaculty(updatedCustom);
      setImageErrors({});
      const count = Object.keys(updatedPhotos).length;
      showToast(
        lang === 'hi'
          ? `सफलतापूर्वक ${count} शिक्षकों के फोटो पुनः लोड किए गए!`
          : `Successfully reloaded ${count} faculty photos from permanent storage!`
      );
    } catch (err) {
      console.error('Failed to reload photos:', err);
      showToast(lang === 'hi' ? 'पुनः लोड करने में त्रुटि' : 'Error reloading photos');
    } finally {
      setIsReloading(false);
    }
  };

  const handleClearAllPhotos = async () => {
    setIsReloading(true);
    try {
      await clearAllFacultyPhotos();
      setFacultyPhotos({});
      setImageErrors({});
      showToast(
        lang === 'hi'
          ? 'संकाय वर्ग के सभी फोटो हटा दिए गए हैं। अब आप मैन्युअल रूप से नए फोटो अपलोड कर सकते हैं।'
          : 'All faculty photos removed. You can now manually upload permanent photos.'
      );
    } catch (err) {
      console.error('Error clearing photos:', err);
      showToast(lang === 'hi' ? 'फोटो हटाने में त्रुटि' : 'Error clearing photos');
    } finally {
      setIsReloading(false);
    }
  };

  // Load photos and custom faculty on mount & listen to broadcast events
  useEffect(() => {
    loadAllFacultyPhotos().then((photos) => {
      if (photos) {
        setFacultyPhotos(photos);
      }
    });

    loadCustomFacultyMembers().then((list) => {
      if (list) {
        setCustomFaculty(list);
      }
    });

    const handleFacultyUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<{
        facultyId: string;
        photoUrl: string | null;
        all?: Record<string, string>;
      }>;
      if (customEvent.detail?.all) {
        setFacultyPhotos(customEvent.detail.all);
      } else if (customEvent.detail?.facultyId) {
        const { facultyId, photoUrl } = customEvent.detail;
        setFacultyPhotos((prev) => {
          const next = { ...prev };
          if (photoUrl) next[facultyId] = photoUrl;
          else delete next[facultyId];
          return next;
        });
        setImageErrors((prev) => ({ ...prev, [facultyId]: false }));
      }
    };

    const handleCustomFacultyUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<CustomFacultyMember[]>;
      if (customEvent.detail) {
        setCustomFaculty(customEvent.detail);
      }
    };

    window.addEventListener('emrs_faculty_photos_updated', handleFacultyUpdated);
    window.addEventListener('emrs_custom_faculty_updated', handleCustomFacultyUpdated);

    return () => {
      window.removeEventListener('emrs_faculty_photos_updated', handleFacultyUpdated);
      window.removeEventListener('emrs_custom_faculty_updated', handleCustomFacultyUpdated);
    };
  }, []);

  // Upload and permanently save passport photo
  const handleFileUpload = async (facultyId: string, file: File) => {
    if (!file) return;
    setProcessingId(facultyId);
    try {
      const passportDataUrl = await optimizeToPassportPhoto(file);
      const savedUrl = await saveFacultyPhoto(facultyId, passportDataUrl);
      setFacultyPhotos((prev) => ({ ...prev, [facultyId]: savedUrl }));
      setImageErrors((prev) => ({ ...prev, [facultyId]: false }));
      setEditingPhotoFor(null);
      setPhotoUrlInput('');
      showToast(
        lang === 'hi'
          ? 'पासपोर्ट फोटो सर्वर एवं पोर्टल पर स्थायी रूप से सुरक्षित!'
          : 'Passport photo permanently saved to server & portal!'
      );
    } catch (err) {
      console.error('Failed to process photo:', err);
      showToast(lang === 'hi' ? 'त्रुटि: फोटो अपलोड विफल' : 'Error uploading photo');
    } finally {
      setProcessingId(null);
    }
  };

  // Permanently save custom image URL
  const handleUrlSubmit = async (facultyId: string) => {
    if (!photoUrlInput.trim()) return;
    const url = photoUrlInput.trim();
    setProcessingId(facultyId);
    try {
      const savedUrl = await saveFacultyPhoto(facultyId, url);
      setFacultyPhotos((prev) => ({ ...prev, [facultyId]: savedUrl }));
      setImageErrors((prev) => ({ ...prev, [facultyId]: false }));
      setEditingPhotoFor(null);
      setPhotoUrlInput('');
      showToast(
        lang === 'hi'
          ? 'फोटो यूआरएल सर्वर एवं पोर्टल पर स्थायी रूप से सुरक्षित!'
          : 'Photo URL permanently saved to server & portal!'
      );
    } catch (err) {
      console.error('Failed to save URL photo:', err);
      showToast(lang === 'hi' ? 'त्रुटि: फोटो सहेजने में विफल' : 'Error saving photo');
    } finally {
      setProcessingId(null);
    }
  };

  // Remove photo (allows clearing and setting a new one)
  const handleRemovePhoto = async (facultyId: string) => {
    await deleteFacultyPhoto(facultyId);
    setFacultyPhotos((prev) => {
      const updated = { ...prev };
      delete updated[facultyId];
      return updated;
    });
    setImageErrors((prev) => ({ ...prev, [facultyId]: false }));
    setEditingPhotoFor(null);
    setPhotoUrlInput('');
    showToast(
      lang === 'hi'
        ? 'फोटो हटा दी गई एवं मूल अवस्था में पुनर्स्थापित की गई।'
        : 'Photo removed and reset to default.'
    );
  };

  // Add new faculty member submit
  const handleAddFacultySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addNameEn.trim()) return;

    setIsSubmittingAdd(true);
    try {
      let finalPhoto = addPreviewUrl || addPhotoUrl.trim() || undefined;
      if (addPhotoFile) {
        finalPhoto = await optimizeToPassportPhoto(addPhotoFile);
      }

      const newId = `faculty-${Date.now()}`;
      const newMember: CustomFacultyMember = {
        id: newId,
        name: addNameEn.trim(),
        nameHi: addNameHi.trim() || addNameEn.trim(),
        designation: addDesignation.trim(),
        department: addDepartment,
        subject: addSubject.trim() || undefined,
        qualification: addQualification.trim() || 'Graduate / B.Ed.',
        experienceYears: Number(addExperience) || 0,
        photoUrl: finalPhoto,
        isCustom: true,
        createdAt: Date.now(),
      };

      await saveCustomFacultyMember(newMember);

      if (finalPhoto) {
        setFacultyPhotos((prev) => ({ ...prev, [newId]: finalPhoto! }));
      }

      setIsAddFacultyOpen(false);
      // Reset form
      setAddNameEn('');
      setAddNameHi('');
      setAddSubject('');
      setAddQualification('');
      setAddExperience(3);
      setAddPhotoFile(null);
      setAddPhotoUrl('');
      setAddPreviewUrl(null);

      showToast(
        lang === 'hi'
          ? 'नया शिक्षक / कर्मचारी सर्वर पर स्थायी रूप से जोड़ दिया गया!'
          : 'New faculty member permanently added to portal directory!'
      );
    } catch (err) {
      console.error('Failed to add faculty member:', err);
      showToast(lang === 'hi' ? 'त्रुटि: सहेजने में विफल' : 'Error adding faculty member');
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const handleDeleteCustomFaculty = async (memberId: string) => {
    setDeleteConfirmMemberId(null);
    await deleteCustomFacultyMember(memberId);
    showToast(
      lang === 'hi'
        ? 'संकाय सदस्य निर्देशिका से हटा दिया गया।'
        : 'Faculty member removed from directory.'
    );
  };

  const departments = [
    'All',
    'Administration',
    'Computer Science',
    'Science & Mathematics',
    'Humanities & Commerce',
    'Languages',
    'Sports & Residential',
  ];

  const normalizeDept = (dept: string) => {
    if (dept.includes('Admin')) return 'Administration';
    if (dept.includes('Computer') || dept.includes('ICT')) return 'Computer Science';
    if (dept.includes('Science') || dept.includes('Math')) return 'Science & Mathematics';
    if (dept.includes('Commerce') || dept.includes('Humanities') || dept.includes('Social')) return 'Humanities & Commerce';
    if (dept.includes('Language') || dept.includes('Hindi') || dept.includes('English') || dept.includes('Sanskrit')) return 'Languages';
    if (dept.includes('Sports') || dept.includes('Physical') || dept.includes('Residential') || dept.includes('Warden')) return 'Sports & Residential';
    return dept;
  };

  // Combine built-in faculty with custom added faculty members
  const combinedFaculty = [
    ...FACULTY_DATA.map((t) => ({ ...t, isCustom: false })),
    ...customFaculty,
  ];

  const filteredFaculty = combinedFaculty.filter((member) => {
    const matchesDept = selectedDept === 'All' || normalizeDept(member.department) === selectedDept;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      member.name.toLowerCase().includes(q) ||
      member.nameHi?.includes(q) ||
      member.designation.toLowerCase().includes(q) ||
      member.subject?.toLowerCase().includes(q);
    return matchesDept && matchesSearch;
  });

  return (
    <section id="academics" className="py-16 sm:py-24 bg-[#FAF7F2] text-[#1A211E]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#143628] text-[#FAF7F2] px-4 py-3 rounded-xl shadow-2xl border border-[#D99B26] flex items-center gap-3 animate-in slide-in-from-bottom duration-300 font-mono-code text-xs">
          <CheckCircle className="w-4 h-4 text-[#D99B26] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* PART 1: ACADEMIC CURRICULUM WINGS */}
        <div>
          <div className="max-w-3xl mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#143628]/10 text-[#143628] font-mono-code text-xs font-semibold uppercase tracking-wider mb-3">
              <GraduationCap className="w-4 h-4 text-[#C85A32]" />
              <span>{lang === 'hi' ? 'सीबीएसई संबद्ध पाठ्यक्रम • कक्षा ६ से १२' : 'CBSE AFFILIATED CURRICULUM • CLASSES VI TO XII'}</span>
            </div>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#143628] tracking-tight">
              {lang === 'hi' ? 'समग्र शैक्षणिक ढांचा एवं संकाय व्यवस्था' : 'Comprehensive Academic Architecture & Wings'}
            </h2>
            <p className="mt-3 text-[#4A5550] text-sm sm:text-base leading-relaxed">
              {lang === 'hi'
                ? 'ईएमआरएस शाहपुर में जनजातीय विद्यार्थियों हेतु १००% निःशुल्क गुणवत्तापूर्ण आवासीय शिक्षा, विज्ञान एवं कला संकाय तथा दोपहर में विशेष जेईई/नीट कोचिंग की सुविधा उपलब्ध है।'
                : 'Free quality residential schooling aligned with NEP 2020 competency benchmarks, high-tech ICT modules, trilingual foundations, and dedicated afternoon competitive mentoring.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ACADEMIC_WINGS.map((wing) => {
              const Icon = wing.icon;
              return (
                <div
                  key={wing.id}
                  className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl p-6 sm:p-8 flex flex-col justify-between hover:border-[#143628] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-sm bg-[#143628] text-white">
                        {wing.badge}
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-[#C85A32]/10 text-[#C85A32] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="font-serif-editorial text-xl font-bold text-[#143628]">
                      {lang === 'hi' ? wing.titleHi : wing.titleEn}
                    </h3>
                    <p className="text-xs text-[#C85A32] font-mono-code mt-1 font-semibold">
                      {wing.intake}
                    </p>
                    <p className="mt-3 text-xs sm:text-sm text-[#4A5550] leading-relaxed">
                      {lang === 'hi' ? wing.highlightHi : wing.highlightEn}
                    </p>

                    <div className="mt-5 pt-4 border-t border-[#DCD3C2]">
                      <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#143628] font-bold block mb-2">
                        {lang === 'hi' ? 'प्रमुख विषय एवं पाठ्यक्रम:' : 'Prescribed Subjects & Modules:'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {wing.subjects.map((sub, i) => (
                          <span
                            key={i}
                            className="text-xs bg-white/80 border border-[#DCD3C2] text-[#1A211E] px-2 py-0.5 rounded-sm font-mono-code"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Academic Highlights Summary Banner */}
          <div className="mt-8 p-6 rounded-2xl bg-[#0F291E] text-[#FAF7F2] border border-[#D99B26]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1 max-w-2xl">
              <span className="text-[11px] font-mono-code uppercase tracking-widest text-[#D99B26] font-bold">
                ACADEMIC PERFORMANCE TRACK RECORD
              </span>
              <h4 className="font-serif-editorial text-xl font-bold">
                {lang === 'hi'
                  ? 'सतत उत्कृष्ट परीक्षा परिणाम एवं अनुशासनात्मक परंपरा'
                  : 'Consistent 100% CBSE Class X Board Pass Results'}
              </h4>
              <p className="text-xs text-[#FAF7F2]/80 leading-relaxed">
                {lang === 'hi'
                  ? 'सत्र २०२६-२७ में भी कक्षा १०वीं एवं १२वीं में शत-प्रतिशत सफलता, उच्च अंक एवं उत्कृष्ट जनजातीय प्रतिभाओं का राष्ट्रीय स्तर पर चयन।'
                  : 'Verified official pass percentage under CBSE Affiliation No. 1020008 with scholars advancing to state merit lists and top degree programs.'}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={onOpenDisclosure}
                className="px-4 py-2.5 rounded-lg bg-[#D99B26] hover:bg-[#b8801b] text-[#0F291E] font-mono-code text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                {lang === 'hi' ? 'सीबीएसई प्रकटीकरण देखें' : 'View CBSE Results Record'}
              </button>
            </div>
          </div>
        </div>

        {/* PART 2: FACULTY & ADMINISTRATION DIRECTORY */}
        <div id="faculty">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 pb-6 border-b border-[#DCD3C2]">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#C85A32]/15 text-[#C85A32] font-mono-code text-xs font-semibold uppercase tracking-wider">
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'hi'
                      ? 'समर्पित शिक्षक एवं आवासीय संरक्षक मंडल'
                      : 'FACULTY & RESIDENTIAL MENTORS • 1:18 TEACHER-STUDENT RATIO'}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#1B6B45]/15 border border-[#1B6B45]/30 text-[#1B6B45] font-mono-code text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1B6B45]" />
                  <span>
                    {Object.keys(facultyPhotos).length > 0
                      ? (lang === 'hi'
                          ? `स्थायी सर्वर स्टोरेज • ${Object.keys(facultyPhotos).length} मैन्युअल फोटो सुरक्षित`
                          : `Permanent Storage • ${Object.keys(facultyPhotos).length} Photos Uploaded`)
                      : (lang === 'hi'
                          ? 'स्थायी सर्वर स्टोरेज सक्रिय • केवल मैन्युअल अपलोड'
                          : 'Permanent Server Storage • Manual Upload Mode')}
                  </span>
                </div>
              </div>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#143628] tracking-tight">
                {lang === 'hi' ? 'प्रशासनिक एवं शैक्षणिक स्टाफ निर्देशिका' : 'Academic Faculty & Hostel Administration'}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#4A5550]">
                {lang === 'hi'
                  ? 'शिक्षकों की फोटो केवल मैन्युअल अपलोड द्वारा जोड़ी जाती हैं और सर्वर डिस्क पर स्थायी रूप से सुरक्षित रहती हैं।'
                  : 'Faculty photos are added exclusively via manual upload and saved permanently to the server disk & portal.'}
              </p>
            </div>

            {/* Action Buttons: Add Faculty, Reload, Clear All (Admin Only) & Search */}
            <div className="flex flex-wrap items-center gap-2.5">
              {isAdmin && (
                <>
                  {/* Add Faculty Member */}
                  <button
                    type="button"
                    onClick={() => setIsAddFacultyOpen(true)}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2] text-xs font-semibold shadow-sm cursor-pointer transition-colors shrink-0 group"
                  >
                    <Plus className="w-4 h-4 text-[#D99B26] transition-transform group-hover:rotate-90" />
                    <span>{lang === 'hi' ? 'नया शिक्षक जोड़ें' : 'Add Faculty'}</span>
                  </button>

                  {/* Clear All Faculty Photos Button (when photos exist) */}
                  {Object.keys(facultyPhotos).length > 0 && (
                    clearAllConfirm ? (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-300 text-xs">
                        <span className="font-semibold text-red-800">
                          {lang === 'hi' ? 'सभी हटाएं?' : 'Clear all?'}
                        </span>
                        <button
                          type="button"
                          disabled={isReloading}
                          onClick={async () => {
                            setClearAllConfirm(false);
                            await handleClearAllPhotos();
                          }}
                          className="px-2 py-1 rounded bg-red-600 text-white font-bold cursor-pointer"
                        >
                          {lang === 'hi' ? 'हाँ' : 'Yes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setClearAllConfirm(false)}
                          className="px-2 py-1 rounded bg-white border border-[#DCD3C2] text-[#1A211E] cursor-pointer"
                        >
                          {lang === 'hi' ? 'नहीं' : 'No'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setClearAllConfirm(true)}
                        disabled={isReloading}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold shadow-xs cursor-pointer transition-colors disabled:opacity-60"
                        title={lang === 'hi' ? 'सभी संकाय फोटो हटाएं' : 'Remove all faculty photos'}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-600" />
                        <span>{lang === 'hi' ? 'सभी फोटो हटाएं' : 'Clear All Photos'}</span>
                      </button>
                    )
                  )}

                  {/* Reload Previous Photos Button */}
                  <button
                    type="button"
                    onClick={handleReloadPreviousPhotos}
                    disabled={isReloading}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#D99B26]/40 bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#143628] text-xs font-semibold shadow-xs cursor-pointer transition-colors disabled:opacity-60"
                    title={lang === 'hi' ? 'मैन्युअल रूप से अपलोड किए गए फोटो पुनः लोड करें' : 'Restore manually uploaded photos'}
                  >
                    <RotateCcw className={`w-3.5 h-3.5 text-[#D99B26] ${isReloading ? 'animate-spin' : ''}`} />
                    <span>{lang === 'hi' ? 'पुनः लोड करें' : 'Reload Photos'}</span>
                  </button>
                </>
              )}

              <div className="relative">
                <Search className="w-4 h-4 text-[#4A5550] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === 'hi' ? 'शिक्षक या विषय खोजें...' : 'Search teacher or subject...'}
                  className="pl-9 pr-4 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628] w-full sm:w-44"
                />
              </div>
            </div>
          </div>

          {/* Department Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {departments.map((dept) => {
              const isSelected = selectedDept === dept;
              const count =
                dept === 'All'
                  ? combinedFaculty.length
                  : combinedFaculty.filter((m) => normalizeDept(m.department) === dept).length;

              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#143628] text-[#FAF7F2] border-[#143628] shadow-xs'
                      : 'bg-[#F3EDE2] text-[#4A5550] border-[#DCD3C2] hover:border-[#143628]'
                  }`}
                >
                  <span>{dept}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono-code ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#DCD3C2]/60 text-[#143628]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Faculty Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFaculty.map((member) => {
              const currentPhoto = facultyPhotos[member.id] || member.photoUrl;
              const isEditingPhoto = editingPhotoFor === member.id;
              const hasBrokenImage = imageErrors[member.id];
              const isCustomMember = (member as any).isCustom;

              return (
                <div
                  key={member.id}
                  className="bg-[#F3EDE2] border border-[#DCD3C2] rounded-2xl p-5 sm:p-6 flex flex-col justify-between hover:border-[#143628] transition-all shadow-xs hover:shadow-md"
                >
                  <div>
                    {/* Top Row: Department & Experience */}
                    <div className="flex items-start justify-between gap-2 mb-3.5">
                      <span className="text-[11px] font-mono-code font-bold px-2.5 py-1 rounded-sm bg-[#143628]/10 text-[#143628]">
                        {member.department}
                      </span>
                      <div className="flex items-center gap-2">
                        {isAdmin && isCustomMember && (
                          deleteConfirmMemberId === member.id ? (
                            <div className="flex items-center gap-1 bg-red-50 border border-red-300 rounded px-1.5 py-0.5 text-[10px]">
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomFaculty(member.id)}
                                className="px-1.5 py-0.5 rounded bg-red-600 text-white font-bold cursor-pointer"
                              >
                                {lang === 'hi' ? 'हटाएं' : 'Del'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmMemberId(null)}
                                className="px-1 py-0.5 rounded bg-white border border-[#DCD3C2] text-[#1A211E] cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmMemberId(member.id)}
                              className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                              title={lang === 'hi' ? 'संकाय सदस्य हटाएं' : 'Delete Member'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        )}
                        {member.experienceYears !== undefined && member.experienceYears > 0 ? (
                          <span className="text-xs font-mono-code text-[#C85A32] font-semibold">
                            {member.experienceYears} Yrs Exp.
                          </span>
                        ) : (
                          <span className="text-xs font-mono-code text-[#1B6B45] font-semibold">
                            EMRS Staff
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Photo + Identity Information */}
                    <div className="flex items-start gap-4 mb-4">
                      {/* Passport-size photo frame (standard 3:4 ratio) */}
                      <div className="w-24 h-32 rounded-xl border-2 border-[#143628]/30 shadow-xs bg-[#FAF7F2] overflow-hidden shrink-0 flex items-center justify-center p-0.5 relative group">
                        {currentPhoto && !hasBrokenImage ? (
                          <img
                            src={currentPhoto}
                            alt={member.name}
                            className="w-full h-full object-cover rounded-lg"
                            onError={() => {
                              setImageErrors((prev) => ({ ...prev, [member.id]: true }));
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-[#143628]/5 rounded-lg flex flex-col items-center justify-center p-2 text-center group-hover:bg-[#143628]/10 transition-colors">
                            <div className="w-10 h-10 rounded-full bg-[#143628]/15 text-[#143628] flex items-center justify-center font-bold font-serif-editorial text-lg mb-1">
                              {member.name.replace(/^(Mr\.|Mrs\.|Miss|Dr\.|Shri|Smt\.)\s*/i, '').trim().charAt(0) || 'E'}
                            </div>
                            <span className="text-[9px] font-mono-code text-[#4A5550] uppercase tracking-wider font-semibold">
                              Passport
                            </span>
                            {isAdmin && (
                              <span className="text-[8px] font-mono-code text-[#C85A32] mt-0.5 font-bold">
                                {lang === 'hi' ? '+ फोटो जोड़ें' : '+ Upload'}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Quick Hover Camera Button to Upload / Change Photo (Admin Only) */}
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPhotoFor(isEditingPhoto ? null : member.id);
                              setPhotoUrlInput(currentPhoto || '');
                            }}
                            className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer rounded-lg backdrop-blur-2xs"
                            title={currentPhoto ? (lang === 'hi' ? 'फोटो बदलें' : 'Change Photo') : (lang === 'hi' ? 'फोटो अपलोड करें' : 'Upload Photo')}
                          >
                            <Camera className="w-4 h-4 text-[#D99B26]" />
                            <span className="text-[9px] font-mono-code font-bold">
                              {currentPhoto ? (lang === 'hi' ? 'बदलें' : 'Change') : (lang === 'hi' ? 'अपलोड' : 'Upload')}
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif-editorial text-lg sm:text-xl font-bold text-[#143628] leading-snug">
                          {lang === 'hi' ? member.nameHi : member.name}
                        </h3>
                        <p className="text-xs font-semibold text-[#C85A32] mt-0.5 leading-tight">
                          {member.designation}
                        </p>
                        <div className="mt-2.5 inline-block text-[10px] font-mono-code text-[#143628] bg-[#143628]/5 px-2 py-0.5 rounded border border-[#143628]/15">
                          ID: {member.id.toUpperCase()}
                        </div>
                      </div>
                    </div>

                    {/* Qualifications & Subject */}
                    <div className="pt-3 border-t border-[#DCD3C2] space-y-1.5 text-xs text-[#4A5550]">
                      <p>
                        <strong className="text-[#1A211E]">Specialization:</strong> {member.subject || 'General'}
                      </p>
                      <p>
                        <strong className="text-[#1A211E]">Qualification:</strong> {member.qualification || 'Graduate'}
                      </p>

                      {/* Photo Edit Panel (Admin Only) */}
                      {isAdmin && (
                        <div className="pt-2 border-t border-[#DCD3C2]/70 mt-2">
                          {isEditingPhoto ? (
                            <div className="p-3 rounded-xl bg-white border border-[#143628]/30 space-y-3 shadow-sm animate-in fade-in duration-200">
                              <div className="flex items-center justify-between text-[11px] font-semibold text-[#143628]">
                                <span className="flex items-center gap-1.5">
                                  <Camera className="w-3.5 h-3.5 text-[#C85A32]" />
                                  <span>{lang === 'hi' ? 'पासपोर्ट फोटो अपडेट करें' : 'Update Passport Photo'}</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPhotoFor(null);
                                    setPhotoUrlInput('');
                                  }}
                                  className="p-1 rounded text-[#4A5550] hover:text-[#C85A32] hover:bg-slate-100 cursor-pointer"
                                  aria-label="Close"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* 1. Upload from Device */}
                              <label
                                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors text-center shadow-xs ${
                                  processingId === member.id
                                    ? 'bg-[#4A5550] text-[#FAF7F2] cursor-wait'
                                    : 'bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2]'
                                }`}
                              >
                                {processingId === member.id ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D99B26]" />
                                    <span>{lang === 'hi' ? 'फोटो सहेजी जा रही है...' : 'Optimizing & Saving Photo...'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Upload className="w-3.5 h-3.5 text-[#D99B26]" />
                                    <span>{lang === 'hi' ? 'डिवाइस से नई फोटो चुनें' : 'Upload from Device (Auto Passport Crop)'}</span>
                                  </>
                                )}
                                <input
                                  type="file"
                                  accept="image/*"
                                  disabled={processingId === member.id}
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleFileUpload(member.id, file);
                                  }}
                                />
                              </label>

                              {/* 2. Or Image URL */}
                              <div className="space-y-1">
                                <span className="text-[10px] text-[#4A5550] font-mono-code block">
                                  {lang === 'hi' ? 'या वेब इमेज लिंक:' : 'Or paste web image link:'}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="url"
                                    value={photoUrlInput}
                                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                                    placeholder="https://..."
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleUrlSubmit(member.id)}
                                    disabled={processingId === member.id || !photoUrlInput.trim()}
                                    className="px-3 py-1.5 rounded-lg bg-[#C85A32] hover:bg-[#D99B26] text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors disabled:opacity-50"
                                  >
                                    {lang === 'hi' ? 'सेव' : 'Save'}
                                  </button>
                                </div>
                              </div>

                              {/* Remove photo option if custom exists */}
                              {currentPhoto && (
                                <div className="pt-2 flex items-center justify-between border-t border-[#DCD3C2]/60 text-[10px]">
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePhoto(member.id)}
                                    className="text-[#B91C1C] hover:underline flex items-center gap-1 cursor-pointer font-medium"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>{lang === 'hi' ? 'फोटो हटाएं / रीसेट करें' : 'Remove Photo'}</span>
                                  </button>
                                  <span className="text-[#1B6B45] font-mono-code font-bold flex items-center gap-1">
                                    <ShieldCheck className="w-3 h-3" />
                                    <span>{lang === 'hi' ? 'स्थायी सुरक्षित' : 'Permanent Save'}</span>
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPhotoFor(member.id);
                                  setPhotoUrlInput(currentPhoto || '');
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#143628] hover:text-[#C85A32] underline decoration-dotted underline-offset-2 transition-colors cursor-pointer"
                              >
                                <Camera className="w-3.5 h-3.5 text-[#C85A32]" />
                                <span>
                                  {currentPhoto
                                    ? (lang === 'hi' ? 'फोटो बदलें / अपडेट करें' : 'Change Photo / Update')
                                    : (lang === 'hi' ? 'फोटो अपलोड करें' : 'Upload Passport Photo')}
                                </span>
                              </button>
                              {currentPhoto && (
                                <span className="text-[10px] font-mono-code text-[#1B6B45] font-semibold bg-[#1B6B45]/10 px-2 py-0.5 rounded-sm flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3" />
                                  <span>{lang === 'hi' ? 'स्थायी सुरक्षित' : 'Permanent'}</span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {member.houseAssigned && (
                    <div className="mt-4 pt-2.5 border-t border-[#DCD3C2]/60 flex items-center justify-between text-[11px] font-mono-code text-[#143628]">
                      <span>Residential Duty:</span>
                      <span className="font-bold">{member.houseAssigned}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* ADD FACULTY MEMBER MODAL */}
      {/* ======================================================== */}
      {isAdmin && isAddFacultyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto"
          onClick={() => setIsAddFacultyOpen(false)}
        >
          <div
            className="relative max-w-xl w-full bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DCD3C2] overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#143628] px-5 sm:px-6 py-4 flex items-center justify-between text-[#FAF7F2] border-b border-[#D99B26]/30">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#D99B26]/20 border border-[#D99B26]/40 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-[#D99B26]" />
                </div>
                <div>
                  <h3 className="font-serif-editorial text-lg sm:text-xl font-bold">
                    {lang === 'hi' ? 'नया संकाय / स्टाफ सदस्य जोड़ें' : 'Add New Faculty Member'}
                  </h3>
                  <p className="text-xs text-[#FAF7F2]/75 font-mono-code">
                    SAVED PERMANENTLY • SERVER DISK & DATABASE
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddFacultyOpen(false)}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddFacultySubmit} className="p-5 sm:p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
              {/* Photo Upload with Live Passport Preview */}
              <div className="space-y-2">
                <label className="block font-semibold text-[#143628] font-mono-code text-[11px] uppercase">
                  {lang === 'hi' ? 'पासपोर्ट फोटो (वैकल्पिक)' : 'Passport Photo (Optional)'}
                </label>

                <div className="flex items-start gap-4">
                  {/* Preview Box */}
                  <div className="w-20 h-28 rounded-lg border-2 border-dashed border-[#143628]/30 bg-white overflow-hidden flex items-center justify-center shrink-0">
                    {addPreviewUrl || addPhotoUrl ? (
                      <img
                        src={addPreviewUrl || addPhotoUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-1 text-[#4A5550]/60">
                        <Camera className="w-5 h-5 mx-auto mb-1" />
                        <span className="text-[9px] font-mono-code block">3:4 Ratio</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <label className="border-2 border-dashed border-[#143628]/30 hover:border-[#143628] rounded-xl p-2.5 flex items-center justify-center gap-2 cursor-pointer bg-white transition-colors text-center">
                      <Upload className="w-4 h-4 text-[#C85A32]" />
                      <span className="font-semibold text-[#143628] text-xs">
                        {lang === 'hi' ? 'फ़ाइल चुनें (Auto-Crop)' : 'Select Image File'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setAddPhotoFile(file);
                            setAddPhotoUrl('');
                            const preview = await optimizeToPassportPhoto(file);
                            setAddPreviewUrl(preview);
                          }
                        }}
                        className="hidden"
                      />
                    </label>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-[#4A5550] shrink-0 font-mono-code">URL:</span>
                      <input
                        type="url"
                        value={addPhotoUrl}
                        onChange={(e) => {
                          setAddPhotoUrl(e.target.value);
                          if (e.target.value.trim()) {
                            setAddPhotoFile(null);
                            setAddPreviewUrl(e.target.value.trim());
                          }
                        }}
                        placeholder="https://..."
                        className="w-full px-2 py-1 text-xs rounded border border-[#DCD3C2] bg-white focus:outline-none focus:ring-1 focus:ring-[#143628]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Names (English & Hindi) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    FULL NAME (ENGLISH) *
                  </label>
                  <input
                    type="text"
                    required
                    value={addNameEn}
                    onChange={(e) => setAddNameEn(e.target.value)}
                    placeholder="e.g. Dr. Rajesh Sharma"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    पूरा नाम (HINDI)
                  </label>
                  <input
                    type="text"
                    value={addNameHi}
                    onChange={(e) => setAddNameHi(e.target.value)}
                    placeholder="उदा. डॉ. राजेश शर्मा"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              {/* Designation & Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    DESIGNATION *
                  </label>
                  <input
                    type="text"
                    required
                    value={addDesignation}
                    onChange={(e) => setAddDesignation(e.target.value)}
                    placeholder="e.g. PGT Biology / TGT Sanskrit"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    DEPARTMENT *
                  </label>
                  <select
                    value={addDepartment}
                    onChange={(e) => setAddDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  >
                    <option value="Administration">Administration</option>
                    <option value="Computer Science">Computer Science & ICT</option>
                    <option value="Science & Mathematics">Science & Mathematics</option>
                    <option value="Humanities & Commerce">Humanities & Commerce</option>
                    <option value="Languages">Languages</option>
                    <option value="Sports & Residential">Sports & Residential</option>
                  </select>
                </div>
              </div>

              {/* Qualifications & Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    QUALIFICATION
                  </label>
                  <input
                    type="text"
                    value={addQualification}
                    onChange={(e) => setAddQualification(e.target.value)}
                    placeholder="e.g. M.Sc., B.Ed., CTET"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    EXPERIENCE (YEARS)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="45"
                    value={addExperience}
                    onChange={(e) => setAddExperience(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-[#DCD3C2] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddFacultyOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCD3C2] bg-white text-[#4A5550] hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAdd}
                  className="px-5 py-2 rounded-lg bg-[#143628] hover:bg-[#1E4D39] text-white font-semibold flex items-center gap-2 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSubmittingAdd ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#D99B26]" />
                      <span>{lang === 'hi' ? 'सहेज रहे हैं...' : 'Saving to Server...'}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 text-[#D99B26]" />
                      <span>{lang === 'hi' ? 'स्थायी रूप से सुरक्षित करें' : 'Save Faculty Member'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
