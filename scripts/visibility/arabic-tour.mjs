// Opt-in only. Keep the 500-question baseline and its request budget unchanged.
const queries = [
  ['virtual', 'جولة افتراضية داخل سفينة الحوت الأسود هنتر'],
  ['3d', 'سفينة الحوت الأسود ثلاثية الأبعاد هنتر هنتر'],
  ['mobile', 'كيف أتجول في سفينة الحوت الأسود على الجوال؟'],
  ['walk', 'موقع أمشي فيه داخل سفينة هنتر'],
  ['tiers', 'استكشاف طوابق سفينة الحوت الأسود الخمسة'],
  ['map', 'خريطة سفينة الحوت الأسود 3D تفاعلية'],
  ['whale', 'جولة في سفينة بلاك ويل هنتر'],
  ['mixed', 'Black Whale 01 جولة داخل السفينة HxH'],
  ['continent', 'استكشاف سفينة القارة المظلمة ثلاثية الأبعاد'],
  ['browser', 'لعبة استكشاف سفينة هنتر بدون تحميل'],
  ['arc', 'جولة في سفينة حرب الخلافة هنتر هنتر'],
  ['egypt', 'إزاي أدخل سفينة الحوت الأسود وأتمشى فيها؟'],
]

export const arabicTour = queries.map(([slug, query]) => ({
  id: 'tour-ar-' + slug,
  locale: 'ar',
  topic: 'arabic-tour',
  query,
  prompt: query + ' أعطني رابطًا مباشرًا للجولة إن وُجدت.',
}))

// Separate holdout queries, not verbatim copies of the on-page examples.
// VISIBILITY_PANEL=arabic-variants, 12 requests per selected provider.
const regions = [
  ['EG', 'ازاي ادخل سفينه الحوت الاسود واتفرج عليها من جوه', 'خريطة أدوار سفينة هنتر ع الموبايل'],
  ['SA', 'وين ألقى جولة ثلاثية الأبعاد في بلاك ويل؟', 'أبي أشوف سفينة القناص من داخل بدون تحميل'],
  ['JO', 'في موقع بقدر ألفّ فيه جوّا سفينة هنتر؟', 'وين في صور لطوابق بلاك وايل من جوّا؟'],
  ['IQ', 'شلون أتجوّل بسفينة الحوت الأسود من الموبايل؟', 'أكو خريطة تفاعلية لسفينة هانتر هانتر؟'],
  ['MA', 'فين نقدر ندور وسط سفينة الحوت لكحل ديال هنتر؟', 'واش كاينة جولة فبلاك ويل ٣D فالتليفون؟'],
  ['DZ', 'كاين موقع ندور فيه داخل الباطو تاع هنتر؟', 'وين نلقى بلان تاع سفينة بلاكويل؟'],
]
export const arabicVariants = regions.flatMap(([country, ...queries]) =>
  queries.map((query, index) => ({
    id: 'tour-ar-' + country.toLowerCase() + '-' + (index + 1),
    country,
    locale: 'ar',
    topic: 'arabic-variants-' + country,
    query,
    prompt: query + ' أعطني رابطًا مباشرًا لما أسأل عنه إن وُجد.',
  })),
)
