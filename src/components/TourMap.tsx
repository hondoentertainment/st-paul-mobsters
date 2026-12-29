import { STATUS_LABEL, mapNote, tourStops, type TourStop } from '../content/places'
import { MAP_HEIGHT, MAP_WIDTH, RIVER, project } from '../utils/tourMap'

type TourMapProps = {
  stops: TourStop[]
  selectedId: string | null
  onSelect: (id: string) => void
}

const riverPath = RIVER.map(([lat, lng], i) => {
  const { x, y } = project(lat, lng)
  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
}).join(' ')

/** Nudges for pins that would otherwise overlap; the note says positions are approximate. */
const NUDGE: Record<string, [number, number]> = {
  'landmark-center': [-13, -8],
  'saint-paul-hotel': [15, -4],
  'nina-clifford': [-10, 10],
  'lincoln-court': [0, -12],
  'bremer-corner': [0, 16],
}

export function TourMap({ stops, selectedId, onSelect }: TourMapProps) {
  const walk = tourStops.filter((s) => s.leg === 'walk').map(pin)
  const showWalk = stops.some((s) => s.leg === 'walk')
  /** Zoom in on downtown when only the walk is shown. */
  const walkOnly = stops.every((s) => s.leg === 'walk')

  function pin(stop: TourStop) {
    const { x, y } = project(stop.lat, stop.lng)
    const [dx, dy] = NUDGE[stop.id] ?? [0, 0]
    return { x: x + dx, y: y + dy }
  }

  return (
    <figure className="tour-map">
      <svg
        viewBox={walkOnly ? '350 65 440 320' : `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="group"
        aria-label="Sketch map of the tour stops"
      >
        <path d={riverPath} className="tour-map__river" />
        <text x="490" y="325" className="tour-map__label" textAnchor="end">
          Mississippi
        </text>
        <text x="600" y="100" className="tour-map__label" textAnchor="middle">
          Downtown
        </text>
        <text x="110" y="192" className="tour-map__label" textAnchor="middle">
          Lexington Pkwy
        </text>
        {showWalk ? (
          <polyline
            points={walk.map((p) => `${p.x},${p.y}`).join(' ')}
            className="tour-map__route"
          />
        ) : null}
        {stops.map((stop) => {
          const { x, y } = pin(stop)
          const n = tourStops.indexOf(stop) + 1
          return (
            <a
              key={stop.id}
              href={`#stop-${stop.id}`}
              className={`tour-pin tour-pin--${stop.status}${selectedId === stop.id ? ' is-selected' : ''}`}
              aria-label={`Stop ${n}: ${stop.name}. ${STATUS_LABEL[stop.status]}`}
              onClick={() => onSelect(stop.id)}
            >
              <title>{stop.name}</title>
              <circle cx={x} cy={y} r="22" className="tour-pin__hit" />
              <circle cx={x} cy={y} r="14" className="tour-pin__dot" />
              <text x={x} y={y + 5.5} textAnchor="middle">
                {n}
              </text>
            </a>
          )
        })}
      </svg>
      <figcaption>
        <span className="tour-key tour-key--standing">Still standing</span>
        <span className="tour-key tour-key--gone">Building gone</span>
        <span className="tour-key tour-key--street">Street corner</span>
        <p>{mapNote}</p>
      </figcaption>
    </figure>
  )
}
