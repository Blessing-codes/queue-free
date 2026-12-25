import { notFound } from "next/navigation";
import { places, getPlace } from "@/data/places";
import Checklist from "@/components/carry/Checklist";

// The checklist for one place, e.g. /carry/ecobank-ridge.

// Build every place's checklist page ahead of time (see places/[id]/page.js).
export function generateStaticParams() {
  return places.map((place) => ({ placeId: place.id }));
}

export async function generateMetadata({ params }) {
  const { placeId } = await params;
  const place = getPlace(placeId);
  return {
    title: place ? `What to carry: ${place.name} · Queue-Free` : "Place not found · Queue-Free",
  };
}

export default async function PlaceChecklistPage({ params }) {
  const { placeId } = await params;
  const place = getPlace(placeId);
  if (!place) notFound();

  return <Checklist place={place} />;
}
