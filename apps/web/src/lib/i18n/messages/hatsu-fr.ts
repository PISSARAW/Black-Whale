import { messagesBohemianRhapsody } from './hatsu-fr/bohemian-rhapsody'
import { messagesLoveDial6700 } from './hatsu-fr/love-dial-6700'
import { messagesCamillaGuardianCoercion } from './hatsu-fr/camilla-guardian-coercion'
import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import type { HatsuId } from '$lib/nen/hatsuProfiles.gen'

/**
 * The French rendering of the Hatsu registry.
 *
 * `hatsuRegistry.ts` stays the English source of truth — the audit tests count
 * and measure its entries — and this file overlays the French text on top of it,
 * keyed by the same ids.
 *
 * Naming follows what the French edition actually does with these techniques:
 *
 *  - A name the original writes in Latin script or as a katakana loanword is
 *    left alone (Bungee Gum, Emperor Time, Skill Hunter, Silent Majority…).
 *    The French edition prints those untranslated; `Lovely Ghostwriter` keeps
 *    its name and only carries a French gloss, and `Emperor Time` is quoted in
 *    English by French sources.
 *  - A name that is an English *translation* of a Japanese descriptive title
 *    gets its French equivalent. Kurapika's chains follow the renderings French
 *    sources use: chaîne du jugement, chaîne sacrée, chaîne-prison, chaîne de
 *    divination.
 *  - A name this archive coined as a description of an unnamed ability — the
 *    guardian beasts, `Aura Manipulation`, `Vehicle Transformation` — is
 *    translated as the description it is.
 *
 * Owner fields carry proper nouns and stay as they are, except the ones that are
 * descriptions rather than names (`Unknown Assassin`, `… Guardian Beast`).
 */
export interface HatsuTextOverride {
  name: string
  action: string
  instruction: string
  rule: string
  cost: string
  /**
   * Only where the owner's canonical name is a *description* rather than a
   * proper noun, and so has something to translate. A name is a name in both
   * languages: the eighty-one entries that used to repeat one here said
   * "Hisoka" where `data/characters/characters.json` says "Hisoka Morrow",
   * which made the French page disagree with the English one about who owns
   * what. The compiler now supplies the canonical name to both.
   */
  owner?: string
}

/**
 * Keyed by `HatsuId`, so it is exhaustive or it does not compile. Run
 * `pnpm --filter @black-whale/canon-compiler compile:hatsu:dev --skeleton`
 * to print the entries a new ability is missing.
 */
export const hatsuFr: Record<HatsuId, HatsuTextOverride> = {
  ...messagesBohemianRhapsody,
  ...messagesLoveDial6700,
  ...messagesCamillaGuardianCoercion,
}

/** The one-line signature the effect layer prints under the active technique. */
export const hatsuManifestationFr: Record<HatsuInteractionKind, string> = {
  'postmortem-host-succession': 'Manteau d’hôte de la lignée Bohemian',
  'ability-lending': 'Sceau de transfert Stand By Me',
  decipher: 'Portable conjuré et ses menus',
  elastic: 'Filament de gomme élastique',
  disguise: 'Feuille de texture truquée',
  scarlet: 'Yeux écarlates',
  'chain-rule': 'Chaîne-seringue de l’index',
  'chain-bind': 'Chaîne d’entrave du majeur',
  dowsing: 'Pendule de divination',
  enhance: 'Manteau de Ren royal',
  growth: 'Pousse d’erigeron',
  vehicle: 'Coque transformée à cinq places',
  scout: 'Insecte volant (Aura bleue)',
  tribunal: 'Carton de pénalité Cross Game',
  curse: 'Tache de naissance sacrificielle',
  inherit: 'Paume à quatre étoiles',
  blast: 'Choc de paume comprimé',
  surveillance: 'Chouette Secret Window',
  capture: 'Carte d’acquisition Culdcept',
  future: 'Cadre du futur parallèle',
  arrow: 'Flèche d’âme de Grimmel',
  guardian: 'Double post-mortem de Kacho',
  portal: 'Porte Magical Worm',
  resurrection: 'Bête de représailles féline',
  poetry: 'Vers de haïku matérialisé',
  restoration: 'Aura de massage de Cookie',
  transformation: 'Sceau du vrai corps de Biscuit',
  rhythm: 'Rythme de combat du Prologue',
  impact: 'Sphère écrasante de Jupiter',
  mimicry: 'Masque de guerre Metamorphosen',
  theft: 'Livre du secret du bandit',
  bookmark: 'Marque-page Double Face',
  devour: 'Morsure d’Indoor Fish',
  pocket: 'Ballot de Fun Fun Cloth',
  teleport: 'Croix de déplacement de Chrollo',
  polarity: 'Marques du Soleil et de la Lune',
  command: 'Sceau à pantins Order Stamp',
  'identity-swap': 'Paumes de Convert Hands',
  divination: 'Combiné Love Dial',
  prophecy: 'Plume du ghostwriter',
  clone: 'Double Gallery Fake',
  puppet: 'Antenne Black Voice',
  barrage: 'Salve d’aura des doigts sectionnés',
  projection: 'Double astral de Hanzo',
  animate: 'Animal-machine Biohazard',
  needle: 'Épingle d’homme-aiguille',
  'paper-spy': 'Poupée de papier espionne',
  shred: 'Confettis de papier du serpent',
  'remote-strike': 'Poing surgissant de la surface',
  spatial: 'Trappe de la pièce cachée de Luini',
  stitch: 'Sutures d’aura de Machi',
  melody: 'Partition d’aura de Melody',
  infection: 'Marque de niveau de Contagion',
  windup: 'Rotation du bras du Cyclotron',
  predator: 'Bête de contre-attaque Prédateur',
  staff: 'Bâton de moine extensible',
  senses: 'Trois singes des sens',
  vacuum: 'Bouche aspirante de Blinky',
  snakes: 'Serpents de Silent Majority',
  'training-shot': 'Tir d’aura faible de Theta',
  serpent: 'Bras-serpent transformé de Gel',
  flock: 'Volée de livraison de Cluck',
  relay: 'Relais de transport de Tokarine',
  'postmortem-curse': 'Malédiction de cendres Yomotsu Hegui',
  healing: 'Croix de la chaîne sacrée',
  'heart-vow': 'Lame du jugement au cœur',
  'ability-loan': 'Stealth Dolphin',
  contract: 'Sceau du contrat Moonlight',
  'truth-punch': 'Voix sincère du corps',
  'blood-search': 'Gouttelettes de sang à œil',
  'legal-defense': 'Gardes numérotés du LSDF',
  'damage-transfer': 'Ligne de transfert Sweet Home',
  'door-network': 'Porte de planque de Voconte',
  'weapon-body': 'Corps-arme de Padaille',
  'coercive-beast': 'Méduse coercitive de Camilla',
  'coin-growth': 'Pièce de Nen de Zhang Lei',
  'lie-marks': 'Plaie faciale des trois mensonges',
  'drug-synthesis': 'Fiole de synthèse de Tubeppa',
  'aura-levy': 'Têtard-œil de Tyson',
  'desire-trap': 'Appât à désir de Luzurus',
  'diffusive-smoke': 'Fumée d’aura de Salé-salé',
  solicitation: 'Souris solliciteuse de Momoze',
  'room-isolation': 'Pièce dupliquée de Marayam',
  'pain-armour': 'Emballage de Pain Packer',
  'sun-flare': 'Sphère de Rising Sun',
}
