import { useState } from 'react';

interface ArchivalImageProps {
  src: string;
  alt: string;
  caption?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  aspectClass?: string;
  fullHeight?: boolean;
}

export function ArchivalImage({
  src,
  alt,
  caption,
  fallbackTitle,
  fallbackSubtitle,
  aspectClass = 'aspect-[16/9]',
  fullHeight = false,
}: ArchivalImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={fullHeight ? 'flex h-full flex-col' : 'w-full'}>
      <div
        className={`relative overflow-hidden border border-[#E2E0DA] bg-[#F3F2EE] ${
          fullHeight ? 'min-h-[280px] flex-1' : aspectClass
        }`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#F3F2EE] p-8 text-center">
            <p className="font-serif text-2xl font-semibold text-[#111315]">{fallbackTitle}</p>
            {fallbackSubtitle && (
              <p className="mt-2 max-w-md text-sm text-[#4A4F55]">{fallbackSubtitle}</p>
            )}
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 font-serif text-xs italic text-[#696E77]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
