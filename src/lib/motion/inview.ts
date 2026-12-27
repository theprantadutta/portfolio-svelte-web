import type { Action } from 'svelte/action'

/**
 * Reports once whether an element starts below the visible part of the page.
 *
 * Asks an IntersectionObserver rather than getBoundingClientRect: reading a
 * position while components mount forces the browser to lay the page out in
 * the middle of hydration. The answer arrives a frame later, which nobody
 * sees, since it only matters for elements that are off screen.
 */
export const startsBelowFold = (
  node: Element,
  report: (below: boolean) => void
) => {
  const observer = new IntersectionObserver(([entry]) => {
    observer.disconnect()
    const rect = entry.boundingClientRect
    // An element inside a section the browser has not rendered yet
    // (`.defer` in app.css) has no box at all, and is further down still.
    const unrendered = rect.width === 0 && rect.height === 0
    report(
      !entry.isIntersecting && (unrendered || rect.top >= window.innerHeight)
    )
  })
  observer.observe(node)
  return () => observer.disconnect()
}

/** Calls back the first time an element comes within `rootMargin` of view. */
export const whenInView = (
  node: Element,
  enter: () => void,
  rootMargin: string
) => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      enter()
    },
    // Threshold 0, not a ratio: a ratio is measured against the element's own
    // area, so something much taller than the viewport might never reach it.
    { rootMargin, threshold: 0 }
  )
  observer.observe(node)
  return () => observer.disconnect()
}

interface InViewOptions {
  /** Called when the element starts below the fold, to rewind its entrance. */
  arm: () => void
  /** Called once, when an armed element scrolls into view. */
  enter: () => void
  rootMargin?: string
}

/**
 * Plays an entrance on scroll for an element that starts below the fold.
 *
 * For one-shot effects that are more than a fade (lane lines drawing, diff
 * blocks filling). Those components render their final state on the server
 * and are only rewound once known to be offscreen, so the prerendered page is
 * complete without JavaScript and nothing on screen is ever blanked. An
 * element already on screen plays with the page load and gets no callbacks.
 */
export const inview: Action<HTMLElement, InViewOptions> = (node, options) => {
  let stop = startsBelowFold(node, (below) => {
    if (!below) return
    options.arm()
    stop = whenInView(
      node,
      options.enter,
      options.rootMargin ?? '0px 0px -10% 0px'
    )
  })

  return { destroy: () => stop() }
}
