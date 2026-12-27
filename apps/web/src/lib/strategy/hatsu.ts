import { canBindSpider } from '../nen/cast'
import { messagesFor } from '$lib/i18n'
import type { Locale } from '$lib/i18n/config'
import { abilityModules } from '@black-whale/ability-modules'

export type StrategyHatsuEffect = 'RECON' | 'DENIAL' | 'GUARD' | 'MOBILITY' | 'INFLUENCE'

const strategyMsg = (locale: Locale) => messagesFor(locale).strategy

export const STRATEGY_ABILITY_IDS_BY_CHARACTER: Readonly<Record<string, readonly string[]>> = {
  kurapika: ['emperor-time', 'steal-chain', 'chain-jail', 'dowsing-chain'],
  'queen-oito': ['little-eye'],
  bill: ['erigeron'],
  'prince-benjamin': ['benjamin-aura', 'benjamin-baton', 'air-blow', 'secret-window', 'culdcept'],
  musse: ['secret-window'],
  'prince-camilla': ['cats-name'],
  'hinrigh-biganduffno': ['biohazard-hinrigh'],
  'morena-prudo': ['contagion'],
}

export interface StrategyHatsuContext {
  abilityId: string
  sourceLocationId?: string
  targetLocationId: string
  confirmedHostilesAtTarget: number
  eliminatedAllies: number
  inheritedAbility?: string
  targetUsesNen?: boolean
  targetHasSpider: boolean
  locale?: Locale
}

export interface StrategyHatsuResolution {
  accepted: boolean
  effects: StrategyHatsuEffect[]
  cooldownTurns: number
  report: string
  error?: string
}

type Adapter = (context: StrategyHatsuContext) => StrategyHatsuResolution

const NEN_MODULE_IDS = new Set(abilityModules.map((module) => module.manifest.id))

const accepted = (
  effects: StrategyHatsuEffect[],
  cooldownTurns: number,
  report: string,
): StrategyHatsuResolution => ({ accepted: true, effects, cooldownTurns, report })

const refused = (error: string): StrategyHatsuResolution => ({
  accepted: false,
  effects: [],
  cooldownTurns: 0,
  report: error,
  error,
})

const currentLocation = (context: StrategyHatsuContext, name: string) =>
  context.sourceLocationId === context.targetLocationId
    ? null
    : refused(strategyMsg(context.locale ?? 'en').hatsu.canOnlyActivateInOwnZone(name))

const confirmedTarget = (context: StrategyHatsuContext, name: string) =>
  context.confirmedHostilesAtTarget > 0
    ? null
    : refused(strategyMsg(context.locale ?? 'en').hatsu.requiresConfirmedHostile(name))

const SUCCESS_REPORTS: Record<Locale, Record<string, string>> = {
  en: {
    'dowsing-chain': 'Dowsing Chain cross-checks available clues without guaranteeing truth.',
    'little-eye': 'Little Eye observes the area through a controlled insect.',
    'secret-window': 'Secret Window attaches persistent surveillance to the area.',
    'emperor-time':
      "Emperor Time strengthens the local response at the cost of Kurapika's lifespan.",
    'steal-chain': 'Steal Chain drains an observed user and hinders their aura.',
    'chain-jail': 'Chain Jail forces a confirmed Spider into Zetsu.',
    erigeron: 'Erigeron stimulates the development of a local ally’s Nen.',
    'benjamin-aura': 'Benjamin focuses his Ren to strengthen the local defense.',
    'benjamin-baton': 'Benjamin Baton mobilizes the legacy of an eliminated loyal soldier.',
    'air-blow': 'Air Blow targets a known threat. Area denial is a scenario rule.',
    culdcept: 'Culdcept temporarily neutralizes an observed opposing ability.',
    'biohazard-hinrigh': 'Biohazard animates objects in the area to control access.',
    contagion: "Contagion extends the Heil-Ly network from Morena's position.",
  },
  fr: {
    'dowsing-chain': 'Dowsing Chain recoupe les indices disponibles sans garantir la vérité.',
    'little-eye': 'Little Eye observe la zone par l’intermédiaire d’un insecte contrôlé.',
    'secret-window': 'Secret Window attache une surveillance persistante à la zone.',
    'emperor-time':
      'Emperor Time renforce la réponse locale, au prix de la durée de vie de Kurapika.',
    'steal-chain': 'Steal Chain draine un utilisateur observé et entrave son aura.',
    'chain-jail': 'Chain Jail impose le Zetsu à une Araignée confirmée.',
    erigeron: 'Erigeron stimule le développement du Nen d’un allié sur place.',
    'benjamin-aura': 'Benjamin concentre son Ren pour renforcer la défense locale.',
    'benjamin-baton': 'Benjamin Baton mobilise l’héritage d’un soldat loyal éliminé.',
    'air-blow':
      'Air Blow vise une menace identifiée. Le blocage de zone est une règle de ce scénario.',
    culdcept: 'Culdcept neutralise temporairement une capacité adverse observée.',
    'biohazard-hinrigh': 'Biohazard anime les objets de la zone pour en contrôler les accès.',
    contagion: 'Contagion étend le réseau Heil-Ly depuis la position de Morena.',
  },
}

