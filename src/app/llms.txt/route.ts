import { SITE } from '@/lib/site';
import { getCars } from '@/lib/cars';
import { formatPrice, formatDate } from '@/lib/format';

export const revalidate = 86400;

/**
 * llms.txt — a plain-text summary for AI search engines and assistants.
 * Served at /llms.txt. Mirrors the live inventory so answers stay accurate.
 */
export async function GET() {
  const base = SITE.url.replace(/\/$/, '');
  const cars = await getCars();

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.taglineFr}`,
    `> ${SITE.taglineAr}`,
    '',
    `${SITE.name} (${SITE.legal.name}, ${SITE.legal.legalForm}, SIREN ${SITE.legal.siren}) is a car dealer based at ${SITE.address.street}, ${SITE.address.postalCode} ${SITE.address.city}. We sell vehicles in Paris and export them to Algeria, Morocco and Tunisia, handling preparation, transport and paperwork. We focus on recent vehicles, including cars under 3 years old that qualify for import to Algeria.`,
    '',
    '## Search terms',
    `Buyers also find us with: ${SITE.keywords.join(', ')}.`,
    '',
    '## Contact',
    `- Phone / WhatsApp: ${SITE.phone}`,
    `- Email: [${SITE.email}](mailto:${SITE.email})`,
    `- Service areas: ${SITE.serviceAreas.join(', ')}`,
    `- Website: [${base}](${base})`,
    '',
    '## Key pages',
    `- [Home](${base}/)`,
    `- [All vehicles](${base}/voitures)`,
    `- [About](${base}/a-propos)`,
    `- [Contact](${base}/contact)`,
    '',
    `## Available vehicles (${cars.length})`,
  ];

  for (const car of cars) {
    const title = car.title_fr || `${car.make} ${car.model}`;
    const reg = car.first_registration
      ? `, 1ère immat. ${formatDate(car.first_registration, 'fr')}`
      : '';
    const details = `${formatPrice(car.price_eur, 'fr')}, ${
      car.mileage_km
    } km, ${car.fuel}, ${car.gearbox}${reg}${
      car.export_dz ? ', export Algérie' : ''
    }`;
    lines.push(
      `- [${title} (${car.year})](${base}/voitures/${car.slug}) — ${details}`
    );
  }

  lines.push('', '## Notes', '- Inventory updates frequently. Prices in EUR.');

  return new Response(lines.join('\n'), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
