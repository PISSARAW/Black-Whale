import { messagesDisguise } from './fr/disguise'
import { messagesNeedle } from './fr/needle'
import { messagesSolicitation } from './fr/solicitation'
import type { HatsuStatusMessages } from '$lib/i18n/hatsuStatus'

/** The French rendering of what each Hatsu says while it runs. */
export const hatsuStatusFr: HatsuStatusMessages = {
  ...messagesDisguise,
  ...messagesNeedle,
  ...messagesSolicitation,
}
