export async function checkCityInteriors() {
  const { aspect } = await import('@black-whale/island-kit/geography')
  const { urbanLots, urbanDoor, urbanFloorRise, convertedHouse } =
    await import('../src/lib/urbanLayout.ts')
  const { atlasHomeSites } = await import('../src/lib/atlasHomeSites.ts')
  const { approachLength } = await import('../src/lib/urbanApproach.ts')
  const { roomFitting, stairPlan, urbanPoint } = await import('../src/lib/urbanInterior.ts')
  const { routeTo, walkDirect, walkable, distance, stepToward } =
    await import('../src/lib/terrain.ts')
  const { groundHeight, urbanFloorHeight } = await import('../src/lib/three/terrainSurface.ts')
  const { restoreExpedition } = await import('../src/lib/island.ts')
  const { buildings } = await import('@black-whale/island-kit/settlementLayout')
  const { buildingPassage } = await import('@black-whale/island-kit/worldPassages')
  const { urbanSections } = await import('../src/lib/three/urbanSections.ts')

  function walk(from, target, bridgeOpen) {
    let point = from
    for (let frame = 0; frame < 1000 && distance(point, target) > 0.00001; frame++) {
      const next = walkDirect(point, stepToward(point, target, 1 / 120), bridgeOpen)
      if (!next) throw Error(`Passage bloqué vers ${JSON.stringify(target)}`)
      point = next
    }
    if (distance(point, target) > 0.00001) throw Error('Arrivée incomplète')
    return point
  }

  function storey(point, bridgeOpen) {
    const found = bridgeOpen ? ['tidal-key'] : []
    return restoreExpedition(JSON.stringify({ position: point, bridgeOpen, found }), false).position
      .storey
  }

  function checkLot(lot, door, bridgeOpen) {
    const { axis, aisle, front, rear, top, bottom } = stairPlan(lot)
    const at = (x, z) => urbanPoint(lot, x, z)
    const move = (from, target) => walk(from, target, bridgeOpen)
    const furniture = urbanSections(lot)
    const { x } = roomFitting(lot)
    function checkFloor(position, floor) {
      const expected = urbanFloorHeight(lot) + floor * urbanFloorRise
      if (Math.abs(groundHeight(position) - expected) > 0.00001)
        throw Error('Hauteur du plancher incorrecte')
      if (floor && storey(position, bridgeOpen)?.floor !== floor)
        throw Error('L’étage n’est pas sauvegardé')
      if (walkable({ ...at(x, 0), storey: position.storey }, bridgeOpen))
        throw Error('Le mobilier ne bloque pas la traversée')
      if (
        !furniture.some(
          ({ at: [fx, y] }) =>
            fx === x && y > floor * urbanFloorRise && y < floor * urbanFloorRise + 1.2,
        )
      )
        throw Error('Mobilier manquant')
    }

    function climb(position, floor) {
      position = move(position, at(aisle, front))
      position = move(position, at(axis, front))
      position = move(position, at(axis, (top + bottom) / 2))
      if (storey(position, bridgeOpen)?.stair !== true)
        throw Error('Sauvegarde perdue dans l’escalier')
      position = move(position, at(axis, rear))
      if (position.storey?.floor !== floor + 1 || position.storey.stair)
        throw Error('Palier surnuméraire ou inaccessible')
      return position
    }
    let position = move(door, at(0, front))
    for (let floor = 0; floor < lot.floors; floor++) {
      position = move(position, floor ? at(aisle, rear) : at(aisle, front))
      position = move(position, at(aisle, 0))
      checkFloor(position, floor)
      if (floor + 1 >= lot.floors) continue
      position = climb(position, floor)
    }
    const exit = routeTo(position, door, bridgeOpen)
    if (!exit) throw Error('Aucun trajet de retour à la rue')
    for (const target of exit) position = move(position, target)
    if (position.storey || distance(position, door) > 0.00001) throw Error('Sortie incomplète')
  }

  const mesh = [new Map(), new Map()]
  const stride = 0.25
  const roadDistance = 28
  function streetFree(x, z, bridgeOpen) {
    const cache = mesh[Number(bridgeOpen)]
    const key = x + ':' + z
    if (!cache.has(key)) {
      cache.set(key, walkable({ x: x * stride, y: z * stride * aspect }, bridgeOpen))
    }
    return cache.get(key)
  }

  function streetConnection(door, bridgeOpen) {
    const x = Math.round(door.x / stride)
    const z = Math.round(door.y / (stride * aspect))
    const queue = [[x, z]]
    const visited = new Set([x + ':' + z])
    for (const [currentX, currentZ] of queue) {
      if (Math.abs(currentX - x) + Math.abs(currentZ - z) > roadDistance) return true
      for (const [dx, dz] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const a = currentX + dx
        const b = currentZ + dz
        const key = a + ':' + b
        if (visited.has(key) || !streetFree(a, b, bridgeOpen)) continue
        visited.add(key)
        queue.push([a, b])
      }
    }
    return false
  }

  function verifyBuildingAccess(lots) {
    const sourceDoors = new Set(lots.filter((lot) => lot.historic).map((lot) => lot.entry))
    for (const site of atlasHomeSites()) {
      if (!sourceDoors.has('urban-centre-' + site.key))
        throw Error('Bâtiment manquant · ' + site.key)
    }
    for (const site of buildings) {
      if (site.kind !== 'wall' && !buildingPassage(site) && !convertedHouse(site)) {
        throw Error('Façade fermée · ' + (site.label ?? JSON.stringify(site.center)))
      }
    }
  }

  const lots = urbanLots()
  const byTown = {}
  verifyBuildingAccess(lots)
  for (const lot of lots) {
    const door = urbanDoor(lot, Math.max(0.72, approachLength(lot) + 0.32))
    const bridgeOpen = !walkable(door, false)
    const town = (byTown[lot.ward.plan.name] ??= { buildings: 0, floors: 0 })
    try {
      if (!streetConnection(door, bridgeOpen)) throw Error('Aucun raccord à la rue')
      checkLot(lot, door, bridgeOpen)
      town.buildings++
      town.floors += lot.floors - 1
    } catch (error) {
      throw Error(`${lot.ward.plan.name} · ${lot.entry} · ${error.message}`)
    }
  }
  return {
    buildings: lots.length,
    floors: Object.values(byTown).reduce((sum, town) => sum + town.floors, 0),
    byTown,
  }
}
