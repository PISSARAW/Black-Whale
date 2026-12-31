import type { Locale } from '$lib/i18n'
import type { Messages } from '$lib/i18n/messages/types'
import type { TourReport } from '$lib/tour/hatsu'

export interface Names {
  roomName: (id: string) => string
  subjectName: (id: string) => string
  solidName: (id: string) => string
  pageName: (id: string) => string
  personName: (id: string) => string
}
export interface ReportContext extends Names {
  text: Messages['tour']['hatsu']
  language: Locale
}
export type ReportLabels = {
  [K in TourReport['kind']]: (
    report: TourReport & { kind: K },
    context: ReportContext,
  ) => string | undefined
}
