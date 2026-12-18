"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

interface SectionBackgroundProps {
  images: Array<{ url: string; alt?: string; publicId?: string | null }>;
  overlay?: number;
  blur?: number;
  intervalMs?: number;
  children: React.ReactNode;
  className?: string;
}

export function SectionBackground({
  images,
  overlay = 0.7,
  blur = 8,
  intervalMs = 6000,
  children,
  className = "",
}: SectionBackgroundProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const validImages = (images || []).filter(
    (img) => img?.url && img.url.trim() !== ""
  );
  const imageOccurrences = new Map<string, number>();
  const imagesWithKeys = validImages.map((img) => {
    const identity = img.publicId ?? img.url;
    const occurrence = imageOccurrences.get(identity) ?? 0;
    imageOccurrences.set(identity, occurrence + 1);
    return { image: img, key: JSON.stringify([identity, occurrence]) };
  });
  const imageCount = validImages.length;

  const baseImageStyle = {
    filter: `blur(${blur}px)`,
    transform: "scale(1.1) translateZ(0)",
    backfaceVisibility: "hidden" as const,
  };

  const next = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % imageCount);
  }, [imageCount]);

  useEffect(() => {
    if (imageCount <= 1 || isPaused) return;
    const interval = setInterval(next, intervalMs);
    return () => clearInterval(interval);
  }, [imageCount, intervalMs, next, isPaused]);

  const prefersReducedMotion =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  if (imageCount === 0) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <div className="relative z-10">{children}</div>
      </div>
    );
  }

  if (prefersReducedMotion || imageCount <= 1) {
    const img = validImages[0];
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <div className="absolute inset-0 z-0">
          <Image
            src={img.url}
            alt={img.alt || "Fondo de sección"}
            fill
            priority
            loading="eager"
            className="object-cover"
            sizes="100vw"
          />
          <div
            className="absolute inset-0 bg-background"
            style={{ opacity: overlay }}
          />
        </div>
        <div className="relative z-10">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="absolute inset-0 z-0">
        {imagesWithKeys.map(({ image: img, key }, index) => (
          <div
            key={key}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={index !== currentIndex}
          >
            <Image
              src={img.url}
              alt={img.alt || "Fondo de sección"}
              fill
              priority={index === 0}
              loading={index === 0 ? "eager" : "lazy"}
              className="object-cover"
              style={baseImageStyle}
              sizes="100vw"
            />
          </div>
        ))}
        <div
          className="absolute inset-0 bg-background"
          style={{ opacity: overlay }}
        />
      </div>

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
