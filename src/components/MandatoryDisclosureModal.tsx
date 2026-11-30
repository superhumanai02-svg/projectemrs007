import React from 'react';
import { X, Printer, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';
import { MANDATORY_DISCLOSURE_TABLES, SCHOOL_METADATA, Language } from '../data/schoolData';
import { InstitutionalCrest } from './InstitutionalCrest';

interface MandatoryDisclosureModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const MandatoryDisclosureModal: React.FC<MandatoryDisclosureModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F291E]/80 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclosure-title"
    >
      <div className="relative w-full max-w-4xl bg-[#FAF7F2] border-2 border-[#143628] rounded-xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="bg-[#143628] text-[#FAF7F2] px-6 py-4 flex items-center justify-between border-b-4 border-[#D99B26]">
          <div className="flex items-center gap-3">
            <InstitutionalCrest className="w-11 h-11 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#D99B26] font-mono-code">
                APPENDIX – IX • CENTRAL BOARD OF SECONDARY EDUCATION (CBSE)
              </p>
              <h3 id="disclosure-title" className="font-serif-editorial text-lg sm:text-xl font-bold">
                {lang === 'hi'
                  ? 'अनिवार्य सार्वजनिक प्रकटीकरण (Mandatory Public Disclosure)'
                  : 'Mandatory Public Disclosure (CBSE SARAS Compliance)'}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-[#1E4D39] hover:bg-[#C85A32] text-[#FAF7F2] transition-colors cursor-pointer"
            aria-label="Close disclosure modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 sm:p-8 space-y-8 max-h-[75vh] overflow-y-auto">
          {/* Section A: General Info */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-serif-editorial text-lg font-bold text-[#143628]">
                A. General Information
              </h4>
              <span className="text-xs font-mono-code text-[#1B6B45] bg-[#1B6B45]/10 px-2.5 py-1 rounded-sm font-semibold">
                Verified by MPSARAS / NESTS
              </span>
            </div>
            <div className="overflow-x-auto border border-[#DCD3C2] rounded-lg">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#F3EDE2] text-[#143628] border-b border-[#DCD3C2] font-mono-code text-xs">
                    <th className="py-2.5 px-3 w-14">SL. NO.</th>
                    <th className="py-2.5 px-4">INFORMATION</th>
                    <th className="py-2.5 px-4">DETAILS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD3C2]">
                  {MANDATORY_DISCLOSURE_TABLES.generalInfo.map((row) => (
                    <tr key={row.sl} className="hover:bg-[#F3EDE2]/50">
                      <td className="py-2.5 px-3 font-mono-code text-[#4A5550]">{row.sl}</td>
                      <td className="py-2.5 px-4 font-medium text-[#1A211E]">{row.label}</td>
                      <td className="py-2.5 px-4 font-mono-code font-semibold text-[#143628]">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section B: Statutory Documents */}
          <div>
            <h4 className="font-serif-editorial text-lg font-bold text-[#143628] mb-3">
              B. Documents and Statutory Certificates (Govt. Residential Institution)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'CBSE Affiliation Extension Letter (Govt. Category)', ref: 'CBSE/AFF/1020048/EX-02194' },
                { title: 'MPSARAS / Tribal Welfare Dept. Society Registration', ref: 'MP/SOC/BPL/1999-2000/EMRS' },
                { title: 'PWD Building Structural Safety Certificate (Betul Div.)', ref: 'PWD/BTL/SHP/2026-27/SAFE-88' },
                { title: 'Fire Safety & Hostel Evacuation NOC', ref: 'FIRE/NP-SHAHPUR/2026/112' },
                { title: 'PHE Drinking Water & Mess Hygiene Testing Certificate', ref: 'PHED/BETUL/LAB/2026/0419' },
                { title: 'Academic Calendar & Parent-Teacher (SMC) Constitution', ref: 'EMRS/SHP/SMC/2026-27/01' },
              ].map((doc, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg border border-[#DCD3C2] bg-[#F3EDE2]/60 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <FileText className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-[#1A211E]">{doc.title}</p>
                      <p className="text-[11px] font-mono-code text-[#4A5550] mt-0.5">Ref: {doc.ref}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono-code text-[#1B6B45] font-semibold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> On Record
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section C: Board Exam Results */}
          <div>
            <h4 className="font-serif-editorial text-lg font-bold text-[#143628] mb-3">
              C. CBSE Class X & Class XII Board Examination Results (Last 3 Years)
            </h4>
            <div className="overflow-x-auto border border-[#DCD3C2] rounded-lg">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#F3EDE2] text-[#143628] border-b border-[#DCD3C2] font-mono-code text-xs">
                    <th className="py-2.5 px-3">ACADEMIC YEAR</th>
                    <th className="py-2.5 px-3">CLASS X PASS %</th>
                    <th className="py-2.5 px-3">VIDYALAYA TOPPER (CLASS X)</th>
                    <th className="py-2.5 px-3">CLASS XII PASS %</th>
                    <th className="py-2.5 px-3">VIDYALAYA TOPPER (CLASS XII)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD3C2]">
                  {MANDATORY_DISCLOSURE_TABLES.boardResults.map((res) => (
                    <tr key={res.year} className="hover:bg-[#F3EDE2]/50">
                      <td className="py-2.5 px-3 font-mono-code font-bold text-[#1A211E]">{res.year}</td>
                      <td className="py-2.5 px-3 font-mono-code text-[#1B6B45] font-semibold">
                        {res.classXPercent} ({res.classXPassed}/{res.classXRegistered})
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#1A211E]">{res.classXTopper || '—'}</td>
                      <td className="py-2.5 px-3 font-mono-code text-[#143628] font-semibold">
                        {res.classXIIPercent} ({res.classXIIPassed}/{res.classXIIRegistered})
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#1A211E]">{res.schoolTopper}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section D: School Infrastructure */}
          <div>
            <h4 className="font-serif-editorial text-lg font-bold text-[#143628] mb-3">
              D. School & Residential Campus Infrastructure
            </h4>
            <div className="overflow-x-auto border border-[#DCD3C2] rounded-lg">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#F3EDE2] text-[#143628] border-b border-[#DCD3C2] font-mono-code text-xs">
                    <th className="py-2.5 px-3 w-14">SL. NO.</th>
                    <th className="py-2.5 px-4">PARAMETER</th>
                    <th className="py-2.5 px-4">SPECIFICATION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD3C2]">
                  {MANDATORY_DISCLOSURE_TABLES.infrastructureInfo.map((row) => (
                    <tr key={row.sl} className="hover:bg-[#F3EDE2]/50">
                      <td className="py-2.5 px-3 font-mono-code text-[#4A5550]">{row.sl}</td>
                      <td className="py-2.5 px-4 font-medium text-[#1A211E]">{row.label}</td>
                      <td className="py-2.5 px-4 font-mono-code text-[#143628] font-semibold">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#F3EDE2] px-6 py-4 border-t border-[#DCD3C2] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#1B6B45] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Certified True Copy • UDISE+: {SCHOOL_METADATA.udiseCode}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] text-xs sm:text-sm font-semibold hover:bg-[#1E4D39] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Disclosure
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#DCD3C2] bg-[#FAF7F2] text-[#1A211E] text-xs sm:text-sm font-semibold hover:bg-[#E8E0D2] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
