import { ChevronRight } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { Link } from "react-router";

interface DiscoveryTileProps {
  name: string;
  imageUrl: string | null;
  to: string;
  count?: number;
  imageFit?: "cover" | "contain";
  imageClassName?: string;
}

export function DiscoveryTile({
  name,
  imageUrl,
  to,
  count,
  imageFit = "cover",
  imageClassName = "",
}: DiscoveryTileProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const linkRef = useRef<HTMLAnchorElement | null>(null);

  function handlePointerMove(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse") return;
    const node = linkRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--spotlight-x", `${event.clientX - rect.left}px`);
    node.style.setProperty("--spotlight-y", `${event.clientY - rect.top}px`);
    node.dataset.spotlightActive = "true";
  }

  function handlePointerLeave() {
    const node = linkRef.current;
    if (!node) return;
    delete node.dataset.spotlightActive;
  }

  return (
    <Link
      ref={linkRef}
      to={to}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group spotlight-card flex h-full min-w-0 flex-col gap-2.5 rounded-xl border border-border/80 bg-background/60 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-background/90 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="mx-auto flex aspect-square w-full max-w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/60 transition-colors duration-200 group-hover:border-primary/35 sm:max-w-24">
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className={`h-full w-full transition-transform duration-250 ease-out group-hover:scale-105 ${
              imageFit === "contain" ? "object-contain" : "object-cover"
            } ${imageClassName}`}
          />
        ) : (
          <span className="px-2 text-center text-sm text-muted-foreground">
            Chưa có ảnh
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 text-center">
        <div className="relative px-3">
          <span className="line-clamp-2 wrap-anywhere text-sm font-semibold leading-5 text-foreground transition-colors group-hover:text-primary">
            {name}
          </span>
          <ChevronRight
            aria-hidden="true"
            className="absolute top-1/2 -right-1 size-4 -translate-x-1 -translate-y-1/2 text-primary opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
          />
        </div>
        {count !== undefined && count > 0 && (
          <span className="mt-1 block text-xs tabular-nums text-muted-foreground">
            {count} sản phẩm
          </span>
        )}
      </div>
    </Link>
  );
}
