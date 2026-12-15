<script lang="ts">
  import {
    attackPirates,
    defendThrow,
    pirateThrow,
    resolveRebound,
    type Defense,
    type Match,
    type Shot,
  } from './razor'

  let {
    match,
    thrower,
    target,
    onResult,
  }: {
    match: Match
    thrower: string
    target: string
    onResult: () => void
  } = $props()
  let now = $state(0)
  let charge = $state<{ at: number; shot: Shot }>()
  let throwInFlight = $state<{ at: number; shot: Shot; target: string; thrower: string }>()
  let returning = $state(0)
  let notice = $state('')
  const flight = 2_500
  const outbound = 580
  const players = $derived([...match.challengers.inside, ...match.challengers.outside])
  const incoming = $derived(
    match.ball === 'pirates' && !match.winner ? pirateThrow(match) : undefined,
  )
  const returningBall = $derived(Boolean(incoming || match.rebound))
  const fraction = $derived(returning ? Math.min(1, Math.max(0, (now - returning) / flight)) : 0)
  const ballX = $derived(incoming?.bank ? 60 + Math.sin(fraction * Math.PI) * 29 : 60)
  const incomingCue = $derived(
    incoming?.heavy ? 'Tir puissant' : incoming?.bank ? 'Tir croisé' : 'Tir direct',
  )
  const canCatch = $derived(fraction >= 0.6 && fraction < 1)
  const power = $derived(charge ? Math.min(100, Math.max(0, (now - charge.at) / 9)) : 0)
  const canCharge = $derived(
    Boolean(match.pirates.inside.includes(target) && players.includes(thrower) && !throwInFlight),
  )
  const canCooperate = $derived(
    Object.values(match.roles).every((name) => match.challengers.inside.includes(name)),
  )
  const ballY = $derived(
    throwInFlight
      ? 82 - Math.min(1, Math.max(0, (now - throwInFlight.at) / outbound)) * 65
      : returningBall
        ? 17 + fraction * 65
        : 82,
  )

  $effect(() => {
    const refresh = () => (now = performance.now())
    refresh()
    const timer = setInterval(refresh, 32)
    return () => clearInterval(timer)
  })

  $effect(() => {
    const currentExchange = match.exchange
    const rebound = match.rebound
    if (!returningBall) {
      returning = 0
      return
    }
    const at = performance.now()
    returning = at
    const timeout = setTimeout(() => {
      if (match.exchange === currentExchange && match.rebound === rebound) respond('miss')
    }, flight + 30)
    return () => clearTimeout(timeout)
  })

  $effect(() => {
    if (!throwInFlight) return
    const current = throwInFlight
    const timeout = setTimeout(() => {
      if (throwInFlight !== current) return
      attackPirates(match, current.thrower, { target: current.target, shot: current.shot })
      throwInFlight = undefined
      onResult()
    }, outbound)
    return () => clearTimeout(timeout)
  })

  function throwBall(shot: Shot) {
    if (!canCharge || returningBall) return
    if (!charge) {
      charge = { at: performance.now(), shot }
      notice = ''
      return
    }
    const required = charge.shot === 'charged' ? 65 : 32
    if (power < required) {
      notice = 'Le lancer part trop tôt. Continue de charger.'
      return
    }
    throwInFlight = { at: performance.now(), shot: charge.shot, target, thrower }
    charge = undefined
  }

  function respond(defense: Defense) {
    const result = canCatch ? defense : 'miss'
    if (match.rebound) resolveRebound(match, result !== 'miss')
    else if (incoming) defendThrow(match, result)
    onResult()
  }
</script>

<section class="live-court" aria-label="Terrain de balle au prisonnier">
  <div class="court" aria-label="Trajectoire du ballon" role="img">
    <div class="pirates">{match.pirates.inside.length} pirates</div>
    <div class="challengers">{match.challengers.inside.length} challengers</div>
    <span class="ball" style:top={`${ballY}%`} style:left={`${ballX}%`}></span>
  </div>
  {#if returningBall}
    <p role="status">
      {canCatch
        ? 'Le ballon arrive · maintenant !'
        : match.rebound
          ? 'Le ballon revient vers Gon.'
          : `${incomingCue} sur ${incoming?.target}.`}
    </p>
    <meter aria-label="Trajectoire du ballon" min="0" max="1" value={fraction}></meter>
    {#if match.rebound}
      <button
        onclick={() => respond('catch')}
        disabled={!match.challengers.inside.includes(match.roles.redirect)}
        >Renvoyer avec le Bungee Gum</button
      >
    {:else}
      <button onclick={() => respond('catch')}>Réceptionner le ballon</button>
      <button onclick={() => respond('dodge')}>Esquiver le ballon</button>
      <button onclick={() => respond('together')} disabled={!canCooperate}>Réception à trois</button
      >
    {/if}
  {:else if throwInFlight}
    <p role="status">Le ballon file vers {throwInFlight.target}.</p>
  {:else if charge}
    <meter aria-label="Puissance du lancer" min="0" max="100" value={power}></meter>
    <button onclick={() => throwBall(charge!.shot)}>Lâcher le ballon</button>
    <button
      onclick={() => {
        charge = undefined
        notice = ''
      }}>Annuler le lancer</button
    >
    {#if notice}<p role="status">{notice}</p>{/if}
  {:else}
    <button onclick={() => throwBall('direct')} disabled={!canCharge}>Charger un tir direct</button>
    <button onclick={() => throwBall('bank')} disabled={!canCharge}>Charger un tir en angle</button>
    <button
      onclick={() => throwBall('charged')}
      disabled={!canCharge ||
        thrower !== match.roles.striker ||
        !match.challengers.inside.includes(match.roles.support)}
      >Charger le Jajanken avec Killua</button
    >
  {/if}
</section>

<style>
  .live-court {
    display: grid;
    gap: 0.45rem;
  }
  .court {
    position: relative;
    height: 8rem;
    border: 1px solid #f1c17d;
    border-radius: 0.4rem;
    overflow: hidden;
    background: linear-gradient(#784d36 49%, #f1c17d 49% 51%, #3b6965 51%);
    color: white;
  }
  .pirates,
  .challengers {
    position: absolute;
    left: 0.55rem;
  }
  .pirates {
    top: 0.55rem;
  }
  .challengers {
    bottom: 0.55rem;
  }
  .ball {
    position: absolute;
    width: 0.9rem;
    height: 0.9rem;
    margin-top: -0.45rem;
    border-radius: 50%;
    background: #ffe3a2;
    box-shadow: 0 0 0.45rem #ffd46b;
  }
  meter {
    width: 100%;
  }
</style>
