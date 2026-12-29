<script lang="ts">
  import { page } from '$app/state'
  import { link, locale } from '$lib/i18n'
  import { two, type File } from './model'
  import InvestigationView from './InvestigationView.svelte'
  import Icon from './Icon.svelte'
  import './desk.css'
  import './phone.css'
  let { files, chapter, max }: { files: File[]; chapter: number; max: number } = $props()
  const fr = $derived($locale === 'fr')
  const id = $derived(page.url.hash.slice(1) || page.url.searchParams.get('case'))
  const active = $derived(files.find((f) => f.key === id) ?? files[0])
  const index = $derived(files.indexOf(active))
  const url = (key: string) => $link('/war/mysteries?chapter=' + chapter + '&case=' + key)
  function reveal(node: HTMLAnchorElement, current: boolean) {
    function show(value: boolean) {
      if (!value) return
      requestAnimationFrame(() => {
        const parent = node.parentElement
        if (parent)
          parent.scrollLeft = node.offsetLeft - parent.clientWidth / 2 + node.offsetWidth / 2
      })
    }
    show(current)
    return { update: show }
  }
</script>

<div class="case-desk" data-hatsu-pass>
  {#key active}
    <InvestigationView file={active} {chapter} {max} {fr} {index} />
  {/key}
  {#if active}
    <nav class="file-tray" aria-label={fr ? 'Dossiers' : 'Cases'}>
      {#if files.length > 1}
        <a
          aria-label={fr ? 'Dossier précédent' : 'Previous case'}
          href={url(files[(index + files.length - 1) % files.length].key)}
          ><Icon name="back" size={21} /></a
        >
      {/if}
      <div class="files">
        {#each files as f, i (f.key)}
          <a
            use:reveal={active === f}
            class="index-tab"
            href={url(f.key)}
            aria-current={f === active ? 'page' : undefined}
          >
            <small>{two(i + 1)}</small><strong>{f.name}</strong>
            {#if f.resolved}<span title={fr ? 'Résolu' : 'Solved'}
                ><Icon name="check" size={15} /></span
              >{/if}
          </a>
        {/each}
      </div>
      {#if files.length > 1}
        <a
          aria-label={fr ? 'Dossier suivant' : 'Next case'}
          href={url(files[(index + 1) % files.length].key)}><Icon name="right" size={21} /></a
        >
      {/if}
    </nav>
  {/if}
</div>
