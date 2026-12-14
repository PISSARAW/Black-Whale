<script lang="ts">
  import { locale } from '$lib/i18n'
  import { youtube, tiktok, xProfile } from '$lib/seo/social'

  const placements = {
    film: {
      profile: youtube,
      en: ['New films and trailers', 'Subscribe on YouTube'],
      fr: ['Nouveaux films et bandes-annonces', 'S’abonner sur YouTube'],
    },
    catalogue: {
      profile: tiktok,
      en: ['Short clips from Explore Black Whale', 'Follow on TikTok'],
      fr: ['Les extraits d’Explore Black Whale', 'Suivre sur TikTok'],
    },
    theories: {
      profile: xProfile,
      en: ['Discuss theories with Explore Black Whale', 'Follow on X'],
      fr: ['Discuter des théories avec Explore Black Whale', 'Suivre sur X'],
    },
  } as const

  let { placement }: { placement: keyof typeof placements } = $props()
  const profile = $derived(placements[placement].profile)
  const [topic, action] = $derived(placements[placement][$locale])
  const href = $derived(placement === 'film' ? profile.url + '?sub_confirmation=1' : profile.url)
</script>

<div class="follow-project">
  <div>
    <strong>{topic}</strong>
    <span>{profile.handle}</span>
  </div>
  <a {href} rel="external">{action} <span aria-hidden="true">↗</span></a>
</div>

<style>
  .follow-project {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.8rem 1.5rem;
    margin-block: 1.5rem;
    padding-block: 1rem;
    border-block: 1px solid var(--cinema-edge, var(--line-default));
    font-size: 0.9rem;
    line-height: 1.5;
  }
  strong {
    display: block;
    font-weight: 600;
  }
  div > span {
    color: var(--cinema-muted, var(--text-secondary));
    font-size: 0.8rem;
  }
  a {
    display: inline-flex;
    align-items: center;
    gap: 0.6em;
    min-height: 44px;
    padding-inline: 1rem;
    color: var(--cinema-gold, var(--text-primary));
    border: 1px solid currentColor;
    border-radius: 2rem;
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  a:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
  }
</style>
