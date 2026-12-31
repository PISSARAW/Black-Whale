import type { ReportLabels } from './labels'
export const techniqueReports = {
  'souls-swapped': (report, { text, roomName }) =>
    text.reports.soulsSwapped(roomName(report.a), roomName(report.b)),

  'arrow-drawn': (report, { text, roomName }) => text.reports.arrowDrawn(roomName(report.spaceId)),

  'nothing-to-steal': (report, { text, roomName }) =>
    text.reports.nothingToSteal(roomName(report.spaceId)),

  'taken-into-the-book': (report, { text, roomName, pageName }) =>
    text.reports.takenIntoTheBook(roomName(report.spaceId), pageName(report.technique)),

  'needs-two-pages': (_report, { text }) => text.reports.needsTwoPages,

  bookmarked: (report, { text, pageName }) => text.reports.bookmarked(pageName(report.technique)),

  'acquisition-failed': (report, { text, roomName }) =>
    text.reports.acquisitionFailed(roomName(report.spaceId)),

  carded: (report, { text, roomName, pageName }) =>
    text.reports.carded(roomName(report.spaceId), pageName(report.technique)),

  'not-eligible': (report, { text, roomName }) =>
    text.reports.notEligible(roomName(report.spaceId)),

  inherited: (report, { text, roomName, pageName }) =>
    text.reports.inherited(roomName(report.spaceId), pageName(report.technique)),

  drained: (report, { text, roomName, pageName }) =>
    text.reports.drained(roomName(report.spaceId), pageName(report.technique)),

  'needs-emperor-time': (_report, { text }) => text.reports.needsEmperorTime,

  'dolphin-loaded': (_report, { text }) => text.reports.dolphinLoaded,

  'nothing-to-lend': (_report, { text }) => text.reports.nothingToLend,

  lent: (report, { text, pageName }) => text.reports.lent(pageName(report.technique)),

  'page-spent': (report, { text, pageName }) => text.reports.pageSpent(pageName(report.technique)),

  'in-zetsu': (report, { text, roomName }) => text.reports.inZetsu(roomName(report.spaceId)),
} satisfies Partial<ReportLabels>
