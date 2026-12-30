<script lang="ts">
  import { enhance } from '$app/forms'
  import { finishSubmission } from '$lib/components/simulations/submit'
  import { onMount } from 'svelte'
  import { page } from '$app/stores'
  import { locale, t, link } from '$lib/i18n'
  import { publicText } from '$lib/i18n/publicText'
  import { gallery, portrait, savedBranches, savedName, type Saved } from './model'
  import type { PageData } from './$types'
  import Mark from '../nen-academy/Mark.svelte'
  let { data }: { data: PageData } = $props()
  let fr = $derived($locale === 'fr')
  let scenes = $derived(gallery(data, fr))
  let chosen = $state<number | null>(null)
  let custom = $derived($page.url.searchParams.has('ability') || !!data.selectedForkId)
  let index = $derived(chosen ?? (custom ? scenes.length - 1 : 0))
  let scene = $derived(scenes[index] ?? scenes[0])
  let start = $state('')
  let selected = $derived(start || data.selectedForkId || data.events.at(-1)?.id || '')
  let policy = $state('rule-compatible')
  let library = $state<Saved[]>([])
  let saving = $state(false)
  const translate = (s: string) => publicText(s, $locale, $page.data.localizedContent)
  onMount(() => {
    library = savedBranches(data)
  })
  function pick(i: number) {
    chosen = i
    const option = scenes[i]
    if (option.min === 0) {
      policy = 'sandbox'
      return
    }
    const current = data.events.find((e) => e.id === selected)
    if (!current || current.chapter.number < option.min)
      start = data.events.find((e) => e.chapter.number >= option.min)?.id ?? ''
    policy = 'rule-compatible'
  }
</script>

