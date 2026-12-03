'use client';

import { useEffect } from 'react';

function retainsNativeScroll(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  if (target.closest('input, textarea, select, [contenteditable], dialog, [role="dialog"]')) return true;
  for (let element: Element | null = target; element && element !== document.body; element = element.parentElement) {
    if (element.scrollHeight > element.clientHeight && /auto|scroll/.test(getComputedStyle(element).overflowY)) return true;
  }
  return false;
}

export function LandingScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let position = 0;
    let destination = 0;
    let lastTime = 0;
    const cancel = () => { cancelAnimationFrame(frame); frame = 0; };
    const maximum = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const advance = (time: number) => {
      destination = Math.min(destination, maximum());
      const remaining = destination - position;
      if (Math.abs(remaining) < 1 || document.body.style.overflow === 'hidden') {
        if (document.body.style.overflow !== 'hidden') window.scrollTo({ top: destination, behavior: 'instant' });
        frame = 0;
        return;
      }
      position += remaining * (1 - Math.exp(-Math.min(time - lastTime, 34) / 90));
      lastTime = time;
      window.scrollTo({ top: position, behavior: 'instant' });
      frame = requestAnimationFrame(advance);
    };

    const onWheel = (event: WheelEvent) => {
      // Preserve a rolagem nativa de trackpads, que costumam enviar deltas pequenos ou fracionários.
      const wheelStep = event.deltaMode === WheelEvent.DOM_DELTA_LINE ||
        (Math.abs(event.deltaY) >= 50 && [50, 100, 120].some(step => event.deltaY % step === 0));
      if (!wheelStep || reducedMotion.matches || !event.cancelable || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
        document.body.style.overflow === 'hidden' || retainsNativeScroll(event.target)) {
        cancel();
        return;
      }
      if (!frame) position = destination = window.scrollY;
      const delta = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * 24 : event.deltaY;
      destination = Math.min(maximum(), Math.max(0, destination + delta));
      event.preventDefault();
      if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(advance);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', cancel);
    window.addEventListener('pointerdown', cancel);
    window.addEventListener('hashchange', cancel);
    reducedMotion.addEventListener('change', cancel);
    return () => {
      cancel();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', cancel);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('hashchange', cancel);
      reducedMotion.removeEventListener('change', cancel);
    };
  }, []);
  return null;
}
