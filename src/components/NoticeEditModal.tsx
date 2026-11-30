import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Calendar,
  Sparkles,
  Save,
  RotateCcw,
} from 'lucide-react';
import { NoticeItem, NoticeFileType, Language } from '../data/schoolData';
import { uploadNoticeFile } from '../utils/noticeStorage';

interface NoticeEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  noticeToEdit: NoticeItem | null;
  onSaveNotice: (notice: NoticeItem) => Promise<void>;
  onDeleteNotice?: (id: string) => Promise<void>;
  lang: Language;
}

export const NoticeEditModal: React.FC<NoticeEditModalProps> = ({
  isOpen,
  onClose,
  noticeToEdit,
  onSaveNotice,
  onDeleteNotice,
  lang,
}) => {
  const [memoNo, setMemoNo] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<NoticeItem['category']>('Admissions');
  const [titleHi, setTitleHi] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [summaryHi, setSummaryHi] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [issuedBy, setIssuedBy] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [isNew, setIsNew] = useState(true);

  // Attachment state
  const [attachmentType, setAttachmentType] = useState<NoticeFileType>('pdf');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentFileName, setAttachmentFileName] = useState('');
  const [attachmentSize, setAttachmentSize] = useState('');
  const [uploadPendingBase64, setUploadPendingBase64] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Attachment mode: 'file' or 'url'
  const [attachMode, setAttachMode] = useState<'file' | 'url'>('file');
  const [externalUrlInput, setExternalUrlInput] = useState('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cloudSyncFailedRef = useRef<boolean>(false);
  const cloudSyncErrorCodeRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const onSyncEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ synced: boolean; errorCode?: string }>).detail;
      if (detail && !detail.synced) {
        cloudSyncFailedRef.current = true;
        cloudSyncErrorCodeRef.current = detail.errorCode;
      }
    };
    window.addEventListener('emrs_cloud_sync_status', onSyncEvent);
    return () => window.removeEventListener('emrs_cloud_sync_status', onSyncEvent);
  }, []);

  // Helper to format date in Indian institutional format
  const getTodayFormatted = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  useEffect(() => {
    setConfirmDelete(false);
    setIsDeleting(false);
    if (!isOpen) {
      setFeedbackMsg(null);
      return;
    }

    if (noticeToEdit) {
      // Editing existing notice
      setMemoNo(noticeToEdit.memoNo || '');
      setDate(noticeToEdit.date || getTodayFormatted());
      setCategory(noticeToEdit.category || 'Admissions');
      setTitleHi(noticeToEdit.titleHi || '');
      setTitleEn(noticeToEdit.titleEn || '');
      setSummaryHi(noticeToEdit.summaryHi || '');
      setSummaryEn(noticeToEdit.summaryEn || '');
      setBodyText(noticeToEdit.fullBodyEn?.join('\n\n') || '');
      setIssuedBy(noticeToEdit.issuedBy || 'Principal, EMRS Shahpur');
      setIsUrgent(!!noticeToEdit.isUrgent);
      setIsNew(!!noticeToEdit.isNew);
      setAttachmentType(noticeToEdit.fileType || 'pdf');
      setAttachmentUrl(noticeToEdit.attachmentUrl || '');
      setAttachmentFileName(noticeToEdit.attachmentFileName || '');
      setAttachmentSize(noticeToEdit.attachmentSize || 'Official Circular');
      setUploadPendingBase64(null);

      if (noticeToEdit.attachmentUrl && (noticeToEdit.attachmentUrl.startsWith('http://') || noticeToEdit.attachmentUrl.startsWith('https://'))) {
        setAttachMode('url');
        setExternalUrlInput(noticeToEdit.attachmentUrl);
      } else {
        setAttachMode('file');
        setExternalUrlInput('');
      }

      if (noticeToEdit.fileType === 'image' && noticeToEdit.attachmentUrl) {
        setImagePreview(noticeToEdit.attachmentUrl);
      } else {
        setImagePreview(null);
      }
    } else {
      // Creating new notice
      const nextSeq = Math.floor(100 + Math.random() * 900);
      setMemoNo(`EMRS/SHP/BTL/2026/NOT-${nextSeq}`);
      setDate(getTodayFormatted());
      setCategory('Admissions');
      setTitleHi('');
      setTitleEn('');
      setSummaryHi('');
      setSummaryEn('');
      setBodyText('This is to notify all concerned students, parents, and faculty members that...');
      setIssuedBy('Principal & Office Superintendent, EMRS Shahpur');
      setIsUrgent(false);
      setIsNew(true);
      setAttachmentType('pdf');
      setAttachmentUrl('');
      setAttachmentFileName('');
      setAttachmentSize('');
      setUploadPendingBase64(null);
      setImagePreview(null);
      setAttachMode('file');
      setExternalUrlInput('');
    }
  }, [isOpen, noticeToEdit]);

  if (!isOpen) return null;

  // Handle local file picking (PDF, Excel, Image, Word)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name;
    const ext = fileName.split('.').pop()?.toLowerCase() || '';

    let detectedType: NoticeFileType = 'pdf';
    if (['xlsx', 'xls', 'csv'].includes(ext)) {
      detectedType = 'excel';
    } else if (['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif'].includes(ext)) {
      detectedType = 'image';
    } else if (['doc', 'docx'].includes(ext)) {
      detectedType = 'doc';
    } else {
      detectedType = 'pdf';
    }

    const sizeInKB = Math.round(file.size / 1024);
    const friendlySize = sizeInKB > 1024
      ? `${(sizeInKB / 1024).toFixed(1)} MB (${ext.toUpperCase()})`
      : `${sizeInKB} KB (${ext.toUpperCase()})`;

    setAttachmentFileName(fileName);
    setAttachmentType(detectedType);
    setAttachmentSize(friendlySize);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setUploadPendingBase64(result);
      if (detectedType === 'image') {
        setImagePreview(result);
      } else {
        setImagePreview(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearAttachment = () => {
    setAttachmentUrl('');
    setAttachmentFileName('');
    setAttachmentSize('');
    setUploadPendingBase64(null);
    setImagePreview(null);
    setExternalUrlInput('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!titleHi.trim() && !titleEn.trim()) {
      setFeedbackMsg({
        type: 'error',
        text: lang === 'hi' ? 'कृपया परिपत्र का शीर्षक अवश्य दर्ज करें।' : 'Please provide at least one title (Hindi or English).',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedbackMsg(null);

    try {
      let finalAttachmentUrl = attachmentUrl;
      let finalSize = attachmentSize;
      let finalFileName = attachmentFileName;

      // If user provided an external URL
      if (attachMode === 'url' && externalUrlInput.trim()) {
        finalAttachmentUrl = externalUrlInput.trim();
        finalFileName = finalAttachmentUrl.split('/').pop() || 'external_attachment';
        finalSize = 'Direct Link';
      }

      // If user uploaded a new local file, upload it permanently to server disk
      if (uploadPendingBase64 && attachMode === 'file') {
        const uploadResult = await uploadNoticeFile(uploadPendingBase64, attachmentFileName || 'notice_file');
        if (uploadResult && uploadResult.url) {
          finalAttachmentUrl = uploadResult.url;
          finalSize = uploadResult.friendlySize || finalSize;
        } else {
          finalAttachmentUrl = uploadPendingBase64; // fallback
        }
      }

      // Split body text into paragraphs
      const bodyParagraphs = bodyText
        .split('\n')
        .map((p) => p.trim())
        .filter((p) => p.length > 0);

      const noticeId = noticeToEdit ? noticeToEdit.id : `not-custom-${Date.now()}`;

      const savedNotice: NoticeItem = {
        id: noticeId,
        memoNo: memoNo.trim() || `EMRS/SHP/2026/${Date.now().toString().slice(-4)}`,
        date: date.trim() || getTodayFormatted(),
        category,
        titleEn: titleEn.trim() || titleHi.trim(),
        titleHi: titleHi.trim() || titleEn.trim(),
        summaryEn: summaryEn.trim() || (titleEn.trim() || titleHi.trim()),
        summaryHi: summaryHi.trim() || (titleHi.trim() || titleEn.trim()),
        isUrgent,
        isNew,
        fullBodyEn: bodyParagraphs.length > 0 ? bodyParagraphs : [summaryEn || summaryHi || 'Official Circular details.'],
        issuedBy: issuedBy.trim() || 'Principal, EMRS Shahpur',
        attachmentSize: finalSize || 'Official PDF',
        fileType: attachmentType,
        attachmentUrl: finalAttachmentUrl || undefined,
        attachmentFileName: finalFileName || undefined,
        customFileUploaded: !!finalAttachmentUrl,
        isCustom: true,
      };

      cloudSyncFailedRef.current = false;
      cloudSyncErrorCodeRef.current = undefined;
      await onSaveNotice(savedNotice);
      if (cloudSyncFailedRef.current) {
        const isQuota = cloudSyncErrorCodeRef.current === 'quota_exceeded';
        setFeedbackMsg({
          type: 'success',
          text: isQuota
            ? lang === 'hi'
              ? 'परिपत्र पोर्टल पर सहेजा गया! (क्लाउड राइट कोटा कल स्वतः रीसेट होगा)'
              : 'Saved to portal! (Daily free Cloud quota reached — resets tomorrow)'
            : lang === 'hi'
            ? 'परिपत्र पोर्टल पर सहेजा गया! (क्लाउड सिंक हेतु Google से जोड़ें)'
            : 'Saved to portal! (Connect Google above to sync to Cloud Firestore)',
        });
      } else {
        setFeedbackMsg({
          type: 'success',
          text: lang === 'hi' ? 'परिपत्र सफलतापूर्वक सुरक्षित कर दिया गया है!' : 'Notice successfully saved and updated!',
        });
      }

      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err: any) {
      console.error('Failed to save notice:', err);
      setFeedbackMsg({
        type: 'error',
        text: lang === 'hi' ? 'परिपत्र सुरक्षित करने में त्रुटि आई।' : 'Failed to save circular. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F291E]/80 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-4xl bg-[#FAF7F2] border-2 border-[#143628] rounded-2xl shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#143628] text-[#FAF7F2] px-6 py-4 flex items-center justify-between border-b-4 border-[#D99B26] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D99B26] text-[#143628] flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#D99B26] font-mono-code">
                EMRS SHAHPUR • NOTICE & ATTACHMENT MANAGER
              </p>
              <h3 className="font-serif-editorial text-lg sm:text-xl font-bold leading-tight">
                {noticeToEdit
                  ? lang === 'hi'
                    ? 'परिपत्र में बदलाव / फाइल अपडेट करें'
                    : 'Edit Notice & Update Attached File'
                  : lang === 'hi'
                  ? 'नया परिपत्र / सूचना प्रकाशित करें'
                  : 'Add New Notice Circular & Attach File'}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-[#1E4D39] hover:bg-[#C85A32] text-[#FAF7F2] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback message banner */}
        {feedbackMsg && (
          <div
            className={`px-6 py-2.5 text-xs font-semibold flex items-center gap-2 ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-100 text-emerald-900 border-b border-emerald-300'
                : 'bg-red-100 text-red-900 border-b border-red-300'
            }`}
          >
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Row 1: Memo No, Date, Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#143628] mb-1 font-mono-code">
                {lang === 'hi' ? 'मेमो / परिपत्र क्रमांक (Memo No.)' : 'Memo / Circular Number'}
              </label>
              <input
                type="text"
                required
                value={memoNo}
                onChange={(e) => setMemoNo(e.target.value)}
                placeholder="EMRS/SHP/BTL/2026/ADM-105"
                className="w-full px-3 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm font-mono text-[#1A211E] focus:outline-none focus:border-[#143628]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#143628] mb-1 font-mono-code">
                {lang === 'hi' ? 'दिनांक (Issue Date)' : 'Issue Date'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="27 Oct 2026"
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
                />
                <Calendar className="w-3.5 h-3.5 text-[#7A8B82] absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#143628] mb-1 font-mono-code">
                {lang === 'hi' ? 'श्रेणी (Category)' : 'Notice Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
              >
                <option value="Administration">Administration / प्रशासनिक आदेश</option>
                <option value="Admissions">Admissions / प्रवेश</option>
                <option value="CBSE Exams">CBSE Exams / परीक्षा</option>
                <option value="Hostel & Mess">Hostel & Mess / आवासीय</option>
                <option value="Sports & Cultural">Sports & Cultural / खेलकूद</option>
                <option value="Tenders">Tenders / निविदाएं</option>
              </select>
            </div>
          </div>

          {/* Row 2: Titles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#143628] mb-1">
                {lang === 'hi' ? 'परिपत्र का शीर्षक (हिन्दी में) *' : 'Notice Title (in Hindi) *'}
              </label>
              <input
                type="text"
                required
                value={titleHi}
                onChange={(e) => setTitleHi(e.target.value)}
                placeholder="कक्षा ६वीं प्रवेश हेतु द्वितीय प्रतीक्षा सूची जारी..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#143628] mb-1">
                {lang === 'hi' ? 'परिपत्र का शीर्षक (अंग्रेजी में) *' : 'Notice Title (in English) *'}
              </label>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Release of Second Waiting List & Verification..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
              />
            </div>
          </div>

          {/* Row 3: Summaries */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#143628] mb-1">
                {lang === 'hi' ? 'संक्षिप्त सारांश (हिन्दी)' : 'Short Summary (Hindi)'}
              </label>
              <textarea
                rows={2}
                value={summaryHi}
                onChange={(e) => setSummaryHi(e.target.value)}
                placeholder="मूल जाति प्रमाण पत्र, समग्र आईडी एवं स्वास्थ्य प्रमाण पत्र के साथ उपस्थित हों..."
                className="w-full px-3.5 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#143628] mb-1">
                {lang === 'hi' ? 'संक्षिप्त सारांश (अंग्रेजी)' : 'Short Summary (English)'}
              </label>
              <textarea
                rows={2}
                value={summaryEn}
                onChange={(e) => setSummaryEn(e.target.value)}
                placeholder="Shortlisted candidates must report with original ST certificates..."
                className="w-full px-3.5 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
              />
            </div>
          </div>

          {/* Row 4: Full Official Circular Text */}
          <div>
            <label className="block text-xs font-semibold text-[#143628] mb-1">
              {lang === 'hi'
                ? 'परिपत्र का विस्तृत विवरण (पैराग्राफ अलग करने के लिए एक पंक्ति खाली छोड़ें)'
                : 'Detailed Circular Body / Orders (Separate paragraphs with an empty line)'}
            </label>
            <textarea
              rows={4}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Enter full administrative circular clauses, timings, venue, or mandatory instructions..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628] leading-relaxed font-sans"
            />
          </div>

          {/* Row 5: ATTACHMENT SECTION (PDF, EXCEL, IMAGE, DOC) */}
          <div className="p-4 rounded-xl bg-[#F3EDE2] border-2 border-[#DCD3C2] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DCD3C2] pb-3">
              <div>
                <span className="text-xs font-bold text-[#143628] uppercase font-mono-code flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-[#C85A32]" />
                  {lang === 'hi'
                    ? 'संलग्नक फाइल / लिंक जोड़ें (PDF, EXCEL, IMAGE, DOC)'
                    : 'Attach File or Link (PDF, Excel, Image, Word)'}
                </span>
                <p className="text-[11px] text-[#4A5550] mt-0.5">
                  {lang === 'hi'
                    ? 'परिपत्र के साथ पीडीएफ, एक्सेल शीट (.xlsx/.xls), छायाचित्र (.jpg/.png) या वर्ड फाइल संलग्न करें।'
                    : 'Attach supporting gazette PDF, Excel marksheet/data, scanned image document, or URL.'}
                </p>
              </div>

              {/* Mode Toggle: File Upload vs Web Link */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-[#DCD3C2]">
                <button
                  type="button"
                  onClick={() => setAttachMode('file')}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                    attachMode === 'file'
                      ? 'bg-[#143628] text-white shadow-2xs'
                      : 'text-[#4A5550] hover:bg-[#F3EDE2]'
                  }`}
                >
                  <Upload className="w-3 h-3" />
                  <span>{lang === 'hi' ? 'फाइल अपलोड' : 'Upload File'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAttachMode('url')}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                    attachMode === 'url'
                      ? 'bg-[#143628] text-white shadow-2xs'
                      : 'text-[#4A5550] hover:bg-[#F3EDE2]'
                  }`}
                >
                  <LinkIcon className="w-3 h-3" />
                  <span>{lang === 'hi' ? 'वेब लिंक' : 'Direct URL'}</span>
                </button>
              </div>
            </div>

            {/* If attachMode is 'file' */}
            {attachMode === 'file' ? (
              <div className="space-y-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                />

                {/* File picker button / drop area */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#143628]/40 hover:border-[#143628] rounded-xl p-5 text-center bg-white cursor-pointer transition-all hover:bg-[#FAF7F2] group"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-12 h-12 rounded-xl bg-[#143628]/10 group-hover:bg-[#143628] group-hover:text-white text-[#143628] flex items-center justify-center transition-colors">
                      {attachmentType === 'excel' ? (
                        <FileSpreadsheet className="w-6 h-6" />
                      ) : attachmentType === 'image' ? (
                        <ImageIcon className="w-6 h-6" />
                      ) : (
                        <FileText className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#143628]">
                        {lang === 'hi' ? 'कंप्यूटर या फोन से फाइल चुनें' : 'Click to select file from device'}
                      </p>
                      <p className="text-[11px] text-[#7A8B82] mt-0.5">
                        Supported: <strong>.PDF</strong>, <strong>.XLSX / .XLS</strong> (Excel), <strong>.JPG / .PNG</strong> (Image), <strong>.DOCX</strong>
                      </p>
                    </div>
                  </div>
                </div>

                {/* File preview badge if file is selected or already attached */}
                {(attachmentFileName || attachmentUrl || uploadPendingBase64) && (
                  <div className="p-3 bg-white rounded-xl border border-[#DCD3C2] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          attachmentType === 'excel'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : attachmentType === 'image'
                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                            : attachmentType === 'doc'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-red-100 text-red-800 border border-red-300'
                        }`}
                      >
                        {attachmentType === 'excel' ? (
                          <FileSpreadsheet className="w-5 h-5" />
                        ) : attachmentType === 'image' ? (
                          <ImageIcon className="w-5 h-5" />
                        ) : (
                          <FileText className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#143628] truncate">
                          {attachmentFileName || 'Attached Document'}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-[#7A8B82]">
                          <span className="uppercase font-mono font-bold text-[#C85A32]">
                            {attachmentType.toUpperCase()}
                          </span>
                          <span>•</span>
                          <span>{attachmentSize || 'Attached'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1.5 rounded-lg border border-[#DCD3C2] hover:bg-[#F3EDE2] text-[11px] font-semibold text-[#143628] cursor-pointer"
                      >
                        {lang === 'hi' ? 'बदलें' : 'Change'}
                      </button>
                      <button
                        type="button"
                        onClick={handleClearAttachment}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                        title={lang === 'hi' ? 'हटाएं' : 'Remove attachment'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* If it's an image, show small preview */}
                {imagePreview && (
                  <div className="mt-2 border rounded-xl overflow-hidden max-w-xs max-h-40 bg-black/5">
                    <img src={imagePreview} alt="Attached preview" className="w-full h-full object-contain" />
                  </div>
                )}
              </div>
            ) : (
              /* If attachMode is 'url' */
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#143628] mb-1">
                    {lang === 'hi' ? 'सीधा वेब लिंक / ड्राइव लिंक (URL)' : 'Direct Web / Cloud Drive Link'}
                  </label>
                  <input
                    type="url"
                    value={externalUrlInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setExternalUrlInput(val);
                      setAttachmentUrl(val);
                      if (val.endsWith('.xlsx') || val.endsWith('.xls') || val.endsWith('.csv')) {
                        setAttachmentType('excel');
                      } else if (val.endsWith('.jpg') || val.endsWith('.png') || val.endsWith('.webp')) {
                        setAttachmentType('image');
                      } else {
                        setAttachmentType('pdf');
                      }
                    }}
                    placeholder="https://mpsaras.mp.gov.in/circulars/..."
                    className="w-full px-3 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-[#143628]">
                    {lang === 'hi' ? 'फाइल का प्रकार चुनें:' : 'Select Target File Type:'}
                  </span>
                  {(['pdf', 'excel', 'image', 'doc'] as NoticeFileType[]).map((t) => (
                    <label key={t} className="inline-flex items-center gap-1 text-xs cursor-pointer">
                      <input
                        type="radio"
                        name="linkFileType"
                        checked={attachmentType === t}
                        onChange={() => setAttachmentType(t)}
                        className="text-[#143628] focus:ring-[#143628]"
                      />
                      <span className="uppercase font-mono text-[11px] font-semibold">{t}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Row 6: Issued By & Checkbox Flags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold text-[#143628] mb-1 font-mono-code">
                {lang === 'hi' ? 'जारीकर्ता अधिकारी (Issued By)' : 'Issuing Authority'}
              </label>
              <input
                type="text"
                value={issuedBy}
                onChange={(e) => setIssuedBy(e.target.value)}
                placeholder="Principal & Chairperson, Admission Committee, EMRS Shahpur"
                className="w-full px-3 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm text-[#1A211E] focus:outline-none focus:border-[#143628]"
              />
            </div>

            <div className="flex items-center gap-6 pt-5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="w-4 h-4 text-[#B91C1C] rounded border-[#DCD3C2] focus:ring-[#B91C1C]"
                />
                <span className="text-xs font-bold text-[#B91C1C]">
                  {lang === 'hi' ? 'अति महत्वपूर्ण / URGENT' : 'Urgent Circular Flag'}
                </span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                  className="w-4 h-4 text-[#143628] rounded border-[#DCD3C2] focus:ring-[#143628]"
                />
                <span className="text-xs font-bold text-[#143628]">
                  {lang === 'hi' ? 'नया परिपत्र (NEW Badge)' : 'Mark as NEW'}
                </span>
              </label>
            </div>
          </div>

          {/* Action Bar */}
          <div className="pt-4 border-t border-[#DCD3C2] flex flex-wrap items-center justify-between gap-3">
            <div>
              {noticeToEdit && onDeleteNotice && (
                confirmDelete ? (
                  <div className="flex flex-wrap items-center gap-2 bg-red-50 border border-red-300 rounded-lg px-2.5 py-1.5">
                    <span className="text-xs font-bold text-red-800">
                      {lang === 'hi' ? 'क्या आप वाकई हटाना चाहते हैं?' : 'Confirm delete?'}
                    </span>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={async () => {
                        setIsDeleting(true);
                        try {
                          await onDeleteNotice(noticeToEdit.id);
                          onClose();
                        } catch (err) {
                          console.error('Failed to delete circular:', err);
                          setFeedbackMsg({
                            type: 'error',
                            text: lang === 'hi' ? 'परिपत्र हटाने में त्रुटि हुई।' : 'Failed to delete circular.',
                          });
                        } finally {
                          setIsDeleting(false);
                          setConfirmDelete(false);
                        }
                      }}
                      className="px-2.5 py-1 rounded-md text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isDeleting
                        ? lang === 'hi' ? 'हटाया जा रहा है...' : 'Deleting...'
                        : lang === 'hi' ? 'हाँ, हटाएं' : 'Yes, Delete'}
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setConfirmDelete(false)}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold text-[#1A211E] bg-white hover:bg-gray-100 border border-[#DCD3C2] transition-colors cursor-pointer"
                    >
                      {lang === 'hi' ? 'नहीं' : 'No'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? 'परिपत्र हटाएं' : 'Delete Circular'}</span>
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg border border-[#DCD3C2] bg-white text-xs sm:text-sm font-semibold text-[#1A211E] hover:bg-[#F3EDE2] transition-colors cursor-pointer"
              >
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-lg bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{lang === 'hi' ? 'सुरक्षित हो रहा है...' : 'Saving...'}</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 text-[#D99B26]" />
                    <span>
                      {noticeToEdit
                        ? lang === 'hi'
                          ? 'परिपत्र अपडेट करें'
                          : 'Update Notice'
                        : lang === 'hi'
                        ? 'परिपत्र प्रकाशित करें'
                        : 'Publish Notice'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
