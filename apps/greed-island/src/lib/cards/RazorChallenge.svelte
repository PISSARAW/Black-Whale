<script lang="ts" module>
  import type { Book } from './book'
  import type { Match, SquadId } from './razor'

  function createProgress() {
    const progress = $state({
      recruits: [] as SquadId[], qualified: 0, wins: 0, started: false,
      lineup: [] as string[], outside: '', match: undefined as Match | undefined,
      target: '', thrower: '',
    })
    return progress
  }
  const attempts = new WeakMap<Book, ReturnType<typeof createProgress>>()
  function getProgress(book: Book) {
    const saved = attempts.get(book)
    if (saved) return saved
    const progress = createProgress()
    attempts.set(book, progress)
    return progress
  }
</script>

<script lang="ts">
  import { revealSeaCave } from './effects/challengeRewards'
  import RazorCourt from './RazorCourt.svelte'
  import {
    attackPirates, callBack, defendThrow, pirateThrow, qualifiers, resolveRebound, squads,
    startDodgeball, type Defense, type Shot,
  } from './razor'

  let { book, report }: { book: Book; report: (message: string) => void } = $props()
  const core = ['Gon', 'Killua', 'Biscuit']
  let progress = $derived(getProgress(book))
  let group = $derived([...core, ...squads.filter(({ id }) =>
    progress.recruits.includes(id)).flatMap(({ members }) => [...members])])
  let match = $derived(progress.match)
  let realtime = $state(false)
  let score = $derived(match?.winner === 'challengers' ? progress.wins + 8 : progress.wins)

  function recruit(id: SquadId) {
    progress.recruits = progress.recruits.includes(id) ? progress.recruits.filter((member) => member !== id) : [...progress.recruits, id]
  }

  function qualify(choice: number) {
    if (choice === qualifiers[progress.qualified].solution) progress.wins++
    progress.qualified++
  }

  function selectPlayer(name: string) {
    if (progress.lineup.includes(name)) {
      progress.lineup = progress.lineup.filter((player) => player !== name)
      if (progress.outside === name) progress.outside = ''
    } else if (progress.lineup.length < 8) progress.lineup.push(name)
  }

  function begin() {
    progress.match = startDodgeball(progress.lineup, progress.outside)
    progress.thrower = progress.lineup.find((name) => name !== progress.outside) ?? ''
    progress.target = ''
  }

  function throwBall(shot: Shot) {
    if (match) attackPirates(match, progress.thrower, progress.target, shot)
    settle()
  }

  function defend(defense: Defense) {
    if (match) defendThrow(match, defense)
    settle()
  }

  function settle() {
    if (match?.winner === 'challengers' && score >= 8) report(revealSeaCave(book, group.length, match))
  }

  function retry() {
    progress.started = false
    progress.qualified = progress.wins = 0
    progress.lineup = []
    progress.outside = ''
    progress.match = undefined
  }
</script>

