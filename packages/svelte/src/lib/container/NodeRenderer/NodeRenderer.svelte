<script lang="ts" generics="NodeType extends Node = Node, EdgeType extends Edge = Edge">
  import { onDestroy } from 'svelte';

  import { NodeWrapper } from '$lib/components/NodeWrapper/index.js';

  import type { Node, Edge, NodeEvents } from '$lib/types/index.js';
  import type { SvelteFlowStore } from '$lib/store/types.js';

  let {
    store = $bindable(),
    nodeClickDistance,
    onnodeclick,
    onnodecontextmenu,
    onnodepointerenter,
    onnodepointermove,
    onnodepointerleave,
    onnodedrag,
    onnodedragstart,
    onnodedragstop
  }: {
    store: SvelteFlowStore<NodeType, EdgeType>;
    nodeClickDistance?: number;
  } & NodeEvents<NodeType> = $props();

  // eslint-disable-next-line svelte/prefer-svelte-reactivity
  const updates = new Map();
  let frame: number | null = null;

  const resizeObserver: ResizeObserver | null =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver((entries: ResizeObserverEntry[]) => {
          entries.forEach((entry: ResizeObserverEntry) => {
            const id = entry.target.getAttribute('data-id') as string;

            updates.set(id, {
              id,
              nodeElement: entry.target as HTMLDivElement,
              force: true
            });
          });

          // Defer the store write to the next frame. A synchronous write can
          // change layout during the observer callback, which makes the browser
          // drop notifications and log a "ResizeObserver loop" warning.
          if (frame === null) {
            frame = requestAnimationFrame(() => {
              frame = null;
              store.updateNodeInternals(updates);
              updates.clear();
            });
          }
        });

  onDestroy(() => {
    if (frame !== null) {
      cancelAnimationFrame(frame);
    }
    resizeObserver?.disconnect();
  });
</script>

<div class="svelte-flow__nodes">
  {#each store.visible.nodes.values() as node (node.id)}
    <NodeWrapper
      bind:store
      {node}
      {resizeObserver}
      {nodeClickDistance}
      {onnodeclick}
      {onnodepointerenter}
      {onnodepointermove}
      {onnodepointerleave}
      {onnodedrag}
      {onnodedragstart}
      {onnodedragstop}
      {onnodecontextmenu}
    />
  {/each}
</div>
