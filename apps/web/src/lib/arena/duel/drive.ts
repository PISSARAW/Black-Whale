import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { ViewGuard } from '../viewGuard.svelte'
import { activeStick, duelStride, type CameraSettings } from '../drive'
import type { SceneFrame } from '$lib/components/tour/sceneDrive'
import type { ThirdPersonFrame } from '$lib/components/tour/TourCameraPlacement'
import { DuelDirector, type DuelFrame } from './director'
import { duelCamera } from './lens'
import { contactWeight } from './timing'

type Input = Omit<DuelFrame, 'first' | 'steady'> & {
  camera: CameraSettings
  reduced: boolean
  pursuit?: Vec2
  onStick: (stick: Vec2 | null) => void
}

export class DuelView extends ViewGuard {
  private stage = new DuelDirector()
  override detach() {
    this.stage.dispose()
    super.detach()
  }
  setup(input: Input) {
    const { state, camera, visible, pursuit, onStick, rush } = input
    const steady = camera.steady || input.reduced
    const frame = { ...input, first: camera.free, steady }
    const draw = (v: SceneFrame) => this.stage.draw(v, frame)
    const compose = (v: ThirdPersonFrame) =>
      duelCamera(v, { rush, steady, contact: contactWeight(state), lift: state.player.height })
    return {
      drive: {
        ...camera,
        onRender: this.render,
        stride: duelStride,
        filterStick: activeStick,
        onStick,
        stage: draw,
      },
      thirdPerson: camera.free
        ? null
        : {
            target: pursuit ?? state.opponent.position,
            distance: 3.6,
            shoulder: 0.48,
            lockOn: !!pursuit || visible,
            walls: state.terrain.walls,
            compose: pursuit ? undefined : compose,
          },
    }
  }
}
