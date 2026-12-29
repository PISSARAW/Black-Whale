export const rooms = [
  { id: 'home', fr: 'Accueil', en: 'Home', angle: 180, color: '#edce88' },
  { id: 'theories', fr: 'Théories', en: 'Theories', angle: -44, color: '#67d9c4' },
  { id: 'cinema', fr: 'Cinéma', en: 'Cinema', angle: 0, color: '#ffc06f' },
  { id: 'creators', fr: 'Créateurs', en: 'Creators', angle: 44, color: '#ff9690' },
  { id: 'games', fr: 'Jeux', en: 'Games', angle: 112, color: '#b9acff' },
  { id: 'forum', fr: 'Discussions', en: 'Discussions', angle: -112, color: '#88ccff' },
] as const
export type Room = (typeof rooms)[number]['id']
export type Place = (typeof rooms)[number]
export function isRoom(id: unknown): id is Room {
  return rooms.some((r) => r.id === id)
}
export function place(room: Room) {
  return rooms.find((r) => r.id === room)!
}
export function spot(room: Room, radius = 7.6) {
  if (room === 'home') return { x: 0, z: 3.3 }
  const theta = (place(room).angle * Math.PI) / 180
  return { x: Math.sin(theta) * radius, z: -Math.cos(theta) * radius }
}
