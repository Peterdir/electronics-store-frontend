import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PasswordInputProps extends ComponentProps<"input"> {
  id: string;
  autoComplete?: string;
  leadingIcon?: ReactNode;
}

export function PasswordInput({
  id,
  autoComplete = "current-password",
  leadingIcon,
  className,
  ...inputProps
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  function handleToggle() {
    setShowPassword((previous) => !previous);
  }

  return (
    <div className="group relative">
      {leadingIcon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors duration-150 group-focus-within:text-primary"
        >
          {leadingIcon}
        </span>
      )}

      <input
        {...inputProps}
        id={id}
        type={showPassword ? "text" : "password"}
        autoComplete={autoComplete}
        className={cn(
          "form-control pr-11",
          leadingIcon && "pl-10",
          className,
        )}
      />

      <button
        type="button"
        onClick={handleToggle}
        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        aria-controls={id}
        className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        {showPassword ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </button>
    </div>
  );
}
