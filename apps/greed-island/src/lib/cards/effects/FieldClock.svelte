<script lang="ts">
  import { meet } from '../activities'
  import { visiblePlayers, type SpellContext } from '../spellContext'
  import { day, gameTime, hour, remainingTime, stockNames } from './state'

  let {
    context,
    next,
    wait,
    report,
  }: {
    context: Omit<SpellContext, 'copy' | 'target' | 'detail'>
    next?: SpellContext['book']['field']['jobs'][number]
    wait: (duration: number) => void
    report: (message: string) => void
  } = $props()

  let book = $derived(context.book)
  let time = $derived(gameTime(book.field, context.now))
  let players = $derived(visiblePlayers(context))
</script>

{#if next}
  <p>{next.label} · reste {remainingTime(next.due - time)} de jeu.</p>
  <button onclick={() => wait(next.due - gameTime(book.field, Date.now()))}>
    Attendre la prochaine échéance
  </button>
{/if}
<button onclick={() => wait(hour)}>Attendre 1 h</button>
<button onclick={() => wait(day)}>Attendre 1 jour</button>
{#each Object.entries(book.field.conditions) as [key, effect] (key)}
  <p>{effect.name} · {effect.value}</p>
{/each}
{#each Object.entries(book.field.stock).filter(([, amount]) => amount > 0) as [key, amount] (key)}
  <p>{stockNames[key] ?? key} · {amount.toLocaleString('fr-FR')}</p>
{/each}
{#each players as player (player.id)}
  <button onclick={() => report(meet(book, player.id))}>Aborder {player.name}</button>
{/each}
