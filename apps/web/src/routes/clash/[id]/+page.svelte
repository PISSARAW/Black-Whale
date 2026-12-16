<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import ClashExplore from '$lib/clash/ClashExplore.svelte'
  import ClashNav from '$lib/clash/ClashNav.svelte'
  import { absoluteUrl } from '$lib/seo/config'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const f = $derived(data.fighter)
  const fr = $derived($locale === 'fr')
  const title = $derived(
    f.name + ' · ' + (f.special ?? (fr ? 'Commandes' : 'Controls')) + ' | Black Whale Clash',
  )
  const description = $derived(
    f.name +
      ' · ' +
      (f.mechanic ||
        (fr
          ? 'Commandes et paramètres de combat dans Black Whale Clash.'
          : 'Controls and combat stats in Black Whale Clash.')),
  )
</script>

<Seo
  {title}
  {description}
  card={{ app: 'fighting' }}
  translateJsonLd={false}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    inLanguage: $locale,
    url: absoluteUrl($link('/clash/' + f.id)),
    isPartOf: {
      '@type': 'VideoGame',
      name: 'Black Whale Clash',
      url: absoluteUrl($link('/fighting')),
    },
  }}
/>
<section class="clash-guide">
  <ClashNav />
  <p class="clash-tag">Black Whale Clash · Hunter × Hunter</p>
  <h1>{f.name}</h1>
  {#if f.special}<h2>{f.special}</h2>
    <p>{f.mechanic}</p>
  {:else}<p>
      {fr
        ? 'Seules les commandes de base sont visibles avec ta limite de lecture.'
        : 'Your chapter limit shows only basic inputs.'}
    </p>{/if}
  {#if f.finisher}<p>
      <strong>{fr ? 'Condition du coup final' : 'Finisher requirement'} · </strong>{f.finisher}
    </p>{/if}
  <div class="clash-actions">
    <a href={$link('/nen-simulator?fighter=' + f.id)}
      >{fr ? 'Simuler un échange' : 'Simulate an exchange'} →</a
    ><a href={$link('/abilities#compare')}
      >{fr ? 'Comparer les pouvoirs du manga' : 'Compare manga abilities'}</a
    >
  </div>
  <h2>{fr ? 'Commandes et temps de combat' : 'Inputs and frame data'}</h2>
  <p>
    {fr
      ? 'Démarrage et récupération en images, dégâts de base avant les effets de situation. Ces valeurs sont propres au jeu.'
      : 'Startup and recovery are measured in frames. Damage is the base value before situational effects. All values are game-specific.'}
  </p>
  <div class="clash-table" role="region" aria-label={f.name}>
    <table>
      <thead
        ><tr
          >{#if f.special}<th>{fr ? 'Technique' : 'Move'}</th>{/if}<th
            >{fr ? 'Commande' : 'Input'}</th
          ><th>Aura</th><th>{fr ? 'Démarrage' : 'Startup'}</th><th
            >{fr ? 'Récupération' : 'Recovery'}</th
          ><th>{fr ? 'Dégâts' : 'Damage'}</th></tr
        ></thead
      >
      <tbody
        >{#each f.moves as move (move.slot)}
          <tr
            >{#if f.special}<td>{move.name}</td>{/if}<td>{move.input}</td><td>{move.aura}</td><td
              >{move.startup}</td
            ><td>{move.recovery}</td><td>{move.damage}</td></tr
          >
        {/each}</tbody
      >
    </table>
  </div>
  <ClashExplore
    name={f.name}
    connections={data.connections}
    capped={data.spoilerFilter.limit !== null}
  />
</section>
