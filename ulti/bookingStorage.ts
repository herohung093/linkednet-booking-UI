import type { RootState } from "@/redux toolkit/store";

// Keeps the booking in this browser tab so that a page reload does not lose it.
// Contact details are never stored.
const MAX_AGE_MS = 2 * 60 * 60 * 1000;
const keyFor = (storeUuid: string) => `booking:${storeUuid}`;

export type BookingSnapshot = Pick<RootState, "cart" | "staff" | "storeInfo">;

export const saveBooking = (state: RootState) => {
  const { storeUuid } = state.storeInfo;
  if (!storeUuid) return;
  try {
    const snapshot: BookingSnapshot = {
      cart: state.cart,
      staff: state.staff,
      // Services are fetched again so that prices are always current.
      storeInfo: { ...state.storeInfo, serviceData: null },
    };
    sessionStorage.setItem(
      keyFor(storeUuid),
      JSON.stringify({ savedAt: Date.now(), snapshot })
    );
  } catch {
    // Storage can be full or blocked. The booking still works without it.
  }
};

export const loadBooking = (storeUuid: string | null): BookingSnapshot | null => {
  if (!storeUuid) return null;
  try {
    const raw = sessionStorage.getItem(keyFor(storeUuid));
    if (!raw) return null;
    const { savedAt, snapshot } = JSON.parse(raw);
    const isUsable =
      Date.now() - savedAt < MAX_AGE_MS &&
      Array.isArray(snapshot?.cart?.guests) &&
      snapshot.staff &&
      snapshot.storeInfo;
    return isUsable ? snapshot : null;
  } catch {
    return null;
  }
};

export const clearSavedBooking = (storeUuid: string | null) => {
  if (!storeUuid) return;
  try {
    sessionStorage.removeItem(keyFor(storeUuid));
  } catch {
    // Nothing to clear when storage is blocked.
  }
};
