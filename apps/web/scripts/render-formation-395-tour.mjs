import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { prepareCleanersReel } from './formation-395-cleaners-reel.mjs'
import { breakdownMarks, liveDubMarks } from './formation-395-live-stills.mjs'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = process.env.METEOR_395_OUTPUT ?? path.join(web, '../../output/sarasa')
const continuation = process.argv.includes('--continuation')
const confrontation = process.argv.includes('--confrontation')
const bikeArrival = process.argv.includes('--bike-arrival')
const secondTape = process.argv.includes('--second-tape')
const rizole = process.argv.includes('--rizole')
const oath = process.argv.includes('--meteor-oath')
const playback = process.argv.includes('--first-playback')
const rangers = process.argv.includes('--clean-rangers')
const invitation = process.argv.includes('--sunday-invitation')
const firstScript = process.argv.includes('--first-script')
const cometReturn = process.argv.includes('--comet-return')
const liveDub = process.argv.includes('--live-dub-start')
const breakdown = process.argv.includes('--projection-breakdown')
const projection = process.argv.includes('--projector-start')
const intervention = process.argv.includes('--salassa-intervenes')
const screening = process.argv.includes('--screening-day')
const recording = process.argv.includes('--before-recording')
const founding = process.argv.includes('--founding')
const leadership = process.argv.includes('--leadership')
const troupeDecision = process.argv.includes('--troupe-decision')
const threeYears = process.argv.includes('--three-years')
const vigil = process.argv.includes('--vigil')
const discovery = process.argv.includes('--discovery')
const forestSearch = process.argv.includes('--forest-search')
const searchCall = process.argv.includes('--search-call')
const absence = process.argv.includes('--salassa-absence')
const dream = process.argv.includes('--troupe-dream')
const beginnings = process.argv.includes('--troupe-beginnings')
const courtyardAfter = process.argv.includes('--after-screening')
const finale = process.argv.includes('--mission-finale')
const reprise = process.argv.includes('--mission-live')
const resumption = process.argv.includes('--mission-resumption')
const segments = [
  [founding, 970, '--founding'],
  [leadership, 920, '--leadership'],
  [troupeDecision, 870, '--troupe-decision'],
  [threeYears, 820, '--three-years'],
  [vigil, 770, '--vigil'],
  [discovery, 720, '--discovery'],
  [forestSearch, 670, '--forest-search'],
  [searchCall, 620, '--search-call'],
  [absence, 570, '--salassa-absence'],
  [dream, 520, '--troupe-dream'],
  [beginnings, 470, '--troupe-beginnings'],
  [courtyardAfter, 420, '--after-screening'],
  [finale, 400, '--mission-finale'],
  [reprise, 380, '--mission-live'],
  [resumption, 360, '--mission-resumption'], [liveDub, 340, '--live-dub-start'],
  [breakdown, 320, '--projection-breakdown'], [projection, 300, '--projector-start'],
  [intervention, 280, '--salassa-intervenes'], [screening, 260, '--screening-day'],
  [recording, 240, '--before-recording'], [cometReturn, 220, '--comet-return'],
  [firstScript, 200, '--first-script'], [invitation, 180, '--sunday-invitation'],
  [rangers, 160, '--clean-rangers'], [playback, 140, '--first-playback'],
  [oath, 120, '--meteor-oath'], [rizole, 100, '--rizole'], [secondTape, 80, '--second-tape'],
  [bikeArrival, 60, '--bike-arrival'], [confrontation, 40, '--confrontation'],
  [continuation, 20, '--continuation'],
]
const segment = segments.find(([selected]) => selected)
const flashback = segment || process.argv.includes('--flashback')
const demo = flashback
  ? 'demos/sarasa/meteor-city/opening.html'
  : 'demos/sarasa/formation-395-tour.html'
