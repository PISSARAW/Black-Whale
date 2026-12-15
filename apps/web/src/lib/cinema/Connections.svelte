<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { Film } from './catalog'
  import type { connections } from './links'
  let { film, items }: { film: Film; items: ReturnType<typeof connections> } = $props()
</script>

<h2>{$locale === 'fr' ? 'Autour de la vidéo' : 'Explore the video'}</h2>
<ul class="cinema-cast">
  {#each film.cast as character (character.id)}
    <li><a href={$link('/characters/' + character.id)}>{character.name} ↗</a></li>
  {/each}
  {#each items as item (item.path)}
    <li><a href={$link(item.path)}>{item[$locale]} ↗</a></li>
  {/each}
</ul>
