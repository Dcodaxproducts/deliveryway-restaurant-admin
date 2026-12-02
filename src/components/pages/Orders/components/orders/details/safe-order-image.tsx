"use client";

import { useState } from "react";
import Image from "next/image";

type SafeOrderImageProps = {
  src?: string | null;
  alt: string;
  width: number;
  height: number;
  className: string;
};

export function SafeOrderImage({
  src,
  alt,
  width,
  height,
  className,
}: SafeOrderImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) return null;

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      unoptimized
      onError={() => setFailedSrc(src)}
    />
  );
}
