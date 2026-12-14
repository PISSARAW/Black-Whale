import { guideLanguages } from '../reading/guideLanguages'
import { isLocale } from '../i18n/config'

export const shortEditions = guideLanguages.filter(({ code }) => !isLocale(code))

export function theoryLanguages(path: string) {
  return guideLanguages.map(({ tag, code }) => ({
    tag,
    code,
    path: code === 'en' ? path : '/' + code + path,
  }))
}
