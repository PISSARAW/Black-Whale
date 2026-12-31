<script lang="ts">
  import MorenaPiles from '$lib/components/tour/MorenaPiles.svelte'
  import MorenaSetupPanel from '$lib/components/tour/MorenaSetupPanel.svelte'
  import MorenaGameStatus from '$lib/components/tour/MorenaGameStatus.svelte'
  import MorenaPhaseActions from '$lib/components/tour/MorenaPhaseActions.svelte'
  import MorenaVerdictPanel from '$lib/components/tour/MorenaVerdictPanel.svelte'
  import MorenaChallengeCard from '$lib/components/tour/MorenaChallengeCard.svelte'
  import MorenaHatsuSeats from '$lib/components/tour/MorenaHatsuSeats.svelte'
  import MorenaLabPanel from '$lib/components/tour/MorenaLabPanel.svelte'
  import MorenaTranscript from '$lib/components/tour/MorenaTranscript.svelte'
  import MorenaQuestionDossier from '$lib/components/tour/MorenaQuestionDossier.svelte'
  import MorenaEpilogue from '$lib/components/tour/MorenaEpilogue.svelte'
  import ContagionDashboard from '$lib/nen/ContagionDashboard.svelte'
  import AbilityActionWheel from '$lib/nen/AbilityActionWheel.svelte'
  import NenWhyPanel from '$lib/nen/NenWhyPanel.svelte'
  import { presentationFor } from '$lib/nen/abilityPresentation'

  import { link, locale, t } from '$lib/i18n'
  import { activeHatsu } from '$lib/nen/hatsuState'
  import { hatsuById } from '$lib/nen/hatsuRegistry'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import { sitsAtTheTable } from '$lib/tour/morena'
  import { type AnswerCard } from '$lib/tour/morena'
  import { decodeMorenaChallenge } from '$lib/tour/morenaChallenge'
  import {
    adaptMorenaHatsu,
    activateMorenaLabHatsu,
    morenaLabLoadout,
    morenaLabTechniques,
    morenaDockLoadout,
  } from '$lib/tour/morenaHatsuAdapter'
  import { MorenaSession } from '$lib/tour/morenaSession.svelte'
  import { reducedMotion } from '$lib/tour/comfort'
  import { contagionSurfaceAdapter, type ContagionSurfaceCommand } from '$lib/tour/contagionSurface'

  let {
    session,
    incomingChallenge,
    hatsu,
    keyboardActive,
    onCast,
  }: {
    session: MorenaSession
    incomingChallenge: ReturnType<typeof decodeMorenaChallenge>
    hatsu: ReturnType<typeof adaptMorenaHatsu>
    keyboardActive: boolean
    onCast: (hand: 'first' | 'second' | 'third') => void
  } = $props()
  const copy = $derived($t.tour.morena)
  const view = $derived(session.view)
  const game = $derived(session.game)
  const choice = $derived(session.choice)
  const challengeWaiting = $derived(session.challengeWaiting)
  const currentChallengeSeed = $derived(session.currentChallengeSeed)
  const previousChallengeStreak = $derived(session.previousChallengeStreak)
  const labTechniques = $derived(morenaLabTechniques($locale))
  const dockHatsu = $derived($activeHatsu ? localizeHatsu($activeHatsu, $locale) : null)
  const dockHatsuFits = $derived(Boolean($activeHatsu && sitsAtTheTable($activeHatsu.kind)))
  const contagionProfile = hatsuById('contagion')!
  const contagionNamed = $derived(localizeHatsu(contagionProfile, $locale))
  const contagionPresentation = presentationFor('contagion')
  let selectedContagionActionId = $state<string | null>('open-game')
  const selectedContagionAction = $derived(
    contagionPresentation?.actions.find(({ entry }) => entry.id === selectedContagionActionId) ??
      contagionPresentation?.actions.find(({ entry }) => entry.visibility === 'available') ??
      null,
  )

  $effect(() => {
    if (!contagionPresentation) return
    if (contagionPresentation.actions.some(({ entry }) => entry.id === selectedContagionActionId))
      return
    selectedContagionActionId =
      contagionPresentation.actions.find(({ entry }) => entry.visibility === 'available')?.entry
        .id ?? null
  })
  const nameOfCard = (card: AnswerCard) => copy.cards[card].name
  const seats = $derived(hatsu.seats)
  const keyed = $derived(hatsu.keyed)
  const knowsInfection = $derived(session.discoveredQuestions.includes('if-yes'))

  function dealCanonical() {
    session.setCheats(true)
    session.deal(morenaDockLoadout(), 'canonical')
  }

  function dealLab() {
    activateMorenaLabHatsu(session.labHatsuId)
    session.setCheats(!session.labClean)
    session.deal(morenaLabLoadout(session.labHatsuId), 'lab')
  }
  function walkOut() {
    session.dispatch({ kind: 'leave' })
  }

  const contagionAdapter = $derived(
    contagionPresentation
      ? contagionSurfaceAdapter({
          presentation: contagionPresentation,
          name: contagionNamed.name,
          owner: contagionNamed.owner,
          reducedMotion: $reducedMotion,
          state: {
            view,
            game,
            progress: session.progress,
            choice,
            techniquePage: keyed.find((seat) => !seat.usedUp)?.page ?? null,
          },
          reasons: $t.abilities.surface,
          execute: (command: ContagionSurfaceCommand) => {
            if (command.kind === 'open-game') {
              dealCanonical()
              return
            }
            if (command.kind === 'game') {
              session.dispatch(command.command)
              return
            }
            if (command.kind === 'witness-murder') {
              session.observeMurder()
              return
            }
            session.showMenu()
          },
        })
      : null,
  )
  const contagionModel = $derived(
    contagionPresentation && selectedContagionAction && contagionAdapter
      ? contagionAdapter.modelFor(contagionPresentation, selectedContagionAction.entry.id)
      : null,
  )
  /** What Morena said to the last question asked, for the panel's read-out. */
  const lastAsked = $derived(game.asked.length ? game.asked[game.asked.length - 1] : null)
  /** The answer card removed during that exchange, shown beside Morena's reply. */
  const lastRemoved = $derived.by(() => {
    for (let index = game.log.length - 1; index >= 0; index -= 1) {
      const beat = game.log[index]
      if (beat.kind === 'taken') return beat.card
    }
    return null
  })
