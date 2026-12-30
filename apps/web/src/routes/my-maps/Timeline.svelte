<script lang="ts">
  import { untrack } from 'svelte'
  import { sequence } from './chronology'
  import { follow, seek, type Replay } from './playback'
  import { timestamp, evidence } from './investigation'
  import { deckName } from './atlas'
  import type { Editor } from './editor.svelte'
  import ToolIcon from './ToolIcon.svelte'
  let { editor, fr, replay }: { editor: Editor; fr: boolean; replay: Replay | null } = $props()
  const dates = $derived(sequence(editor).dates)
  const cursor = $derived(dates.indexOf(editor.time ?? -1))
  const label = $derived(fr ? 'Chronologie' : 'Timeline')
  const pins = $derived(editor.plan.layers.flatMap((l, i) => (editor.visible(i) ? l.pins : [])))
  const people = $derived(
    editor.catalogue.characters.filter((c) => pins.some((p) => p.character === c.id)),
  )
  const groups = $derived(
    editor.catalogue.factions.filter((g) => pins.some((p) => p.faction === g.id)),
  )
  const name = $derived(people.find((p) => p.id === replay?.point?.character)?.name)
  let stage = $state(-1)
  function describe(scene: Replay) {
    if (scene.lead?.unknown) return fr ? 'Liaison inconnue' : 'Unknown connection'
    if (scene.lead?.paths.length) return fr ? 'Trajet estimé' : 'Estimated path'
    if (editor.compare !== null && !scene.lead)
      return fr ? 'Sans position initiale' : 'No earlier position'
    return ''
  }
  function jump(index: number, auto = false) {
    if (!auto) editor.playing = false
    seek(editor, dates[index])
    stage = auto ? 0 : -1
  }
  function toggle() {
    if (!editor.playing && cursor === dates.length - 1) jump(0)
    editor.playing = !editor.playing
  }
  $effect(() => {
    if (editor.time === null || cursor < 0 || editor.shape) {
      editor.playing = false
      if (editor.time !== null) editor.stopReview()
      return
    }
    if (!editor.playing || !replay) return
    const steps = replay.decks
    const next = cursor + 1
    const part = stage
    if (part >= 0 && steps[part]) {
      const deck = steps[part]
      untrack(() => {
        editor.browse(deck)
        if (replay?.point?.deck === deck) editor.focus = { ...replay.point }
      })
    }
    const timer = setTimeout(() => {
      if (part >= 0 && part + 1 < steps.length) stage = part + 1
      else if (next < dates.length) jump(next, true)
      else editor.playing = false
    }, 1800)
    return () => clearTimeout(timer)
  })
</script>

