export const env = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL?.trim() || undefined,
  BACKEND_ORIGIN:
    import.meta.env.VITE_BACKEND_ORIGIN?.trim() || "http://localhost:8080",
  GOOGLE_CLIENT_ID:
    import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || undefined,
} as const;