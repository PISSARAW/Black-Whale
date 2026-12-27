<script lang="ts">
  import type { Snippet } from 'svelte'
  let {
    fr,
    audio,
    pages,
    mentioned,
  }: { fr: boolean; audio: Snippet; pages: string; mentioned: boolean } = $props()
  let copied = $state('')
  const commands = $derived(
    fr
      ? [
          ['ZQSD · ↑ ↓ ← →', 'Marcher'],
          ['Maj', 'Courir'],
          ['Espace', 'Sauter ou maintenir pour escalader'],
          ['F', 'Parler à un enfant et l’inviter'],
          ['R', 'Répondre en marchant'],
          ['E · C', 'Monter ou descendre en vue libre'],
          ['M', 'Plan de la ville'],
          ['V', 'Plein écran'],
        ]
      : [
          ['WASD · ↑ ↓ ← →', 'Walk'],
          ['Shift', 'Run'],
          ['Space', 'Jump or hold to climb'],
          ['F', 'Talk to a child and invite them'],
          ['R', 'Reply while walking'],
          ['E · C', 'Rise or descend in free view'],
          ['M', 'City map'],
          ['V', 'Full screen'],
        ],
  )
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href)
      copied = fr ? 'Lien copié' : 'Link copied'
    } catch {
      copied = location.href
    }
  }
</script>

<h3>{fr ? 'Son' : 'Sound'}</h3>
<div class="audio">{@render audio()}</div>
<h3>{fr ? 'Commandes' : 'Controls'}</h3>
<p>
  {fr
    ? 'Glissez sur le décor pour regarder autour de vous. Choisissez un trajet sur le plan, puis maintenez ↑ pour le suivre.'
    : 'Drag the scene to look around. Choose a route on the map, then hold ↑ to follow it.'}
</p>
{#each commands as [keys, action] (keys)}<div class="row">
    <span>{action}</span><kbd>{keys}</kbd>
  </div>{/each}
<h3>{fr ? 'Repères dans le manga' : 'Manga references'}</h3>
<p>{fr ? 'Chap.' : 'Ch.'} {fr ? pages : pages.replaceAll(' et ', ' and ')}</p>
{#if mentioned}<p>
    {fr
      ? 'Reconstitution libre d’un lieu évoqué dans le manga.'
      : 'An interpretation of a location mentioned in the manga.'}
  </p>{/if}
<button onclick={share}>{fr ? 'Copier le lien du lieu' : 'Copy location link'}</button>
<p aria-live="polite">{copied}</p>

<style>
  h3 {
    margin: 1.75rem 0 0.75rem;
    color: #ffe08b;
    font-size: 0.81rem;
    letter-spacing: 0.09em;
    text-transform: uppercase;
  }
  h3:first-child {
    margin-top: 0;
  }
  p {
    margin: 0.75rem 0;
  }
  p,
  .row {
    color: var(--text-secondary);
    font-size: 0.87rem;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  .row,
  .audio {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }
  .audio {
    flex-wrap: wrap;
  }
  .row {
    justify-content: space-between;
    border-bottom: 1px solid var(--line-default);
    padding: 0.55rem 0;
  }
  kbd {
    font-size: 0.77rem;
    color: var(--text-primary);
    white-space: nowrap;
  }
  button {
    background: var(--surface-deep);
    color: var(--text-primary);
    border: 1px solid var(--line-default);
    border-radius: 4px;
    padding: 0.7rem;
    cursor: pointer;
  }
</style>
