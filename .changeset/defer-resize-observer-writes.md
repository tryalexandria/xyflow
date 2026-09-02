---
'@xyflow/react': patch
'@xyflow/svelte': patch
---

Defer store writes out of `ResizeObserver` callbacks to stop the "ResizeObserver loop completed with undelivered notifications" browser warning
