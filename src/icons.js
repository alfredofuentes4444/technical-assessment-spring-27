import { Icon } from 'leaflet'
import redTrain from './assets/alfredo-mbta-icons/red-line-train-icon.png'
import orangeTrain from './assets/alfredo-mbta-icons/orange-line-train-icon.png'
import blueTrain from './assets/alfredo-mbta-icons/blue-line-train-icon.png'
import greenTrain from './assets/alfredo-mbta-icons/green-line-train-icon.png'
import purpleTrain from './assets/alfredo-mbta-icons/purple-line-train-icon.png'

// We add these for the stations
import redStation from './assets/alfredo-mbta-icons/red-line-station-icon.png'
import orangeStation from './assets/alfredo-mbta-icons/orange-line-station-icon.png'
import blueStation from './assets/alfredo-mbta-icons/blue-line-station-icon.png'
import greenStation from './assets/alfredo-mbta-icons/green-line-station-icon.png'

// We build one Leaflet icon from an image
function makeIcon(url) {
  return new Icon({
    iconUrl: url,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  })
}

// We create each icon once and reuse it
const ICONS = {
  Red: makeIcon(redTrain),
  Mattapan: makeIcon(redTrain),
  Orange: makeIcon(orangeTrain),
  Blue: makeIcon(blueTrain),
  Green: makeIcon(greenTrain),
  Purple: makeIcon(purpleTrain),
}

// We pick the icon from the route id (Green-B, Green-C, etc. all use Green)
export function getTrainIcon(routeId = '') {
  if (routeId.startsWith('Green')) return ICONS.Green
  // We use purple for every Commuter Rail line (ids look like CR-Fitchburg)
  if (routeId.startsWith('CR-')) return ICONS.Purple
  return ICONS[routeId] || ICONS.Red
}

// We build the station icons once (smaller than the trains)
function makeStationIcon(url) {
  return new Icon({
    iconUrl: url,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -10],
  })
}

const STATION_ICONS = {
  Red: makeStationIcon(redStation),
  Orange: makeStationIcon(orangeStation),
  Blue: makeStationIcon(blueStation),
  Green: makeStationIcon(greenStation),
}

// We pick the icon from the first line that serves the station
export function getStationIcon(routes = []) {
  const first = routes[0] || ''
  if (first.startsWith('Green')) return STATION_ICONS.Green
  if (first === 'Mattapan') return STATION_ICONS.Red
  return STATION_ICONS[first] || STATION_ICONS.Red
}