<section class="razor-challenge" aria-label="Épreuve de Razor">
  <h3>Les quinze pirates de Soufrabi</h3>
  {#if book.flags.includes('razor')}
    <p>Les pirates sont battus. Suis l’indice du phare pour trouver la grotte à marée basse.</p>
  {:else if !progress.started}
    <p>Réunis quinze joueurs pour défier les pirates. La première équipe à huit points gagne.</p>
    <p>{group.length}/15 joueurs · {core.join(', ')} sont déjà avec toi.</p>
    {#each squads as squad (squad.id)}
      <button aria-pressed={progress.recruits.includes(squad.id)} onclick={() => recruit(squad.id)}>
        {squad.name} · {squad.members.length}
      </button>
    {/each}
    <button class="primary" disabled={group.length !== 15} onclick={() => progress.started = true}>Défier les pirates</button>
  {:else if progress.qualified < qualifiers.length}
    {@const trial = qualifiers[progress.qualified]}
    <p>Challengers {progress.wins} · Pirates {progress.qualified - progress.wins}</p>
    <h4>{trial.name}</h4>
    <p>{trial.hint}</p>
    {#each trial.choices as choice, index (choice)}
      <button onclick={() => qualify(index)}>{choice}</button>
    {/each}
  {:else if !match}
    <p>Razor engage huit points sur un match à huit contre huit. Choisis sept joueurs de champ et un joueur extérieur.</p>
    <p>{progress.lineup.length}/8 titulaires</p>
    {#each group as name (name)}
      <button aria-pressed={progress.lineup.includes(name)} onclick={() => selectPlayer(name)}>{name}</button>
    {/each}
    <label>Joueur extérieur
      <select bind:value={progress.outside}>
        <option value="">Choisir parmi les titulaires</option>
        {#each progress.lineup as name (name)}<option value={name}>{name}</option>{/each}
      </select>
    </label>
    <button class="primary" disabled={progress.lineup.length !== 8 || !progress.outside} onclick={begin}>Lancer l’entre-deux</button>
  {:else}
    <p>Challengers {score} · Pirates {progress.qualified - progress.wins + (match.winner === 'pirates' ? 8 : 0)}</p>
    <p role="status">{match.message}</p>
    {#if match.winner}
      <p>Les pirates remportent l’épreuve.</p>
      <button onclick={retry}>Reconstituer l’équipe</button>
    {:else}
      <p>Terrain · {match.challengers.inside.join(', ')}</p>
      <p>Extérieur · {match.challengers.outside.join(', ')}</p>
      <p>Pirates en jeu · {match.pirates.inside.join(', ')}</p>
      {#if match.challengers.back && !match.rebound}
        {#each match.challengers.outside as name (name)}
          <button onclick={() => match && callBack(match, 'challengers', name)}>Back · {name}</button>
        {/each}
      {/if}
      <button aria-pressed={realtime} onclick={() => realtime = !realtime}>
        {realtime ? 'Revenir aux commandes tactiques' : 'Jouer le ballon en temps réel'}
      </button>
      {#if match.ball === 'challengers' && !match.rebound}
        <label>Lanceur
          <select bind:value={progress.thrower}>
            {#each [...match.challengers.inside, ...match.challengers.outside] as name (name)}
              <option value={name}>{name}</option>
            {/each}
          </select>
        </label>
        <label>Cible
          <select bind:value={progress.target}>
            <option value="">Choisir une cible</option>
            {#each match.pirates.inside as name (name)}<option value={name}>{name}</option>{/each}
          </select>
        </label>
      {/if}
      {#if realtime}
        <RazorCourt {match} thrower={progress.thrower} target={progress.target} onResult={settle} />
      {:else if match.rebound}
        <button disabled={!match.challengers.inside.includes('Hisoka')}
          onclick={() => { if (match) resolveRebound(match, true); settle() }}>Renvoyer le rebond avec le Bungee Gum</button>
        <button onclick={() => { if (match) resolveRebound(match, false); settle() }}>Laisser retomber la balle</button>
      {:else if match.ball === 'challengers'}
        <button disabled={!match.pirates.inside.includes(progress.target)} onclick={() => throwBall('direct')}>Tir direct</button>
        <button disabled={!match.pirates.inside.includes(progress.target)} onclick={() => throwBall('bank')}>Tirer depuis un angle</button>
        <button disabled={!match.pirates.inside.includes(progress.target) || progress.thrower !== 'Gon' || !match.challengers.inside.includes('Killua') ||
          !match.challengers.inside.includes('Gon')} onclick={() => throwBall('charged')}>Jajanken avec Killua</button>
      {:else}
        {@const incoming = pirateThrow(match)}
        <p>{incoming.heavy ? 'Tir puissant de Razor' : 'Tir des pirates'} sur {incoming.target}{incoming.bank ? ', avec un angle fermé' : ''}.</p>
        <button onclick={() => defend('catch')}>Bloquer le tir</button>
        <button onclick={() => defend('dodge')}>Esquiver</button>
        <button disabled={!['Gon', 'Killua', 'Hisoka'].every((name) => match?.challengers.inside.includes(name))}
          onclick={() => defend('together')}>Réception à trois</button>
      {/if}
    {/if}
  {/if}
</section>
