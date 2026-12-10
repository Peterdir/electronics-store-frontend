import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

export function BrandLogo({ className, showTagline = false }: BrandLogoProps) {
  const lightSrc = showTagline
    ? "/branding/web/tec-logo-light.png"
    : "/branding/web/tec-logo-no-tagline-light.png";
  const darkSrc = showTagline
    ? "/branding/web/tec-logo.png"
    : "/branding/web/tec-logo-no-tagline.png";
  const alt = showTagline ? "TEC — Technology, Experience & Connection" : "TEC";
  const width = showTagline ? 656 : 720;
  const height = showTagline ? 200 : 240;

  return (
    <span className={cn("inline-flex h-10 shrink-0", className)}>
      <img
        src={lightSrc}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        className="block h-full w-auto object-contain mix-blend-multiply dark:hidden"
      />
      <img
        src={darkSrc}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        className="hidden h-full w-auto object-contain mix-blend-lighten dark:block"
      />
    </span>
  );
}
