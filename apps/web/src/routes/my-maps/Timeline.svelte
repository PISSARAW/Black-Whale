<script lang="ts">
  import { sequence } from './chronology'
  import type { Editor } from './editor.svelte'
  import ToolIcon from './ToolIcon.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  const track = $derived(sequence(editor))
  const dates = $derived(track.dates)
  const cursor = $derived(dates.indexOf(editor.time ?? -1))
  let playing = $state(false)
  const label = $derived(fr ? 'Chronologie' : 'Timeline')
  function seek(index: number) {
    const date = dates[index]
    const point = track.events.find((e) => e.date === date)?.pin
    editor.pick(-1)
    editor.time = date ?? null
    if (point) {
      editor.browse(point.deck)
      editor.focus = { ...point }
    }
  }
  function toggle() {
    if (cursor === dates.length - 1) seek(0)
    playing = !playing
  }
  $effect(() => {
    if (editor.time === null || cursor === dates.length - 1 || editor.shape) playing = false
    if (editor.time !== null && cursor === -1) editor.time = null
    if (!playing) return
    const next = cursor + 1
    const id = setTimeout(() => seek(next), 1800)
    return () => clearTimeout(id)
  })
</script>

{#if editor.time === null}
  <button
    class="timeline"
    aria-label={label}
    title={label}
    disabled={!dates.length || editor.moving || editor.items.multiple}
    onclick={() => seek(0)}><ToolIcon name="clock" /><span>{label}</span></button
  >
{:else}
  <div class="scrub" role="group" aria-label={label}>
    <button
      aria-label={fr ? 'Chapitre précédent' : 'Previous chapter'}
      disabled={cursor < 1}
      onclick={() => seek(cursor - 1)}><ToolIcon name="previous" /></button
    >
    <button
      disabled={dates.length < 2}
      aria-label={playing ? 'Pause' : fr ? 'Lire la chronologie' : 'Play timeline'}
      onclick={toggle}><ToolIcon name={playing ? 'pause' : 'play'} /></button
    >
    <button
      aria-label={fr ? 'Chapitre suivant' : 'Next chapter'}
      disabled={cursor >= dates.length - 1}
      onclick={() => seek(cursor + 1)}><ToolIcon name="next" /></button
    >
    <b aria-live="polite">Ch. {editor.time}</b>
    <input
      type="range"
      min="0"
      max={dates.length - 1}
      value={cursor}
      aria-label={label}
      aria-valuetext={'Ch. ' + editor.time}
      oninput={(e) => {
        playing = false
        seek(e.currentTarget.valueAsNumber)
      }}
    />
    <small>{fr ? 'Trajets indicatifs' : 'Estimated paths'}</small>
    <button
      aria-label={fr ? 'Fermer la chronologie' : 'Close timeline'}
      onclick={() => (editor.time = null)}><ToolIcon name="close" /></button
    >
  </div>
{/if}

<style>
  .timeline,
  .scrub {
    background: #10242e;
    border: 1px solid #395361;
    border-radius: 8px;
    color: #e8f4f4;
    font-size: 0.81rem;
    min-height: 40px;
  }
  .timeline {
    gap: 7px;
    padding: 0 12px;
  }
  .scrub {
    display: flex;
    align-items: center;
    width: 100%;
    padding-inline: 4px;
    gap: 4px;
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
    margin-inline: 8px;
    accent-color: var(--gold);
    height: 34px;
  }
  small {
    color: #bfd2d9;
  }
  @media (max-width: 1090px) {
    span,
    small {
      display: none;
    }
    .scrub {
      gap: 0;
    }
    .timeline {
      padding: 0;
      width: 40px;
    }
  }
</style>
