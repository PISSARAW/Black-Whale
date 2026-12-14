import es from './editions/es.json'
import pt from './editions/pt-br.json'
import it from './editions/it.json'
import de from './editions/de.json'
import id from './editions/id.json'
import ru from './editions/ru.json'
import ar from './editions/ar.json'
import ja from './editions/ja.json'
import ko from './editions/ko.json'
import zh from './editions/zh.json'
import { creatorSlug } from '../community/profiles'
import { theories } from './catalog'
import { theoryPath } from './paths'
import { registryAt, type Theory } from './registry'

export type Edition = {
  titles: Record<string, string>
  label: string
  chapter: string
  original: string
  full: string
  note: string
}

export const editions = new Map<string, Edition>([
  [
    'es',
    {
      titles: es,
      label: 'Teorías de fans',
      chapter: 'Capítulo',
      original: 'Fuente original',
      full: 'Análisis completo',
      note: 'Estas hipótesis no son hechos confirmados del manga.',
    },
  ],
  [
    'pt-br',
    {
      titles: pt,
      label: 'Teorias de fãs',
      chapter: 'Capítulo',
      original: 'Fonte original',
      full: 'Análise completa',
      note: 'Estas hipóteses não são fatos confirmados do mangá.',
    },
  ],
  [
    'it',
    {
      titles: it,
      label: 'Teorie dei fan',
      chapter: 'Capitolo',
      original: 'Fonte originale',
      full: 'Analisi completa',
      note: 'Queste ipotesi non sono fatti confermati nel manga.',
    },
  ],
  [
    'de',
    {
      titles: de,
      label: 'Fantheorien',
      chapter: 'Kapitel',
      original: 'Originalquelle',
      full: 'Vollständige Analyse',
      note: 'Diese Vermutungen sind im Manga nicht als Tatsachen bestätigt.',
    },
  ],
  [
    'id',
    {
      titles: id,
      label: 'Teori penggemar',
      chapter: 'Bab',
      original: 'Sumber asli',
      full: 'Analisis lengkap',
      note: 'Dugaan penggemar ini bukan fakta yang sudah dikonfirmasi dalam manga.',
    },
  ],
  [
    'ru',
    {
      titles: ru,
      label: 'Теории фанатов',
      chapter: 'Глава',
      original: 'Первоисточник',
      full: 'Полный разбор',
      note: 'Это гипотезы читателей, а не подтверждённые в манге факты.',
    },
  ],
  [
    'ar',
    {
      titles: ar,
      label: 'نظريات المعجبين',
      chapter: 'الفصل',
      original: 'المصدر الأصلي',
      full: 'التحليل الكامل',
      note: 'هذه فرضيات للقرّاء وليست حقائق مؤكدة في المانغا.',
    },
  ],
  [
    'ja',
    {
      titles: ja,
      label: 'ファン考察',
      chapter: '話数',
      original: '出典',
      full: '詳しい考察',
      note: '読者による仮説です。原作で確定した事実とは区別してください。',
    },
  ],
  [
    'ko',
    {
      titles: ko,
      label: '팬 이론',
      chapter: '회차',
      original: '원문 출처',
      full: '전체 분석',
      note: '독자의 가설이며 원작에서 확인된 사실과는 구분됩니다.',
    },
  ],
  [
    'zh',
    {
      titles: zh,
      label: '讀者推論',
      chapter: '章節',
      original: '原始來源',
      full: '完整分析',
      note: '以下為讀者的假說，請與漫畫已證實的事實區分。',
    },
  ],
])

// Narrow the registry before resolving revisions. Never use a newer title
// or a later attribution to fill a gap in an earlier chapter.
const byPath = new Map<string, Set<Theory>>()
for (const theory of theories) {
  byPath.set(theoryPath(theory.id), new Set([theory]))
  for (const revision of theory.versions) {
    const profile = '/theories/creators/' + creatorSlug(revision.sources[0])
    const group = byPath.get(profile) ?? new Set<Theory>()
    group.add(theory)
    byPath.set(profile, group)
  }
}

export function editionRows(path: string | null, chapter: number, copy: Edition) {
  const candidates = path === null ? theories : [...(byPath.get(path) ?? [])]
  return registryAt(candidates, chapter).flatMap(({ id, current, previous }) => {
    const profile = '/theories/creators/' + creatorSlug(current.sources[0])
    const detail = theoryPath(id)
    const title = copy.titles[id + '/' + (previous.length + 1)]
    if (!title || (path !== null && path !== profile && path !== detail)) return []
    return [
      {
        id,
        profile,
        detail,
        title,
        sources: current.sources,
        chapter: current.chapter,
        summary: current.summary.en,
      },
    ]
  })
}