const first = 'Meteor-City-La-Trouvaille-20s-Survol-Kokoro-EN'
const follow = 'Meteor-City-L-Arrivee-D-Uvo-20-40s-V5-Kokoro-EN'
const next = 'Meteor-City-Le-Face-A-Face-40-60s-V5-Kokoro-EN'
const bike = 'Meteor-City-La-Moto-De-Phinks-60-80s-V3-Kokoro-EN'
const church = 'Meteor-City-La-Seconde-Cassette-80-100s-V2-Kokoro-EN'
const priest = 'Meteor-City-Le-Pere-Rizole-100-120s-Kokoro-EN'
const pledge = 'Meteor-City-Le-Serment-120-140s-V2-Kokoro-EN'
const stem = founding
  ? 'Meteor-City-Le-Poids-Du-Choix-970-1020s-Kokoro-EN'
  : leadership
  ? 'Meteor-City-Le-Premier-Chef-920-970s-Kokoro-EN'
  : troupeDecision
  ? 'Meteor-City-Le-Choix-De-La-Troupe-870-920s-Kokoro-EN'
  : threeYears
  ? 'Meteor-City-Trois-Ans-820-870s-Kokoro-EN'
  : vigil
  ? 'Meteor-City-La-Veillee-De-Salassa-770-820s-Kokoro-EN'
  : discovery
  ? 'Meteor-City-La-Decouverte-720-770s-Kokoro-EN'
  : forestSearch
  ? 'Meteor-City-La-Foret-Sous-La-Pluie-670-720s-Kokoro-EN'
  : searchCall
  ? 'Meteor-City-L-Appel-Aux-Recherches-620-670s-Kokoro-EN'
  : absence
  ? 'Meteor-City-L-Absence-De-Salassa-570-620s-Kokoro-EN'
  : dream
  ? 'Meteor-City-Le-Reve-De-La-Troupe-520-570s-Kokoro-EN'
  : beginnings
  ? 'Meteor-City-Les-Debuts-De-La-Troupe-470-520s-Kokoro-EN'
  : courtyardAfter
  ? 'Meteor-City-Apres-La-Projection-420-470s-Kokoro-EN'
  : finale
  ? 'Meteor-City-Victoire-Des-Power-Cleaners-400-420s-Kokoro-EN'
  : reprise
  ? 'Meteor-City-La-Mission-En-Direct-380-400s-Kokoro-EN'
  : resumption
  ? 'Meteor-City-La-Reprise-De-La-Mission-360-380s-Kokoro-EN'
  : liveDub
  ? 'Meteor-City-Kuroro-Prend-Le-Micro-340-360s-V2-Kokoro-EN'
  : breakdown
    ? 'Meteor-City-La-Panne-De-La-Projection-320-340s-Kokoro-EN'
    : projection
      ? 'Meteor-City-L-Allumage-Du-Projecteur-300-320s-Kokoro-EN'
      : intervention
        ? 'Meteor-City-Salassa-Prend-La-Main-280-300s-V2-Kokoro-EN'
        : screening
          ? 'Meteor-City-Le-Jour-De-La-Projection-260-280s-Kokoro-EN'
          : recording
            ? 'Meteor-City-Avant-Le-Premier-Enregistrement-240-260s-V2-Kokoro-EN'
            : cometReturn
              ? 'Meteor-City-Retour-A-La-Comete-220-240s-V2-Kokoro-EN'
              : firstScript
                ? 'Meteor-City-Le-Premier-Scenario-200-220s-V2-Kokoro-EN'
                : invitation
                  ? 'Meteor-City-Le-Rendez-Vous-Du-Dimanche-180-200s-V2-Kokoro-EN'
                  : rangers
                    ? 'Meteor-City-Les-Clean-Rangers-160-180s-V2-Kokoro-EN'
                    : playback
                      ? 'Meteor-City-La-Premiere-Lecture-140-160s-Kokoro-EN'
                      : oath
                        ? pledge
                        : rizole
                          ? priest
                          : secondTape
                            ? church
                            : bikeArrival
                              ? bike
                              : confrontation
                                ? next
                                : continuation
                                  ? follow
                                  : flashback
                                    ? first
                                    : 'Chapitre-395-Ouverture-Tour'
const locale = { suffix: 'en', track: 'eng' }
const preview = process.argv.includes('--stills')
const width = preview ? 960 : 1280
const scratch = await mkdtemp(path.join(os.tmpdir(), 'formation-395-tour-'))

function run(program, args) {
  return spawn(program, args, { stdio: ['pipe', 'inherit', 'inherit'] })
}

async function mix() {
  const source = flashback ? 'formation_395_flashback_sound.py' : 'formation_395_tour_sound.py'
  const sharedPython = '/tmp/black-whale-level-zero-tts/env/bin/python'
  const voicePython =
    process.env.KOKORO_PYTHON ?? (existsSync(sharedPython) ? sharedPython : 'python3')
  const proc = run(flashback ? voicePython : 'python3', [
    path.join(web, 'demos/sarasa', source),
    scratch,
    ...(segment ? [segment[2]] : []),
  ])
  assert.equal((await once(proc, 'close'))[0], 0, 'Guide track synthesis failed')
  return JSON.parse(await readFile(path.join(scratch, 'mouth.json'), 'utf8'))
}

