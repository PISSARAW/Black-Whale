<script lang="ts">
  import { tick } from 'svelte'
  import type { Gestures } from './gestures.svelte'
  import { bounds, uid, type Scene } from './document'
  import Tool from './Tool.svelte'
  import Icon from '../Icon.svelte'
  let { g, fr, close }: { g: Gestures; fr: boolean; close: () => void } = $props()
  const edit = $derived(g.edit)
  const scenes = $derived(edit.doc?.scenes ?? [])
  const label = $derived(fr ? 'Scènes' : 'Scenes')
  let open = $state(false)
  let draft = $state('')
  let at = $state(-1)
  let previous = $state<ReturnType<typeof g.viewport>>()
  function capture() {
    const b = edit.picked.length ? bounds(edit.picked) : undefined
    const frame = b
      ? { x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w + 90, h: b.h + 90 }
      : g.viewport()
    if (!frame) return
    const title = draft.trim() || (fr ? 'Scène ' : 'Scene ') + (scenes.length + 1)
    edit.scenes([...scenes, { ...frame, title, id: uid(), order: scenes.length }])
    draft = ''
  }
  function move(index: number, delta: number) {
    const next = [...scenes]
    const [scene] = next.splice(index, 1)
    next.splice(index + delta, 0, scene)
    edit.scenes(next)
  }
  function rename(s: Scene) {
    const title = window.prompt(fr ? 'Nom de la scène' : 'Scene name', s.title)?.trim()
    if (title) edit.scenes(scenes.map((i) => (i === s ? { ...s, title: title.slice(0, 100) } : i)))
  }
  async function show(index: number, play = false) {
    if (!scenes[index]) return
    if (play && !g.presenting) previous = g.viewport()
    open = false
    close()
    edit.selected = []
    g.presenting = play
    at = index
    await tick()
    if (scenes[at]) g.look(scenes[at])
  }
  async function exit() {
    g.presenting = false
    await tick()
    if (previous) g.look(previous)
  }
  function key(ev: KeyboardEvent) {
    if (!g.presenting) {
      if (ev.key === 'Escape') open = false
      return
    }
    ev.stopImmediatePropagation()
    if (ev.key === 'Escape') void exit()
    if (['ArrowRight', 'PageDown', ' '].includes(ev.key)) void show(at + 1, true)
    if (['ArrowLeft', 'PageUp'].includes(ev.key)) void show(at - 1, true)
    ev.preventDefault()
  }
  $effect(() => {
    if (g.presenting && !scenes[at]) void exit()
  })
</script>

<svelte:window onkeydowncapture={key} />
<button
  class="tool scenes-toggle"
  aria-label={label}
  title={label}
  aria-expanded={open}
  onclick={() => {
    close()
    open = !open
  }}><Tool name="play" /></button
