// One edit or an adjacent transposition. Room and chapter numbers are exact identifiers.
function closeWord(word: string, candidate: string) {
  if (Math.abs(word.length - candidate.length) > 1 || /\d/.test(candidate)) return false
  let i = 0
  while (i < word.length && word[i] === candidate[i]) i++
  if (word.length > candidate.length) return word.slice(i + 1) === candidate.slice(i)
  if (word.length < candidate.length) return word.slice(i) === candidate.slice(i + 1)
  if (word.slice(i + 1) === candidate.slice(i + 1)) return true
  return (
    word[i] === candidate[i + 1] &&
    word[i + 1] === candidate[i] &&
    word.slice(i + 2) === candidate.slice(i + 2)
  )
}

export function approximate(words: string[], terms: string) {
  const tokens = terms.split(' ')
  return words.every(
    (word) =>
      terms.includes(word) ||
      (word.length >= 5 && !/\d/.test(word) && tokens.some((item) => closeWord(word, item))),
  )
}
