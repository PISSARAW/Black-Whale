<script lang="ts">
  import { onMount } from 'svelte'
  import { base } from '$app/paths'
  import type { Book } from './book'
  import { revealSeaCave } from './effects/challengeRewards'
  import { pirateThrow, qualifiers } from './razor'
  import { razorGroupSize, razorLineupSize, type RazorView } from './roomRazor'
  import type { RoomMembership } from './roomMembership'

  let {
    member,
    book,
    report,
  }: { member: RoomMembership; book: Book; report: (message: string) => void } = $props()
  let round = $state<RazorView>()
  let target = $state('')
  let teammate = $state('')
  let error = $state('')
  let sending = $state(false)
  let pending: AbortController | undefined
  let names = $derived(
    Object.fromEntries(round?.recruits.map(({ seat, name }) => [seat, name]) ?? []),
  )
  let match = $derived(round?.match)
  let self = $derived(round?.self ?? '')
  let canThrow = $derived(round?.holder === self && match?.ball === 'challengers')
  let incoming = $derived(
    match?.ball === 'pirates' && !match.winner ? pirateThrow(match) : undefined,
  )
  let roles = $derived(match ? Object.values(match.roles) : [])
  let teamInside = $derived(
    match ? roles.every((seat) => match.challengers.inside.includes(seat)) : false,
  )

  onMount(() => {
    void send('status')
    const timer = window.setInterval(() => void send('status'), 600)
    return () => {
      pending?.abort()
      window.clearInterval(timer)
    }
  })

  async function send(move: string, value?: number | string | boolean, target?: string) {
    if (sending || (move === 'status' && pending)) return
    pending?.abort()
    const request = new AbortController()
    pending = request
    sending = move !== 'status'
    try {
      const response = await fetch(`${base}/competition`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'razor',
          ...member,
          move,
          revision: round?.revision,
          value,
          target,
        }),
        signal: request.signal,
      })
      const data = (await response.json()) as { round?: RazorView; message?: string }
      if (request.signal.aborted) return
      const displayResponse = () => {
        if (data.round) {
          round = data.round
          if (round.won && round.match && !book.flags.includes('razor'))
            report(revealSeaCave(book, round.recruits.length, round.match))
        }
        if (!response.ok) error = data.message ?? 'Le terrain est indisponible.'
        else if (move !== 'status') error = ''
      }
      displayResponse()
    } catch {
      if (!request.signal.aborted) error = 'Le salon est momentanément inaccessible.'
    } finally {
      if (pending === request) {
        pending = undefined
        sending = false
      }
    }
  }

  function roster(seats: string[]) {
    return seats.map((seat) => (seat === self ? `${names[seat]} (toi)` : names[seat])).join(', ')
  }
</script>

