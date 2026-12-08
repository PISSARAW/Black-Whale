<script lang="ts">
  import { locale } from '$lib/i18n'
  let { title }: { title: string } = $props()
</script>

<section>
  <h1>{title}</h1>
  <p>
    {$locale === 'fr'
      ? 'Aucun combattant disponible avec votre limite de lecture actuelle.'
      : 'No fighters are available at your current reading limit.'}
  </p>
</section>

<style>
  section {
    max-width: 76rem;
    margin-inline: auto;
    padding: 3rem var(--page-gutter);
  }
</style>
