<script lang="ts">
  import AnalysisPanel from './AnalysisPanel.svelte'
  import AntokibaBookSlots from './AntokibaBookSlots.svelte'
  import CardListPanel from './CardListPanel.svelte'
  import GuidePanel from './GuidePanel.svelte'
  import ContactPanel from './ContactPanel.svelte'
  import type { ContactAction } from './contact'
  import MagneticPanel from './MagneticPanel.svelte'
  import TracePanel from './TracePanel.svelte'
  import type { TraceView } from './traceSpell'
  import VisionPanel from './VisionPanel.svelte'
  import type { DiscoveryProgress } from './discoveryProgress'
  import { demoPlayers, type DemoPlayerId } from './demoPlayers'
  import { lotteryPrizes } from './lottery'
  import SpellBookSlots from './SpellBookSlots.svelte'
  import type { PlayableContest } from './course'
  import type { AntokibaSave } from './antokibaSave'
  import type { TeleportArrival, TeleportDestination } from './teleport'

  let {
    stage,
    practicedGain,
    rewards,
    swordOwned,
    spells,
    contact,
    cardListReading,
    discoveryProgress,
    onLottery,
    onVision,
    trace,
    onTrace,
    magnetic,
    onMagnetic,
    onGuide,
    onAnalysis,
    onList,
    onContact,
    paladinNecklaceMaterialized,
    onNecklaceAction,
    onPractice,
    onReturn,
    onDeparture,
    companionDestinations,
    onAccompany,
    onClose,
  }: Pick<
    AntokibaSave,
    | 'stage'
    | 'practicedGain'
    | 'rewards'
    | 'swordOwned'
    | 'spells'
    | 'contact'
    | 'cardListReading'
    | 'paladinNecklaceMaterialized'
  > & {
    discoveryProgress: DiscoveryProgress
    onPractice: () => void
    onNecklaceAction: (action: 'gain' | 'recycle') => void
    onContact: (action: ContactAction) => void
    onList: (contest: PlayableContest) => void
    onAnalysis: (contest: PlayableContest) => void
    onGuide: (contest: PlayableContest) => void
    onVision: (player: DemoPlayerId) => void
    trace: TraceView
    onTrace: (player: DemoPlayerId) => void
    magnetic: Partial<Record<DemoPlayerId, TeleportArrival>>
    onMagnetic: (player: DemoPlayerId) => void
    onLottery: () => void
    onReturn?: () => void
    onDeparture?: () => void
    companionDestinations: TeleportDestination[]
    onAccompany: (destination: TeleportDestination) => void
    onClose: () => void
  } = $props()
  let { analysisTarget, guideTarget, visionTarget, lotteryPrize, traceTarget, magneticTarget } =
    $derived(discoveryProgress)
  let spellPanel = $state<
    'contact' | 'list' | 'analysis' | 'guide' | 'vision' | 'trace' | 'magnetic' | null
  >(null)
  let magneticOptions = $derived(Object.keys(magnetic) as DemoPlayerId[])
  const closeSpell = () => (spellPanel = null)
</script>

{#if spellPanel === 'contact'}
  <ContactPanel session={contact} onAction={onContact} onBack={closeSpell} />
{:else if spellPanel === 'magnetic'}
  <MagneticPanel options={magneticOptions} onCast={onMagnetic} onBack={closeSpell} />
{:else if spellPanel === 'trace'}
  <TracePanel target={traceTarget} view={trace} onCast={onTrace} onBack={closeSpell} />
{:else if spellPanel === 'vision'}
  <VisionPanel target={visionTarget} onCast={onVision} onBack={closeSpell} />
{:else if spellPanel === 'guide'}
  <GuidePanel target={guideTarget} onCast={onGuide} onBack={closeSpell} />
{:else if spellPanel === 'analysis'}
  <AnalysisPanel target={analysisTarget} onCast={onAnalysis} onBack={closeSpell} />
{:else if spellPanel === 'list'}
  <CardListPanel reading={cardListReading} onCast={onList} onBack={closeSpell} />
{:else}
  <h2>Classeur <span class="island-marker">Book</span></h2>
  <AntokibaBookSlots
    {rewards}
    {swordOwned}
    {paladinNecklaceMaterialized}
    onMaterializeNecklace={() => onNecklaceAction('gain')}
  />
  {#if lotteryPrize}
    {@const prize = lotteryPrizes[lotteryPrize]}
    <div class="island-slot island-owned" aria-label="Carte obtenue avec Loterie">
      <span>Nº {lotteryPrize} · rang {prize.rank}</span>
      <strong role="status">{prize.name}</strong>
      <small>{prize.effect}</small>
    </div>
  {/if}
  {#if paladinNecklaceMaterialized}
    <p role="status">Objet en main · Collier du Paladin (rang D)</p>
  {/if}
  {#if spells.length}
    <SpellBookSlots
      cards={spells}
      {onReturn}
      {onDeparture}
      {companionDestinations}
      {onAccompany}
      onRecycle={paladinNecklaceMaterialized ? () => onNecklaceAction('recycle') : undefined}
      onContact={swordOwned && !contact ? () => (spellPanel = 'contact') : undefined}
      onLottery={!lotteryPrize ? onLottery : undefined}
      onMagnetic={swordOwned && !magneticTarget ? () => (spellPanel = 'magnetic') : undefined}
      onTrace={!traceTarget ? () => (spellPanel = 'trace') : undefined}
      onVision={!visionTarget ? () => (spellPanel = 'vision') : undefined}
      onGuide={!guideTarget ? () => (spellPanel = 'guide') : undefined}
      onAnalysis={!analysisTarget ? () => (spellPanel = 'analysis') : undefined}
      onList={!cardListReading ? () => (spellPanel = 'list') : undefined}
    />
  {/if}
  {#if stage === 'complete'}
    <p role="status">L’épée s’est changée en carte. Elle a rejoint ton classeur.</p>
  {:else if stage === 'eta'}
    <p>Eta te prête une carte d’exercice. Dis « Gain » pour matérialiser son objet.</p>
    {#if practicedGain}
      <p class="island-gain" role="status">Un galet apparaît dans ta main.</p>
    {:else}
      <button class="island-quiet" onclick={onPractice}>Gain</button>
    {/if}
  {/if}
  {#if contact}
    <button class="island-quiet" onclick={() => (spellPanel = 'contact')}
      >Voir la conversation</button
    >
  {/if}
  {#if cardListReading}
    <button class="island-quiet" onclick={() => (spellPanel = 'list')}
      >Voir le dernier relevé</button
    >
  {/if}
  {#if analysisTarget}
    <button class="island-quiet" onclick={() => (spellPanel = 'analysis')}
      >Voir la fiche révélée</button
    >
  {/if}
  {#if guideTarget}
    <button class="island-quiet" onclick={() => (spellPanel = 'guide')}
      >Voir le dernier repère</button
    >
  {/if}
  {#if visionTarget}
    <button class="island-quiet" onclick={() => (spellPanel = 'vision')}
      >Voir le classeur observé</button
    >
  {/if}
  {#if traceTarget}
    <button class="island-quiet" onclick={() => (spellPanel = 'trace')}
      >Voir le suivi de Trace</button
    >
  {/if}
  {#if magneticTarget}
    <p>Force magnétique · Joueur rejoint : {demoPlayers[magneticTarget].name}.</p>
  {/if}
{/if}
<button class="island-primary" onclick={onClose}>
  {stage === 'eta' ? 'Refermer le classeur et partir' : 'Refermer le classeur'}
</button>
