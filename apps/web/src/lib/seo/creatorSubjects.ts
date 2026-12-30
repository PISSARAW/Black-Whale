import names from '../../../../../data/reading/voyage-names.json'
import type { CreatorLanguage } from './creatorLanguages'

type Name = Pick<typeof names.kurapika, 'latin' | 'ja' | 'zh' | 'ko' | 'ar' | 'ru'>
function term(latin: string, [ja, zh, ko, ar, ru]: [string, string, string, string, string]): Name {
  return { latin, ja, zh, ko, ar, ru }
}

const terms = {
  ...names,
  beyond: term('Beyond Netero', [
    'ビヨンド＝ネテロ',
    '比楊德·尼特羅',
    '비욘드 네테로',
    'بيوند نيتيرو',
    'Бейонд Нетеро',
  ]),
  whale: term('Black Whale', [
    'ブラックホエール号',
    '黑鯨號',
    '블랙웨일호',
    'الحوت الأسود',
    'Чёрный кит',
  ]),
  greedIsland: term('Greed Island', [
    'グリードアイランド',
    '貪婪之島',
    '그리드 아일랜드',
    'غريد آيلاند',
    'Greed Island',
  ]),
  gum: term('Bungee Gum', ['バンジーガム', '伸縮自在的愛', '번지껌', 'بانجي غام', 'Bungee Gum']),
  nen: term('Nen', ['念', '念', '넨', 'النين', 'Нэн']),
  zetsu: term('Zetsu', ['絶', '絕', '제츠', 'زيتسو', 'Дзэцу']),
  kakin: term('Kakin', ['カキン', '卡金', '카킨', 'كاكين', 'Какин']),
  kurta: term('Kurta', ['クルタ族', '窟盧塔族', '쿠르타족', 'الكورتا', 'Курта']),
  babimyna: term('Babimyna', ['バビマイナ', '巴比瑪伊納', '바비마이나', 'بابيماينا', 'Бабимайна']),
  milluki: term('Milluki', ['ミルキ', '糜稽', '미르키', 'ميلوكي', 'Миллуки']),
  kalluto: term('Kalluto', ['カルト', '柯特', '카르트', 'كالوتو', 'Каллуто']),
  illumi: term('Illumi', ['イルミ', '伊耳謎', '이르미', 'إيلومي', 'Иллуми']),
  dogman: term('Dogman', ['ドッグマン', '犬人', '도그맨', 'دوغمان', 'Догман']),
  sarasa: term('Sarasa', ['サラサ', '薩拉薩', '사라사', 'ساراسا', 'Сараса']),
  pariston: term('Pariston', ['パリストン', '帕利士通', '패리스톤', 'باريستون', 'Паристон']),
  sheila: term('Sheila', ['シーラ', '希拉', '실라', 'شيلا', 'Шейла']),
  pairo: term('Pairo', ['パイロ', '派羅', '파이로', 'بايرو', 'Пайро']),
  unma: term('Unma', ['ウンマ', '溫瑪', '운마', 'أونما', 'Унма']),
  shimano: term('Shimano', ['シマノ', '島野', '시마노', 'شيمانو', 'Симано']),
  nasubi: term('Nasubi', ['ナスビ', '納斯比', '나스비', 'ناسوبي', 'Насуби']),
}

