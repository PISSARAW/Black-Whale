<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { start } from './scene/scene'
  import type { Guest } from './scene/guests'
  import Icon from './Icon.svelte'
  let { stage, alias }: { stage: ReturnType<typeof start>; alias: string } = $props()
  const fr = $derived($locale === 'fr')
  let active = $state(false)
  let failed = $state(false)
  let count = $state(0)
  $effect(() => {
    if (!active) return
    const view = stage
    let ended = false,
      busy = false
    async function sync() {
      if (busy || document.hidden) return
      busy = true
      try {
        const response = await fetch('/community/presence', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(view.location()),
        })
        if (!response.ok) throw Error()
        const guests: Guest[] = await response.json()
        if (ended) return
        count = guests.length
        view.guests(guests)
      } catch {
        if (!ended) {
          failed = true
          active = false
        }
      } finally {
        busy = false
      }
    }
    void sync()
    const timer = setInterval(sync, 2000)
    return () => {
      ended = true
      clearInterval(timer)
      view.guests([])
      void fetch('/community/presence', {
        method: 'POST',
        keepalive: true,
        headers: { 'content-type': 'application/json' },
        body: '{"leave":true}',
      }).catch(() => {})
    }
  })
</script>

<button
  aria-pressed={active}
  onclick={() => {
    failed = false
    active = !active
  }}
  title={fr
    ? 'Partager mon pseudo et ma position dans ce salon'
    : 'Share my name and position in this lounge'}
>
  <Icon name="creators" size={16} />
  {#if failed}{fr ? 'Présence indisponible' : 'Presence unavailable'}
  {:else if active}{fr ? 'Quitter le direct' : 'Leave live mode'} · {count + 1}
  {:else}{fr ? 'Être visible sous ' : 'Be visible as '}{alias}{/if}
</button>

<style>
  button {
    position: absolute;
    left: 20px;
    bottom: 140px;
    padding: 8px 13px;
    border-radius: 20px;
    color: white;
    font-size: 12px;
    background: #081822df;
    border: 1px solid #fff3;
    display: flex;
    align-items: center;
    gap: 7px;
    max-width: 70%;
    overflow-wrap: anywhere;
  }
  button[aria-pressed='true'] {
    color: #a7f2ce;
    border-color: #76dfac;
  }
  @media (max-width: 950px) {
    button {
      bottom: 83px;
      left: 12px;
      font-size: 11px;
    }
  }
</style>
