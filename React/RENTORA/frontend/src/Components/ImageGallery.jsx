import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { resolveImageUrl } from '../services/api';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';

export default function ImageGallery({ images = [], title = 'Property' }) {
  const validImages = images.length > 0 ? images.map(resolveImageUrl) : [FALLBACK_IMAGE];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const prev = () =>
    setActiveIndex((i) => (i === 0 ? validImages.length - 1 : i - 1));
  const next = () =>
    setActiveIndex((i) => (i === validImages.length - 1 ? 0 : i + 1));

  return (
    <>
      <div className="space-y-3">
        <div className="relative h-[320px] sm:h-[440px] lg:h-[500px] rounded-2xl overflow-hidden bg-navy-100 group">
          <img
            src={validImages[activeIndex]}
            alt={`${title} view ${activeIndex + 1}`}
            className="w-full h-full object-cover"
          />

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-xl bg-navy-900/85 backdrop-blur-sm px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-900 transition-colors"
          >
            <Expand className="w-4 h-4" />
            View Fullscreen ({activeIndex + 1}/{validImages.length})
          </button>

          {validImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous image"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-navy-900 flex items-center justify-center shadow-lg hover:bg-white transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next image"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-navy-900 flex items-center justify-center shadow-lg hover:bg-white transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {validImages.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {validImages.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative w-24 h-16 sm:w-28 sm:h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                  idx === activeIndex
                    ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={src}
                  alt={`${title} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[9999] bg-navy-950/95 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
            aria-label="Close gallery"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="relative max-w-5xl w-full max-h-[85vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={validImages[activeIndex]}
              alt={`${title} fullscreen ${activeIndex + 1}`}
              className="max-h-[82vh] max-w-full rounded-xl object-contain"
            />
            {validImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  className="absolute left-2 sm:-left-12 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/30"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="absolute right-2 sm:-right-12 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/30"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
