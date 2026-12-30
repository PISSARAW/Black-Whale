/** Leave enough room to show both ends of a partial reading range. */
export function chapterTicks(length: number, width: number) {
  const ticks = Math.max(2, Math.floor(width / 58) + 1)
  const last = length - 1
  const gap = [1, 2, 5, 10, 20, 40, 80].find((n) => n >= last / (ticks - 1)) ?? length
  const points: number[] = []
  for (let i = 0; i < last; i += gap) points.push(i)
  if (points.length > 1 && ((last - points[points.length - 1]) * width) / length < 43) {
    points.pop()
  }
  return [...points, last]
}

export function eventScale(max: number, cumulative: boolean) {
  const steps = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100]
  const step = cumulative ? (steps.find((n) => n * 4 >= max) ?? Math.ceil(max / 4)) : 1
  const count = Math.max(1, Math.ceil(max / step))
  const ticks = Array.from({ length: count + 1 }, (_, i) => i * step)
  return { top: count * step, ticks: cumulative ? ticks : ticks.slice(1) }
}
