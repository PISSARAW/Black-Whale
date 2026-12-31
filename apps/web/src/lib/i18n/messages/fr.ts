import { messagesTourHatsuReportsNoTarget } from './fr/tour-hatsu-reports-no-target'
import { messagesTourHatsuReportsRoomBrightened } from './fr/tour-hatsu-reports-room-brightened'
import { messagesTourHatsuTitle } from './fr/tour-hatsu-title'
import { messagesTourHatsuBody } from './fr/tour-hatsu-body'
import { messagesTourMorenaSeoTitle } from './fr/tour-morena-seo-title'
import { messagesTourMorenaHatsu } from './fr/tour-morena-hatsu'
import { messagesTourMorenaDashboard } from './fr/tour-morena-dashboard'
import { messagesTourSeoTitle } from './fr/tour-seo-title'
import { messagesTourPostcard } from './fr/tour-postcard'
import { messagesTourBody } from './fr/tour-body'
import { messagesCommon } from './fr/common'
import { messagesInfiltration } from './fr/infiltration'
import { messagesArena } from './fr/arena'
import { messagesHome } from './fr/home'
import { messagesProphecy } from './fr/prophecy'
import { messagesShip } from './fr/ship'
import { messagesCharacterDetail } from './fr/character-detail'
import { messagesIdentity } from './fr/identity'
import { messagesInvestigation } from './fr/investigation'
import type { Messages } from './types'

/**
 * The French catalogue. Typed against `en`, so the compiler catches a key that
 * drifted or a plural helper that lost its argument.
 *
 * Proper nouns from the manga stay as the French edition prints them: Nen,
 * Hatsu, Black Whale, Kakin, Brigade fantôme, Association des Hunters.
 */
export const fr: Messages = {
  ...messagesCommon,

  tour: {
    ...messagesTourSeoTitle,
    ...messagesTourPostcard,
    ...messagesTourBody,

    hatsu: {
      ...messagesTourHatsuTitle,

      reports: { ...messagesTourHatsuReportsNoTarget, ...messagesTourHatsuReportsRoomBrightened },
      ...messagesTourHatsuBody,
    },

    morena: {
      ...messagesTourMorenaSeoTitle,
      ...messagesTourMorenaHatsu,
      ...messagesTourMorenaDashboard,
    },
  },
  ...messagesInfiltration,
  ...messagesArena,
  ...messagesHome,
  ...messagesProphecy,
  ...messagesShip,
  ...messagesCharacterDetail,
  ...messagesIdentity,
  ...messagesInvestigation,
}
