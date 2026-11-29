import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { SITE } from '@/lib/site';

// Admin-only diagnostic for the Google reviews integration.
// Visit /api/places-check while logged into /admin to see what the
// Places API actually returns (status, errors, resolved place, reviews count).
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) {
    return NextResponse.json({
      ok: false,
      reason: 'GOOGLE_PLACES_API_KEY est vide. Avez-vous redémarré `npm run dev` après avoir modifié .env.local ?',
    });
  }

  const steps: Record<string, unknown> = {
    hasKey: true,
    placeIdFromEnv: process.env.GOOGLE_PLACE_ID || null,
  };

  try {
    let placeId = process.env.GOOGLE_PLACE_ID || undefined;

    if (!placeId) {
      const r = await fetch(
        'https://places.googleapis.com/v1/places:searchText',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': key,
            'X-Goog-FieldMask':
              'places.id,places.displayName,places.formattedAddress',
          },
          body: JSON.stringify({
            textQuery: `${SITE.name} ${SITE.address.street} ${SITE.address.city}`,
            regionCode: 'FR',
          }),
          cache: 'no-store',
        }
      );
      steps.searchStatus = r.status;
      steps.searchBody = await r.json();
      placeId = (steps.searchBody as { places?: { id: string }[] })?.places?.[0]
        ?.id;
    }

    if (!placeId) {
      return NextResponse.json({ ok: false, reason: 'Place introuvable', steps });
    }
    steps.placeIdUsed = placeId;

    const r2 = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}?languageCode=fr`,
      {
        headers: {
          'X-Goog-Api-Key': key,
          'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews',
        },
        cache: 'no-store',
      }
    );
    steps.detailsStatus = r2.status;
    const details = await r2.json();

    return NextResponse.json({
      ok: r2.ok,
      rating: details.rating ?? null,
      reviewCount: details.userRatingCount ?? null,
      reviewsReturned: Array.isArray(details.reviews)
        ? details.reviews.length
        : 0,
      steps,
      details,
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e), steps });
  }
}
