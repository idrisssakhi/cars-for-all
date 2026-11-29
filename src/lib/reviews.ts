import 'server-only';

import { SITE } from '@/lib/site';

// Google Places API (v1) — live rating + up to 5 reviews.
// Requires GOOGLE_PLACES_API_KEY. The place is resolved from GOOGLE_PLACE_ID
// if set, otherwise via a Text Search on the company name + address.
// Docs: https://developers.google.com/maps/documentation/places/web-service/place-details

export interface GoogleReview {
  author: string;
  authorUri?: string;
  rating: number;
  text: string;
  relativeTime?: string;
  publishTime?: string;
}

export interface GoogleReviewsData {
  rating: number;
  total: number;
  reviews: GoogleReview[];
  googleMapsUri?: string;
}

const REVALIDATE = 60 * 60 * 24; // 24h — keeps within Google's caching guidance

async function findPlaceId(key: string): Promise<string | undefined> {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': 'places.id,places.displayName',
    },
    body: JSON.stringify({
      textQuery: `${SITE.name} ${SITE.address.street} ${SITE.address.city}`,
      regionCode: 'FR',
    }),
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) {
    console.error('Places searchText error', res.status, await res.text());
    return undefined;
  }
  const data = await res.json();
  return data.places?.[0]?.id;
}

export async function getGoogleReviews(): Promise<GoogleReviewsData | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return null;

  try {
    const placeId = process.env.GOOGLE_PLACE_ID || (await findPlaceId(key));
    if (!placeId) return null;

    const res = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}?languageCode=fr`,
      {
        headers: {
          'X-Goog-Api-Key': key,
          'X-Goog-FieldMask':
            'rating,userRatingCount,googleMapsUri,reviews',
        },
        next: { revalidate: REVALIDATE },
      }
    );
    if (!res.ok) {
      console.error('Places API error', res.status, await res.text());
      return null;
    }

    const data = await res.json();
    const reviews: GoogleReview[] = (data.reviews ?? [])
      .map(
        (r: {
          authorAttribution?: { displayName?: string; uri?: string };
          rating?: number;
          text?: { text?: string };
          originalText?: { text?: string };
          relativePublishingTimeDescription?: string;
          publishTime?: string;
        }) => ({
          author: r.authorAttribution?.displayName ?? 'Client Google',
          authorUri: r.authorAttribution?.uri,
          rating: r.rating ?? 5,
          text: r.text?.text ?? r.originalText?.text ?? '',
          relativeTime: r.relativePublishingTimeDescription,
          publishTime: r.publishTime,
        })
      )
      .filter((r: GoogleReview) => r.text.trim().length > 0);

    return {
      rating: data.rating ?? 0,
      total: data.userRatingCount ?? 0,
      reviews,
      googleMapsUri: data.googleMapsUri ?? SITE.social.google,
    };
  } catch (e) {
    console.error('getGoogleReviews failed', e);
    return null;
  }
}
