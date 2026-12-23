import { useEffect } from 'react';
import { divIcon, latLngBounds } from 'leaflet';
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { placeLabel } from '../../data/places';
import { useT } from '../../i18n';
import type { RouteResult } from '../../lib/geo';
import type { Place } from '../../types';

const pin = (color: string) =>
  divIcon({
    className: '',
    iconSize: [28, 36],
    iconAnchor: [14, 35],
    tooltipAnchor: [0, -34],
    html: `<svg width="28" height="36" viewBox="0 0 28 36"><path d="M14 35C10 27 2 21 2 13a12 12 0 0 1 24 0c0 8-8 14-12 22z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13" r="4.5" fill="#fff"/></svg>`,
  });
const pickupPin = pin('#0F766E');
const dropoffPin = pin('#0F172A');
const SRI_LANKA: [number, number] = [7.6, 80.7];

/** Re-fits only when the route changes, so panning the map is not undone by other form edits. */
function FitRoute({ points }: { points: [number, number][] }) {
  const map = useMap();
  const key = JSON.stringify([points.length, points[0], points[points.length - 1]]);
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 11);
    else if (points.length > 1) map.fitBounds(latLngBounds(points), { padding: [36, 36], maxZoom: 14 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

export default function RouteMap({ from, to, route, loading }: {
  from: Place | null; to: Place | null; route: RouteResult | null; loading: boolean;
}) {
  const { t, lang } = useT();
  const ends = [from, to].filter((p) => p !== null).map((p): [number, number] => [p.lat, p.lng]);
  const minutes = route ? Math.round(route.minutes) : 0;
  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-slate-200" role="region" aria-label={t('map.title')}>
        <MapContainer center={SRI_LANKA} zoom={7} scrollWheelZoom={false} className="h-64 w-full sm:h-80">
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
          {route && <Polyline positions={route.path} pathOptions={{ color: '#0F766E', weight: 5, opacity: 0.9, dashArray: route.estimated ? '6 10' : undefined }} />}
          {from && <Marker position={[from.lat, from.lng]} icon={pickupPin}><Tooltip direction="top">{placeLabel(from, lang)}</Tooltip></Marker>}
          {to && <Marker position={[to.lat, to.lng]} icon={dropoffPin}><Tooltip direction="top">{placeLabel(to, lang)}</Tooltip></Marker>}
          <FitRoute points={route?.path ?? ends} />
        </MapContainer>
      </div>
      <p role="status" className="mt-2 text-sm">
        {loading ? t('map.measuring') : route ? (
          <>
            <strong className="text-ink">{t('common.km', { n: Math.round(route.km * 10) / 10 })}</strong>,{' '}
            {t('map.duration', { h: Math.floor(minutes / 60), m: minutes % 60 })}
            {route.estimated && <span className="block text-amber-800">{t('map.estimated')}</span>}
          </>
        ) : t('map.empty')}
      </p>
    </div>
  );
}
