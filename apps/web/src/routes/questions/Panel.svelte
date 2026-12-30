<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { Snippet } from 'svelte'
  import Icon from './Icon.svelte'
  let { title, children, close }: { title: string; children: Snippet; close: () => void } = $props()
  function show(el: HTMLDialogElement) {
    el.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return {
      destroy() {
        document.body.style.overflow = old
        el.close()
      },
    }
  }
</script>

<dialog use:show aria-label={title} onclose={close} class="aq-panel">
  <header>
    <h2>{title}</h2>
    <button class="aq-icon" aria-label={$locale === 'fr' ? 'Fermer' : 'Close'} onclick={close}
      ><Icon name="close" /></button
    >
  </header>
  <div class="inner">{@render children()}</div>
</dialog>

<style>
  dialog {
    width: min(570px, 94vw);
    max-width: 100%;
    max-height: 86dvh;
    border: 1px solid var(--aq-line);
    border-radius: 14px;
    padding: 0;
    margin: auto;
    background: #111b23;
    color: var(--aq-text);
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #010609b0;
    backdrop-filter: blur(4px);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px 10px 24px;
    position: sticky;
    top: 0;
    background: #111b23;
    z-index: 4;
    border-bottom: 1px solid var(--aq-line);
  }
  .inner {
    padding: 18px 24px 24px;
  }
  @media (max-width: 660px) {
    dialog {
      width: 100%;
      margin: auto 0 0;
      max-height: 88dvh;
      border-radius: 20px 20px 0 0;
      padding-bottom: env(safe-area-inset-bottom);
    }
    header {
      padding: 10px 12px 10px 18px;
    }
    .inner {
      padding: 14px 18px 24px;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    dialog[open] {
      animation: appear 0.18s ease-out;
    }
    @keyframes appear {
      from {
        transform: translateY(14px);
        opacity: 0.2;
      }
    }
  }
</style>
