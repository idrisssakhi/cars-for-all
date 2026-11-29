import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { SITE } from '@/lib/site';

// Free, key-less translation via MyMemory. Admin-only (low volume).
// Docs: https://mymemory.translated.net/doc/spec.php
// Passing an email (`de`) raises the daily quota to ~50k words.

const MAX_CHARS = 450; // MyMemory caps each query at ~500 chars

/** Split text into <=MAX_CHARS chunks, preferring sentence boundaries. */
function chunkText(text: string): string[] {
  if (text.length <= MAX_CHARS) return [text];
  const chunks: string[] = [];
  let current = '';
  for (const sentence of text.split(/(?<=[.!?؟\n])\s+/)) {
    if (sentence.length > MAX_CHARS) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      for (let i = 0; i < sentence.length; i += MAX_CHARS) {
        chunks.push(sentence.slice(i, i + MAX_CHARS));
      }
      continue;
    }
    if ((current ? current.length + 1 : 0) + sentence.length > MAX_CHARS) {
      if (current) chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

async function translateChunk(
  text: string,
  from: string,
  to: string,
  email?: string
): Promise<string> {
  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text);
  url.searchParams.set('langpair', `${from}|${to}`);
  if (email) url.searchParams.set('de', email);

  const res = await fetch(url, { headers: { 'User-Agent': 'cfa-website' } });
  const json = await res.json();
  const translated: string | undefined = json?.responseData?.translatedText;
  if (!translated || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)) {
    throw new Error(
      typeof json?.responseDetails === 'string' && json.responseDetails
        ? json.responseDetails
        : 'Service de traduction indisponible'
    );
  }
  return decodeEntities(translated);
}

export async function POST(req: Request) {
  // Gate to authenticated admins (this route is outside the /admin matcher).
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  let body: { text?: string; from?: string; to?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  }

  const text = (body.text ?? '').trim();
  const from = body.from ?? 'fr';
  const to = body.to ?? 'ar';
  if (!text) return NextResponse.json({ translatedText: '' });

  try {
    const email = process.env.MYMEMORY_EMAIL || SITE.email;
    const parts: string[] = [];
    for (const chunk of chunkText(text)) {
      parts.push(await translateChunk(chunk, from, to, email));
    }
    return NextResponse.json({ translatedText: parts.join(' ') });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Échec de la traduction' },
      { status: 502 }
    );
  }
}
