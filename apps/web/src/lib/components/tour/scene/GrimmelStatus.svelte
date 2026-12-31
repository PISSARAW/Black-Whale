<script lang="ts">
  import type { createSceneHud } from './host'
  let {
    status: grimmelStatus,
    active: grimmelActive,
    canCast: grimmelCanCast,
    name: grimmelBodyName,
    french,
    calm,
  }: {
    status: ReturnType<typeof createSceneHud>['grimmelStatus']
    active: boolean
    canCast: boolean
    name?: string
    french: boolean
    calm: boolean
  } = $props()
</script>

{#if grimmelStatus === 'impact'}
  {#if !calm}
    <div class="grimmel-impact" aria-hidden="true"></div>
  {/if}
  <p class="grimmel-status" role="status">
    {grimmelBodyName
      ? french
        ? `Dans le corps de ${grimmelBodyName}`
        : `In ${grimmelBodyName}’s body`
      : french
        ? 'Dans le corps de la cible'
        : 'Inside the target’s body'}
  </p>
{:else if grimmelActive && grimmelCanCast && grimmelStatus !== 'flight'}
  <p class="grimmel-status" role="status">
    {grimmelStatus === 'draw'
      ? french
        ? 'Armement de l’arc'
        : 'Drawing the bow'
      : french
        ? 'Vise un personnage et lance le Hatsu'
        : 'Aim at a character and use your Hatsu'}
  </p>
{/if}

<style>
  .grimmel-impact {
    position: absolute;
    z-index: 3;
    inset: 0;
    pointer-events: none;
    background: #e7f2ff;
    animation: grimmel-impact 180ms ease-out both;
  }
  .grimmel-status {
    position: absolute;
    z-index: 3;
    left: 50%;
    bottom: 3.75rem;
    transform: translateX(-50%);
    max-width: 90%;
    width: max-content;
    padding: 0.35rem 0.6rem;
    background: rgb(8 11 17 / 87%);
    border: 1px solid rgb(247 226 125 / 42%);
    border-radius: 0.25rem;
    color: #fff1bd;
    font-size: 0.8rem;
    pointer-events: none;
  }
  @keyframes grimmel-impact {
    from {
      opacity: 0.38;
    }
    to {
      opacity: 0;
    }
  }
</style>