async function frames(page, indices) {
  const data = await page.evaluate(
    (batch) => batch.map((index) => window.tour395.jpeg(index)),
    indices,
  )
  return data.map((image) => Buffer.from(image, 'base64'))
}

async function renderStills(page) {
  const openingMarks = [0.0, 1.8, 3.9, 6.2, 8.2, 9.75, 10.1, 11.85, 12.33, 13.45, 15.45, 18.0, 19.5]
  const continuationMarks = [
    0, 13.12, 14.49, 15.04, 15.17, 15.29, 15.42, 15.55, 15.68, 15.86, 15.99, 16.13, 16.34, 16.46,
    16.58, 16.94, 17.65, 19.5,
  ]
  const shipMarks = [1, 2.3, 4.7, 5.3, 6.35, 7.8, 8.6, 10.2, 12.05, 13.2, 14.8, 16.25, 18.2, 19.7]
  const confrontationMarks = [
    0, 0.68, 1.28, 1.63, 1.96, 2.25, 2.56, 2.92, 3.08, 3.7, 4.77, 5.79, 6.125, 6.42, 6.85, 7.04,
    7.19, 7.27, 7.38, 7.49, 7.59, 7.7, 7.79, 7.92, 8.04, 8.16, 8.24, 8.39, 8.5, 8.67, 9.6, 11.69,
    13.61, 15.26, 17.12, 19.56,
  ]
  const bikeMarks = [
    0, 0.83, 1.15, 2.49, 2.81, 3.26, 3.61, 3.91, 4.12, 4.39, 4.97, 5.57, 6.05, 6.31, 6.78, 7.16,
    7.61, 8.31, 8.85, 9.38, 9.65, 10.77, 12.02, 12.33, 12.54, 12.73, 13.03, 14.19, 15.36, 16.23,
    17.39, 18.4, 19.55,
  ]
  const secondTapeMarks = [
    0, 0.96, 1.77, 2.51, 2.84, 3.18, 3.52, 4.12, 4.53, 5.19, 5.61, 6.43, 7.24, 7.69, 8.32, 8.89,
    10.1, 10.66, 11.77, 12.22, 12.62, 13.46, 13.69, 14.19, 14.9, 15.18, 16.56, 17.73, 18.59, 19.64,
  ]
  const rizoleMarks = [
    0, 0.53, 0.94, 1.65, 2.42, 3.09, 3.63, 4.77, 5.84, 6.42, 6.89, 8.18, 9.84, 10.63, 11.33, 11.68,
    13.36, 14.69, 15.92, 16.7, 17.26, 18.42, 19.68,
  ]
  const oathMarks = [
    0, 0.96, 2.26, 2.98, 3.86, 4.77, 5.61, 6.62, 7.82, 8.67, 9.95, 10.96, 12.38, 12.77, 13.46,
    14.45, 14.96, 15.58, 16.65, 17.12, 17.88, 18.59, 18.95, 19.35, 19.85,
  ]
  const playbackMarks = [
    0, 0.65, 1.58, 2.38, 3.32, 3.85, 4.59, 5.64, 5.92, 6.45, 7.02, 7.37, 8.24, 9.36, 10.48, 11.31,
    12.58, 13.5, 13.97, 14.6, 15.46, 16.75, 17.92, 18.64, 19.71,
  ]
  const rangerMarks = [
    0.13, 0.87, 1.49, 1.78, 2.16, 2.65, 3.19, 3.67, 4.22, 4.64, 5.86, 7.61, 8.26, 8.74, 9.24, 9.83,
    10.29, 11.28, 11.71, 12.22, 13.41, 13.82, 14.43, 15.58, 15.85, 16.61, 17.63, 18.49, 18.9, 19.24,
    19.74,
  ]
  const invitationMarks = [
    0.05, 0.86, 1.72, 1.94, 2.26, 2.55, 2.81, 3.33, 3.75, 4.08, 4.44, 4.87, 5.29, 5.71, 6.0, 6.12,
    6.23, 6.4, 6.54, 6.67, 6.82, 7.04, 7.2, 7.49, 7.63, 8.18, 9.06, 9.75, 10.48, 14.64, 15.26,
    15.43, 15.57, 15.66, 15.74, 15.82, 15.9, 15.98, 16.05, 16.15, 16.28, 16.46, 17.5, 19.33,
  ]
  const firstScriptMarks = [
    0.1, 0.48, 0.82, 1.36, 1.99, 2.4, 2.71, 2.92, 3.18, 3.46, 3.81, 4.24, 4.48, 4.92, 5.41, 5.91,
    6.22, 6.59, 6.95, 7.39, 7.84, 8.12, 8.26, 8.33, 9.64, 10.54, 10.88, 11.15, 11.84, 12.38, 13.62,
    14.43, 16.2, 17.99, 19.61,
  ]
  const cometReturnMarks = [
    0.1, 0.5, 0.98, 1.65, 2.45, 2.8, 3.19, 3.71, 4.24, 4.88, 5.41, 5.94, 6.48, 6.71, 7.62, 8.44,
    9.22, 10.02, 10.86, 11.57, 12.22, 13.2, 13.53, 14.28, 14.94, 15.66, 16.1, 16.38, 17.02, 17.51,
    18.35, 19.18, 19.84,
  ]
  const recordingMarks = [
    0.1, 5.84, 6.51, 9.5, 11.27, 13.35, 14.56, 14.84, 14.96, 15.04, 15.14, 15.23, 15.39, 15.58,
    15.76, 15.97, 16.23, 16.5, 16.82, 17.14, 17.42, 17.72, 18.06, 18.39, 18.86, 19.14, 19.78,
  ]
  const screeningMarks = [
    0, 0.61, 1.54, 2.25, 3.48, 4.77, 5.2, 6.38, 7.62, 8.74, 9.91, 10.58, 11.76, 12.92, 13.62, 14.05,
    14.43, 14.89, 15.03, 15.44, 16.22, 17.22, 18.18, 19.42,
  ]
  const interventionMarks = [
    0, 0.62, 1.5, 2.42, 3.14, 3.6, 4.29, 4.99, 5.8, 6.51, 7.58, 8.28, 8.89, 9.44, 10.28, 11.38,
    12.22, 12.81, 13.42, 14.02, 15.22, 16.25, 17.12, 17.82, 18.81, 19.7,
  ]
  const projectionMarks = [0, 0.76, 1.88, 3.28, 5.42, 6.36, 7.6, 9.3,
    10.83, 12.32, 13.94, 14.72, 15.65, 16.67, 17.78, 19.2]
  const marks = founding ? [.1, 3.7, 7.1, 10.8, 15.9, 18.6, 23.8, 27.1, 31.7, 37.5, 41.45, 44.8, 48.8]
    : leadership ? [.25, 4.80, 8.90, 12.30, 17.20, 23.50, 29.65, 33.25, 39.05, 44.20, 49.70]
    : troupeDecision ? [.20, 2.80, 8.60, 11.10, 15.65, 19.70, 23.70, 28.62, 31.32, 36.88, 42.30, 48.80]
    : threeYears ? [.6, 3.2, 5.2, 7.8, 9.55, 11.6, 13.95, 16.6, 19.56, 23.8, 27.1, 31.1, 34.8, 36.3, 39.6, 43.1, 49.6]
    : vigil ? [.6, 3.2, 6.7, 9.2, 12.5, 15.9, 18.7, 22.8, 26.4, 28.6, 29.8, 33.6, 38.2, 41.3, 44.6, 49.3]
    : discovery ? [.6, 2.3, 3.9, 4.5, 5.3, 7.6, 10.1, 12.4, 15.3, 20.4, 22.9, 26.0, 29.5, 34.8, 39.4, 43.0, 46.2, 49.0]
    : forestSearch ? [.7, 3.5, 6.7, 9.55, 12.2, 16, 19.3, 21.4, 24.05, 26.9, 29.7, 31.7, 33.6, 35.5, 38.7, 42.2, 45.4, 49.1]
    : searchCall ? [.4, 2.8, 4.7, 7.4, 10.1, 14.4, 18.8, 22.9, 27.1, 31.5, 34.8, 37.2, 40.6, 45, 47, 48.6, 49.6]
    : absence ? [.7, 2.8, 4.9, 7.8, 11.1, 13.2, 16.4, 20.8, 23.7, 26.0, 28.1, 31.3, 34.8, 39.3, 42.6, 45.1, 48.5]
    : dream ? [.7, 1.8, 4.7, 6.7, 9.6, 12.9, 16.9, 19.8, 23.7, 25.9, 30.2, 34.7, 36.3, 38.0, 41.1, 44.6, 47.35, 49.5]
    : beginnings ? [0.8, 2.8, 5.3, 7.4, 8.7, 10.2, 12.1, 14.4, 16.8, 19.5, 23.9, 27.1, 30.6, 34.6, 38.8, 41.1, 44.6, 47.15, 49.4]
    : courtyardAfter ? [1.4, 4.7, 7.8, 10.1, 12.35, 15.92, 18.75, 22.95, 25.9, 29.8, 33.25, 35.05, 39.05, 42.8, 44.8, 47.15, 49.25]
    : finale ? [0.7, 2.45, 4.95, 7.3, 8.86, 10.1, 11.6, 12.9, 14.7, 17.45, 19.55]
    : reprise ? [0.65, 1.65, 2.67, 3.64, 4.65, 7.3, 10.1, 13.45, 15.6, 17.72, 19.62]
    : resumption ? [0.7, 1.8, 3.4, 5.2, 6.7, 8.3, 9.8, 11.6, 13.9, 15.4, 17.2, 19.3]
    : liveDub
    ? liveDubMarks
    : breakdown
      ? breakdownMarks
      : projection
        ? projectionMarks
        : intervention
          ? interventionMarks
          : screening
            ? screeningMarks
            : recording
              ? recordingMarks
              : cometReturn
                ? cometReturnMarks
                : firstScript
                  ? firstScriptMarks
                  : invitation
                    ? invitationMarks
                    : rangers
                      ? rangerMarks
                      : playback
                        ? playbackMarks
                        : oath
                          ? oathMarks
                          : rizole
                            ? rizoleMarks
                            : secondTape
                              ? secondTapeMarks
                              : bikeArrival
                                ? bikeMarks
                                : confrontation
                                  ? confrontationMarks
                                  : continuation
                                    ? continuationMarks
                                    : flashback
                                      ? openingMarks
                                      : shipMarks
  const images = await frames(
    page,
    marks.map((mark) => Math.round(mark * 24)),
  )
  const directory = path.join(
    output,
    founding ? 'meteor-city-poids-du-choix-reperage'
      : leadership ? 'meteor-city-premier-chef-reperage'
      : troupeDecision ? 'meteor-city-choix-de-la-troupe-reperage'
      : threeYears ? 'meteor-city-trois-ans-reperage'
      : vigil ? 'meteor-city-veillee-salassa-reperage'
      : discovery ? 'meteor-city-decouverte-reperage'
      : forestSearch ? 'meteor-city-foret-sous-la-pluie-reperage'
      : searchCall ? 'meteor-city-appel-recherches-reperage'
      : absence ? 'meteor-city-absence-salassa-reperage'
      : dream ? 'meteor-city-reve-troupe-reperage'
      : beginnings ? 'meteor-city-debuts-troupe-reperage'
      : courtyardAfter ? 'meteor-city-apres-projection-reperage'
      : finale ? 'meteor-city-victoire-reperage'
      : reprise ? 'meteor-city-mission-en-direct-reperage'
      : resumption ? 'meteor-city-reprise-mission-reperage'
      : liveDub
      ? 'meteor-city-kuroro-prend-le-micro-v2-reperage'
      : breakdown
        ? 'meteor-city-panne-projection-reperage'
        : projection
          ? 'meteor-city-allumage-du-projecteur-reperage'
          : intervention
            ? 'meteor-city-salassa-prend-la-main-v2-reperage'
            : screening
              ? 'meteor-city-jour-projection-reperage'
              : recording
                ? 'meteor-city-avant-enregistrement-v2-reperage'
                : cometReturn
                  ? 'meteor-city-retour-comete-v2-reperage'
                  : firstScript
                    ? 'meteor-city-premier-scenario-v2-reperage'
                    : invitation
                      ? 'meteor-city-rendez-vous-dimanche-v2-reperage'
                      : rangers
                        ? 'meteor-city-clean-rangers-v2-reperage'
                        : playback
                          ? 'meteor-city-premiere-lecture-reperage'
                          : oath
                            ? 'meteor-city-serment-v2-reperage'
                            : rizole
                              ? 'meteor-city-rizole-reperage'
                              : secondTape
                                ? 'meteor-city-seconde-cassette-v2-reperage'
                                : bikeArrival
                                  ? 'meteor-city-moto-v3-reperage'
                                  : confrontation
                                    ? 'meteor-city-face-a-face-v5-reperage'
                                    : flashback
                                      ? continuation
                                        ? 'meteor-city-uvo-v5-reperage'
                                        : 'meteor-city-survol-reperage'
                                      : 'ouverture-395-reperage',
  )
  await mkdir(directory, { recursive: true })
  await Promise.all(
    images.map((image, index) =>
      writeFile(path.join(directory, `plan-${marks[index].toFixed(2)}.jpg`), image),
    ),
  )
}

