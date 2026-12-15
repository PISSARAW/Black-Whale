import { shipNames } from './arabicAtlas/variants'
import { mapLanguages } from '$lib/reading/mapLanguages'
import type { SearchDocument } from './siteSearchRanking'

interface Copy {
  label: string
  title: string
  graph: string
  description: string
  tier: string
  places: [string, string, string, string, string]
  links: [string, string, string, string]
  troupe: string
  justice: string
  chapter: string
}
const texts: Record<string, Copy> = {
  en: {
    label: 'English',
    title: 'Hunter × Hunter · Interactive Black Whale map',
    graph: 'Succession War relationship chart',
    description:
      'Select a tier to open a location on the ship map. Follow the links between princes and factions by manga chapter.',
    tier: 'Tier',
    places: [
      'Banquet hall',
      'Ministry of Justice',
      'Central hospital',
      'Xi-Yu office',
      'Warehouse',
    ],
    links: ['Rivalry', 'Alliance', 'Cooperation', 'Control'],
    troupe: 'Phantom Troupe',
    justice: 'Justice Bureau',
    chapter: 'Chapter',
  },
  fr: {
    label: 'Français',
    title: 'Hunter × Hunter · Carte interactive du Black Whale',
    graph: 'Relations entre les personnages de la guerre de succession',
    description:
      'Sélectionnez un niveau pour situer une salle sur le plan. Suivez les liens entre les princes et les factions par chapitre du manga.',
    tier: 'Niveau',
    places: [
      'Salle du banquet',
      'Ministère de la Justice',
      'Hôpital central',
      'Bureau des Xi-Yu',
      'Entrepôt',
    ],
    links: ['Rivalité', 'Alliance', 'Coopération', 'Contrôle'],
    troupe: 'Brigade fantôme',
    justice: 'Bureau de la justice',
    chapter: 'Chapitre',
  },
  ja: {
    label: '日本語',
    title: 'ハンターハンター｜ブラックホエール号 船内マップ',
    graph: '王位継承戦の人物相関図',
    description:
      '階層を選んで船内の各施設の位置を確認できます。王子や各勢力の関係を、原作の話数とともに紹介します。',
    tier: '階層',
    places: ['晩餐会場', '司法省', '中央病院', 'シュウ＝ウ一家の事務所', '倉庫'],
    links: ['対立', '同盟', '協力', '管理'],
    troupe: '幻影旅団',
    justice: '司法局',
    chapter: '話数',
  },
  ko: {
    label: '한국어',
    title: '헌터×헌터 블랙웨일호 선내 지도',
    graph: '헌터헌터 왕위계승전 인물관계도',
    description:
      '층을 선택해 선내 시설의 위치를 확인하세요. 왕자와 각 세력의 관계를 원작 회차별로 살펴볼 수 있습니다.',
    tier: '층',
    places: ['연회장', '법무부', '중앙 병원', '슈우 일가 사무실', '창고'],
    links: ['대립', '동맹', '협력', '통제'],
    troupe: '환영여단',
    justice: '사법국',
    chapter: '회차',
  },
  tr: {
    label: 'Türkçe',
    title: 'Hunter × Hunter veraset savaşı haritası · Black Whale',
    graph: 'Veraset savaşında karakter ilişkileri',
    description:
      'Gemideki bir yeri görmek için kat seçin. Prensler ve gruplar arasındaki ilişkileri manga bölümlerine göre inceleyin.',
    tier: 'Kat',
    places: ['Ziyafet salonu', 'Adalet Bakanlığı', 'Merkez hastanesi', 'Xi-Yu ofisi', 'Depo'],
    links: ['Çatışma', 'İttifak', 'İş birliği', 'Denetim'],
    troupe: 'Hayalet Takımı',
    justice: 'Adalet Bürosu',
    chapter: 'Bölüm',
  },
  es: {
    label: 'Español',
    title: 'Hunter × Hunter · Mapa interactivo del Black Whale',
    graph: 'Relaciones entre personajes de la guerra de sucesión',
    description:
      'Elige un nivel para situar una sala en el barco. Consulta las relaciones entre príncipes y facciones por capítulo del manga.',
    tier: 'Nivel',
    places: [
      'Salón de banquetes',
      'Ministerio de Justicia',
      'Hospital central',
      'Oficina de los Xi-Yu',
      'Almacén',
    ],
    links: ['Conflicto', 'Alianza', 'Cooperación', 'Control'],
    troupe: 'Brigada Fantasma',
    justice: 'Oficina de Justicia',
    chapter: 'Capítulo',
  },
  'pt-br': {
    label: 'Português (Brasil)',
    title: 'Hunter × Hunter · Mapa interativo da guerra de sucessão no Black Whale',
    graph: 'Relações entre os personagens da guerra de sucessão',
    description:
      'Escolha um nível para localizar uma sala no navio. Acompanhe as relações entre príncipes e facções por capítulo do mangá.',
    tier: 'Nível',
    places: [
      'Salão de banquetes',
      'Ministério da Justiça',
      'Hospital central',
      'Escritório dos Xi-Yu',
      'Depósito',
    ],
    links: ['Conflito', 'Aliança', 'Cooperação', 'Controle'],
    troupe: 'Trupe Fantasma',
    justice: 'Departamento de Justiça',
    chapter: 'Capítulo',
  },
  ar: {
    label: 'العربية',
    title: 'هنتر هنتر · خريطة الحوت الأسود التفاعلية',
    graph: 'خريطة علاقات الشخصيات في حرب الخلافة',
    description:
      'اختر طابقًا لتحديد موقع إحدى القاعات على السفينة. تتبّع علاقات الأمراء والفصائل حسب فصول المانغا.',
    tier: 'الطابق',
    places: ['قاعة الولائم', 'وزارة العدل', 'المستشفى المركزي', 'مكتب عائلة شي يو', 'المستودع'],
    links: ['صراع', 'تحالف', 'تعاون', 'سيطرة'],
    troupe: 'فرقة الشبح',
    justice: 'مكتب العدل',
    chapter: 'الفصل',
  },
  id: {
    label: 'Bahasa Indonesia',
    title: 'Hunter × Hunter · Peta interaktif Black Whale',
    graph: 'Bagan hubungan karakter dalam Perang Suksesi',
    description:
      'Pilih tingkat untuk melihat letak ruangan di kapal. Telusuri hubungan para pangeran dan faksi berdasarkan bab manga.',
    tier: 'Tingkat',
    places: [
      'Aula perjamuan',
      'Kementerian Kehakiman',
      'Rumah sakit pusat',
      'Kantor Xi-Yu',
      'Gudang',
    ],
    links: ['Konflik', 'Aliansi', 'Kerja sama', 'Kendali'],
    troupe: 'Genei Ryodan',
    justice: 'Biro Kehakiman',
    chapter: 'Bab',
  },
  it: {
    label: 'Italiano',
    title: 'Hunter × Hunter · Mappa interattiva della Black Whale',
    graph: 'Relazioni fra i personaggi della guerra di successione',
    description:
      'Scegli un livello per trovare una sala sulla nave. Segui i rapporti fra principi e fazioni per capitolo del manga.',
    tier: 'Livello',
    places: [
      'Sala dei banchetti',
      'Ministero della Giustizia',
      'Ospedale centrale',
      'Ufficio Xi-Yu',
      'Magazzino',
    ],
    links: ['Conflitto', 'Alleanza', 'Cooperazione', 'Controllo'],
    troupe: 'Brigata Fantasma',
    justice: 'Ufficio di giustizia',
    chapter: 'Capitolo',
  },
  de: {
    label: 'Deutsch',
    title: 'Hunter × Hunter · Interaktive Karte der Black Whale',
    graph: 'Beziehungen der Figuren im Thronfolgekrieg',
    description:
      'Wähle eine Ebene, um einen Raum auf dem Schiff zu finden. Verfolge die Beziehungen zwischen Prinzen und Fraktionen nach Manga-Kapitel.',
    tier: 'Ebene',
    places: ['Festsaal', 'Justizministerium', 'Zentralkrankenhaus', 'Xi-Yu-Büro', 'Lagerhalle'],
    links: ['Konflikt', 'Bündnis', 'Zusammenarbeit', 'Kontrolle'],
    troupe: 'Phantomtruppe',
    justice: 'Justizbehörde',
    chapter: 'Kapitel',
  },
  zh: {
    label: '繁體中文',
    title: '獵人 Hunter × Hunter 黑鯨號船內互動地圖',
    graph: '王位繼承戰人物關係圖',
    description: '選擇樓層查看船內設施的位置，並依照漫畫話數了解王子與各勢力之間的關係。',
    tier: '樓層',
    places: ['宴會廳', '司法部', '中央醫院', '修巫家族辦公室', '倉庫'],
    links: ['對立', '同盟', '合作', '控制'],
    troupe: '幻影旅團',
    justice: '司法局',
    chapter: '話數',
  },
  ru: {
    label: 'Русский',
    title: 'Hunter × Hunter · Интерактивная карта Чёрного кита',
    graph: 'Схема связей персонажей в войне за наследство',
    description:
      'Выберите ярус, чтобы найти помещение на корабле. Проследите связи между принцами и группировками по главам манги.',
    tier: 'Ярус',
    places: ['Банкетный зал', 'Министерство юстиции', 'Центральная больница', 'Офис Си-Ю', 'Склад'],
    links: ['Конфликт', 'Союз', 'Сотрудничество', 'Контроль'],
    troupe: 'Призрачная труппа',
    justice: 'Бюро юстиции',
    chapter: 'Глава',
  },
}
export const mapEditions = mapLanguages.map((item) => ({ ...item, copy: texts[item.code] }))
export type MapEdition = (typeof mapEditions)[number]
const mapQueries: Record<string, string[]> = {
  ja: ['ハンターハンター 継承戦 相関図', 'ブラックホエール号 船内マップ'],
  es: ['Mapa interactivo Black Whale Hunter x Hunter'],
  'pt-br': ['Mapa interativo guerra de sucessão Hunter x Hunter'],
  de: ['Hunter x Hunter interaktive Karte Black Whale'],
  it: ['Mappa interattiva Black Whale Hunter x Hunter'],
  ar: ['خريطة الحوت الأسود هنتر هنتر', ...shipNames.map((name) => 'خريطة سفينة ' + name)],
  id: ['Peta interaktif Black Whale Hunter x Hunter'],
  tr: ['Hunter x Hunter veraset savaşı haritası'],
  ko: ['헌터헌터 왕위계승전 인물관계도'],
}
export function mapDocuments(): SearchDocument[] {
  return mapEditions.map(({ path, copy, code }) => ({
    id: 'page:' + path,
    kind: 'page',
    chapter: null,
    dated: true,
    category: 'none',
    href: path,
    title: copy.title,
    titleEn: copy.title,
    titleFr: copy.title,
    aliases: [copy.graph, ...(mapQueries[code] ?? [])],
    text: copy.graph,
    excerpt: copy.description,
  }))
}
