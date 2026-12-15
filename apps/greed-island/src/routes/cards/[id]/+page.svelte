<script lang="ts">
  import Metadata from '$lib/discovery/Metadata.svelte'
  import { cardPath, origin } from '$lib/discovery/pages'
  import type { PageData } from './$types'
  import '$lib/discovery/book.css'
  let { data }: { data: PageData } = $props()
  const card = $derived(data.card)
  const kind = $derived(
    { specified: 'Carte imposée', free: 'Carte libre', spell: 'Sort', master: 'Maître du jeu' }[
      card.category
    ],
  )
  const source = 'https://github.com/PISSARAW/Black-Whale/blob/main/docs/greed-island-cartes/'
</script>

<Metadata
  path={cardPath(card.id)}
  title={`${card.name} · ${kind} nº ${card.id} | Greed Island`}
  description={`Greed Island · ${card.name} (${card.id}, rang ${card.rank}). ${card.effect}`}
  kind="WebPage"
  extra={{
    isPartOf: { '@type': 'CollectionPage', url: origin + '/cards' },
    mainEntity: {
      '@type': 'DefinedTerm',
      name: card.name,
      termCode: card.id,
      description: card.effect,
    },
  }}
/>
<main class="gi-book">
  <nav><a href="/cards">← Toutes les cartes</a><a href="/">Jouer à Greed Island →</a></nav>
  <p class="folio">Greed Island · {kind} nº {card.id}</p>
  <h1>{card.name}</h1>
  {#if card.aliases}<p>{card.aliases}</p>{/if}
  <p>
    Rang {card.rank} · Plafond dans le jeu : {Number.isFinite(card.limit)
      ? card.limit
      : 'non précisé'}
    {card.spellClass ? ' · ' + card.spellClass : ''}
  </p>
  <section>
    <h2>Effet</h2>
    <p>{card.effect}</p>
    {#if card.detail}<p>{card.detail}</p>{/if}
  </section>
  <section>
    <h2>Dans le jeu 3D</h2>
    {#if data.audit}
      <p>Obtention vérifiée · {data.audit.method}</p>
      {#if data.audit.method.includes('1032')}<p>
          Le tirage du <a href="/cards/1032">sort Loterie</a> est aléatoire. Cette carte peut apparaître
          sans être garantie.
        </p>{/if}
      <p>Après la commande Gain · {data.audit.result}</p>
    {:else if card.category === 'spell'}
      <p>
        À Masadora, les paquets de sorts ont un contenu aléatoire. Ouvre le classeur et vérifie la
        portée et la cible du sort avant de le lancer.
      </p>
    {/if}
    {#if data.clue}<details>
        <summary>Premier indice de quête</summary>
        <p>{data.clue}</p>
      </details>{/if}
  </section>
  <p>
    Les parcours du jeu sont des adaptations de fans. <a href={source + data.source + '.md'}
      >Consulter le relevé et ses sources</a
    >{#if data.audit}
      · <a href={source + 'audit-jouabilite.md'}>Parcours testés</a>{/if}
  </p>
  <nav>
    <a href={cardPath(data.previous.id)}>← {data.previous.id} · {data.previous.name}</a><a
      href={cardPath(data.next.id)}>{data.next.id} · {data.next.name} →</a
    >
  </nav>
</main>
