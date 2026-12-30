<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import { enhance } from '$app/forms'
  import { finishSubmission } from '$lib/components/simulations/submit'
  import { goto } from '$app/navigation'
  import type { SubmitFunction } from '@sveltejs/kit'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
  import { moveFor } from '$lib/tour/morena'
  import { needsAChoice, type MorenaGame, type TableKind } from '$lib/tour/morena'
  import { QUESTION_CARDS, lastCard } from '$lib/tour/morena'

  type Member = { effectId: string; memberId: string; label: string; level: number; kills: number }
  let {
    branchId,
    actorId,
    targetId,
    entities,
    state: table,
  }: {
    branchId: string
    actorId: string
    targetId: string | null
    entities: Array<{ id: string; label: string; kind: string }>
    state: {
      networkEffectId: string | null
      gameEffectId: string | null
      gameEffectState: string | null
      candidateId: string | null
      witnessed: boolean
      game: MorenaGame | null
      members: Member[]
      tableKinds: TableKind[]
    }
  } = $props()
  let fr = $derived($locale === 'fr')
  let pending = $state(false)
  const send: SubmitFunction = ({ cancel }) => {
    if (pending) {
      cancel()
      return
    }
    pending = true
    return async ({ result, update }) => {
      try {
        if (result.type === 'redirect')
          await goto(result.location, { noScroll: true, keepFocus: true, invalidateAll: true })
        else await finishSubmission(result, update)
      } finally {
        pending = false
      }
    }
  }
  function technique(kind: TableKind) {
    const profile = HATSU_PROFILES.find((p) => p.id === moveFor(kind).hatsuId)
    return profile ? localizeHatsu(profile, $locale).name : kind
  }
  const game = $derived(table.game)
  const settlement = $derived(game ? needsAChoice(game) : null)
</script>

