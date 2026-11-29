import { useState, useEffect } from 'react'
import { getStationArrivals } from './mbta-api.js'
import './StationPopup.css'

// We map each route id to a badge name and color
const BADGES = {
  Red: { name: 'Red Line', color: '#da291c' },
  Mattapan: { name: 'Mattapan Line', color: '#da291c' },
  Orange: { name: 'Orange Line', color: '#ed8b00' },
  Blue: { name: 'Blue Line', color: '#003da5' },
  'Green-B': { name: 'Green Line B', color: '#00843d' },
  'Green-C': { name: 'Green Line C', color: '#00843d' },
  'Green-D': { name: 'Green Line D', color: '#00843d' },
  'Green-E': { name: 'Green Line E', color: '#00843d' },
}

function StationPopup({ station }) {
  const [groups, setGroups] = useState(null)
  const [error, setError] = useState(null)

  // We fetch the arrivals when the popup opens, only for this station's subway lines
  useEffect(() => {
    getStationArrivals(station.id, station.routes)
      .then(setGroups)
      .catch((err) => {
        console.error(err)
        setError(err.message)
      })
  }, [station.id, station.routes])

  return (
    <div className="station-box">
      <div className="station-header">
        <div className="station-name">{station.name}</div>
        <div className="badges">
          {station.routes.map((r) => (
            <div
              key={r}
              className="route-badge"
              style={{ backgroundColor: BADGES[r]?.color }}
            >
              {BADGES[r]?.name || r}
            </div>
          ))}
        </div>
      </div>

      {error && <p>Couldn't load arrivals: {error}</p>}
      {!error && !groups && <p>Loading...</p>}
      {groups && groups.length === 0 && <p>No upcoming trains right now.</p>}

      {groups &&
        groups.map((g) => (
          <div key={g.headsign} className="destination">
            <div className="destination-title">
              Destination to <strong>{g.headsign}</strong>
            </div>
            {g.arrivals.map((a, i) => (
              <div key={i} className="arrival">
                <span className="train-name">{a.train}</span>
                <span className="arrival-time">{a.time}</span>
              </div>
            ))}
          </div>
        ))}
    </div>
  )
}

export default StationPopup