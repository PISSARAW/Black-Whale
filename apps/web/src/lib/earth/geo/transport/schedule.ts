import type { Journey } from './route'
export function stamp(hours: number, fr: boolean) {
  const minutes = Math.round(hours * 60)
  const days = Math.floor(minutes / 1440)
  const clock = [Math.floor(minutes / 60) % 24, minutes % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
  return (days ? (fr ? 'J+' : 'D+') + days + ' · ' : '') + clock
}
export function schedule(result: Journey, start: number) {
  let elapsed = 0
  return result.stages.map((stage) => {
    const depart = start + elapsed + stage.delay
    elapsed += stage.hours
    return { stage, depart, arrive: start + elapsed }
  })
}
