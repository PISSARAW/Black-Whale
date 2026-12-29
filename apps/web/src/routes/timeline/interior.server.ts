import { timelineFrame } from './frames.server'

// The parent panorama of a suite is shot in its access hall. Prefer the
// interior for illustration only, leaving the map's location untouched.
const interiors = new Map([
  ['tier-1-king-living-quarters', 'living'],
  ['tier-3-residential-room-3101', 'living'],
  ['tier-3-heilly-family-office', 'office'],
  ['tier-4-xi-yu-family-office', 'meeting-room'],
  ['tier-5-cha-r-family-office', 'main-office'],
  ['tier-2-heilly-secret-hideout', 'communal'],
  ['tier-3-central-police-station', 'atrium'],
  ['tier-3-central-courthouse', 'courtroom'],
  ['tier-4-royal-army-conference-room', 'floor'],
  ['tier-1-vvip-prison-beyond', 'cell'],
])

// The chapter catalogue stores the subroom in its English location label.
// Match the final component only, never incidental mentions in story text.
const rooms: [RegExp, string][] = [
  [/\bbathroom$/i, 'bathroom'],
  [/\bbedroom$/i, 'bedroom'],
  [/\bdining room$/i, 'dining'],
  [/\bkitchen$/i, 'kitchen'],
  [/\bentrance$/i, 'entrance'],
  [/\bvestibule$/i, 'vestibule'],
  [/\bprocessing room$/i, 'processing'],
  [/\bmonitor room$/i, 'monitor-room'],
]

function interiorSpace(id?: string, label = '') {
  if (!id) return
  const suite = /^tier-1-royal-residential-sector-room-10(?:0[1-9]|1[0-4])$/.test(id)
  const primary = suite ? 'living' : interiors.get(id)
  if (!primary) return id
  if (/\boutside room\b/i.test(label)) return
  const subroom = rooms.find(([pattern]) => pattern.test(label.trim()))?.[1]
  return id + '-' + (subroom ?? primary)
}

export function interiorView(id?: string, label = '', eventId = '') {
  const space = interiorSpace(id, label)
  const room = space ? timelineFrame(space, eventId) : undefined
  return { space: room ? space : undefined, room }
}

export function interiorPhoto(id?: string, label = '', eventId = '') {
  return interiorView(id, label, eventId).room
}
