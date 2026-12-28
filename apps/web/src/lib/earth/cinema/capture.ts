export function format() {
  if (typeof MediaRecorder === 'undefined') return
  return ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find((m) =>
    MediaRecorder.isTypeSupported(m),
  )
}
export type Clip = { url: string; extension: string }
export function record(canvas: HTMLCanvasElement, done: (clip?: Clip) => void) {
  const type = format()
  if (!type || !canvas.captureStream) throw Error('Recording unavailable')
  const stream = canvas.captureStream(30)
  const close = () => stream.getTracks().forEach((t) => t.stop())
  const chunks: Blob[] = []
  let canceled = false,
    failed = false
  try {
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8000000 })
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data)
    }
    recorder.onerror = () => {
      failed = true
      close()
    }
    recorder.onstop = () => {
      close()
      if (canceled) return
      if (failed || !chunks.length) return done()
      const blob = new Blob(chunks, { type: recorder.mimeType || type })
      done({ url: URL.createObjectURL(blob), extension: type.includes('webm') ? 'webm' : 'mp4' })
    }
    recorder.start(1000)
    return (discard = false) => {
      canceled = discard
      if (recorder.state !== 'inactive') recorder.stop()
      close()
    }
  } catch (error) {
    close()
    throw error
  }
}