async function encode(page, { fps, duration }) {
  const video = path.join(output, stem + '.mp4')
  const srt = path.join(scratch, `${stem}.${locale.suffix}.srt`)
  const pending = path.join(output, '.' + stem + '.' + process.pid + '.mp4')
  const proc = run('ffmpeg', [
    '-v',
    'error',
    '-f',
    'image2pipe',
    '-c:v',
    'mjpeg',
    '-framerate',
    String(fps),
    '-i',
    'pipe:0',
    '-i',
    path.join(scratch, 'sound.wav'),
    '-i',
    srt,
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-map',
    '2:s:0',
    '-t',
    String(duration),
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '17',
    '-pix_fmt',
    'yuv420p',
    '-threads',
    '6',
    '-af',
    'loudnorm=I=-18:TP=-2:LRA=7',
    '-ar',
    '48000',
    '-c:a',
    'aac',
    '-b:a',
    '160k',
    '-c:s',
    'mov_text',
    '-metadata:s:a:0',
    `language=${locale.track}`,
    '-metadata:s:s:0',
    `language=${locale.track}`,
    '-movflags',
    '+faststart',
    pending,
  ])
  const done = once(proc, 'close')
  proc.stdin.on('error', () => {})
  try {
    await capture(page, { proc, count: fps * duration })
    proc.stdin.end()
    assert.equal((await done)[0], 0, 'MP4 encode failed')
    await rename(pending, video)
    await rename(srt, path.join(output, `${stem}.${locale.suffix}.srt`))
    process.stdout.write(video + '\n')
  } finally {
    proc.stdin.end()
    await done
    await rm(pending, { force: true })
  }
}

