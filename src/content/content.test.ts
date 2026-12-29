import { describe, expect, it } from 'vitest'
import { CITATIONS } from './citationsRegistry'
import { figures } from './people'
import { directionsUrl, legRouteUrl, tourStops } from './places'
import { timeline, type TimelineEvent } from './timeline'
import { MAP_HEIGHT, MAP_WIDTH, project } from '../utils/tourMap'

const sources = import.meta.glob('./*.ts', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>
const events = timeline.filter((e): e is TimelineEvent => e.type === 'event')
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Sort key for "1934 (Jan 17)"; null for loose labels such as "1920s" or "1933–1934". */
function exactDate(year: string): number | null {
  const m = /^(\d{4}) \((\w{3})(?: (\d+))?/.exec(year)
  return m ? Number(m[1]) * 10000 + (MONTHS.indexOf(m[2]) + 1) * 100 + Number(m[3] ?? 0) : null
}

describe('dates', () => {
  it('never puts the Bremer kidnapping in 1932', () => {
    for (const [file, text] of Object.entries(sources)) {
      if (/changelog|\.test/.test(file)) continue
      for (const line of text.split('\n')) {
        if (/bremer/i.test(line)) expect(line, file).not.toContain('1932')
      }
    }
  })

  it('keeps exactly dated events in order within each era', () => {
    let last = 0
    for (const entry of timeline) {
      if (entry.type === 'divider') {
        last = 0
        continue
      }
      const d = exactDate(entry.year)
      if (d === null) continue
      expect(d, entry.title).toBeGreaterThanOrEqual(last)
      last = d
    }
  })

  it.each([
    ['William Hamm Jr. kidnapping', '1933 (Jun 15)'],
    ['Edward Bremer kidnapping', '1934 (Jan 17)'],
    ['Shootout at the Lincoln Court Apartments', '1934 (Mar 31)'],
    ['Homer Van Meter killed in St. Paul', '1934 (Aug 23)'],
  ])('%s is dated %s and cited', (title, year) => {
    const e = events.find((x) => x.title === title)
    expect(e?.year).toBe(year)
    expect(e?.citationIds?.length).toBeGreaterThan(0)
  })
})

describe('tour', () => {
  it('has unique stops that are cited and fall on the map', () => {
    expect(new Set(tourStops.map((s) => s.id)).size).toBe(tourStops.length)
    for (const s of tourStops) {
      expect(s.citationIds.length, s.name).toBeGreaterThan(0)
      for (const id of s.citationIds) expect(CITATIONS[id]?.url, id).toMatch(/^https:/)
      const { x, y } = project(s.lat, s.lng)
      expect(x > 20 && x < MAP_WIDTH - 20 && y > 20 && y < MAP_HEIGHT - 20, s.name).toBe(true)
    }
  })

  it('builds directions that carry the address and visit every stop in a leg', () => {
    for (const s of tourStops) {
      expect(new URL(directionsUrl(s)).searchParams.get('destination')).toBe(s.address)
    }
    const walk = new URL(legRouteUrl('walk')).searchParams
    expect(walk.get('travelmode')).toBe('walking')
    expect(walk.get('waypoints')?.split('|')).toHaveLength(3)
  })
})

it('figure ids are unique', () => {
  expect(new Set(figures.map((f) => f.id)).size).toBe(figures.length)
})
