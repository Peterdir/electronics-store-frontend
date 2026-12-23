/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_BACKEND_ORIGIN?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_SHIPPING_POLICY_SLUG?: string;
  readonly VITE_PAYMENT_POLICY_SLUG?: string;
  readonly VITE_RETURN_POLICY_SLUG?: string;
}
