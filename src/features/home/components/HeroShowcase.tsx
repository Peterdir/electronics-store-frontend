import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ImageOff,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Truck,
} from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { Link } from "react-router";
import type { ProductResponse } from "@/features/catalog/types";
import { formatVND } from "@/lib/format";
import { EASE_OUT_EXPO, SkeletonBlock, SpotlightCard } from "@/shared/motion";

interface HeroShowcaseProps {
  products?: ProductResponse[];
  isPending?: boolean;
}

const MAX_FEATURED = 4;
const AUTO_ADVANCE_MS = 5500;

const highlights = [
  { icon: ShieldCheck, text: "Chính hãng, bảo hành đầy đủ" },
  { icon: SlidersHorizontal, text: "So sánh cấu hình trực quan" },
  { icon: Truck, text: "Giao nhanh toàn quốc" },
];

const slideVariants = {
  enter: ({ dir, reduced }: { dir: number; reduced: boolean }) => ({
    opacity: 0,
    x: reduced ? 0 : dir * 20,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: ({ dir, reduced }: { dir: number; reduced: boolean }) => ({
    opacity: 0,
    x: reduced ? 0 : -dir * 20,
  }),
};

export function HeroShowcase({ products, isPending = false }: HeroShowcaseProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const withImages = (products ?? []).filter((item) => Boolean(item.primaryImageUrl));
  const featured = (withImages.length > 0 ? withImages : (products ?? [])).slice(
    0,
    MAX_FEATURED,
  );
  const total = featured.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const activeProduct = featured[safeIndex];

  useEffect(() => {
    if (total <= 1 || paused || reducedMotion) return;

    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [total, paused, reducedMotion]);

  if (isPending) {
    return (
      <SpotlightCard className="w-full rounded-2xl border border-border/80 bg-background/75 p-4">
        <div className="flex items-center justify-between gap-2 pb-3">
          <SkeletonBlock className="h-5 w-32 rounded-full" />
          <SkeletonBlock className="h-7 w-20 rounded-lg" />
        </div>
        <SkeletonBlock className="h-36 w-full rounded-xl sm:h-40" />
        <div className="mt-3 space-y-2">
          <SkeletonBlock className="h-4 w-3/4" />
          <div className="flex items-center justify-between">
            <SkeletonBlock className="h-5 w-28" />
            <SkeletonBlock className="h-4 w-20" />
          </div>
        </div>
        <div className="mt-3 flex justify-center gap-1.5">
          <SkeletonBlock className="h-1.5 w-6 rounded-full" />
          <SkeletonBlock className="h-1.5 w-2 rounded-full" />
          <SkeletonBlock className="h-1.5 w-2 rounded-full" />
        </div>
      </SpotlightCard>
    );
  }

  if (!activeProduct) {
    return (
      <SpotlightCard className="w-full rounded-2xl border border-border/80 bg-background/75 p-4">
        <div className="flex items-center gap-2.5 border-b border-border/60 pb-3">
          <span className="flex size-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
            <Cpu aria-hidden="true" className="size-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-foreground">
              Trải nghiệm chọn thiết bị
            </p>
            <p className="text-[11px] text-muted-foreground">
              Thông số minh bạch • Dễ đối chiếu
            </p>
          </div>
        </div>

        <ul className="mt-3 space-y-2.5">
          {highlights.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-card/60 px-3 py-2 text-xs text-foreground"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <span>{text}</span>
            </li>
          ))}
        </ul>

        <Link
          to="/products"
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-card/80 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-ring"
        >
          Khám phá danh mục
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </SpotlightCard>
    );
  }

  const imageUrl = activeProduct.primaryImageUrl;
  const isImageBroken = Boolean(imageUrl && failedImages[imageUrl]);
  const rating = activeProduct.averageRating;
  const label = activeProduct.brandName ?? activeProduct.categoryName;
  const motionCustom = { dir: direction, reduced: reducedMotion };

  function goPrev() {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  function goNext() {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }

  function goTo(index: number) {
    if (index === safeIndex) return;
    setDirection(index > safeIndex ? 1 : -1);
    setActiveIndex(index);
  }

  return (
    <SpotlightCard
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="w-full rounded-2xl border border-border/80 bg-background/75 p-4"
    >
      <div className="flex items-center justify-between gap-2 pb-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]"
            />
            Nổi bật
          </span>
          {label && (
            <span className="truncate text-xs text-muted-foreground">
              {label}
            </span>
          )}
          {rating != null && rating > 0 && (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-muted/80 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-foreground">
              <Star
                aria-hidden="true"
                className="size-3 fill-amber-400 text-amber-400"
              />
              {rating.toFixed(1)}
            </span>
          )}
        </div>

        {total > 1 && (
          <div className="flex shrink-0 items-center gap-1">
            <span className="mr-1 text-[11px] font-medium tabular-nums text-muted-foreground">
              {safeIndex + 1}/{total}
            </span>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Sản phẩm nổi bật trước"
              className="flex size-7 items-center justify-center rounded-lg border border-border/70 bg-card/70 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ChevronLeft aria-hidden="true" className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Sản phẩm nổi bật tiếp theo"
              className="flex size-7 items-center justify-center rounded-lg border border-border/70 bg-card/70 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ChevronRight aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait" custom={motionCustom}>
        <m.div
          key={activeProduct.id}
          custom={motionCustom}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
        >
          <Link
            to={`/products/${activeProduct.id}`}
            aria-label={`Xem chi tiết ${activeProduct.name}`}
            className="group relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-card/70 p-3 outline-none transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring sm:h-40"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 70% 60% at 50% 65%, rgb(103 232 249 / 0.14), transparent 70%), " +
                  "radial-gradient(ellipse 45% 45% at 75% 85%, rgb(167 139 250 / 0.1), transparent 70%)",
              }}
            />
            {imageUrl && !isImageBroken ? (
              <img
                src={imageUrl}
                alt={activeProduct.name}
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [imageUrl]: true }))
                }
                className="relative z-10 h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
              />
            ) : (
              <div className="relative z-10 flex flex-col items-center gap-1 text-muted-foreground">
                <ImageOff aria-hidden="true" className="size-6 opacity-60" />
                <span className="text-xs">Chưa có ảnh</span>
              </div>
            )}
          </Link>

          <div className="mt-3 space-y-1">
            <Link
              to={`/products/${activeProduct.id}`}
              className="block truncate text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              title={activeProduct.name}
            >
              {activeProduct.name}
            </Link>
            <div className="flex items-center justify-between gap-2">
              <p className="text-base font-bold tabular-nums text-primary">
                {formatVND(activeProduct.basePrice)}
              </p>
              <Link
                to={`/products/${activeProduct.id}`}
                className="group/link inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              >
                Xem chi tiết
                <ArrowRight
                  aria-hidden="true"
                  className="size-3 transition-transform duration-200 group-hover/link:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </m.div>
      </AnimatePresence>

      {total > 1 && (
        <div
          className="mt-3 flex items-center justify-center gap-1.5"
          aria-label="Chọn sản phẩm nổi bật"
        >
          {featured.map((item, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Xem sản phẩm nổi bật ${index + 1}: ${item.name}`}
                aria-current={isActive ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  isActive
                    ? "w-6 bg-primary shadow-[0_0_8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
                    : "w-2 bg-border hover:bg-muted-foreground/60"
                }`}
              />
            );
          })}
        </div>
      )}
    </SpotlightCard>
  );
}
