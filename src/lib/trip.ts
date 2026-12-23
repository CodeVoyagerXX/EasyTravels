import { decodePlace, encodePlace } from '../data/places';
import type { Place, TripType } from '../types';
import { addDays, isDay, isTime, today } from './dates';

export interface Trip {
  tripType: TripType;
  from: Place | null;
  to: Place | null;
  start: string;
  time: string;
  end: string;
  pax: number;
}

const TYPES: TripType[] = ['one_way', 'round_trip', 'daily'];

/** Reads a trip from the URL, replacing anything missing, malformed or in the past with a sensible default. */
export function tripFromParams(p: URLSearchParams): Trip {
  const rawStart = p.get('start');
  const start = isDay(rawStart) && rawStart >= today() ? rawStart : addDays(today(), 1);
  const rawEnd = p.get('end');
  const rawTime = p.get('time');
  const pax = Math.floor(Number(p.get('pax')));
  return {
    tripType: TYPES.find((x) => x === p.get('tripType')) ?? 'one_way',
    from: decodePlace(p.get('from')),
    to: decodePlace(p.get('to')),
    start,
    time: isTime(rawTime) ? rawTime : '09:00',
    end: isDay(rawEnd) && rawEnd >= start ? rawEnd : start,
    pax: pax >= 1 && pax <= 60 ? pax : 2,
  };
}

export function tripToParams(trip: Trip): URLSearchParams {
  const p = new URLSearchParams();
  if (trip.from) p.set('from', encodePlace(trip.from));
  if (trip.to) p.set('to', encodePlace(trip.to));
  p.set('start', trip.start);
  if (trip.tripType !== 'one_way') p.set('end', trip.end);
  p.set('time', trip.time);
  p.set('pax', String(trip.pax));
  p.set('tripType', trip.tripType);
  return p;
}
