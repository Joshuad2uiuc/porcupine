import { createSignal, createMemo, createEffect } from 'solid-js';

import { aspectRatios } from '../../../shared/styles/tailwind-patterns';

export type ImageSize = 'tall' | 'medium' | 'wide';

export interface ImageHandlingHook {
  // For desktop layout
  detectedImageSize: () => ImageSize | null;
  getImageSize: () => ImageSize | null;
  imageClasses: () => string;

  // For mobile layout
  mobileImageDimensions: () => {width: number, height: number} | null;
  isImageLoaded: () => boolean;
  isHighResForMobile: () => boolean;

  // Common
  isCompact: () => boolean | undefined;
}

export function useImageHandling(
  coverImage: () => string | undefined,
  _itemId: () => string | undefined
): ImageHandlingHook {
  // Check if image is compact/placeholder
  const isCompact = createMemo(() => {
    const image = coverImage();
    if (!image) {return true;}
    if (image.includes('placehold.co')) {return true;}
    return image.includes('placeholder');
  });

  // Desktop image handling
  const [detectedImageSize, setDetectedImageSize] = createSignal<ImageSize | null>(null);

  // Mobile image handling
  const [mobileImageDimensions, setMobileImageDimensions] = createSignal<{width: number, height: number} | null>(null);
  const [isImageLoaded, setIsImageLoaded] = createSignal<boolean>(false);

  // Desktop: Detect image aspect ratio and bucket it
  const detectDesktopImageSize = (imageUrl: string) => {
    const img = new Image();
    img.onload = () => {
      const aspectRatio = img.naturalWidth / img.naturalHeight;

      // Bucket into three sizes based on aspect ratio:
      // - tall: aspect ratio < TALL_THRESHOLD (portraits, books)
      // - medium: aspect ratio TALL_THRESHOLD to WIDE_THRESHOLD (square-ish, articles)
      // - wide: aspect ratio > WIDE_THRESHOLD (landscape, wide articles)
      const TALL_THRESHOLD = 0.9;
      const WIDE_THRESHOLD = 1.4;

      if (aspectRatio < TALL_THRESHOLD) {
        setDetectedImageSize('tall');
      } else if (aspectRatio <= WIDE_THRESHOLD) {
        setDetectedImageSize('medium');
      } else {
        setDetectedImageSize('wide');
      }
    };
    img.onerror = () => {
      // Fallback to medium if image fails to load
      setDetectedImageSize('medium');
    };
    img.src = imageUrl;
  };

  // Mobile: Detect image dimensions for high-res filtering
  const detectMobileImageSize = (imageUrl: string) => {
    const img = new Image();
    img.onload = () => {
      const dimensions = {
        width: img.naturalWidth,
        height: img.naturalHeight
      };
      setMobileImageDimensions(dimensions);
      setIsImageLoaded(true);
    };
    img.onerror = () => {
      setMobileImageDimensions(null);
      setIsImageLoaded(true);
    };
    img.src = imageUrl;
  };

  // Desktop: Image size computation
  const getImageSize = createMemo(() => {
    if (isCompact()) {return null;}
    return detectedImageSize() ?? 'medium';
  });

  // Desktop: Image CSS classes based on detected size
  const imageClasses = createMemo(() => {
    const size = getImageSize();
    if (!size) {return '';}

    switch (size) {
      case 'tall':
        return `w-32 ${aspectRatios.bookCover}`; // 128x171px - using design system
      case 'medium':
        return 'w-40 aspect-[4/5]'; // 160x200px
      case 'wide':
        return `w-56 ${aspectRatios.articleCard}`; // 224x126px - using design system
      default:
        return 'w-40 aspect-[4/5]';
    }
  });

  // Mobile: Check if image meets high-resolution requirements
  const isHighResForMobile = createMemo(() => {
    if (isCompact() || !coverImage()) {return false;}

    const dimensions = mobileImageDimensions();
    if (!dimensions || !isImageLoaded()) {return false;}

    // Mobile high-resolution requirements:
    // - Minimum MIN_MOBILE_DIMENSION px width OR height for any image
    // - For device pixel ratio > 1 (retina), scale requirements
    const MIN_MOBILE_DIMENSION = 300;
    const devicePixelRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const minDimension = MIN_MOBILE_DIMENSION * devicePixelRatio;

    // Image is high-res if either dimension meets minimum requirement
    return dimensions.width >= minDimension || dimensions.height >= minDimension;
  });

  // Effect to trigger image detection when image changes
  createEffect(() => {
    const imageUrl = coverImage();
    if (imageUrl && !isCompact()) {
      // Reset state
      setDetectedImageSize(null);
      setMobileImageDimensions(null);
      setIsImageLoaded(false);

      // Start both detections
      detectDesktopImageSize(imageUrl);
      detectMobileImageSize(imageUrl);
    }
  });

  return {
    // Desktop
    detectedImageSize,
    getImageSize,
    imageClasses,

    // Mobile
    mobileImageDimensions,
    isImageLoaded,
    isHighResForMobile,

    // Common
    isCompact
  };
}
