import { useEffect, useState } from 'react';

import { ReactFlowState } from '../../types';
import { useStore } from '../../hooks/useStore';
import { InternalNodeUpdate } from '@xyflow/system';

const selector = (s: ReactFlowState) => s.updateNodeInternals;

export function useResizeObserver() {
  const updateNodeInternals = useStore(selector);
  const [resizeObserver] = useState(() => {
    if (typeof ResizeObserver === 'undefined') {
      return null;
    }

    const updates = new Map<string, InternalNodeUpdate>();
    let frame: number | null = null;

    return new ResizeObserver((entries: ResizeObserverEntry[]) => {
      entries.forEach((entry: ResizeObserverEntry) => {
        const id = entry.target.getAttribute('data-id') as string;
        updates.set(id, {
          id,
          nodeElement: entry.target as HTMLDivElement,
          force: true,
        });
      });

      // Defer the store write to the next frame. A synchronous write can change
      // layout during the observer callback, which makes the browser drop
      // notifications and log a "ResizeObserver loop" warning.
      if (frame === null) {
        frame = requestAnimationFrame(() => {
          frame = null;
          updateNodeInternals(updates);
          updates.clear();
        });
      }
    });
  });

  useEffect(() => {
    return () => {
      resizeObserver?.disconnect();
    };
  }, [resizeObserver]);

  return resizeObserver;
}
