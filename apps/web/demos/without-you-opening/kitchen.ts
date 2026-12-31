import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, performer, type Performer } from './cast'
import { kitchenSet, leaflet } from './kitchenSet'
import { arc, progress, walk } from './passage'
import { melodyDepartureDistance, mosquitone } from './study'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mix = THREE.MathUtils.lerp
const standing = v(4.34, 0, -8.84)
const threshold = v(6.15, 0, -5.68)
const direction = standing.clone().sub(threshold)
const arrivalHeading = Math.atan2(direction.x, direction.z)
type Cupboard = ReturnType<typeof kitchenSet>
type Props = { device: THREE.Group; paper: ReturnType<typeof leaflet> }

function approach(t: number, who: Performer) {
  if (t < 3.5) {
    const distance = melodyDepartureDistance(t + 20)
    who.root.position.set(-4.78 + distance * 0.91, 0, 0.84 - distance * 0.41)
    who.root.rotation.y = -5.12
    walk(who, distance, 1)
    return
  }
  const travel = progress(t, [3.25, 5.86, 0.34])
  const turn = ease(5.31, 6.63, t)
  who.root.position.copy(threshold).lerp(standing, travel)
  who.root.rotation.y = mix(arrivalHeading, -Math.PI + 0.1, turn)
  walk(
    who,
    melodyDepartureDistance(23.5) + direction.length() * (travel - 0.055),
    1 - ease(5.46, 5.99, t),
  )
}

function acting(t: number, who: Performer) {
  who.update(t + 22.4)
  approach(t, who)
  const down = ease(5.78, 7.14, t)
  const reach = arc(t, [8.1, 9.49, 9.96, 11.41])
  const reads = ease(10.4, 11.5, t)
  const decides = ease(15.55, 17.02, t)
  const clearsDoor = arc(t, [6.52, 7.36, 8.48, 9.52])
  who.root.position.x += 0.24 * clearsDoor
  who.rig.figure.position.y -= 0.445 * down
  who.rig.figure.rotation.x += 0.2 * down + 0.18 * reach - 0.1 * reads
  who.rig.legs.forEach((leg, i) => {
    leg.rotation.x -= (i ? 0.83 : 0.96) * down
    who.rig.knees[i].rotation.x += (i ? 1.66 : 1.77) * down
  })
  who.head.rotation.x += 0.1 * down + 0.12 * reads - 0.27 * decides
  who.head.rotation.y += -0.2 * reach - 0.23 * decides
  face(who, {
    t: t + 20.65,
    look: -0.19 - 0.17 * reach - 0.26 * decides,
    details: {
      brow: 0.14 + 0.24 * decides,
      gazeY: -0.006 - 0.014 * reads + 0.021 * decides,
      mouthPress: 0.08 + 0.16 * decides,
    },
  })
}

function placeProps(t: number, props: Props, cupboard: Cupboard) {
  const lift = ease(9.68, 11.46, t)
  const unfold = ease(11.54, 12.69, t)
  const lower = ease(15.53, 17.06, t)
  const grip = ease(18.63, 19.68, t)
  const at = cupboard.contents.clone().lerp(v(4.08, 0.8, -9.13), lift)
  at.y += 0.047 * Math.sin(Math.PI * lift) - 0.16 * lower
  props.device.position.copy(at).add(v(-0.043 * unfold, 0.015 * (1 - unfold), 0.005 + 0.055 * grip))
  props.device.rotation.set(-0.5 * lift - 0.21 * grip, 0.21 + 0.33 * lift, 0.09 * lift)
  props.paper.root.position
    .copy(at)
    .add(v(0.124 * unfold, -0.022 + 0.013 * unfold, -0.025 * unfold))
  props.paper.root.rotation.set(
    -Math.PI / 2 + 0.88 * lift - 0.21 * lower,
    -0.11,
    -0.06 - 0.2 * lift,
  )
  props.paper.fold.rotation.x = mix(2.93, 0.12, unfold)
}