async function capture(page, { proc, count }) {
  for (let first = 0; first < count; first += 12) {
    const indices = Array.from({ length: Math.min(12, count - first) }, (_, index) => first + index)
    for (const image of await frames(page, indices)) {
      assert.equal(proc.exitCode, null, 'MP4 encode stopped')
      if (!proc.stdin.write(image)) await once(proc.stdin, 'drain')
    }
    if (first % 96 === 0) process.stdout.write(`Image ${first}/${count}\n`)
  }
}

async function startServer() {
  const server = await createServer({
    root: web,
    configFile: false,
    publicDir: false,
    css: { postcss: { plugins: [] } },
    cacheDir: path.join(scratch, 'vite'),
    resolve: { alias: { $lib: path.join(web, 'src/lib') } },
    optimizeDeps: { entries: [demo] },
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    logLevel: 'error',
  })
  return server.listen()
}

async function captureFilm(server, mouth, cleanersAtlas) {
  const browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    const page = await browser.newPage({ viewport: { width, height: (width * 9) / 16 } })
    const errors = []
    page.on('pageerror', (error) => {
      errors.push(error.message)
      process.stderr.write(error.stack + '\n')
    })
    const origin = `http://127.0.0.1:${server.httpServer.address().port}`
    const start = segment ? `&start=${segment[1]}` : ''
    await page.goto(`${origin}/${demo}?capture&width=${width}${start}`)
    await page.waitForFunction(() => window.tour395, undefined, { timeout: 15_000 })
    if (cleanersAtlas) await page.evaluate((atlas) => window.tour395.cleanersAtlas(atlas), cleanersAtlas)
    await page.evaluate((values) => window.tour395.mouth(values), mouth)
    const timing = await page.evaluate(() => ({
      fps: window.tour395.fps,
      duration: window.tour395.duration,
    }))
    assert.equal(timing.fps * timing.duration, mouth.length)
    if (preview) await renderStills(page)
    else await encode(page, timing)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

let server
try {
  await mkdir(output, { recursive: true })
  const cleanersAtlas = rangers || invitation || recording || screening || projection || breakdown || reprise || finale || beginnings
    ? await prepareCleanersReel({ sources: path.join(web, '../../output/sarasa'), scratch,
      projection, breakdown, reprise, finale, beginnings, useOrangeTake: recording || screening })
    : null
  const mouth = await mix()
  server = await startServer()
  await captureFilm(server, mouth, cleanersAtlas)
} finally {
  await server?.close()
  await rm(scratch, { recursive: true, force: true })
}
