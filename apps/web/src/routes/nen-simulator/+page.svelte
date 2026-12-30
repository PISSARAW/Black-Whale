<script lang="ts">
  import '$lib/clash/simulator.css'
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import ClashNav from '$lib/clash/ClashNav.svelte'
  import { absoluteUrl } from '$lib/seo/config'
  import Exchange from './Exchange.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(
    fr
      ? 'Simulateur de Nen Hunter × Hunter · Black Whale Clash'
      : 'Hunter × Hunter Nen simulator · Black Whale Clash',
  )
  const description = $derived(
    fr
      ? 'Compare le démarrage et le coût en aura de deux attaques de Clash. Décale leur départ, puis joue le duel dans l’arène 3D.'
      : 'Compare startup frames and aura costs for two Clash moves. Adjust the timing, then play the matchup in the 3D arena.',
  )
</script>

<Seo
  {title}
  {description}
  card={{ app: 'fighting' }}
  translateJsonLd={false}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Web',
    name: title,
    description,
    inLanguage: $locale,
    url: absoluteUrl($link('/nen-simulator')),
    isAccessibleForFree: true,
  }}
/>
<section class="nen-exchange">
  <ClashNav />
  <p class="clash-tag">Hunter × Hunter · Black Whale Clash</p>
  <h1>{fr ? 'Simulateur de Nen' : 'Nen simulator'}</h1>
  <p>{description}</p>
  {#if data.playable.fighters !== null}<p>
      {fr
        ? 'Ta limite de lecture restreint cette comparaison aux commandes de base.'
        : 'Your chapter limit restricts the comparison to basic inputs.'}
    </p>{/if}
  {#if data.pair}
    <form method="GET" action={$link('/nen-simulator')} class="clash-pair">
      {#each ['fighter', 'enemy'] as field, i (field)}
        <label
          >{fr ? 'Combattant' : 'Fighter'}
          {i + 1}
          <select name={field}>
            {#each data.roster as f (f.id)}
              <option
                value={f.id}
                selected={f.id === (i === 0 ? data.pair.left.id : data.pair.right.id)}
                >{f.name}</option
              >
            {/each}
          </select>
        </label>
      {/each}
      <button>{fr ? 'Comparer' : 'Compare'}</button>
    </form>
    {#key data.pair}
      <Exchange pair={data.pair} {fr} />
    {/key}
  {:else}<p>
      {fr
        ? 'Il faut deux combattants disponibles pour comparer leurs coups.'
        : 'Two available fighters are required to compare moves.'}
    </p>{/if}
</section>
