<script lang="ts">
  import { link } from '$lib/i18n'
  import { rails } from './section'
  import type { Investigation } from './journal.svelte'
  import { assessSite, type Site } from '../hideout'
  let { desk, fr }: { desk: Investigation; fr: boolean } = $props()
  const file = $derived(desk.file)
  const plan = $derived(file.plan)
  const trap = $derived(file.key === 'heil-ly')
  const rooms = $derived(plan.rooms.filter((room) => room.name))
  const room = $derived(
    rooms.find((r) => r.key === desk.room) ?? rooms.find((r) => r.refs.length) ?? rooms[0],
  )
  const suggestions = $derived(
    fr
      ? { excluded: 'Exclu', suggested: 'Piste privilégiée', possible: 'Indéterminé' }
      : { excluded: 'Ruled out', suggested: 'Leading theory', possible: 'Undetermined' },
  )
  const result = $derived(assessSite(desk.site, desk.clues))
  const station = $derived(file.clues.some((c) => c.chapter === 406))
  const sites = $derived<[Site, string][]>([
    ['tier2', fr ? 'Sur le pont N2' : 'On Deck T2'],
    ['centre', fr ? 'Centre' : 'Centre'],
    ['outer', fr ? 'Périphérie' : 'Periphery'],
    ['room', file.room],
    [
      'station',
      station
        ? fr
          ? 'Station de traitement'
          : 'Waste station'
        : fr
          ? 'Entre N4 et N5'
          : 'Between T4 and T5',
    ],
    ['elsewhere', fr ? 'Ailleurs à bord' : 'Elsewhere aboard'],
  ])
  const walls = $derived(
    rails(plan)
      .map(([a, b]) => 'M' + a.join(',') + 'L' + b.join(','))
      .join(''),
  )
  const unit = $derived(Number(plan.view.split(' ')[2]) / 18)
  const hatch = $props.id()
  let section = $state(true)
  const scene = $derived(
    room?.refs.map((i) => file.clues[i]).find((c) => c.event)?.event ??
      file.clues[0].event ??
      'ch-394-the-room-3101-trap-claims-tassi',
  )
  const destination = $derived(
    ['twins', 'rights'].includes(file.key) && room ? room.key : plan.location,
  )
  const ship = $derived(
    '/ship?tier=' + plan.tier + '&location=' + destination + '&eventId=' + scene,
  )
</script>

