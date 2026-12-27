// Vocabulary recognised by the text-selection game, not a closed list of
// Basho's possible invocations. Match words, not substrings like "flash".
export function readPoem(poem: string) {
  const words =
    poem
      .normalize('NFC')
      .toLowerCase()
      .match(/\p{L}+/gu) ?? []
  const seasonal = words.find((word) => seasonWords.has(word))
  const prayer = words.find((word) => lightWords.has(word))
  const fire = words.find((word) => fireWords.has(word))
  return {
    seasonWord: seasonal,
    enhanced: Boolean(seasonal),
    invocation: prayer ? 'purification' : fire ? 'fire' : undefined,
  }
}
const seasonWords = new Set(
  'spring summer autumn winter snow frost bloom printemps été automne hiver neige gel floraison'.split(
    ' ',
  ),
)
const lightWords = new Set(
  'light clear pure holy bright glitter lumière clarté éclat pur pureté'.split(' '),
)
const fireWords = new Set(
  'fire burn burns burning flame flames ash feu brûle brûler flamme flammes cendre cendres'.split(
    ' ',
  ),
)
