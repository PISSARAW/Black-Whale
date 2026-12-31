<script lang="ts">
  import { locale, theoryEdition } from '$lib/i18n'
  import { foldSearch } from '@black-whale/archive/search/text'
  import type { PageData } from './$types'
  let {
    choices,
    name,
    selected = $bindable(),
    other,
  }: { choices: PageData['choices']; name: string; selected: string; other: string } = $props()
  const fr = $derived($locale === 'fr')
  let query = $state('')
  const options = $derived(
    choices.filter(
      (c) =>
        c.id !== other &&
        foldSearch(c.id + ' ' + c.title[$locale] + ' ' + c.author).includes(foldSearch(query)),
    ),
  )
  const current = $derived(choices.find((c) => c.id === selected))
</script>

<div class="picker">
  <label
    >{fr ? 'Rechercher' : 'Search'} · {name.toUpperCase()}
    <input
      type="search"
      bind:value={query}
      placeholder={$theoryEdition === 'zh'
        ? '標題、作者或 ID'
        : $theoryEdition === 'ko'
          ? '제목, 작성자 또는 ID'
          : $theoryEdition === 'de'
            ? 'Titel, Autor oder ID'
            : $theoryEdition === 'it'
              ? 'Titolo, autore o ID'
              : $theoryEdition === 'id'
                ? 'Judul, penulis, atau ID'
                : $theoryEdition === 'ar'
                  ? 'العنوان أو المؤلف أو المعرّف'
                  : fr
                    ? 'Titre, auteur ou identifiant'
                    : 'Title, author or ID'}
    />
  </label>
  <label
    >{fr ? 'Théorie' : 'Theory'}
    {name.toUpperCase()} · {options.length}
    <select {name} bind:value={selected} onchange={() => (query = '')}>
      {#if current && !options.includes(current)}
        <option value={current.id}>{current.title[$locale]}</option>
      {/if}
      {#each options as choice (choice.id)}
        <option value={choice.id}>{choice.title[$locale]} · {choice.author}</option>
      {/each}
    </select>
  </label>
  {#if query}
    <div class="matches">
      {#each options.slice(0, 4) as choice (choice.id)}
        <button
          type="button"
          onclick={() => {
            selected = choice.id
            query = ''
          }}>{choice.title[$locale]} · {choice.author}</button
        >
      {:else}
        <span role="status"
          >{fr ? 'Aucun résultat. Sélection conservée.' : 'No results. Selection unchanged.'}</span
        >
      {/each}
    </div>
  {/if}
</div>

<style>
  .picker {
    min-width: 0;
    display: grid;
    gap: 0.45rem;
    align-self: start;
  }
  .matches {
    display: grid;
    gap: 0.3rem;
  }
  .matches button {
    height: auto;
    white-space: normal;
    text-align: left;
    background: transparent;
    color: var(--text-primary);
    padding: 0.5rem;
    font-size: 0.88rem;
  }
  .matches button:hover {
    border-color: var(--accent-gold-bright);
  }
  @media (max-width: 760px) {
    .picker {
      grid-column: 1/-1;
    }
  }
</style>
