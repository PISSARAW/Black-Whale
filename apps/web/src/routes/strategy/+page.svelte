<script lang="ts">
  import { canContinue } from './campaign'
  import ModeCommand from '$lib/components/game/ModeCommand.svelte'
  import ModeHudGauge from '$lib/components/game/ModeHudGauge.svelte'
  import type { PageData } from './$types'
  import './strategy.css'
  import StrategyBattlefield from '$lib/components/strategy/StrategyBattlefield.svelte'
  import TourModeFullscreen from '$lib/components/tour/TourModeFullscreen.svelte'
  import StrategyDiplomacyPanel from '$lib/components/strategy/StrategyDiplomacyPanel.svelte'
  import StrategyDebrief from '$lib/components/strategy/StrategyDebrief.svelte'
  import StrategyFactionPicker from '$lib/components/strategy/StrategyFactionPicker.svelte'
  import GameManualOverlay from '$lib/components/tour/GameManualOverlay.svelte'
  import { hatsuById } from '$lib/nen/hatsuRegistry'
  import {
    COMMAND_POINTS_PER_TURN,
    VICTORY_POINTS_TARGET,
    strategicRoleForHatsu,
  } from '$lib/strategy/rules'
  import { locale, t } from '$lib/i18n'
  import StrategyOperationNav from '$lib/components/strategy/StrategyOperationNav.svelte'
  import { displayName } from '$lib/utils/displayNames'
  import { createStrategySession } from './StrategySession.svelte'

  let { data }: { data: PageData } = $props()
  const session = createStrategySession(() => data)
</script>

<svelte:window onkeydown={session.handleKeydown} />

