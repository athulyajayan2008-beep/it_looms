import React, { useState } from 'react';
import { Shirt } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  scale?: number;
  loading?: 'lazy' | 'eager';
  fallbackLabel?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  objectPosition = '50% 50%',
  scale = 1,
  loading = 'lazy',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F1F6F3] via-[#E8EEEA] to-[#DCE4DF] text-[#1B4332] ${className}`}
      >
        <Shirt className="w-8 h-8 opacity-60 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#56605A] px-3 text-center line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      style={{
        objectPosition,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: objectPosition,
      }}
    />
  );
};
