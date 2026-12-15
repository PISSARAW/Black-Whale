import type { PrincelyWallContext } from './princelyWallPanels'
import { dressWobleRun } from './woblePanelling'
import { banquetWallRuns } from './banquetWallLayout'
import { dressApartmentArchitecture } from './apartmentArchitecture'
import { dressPrincelyRoomGrid } from './princelyRoomGrid'

/** Chs. 360, 367 and 371: floral wall fields, striped dado and dark rectangular floor bands. */
export function dressWobleArchitecture(context: PrincelyWallContext): void {
  if (/-kitchen$|-bathroom$/.test(context.space.id)) {
    dressApartmentArchitecture(context)
    return
  }
  dressPrincelyRoomGrid(context, false)
  dressPrincelyRoomGrid(context, true)
  for (const run of banquetWallRuns(context.plan, context.space)) dressWobleRun(context, run)
}
