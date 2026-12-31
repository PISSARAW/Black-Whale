<script lang="ts">
  import { labels as workLabels, reference } from '../trails/works/labels'
  import { review } from '../trails/consistency/review'
  import { reasons } from '../trails/consistency/labels'
  import { beforeVoyage } from '../trails/passengers/ship'
  import { onMount } from 'svelte'
  import type { Viewer } from '../viewer'
  import type { Atlas } from '../types'
  import type { Trail } from '../trails/types'
  import { counterparts, shared, permalink, token } from '../trails/navigation'
  import { visits, periodLabel } from '../trails/visits'
  import { project, lastObserved, type Mode } from '../trails/chronology'
  import { focus, ticker } from '../trails/map'
  import Evidence from '../Evidence.svelte'
  export let paths: Trail[]
  export let viewer: Viewer | undefined
  export let atlas: Atlas
  export let active: boolean
  export let cap: number | null
  import type { Bundle } from '../journey/bundle.server'
  import { instant } from '../journey/story'
  export let journey: Bundle
  const start = journey.start
  const fr = atlas.fr
  const tr = (en: string, french: string) => (fr ? french : en)
  const labels = {
    person: tr('Characters', 'Personnages'),
    group: tr('Groups', 'Groupes'),
    arc: tr('Guided arcs', 'Arcs guidés'),
  }
  const sources = {
    personal: tr('Personal account', 'Témoignage direct'),
    reported: tr('Reported by another person', 'Témoignage indirect'),
    archive: tr('Historical record', 'Archive'),
  }
  const actions = {
    leave: tr('Departure', 'Départ'),
    return: tr('Return', 'Retour'),
    arrive: tr('Arrival', 'Arrivée'),
    presence: tr('Presence', 'Présence'),
  }
  function witness(name: string) {
    if (name === 'Grandmother') return tr('Mito’s grandmother', 'Grand-mère de Mito')
    return fr && name === 'Killua' ? 'Kirua' : name
  }
  const kinds = {
    stop: tr('Story stop', 'Étape du récit'),
    context: tr('Context only', 'Lieu de contexte'),
    planned: tr('Planned destination', 'Destination envisagée'),
    memory: tr('Flashback', 'Retour en arrière'),
  }
  let actor = start?.actor ?? 0,
    step = start?.step ?? 0,
    playing = false
  const modes: Record<Mode, string> = {
    story: tr('Story chronology', 'Ordre chronologique'),
    reading: tr('Narrative order', 'Ordre du récit'),
    physical: tr('Observed stops', 'Présences observées'),
    memories: tr('Flashbacks', 'Souvenirs'),
  }
  let mode: Mode = start ? 'reading' : 'story'
  $: source = paths[actor]!
  const titles = workLabels(fr)
  $: shelves = [...new Set(paths.map((p) => p.work ?? ('manga' as const)))]
  $: shelf = source.work ?? 'manga'
  function changeWork(key: string) {
    const i = paths.findIndex((p) => (p.work ?? 'manga') === key && p.category === 'arc')
    if (i >= 0) {
      mode = 'story'
      jump(i)
    }
  }
  $: route = project(source, mode)
  $: observed = lastObserved(route, step)
  function changeMode(next: Mode) {
    const target = project(source, next)
    if (!target.stops.length) return
    playing = false
    mode = next
    step = 0
  }
  function changeActor(i: number) {
    if (!project(paths[i]!, mode).stops.length) mode = 'story'
    jump(i)
  }
  function resumeObservation() {
    if (observed) jump(actor, route.stops.indexOf(observed))
  }
  function openStay(index: number) {
    const first = stays[index]?.[0]
    if (!first) return
    const next = project(source, 'story')
    mode = 'story'
    jump(actor, next.stops.indexOf(first))
  }
  function relatedStop(i: number, n: number) {
    mode = 'reading'
    jump(i, n)
  }
  $: stop = route.stops[step]!
  $: stays = visits(source, stop)
  $: stayIndex = stays.findIndex((group) => group.includes(stop))
  $: scene = stop.event ? journey.history?.find((r) => r.id === stop.event) : undefined
  const explanation = reasons(fr)
  $: report = review(source, journey.history ?? [])
  $: crossing = beforeVoyage(source)
  $: passengers = paths.flatMap((p, i) => (beforeVoyage(p) ? [i] : []))
  $: alternatives = counterparts(paths, source)
  function openJourney(i: number) {
    mode = 'story'
    jump(i)
  }
  $: related = shared(paths, source, stop)
  $: last = step === route.stops.length - 1
  $: if (viewer && active) focus(viewer, atlas, { route, step, scene })
  else if (viewer) {
    viewer.synchronize()
    viewer.show()
  }
  $: if (!active || last) playing = false
  function jump(i: number, n = 0) {
    playing = false
    actor = i
    step = n
  }
  function advance() {
    if (!last && active && !document.hidden) step++
    else playing = false
  }
  function play() {
    if (last) step = 0
    playing = !playing
  }
  onMount(() => {
    const pause = () => {
      if (document.hidden) playing = false
    }
    document.addEventListener('visibilitychange', pause)
    return () => {
      document.removeEventListener('visibilitychange', pause)
      viewer?.synchronize()
      viewer?.show()
    }
  })
