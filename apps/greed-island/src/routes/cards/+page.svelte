<script lang="ts">
  import Metadata from '$lib/discovery/Metadata.svelte'
  import { cardPath, origin } from '$lib/discovery/pages'
  import type { PageData } from './$types'
  import '$lib/discovery/book.css'
  let { data }: { data: PageData } = $props()
  let query = $state('')
  let category = $state('')
  const groups = { specified: 'Imposées', free: 'Libres', spell: 'Sorts', master: 'Maîtres du jeu' }
  const fold = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
  const term = $derived(fold(query))
  const matches = $derived(
    data.cards.filter(
      (c) =>
        (!category || category === c.category) &&
        fold([c.id, c.name, c.aliases].join(' ')).includes(term),
    ),
  )
  const list = $derived(
    data.cards.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      url: origin + cardPath(c.id),
    })),
  )
</script>

<Metadata
  path="/cards"
  title="Greed Island · Liste des cartes et sorts de Hunter × Hunter"
  description="Cherche une carte de Greed Island par nom ou numéro. Consulte son rang, son effet et les indices du jeu 3D parmi 100 cartes imposées, 44 libres et 40 sorts."
  kind="CollectionPage"
  extra={{ mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list } }}
/>
<main class="gi-book">
  <nav><a href="/">← Jouer à Greed Island</a><a href="/guide" lang="en">English guide</a></nav>
  <p class="folio">Hunter × Hunter · Greed Island</p>
  <h1>Le classeur des cartes</h1>
  <p>
    Retrouve les 100 cartes imposées, 44 cartes libres et 40 sorts du jeu de fans. Les fiches
    donnent des indices de quête et peuvent révéler la fin de l’arc.
  </p>
  <div class="filters">
    <label
      >Nom, alias ou numéro<input
        type="search"
        bind:value={query}
        placeholder="017, Archange, Magnetic Force…"
      /></label
    >
    <label
      >Catégorie<select bind:value={category}
        ><option value="">Tout le classeur</option><option value="specified">Imposées</option
        ><option value="free">Libres</option><option value="spell">Sorts</option></select
      ></label
    >
  </div>
  <p aria-live="polite">{matches.length} résultat{matches.length === 1 ? '' : 's'}</p>
  <ul class="collection">
    {#each matches as c (c.id)}
      <li>
        <a href={cardPath(c.id)}
          ><small>Nº {c.id} · {groups[c.category]} · {c.rank}</small><strong>{c.name}</strong
          >{#if c.aliases}<span>{c.aliases}</span>{/if}</a
        >
      </li>
    {:else}
      <li>
        Aucune carte trouvée. <button
          onclick={() => {
            query = ''
            category = ''
          }}>Tout afficher</button
        >
      </li>
    {/each}
  </ul>
</main>
