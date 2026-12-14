import type { Prisma } from '@black-whale/database'
import { readDataFile, type CatalogCharacter } from './data-files'

export async function readCharacterCatalogue<
  T extends Pick<CatalogCharacter, 'id' | 'canonicalName'>,
>() {
  const people = await readDataFile<T[]>('characters/characters.json')
  if (
    !Array.isArray(people) ||
    !people.length ||
    people.some(
      (p) =>
        typeof p?.id !== 'string' ||
        !p.id ||
        typeof p.canonicalName !== 'string' ||
        !p.canonicalName,
    )
  ) {
    throw new TypeError('Invalid character catalogue')
  }
  return people
}

/** A character can appear under a borrowed name before the archive can name them. */
export function readIdentityRevealChapter(character: { identityRevealedInChapterId?: string }) {
  const chapter = character.identityRevealedInChapterId?.match(/^ch-(\d+)$/)?.[1]
  return chapter === undefined ? undefined : Number(chapter)
}

export async function loadUnrevealedIdentitySlugs(cap?: number): Promise<string[]> {
  if (cap === undefined) return []
  const catalogue = await readDataFile<CatalogCharacter[]>('characters/characters.json')
  return catalogue
    .filter((character) => (readIdentityRevealChapter(character) ?? 0) > cap)
    .map(({ id }) => id)
}

export async function publicCharacterWhere(cap?: number): Promise<Prisma.CharacterWhereInput> {
  if (cap === undefined) return {}
  const hidden = await loadUnrevealedIdentitySlugs(cap)
  return {
    firstVisibleEvent: { chapter: { number: { lte: cap } } },
    ...(hidden.length ? { slug: { notIn: hidden } } : {}),
  }
}
