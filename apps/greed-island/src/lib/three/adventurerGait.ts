import * as THREE from 'three'

const pitch = new THREE.Vector3(1, 0, 0)

function amplify(track: THREE.KeyframeTrack, rig: THREE.Object3D, factor: number) {
  const name = track.name.split('.')[0]
  const joint = rig.getObjectByName(name)
  if (!(track instanceof THREE.QuaternionKeyframeTrack) || !joint) return track
  const rest = joint.quaternion
  const pose = new THREE.Quaternion()
  const swing = new THREE.Quaternion()
  for (let index = 0; index < track.values.length; index += 4) {
    pose.fromArray(track.values, index)
    // Extrapolate about the rig's neutral pose while preserving its arm alignment.
    swing.copy(rest).slerp(pose, factor).toArray(track.values, index)
  }
  return track
}

function elbowTracks(rig: THREE.Object3D, duration: number, running: boolean) {
  return ['left', 'right'].flatMap((side, index) => {
    const elbow = rig.getObjectByName(`elbow-${side}`)
    if (!elbow) return []
    const bend = new THREE.Quaternion()
    const times = Array.from({ length: 17 }, (_, frame) => (duration * frame) / 16)
    const values = times.flatMap((time) => {
      const pump = Math.sin((time / duration) * 2 * Math.PI + index * Math.PI)
      const angle = running ? -0.97 - 0.32 * pump : -0.19 - 0.1 * pump
      return bend.setFromAxisAngle(pitch, angle).premultiply(elbow.quaternion).toArray()
    })
    return [new THREE.QuaternionKeyframeTrack(`${elbow.name}.quaternion`, times, values)]
  })
}

export function adventurerGait(walk: THREE.AnimationClip, rig: THREE.Object3D, running: boolean) {
  const clip = walk.clone()
  clip.name = running ? 'field-run' : 'field-walk'
  clip.tracks = clip.tracks.map((track) => {
    if (track.name.startsWith('shoulder-')) return amplify(track, rig, running ? 2.4 : 1.32)
    if (running && track.name.startsWith('hip-')) return amplify(track, rig, 1.48)
    if (running && track.name.startsWith('knee-')) return amplify(track, rig, 1.2)
    return track
  })
  clip.tracks.push(...elbowTracks(rig, clip.duration, running))
  return clip
}
