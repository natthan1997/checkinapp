export function diffNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;

  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;

  const ms = end.getTime() - start.getTime();
  const nights = Math.floor(ms / (1000 * 60 * 60 * 24));

  return nights > 0 ? nights : 0;
}
