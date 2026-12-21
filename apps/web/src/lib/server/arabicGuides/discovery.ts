import { guides, root } from './catalog'
import type { SearchDocument } from '../siteSearchRanking'

export const variants: Record<string, string[]> = {
  'succession-war': ['صراع الخلافة', 'حرب الوراثة', 'إزاي أفهم حرب الخلافة؟'],
  princes: ['امراء كاكين', 'وحوش النين', 'مين هم أمراء كاكين؟'],
  chapters: ['ملخص مانجا القناص', 'وين ألقى ملخص فصول هانتر؟', 'فصول هنتر هنتر'],
  nen: ['أنواع النين', 'أصول النين', 'شنو هو النين؟'],
  'nen-academy': ['اختبار النين', 'كيفاش نعرف نوع النين ديالي؟', 'تعليم الهاتسو'],
  'greed-island': ['غريد ايلاند', 'جريد آيلاند', 'غريد آيلند', 'بطاقات جزيرة الطمع'],
  games: ['بلاك ويل كلاش', 'أرينا', 'شلون ألعب هنتر؟'],
  theories: ['نظريات هانتر', 'واش كاين نظريات على هنتر؟', 'فرضيات هنتر'],
  'dark-continent': ['القارة السوداء', 'القاره المظلمه', 'رحلة إلى العالم الجديد'],
}

export const paths = [root, ...guides.map((g) => root + '/' + g.slug)]
export function guideDocuments(): SearchDocument[] {
  return guides.map(({ slug, title, summary }) => ({
    id: 'page:' + root + '/' + slug,
    kind: 'page',
    chapter: null,
    dated: false,
    category: 'none',
    href: root + '/' + slug,
    title,
    titleEn: title,
    titleFr: title,
    aliases: variants[slug],
    text: summary,
    excerpt: summary,
  }))
}
