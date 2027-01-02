import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { TourMap } from '../components/TourMap'
import { CITATIONS } from '../content/citationsRegistry'
import {
  STATUS_LABEL,
  directionsUrl,
  legRouteUrl,
  tourIntro,
  tourStops,
  type StopLeg,
} from '../content/places'

const FILTERS: { id: StopLeg | 'all'; label: string }[] = [
  { id: 'all', label: 'All eight stops' },
  { id: 'walk', label: 'Downtown walk' },
  { id: 'drive', label: 'Farther out' },
]

export function PlacesPage() {
  const [leg, setLeg] = useState<StopLeg | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const stops = tourStops.filter((s) => leg === 'all' || s.leg === leg)

  return (
    <>
      <PageMeta
        path="/places"
        title="Places: a self-guided gangster-era tour"
        description="Eight cited St. Paul gangster-era places with a sketch map, addresses, directions, and what is still standing."
      />
      <h1 className="page-title">Places: a self-guided tour</h1>
      <p className="tour-intro">{tourIntro}</p>

      <p>
        <Link to="/walk" className="walk-link">
          Walk it with your phone
        </Link>{' '}
        It follows your location, reads each stop aloud, and works without a signal.
      </p>

      <div className="tour-controls">
        <div role="group" aria-label="Choose part of the tour" className="tour-filters">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={leg === f.id}
              onClick={() => {
                setLeg(f.id)
                setSelectedId(null)
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => window.print()}>
          Print the tour
        </button>
      </div>

      <TourMap stops={stops} selectedId={selectedId} onSelect={setSelectedId} />

      <p className="tour-routes">
        Open the route in Google Maps:{' '}
        <a href={legRouteUrl('walk')} target="_blank" rel="noopener noreferrer">
          downtown walk
        </a>{' '}
        or{' '}
        <a href={legRouteUrl('drive')} target="_blank" rel="noopener noreferrer">
          farther-out stops
        </a>
        .
      </p>

      <ol className="tour-stops">
        {stops.map((stop) => (
          <li
            key={stop.id}
            id={`stop-${stop.id}`}
            className={selectedId === stop.id ? 'is-selected' : undefined}
          >
            <h2>
              <span className="tour-stops__number">{tourStops.indexOf(stop) + 1}</span> {stop.name}
            </h2>
            <p className="tour-stops__address">
              {stop.address}{' '}
              <a
                href={directionsUrl(stop)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Directions to ${stop.name}`}
              >
                Directions
              </a>
            </p>
            <p>{stop.story}</p>
            {stop.caution ? (
              <p className="tour-stops__caution">
                <strong>Treat with care:</strong> {stop.caution}
              </p>
            ) : null}
            <p>
              <strong>{STATUS_LABEL[stop.status]}.</strong> {stop.today}
            </p>
            <p className="cited-sources">
              Sources:{' '}
              {stop.citationIds.map((id, i) => (
                <span key={id}>
                  {i > 0 ? '; ' : null}
                  <Link to={`/sources#cite-${id}`}>{CITATIONS[id].short}</Link>
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>
    </>
  )
}
