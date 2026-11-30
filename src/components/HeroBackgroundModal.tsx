import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  Link as LinkIcon,
  RotateCcw,
  Image as ImageIcon,
  Save,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import { optimizeHeroBackgroundPhoto } from '../utils/photoStorage';
import satpuraCampusHeroImg from '../assets/images/satpura_campus_hero_1795054792179.jpg';

interface HeroBackgroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
  currentUrl: string | null;
  onSave: (url: string) => Promise<void>;
  onReset: () => Promise<void>;
}

export const HeroBackgroundModal: React.FC<HeroBackgroundModalProps> = ({
  isOpen,
  onClose,
  lang,
  currentUrl,
  onSave,
  onReset,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string>(currentUrl || satpuraCampusHeroImg);
  const [urlInput, setUrlInput] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const effective = currentUrl || satpuraCampusHeroImg;
      setPreviewUrl(effective);
      setUrlInput(currentUrl && !currentUrl.startsWith('data:') ? currentUrl : '');
      setIsSaved(false);
      setErrorMsg(null);
    }
  }, [isOpen, currentUrl]);

  if (!isOpen) return null;

  const handleFileChange = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया वैध चित्र फ़ाइल चुनें (JPG, PNG, WEBP)'
          : 'Please choose a valid image file (JPG, PNG, WEBP)'
      );
      return;
    }
    try {
      setIsSaving(true);
      setErrorMsg(null);
      const optimized = await optimizeHeroBackgroundPhoto(file);
      setPreviewUrl(optimized);
      setUrlInput('');
    } catch {
      setErrorMsg(
        lang === 'hi' ? 'चित्र लोड करने में त्रुटि हुई।' : 'Failed to process image.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyUrl = () => {
    if (!urlInput.trim()) return;
    setPreviewUrl(urlInput.trim());
    setErrorMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) return;
    try {
      setIsSaving(true);
      setErrorMsg(null);
      await onSave(previewUrl);
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        onClose();
      }, 900);
    } catch {
      setErrorMsg(
        lang === 'hi' ? 'पृष्ठभूमि सहेजने में त्रुटि हुई।' : 'Failed to save background image.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefault = async () => {
    try {
      setIsSaving(true);
      setErrorMsg(null);
      await onReset();
      setPreviewUrl(satpuraCampusHeroImg);
      setUrlInput('');
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        onClose();
      }, 850);
    } catch {
      setErrorMsg(
        lang === 'hi' ? 'रीसेट करने में त्रुटि हुई।' : 'Failed to reset background.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-w-xl w-full bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DCD3C2] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#143628] px-5 py-4 flex items-center justify-between text-[#FAF7F2] border-b border-[#D99B26]/30">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="w-5 h-5 text-[#D99B26]" />
            <div>
              <h3 className="font-serif-editorial text-lg font-bold">
                {lang === 'hi' ? 'फ्रंट पेज बैकग्राउंड फ़ोटो बदलें' : 'Change Front-Page Hero Background'}
              </h3>
              <p className="text-[11px] font-mono-code text-[#FAF7F2]/75">
                {lang === 'hi' ? 'पोर्टल पर स्थायी रूप से सुरक्षित' : 'Saved permanently in portal storage'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#FAF7F2]/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {isSaved && (
            <div className="p-3 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>
                {lang === 'hi'
                  ? 'फ्रंट पेज बैकग्राउंड स्थायी रूप से सहेजा गया!'
                  : 'Front-page background permanently saved!'}
              </span>
            </div>
          )}

          {/* Live Hero Scrim Preview */}
          <div className="relative h-44 rounded-xl overflow-hidden border border-[#DCD3C2] bg-[#FAF7F2]">
            <img
              src={previewUrl}
              alt="Front-page background preview"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = satpuraCampusHeroImg;
              }}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/92 via-[#FAF7F2]/78 to-[#FAF7F2]/45 pointer-events-none" />
            <div className="absolute inset-0 p-4 flex flex-col justify-between pointer-events-none">
              <span className="self-end px-2 py-0.5 rounded bg-black/60 text-white font-mono-code text-[10px] flex items-center gap-1">
                <Eye className="w-3 h-3 text-[#D99B26]" />
                {lang === 'hi' ? 'लाइव पूर्वावलोकन' : 'Live Scrim Preview'}
              </span>
              <div className="max-w-xs">
                <p className="font-serif-editorial text-sm font-bold text-[#143628]">
                  {lang === 'hi'
                    ? 'सतपुड़ा अंचल उत्कृष्ट आवासीय परिसर'
                    : 'Satpura Valley Residential Campus'}
                </p>
                <p className="text-[11px] text-[#4A5550]">
                  {lang === 'hi'
                    ? 'पठनीयता एवं उच्च कंट्रास्ट सुरक्षित'
                    : 'Text contrast & readability preserved'}
                </p>
              </div>
            </div>
          </div>

          {/* Upload File */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileChange(file);
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-[#143628]/35 hover:border-[#143628] bg-white hover:bg-[#F3EDE2] text-[#143628] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#C85A32]" />
              <span>
                {lang === 'hi'
                  ? 'डिवाइस से नई बैकग्राउंड फ़ोटो चुनें (JPG, PNG, WEBP)'
                  : 'Upload New Background Photo from Device (JPG, PNG, WEBP)'}
              </span>
            </button>
          </div>

          {/* Or Image URL */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <LinkIcon className="w-3.5 h-3.5 text-[#4A5550] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/campus-view.jpg"
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:outline-hidden focus:border-[#143628]"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyUrl}
              className="px-3.5 py-2 rounded-lg bg-[#C85A32] hover:bg-[#D99B26] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {lang === 'hi' ? 'लागू करें' : 'Apply Link'}
            </button>
          </div>

          <div className="pt-3 border-t border-[#DCD3C2] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleResetDefault}
              disabled={isSaving}
              className="px-3 py-2 rounded-lg border border-[#D99B26]/50 bg-[#F3EDE2] hover:bg-[#EAE1D0] text-[#143628] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>{lang === 'hi' ? 'डिफ़ॉल्ट परिसर बैकग्राउंड' : 'Default Campus Scene'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-[#DCD3C2] text-xs font-semibold text-[#4A5550] hover:bg-[#F3EDE2] cursor-pointer"
              >
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-lg bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5 text-[#D99B26]" />
                <span>
                  {isSaving
                    ? lang === 'hi'
                      ? 'सहेजा जा रहा है...'
                      : 'Saving...'
                    : lang === 'hi'
                    ? 'स्थायी रूप से सहेजें'
                    : 'Save Background'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
