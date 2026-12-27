<script lang="ts">
  import type { Snippet } from 'svelte'
  import { onMount } from 'svelte'
  import { afterNavigate, onNavigate } from '$app/navigation'
  import { page } from '$app/state'
  import '../app.css'

  // Imported for their built URLs so the preload hints below can name the
  // fingerprinted files.
  import geistUrl from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'

  import geistMonoUrl from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?url'
  import Footer from '#components/chrome/Footer.svelte'
  import Nav from '#components/chrome/Nav.svelte'
  import NavProgress from '#components/chrome/NavProgress.svelte'
  import Toaster from '#components/chrome/Toaster.svelte'
  import StructuredData from '#components/StructuredData.svelte'
  import { setThemeState } from '#lib/context/theme.svelte.js'
  import { ui } from '#lib/context/ui.svelte.js'
  import { prefersReducedMotion } from '#lib/motion/index.js'
  import { siteIndex } from '#lib/site-index.svelte.js'
  import { startSmoothScroll } from '#lib/smooth-scroll.js'

  let { children }: { children: Snippet } = $props()

  setThemeState()

  /**
   * The palette and the mobile menu are only needed once someone opens them,
   * so they stay out of the code every page evaluates on load. They are
   * fetched when the page goes idle (or the moment one is opened first), so
   * opening still feels instant.
   */
  type Lazy = typeof import('#components/chrome/CommandPalette.svelte').default

  let CommandPalette = $state<Lazy | null>(null)
  let MobileMenu = $state<Lazy | null>(null)

  const loadOverlays = () =>
    Promise.all([
      import('#components/chrome/CommandPalette.svelte'),
      import('#components/chrome/MobileMenu.svelte'),
    ]).then(([palette, menu]) => {
      CommandPalette = palette.default
      MobileMenu = menu.default
    })

  $effect(() => {
    if ((ui.paletteOpen || ui.menuOpen) && !CommandPalette) loadOverlays()
  })

  onMount(() => {
    let stop = () => {}

    startSmoothScroll().then((cleanup) => (stop = cleanup))

    // Warm the overlays and the search index once the page is idle, so the
    // palette and the mobile menu's counts are instant when first opened.
    const idle =
      window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1500))
    idle(() => {
      loadOverlays()
      siteIndex.load().catch(() => {})
    })

    return () => stop()
  })

  /**
   * Route changes run through the View Transitions API where it exists
   * (MOTION §3): the old page fades out over 160ms while the new one plays
   * its own entrances, and anything sharing a view-transition-name (project
   * screenshots and titles, blog covers and titles, the nav avatar) morphs
   * between the two. Query-string changes (filters, search) are not page
   * changes and skip it.
   */
  onNavigate((navigation) => {
    if (navigation.shallow && navigation.type === 'goto') return
    if (!document.startViewTransition || prefersReducedMotion.current) return
    if (navigation.from?.url.pathname === navigation.to?.url.pathname) return

    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve()
        await navigation.complete
      })
    })
  })

  afterNavigate(({ shallow, type }) => {
    if (shallow && type === 'goto') return

    ui.closeMenu()
    ui.closePalette()
  })

  const isTyping = (target: EventTarget | null) =>
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

  /** ⌘K / Ctrl+K anywhere, or `/` when not typing (the blog uses `/` itself). */
  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      if (ui.paletteOpen) ui.closePalette()
      else ui.openPalette()
      return
    }

    if (
      event.key === '/' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !isTyping(event.target) &&
      !ui.paletteOpen &&
      page.route.id !== '/blogs'
    ) {
      event.preventDefault()
      ui.openPalette()
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<svelte:head>
  <!--
    Preload both faces: Geist sets every headline and Geist Mono the nav, so
    both are above the fold on every page. Without the hints the browser only
    discovers them after app.css has parsed. `crossorigin` is required even
    same-origin, or the font is fetched twice.
  -->
  <link
    rel="preload"
    href={geistUrl}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
  <link
    rel="preload"
    href={geistMonoUrl}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />

  <meta name="author" content="Pranta Dutta" />
  <meta name="creator" content="Pranta Dutta" />
  <meta
    name="robots"
    content="index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1"
  />
  <meta property="og:site_name" content="Pranta Dutta" />
  <meta property="og:locale" content="en_US" />
</svelte:head>

<div class="app">
  <div class="landscape" aria-hidden="true"></div>
  <a class="skip" href="#main">Skip to content</a>

  <NavProgress />
  <Nav />

  <main id="main" tabindex="-1">
    {@render children()}
  </main>

  <Footer />

  {#if MobileMenu}
    <MobileMenu />
  {/if}

  {#if CommandPalette}
    <CommandPalette />
  {/if}

  <Toaster />
</div>

<StructuredData />

<style>
  /* A column, so a short page still puts the footer at the bottom. */
  .app {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    overflow-x: clip;
  }

  /* Keep the horizon in view on long pages without stretching the artwork. */
  .landscape {
    /* How much of the painting shows behind the text column. */
    --behind-text: 13%;

    position: fixed;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    background: url('../lib/assets/hills-day.webp') center bottom / cover
      no-repeat;
    /* Let the painting show most clearly in the margins around the text. */
    mask-image: linear-gradient(
      to right,
      black,
      rgb(0 0 0 / var(--behind-text))
        max(var(--gutter), 50% - var(--container) / 2),
      rgb(0 0 0 / var(--behind-text))
        min(100% - var(--gutter), 50% + var(--container) / 2),
      black
    );
  }

  :global([data-theme='dark']) .landscape {
    /* Lit huts stand out on dark, so this stays fainter than in light. */
    --behind-text: 7%;

    background-image: url('../lib/assets/hills-night.webp');
    /* Calm enough for text to sit straight on the page, without a box. */
    filter: saturate(0.45) brightness(0.75);
  }

  /* On dark, a fade that ends at the text column reads as a hard line, so it
     eases out and finishes a little way inside the column. */
  @media (min-width: 1024px) {
    :global([data-theme='dark']) .landscape {
      --edge: max(var(--gutter), 50% - var(--container) / 2);

      mask-image: linear-gradient(
        to right,
        black,
        rgb(0 0 0 / 76%) calc(var(--edge) * 0.35),
        rgb(0 0 0 / 48%) calc(var(--edge) * 0.7),
        rgb(0 0 0 / 27%) calc(var(--edge)),
        rgb(0 0 0 / 14%) calc(var(--edge) + 70px),
        rgb(0 0 0 / var(--behind-text)) calc(var(--edge) + 180px),
        rgb(0 0 0 / var(--behind-text)) calc(100% - (var(--edge) + 180px)),
        rgb(0 0 0 / 14%) calc(100% - (var(--edge) + 70px)),
        rgb(0 0 0 / 27%) calc(100% - (var(--edge))),
        rgb(0 0 0 / 48%) calc(100% - (var(--edge) * 0.7)),
        rgb(0 0 0 / 76%) calc(100% - (var(--edge) * 0.35)),
        black
      );
    }
  }

  @media (max-width: 1023px) {
    .landscape {
      background-position: 64% bottom;
      mask-image: linear-gradient(
        rgb(0 0 0 / 24%),
        rgb(0 0 0 / 18%) 45%,
        rgb(0 0 0 / 25%) 85%,
        rgb(0 0 0 / 24%)
      );
    }

    /* The text spans the whole screen here, so there are no clear margins. */
    :global([data-theme='dark']) .landscape {
      opacity: 0.35;
    }
  }

  /* Upright phones only ever show a narrow strip of the painting, so they get
     a crop of it. The crop starts at 64% of what it leaves out, which keeps
     `background-position: 64%` on exactly the same spot as the full one. */
  @media (max-width: 767px) and (max-aspect-ratio: 9/10) {
    .landscape {
      background-image: url('../lib/assets/hills-day-phone.webp');
    }

    :global([data-theme='dark']) .landscape {
      background-image: url('../lib/assets/hills-night-phone.webp');
    }
  }

  main {
    flex: 1;
    padding-top: 16px;
    outline: none;
  }

  .skip {
    position: fixed;
    z-index: 100;
    top: 8px;
    left: 8px;
    padding: 10px 14px;
    border-radius: 10px;
    background: var(--action);
    color: var(--on-action);
    font-family: var(--font-mono);
    font-size: 13px;
    translate: 0 -200%;
  }

  .skip:focus {
    translate: none;
  }

  @media (max-width: 1023px) {
    main {
      padding-top: 8px;
    }
  }
</style>