const successReport = (context: StrategyHatsuContext, abilityId: string) =>
  SUCCESS_REPORTS[context.locale ?? 'en'][abilityId]

export const BATON_PAGES: Record<string, string> = {
  musse: 'secret-window',
  vincent: 'air-blow',
  shikaku: 'culdcept',
}
const ADAPTERS: Record<string, Adapter> = {
  'dowsing-chain': (context) => accepted(['RECON'], 1, successReport(context, 'dowsing-chain')),
  'little-eye': (context) => accepted(['RECON'], 2, successReport(context, 'little-eye')),
  'secret-window': (context) => accepted(['RECON'], 2, successReport(context, 'secret-window')),
  'emperor-time': (context) =>
    currentLocation(context, 'Emperor Time') ??
    accepted(['GUARD'], 3, successReport(context, 'emperor-time')),
  'steal-chain': (context) =>
    currentLocation(context, 'Steal Chain') ??
    confirmedTarget(context, 'Steal Chain') ??
    (context.targetUsesNen
      ? null
      : refused(
          context.locale === 'fr'
            ? 'Aucune capacité identifiée au contact.'
            : 'No known ability within reach.',
        )) ??
    accepted(['DENIAL'], 3, successReport(context, 'steal-chain')),
  'chain-jail': (context) =>
    canBindSpider(context.targetHasSpider) && context.targetLocationId === context.sourceLocationId
      ? accepted(['DENIAL'], 3, successReport(context, 'chain-jail'))
      : refused(strategyMsg(context.locale ?? 'en').hatsu.chainJailRequiresSpider),
  erigeron: (context) =>
    currentLocation(context, 'Erigeron') ??
    accepted(['GUARD'], 2, successReport(context, 'erigeron')),
  'benjamin-aura': (context) =>
    currentLocation(context, 'Aura Manipulation') ??
    accepted(['GUARD'], 2, successReport(context, 'benjamin-aura')),
  'benjamin-baton': (context) =>
    context.eliminatedAllies > 0 &&
    context.inheritedAbility &&
    Object.values(BATON_PAGES).includes(context.inheritedAbility)
      ? ADAPTERS[context.inheritedAbility]!({ ...context, abilityId: context.inheritedAbility })
      : refused(strategyMsg(context.locale ?? 'en').hatsu.benjaminBatonRequiresDeath),
  'air-blow': (context) =>
    confirmedTarget(context, 'Air Blow') ??
    accepted(['DENIAL'], 2, successReport(context, 'air-blow')),
  culdcept: (context) =>
    confirmedTarget(context, 'Culdcept') ??
    (context.targetUsesNen
      ? null
      : refused(
          context.locale === 'fr' ? 'Aucune capacité à capturer.' : 'No ability to capture.',
        )) ??
    accepted(['DENIAL'], 3, successReport(context, 'culdcept')),
  'cats-name': (context) => refused(strategyMsg(context.locale ?? 'en').hatsu.catsNamePassive),
  'biohazard-hinrigh': (context) =>
    currentLocation(context, 'Biohazard') ??
    accepted(['DENIAL'], 2, successReport(context, 'biohazard-hinrigh')),
  contagion: (context) =>
    refused(
      context.locale === 'fr'
        ? 'Jouez la négociation à la table de Morena.'
        : 'Play the negotiation at Morena’s table.',
    ),
}

export function strategyHatsuResolution(
  context: StrategyHatsuContext,
  locale: Locale = 'en',
): StrategyHatsuResolution | null {
  // Strategy may narrow a module to board-scale effects, but it may never
  // invent a playable Hatsu that the authoritative Nen catalogue cannot run.
  if (!NEN_MODULE_IDS.has(context.abilityId)) return null
  // The context carries its own locale for callers that build one; the second
  // argument is the fallback, not an override — it used to silently win.
  const adapterContext = { ...context, locale: context.locale ?? locale }
  return ADAPTERS[context.abilityId]?.(adapterContext) ?? null
}

export function hasStrategyHatsuAdapter(abilityId: string): boolean {
  return NEN_MODULE_IDS.has(abilityId) && Boolean(ADAPTERS[abilityId])
}
