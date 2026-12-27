import type { Action } from 'svelte/action'

import { startsBelowFold, whenInView } from './inview.js'

interface RevealOptions {
  /** Stagger the element's children instead of fading the element itself. */
  stagger?: boolean
  /** Extra delay in ms before the reveal starts. */
  delay?: number
}

/**
 * Fades an element up 16px the first time it scrolls into view (MOTION §5).
 *
 * Only elements that start below the fold are armed (hidden). Anything
 * already on screen at mount is left alone, so a reveal can never blank out
 * what the reader is looking at, and without JavaScript nothing is armed at
 * all. The keyframes live in app.css under [data-reveal].
 */
export const reveal: Action<HTMLElement, RevealOptions | undefined> = (
  node,
  options
) => {
  let stop = startsBelowFold(node, (below) => {
    if (!below) return

    if (options?.stagger) {
      node.dataset.stagger = ''
      Array.from(node.children).forEach((child, i) =>
        (child as HTMLElement).style.setProperty('--i', String(i))
      )
    }
    if (options?.delay) node.style.setProperty('--d', `${options.delay}ms`)

    node.dataset.reveal = 'armed'
    stop = whenInView(
      node,
      () => (node.dataset.reveal = 'in'),
      '0px 0px -8% 0px'
    )
  })

  return { destroy: () => stop() }
}