{#if editor.time === null}
  <button
    class="timeline"
    aria-label={label}
    title={label}
    disabled={!dates.length || editor.moving || editor.items.multiple || !!editor.draft.length}
    onclick={() => jump(0)}><ToolIcon name="clock" /><span>{label}</span></button
  >
{:else}
  <div class="review" role="group" aria-label={label}>
    {#if replay?.point}
      {@const pin = replay.point}
      {@const origin = editor.compare !== null && replay.lead ? replay.lead.from.label + ' → ' : ''}
      <div class="caption" aria-live="polite">
        <strong>{name ? name + ' · ' : ''}{origin}{pin.label} · {deckName(pin.deck)}</strong>
        <span>{[evidence(pin, fr), describe(replay)].filter(Boolean).join(' · ')}</span>
      </div>
    {/if}
    <div class="controls">
      <div class="options">
        {#if people.length || groups.length}
          <select
            aria-label={fr ? 'Suivre' : 'Follow'}
            value={editor.follow}
            onchange={(e) => {
              editor.playing = false
              stage = -1
              follow(editor, e.currentTarget.value)
            }}
          >
            <option value="">{fr ? 'Tout suivre' : 'Follow all'}</option>
            {#each people as person (person.id)}<option value={'p:' + person.id}
                >{person.name}</option
              >{/each}
            {#each groups as g (g.id)}<option value={'f:' + g.id}>{g.name}</option>{/each}
          </select>
        {/if}
        <select
          aria-label={fr ? 'Comparer avec' : 'Compare with'}
          disabled={cursor < 1}
          value={editor.compare ?? ''}
          onchange={(e) => {
            editor.playing = false
            editor.compare = e.currentTarget.value ? Number(e.currentTarget.value) : null
          }}
        >
          <option value="">{fr ? 'Comparer avec…' : 'Compare with…'}</option>
          {#each dates.slice(0, Math.max(0, cursor)) as date (date)}<option value={date}
              >Ch. {timestamp(date)}</option
            >{/each}
        </select>
      </div>
      <div class="scrub">
        <button
          aria-label={fr ? 'Chapitre précédent' : 'Previous chapter'}
          disabled={cursor < 1}
          onclick={() => jump(cursor - 1)}><ToolIcon name="previous" /></button
        >
        <button
          disabled={dates.length < 2}
          aria-label={editor.playing ? 'Pause' : fr ? 'Lire la chronologie' : 'Play timeline'}
          onclick={toggle}><ToolIcon name={editor.playing ? 'pause' : 'play'} /></button
        >
        <button
          aria-label={fr ? 'Chapitre suivant' : 'Next chapter'}
          disabled={cursor >= dates.length - 1}
          onclick={() => jump(cursor + 1)}><ToolIcon name="next" /></button
        >
        <b>Ch. {timestamp(editor.time)}</b>
        <input
          type="range"
          min="0"
          max={dates.length - 1}
          value={cursor}
          aria-label={label}
          aria-valuetext={'Ch. ' + timestamp(editor.time)}
          oninput={(e) => jump(e.currentTarget.valueAsNumber)}
        />
        <button
          aria-label={fr ? 'Fermer la chronologie' : 'Close timeline'}
          onclick={() => editor.stopReview()}><ToolIcon name="close" /></button
        >
      </div>
    </div>
  </div>
{/if}

<style>
  .timeline,
  .review {
    color: #e8f4f4;
    font-size: 0.81rem;
    min-height: 40px;
  }
  .timeline {
    gap: 7px;
    padding: 0 10px;
  }
  .review {
    width: 100%;
    min-width: 0;
    background: #0a1a22d9;
    padding: 9px 10px 0;
    border-top: 1px solid #44616b;
  }
  .caption,
  .scrub,
  .controls,
  .options {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .caption {
    justify-content: space-between;
    margin: 0 4px 5px;
  }
  .caption span {
    color: #a7ded9;
  }
  .caption strong {
    font-weight: 550;
  }
  .scrub {
    flex: 1;
  }
  .options {
    flex-shrink: 0;
  }
  select {
    font: inherit;
    font-size: 0.78rem;
    color: #d9ebec;
    background: #132d38;
    border: 1px solid #334d57;
    min-width: 0;
    max-width: 145px;
    border-radius: 4px;
    padding: 6px;
    height: 36px;
  }
  .scrub button {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
  }
  b {
    white-space: nowrap;
    color: var(--gold);
    font-variant-numeric: tabular-nums;
  }
  input {
    flex: 1;
    min-width: 0;
    accent-color: var(--gold);
    height: 34px;
  }
  @media (max-width: 1090px) {
    .timeline span {
      display: none;
    }
    .timeline {
      padding: 0;
      width: 40px;
    }
    .options select {
      max-width: 115px;
    }
    .scrub {
      gap: 1px;
    }
  }
  @media (max-width: 970px) and (min-width: 781px), (max-width: 660px) {
    .controls,
    .caption {
      display: block;
    }
    .caption span,
    .caption strong {
      display: block;
    }
    .options select {
      flex: 1;
      max-width: none;
    }
    .review {
      padding: 6px 4px 0;
    }
    .scrub button {
      width: 36px;
    }
  }
</style>
