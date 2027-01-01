import { floorOf } from '$lib/tour/blueprint'
import { solidById, solidNow } from '$lib/tour/hatsu'
import { SkillHunterView, skillHunterMode } from '$lib/tour/SkillHunterView'
import { ConvertHandsMirror } from '$lib/tour/ConvertHandsMirror'
import {
  CONVERT_CONTACT_SECONDS,
  CONVERT_END_SECONDS,
  ConvertHandsGesture,
  convertHandsAge,
  convertHandsInReach,
} from '$lib/tour/ConvertHandsGesture'
import { GalleryFakeGesture, galleryFakeEase } from '$lib/tour/GalleryFakeGesture'
import { GHOSTWRITER_DURATION, LovelyGhostwriterView } from '$lib/tour/LovelyGhostwriterView'
import { SkillHunterPropView } from '$lib/tour/SkillHunterPropView'
import {
  GALLERY_FAKE_CLOSE_SECONDS,
  GALLERY_FAKE_TOUCH_SECONDS,
  GALLERY_FAKE_END_SECONDS,
  galleryFakeTouch,
  type GalleryFakeCast,
} from '$lib/tour/galleryFake'
import { ROYAL_SALON } from '$lib/tour/royalSalonView'
import { BlackVoiceView, blackVoiceGesture } from '$lib/tour/BlackVoiceView'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'
import type { Motion } from './movement'
import type { Shot } from './camera'

