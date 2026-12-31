<script lang="ts">
  import { beforeNavigate, goto } from '$app/navigation'
  import { onMount } from 'svelte'
  import { resumeSharedContext, sharedAudioContext } from '@black-whale/scene-kit/audio/context'
  import { audioLevel } from '@black-whale/scene-kit/audio/output'
  import { locale, parsePathname, t } from '$lib/i18n'
  import { surpriseDestination } from './interludes/loading'
  import PageInterlude from './PageInterlude.svelte'

  let { destination }: { destination: string } = $props()
  let dialog: HTMLDialogElement
  let timer: number
  let leaving = false

  function close() {
    surpriseDestination.set(null)
  }

  beforeNavigate(() => {
    if (!leaving) close()
  })

  async function reveal() {
    leaving = true
    // The discovery endpoint returns a server redirect, not a SvelteKit page.
    if (parsePathname(new URL(destination).pathname).path === '/discover') {
      location.assign(destination)
      return
    }
    try {
      await goto(destination)
    } finally {
      close()
    }
  }

  function startCycle() {
    if (leaving) return
    clearTimeout(timer)
    timer = window.setTimeout(reveal, 2400)
  }

  onMount(() => {
    dialog.showModal()
    // The portrait also gets a full turn if WebGL is unavailable or slow.
    startCycle()
    if (audioLevel('effects') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sharedAudioContext()
      resumeSharedContext()
    }
    return () => clearTimeout(timer)
  })
</script>

<svelte:window onpagehide={close} />
<dialog bind:this={dialog} aria-label={$t.layout.pageLoading} oncancel={close} data-hatsu-pass>
  <PageInterlude language={$locale} onPlayback={startCycle} />
</dialog>

<style>
  dialog {
    padding: 0;
    border: 0;
    overflow: visible;
  }
  dialog::backdrop {
    background: #090b0e;
  }
</style>