</script>

<div use:ticker={{ running: playing && active, step, next: advance }}>
  {#if shelves.length > 1}
    <label>
      {tr('Work', 'Œuvre')}
      <select value={shelf} on:change={(e) => changeWork(e.currentTarget.value)}>
        {#each shelves as key (key)}<option value={key}>{titles[key]}</option>{/each}
      </select>
    </label>
  {/if}
  <label>
    {tr('Choose a journey', 'Choisir un parcours')}
    <select value={actor} on:change={(e) => changeActor(+e.currentTarget.value)}>
      {#each Object.entries(labels) as [kind, title] (kind)}
        {#if paths.some((path) => (path.work ?? 'manga') === shelf && path.category === kind)}
          <optgroup label={title}>
            {#each paths as path, i (path.key)}{#if (path.work ?? 'manga') === shelf && path.category === kind}<option
                  value={i}
                >
                  {path.name}
                </option>{/if}{/each}
          </optgroup>
        {/if}
      {/each}
    </select>
  </label>
  <label>
    {tr('Timeline', 'Chronologie')}
    <select value={mode} on:change={(e) => changeMode(e.currentTarget.value as Mode)}>
      {#each Object.keys(modes) as key (key)}
        <option value={key} disabled={!project(source, key as Mode).stops.length}>
          {modes[key as Mode]}
        </option>
      {/each}
    </select>
  </label>
  <progress aria-label={tr('Progress', 'Progression')} value={step + 1} max={route.stops.length}
  ></progress>
  <h2 aria-live="polite">{step + 1} / {route.stops.length} · {stop.label}</h2>
  <p>{kinds[stop.kind]} · {tr('Reading checkpoint', 'Repère de lecture')} · {reference(stop)}</p>
  {#if periodLabel(stop, fr)}<p>{periodLabel(stop, fr)}</p>{/if}
  {#if stayIndex >= 0}
    <p>
      {stop.visit?.venue === 'he-044' ? tr('Heavens Arena', 'Tour Céleste') : stop.label} · {tr(
        'Documented stay',
        'Séjour documenté',
      )}
      {stayIndex + 1} / {stays.length}
    </p>
  {/if}
  {#if stop.kind !== 'stop'}
    <p>
      {tr('Outside the current journey', 'Hors du déplacement en cours')}
      {#if observed}
        · {tr('Last observed', 'Dernière présence observée')} — {observed.label}{/if}
    </p>
  {/if}
  {#if observed && stop.kind === 'memory'}
    <button on:click={resumeObservation}>
      {tr('Return to the last observed position', 'Revenir à la dernière position observée')}
    </button>
  {/if}
  {#if stays.length > 1}
    <details>
      <summary>
        {tr('All stays in chronological order', 'Tous les séjours par ordre chronologique')}
      </summary>
      {#each stays as group, i (group)}
        <button aria-current={i === stayIndex ? 'step' : undefined} on:click={() => openStay(i)}>
          {i + 1} · {periodLabel(group[0]!, fr) || group[0]!.label} · {reference(group[0]!)}
        </button>
      {/each}
    </details>
  {/if}
  {#if stop.sourceChapter}<p>{tr('Scene', 'Scène')} · Ch. {stop.sourceChapter}</p>{/if}
  {#if stop.clue}
    <p>
      <strong>{sources[stop.clue.basis]}</strong>
      {#if stop.clue.witness}
        · {witness(stop.clue.witness)}{/if}
      · {actions[stop.clue.action]} · Source ch. {stop.clue.chapter}
    </p>
  {/if}
  {#if stop.note}<p>{stop.note}</p>{/if}
  <select
    aria-label={tr('Story stop', 'Étape du récit')}
    value={step}
    on:change={(e) => jump(actor, +e.currentTarget.value)}
  >
    {#each route.stops as node, i (token(source, source.stops.indexOf(node)))}<option value={i}>
        {i + 1} · {node.label} · {node.clue ? actions[node.clue.action] : kinds[node.kind]} · {reference(
          node,
        )}
      </option>{/each}
  </select>
  <div class="modes">
    <button disabled={!step} on:click={() => jump(actor, step - 1)}>
      ← {tr('Previous', 'Précédent')}
    </button>
    <button aria-pressed={playing} on:click={play}>
      {playing ? 'Pause' : last ? tr('Replay', 'Rejouer') : tr('Play', 'Lecture')}
    </button>
    <button disabled={last} on:click={() => jump(actor, step + 1)}>
      {tr('Next', 'Suivant')} →
    </button>
  </div>
  <a href={permalink(source, source.stops.indexOf(stop), cap)}>
    {tr('Link to this stop', 'Lien vers cette étape')}
  </a>
  {#if stop.kind === 'stop' && scene?.hours != null}<p>
      {tr(
        'Estimated position at the start of the time range',
        'Position estimée au début de la plage horaire',
      )} · {instant(scene.hours, fr)}
    </p>{/if}
  {#if stop.event}<a
      href={'?scene=' + encodeURIComponent(stop.event) + (cap === null ? '' : '&chapter=' + cap)}
    >
      {tr('Open scene', 'Ouvrir la scène')} ↗
    </a>{/if}
  {#if source.work}
    <p>
      {titles[source.work]} · {tr(
        'Camera flights are illustrative.',
        'Les vols de la caméra sont simulés.',
      )}
    </p>
  {:else}
    <p>
      {tr(
        'Chapters are reading checkpoints. Camera flights are illustrative.',
        'Les chapitres sont des repères de lecture. Les vols de la caméra sont simulés.',
      )}
    </p>
    <Evidence id={stop.id} label={stop.label} chapter={stop.ch} />
  {/if}
  {#if shelf === 'manga' && passengers.length}
    <details>
      <summary>
        {tr('Before the Black Whale', 'Avant le Black Whale')} · {passengers.length}
      </summary>
      {#if crossing}
        <p>{tr('Last observed on land', 'Dernière présence observée à terre')}</p>
        {#if crossing.last}
          {@const land = crossing.last}
          <button on:click={() => relatedStop(actor, source.stops.indexOf(land))}>
            {land.label} · {reference(land)}
          </button>
        {:else}
          <p>
            {tr('No confirmed stop in this edition.', 'Aucune étape confirmée dans cette édition.')}
          </p>
        {/if}
        {#each crossing.memories as memory (memory)}
          <button on:click={() => relatedStop(actor, source.stops.indexOf(memory))}>
            {kinds.memory} · {memory.label} · {reference(memory)}
          </button>
        {/each}
        {@const firstAtSea = crossing.first}
        <button on:click={() => relatedStop(actor, source.stops.indexOf(firstAtSea))}>
          {tr('First observation aboard', 'Première présence observée à bord')} · {reference(
            firstAtSea,
          )}
        </button>
        <p>
          {tr(
            'The boarding time and route may be unknown.',
            'L’heure d’embarquement et le trajet peuvent être inconnus.',
          )}
        </p>
      {/if}
      {#each passengers as i (i)}
        <button aria-pressed={i === actor} on:click={() => openJourney(i)}>{paths[i]!.name}</button>
      {/each}
    </details>
  {/if}
  {#if report.total > 1}
    <details>
      <summary>
        {tr('Journey checks', 'Cohérence du parcours')} · {report.findings.length}
        {tr('to review', 'à vérifier')}
      </summary>
      <p>
        {tr('Observations with time bounds', 'Présences avec horaires bornés')} · {report.timed} / {report.total}
      </p>
      <p>
        {tr(
          'Checks cover observed stops only. No complete travel network is available. The map cannot establish minimum journey times.',
          'Seules les présences observées sont contrôlées. Le réseau de transport est incomplet. La carte ne suffit pas à établir les durées minimales de trajet.',
        )}
      </p>
      {#each report.findings as finding (finding)}
        <p>{explanation[finding.reason]}</p>
        {#each [...new Set([finding.from, finding.to])] as n (n)}
          <button on:click={() => relatedStop(actor, n)}>
            {source.stops[n]!.label} · {reference(source.stops[n]!)}
          </button>
        {/each}
      {/each}
    </details>
  {/if}
  {#if alternatives.length}
    <details>
      <summary>
        {tr('This character in other works', 'Ce personnage dans les autres œuvres')}
      </summary>
      {#each alternatives as other (other)}
        <button on:click={() => openJourney(other.actor)}>{titles[other.work]}</button>
      {/each}
    </details>
  {/if}
  {#if related.length}
    <details>
      <summary>
        {tr('Same place in other journeys', 'Ce lieu dans les autres parcours')} · {related.length}
      </summary>
      <p>
        {tr(
          'A shared location does not establish a meeting.',
          'Un lieu commun ne prouve pas une rencontre.',
        )}
      </p>
      {#each related as item (item.key)}<button on:click={() => relatedStop(item.actor, item.step)}>
          {item.name}
        </button>{/each}
    </details>
  {/if}
</div>

<style>
  select,
  progress {
    display: block;
    width: 100%;
    margin: 8px 0;
    accent-color: #e6bf77;
  }
  details {
    margin: 0.65rem 0;
  }
  summary {
    cursor: pointer;
  }
  a {
    display: inline-block;
    margin: 0.5rem 0.7rem 0.25rem 0;
    color: #8ed8cc;
  }
  button {
    margin: 0.2rem;
  }
  p {
    line-height: 1.45;
  }
</style>
