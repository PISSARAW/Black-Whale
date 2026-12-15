import { arabicTourPath } from '$lib/reading/arabicTour'
import { escapeXml } from '$lib/seo/xml'

// Each expression points to an existing, spoiler-free practical answer.
export const variants = [
  { region: 'EG', id: 'mobile', query: 'إزاي أتمشّى جوّه سفينة الحوت الأسود من الموبايل؟' },
  { region: 'SA', id: 'browser', query: 'أقدر أدخل سفينة بلاك ويل بدون ما أحمّل لعبة؟' },
  { region: 'JO', id: 'flat', query: 'وين بلاقي خريطة سفينة هنتر من غير ما أشغّل الجولة؟' },
  { region: 'IQ', id: 'stairs', query: 'شلون أصعد من طابق لطابق بسفينة الحوت الأسود؟' },
  { region: 'MA', id: 'touch', query: 'كيفاش نتحرّك ونشوف شنو حدايا فالسفينة بالتليفون؟' },
  { region: 'DZ', id: 'finder', query: 'كيفاش نلقى غرفة برقمها في الباطو بالميكرو؟' },
] as const

export const shipNames = [
  'الحوت الأسود',
  'بلاك ويل',
  'بلاك وايل',
  'بلاك وهيل',
  'بلاكويل',
  'Black Whale 01',
]
export const tourAliases = [
  'جولة الحوت الأسود 3D',
  'استكشاف سفينة بلاك ويل',
  'سفينة القارة المظلمة ثلاثية الأبعاد',
  'جولة في سفينة حرب الخلافة',
  'جولة افتراضية داخل سفينة هنتر',
  'زيارة سفينة القناص',
  'جولة سفينة هانتر هانتر',
  ...shipNames.flatMap((name) => ['جولة ' + name, 'سفينة ' + name + ' 3D']),
]
export function alternateQuestions(id: string) {
  return variants.filter((v) => v.id === id).map((v) => v.query)
}
export function dialectLinks() {
  const links = variants.map(
    (v) =>
      `<li><a lang="ar-${v.region}" href="${arabicTourPath}/faq#${v.id}">${escapeXml(v.query)}</a></li>`,
  )
  return `<section><h2>أسئلة بلهجات عربية</h2><ul class="dialects">${links.join('')}</ul></section>`
}

const placeNames: Record<string, string[]> = {
  'suite-1014': ['غرفة وابل 1014', 'أوضة 1014', 'غرفة 1014', 'جناح ووبل', 'جناح وابل'],
  'room-3101': ['أوضة 3101', 'غرفة 3101'],
  hospital: ['المشفى المركزي', 'مستشفى السفينة'],
  warehouse: ['مخزن تشا آر', 'مستودع تشا أر'],
  refectory: ['صالة الأكل', 'قاعة الأكل'],
}
const ordinals = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس']
export function placeAliases(page: { number: number } | { slug: string }) {
  if ('slug' in page) return placeNames[page.slug] ?? []
  const ordinal = ordinals[page.number - 1]
  return [
    'الطابق ' + page.number,
    'الدور ' + ordinal,
    'الدور ' + page.number,
    'طابق ' + ordinal,
    'طابق ' + page.number,
  ]
}