function workAtCupboard(t: number, who: Performer, set: { cupboard: Cupboard; props: Props }) {
  const { cupboard, props } = set
  const doorOpen = ease(7.54, 8.76, t)
  cupboard.door.rotation.y = -1.54 * doorOpen
  placeProps(t, props, cupboard)
  const handle = arc(t, [6.68, 7.47, 7.96, 8.47])
  const takePaper = ease(10.62, 11.4, t)
  const reach = ease(8.12, 9.57, t)
  const grip = ease(18.69, 19.65, t)
  const paperWrist = props.paper.root.localToWorld(v(0.084, -0.045, 0.016))
  const handleWrist = cupboard.grip.getWorldPosition(v()).add(v(0.054, 0.014, 0.091))
  touch(who, 0, {
    point: handleWrist.lerp(paperWrist, takePaper),
    amount: Math.max(handle, takePaper),
    fingers: v(-0.32, -0.23 - 0.23 * takePaper, -0.91 + 0.87 * takePaper),
    palm: v(-0.39 - 0.32 * takePaper, -0.8 + 0.4 * takePaper, 0.06 + 0.55 * takePaper),
    pole: v(4.76, 0.71, -8.76),
    pose: t < 10.6 ? 'fist' : 'book',
  })
  touch(who, 1, {
    point: props.device.position
      .clone()
      .add(
        v(
          mix(-0.053, -0.029, ease(9.9, 11.5, t)) + 0.018 * grip,
          mix(0.014, -0.022, ease(9.8, 11.5, t)),
          mix(0.086, 0.048, ease(9.7, 11.5, t)) - 0.019 * grip,
        ),
      ),
    amount: reach,
    fingers: v(0.26, -0.28 + 0.42 * ease(10.1, 11.5, t), -0.81),
    palm: v(0.13, mix(-0.91, 0.87, ease(9.86, 11.6, t)), 0.16),
    pole: v(3.88, 0.63, -8.78),
    pose: grip > 0.66 ? 'fist' : 'book',
  })
  const { hands } = humanJointSlots(who.rig)
  const radioFollow = ease(9.57, 10.26, t)
  const radio = hands[1]!.localToWorld(v(0.006, -0.047, 0.035))
  const correction = radio.sub(props.device.position).multiplyScalar(radioFollow)
  props.device.position.add(correction)
  props.paper.root.position.addScaledVector(correction, 1 - takePaper)
  const edge = props.paper.root.localToWorld(v(0.071, 0.041, 0))
  const pinch = hands[0]!.localToWorld(v(-0.013, -0.054, 0.016))
  props.paper.root.position.addScaledVector(pinch.sub(edge), ease(11.31, 12.06, t))
}

function frame(
  t: number,
  camera: THREE.PerspectiveCamera,
  { who, props }: { who: Performer; props: Props },
) {
  camera.up.set(0, 1, 0)
  if (t < 3.5) {
    camera.position.copy(who.root.position).add(v(-1.55, 1.29, 0.94))
    camera.lookAt(who.root.position.clone().add(v(0.57, 0.95, -0.11)))
    camera.fov = 49
  } else if (t < 7) {
    camera.position.set(6.61, 1.68, -5.4)
    camera.lookAt(5.91, 1.03, -9.13)
    camera.fov = 56
  } else if (t < 11.5) {
    const drift = ease(7, 11.5, t)
    camera.position.set(5.3 - 0.068 * drift, 0.92 - 0.11 * drift, -8.43 - 0.05 * drift)
    camera.lookAt(4.13, 0.52, -9.44)
    camera.fov = 41
  } else if (t < 15.5) {
    const slide = ease(11.5, 15.5, t)
    camera.position.set(3.84 + 0.026 * slide, 1.19 - 0.037 * slide, -8.99 - 0.064 * slide)
    camera.lookAt(props.device.position.clone().lerp(props.paper.root.position, 0.54))
    camera.fov = 40
  } else {
    const move = ease(15.5, 20, t)
    const head = who.head.getWorldPosition(v())
    camera.position.set(4.9 - 0.14 * move, 1.15 - 0.05 * move, -9.39 + 0.04 * move)
    camera.lookAt(head.add(v(-0.032, -0.055 - 0.066 * ease(18.4, 19.9, t), 0)))
    camera.fov = 37 + 3 * ease(18.5, 19.9, t)
  }
  camera.updateProjectionMatrix()
}

type KitchenView = (
  t: number,
  camera: THREE.PerspectiveCamera,
  subjects: {
    who: Performer
    props: Props
    cupboard: Cupboard
    scene: THREE.Scene
  },
) => void

export function kitchen(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  view?: KitchenView,
) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x211c20)
  const who = performer({ id: 'melody', position: [0, 0, 0], heading: 0 })
  const cupboard = kitchenSet()
  const props = { device: mosquitone().root, paper: leaflet() }
  const fill = new THREE.HemisphereLight(0xe4e1d0, 0x64687d, 1.34)
  const cookLight = new THREE.PointLight(0xf2deb8, 11.8, 9, 1.67)
  cookLight.position.set(4.55, 2.38, -8.1)
  const passageLight = new THREE.PointLight(0xc8d8ef, 9, 10, 1.7)
  passageLight.position.set(-0.8, 2.4, 0.2)
  const edge = new THREE.PointLight(0xbacde4, 8.4, 8, 1.75)
  edge.position.set(7.6, 2.58, -6.9)
  scene.add(
    cupboard.root,
    who.root,
    props.device,
    props.paper.root,
    fill,
    cookLight,
    passageLight,
    edge,
  )
  return (t: number) => {
    acting(t, who)
    workAtCupboard(t, who, { cupboard, props })
    if (view) view(t, camera, { who, props, cupboard, scene })
    else frame(t, camera, { who, props })
    renderer.render(scene, camera)
  }
}
