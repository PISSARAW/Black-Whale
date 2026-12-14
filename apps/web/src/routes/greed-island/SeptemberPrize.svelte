<script lang="ts">
  let {
    awaitingPrize,
    onCollect,
    onContinue,
    onNotice,
    onRestart,
  }: {
    awaitingPrize: boolean
    onCollect: () => void
    onContinue: () => void
    onNotice: () => void
    onRestart: () => void
  } = $props()
</script>

{#if awaitingPrize}
  <span class="island-marker">L’arbitre</span>
  <h2>Tu as remporté le tournoi</h2>
  <p>L’arbitre dépose l’Épée de Vérité devant toi.</p>
  <button class="island-primary" onclick={onCollect}>Toucher l’Épée de Vérité</button>
{:else}
  <span class="island-marker">Carte obtenue</span>
  <h2>Épée de Vérité</h2>
  <p>Carte nº 083 en poche. Tu peux maintenant prendre la route de Masadora.</p>
  <div class="island-actions">
    <button class="island-primary" onclick={onContinue}>Partir pour Masadora</button>
    <button class="island-quiet" onclick={onNotice}>Retour au panneau des concours</button>
    <button class="island-quiet" onclick={onRestart}>Rejouer depuis Eta</button>
  </div>
{/if}
