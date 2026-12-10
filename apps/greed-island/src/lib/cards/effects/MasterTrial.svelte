<script lang="ts">
  import type { CardStage } from './stage'
  let { id, report, stage }: { id: string; report: (message: string) => void; stage?: CardStage } =
    $props()
  let npc = $state('actif')
  let intruder = $state(false)
  let deck = $state(3)
  let event = $state('en veille')
  let exile = $state('')
  const names: Record<string, string> = {
    '-003': 'Utiliser Élimination',
    '-002': 'Réinitialiser le classeur du joueur fictif',
    '-001': 'Suspendre l’action du PNJ',
    '-000': 'Déclencher l’événement',
  }
  function apply() {
    if (id === '-003') {
      if (!intruder) return report('Élimination exige une intrusion par la mer.')
      exile = ['côte', 'plaine intérieure', 'lisière boisée'][Math.floor(Math.random() * 3)]
      intruder = false
      stage?.emit('flight', id, { variant: 'intruder' })
    } else if (id === '-002') {
      deck = 0
      stage?.emit('book', id)
    } else if (id === '-001') {
      npc = 'suspendu'
      stage?.emit('encounter', id, { variant: 'visitor' })
    } else if (id === '-000') {
      event = 'déclenché'
      stage?.emit('spell', id)
    }
  }
</script>

<section class="book-actions" aria-label="Mise en situation du maître du jeu">
  <p>Scène du maître du jeu. Les participants de cette scène ont leur propre état.</p>
  {#if id === '-003'}
    <button
      onclick={() => {
        intruder = true
        stage?.emit('encounter', id, { variant: 'visitor' })
        exile = ''
      }}>Faire arriver un intrus par la mer</button
    >
    <p>
      {intruder
        ? 'Intrus dans l’île'
        : exile
          ? `Intrus expulsé · ${exile} du continent azian`
          : 'Aucune intrusion'}
    </p>
  {:else if id === '-002'}
    <p>Classeur du joueur fictif · {deck} cartes</p>
  {:else if id === '-001'}
    <p>Action du PNJ · {npc}</p>
  {:else}
    <p>Événement spécial · {event}. Débogage suit ici la description du catalogue secondaire.</p>
  {/if}
  <button class="primary" onclick={apply}>{names[id]}</button>
</section>
