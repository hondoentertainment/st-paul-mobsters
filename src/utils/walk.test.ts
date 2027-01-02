import { describe, expect, it } from 'vitest'
import { tourStops } from '../content/places'
import { closerStop, directionTo, distanceLabel, hasArrived, metresBetween, narration, nextStop } from './walk'

const walk = tourStops.filter((s) => s.leg === 'walk')
const [landmark, hotel, lantern] = walk
const at = (stop: { lat: number; lng: number }, accuracy = 15) => ({ lat: stop.lat, lng: stop.lng, accuracy })

describe('walking', () => {
  it('measures distance and direction', () => {
    // One degree of latitude is about 111 km.
    expect(metresBetween({ lat: 44, lng: -93 }, { lat: 45, lng: -93 })).toBeCloseTo(111195, -2)
    expect(directionTo(landmark, lantern)).toBe('north')
    expect(directionTo({ lat: 44.9, lng: -93.1 }, { lat: 44.9, lng: -93.0 })).toBe('east')
    expect(directionTo({ lat: 44.9, lng: -93.0 }, { lat: 44.8, lng: -93.14 })).toBe('southwest')
    expect([5, 100, 400].map(distanceLabel)).toEqual(['50 feet', '350 feet', '0.2 miles'])
  })

  it('arrives only on a good enough fix, and tells neighbouring stops apart', () => {
    expect(hasArrived(at(hotel), hotel)).toBe(true)
    expect(hasArrived(at(hotel, 400), hotel)).toBe(false)
    expect(hasArrived(at(landmark), hotel)).toBe(false)
  })

  it('suggests a much closer stop, but not one already seen', () => {
    expect(closerStop(at(lantern), landmark, walk, [])?.id).toBe(lantern.id)
    expect(closerStop(at(lantern), landmark, walk, [lantern.id])).toBeNull()
    expect(closerStop(at(landmark), landmark, walk, [])).toBeNull()
  })

  it('goes back for skipped stops and then ends', () => {
    const ids = walk.map((s) => s.id)
    expect(nextStop(walk, ids[0], [ids[0]])?.id).toBe(ids[1])
    expect(nextStop(walk, ids[4], [ids[0], ids[4]])?.id).toBe(ids[1])
    expect(nextStop(walk, ids[4], ids)).toBeNull()
  })

  it('reads whole sentences, without breaking names', () => {
    for (const stop of tourStops) {
      const lines = narration(stop)
      expect(lines.length).toBeGreaterThan(2)
      for (const line of lines) expect(line, stop.name).toMatch(/^[“A-Z0-9][\s\S]*[.?!]”?$/)
      expect(lines.join(' ')).toContain(stop.story)
    }
  })
})
