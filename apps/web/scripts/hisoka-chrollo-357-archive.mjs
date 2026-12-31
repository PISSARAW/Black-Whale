import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  archiveFile,
  archiveStills,
  h264,
  jpegFrames,
  output,
  run,
  stills,
  width,
} from './render-hisoka-chrollo-357.mjs'

async function encodePaintedArchive(page, take) {
  const { images, overlay, file } = take
  const encoder = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-c:v',
      'mjpeg',
      '-framerate',
      '24',
      '-i',
      'pipe:0',
      '-vf',
      'format=yuv420p',
      '-an',
      ...h264,
      file,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const finished = once(encoder, 'exit')
  try {
    for (let first = 0; first < images.length; first += 10) {
      const painted = await archiveStills(page, {
        images: images.slice(first, first + 10),
        first,
        overlay,
        span: images.length - 1,
      })
      for (const frame of painted)
        if (!encoder.stdin.write(Buffer.from(frame, 'base64'))) await once(encoder.stdin, 'drain')
    }
  } finally {
    encoder.stdin.end()
  }
  const [code] = await finished
  if (code) throw new Error(`Échec du compositing de ${file}`)
  const media = await readFile(file)
  await unlink(file)
  return media
}

async function encodeArchiveFrames(page, shot, { stdout, overlay, video }) {
  const frames = jpegFrames(stdout)
  if (frames.length !== shot.frames) throw new Error(`Extrait incomplet : ${shot.id}`)
  return video
    ? Buffer.from(
        await page.evaluate((task) => window.chapter357.encodeArchive(task), {
          images: frames,
          overlay,
        }),
        'base64',
      )
    : await encodePaintedArchive(page, {
        images: frames,
        overlay,
        file: path.join(output, `${shot.id}-fallback.h264`),
      })
}
export async function renderArchive(page, shot, { video, master }) {
  const { chapter, inFrame, sourceFrames, overlay } = shot.plate
  const original = archiveFile(chapter)
  const duration = (frame) => (frame / 24).toFixed(8)
  const base = ['-nostdin', '-v', 'error', '-xerror', '-y']
  const image = `drawbox=x=0:y=ih*0.924:w=iw:h=ih*0.076:color=0x020203:t=fill,scale=${width}:-2`
  const pace =
    sourceFrames === undefined
      ? ''
      : `trim=end_frame=${sourceFrames},setpts=PTS*${shot.frames / sourceFrames},fps=24,tpad=stop=3:stop_mode=clone,`
  const thumb = path.join(output, `${shot.id}.jpg`)
  await run('ffmpeg', [
    ...base,
    '-ss',
    duration(inFrame + Math.floor((sourceFrames ?? shot.frames) * 0.57)),
    '-i',
    original,
    '-frames:v',
    '1',
    '-vf',
    image,
    '-q:v',
    '2',
    thumb,
  ])
  if (overlay) {
    const images = [(await readFile(thumb)).toString('base64')]
    const [painted] = await archiveStills(page, {
      images,
      overlay,
      first: Math.floor(shot.frames * 0.57),
      span: shot.frames - 1,
    })
    await writeFile(thumb, Buffer.from(painted, 'base64'))
  }
  if (stills) return
  const format = video || overlay ? ['-c:v', 'mjpeg', '-q:v', '2', '-f', 'image2pipe'] : h264
  const { stdout } = await run(
    'ffmpeg',
    [
      ...base,
      '-ss',
      duration(inFrame),
      '-i',
      original,
      '-map',
      '0:v:0',
      '-an',
      '-frames:v',
      String(shot.frames),
      '-vf',
      `${pace}${image},format=yuv420p`,
      '-r',
      '24',
      ...format,
      'pipe:1',
    ],
    { encoding: 'buffer', maxBuffer: 24 * 1024 * 1024 },
  )
  let encoded = stdout
  if (video || overlay) {
    encoded = await encodeArchiveFrames(page, shot, { stdout, overlay, video })
  }
  if (master) await master.feed(encoded)
  else await writeFile(path.join(output, `${shot.id}.h264`), encoded)
}
