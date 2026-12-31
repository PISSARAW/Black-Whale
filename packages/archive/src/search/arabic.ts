// Search keys only. Keep the original text for display, citations and URLs.
export function arabicKey(text: string) {
  if (!/[\u0600-\u06ff]/u.test(text)) return text
  return text
    .replace(/\u0640|[\u064b-\u065f]|\u0670/gu, '')
    .replace(/[إأآٱ]/gu, 'ا')
    .replace(/[٠-٩۰-۹]/gu, (d) => String(d.charCodeAt(0) % 16))
    .replace(/[یى]/gu, 'ي')
    .replace(/ک/gu, 'ك')
    .replace(/ة/gu, 'ه')
}

const floors: Record<string, string> = {
  الاول: '1',
  الثاني: '2',
  التاني: '2',
  الثالث: '3',
  التالت: '3',
  الرابع: '4',
  الخامس: '5',
}
const words = new Map([
  ['اوضه', 'غرفه'],
  ['الاوضه', 'الغرفه'],
  ['المشفي', 'المستشفي'],
  ['مشفي', 'مستشفي'],
  ['المستودع', 'مستودع'],
  ['مخزن', 'مستودع'],
  ['المخزن', 'مستودع'],
  ['وابل', 'ووبل'],
])
export function placeKey(text: string) {
  const key = arabicKey(text)
  if (!/[\u0600-\u06ff]/u.test(key)) return key
  return key
    .replace(
      /(^|\s)(?:الدور|دور|الطابق|طابق)\s+(الاول|الثاني|التاني|الثالث|التالت|الرابع|الخامس|[1-5])(?=\s|$)/gu,
      (_, prefix: string, n: string) => prefix + 'الطابق ' + (floors[n] ?? n),
    )
    .replace(/[\u0621-\u064a]+/gu, (w) => words.get(w) ?? w)
}
