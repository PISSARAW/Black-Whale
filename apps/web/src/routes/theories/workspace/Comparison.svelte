<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { trackName, notebookPath, type Track } from './notebook'
  import Icon from './Icon.svelte'
  import Portrait from './Portrait.svelte'
  import './comparison.css'

  let {
    cards,
    active,
    other,
    choose,
    arenaPath,
    topic,
  }: {
    cards: Track[]
    active: Track
    other: Track
    choose: (id: string) => void
    arenaPath: string
    topic: { path: string; chapter: number }
  } = $props()
  const fr = $derived($locale === 'fr')
  const candidates = $derived(cards.filter((c) => c.id !== active.id))
  const short = $derived(candidates.filter((c) => trackName(c, $locale, cards)).slice(0, 5))
  const showPicker = $derived(short.length < candidates.length && candidates.length > 1)
  const title = $derived(trackName(active, $locale, cards))
  const chosen = $derived(short.some((c) => c.id === other.id))
</script>

<section class="bw-comparison" aria-labelledby="compare-title">
  <div class="compare-heading">
    <h3 id="compare-title">
      {#if title}{fr ? 'Comparer avec ' : 'Compare with '}{title}
      {:else}{fr ? 'Comparer deux pistes' : 'Compare two theories'}{/if}
    </h3>
    <a
      class="open-arena"
      href={$link(arenaPath)}
      aria-label={fr ? 'Ouvrir dans l’arène' : 'Open in arena'}
    >
      <Icon name="swords" size={15} />{fr ? 'Arène' : 'Arena'}<Icon name="right" size={14} />
    </a>
  </div>
  <div class="opponents" role="group" aria-label={fr ? 'Seconde piste' : 'Second theory'}>
    {#each short as card (card.id)}
      <button
        aria-pressed={card.id === other.id}
        title={card.title[$locale]}
        onclick={() => choose(card.id)}>{trackName(card, $locale, cards)}</button
      >
    {/each}
    {#if showPicker}
      <label class="choose-other" class:chosen={!chosen}>
        <span
          >{chosen
            ? fr
              ? 'Autres'
              : 'More'
            : (trackName(other, $locale, cards) ?? other.title[$locale])}</span
        >
        <Icon name="down" size={14} />
        <select
          aria-label={fr ? 'Choisir la seconde piste' : 'Choose the second theory'}
          value={other.id}
          onchange={(e) => choose(e.currentTarget.value)}
        >
          {#each candidates as card (card.id)}
            <option value={card.id}>{card.title[$locale]}</option>
          {/each}
        </select>
      </label>
    {/if}
  </div>
  <div class="duo" aria-live="polite">
    {#each [active, other] as card (card.id)}
      {@const name = trackName(card, $locale, cards)}
      <section>
        <h4>
          <a
            href={$link(notebookPath(topic, [card.id], true))}
            title={fr ? 'Lire dans le carnet' : 'Read in notebook'}
            ><Portrait actor={card.actor} size={30} />{name ?? card.title[$locale]}</a
          >
        </h4>
        {#if name || card.claim[$locale] !== card.title[$locale]}
          <p>{name ? card.title[$locale] : card.claim[$locale]}</p>
        {/if}
        <strong>{card.review ? 'Objection' : fr ? 'À vérifier' : 'To check'}</strong>
        <p>{(card.review?.objection ?? card.test)[$locale]}</p>
      </section>
    {/each}
  </div>
</section>
