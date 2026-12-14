<script lang="ts">
  import { TUBEPPA_DINING, TUBEPPA_EXIT, TUBEPPA_VESTIBULE } from '$lib/hunt/hunter/royalTactics'
  import { canPrepareDiversion, diversionConfirmed, DIVERSION_DELAY } from '$lib/hunt/royalCrossing'
  import { entraveCost, type HuntState } from '$lib/hunt/state'

  let { game, fr, onDiversion }: { game: HuntState; fr: boolean; onDiversion: () => void } =
    $props()
  const pending = $derived(game.diversionAt !== undefined && game.clock < game.diversionAt)
  const confirmed = $derived(diversionConfirmed(game))
  const trapCost = $derived(Math.ceil(entraveCost(game)))
  const nearExit = $derived(
    game.player.spaceId === TUBEPPA_DINING || game.player.spaceId === TUBEPPA_EXIT,
  )
</script>

<section
  class="mode-hud mode-hud-surface px-2 py-1 text-xs"
  aria-label={fr ? 'Traversée de Tubeppa' : 'Tubeppa crossing'}
>
  {#if nearExit}
    <p>
      {fr
        ? 'Gagnez le fond de la cuisine quand le passage se libère.'
        : 'Reach the back of the kitchen when the way clears.'}
    </p>
    {#if game.hatsu.id === 'bungee-gum'}
      <p class="mt-1 text-sky-200">
        {fr
          ? 'Entravez le chasseur au seuil pour passer.'
          : 'Trap the hunter at the doorway to slip past.'} · {trapCost} aura
      </p>
    {/if}
  {:else}
    <p>
      {fr
        ? 'Depuis le salon, écoutez la ronde s’éloigner. Vous pouvez aussi préparer un bruit dans le vestibule.'
        : 'Listen from the living room for the patrol to move away, or set a distraction in the entrance.'}
    </p>
  {/if}
  {#if pending}
    <p class="mt-1 text-amber-200" role="status">
      {fr
        ? 'Bruit imminent. Gagnez le salon à couvert.'
        : 'The noise is about to go off. Head for cover in the living room.'}
    </p>
  {:else if confirmed}
    <p class="mt-1 text-emerald-200" role="status">
      {fr ? 'Diversion confirmée.' : 'Distraction confirmed.'}
    </p>
  {:else if game.diversionAt !== undefined && game.clock - game.diversionAt < 1.5}
    <p class="mt-1 text-amber-200" role="status">
      {fr ? 'Le bruit a retenti dans le vestibule.' : 'The noise went off in the entrance.'}
    </p>
  {:else if game.feedback.footsteps?.receding}
    <p class="mt-1 text-sky-200">{fr ? 'Les pas s’éloignent.' : 'The footsteps are receding.'}</p>
  {/if}
  {#if game.player.spaceId === TUBEPPA_VESTIBULE && game.diversionAt === undefined}
    <button
      type="button"
      class="mode-hud-button pointer-events-auto mt-1"
      aria-keyshortcuts="M"
      disabled={!canPrepareDiversion(game)}
      onclick={onDiversion}
    >
      <kbd>M</kbd>
      {fr ? 'Faire tomber un objet dans ' : 'Drop an object in '}{DIVERSION_DELAY} s
    </button>
  {/if}
</section>
