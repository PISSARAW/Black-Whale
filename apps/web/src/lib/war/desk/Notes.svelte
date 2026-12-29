<script lang="ts">
  import { link } from '$lib/i18n'
  import type { Investigation } from './journal.svelte'
  import Icon from './Icon.svelte'
  let { desk, fr }: { desk: Investigation; fr: boolean } = $props()
  let remove = $state<number | null>(null)
  let draft: HTMLTextAreaElement
  const work = $derived(desk.work)
  const file = $derived(desk.file)
  function erase(id: number) {
    if (remove !== id) {
      remove = id
      return
    }
    work.notes = work.notes.filter((n) => n.id !== id)
    if (desk.editing === id) cancel()
    remove = null
  }
  function cancel() {
    work.draft = ''
    desk.editing = null
  }
</script>

<section class="folio notebook">
  <header>
    <h2>{fr ? 'Mon carnet' : 'My notebook'}</h2>
    <span>Ch. {desk.chapter}</span>
  </header>
  <p>
    {fr
      ? 'Vos notes et les indices que vous retenez restent dans ce navigateur.'
      : 'Notes and selected clues stay in this browser.'}
  </p>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      desk.pinNote()
    }}
  >
    <label
      >{fr ? 'Ma piste' : 'My theory'}
      <select bind:value={work.choice}>
        <option value={null}>{fr ? 'Théorie libre' : 'My own theory'}</option>
        {#each file.theories as theory, i (theory.title)}<option value={i}>{theory.title}</option
          >{/each}
      </select>
    </label>
    <textarea
      bind:this={draft}
      aria-label={fr ? 'Ma théorie' : 'My theory'}
      bind:value={work.draft}
      maxlength="4000"
      rows="5"
      placeholder={fr ? 'Quel détail vous a mis sur la piste ?' : 'What detail tipped you off?'}
    ></textarea>
    <div class="support">
      <small
        >{desk.active.length}
        {fr
          ? desk.active.length > 1
            ? 'indices joints'
            : 'indice joint'
          : desk.active.length === 1
            ? 'clue attached'
            : 'clues attached'}</small
      >
      {#if desk.editing !== null}<button type="button" onclick={cancel}
          >{fr ? 'Annuler' : 'Cancel'}</button
        >{/if}
      <button class="cta" disabled={!work.draft.trim()}
        ><Icon name="check" />{fr ? 'Enregistrer' : 'Save'}</button
      >
    </div>
  </form>
  {#each work.notes as note (note.id)}
    <article>
      <span class="eyebrow">Ch. {note.chapter}</span>
      {#if note.theory !== null}<h3>{file.theories[note.theory]?.title}</h3>{/if}
      <p class="note-text">{note.text}</p>
      {#each note.refs as i (i)}
        {@const clue = file.clues[i]}
        {#if clue}<a class="source" href={$link('/chapters/' + clue.chapter)}
            >Ch. {clue.chapter} · {clue.title} ↗</a
          >{/if}
      {/each}
      <div class="end-links">
        <button
          onclick={() => {
            desk.loadNote(note)
            draft.focus()
            remove = null
          }}>{fr ? 'Reprendre' : 'Edit'}</button
        >
        <button onclick={() => erase(note.id)}
          >{remove === note.id
            ? fr
              ? 'Confirmer la suppression'
              : 'Confirm deletion'
            : fr
              ? 'Supprimer'
              : 'Delete'}</button
        >
        {#if remove === note.id}<button onclick={() => (remove = null)}
            >{fr ? 'Annuler' : 'Cancel'}</button
          >{/if}
      </div>
    </article>
  {/each}
</section>
