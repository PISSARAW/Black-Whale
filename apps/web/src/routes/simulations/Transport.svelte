<script lang="ts">
  import { locale } from '$lib/i18n'
  import Mark from '../nen-academy/Mark.svelte'
  import { word, type Lab, type Saved } from './model'
  import Journal from './Journal.svelte'
  let {
    data,
    saved,
    busy,
    playing = $bindable(),
    seek,
    togglePlay,
    save,
    open,
  }: {
    data: Lab
    saved: Saved[]
    busy: boolean
    playing: boolean
    seek: (step: number) => void
    togglePlay: () => void
    save: (name: string) => void
    open: () => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let record = $derived(data.history)
  let last = $derived(record.steps.length - 1)
</script>

<footer class="transport">
  <button
    disabled={!record.index || busy}
    aria-label={fr ? 'Étape précédente' : 'Previous step'}
    onclick={() => {
      playing = false
      seek(record.index - 1)
    }}><Mark name="back" /></button
  >
  <button
    disabled={!last || busy}
    aria-label={playing ? 'Pause' : fr ? 'Lire le replay' : 'Play replay'}
    onclick={togglePlay}>{playing ? 'Ⅱ' : '▶'}</button
  >
  <button
    disabled={record.index === last || busy}
    aria-label={fr ? 'Étape suivante' : 'Next step'}
    onclick={() => {
      playing = false
      seek(record.index + 1)
    }}><Mark name="forward" /></button
  >
  <button class="stepname" onclick={open}>{word(record.steps[record.index].type, fr)}</button>
  <input
    type="range"
    min="0"
    max={last}
    step="1"
    value={record.index}
    aria-label={fr ? 'Chronologie' : 'Timeline'}
    disabled={!last}
    onchange={(e) => {
      playing = false
      seek(e.currentTarget.valueAsNumber)
    }}
  />
  <span>{record.index} / {last}</span>
  <Journal {data} {saved} {save} {seek} remixOnly />
</footer>
