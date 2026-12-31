import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  MapPin,
  Phone,
  RotateCcw,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  BIO_MAX_LENGTH,
  clampBioText,
  getInitials,
  validateUsername,
} from '../utils/appLogic';
import { UserAvatar } from './UserAvatar';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  currentUser: UserProfile | null;
  existingUsernames: string[];
  onSave: (updates: {
    displayName: string;
    username: string;
    bio: string;
    phone: string;
    defaultAddress: string;
    photoUrl?: string;
  }) => {
    ok: boolean;
    errorKey?: 'requiredName' | 'usernameInvalid' | 'usernameTaken' | 'invalidPhone';
  };
}

/** Resize & square-crop uploaded avatar image to a lightweight JPEG data URL for fast localStorage persistence. */
function compressImageToAvatarDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Empty image'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        try {
          const targetSize = 256;
          const canvas = document.createElement('canvas');
          canvas.width = targetSize;
          canvas.height = targetSize;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileModal({
  open,
  onClose,
  lang,
  currentUser,
  existingUsernames,
  onSave,
}: ProfileModalProps) {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    if (open && currentUser) {
      setDisplayName(currentUser.displayName || '');
      setUsername(currentUser.username || '');
      setBio(clampBioText(currentUser.bio || ''));
      setPhone(currentUser.phone || '');
      setDefaultAddress(currentUser.defaultAddress || '');
      setPhotoUrl(currentUser.photoUrl);
      setErrorMsg('');
    }
  }, [open, currentUser]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !currentUser) return null;

  const liveUsernameCheck = username.trim()
    ? validateUsername(username, existingUsernames, currentUser.username)
    : null;

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg(t.profile.photoErrorInvalid);
      return;
    }
    setErrorMsg('');
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageToAvatarDataUrl(file);
      setPhotoUrl(dataUrl);
    } catch {
      setErrorMsg(t.profile.photoErrorInvalid);
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const result = onSave({
      displayName,
      username,
      bio,
      phone,
      defaultAddress,
      photoUrl,
    });

    if (!result.ok) {
      setErrorMsg(t.errors[result.errorKey || 'requiredName']);
      return;
    }
    onClose();
  };

  const hasGooglePhotoOption =
    Boolean(currentUser.googlePhotoUrl) && photoUrl !== currentUser.googlePhotoUrl;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-modal-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-start justify-between gap-3 bg-white shrink-0">
          <div>
            <h2 id="profile-modal-title" className="text-lg font-bold text-[#111827]">
              {t.profile.title}
            </h2>
            <p className="text-xs text-[#525866] mt-0.5 leading-relaxed">{t.profile.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.orders.close}
            className="w-9 h-9 rounded-lg hover:bg-[#F6F7F9] text-[#525866] hover:text-[#111827] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0" noValidate>
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Profile Picture Uploader */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-[#F0F1F4]">
              <div className="relative shrink-0 self-start">
                <UserAvatar
                  photoUrl={photoUrl}
                  initials={getInitials(displayName || currentUser.displayName)}
                  color={currentUser.photoColor}
                  name={displayName || currentUser.displayName}
                  sizeClass="w-20 h-20"
                  textClass="text-xl"
                  className="ring-2 ring-[#E4E7EC]"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={t.profile.changePhoto}
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#0F5C4D] hover:bg-[#0A463A] text-white border-2 border-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#111827]">{t.profile.photoLabel}</p>
                <p className="text-[11px] text-[#6B7280] mt-0.5 leading-relaxed">
                  {t.profile.photoHint}
                </p>

                <input
                  ref={fileInputRef}
                  id="profile-photo-input"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="sr-only"
                />

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[34px] px-3 rounded-lg bg-[#F6F7F9] hover:bg-[#E4E7EC] text-xs font-semibold text-[#111827] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#0F5C4D]" aria-hidden="true" />
                    <span>{t.profile.changePhoto}</span>
                  </button>

                  {hasGooglePhotoOption && (
                    <button
                      type="button"
                      onClick={() => setPhotoUrl(currentUser.googlePhotoUrl)}
                      className="min-h-[34px] px-3 rounded-lg border border-[#D0D5DD] hover:bg-[#F6F7F9] text-xs font-medium text-[#111827] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#525866]" aria-hidden="true" />
                      <span>{t.profile.useGooglePhoto}</span>
                    </button>
                  )}

                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoUrl(undefined)}
                      className="min-h-[34px] px-2.5 rounded-lg text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.profile.removePhoto}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label
                htmlFor="profile-fullname"
                className="block text-xs font-medium text-[#525866] mb-1"
              >
                {t.profile.fullNameLabel}
              </label>
              <div className="relative">
                <UserIcon
                  className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="profile-fullname"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t.profile.fullNamePlaceholder}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none"
                />
              </div>
            </div>

            {/* Unique @username */}
            <div>
              <label
                htmlFor="profile-username"
                className="block text-xs font-medium text-[#525866] mb-1"
              >
                {t.profile.usernameLabel}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#0F5C4D]">
                  @
                </span>
                <input
                  id="profile-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.replace(/^@+/, '').toLowerCase());
                    setErrorMsg('');
                  }}
                  placeholder={t.profile.usernamePlaceholder}
                  className="w-full h-11 pl-8 pr-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm font-medium outline-none"
                />
              </div>

              {liveUsernameCheck && (
                <p
                  className={`mt-1.5 text-xs font-medium flex items-center gap-1 ${
                    liveUsernameCheck.valid ? 'text-[#0F5C4D]' : 'text-[#B91C1C]'
                  }`}
                >
                  {liveUsernameCheck.valid ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {t.profile.usernameAvailable} (@{liveUsernameCheck.normalized})
                      </span>
                    </>
                  ) : (
                    <span>{t.errors[liveUsernameCheck.errorKey || 'usernameInvalid']}</span>
                  )}
                </p>
              )}
            </div>

            {/* Bio */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="profile-bio" className="text-xs font-medium text-[#525866]">
                  {t.profile.bioLabel}
                </label>
                <span className="text-[11px] text-[#6B7280] tabular-nums">
                  {bio.length} / {BIO_MAX_LENGTH}
                </span>
              </div>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={BIO_MAX_LENGTH}
                value={bio}
                onChange={(e) => setBio(clampBioText(e.target.value))}
                placeholder={t.profile.bioPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Checkout Defaults: Phone & Default Delivery Address */}
            <div className="pt-4 border-t border-[#F0F1F4] space-y-4">
              <p className="text-xs text-[#0F5C4D] bg-[#0F5C4D]/[0.06] rounded-xl px-3.5 py-2.5 leading-relaxed">
                {t.profile.checkoutAutoFillHint}
              </p>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-medium text-[#525866] mb-1"
                >
                  {t.profile.phoneLabel}
                </label>
                <div className="relative">
                  <Phone
                    className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.profile.phonePlaceholder}
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm tabular-nums outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-address"
                  className="block text-xs font-medium text-[#525866] mb-1"
                >
                  {t.profile.addressLabel}
                </label>
                <div className="relative">
                  <MapPin
                    className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <textarea
                    id="profile-address"
                    rows={2}
                    value={defaultAddress}
                    onChange={(e) => setDefaultAddress(e.target.value)}
                    placeholder={t.profile.addressPlaceholder}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none resize-none leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {errorMsg}
              </p>
            )}
          </div>

          {/* Sticky Footer Actions */}
          <div className="px-6 py-4 border-t border-[#E4E7EC] bg-white flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl border border-[#D0D5DD] hover:bg-[#F6F7F9] text-sm font-semibold text-[#111827] cursor-pointer"
            >
              {t.profile.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={uploadingPhoto}
              className="min-h-[44px] px-5 rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {t.profile.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
