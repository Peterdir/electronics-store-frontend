import { Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/shared/types/enums";

interface AuthProviderBadgeProps {
  provider?: AuthProvider;
  verbose?: boolean;
  className?: string;
}

export function AuthProviderBadge({
  provider,
  verbose = false,
  className,
}: AuthProviderBadgeProps) {
  if (!provider) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  if (provider === AuthProvider.GOOGLE) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-300",
          className,
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3 shrink-0">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.57.38-2.29V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.99-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l3.99 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
          />
        </svg>
        <span>{verbose ? "Tài khoản Google" : "Google"}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-secondary/70 px-2.5 py-0.5 text-xs font-medium text-foreground",
        className,
      )}
    >
      <Mail aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
      <span>{verbose ? "Email & mật khẩu" : "Email"}</span>
    </span>
  );
}
