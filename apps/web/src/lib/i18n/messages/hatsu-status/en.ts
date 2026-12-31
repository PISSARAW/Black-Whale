import { messagesDisguise } from './en/disguise'
import { messagesPaperSpy } from './en/paper-spy'
import { messagesRoomIsolation } from './en/room-isolation'
/**
 * What each Hatsu says while it is running: the status line under the readout and
 * the titles of the panels a technique opens.
 *
 * One namespace per interaction kind, matching `HATSU_INTERACTION_BY_KIND`, so a
 * handler and its copy are found under the same name. Every entry here was lifted
 * from the handler that used to hold the string inline.
 */
export const hatsuStatusEn = {
  ...messagesDisguise,
  ...messagesPaperSpy,
  ...messagesRoomIsolation,
}
