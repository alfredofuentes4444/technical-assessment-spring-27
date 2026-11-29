import { decodePolyline } from './polyline.js'

// We keep all MBTA API calls in this file
const BASE_URL = 'https://api-v3.mbta.com'

const OPTIONS = {
  headers: { 'x-api-key': import.meta.env.VITE_MBTA_KEY },
}

// We fetch the live vehicles and return the list
export async function getVehicles() {
  const res = await fetch(`${BASE_URL}/vehicles?filter[route_type]=0,1,2`, OPTIONS)

  if (!res.ok) {
    throw new Error(`MBTA request failed: ${res.status}`)
  }

  const json = await res.json()
  return json.data
}

// We turn an ISO time into something like 11:09 PM
function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

// We fetch every route, then the line shapes for each one
export async function getRouteLines() {
  const routesRes = await fetch(`${BASE_URL}/routes?filter[type]=0,1,2`, OPTIONS)
  if (!routesRes.ok) {
    throw new Error(`MBTA routes request failed: ${routesRes.status}`)
  }
  const routes = (await routesRes.json()).data

  // The shapes endpoint needs a route filter, so we ask once per route
  const perRoute = await Promise.all(
    routes.map(async (route) => {
      const res = await fetch(`${BASE_URL}/shapes?filter[route]=${route.id}`, OPTIONS)
      if (!res.ok) return []
      const json = await res.json()

      return json.data.map((shape) => ({
        key: `${route.id}-${shape.id}`,
        routeId: route.id,
        color: `#${route.attributes.color}`,
        positions: decodePolyline(shape.attributes.polyline),
      }))
    })
  )

  return perRoute.flat()
}

// We fetch the stops and times for one trip
export async function getTripStops(tripId) {
  const [schedRes, predRes] = await Promise.all([
    fetch(`${BASE_URL}/schedules?filter[trip]=${tripId}&include=stop,trip&sort=stop_sequence`, OPTIONS),
    fetch(`${BASE_URL}/predictions?filter[trip]=${tripId}&include=stop,trip&sort=stop_sequence`, OPTIONS),
  ])

  if (!schedRes.ok || !predRes.ok) {
    throw new Error(`MBTA trip request failed: ${schedRes.status}/${predRes.status}`)
  }

  const sched = await schedRes.json()
  const pred = await predRes.json()
  const included = [...(sched.included || []), ...(pred.included || [])]

  // We map stop ids to stop names
  const names = {}
  for (const item of included) {
    if (item.type === 'stop') names[item.id] = item.attributes.name
  }

  // We map stop ids to live predicted times
  const times = {}
  for (const p of pred.data) {
    const stopId = p.relationships.stop.data?.id
    if (stopId) times[stopId] = p.attributes.arrival_time || p.attributes.departure_time
  }

  const trip = included.find((i) => i.type === 'trip')

  const stops = sched.data.map((s) => {
    const id = s.relationships.stop.data?.id
    const iso = times[id] || s.attributes.arrival_time || s.attributes.departure_time
    return {
      sequence: s.attributes.stop_sequence,
      name: names[id] || id,
      time: formatTime(iso),
    }
  })

  return { headsign: trip?.attributes.headsign, stops }
}

const SUBWAY_ROUTES = ['Red', 'Orange', 'Blue', 'Mattapan', 'Green-B', 'Green-C', 'Green-D', 'Green-E']

// We fetch the stations for each subway line and merge the shared ones
export async function getStations() {
  const perRoute = await Promise.all(
    SUBWAY_ROUTES.map(async (routeId) => {
      const res = await fetch(
        `${BASE_URL}/stops?filter[route]=${routeId}&filter[location_type]=1`,
        OPTIONS
      )
      if (!res.ok) return []
      const json = await res.json()
      return json.data.map((s) => ({
        id: s.id,
        name: s.attributes.name,
        latitude: s.attributes.latitude,
        longitude: s.attributes.longitude,
        routeId,
      }))
    })
  )

  // A station like Park Street shows up on several lines, so we collect them
  const byId = {}
  for (const stop of perRoute.flat()) {
    if (!byId[stop.id]) {
      byId[stop.id] = { ...stop, routes: [] }
    }
    byId[stop.id].routes.push(stop.routeId)
  }
  return Object.values(byId)
}

// We fetch the next trains at one station, grouped by destination
export async function getStationArrivals(stopId, routes = []) {
  // We only ask for the subway lines that serve this station, so no buses
  const routeFilter = routes.length ? `&filter[route]=${routes.join(',')}` : ''

  const res = await fetch(
    `${BASE_URL}/predictions?filter[stop]=${stopId}${routeFilter}&include=trip,vehicle`,
    OPTIONS
  )
  if (!res.ok) {
    throw new Error(`MBTA predictions request failed: ${res.status}`)
  }
  const json = await res.json()

  // We map trip ids to destinations and vehicle ids to train numbers
  const headsigns = {}
  const labels = {}
  for (const item of json.included || []) {
    if (item.type === 'trip') headsigns[item.id] = item.attributes.headsign
    if (item.type === 'vehicle') labels[item.id] = item.attributes.label
  }

  // We keep upcoming predictions only, soonest first
  const upcoming = json.data
    .map((p) => ({
      iso: p.attributes.arrival_time || p.attributes.departure_time,
      tripId: p.relationships.trip.data?.id,
      vehicleId: p.relationships.vehicle.data?.id,
    }))
    .filter((p) => p.iso && new Date(p.iso) > new Date())
    .sort((a, b) => new Date(a.iso) - new Date(b.iso))

  // We group by destination and keep the next 3 for each
  const groups = {}
  for (const p of upcoming) {
    const headsign = headsigns[p.tripId] || 'Unknown'
    if (!groups[headsign]) groups[headsign] = []
    if (groups[headsign].length < 3) {
      const label = labels[p.vehicleId]
      groups[headsign].push({
        train: label ? `Train ${label}` : 'Train',
        time: formatTime(p.iso),
      })
    }
  }

  return Object.entries(groups).map(([headsign, arrivals]) => ({ headsign, arrivals }))
}