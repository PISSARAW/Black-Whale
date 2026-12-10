<script lang="ts">
  import { materialPlaces } from '../locations'
  import type { ObjectContext } from '../objects'
  import { remainingTime } from './state'
  import type { Action } from './play'
  import { needsLocal, performEffect } from './perform'
  import { effectsOf } from './registry'

  let { context, report }: { context: ObjectContext; report: (message: string) => void } = $props()
  let choice = $state(0)
  let inputs = $state<string[]>(['', ''])
  let actions = $derived(effectsOf(context.material.id))
  let selected = $derived(actions[choice])
  let jobs = $derived(context.book.field.jobs.filter(({ key }) => key === context.material.key))
  let damaged = $derived(context.book.field.fields[`repair:${context.material.key}`] === 'cassé')

  function act(effect: Action) {
    report(performEffect({ ...context, target: inputs[0] ?? '', detail: inputs[1] ?? '' }, effect))
  }
</script>

{#if actions.length > 0}
  <section class="effect-actions" aria-label="Effets jouables">
    <strong>Exemplaire nº {context.material.key}</strong>
    {#if damaged}<p>Objet cassé · réparable.</p>{/if}
    {#each jobs as job (job.key)}
      <p>
        {job.label} · reste {remainingTime(job.due - context.now - context.book.field.offset)} de jeu.
      </p>
    {/each}
    {#if actions.length > 1}
      <label
        >Action
        <select bind:value={choice} onchange={() => (inputs = ['', ''])}>
          {#each actions as effect, index (effect.label)}<option value={index}
              >{effect.label}</option
            >{/each}
        </select>
      </label>
    {/if}
    {#if selected}
      {#if needsLocal(context.material.id, selected) && materialPlaces[context.material.id] !== context.site}
        <p>Cette action se déroule dans le lieu matérialisé.</p>
      {/if}
      {#each selected.fields ?? [] as field, index (field.label)}
        <label
          >{field.label}
          {#if field.options}
            <select bind:value={inputs[index]}>
              <option value="">Choisir</option>
              {#each field.options as option (option.value)}
                <option value={option.value}>{option.label}</option>
              {/each}
            </select>
          {:else if field.multiline}
            <textarea bind:value={inputs[index]} maxlength="220" placeholder={field.hint ?? ''}
            ></textarea>
          {:else}
            <input bind:value={inputs[index]} maxlength="220" placeholder={field.hint ?? ''} />
          {/if}
        </label>
      {/each}
      <button class="primary" onclick={() => act(selected)}>{selected.label}</button>
    {/if}
  </section>
{/if}

<style>
  .effect-actions {
    display: grid;
    width: 100%;
    gap: 0.6rem;
    justify-items: start;
    margin-top: 0.4rem;
  }
  .effect-actions label {
    width: min(100%, 28rem);
  }
  strong {
    font-size: 0.85rem;
  }
</style>
