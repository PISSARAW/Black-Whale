<script lang="ts">
  import { page } from '$app/stores'
  import { locale } from '$lib/i18n'
  import { acceptsEndedGame, scenarioFields } from './scenarioFields'
  type Choice = { id: string; label?: string; name?: string; state?: string }
  let {
    ability,
    action,
    entities,
    effects,
    abilities,
    hidden = false,
  }: {
    ability: string
    action: string | null
    entities: Choice[]
    effects: Choice[]
    abilities: Choice[]
    hidden?: boolean
  } = $props()
  const fields = $derived(scenarioFields(ability, action))
</script>

{#each fields as field (field.key)}
  {@const name = 'nen_' + field.key}
  {@const value = $page.url.searchParams.get(name) ?? ''}
  {@const choices =
    field.type === 'effect'
      ? effects.filter((e) => e.state !== 'ENDED' || acceptsEndedGame(ability, action, field.key))
      : field.type === 'ability'
        ? abilities
        : entities}
  {#if hidden}
    <input type="hidden" {name} {value} />
  {:else}
    <label>
      {$locale === 'fr' ? field.label : field.key.replace(/([A-Z])/g, ' $1').replaceAll('-', ' ')}
      {#if field.type === 'checkbox'}
        <select {name}>
          <option value="">—</option>
          <option value="yes" selected={value === 'yes'}>{$locale === 'fr' ? 'Oui' : 'Yes'}</option>
          <option value="no" selected={value === 'no'}>{$locale === 'fr' ? 'Non' : 'No'}</option>
        </select>
      {:else if field.type === 'text' || field.type === 'number'}
        <input
          {name}
          type={field.type}
          step="any"
          {value}
          maxlength="512"
          placeholder={field.multiple ? 'a, b, c' : ''}
        />
      {:else}
        <select {name}>
          <option value="">—</option>
          {#each choices as item (item.id)}
            <option value={item.id} selected={value === item.id}
              >{item.name ?? item.label ?? item.id}</option
            >
          {/each}
        </select>
      {/if}
    </label>
  {/if}
{/each}
