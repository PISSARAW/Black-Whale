<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link as localizedLink, locale } from '$lib/i18n'
  import Cite from '$lib/reading/Cite.svelte'
  import { communityResources } from './resources'
  import '../../chapters/guide.css'

  const fr = $derived($locale === 'fr')
  const title = $derived(
    fr ? 'Partager une ressource du Black Whale' : 'Share a Black Whale resource',
  )
  const description = $derived(
    fr
      ? 'Choisissez la page utilisée dans votre vidéo, votre article ou votre wiki. Copiez son lien en texte simple, Markdown, HTML ou MediaWiki.'
      : 'Choose the page you used for your video, article or wiki. Copy its link as plain text, Markdown, HTML or MediaWiki.',
  )
</script>

<Seo {title} {description} />
<main class="voyage" data-hatsu-pass>
  <nav>
    <a href={$localizedLink('/cite')}>← {fr ? 'Citer une scène' : 'Cite a scene'}</a>
    <a href={$localizedLink('/about')}>{fr ? 'Méthode et sources' : 'Method and sources'}</a>
  </nav>
  <header>
    <small>Explore Black Whale · Hunter × Hunter</small>
    <h1>{title}</h1>
    <p>{description}</p>
    <p>
      {fr
        ? 'Ces liens ouvrent un projet de fans indépendant. Chaque lecteur conserve sa limite de chapitre. Pour un fait du récit, citez aussi le chapitre du manga de Yoshihiro Togashi publié par Shueisha.'
        : 'These links open an independent fan project. Each reader keeps their own chapter limit. For story facts, also cite the chapter of Yoshihiro Togashi’s manga published by Shueisha.'}
    </p>
  </header>
  {#each communityResources($locale) as reference (reference.path)}
    <section>
      <h2><a href={reference.path}>{reference.title}</a></h2>
      <Cite {reference} />
    </section>
  {/each}
</main>