<section class="panel" data-testid="morena-branch-panel">
  <div class="heading"><h2>Morena · Contagion</h2></div>
  <p>
    {fr
      ? 'Joue la négociation et vérifie les trois conditions de l’infection.'
      : 'Play the negotiation and its three infection conditions as branch events.'}
  </p>

  {#if !table.networkEffectId}
    <form method="POST" action="?/morena" use:enhance={send}>
      <input type="hidden" name="branchId" value={branchId} /><input
        type="hidden"
        name="actorId"
        value={actorId}
      /><input type="hidden" name="command" value="open-network" />
      <button disabled={pending} type="submit"
        >{fr ? 'Ouvrir le réseau de 22 membres' : 'Open the 22-member network'}</button
      >
    </form>
  {/if}

  {#if !game || game.phase === 'over'}
    <form method="POST" action="?/morena" use:enhance={send}>
      <input type="hidden" name="branchId" value={branchId} /><input
        type="hidden"
        name="actorId"
        value={actorId}
      /><input type="hidden" name="command" value="open-game" />
      <label
        >{fr ? 'Participant' : 'Candidate'}<select name="targetId" required>
          <option value="">{fr ? 'Choisir une personne' : 'Choose a candidate'}</option>
          {#each entities.filter((entity) => entity.kind === 'CHARACTER' && entity.id !== actorId) as entity (entity.id)}
            <option value={entity.id} selected={entity.id === targetId}>{entity.label}</option>
          {/each}
        </select></label
      >
      <label
        >{fr ? 'Technique de table' : 'Table technique'}<select name="value"
          ><option value="">{fr ? 'Aucune' : 'None'}</option
          >{#each table.tableKinds as kind (kind)}<option value={kind}>{technique(kind)}</option
            >{/each}</select
        ></label
      >
      <label
        ><input type="checkbox" name="clean" value="true" />
        {fr ? 'Donne sans triche' : 'Clean deal'}</label
      >
      <button disabled={pending} type="submit"
        >{fr ? 'Ouvrir une partie' : 'Open a Morena game'}</button
      >
    </form>
  {/if}

  {#if game}
    <dl class="metrics">
      <div>
        <dt>Phase</dt>
        <dd>
          {fr
            ? { asking: 'Questions', deal: 'Accord', settling: 'Décision', over: 'Fin' }[game.phase]
            : game.phase}
        </dd>
      </div>
      <div>
        <dt>{fr ? 'Tour' : 'Round'}</dt>
        <dd>{game.round}</dd>
      </div>
      <div>
        <dt>{fr ? 'Réponses' : 'Answers'}</dt>
        <dd>{game.hand.length}</dd>
      </div>
    </dl>
    {#if !table.witnessed && !game.proxied && table.gameEffectState !== 'ENDED' && (game.phase !== 'over' || (game.kissed && (game.verdict === 'infected' || game.verdict === 'forced')))}
      <form method="POST" action="?/morena" use:enhance={send}>
        <input type="hidden" name="branchId" value={branchId} /><input
          type="hidden"
          name="actorId"
          value={actorId}
        /><input type="hidden" name="command" value="witness-murder" /><button
          disabled={pending}
          type="submit">{fr ? 'Assister au meurtre' : 'Witness the murder'}</button
        >
      </form>
    {/if}
    {#if game.phase === 'asking'}
      <div class="actions">
        {#each QUESTION_CARDS.filter( (question) => game?.questions.includes(question) ) as question (question)}
          <form method="POST" action="?/morena" use:enhance={send}>
            <input type="hidden" name="branchId" value={branchId} /><input
              type="hidden"
              name="actorId"
              value={actorId}
            /><input type="hidden" name="command" value="ask" /><input
              type="hidden"
              name="value"
              value={question}
            /><button disabled={pending} type="submit"
              >{fr ? 'Demander · ' : 'Ask · '}{fr
                ? $t.tour.morena.questions[question].title
                : question}</button
            >
          </form>
        {/each}
      </div>
    {:else if game.phase === 'deal'}
      <div class="actions">
        {#each game.graveyard as card (card)}<form
            method="POST"
            action="?/morena"
            use:enhance={send}
          >
            <input type="hidden" name="branchId" value={branchId} /><input
              type="hidden"
              name="actorId"
              value={actorId}
            /><input type="hidden" name="command" value="stake" /><input
              type="hidden"
              name="value"
              value={card}
            /><button disabled={pending} type="submit"
              >{fr ? 'Baiser · récupérer ' : 'Kiss · recover '}{fr
                ? $t.tour.morena.cards[card].name
                : card}</button
            >
          </form>{/each}
        <form method="POST" action="?/morena" use:enhance={send}>
          <input type="hidden" name="branchId" value={branchId} /><input
            type="hidden"
            name="actorId"
            value={actorId}
          /><input type="hidden" name="command" value="refuse-stake" /><button
            disabled={pending}
            type="submit">{fr ? 'Refuser le baiser' : 'Refuse the kiss'}</button
          >
        </form>
      </div>
    {:else if game.phase === 'settling'}
      <div class="actions">
        {#if settlement === 'joker'}
          {#each ['yes', 'no'] as choice (choice)}<form
              method="POST"
              action="?/morena"
              use:enhance={send}
            >
              <input type="hidden" name="branchId" value={branchId} /><input
                type="hidden"
                name="actorId"
                value={actorId}
              /><input type="hidden" name="command" value="settle" /><input
                type="hidden"
                name="value"
                value={choice}
              /><button disabled={pending} type="submit"
                >{fr ? 'Conclure avec ' : 'Settle as '}{fr
                  ? $t.tour.morena.cards[choice as keyof typeof $t.tour.morena.cards].name
                  : choice}</button
              >
            </form>{/each}
        {:else if settlement === 'back'}
          {#each game.graveyard as choice (choice)}<form
              method="POST"
              action="?/morena"
              use:enhance={send}
            >
              <input type="hidden" name="branchId" value={branchId} /><input
                type="hidden"
                name="actorId"
                value={actorId}
              /><input type="hidden" name="command" value="settle" /><input
                type="hidden"
                name="value"
                value={choice}
              /><button disabled={pending} type="submit"
                >{fr ? 'Récupérer ' : 'Recover '}{fr
                  ? $t.tour.morena.cards[choice as keyof typeof $t.tour.morena.cards].name
                  : choice}</button
              >
            </form>{/each}
        {:else}
          <form method="POST" action="?/morena" use:enhance={send}>
            <input type="hidden" name="branchId" value={branchId} /><input
              type="hidden"
              name="actorId"
              value={actorId}
            /><input type="hidden" name="command" value="settle" /><button
              disabled={pending}
              type="submit">{fr ? 'Jouer ' : 'Play '}{lastCard(game)}</button
            >
          </form>
        {/if}
      </div>
    {:else if game.phase === 'over'}
      <p>
        Verdict · <strong>{game.verdict ? $t.tour.morena.verdicts[game.verdict].title : '—'}</strong
        >
      </p>
      <div class="actions">
        {#if table.gameEffectState !== 'ENDED' && (!game.kissed || (game.verdict !== 'infected' && game.verdict !== 'forced'))}<form
            method="POST"
            action="?/morena"
            use:enhance={send}
          >
            <input type="hidden" name="branchId" value={branchId} /><input
              type="hidden"
              name="actorId"
              value={actorId}
            /><input type="hidden" name="command" value="close-game" /><button
              disabled={pending}
              type="submit">{fr ? 'Clore la partie' : 'Close the game effect'}</button
            >
          </form>{/if}
        {#if table.witnessed && game.kissed && !game.proxied && (game.verdict === 'infected' || game.verdict === 'forced') && table.networkEffectId && !table.members.some((member) => member.memberId === table.candidateId)}
          <form method="POST" action="?/morena" use:enhance={send}>
            <input type="hidden" name="branchId" value={branchId} /><input
              type="hidden"
              name="actorId"
              value={actorId}
            /><input type="hidden" name="command" value="infect" /><button
              disabled={pending}
              type="submit">{fr ? 'Infecter au niveau 0' : 'Infect candidate at level 0'}</button
            >
          </form>
        {/if}
      </div>
    {/if}
    {#if game.phase !== 'over'}
      <div class="actions">
        {#if game.technique}<form method="POST" action="?/morena" use:enhance={send}>
            <input type="hidden" name="branchId" value={branchId} /><input
              type="hidden"
              name="actorId"
              value={actorId}
            /><input type="hidden" name="command" value="play-technique" /><button
              disabled={pending}
              type="submit">{fr ? 'Jouer ' : 'Play '}{technique(game.technique)}</button
            >
          </form>{/if}
        <form method="POST" action="?/morena" use:enhance={send}>
          <input type="hidden" name="branchId" value={branchId} /><input
            type="hidden"
            name="actorId"
            value={actorId}
          /><input type="hidden" name="command" value="leave-table" /><button
            disabled={pending}
            type="submit">{fr ? 'Quitter la table' : 'Leave the table'}</button
          >
        </form>
      </div>
    {/if}
  {/if}

  {#if table.members.length}
    <h3>{fr ? 'Réseau · ' : 'Network · '}{table.members.length} / 22</h3>
    {#each table.members as member (member.effectId)}
      <article class="member">
        <strong>{member.label}</strong> · {fr ? 'niveau' : 'level'}
        {member.level} · {member.kills}
        {fr ? 'victimes' : 'kills'}
        <div class="actions">
          {#each [['ordinary', '+1'], ['nen-user', '+10'], ['prince', '+50']] as option (option[0])}<form
              method="POST"
              action="?/morena"
              use:enhance={send}
            >
              <input type="hidden" name="branchId" value={branchId} /><input
                type="hidden"
                name="actorId"
                value={actorId}
              /><input type="hidden" name="command" value="record-kill" /><input
                type="hidden"
                name="memberEffectId"
                value={member.effectId}
              /><input type="hidden" name="value" value={option[0]} /><button
                disabled={pending}
                type="submit">{option[0]} {option[1]}</button
              >
            </form>{/each}
        </div>
      </article>
    {/each}
  {/if}
</section>

<style>
  form {
    margin-top: 0.75rem;
    min-width: 0;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  .actions form {
    margin: 0;
  }
  button {
    border: 1px solid var(--line-subtle);
    padding: 0.5rem 0.75rem;
    color: var(--text-primary);
  }
  label {
    display: grid;
    gap: 0.35rem;
    margin-top: 0.75rem;
    font-size: 0.75rem;
  }
  select {
    border: 1px solid var(--line-subtle);
    background: var(--surface);
    padding: 0.5rem;
  }
  .metrics {
    display: flex;
    gap: 1.5rem;
    margin-top: 1rem;
  }
  .metrics dt {
    color: var(--text-muted);
    font-size: 0.65rem;
    text-transform: uppercase;
  }
  .member {
    border-top: 1px solid var(--line-subtle);
    margin-top: 0.75rem;
    padding-top: 0.75rem;
  }
</style>