</script>

{#if contagionPresentation && selectedContagionAction && contagionAdapter}
  <details
    class="mb-4 rounded border border-[#d94f68]/30 bg-[#0b0b0d]"
    data-module-wheel="contagion"
  >
    <summary
      class="cursor-pointer list-none px-3 py-2 text-xs font-semibold uppercase tracking-widest text-[#d94f68] marker:hidden"
    >
      {contagionNamed.name} · {$t.abilities.actionWheel}
    </summary>
    <div class="grid gap-2 border-t border-[#d94f68]/20 p-3">
      <AbilityActionWheel
        presentation={contagionPresentation}
        selected={selectedContagionAction.entry.id}
        onSelect={(actionId) => (selectedContagionActionId = actionId)}
        availability={contagionAdapter.availability}
        onDispatch={(actionId) => contagionAdapter.dispatch(actionId)}
      />
      <NenWhyPanel
        plan={selectedContagionAction.plan}
        text={selectedContagionAction.text[$locale]}
        compact
      />
    </div>
  </details>
{/if}

{#if (view === 'menu' || view === 'rules') && challengeWaiting}
  <MorenaChallengeCard incoming={incomingChallenge} path={$link('/tour/morena')} />
{/if}

{#if view === 'menu'}
  {#if session.resumeAvailable && !challengeWaiting}
    <section
      class="mb-4 rounded border border-[#FFD700]/50 bg-[#171407] p-3"
      data-testid="morena-resume"
    >
      <h2 class="text-sm font-semibold text-[#FFD700]">{copy.menu.resumeTitle}</h2>
      <p class="mt-1 text-xs text-[#FFFFF0]/65">{copy.menu.resumeBody}</p>
      <div class="mt-3 flex flex-wrap gap-2">
        <button
          class="rounded bg-[#FFD700] px-3 py-2 text-xs font-semibold text-black"
          onclick={() => session.resume()}>{copy.menu.resume}</button
        >
        <button
          class="rounded border border-[#555] px-3 py-2 text-xs text-[#FFFFF0]"
          onclick={() => session.abandonResume()}>{copy.menu.abandonSave}</button
        >
      </div>
    </section>
  {/if}
  <MorenaSetupPanel
    mode="menu"
    onDeal={dealCanonical}
    onRules={() => session.showRules()}
    onBack={() => session.showMenu()}
  />
  {#if dockHatsu}
    <p
      class="mt-3 rounded border border-[#333] px-3 py-2 text-xs {dockHatsuFits
        ? 'text-[#8ecae6]'
        : 'text-[#FFFFF0]/50'}"
    >
      {dockHatsuFits ? copy.menu.carrying(dockHatsu.name) : copy.menu.incompatible(dockHatsu.name)}
    </p>
  {/if}
  {#if session.labUnlocked}
    <button
      type="button"
      data-testid="morena-open-lab"
      class="mt-3 w-full rounded border border-[#805ad5]/70 bg-[#140f20] px-4 py-3 text-sm font-semibold text-[#cbb6ff] transition hover:border-[#a78bfa] hover:bg-[#1d1530]"
      onclick={() => session.showLab()}
    >
      {copy.lab.open}
    </button>
  {/if}
  <MorenaQuestionDossier discovered={session.discoveredQuestions} />
  {#if session.progress.member}
    <MorenaEpilogue
      state={null}
      progress={session.progress}
      onWitness={() => session.observeMurder()}
      onLeave={() => session.leaveEpilogue()}
      onKill={(status) => session.recordKill(status)}
    />
  {/if}
{:else if view === 'rules'}
  <MorenaSetupPanel
    mode="rules"
    onDeal={dealCanonical}
    onRules={() => session.showRules()}
    onBack={() => session.showMenu()}
  />
{:else if view === 'lab'}
  <MorenaLabPanel
    techniques={labTechniques}
    selectedId={session.labHatsuId}
    clean={session.labClean}
    onSelect={(id) => session.selectLabHatsu(id)}
    onCleanChange={(clean) => session.setLabClean(clean)}
    onDeal={dealLab}
    onBack={() => session.showMenu()}
  />
{:else}
  <MorenaGameStatus {game} {nameOfCard} />

  <!-- The room, ten seconds behind itself. Said while it is true and not
             a word afterwards: what the reader can see is that the light is
             wrong, and this is the sentence that names why. -->
  <!-- The quatrain, once the beast has written it. Printed as a poem and
             not as a read-out: the technique is cryptic verse, and a line
             saying "she marked the Back" would be the page playing the game
             for the reader. Kept for the rest of the hand, and after it — a
             prophecy that came true is still what was written. -->
  <!-- The owl's recording, which is the one thing at this table that does
             not go out of date because it is already out of date: seven cards
             as a bird on the bulkhead had them at the moment somebody thought
             to look. The ones spent since are still in it — that is what a
             recording is — and the corner of the room is showing the same
             footage as a picture. -->
  {#if lastAsked}
    <div
      class="mode-hud mode-hud-surface mt-3 p-3"
      data-tone="rose"
      data-testid="morena-turn-result"
    >
      <p class="mode-hud-label">
        {copy.askedLabel}
      </p>
      <p class="text-sm font-semibold text-[#FFFFF0]">{copy.questions[lastAsked].title}</p>
      <p class="mode-hud-label mt-2">
        {copy.answerLabel}
      </p>
      <p class="mt-1 text-sm italic leading-relaxed text-[#FFFFF0]/80">
        {copy.questions[lastAsked].morena}
      </p>
      {#if lastRemoved}
        <p class="mt-3 border-t border-[#3a2b33] pt-2 text-xs text-[#FFFFF0]/55">
          <span class="text-[#d94f68]">{copy.removedLabel}</span>
          {nameOfCard(lastRemoved)}
        </p>
      {/if}
    </div>
  {/if}

  {#if game.phase !== 'over'}
    {#if seats.length}
      <MorenaHatsuSeats {game} {seats} {keyed} auraColor={hatsu.auraColor} {onCast} />
    {/if}
    <MorenaPhaseActions
      {game}
      {choice}
      {nameOfCard}
      onCommand={(command) => session.dispatch(command)}
      onChoice={(card) => session.choose(card)}
      {knowsInfection}
      {keyboardActive}
    />
    <div class="mt-4 border-t border-[#222] pt-3">
      <p class="text-[11px] leading-snug text-[#FFFFF0]/45">{copy.hatsu.leaveWarning}</p>
      <button
        class="mt-2 rounded border border-[#444] px-3 py-1.5 text-xs text-[#FFFFF0]/80 hover:border-[#ef3340]"
        onclick={walkOut}>{copy.hatsu.leave}</button
      >
    </div>
  {:else if game.verdict}
    <MorenaVerdictPanel
      {game}
      progress={session.progress}
      {knowsInfection}
      onAgain={() => session.replay()}
      onLeave={() => session.showMenu()}
      onLab={session.labUnlocked ? () => session.showLab() : undefined}
    />
    <MorenaEpilogue
      state={session.epilogue}
      progress={session.progress}
      onWitness={() => session.observeMurder()}
      onLeave={() => session.leaveEpilogue()}
      onKill={(status) => session.recordKill(status)}
    />
    <MorenaQuestionDossier discovered={session.discoveredQuestions} />
    <MorenaChallengeCard
      {game}
      seed={currentChallengeSeed}
      detectionSeed={session.currentDetectionSeed}
      previousStreak={previousChallengeStreak}
      path={$link('/tour/morena')}
    />
  {/if}

  <details class="mt-5 rounded border border-[#292929] bg-[#080808]" data-testid="morena-analysis">
    <summary
      class="cursor-pointer list-none px-3 py-2 text-xs font-semibold text-[#FFFFF0]/65 marker:hidden hover:text-[#FFFFF0]"
    >
      {copy.analysis.title}
    </summary>
    <div class="border-t border-[#222] p-3">
      <p class="text-xs leading-relaxed text-[#FFFFF0]/45">{copy.analysis.hint}</p>

      <div class="mt-5 border-t border-[#222] pt-4">
        <MorenaPiles {game} {copy} />
      </div>

      <div class="mt-5">
        <ContagionDashboard
          {game}
          model={contagionModel ?? undefined}
          progress={session.progress}
          members={session.progress.member
            ? [
                {
                  memberId: session.progress.member.memberId,
                  label: session.progress.member.label,
                  level: session.progress.member.level,
                  kills: session.progress.member.kills,
                },
              ]
            : []}
        />
      </div>

      <MorenaTranscript {game} {nameOfCard} />
    </div>
  </details>
{/if}
