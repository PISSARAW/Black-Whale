<script lang="ts">
  import { absoluteUrl } from '$lib/seo/config'
  import { theoryLanguages } from '$lib/seo/theoryLanguages'
  import { isLocale } from '$lib/i18n/config'
  import { locale, spanishTheory } from '$lib/i18n'
  let { path, suffix }: { path: string; suffix: string } = $props()
  const editions = $derived(theoryLanguages(path).filter(({ code }) => !isLocale(code)))
</script>

<svelte:head>
  {#each editions as edition (edition.code)}
    <link rel="alternate" hreflang={edition.tag} href={absoluteUrl(edition.path)} />
  {/each}
</svelte:head>

<details>
  <summary
    >{$spanishTheory
      ? 'Otros idiomas'
      : $locale === 'fr'
        ? 'Espagnol et 9 éditions abrégées'
        : 'Spanish and 9 short editions'}</summary
  >
  <nav data-sveltekit-reload>
    {#each editions as edition (edition.code)}
      {#if !$spanishTheory || edition.code !== 'es'}<a
          href={edition.path + suffix}
          hreflang={edition.tag}>{edition.tag}</a
        >{/if}
    {/each}
  </nav>
</details>

<style>
  details {
    margin-block: 1rem;
  }
  summary {
    cursor: pointer;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    padding-block: 0.75rem;
  }
  a {
    color: inherit;
    text-transform: uppercase;
  }
</style>
