<script lang="ts">
  import Postcard from './Postcard.svelte'
  import { onMount } from 'svelte'
  import type { Gallery } from './library.server'
  export let id: string
  export let label: string
  export let fr: boolean
  export let cap: number | null
  const wiki = 'https://hunterxhunter.fandom.com/wiki/'
  const cdn = 'https://static.wikia.nocookie.net/hunterxhunter/images/'
  const types: Record<string, string> = {
    view: 'Vue',
    plan: 'Plan',
    map: 'Carte',
    scene: 'Scène',
    context: 'Contexte',
  }
  const tr = (en: string, french: string) => (fr ? french : en)
  let data: Gallery | null = null
  let index = 0
  let failed = false
  let unavailable = false
  $: frame = data?.frames[index]
  onMount(() => {
    const controller = new AbortController()
    const params = new URLSearchParams(
      cap === null ? { place: id } : { place: id, chapter: String(cap) },
    )
    fetch('/earth/views?' + params, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error()
        return r.json()
      })
      .then((value) => (data = value))
      .catch(() => (unavailable = !controller.signal.aborted))
    return () => controller.abort()
  })
</script>

{#if data}
  <section class="references" aria-label={tr('Visual references', 'Références visuelles')}>
    {#if frame}
      <div class="strip">
        {#each data.frames as f, i (f.path)}
          <button
            aria-pressed={i === index}
            on:click={() => {
              if (index !== i) {
                index = i
                failed = false
              }
            }}
            >{f.media === '?'
              ? tr('Archive', 'Archive')
              : f.media === 'Game'
                ? tr('Game', 'Jeu')
                : f.media}{data.frames.filter((a) => a.media === f.media).length > 1
              ? ' · ' + data.frames.slice(0, i + 1).filter((a) => a.media === f.media).length
              : ''}</button
          >
        {/each}
      </div>
      {#key frame.path}
        {#if failed}<Postcard {id} {fr} />{:else}
          <img
            src={cdn + frame.path}
            referrerpolicy="no-referrer"
            alt={label + ' · ' + frame.media}
            on:error={() => (failed = true)}
          />
        {/if}
      {/key}
      <div class="caption">
        <span>{fr ? types[frame.kind] : frame.kind}{frame.number ? ' · ' + frame.number : ''}</span>
        {#if frame.credit}<a
            href={wiki + 'File:' + frame.path.split('/')[2]}
            target="_blank"
            rel="noreferrer">Hunterpedia ↗</a
          >{/if}
      </div>
      {#if failed}<small>{tr('Preview unavailable', 'Aperçu indisponible')}</small>{/if}
      {#if frame.kind === 'context'}<small
          >{tr(
            'Related image only. Exact site unconfirmed.',
            'Image associée. Lieu exact non confirmé.',
          )}</small
        >{/if}
      {#if frame.credit}<a
          class="source"
          href={wiki + frame.credit}
          target="_blank"
          rel="noreferrer">{decodeURIComponent(frame.credit).replaceAll('_', ' ')} ↗</a
        >{/if}
    {:else}
      <Postcard {id} {fr} />
      <small>{tr('No confirmed view of this location.', 'Aucune vue confirmée de ce lieu.')}</small>
      <a href={wiki + data.article} target="_blank" rel="noreferrer">Hunterpedia ↗</a>
    {/if}
    {#each data.links ?? [] as link (link.url)}
      <div>
        <a class="source" href={link.url} target="_blank" rel="noreferrer"
          >{tr(link.en, link.fr)} ↗</a
        >
      </div>
    {/each}
  </section>
{:else if unavailable}
  <Postcard {id} {fr} />
  <small>{tr('References unavailable', 'Références indisponibles')}</small>
{:else}
  <Postcard {id} {fr} />
{/if}

<style>
  .references {
    margin-top: 12px;
    border-top: 1px solid #ffffff26;
    padding-top: 10px;
    font-size: 13px;
    color: #cfdee3;
  }
  .strip,
  .caption {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    align-items: center;
  }
  .caption {
    justify-content: space-between;
    margin: 6px 0;
  }
  .strip button {
    font: inherit;
    background: #17323f;
    color: #dce7eb;
    border: 1px solid #42616d;
    border-radius: 20px;
    min-height: 34px;
    padding: 4px 10px;
    cursor: pointer;
  }
  .strip button[aria-pressed='true'] {
    color: #10202a;
    background: #f4d28c;
    border-color: #f4d28c;
  }
  img {
    display: block;
    width: 100%;
    height: auto;
    max-height: 42dvh;
    object-fit: contain;
    background: #081823;
    border-radius: 9px;
    margin-top: 8px;
  }
  a {
    color: #f4d28c;
    overflow-wrap: anywhere;
  }
  small {
    display: block;
    font: inherit;
    color: #b8cacf;
  }
  .source {
    display: inline-block;
    margin-top: 4px;
  }
</style>
