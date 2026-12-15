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
