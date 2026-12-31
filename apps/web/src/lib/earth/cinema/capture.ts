export function format() {
  if (typeof MediaRecorder === 'undefined') return
  return ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find((m) =>
    MediaRecorder.isTypeSupported(m),
  )
}
export type Clip = { url: string; extension: string }
export function record(canvas: HTMLCanvasElement, done: (clip?: Clip) => void) {
  const type = format()
  if (!type || !canvas.captureStream) throw Error('Recording unavailable')
  const stream = canvas.captureStream(30)
  let deadline: ReturnType<typeof setTimeout> | undefined
  function close() {
    clearTimeout(deadline)
    stream.getTracks().forEach((track) => track.stop())
  }
  const chunks: Blob[] = []
  let canceled = false,
    failed = false
  try {
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8000000 })
    function finish() {
      clearTimeout(deadline)
      deadline = undefined
      if (recorder.state !== 'inactive') recorder.stop()
    }
    recorder.ondataavailable = (e) => {
      if (!e.data.size) return
      chunks.push(e.data)
      if (deadline !== undefined) finish()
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
      // A short clip can end before the encoder delivers its first timeslice.
      // Keep the stream live through the final data event, with a bounded wait.
      if (discard || chunks.length || !recorder.requestData) return finish()
      if (recorder.state === 'inactive' || deadline !== undefined) return
      deadline = setTimeout(finish, 2000)
      recorder.requestData()
    }
  } catch (error) {
    close()
    throw error
  }
}
