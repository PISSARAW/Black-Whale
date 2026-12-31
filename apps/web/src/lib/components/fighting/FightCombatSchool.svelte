<script lang="ts">
  import {
    COMBAT_FIGHTERS,
    combatLessonsFor,
    combatRoute,
    type CombatFighter,
  } from '@black-whale/clash/combatRoutes'
  import { page } from '$app/stores'
  import { admitsRoute, admitsSignature } from '$lib/fighting/academyReading'
  import { admitsFighters } from '$lib/fighting/readingLimit'
  import type { CombatSchool } from '$lib/fighting/combatSchool'
  import { moveForSlot } from '@black-whale/clash/movesets'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import { useFightBindings, moveInputHint } from '$lib/fighting/fightControlHints'
  import type { FightState } from '@black-whale/clash/types'
  import { DEFAULT_WAKEUP, type WakeupSettings } from '$lib/fighting/combatWakeupPractice'
  import {
    WAKEUP_POSITIONS,
    WAKEUP_REACTIONS,
    WAKEUP_FOLLOWUPS,
    wakeupPracticeLabel,
  } from '$lib/fighting/wakeupPracticeLabels'
  import { isSignatureLesson } from '$lib/fighting/signatureSchool'
  import { signatureCombo } from '$lib/fighting/signatureCombos'
  import { signatureStepLabel } from '$lib/fighting/signatureLessonText'
  import FightSignatureLessons from './FightSignatureLessons.svelte'
  export let school: CombatSchool
  export let language: 'fr' | 'en'
  export let expanded = false
  export let onLaunch: (state: FightState) => void
  export let beforeLaunch: () => void = () => {}
  export let onExit: () => void
  let selected: CombatFighter = $school ? ($school.id.split(':')[0] as CombatFighter) : 'kurapika'
  const bindings = useFightBindings()
  let catalog: HTMLDetailsElement
  let wakeupSettings: WakeupSettings = { ...DEFAULT_WAKEUP }
  $: index = language === 'fr' ? 0 : 1
  $: reading = {
    chapter: $page.data.spoilerFilter?.limit ?? null,
    fighters: $page.data.playable?.fighters ?? null,
  }
  $: fighters = COMBAT_FIGHTERS.filter((id) => admitsFighters(reading.fighters, [id]))
  $: if (fighters[0] && !fighters.includes(selected)) selected = fighters[0]
  $: routes = combatLessonsFor(selected).filter((route) => admitsRoute(route, reading))
  $: defense = admitsFighters(reading.fighters, [selected, 'benjamin'])
  $: wakeupRoutes = routes.filter((route) => route.wakeup)
  $: kameoRoutes = routes.filter((route) => route.kameo)
  $: catalogRoutes = [...wakeupRoutes, ...routes.filter((route) => !route.wakeup && !route.kameo)]
  $: current = $school
  $: activeSignature = current && isSignatureLesson(current.id) ? signatureCombo(current.id) : null
  $: activeRoute =
    current && !activeSignature && !current.id.endsWith(':defense') ? combatRoute(current.id) : null
  $: nextSignatureStep =
    activeSignature && current ? activeSignature.steps[current.step] : undefined
  const cues = {
    'support-wait': [
      'Attends l’effet du kaméo et la fin de ton geste. Le soutien ne compte pas comme une touche.',
      'Wait for the support effect and your recovery. Support does not count as a hit.',
    ],
    ready: [
      'Commence la route. Les directions avant / arrière sont relatives à ton personnage.',
      'Start the route. Forward / back directions are relative to your fighter.',
    ],
    wait: ['Attends la confirmation de la touche.', 'Wait for the hit confirmation.'],
    volley: [
      'Rafale en cours : une seule commande, laisse les balles toucher.',
      'Barrage in progress: one command, let the bullets land.',
    ],
    late: [
      'Trop tard pour garantir la suite : réessaie et enchaîne plus tôt.',
      'Too late to guarantee the next hit: retry and continue earlier.',
    ],
    cancel: ['Touche confirmée : enchaîne maintenant.', 'Hit confirmed: continue now.'],
    'link-wait': [
      'Liaison : attends la fin du geste avant le coup suivant.',
      'Link: wait for recovery before the next attack.',
    ],
    link: [
      'Liaison disponible : lance le coup suivant maintenant.',
      'Link available: start the next attack now.',
    ],
    blocked: [
      'La garde ou une touche reçue a interrompu l’essai. Réessaie.',
      'A block or received hit interrupted the attempt. Retry.',
    ],
    wrong: [
      'La suite ou le timing ne correspond pas à cet exercice. Réessaie.',
      'The sequence or timing does not match this exercise. Retry.',
    ],
    dropped: [
      'Combo interrompu : le mannequin a retrouvé la possibilité de se défendre. Réessaie.',
      'Combo dropped: the dummy could defend again. Retry.',
    ],
    complete: ['Exercice réussi !', 'Exercise complete!'],
    'defend-wait': [
      'Garde confirmée : attends la fin du blocage avant de préparer ton léger.',
      'Block confirmed: wait for the end of blockstun before preparing your light.',
    ],
    'defense-late': [
      'L’ouverture de punition est passée. Réessaie.',
      'The punish opening has passed. Retry.',
    ],
    guard: [
      'Maintiens Garde. Le mannequin attaque après une courte préparation.',
      'Hold Guard. The dummy attacks after a short preparation.',
    ],
    punish: [
      'Coup bloqué : relâche la garde et punis avec ton léger pendant sa récupération.',
      'Attack blocked: release guard and punish with your light during recovery.',
    ],
    evade: [
      'Recule dès que le mannequin arme son coup lourd.',
      'Step back as soon as the dummy winds up its heavy.',
    ],
    'whiff-confirm': [
      'Le coup est passé dans le vide. Rentre et lance le premier coup de la route.',
      'The heavy missed. Step in and use the first move of the route.',
    ],
  } as const
  function launch(id: string, demo = false, settings = wakeupSettings) {
    const allowed = id.endsWith(':defense')
      ? defense
      : isSignatureLesson(id)
        ? admitsSignature(signatureCombo(id), reading)
        : admitsRoute(combatRoute(id), reading)
    if (!allowed) return
    beforeLaunch()
    if (catalog) catalog.open = false
    onLaunch(school.start(id, demo, settings))
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }
  function routeText(id: string) {
    const route = combatRoute(id)
    return route.moves
      .map((slot, step) => {
        const move = moveInputHint(moveForSlot(route.fighter, slot)!.input, $bindings)
        if (!route.kameo || step + 1 !== route.kameo.afterStep) return move
        const direction =
          route.kameo.call === 'forward' ? '→' : route.kameo.call === 'back' ? '←' : ''
        return `${move} (+ ${direction} ${$bindings.playerKameo})`
      })
      .join(' → ')
  }
