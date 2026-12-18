<script lang="ts">
  import { arabicWalk, portugueseWalk, spanishWalk } from '$lib/i18n'
  import type { Passage } from '$lib/tour/passage.svelte'
  let { control, french, calm }: { control: Passage; french: boolean; calm: boolean } = $props()
  const labels = $derived(
    $portugueseWalk
      ? [
          'Elevador virtual',
          'Manter a porta aberta',
          'Soltar a porta',
          'Cancelar',
          'Chegada',
          'Nível',
        ]
      : $spanishWalk
        ? [
            'Ascensor virtual',
            'Mantener la puerta abierta',
            'Soltar la puerta',
            'Cancelar',
            'Llegada',
            'Nivel',
          ]
        : $arabicWalk
          ? ['مصعد افتراضي', 'ثبّت الباب مفتوحًا', 'حرّر الباب', 'إلغاء', 'الوصول', 'الطابق']
          : french
            ? [
                'Ascenseur virtuel',
                'Maintenir ouvert',
                'Relâcher la porte',
                'Annuler',
                'Arrivée',
                'Pont',
              ]
            : ['Virtual lift', 'Hold door open', 'Release door', 'Cancel', 'Arriving', 'Deck'],
  )
  const destination = $derived(labels[5] + ' ' + control.deck)
</script>

{#if control.busy}
  <div class="ride" class:open={control.phase === 'opening'} class:calm aria-hidden="true">
    <i></i><i></i>
  </div>
  <div class="indicator" role="status">
    <span>{control.phase === 'opening' ? labels[4] : labels[0]}</span>
    <strong>{control.deck === 5 ? '↓' : '↑'} {destination}</strong>
  </div>
{/if}
{#if (control.deck || control.door) && control.phase !== 'opening'}
  <button type="button" class:cancel={control.busy} onclick={() => control.activate()}>
    {#if control.door && !control.busy}
      <span class="threshold">
        {french ? (control.destination?.nameFr ?? 'Porte') : (control.destination?.name ?? 'Door')} ·
        {control.opening} %
      </span>
    {/if}
    <kbd>J</kbd>
    {control.busy
      ? labels[3]
      : control.deck
        ? labels[0] + ' · ' + destination
        : control.held
          ? labels[2]
          : labels[1]}
  </button>
{/if}

<style>
  button,
  .indicator {
    position: absolute;
    z-index: 32;
    left: 50%;
    transform: translateX(-50%);
    border: 1px solid #bea36c;
    border-radius: 5px;
    background: #0b1016f5;
    color: #f6dfa9;
    padding: 0.6rem 0.9rem;
    font-size: 0.8rem;
    max-width: min(90%, 28rem);
    pointer-events: auto;
  }
  button {
    top: 3.6rem;
    min-height: 44px;
  }
  .threshold {
    display: block;
    font-weight: 700;
    margin-bottom: 0.35rem;
  }
  button:hover,
  button:focus-visible {
    background: #43351f;
  }
  kbd {
    border: 1px solid #b89a5c;
    padding: 2px 5px;
    margin-inline-end: 5px;
  }
  .ride {
    position: absolute;
    inset: 0;
    z-index: 30;
    display: flex;
    overflow: hidden;
    pointer-events: auto;
  }
  i {
    width: 50%;
    background: linear-gradient(
      90deg,
      #181c21,
      #393f45 62%,
      #252a30 94%,
      #101317 95%,
      #a38b5e 96%,
      #272a2e 97%,
      #121417
    );
    animation: shut 0.48s ease-in-out both;
  }
  i + i {
    scale: -1 1;
  }
  .open i {
    animation: depart 0.48s ease-in-out both;
  }
  .calm i {
    animation: none;
  }
  .indicator {
    top: 42%;
    transform: translate(-50%, -50%);
    text-align: center;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  strong {
    display: block;
    font-size: 1.35rem;
  }
  .cancel {
    top: 65%;
  }
  @keyframes shut {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(0);
    }
  }
  @keyframes depart {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(-100%);
    }
  }
</style>
