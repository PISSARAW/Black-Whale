// An atlas edition may narrow the reader's limit, never raise it.
export function edition(limit: number | null, requested: string | null) {
  if (!requested || !/^[1-9]\d{0,5}$/.test(requested)) return limit
  const chapter = Number(requested)
  return limit === null ? chapter : Math.min(limit, chapter)
}
