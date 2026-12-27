import { AlertCircle, LoaderCircle, RefreshCw } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { env } from "@/shared/config/env";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { getGoogleLoginErrorMessage } from "../errors";
import {
  clampGoogleButtonWidth,
  getGoogleButtonTheme,
  loadGoogleIdentityScript,
  subscribeGoogleCredential,
  type GoogleAccountsId,
} from "../googleIdentity";
import { useGoogleLogin } from "../queries";

interface GoogleSignInSectionProps {
  mode: "login" | "register";
}

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
    >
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
  );
}

export function GoogleSignInSection({ mode }: GoogleSignInSectionProps) {
  const clientId = env.GOOGLE_CLIENT_ID;
  const googleLogin = useGoogleLogin();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const submittingRef = useRef(false);
  const mutateRef = useRef(googleLogin.mutate);

  const [googleId, setGoogleId] = useState<GoogleAccountsId | null>(null);
  const [scriptState, setScriptState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  const [buttonWidth, setButtonWidth] = useState<number>(320);
  const [theme, setTheme] = useState<"filled_black" | "outline">(() =>
    getGoogleButtonTheme(),
  );

  useEffect(() => {
    mutateRef.current = googleLogin.mutate;
  }, [googleLogin.mutate]);

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;

    loadGoogleIdentityScript()
      .then((api) => {
        if (cancelled) return;
        setGoogleId(api);
        setScriptState("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setGoogleId(null);
        setScriptState("error");
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, attempt]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const syncWidth = () => {
      const measured = wrapper.getBoundingClientRect().width;
      if (measured > 0) {
        setButtonWidth(clampGoogleButtonWidth(measured));
      }
    };

    syncWidth();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(syncWidth);
    observer.observe(wrapper);

    return () => {
      observer.disconnect();
    };
  }, [clientId]);

  useEffect(() => {
    if (typeof MutationObserver === "undefined") return;

    const observer = new MutationObserver(() => {
      setTheme(getGoogleButtonTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!clientId || !googleId || scriptState !== "ready") return;

    const unsubscribe = subscribeGoogleCredential(
      googleId,
      clientId,
      (idToken) => {
        if (submittingRef.current) return;
        submittingRef.current = true;

        mutateRef.current(
          { idToken },
          {
            onSettled: () => {
              submittingRef.current = false;
            },
          },
        );
      },
    );

    return unsubscribe;
  }, [clientId, googleId, scriptState]);

  useEffect(() => {
    const container = buttonContainerRef.current;
    if (!clientId || !googleId || scriptState !== "ready" || !container) {
      return;
    }

    container.replaceChildren();
    googleId.renderButton(container, {
      type: "standard",
      theme,
      size: "large",
      text: mode === "register" ? "signup_with" : "signin_with",
      shape: "pill",
      logo_alignment: "center",
      width: buttonWidth,
      locale: "vi",
    });
  }, [clientId, googleId, scriptState, theme, mode, buttonWidth]);

  if (!clientId) {
    if (!import.meta.env.DEV) {
      return null;
    }

    return (
      <div className="mt-5 space-y-3">
        <AuthDivider />
        <Button
          type="button"
          variant="outline"
          disabled
          className="min-h-11 w-full gap-2.5 rounded-xl text-sm font-medium"
        >
          <GoogleMark />
          <span>
            {mode === "register"
              ? "Đăng ký với Google"
              : "Đăng nhập với Google"}
          </span>
        </Button>
        <p className="text-center text-[11px] text-muted-foreground">
          Cấu hình <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> để
          kích hoạt đăng nhập Google.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-3.5" aria-busy={googleLogin.isPending}>
      <AuthDivider />

      <div ref={wrapperRef} className="relative flex min-h-11 w-full justify-center">
        {scriptState === "loading" && (
          <SkeletonBlock className="h-11 w-full rounded-xl" />
        )}

        {scriptState === "error" && (
          <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/60 px-3.5 py-2.5 text-xs text-muted-foreground">
            <span>Không thể tải nút đăng nhập Google.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 shrink-0 gap-1.5 rounded-lg px-2.5 text-xs"
              onClick={() => {
                setScriptState("loading");
                setAttempt((value) => value + 1);
              }}
            >
              <RefreshCw aria-hidden="true" className="size-3.5" />
              <span>Thử lại</span>
            </Button>
          </div>
        )}

        <div
          ref={buttonContainerRef}
          style={{ colorScheme: "light" }}
          className={
            scriptState === "ready"
              ? `flex w-full justify-center [color-scheme:light] [&_iframe]:[color-scheme:light] transition-opacity ${
                  googleLogin.isPending
                    ? "pointer-events-none opacity-45"
                    : "opacity-100"
                }`
              : "hidden"
          }
        />

        {googleLogin.isPending && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-card/85 px-4 text-xs font-semibold text-foreground backdrop-blur-xs"
          >
            <LoaderCircle
              aria-hidden="true"
              className="size-4 text-primary motion-safe:animate-spin"
            />
            <span>Đang xác thực với Google...</span>
          </div>
        )}
      </div>

      <AnimatePresence>
        {googleLogin.error && (
          <m.div
            key="google-login-error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
          >
            <p role="alert" className="flex items-start gap-2">
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{getGoogleLoginErrorMessage(googleLogin.error)}</span>
            </p>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AuthDivider() {
  return (
    <div className="relative flex items-center gap-3">
      <span aria-hidden="true" className="h-px flex-1 bg-border/70" />
      <span className="text-xs font-medium text-muted-foreground">Hoặc</span>
      <span aria-hidden="true" className="h-px flex-1 bg-border/70" />
    </div>
  );
}
