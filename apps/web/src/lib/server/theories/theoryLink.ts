import { creatorSlug } from '../community/profiles'
import { theoryPath } from './paths'
import type { Revision } from './registry'

export function theoryLink(id: string, revision: Revision, suffix: string) {
  const source = revision.sources[0]
  return {
    path: theoryPath(id) + suffix,
    title: revision.title,
    author: source.author,
    profile: '/theories/creators/' + creatorSlug(source) + suffix,
  }
}

export type TheoryLink = ReturnType<typeof theoryLink>
