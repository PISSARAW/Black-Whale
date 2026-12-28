<script lang="ts">
  import { position } from '../export/sheet'
  import type { Atlas } from '../types'
  import { labels, kinds, type Note } from './model'
  import { read, write } from './book'
  export let atlas: Atlas
  export let id: string
  export let original: Note | undefined = undefined
  export let done = () => {}
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  let kind: Note['kind'] = original?.kind ?? 'annotation'
  let body = original?.text ?? '',
    chapter = original?.chapter
  let mark = !!original?.point,
    x = original?.point?.[0],
    y = original?.point?.[1]
  let status = ''
  const pin = atlas.pins.find((p) => p.id === id)
  const at = pin && position(pin)
  function save() {
    try {
      const b = read(atlas)
      const item: Note = {
        place: id,
        kind,
        text: body,
        chapter,
        point: mark ? [x!, y!] : undefined,
      }
      if (original && !b.notes.some((n) => JSON.stringify(n) === JSON.stringify(original)))
        throw Error('Stale')
      write(atlas, b, [
        ...b.notes.filter((n) => JSON.stringify(n) !== JSON.stringify(original)),
        item,
      ])
      body = ''
      status = tr('Saved locally', 'Enregistré sur cet appareil')
      done()
    } catch {
      status = tr(
        'Check fields, storage and 100-note limit.',
        'Vérifie les champs, le stockage et la limite de 100 notes.',
      )
    }
  }
</script>

<form on:submit|preventDefault={save}>
  <select aria-label={tr('Contribution type', 'Type de contribution')} bind:value={kind}
    >{#each kinds as k (k)}<option value={k}>{labels(atlas.fr)[k]}</option>{/each}</select
  >
  <textarea
    required
    maxlength="600"
    rows="3"
    aria-label={tr('Reason or note', 'Justification ou note')}
    placeholder={tr('Describe your observation', 'Décris ton observation')}
    bind:value={body}></textarea>
  <label
    >{tr('Source chapter', 'Chapitre source')}
    {kind === 'correction' ? '*' : ''}<input
      type="number"
      min="1"
      max={Math.min(atlas.limit ?? 420, 420)}
      required={kind === 'correction'}
      bind:value={chapter}
    /></label
  >
  <label
    ><input type="checkbox" bind:checked={mark} />
    {tr('Suggest coordinates', 'Proposer des coordonnées')}</label
  >
  {#if mark}<small
      >{tr(
        'Edition grid from top left, 0 to 1',
        'Grille de cette édition depuis le coin haut gauche, de 0 à 1',
      )}
      {at?.map((n) => n.toFixed(5)).join(' / ') ??
        tr('No documented position', 'Position non documentée')}</small
    >
    <label>X <input required type="number" min="0" max="1" step="any" bind:value={x} /></label>
    <label>Y <input required type="number" min="0" max="1" step="any" bind:value={y} /></label>{/if}
  <button type="submit">{tr('Save locally', 'Enregistrer en local')}</button>
  <span role="status">{status}</span>
</form>

<style>
  form {
    display: grid;
    gap: 0.45rem;
    margin: 0.5rem 0;
  }
  textarea,
  select,
  input {
    min-width: 0;
    background: #112933;
    color: inherit;
    border: 1px solid #47717e;
    border-radius: 0.4rem;
    padding: 0.4rem;
  }
  input[type='number'] {
    width: 7rem;
  }
</style>
