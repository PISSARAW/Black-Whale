export type Framing = { vertical: boolean; zoom: number; focus: number }
export function frameRect(source: { width: number; height: number }, shot: Framing) {
  const aspect = shot.vertical ? 9 / 16 : 16 / 9
  const width = Math.min(source.width, source.height * aspect) / shot.zoom
  const height = width / aspect
  return { x: (source.width - width) * shot.focus, y: (source.height - height) / 2, width, height }
}

export function paintShot(target: HTMLCanvasElement, source: HTMLCanvasElement, shot: Framing) {
  const width = shot.vertical ? 720 : 1280
  if (target.width !== width || target.height !== (shot.vertical ? 1280 : 720)) {
    target.width = width
    target.height = shot.vertical ? 1280 : 720
  }
  const ctx = target.getContext('2d')
  if (!ctx) throw Error('NO_CANVAS')
  const rect = frameRect(source, shot)
  ctx.drawImage(source, rect.x, rect.y, rect.width, rect.height, 0, 0, target.width, target.height)
}

export function videoType() {
  if (
    typeof MediaRecorder === 'undefined' ||
    typeof HTMLCanvasElement === 'undefined' ||
    !HTMLCanvasElement.prototype.captureStream
  )
    return ''
  return (
    ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((type) =>
      MediaRecorder.isTypeSupported(type),
    ) ?? ''
  )
}

export function captureVideo(
  canvas: HTMLCanvasElement,
  mimeType: string,
  complete: (result: Blob | null) => void,
) {
  const stream = canvas.captureStream(30)
  const release = () => stream.getTracks().forEach((track) => track.stop())
  try {
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 })
    const chunks: Blob[] = []
    let finished = false
    function finish(success: boolean) {
      if (finished) return
      finished = true
      release()
      complete(
        success && chunks.length ? new Blob(chunks, { type: recorder.mimeType || mimeType }) : null,
      )
    }
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data)
    }
    recorder.onerror = () => finish(false)
    recorder.onstop = () => finish(true)
    recorder.start(1000)
    return (discard = false) => {
      if (discard) finish(false)
      if (recorder.state !== 'inactive') recorder.stop()
    }
  } catch (error) {
    release()
    throw error
  }
}
