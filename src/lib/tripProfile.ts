export type TripProfile = {
  city: string;
  guests: string;
  budget: string;
  tripLength: string;
  updatedAt: string;
};

const STORAGE_KEY = "checkin.tripProfile.v1";

export function defaultTripProfile(): TripProfile {
  return {
    city: "Chiang Mai",
    guests: "2",
    budget: "2000",
    tripLength: "2-3",
    updatedAt: new Date().toISOString(),
  };
}

export function loadTripProfile(): TripProfile {
  if (typeof window === "undefined") return defaultTripProfile();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultTripProfile();
    const parsed = JSON.parse(raw) as Partial<TripProfile>;

    const base = defaultTripProfile();
    return {
      ...base,
      ...parsed,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : base.updatedAt,
    };
  } catch {
    return defaultTripProfile();
  }
}

export function saveTripProfile(profile: Omit<TripProfile, "updatedAt">) {
  if (typeof window === "undefined") return;
  const payload: TripProfile = { ...profile, updatedAt: new Date().toISOString() };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearTripProfile() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
