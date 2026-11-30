import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  FileCheck2,
  Calendar,
  Building2,
  ShieldCheck,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  ExternalLink,
  Download,
  Pencil,
  Eye,
  Maximize2,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { NoticeItem, SCHOOL_METADATA, Language } from '../data/schoolData';
import { InstitutionalCrest } from './InstitutionalCrest';
import { downloadOrOpenNoticeFile, openNoticePdfInBrowser, getNoticeViewableUrl } from '../utils/noticeStorage';

interface NoticeModalProps {
  notice: NoticeItem | null;
  onClose: () => void;
  lang: Language;
  onEditNotice?: (notice: NoticeItem) => void;
  onDeleteNotice?: (id: string) => Promise<void>;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({ notice, onClose, lang, onEditNotice, onDeleteNotice }) => {
  const isExcel = Boolean(notice && (notice.fileType === 'excel' || notice.attachmentFileName?.endsWith('.xlsx') || notice.attachmentFileName?.endsWith('.xls')));
  const isImage = Boolean(notice && (notice.fileType === 'image' || notice.attachmentFileName?.match(/\.(png|jpe?g|webp|svg)$/i)));
  const isDoc = Boolean(notice && (notice.fileType === 'doc' || notice.attachmentFileName?.match(/\.(docx?)$/i)));
  const isPdf = Boolean(notice && !isExcel && !isImage && !isDoc);

  // Tab state: 'pdf' for embedded full PDF document, 'summary' for circular order text & metadata
  const [activeTab, setActiveTab] = useState<'pdf' | 'summary'>(isPdf ? 'pdf' : 'summary');
  const [pdfViewUrl, setPdfViewUrl] = useState<string>('');
  const [loadingPdf, setLoadingPdf] = useState<boolean>(isPdf);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    setConfirmDelete(false);
    setIsDeleting(false);
    setActiveTab(isPdf ? 'pdf' : 'summary');
    let isMounted = true;
    if (notice) {
      setLoadingPdf(true);
      getNoticeViewableUrl(notice)
        .then((url) => {
          if (isMounted) {
            setPdfViewUrl(url);
            setLoadingPdf(false);
          }
        })
        .catch((err) => {
          console.error('Error getting notice viewable URL:', err);
          if (isMounted) setLoadingPdf(false);
        });
    } else {
      setPdfViewUrl('');
      setLoadingPdf(false);
    }
    return () => {
      isMounted = false;
    };
  }, [notice, isPdf]);

  if (!notice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadAttachment = () => {
    downloadOrOpenNoticeFile(notice, lang);
  };

  const handleOpenFullscreen = () => {
    if (pdfViewUrl) {
      window.open(pdfViewUrl, '_blank', 'noopener,noreferrer');
    } else {
      openNoticePdfInBrowser(notice, lang);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F291E]/80 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-notice-title"
    >
      <div className="relative w-full max-w-4xl bg-[#FAF7F2] border-2 border-[#143628] rounded-2xl shadow-2xl overflow-hidden my-4 max-h-[95vh] flex flex-col">
        {/* Top Official Letterhead Strip with Official Logo */}
        <div className="bg-[#143628] text-[#FAF7F2] px-4 sm:px-6 py-3.5 flex items-center justify-between border-b-4 border-[#D99B26] shrink-0">
          <div className="flex items-center gap-3">
            {/* Official EMRS Logo */}
            <img
              src="/emrs-logo.png"
              alt="EMRS Official Crest"
              className="w-12 h-12 object-contain bg-white rounded-full p-1 border-2 border-[#D99B26] shadow-sm shrink-0"
              onError={(e) => {
                // If png fails, fallback to SVG or Crest
                (e.currentTarget as HTMLImageElement).src = '/emrs-logo.svg';
              }}
            />
            <div className="hidden sm:block">
              <InstitutionalCrest className="w-10 h-10 shrink-0 text-[#D99B26]" />
            </div>
            <div>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-widest text-[#D99B26] font-mono-code font-bold">
                NESTS • MINISTRY OF TRIBAL AFFAIRS, GOVT. OF INDIA
              </p>
              <h4 className="font-serif-editorial text-base sm:text-lg font-bold leading-snug">
                {lang === 'hi' ? SCHOOL_METADATA.nameHi : SCHOOL_METADATA.nameEn}
              </h4>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-[#1E4D39] hover:bg-[#C85A32] text-[#FAF7F2] transition-colors cursor-pointer"
            aria-label="Close circular viewer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Letterhead Metadata & Tabs Bar */}
        <div className="bg-[#F3EDE2] px-4 sm:px-6 py-2.5 border-b border-[#DCD3C2] flex flex-wrap items-center justify-between gap-3 text-xs font-mono-code text-[#4A5550] shrink-0">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#C85A32]" />
            <span>MEMO: <strong className="text-[#1A211E]">{notice.memoNo}</strong></span>
          </div>

          {/* View Mode Tabs (Full PDF vs Summary & Order Text) */}
          {isPdf && (
            <div className="flex items-center bg-[#E5DDCB] p-1 rounded-lg border border-[#C5BBA8] shadow-inner text-xs font-sans">
              <button
                type="button"
                onClick={() => setActiveTab('pdf')}
                className={`px-3 py-1.5 rounded-md font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'pdf'
                    ? 'bg-[#143628] text-white shadow-xs'
                    : 'text-[#143628] hover:bg-white/60'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? '📄 पूर्ण PDF दस्तावेज' : '📄 Full PDF Document'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('summary')}
                className={`px-3 py-1.5 rounded-md font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'summary'
                    ? 'bg-[#143628] text-white shadow-xs'
                    : 'text-[#143628] hover:bg-white/60'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? '📋 परिपत्र आदेश पाठ्य' : '📋 Order Text & Summary'}</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#143628]" />
              Dated: <strong className="text-[#1A211E]">{notice.date}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-[#143628]/10 text-[#143628] font-semibold">
              {lang === 'hi' && notice.category === 'Administration'
                ? 'प्रशासन (Administration)'
                : notice.category}
            </span>
          </div>
        </div>

        {/* Modal Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#FAF7F2]">
          {/* TAB 1: EMBEDDED FULL PDF DOCUMENT */}
          {isPdf && activeTab === 'pdf' && (
            <div className="space-y-3 flex flex-col h-full min-h-[550px]">
              {/* PDF Viewer Control Ribbon */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-white rounded-xl border border-[#143628]/15 shadow-2xs text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-bold text-[#143628] truncate max-w-xs sm:max-w-md">
                    {notice.attachmentFileName || `${notice.memoNo.replace(/[^a-zA-Z0-9_-]/g, '_')}_Official_Circular.pdf`}
                  </span>
                  <span className="text-[11px] font-mono text-[#7A8B82] hidden sm:inline">
                    ({notice.attachmentSize || 'Official Multi-Page Document'})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenFullscreen}
                    className="px-3 py-1.5 rounded-lg bg-[#F3EDE2] hover:bg-[#E8E0D2] text-[#143628] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-[#DCD3C2]"
                    title={lang === 'hi' ? 'पूर्ण स्क्रीन / नई विंडो में देखें' : 'View Fullscreen in New Window'}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? 'बड़ी स्क्रीन पर खोलें' : 'Open Fullscreen'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadAttachment}
                    className="px-3.5 py-1.5 rounded-lg bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    title={lang === 'hi' ? 'पीडीएफ डाउनलोड करें' : 'Download PDF'}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? 'डाउनलोड' : 'Download'}</span>
                  </button>
                </div>
              </div>

              {/* Embedded PDF iframe */}
              <div className="relative flex-1 min-h-[560px] sm:min-h-[640px] rounded-xl overflow-hidden border-2 border-[#143628]/25 bg-stone-100 shadow-inner flex flex-col">
                {loadingPdf ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                    <RotateCw className="w-8 h-8 text-[#143628] animate-spin" />
                    <p className="font-semibold text-sm text-[#143628]">
                      {lang === 'hi' ? 'आधिकारिक परिपत्र लोड हो रहा है...' : 'Loading official multi-page circular...'}
                    </p>
                  </div>
                ) : pdfViewUrl ? (
                  <>
                    <iframe
                      src={`${pdfViewUrl}#toolbar=1&navpanes=1&scrollbar=1`}
                      title={notice.titleEn}
                      className="w-full flex-1 min-h-[560px] sm:min-h-[640px] border-0"
                    />
                    {/* Fallback mobile notice */}
                    <div className="p-2.5 bg-[#F3EDE2] border-t border-[#DCD3C2] flex flex-wrap items-center justify-between text-xs text-[#4A5550]">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#1B6B45]" />
                        <span>{lang === 'hi' ? 'ईएमआरएस अधिकृत राजपत्र (लोगो एवं सभी पृष्ठ सहित)' : 'Official EMRS Gazette with Seal & All Pages'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenFullscreen}
                        className="text-[#143628] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{lang === 'hi' ? 'सीधे नई टैब में खोलें' : 'Open in new tab'}</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                    <FileText className="w-12 h-12 text-[#C85A32]" />
                    <div>
                      <p className="font-bold text-[#143628] text-base">
                        {lang === 'hi' ? 'पीडीएफ तैयार है' : 'Official PDF Ready'}
                      </p>
                      <p className="text-xs text-[#4A5550] max-w-md mt-1">
                        {lang === 'hi'
                          ? 'आप इसे सीधे अपने ब्राउज़र या पीडीएफ रीडर में खोल सकते हैं।'
                          : 'You can open or download the complete circular with logo directly.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadAttachment}
                      className="px-5 py-2.5 rounded-lg bg-[#143628] text-white font-bold text-sm flex items-center gap-2 hover:bg-[#C85A32] transition-colors cursor-pointer shadow-md"
                    >
                      <Download className="w-4 h-4" />
                      <span>{lang === 'hi' ? 'पूर्ण पीडीएफ डाउनलोड / खोलें' : 'Download / Open Full PDF'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CIRCULAR ORDER TEXT & DETAILED SUMMARY */}
          {(!isPdf || activeTab === 'summary') && (
            <div className="space-y-5">
              {/* Official Header Inside Circular */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-white border border-[#143628]/15 shadow-2xs">
                <img
                  src="/emrs-logo.png"
                  alt="EMRS Logo"
                  className="w-16 h-16 object-contain bg-white rounded-xl p-1 border border-[#D99B26] shadow-2xs shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/emrs-logo.svg';
                  }}
                />
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold text-[#C85A32] uppercase">
                    {notice.memoNo} • DATED {notice.date}
                  </p>
                  <h3
                    id="modal-notice-title"
                    className="font-serif-editorial text-lg sm:text-xl font-bold text-[#143628] leading-snug"
                  >
                    {lang === 'hi' ? notice.titleHi : notice.titleEn}
                  </h3>
                  {lang === 'en' && (
                    <p className="text-xs text-[#4A5550] font-medium">
                      {notice.titleHi}
                    </p>
                  )}
                </div>
              </div>

              {/* Executive Summary Callout */}
              <div className="p-4 rounded-lg bg-[#F3EDE2]/80 border-l-4 border-[#C85A32] text-sm text-[#1A211E] leading-relaxed shadow-2xs">
                <strong className="text-[#143628]">
                  {lang === 'hi' ? 'सारांश / मुख्य प्रशासनिक निर्देश:' : 'Executive Summary & Directive:'}
                </strong>{' '}
                {lang === 'hi' ? notice.summaryHi : notice.summaryEn}
              </div>

              {/* Numbered Paragraph Clauses */}
              <div className="space-y-3 text-sm sm:text-base text-[#1A211E] leading-relaxed">
                {notice.fullBodyEn.map((paragraph, idx) => (
                  <p key={idx} className="text-justify bg-white/60 p-3 rounded-lg border border-[#DCD3C2]/50">
                    <span className="font-mono-code text-xs font-bold text-[#C85A32] mr-2">
                      [{idx + 1}.0]
                    </span>
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* ATTACHED FILE CARD (PDF, Excel, Image, Word) */}
              <div className="p-4 rounded-xl border-2 border-[#143628]/20 bg-white shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${
                        isExcel
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : isImage
                          ? 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                          : isDoc
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}
                    >
                      {isExcel ? (
                        <FileSpreadsheet className="w-6 h-6" />
                      ) : isImage ? (
                        <ImageIcon className="w-6 h-6" />
                      ) : (
                        <FileText className="w-6 h-6" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#143628]">
                          {isExcel
                            ? lang === 'hi' ? 'संलग्न एक्सेल स्प्रेडशीट (.xlsx / .xls)' : 'Attached Excel Spreadsheet'
                            : isImage
                            ? lang === 'hi' ? 'संलग्न आधिकारिक छायाचित्र / दस्तावेज' : 'Attached Scanned Document'
                            : isDoc
                            ? lang === 'hi' ? 'संलग्न वर्ड दस्तावेज (.docx)' : 'Attached Word Document'
                            : lang === 'hi' ? 'संलग्न अधिकृत राजपत्र पीडीएफ (.pdf)' : 'Attached Official Gazette Circular (PDF)'}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-[#143628]/10 text-[#143628]">
                          {notice.fileType ? notice.fileType.toUpperCase() : 'PDF'}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A5550] truncate max-w-md">
                        {notice.attachmentFileName || `${notice.memoNo.replace(/[^a-zA-Z0-9_-]/g, '_')}_Official_Circular`} • {notice.attachmentSize || 'Official Multi-Page File'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openNoticePdfInBrowser(notice, lang)}
                      className="px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 bg-white hover:bg-[#F3EDE2] text-[#143628] border border-[#143628]/30 transition-all cursor-pointer shadow-xs"
                      title={lang === 'hi' ? 'ब्राउज़र में सीधे देखें' : 'View in browser'}
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#143628]" />
                      <span>{lang === 'hi' ? 'सीधे देखें' : 'View Online'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadAttachment}
                      className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs ${
                        isExcel
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          : isImage
                          ? 'bg-indigo-700 hover:bg-indigo-800 text-white'
                          : 'bg-[#143628] hover:bg-[#C85A32] text-[#FAF7F2]'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        {isExcel
                          ? lang === 'hi' ? 'एक्सेल शीट डाउनलोड करें' : 'Download Excel (.xlsx)'
                          : isImage
                          ? lang === 'hi' ? 'दस्तावेज फोटो खोलें' : 'Open / View Image'
                          : lang === 'hi' ? 'डाउनलोड करें' : 'Download File'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* If attachment is an image, render preview inside the circular */}
                {isImage && notice.attachmentUrl && (
                  <div className="pt-2 border-t border-[#DCD3C2]">
                    <p className="text-[11px] font-mono-code text-[#7A8B82] mb-1.5">
                      {lang === 'hi' ? 'संलग्न छायाचित्र पूर्वावलोकन:' : 'Attached Document Preview:'}
                    </p>
                    <div className="rounded-lg overflow-hidden border border-[#DCD3C2] bg-black/5 max-h-96 flex items-center justify-center">
                      <img
                        src={
                          notice.attachmentUrl.startsWith('firestore-chunked://')
                            ? pdfViewUrl || ''
                            : notice.attachmentUrl
                        }
                        alt={notice.titleEn}
                        className="w-full h-full object-contain max-h-96"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Official Signatory Footer inside Letter */}
              <div className="pt-6 mt-6 border-t border-[#DCD3C2] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="text-xs text-[#4A5550] space-y-1 font-mono-code">
                  <div className="flex items-center gap-1.5 text-[#143628] font-semibold">
                    <Building2 className="w-4 h-4" />
                    <span>UDISE+: {SCHOOL_METADATA.udiseCode} | CBSE Aff. No: {SCHOOL_METADATA.cbseAffiliationNo}</span>
                  </div>
                  <p>Copy forwarded to: District Collector / AC Tribal Welfare, Betul & Notice Board</p>
                </div>

                <div className="sm:text-right border border-[#DCD3C2] bg-[#F3EDE2] px-4 py-3 rounded-lg shadow-2xs">
                  <div className="flex items-center sm:justify-end gap-1.5 text-xs font-semibold text-[#1B6B45] mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Digitally Verified Circular</span>
                  </div>
                  <p className="text-xs font-bold text-[#1A211E]">Sd/- Principal</p>
                  <p className="text-[11px] text-[#4A5550]">{notice.issuedBy}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="bg-[#F3EDE2] px-4 sm:px-6 py-3.5 border-t border-[#DCD3C2] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {onEditNotice && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditNotice(notice);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#143628] text-[#143628] hover:bg-[#143628] hover:text-white text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'परिपत्र में बदलाव / फाइल अपडेट करें' : 'Edit Notice / Change File'}</span>
              </button>
            )}
            {onDeleteNotice && (
              confirmDelete ? (
                <div className="flex items-center gap-1.5 bg-red-50 border border-red-300 rounded-lg px-2.5 py-1.5">
                  <span className="text-xs font-bold text-red-800">
                    {lang === 'hi' ? 'हटाएं?' : 'Delete?'}
                  </span>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={async () => {
                      setIsDeleting(true);
                      try {
                        await onDeleteNotice(notice.id);
                        onClose();
                      } finally {
                        setIsDeleting(false);
                        setConfirmDelete(false);
                      }
                    }}
                    className="px-2.5 py-1 rounded-md text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isDeleting
                      ? lang === 'hi' ? 'हट रहा है...' : 'Deleting...'
                      : lang === 'hi' ? 'हाँ, हटाएं' : 'Yes, Delete'}
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setConfirmDelete(false)}
                    className="px-2 py-1 rounded-md text-xs font-semibold text-[#1A211E] bg-white hover:bg-gray-100 border border-[#DCD3C2] transition-colors cursor-pointer"
                  >
                    {lang === 'hi' ? 'नहीं' : 'No'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'हटाएं' : 'Delete'}</span>
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] text-xs font-semibold hover:bg-[#1E4D39] transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'प्रिंट करें' : 'Print'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#DCD3C2] bg-[#FAF7F2] text-[#1A211E] text-xs font-semibold hover:bg-[#E8E0D2] transition-colors cursor-pointer"
            >
              {lang === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
