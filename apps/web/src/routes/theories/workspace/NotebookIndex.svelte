<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { PageServerData as PageData } from '../../mysteries/[slug]/$types'
  import { chapterLinks, notebookPath, verdicts, type Track } from './notebook'
  import Portrait from './Portrait.svelte'
  import Icon from './Icon.svelte'
  let {
    data,
    cards,
    active,
    other,
    section,
  }: {
    data: PageData
    cards: Track[]
    active: Track
    other?: Track
    section: string
  } = $props()
  const fr = $derived($locale === 'fr')
  let first = $derived(active.id)
  let second = $derived(other?.id ?? cards.find((c) => c.id !== active.id)?.id)
  const open = (ids: string[]) =>
    $link(data.slug ? notebookPath(data, ids, !!data.reading) : active.path + data.suffix)
</script>

<div class="index">
  <div class="bw-heading">
    <h2>{data.question[$locale]}</h2>
    <small>Ch. {data.chapter}</small>
  </div>
  {#if section === 'context'}
    <p>{data.intro[$locale]}</p>
    {#if data.characters.length}
      <h3>{fr ? 'Personnages' : 'Characters'}</h3>
      <nav class="bw-chips" aria-label={fr ? 'Personnages' : 'Characters'}>
        {#each data.characters as person (person.path)}
          <a href={$link(person.path + data.suffix)}>{person.name}</a>
        {/each}
      </nav>
    {/if}
    <h3>{fr ? 'Plausibilité éditoriale' : 'Editorial plausibility'}</h3>
    <p>
      {fr
        ? 'Les hypothèses des fans peuvent se compléter ou se contredire. Le score résume les indices et les objections disponibles à ce chapitre. Il ne donne pas une probabilité.'
        : 'Fan theories can overlap or contradict each other. Scores reflect evidence and objections at this chapter. They are not probabilities.'}
    </p>
    <nav class="bw-chips links" aria-label={fr ? 'Explorer' : 'Explore'}>
      <a href={$link('/mysteries' + data.suffix)}>{fr ? 'Les grands mystères' : 'All mysteries'}</a>
      <a href={$link('/theories' + data.suffix)}>{fr ? 'Toutes les théories' : 'All theories'}</a>
    </nav>
  {:else}
    {#if cards.length > 1}
      <details class="choose">
        <summary
          >{fr ? 'Choisir deux pistes pour l’arène' : 'Pick two theories for the arena'}</summary
        >
        <form method="get" action={$link('/theories/arena')}>
          <input type="hidden" name="chapter" value={data.chapter} />
          <label
            >{fr ? 'Première piste' : 'First theory'}
            <select name="a" bind:value={first}>
              {#each cards as card (card.id)}<option value={card.id}
                  >{card.title[$locale]} · {card.author}</option
                >{/each}
            </select>
          </label>
          <label
            >{fr ? 'Seconde piste' : 'Second theory'}
            <select name="b" bind:value={second}>
              {#each cards as card (card.id)}<option value={card.id}
                  >{card.title[$locale]} · {card.author}</option
                >{/each}
            </select>
          </label>
          <button disabled={first === second}
            >{fr ? 'Comparer dans l’arène' : 'Compare in arena'}</button
          >
        </form>
        {#if first === second}<p role="status">
            {fr ? 'Choisissez deux pistes différentes.' : 'Choose two different theories.'}
          </p>{/if}
      </details>
    {/if}
    {#each cards as card (card.id)}
      {@const chapters = chapterLinks(card)}
      <div class="row">
        <a
          class="open-track"
          href={open([card.id])}
          aria-current={card.id === active.id ? 'page' : undefined}
        >
          <Portrait actor={card.actor} size={34} /><span>{card.title[$locale]}</span>
        </a>
        <small
          >{#if card.score !== null}{card.score}/100 ·
          {/if}{verdicts[card.verdict][$locale]}</small
        >
        <details>
          <summary>{card.author} · {card.platform}</summary>
          <p>{card.summary[$locale]}</p>
          <a href={$link(card.profile + data.suffix)}>{card.author}</a>
          {#if card.credit}<p>{card.credit[$locale]}</p>{/if}
          <nav class="bw-chips" aria-label={card.title[$locale]}>
            <a href={$link(card.path + data.suffix)}
              ><Icon name="book" size={14} />{fr ? 'Fiche complète' : 'Full theory'}</a
            >
            {#if card.id !== active.id}
              <a href={open([active.id, card.id])}
                ><Icon name="columns" size={14} />{fr
                  ? 'Comparer à la piste active'
                  : 'Compare with current theory'}</a
              >
            {/if}
            {#each chapters as ref (ref.number)}<a href={$link(ref.href)}>Ch. {ref.number}</a
              >{/each}
          </nav>
        </details>
      </div>
    {/each}
  {/if}
</div>

<style>
  .index {
    max-width: 860px;
    margin-inline: auto;
  }
  .row {
    padding: 14px 0;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 1px 14px;
    border-bottom: 1px solid var(--line);
  }
  .row small {
    color: var(--muted);
    font-size: 12px;
  }
  .open-track {
    display: flex;
    gap: 12px;
    align-items: center;
    font-weight: 650;
    font-size: 15px;
    color: var(--ink);
  }
  .open-track[aria-current] {
    color: var(--blue);
  }
  .row details {
    grid-column: 1/-1;
    margin-inline-start: 46px;
  }
  .row summary {
    font-size: 13px;
    color: var(--muted);
    font-weight: 500;
  }
  .row nav,
  .links {
    margin-top: 14px;
  }
  .choose {
    padding: 12px 16px;
    border-radius: 15px;
    background: var(--wing);
  }
  .choose form {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    gap: 12px;
    align-items: end;
    margin-top: 12px;
  }
  .choose label {
    min-width: 0;
    font-size: 13px;
  }
  .choose select {
    margin-top: 5px;
    background: var(--sheet);
  }
  @media (max-width: 680px) {
    .choose form,
    .row {
      grid-template-columns: minmax(0, 1fr);
    }
    .row small {
      margin: 4px 0 3px 46px;
    }
    .row details[open] {
      margin-inline-start: 0;
    }
  }
</style>
