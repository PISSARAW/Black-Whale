<script lang="ts">
  import type { Snippet } from 'svelte'
  let { arena, children }: { arena: boolean; children: Snippet } = $props()
</script>

<footer class:arena>{@render children()}</footer>

<style>
  footer {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
    position: absolute;
    bottom: 46px;
    left: 10px;
    right: 10px;
    padding: 6px;
    border-radius: 14px;
    background: #08121bd9;
    width: fit-content;
    max-width: calc(100% - 20px);
  }
  footer :global(a) {
    display: flex;
    align-items: center;
    text-decoration: none;
  }
  footer :global(a),
  footer :global(button) {
    color: #f2e5b7;
    background: #162933;
    border: 1px solid #38505c;
    padding: 6px;
    min-width: 44px;
    min-height: 44px;
    border-radius: 8px;
    touch-action: none;
    cursor: pointer;
  }
  footer :global(button[aria-pressed='true']) {
    border-color: #edc56e;
  }
  @media (max-width: 700px) {
    footer.arena {
      flex-wrap: nowrap;
      overflow-x: auto;
      max-width: calc(100% - 88px);
      bottom: 50px;
    }
    footer.arena :global(button) {
      white-space: nowrap;
      flex: none;
    }
  }
</style>
