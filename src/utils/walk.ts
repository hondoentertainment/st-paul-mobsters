import type { TourStop } from '../content/places'

export type Position = { lat: number; lng: number; accuracy: number }

/** Pins are approximate and city GPS drifts, so "here" means within sight of the place. */
export const ARRIVE_METRES = 75
/** A fix vaguer than this cannot tell one downtown block from the next. */
export const USABLE_ACCURACY = 120

const EARTH_METRES = 6371000
const rad = (degrees: number) => (degrees * Math.PI) / 180

export function metresBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * EARTH_METRES * Math.asin(Math.sqrt(h))
}

const POINTS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest']

export function directionTo(a: { lat: number; lng: number }, b: { lat: number; lng: number }): string {
  const east = rad(b.lng - a.lng) * Math.cos(rad(a.lat))
  const degrees = (Math.atan2(east, rad(b.lat - a.lat)) * 180) / Math.PI
  return POINTS[Math.round(((degrees + 360) % 360) / 45) % 8]
}

/** Feet up to a fifth of a mile, then miles; rounded, because pins are approximate. */
export function distanceLabel(metres: number): string {
  const feet = metres * 3.28084
  return feet < 1000 ? `${Math.max(50, Math.round(feet / 50) * 50)} feet` : `${(feet / 5280).toFixed(1)} miles`
}

export const hasArrived = (here: Position, stop: TourStop) =>
  here.accuracy <= USABLE_ACCURACY && metresBetween(here, stop) <= ARRIVE_METRES

/** An unvisited stop much nearer than the one being walked to, if there is one. */
export function closerStop(here: Position, target: TourStop, stops: TourStop[], visited: string[]): TourStop | null {
  if (here.accuracy > USABLE_ACCURACY) return null
  const open = stops.filter((s) => s.id !== target.id && !visited.includes(s.id))
  const nearest = open.sort((a, b) => metresBetween(here, a) - metresBetween(here, b))[0]
  return nearest && metresBetween(here, nearest) < metresBetween(here, target) / 2 ? nearest : null
}

/** The next unvisited stop after this one, going round to the start if earlier ones were skipped. */
export function nextStop(stops: TourStop[], fromId: string, visited: string[]): TourStop | null {
  const at = stops.findIndex((s) => s.id === fromId)
  const order = [...stops.slice(at + 1), ...stops.slice(0, at + 1)]
  return order.find((s) => !visited.includes(s.id)) ?? null
}

/** What is read aloud at a stop, in sentences short enough that phones do not cut them off. */
export function narration(stop: TourStop): string[] {
  return [
    `${stop.name}.`,
    ...sentences(stop.story),
    ...(stop.caution ? ['Treat this with care.', ...sentences(stop.caution)] : []),
    ...sentences(stop.today),
  ]
}

function sentences(text: string): string[] {
  // Not after a middle initial or "St.", "Jr." and the like.
  return text.split(/(?<=(?:[a-z0-9]{3}|\d)[.?!]”?)\s+(?=[“A-Z])/).map((s) => s.trim())
}
