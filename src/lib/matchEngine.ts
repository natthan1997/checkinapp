import { hotels, type Hotel } from "@/lib/hotels";
import type { TripProfile } from "@/lib/tripProfile";

export type Match = {
  hotel: Hotel;
  score: number;
  reasons: string[];
};

function cityFromLocation(location: string) {
  const lower = location.toLowerCase();
  if (lower.includes("bangkok")) return "Bangkok";
  if (lower.includes("chiang mai")) return "Chiang Mai";
  return "";
}

export function scoreHotel(hotel: Hotel, profile: TripProfile): Match {
  const reasons: string[] = [];
  let score = 0;

  const preferredCity = profile.city;
  const hotelCity = cityFromLocation(hotel.location);
  const budget = Number(profile.budget);

  if (hotelCity && preferredCity && hotelCity.toLowerCase() === preferredCity.toLowerCase()) {
    score += 50;
    reasons.push(`อยู่ใน ${preferredCity}`);
  } else if (hotelCity) {
    score -= 10;
    reasons.push(`อยู่ใน ${hotelCity}`);
  }

  if (!Number.isNaN(budget)) {
    if (hotel.pricePerNight <= budget) {
      score += 30;
      reasons.push(`ราคา ฿${hotel.pricePerNight.toLocaleString()} อยู่ในงบ/คืน`);
    } else if (hotel.pricePerNight <= budget * 1.15) {
      score += 10;
      reasons.push(`ราคาใกล้งบ (฿${hotel.pricePerNight.toLocaleString()}/คืน)`);
    } else {
      score -= 20;
      reasons.push(`ราคาเกินงบ (฿${hotel.pricePerNight.toLocaleString()}/คืน)`);
    }
  }

  score += Math.round(hotel.rating * 8);
  reasons.push(`เรตติ้ง ${hotel.rating} / 5`);

  if (hotel.matchReason?.length) {
    score += 8;
    reasons.push(hotel.matchReason[0]);
  }

  return { hotel, score, reasons: reasons.slice(0, 4) };
}

export function buildMatches(profile: TripProfile): Match[] {
  const preferredCity = profile.city?.trim();
  const inPreferredCity = preferredCity
    ? hotels.filter((h) => {
        const c = cityFromLocation(h.location);
        return c && c.toLowerCase() === preferredCity.toLowerCase();
      })
    : [];

  const pool = inPreferredCity.length ? inPreferredCity : hotels;
  const matches = pool.map((h) => scoreHotel(h, profile));
  matches.sort((a, b) => b.score - a.score);
  return matches;
}
