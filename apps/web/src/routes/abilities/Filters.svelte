<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import Icon from '../theories/workspace/Icon.svelte'
  let {
    category = $bindable(),
    owner = $bindable(),
    categories,
    owners,
    reset,
  }: {
    category: string
    owner: string
    categories: string[]
    owners: string[]
    reset: (clear?: boolean) => void
  } = $props()
  const fr = $derived($locale === 'fr')
</script>

<div class="archive-filters">
  {#each [true, false] as kind (kind)}
    {@const value = kind ? category : owner}
    <label>
      <span
        >{value ||
          (kind ? (fr ? 'Catégorie de Nen' : 'Nen category') : fr ? 'Porteur' : 'Owner')}</span
      ><Icon name="down" size={14} />
      <select
        aria-label={kind ? $t.abilities.allCategories : $t.abilities.allOwners}
        {value}
        onchange={(e) => {
          if (kind) category = e.currentTarget.value
          else owner = e.currentTarget.value
          reset()
        }}
      >
        <option value="">{kind ? $t.abilities.allCategories : $t.abilities.allOwners}</option>
        {#each kind ? categories : owners as name (name)}<option value={name}>{name}</option>{/each}
      </select>
    </label>
  {/each}
  {#if owner || category}<button
      class="bw-small"
      aria-label={fr ? 'Effacer les filtres' : 'Clear filters'}
      onclick={() => reset(true)}><Icon name="close" size={15} /></button
    >{/if}
</div>
