import type { Place } from '../types';

export interface RouteResult {
  km: number;
  minutes: number;
  /** [lat, lng] points of the road, or just the two ends when estimated */
  path: [number, number][];
  estimated: boolean;
}

const searchCache = new Map<string, Place[]>();

export async function searchPlaces(query: string, lang: string, signal: AbortSignal): Promise<Place[]> {
  const key = `${lang}:${query.toLowerCase()}`;
  const hit = searchCache.get(key);
  if (hit) return hit;
  const params = new URLSearchParams({
    format: 'jsonv2', q: query, countrycodes: 'lk', limit: '6', 'accept-language': lang === 'si' ? 'si,en' : 'en',
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const rows = (await res.json()) as { display_name: string; lat: string; lon: string }[];
  const places = rows.map((r) => ({
    id: null,
    label: r.display_name.replace(/, (Sri Lanka|ශ්‍රී ලංකාව).*$/, ''),
    lat: Number(r.lat),
    lng: Number(r.lon),
  }));
  searchCache.set(key, places);
  return places;
}

export function haversineKm(a: Place, b: Place) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const routeCache = new Map<string, RouteResult>();

/** Road distance from OSRM; if it is down or slow, straight line x 1.25 at 40 km/h. */
export async function getRoute(from: Place, to: Place, signal: AbortSignal): Promise<RouteResult> {
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const hit = routeCache.get(coords);
  if (hit) return hit;

  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), 8000);
  const onAbort = () => timeout.abort();
  signal.addEventListener('abort', onAbort);
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coords}?overview=simplified&geometries=geojson`,
      { signal: timeout.signal },
    );
    if (!res.ok) throw new Error(`Routing failed (${res.status})`);
    const data = (await res.json()) as {
      routes?: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[];
    };
    const route = data.routes?.[0];
    if (!route) throw new Error('No route');
    const result: RouteResult = {
      km: route.distance / 1000,
      minutes: route.duration / 60,
      path: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      estimated: false,
    };
    routeCache.set(coords, result);
    return result;
  } catch (e) {
    if (signal.aborted) throw e;
    const km = haversineKm(from, to) * 1.25;
    return { km, minutes: (km / 40) * 60, path: [[from.lat, from.lng], [to.lat, to.lng]], estimated: true };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}
