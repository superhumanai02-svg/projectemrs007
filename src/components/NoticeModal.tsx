import React from 'react';
import { X, Printer, FileCheck2, Calendar, Building2, ShieldCheck } from 'lucide-react';
import { NoticeItem, SCHOOL_METADATA, Language } from '../data/schoolData';
import { InstitutionalCrest } from './InstitutionalCrest';

interface NoticeModalProps {
  notice: NoticeItem | null;
  onClose: () => void;
  lang: Language;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({ notice, onClose, lang }) => {
  if (!notice) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F291E]/75 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-notice-title"
    >
      <div className="relative w-full max-w-3xl bg-[#FAF7F2] border-2 border-[#143628] rounded-xl shadow-2xl overflow-hidden my-8">
        {/* Top Official Letterhead Strip */}
        <div className="bg-[#143628] text-[#FAF7F2] px-6 py-4 flex items-center justify-between border-b-4 border-[#D99B26]">
          <div className="flex items-center gap-3">
            <InstitutionalCrest className="w-11 h-11 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#D99B26] font-mono-code">
                OFFICE OF THE PRINCIPAL • OFFICIAL CIRCULAR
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

        {/* Letterhead Metadata Bar */}
        <div className="bg-[#F3EDE2] px-6 py-3 border-b border-[#DCD3C2] flex flex-wrap items-center justify-between gap-3 text-xs font-mono-code text-[#4A5550]">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#C85A32]" />
            <span>MEMO NO: <strong className="text-[#1A211E]">{notice.memoNo}</strong></span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#143628]" />
              Dated: <strong className="text-[#1A211E]">{notice.date}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-[#143628]/10 text-[#143628] font-semibold">
              {notice.category}
            </span>
          </div>
        </div>

        {/* Circular Content Body */}
        <div className="p-6 sm:p-8 space-y-5 max-h-[70vh] overflow-y-auto">
          <div className="space-y-2">
            <h3
              id="modal-notice-title"
              className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#143628] leading-snug"
            >
              {lang === 'hi' ? notice.titleHi : notice.titleEn}
            </h3>
            {lang === 'en' && (
              <p className="text-sm text-[#4A5550] font-medium">
                {notice.titleHi}
              </p>
            )}
          </div>

          <div className="p-4 rounded-lg bg-[#F3EDE2]/70 border-l-4 border-[#C85A32] text-sm text-[#1A211E] leading-relaxed">
            <strong>{lang === 'hi' ? 'सारांश / मुख्य निर्देश:' : 'Executive Summary:'}</strong>{' '}
            {lang === 'hi' ? notice.summaryHi : notice.summaryEn}
          </div>

          <div className="space-y-3 text-sm sm:text-base text-[#1A211E] leading-relaxed">
            {notice.fullBodyEn.map((paragraph, idx) => (
              <p key={idx} className="text-justify">
                <span className="font-mono-code text-xs font-semibold text-[#C85A32] mr-2">
                  [{idx + 1}.0]
                </span>
                {paragraph}
              </p>
            ))}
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

            <div className="sm:text-right border border-[#DCD3C2] bg-[#F3EDE2] px-4 py-3 rounded-lg">
              <div className="flex items-center sm:justify-end gap-1.5 text-xs font-semibold text-[#1B6B45] mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Digitally Verified Circular</span>
              </div>
              <p className="text-xs font-bold text-[#1A211E]">Sd/- Principal</p>
              <p className="text-[11px] text-[#4A5550]">{notice.issuedBy}</p>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="bg-[#F3EDE2] px-6 py-4 border-t border-[#DCD3C2] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono-code text-[#4A5550]">
            Official Record Size: {notice.attachmentSize}
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] text-xs sm:text-sm font-semibold hover:bg-[#1E4D39] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {lang === 'hi' ? 'परिपत्र प्रिंट करें' : 'Print Official Circular'}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#DCD3C2] bg-[#FAF7F2] text-[#1A211E] text-xs sm:text-sm font-semibold hover:bg-[#E8E0D2] transition-colors cursor-pointer"
            >
              {lang === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
