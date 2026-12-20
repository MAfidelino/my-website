import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface StudioImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function StudioImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: StudioImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#18181C] via-[#111114] to-[#050506] text-[#A6A39D] p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 opacity-40" strokeWidth={1.5} />
        <span className="font-display text-lg text-[#F3F1ED]/80 tracking-wide">
          {fallbackTitle || alt}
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
      className={className}
    />
  );
}
