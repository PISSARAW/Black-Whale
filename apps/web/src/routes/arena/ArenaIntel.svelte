<script lang="ts">
  import type { Finding } from '$lib/arena/intel'
  let { notes, french, close }: { notes: Finding[]; french: boolean; close: () => void } = $props()
  const conditions = {
    free: ['Cible libre à chaque activation', 'Target free on each cast'],
    expired: ['Aucun renforcement déjà actif', 'No active boost before each cast'],
    outside: ['Toujours hors de portée de mêlée', 'Always outside melee range'],
  }
  const labels = {
    bind: ['Entrave', 'Restraint'],
    enhance: ['Renforcement', 'Enhancement'],
    barrage: ['Tir à distance', 'Ranged attack'],
    impact: ['Impact', 'Impact'],
    link: ['Lien élastique', 'Elastic link'],
    unknown: ['Effet indéterminé', 'Unidentified effect'],
  }
  const counters = {
    bind: [
      'Garde tes distances avant la prochaine entrave.',
      'Keep your distance before the next restraint.',
    ],
    enhance: [
      'Temporise pendant le renforcement, puis reviens au contact.',
      'Wait out the boost, then close in.',
    ],
    barrage: ['Passe à couvert ou réduis la distance.', 'Take cover or close the gap.'],
    impact: ['Décale-toi avant le contact.', 'Sidestep before contact.'],
    link: [
      'Surveille le point d’ancrage avant de reculer.',
      'Check the anchor before backing away.',
    ],
    unknown: ['Observe à nouveau avec Gyo.', 'Observe again with Gyo.'],
  }
  const language = $derived(french ? 0 : 1)
  const title = $derived(french ? 'Hatsu adverse' : 'Opponent Hatsu')
  function value(n: number) {
    return n.toFixed(1).replace('.', french ? ',' : '.')
  }
</script>

<aside aria-label={title} data-arena-intel>
  <header>
    <strong>{title}</strong><button type="button" onclick={close}
      >{french ? 'Reprendre' : 'Resume'}</button
    >
  </header>
  {#each notes as note (note.nature)}
    <article>
      <b>{labels[note.nature][language]} × {note.count}</b>
      <div>{french ? 'Dernière activation à' : 'Last activation at'} {value(note.gap)} m</div>
      {#if note.reach !== null}<div>
          {french ? 'Contact observé jusqu’à' : 'Contact seen up to'}
          {value(note.reach)} m
        </div>{/if}
      {#if note.interval !== null}<div>
          {french ? 'Intervalle observé' : 'Observed interval'} · {value(note.interval)} s
        </div>{/if}
      {#if note.cost !== null && note.recovery !== null}
        <div>
          Gyo · −{value(note.cost)} aura · {french ? 'récupération' : 'recovery'}
          {value(note.recovery)} s
        </div>
        {#if note.duration !== null}<div>
            {french ? 'Durée de l’effet' : 'Effect duration'} · {value(note.duration)} s
          </div>{/if}
      {/if}
      {#if note.count > 1 && note.condition}
        <div>{french ? 'Tendance' : 'Pattern'} · {conditions[note.condition][language]}</div>
      {/if}
      {#if note.count > 1 || note.cost !== null}
        <div class="tip">{french ? 'À essayer' : 'Try'} · {counters[note.nature][language]}</div>
      {:else}
        <div class="tip">
          {french
            ? 'Observe encore ou active Gyo pour trouver une parade.'
            : 'Watch again or use Gyo to find a counter.'}
        </div>
      {/if}
    </article>
  {:else}
    <div>
      {french
        ? 'Aucune activation observée. Garde ton adversaire en vue. Gyo permet de voir à travers In et de mesurer la dépense d’aura.'
        : 'No activation observed. Keep your opponent in sight. Gyo reveals In and measures aura use.'}
    </div>
  {/each}
</aside>

<style>
  aside {
    position: absolute;
    z-index: 45;
    top: 51%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(22rem, 84vw);
    max-height: 48dvh;
    overflow: auto;
    pointer-events: auto;
    background: #081318f7;
    border: 1px solid #426064;
    border-radius: 12px;
    padding: 1rem;
    color: #e5efee;
    font: 0.9rem/1.5 system-ui;
    box-sizing: border-box;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.6rem;
  }
  button {
    background: #b3f5de;
    color: #082321;
    padding: 0.55rem 0.75rem;
    border-radius: 6px;
    cursor: pointer;
    border: none;
  }
  article {
    padding: 0.5rem 0;
    border-top: 1px solid #34474a;
  }
  b {
    color: #f7ce8c;
  }
  .tip {
    color: #a6e8d2;
    margin-top: 0.4rem;
  }
</style>
