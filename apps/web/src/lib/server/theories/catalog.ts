import { theoryEntries } from '@black-whale/archive/theories/entries'
import { validateRegistry } from './registry'
import { withRedditPassages } from './redditPassages'
import { withWrittenPassages } from './writtenPassages'
import { withVideoPassages } from './videoPassages'

export const theories = validateRegistry(
  theoryEntries.map(withVideoPassages).map(withRedditPassages).map(withWrittenPassages),
)