<main class="strategy-shell min-h-[calc(100vh-4rem)] bg-[#020617] text-sky-50 font-sans">
  {#if data.error}
    <section
      class="mx-auto flex max-w-2xl flex-col items-center justify-center pt-24 text-center"
      role="alert"
    >
      <p class="mb-4 text-[10px] font-bold uppercase tracking-widest text-red-500">
        {$t.strategy.ui.accessDenied}
      </p>
      <h1 class="mb-4 font-black text-4xl text-white">{data.error}</h1>
      <span class="text-sm text-red-200/60">{$t.strategy.ui.checkConnection}</span>
    </section>
  {:else if !session.ready}
    <section
      class="mx-auto flex max-w-2xl flex-col items-center justify-center pt-24 text-center"
      aria-live="polite"
    >
      <div
        class="mb-4 flex items-center gap-3 rounded-full border border-sky-500/30 bg-sky-950/40 px-5 py-2"
      >
        <span class="h-2 w-2 animate-pulse rounded-full bg-sky-400"></span>
        <h1 class="text-[10px] font-bold uppercase tracking-widest text-sky-400">
          {$t.strategy.ui.initializing}
        </h1>
      </div>
    </section>
  {:else if !session.playerFactionId}
    <StrategyOperationNav scenarios={data.scenarios} currentId={data.scenario?.id} />
    <StrategyFactionPicker
      chapterNumber={data.cutoff?.chapterNumber}
      factions={session.playableFactions}
      scenario={data.scenario ?? undefined}
      saved={session.availableSave}
      onselect={session.selectFaction}
      onresume={session.resumeScenario}
    />
  {:else}
    <div
      class="grid min-h-[calc(100vh-4rem)] grid-cols-1 md:grid-cols-[minmax(22rem,28rem)_minmax(0,1fr)]"
    >
      <TourModeFullscreen />
      <aside class="mode-hud flex flex-col border-r border-sky-900/40 bg-[#0a0f1c]/95">
        <header class="mode-hud-surface p-6">
          <button
            class="mode-hud-button mb-4"
            type="button"
            onclick={() => (session.playerFactionId = null)}
            >← {$t.strategy.ui.backToFactions}</button
          >
          <p class="mode-hud-label">
            {$t.strategy.ui.tacticalNetwork}
          </p>
          <h1 class="mode-hud-title mt-1">{session.playerFaction?.name}</h1>
          <span class="mode-hud-label mt-2 block"
            >{$t.strategy.ui.turn}
            <strong class="mode-hud-value"
              >{Math.min(session.simStore.currentTurn, data.scenario?.maxTurns ?? 8)} / {data
                .scenario?.maxTurns ?? 8}</strong
            ></span
          >
        </header>

        <div
          class="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-sky-900/50"
        >
          {#if session.simStore.scenarioEvent}
            <section class="mb-6 rounded-sm border-l-2 border-amber-400 bg-amber-950/20 p-4">
              <span class="text-[9px] font-bold uppercase tracking-widest text-amber-500"
                >{$t.strategy.ui.scheduledEvent}</span
              >
              <strong class="mt-1 block font-black text-sm text-amber-200"
                >{session.simStore.scenarioEvent.title}</strong
              >
              <p class="mt-2 text-xs leading-relaxed text-amber-100/70">
                {session.simStore.scenarioEvent.description}
              </p>
            </section>
          {/if}
          <section class="mb-8">
            <div class="mode-hud-surface grid gap-3 p-4">
              <div>
                <p class="mode-hud-label">{$t.strategy.ui.currentObjective}</p>
                <strong class="mt-1 block text-sm text-white">
                  {session.objective?.title ?? $t.strategy.ui.objectiveUnavailable}
                </strong>
                <p class="mt-1 text-xs text-slate-300">
                  {session.objective?.description ?? $t.strategy.ui.tacticalAnalysis}
                </p>
              </div>
              {#if session.objective && session.objective.target > 0}
                <ModeHudGauge
                  label={session.objective.complete
                    ? $t.strategy.ui.completed
                    : $t.strategy.ui.currentObjective}
                  value={session.objective.current}
                  max={session.objective.target}
                  tone={session.objective.complete ? 'success' : undefined}
                  kind="progressbar"
                />
              {/if}
              <ModeHudGauge
                label={$t.strategy.ui.influence}
                value={session.simStore.victoryPoints}
                max={VICTORY_POINTS_TARGET}
                tone={session.simStore.gameWon ? 'success' : undefined}
                kind="progressbar"
              />
            </div>
          </section>

          <section class="mb-8 border-t border-sky-900/30 pt-6">
            <div class="mb-4 flex items-center justify-between">
              <h2 class="text-xs font-black uppercase tracking-widest text-white">
                {$t.strategy.ui.newOrder}
              </h2>
              <span class="mode-hud-value"
                >{session.remainingCommandPoints} / {COMMAND_POINTS_PER_TURN} PC</span
              >
            </div>

            <label class="mt-4 block">
              <span
                class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-sky-500/60"
                >{$t.strategy.ui.action}</span
              >
              <select
                bind:value={session.selectedOrderType}
                class="w-full rounded-sm border border-sky-900/50 bg-[#060b14] p-3 text-xs text-sky-50 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
              >
                <option value="MOVE">{$t.strategy.ui.orderOptions.MOVE}</option>
                <option value="SCOUT">{$t.strategy.ui.orderOptions.SCOUT}</option>
                <option value="GUARD">{$t.strategy.ui.orderOptions.GUARD}</option>
                <option value="HATSU">{$t.strategy.ui.orderOptions.HATSU}</option>
              </select>
            </label>
            {#if session.selectedOrderType === 'HATSU'}
              <label class="mt-4 block">
                <span
                  class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-sky-500/60"
                  >Hatsu</span
                >
                <select
                  bind:value={session.selectedAbilityId}
                  class="w-full rounded-sm border border-sky-900/50 bg-[#060b14] p-3 text-xs text-sky-50 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
                >
                  <option value="">{$t.strategy.ui.chooseAbility}</option>
                  {#each session.availableHatsu as profile (profile.id)}
                    <option
                      value={profile.id}
                      disabled={(session.simStore.hatsuCooldowns[profile.id] ?? 0) >
                        session.simStore.currentTurn}
                      >{profile.name}{(session.simStore.hatsuCooldowns[profile.id] ?? 0) >
                      session.simStore.currentTurn
                        ? ` · ${$t.strategy.ui.availableTurn(session.simStore.hatsuCooldowns[profile.id])}`
                        : ''}</option
                    >
                  {/each}
                </select>
                {#if session.selectedCharacterId && !session.availableHatsu.length}
                  <span class="mt-1 block text-[10px] text-red-400/80"
                    >{$t.strategy.ui.noTacticalHatsu}</span
                  >
                {:else if session.selectedHatsu}
                  <span
                    class="mt-1 block text-[10px] font-bold uppercase tracking-widest text-sky-400/80"
                    >{$t.strategy.ui.hatsuRoles[
                      strategicRoleForHatsu(session.selectedHatsu.kind)
                    ]}</span
                  >
                {/if}
              </label>
            {/if}
            <label class="mt-4 block">
              <span
                class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-sky-500/60"
                >{$t.strategy.ui.unit}</span
              >
              <select
                bind:value={session.selectedCharacterId}
                class="w-full rounded-sm border border-sky-900/50 bg-[#060b14] p-3 text-xs text-sky-50 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
              >
                <option value="">{$t.strategy.ui.chooseUnit}</option>
                {#each session.playerFaction?.members ?? [] as member (member.character.id)}
                  <option
                    value={member.character.id}
                    disabled={session.conditionForCharacter(member.character.id) === 'Eliminated'}
                    >{displayName(member.character.canonicalName, $locale)} · {session.conditionForCharacter(
                      member.character.id,
                    )} ·

                    {session.currentLocation(member.character.id)}</option
                  >
                {/each}
              </select>
            </label>
            {#if session.selectedOrderType !== 'GUARD'}
              <label class="mt-4 block">
                <span
                  class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-sky-500/60"
                >
                  {session.selectedOrderType === 'SCOUT'
                    ? $t.strategy.ui.destinations.scout
                    : session.selectedOrderType === 'HATSU'
                      ? $t.strategy.ui.destinations.hatsu
                      : $t.strategy.ui.destinations.move}
                </span>
                <select
                  bind:value={session.selectedLocationId}
                  class="w-full rounded-sm border border-sky-900/50 bg-[#060b14] p-3 text-xs text-sky-50 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
                >
                  <option value="">{$t.strategy.ui.chooseZone}</option>
                  {#each session.playableLocations as location (location.id)}
                    <option value={location.id}>{location.name}</option>
                  {/each}
                </select>
              </label>
            {/if}
            <div class="mt-6 grid">
              <ModeCommand
                label={$t.strategy.ui.addToPlan}
                shortcut="F"
                disabled={!session.orderReady || session.simStore.gameOver}
                onclick={session.queueOrder}
              />
            </div>
          </section>

          <StrategyDiplomacyPanel
            factions={session.simStore.activeFactions.filter(
              (faction) => faction.id !== session.playerFactionId,
            )}
            relationships={session.simStore.relationships}
            pending={session.pendingDiplomacy}
            bind:selectedFactionId={session.selectedDiplomacyFactionId}
            bind:selectedAction={session.selectedDiplomacyAction}
            onqueue={session.queueDiplomacy}
          />

          <section class="mb-8 border-t border-sky-900/30 pt-6">
            <div class="mb-4">
              <h2 class="text-xs font-black uppercase tracking-widest text-white">
                {$t.strategy.ui.operationalSequence}
              </h2>
            </div>
            {#if session.pendingOrders.length}
              <ul class="space-y-3">
                {#each session.pendingOrders as order (order.characterId)}
                  <li
                    class="flex items-center justify-between gap-3 rounded-sm border border-sky-900/40 bg-[#060b14]/50 p-3"
                  >
                    <div class="min-w-0">
                      <strong class="block truncate text-xs text-sky-100"
                        >{session.memberName(order.characterId)}</strong
                      >
                      <span class="block truncate text-[10px] text-sky-200/50"
                        >{order.type === 'HATSU'
                          ? (hatsuById(order.abilityId)?.name ??
                            $t.strategy.ui.orderLabels[order.type])
                          : $t.strategy.ui.orderLabels[order.type]} · {session.locationById.get(
                          order.locationId,
                        )?.name ?? order.locationId}</span
                      >
                    </div>
                    <button
                      type="button"
                      class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-950/40 text-red-400 hover:bg-red-900 hover:text-white"
                      aria-label={$t.strategy.ui.removeOrder(session.memberName(order.characterId))}
                      onclick={() => session.removeOrder(order.characterId)}>×</button
                    >
                  </li>
                {/each}
              </ul>
            {:else}
              <p
                class="rounded-sm border border-sky-900/20 bg-sky-950/10 p-4 text-xs italic text-sky-200/40"
              >
                {$t.strategy.ui.emptyPlan}
              </p>
            {/if}
          </section>

          <section class="border-t border-sky-900/30 pt-6">
            <div class="mb-4">
              <h2 class="text-xs font-black uppercase tracking-widest text-white">
                {$t.strategy.ui.tacticalLog}
              </h2>
            </div>
            <div
              class="max-h-40 overflow-y-auto rounded-sm border border-sky-900/40 bg-[#040810] p-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-sky-900/50"
              aria-live="polite"
            >
              {#each session.simStore.turnReports as report, index (`${index}:${report}`)}<p
                  class="mb-2 text-[10px] leading-relaxed text-sky-200/60 last:mb-0"
                >
                  <span class="mr-1 text-sky-500/50">›</span>
                  {report}
                </p>{/each}
            </div>
          </section>
        </div>

        <footer class="border-t border-sky-900/50 bg-[#060b14]/80 p-5">
          {#if session.errorMessage}<p
              class="mb-3 rounded bg-red-950/40 p-2 text-xs font-medium text-red-400"
              role="alert"
            >
              {session.errorMessage}
            </p>{/if}
          <div class="grid">
            <ModeCommand
              label={session.simStore.gameWon
                ? $t.strategy.ui.strategicVictory
                : session.simStore.gameLost
                  ? $t.strategy.ui.operationEnded
                  : $t.strategy.ui.executeTurn(session.spentCommandPoints)}
              shortcut="Shift+Enter"
              keyLabel={$locale === 'fr' ? '⇧ Entrée' : '⇧ Enter'}
              primary
              disabled={session.simStore.gameOver}
              onclick={session.handleEndTurn}
            />
          </div>
        </footer>
      </aside>

      <section
        class="flex min-w-0 flex-col bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-sky-900/20 via-[#020617] to-black p-4 sm:p-8"
      >
        {#if session.simStore.gameOver}
          <StrategyDebrief
            won={session.simStore.gameWon}
            turn={Math.min(session.simStore.currentTurn - 1, data.scenario?.maxTurns ?? 8)}
            victoryPoints={session.simStore.victoryPoints}
            reports={session.simStore.turnReports}
            onrestart={session.restartScenario}
            oncontinue={canContinue(session.campaignSave, data)
              ? session.continueCampaign
              : undefined}
          />
        {/if}
        <div
          class="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p class="text-[10px] font-bold uppercase tracking-widest text-sky-500/50">
              {$t.strategy.ui.restrictedSituation}
            </p>
            <h2 class="mt-1 font-black text-3xl text-white">Black Whale</h2>
          </div>
        </div>
        <StrategyBattlefield
          markers={session.markers}
          hatsuCues={session.simStore.hatsuCues}
          inputDisabled={session.manualOpen}
        />
        <p
          class="mt-4 flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-sky-200/50"
        >
          <span class="flex items-center gap-1.5"
            ><i class="inline-block h-2 w-2 rounded-full border border-sky-400 bg-sky-900"></i>
            {$t.strategy.ui.yourUnits}</span
          >
          <span class="flex items-center gap-1.5"
            ><i class="inline-block h-2 w-2 rounded-full border border-sky-700 bg-[#0a0f1c]"></i>
            Contacts
            {$t.strategy.ui.observedContacts}</span
          >
        </p>
      </section>
    </div>
  {/if}

  <GameManualOverlay
    open={session.manualOpen}
    title="Strategy Mode"
    titleFr="Mode Stratégie"
    objective="Command your faction across the Black Whale. Deploy units, assign Hatsu roles, and achieve your objectives before turns run out."
    objectiveFr="Commandez votre faction à travers le Black Whale. Déployez vos unités, assignez des rôles Hatsu et atteignez vos objectifs avant la fin des tours."
    controls={[
      {
        keys: ['Click'],
        description: 'Select units and zones / Select orders',
        descriptionFr: 'Sélectionner unités et zones / Sélectionner ordres',
      },
      {
        keys: ['F'],
        description: 'Queue the prepared order',
        descriptionFr: 'Ajouter l’ordre préparé au plan',
      },
      {
        keys: ['M'],
        description: 'Switch between map and 3D',
        descriptionFr: 'Basculer carte tactique / 3D',
      },
      { keys: ['Shift+Enter'], description: 'Execute the turn', descriptionFr: 'Exécuter le tour' },
      {
        keys: ['?', 'H'],
        description: 'Open Instruction Manual',
        descriptionFr: "Ouvrir le mode d'emploi",
      },
    ]}
    onClose={() => (session.manualOpen = false)}
  />
</main>
