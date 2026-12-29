<script lang="ts">
  import { passengerPhoto } from '$lib/photos'
  import type { Archive } from '../model'
  import type { RecordNode } from './graph'
  import Crest from '../Crest.svelte'
  import Icon from '../Icon.svelte'
  let { node, data, size = 36 }: { node: RecordNode; data: Archive; size?: number } = $props()
  const group = $derived(
    node.kind === 'group' ? data.factions.find((f) => 'f:' + f.id === node.id) : undefined,
  )
  const photo = $derived(node.kind === 'person' ? passengerPhoto(node.id.slice(2)) : undefined)
  const icons = {
    question: 'search',
    object: 'board',
    scene: 'book',
    place: 'pin',
    ability: 'nen',
    fact: 'eye',
    group: 'graph',
    person: 'person',
  } as const
</script>

{#if group}<Crest faction={group} {size} />{:else}
  <span class={node.kind} style:width={size + 'px'} style:height={size + 'px'}>
    {#if photo}<img src={photo} alt="" draggable="false" />{:else}<Icon
        name={icons[node.kind]}
        size={Math.round(size * 0.54)}
      />{/if}
  </span>{/if}

<style>
  span {
    display: grid;
    place-items: center;
    flex: none;
    border-radius: 50%;
    overflow: hidden;
    color: #455e81;
    background: #e6edf7;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .ability {
    color: #87469c;
    background: #f0e5f5;
  }
  .fact {
    color: #916015;
    background: #faf0d7;
  }
  .place {
    color: #1b7566;
    background: #dcefe9;
  }
</style>