<section class="folio plans">
  <header>
    <h2>{trap && section ? (fr ? 'Coupe du navire' : 'Ship section') : file.room}</h2>
    <a href={$link(ship)}>{fr ? 'Ouvrir sur Ship' : 'Open in Ship'} ↗</a>
  </header>
  {#if trap}
    <div class="support">
      <button aria-pressed={section} onclick={() => (section = true)}
        >{fr ? 'Localiser le repaire' : 'Locate the hideout'}</button
      >
      <button aria-pressed={!section} onclick={() => (section = false)}>{file.room}</button>
    </div>
  {/if}
  {#if trap && section}
    <div class="hull">
      <svg viewBox="0 0 640 314" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M37 200L118 86h89l52-58h111l64 58h80l87 122-4 60-83 30H55Z" fill="#204249" />
        <path
          d="M116 88h404M81 138h472M45 189h542M46 246h552M242 48h153M225 67h190M280 28V12h64v16"
        />
        {#if desk.clues.some((c) => c.excludes?.includes('tier2'))}<path
            d="M80 138h475"
            stroke="#f7be69"
            stroke-width="9"
          />{/if}
        {#each [75, 120, 168, 222, 279] as y, i (y)}<text
            x="0"
            {y}
            fill="currentColor"
            stroke="none"
            font-size="17">{fr ? 'N' : 'T'}{i + 1}</text
          >{/each}
      </svg>
      {#each sites as [key, title], i (key)}
        {@const state = assessSite(key, desk.clues).status}
        <button
          class={'zone ' + state}
          aria-pressed={key === desk.site}
          style:--x={[50, 50, 73, 28, 52, 75][i] + '%'}
          style:--y={[35, 47, 47, 54, 78, 65][i] + '%'}
          onclick={() => (desk.site = key)}
        >
          {state === 'excluded' ? '×' : state === 'suggested' ? '◇' : '?'}
          {title}
        </button>
      {/each}
    </div>
    <article aria-live="polite">
      <h3>{sites.find((s) => s[0] === desk.site)?.[1]} · {suggestions[result.status]}</h3>
      {#if desk.clues.some((c) => c.excludes?.includes('tier2'))}<p>
          {fr
            ? 'Entre les niveaux 2 et 3. La pièce exacte reste inconnue.'
            : 'Between Tiers 2 and 3. The exact room is unknown.'}
        </p>{/if}
      {#each result.reasons as clue (clue.title)}<p>
          <a href={$link('/chapters/' + clue.chapter)}>Ch. {clue.chapter} ↗</a>
          {clue.detail}
        </p>
      {:else}<p>
          {fr
            ? 'Aucun indice retenu ne permet de trancher pour cette zone.'
            : 'The selected evidence cannot settle this location.'}
        </p>{/each}
    </article>
  {:else}
    <div class="blueprint" class:wide={file.key !== 'silent'}>
      <svg viewBox={plan.view} role="img" aria-label={file.room}>
        <defs>
          <pattern id={hatch} width={unit} height={unit} patternUnits="userSpaceOnUse">
            <path d={'M0 ' + unit + 'V0H' + unit} fill="none" stroke="#bce1e4" opacity=".19" />
          </pattern>
        </defs>
        <path d={plan.outline} fill="#102732" />
        {#each plan.rooms as area (area)}
          <path
            d={area.path}
            class:chosen={area === room}
            class:tracked={area.refs.some((i) => desk.active.includes(i))}
          />
        {/each}
        <path d={plan.outline} fill={'url(#' + hatch + ')'} />
        <path class="partitions" d={walls} fill="none" />
        {#each plan.fittings as f (f)}
          <rect
            x={f.x - f.w / 2}
            y={f.y - f.h / 2}
            width={f.w}
            height={f.h}
            transform={'rotate(' + f.angle + ' ' + f.x + ' ' + f.y + ')'}
          />
        {/each}
      </svg>
      {#each rooms as area (area)}
        {@const view = plan.view.split(' ').map(Number)}
        <button
          class="pin"
          aria-label={area.name}
          title={area.name}
          aria-pressed={area === room}
          class:tracked={area.refs.some((i) => desk.active.includes(i))}
          style:left={((area.x - view[0]) / view[2]) * 100 + '%'}
          style:top={((area.y - view[1]) / view[3]) * 100 + '%'}
          onclick={() => (desk.room = area.key)}
          ><span></span><strong aria-hidden="true">{area.name}</strong></button
        >
      {/each}
    </div>
    {#if room}
      <label class="place">
        <select
          aria-label={fr ? 'Lieu' : 'Location'}
          value={room.key}
          onchange={(e) => (desk.room = e.currentTarget.value)}
        >
          {#each rooms as area (area)}<option value={area.key}>{area.name}</option>{/each}
        </select>
      </label>
      {#if file.key === 'twins'}<p>
          {fr
            ? 'Les canots sont indiqués des deux côtés. Le côté du départ reste incertain.'
            : 'Boats are marked on both sides. The launch side is uncertain.'}
        </p>{/if}
      {#each room.refs.filter((i) => desk.active.includes(i)) as i (i)}
        {@const clue = file.clues[i]}
        <p><a href={$link('/chapters/' + clue.chapter)}>Ch. {clue.chapter} ↗</a> {clue.detail}</p>
      {:else}<p>
          {fr ? 'Aucun indice retenu pour cette pièce.' : 'No active clue for this room.'}
        </p>{/each}
    {/if}
  {/if}
</section>
