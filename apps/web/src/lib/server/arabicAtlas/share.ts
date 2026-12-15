import { arabicTourPath, arabicTourTitle } from '$lib/reading/arabicTour'
import { absoluteUrl, SITE_NAME } from '$lib/seo/config'
import { escapeXml } from '$lib/seo/xml'
import { tiers } from './catalog'
import { faqPath, faqTitle } from './questions'
import { galleryPath, galleryTitle, videos } from './media'

export const sharePath = arabicTourPath + '/share'
export const shareTitle = 'روابط جولة الحوت الأسود لصنّاع المحتوى والقرّاء'
export type Resource = { id: string; title: string; path: string }
export function shareGroups(cap?: number) {
  const visible = cap ?? Infinity
  const main: Resource[] = [
    { id: 'tour', title: arabicTourTitle, path: arabicTourPath },
    { id: 'map', title: 'خريطة سفينة الحوت الأسود التفاعلية', path: '/ar/black-whale/map' },
    { id: 'faq', title: faqTitle, path: faqPath },
  ]
  if (tiers.some((t) => t.visibleFrom <= visible))
    main.push({ id: 'gallery', title: galleryTitle, path: galleryPath })
  if (cap === undefined)
    main.push(...videos.map((v) => ({ id: v.slug, title: v.title, path: v.path })))
  return [
    { id: 'guides', name: 'أدلة ومقاطع', items: main },
    ...tiers
      .filter((t) => t.visibleFrom <= visible)
      .map((t) => ({
        id: 'deck-' + t.number,
        name: t.name,
        items: [
          { id: 'tier-' + t.number, title: t.name + ' من سفينة الحوت الأسود', path: t.path },
          ...t.stops
            .filter((s) => s.visibleFrom <= visible)
            .map((s) => ({
              id: s.slug,
              title: s.name + ' في ' + t.name + ' من الحوت الأسود',
              path: s.path,
            })),
        ],
      })),
  ]
}
export function formats(resource: Resource) {
  const url = absoluteUrl(resource.path)
  const label = resource.title + ' · ' + SITE_NAME
  const credit = 'مشروع غير رسمي من صنع المعجبين'
  return [
    ['الرابط', url],
    ['وصف يوتيوب', label + '\n' + credit + '\n' + url],
    ['Markdown', '[' + label + '](' + url + ') — ' + credit],
    [
      'HTML',
      '<a lang="ar" dir="rtl" href="' +
        escapeXml(url) +
        '">' +
        escapeXml(label) +
        '</a> — ' +
        credit,
    ],
    ['MediaWiki', '<ref>[' + url + ' ' + label + '] — ' + credit + '</ref>'],
  ]
}
