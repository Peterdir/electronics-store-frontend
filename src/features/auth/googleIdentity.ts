export interface GoogleCredentialResponse {
  credential?: string;
  select_by?: string;
}

export interface GoogleIdConfiguration {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
  context?: "signin" | "signup" | "use";
}

export interface GoogleButtonConfiguration {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  logo_alignment?: "left" | "center";
  width?: number;
  locale?: string;
}

export interface GoogleAccountsId {
  initialize: (config: GoogleIdConfiguration) => void;
  renderButton: (
    parent: HTMLElement,
    options: GoogleButtonConfiguration,
  ) => void;
  cancel?: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

export const GOOGLE_GSI_SCRIPT_SRC = "https://accounts.google.com/gsi/client";
export const GOOGLE_BUTTON_MIN_WIDTH = 200;
export const GOOGLE_BUTTON_MAX_WIDTH = 400;

let scriptLoadPromise: Promise<GoogleAccountsId> | null = null;
let initializedClientId: string | null = null;
let activeCredentialHandler: ((idToken: string) => void) | null = null;

export function clampGoogleButtonWidth(containerWidth: number): number {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0) {
    return 320;
  }

  return Math.round(
    Math.min(
      GOOGLE_BUTTON_MAX_WIDTH,
      Math.max(GOOGLE_BUTTON_MIN_WIDTH, containerWidth),
    ),
  );
}

export function getGoogleButtonTheme(): "filled_black" | "outline" {
  if (typeof document === "undefined") {
    return "filled_black";
  }

  return document.documentElement.classList.contains("dark")
    ? "filled_black"
    : "outline";
}

export function loadGoogleIdentityScript(
  timeoutMs = 10_000,
): Promise<GoogleAccountsId> {
  const existing = window.google?.accounts?.id;
  if (existing) {
    return Promise.resolve(existing);
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise<GoogleAccountsId>((resolve, reject) => {
    let settled = false;

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${GOOGLE_GSI_SCRIPT_SRC}"]`,
    );
    const script = existingScript ?? document.createElement("script");

    const cleanup = () => {
      window.clearTimeout(timer);
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
    };

    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      scriptLoadPromise = null;
      if (!existingScript && script.parentNode) {
        script.parentNode.removeChild(script);
      }
      reject(new Error(message));
    };

    const handleLoad = () => {
      const googleId = window.google?.accounts?.id;
      if (!googleId) {
        fail("Google Identity Services did not initialize.");
        return;
      }

      if (settled) return;
      settled = true;
      cleanup();
      resolve(googleId);
    };

    const handleError = () => {
      fail("Failed to load Google Identity Services script.");
    };

    const timer = window.setTimeout(() => {
      fail("Timed out loading Google Identity Services.");
    }, timeoutMs);

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    if (!existingScript) {
      script.src = GOOGLE_GSI_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });

  return scriptLoadPromise;
}

export function subscribeGoogleCredential(
  googleId: GoogleAccountsId,
  clientId: string,
  onCredential: (idToken: string) => void,
): () => void {
  activeCredentialHandler = onCredential;

  if (initializedClientId !== clientId) {
    googleId.initialize({
      client_id: clientId,
      callback: (response) => {
        const idToken = response.credential?.trim();
        if (idToken) {
          activeCredentialHandler?.(idToken);
        }
      },
      auto_select: false,
      cancel_on_tap_outside: true,
    });
    initializedClientId = clientId;
  }

  return () => {
    if (activeCredentialHandler === onCredential) {
      activeCredentialHandler = null;
    }
  };
}

export function resetGoogleIdentityStateForTests(): void {
  scriptLoadPromise = null;
  initializedClientId = null;
  activeCredentialHandler = null;
}
