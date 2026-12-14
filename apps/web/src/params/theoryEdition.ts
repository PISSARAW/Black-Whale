import { shortEditions } from '$lib/seo/theoryLanguages'
export function match(value: string) {
  return shortEditions.some(({ code }) => code === value)
}