>
{#if open}
  <button class="dismiss" aria-label={fr ? 'Fermer' : 'Close'} onclick={() => (open = false)}
  ></button>
  <div class="scene-list">
    <header>
      <b>{label} · {scenes.length}</b><button
        disabled={!scenes.length}
        onclick={() => show(0, true)}>{fr ? 'Présenter' : 'Present'}</button
      >
    </header>
    {#each scenes as s, i (s.id)}
      <div class="scene-row">
        <button class="jump" onclick={() => show(i)}
          ><span>{String(i + 1).padStart(2, '0')}</span>{s.title}</button
        >
        {#if !edit.readOnly}
          <button aria-label={fr ? 'Monter' : 'Move up'} disabled={!i} onclick={() => move(i, -1)}
            >↑</button
          >
          <button
            aria-label={fr ? 'Descendre' : 'Move down'}
            disabled={i === scenes.length - 1}
            onclick={() => move(i, 1)}>↓</button
          >
          <button aria-label={fr ? 'Renommer la scène' : 'Rename scene'} onclick={() => rename(s)}
            ><Tool name="pen" /></button
          >
          <button
            aria-label={fr ? 'Supprimer la scène' : 'Delete scene'}
            onclick={() => edit.scenes(scenes.filter((x) => x !== s))}><Tool name="trash" /></button
          >
        {/if}
      </div>
    {:else}
      <p>
        {fr
          ? 'Cadrez une vue du tableau ou sélectionnez des objets pour préparer une présentation.'
          : 'Frame part of the board or select objects to prepare a presentation.'}
      </p>
    {/each}
    {#if !edit.readOnly}
      <form
        onsubmit={(ev) => {
          ev.preventDefault()
          capture()
        }}
      >
        <input
          aria-label={fr ? 'Nom de la scène' : 'Scene name'}
          placeholder={fr ? 'Nom de la scène' : 'Scene name'}
          maxlength="100"
          bind:value={draft}
        />
        <button disabled={!edit.items.length || scenes.length >= 60}
          >{edit.picked.length
            ? fr
              ? 'Ajouter la sélection'
              : 'Add selection'
            : fr
              ? 'Ajouter la vue'
              : 'Add view'}</button
        >
      </form>
    {/if}
  </div>
{/if}
{#if g.presenting && scenes[at]}
  <div class="scene-strip">
    <button
      aria-label={fr ? 'Scène précédente' : 'Previous scene'}
      disabled={!at}
      onclick={() => show(at - 1, true)}><Icon name="left" /></button
    >
    <span>{at + 1} / {scenes.length}</span><b>{scenes[at].title}</b>
    <button
      aria-label={fr ? 'Scène suivante' : 'Next scene'}
      disabled={at === scenes.length - 1}
      onclick={() => show(at + 1, true)}><Icon name="right" /></button
    >
    <button aria-label={fr ? 'Quitter la présentation' : 'Exit presentation'} onclick={exit}
      ><Icon name="close" /></button
    >
  </div>
{/if}

<style>
  .dismiss {
    position: fixed;
    inset: 0;
    z-index: 11;
  }
  .scene-list,
  .scene-strip {
    position: absolute;
    background: white;
    box-shadow: 0 6px 26px #14263d23;
    border: 1px solid #d6dde4;
    border-radius: 10px;
    font-size: 13px;
    z-index: 12;
  }
  .scene-list {
    top: 46px;
    right: 8px;
    width: min(385px, calc(100% - 16px));
    max-height: calc(100% - 70px);
    overflow: auto;
    padding: 12px;
  }
  .scene-list header,
  .scene-row,
  .scene-strip,
  form {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .scene-list header {
    padding-bottom: 8px;
    justify-content: space-between;
  }
  .scene-list p {
    line-height: 1.55;
    color: var(--dim);
    margin: 10px 0;
  }
  .scene-list button,
  .scene-strip button {
    padding: 5px 6px;
    min-height: 32px;
  }
  .scene-row {
    border-top: 1px solid var(--rule);
    gap: 1px;
  }
  .scene-list button:hover,
  .scene-strip button:hover {
    background: #edf2f8;
    border-radius: 6px;
  }
  .jump {
    flex: 1;
    min-width: 0;
    text-align: left;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .jump span {
    font-variant-numeric: tabular-nums;
    margin-right: 10px;
    color: var(--dim);
  }
  form {
    padding-top: 10px;
    border-top: 1px solid var(--rule);
  }
  input {
    background: #f0f3f6;
    border-radius: 6px;
    padding: 8px;
    min-width: 0;
    flex: 1;
  }
  form button,
  header button {
    color: var(--blue);
    font-weight: 550;
  }
  .scene-strip {
    position: fixed;
    bottom: 15px;
    left: 50%;
    transform: translateX(-50%);
    padding: 4px 8px;
    white-space: nowrap;
    max-width: 96vw;
    z-index: 10001;
  }
  .scene-strip b {
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
    margin: 0 10px;
  }
  .scene-strip span {
    color: var(--dim);
  }
</style>
