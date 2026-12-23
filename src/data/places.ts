import type { Lang, Place } from '../types';

export interface PresetPlace {
  id: string;
  en: string;
  si: string;
  lat: number;
  lng: number;
  airport?: boolean;
}

export const presetPlaces: PresetPlace[] = [
  { id: 'cmb-airport', en: 'CMB Bandaranaike Airport', si: 'බණ්ඩාරනායක ගුවන්තොටුපළ (CMB)', lat: 7.1802, lng: 79.8845, airport: true },
  { id: 'colombo', en: 'Colombo', si: 'කොළඹ', lat: 6.9344, lng: 79.8428 },
  { id: 'kandy', en: 'Kandy', si: 'මහනුවර', lat: 7.2931, lng: 80.635 },
  { id: 'galle', en: 'Galle', si: 'ගාල්ල', lat: 6.0329, lng: 80.2168 },
  { id: 'ella', en: 'Ella', si: 'ඇල්ල', lat: 6.8756, lng: 81.0464 },
  { id: 'sigiriya', en: 'Sigiriya', si: 'සීගිරිය', lat: 7.9519, lng: 80.7547 },
  { id: 'nuwara-eliya', en: 'Nuwara Eliya', si: 'නුවරඑළිය', lat: 6.9708, lng: 80.7829 },
  { id: 'mirissa', en: 'Mirissa', si: 'මිරිස්ස', lat: 5.9483, lng: 80.4589 },
  { id: 'negombo', en: 'Negombo', si: 'මීගමුව', lat: 7.2083, lng: 79.8358 },
  { id: 'dambulla', en: 'Dambulla', si: 'දඹුල්ල', lat: 7.8567, lng: 80.6492 },
  { id: 'anuradhapura', en: 'Anuradhapura', si: 'අනුරාධපුරය', lat: 8.3114, lng: 80.4037 },
  { id: 'trincomalee', en: 'Trincomalee', si: 'ත්‍රිකුණාමලය', lat: 8.5711, lng: 81.2335 },
  { id: 'jaffna', en: 'Jaffna', si: 'යාපනය', lat: 9.6615, lng: 80.0255 },
  { id: 'arugam-bay', en: 'Arugam Bay', si: 'ආරුගම්බේ', lat: 6.8404, lng: 81.8368 },
  { id: 'bentota', en: 'Bentota', si: 'බෙන්තොට', lat: 6.4211, lng: 79.9989 },
  { id: 'hikkaduwa', en: 'Hikkaduwa', si: 'හික්කඩුව', lat: 6.1395, lng: 80.1063 },
  { id: 'yala', en: 'Yala (Tissamaharama)', si: 'යාල (තිස්සමහාරාමය)', lat: 6.2792, lng: 81.2877 },
];

export const quickPicks = presetPlaces.slice(0, 8);

const byId = new Map(presetPlaces.map((p) => [p.id, p]));

export const toPlace = (p: PresetPlace): Place => ({ id: p.id, label: p.en, lat: p.lat, lng: p.lng });

export const placeById = (id: string) => {
  const p = byId.get(id);
  return p ? toPlace(p) : null;
};

/** Presets follow the active language; searched addresses keep the name the map gave them. */
export const placeLabel = (place: Place, lang: Lang) => {
  const preset = place.id ? byId.get(place.id) : undefined;
  return preset ? preset[lang] : place.label;
};

/** Stored bookings keep the English label; show it in the active language when it is a preset. */
export const localizeStoredPlace = (label: string, lang: Lang) =>
  presetPlaces.find((p) => p.en === label)?.[lang] ?? label;

export const isAirport = (place: Place | null) =>
  !!place && (!!(place.id && byId.get(place.id)?.airport) || /airport|ගුවන්තොටුපළ/i.test(place.label));

/** URL form: a preset id, or "lat,lng,label" for a searched address. */
export const encodePlace = (p: Place) => p.id ?? `${p.lat.toFixed(5)},${p.lng.toFixed(5)},${p.label}`;

export const decodePlace = (raw: string | null): Place | null => {
  if (!raw) return null;
  const preset = placeById(raw);
  if (preset) return preset;
  const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(.+)$/.exec(raw);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { id: null, label: m[3].slice(0, 200), lat, lng };
};
