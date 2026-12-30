<script lang="ts">
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  let {
    name,
  }: {
    name:
      | 'lens'
      | 'arrow'
      | 'chevron'
      | 'back'
      | 'next'
      | 'prev'
      | 'open'
      | 'help'
      | 'list'
      | 'close'
      | 'protected'
      | 'film'
      | 'check'
  } = $props()
</script>

<span class="ico {name}" aria-hidden="true">
  {#if name === 'back' || name === 'arrow'}
    <VoyageIcon name="arrow" size={19} />
  {:else if name === 'lens' || name === 'protected' || name === 'film'}
    <VoyageIcon {name} size={22} />
  {:else}
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="1.8"
    >
      {#if name === 'list'}<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2" />
      {:else if name === 'open'}<path d="M5 19 18.5 5.5M6.5 5.5h12v12" />
      {:else if name === 'close'}<path d="M5 5l14 14m0-14L5 19" />
      {:else if name === 'help'}<circle cx="12" cy="12" r="9.25" /><path
          d="M9 9.3A3 3 0 1 1 13.7 12Q12 13 12 14.3M12 17.1v.15"
        />
      {:else if name === 'check'}<path d="m4 12 5 5 11-11" />
      {:else}<path d="m6 9 6 6 6-6" />{/if}
    </svg>
  {/if}
</span>

<style>
  .ico {
    display: inline-flex;
    flex: none;
    vertical-align: middle;
    align-items: center;
    justify-content: center;
  }
  .ico :global(svg) {
    width: 100%;
    height: 100%;
  }
  .back {
    transform: rotate(180deg);
  }
  .next {
    transform: rotate(-90deg);
  }
  .prev {
    transform: rotate(90deg);
  }
</style>
