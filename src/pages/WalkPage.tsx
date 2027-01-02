import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { TourMap } from '../components/TourMap'
import { CITATIONS } from '../content/citationsRegistry'
import { STATUS_LABEL, directionsUrl, tourStops, type StopLeg, type TourStop } from '../content/places'
import {
  USABLE_ACCURACY,
  closerStop,
  directionTo,
  distanceLabel,
  hasArrived,
  metresBetween,
  narration,
  nextStop,
  type Position,
} from '../utils/walk'

const KEY = 'st-paul-walk'
type Progress = { leg: StopLeg; stopId: string; visited: string[]; started: boolean; other?: Progress }

const stopsIn = (leg: StopLeg) => tourStops.filter((s) => s.leg === leg)
const fresh = (leg: StopLeg): Progress => ({ leg, stopId: stopsIn(leg)[0].id, visited: [], started: false })

/** A saved walk, if its stops still exist. */
function checked(saved: Progress | undefined): Progress | undefined {
  if (!saved || !Array.isArray(saved.visited)) return undefined
  const stops = stopsIn(saved.leg)
  if (!stops.some((s) => s.id === saved.stopId)) return undefined
  const visited = saved.visited.filter((id) => stops.some((s) => s.id === id))
  return { leg: saved.leg, stopId: saved.stopId, visited, started: false }
}

function readProgress(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '') as Progress
    const walk = checked(saved)
    if (walk) return { ...walk, other: checked(saved.other) }
  } catch {
    // Nothing saved yet, or storage is off.
  }
  return fresh('walk')
}

type Fix =
  | { state: 'off' | 'waiting' | 'blocked' | 'lost' | 'unsupported' }
  | { state: 'on'; here: Position }

/** Follows the visitor only while `on`. The position never leaves this page. */
function usePosition(on: boolean): Fix {
  const supported = 'geolocation' in navigator
  const [fix, setFix] = useState<Fix>({ state: 'waiting' })
  useEffect(() => {
    if (!on || !supported) return
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) =>
        setFix({ state: 'on', here: { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy } }),
      (error) => setFix({ state: error.code === error.PERMISSION_DENIED ? 'blocked' : 'lost' }),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 },
    )
    return () => {
      navigator.geolocation.clearWatch(watch)
      setFix({ state: 'waiting' })
    }
  }, [on, supported])
  if (!on) return { state: 'off' }
  return supported ? fix : { state: 'unsupported' }
}

/** Keeps the screen lit during the walk, where the browser allows it. */
function useAwake(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined
    let over = false
    const ask = async () => {
      if (document.hidden) return
      try {
        const granted = await navigator.wakeLock.request('screen')
        if (over) void granted.release()
        else lock = granted
      } catch {
        // Low battery or not allowed. The walk works without it.
      }
    }
    void ask()
    document.addEventListener('visibilitychange', ask)
    return () => {
      over = true
      document.removeEventListener('visibilitychange', ask)
      void lock?.release()
    }
  }, [on])
}

function useNarrator() {
  const supported = 'speechSynthesis' in window
  const [speaking, setSpeaking] = useState(false)
  const turn = useRef(0)
  const stop = useCallback(() => {
    turn.current += 1
    if (supported) window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [supported])
  const speak = useCallback(
    (lines: string[]) => {
      if (!supported) return
      stop()
      const mine = turn.current
      setSpeaking(true)
      lines.forEach((line, i) => {
        const words = new SpeechSynthesisUtterance(line)
        words.lang = 'en-US'
        words.rate = 0.95
        const done = () => mine === turn.current && setSpeaking(false)
        if (i === lines.length - 1) words.onend = done
        words.onerror = done
        window.speechSynthesis.speak(words)
      })
    },
    [supported, stop],
  )
  useEffect(() => stop, [stop])
  return { supported, speaking, speak, stop }
}

/** True once the page is stored on this device. */
function useOfflineReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let current = true
    navigator.serviceWorker?.ready.then(() => current && setReady(true)).catch(() => undefined)
    return () => {
      current = false
    }
  }, [])
  return ready
}

