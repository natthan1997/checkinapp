import { notFound } from "next/navigation";
import { hotels } from "@/lib/hotels";
import { HotelDetailClient } from "@/components/hotel/HotelDetailClient";

export function generateStaticParams() {
  return hotels.map((h) => ({ id: h.id }));
}

export const dynamicParams = false;

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const hotel = hotels.find((h) => h.id === id);

  if (!hotel) notFound();

  return <HotelDetailClient hotel={hotel} />;
}
