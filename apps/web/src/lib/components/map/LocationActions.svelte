<script lang="ts">
  import { page } from '$app/state'
  import { locale } from '$lib/i18n'
  import ShipIcon from '../ship/ShipIcon.svelte'
  let {
    saved,
    onsave,
    onroute,
  }: {
    saved: boolean
    onsave: () => void
    onroute?: (event: MouseEvent) => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let copied = $state(false)
  let fallback = $state('')
  let savedLabel = $derived(saved ? (fr ? 'Enregistré' : 'Saved') : fr ? 'Enregistrer' : 'Save')

  async function copyLink() {
    const url = new URL(window.location.href)
    if (page.data.selectedEventId) url.searchParams.set('eventId', page.data.selectedEventId)
    try {
      await navigator.clipboard.writeText(url.href)
      copied = true
      setTimeout(() => (copied = false), 2000)
    } catch {
      fallback = url.href
    }
  }
</script>

<div class="place-actions">
  {#if onroute}
    <button class="route" onclick={onroute}
      ><ShipIcon name="route" />{fr ? 'Itinéraire' : 'Directions'}</button
    >
  {/if}
  <button aria-pressed={saved} onclick={onsave}><ShipIcon name="save" />{savedLabel}</button>
  <button onclick={copyLink} aria-live="polite"
    ><ShipIcon name="share" />
    {copied ? (fr ? 'Lien copié' : 'Copied') : fr ? 'Partager' : 'Share'}
  </button>
</div>
{#if fallback}
  <input
    readonly
    value={fallback}
    aria-label={fr ? 'Lien vers le lieu' : 'Place link'}
    onfocus={(e) => e.currentTarget.select()}
  />
{/if}

<style>
  .place-actions {
    display: flex;
    gap: 0.45rem;
    margin-bottom: 1rem;
  }
  button {
    display: grid;
    justify-items: center;
    align-content: center;
    gap: 0.35rem;
    flex: 1;
    min-height: 60px;
    border-radius: 0.75rem;
    border: 1px solid var(--line);
    font-size: 0.72rem;
    background: var(--surface-raised);
    color: var(--text-secondary);
    cursor: pointer;
  }
  button:hover,
  button[aria-pressed='true'] {
    border-color: var(--accent-gold);
    color: var(--accent-gold-bright);
  }
  button.route {
    background: var(--accent-gold-bright);
    color: var(--surface-void);
  }
  input {
    padding: 0.6rem;
    margin-bottom: 1rem;
    width: 100%;
    background: var(--surface-deep);
    color: var(--text-primary);
  }
</style>
