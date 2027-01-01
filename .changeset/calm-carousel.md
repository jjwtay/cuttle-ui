---
"cuttle-ui": patch
---

A carousel no longer causes the error "ResizeObserver loop completed with undelivered notifications" on a page that watches its own size, such as one in a frame that reports its height.
