import type { CitationId } from './citationsRegistry'

export type StopStatus = 'standing' | 'gone' | 'street'
export type StopLeg = 'walk' | 'drive'

export type TourStop = {
  id: string
  name: string
  address: string
  leg: StopLeg
  status: StopStatus
  /** One line on what a visitor can see now */
  today: string
  story: string
  /** Where popular stories run ahead of the evidence */
  caution?: string
  lat: number
  lng: number
  citationIds: CitationId[]
}

export const STATUS_LABEL: Record<StopStatus, string> = {
  standing: 'Still standing',
  gone: 'Building gone',
  street: 'Street corner',
}

/** In visiting order: five downtown stops on foot, then three by car or transit. */
export const tourStops: TourStop[] = [
  {
    id: 'landmark-center',
    name: 'Landmark Center',
    address: '75 W 5th St, St. Paul, MN',
    leg: 'walk',
    status: 'standing',
    today: 'Open to the public as a cultural center facing Rice Park.',
    story:
      'This was the federal courthouse and post office. Evelyn “Billie” Frechette, Alvin Karpis, Arthur “Doc” Barker, and other members of the Barker–Karpis gang faced federal charges here.',
    lat: 44.94556,
    lng: -93.09722,
    citationIds: [
      'landmark-center-history',
      'mnopedia-gangster-era',
      'visit-saint-paul-gangsters',
    ],
  },
  {
    id: 'saint-paul-hotel',
    name: 'The Saint Paul Hotel',
    address: '350 Market St, St. Paul, MN',
    leg: 'walk',
    status: 'standing',
    today: 'A working hotel across Rice Park from Landmark Center.',
    story:
      'From January 1930, bootlegger Leon Gleckman ran his business from a suite here. MNopedia notes that he was called the “Bootlegging Boss” and the “Al Capone of St. Paul.”',
    lat: 44.94474,
    lng: -93.09652,
    citationIds: ['mnopedia-gangster-era', 'clio-saint-paul-hotel'],
  },
  {
    id: 'green-lantern',
    name: 'Green Lantern Saloon (site)',
    address: '545 Wabasha St N, St. Paul, MN',
    leg: 'walk',
    status: 'gone',
    today: 'Demolished after it closed in 1934. Apartments stand on the site.',
    story:
      '“Dapper Dan” Hogan ran the saloon and acted as a go-between for criminals and police. He was killed by a car bomb at his home, not here, on December 4, 1928. The murder was never solved.',
    lat: 44.95016,
    lng: -93.09885,
    citationIds: ['clio-green-lantern', 'mnopedia-oconnor-layover', 'mnopedia-gangster-era'],
  },
  {
    id: 'nina-clifford',
    name: 'Nina Clifford’s house (site)',
    address: '147 Washington St, St. Paul, MN',
    leg: 'walk',
    status: 'gone',
    today: 'Demolished in 1937. Nothing of the house remains.',
    story:
      'Nina Clifford bought the lots in 1887 and ran the city’s best-known brothel here until her death in 1929, through most of the years when the layover arrangement held.',
    lat: 44.9428,
    lng: -93.0985,
    citationIds: ['mnopedia-nina-clifford'],
  },
  {
    id: 'wabasha-caves',
    name: 'Wabasha Street Caves',
    address: '215 Wabasha St S, St. Paul, MN',
    leg: 'walk',
    status: 'standing',
    today: 'A private event space that sells tours. Check opening times before crossing the bridge.',
    story:
      'These man-made sandstone caves on the south side of the river were cut for industry. The Castle Royal nightclub opened in them in October 1933, just before Prohibition ended.',
    caution:
      'Stories that Dillinger or Ma Barker drank here, or that murders happened here, are tour lore. We have not found a dated source for them.',
    lat: 44.93574,
    lng: -93.08691,
    citationIds: ['wabasha-caves-venue'],
  },
  {
    id: 'van-meter',
    name: 'Where Homer Van Meter was killed',
    address: 'University Ave W & Marion St, St. Paul, MN',
    leg: 'drive',
    status: 'street',
    today: 'A busy intersection on the Green Line, just west of the Capitol.',
    story:
      'On August 23, 1934, a month after Dillinger died in Chicago, St. Paul police shot and killed his associate Homer Van Meter near this corner.',
    lat: 44.9557,
    lng: -93.1083,
    citationIds: ['visit-saint-paul-gangsters'],
  },
  {
    id: 'lincoln-court',
    name: 'Lincoln Court Apartments',
    address: '93 Lexington Pkwy S, St. Paul, MN',
    leg: 'drive',
    status: 'standing',
    today: 'Private homes. Please look from the public sidewalk only.',
    story:
      'Dillinger and Frechette rented Unit 303 under false names on March 19, 1934. On March 31 an FBI agent and Detective Henry Cummings knocked. Homer Van Meter and Dillinger opened fire, Dillinger was hit in the leg, and all three escaped.',
    lat: 44.9389,
    lng: -93.1466,
    citationIds: ['spphs-lincoln-court', 'mnopedia-gangster-era'],
  },
  {
    id: 'bremer-corner',
    name: 'Where Edward Bremer was kidnapped',
    address: 'Lexington Pkwy S & Goodrich Ave, St. Paul, MN',
    leg: 'drive',
    status: 'street',
    today: 'A residential corner a very short walk from Lincoln Court.',
    story:
      'The Barker–Karpis gang took banker Edward Bremer here on January 17, 1934. His family paid $200,000 and he was released in Rochester, Minnesota, about three weeks later.',
    lat: 44.9379,
    lng: -93.1466,
    citationIds: ['mnopedia-barker-karpis', 'fbi-barker-karpis'],
  },
]

export const tourIntro =
  'Eight places tied to St. Paul’s gangster era, each with the sources behind it. The first five make a downtown walk that ends across the river. The last three are farther out and work best by car or transit.'

export const mapNote =
  'This is a sketch map. Pins and the river are approximate, so use the address or directions link to find each place.'

export function directionsUrl(stop: TourStop): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(stop.address)}`
}

/** One route through every stop in a leg. */
export function legRouteUrl(leg: StopLeg): string {
  const stops = tourStops.filter((s) => s.leg === leg).map((s) => s.address)
  const params = new URLSearchParams({
    api: '1',
    origin: stops[0],
    destination: stops[stops.length - 1],
    waypoints: stops.slice(1, -1).join('|'),
    travelmode: leg === 'walk' ? 'walking' : 'driving',
  })
  return `https://www.google.com/maps/dir/?${params}`
}
