import type { Journey } from './route'
import type { Mode } from './graph'
import { schedule, stamp } from './schedule'
export function ticket(
  route: Journey,
  start: number,
  { fr, name, labels }: { fr: boolean; name: (n: number) => string; labels: Record<Mode, string> },
) {
  const fmt = new Intl.NumberFormat(fr ? 'fr' : 'en', { maximumFractionDigits: 2 })
  const lines = [
    'Hunter Earth · ' + (fr ? 'Itinéraire simulé' : 'Simulated itinerary'),
    fmt.format(route.km) + ' km · ' + fmt.format(route.hours) + ' h',
    (fr ? 'Départ prévu' : 'Planned start') + ' · ' + stamp(start, fr),
  ]
  if (route.stages.some((e) => e.restricted))
    lines.push(fr ? 'Ferry fictif vers Greed Island' : 'Fictional Greed Island ferry')
  for (const { stage, depart, arrive } of schedule(route, start)) {
    lines.push(
      labels[stage.mode] +
        ' · ' +
        name(stage.from) +
        ' → ' +
        name(stage.to) +
        ' · ' +
        fmt.format(stage.km) +
        ' km · ' +
        stamp(depart, fr) +
        ' → ' +
        stamp(arrive, fr) +
        ' · ' +
        stage.delay * 60 +
        (fr ? ' min d’attente' : ' min wait'),
    )
  }
  return lines.join('\n')
}
