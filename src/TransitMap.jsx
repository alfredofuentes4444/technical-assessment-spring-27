import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import { getVehicles, getRouteLines } from './mbta-api.js'
import { getTrainIcon } from './icons.js'
import VehiclePopup from './VehiclePopup.jsx'

function TransitMap() {
  // We store the vehicles and the route lines here
  const [vehicles, setVehicles] = useState([])
  const [routeLines, setRouteLines] = useState([])

  // We load the vehicles once when the map appears
  useEffect(() => {
    getVehicles()
      .then((data) => setVehicles(data))
      .catch((err) => console.error(err))
  }, [])

  // We load the route lines once too
  useEffect(() => {
    getRouteLines()
      .then((data) => setRouteLines(data))
      .catch((err) => console.error(err))
  }, [])

  return (
    <MapContainer
      center={[42.3601, -71.0589]}
      zoom={11}
      style={{ height: '500px', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png?key=cb1_5e2u_1_5cbb1812a566e67e80b47cb7"
      />

      {/* We draw the route lines first so the trains sit on top */}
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

      {/* We draw one marker per vehicle that has a GPS position */}
      {vehicles
        .filter((v) => v.attributes.latitude && v.attributes.longitude)
        .map((v) => {
          const routeId = v.relationships.route.data?.id
          return (
            <Marker
              key={v.id}
              position={[v.attributes.latitude, v.attributes.longitude]}
              icon={getTrainIcon(routeId)}
            >
              <Popup className="train-popup" minWidth={380} maxWidth={450}>
                <VehiclePopup vehicle={v} routeId={routeId} />
              </Popup>
            </Marker>
          )
        })}
    </MapContainer>
  )
}

export default TransitMap