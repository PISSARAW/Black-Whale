<script lang="ts">
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import { passengerPhoto } from '$lib/photos'
  import { link } from '$lib/i18n'
  import { categories, type Pin } from './atlas'
  import { statuses, emblem } from './narrative'
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  let pin = $derived(editor.pin)
  let story = $derived(editor.catalogue)
  let person = $derived(story.characters.find((c) => c.id === pin.character))
  let photo = $derived(person && passengerPhoto(person.id))
  let group = $derived(story.factions.find((g) => g.id === pin.faction))
  let scene = $derived(story.events.find((e) => e.id === pin.event))
  let min = $derived(Math.max(story.first, person?.chapter ?? 0, scene?.chapter ?? 0))
  let chapter = $derived(pin.chapter ?? editor.plan.chapter)
  let labels = $derived(statuses(fr))
  function pickPerson(id: string) {
    const next = story.characters.find((c) => c.id === id)
    const patch: Partial<Pin> = { character: id || undefined }
    if (next) {
      patch.chapter = Math.max(chapter, next.chapter)
      if (!pin.label || pin.label === person?.name) patch.label = next.name.slice(0, 60)
    }
    editor.update(patch)
  }
  function pickEvent(id: string) {
    const event = story.events.find((e) => e.id === id)
    editor.update({
      event: event?.id,
      chapter: event ? Math.max(chapter, event.chapter, person?.chapter ?? 0) : chapter,
    })
  }
</script>

{#snippet identity()}
  {#if person || group || pin.status}
    <div class="identity">
      {#if photo}<img src={photo} alt="" width="42" height="42" />{/if}
      <div>
        {#if person}<a href={$link('/characters/' + person.id)}>{person.name}</a>{/if}
        {#if group}<span><MangaIcon name={emblem(group.id)} size={16} /> {group.name}</span>{/if}
        {#if pin.status}<small>{labels[pin.status]} · Ch. {chapter}</small>{/if}
      </div>
    </div>
  {/if}
{/snippet}
{#if editor.viewing}
  {@render identity()}
  {#if scene}<p>Ch. {scene.chapter} · {scene.name}</p>{/if}
  {#if pin.source}<small>Source · {pin.source}</small>{/if}
{:else}
  <details>
    <summary
      >{fr ? 'Fiche narrative' : 'Story details'}
      <small>{person?.name || 'Ch. ' + chapter}</small></summary
    >
    {@render identity()}
    <label
      >{fr ? 'Personnage' : 'Character'}
      <select value={pin.character ?? ''} onchange={(e) => pickPerson(e.currentTarget.value)}>
        <option value="">{fr ? 'Aucun' : 'None'}</option>
        {#each story.characters as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
      </select>
    </label>
    {#if story.factions.length}
      <label
        >Faction<select
          value={pin.faction ?? ''}
          onchange={(e) => editor.update({ faction: e.currentTarget.value || undefined })}
        >
          <option value="">{fr ? 'Aucune' : 'None'}</option>
          {#each story.factions as f (f.id)}<option value={f.id}>{f.name}</option>{/each}
        </select></label
      >
    {/if}
    <label
      >{fr ? 'Événement' : 'Event'}<select
        value={pin.event ?? ''}
        onchange={(e) => pickEvent(e.currentTarget.value)}
      >
        <option value="">{fr ? 'Aucun' : 'None'}</option>
        {#each story.events as event (event.id)}<option value={event.id}
            >Ch. {event.chapter} · {event.name}</option
          >{/each}
      </select></label
    >
    <div class="pair">
      <label
        >{fr ? 'Visible dès le ch.' : 'Visible from ch.'}
        <select
          value={chapter}
          onchange={(e) => editor.update({ chapter: Number(e.currentTarget.value) })}
        >
          {#each Array.from({ length: Math.max(0, story.cap - min + 1) }, (_, i) => min + i) as n (n)}<option
              value={n}>{n}</option
            >{/each}
        </select>
      </label>
      <label
        >{fr ? 'Statut' : 'Status'}<select
          value={pin.status ?? ''}
          onchange={(e) =>
            editor.update({ status: categories.find((c) => c === e.currentTarget.value) })}
        >
          <option value="">—</option>
          {#each categories as c (c)}<option value={c}>{labels[c]}</option>{/each}
        </select></label
      >
    </div>
    <label
      >Source<input
        maxlength="200"
        value={pin.source ?? ''}
        oninput={(e) => editor.update({ source: e.currentTarget.value }, 'source')}
        onblur={editor.endField}
      /></label
    >
  </details>
{/if}

<style>
  details {
    margin: 5px 0;
    border-block: 1px solid var(--rule);
    padding-bottom: 4px;
  }
  details summary {
    display: flex;
    justify-content: space-between;
    padding: 0;
    gap: 8px;
    font-size: 0.81rem;
    min-height: 36px;
    color: var(--gold);
  }
  summary::before {
    content: '›';
    font-size: 1.15rem;
  }
  details[open] summary::before {
    transform: rotate(90deg);
  }
  summary small {
    margin-left: auto;
    max-width: 48%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  small,
  label,
  .identity span {
    color: var(--quiet);
    font-size: 0.77rem;
  }
  .identity,
  .identity span,
  .pair {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .identity {
    padding: 8px 0;
  }
  .identity img {
    border-radius: 50%;
    object-fit: cover;
  }
  .identity a {
    color: var(--gold);
  }
  label {
    display: block;
    flex: 1;
    min-width: 0;
    margin: 6px 0;
  }
  select,
  input {
    display: block;
    background: #091b23;
    border: 1px solid #385360;
    border-radius: 6px;
    color: white;
    font: inherit;
    font-size: 0.85rem;
    padding: 7px;
    width: 100%;
    margin-top: 3px;
  }
</style>
