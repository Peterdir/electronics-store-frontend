import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex h-10 shrink-0", className)}>
      <img
        src="/branding/web/tec-logo-light.png"
        alt="TEC — Technology, Experience & Connection"
        width={656}
        height={200}
        decoding="async"
        className="block h-full w-auto object-contain mix-blend-multiply dark:hidden"
      />
      <img
        src="/branding/web/tec-logo.png"
        alt="TEC — Technology, Experience & Connection"
        width={656}
        height={200}
        decoding="async"
        className="hidden h-full w-auto object-contain mix-blend-lighten dark:block"
      />
    </span>
  );
}
