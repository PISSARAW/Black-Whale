<script lang="ts">
  import SearchBox from '$lib/search/SearchBox.svelte'
  import BlackWhaleVoyage from '$lib/components/home/BlackWhaleVoyage.svelte'
  import VoyageDialog from '$lib/components/home/VoyageDialog.svelte'
  import { voyageCopy } from '$lib/components/home/voyageCopy'
  import Seo from '$lib/components/Seo.svelte'
  import { hunterWorkSchema, publisherSchema, websiteSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { LOCALE_TAGS } from '$lib/i18n/config'

  let viewer: ReturnType<typeof VoyageDialog> | undefined = $state()
  let dialogueOpen = $state(false)
  const voyage = $derived(voyageCopy[$locale])
</script>

<Seo
  description={$t.home.seoDescription}
  jsonLd={[
    websiteSchema({
      description: $t.seo.siteDescription,
      language: LOCALE_TAGS[$locale].html,
      path: $link('/'),
    }),
    publisherSchema(),
    { '@context': 'https://schema.org', ...hunterWorkSchema() },
  ]}
/>

<section class="hero" aria-labelledby="home-title">
  <BlackWhaleVoyage blocked={dialogueOpen} />
  <div class="hero-copy">
    <p class="archive-label">{$t.home.eyebrow}</p>
    <h1 id="home-title">{$t.home.titleBrand}</h1>
    <SearchBox />
    <div class="hero-actions">
      <a class="surprise" href={$link('/discover')} data-sveltekit-preload-data="off"
        >{$locale === 'fr' ? 'Surprenez-moi' : 'Surprise me'}</a
      >
      <button
        class="film-action"
        data-hatsu-pass
        type="button"
        disabled={!viewer}
        onclick={() => viewer?.show('film')}
      >
        {voyage.watch}<span class="duration">{voyage.duration}</span>
      </button>
      <button
        class="hatsu-action"
        data-hatsu-pass
        type="button"
        disabled={!viewer}
        onclick={() => viewer?.show('hatsu')}
      >
        {voyage.hatsu}
      </button>
    </div>
  </div>
</section>
<VoyageDialog bind:this={viewer} bind:open={dialogueOpen} />

<style>
  .hero {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: 26rem;
    height: 100%;
    align-items: center;
    text-align: center;
    background: #081015;
  }
  .hero-copy {
    width: 100%;
    max-width: 1440px;
    margin-inline: auto;
    padding: clamp(3rem, 8vh, 6rem) var(--page-gutter);
    background: linear-gradient(transparent, #030a11ab 30%, #030a1199 65%, transparent);
    color: #f7f3e8;
  }
  .archive-label {
    margin: 0 0 1rem;
    color: #e2c481;
    font-size: 0.74rem;
    font-weight: 650;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  h1 {
    margin: 0 0 1.65rem;
    font:
      400 clamp(2.1rem, 7.5vw, 6rem)/1.08 Georgia,
      var(--font-display),
      serif;
    letter-spacing: -0.06em;
  }
  .hero-actions {
    justify-content: center;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
    margin-top: 1.45rem;
  }
  .surprise {
    background: #081015db;
    color: #fff;
    text-decoration: none;
  }
  .surprise,
  .hero-actions button {
    display: inline-flex;
    min-height: 44px;
    align-items: center;
    gap: 0.65rem;
    padding: 0.55rem 0.85rem;
    border: 1px solid #e6e9e775;
    border-radius: 0.2rem;
    font: 550 0.88rem/1.35 var(--font-sans);
    text-decoration: none;
    cursor: pointer;
  }
  .film-action,
  .hatsu-action {
    background: #081015db;
    color: #f7f3e8;
  }
  .hero-actions :is(a, button):is(:hover, :focus-visible) {
    border-color: #f0dfb1;
    box-shadow: 0 0 0 1px #f0dfb1;
  }
  .duration {
    color: #d7d0bc;
    font-size: 0.74rem;
    white-space: nowrap;
  }
</style>
