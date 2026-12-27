// Stable clip names even when the dialogue is reordered.
export function voiceKey(text: string) {
  let hash = 0
  for (const char of text) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0
  return (hash >>> 0).toString(36)
}
