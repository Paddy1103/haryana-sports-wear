let lockCount = 0;
let savedScrollY = 0;

/**
 * Reference-counted body scroll lock that prevents mobile background
 * scroll chaining and viewport jumps while drawers or modals are open.
 */
export function acquireBodyScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  lockCount += 1;
  if (lockCount === 1) {
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    const body = document.body;
    const docEl = document.documentElement;
    const scrollbarGap = window.innerWidth - docEl.clientWidth;

    docEl.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = `-${savedScrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    if (scrollbarGap > 0) {
      body.style.paddingRight = `${scrollbarGap}px`;
    }
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      const body = document.body;
      const docEl = document.documentElement;
      docEl.style.overscrollBehavior = '';
      body.style.position = '';
      body.style.top = '';
      body.style.left = '';
      body.style.right = '';
      body.style.width = '';
      body.style.overflow = '';
      body.style.paddingRight = '';
      window.scrollTo({ top: savedScrollY, behavior: 'instant' });
    }
  };
}
