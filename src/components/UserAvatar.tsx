import { useEffect, useState } from 'react';

interface UserAvatarProps {
  photoUrl?: string;
  initials: string;
  color: string;
  name: string;
  sizeClass?: string;
  textClass?: string;
  className?: string;
}

/**
 * Circular avatar that gracefully falls back from uploaded/Google photo URL to initials
 * when no photo is present or if an external image fails to load.
 */
export function UserAvatar({
  photoUrl,
  initials,
  color,
  name,
  sizeClass = 'w-8 h-8',
  textClass = 'text-xs',
  className = '',
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);

  if (photoUrl && !imgFailed) {
    return (
      <img
        src={photoUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover object-center bg-[#EFEFF1] shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded-full ${textClass} font-bold text-white flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
