import { useState } from 'react';
import { ChurchCrossIcon } from './SidebarNav';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover object-center',
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EBF1EC] text-[#4E6E58] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ChurchCrossIcon className="w-7 h-7 mb-2 opacity-80" />
        <p className="text-xs font-medium text-[#2C4334] max-w-[14rem]">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#E7ECE8] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full transition-transform duration-500 ease-out ${imgClassName}`}
      />
    </div>
  );
}
