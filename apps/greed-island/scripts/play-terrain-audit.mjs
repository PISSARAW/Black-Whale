import { grandInteriorStops } from './grand-interior-stops.mjs'

export async function playTerrainAudit() {
  const { Box3, Vector3 } = await import('three')
  const { startExploration } = await import('../src/lib/three/exploration.ts')
  const { places, startExpedition } = await import('../src/lib/island.ts')
  const { createIslandNen } = await import('../src/lib/islandNen.ts')
  const { tourCharacters } = await import('../src/lib/tourCharacters.ts')
  const { atlasDistricts, districtPoint } = await import('../src/lib/atlasDistricts.ts')
  const { localLandmarks } = await import('../src/lib/localLandmarks.ts')
  const { shelterSites } = await import('../src/lib/conicalShelters.ts')
  const { buildings } = await import('../src/lib/settlementLayout.ts')
  const { buildingPassage, worldSites } = await import('../src/lib/worldPassages.ts')
  const { worldPoint } = await import('../src/lib/three/terrainSurface.ts')
  const { sectorEntries } = await import('../src/lib/sectorAtlas.ts')
  const { distance } = await import('../src/lib/terrain.ts')
  const { offset } = await import('../src/lib/placeLayout.ts')
  const { roomAt } = await import('../src/lib/worldBuildings.ts')
  const { goreinuRestaurant, nickes } = await import('../src/lib/narrativeInteriors.ts')
  const { elenaTower } = await import('../src/lib/harborInteriors.ts')
  const { caveRoom, grottoLookout } = await import('../src/lib/relativeTerrain.ts')
  const visitDepth = { 32: 2.85, 34: 1.6, 50: 1.6, 54: 2.45, 57: 4, 64: 3.4, 67: 0.6, 85: 2.7 }
  const expedition = startExpedition()
  const shiso = expedition.position
  const nen = createIslandNen()
  let scene, frame
  let now = 0
  let steps = 0
  let heading = 0
  const canvas = document.querySelector('canvas')
  const game = await startExploration({
    canvas,
    character: tourCharacters[0],
    readExpedition: () => expedition,
    readEffect: () => undefined,
    readNen: () => nen,
    onMove: (position) => {
      expedition.position = position
      steps++
    },
    onDuel: () => {},
    onHatsuInterrupted: () => {},
    onHeading: (yaw) => {
      heading = yaw
    },
    onFootstep: () => {},
    onUnavailable: () => {
      throw Error('Perte du contexte 3D')
    },
    runFrames: (draw, root) => {
      frame = draw
      scene = root
    },
  })
  frame(now)

  function walkTo(point) {
    if (!game.goTo(point)) throw Error(`Trajet introuvable vers ${JSON.stringify(point)}`)
    for (let index = 0; index < 2800 && distance(expedition.position, point) > 0.0001; index++) {
      const previous = expedition.position
      frame((now += 50), false)
      if (previous === expedition.position)
        throw Error(`Marche bloquée en ${JSON.stringify(previous)}`)
    }
    if (distance(expedition.position, point) > 0.0001) throw Error('Arrivée incomplète')
  }

  window.walkFromTrainingWallToGalleries = () => {
    const wall = localLandmarks.find(({ entry }) => entry === '46').point
    walkTo(wall)
    walkTo(worldSites.get('45'))
  }

  window.visitAtlasSite = (id) => {
    if (id === '85' && !expedition.bridgeOpen) {
      walkTo(places.bridge)
      expedition.found.push('tidal-key')
      expedition.bridgeOpen = true
    }
    let point = worldSites.get(id)
    const before = steps
    if (distance(expedition.position, point) < 0.001) {
      walkTo(offset(point, -1.2, 0))
    }
    if (!game.goTo(point)) walkTo(shiso)
    walkTo(point)
    if (id === '40') {
      const room = offset(nickes.center, 0.88, -3.2)
      walkTo(offset(nickes.center, -0.62, 2.85))
      walkTo(room)
      if (roomAt(expedition.position)?.name !== 'Salle de l’alliance de Nickes')
        throw Error('Salle du repaire non atteinte')
      walkTo(point)
    }
    if (id === '70') {
      walkTo(offset(goreinuRestaurant.center, 0, 0.35))
      if (roomAt(expedition.position)?.entry !== '70')
        throw Error('Salle du restaurant non atteinte')
      walkTo(point)
    }
    if (id === '42') {
      for (const site of shelterSites) {
        walkTo(site.approach)
        walkTo(site.center)
        if (roomAt(expedition.position)?.name !== `Abri conique ${site.index + 1}`)
          throw Error('Seuil de l’abri non franchi')
        walkTo(site.approach)
      }
      walkTo(point)
    }
    if (id === '44') {
      for (const halt of localLandmarks.filter(({ entry }) => entry === id)) walkTo(halt.point)
    }
    if (id === '68') {
      const { center, stair } = grottoLookout
      const foot = offset(center, stair.start - 0.1, stair.z)
      const landing = offset(center, 0.47, stair.z)
      walkTo(foot)
      walkTo(landing)
      walkTo(center)
      if (worldPoint(center).y - worldPoint(foot).y < 1.4) throw Error('Belvédère haut non atteint')
      if (roomAt(expedition.position)?.name !== 'Belvédère de Soufrabi')
        throw Error('Salle du belvédère non reconnue')
      walkTo(landing)
      walkTo(foot)
      walkTo(point)
    }
    if (id === '95') {
      walkTo(offset(caveRoom, 0.18, -1.32))
      const panel = scene.getObjectByName('Carte en coupe de la grotte')
      if (
        !panel ||
        new Box3().setFromObject(panel).distanceToPoint(worldPoint(expedition.position)) > 1.5
      )
        throw Error('Coupe de la grotte absente du parcours')
      walkTo(caveRoom)
    }
    if (visitDepth[id]) {
      point = offset(point, 0, -visitDepth[id])
      walkTo(point)
      if (roomAt(expedition.position)?.entry !== id) throw Error('Seuil non franchi')
    }
    if (id === '54') {
      const { center } = buildings.find(({ label }) => label === elenaTower.label)
      for (const [x, z] of [
        [-1.42, 0.18],
        [0, 0.63],
      ]) {
        point = offset(center, x, z)
        walkTo(point)
        if (roomAt(expedition.position)?.name !== 'Terminal d’Elena')
          throw Error('Salle du terminal non atteinte')
      }
    }
    if (grandInteriorStops[id]) {
      const site = buildings.find((building) => buildingPassage(building)?.entry === id)
      let highest = -Infinity
      let lowest = Infinity
      for (const [x, z, name] of grandInteriorStops[id]) {
        const stop = offset(site.center, x, z)
        walkTo(stop)
        if (roomAt(expedition.position)?.name !== name) throw Error(`${name} non atteinte`)
        const height = worldPoint(expedition.position).y
        lowest = Math.min(lowest, height)
        highest = Math.max(highest, height)
      }
      if (id === '85' && highest - lowest < 1.9) throw Error('Galerie haute non atteinte')
    }
    const district = atlasDistricts.find(({ entry }) => entry === (id === '72' ? '23' : id))
    if (district) {
      for (const stop of district.stops) walkTo(districtPoint(district, stop))
      walkTo(districtPoint(district, district.stops[0]))
    }
    const here = worldPoint(expedition.position)
    frame((now += 50))
    const matching = []
    let focalPoint
    let closest = Infinity
    let wholeDistrict = !district
    scene.traverseVisible((node) => {
      if (!node.userData.atlasEntries?.includes(id)) return
      const complete = district && node.userData.completeAtlasDistrict === district.entry
      if (complete) wholeDistrict = true
      const box = new Box3().setFromObject(node)
      const gap = box.distanceToPoint(here)
      if (box.isEmpty() || gap > 11) return
      matching.push(node.name || node.type)
      if (complete || (gap < closest && !district)) {
        closest = gap
        focalPoint = box.getCenter(new Vector3())
      }
    })
    if (district) {
      focalPoint = worldPoint(districtPoint(district, district.stops.at(-1)))
    }
    if (!wholeDistrict) throw Error('Quartier entier absent de la scène')
    if (!matching.length) throw Error('Aucun modèle chargé au point d’arrivée')
    if (focalPoint && Math.hypot(focalPoint.x - here.x, focalPoint.z - here.z) > 0.6) {
      game.lookBy(Math.atan2(focalPoint.x - here.x, focalPoint.z - here.z) - heading, 0)
    }
    for (let index = 0; index < 6; index++) frame((now += 50))
    return {
      id,
      name: sectorEntries[id]?.name ?? id,
      steps: steps - before,
      matching,
      districtStops: district?.stops.length,
      interiorStops: grandInteriorStops[id]?.length,
    }
  }
  const ids = [...worldSites.keys()].filter((id) => id !== '85' && id !== '87')
  return [...ids, '85', '87']
}
