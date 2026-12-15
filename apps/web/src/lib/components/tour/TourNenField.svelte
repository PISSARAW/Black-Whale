<script lang="ts">
  import { playNenObjectSound } from '$lib/audio/nenSounds'
  import { arabicWalk, portugueseWalk, spanishWalk, locale } from '$lib/i18n'
  import { reducedMotion } from '$lib/tour/comfort'
  import { bearing } from '$lib/tour/nenEchoes'
  import type { TourCastView } from '$lib/tour/pageCastView.svelte'
  let {
    field,
    heading,
    radius,
    gyo,
  }: { field: TourCastView; heading: number; radius: number; gyo: boolean } = $props()
  const labels = {
    fr: ['Pression', 'Recherche', 'Traces', 'Présences'],
    en: ['Pressure', 'Searching', 'Traces', 'Contacts'],
    ar: ['ضغط', 'بحث', 'آثار', 'حضور'],
    es: ['Presión', 'Búsqueda', 'Rastros', 'Presencias'],
    pt: ['Pressão', 'Busca', 'Vestígios', 'Presenças'],
  }
  const words = $derived(
    labels[$arabicWalk ? 'ar' : $portugueseWalk ? 'pt' : $spanishWalk ? 'es' : $locale],
  )
  const pressure = $derived(field.pressureAtVisitor === 'ren')
  const alert = $derived(
    field.here.reduce(
      (max, p) => Math.max(max, field.watches[p.member.characterId]?.strength ?? 0),
      0,
    ),
  )
  const visible = $derived(pressure || alert || radius > 0 || gyo)
  $effect(() => {
    if (pressure && document.visibilityState === 'visible') playNenObjectSound('pressure')
  })
  $effect(() => {
    if (
      pressure &&
      !$reducedMotion &&
      document.visibilityState === 'visible' &&
      navigator.userActivation?.isActive
    )
      navigator.vibrate?.([18, 60, 12])
  })
</script>

{#if pressure}<div class="pressure" class:calm={$reducedMotion} aria-hidden="true"></div>{/if}
{#if visible}
  <aside class="field" aria-label="Nen">
    {#if radius > 0}
      <div class="dial" aria-hidden="true">
        {#each field.contacts.slice(0, 32) as echo (echo.id)}
          {@const point = bearing(echo, heading, radius)}
          <i style:left={point.x + '%'} style:top={point.y + '%'}
            >{echo.dy > 0.65 ? '↑' : echo.dy < -0.65 ? '↓' : '•'}</i
          >
        {/each}
      </div>
      <strong>En · {radius} m</strong>
      <span>{words[3]} · {field.contacts.length}</span>
    {/if}
    {#if gyo}<span>{words[2]} · {field.traces}</span>{/if}
    {#if pressure}<b>{words[0]}</b>{/if}
    {#if alert}<b>{words[1]} · {alert}/3</b>{/if}
  </aside>
{/if}

<style>
  .pressure,
  .field {
    position: absolute;
    pointer-events: none;
    z-index: 16;
  }
  .pressure {
    inset: 0;
    background: radial-gradient(ellipse at center, transparent 52%, #922f4f59);
    animation: breath 3.2s ease-in-out infinite alternate;
  }
  .calm {
    animation: none;
  }
  @keyframes breath {
    from {
      opacity: 0.42;
    }
    to {
      opacity: 1;
    }
  }
  .field {
    top: 48%;
    right: 0.75rem;
    transform: translateY(-50%);
    display: grid;
    justify-items: center;
    gap: 0.22rem;
    background: #08151cda;
    border: 1px solid #9deee73d;
    color: #d0f9f4;
    border-radius: 0.65rem;
    padding: 0.45rem;
    font: 500 0.72rem/1.3 system-ui;
    font-variant-numeric: tabular-nums;
  }
  b {
    color: #ffb598;
  }
  .dial {
    position: relative;
    width: clamp(4rem, 9vw, 6rem);
    aspect-ratio: 1;
    border: 1px solid #87d9d4a3;
    border-radius: 50%;
    background:
      radial-gradient(circle, #cdfffa 3%, transparent 4% 34%, #87d9d44f 35%, transparent 36%),
      conic-gradient(from -32deg, #58d3c42b 64deg, transparent 64deg);
  }
  .dial::before {
    content: '';
    position: absolute;
    left: 50%;
    top: -2px;
    transform: translateX(-50%);
    border-top: 5px solid #bbeee8;
    border-inline: 4px solid transparent;
  }
  i {
    position: absolute;
    transform: translate(-50%, -50%);
    color: #ffdb8d;
    font: 700 1rem/1 system-ui;
  }
  @media (max-height: 520px) {
    .field {
      right: 0.5rem;
      top: 36%;
    }
    .dial {
      width: 3rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pressure {
      animation: none;
    }
  }
</style>