// The catalogue's broad categories sometimes name people absent from the
// actual proposal. Give those articles a narrower, revision-specific subject.
type Subject = keyof typeof terms
const subjects: Record<string, Subject[]> = {
  'silent-majority-kurapika/1': ['kurapika'],
  'beyond-no-royal-child/1': ['beyond', 'prince-tserriednich'],
  'bw-010/1': ['beyond', 'kakin'],
  'bw-011/1': ['beyond'],
  'bw-012/1': ['prince-tserriednich', 'beyond'],
  'bw-013/1': ['prince-fugetsu', 'beyond'],
  'bw-015/1': ['prince-woble', 'beyond'],
  'bw-016/1': ['prince-woble', 'unma'],
  'bw-017/1': ['queen-oito', 'kakin'],
  'bw-019/1': ['sheila', 'pairo'],
  'bw-021/1': ['pairo', 'prince-tserriednich'],
  'bw-022/1': ['kurapika', 'hisoka'],
  'bw-023/1': ['kurapika', 'whale'],
  'bw-024/1': ['chrollo-lucilfer', 'hisoka'],
  'bw-025/1': ['chrollo-lucilfer', 'beyond'],
  'bw-026/1': ['kalluto', 'illumi'],
  'bw-027/1': ['chrollo-lucilfer'],
  'bw-028/1': ['borksen', 'morena-prudo'],
  'bw-029/1': ['morena-prudo', 'nen'],
  'bw-030/1': ['borksen', 'whale'],
  'bw-032/1': ['prince-halkenburg'],
  'bw-034/1': ['prince-fugetsu', 'beyond'],
  'bw-035/1': ['prince-luzurus', 'prince-fugetsu'],
  'bw-042/1': ['whale'],
  'bw-043/1': ['whale', 'kakin'],
  'bw-044/1': ['whale'],
  'bw-045/1': ['kakin', 'nasubi'],
  'bw-048/1': ['hisoka', 'chrollo-lucilfer'],
  'bw-050/1': ['hisoka', 'prince-tserriednich'],
  'bw-051/1': ['chrollo-lucilfer', 'dogman'],
  'bw-053/1': ['borksen', 'nen'],
  'bw-054/1': ['morena-prudo', 'borksen'],
  'bw-055/1': ['morena-prudo', 'prince-tserriednich'],
  'bw-056/1': ['queen-oito', 'beyond'],
  'bw-062/1': ['prince-benjamin', 'kakin'],
  'bw-063/1': ['prince-tserriednich', 'nen'],
  'bw-071/1': ['prince-marayam'],
  'bw-072/1': ['prince-camilla', 'nen'],
  'bw-073/1': ['prince-camilla', 'nen'],
  'bw-074/1': ['prince-camilla', 'beyond'],
  'bw-076/1': ['shimano', 'kurapika'],
  'bw-082/1': ['kurapika', 'prince-woble'],
  'bw-093/1': ['chrollo-lucilfer', 'hisoka'],
  'bw-125/1': ['babimyna', 'prince-benjamin'],
  'bw-129/1': ['prince-woble', 'beyond'],
  'bw-131/1': ['milluki', 'beyond'],
  'bw-132/1': ['prince-tserriednich', 'zetsu'],
  'bw-133/1': ['pariston', 'kurta'],
  'bw-134/1': ['kurapika', 'beyond'],
  'bw-135/1': ['sarasa', 'kurta'],
  'bw-136/1': ['prince-tserriednich', 'prince-benjamin'],
  'bw-137/1': ['kurapika', 'nen'],
  'bw-140/1': ['beyond', 'kakin'],
  'bw-141/1': ['unma', 'beyond'],
  'bw-143/1': ['prince-halkenburg', 'nen'],
  'bw-145/1': ['prince-woble', 'whale'],
  'bw-146/1': ['greedIsland', 'kakin'],
  'bw-147/1': ['hisoka', 'gum'],
  'bw-148/1': ['hisoka', 'morena-prudo'],
  'bw-149/1': ['chrollo-lucilfer', 'bonolenov-ndongo'],
  'bw-150/1': ['prince-tserriednich', 'sarasa'],
  'bw-151/1': ['prince-luzurus'],
  'bw-152/1': ['morena-prudo', 'borksen'],
}

export function creatorSubject(
  language: CreatorLanguage,
  work: { edition: string; topic: string },
) {
  const keys = subjects[work.edition]
  if (!keys) return work.topic
  const script = Object.hasOwn(names.kurapika, language) ? (language as keyof Name) : 'latin'
  const words = keys.map((key) => terms[key][script])
  if (work.edition === 'silent-majority-kurapika/1') words.push(work.topic)
  return new Intl.ListFormat(language).format(words)
}
