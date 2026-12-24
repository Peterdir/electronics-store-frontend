const GUEST_CHECKOUT_TOKEN_KEY = "ec.checkout.guestToken";

export function readGuestCheckoutToken(): string | null {
  try {
    const value = sessionStorage.getItem(GUEST_CHECKOUT_TOKEN_KEY);
    return value && value.trim().length > 0 ? value.trim() : null;
  } catch {
    return null;
  }
}

export function saveGuestCheckoutToken(token: string | null | undefined): boolean {
  if (!token || !token.trim()) return false;
  try {
    sessionStorage.setItem(GUEST_CHECKOUT_TOKEN_KEY, token.trim());
    return true;
  } catch {
    return false;
  }
}

export function clearGuestCheckoutToken(): void {
  try {
    sessionStorage.removeItem(GUEST_CHECKOUT_TOKEN_KEY);
  } catch {
    return;
  }
}