export function WalkPage() {
  const [progress, setProgress] = useState(readProgress)
  const [follow, setFollow] = useState(false)
  const [aloud, setAloud] = useState(true)
  const walking = progress.started && progress.visited.length < stopsIn(progress.leg).length
  const fix = usePosition(walking && follow)
  const narrator = useNarrator()
  const offline = useOfflineReady()
  const card = useRef<HTMLElement>(null)
  useAwake(walking)

  const { leg, visited, started } = progress
  const stops = stopsIn(leg)
  const stop = stops.find((s) => s.id === progress.stopId)!
  const here = fix.state === 'on' ? fix.here : null
  const arrived = here !== null && hasArrived(here, stop)
  const next = nextStop(stops, stop.id, [...visited, stop.id])
  const finished = visited.length === stops.length
  const nearer = here && !finished ? closerStop(here, stop, stops, visited) : null

  const update = (next: Progress) => {
    setProgress(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // The walk still works; it is only forgotten when the page closes.
    }
  }

  /** Changes to the other part of the tour and keeps the place in this one. */
  const switchLeg = (id: StopLeg) => {
    const { other, ...current } = progress
    update({ ...(other?.leg === id ? other : fresh(id)), other: { ...current, started: false } })
  }

  const goTo = (target: TourStop) => {
    narrator.stop()
    update({ ...progress, stopId: target.id })
    card.current?.focus()
  }

  // Read each stop out once, on the first fix that puts the visitor there.
  const announced = useRef<string | null>(null)
  const { speak } = narrator
  useEffect(() => {
    if (!arrived || finished || announced.current === stop.id) return
    announced.current = stop.id
    navigator.vibrate?.(200)
    if (aloud) speak(['You have arrived.', ...narration(stop)])
  }, [arrived, finished, stop, aloud, speak])

  const start = (withLocation: boolean) => {
    announced.current = null
    setFollow(withLocation)
    update({ ...progress, started: true })
    // Phones only allow speech later on if something was spoken during a tap.
    if (withLocation && aloud) speak(['Off we go.'])
  }

  // The finish card replaces the stop card, so focus it once it is on the page.
  const focusCard = useRef(false)
  useEffect(() => {
    if (!focusCard.current) return
    focusCard.current = false
    card.current?.focus()
  }, [finished])

  const leave = () => {
    narrator.stop()
    const done = visited.includes(stop.id) ? visited : [...visited, stop.id]
    update({ ...progress, visited: done, stopId: next?.id ?? stop.id })
    if (next) card.current?.focus()
    else focusCard.current = true
  }

  return (
    <>
      <PageMeta
        path="/walk"
        title="Walk the tour with your phone"
        description="A St. Paul gangster-era walking tour that follows your location, reads each stop aloud, and works without a signal."
      />
      <h1 className="page-title">Walk the tour</h1>

      {!started ? (
        <section className="walk-start">
          <p>
            Keep this page open as you walk. It tells you how far the next stop is and reads the story aloud when you
            get there. Or move from stop to stop yourself.
          </p>
          <div className="tour-controls">
            <div role="group" aria-label="Choose part of the tour" className="tour-filters">
              {(['walk', 'drive'] as const).map((id) => (
                <button key={id} type="button" aria-pressed={leg === id} onClick={() => leg !== id && switchLeg(id)}>
                  {id === 'walk' ? 'Downtown walk, five stops' : 'Farther out, three stops by car or transit'}
                </button>
              ))}
            </div>
          </div>
          <label className="walk-check">
            <input type="checkbox" checked={aloud} onChange={(e) => setAloud(e.target.checked)} /> Read each stop aloud
            when I arrive
          </label>
          <div className="walk-buttons">
            <button type="button" className="walk-main" onClick={() => start(true)}>
              {visited.length ? 'Carry on, using my location' : 'Start, using my location'}
            </button>
            <button type="button" onClick={() => start(false)}>
              {visited.length ? 'Carry on without location' : 'Start without location'}
            </button>
          </div>
          <p className="walk-note">
            Your location stays on this phone. Watch for traffic, and stay on public sidewalks. Driving? Let a passenger
            hold the phone.
          </p>
        </section>
      ) : (
        <>
          <p className="walk-status" role="status">
            {fix.state === 'on' && !finished
              ? arrived
                ? `You are here: ${stop.name}.`
                : here!.accuracy > USABLE_ACCURACY
                  ? 'Your phone is only giving a rough location. Distances will appear when it improves.'
                  : `${stop.name} is about ${distanceLabel(metresBetween(here!, stop))} ${directionTo(here!, stop)} of you.`
              : null}
            {fix.state === 'waiting' ? 'Finding where you are…' : null}
            {fix.state === 'blocked'
              ? 'Location is blocked for this site, so move between stops with the buttons. You can allow it in your browser settings.'
              : null}
            {fix.state === 'lost' ? 'Your phone cannot find its location right now. The buttons still work.' : null}
            {fix.state === 'unsupported' ? 'This browser cannot give a location. Use the buttons.' : null}
          </p>
          {nearer ? (
            <p className="walk-nearer">
              You are much closer to {nearer.name}.{' '}
              <button type="button" onClick={() => goTo(nearer)}>
                Go there first
              </button>
            </p>
          ) : null}

          {finished ? (
            <section className="walk-card" ref={card} tabIndex={-1}>
              <h2>That is the whole {leg === 'walk' ? 'walk' : 'route'}</h2>
              <p>
                You have seen all {stops.length} stops. Read more in the <Link to="/timeline">timeline</Link>, or check
                the <Link to="/sources">sources</Link>.
              </p>
              <div className="walk-buttons">
                <button type="button" className="walk-main" onClick={() => switchLeg(leg === 'walk' ? 'drive' : 'walk')}>
                  {leg === 'walk' ? 'See the three farther-out stops' : 'Do the downtown walk'}
                </button>
                <button type="button" onClick={() => update({ ...fresh(leg), other: progress.other })}>
                  Start again
                </button>
              </div>
            </section>
          ) : (
            <section className="walk-card" id="walk-stop" ref={card} tabIndex={-1} aria-labelledby="walk-name">
              <p className="walk-count">
                Stop {stops.indexOf(stop) + 1} of {stops.length}
                {visited.includes(stop.id) ? ', visited' : ''}
              </p>
              <h2 id="walk-name">{stop.name}</h2>
              <p className="tour-stops__address">
                {stop.address}{' '}
                <a href={directionsUrl(stop)} target="_blank" rel="noopener noreferrer">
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
              <div className="walk-buttons">
                <button type="button" className="walk-main" onClick={leave}>
                  {next ? `Done here. Next: ${next.name}` : 'Done. Finish the tour'}
                </button>
                {narrator.supported ? (
                  <button type="button" onClick={() => (narrator.speaking ? narrator.stop() : speak(narration(stop)))}>
                    {narrator.speaking ? 'Stop reading' : 'Read aloud'}
                  </button>
                ) : null}
              </div>
            </section>
          )}

          <TourMap
            stops={stops}
            selectedId={finished ? null : stop.id}
            visitedIds={visited}
            here={here}
            hrefFor={() => '#walk-stop'}
            onSelect={(id) => goTo(stops.find((s) => s.id === id)!)}
          />
          <div className="walk-buttons">
            <label className="walk-check">
              <input type="checkbox" checked={aloud} onChange={(e) => setAloud(e.target.checked)} /> Read aloud on
              arrival
            </label>
            <button
              type="button"
              onClick={() => {
                narrator.stop()
                setFollow(false)
                update({ ...progress, started: false })
              }}
            >
              Pause the walk
            </button>
          </div>
        </>
      )}
      <p className="walk-note">
        {offline ? 'Saved on this device. The tour works without a signal. ' : ''}
        <Link to="/places">See all eight stops on one page</Link>, with a print version.
      </p>
    </>
  )
}
