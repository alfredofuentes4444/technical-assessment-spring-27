import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import { getVehicles, getRouteLines, getStations } from './mbta-api.js'
import { getTrainIcon, getStationIcon } from './icons.js'
import VehiclePopup from './VehiclePopup.jsx'
import StationPopup from './StationPopup.jsx'

function TransitMap() {
  // We store the vehicles, route lines, and stations here
  const [vehicles, setVehicles] = useState([])
  const [routeLines, setRouteLines] = useState([])
  const [stations, setStations] = useState([])

  // We let the user turn auto-refresh on or off
  const [autoRefresh, setAutoRefresh] = useState(true)

  // We load the vehicles now, then again every 10 seconds
  useEffect(() => {
    if (!autoRefresh) return

    function load() {
      getVehicles()
        .then((data) => setVehicles(data))
        .catch((err) => console.error(err))
    }

    load()
    const timer = setInterval(load, 10000)

    // We stop the timer when the toggle turns off or the map goes away
    return () => clearInterval(timer)
  }, [autoRefresh])

  // We load the route lines once
  useEffect(() => {
    getRouteLines()
      .then((data) => setRouteLines(data))
      .catch((err) => console.error(err))
  }, [])

  // And the stations
  useEffect(() => {
    getStations()
      .then((data) => setStations(data))
      .catch((err) => console.error(err))
  }, [])

  return (
    // We stretch this wrapper over the whole map area
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* We float the toggle over the map, above Leaflet's layers */}
      <button
        onClick={() => setAutoRefresh(!autoRefresh)}
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 1000,
          padding: '8px 12px',
          cursor: 'pointer',
        }}
      >
        Auto-refresh: {autoRefresh ? 'On' : 'Off'}
      </button>

      <MapContainer
        center={[42.3601, -71.0589]}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png?key=cb1_5e2u_1_5cbb1812a566e67e80b47cb7"
        />

        {/* We draw the route lines first so everything sits on top */}
        {routeLines.map((line) => (
          <Polyline
            key={line.key}
            positions={line.positions}
            pathOptions={{
              color: line.color,
              weight: line.routeId.startsWith('CR-') ? 2 : 4,
              opacity: 0.8,
            }}
          />
        ))}

        {/* We draw one marker per station */}
        {stations
          .filter((s) => s.latitude && s.longitude)
          .map((s) => (
            <Marker
              key={s.id}
              position={[s.latitude, s.longitude]}
              icon={getStationIcon(s.routes)}
            >
              <Popup className="station-popup" minWidth={360} maxWidth={400} maxHeight={350}>
                <StationPopup station={s} />
              </Popup>
            </Marker>
          ))}

        {/* We draw one marker per vehicle, with a higher zIndexOffset so trains sit above stations */}
        {vehicles
          .filter((v) => v.attributes.latitude && v.attributes.longitude)
          .map((v) => {
            const routeId = v.relationships.route.data?.id
            return (
              <Marker
                key={v.id}
                position={[v.attributes.latitude, v.attributes.longitude]}
                icon={getTrainIcon(routeId)}
                zIndexOffset={1000}
              >
                <Popup className="train-popup" minWidth={380} maxWidth={450}>
                  <VehiclePopup vehicle={v} routeId={routeId} />
                </Popup>
              </Marker>
            )
          })}
      </MapContainer>
    </div>
  )
}

export default TransitMap