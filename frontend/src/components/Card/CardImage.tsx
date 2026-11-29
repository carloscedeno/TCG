import React, { useState, useEffect, useRef } from 'react';
import { Shield } from 'lucide-react';
import { getOptimizedScryfallUrl } from '../../utils/imageOptimization';

interface CardImageProps {
  src?: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  testId?: string;
  size?: 'small' | 'normal' | 'large';
  fallbackIconSize?: number;
  objectFit?: 'cover' | 'contain' | 'fill';
  placeholderSrc?: string;
}

export const CardImage: React.FC<CardImageProps> = ({ src, fallbackSrc, alt, className = '', testId = 'product-image', size = 'normal', fallbackIconSize = 40, objectFit = 'cover', placeholderSrc }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [useBackupSrc, setUseBackupSrc] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const activeSrc = useBackupSrc && fallbackSrc ? fallbackSrc : src;
  const optimizedSrc = useFallback ? activeSrc : getOptimizedScryfallUrl(activeSrc, size);

  // Auto-generate a small placeholder for progressive loading if requesting a larger image
  const autoPlaceholderSrc = useBackupSrc ? undefined : (placeholderSrc || (size !== 'small' ? getOptimizedScryfallUrl(activeSrc, 'small') : undefined));

  // Reset fallback state only when primary src changes; avoid hiding loaded image when only fallbackSrc changes
  useEffect(() => {
    setHasError(false);
    setUseFallback(false);
    setUseBackupSrc(false);
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [optimizedSrc]);

  const handleError = () => {
    if (!useFallback && activeSrc !== optimizedSrc) {
      setUseFallback(true);
    } else if (!useBackupSrc && fallbackSrc && fallbackSrc !== activeSrc) {
      setUseBackupSrc(true);
      setUseFallback(false);
    } else {
      setHasError(true);
    }
  };

  if (!optimizedSrc || hasError) {
    return (
      <div className={`flex flex-col items-center justify-center w-full h-full text-neutral-600 p-4 bg-transparent ${className}`}>
        <Shield size={fallbackIconSize} className="mb-2 opacity-20" />
        <span className="text-[10px] uppercase tracking-widest font-bold opacity-50 text-center">Imagen No Disponible</span>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full bg-transparent overflow-hidden ${className}`}>
      {/* Skeleton Shimmer Overlay */}
      {!isLoaded && (
        autoPlaceholderSrc ? (
            <img src={autoPlaceholderSrc} alt={alt} referrerPolicy="no-referrer" className={`absolute inset-0 w-full h-full object-${objectFit} opacity-50 blur-sm z-0`} />
        ) : (
            <div className="absolute inset-0 z-0 bg-slate-800/50 animate-pulse flex items-center justify-center">
              <Shield size={fallbackIconSize} className="opacity-10" />
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
            </div>
        )
      )}

      {/* Actual Image */}
      <img
        ref={imgRef}
        src={optimizedSrc}
        alt={alt}
        className={`w-full h-full object-${objectFit} transition-opacity duration-500 ease-in-out absolute inset-0 z-10 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        data-testid={testId}
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
      />
    </div>
  );
};
