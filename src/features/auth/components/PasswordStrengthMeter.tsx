import { Check } from "lucide-react";
import * as m from "motion/react-m";
import { SPRING_SNAPPY } from "@/shared/motion/presets";

interface PasswordStrengthMeterProps {
  password: string;
}

const RULES = [
  { label: "Tối thiểu 8 ký tự", test: (value: string) => value.length >= 8 },
  { label: "Chữ hoa (A-Z)", test: (value: string) => /[A-Z]/.test(value) },
  { label: "Chữ thường (a-z)", test: (value: string) => /[a-z]/.test(value) },
  { label: "Chữ số (0-9)", test: (value: string) => /[0-9]/.test(value) },
  {
    label: "Ký tự @#$%^&+=",
    test: (value: string) => /[@#$%^&+=]/.test(value),
  },
];

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const results = RULES.map((rule) => ({
    label: rule.label,
    passed: rule.test(password),
  }));
  const score = results.filter((rule) => rule.passed).length;

  const strengthLabel =
    password.length === 0
      ? null
      : score <= 2
        ? { text: "Yếu", color: "text-destructive" }
        : score <= 4
          ? { text: "Trung bình", color: "text-amber-400" }
          : { text: "Mạnh", color: "text-emerald-400" };

  const activeSegmentColor =
    score <= 2
      ? "bg-destructive"
      : score <= 4
        ? "bg-amber-400"
        : "bg-emerald-400";

  return (
    <div className="space-y-2.5 rounded-xl border border-border/70 bg-background/50 p-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-muted-foreground">
          Độ mạnh mật khẩu
        </span>
        {strengthLabel && (
          <span className={`font-semibold ${strengthLabel.color}`}>
            {strengthLabel.text} ({score}/5)
          </span>
        )}
      </div>

      <div aria-hidden="true" className="grid grid-cols-5 gap-1.5">
        {RULES.map((_, index) => (
          <span
            key={index}
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              password.length > 0 && index < score
                ? activeSegmentColor
                : "bg-muted"
            }`}
          />
        ))}
      </div>

      <ul className="grid grid-cols-1 gap-1.5 text-[11px] sm:grid-cols-2">
        {results.map((rule) => (
          <li
            key={rule.label}
            className={`flex items-center gap-1.5 transition-colors duration-150 ${
              rule.passed ? "text-emerald-400" : "text-muted-foreground"
            }`}
          >
            <span
              className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border ${
                rule.passed
                  ? "border-emerald-500/50 bg-emerald-500/15"
                  : "border-border"
              }`}
            >
              {rule.passed && (
                <m.span
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={SPRING_SNAPPY}
                  className="inline-flex"
                >
                  <Check aria-hidden="true" className="size-2.5" />
                </m.span>
              )}
            </span>
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