<section class="gallery">
  <header class="labline">
    <h1>{fr ? 'Labo' : 'Lab'}</h1>
    <a href={$link('/scenarios')}
      >{fr ? 'Scénarios politiques' : 'Political scenarios'} <Mark name="forward" size={15} /></a
    >
  </header>
  <div class="feature">
    <img
      class="backdrop"
      alt=""
      src={'/photos/timeline/' + scene.image + '.webp'}
      fetchpriority="high"
    />
    {#if scene.pose}<img
        class="silhouette"
        src={'/nen-academy/clash/' + scene.pose + '.webp'}
        alt=""
      />{/if}
    <div class="story" aria-live="polite">
      <small class="rubric"
        >{fr ? 'Et si…' : 'What if…'} &nbsp; / &nbsp; {String(index + 1).padStart(2, '0')}</small
      >
      <h2>{scene.title}</h2>
      <p>{scene.text}</p>
    </div>
  </div>
  <div class="reel" role="group" aria-label={fr ? 'Scénarios' : 'Scenarios'}>
    {#each scenes as item, i (item.image)}
      {@const who = data.abilities.find((a) => a.id === item.ability)?.owner}
      {@const image = item.min ? portrait(who) : null}
      <button onclick={() => pick(i)} aria-pressed={i === index}>
        <img alt="" src={image ?? '/photos/timeline/' + item.image + '.webp'} /><span
          >{item.title}</span
        >
      </button>
    {/each}
  </div>
  <form
    method="POST"
    action="?/create"
    use:enhance={({ cancel }) => {
      if (saving) return cancel()
      saving = true
      return async ({ result, update }) => {
        try {
          await finishSubmission(result, update)
        } finally {
          saving = false
        }
      }
    }}
  >
    <input type="hidden" name="ability" value={scene.ability} />
    <input
      type="hidden"
      name="action"
      value={custom && chosen === null ? (data.selection.actionId ?? '') : ''}
    />
    <input type="hidden" name="target" value={scene.target} />
    <input type="hidden" name="panel" value={scene.panel} />
    <input type="hidden" name="deck" value={scene.deck} />
    <label
      >{fr ? 'Point de départ' : 'Starting point'}
      <select
        name="parentEventId"
        required
        value={selected}
        onchange={(e) => {
          start = e.currentTarget.value
          if ((data.events.find((v) => v.id === start)?.chapter.number ?? 0) < scene.min)
            chosen = scenes.length - 1
        }}
      >
        {#each [...data.events].reverse() as event (event.id)}
          <option value={event.id} selected={event.id === selected}
            >{$t.simulations.eventOption(
              event.chapter.number,
              event.sequence,
              translate(event.title),
            )}</option
          >
        {/each}
      </select>
    </label>
    <label
      >{fr ? 'Règles' : 'Rules'}
      <select name="mode" bind:value={policy}>
        <option value="rule-compatible">{$t.simulations.policies.ruleCompatible}</option>
        <option value="strict-canon">{$t.simulations.policies.strictCanon}</option>
        <option value="sandbox">{$t.simulations.policies.sandbox}</option>
      </select>
    </label>
    <button class="primary" type="submit" disabled={!data.events.length || saving}
      >{saving ? '…' : $t.simulations.createBranch} <Mark name="forward" size={17} /></button
    >
    {#if scene.min && policy !== 'strict-canon'}
      <label class="setup"
        ><input type="checkbox" name="scenario" value={scene.image} checked />
        {fr
          ? 'Placer les personnages pour ce scénario. Les déplacements apparaîtront dans le replay.'
          : 'Position the characters for this scenario. The moves will appear in the replay.'}</label
      >
    {/if}
  </form>
  {#if !data.events.length}<p>
      {fr
        ? 'Aucun événement à bord dans les chapitres accessibles.'
        : 'No on-board event within your chapter limit.'}
    </p>{/if}
  {#if library.length}
    <section class="library">
      <h2>
        {fr ? 'Reprendre' : 'Resume'}
        <small
          >{fr
            ? 'Enregistrement automatique pendant 24 h'
            : 'Automatically saved for 24 hours'}</small
        >
      </h2>
      {#each library as saved (saved.id)}
        {@const event = data.events.find((e) => e.id === saved.fork)}
        <a href={$link('/simulations') + '?branch=' + encodeURIComponent(saved.id)}>
          <Mark name="files" /><strong>{savedName(saved, fr)}</strong><span
            >{fr ? 'Chap.' : 'Ch.'}
            {event?.chapter.number} · {saved.index}
            {fr ? 'action(s)' : 'action(s)'}</span
          ><Mark name="forward" size={16} />
        </a>
      {/each}
    </section>
  {/if}
</section>

<style>
  .gallery {
    width: min(100%, 1510px);
    margin: auto;
    padding: 0 clamp(16px, 5vw, 86px) 5rem;
  }
  header,
  .library a,
  header a {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  header {
    height: 80px;
    justify-content: space-between;
  }
  h1 {
    font: 600 1.65rem var(--font-sans);
    letter-spacing: -0.05em;
  }
  header a,
  .library small,
  .library span {
    font-size: 0.83rem;
    color: var(--quiet);
    font-weight: 400;
  }
  .feature {
    position: relative;
    min-height: clamp(310px, 43vh, 540px);
    display: flex;
    align-items: end;
    isolation: isolate;
    overflow: hidden;
    background: #142029;
  }
  .backdrop,
  .silhouette,
  .feature:after {
    position: absolute;
    inset: 0;
    height: 100%;
    width: 100%;
    object-fit: cover;
    z-index: -3;
  }
  .feature:after {
    content: '';
    z-index: -1;
    background:
      linear-gradient(90deg, #05090def, transparent 83%),
      linear-gradient(0deg, #06090d8a, transparent 65%);
  }
  .silhouette {
    left: auto;
    width: 57%;
    object-fit: contain;
    object-position: 55% bottom;
    z-index: -2;
    filter: drop-shadow(2px 6px 6px #0005);
  }
  .story {
    padding: clamp(24px, 4vw, 70px);
    max-width: 62%;
  }
  h2 {
    margin: 0;
  }
  .story h2 {
    font: 600 clamp(2.5rem, 5.3vw, 5.75rem)/0.99 var(--font-display);
    letter-spacing: -0.045em;
    margin: 15px 0;
    color: #fffbef;
    text-wrap: balance;
  }
  .story p {
    font-size: clamp(0.95rem, 1.3vw, 1.16rem);
    max-width: 420px;
    color: #dedbd4;
    line-height: 1.55;
  }
  .reel {
    display: flex;
    overflow-x: auto;
    gap: 12px;
    padding: 13px 0 0;
    scrollbar-width: thin;
    scroll-snap-type: x proximity;
  }
  .reel button {
    flex: 1 0 138px;
    scroll-snap-align: start;
    display: flex;
    align-items: center;
    text-align: left;
    gap: 10px;
    padding: 5px 0 13px;
    border-bottom: 2px solid var(--seam);
    color: var(--quiet);
    font-size: 0.83rem;
    line-height: 1.3;
  }
  .reel button[aria-pressed='true'] {
    color: var(--gold);
    border-color: currentColor;
  }
  .reel img {
    width: clamp(38px, 3.8vw, 60px);
    aspect-ratio: 1;
    object-fit: cover;
    background: #1a222b;
    border-radius: 4px;
  }
  form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(210px, 25%) auto;
    gap: 16px;
    align-items: end;
    padding-block: 26px;
  }
  .gallery label.setup {
    grid-column: 1/-1;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }
  .setup input {
    width: 17px;
    height: 17px;
    accent-color: var(--gold);
    flex-shrink: 0;
  }
  .library h2 {
    font-size: 1.25rem;
    margin-bottom: 12px;
    display: flex;
    gap: 10px;
    align-items: baseline;
    flex-wrap: wrap;
  }
  .library a {
    padding: 15px 0;
    border-top: 1px solid var(--seam);
    font-size: 0.9rem;
  }
  .library strong {
    flex: 1;
    overflow-wrap: anywhere;
  }
  @media (max-width: 850px) {
    .story {
      max-width: 76%;
    }
    .reel button {
      flex-basis: 152px;
    }
    form {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    form label:first-child {
      grid-column: 1/-1;
    }
  }
  @media (max-width: 580px) {
    .gallery {
      padding-inline: 16px;
    }
    header {
      height: 59px;
    }
    .feature {
      min-height: clamp(300px, 44svh, 440px);
      margin-inline: -16px;
    }
    .feature:after {
      background: linear-gradient(0deg, #070b10 1%, #070b10b0 38%, transparent 72%);
    }
    .silhouette {
      width: 100%;
      height: 90%;
      object-position: 90% top;
      top: 3%;
    }
    .story {
      padding: 18px 16px;
      max-width: none;
    }
    .story h2 {
      margin: 8px 0;
      font-size: clamp(2rem, 9vw, 3rem);
    }
    .story p {
      font-size: 0.92rem;
      max-width: 92%;
    }
    .reel {
      margin-right: -16px;
      padding-right: 16px;
    }
    form {
      grid-template-columns: 100%;
      padding-block: 18px;
      gap: 12px;
    }
    .library span {
      max-width: 100px;
    }
  }
</style>
