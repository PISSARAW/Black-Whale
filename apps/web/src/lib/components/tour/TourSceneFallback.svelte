<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { arabicWalk, portugueseWalk, spanishWalk } from '$lib/i18n'
  interface Actions {
    french: boolean
    mapHref: string
    onOpenPlan: () => void
  }

  let { unavailable, label, actions }: { unavailable: boolean; label: string; actions?: Actions } =
    $props()
</script>

<div class="pointer-events-none absolute inset-0 z-10 grid place-items-center p-5 text-center">
  <div class="grid max-w-md gap-4 text-sm text-[#FFFFF0]">
    <p role="alert">{unavailable ? label : ''}</p>
    {#if unavailable && actions}
      <div class="pointer-events-auto flex flex-wrap justify-center gap-3">
        <button type="button" onclick={dialogTrigger(actions.onOpenPlan)}>
          {$portugueseWalk
            ? 'Abrir planta'
            : $spanishWalk
              ? 'Abrir plano'
              : $arabicWalk
                ? 'افتح المخطط'
                : actions.french
                  ? 'Ouvrir le plan'
                  : 'Open plan'}
        </button>
        <a href={actions.mapHref}>
          {$portugueseWalk
            ? 'Voltar ao mapa'
            : $spanishWalk
              ? 'Volver al mapa'
              : $arabicWalk
                ? 'العودة إلى خريطة السفينة'
                : actions.french
                  ? 'Retour à la carte'
                  : 'Back to ship map'}
        </a>
      </div>
    {/if}
  </div>
</div>

<style>
  button,
  a {
    padding: 0.5rem 1rem;
    color: #f2d58b;
    border: 1px solid #d4b56bb3;
    border-radius: 0.25rem;
  }

  :is(button, a):focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
</style>
