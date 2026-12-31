import { roomReports } from './roomReports'
import { objectReports } from './objectReports'
import { bodyReports } from './bodyReports'
import { techniqueReports } from './techniqueReports'
import type { ReportContext, ReportLabels } from './labels'
import type { TourReport } from '$lib/tour/hatsu'
const labels: ReportLabels = {
  ...roomReports,
  ...objectReports,
  ...bodyReports,
  ...techniqueReports,
  // These transitions have their own visual feedback and no text in the readout.
  'autopilot-started': silent,
  'gum-stuck-on': silent,
  'jail-refused': silent,
  jailed: silent,
  'puppet-released': silent,
  puppeted: silent,
  'vision-ended': silent,
}

function silent() {
  return undefined
}

export function reportLabel(report: TourReport, context: ReportContext) {
  // The discriminant selects the renderer for this exact member of TourReport.
  const render = labels[report.kind] as (
    value: TourReport,
    context: ReportContext,
  ) => string | undefined
  return render(report, context)
}
