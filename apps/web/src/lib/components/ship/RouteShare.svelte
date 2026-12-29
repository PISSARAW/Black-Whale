<script lang="ts">
  import { page } from '$app/state'
  import { locale } from '$lib/i18n'
  import { routeLink } from './routeLink'
  import type { Journey } from './shipSession.svelte'
  import ShipIcon from './ShipIcon.svelte'
  let { journey, alternate, start }: { journey: Journey; alternate: boolean; start: string } =
    $props()
  let fr = $derived($locale === 'fr')
  let link = $derived(
    routeLink(page.url, journey, {
      alternate,
      start,
      eventId: page.data.selectedEventId,
      moment: page.data.selectedMoment,
    }),
  )
  let copied = $state('')
  let fallback = $state('')
  async function share() {
    const href = link
    try {
      await navigator.clipboard.writeText(href)
      copied = href
      setTimeout(() => (copied = ''), 2200)
    } catch {
      fallback = href
    }
  }
</script>

<button
  onclick={share}
  aria-label={fr ? 'Partager le trajet' : 'Share route'}
  title={fr ? 'Copier le lien du trajet' : 'Copy route link'}
>
  <ShipIcon name="share" />
</button>
{#if copied === link}<span role="status">{fr ? 'Lien copié' : 'Link copied'}</span>{/if}
{#if fallback === link}
  <input
    readonly
    value={link}
    aria-label={fr ? 'Lien du trajet' : 'Route link'}
    onfocus={(e) => e.currentTarget.select()}
  />
{/if}

<style>
  button {
    display: grid;
    place-items: center;
    min-height: 44px;
    width: 38px;
    border: 0;
    background: none;
    color: var(--accent-gold-bright);
    cursor: pointer;
  }
  input,
  span {
    width: 100%;
    color: var(--text-primary);
    padding: 0.5rem;
    border: 1px solid var(--line);
    border-radius: 0.4rem;
    background: var(--surface-panel);
  }
</style>
