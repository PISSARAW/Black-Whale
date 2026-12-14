import type { Scene } from 'three'
import type { Book } from '../cards/book'
import type { FieldProp } from '../cards/effects/state'
import type { Expedition } from '../island'
import type { IslandNen } from '../islandNen'
import type { Hatsu } from '../nenHatsu'
import { prepareRemotePunch, trackRemotePunch, type CyclopsRecoil } from '../remotePunch'
import { effectMotion } from './cardEffects'
import { makeNenEffects } from './nenEffects'

export function makeFieldNen(
  scene: Scene,
  character: string,
  onImpact?: (message: string) => void,
) {
  const punch = trackRemotePunch(onImpact)
  let visible: FieldProp[] = []
  let recoil: CyclopsRecoil | undefined
  let book: Book | undefined
  return {
    draw: makeNenEffects(scene, character),
    get recoil() {
      return recoil
    },
    advance({
      nen,
      props,
      time,
      expedition,
    }: {
      nen: IslandNen
      props: FieldProp[]
      time: number
      expedition: Expedition
    }) {
      book = expedition.book
      const step = punch.advance({
        cast: nen.cast,
        props,
        time,
        book,
        bridgeOpen: expedition.bridgeOpen,
      })
      visible = step.props
      recoil = step.recoil
      return visible
    },
    prepare({ hatsu, expedition, yaw }: { hatsu: Hatsu; expedition: Expedition; yaw: number }) {
      if (hatsu.kind !== 'strike') return
      if (effectMotion(expedition.book.field).altitude > 0)
        return { message: 'Pose les pieds au sol avant de lancer le Poing à distance.' }
      return prepareRemotePunch({
        hatsu,
        expedition,
        yaw,
        props: book === expedition.book ? visible : [],
      })
    },
    pointFor(prop: FieldProp) {
      return recoil?.key === prop.key ? (visible.find(({ key }) => key === prop.key) ?? prop) : prop
    },
  }
}
