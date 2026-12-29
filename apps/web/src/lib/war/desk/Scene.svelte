<script lang="ts">
  import type { Investigation } from './journal.svelte'
  import type { Cutting } from './arrange'
  import type { Point } from './model'
  import type { section } from './section'
  import Section from './Section.svelte'
  import { threads } from './arrange'
  let {
    desk,
    cards,
    model,
    position,
    fr,
  }: {
    desk: Investigation
    cards: Cutting[]
    model: ReturnType<typeof section>
    position: (id: string) => Point
    fr: boolean
  } = $props()
  const lines = $derived(threads(desk, cards))
  const target = $derived(cards.find((c) => c.id === desk.selected))
  const relevant = $derived(desk.focus !== null ? [desk.focus] : (target?.refs ?? desk.active))
  const highlights = $derived(
    model.rooms.flatMap((r, i) => (r.refs.some((n) => relevant.includes(n)) ? [i] : [])),
  )
  const primary = $derived(model.rooms[highlights[0]] ?? model.rooms.find((r) => r.refs.length)!)
  const centre = $derived(desk.file.cutaway ? model.project([0, 1.66]) : primary.center)
  function anchor(card: Cutting) {
    if (desk.suspects) return
    if (desk.file.cutaway)
      return card.refs.some((n) => relevant.includes(n) && primary.refs.includes(n))
        ? centre
        : undefined
    const room = model.rooms.find((r) =>
      r.refs.some((n) => card.refs.includes(n) && relevant.includes(n)),
    )
    return room?.center
  }
</script>

<Section {model} {highlights} />
<svg class="threads" viewBox="0 0 1000 700" aria-hidden="true">
  {#each cards as card (card.id)}
    {@const p = position(card.id)}
    {@const hit = anchor(card)}
    {#if hit && !desk.work.struck.includes(card.id)}
      {@const [x, y] = hit}
      {@const dx = p.x < x ? 1 : -1}
      {@const offset = Math.min(100, Math.abs(p.x - x) * 0.45) * dx}
      <path
        class:emphasis={desk.focus !== null || !!target}
        d={'M' + p.x + ' ' + p.y + 'h' + offset + 'L' + x + ' ' + y}
      />
      <circle cx={x} cy={y} r="5" stroke="#ffe0a2" stroke-width="2" fill="#694d24" />
    {/if}
  {/each}
  {#each lines as line (line.a + ':' + line.b)}
    {@const a = position(line.a)}
    {@const b = position(line.b)}
    <path
      class="personal"
      d={'M' +
        a.x +
        ' ' +
        a.y +
        ' Q ' +
        (a.x + b.x) / 2 +
        ' ' +
        ((a.y + b.y) / 2 + 84) +
        ' ' +
        b.x +
        ' ' +
        b.y}
    />
  {/each}
</svg>
<button
  type="button"
  class="scene-target"
  data-piece="scene"
  class:quiet={!highlights.length}
  style:left={centre[0] / 10 + '%'}
  style:top={centre[1] / 7 + '%'}
  title={fr ? 'Voir le plan' : 'View plan'}
  onclick={() => {
    desk.room = primary.key
    desk.open('plan')
  }}
>
  <span></span><strong>{primary.name || desk.file.room}</strong>
</button>
