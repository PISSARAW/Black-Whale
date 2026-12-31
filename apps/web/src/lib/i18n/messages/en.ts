import { messagesTourHatsuReportsNoTarget } from './en/tour-hatsu-reports-no-target'
import { messagesTourHatsuReportsGasLoosed } from './en/tour-hatsu-reports-gas-loosed'
import { messagesTourHatsuTitle } from './en/tour-hatsu-title'
import { messagesTourHatsuBody } from './en/tour-hatsu-body'
import { messagesTourMorenaHatsuTitle } from './en/tour-morena-hatsu-title'
import { messagesTourMorenaHatsuTechniques } from './en/tour-morena-hatsu-techniques'
import { messagesTourMorenaSeoTitle } from './en/tour-morena-seo-title'
import { messagesTourMorenaDashboard } from './en/tour-morena-dashboard'
import { messagesTourSeoTitle } from './en/tour-seo-title'
import { messagesTourPostcard } from './en/tour-postcard'
import { messagesTourAddress } from './en/tour-address'
import { messagesCommon } from './en/common'
import { messagesInfiltration } from './en/infiltration'
import { messagesArena } from './en/arena'
import { messagesHome } from './en/home'
import { messagesProphecy } from './en/prophecy'
import { messagesShip } from './en/ship'
import { messagesCharacterDetail } from './en/character-detail'
import { messagesIdentity } from './en/identity'
import { messagesInvestigation } from './en/investigation'
/**
 * The English message catalogue. It is the source of truth for the shape of
 * every other locale: `fr.ts` is typed against it, so a missing or misspelled
 * key fails the type check instead of rendering a blank.
 *
 * Values that vary with the data are functions. Anything that reads as prose
 * belongs here; the archive's editorial content still lives in `data/`.
 */
export const en = {
  ...messagesCommon,

  tour: {
    ...messagesTourSeoTitle,
    ...messagesTourPostcard,
    ...messagesTourAddress,

    /**
     * Nen in the walk. The archive's other pages let a technique work on what is
     * written; here it works on the ship, and nothing else — so the copy talks
     * about rooms and decks throughout, never about sections or controls.
     */
    hatsu: {
      ...messagesTourHatsuTitle,

      reports: { ...messagesTourHatsuReportsNoTarget, ...messagesTourHatsuReportsGasLoosed },
      ...messagesTourHatsuBody,
    },

    /**
     * The one room of the walk you sit down in: Morena Prudo's negotiation
     * game, played across the table in the Heil-Ly hideout.
     */
    morena: {
      ...messagesTourMorenaSeoTitle,

      /**
       * What a Hatsu can do to twelve cards.
       *
       * The names come off the registry, so only what each one is worth *at
       * this table* is written here: one line for what it buys, one for what it
       * costs. That is the whole argument of the feature — nothing overrules
       * the canon, and everything plays on the holes the canon leaves.
       */
      hatsu: { ...messagesTourMorenaHatsuTitle, ...messagesTourMorenaHatsuTechniques },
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