export function createHandPose(
  session: Pick<SceneSession, 'host' | 'actors' | 'view' | 'visitor'>,
) {
  const { host, actors, view, visitor } = session

  function plant(pilot: Motion['pilot'], cameraPullback: number) {
    const blackVoice = pilot ? blackVoiceGesture(pilot.sinceCast) : null
    const planting =
      pilot && blackVoice !== 'automatic' && !host.options.thirdPerson && !cameraPullback
    if (planting) plantNeedle(pilot.sinceCast)
    else actors.blackVoiceView?.hide()
    return { blackVoice, planting }
  }
  function plantNeedle(age: number) {
    const identity =
      host.options.world.body.convertedWith ??
      (host.options.world.holding === 'puppet' ? 'shalnark' : 'chrollo-lucilfer')
    if (!actors.blackVoiceView || actors.blackVoiceIdentity !== identity) {
      actors.blackVoiceView?.dispose()
      actors.blackVoiceView = new BlackVoiceView(host.THREE, view.scene, {
        glow: actors.glow,
        identity,
      })
      actors.blackVoiceIdentity = identity
    }
    actors.blackVoiceView.update(view.camera, age)
  }
  function startConvert(clock: number) {
    if (
      host.options.convertHandsCast &&
      host.options.convertHandsCast.sequence !== actors.gestureSequence
    ) {
      actors.convertGesture?.dispose()
      actors.convertGesture = new ConvertHandsGesture(host.THREE, view.scene, {
        glow: actors.glow,
        identity: host.options.world.body.convertedWith ?? 'chrollo-lucilfer',
      })
      actors.gestureSequence = host.options.convertHandsCast.sequence
      actors.gestureTarget = host.options.convertHandsCast.characterId
      actors.gestureStart = clock
      actors.gestureResolved = false
      actors.gestureTouched = false
    }
  }
  function convertTarget() {
    const person = actors.apparitions[`cast:${actors.gestureTarget}`]
    const bodyAt = person?.root.position
    const close =
      bodyAt &&
      convertHandsInReach(Math.hypot(bodyAt.x - visitor.pointer[0], bodyAt.z - visitor.pointer[1]))
    return close ? bodyAt.clone().add(new host.THREE.Vector3(0, 1.28, 0)) : null
  }
  function convert(clock: number) {
    startConvert(clock)
    const convertAge = convertHandsAge(clock - actors.gestureStart, actors.gestureResolved)
    const converting = Boolean(actors.convertGesture && convertAge < CONVERT_END_SECONDS)
    if (converting && actors.convertGesture) {
      const target = convertTarget()
      const touched = actors.convertGesture.update(view.camera, target, convertAge)
      if (convertAge >= CONVERT_CONTACT_SECONDS && !actors.gestureResolved) {
        actors.gestureResolved = true
        actors.gestureTouched = touched
        host.options.onConvertHandsContact?.(actors.gestureSequence, touched)
      }
    } else {
      actors.convertGesture?.hide()
    }
    return { converting, convertAge }
  }
  function startGallery(cast: GalleryFakeCast) {
    if (!actors.galleryGesture || cast.sequence !== actors.gallerySequence) {
      actors.galleryGesture?.dispose()
      actors.galleryGesture = new GalleryFakeGesture(host.THREE, view.scene, {
        glow: actors.glow,
        identity:
          host.options.world.body.convertedWith ??
          (host.options.world.holding === 'clone' ? 'kortopi' : 'chrollo-lucilfer'),
      })
      actors.gallerySequence = cast.sequence
      actors.galleryResolved = false
      actors.galleryCopied = false
    }
    return actors.galleryGesture
  }
  function gallerySource(id: string) {
    const source = solidById(host.options.ship, host.options.world, id)
    const hold = host.options.world.solids[id]
    const original =
      source && !hold?.gone && !hold?.pocketed && !hold?.bound ? solidNow(source, hold) : null
    return original
  }
  function galleryContact(id: string, { standing, walked }: Motion) {
    const original = gallerySource(id)
    const at = original && galleryFakeTouch(original, visitor.pointer, standing?.id ?? null)
    const contact =
      original && at
        ? new host.THREE.Vector3(
            at[0],
            visitor.surfaces.floor(walked, at) +
              Math.min(original.base + original.height, Math.max(original.base, 1.16)),
            at[1],
          )
        : null
    return contact
  }
  function copy(motion: Motion, cameraPullback: number, galleryAge: number) {
    if (!host.options.galleryFakeCast || !actors.galleryGesture) return
    const id = host.options.galleryFakeCast.solidId
    const contact = galleryContact(id, motion)
    const inPOV = !host.options.thirdPerson && !cameraPullback
    const touched = inPOV
      ? actors.galleryGesture.update(view.camera, contact, {
          seconds: galleryAge,
          copied: actors.galleryCopied,
        })
      : Boolean(contact)
    if (!inPOV) actors.galleryGesture.hide()
    if (!actors.galleryResolved && galleryAge >= GALLERY_FAKE_TOUCH_SECONDS) {
      actors.galleryResolved = true
      actors.galleryCopied =
        host.options.onGalleryFakeContact?.(actors.gallerySequence, touched) === true
    }
  }
  function gallery(clock: number, motion: Motion, cameraPullback: number) {
    const cast = host.options.galleryFakeCast
    if (!cast) {
      actors.galleryGesture?.hide()
      return { galleryActive: false, galleryAge: 0, closeForGallery: 0 }
    }
    const gesture = startGallery(cast)
    const galleryAge = gesture.advance(clock)
    const galleryActive = galleryAge < GALLERY_FAKE_END_SECONDS
    const closeForGallery = galleryActive
      ? galleryFakeEase(galleryAge / GALLERY_FAKE_CLOSE_SECONDS) *
        (1 - galleryFakeEase((galleryAge - 2.34) / 0.4))
      : 0
    if (galleryActive) {
      copy(motion, cameraPullback, galleryAge)
    } else {
      gesture.hide()
      host.options.onGalleryFakeEnd?.(cast.sequence)
    }
    return { galleryActive, galleryAge, closeForGallery }
  }
  function openProp(clock: number, cameraPullback: number) {
    if (
      host.options.skillHunterProp &&
      host.options.skillHunterProp.sequence !== actors.propSequence
    ) {
      actors.heldProp?.dispose()
      actors.heldProp =
        !host.options.thirdPerson && !cameraPullback
          ? new SkillHunterPropView(host.THREE, view.scene, {
              glow: actors.glow,
              cue: host.options.skillHunterProp,
              identity:
                host.options.world.body.convertedWith ??
                (host.options.world.holding === 'pocket'
                  ? 'owl'
                  : host.options.world.holding === 'divination'
                    ? 'narumi-mcgait'
                    : 'chrollo-lucilfer'),
            })
          : null
      actors.propSequence = host.options.skillHunterProp.sequence
      actors.propStarted = clock
    }
  }
  function prop(clock: number, cameraPullback: number) {
    openProp(clock, cameraPullback)
    const propAge = clock - actors.propStarted
    const propDuration = host.options.skillHunterProp?.kind === 'phone' ? 2.92 : 1.71
    if (
      actors.heldProp &&
      (host.options.thirdPerson || cameraPullback || propAge >= propDuration)
    ) {
      actors.heldProp.dispose()
      actors.heldProp = null
    }
    actors.heldProp?.update(view.camera, propAge)
    return { propAge, propDuration }
  }
  function startGhostwriter(clock: number, cameraPullback: number) {
    if (
      host.options.ghostwriterCue &&
      host.options.ghostwriterCue.sequence !== actors.ghostwriterSequence
    ) {
      actors.ghostwriterView?.dispose()
      actors.ghostwriterView =
        !host.options.thirdPerson && !cameraPullback
          ? new LovelyGhostwriterView(host.THREE, view.scene, {
              glow: actors.glow,
              cue: host.options.ghostwriterCue,
              identity:
                host.options.world.body.convertedWith ??
                (host.options.world.holding === 'prophecy' ? 'neon-nostrade' : 'chrollo-lucilfer'),
            })
          : null
      actors.ghostwriterSequence = host.options.ghostwriterCue.sequence
      actors.ghostwriterStarted = clock
    }
  }
  function write(clock: number, cameraPullback: number) {
    startGhostwriter(clock, cameraPullback)
    const ghostwriterAge = clock - actors.ghostwriterStarted
    if (
      actors.ghostwriterView &&
      (host.options.thirdPerson ||
        cameraPullback ||
        ghostwriterAge >= GHOSTWRITER_DURATION ||
        actors.heldProp)
    ) {
      actors.ghostwriterView.dispose()
      actors.ghostwriterView = null
    }
    actors.ghostwriterView?.update(view.camera, ghostwriterAge)
  }
  function book(
    clock: number,
    cameraPullback: number,
    state: {
      converting: boolean
      planting: boolean
      propAge: number
      propDuration: number
      closeForGallery: number
    },
  ) {
    const { converting, planting, propAge, propDuration, closeForGallery } = state
    const bookMode =
      !host.options.thirdPerson && !cameraPullback
        ? skillHunterMode(host.options.world.holding)
        : null
    if (bookMode) {
      actors.skillHunterView ??= new SkillHunterView({
        THREE: host.THREE,
        scene: view.scene,
        glow: actors.glow,
        nameOf: (kind) => host.options.bookPageName(kind),
      })
      actors.skillHunterView.update(view.camera, {
        time: clock,
        mode: bookMode,
        state: host.options.world.book,
        calm: host.reducedMotion,
        hidden: Boolean(planting) || converting || Boolean(actors.ghostwriterView),
        identity: host.options.world.body.convertedWith ?? undefined,
        stowed: actors.heldProp
          ? Math.max(
              closeForGallery,
              0.6 *
                galleryFakeEase(propAge / 0.22) *
                (1 - galleryFakeEase((propAge - propDuration + 0.3) / 0.3)),
            )
          : closeForGallery,
      })
    } else {
      actors.skillHunterView?.hide()
    }
  }
  function mirror(
    { clock, plan }: FrameTime,
    { standing, moving }: Motion,
    cameraPullback: number,
  ) {
    if (
      host.options.convertHandsExercise &&
      standing?.id === ROYAL_SALON &&
      !host.options.thirdPerson &&
      !cameraPullback
    ) {
      actors.convertHandsMirror ??= new ConvertHandsMirror(host.THREE, view.scene, {
        glow: actors.glow,
        floor: floorOf(standing, plan.tier),
      })
      actors.convertHandsMirror.update({
        camera: view.camera,
        at: visitor.pointer,
        ground: visitor.ground,
        yaw: visitor.yaw,
        seconds: clock,
        walking: moving,
        identity: host.options.world.body.convertedWith,
        heldBook: actors.skillHunterView?.heldBook(),
      })
    } else {
      actors.convertHandsMirror?.hide()
    }
  }
  return function hands(timing: FrameTime, motion: Motion, { cameraPullback }: Shot) {
    const { clock } = timing
    const { blackVoice, planting } = plant(motion.pilot, cameraPullback)
    const { converting, convertAge } = convert(clock)
    const { galleryAge, galleryActive, closeForGallery } = gallery(clock, motion, cameraPullback)
    const { propAge, propDuration } = prop(clock, cameraPullback)
    write(clock, cameraPullback)
    book(clock, cameraPullback, {
      converting,
      planting: Boolean(planting),
      propAge,
      propDuration,
      closeForGallery,
    })
    mirror(timing, motion, cameraPullback)
    return { blackVoice, converting, convertAge, galleryAge, galleryActive }
  }
}
export type HandPose = ReturnType<ReturnType<typeof createHandPose>>
