import type { Gender } from '../types/matrimony';

interface ProfileAvatarProps {
  gender?: Gender;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ProfileAvatarProps['size']>, string> = {
  sm: 'w-11 h-11',
  md: 'w-16 h-16',
  lg: 'w-20 h-20 sm:w-24 sm:h-24',
  xl: 'w-28 h-28',
};

/**
 * Clean circular profile avatar icon (privacy-first, no uploaded photos).
 * Displays a refined circular silhouette icon styled for bride or groom profiles.
 */
export function ProfileAvatar({ gender, size = 'lg', className = '' }: ProfileAvatarProps) {
  const isBride = gender === 'bride';

  const outerStyle = isBride
    ? 'bg-gradient-to-br from-[#FFF7ED] via-[#FEF3C7] to-[#DBEAFE] border-[#F59E0B]/60 text-[#1E3A8A]'
    : 'bg-gradient-to-br from-[#EFF6FF] via-[#DBEAFE] to-[#BFDBFE] border-[#2563EB]/45 text-[#0F2D7A]';

  const innerRing = isBride ? 'ring-[#FACC15]/50' : 'ring-[#93C5FD]/60';

  return (
    <div
      aria-hidden="true"
      className={`rounded-full border-2 ring-4 ${outerStyle} ${innerRing} ${SIZE_CLASSES[size]} flex items-center justify-center overflow-hidden shadow-md shrink-0 ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle circular glow */}
        <circle
          cx="32"
          cy="32"
          r="30"
          fill={isBride ? '#FEF9C3' : '#DBEAFE'}
          fillOpacity="0.45"
        />
        {/* Clean classic circular profile avatar silhouette */}
        {isBride ? (
          <>
            {/* Graceful draped silhouette for Bride */}
            <path
              d="M21 25C21 17.8 25.8 13 32 13C38.2 13 43 17.8 43 25C43 29.8 41.2 33.2 39 35.5C37.2 37.3 34.8 38 32 38C29.2 38 26.8 37.3 25 35.5C22.8 33.2 21 29.8 21 25Z"
              fill="#1E3A8A"
              fillOpacity="0.16"
            />
            <circle cx="32" cy="24" r="9.5" fill="#1E3A8A" />
            <path
              d="M14 55C15.5 44.5 22.8 38.5 32 38.5C41.2 38.5 48.5 44.5 50 55"
              fill="#1E3A8A"
            />
            <path
              d="M22.5 42.5C25.5 45.2 28.7 46.5 32 46.5C35.3 46.5 38.5 45.2 41.5 42.5"
              stroke="#FACC15"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            {/* Classic clean circular profile silhouette for Groom / General */}
            <circle cx="32" cy="24" r="10" fill="#163B9E" />
            <path
              d="M13 55C14.8 44 22.3 38 32 38C41.7 38 49.2 44 51 55"
              fill="#163B9E"
            />
            <path
              d="M27 38.8L32 45L37 38.8"
              stroke="#FACC15"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>
    </div>
  );
}
