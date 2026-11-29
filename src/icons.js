import { divIcon } from 'leaflet'
import redTrain from './assets/alfredo-mbta-icons/red-line-train-icon.png'
import orangeTrain from './assets/alfredo-mbta-icons/orange-line-train-icon.png'
import blueTrain from './assets/alfredo-mbta-icons/blue-line-train-icon.png'
import greenTrain from './assets/alfredo-mbta-icons/green-line-train-icon.png'
import purpleTrain from './assets/alfredo-mbta-icons/purple-line-train-icon.png'

import redStation from './assets/alfredo-mbta-icons/red-line-station-icon.png'
import orangeStation from './assets/alfredo-mbta-icons/orange-line-station-icon.png'
import blueStation from './assets/alfredo-mbta-icons/blue-line-station-icon.png'
import greenStation from './assets/alfredo-mbta-icons/green-line-station-icon.png'

// We size by height only, so the image keeps its natural shape
const TRAIN_HEIGHT = 26
const STATION_HEIGHT = 20

// We build an icon from an image, centered on its GPS point
function makeIcon(url, height) {
  return divIcon({
    className: '',
    html: `<img src="${url}" style="position:absolute;left:0;top:0;height:${height}px;width:auto;transform:translate(-50%,-50%);pointer-events:auto;" />`,
    iconSize: [0, 0],
    popupAnchor: [0, -height / 2],
  })
}

// We create each icon once and reuse it
const ICONS = {
  Red: makeIcon(redTrain, TRAIN_HEIGHT),
  Mattapan: makeIcon(redTrain, TRAIN_HEIGHT),
  Orange: makeIcon(orangeTrain, TRAIN_HEIGHT),
  Blue: makeIcon(blueTrain, TRAIN_HEIGHT),
  Green: makeIcon(greenTrain, TRAIN_HEIGHT),
  Purple: makeIcon(purpleTrain, TRAIN_HEIGHT),
}

// We pick the icon from the route id (Green-B, Green-C, etc. all use Green)
export function getTrainIcon(routeId = '') {
  if (routeId.startsWith('Green')) return ICONS.Green
  // We use purple for every Commuter Rail line (ids look like CR-Fitchburg)
  if (routeId.startsWith('CR-')) return ICONS.Purple
  return ICONS[routeId] || ICONS.Red
}

const STATION_ICONS = {
  Red: makeIcon(redStation, STATION_HEIGHT),
  Orange: makeIcon(orangeStation, STATION_HEIGHT),
  Blue: makeIcon(blueStation, STATION_HEIGHT),
  Green: makeIcon(greenStation, STATION_HEIGHT),
}

// We pick the icon from the first line that serves the station
export function getStationIcon(routes = []) {
  const first = routes[0] || ''
  if (first.startsWith('Green')) return STATION_ICONS.Green
  if (first === 'Mattapan') return STATION_ICONS.Red
  return STATION_ICONS[first] || STATION_ICONS.Red
}