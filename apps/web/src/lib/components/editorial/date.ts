const dateFormats = ['en-GB', 'fr-FR'].map(
  (locale) =>
    new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }),
)

export function dateLabel(date: string | undefined, fr: boolean) {
  return date && Number.isFinite(Date.parse(date))
    ? dateFormats[Number(fr)].format(new Date(date))
    : ''
}
