import { record, type Clip } from '$lib/earth/cinema/capture'
import { Player } from './player.svelte'
import { feeds } from './feeds'
import type { ArchiveReader } from './reader'
import type { Frame } from './model'
import { renderer } from './render'

type Options = { height: number; signal: AbortSignal; progress: (n: number) => void }
function makeProject(p: Player) {
  const copy = new Player(p.entries, {
    index: 0,
    scope: 'movie',
    allow: p.allow,
    query: new URLSearchParams(),
  })
  copy.shots = p.shots.slice()
  return copy
}
async function prepare(project: Player, source: ArchiveReader, signal: AbortSignal) {
  const frames: Frame[] = []
  for (const [i, shot] of project.shots.entries()) {
    signal.throwIfAborted()
    project.openShot(i)
    const frame = await source.forExport(project.index, shot.observer, signal)
    if (feeds(project, frame).every((f) => f.kind === 'uncertain')) throw Error('Unavailable shot')
    frames.push(frame)
  }
  return frames
}
function film(project: Player, frames: Frame[], height: number) {
  const size = { width: Math.round((height * 16) / 9), height }
  const canvas = document.createElement('canvas')
  const gl = renderer(canvas, size)
  const { length } = project.ruler
  let last = -1
  function draw(at: number) {
    project.seek(at)
    const frame = frames[project.take]
    if (last !== project.take) {
      gl.change(feeds(project, frame), !!frame.nen)
      last = project.take
    }
    gl.draw(
      {
        hour: frame.hour,
        progress: project.progress,
        time: (project.index + project.progress) * 4,
        rig: project.angle,
        reduced: false,
      },
      project.camera,
      project.mode === 'overview',
    )
  }
  return { draw, canvas, length, destroy: gl.destroy }
}
function capture(movie: ReturnType<typeof film>, options: Options) {
  return new Promise<Clip>((resolve, reject) => {
    const { signal, progress } = options
    let token = 0,
      start = 0,
      last = -1,
      stopping = false
    const release = () => {
      cancelAnimationFrame(token)
      signal.removeEventListener('abort', cancel)
      document.removeEventListener('visibilitychange', visibility)
    }
    function cancel() {
      release()
      stop(true)
      reject(new DOMException('Canceled', 'AbortError'))
    }
    function visibility() {
      if (document.hidden) cancel()
    }
    function done(clip?: Clip) {
      release()
      if (clip) resolve(clip)
      else reject(Error('Empty movie'))
    }
    function frame(now: number) {
      if (!start) start = now
      const t = Math.min(movie.length, (now - start) / 1000)
      if (stopping) {
        stop()
        return
      }
      if (t - last >= 1 / 30 || t === movie.length) {
        try {
          movie.draw(t)
        } catch {
          stop(true)
          done()
          return
        }
        progress(t / movie.length)
        last = t
      }
      stopping = t >= movie.length
      token = requestAnimationFrame(frame)
    }
    signal.throwIfAborted()
    movie.draw(0)
    const stop = record(movie.canvas, done)
    document.addEventListener('visibilitychange', visibility)
    signal.addEventListener('abort', cancel, { once: true })
    token = requestAnimationFrame(frame)
  })
}
export async function makeMovie(p: Player, source: ArchiveReader, options: Options) {
  const project = makeProject(p)
  const frames = await prepare(project, source, options.signal)
  options.signal.throwIfAborted()
  const movie = film(project, frames, options.height)
  try {
    return await capture(movie, options)
  } finally {
    movie.destroy()
  }
}
