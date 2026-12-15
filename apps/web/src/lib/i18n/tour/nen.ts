import type { NenControlText } from '$lib/tour/nenText'
import type { NenCause } from '$lib/tour/nenFeedback'
import type { NenRefusalCode } from '$lib/tour/nenRefusal'
export const controls: NenControlText = {
  awaken: 'أيقظ النين بالتين.',
  openNodes: 'افتح العقد لاستشعار هالة الآخرين.',
  hideRest: 'أخفِ الهالة مع الحفاظ على التين.',
  aim: 'وجّه نظرك إلى جسم.',
  hatsuNeedsZetsu: 'تحتاج هذه القدرة إلى الزيتسو.',
  zetsuCloses: 'يوقف الزيتسو هذه القدرة.',
  action: 'تفاعل مع الجسم',
  radius: 'نصف القطر',
  enRadius: 'نصف قطر الإن',
  shortcuts: '⁦T/R/X · G/I/K⁩ · ريو −/+ · المناطق 1–4 · كو C · تفاعل F · هاتسو H · إن N · شو U',
  zones: { head: 'الرأس', torso: 'الجذع', hands: 'اليدان', feet: 'القدمان' },
}
export const refusals: Record<NenRefusalCode, string> = {
  RESERVE_TOO_LOW: 'مخزون الهالة منخفض. استرح باستخدام التين أو الزيتسو.',
  NODES_SHUT: 'العقد مغلقة. افتحها بالتين.',
  ZETSU_HAS_NO_AURA: 'الهالة غير متاحة أثناء الزيتسو.',
  RADIUS_MUST_BE_POSITIVE: 'يجب أن يتجاوز نصف قطر الإن الصفر.',
  RYU_DISTRIBUTION_EMPTY: 'وزّع الهالة على منطقة واحدة على الأقل.',
  ON_FORCES_RYU: 'يفرض الأون توزيعه الخاص للريو.',
}
export const nenNames: Record<string, string> = {
  enhancer: 'التعزيز',
  emitter: 'الإطلاق',
  transmuter: 'التحويل',
  conjurer: 'التجسيد',
  manipulator: 'التلاعب',
  specialist: 'التخصص',
  'enhanced-effort': 'جهد معزّز',
  'remote-pulse': 'نبضة عن بُعد',
  'adhesive-link': 'رابط لاصق',
  'specified-tool': 'أداة محددة',
  'marked-command': 'أمر بعلامة',
  'conditional-trace-reading': 'قراءة مشروطة للأثر',
  'pilot-service-door': 'باب خدمة مغلق',
  'pilot-control-panel': 'لوحة التحكم الداخلية',
  'pilot-cargo-crate': 'صندوق شحن',
  'pilot-injured-worker': 'عامل مصاب',
  ABILITY_NOT_LEARNED: 'لم تتعلم القدرة',
  ZETSU_HAS_NO_AURA: refusals.ZETSU_HAS_NO_AURA,
  INSUFFICIENT_AURA: 'الهالة غير كافية',
  TARGET_INCOMPATIBLE: 'الهدف غير مناسب',
  OUT_OF_RANGE: 'خارج المدى',
  PREPARATION_MISSING: 'يلزم التحضير',
  MASTERY_REQUIRED: 'يلزم إتقان القدرة',
  ten: 'تين',
  ren: 'رين',
  zetsu: 'زيتسو',
  on: 'أون',
  gyo: 'غيو',
  in: 'إين',
  en: 'إن',
  ken: 'كين',
  ko: 'كو',
  shu: 'شو',
  ryu: 'ريو',
  hatsu: 'هاتسو',
}
export function causeText(cause: NenCause) {
  if (cause.code === 'ACTION_ACCEPTED')
    return `تم تفعيل ${nenNames[cause.action.toLowerCase()] ?? cause.action}.`
  if (cause.code === 'ACTION_REFUSED') return refusals[cause.reason]
  if (cause.code === 'EN_CONTACT') return `لامس الإن ${cause.name}.`
  if (cause.code === 'PRESSURE_WITNESS')
    return `شعر ${cause.name} بتقنية ${cause.pressure === 'on' ? 'أون' : 'رين'}.`
  if (cause.code === 'EXHAUSTED') return 'نفدت الهالة وعدت إلى التين.'
  if (cause.code === 'SHU_TRACE') return `بقي أثر للشو على ${cause.objectId}.`
  if (cause.code === 'RUMOR_SPREAD') return `انتشرت شائعة من ${cause.spaceId}.`
  return `تقرّر إجراء تفتيش في ${cause.spaceId}.`
}
