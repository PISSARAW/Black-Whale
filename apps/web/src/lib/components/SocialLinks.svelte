<script lang="ts">
  import type { Locale } from '$lib/i18n/config'
  import { SOCIAL_PROFILES } from '$lib/seo/social'

  let { locale, compact = false }: { locale: Locale; compact?: boolean } = $props()
</script>

<nav class:compact aria-label={locale === 'fr' ? 'Réseaux sociaux' : 'Social media'}>
  {#each SOCIAL_PROFILES as profile (profile.network)}
    <a href={profile.url} rel="me external">
      {profile.network}
      {#if !compact}<span>{profile.handle}</span>{/if}
      <span aria-hidden="true">↗</span>
    </a>
  {/each}
</nav>

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1.25rem;
  }
  .compact {
    margin-top: 0.6rem;
    gap: 0.25rem 0.85rem;
    font-size: 0.8rem;
  }
  a {
    display: inline-flex;
    align-items: center;
    gap: 0.3em;
    min-height: 2rem;
    color: var(--text-secondary);
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    color: var(--text-primary);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
</style>
