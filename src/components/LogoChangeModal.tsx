import React, { useState, useEffect } from 'react';
import { X, Upload, Link as LinkIcon, RotateCcw, Check, ShieldCheck, Image as ImageIcon, Camera } from 'lucide-react';
import { loadCustomLogo, saveCustomLogo, deleteCustomLogo } from '../utils/photoStorage';
import { InstitutionalCrest } from './InstitutionalCrest';

interface LogoChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const LogoChangeModal: React.FC<LogoChangeModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const [currentLogo, setCurrentLogo] = useState<string | null>(null);
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState<string>('');
  const [isSavedNotice, setIsSavedNotice] = useState<boolean>(false);
  const [cloudWarning, setCloudWarning] = useState<string | null>(null);
  const cloudSyncFailedRef = React.useRef<boolean>(false);
  const cloudSyncErrorCodeRef = React.useRef<string | undefined>(undefined);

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
      loadCustomLogo().then((logo) => {
        setCurrentLogo(logo);
        setPreviewLogo(logo);
      });
      setIsSavedNotice(false);
      setCloudWarning(null);
      setUrlInput('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle uploading image from device
  const handleFileUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        setPreviewLogo(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle applying manual URL
  const handleApplyUrl = () => {
    if (!urlInput.trim()) return;
    setPreviewLogo(urlInput.trim());
  };

  // Permanently save the selected logo
  const handleSaveLogo = async () => {
    if (!previewLogo) return;
    setCloudWarning(null);
    cloudSyncFailedRef.current = false;
    cloudSyncErrorCodeRef.current = undefined;
    const savedUrl = await saveCustomLogo(previewLogo);
    setCurrentLogo(savedUrl);
    setPreviewLogo(savedUrl);
    if (cloudSyncFailedRef.current) {
      const isQuota = cloudSyncErrorCodeRef.current === 'quota_exceeded';
      setCloudWarning(
        isQuota
          ? lang === 'hi'
            ? 'लोगो पोर्टल पर सहेजा गया है। (निशुल्क क्लाउड कोटा कल स्वतः रीसेट होगा)'
            : 'Saved on portal — daily free Cloud quota resets tomorrow.'
          : lang === 'hi'
          ? 'लोगो पोर्टल पर सहेजा गया है। (क्लाउड बैकअप हेतु ऊपर Google से जोड़ें)'
          : 'Saved on portal. Connect Google above to also backup in Cloud.'
      );
    }
    setIsSavedNotice(true);
    setTimeout(() => {
      onClose();
    }, 1100);
  };

  // Revert back to official default emblem
  const handleResetToDefault = async () => {
    setCloudWarning(null);
    cloudSyncFailedRef.current = false;
    cloudSyncErrorCodeRef.current = undefined;
    await deleteCustomLogo();
    setCurrentLogo(null);
    setPreviewLogo(null);
    if (cloudSyncFailedRef.current) {
      const isQuota = cloudSyncErrorCodeRef.current === 'quota_exceeded';
      setCloudWarning(
        isQuota
          ? lang === 'hi'
            ? 'पोर्टल पर डिफ़ॉल्ट लोगो रीसेट हुआ। (क्लाउड कोटा कल रीसेट होगा)'
            : 'Reset on portal — daily free Cloud quota resets tomorrow.'
          : lang === 'hi'
          ? 'पोर्टल पर रीसेट हुआ। (क्लाउड सिंक हेतु Google से जोड़ें)'
          : 'Reset on portal. Connect Google above to sync Cloud.'
      );
    }
    setIsSavedNotice(true);
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logo-modal-title"
    >
      <div className="bg-[#FAF7F2] border border-[#DCD3C2] rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#143628] px-6 py-4 flex items-center justify-between text-[#FAF7F2]">
          <div className="flex items-center gap-2.5">
            <Camera className="w-5 h-5 text-[#D99B26]" />
            <h3 id="logo-modal-title" className="font-serif-editorial text-lg font-bold">
              {lang === 'hi' ? 'विद्यालय का लोगो बदलें / अपलोड करें' : 'Change School Logo / Upload Link'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#1E4D39] hover:bg-[#C85A32] text-[#FAF7F2] transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {cloudWarning && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-xs font-medium">
              {cloudWarning}
            </div>
          )}
          {/* Live Logo Preview Box */}
          <div className="flex flex-col items-center justify-center p-5 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2]">
            <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#4A5550] mb-3">
              {previewLogo
                ? (lang === 'hi' ? 'वर्तमान नया लोगो (पूर्वावलोकन)' : 'NEW LOGO PREVIEW')
                : (lang === 'hi' ? 'आधिकारिक डिफ़ॉल्ट लोगो' : 'OFFICIAL EMBLEM')}
            </span>

            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-md border-2 border-[#143628]/30 p-1">
              {previewLogo ? (
                <img
                  src={previewLogo}
                  alt="Logo preview"
                  className="w-full h-full object-contain rounded-full"
                />
              ) : (
                <InstitutionalCrest className="w-full h-full" />
              )}
            </div>

            {isSavedNotice && (
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B6B45]/15 text-[#1B6B45] text-xs font-semibold font-mono-code">
                <Check className="w-4 h-4" />
                <span>
                  {lang === 'hi'
                    ? 'लोगो स्थायी रूप से सहेज लिया गया!'
                    : 'Logo Permanently Saved in Portal!'}
                </span>
              </div>
            )}
          </div>

          {/* Action 1: Upload from Computer or Phone */}
          <div>
            <label className="block text-xs font-mono-code uppercase font-bold text-[#143628] mb-2">
              {lang === 'hi' ? '१. अपने फोन / कंप्यूटर से लोगो अपलोड करें:' : '1. Upload Logo from Device (File):'}
            </label>
            <label className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2] text-sm font-semibold cursor-pointer transition-colors shadow-xs text-center">
              <Upload className="w-4 h-4 text-[#D99B26]" />
              <span>{lang === 'hi' ? 'डिवाइस से फ़ाइल चुनें (PNG, JPG, SVG, WebP)' : 'Select Image File (PNG, JPG, SVG, WebP)'}</span>
              <input
                type="file"
                accept="image/*,.svg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
            </label>
          </div>

          {/* Action 2: Or Paste Image URL */}
          <div>
            <label className="block text-xs font-mono-code uppercase font-bold text-[#143628] mb-2">
              {lang === 'hi' ? '२. या ऑनलाइन इमेज लिंक दर्ज करें:' : '2. Or Paste Image Link / URL:'}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="w-4 h-4 text-[#4A5550] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#DCD3C2] bg-white text-[#1A211E] focus:outline-none focus:border-[#143628]"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyUrl}
                className="px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#D99B26] text-white text-xs font-semibold cursor-pointer transition-colors shrink-0"
              >
                {lang === 'hi' ? 'लागू करें' : 'Preview Link'}
              </button>
            </div>
          </div>

          {/* Action 3: Reset / Revert to Official Vector Crest */}
          {currentLogo && (
            <div className="pt-2 border-t border-[#DCD3C2] flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetToDefault}
                className="inline-flex items-center gap-1.5 text-xs text-[#B91C1C] hover:underline font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'डिफ़ॉल्ट आधिकारिक लोगो पर वापस जाएं' : 'Revert to Official Default Logo'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[#F3EDE2] px-6 py-4 border-t border-[#DCD3C2] flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-[#1B6B45] font-semibold font-mono-code">
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'hi' ? 'स्थायी डेटाबेस सिंक' : 'Permanent Portal Sync'}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#DCD3C2] text-xs font-semibold text-[#4A5550] hover:bg-white transition-colors cursor-pointer"
            >
              {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSaveLogo}
              disabled={!previewLogo || previewLogo === currentLogo}
              className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                previewLogo && previewLogo !== currentLogo
                  ? 'bg-[#143628] hover:bg-[#1E4D39] text-[#FAF7F2] shadow-xs'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {lang === 'hi' ? 'स्थायी रूप से सहेजें' : 'Save Logo Permanently'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
