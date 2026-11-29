import { useTranslations } from 'next-intl';

/**
 * Export routes from the Paris showroom to Algiers, Casablanca and Tunis,
 * drawn on a lat/lon chart (equirectangular, scaled for ~42°N). Positions
 * are real coordinates; the chart is an object, so it is not mirrored in RTL.
 */
const LON_MIN = -11;
const LAT_MAX = 50.5;
const KX = 19.2; // px per degree of longitude
const KY = 25.8; // px per degree of latitude (1 / cos 42°)

const px = (lon: number, lat: number) => ({
  x: +((lon - LON_MIN) * KX).toFixed(1),
  y: +((LAT_MAX - lat) * KY).toFixed(1),
});

// Showroom: 9 avenue du Général de Gaulle, Montmagny (95), just north of Paris.
const PARIS = px(2.35, 48.97);
const CITIES = [
  { key: 'mapAlgiers', ...px(3.059, 36.754), bend: 28, anchor: 'start' as const, dx: 12 },
  { key: 'mapTunis', ...px(10.181, 36.806), bend: -40, anchor: 'end' as const, dx: -12 },
  { key: 'mapCasablanca', ...px(-7.589, 33.573), bend: 60, anchor: 'start' as const, dx: 12 },
] as const;

const LONS = [-10, -5, 0, 5, 10];
const LATS = [45, 40, 35];

/** Quadratic arc from Paris to (x, y), bowed sideways by `bend` px. */
function arc(x: number, y: number, bend: number) {
  const mx = (PARIS.x + x) / 2;
  const my = (PARIS.y + y) / 2;
  const dx = x - PARIS.x;
  const dy = y - PARIS.y;
  const len = Math.hypot(dx, dy);
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M${PARIS.x} ${PARIS.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}`;
}

export function RouteChart() {
  const t = useTranslations('home');

  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
      <svg
        viewBox="0 0 480 470"
        role="img"
        aria-label={t('mapLabel')}
        className="block h-auto w-full"
        // Fixed LTR so text-anchor start/end keeps meaning in Arabic pages.
        style={{ direction: 'ltr' }}
      >
        {/* graticule */}
        <g stroke="rgb(255 255 255 / 0.07)" strokeWidth="1">
          {LONS.map((lon) => {
            const { x } = px(lon, 0);
            return <line key={lon} x1={x} y1={0} x2={x} y2={470} />;
          })}
          {LATS.map((lat) => {
            const { y } = px(0, lat);
            return <line key={lat} x1={0} y1={y} x2={480} y2={y} />;
          })}
        </g>
        <g
          fill="rgb(255 255 255 / 0.35)"
          fontSize="10"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {LATS.map((lat) => (
            <text key={lat} x={6} y={px(0, lat).y - 6}>
              {lat}°N
            </text>
          ))}
          {LONS.map((lon) => (
            <text key={lon} x={px(lon, 0).x + 4} y={462}>
              {lon === 0 ? '0°' : `${Math.abs(lon)}°${lon < 0 ? 'W' : 'E'}`}
            </text>
          ))}
        </g>

        <text
          x={px(6.6, 37.7).x}
          y={px(6.6, 37.7).y}
          fill="rgb(255 255 255 / 0.28)"
          fontSize="12"
          textAnchor="middle"
        >
          {t('mapSea')}
        </text>

        {/* routes */}
        <g fill="none" stroke="var(--color-accent-300)" strokeWidth="1.5" strokeLinecap="round">
          {CITIES.map((c, i) => (
            <path
              key={c.key}
              d={arc(c.x, c.y, c.bend)}
              pathLength={1}
              className="route-draw"
              style={{ animationDelay: `${0.3 + i * 0.15}s` }}
            />
          ))}
        </g>

        {/* destinations */}
        {CITIES.map((c) => (
          <g key={c.key}>
            <circle cx={c.x} cy={c.y} r={9} fill="var(--color-accent)" fillOpacity="0.18" />
            <circle cx={c.x} cy={c.y} r={4} fill="var(--color-accent-300)" />
            <text
              x={c.x + c.dx}
              y={c.y + 4}
              textAnchor={c.anchor}
              fill="rgb(255 255 255 / 0.85)"
              fontSize="13"
            >
              {t(c.key)}
            </text>
          </g>
        ))}

        {/* origin */}
        <circle cx={PARIS.x} cy={PARIS.y} r={10} fill="rgb(255 255 255 / 0.12)" />
        <circle cx={PARIS.x} cy={PARIS.y} r={5} fill="#fff" />
        <text x={PARIS.x + 16} y={PARIS.y + 4} fill="#fff" fontSize="13" fontWeight="500">
          {t('mapParis')}
        </text>
      </svg>

      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-white/10 px-5 py-3 text-xs text-white/55">
        <span>{t('mapCaption')}</span>
        <span dir="ltr" className="font-mono tabular-nums">
          48.97° N · 2.35° E
        </span>
      </figcaption>
    </figure>
  );
}
