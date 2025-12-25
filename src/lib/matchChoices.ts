const STORAGE_KEY = "checkin.matchChoices.v1";

type MatchChoices = {
  likedHotelIds: string[];
  updatedAt: string;
};

function defaultChoices(): MatchChoices {
  return { likedHotelIds: [], updatedAt: new Date().toISOString() };
}

export function loadMatchChoices(): MatchChoices {
  if (typeof window === "undefined") return defaultChoices();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultChoices();
    const parsed = JSON.parse(raw) as Partial<MatchChoices>;
    return {
      likedHotelIds: Array.isArray(parsed.likedHotelIds)
        ? parsed.likedHotelIds.filter((x): x is string => typeof x === "string")
        : [],
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return defaultChoices();
  }
}

export function saveMatchChoices(choices: MatchChoices) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(choices));
}

export function clearMatchChoices() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function likeHotel(hotelId: string) {
  const current = loadMatchChoices();
  if (current.likedHotelIds.includes(hotelId)) return;
  const next: MatchChoices = {
    likedHotelIds: [...current.likedHotelIds, hotelId],
    updatedAt: new Date().toISOString(),
  };
  saveMatchChoices(next);
}
