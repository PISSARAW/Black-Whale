import * as THREE from 'three'
import { ease, fitShoulders, type Performer } from '../cast'
import { concertStairStage, poseConcertStair } from '../concertRun'
import { stairSurface } from '../concertRunSet'
import { launchBayStage, positionCast, launchBayFrame, podTalk } from '../launchBay'
import { arc } from '../passage'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { contactShadow } from '../../../src/lib/tour/contactShadow'

const v = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
const quiet = () => undefined

function view(camera: THREE.PerspectiveCamera, from: THREE.Vector3, to: THREE.Vector3, fov: number) {
  camera.position.copy(from)
  camera.up.set(0,1,0)
  camera.lookAt(to)
  camera.fov=fov
  camera.updateProjectionMatrix()
}

function floorContact(who: Performer, floor: (z:number)=>number = ()=>0) {
  who.root.updateMatrixWorld(true)
  const feet = humanJointSlots(who.rig).feet
  const lowest = Math.min(...feet.map((foot) => {
    const bounds = new THREE.Box3().setFromObject(foot, true)
    return bounds.min.y - floor(foot.matrixWorld.elements[14]!)
  }))
  who.root.position.y -= THREE.MathUtils.clamp(lowest-.006, -.09, .11)
  who.root.updateMatrixWorld(true)
}

function practical(scene: THREE.Scene, at: THREE.Vector3, colour: number, power: number) {
  const lamp = new THREE.PointLight(colour, power, 8, 1.63)
  lamp.position.copy(at)
  scene.add(lamp)
}

function stairLight(scene: THREE.Scene) {
  practical(scene, v(3.55, 2.90, -5.9), 0xc3cee1, 13)
  practical(scene, v(3.52, 4.7, -10.86), 0xb7d2ef, 18)
}

export const runLong = {
  duration:36,
  build(renderer:THREE.WebGLRenderer,camera:THREE.PerspectiveCamera) {
    const stairs=concertStairStage()
    const stage=launchBayStage()
    stairLight(stairs.route.scene)
    practical(stage.bay.scene, v(-1.3,3.2,1.25), 0xbddefb, 16)
    const {fugetsu,kacho,keeney}=stairs.runners
    const party=[keeney,kacho,fugetsu]
    const bayParty=[stage.cast.keeney,stage.cast.kacho,stage.cast.fugetsu]
    party.concat(bayParty).forEach(who=>fitShoulders(who,.038))
    const shadows=party.map(()=>contactShadow(THREE,{radius:.235,squash:.59,strength:.34}))
    shadows.forEach(shadow=>stairs.route.scene.add(shadow))
    const location=v()
    return (t:number)=>{
      if(t<23.75){
        const src=.84*t+.75
        poseConcertStair(src,stairs)
        party.forEach((who,i)=>{
          const onSteps=who.root.position.z < -8.45
          floorContact(who,onSteps ? stairSurface : undefined)
          const shadow=shadows[i]!
          shadow.visible=!onSteps
          shadow.position.x=who.root.position.x
          shadow.position.z=who.root.position.z
        })
        const focal=fugetsu.root.position.clone().lerp(kacho.root.position,.47)
        const facing=keeney.root.position.clone().sub(focal)
        facing.y=0
        if(facing.lengthSq()<.001)facing.set(0,0,-1)
        facing.normalize()
        const side=v(-facing.z,0,facing.x)
        const starts=ease(.10,2.50,t)
        const corner=arc(t,[6.1,7.8,11.3,14.4])
        const approach=ease(17.9,22.0,t)
        const fullBody=arc(t,[2.65,3.55,9.85,10.65])
        const from=focal.clone().addScaledVector(facing,-1.96-.19*starts+.38*approach-.50*fullBody)
          .addScaledVector(side,-.20+.22*corner+.26*approach+.17*fullBody)
        const brush=arc(t,[12.2,13.55,14.61,16.3])
        from.x += .49 * brush
        from.y=focal.y+1.27+.11*approach+.14*fullBody-.12*brush
        location.copy(keeney.root.position).lerp(focal,.49).add(v(0,1.10+.12*approach-.30*fullBody,0))
        if (t >= 12.10 && t < 18.21) {
          const sees = ease(14.25,18.21,t)
          const group = focal.clone().lerp(keeney.root.position,.43)
          group.x = Math.max(1.33,group.x)
          const look = group.add(v(0,.74,-.45)).lerp(v(3.54,1.35,-9.6),.21+.30*sees)
          view(camera,v(6.10-.19*sees,2.81,-4.76-.34*sees),look,68)
        } else view(camera,from,location,54+5*approach+6*fullBody)
        renderer.render(stairs.route.scene,camera)
        return
      }
      const phase=(t-23.75)/12.25
      const src=5.1+7.82*phase
      stage.bay.gate.pose(6.75+2*phase)
      positionCast(src,stage.cast)
      podTalk(src,stage.cast,quiet)
      bayParty.forEach((who,i)=>{
        const rear=1-ease(5.15,8.35,src)
        who.root.position.x-= (i===0 ? .08 : i===1 ? .17 : .31)*rear
        who.root.position.z=THREE.MathUtils.lerp(who.root.position.z,[-.10,.40,-.43][i]!,rear)
        floorContact(who)
      })
      if(phase<.26){
        const focal=stage.cast.kacho.root.position.clone().lerp(stage.cast.fugetsu.root.position,.50)
        view(camera,v(-10.69,1.75,.22),focal.lerp(v(-7.74,.90,.02),.39).add(v(.64,.69,0)),60)
      }else if(phase<.63){
        const focal=stage.cast.kacho.root.position.clone().lerp(stage.cast.fugetsu.root.position,.45)
        const cam=v(focal.x-1.6-.42*phase,1.49+.14*phase,.38-.090*phase)
        view(camera,cam,focal.clone().add(v(1.05,.95,0)),57)
      }else launchBayFrame(src,camera,stage)
      renderer.render(stage.bay.scene,camera)
    }
  },
}
