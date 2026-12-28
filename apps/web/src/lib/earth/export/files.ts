export function svgFile(svg: string) {
  return new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
}
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
}
export async function png(svg: string, width: 1920 | 3840) {
  const url = URL.createObjectURL(
    svgFile(
      svg.replace(
        'width="1600" height="900"',
        'width="' + width + '" height="' + (width * 9) / 16 + '"',
      ),
    ),
  )
  const canvas = document.createElement('canvas')
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    canvas.width = width
    canvas.height = (width * 9) / 16
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('Canvas')
    ctx.drawImage(img, 0, 0, width, canvas.height)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error('PNG'))), 'image/png'),
    )
  } finally {
    URL.revokeObjectURL(url)
    canvas.width = canvas.height = 0
  }
}
