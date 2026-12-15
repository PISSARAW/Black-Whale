/** Physical key fallback for Arabic layouts, keeping Latin and editing shortcuts intact. */
export function shortcutKey(event: Pick<KeyboardEvent, 'key' | 'code'>) {
  if (/^\p{Script=Arabic}$/u.test(event.key) && /^Key[A-Z]$/.test(event.code)) {
    return event.code.slice(3).toLowerCase()
  }
  return event.key.toLowerCase()
}
