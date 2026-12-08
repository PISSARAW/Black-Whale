import * as THREE from 'three'
import { casinoAftermath, casinoExchange, casinoOpening, casinoStage } from './casino'
import {
  benjaminLens,
  closingLens,
  exchangeLens,
  frameCamera,
  openingLens,
  thetaLens,
} from './cameras'
import { benjaminMoment, flashback, thetaMoment } from './flashbacks'
import { ease, peak } from './actors'
import { PROLOGUE_DURATION, posePrologue, setPrologue } from './prologueMotion'
import { prologueLens } from './prologueCamera'
import { CONTINUATION_DURATION, continuation, continuationDark } from './continuation'
import continuationCues from './continuationCues.json'
import { DIVERGENCE_DURATION, divergence, divergenceChapter } from './divergence'

import { ESCAPE_DURATION, escape, escapeFade } from './escape'
import {
  channelNoise,
  makeRevisedFilm,
  REVISED_DURATION,
  revisedDialogue,
  revisedFade,
  revisedTitle,
} from './revisedFilm'
import { makeVisionOverlay } from './visionLook'
import {
  CINEMA_DURATION,
  cinemaCutFlash,
  cinemaDialogue,
  cinemaFade,
  cinemaTitle,
  makeCinemaFilm,
} from './cinemaFilm'
import { useCinemaEnvelopes } from './cinemaVoices'

const fps = 24
const params = new URLSearchParams(location.search)
const opening = params.has('opening')
const following = params.has('continuation')
const diverging = params.has('divergence')
const escaping = params.has('escape')
const revised = params.has('revised')
const cinema = params.has('cinema')
const extract = cinema || revised || opening || following || diverging || escaping
const segmentOrigin = escaping ? 60 : diverging ? 40 : following ? 20 : 0
const duration = cinema
  ? CINEMA_DURATION
  : revised
    ? REVISED_DURATION
    : escaping
      ? ESCAPE_DURATION
      : diverging
        ? DIVERGENCE_DURATION
        : following
          ? CONTINUATION_DURATION
          : opening
            ? PROLOGUE_DURATION
            : 27
const width = Number(params.get('width') ?? 1440)
const height = Math.round((width * 9) / 32) * 2
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = cinema ? 1.03 : 1.16
const camera = new THREE.PerspectiveCamera(48, width / height, 0.027, 65)
const canvas = document.createElement('canvas')
canvas.width = width
canvas.height = height
const view = canvas.getContext('2d', { alpha: false })!
document.body.append(canvas)
const casino = casinoStage()
const prologue = extract ? setPrologue(casino) : null
const next = cinema
  ? makeCinemaFilm(prologue!)
  : revised
    ? makeRevisedFilm(prologue!)
    : escaping
      ? escape(prologue!)
      : diverging
        ? divergence(prologue!)
        : following
          ? continuation(prologue!)
          : null
const theta = extract ? null : flashback('theta')
const benjamin = extract ? null : flashback('benjamin')

function shot(t: number) {
  if (next) return next(t)
  if (prologue) {
    posePrologue(prologue, t)
    return { scene: prologue.scene, lens: prologueLens(prologue, t), foreseen: false, flash: 0 }
  }
  if (t < 7.25) {
    casinoOpening(casino, t)
    return { scene: casino.scene, lens: openingLens(casino, t), foreseen: false, flash: 0 }
  }
  if (t < 9.75) {
    const local = t - 7.25
    thetaMoment(theta!, local)
    const moment = local >= 1.23 ? local - 0.93 : local
    return {
      scene: theta!.scene,
      lens: thetaLens(local),
      foreseen: local < 1.23,
      flash: peak(moment, [0.75, 0.79, 0.88]),
    }
  }
  if (t < 14.25) {
    const age = t - 9.75
    casinoExchange(casino, age, false)
    return { scene: casino.scene, lens: exchangeLens(age, false), foreseen: true, flash: 0 }
  }
  if (t < 17.25) {
    const local = t - 14.25
    benjaminMoment(benjamin!, local)
    return {
      scene: benjamin!.scene,
      lens: benjaminLens(local),
      foreseen: false,
      flash: peak(local, [0.75, 0.79, 0.88]),
    }
  }
  if (t < 21.75) {
    const age = t - 17.25
    casinoExchange(casino, age, true)
    return { scene: casino.scene, lens: exchangeLens(age, true), foreseen: false, flash: 0 }
  }
  const age = t - 21.75
  casinoAftermath(casino, age)
  return { scene: casino.scene, lens: closingLens(casino, age), foreseen: false, flash: 0 }
}

