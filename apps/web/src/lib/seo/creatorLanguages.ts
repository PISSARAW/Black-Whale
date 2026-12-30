import type { Locale } from '../i18n/config'
import type { TheoryEdition } from '../i18n/theoryPath'

export type CreatorLanguage = Locale | TheoryEdition

export const creatorLabels = {
  en: 'Theory creators',
  fr: 'Créateurs de théories',
  es: 'Autores de teorías',
  'pt-br': 'Autores de teorias',
  it: 'Autori delle teorie',
  de: 'Urheber der Theorien',
  id: 'Pembuat teori',
  ar: 'أصحاب النظريات',
  ru: 'Авторы теорий',
  ja: '考察の投稿者',
  zh: '推論作者',
  ko: '가설 작성자',
} satisfies Record<CreatorLanguage, string>
