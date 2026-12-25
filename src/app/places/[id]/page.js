import { notFound } from "next/navigation";
import { places, getPlace } from "@/data/places";
import PlaceDetails from "@/components/place-details/PlaceDetails";

// One page per place, e.g. /places/ecobank-ridge.
// [id] in the folder name means "this part of the URL can change".

// Tells Next.js every place id in advance, so all the details pages
// are built ahead of time. (Our next.config uses Cache Components,
// where this is the recommended way to handle a changing URL.)
export function generateStaticParams() {
  return places.map((place) => ({ id: place.id }));
}

// The browser tab title, e.g. "Ecobank, Ridge · Queue-Free".
export async function generateMetadata({ params }) {
  const { id } = await params;
  const place = getPlace(id);
  return { title: place ? `${place.name} · Queue-Free` : "Place not found · Queue-Free" };
}

export default async function PlaceDetailsPage({ params }) {
  // In this version of Next.js, params is a Promise, so we await it.
  const { id } = await params;
  const place = getPlace(id);

  // An id that isn't in places.js shows the "not found" page.
  if (!place) notFound();

  return <PlaceDetails place={place} />;
}
