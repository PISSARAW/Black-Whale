<script lang="ts">
  import { onMount } from 'svelte'
  import FightScene from './FightScene.svelte'
  import FightHud from './FightHud.svelte'
  import { decodeFightSnapshot } from '@black-whale/clash/fightReplaySnapshot'
  import { fightReplayHash } from '@black-whale/clash/fightReplayHash'
  import type { FightState } from '@black-whale/clash/types'
  import type { PvpSpectatorView } from '$lib/fighting/pvp/types'
  export let language: 'fr' | 'en'
  export let endpoint: string
  export let token: string
  let state: FightState | null = null,
    status = '',
    error = ''
  function failureMessage() {
    return !token
      ? language === 'fr'
        ? 'Diffusion interrompue.'
        : 'Broadcast interrupted.'
      : language === 'fr'
        ? 'Vue indisponible. Vérifie l’invitation spectateur.'
        : 'View unavailable. Check the spectator invite.'
  }
  onMount(() => {
    const interval = token ? 250 : 500
    let disposed = false,
      timer: ReturnType<typeof setTimeout>
    async function poll() {
      try {
        const response = await fetch(endpoint, {
          headers: token ? { authorization: `Bearer ${token}` } : {},
          cache: 'no-store',
          signal: AbortSignal.timeout(4000),
        })
        if (!response.ok) throw Error(String(response.status))
        const view: PvpSpectatorView = await response.json()
        const next = decodeFightSnapshot(view.snapshot, { ...view.setup, mode: 'versus-local' })
        if (fightReplayHash(next) !== view.snapshotHash) throw Error('DIVERGED')
        if (disposed) return
        state = next
        status = view.status
        error = ''
      } catch {
        if (!token) {
          state = null
          status = ''
        }
        if (!disposed) error = failureMessage()
      }
      if (!disposed && !['finished', 'abandoned'].includes(status))
        timer = setTimeout(poll, interval)
    }
    void poll()
    return () => {
      disposed = true
      clearTimeout(timer)
    }
  })
</script>

<section aria-label={language === 'fr' ? 'Vue spectateur' : 'Spectator view'}>
  <p role="status">
    {language === 'fr' ? 'Spectateur · lecture seule' : 'Spectator · read only'} · {status}
  </p>
  <p>
    {language === 'fr'
      ? 'Manifestations publiques : aucune commande de joueur ni perspective privée.'
      : 'Public manifestations: no player controls or private perspective.'}
  </p>
  {#if error}<p role="alert">{error}</p>{/if}
  {#if state}<div class="public-arena">
      <FightHud {state} {language} /><FightScene
        {state}
        {language}
        stageId={state.environment.stageId}
      />
    </div>{/if}
</section>

<style>
  .public-arena {
    position: relative;
    height: min(70vh, 700px);
    min-height: 400px;
    overflow: hidden;
    border: 1px solid #63798a;
  }
  p {
    line-height: 1.6;
  }
</style>
