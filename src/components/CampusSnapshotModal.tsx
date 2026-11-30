import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  Link as LinkIcon,
  RotateCcw,
  Check,
  Camera,
  Image as ImageIcon,
  Sparkles,
  Info,
  MapPin,
  Building,
  Save,
  CheckCircle,
  Eye,
} from 'lucide-react';
import {
  CampusSnapshotData,
  optimizeGalleryPhoto,
} from '../utils/photoStorage';
import campusSnapshotImg from '../assets/images/campus_ict_lab_1791862731258.jpg';

interface CampusSnapshotModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
  snapshotData: CampusSnapshotData;
  onSave: (updated: CampusSnapshotData) => Promise<void>;
  onReset: () => Promise<void>;
}

export const CampusSnapshotModal: React.FC<CampusSnapshotModalProps> = ({
  isOpen,
  onClose,
  lang,
  snapshotData,
  onSave,
  onReset,
}) => {
  const [formData, setFormData] = useState<CampusSnapshotData>(snapshotData);
  const [imageTab, setImageTab] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isSavedSuccess, setIsSavedSuccess] = useState<boolean>(false);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  useEffect(() => {
    if (isOpen) {
      setFormData(snapshotData);
      setUrlInput(snapshotData.imageUrl.startsWith('data:') ? '' : snapshotData.imageUrl);
      setIsSavedSuccess(false);
      setShowResetConfirm(false);
      setErrorMsg(null);
    }
  }, [isOpen, snapshotData]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Handle file upload with client-side canvas compression
  const handleFileUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया वैध चित्र फ़ाइल चुनें (JPEG, PNG, WEBP)'
          : 'Please select a valid image file (JPEG, PNG, WEBP)'
      );
      return;
    }

    try {
      setIsProcessing(true);
      setErrorMsg(null);
      const optimizedUrl = await optimizeGalleryPhoto(file);
      setFormData((prev) => ({
        ...prev,
        imageUrl: optimizedUrl,
      }));
    } catch (err) {
      console.error('Error optimizing snapshot image:', err);
      setErrorMsg(
        lang === 'hi'
          ? 'फ़ोटो लोड करने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
          : 'Failed to process image. Please try again.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyUrl = () => {
    if (!urlInput.trim()) return;
    setFormData((prev) => ({
      ...prev,
      imageUrl: urlInput.trim(),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.imageUrl) {
      setErrorMsg(lang === 'hi' ? 'कृपया एक छायाचित्र चुनें' : 'Please select an image');
      return;
    }

    try {
      setIsProcessing(true);
      setErrorMsg(null);
      cloudSyncFailedRef.current = false;
      cloudSyncErrorCodeRef.current = undefined;
      await onSave(formData);
      if (cloudSyncFailedRef.current) {
        const isQuota = cloudSyncErrorCodeRef.current === 'quota_exceeded';
        setErrorMsg(
          isQuota
            ? lang === 'hi'
              ? 'पोर्टल पर सहेजा गया! (आज का निशुल्क क्लाउड कोटा पूरा — कल स्वतः सिंक होगा)'
              : 'Saved to portal! (Daily free Cloud quota reached — will sync later)'
            : lang === 'hi'
            ? 'पोर्टल पर सहेजा गया! (क्लाउड बैकअप हेतु ऊपर Google से जोड़ें)'
            : 'Saved to portal! (Connect Google above for Cloud backup)'
        );
      }
      setIsSavedSuccess(true);
      setTimeout(() => {
        setIsSavedSuccess(false);
        onClose();
      }, 1100);
    } catch (err) {
      console.error('Save error:', err);
      setErrorMsg(
        lang === 'hi' ? 'सहेजने में विफल। पुनः प्रयास करें।' : 'Failed to save. Please try again.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmReset = async () => {
    try {
      setIsProcessing(true);
      setErrorMsg(null);
      cloudSyncFailedRef.current = false;
      cloudSyncErrorCodeRef.current = undefined;
      await onReset();
      setShowResetConfirm(false);
      if (cloudSyncFailedRef.current) {
        const isQuota = cloudSyncErrorCodeRef.current === 'quota_exceeded';
        setErrorMsg(
          isQuota
            ? lang === 'hi'
              ? 'पोर्टल पर रीसेट हुआ! (क्लाउड कोटा कल रीसेट होगा)'
              : 'Reset on portal! (Daily Cloud quota resets tomorrow)'
            : lang === 'hi'
            ? 'पोर्टल पर रीसेट हुआ! (क्लाउड सिंक हेतु Google से जोड़ें)'
            : 'Reset on portal! (Connect Google above for Cloud sync)'
        );
      }
      setIsSavedSuccess(true);
      setTimeout(() => {
        setIsSavedSuccess(false);
        onClose();
      }, 1000);
    } catch (err) {
      console.error('Reset error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative max-w-3xl w-full bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DCD3C2] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#143628] px-5 sm:px-6 py-4 flex items-center justify-between text-[#FAF7F2] border-b border-[#D99B26]/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#D99B26]/20 border border-[#D99B26]/40 flex items-center justify-center">
              <Camera className="w-5 h-5 text-[#D99B26]" />
            </div>
            <div>
              <h3 className="font-serif-editorial text-lg sm:text-xl font-bold">
                {lang === 'hi' ? 'परिसर छायाचित्र व विवरण संपादित करें' : 'Edit Campus Snapshot & Details'}
              </h3>
              <p className="text-xs text-[#FAF7F2]/70 font-mono-code flex items-center gap-1.5 mt-0.5">
                <CheckCircle className="w-3.5 h-3.5 text-[#D99B26]" />
                <span>
                  {lang === 'hi'
                    ? 'स्थायी सर्वर स्टोरेज • फ़ोटो एवं विवरण हमेशा सुरक्षित रहेंगे'
                    : 'Saved permanently to server disk & portal database'}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#FAF7F2]/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-lg text-xs font-mono-code">
              {errorMsg}
            </div>
          )}

          {isSavedSuccess && (
            <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-lg text-xs font-mono-code flex items-center gap-2 animate-in fade-in">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>
                {lang === 'hi'
                  ? 'सफलतापूर्वक सहेजा गया! परिसर छायाचित्र अपडेट हो चुका है।'
                  : 'Saved successfully! Campus snapshot is now permanently updated.'}
              </span>
            </div>
          )}

          {/* Section 1: Image Source & Live Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#143628] flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#C85A32]" />
                <span>{lang === 'hi' ? '१. परिसर छायाचित्र (Image)' : '1. Campus Snapshot Image'}</span>
              </label>

              <div className="flex rounded-lg bg-[#EAE3D2] p-0.5 border border-[#DCD3C2]">
                <button
                  type="button"
                  onClick={() => setImageTab('upload')}
                  className={`px-3 py-1 rounded-md text-xs font-mono-code transition-colors cursor-pointer ${
                    imageTab === 'upload'
                      ? 'bg-[#143628] text-white font-bold shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628]'
                  }`}
                >
                  <Upload className="w-3 h-3 inline mr-1" />
                  {lang === 'hi' ? 'फ़ाइल अपलोड' : 'Upload File'}
                </button>
                <button
                  type="button"
                  onClick={() => setImageTab('url')}
                  className={`px-3 py-1 rounded-md text-xs font-mono-code transition-colors cursor-pointer ${
                    imageTab === 'url'
                      ? 'bg-[#143628] text-white font-bold shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628]'
                  }`}
                >
                  <LinkIcon className="w-3 h-3 inline mr-1" />
                  {lang === 'hi' ? 'वेब लिंक (URL)' : 'Web URL'}
                </button>
              </div>
            </div>

            {/* Upload or URL Controls */}
            {imageTab === 'upload' ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#C85A32]/40 hover:border-[#C85A32] bg-[#FAF7F2] hover:bg-[#F2ECE1] p-4 sm:p-5 rounded-xl text-center cursor-pointer transition-colors group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                />
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-[#C85A32]/10 group-hover:bg-[#C85A32]/20 text-[#C85A32] flex items-center justify-center transition-colors">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[#143628]">
                    {lang === 'hi'
                      ? 'अपने मोबाइल / कंप्यूटर से नई फ़ोटो चुनें'
                      : 'Click to browse & upload photo from device'}
                  </p>
                  <p className="text-[11px] text-[#4A5550] font-mono-code">
                    JPG, PNG, WEBP • {lang === 'hi' ? 'स्वतः ऑप्टिमाइज़्ड' : 'Auto client-optimized'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://example.com/campus-photo.jpg"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-mono-code rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:outline-hidden focus:border-[#143628] shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={handleApplyUrl}
                    className="px-4 py-2 bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2] text-xs font-mono-code font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    {lang === 'hi' ? 'लागू करें' : 'Apply'}
                  </button>
                </div>
              </div>
            )}

            {/* Live Visual Card Preview */}
            <div className="mt-4 rounded-xl overflow-hidden border-2 border-[#143628] shadow-md relative bg-[#0F291E] h-52 sm:h-64">
              <img
                src={formData.imageUrl}
                alt="Campus Snapshot Preview"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = campusSnapshotImg;
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F291E]/95 via-[#0F291E]/40 to-[#0F291E]/70 pointer-events-none" />

              {/* Preview Overlay Badges */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono-code pointer-events-none">
                <span className="px-2.5 py-0.5 rounded-sm bg-[#0F291E]/90 border border-[#D99B26]/40 text-[#D99B26] font-bold">
                  {lang === 'hi' ? formData.badgeTextHi : formData.badgeTextEn}
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-[#1B6B45] text-white font-semibold">
                  {lang === 'hi' ? formData.fundingBadgeHi : formData.fundingBadgeEn}
                </span>
              </div>

              {/* Preview Title & Subtitle */}
              <div className="absolute bottom-3 left-3 right-3 text-left pointer-events-none space-y-1">
                <p className="text-[10px] font-mono-code uppercase tracking-wider text-[#D99B26] flex items-center gap-1">
                  <Camera className="w-3 h-3 text-[#D99B26]" />
                  <span>{lang === 'hi' ? formData.subtitleHi : formData.subtitleEn}</span>
                </p>
                <h4 className="font-serif-editorial text-base sm:text-lg font-bold text-[#FAF7F2] line-clamp-2">
                  {lang === 'hi' ? formData.titleHi : formData.titleEn}
                </h4>
              </div>

              <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xs text-[10px] text-white font-mono-code px-2 py-0.5 rounded pointer-events-none flex items-center gap-1">
                <Eye className="w-3 h-3 text-[#D99B26]" />
                <span>{lang === 'hi' ? 'लाइव पूर्वावलोकन' : 'Live Preview'}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Titles & Text Customization */}
          <div className="space-y-4 pt-2 border-t border-[#DCD3C2]">
            <label className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#143628] flex items-center gap-1.5">
              <Building className="w-4 h-4 text-[#143628]" />
              <span>{lang === 'hi' ? '२. शीर्षक एवं विवरण (Titles & Badges)' : '2. Titles & Badges'}</span>
            </label>

            {/* Title (English & Hindi) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono-code font-semibold text-[#4A5550] mb-1">
                  Title (English)
                </label>
                <input
                  type="text"
                  value={formData.titleEn}
                  onChange={(e) => setFormData((p) => ({ ...p, titleEn: e.target.value }))}
                  required
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:border-[#143628] focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-code font-semibold text-[#4A5550] mb-1">
                  शीर्षक (हिन्दी)
                </label>
                <input
                  type="text"
                  value={formData.titleHi}
                  onChange={(e) => setFormData((p) => ({ ...p, titleHi: e.target.value }))}
                  required
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:border-[#143628] focus:outline-hidden"
                />
              </div>
            </div>

            {/* Subtitle / Header tagline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono-code font-semibold text-[#4A5550] mb-1">
                  Tagline / Subtitle (English)
                </label>
                <input
                  type="text"
                  value={formData.subtitleEn}
                  onChange={(e) => setFormData((p) => ({ ...p, subtitleEn: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:border-[#143628] focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-code font-semibold text-[#4A5550] mb-1">
                  टैगलाइन / उपशीर्षक (हिन्दी)
                </label>
                <input
                  type="text"
                  value={formData.subtitleHi}
                  onChange={(e) => setFormData((p) => ({ ...p, subtitleHi: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:border-[#143628] focus:outline-hidden"
                />
              </div>
            </div>

            {/* Location Badge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono-code font-semibold text-[#4A5550] mb-1">
                  Top Location Badge (English)
                </label>
                <input
                  type="text"
                  value={formData.badgeTextEn}
                  onChange={(e) => setFormData((p) => ({ ...p, badgeTextEn: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:border-[#143628] focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-code font-semibold text-[#4A5550] mb-1">
                  स्थान बैज (हिन्दी)
                </label>
                <input
                  type="text"
                  value={formData.badgeTextHi}
                  onChange={(e) => setFormData((p) => ({ ...p, badgeTextHi: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:border-[#143628] focus:outline-hidden"
                />
              </div>
            </div>

            {/* Funding Badge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono-code font-semibold text-[#4A5550] mb-1">
                  Funding Badge (English)
                </label>
                <input
                  type="text"
                  value={formData.fundingBadgeEn}
                  onChange={(e) => setFormData((p) => ({ ...p, fundingBadgeEn: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:border-[#143628] focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-code font-semibold text-[#4A5550] mb-1">
                  वित्तपोषण बैज (हिन्दी)
                </label>
                <input
                  type="text"
                  value={formData.fundingBadgeHi}
                  onChange={(e) => setFormData((p) => ({ ...p, fundingBadgeHi: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCD3C2] bg-white text-[#143628] focus:border-[#143628] focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-[#DCD3C2] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              {showResetConfirm ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600 font-semibold font-mono-code">
                    {lang === 'hi' ? 'पुष्टि करें?' : 'Reset to original?'}
                  </span>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    disabled={isProcessing}
                    className="px-2.5 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded font-mono-code font-bold transition-colors cursor-pointer"
                  >
                    {lang === 'hi' ? 'हाँ, रीसेट करें' : 'Yes, Reset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="px-2.5 py-1 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded font-mono-code transition-colors cursor-pointer"
                  >
                    {lang === 'hi' ? 'रद्द' : 'Cancel'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D99B26]/40 bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#143628] font-mono-code text-xs font-semibold transition-colors cursor-pointer"
                  title={lang === 'hi' ? 'मूल ईएमआरएस शाहपुर परिसर फोटो पुनर्स्थापित करें' : 'Restore official original campus photo'}
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#D99B26]" />
                  <span>{lang === 'hi' ? 'मूल फोटो पुनर्स्थापित करें' : 'Restore Official Photo'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial px-4 py-2 border border-[#DCD3C2] hover:bg-[#EAE3D2] text-[#143628] text-xs font-mono-code rounded-lg transition-colors cursor-pointer"
              >
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-1 sm:flex-initial px-5 py-2 bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2] text-xs font-mono-code font-bold rounded-lg shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isProcessing ? (
                  <span>{lang === 'hi' ? 'सहेजा जा रहा है...' : 'Saving...'}</span>
                ) : (
                  <>
                    <Save className="w-4 h-4 text-[#D99B26]" />
                    <span>{lang === 'hi' ? 'स्थायी रूप से सहेजें' : 'Save Permanently'}</span>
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
