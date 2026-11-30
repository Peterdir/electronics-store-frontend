import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { EASE_OUT_EXPO, SPRING_INDICATOR } from "@/shared/motion/presets";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  const safeIndex =
    images.length > 0 ? Math.min(selectedIndex, images.length - 1) : 0;
  const selectedUrl = images[safeIndex];
  const selectedImageFailed =
    selectedUrl !== undefined && failedUrls.includes(selectedUrl);

  function markImageFailed(url: string) {
    setFailedUrls((current) =>
      current.includes(url) ? current : [...current, url],
    );
  }

  function showPrev() {
    if (images.length <= 1) return;
    setSelectedIndex((current) => (current - 1 + images.length) % images.length);
  }

  function showNext() {
    if (images.length <= 1) return;
    setSelectedIndex((current) => (current + 1) % images.length);
  }

  return (
    <div className="space-y-3 lg:sticky lg:top-20">
      <div className="surface-elevated group relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-border/80 p-4 sm:aspect-square lg:max-h-[460px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 60% at 50% 55%, rgb(103 232 249 / 0.1), transparent 72%), " +
              "radial-gradient(ellipse 45% 45% at 80% 85%, rgb(167 139 250 / 0.08), transparent 72%)",
          }}
        />

        {selectedUrl && !selectedImageFailed ? (
          <AnimatePresence mode="wait">
            <m.img
              key={selectedUrl}
              src={selectedUrl}
              alt={name}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              onError={() => markImageFailed(selectedUrl)}
              className="relative z-10 h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          </AnimatePresence>
        ) : (
          <div className="relative z-10 flex flex-col items-center gap-2 text-muted-foreground">
            <ImageOff aria-hidden="true" className="size-8 opacity-60" />
            <p className="text-sm">Chưa có ảnh sản phẩm</p>
          </div>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrev}
              aria-label="Ảnh sản phẩm trước"
              className="surface-glass absolute left-3 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-xl border border-border/80 text-foreground opacity-80 transition-all duration-200 hover:border-primary/40 hover:text-primary hover:opacity-100 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Ảnh sản phẩm tiếp theo"
              className="surface-glass absolute right-3 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-xl border border-border/80 text-foreground opacity-80 transition-all duration-200 hover:border-primary/40 hover:text-primary hover:opacity-100 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
            <span className="surface-glass pointer-events-none absolute bottom-3 right-3 z-20 rounded-lg border border-border/70 px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
              {safeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex flex-wrap gap-2" aria-label="Chọn ảnh sản phẩm">
          {images.map((url, index) => {
            const isSelected = safeIndex === index;
            return (
              <button
                key={`${url}-${index}`}
                type="button"
                aria-label={`Xem ảnh ${index + 1} của ${name}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(index)}
                className={`relative size-15 overflow-hidden rounded-xl border bg-muted/60 p-1 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isSelected
                    ? "border-transparent"
                    : "border-border/70 opacity-75 hover:border-border hover:opacity-100"
                }`}
              >
                {isSelected && (
                  <m.span
                    layoutId="product-gallery-active"
                    transition={SPRING_INDICATOR}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 rounded-xl border-2 border-primary shadow-[0_0_12px_-2px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
                  />
                )}

                {failedUrls.includes(url) ? (
                  <span className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                    Lỗi ảnh
                  </span>
                ) : (
                  <img
                    src={url}
                    alt=""
                    loading="lazy"
                    onError={() => markImageFailed(url)}
                    className="h-full w-full rounded-lg object-contain"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
