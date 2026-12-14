<script lang="ts">
  import { onMount } from 'svelte'
  import type { CourtSessionView, RazorSession } from './razorWorldSession'

  let {
    session,
    onLook,
    onLeave,
  }: { session: RazorSession; onLook: () => void; onLeave: () => void } = $props()
  let { match, play, held } = $derived(session)
  let view = $state.raw<CourtSessionView>()
  let inputs = $derived(view?.possession === 'challengers' && view.phase === 'ready')
  let charged = $derived(view?.charge !== undefined)
  onMount(() =>
    session.subscribe((current) => {
      view = current
    }),
  )

  function hold(event: PointerEvent, direction: string) {
    if (session.paused || event.button !== 0) return
    const target = event.currentTarget as HTMLButtonElement
    target.setPointerCapture(event.pointerId)
    held.add(direction)
  }

  const directions = [
    ['up', '↑', 'Avancer'],
    ['left', '←', 'Aller à gauche'],
    ['down', '↓', 'Reculer'],
    ['right', '→', 'Aller à droite'],
  ]
</script>

{#if view?.mouseLocked}<span class="reticle" aria-hidden="true"></span>{/if}

<section class="gym-match" data-razor-court aria-label="Match de Razor dans le gymnase 3D">
  <header>
    <strong>Match de Razor</strong>
    <div class="gym-controls">
      {#if view?.mouseLocked}
        <span>Échap libère la souris</span>
      {:else if !match.winner}
        <button onclick={onLook}>Activer la visée souris</button>
      {/if}
      <button onclick={onLeave}>Quitter le terrain</button>
    </div>
  </header>
  {#if view}
    <p role="status" data-court-phase={view.phase}>{view.message}</p>
    <p>
      Balle · {view.holder} · Terrain {match.challengers.inside.length}–{match.pirates.inside
        .length}
      {#if view.aimName}
        · <span data-court-aim>{view.aimName}</span>{/if}
      {#if view.dodging}
        · <span data-court-dodge>Esquive</span>{/if}
    </p>
    {#if !match.winner}
      <div class="gym-controls">
        <label
          >Joueur contrôlé
          <select
            value={view.selected}
            onchange={(event) => play.select(event.currentTarget.value)}
          >
            {#each [...match.challengers.inside, ...match.challengers.outside] as player (player)}
              <option value={player}
                >{player}{match.challengers.outside.includes(player) ? ' · extérieur' : ''}</option
              >
            {/each}
          </select>
        </label>
        <label
          >Viser un joueur
          <select value={view.aimName} onchange={(event) => play.setAim(event.currentTarget.value)}>
            <option value="">Viser depuis le terrain</option>
            <optgroup label="Pirates">
              {#each match.pirates.inside as name (name)}<option value={name}>{name}</option>{/each}
            </optgroup>
            <optgroup label="Coéquipiers">
              {#each [...match.challengers.inside, ...match.challengers.outside] as name (name)}
                <option value={name}>{name}</option>
              {/each}
            </optgroup>
          </select>
        </label>
        <div role="group" aria-label="Déplacement sur le parquet">
          {#each directions as [direction, arrow, label] (direction)}
            <button
              type="button"
              aria-label={label}
              onpointerdown={(event) => hold(event, direction)}
              onlostpointercapture={() => held.delete(direction)}>{arrow}</button
            >
          {/each}
        </div>
      </div>
      <div class="gym-controls">
        <button onclick={() => session.dodge()}>Esquiver</button>
        {#if inputs && charged}
          <meter aria-label="Charge du tir dans le gymnase" min="0" max="1" value={view.charge ?? 0}
          ></meter>
          <button disabled={!view.ready} onclick={() => play.release()}>Lâcher le ballon</button>
          <button onclick={() => play.cancel()}>Annuler le lancer</button>
        {:else if inputs}
          <button onclick={() => play.startCharge('direct')}>Préparer un tir</button>
          <button onclick={() => play.startCharge('pass')}>Préparer une passe</button>
          <button disabled={!view.special} onclick={() => play.startCharge('jajanken')}
            >Préparer le Jajanken avec Killua</button
          >
        {/if}
        {#if match.challengers.back && view.phase === 'ready' && !charged}
          {#each match.challengers.outside as player (player)}
            <button onclick={() => play.back(player)}>Back · {player}</button>
          {/each}
        {/if}
        {#if view.phase === 'pirate' || view.phase === 'return'}
          {#if view.phase === 'pirate'}
            <button
              onclick={() => play.formTrio()}
              disabled={view.trio ||
                !Object.values(match.roles).every((name) =>
                  match.challengers.inside.includes(name),
                )}>Former le trio</button
            >
            <button onclick={() => play.receive('together')} disabled={!view.receive.together}
              >Réception à trois</button
            >
            <button onclick={() => play.receive('grab')} disabled={!view.receive.grab}
              >Attraper la balle</button
            >
          {:else}
            <button onclick={() => play.prepareGum()} disabled={!view.gumAvailable}
              >Renvoyer le rebond avec le Bungee Gum</button
            >
          {/if}
        {/if}
      </div>
      <p id="razor-movement">
        ZQSD ou flèches · clic gauche ou J pour charger et lancer · K passe · E réception · V ou
        clic droit Nen · Espace esquive.
      </p>
    {/if}
  {/if}
</section>

<style>
  .reticle {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0.65rem;
    height: 0.65rem;
    transform: translate(-50%, -50%);
    border: 2px solid #fff1d2;
    border-radius: 50%;
    box-shadow: 0 0 0 1px #132120;
    pointer-events: none;
  }
  .gym-match {
    position: absolute;
    inset: auto 0.7rem 0.7rem;
    display: grid;
    gap: 0.35rem;
    padding: 0.6rem 0.75rem;
    background: #132120ed;
    color: #fff1d2;
    border: 1px solid #e8d0a97a;
    border-radius: 0.45rem;
    font-size: 0.82rem;
  }
  header,
  .gym-controls,
  .gym-controls [role='group'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }
  header {
    justify-content: space-between;
  }
  .gym-match p {
    margin: 0;
  }
  .gym-controls [role='group'] {
    touch-action: none;
  }
  .gym-controls select {
    max-width: 100%;
  }
  button,
  select {
    font: inherit;
  }
  @media (max-width: 640px) {
    .reticle {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 0.65rem;
      height: 0.65rem;
      transform: translate(-50%, -50%);
      border: 2px solid #fff1d2;
      border-radius: 50%;
      box-shadow: 0 0 0 1px #132120;
      pointer-events: none;
    }
    .gym-match {
      position: relative;
      inset: auto;
      margin: 0.35rem;
    }
  }
</style>
