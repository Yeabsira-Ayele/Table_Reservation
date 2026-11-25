"use client";

import type { ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { CloudinaryImage } from "./cloudinary-image";

type LoadingImageProps = ImageProps & { fill: true };

export function LoadingImage({ alt, onLoad, onError, quality = 90, ...props }: LoadingImageProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imageRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <>
      {!loaded && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulse bg-soft motion-reduce:animate-none"
        />
      )}
      <CloudinaryImage
        {...props}
        ref={imageRef}
        alt={alt}
        quality={quality}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        onError={(event) => {
          setLoaded(true);
          onError?.(event);
        }}
      />
    </>
  );
}
