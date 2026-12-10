<script lang="ts">
  import { onMount } from 'svelte'
  import DemoPlayerPicker from './DemoPlayerPicker.svelte'
  import { demoPlayers, type DemoPlayerId } from './demoPlayers'
  import type { TraceView } from './traceSpell'

  let {
    target,
    view,
    onCast,
    onBack,
  }: {
    target: DemoPlayerId | null
    view: TraceView
    onCast: (player: DemoPlayerId) => void
    onBack: () => void
  } = $props()

  let heading: HTMLHeadingElement
  onMount(() => heading.focus({ preventScroll: true }))
</script>

<h2 bind:this={heading} tabindex="-1">Trace</h2>
{#if target}
  <p role="status">{demoPlayers[target].name} · {view.place}</p>
  <p>Le suivi reste actif quand tu refermes le classeur.</p>
{:else if view.nearby.length}
  <p>Choisis un joueur à proximité. Trace sera consommée quand le suivi commencera.</p>
  <DemoPlayerPicker
    options={view.nearby}
    label="Joueur à suivre"
    action="Activer le suivi"
    onSelect={onCast}
  />
{:else}
  <p>Aucun joueur à proximité. Approche-toi d’un joueur avant de lancer Trace.</p>
{/if}
<button class="island-quiet" onclick={onBack}
  >{target ? 'Retour aux cartes' : 'Annuler le suivi'}</button
>
