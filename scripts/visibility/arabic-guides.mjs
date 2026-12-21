// Preserve the original comparison separately from new long-tail searches.
const baseline = [
  'خريطة الحوت الأسود هنتر هنتر',
  'جولة افتراضية في سفينة الحوت الأسود',
  'سفينة الحوت الأسود ثلاثية الأبعاد هنتر',
  'استكشاف سفينة الحوت الأسود هنتر',
  'طوابق سفينة الحوت الأسود هنتر',
  'خريطة سفينة الحوت الأسود التفاعلية',
  'حرب الخلافة هنتر هنتر',
  'شرح آرك حرب الخلافة هنتر',
  'كتاب حرب الخلافة هنتر',
  'ملخص حرب الخلافة هنتر',
  'أمراء كاكين هنتر هنتر',
  'رحلة إلى العالم الجديد هنتر هنتر',
  'شرح النين هنتر هنتر',
  'كتاب أصول النين هنتر',
  'أنواع النين هنتر',
  'بطاقات غريد آيلاند بالعربي',
  'جميع بطاقات غريد آيلاند هنتر',
  'لعبة غريد آيلاند أونلاين',
  'اختبار الصيادين هنتر هنتر لعبة',
  'اختبار معلومات هنتر هنتر جماعي',
  'لعبة بطاقات النين هنتر هنتر',
  'نين إكس دولز هنتر',
  'ألعاب هنتر هنتر أونلاين',
  'موسوعة هنتر هنتر بالعربي',
  'الحوت الأسود هنتر هنتر',
  'سفينة الحوت الأسود هنتر',
  'سفينة الحوت الاسود هانتر',
  'بلاك ويل هنتر هنتر',
  'خريطة البلاك ويل هنتر',
  'سفينة القارة المظلمة هنتر',
]
const princes =
  'بنيامين كاميلا تشانغ-لي تسيريدنيش توبيبا تايسون لوزوروس سالي-سالي هالكنبورغ كاتشو فوغيتسو موموزي مارايام ووبل'
    .split(' ')
    .map((s) => s.replace('-', ' '))
const subjects = {
  war: ['صراع الخلافة', 'طقس جرة البذور', 'حراس أمراء كاكين', 'تحالفات الأمراء', 'مهمة كورابيكا'],
  nen: [
    'أنواع النين',
    'التعزيز والتحويل',
    'التخصص في النين',
    'الفرق بين التين والزيتسو',
    'الإطلاق والتجسيد',
  ],
  academy: ['اختبار الماء', 'تدريب النين', 'تصميم هاتسو', 'شروط النين'],
  cards: [
    'بطاقات غريد آيلاند',
    'بطاقات التعاويذ',
    'كتاب غريد آيلاند',
    'بطاقة نفس الملاك',
    'مسابقة أنتوكيبا',
  ],
  games: ['لعبة كلاش', 'محاكي النين', 'قتال أرينا', 'حركات المقاتلين'],
  theories: ['نظريات الخلافة', 'هوية صاحب الأغلبية الصامتة', 'نظرية أبناء بيوند', 'أسرار كاكين'],
  continent: ['القارة المظلمة', 'الكوارث الخمس', 'بعثة بيوند', 'العالم الجديد', 'دور الزودياك'],
  ship: [
    'خريطة بلاك ويل',
    'طوابق الحوت الأسود',
    'جولة السفينة',
    'الجناح 1014',
    'سفينة كاكين',
    'ممرات الحوت الأسود',
  ],
}
function item(topic, key, query) {
  return {
    id: 'ar-guides/' + topic + '/' + key,
    locale: 'ar',
    topic: 'ar-guides-' + topic,
    query,
    prompt: query + '، اشرح مع ذكر المصدر والرابط.',
  }
}
export const arabicGuides = [
  ...baseline.map((q, i) => item('baseline', i, q)),
  ...Array.from({ length: 81 }, (_, i) => 340 + i).flatMap((n) => [
    item('chapters', n + '-summary', 'ملخص الفصل ' + n + ' هنتر هنتر'),
    item('chapters', n + '-events', 'ماذا حدث في مانجا القناص ' + n + '؟'),
  ]),
  ...princes.flatMap((name, i) =>
    ['وحش النين للأمير', 'قدرة الأمير', 'حراس الأمير'].map((p, j) =>
      item('princes', i + '-' + j, p + ' ' + name + ' هنتر'),
    ),
  ),
  ...Object.entries(subjects).flatMap(([topic, list]) =>
    list.flatMap((s, i) =>
      [
        s + ' هنتر هنتر',
        'شرح ' + s + ' في القناص',
        s + ' Hunter x Hunter',
        s + ' هانتر بالعربي',
        'إزاي أفهم ' + s + ' في هنتر؟',
        'وين ألقى شرح ' + s + ' في هانتر؟',
        'شنو قصة ' + s + ' في هنتر؟',
      ].map((q, j) => item(topic, i + '-' + j, q)),
    ),
  ),
]

function channel(link) {
  const u = new URL(link)
  const host = u.hostname.replace(/^www\./, '')
  const path = u.pathname.toLowerCase()
  if (host === 'exploreblackwhale.com' || host === 'greed-island.exploreblackwhale.com')
    return 'ebw'
  if (host === 'hunter-association-hub.hunterassociation9.chatgpt.site') return 'hub'
  if (host === 'hunterexam.online') return 'exam'
  if (['x.com', 'twitter.com'].includes(host) && /^\/_hxhassociation(\/|$)/.test(path))
    return 'social'
  if (host.endsWith('.twstalker.com') && path === '/_hxhassociation') return 'relay'
  if (
    host === 'bushrabook.com' &&
    path === '/book.php' &&
    u.searchParams.get('archive_id') === 'hunter-association'
  )
    return 'relay'
}

export function comparison(data) {
  const ranks = { ebw: null, hub: null, exam: null, social: null, relay: null }
  for (const { position, link } of data.organic_results) {
    const key = channel(link)
    if (key && position <= 10) ranks[key] = Math.min(ranks[key] ?? Infinity, position)
  }
  return ranks
}

export function competitionReport(rows) {
  const groups = new Map()
  for (const { service, competition } of rows) {
    if (!competition) continue
    const group = groups.get(service) ?? {
      service,
      observed: 0,
      ebw: 0,
      direct: 0,
      relay: 0,
      both: 0,
    }
    const direct = Boolean(competition.hub || competition.exam || competition.social)
    group.observed++
    if (competition.ebw) group.ebw++
    if (direct) group.direct++
    if (competition.relay) group.relay++
    if (direct && competition.ebw) group.both++
    groups.set(service, group)
  }
  return [...groups.values()]
}
