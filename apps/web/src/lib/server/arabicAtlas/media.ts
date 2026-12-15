import { arabicTourPath } from '$lib/reading/arabicTour'
import { PUBLISHED_RELEASES } from '$lib/cinema/published.server'
import { youtubeEmbed, durationSeconds } from '$lib/cinema/youtube'
import { absoluteUrl } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import type { SearchDocument } from '../siteSearchRanking'
import type { Stop } from './catalog'

export const galleryPath = arabicTourPath + '/media'
export const galleryTitle = 'صور وفيديوهات سفينة الحوت الأسود ثلاثية الأبعاد'
export const galleryDescription =
  'تصفّح صور طوابق بلاك ويل من هنتر × هنتر، واختر مشهدًا للانتقال إلى المكان نفسه في الجولة الافتراضية.'
const captions: Record<string, string> = {
  banquet: 'صفّان من الطاولات البيضاء تحت الثريّات وبين الأعمدة',
  'royal-suite': 'أعمدة مربّعة على أرضية بنّية تحت صفوف من الأضواء الدائرية',
  'suite-1014': 'ممرّ بأرضية مربّعة وجدران تزيّنها زخارف ذهبية قرب الجناح',
  casino: 'قاعدة حمراء على سجّادة بنفسجية مزيّنة بحلقات ذهبية',
  'beyond-cell': 'سرير خلف قضبان داكنة في غرفة مضاءة من السقف',
  'vip-quarters': 'صفوف أعمدة بحواف ذهبية تمتدّ في صالة خافتة الإضاءة',
  justice: 'بهو واسع بأرضية داكنة وأعمدة تحت مصابيح بيضاء',
  theatre: 'صفوف مقاعد حمراء أمام خشبة المسرح',
  'heil-ly': 'قاعة معتمة يظهر في وسطها عمود ضيّق',
  bulkhead: 'ممرّ مغلق الجانبين تتضاءل أضواء سقفه في البعيد',
  hospital: 'منضدة بيضاء ومقعد أحمر على أرضية رمادية',
  cinema: 'أعمدة رفيعة في بهو بأرضية وردية',
  police: 'ردهة رمادية يتوسّطها عمود تحت مصابيح مستديرة',
  'room-3101': 'أرضية داكنة وجدار جانبي يمتدّ تحت ضوء دائري',
  observation: 'مقاعد بمحاذاة فتحة طويلة تطلّ على السماء',
  'xi-yu': 'خطوط على الأرض تتقاطع عند عمود بمحاذاة المدخل',
  army: 'أعمدة متباعدة فوق بلاط فاتح في قاعة واسعة',
  passage: 'ممرّ طويل بجدران مقسّمة إلى ألواح وأضواء في نهايته',
  recycling: 'خطوط برتقالية تمتدّ على الأرض بمحاذاة الجدار',
  warehouse: 'رفوف محمّلة بالصناديق على جانبي مسار برتقالي',
  refectory: 'طاولات طويلة تتجه نحو منطقة تقديم الوجبات',
  hangar: 'علامات برتقالية على جانبي ممرّ الشحن',
  'cha-r': 'عمود يتوسّط مساحة داكنة بجوار جدار مقسّم إلى ألواح',
  cabins: 'أعمدة داكنة بحواف مضيئة عند منطقة المقصورات',
}
export function caption(stop: Stop) {
  return stop.name + ' — ' + captions[stop.slug]
}
export function photo(stop: Stop) {
  return {
    '@type': 'ImageObject',
    name: stop.name,
    caption: caption(stop),
    contentUrl: absoluteUrl(stop.image),
    url: absoluteUrl(stop.path),
    width: 640,
    height: 360,
    inLanguage: 'ar',
  }
}

export const videos = [
  {
    slug: 'the-crossing',
    title: 'رحلة الحوت الأسود من الميناء إلى عرض البحر',
    description:
      'شاهد سفينة بلاك ويل في محاكاة ثلاثية الأبعاد مع أصوات الرياح والأمواج. تابع مغادرة الميناء ثم تغيّر الضوء مع حلول الليل.',
    destination: 'observation',
    markers: ['مغادرة الميناء', 'عرض البحر وحلول الليل', 'الوصول وخط الأفق'],
  },
  {
    slug: 'kakin-princes',
    title: 'أمراء كاكين الأربعة عشر في الطابق الملكي',
    description:
      'تعرّف على أمراء كاكين ووحوش النين الحارسة في مقطع قصير يعرض الأجنحة الملكية على متن الحوت الأسود. بعد المشاهدة يمكنك دخول قاعة الوليمة في الجولة.',
    destination: 'banquet',
    markers: [],
  },
].map((item) => {
  const release = PUBLISHED_RELEASES[item.slug].film!
  return {
    ...item,
    path: galleryPath + '/' + item.slug,
    release,
    poster: absoluteUrl('/cinema-media/' + item.slug + '.jpg'),
    embed: youtubeEmbed(release.id),
    seconds: durationSeconds(release.duration),
  }
})
export type Video = (typeof videos)[number]
export function videoXml(v: Video) {
  return `<url><loc>${absoluteUrl(v.path)}</loc><video:video>
 <video:thumbnail_loc>${esc(v.poster)}</video:thumbnail_loc>
 <video:title>${esc(v.title)}</video:title><video:description>${esc(v.description)}</video:description>
 <video:player_loc>${esc(v.embed)}</video:player_loc><video:duration>${v.seconds}</video:duration>
 <video:publication_date>${v.release.publishedAt}</video:publication_date></video:video></url>`
}
export function mediaDocuments(): SearchDocument[] {
  return [
    { path: galleryPath, title: galleryTitle, description: galleryDescription },
    ...videos,
  ].map(({ path, title, description }) => ({
    id: 'page:' + path,
    kind: 'page',
    chapter: path === galleryPath ? 359 : null,
    onlyUncapped: path !== galleryPath,
    dated: true,
    category: 'none',
    href: path,
    title,
    titleEn: title,
    titleFr: title,
    text: description,
    excerpt: description,
  }))
}
