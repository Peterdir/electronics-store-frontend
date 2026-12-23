import { useState } from "react";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  avatarUrl?: string | null;
  fallback: string;
  className?: string;
}

export function UserAvatar({ avatarUrl, fallback, className }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const normalizedUrl = avatarUrl?.trim() || null;
  const showImage = Boolean(normalizedUrl && failedUrl !== normalizedUrl);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-primary/12 font-bold text-primary",
        className,
      )}
    >
      {showImage && normalizedUrl ? (
        <img
          src={normalizedUrl}
          alt=""
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailedUrl(normalizedUrl)}
          className="size-full object-cover"
        />
      ) : (
        fallback
      )}
    </span>
  );
}
