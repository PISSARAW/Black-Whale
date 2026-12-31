import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const workspace = path.resolve(web, '../..')
const destination = path.join(workspace, 'output', 'black-whale-manga')
const scratch = await mkdtemp(path.join(tmpdir(), 'black-whale-manga-'))
const stillsOnly = process.argv.includes('--stills')
const pilot = process.argv.includes('--pilot')
const fullFilm = process.argv.includes('--film')
const gangway = process.argv.includes('--gangway')
const hatsu = process.argv.includes('--hatsu-track')
const filmOutput = process.argv.find((arg) => arg.startsWith('--film-output='))?.split('=')[1]
const secondsPerPanel = 2.5
const server = await createServer({
  configFile: false,
  root: web,
  cacheDir: path.join(scratch, 'vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  server: { host: '127.0.0.1', port: 0, fs: { allow: [workspace] }, hmr: false, watch: null },
  logLevel: 'error',
})

function escapeHtml(text) {
  return String(text).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  )
}

function gallery(panels) {
  const cases = panels
    .map(({ id, title, page, reference }, index) => {
      const name = escapeHtml(title)
      const source = `Chapitre ${id.slice(0, 3)} · p. ${escapeHtml(page)}`
      const time = Math.floor(index * secondsPerPanel)
      return `
    <figure>
      <a href="cases/${id}.jpg"><img src="cases/${id}.jpg" width="1280" height="720" loading="lazy" alt="${name}"></a>
      <figcaption>
        <h2>${name}</h2>
        <a href="${escapeHtml(reference)}">${source}</a>
        ${stillsOnly ? '' : `<a href="#montage" data-time="${index * secondsPerPanel}"> · ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')} dans le montage</a>`}
      </figcaption>
    </figure>`
    })
    .join('')
  return `<!doctype html>
<html lang="fr">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Le Black Whale dans le manga</title>
<style>
  :root { color-scheme: dark; font-family: system-ui, sans-serif; background: #131516; color: #e8e7e1 }
  body { max-width: 76rem; margin: auto; padding: 2rem clamp(1rem, 4vw, 2.5rem) 4rem }
  h1 { font-size: clamp(1.7rem, 4vw, 2.6rem); font-weight: 580; margin: 0 0 .45rem }
  header p { color: #bbbbb4; margin: 0 0 1.4rem }
  video { width: 100%; aspect-ratio: 16 / 9; background: #080808; display: block; margin-bottom: 2rem }
  main { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%, 20rem),1fr)); gap: 1.6rem 1rem }
  figure { margin: 0 }
  img { width: 100%; height: auto; display: block }
  h2 { font-size: 1rem; font-weight: 620; margin: .55rem 0 .2rem }
  a { color: #c5d3e2; text-underline-offset: .15em; font-size: .9rem }
</style>
<header>
  <h1>Le Black Whale dans le manga</h1>
  <p>${panels.length} reconstitutions des vues du navire, classées par chapitre.</p>
</header>
${stillsOnly ? '' : '<video controls id="montage" preload="metadata" playsinline src="black-whale-manga.mp4" poster="cases/378-houle.jpg"></video>'}
<main>${cases}</main>
<script>
  const video = document.querySelector('video')
  for (const link of document.querySelectorAll('[data-time]')) {
    link.addEventListener('click', () => {
      const seek = () => { video.currentTime = Number(link.dataset.time) }
      if (video.readyState) seek()
      else video.addEventListener('loadedmetadata', seek, { once: true })
      void video.play().catch(() => {})
    })
  }
</script>
</html>`
}

function startVideoEncoder(movie, fps, pathToVideo) {
  const audioArgs = movie.audio
    ? [
        '-i',
        movie.audio,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-af',
        movie.gain,
        '-c:a',
        'aac',
        '-b:a',
        '224k',
        '-ar',
        '48000',
        '-shortest',
        '-metadata',
        `title=${movie.title}`,
      ]
    : ['-an']
  return spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      ...audioArgs,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '20',
      '-movflags',
      '+faststart',
      pathToVideo,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
}
async function renderFrames(page, { panelCount, fps }, movie) {
  const pathToVideo = path.join(scratch, movie.name)
  const ffmpeg = startVideoEncoder(movie, fps, pathToVideo)
  const finished = once(ffmpeg, 'close')
  ffmpeg.stdin.on('error', () => ffmpeg.kill())
  const frames = Math.round(fps * (movie.seconds ?? secondsPerPanel))
  function reportFrame(first) {
    if (movie.full && first > 0 && first % (20 * fps) === 0) {
      console.log(`Image · ${first / fps}/${movie.seconds} s`)
    }
  }
  try {
    for (let index = 0; index < panelCount; index++) {
      for (let first = 0; first < frames; first += 5) {
        reportFrame(first)
        const batch = await page.evaluate(
          ({ index, first, count, audio, full, landing }) => {
            const capture = window.mangaCapture
            return Array.from({ length: count }, (_, n) => {
              const time = (first + n) / capture.fps
              if (landing) return capture.gangwayJpeg(time)
              return audio ? capture.pilotJpeg(time, full) : capture.jpeg(index, time)
            })
          },
          {
            index,
            first,
            count: Math.min(5, frames - first),
            audio: Boolean(movie.audio),
            full: Boolean(movie.full),
            landing: Boolean(movie.landing),
          },
        )
        for (const frame of batch) {
          await new Promise((resolve, reject) => {
            ffmpeg.stdin.write(Buffer.from(frame, 'base64'), (err) =>
              err ? reject(err) : resolve(),
            )
          })
        }
      }
      if ((index + 1) % 5 === 0) console.log(`Montage : ${index + 1}/${panelCount}`)
    }
    ffmpeg.stdin.end()
    const [status] = await finished
    if (status !== 0) throw new Error(`FFmpeg exited with status ${status}`)
    return pathToVideo
  } finally {
    if (ffmpeg.exitCode === null) ffmpeg.kill()
  }
}

async function renderStills(page, panels) {
  const folder = path.join(destination, 'cases')
  await mkdir(folder, { recursive: true })
  for (const [index, panel] of panels.entries()) {
    const jpeg = await page.evaluate((position) => window.mangaCapture.jpeg(position, 0), index)
    await writeFile(path.join(folder, `${panel.id}.jpg`), Buffer.from(jpeg, 'base64'))
  }
}

async function makeFilm(page, timing, errors) {
  const audio = path.join(scratch, 'traversee.wav')
  const composer = fullFilm ? 'black-whale-film-audio.py' : 'black-whale-pilot-audio.py'
  const process = spawn('python3', [path.join(web, 'scripts', composer), audio], {
    stdio: 'inherit',
  })
  const [status] = await once(process, 'close')
  if (status !== 0) throw new Error(`La bande-son a échoué (${status}).`)
  const movie = {
    name: fullFilm
      ? path.basename(filmOutput || 'black-whale-la-traversee.mp4')
      : 'black-whale-depart-essai.mp4',
    title: fullFilm ? 'Black Whale — La Traversée' : 'Black Whale — Départ',
    seconds: fullFilm ? timing.filmDuration : timing.pilotDuration,
    gain: fullFilm ? 'volume=-0.7dB' : 'volume=-1.6dB',
    audio,
    full: fullFilm,
  }
  console.log(`Rendu · ${movie.seconds} s · ${movie.title}`)
  const video = await renderFrames(page, { ...timing, panelCount: 1 }, movie)
  if (errors.length) throw new Error(errors.join('\n'))
  await mkdir(destination, { recursive: true })
  const target = path.join(destination, movie.name)
  await rename(video, target)
  console.log(target)
}

async function makeArchive(page, timing, errors) {
  await renderStills(page, timing.panels)
  if (errors.length) throw new Error(errors.join('\n'))
  if (!stillsOnly) {
    const name = 'black-whale-manga.mp4'
    const video = await renderFrames(
      page,
      { ...timing, panelCount: timing.panels.length },
      { name },
    )
    if (errors.length) throw new Error(errors.join('\n'))
    await rename(video, path.join(destination, name))
  }
  await writeFile(path.join(destination, 'index.html'), gallery(timing.panels))
  console.log(`${timing.panels.length} cases · ${destination}`)
}

async function renderHatsuTracks(page, fps, errors) {
  const film = JSON.parse(await readFile(path.join(web, 'demos/black-whale-voyage/film.json')))
  for (const [subject, panel, name] of [
    ['boat', '383-distance', 'la-traversee-hatsu'],
    ['ship', '378-houle', 'la-traversee-hatsu-navire'],
  ]) {
    const index = film.shots.findIndex((shot) => shot.panel === panel)
    const start = film.shots.slice(0, index).reduce((total, shot) => total + shot.seconds, 0)
    const seconds = film.shots[index].seconds
    const frames = []
    for (let first = 0; first < seconds * fps; first += 12) {
      frames.push(
        ...(await page.evaluate(
          ({ start, first, count, subject }) => {
            const capture = window.mangaCapture
            return Array.from({ length: count }, (_, n) =>
              capture.hatsuFrame(start + (first + n) / capture.fps, subject),
            )
          },
          { start, first, count: Math.min(12, seconds * fps - first), subject },
        )),
      )
    }
    if (errors.length) throw new Error(errors.join('\n'))
    await writeFile(
      path.join(web, 'static/voyage', `${name}.json`),
      JSON.stringify({ fps, frames }),
    )
  }
}

let browser
try {
  await server.listen()
  browser = await chromium.launch({
    channel: 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(
    `http://127.0.0.1:${server.httpServer.address().port}/demos/black-whale-voyage/manga.html`,
  )
  await page
    .waitForFunction(() => window.mangaCapture, null, { timeout: 30000 })
    .catch((error) => {
      throw new Error(errors.join('\n') || error.message)
    })
  const timing = await page.evaluate(() => ({
    panels: window.mangaCapture.panels,
    fps: window.mangaCapture.fps,
    pilotDuration: window.mangaCapture.pilotDuration,
    filmDuration: window.mangaCapture.filmDuration,
    gangwayDuration: window.mangaCapture.gangwayDuration,
  }))
  if (hatsu) {
    await renderHatsuTracks(page, timing.fps, errors)
  } else if (gangway) {
    const name = 'traversee-passerelle.mp4'
    const video = await renderFrames(
      page,
      { panelCount: 1, fps: timing.fps },
      { name, seconds: timing.gangwayDuration, landing: true },
    )
    if (errors.length) throw new Error(errors.join('\n'))
    await mkdir(destination, { recursive: true })
    await rename(video, path.join(destination, name))
  } else if (pilot || fullFilm) await makeFilm(page, timing, errors)
  else await makeArchive(page, timing, errors)
} finally {
  await browser?.close()
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
