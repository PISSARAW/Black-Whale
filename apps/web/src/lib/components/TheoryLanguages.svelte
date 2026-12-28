<script lang="ts">
  import { absoluteUrl } from '$lib/seo/config'
  import { theoryLanguages } from '$lib/seo/theoryLanguages'
  import { isLocale } from '$lib/i18n/config'
  import { locale, theoryEdition } from '$lib/i18n'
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
    >{$theoryEdition
      ? $theoryEdition === 'zh'
        ? '其他語言'
        : $theoryEdition === 'ko'
          ? '다른 언어'
          : $theoryEdition === 'de'
            ? 'Weitere Sprachen'
            : $theoryEdition === 'it'
              ? 'Altre lingue'
              : $theoryEdition === 'id'
                ? 'Bahasa lain'
                : $theoryEdition === 'ar'
                  ? 'لغات أخرى'
                  : $theoryEdition === 'ja'
                    ? 'ほかの言語'
                    : $theoryEdition === 'ru'
                      ? 'Другие языки'
                      : $theoryEdition === 'pt-br'
                        ? 'Outros idiomas'
                        : 'Otros idiomas'
      : $locale === 'fr'
        ? 'Espagnol, portugais, russe, japonais, arabe, indonésien, italien, allemand, coréen et chinois traditionnel'
        : 'Spanish, Portuguese, Russian, Japanese, Arabic, Indonesian, Italian, German, Korean and Traditional Chinese'}</summary
  >
  <nav data-sveltekit-reload>
    {#each editions as edition (edition.code)}
      {#if edition.code !== $theoryEdition}<a href={edition.path + suffix} hreflang={edition.tag}
          >{edition.tag}</a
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
