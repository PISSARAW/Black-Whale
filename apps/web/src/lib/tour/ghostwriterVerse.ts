interface VerseWords {
  provenance: readonly string[]
  ways: readonly string[]
  standing: readonly string[]
  level: readonly string[]
}

/** Both the Tour readout and the handwritten sheet use the same stored quatrain. */
export function ghostwriterVerse(lines: readonly number[], words: VerseWords): string[] {
  return [words.provenance, words.ways, words.standing, words.level].map(
    (choices, index) => choices[lines[index]] ?? '',
  )
}