</script>

<section
  class="combat-school"
  aria-label={language === 'fr' ? 'École de combat' : 'Combat school'}
  data-fight-scroll
>
  {#if current}
    <div class="active-exercise" aria-live="polite">
      <strong
        >{current.demo
          ? language === 'fr'
            ? 'Démonstration'
            : 'Demonstration'
          : language === 'fr'
            ? 'Exercice'
            : 'Exercise'} · {activeRoute
          ? activeRoute.title[index]
          : activeSignature
            ? activeSignature.title[index]
            : language === 'fr'
              ? 'Bloquer puis punir'
              : 'Block and punish'}</strong
      >
      {#if activeRoute}<p class="route">{routeText(activeRoute.id)}</p>
        <details>
          <summary>{language === 'fr' ? 'Conditions de la route' : 'Route conditions'}</summary>
          <p>{moveInputHint(activeRoute.requirement[index], $bindings)}</p>
        </details>
        {#if activeRoute.kind === 'punish' && !activeRoute.whiff}<p>
            {language === 'fr'
              ? 'Travaille ici la route après une grosse ouverture. L’exercice Défense enseigne le timing réel de punition.'
              : 'Practice the route after a large opening here. The Defense exercise teaches actual punish timing.'}
          </p>{/if}
        {#if activeRoute.kind === 'air'}<p>
            {language === 'fr'
              ? 'Saute sur place, attends la descente, puis enchaîne tes deux attaques aériennes.'
              : 'Jump in place, wait until descending, then connect your two air attacks.'}
          </p>{/if}
      {:else if activeSignature}
        <details>
          <summary>{language === 'fr' ? 'Conditions de la route' : 'Route conditions'}</summary>
          <p>{activeSignature.requirement[index]}</p>
        </details>
        {#if nextSignatureStep && !current.failed}<p class="route">
            {language === 'fr' ? 'Étape suivante' : 'Next step'} · {signatureStepLabel(
              activeSignature,
              nextSignatureStep,
              { language: index ? 1 : 0, bindings: $bindings },
            )}
          </p>{/if}
      {:else}<p>
          {language === 'fr' ? 'Garde' : 'Guard'} : {$bindings.playerGuard} · {language === 'fr'
            ? 'Punition'
            : 'Punish'} : {$bindings.playerLight}
        </p>{/if}
      <p class:complete={current.complete} class:failed={current.failed} role="status">
        {current.wakeup ? wakeupPracticeLabel(current.wakeup, index) : cues[current.cue][index]}
      </p>
      {#if current.wakeup}
        <p>
          {language === 'fr' ? 'Distance après le combo' : 'Distance after the combo'} · {current.wakeup.gap.toFixed(
            1,
          )}
        </p>
      {/if}
      <span
        >{current.step} / {activeSignature?.steps.length ?? activeRoute?.moves.length ?? 2}
        {#if (activeRoute?.hits?.[current.step] ?? 1) > 1}
          · {language === 'fr' ? 'Impacts de la rafale' : 'Barrage impacts'} : {current.stepHits} / {activeRoute!
            .hits![current.step]}
        {/if}
      </span>
      <div class="actions">
        <button type="button" onclick={() => launch(current!.id, false, current!.wakeupSettings)}
          >{language === 'fr' ? 'Réessayer l’exercice' : 'Retry exercise'}</button
        >
        {#if activeRoute || activeSignature}<button
            type="button"
            onclick={() => launch(current!.id, true, current!.wakeupSettings)}
            >{language === 'fr' ? 'Voir la démonstration' : 'Watch demonstration'}</button
          >{/if}
        <button
          type="button"
          onclick={() => {
            school.exit()
            onExit()
          }}>{language === 'fr' ? 'Terminer l’exercice' : 'Leave exercise'}</button
        >
      </div>
    </div>
  {/if}
  <details bind:this={catalog} open={expanded}>
    <summary
      >{language === 'fr'
        ? `École de combat · ${routes.length} routes et défense`
        : `Combat school · ${routes.length} routes and defense`}</summary
    >
    <label
      >{language === 'fr' ? 'Personnage des exercices' : 'Exercise fighter'}
      <select
        bind:value={selected}
        aria-label={language === 'fr' ? 'Personnage des exercices' : 'Exercise fighter'}
      >
        {#each fighters as fighter (fighter)}<option value={fighter}
            >{fighterDefinition(fighter).name}</option
          >{/each}
      </select>
    </label>
    <p>
      {language === 'fr'
        ? 'Le mannequin garde après la première touche : une interruption réelle fait échouer la route. La démonstration utilise les mêmes règles, coûts et commandes que toi.'
        : 'The dummy guards after the first hit: a real gap fails the route. Demonstrations use the same rules, costs and commands as you.'}
    </p>
    {#if wakeupRoutes.length}
      <fieldset>
        <legend>{language === 'fr' ? 'Jeu à la relevée' : 'Wakeup practice'}</legend>
        <label
          >Position
          <select bind:value={wakeupSettings.position} aria-label="Position">
            {#each Object.entries(WAKEUP_POSITIONS) as [value, label] (value)}
              <option {value}>{label[index]}</option>
            {/each}
          </select>
        </label>
        <label
          >{language === 'fr' ? 'Réaction du défenseur' : 'Defender response'}
          <select
            bind:value={wakeupSettings.reaction}
            aria-label={language === 'fr' ? 'Réaction du défenseur' : 'Defender response'}
          >
            {#each Object.entries(WAKEUP_REACTIONS) as [value, label] (value)}
              <option {value}>{label[index]}</option>
            {/each}
          </select>
        </label>
        <label
          >{language === 'fr' ? 'Suite en démonstration' : 'Demo follow-up'}
          <select
            bind:value={wakeupSettings.followup}
            aria-label={language === 'fr' ? 'Suite en démonstration' : 'Demo follow-up'}
          >
            {#each Object.entries(WAKEUP_FOLLOWUPS) as [value, label] (value)}
              <option {value}>{label[index]}</option>
            {/each}
          </select>
        </label>
      </fieldset>
    {/if}
    <FightSignatureLessons
      fighter={selected}
      {language}
      onLaunch={(id, demo) => launch(id, demo)}
    />
    <fieldset>
      <legend>{language === 'fr' ? 'Kaméos dans les combos' : 'Kameos in combos'}</legend>
      <p>
        {language === 'fr'
          ? `Après la première touche, appelle ton kaméo avec ${$bindings.playerKameo} et la direction indiquée, puis continue ton combo. Les directions sont relatives au combattant. Le kaméo garde ses coûts, sa portée et sa vulnérabilité.`
          : `After the first hit, call your kameo with ${$bindings.playerKameo} and the shown direction, then continue your combo. Directions are relative to your fighter. Support keeps its costs, reach and vulnerability.`}
      </p>
      <label
        >Position
        <select
          bind:value={wakeupSettings.position}
          aria-label={language === 'fr' ? 'Position du combo kaméo' : 'Kameo combo position'}
        >
          {#each Object.entries(WAKEUP_POSITIONS) as [value, label] (value)}
            <option {value}>{label[index]}</option>
          {/each}
        </select>
      </label>
      <ol>
        {#each kameoRoutes as route (route.id)}
          <li>
            <strong>{fighterDefinition(route.fighter).name} · {route.title[index]}</strong>
            <p class="route">{routeText(route.id)}</p>
            <p>{route.requirement[index]}</p>
            <div class="actions">
              <button type="button" onclick={() => launch(route.id)}
                >{language === 'fr' ? 'Pratiquer' : 'Practice'} · {route.title[index]}</button
              >
              <button type="button" onclick={() => launch(route.id, true)}
                >{language === 'fr' ? 'Démontrer' : 'Demonstrate'} · {route.title[index]}</button
              >
            </div>
          </li>
        {/each}
      </ol>
    </fieldset>
    <ol>
      {#each catalogRoutes as route (route.id)}<li>
          <strong>{route.title[index]}</strong>
          <p class="route">{routeText(route.id)}</p>
          <p>{moveInputHint(route.requirement[index], $bindings)}</p>
          <div class="actions">
            <button type="button" onclick={() => launch(route.id)}
              >{language === 'fr' ? 'Pratiquer' : 'Practice'} · {route.title[index]}</button
            >
            <button type="button" onclick={() => launch(route.id, true)}
              >{language === 'fr' ? 'Démontrer' : 'Demonstrate'} · {route.title[index]}</button
            >
          </div>
        </li>{/each}
    </ol>
    <button type="button" disabled={!defense} onclick={() => launch(`${selected}:defense`)}
      >{language === 'fr' ? 'Défense · bloquer puis punir' : 'Defense · block and punish'}</button
    >
  </details>
</section>

<style>
  .combat-school {
    margin: 0.65rem 0;
    padding: 0.8rem;
    border: 1px solid #526878;
    border-radius: 0.5rem;
    background: #0b1620;
    color: #dce5ea;
    font: 0.85rem/1.5 var(--font-mono);
  }
  summary {
    cursor: pointer;
    color: #f5d25c;
    min-height: 44px;
  }
  .active-exercise {
    border-left: 3px solid #f5d25c;
    padding: 0.4rem 0.7rem;
    margin-bottom: 0.7rem;
  }
  p {
    margin: 0.4rem 0;
  }
  .route {
    font-weight: 700;
    color: #a7dcff;
    overflow-wrap: anywhere;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0.4rem 0;
  }
  button,
  select {
    min-height: 44px;
    max-width: 100%;
    padding: 0.5rem;
    border: 1px solid #718b9e;
    background: #172c3c;
    color: white;
    font: inherit;
    cursor: pointer;
  }
  button {
    white-space: normal;
    text-align: left;
  }
  label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  ol {
    padding-left: 1.3rem;
  }
  li {
    margin: 0.8rem 0;
  }
  .complete {
    color: #b2f4ae;
  }
  .failed {
    color: #ffb5a5;
  }
</style>