<section class="razor-online" aria-label="Razor en salon">
  <h3>Les quinze pirates de Soufrabi</h3>
  <p>Salon <strong>{member.code}</strong></p>
  {#if error}<p role="status">{error}</p>{/if}
  {#if !round}
    <p>Connexion au terrain…</p>
  {:else}
    {#if round.message}<p role="status">{round.message}</p>{/if}
    {#if round.phase === 'recruitment'}
      <p>{round.recruits.length}/{razorGroupSize} joueurs inscrits à Soufrabi.</p>
      {#if round.recruits.length}<p>{roster(round.recruits.map(({ seat }) => seat))}</p>{/if}
      {#if self}
        <button disabled={sending} onclick={() => send('withdraw')}
          >Se retirer du recrutement</button
        >
        {#if round.captain}
          <button
            disabled={sending || round.recruits.length !== razorGroupSize}
            onclick={() => send('start')}>Défier les pirates</button
          >
        {/if}
      {:else}
        <button
          disabled={sending || round.recruits.length >= razorGroupSize}
          onclick={() => send('recruit')}>S’inscrire à l’épreuve</button
        >
      {/if}
    {:else if round.phase === 'qualifiers'}
      {@const trial = qualifiers[round.trial]}
      {@const challenger = round.recruits[round.trial]}
      <p>Challengers {round.wins} · Pirates {round.trial - round.wins}</p>
      <h4>{trial.name} · {challenger.name}</h4>
      <p>{trial.hint}</p>
      {#if challenger.seat === self}
        {#each trial.choices as choice, index (index)}
          <button disabled={sending} onclick={() => send('qualify', index)}>{choice}</button>
        {/each}
      {:else}
        <p>Au tour de {challenger.name}.</p>
      {/if}
    {:else if round.phase === 'lineup'}
      <p>
        {round.lineup.length}/{razorLineupSize} titulaires. Huit joueurs affrontent Razor. Les sept autres
        suivent le match et obtiennent aussi l’indice en cas de victoire.
      </p>
      {#if round.lineup.length}<p>{roster(round.lineup)}</p>{/if}
      {#if self}
        <button
          aria-pressed={round.lineup.includes(self)}
          disabled={sending ||
            (round.lineup.length >= razorLineupSize && !round.lineup.includes(self))}
          onclick={() => send('volunteer', !round?.lineup.includes(self))}
          >{round.lineup.includes(self) ? 'Libérer ma place' : 'Me porter titulaire'}</button
        >
      {/if}
      {#if round.captain}
        <label
          >Joueur extérieur
          <select
            value={round.outside ?? ''}
            disabled={sending || !round.lineup.length}
            onchange={(event) => send('outside', undefined, event.currentTarget.value)}
          >
            <option value="" disabled>Choisir parmi les titulaires</option>
            {#each round.lineup as seat (seat)}<option value={seat}>{names[seat]}</option>{/each}
          </select>
        </label>
        <button
          disabled={sending || round.lineup.length !== razorLineupSize || !round.outside}
          onclick={() => send('begin')}>Lancer l’entre-deux</button
        >
      {:else if round.outside}
        <p>Joueur extérieur · {names[round.outside]}</p>
      {/if}
    {:else if match}
      <p>
        Challengers {round.wins + (match.winner === 'challengers' ? 8 : 0)} · Pirates {round.trial -
          round.wins +
          (match.winner === 'pirates' ? 8 : 0)}
      </p>
      <p role="status">{match.message}</p>
      {#if match.winner === 'challengers'}
        <p>
          {round.won
            ? 'Victoire. Suis l’indice du phare jusqu’à la grotte, à marée basse.'
            : 'L’équipe du salon a remporté l’épreuve.'}
        </p>
      {:else if match.winner === 'pirates'}
        <p>Les pirates remportent l’épreuve.</p>
      {:else}
        <p>Terrain · {roster(match.challengers.inside)}</p>
        <p>Extérieur · {roster(match.challengers.outside)}</p>
        <p>Pirates en jeu · {match.pirates.inside.join(', ')}</p>
        <p>
          Jajanken · {names[match.roles.striker]} · Soutien · {names[match.roles.support]} · Bungee Gum
          · {names[match.roles.redirect]}
        </p>
        {#if !match.rebound && match.challengers.back && match.challengers.outside.includes(self)}
          <button disabled={sending} onclick={() => send('back')}
            >Back · Revenir sur le terrain</button
          >
        {/if}
        {#if match.rebound}
          {#if self === match.roles.redirect && match.challengers.inside.includes(self)}
            <button disabled={sending} onclick={() => send('redirect')}
              >Renvoyer le rebond avec le Bungee Gum</button
            >
          {/if}
          {#if self === match.rebound}
            <button disabled={sending} onclick={() => send('drop')}
              >Laisser retomber la balle</button
            >
          {/if}
        {:else if match.ball === 'challengers'}
          <p>Balle à {names[round.holder ?? '']}{canThrow ? ' (toi)' : ''}.</p>
          {#if canThrow}
            <label
              >Passe à
              <select bind:value={teammate}>
                <option value="">Choisir un coéquipier</option>
                {#each round.lineup.filter((seat) => seat !== self) as seat (seat)}
                  <option value={seat}>{names[seat]}</option>
                {/each}
              </select>
            </label>
            <button
              disabled={sending || teammate === self || !round.lineup.includes(teammate)}
              onclick={() => send('pass', undefined, teammate)}>Passer la balle</button
            >
            <label
              >Cible
              <select bind:value={target}>
                <option value="">Choisir un pirate</option>
                {#each match.pirates.inside as name (name)}<option value={name}>{name}</option
                  >{/each}
              </select>
            </label>
            {#each [{ id: 'direct', label: 'Tir direct' }, { id: 'bank', label: 'Tirer depuis un angle' }] as shot (shot.id)}
              <button
                disabled={sending || !match.pirates.inside.includes(target)}
                onclick={() => send('throw', shot.id, target)}>{shot.label}</button
              >
            {/each}
            {#if self === match.roles.striker && match.challengers.inside.includes(self)}
              <button
                disabled={sending || !round.charge || !match.pirates.inside.includes(target)}
                onclick={() => send('throw', 'charged', target)}>Lancer le Jajanken</button
              >
            {/if}
          {/if}
          {#if self === match.roles.support && match.challengers.inside.includes(self) && round.holder === match.roles.striker}
            <button aria-pressed={round.charge} disabled={sending} onclick={() => send('charge')}
              >Soutenir le Jajanken</button
            >
          {/if}
        {:else if incoming}
          <p>
            {incoming.heavy ? 'Tir puissant de Razor' : 'Tir des pirates'} sur {names[
              incoming.target
            ]}{incoming.bank ? ', avec un angle fermé' : ''}.
          </p>
          {#if self === incoming.target}
            <button disabled={sending} onclick={() => send('defend', 'catch')}
              >Bloquer le tir</button
            >
            <button disabled={sending} onclick={() => send('defend', 'dodge')}>Esquiver</button>
            {#if incoming.heavy}
              <button
                disabled={sending ||
                  !teamInside ||
                  !roles.every((seat) => seat === self || round?.ready.includes(seat))}
                onclick={() => send('defend', 'together')}>Réception à trois</button
              >
            {/if}
          {:else if incoming.heavy && teamInside && roles.includes(self)}
            <button
              aria-pressed={round.ready.includes(self)}
              disabled={sending}
              onclick={() => send('ready')}>Se préparer à la réception</button
            >
          {/if}
        {/if}
      {/if}
    {/if}
    {#if round.canReset && round.phase !== 'recruitment'}
      <details>
        <summary>Reformer l’équipe</summary>
        <p>Cette action arrête la tentative en cours. Les quinze joueurs devront se réinscrire.</p>
        <button disabled={sending} onclick={() => send('reset')}>Rouvrir le recrutement</button>
      </details>
    {/if}
  {/if}
</section>

<style>
  .razor-online {
    display: grid;
    gap: 0.45rem;
  }
  p,
  h3,
  h4 {
    margin: 0;
  }
  button,
  select {
    justify-self: start;
  }
  label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }
  details {
    margin-top: 0.5rem;
  }
</style>