const vignette = view.createRadialGradient(
  width * 0.5,
  height * 0.43,
  height * 0.22,
  width * 0.5,
  height * 0.46,
  height * 0.64,
)
vignette.addColorStop(0, 'rgba(8,6,14,0)')
vignette.addColorStop(1, cinema ? 'rgba(8,6,14,.37)' : 'rgba(8,6,14,.53)')

function chapterAt(t: number) {
  if (cinema) return cinemaTitle(t)
  if (revised) return revisedTitle(t)
  if (diverging) return divergenceChapter(t)
  if (following)
    return t >= continuationCues.theta && t < continuationCues.forecast ? 'THETA  ·  ROOM 1004' : ''
  if (extract) return ''
  if (t >= 7.25 && t < 9.75) return 'THETA  ·  ROOM 1004'
  if (t >= 14.25 && t < 17.25) return 'BENJAMIN  ·  ROOM 1004'
  return ''
}

function dialogueAt(t: number) {
  if (cinema) return cinemaDialogue(t)
  if (extract) return revisedDialogue(t + segmentOrigin)
  const question = (t >= 9.84 && t < 10.7) || (t >= 17.34 && t < 18.2)
  return question ? 'Who are you?' : t >= 7.33 && t < 8.05 ? 'Close your eyes.' : ''
}

function fadeAt(t: number) {
  if (cinema) return cinemaFade(t)
  if (revised) return revisedFade(t)
  if (escaping) return escapeFade(t)
  if (diverging) return 0
  if (following) return continuationDark(t)
  return Math.max(1 - ease(t, 0, 0.4), opening ? 0 : ease(t, 26.1, duration))
}

const inkEdges = makeVisionOverlay()
const forecastGrade = cinema
  ? 'saturate(32%) contrast(110%) brightness(95%) sepia(18%)'
  : 'saturate(19%) contrast(121%) brightness(90%)'

function paintVision(t: number, options: { foreseen: boolean; staticBurst: number }) {
  if (!options.foreseen && options.staticBurst <= 0) return
  view.globalAlpha = cinema ? 0.52 : 1
  inkEdges(view, { time: t, staticBurst: options.staticBurst })
  view.globalAlpha = 1
}

function render(frame: number) {
  const t = Math.min(duration - 1 / fps, Math.max(0, frame / fps))
  const { scene, lens, foreseen, flash } = shot(t)
  frameCamera(camera, lens)
  renderer.render(scene, camera)
  view.filter = foreseen ? forecastGrade : 'saturate(87%) contrast(108%)'
  view.drawImage(renderer.domElement, 0, 0)
  view.filter = 'none'
  view.fillStyle = vignette
  view.fillRect(0, 0, width, height)
  const staticBurst = cinema ? cinemaCutFlash(t) : revised ? channelNoise(t) : 0
  paintVision(t, { foreseen, staticBurst })
  const chapter = chapterAt(t)
  if (chapter) {
    view.fillStyle = '#f8e1c9'
    view.font = `600 ${Math.round(width * (cinema ? 0.018 : 0.028))}px sans-serif`
    view.fillText(chapter, width * 0.084, height * 0.095)
  }
  const line = dialogueAt(t)
  if (line) {
    view.textAlign = 'center'
    view.fillStyle = '#f8f3ec'
    view.font = `500 ${Math.round(width * 0.023)}px sans-serif`
    view.shadowColor = '#09080d'
    view.shadowBlur = 8
    if (cinema) view.fillText(line, width / 2, height * 0.931, width * 0.83)
    else view.fillText(line, width / 2, height * 0.92, width * 0.91)
    view.shadowBlur = 0
    view.textAlign = 'start'
  }
  if (flash) {
    view.fillStyle = `rgba(255,218,166,${flash * 0.32})`
    view.fillRect(0, 0, width, height)
  }
  const fade = fadeAt(t)
  view.fillStyle = `rgba(9,8,14,${fade})`
  view.fillRect(0, 0, width, height)
}

Object.assign(window, {
  film: {
    fps,
    duration,
    width,
    height,
    voice: useCinemaEnvelopes,
    jpeg(frame: number) {
      render(frame)
      return canvas.toDataURL('image/jpeg', 0.96).split(',')[1]
    },
  },
})

if (!params.has('capture')) {
  const start = performance.now()
  const advance = (now: number) => {
    render(Math.floor(((now - start) * fps) / 1000) % (duration * fps))
    requestAnimationFrame(advance)
  }
  requestAnimationFrame(advance)
}
