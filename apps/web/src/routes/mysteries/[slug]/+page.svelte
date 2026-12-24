<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { mysteryMetadata } from '$lib/seo/mystery'
  import type { PageData } from './$types'
  import '../../theories/community.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const meta = $derived(
    mysteryMetadata(
      {
        path: data.path,
        title: data.question[$locale],
        description: data.intro[$locale],
        items: data.cards.map((c) => ({ name: c.title[$locale], path: c.path })),
      },
      $locale,
    ),
  )
  const verdicts = {
    unknown: { fr: 'Indices insuffisants', en: 'Insufficient evidence' },
    open: { fr: 'En débat', en: 'Open' },
    confirmed: { fr: 'Confirmée', en: 'Confirmed' },
    refuted: { fr: 'Réfutée', en: 'Refuted' },
    conflict: { fr: 'Preuves contradictoires', en: 'Conflicting evidence' },
  }
  let first = $derived(data.cards[0].id)
  let second = $derived(data.cards[1]?.id)
</script>

<Seo {...meta} translateJsonLd={false} />
<section class="community">
  <a href={$link('/mysteries' + data.suffix)}>← {fr ? 'Les grands mystères' : 'All mysteries'}</a>
  <h1>{data.question[$locale]}</h1>
  <small>Hunter × Hunter · Black Whale 01 · Ch. {data.chapter}</small>
  <p>{data.intro[$locale]}</p>
  {#if data.characters.length}
    <nav aria-label={fr ? 'Personnages' : 'Characters'}>
      {#each data.characters as person (person.path)}
        <a href={$link(person.path + data.suffix)}>{person.name}</a>
      {/each}
    </nav>
  {/if}
  {#if data.cards.length > 1}
    <form
      method="GET"
      action={$link(
        data.path === '/mysteries/zhang-lei-coins'
          ? '/theories/arena/zhang-lei-coins'
          : '/theories/arena',
      )}
    >
      <input type="hidden" name="chapter" value={data.chapter} />
      <label
        >{fr ? 'Première piste' : 'First theory'}
        <select name="a" bind:value={first}>
          {#each data.cards as card (card.id)}
            <option value={card.id}>{card.title[$locale]} · {card.author}</option>
          {/each}
        </select>
      </label>
      <label
        >{fr ? 'Seconde piste' : 'Second theory'}
        <select name="b" bind:value={second}>
          {#each data.cards as card (card.id)}
            <option value={card.id}>{card.title[$locale]} · {card.author}</option>
          {/each}
        </select>
      </label>
      <button disabled={first === second}
        >{fr ? 'Comparer dans l’arène' : 'Compare in the arena'} →</button
      >
      {#if first === second}<small role="status"
          >{fr ? 'Choisissez deux pistes différentes.' : 'Choose two different theories.'}</small
        >{/if}
    </form>
  {/if}
  <p>
    {fr
      ? 'Ces hypothèses de fans peuvent se compléter ou se contredire. Le score éditorial mesure les indices disponibles à ce chapitre. Il ne donne pas une probabilité.'
      : 'Fan theories can overlap or contradict each other. The editorial score reflects the evidence available at this chapter. It is not a probability.'}
  </p>
  {#each data.cards as card (card.id)}
    <article>
      <small
        >{verdicts[card.verdict][$locale]}{#if card.score !== null}
          · {card.score}/100{/if}</small
      >
      <h2><a href={$link(card.path + data.suffix)}>{card.title[$locale]}</a></h2>
      <a href={$link(card.profile + data.suffix)}><bdi>{card.author}</bdi></a>
      {#if card.credit}<small>{card.credit[$locale]}</small>{/if}
      <p>{card.summary[$locale]}</p>
      {#if card.references.length}
        <nav aria-label={fr ? 'Chapitres cités' : 'Referenced chapters'}>
          {#each card.references as ref (ref.href)}
            <a href={$link(ref.href)}>Ch. {ref.number}</a>
          {/each}
        </nav>
      {/if}
    </article>
  {/each}
  <a href={$link('/theories' + data.suffix)}>{fr ? 'Toutes les théories' : 'All theories'} →</a>
</section>

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
  }
  form {
    padding: 1rem;
    border: 1px solid var(--line-subtle);
    border-radius: 0.75rem;
  }
  label {
    display: block;
    margin-bottom: 0.6rem;
  }
  select {
    display: block;
    width: 100%;
    margin-top: 0.3rem;
    padding: 0.6rem;
    background: var(--surface-void);
    color: inherit;
    font: inherit;
    border: 1px solid var(--text-muted);
    border-radius: 0.4rem;
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
</style>
