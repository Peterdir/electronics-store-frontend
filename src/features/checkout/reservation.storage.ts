const GUEST_CHECKOUT_TOKEN_KEY = "ec.checkout.guestToken";
const ACTIVE_RESERVATION_KEY = "ec.checkout.activeReservation";

export interface ActiveReservationRecord {
  sessionId: string;
  userId: string | null;
  expiresAt: string;
  serverTime: string;
  clockOffsetMs: number;
  itemCount: number;
  subtotal: number;
}

const listeners = new Set<() => void>();
let cachedRecord: ActiveReservationRecord | null | undefined;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeActiveReservation(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function parseActiveReservation(raw: string | null): ActiveReservationRecord | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    const r = parsed as Record<string, unknown>;
    if (
      typeof r.sessionId !== "string" ||
      !r.sessionId.trim() ||
      (r.userId !== null && typeof r.userId !== "string") ||
      typeof r.expiresAt !== "string" ||
      typeof r.serverTime !== "string" ||
      typeof r.clockOffsetMs !== "number" ||
      !Number.isFinite(r.clockOffsetMs) ||
      typeof r.itemCount !== "number" ||
      typeof r.subtotal !== "number"
    ) {
      return null;
    }
    return {
      sessionId: r.sessionId,
      userId: r.userId,
      expiresAt: r.expiresAt,
      serverTime: r.serverTime,
      clockOffsetMs: r.clockOffsetMs,
      itemCount: r.itemCount,
      subtotal: r.subtotal,
    };
  } catch {
    return null;
  }
}

export function readActiveReservation(): ActiveReservationRecord | null {
  if (cachedRecord !== undefined) {
    return cachedRecord;
  }
  try {
    cachedRecord = parseActiveReservation(sessionStorage.getItem(ACTIVE_RESERVATION_KEY));
  } catch {
    cachedRecord = null;
  }
  return cachedRecord;
}

export function saveActiveReservation(record: ActiveReservationRecord): void {
  cachedRecord = record;
  try {
    sessionStorage.setItem(ACTIVE_RESERVATION_KEY, JSON.stringify(record));
  } catch {
    void 0;
  }
  emitChange();
}

export function clearActiveReservation(): void {
  if (cachedRecord === null) {
    try {
      sessionStorage.removeItem(ACTIVE_RESERVATION_KEY);
    } catch {
      return;
    }
    return;
  }
  cachedRecord = null;
  try {
    sessionStorage.removeItem(ACTIVE_RESERVATION_KEY);
  } catch {
    void 0;
  }
  emitChange();
}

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
