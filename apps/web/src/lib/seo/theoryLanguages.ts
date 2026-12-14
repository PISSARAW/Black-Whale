import { absoluteUrl } from './config'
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

export function answerLanguages(current: string) {
  const suffix = new URL(current).search
  return theoryLanguages('/theories/answers.json').map(({ tag, path }) => ({
    locale: tag,
    url: absoluteUrl(path + suffix),
  }))
}
