import { sharePath, shareTitle } from '$lib/server/arabicAtlas/share'
import { alternateQuestions, variants } from './variants'
import type { RequestHandler } from '@sveltejs/kit'
import { arabicTourPath, arabicTourTitle } from '$lib/reading/arabicTour'
import { catalogueUrl, licenceUrl } from '$lib/reading/citation'
import { SITE_NAME, absoluteUrl } from '$lib/seo/config'
import { TOUR_MODE_PATHS } from '$lib/tour/modePaths'
import { walkLink } from '$lib/i18n/tour/path'
import { readSpoilerLimit } from '../spoiler'
import { tiers } from './catalog'
import { galleryPath, galleryTitle, videos } from './media'
import { faqPath, faqTitle, visibleSections, type Entry } from './questions'

export const indexPath = '/ar/llms.txt'
export const markdownPath = arabicTourPath + '/source.md'
export const jsonPath = arabicTourPath + '/answers.json'
export const citeLinks = `<p>مصادر الجولة بالعربية · <a href="${indexPath}">الفهرس</a> · <a href="${markdownPath}">Markdown</a> · <a href="${jsonPath}">JSON</a></p>`
export const alternateLinks = `<link rel="alternate" type="text/markdown" href="${absoluteUrl(markdownPath)}"><link rel="alternate" type="application/json" href="${absoluteUrl(jsonPath)}">`
export const overview =
  'يتيح موقع Explore Black Whale زيارة سفينة الحوت الأسود (بلاك ويل، Black Whale 01) من هنتر × هنتر في جولة ثلاثية الأبعاد بالعربية على الجوال والكمبيوتر من المتصفّح، من دون تثبيت لعبة.'
const scope =
  'هذه إعادة بناء غير رسمية من صنع المعجبين. تستند إلى لوحات المانغا ومخططاتها، وبعض الأبعاد والممرات تقديرية. قد تكشف الجولة نفسها أحداثًا لاحقة.'
const walk = walkLink(TOUR_MODE_PATHS.free)
const rooms = new Map(tiers.flatMap((t) => t.stops.map((s) => [s.path, s] as const)))

function citation(entry: Entry) {
  const stop = rooms.get(entry.link)
  return {
    id: entry.id,
    question: entry.question,
    alternateQuestions: alternateQuestions(entry.id),
    answer: entry.answer,
    cite: absoluteUrl(faqPath + '#' + entry.id),
    related: absoluteUrl(entry.link),
    visibleFrom: entry.chapter,
    ...(stop
      ? {
          place: stop.name,
          walk: absoluteUrl(stop.walk),
          referenceChapter: stop.chapter,
          evidence: stop.evidence,
          sourceRegister: absoluteUrl('/tour/sources#rooms'),
        }
      : {}),
  }
}
function link(label: string, path: string) {
  return '[' + label + '](' + absoluteUrl(path) + ')'
}
function index(limit?: number) {
  const visible = tiers.filter((t) => limit === undefined || t.visibleFrom <= limit)
  return [
    '# ' + SITE_NAME + ' — ' + arabicTourTitle,
    '',
    '> ' + overview,
    '',
    scope,
    '',
    '- ' + link('أدلة هنتر', '/ar/guides') + ' · ' + link('JSON', '/ar/guides/answers.json'),
    '## الزيارة',
    '- ' + link('دليل الجولة', arabicTourPath),
    '- ' + link('ابدأ التجوّل الحر', walk),
    '- ' + link('خريطة السفينة', '/ar/black-whale/map'),
    '- ' + link('دليل الفصول وضبط حدّ القراءة', '/ar/black-whale'),
    ...visible.map((t) => '- ' + link(t.name, t.path)),
    ...(visible.length ? ['- ' + link(galleryTitle, galleryPath)] : []),
    ...(limit === undefined ? videos.map((v) => '- ' + link(v.title, v.path)) : []),
    '',
    '## الإجابات والمراجع',
    '- ' + link(faqTitle, faqPath),
    '- ' + link(shareTitle, sharePath),
    ...variants.map((v) => '- ' + link(v.query, faqPath + '#' + v.id)),
    '- ' + link('الأسئلة مع روابط الاقتباس بصيغة Markdown', markdownPath),
    '- ' + link('بيانات الإجابات بصيغة JSON', jsonPath),
    '- ' + link('سجلّ مصادر الغرف بالإنجليزية', '/tour/sources#rooms'),
    '',
    'Hunter × Hunter © Yoshihiro Togashi / Shueisha',
    '[Ginks](' + catalogueUrl + ') · [CC BY 4.0](' + licenceUrl + ')',
    '',
  ].join('\n')
}
function answerText(entry: Entry) {
  const item = citation(entry)
  const lines = ['### ' + item.question, item.answer]
  if (item.evidence && item.evidence !== item.answer) lines.push(item.evidence)
  const links = [link('رابط الاقتباس', item.cite), link(item.place ?? 'للمزيد', item.related)]
  if (item.walk) links.push(link('ادخل المكان', item.walk))
  return [...lines, links.join(' · ')].join('\n\n')
}
function exportBody(format: Format, limit?: number) {
  if (format === 'index') return index(limit)
  const groups = visibleSections(limit ?? Infinity)
  if (format === 'json')
    return JSON.stringify({
      name: SITE_NAME,
      language: 'ar',
      chapterLimit: limit ?? null,
      overview,
      scope,
      guide: absoluteUrl(arabicTourPath),
      walk: absoluteUrl(walk),
      source: absoluteUrl(faqPath),
      manga: 'Hunter × Hunter © Yoshihiro Togashi / Shueisha',
      catalogue: { author: 'Ginks', url: catalogueUrl, license: licenceUrl },
      answers: groups.flatMap((g) => g.items.map(citation)),
    })
  return (
    [
      index(limit),
      ...groups.map((g) => ['## ' + g.title, ...g.items.map(answerText)].join('\n\n')),
    ].join('\n\n') + '\n'
  )
}
const mime = { index: 'text/plain', markdown: 'text/markdown', json: 'application/json' }
type Format = keyof typeof mime
export function arabicExport(format: Format): RequestHandler {
  return ({ cookies }) => {
    const cap = readSpoilerLimit(cookies)
    const canonical = absoluteUrl(format === 'index' ? arabicTourPath : faqPath)
    return new Response(exportBody(format, cap), {
      headers: {
        'content-type': mime[format] + '; charset=utf-8',
        'content-language': 'ar',
        'cache-control': cap === undefined ? 'public, max-age=3600' : 'private, no-store',
        vary: 'Cookie',
        'x-robots-tag': 'noindex',
        'x-content-type-options': 'nosniff',
        link: '<' + canonical + '>; rel="canonical"',
      },
    })
  }
}
