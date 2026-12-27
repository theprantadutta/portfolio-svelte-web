<script lang="ts">
  import Menu from '@lucide/svelte/icons/menu'
  import { onMount } from 'svelte'
  import PageGlow from '#components/chrome/PageGlow.svelte'
  import PostCard from '#components/blog/PostCard.svelte'
  import Changelog from '#components/projects/Changelog.svelte'
  import FeatureGraphic from '#components/projects/FeatureGraphic.svelte'
  import Gallery from '#components/projects/Gallery.svelte'
  import Screens from '#components/projects/Screens.svelte'
  import ScreenshotViewer from '#components/projects/ScreenshotViewer.svelte'
  import StoreBadge, {
    type StoreKind,
  } from '#components/projects/StoreBadge.svelte'
  import StrapiBlocks from '#components/StrapiBlocks.svelte'
  import WordReveal from '#components/ui/WordReveal.svelte'
  import { monthYear } from '#lib/format.js'
  import { languageColor } from '#lib/projects.js'
  import { SITE_URL } from '#lib/site.js'
  import type {
    DeveloperRole,
    FeatureFlag,
    PlatformType,
  } from '#lib/types/types.js'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const project = $derived(data.project)
  const detail = $derived(data.detail)

  // The page used to be split into tabs; links to `?tab=` still land on the
  // section that tab became. It only exists in the browser.
  onMount(() => {
    const wanted = new URL(location.href).searchParams.get('tab')

    const section = wanted && document.getElementById(wanted)
    if (!section) return

    // Phones put off laying out the README (`.defer`), and it only takes its
    // real height once near the screen. Lay it out first, or the page grows
    // after the jump and the section ends up further down.
    document
      .querySelector<HTMLElement>('.readme.defer')
      ?.style.setProperty('content-visibility', 'visible')
    section.scrollIntoView()
  })

  /**
   * The long description, split at its section headings. The first section
   * introduces the project and leads; the rest are short, and flow into
   * columns. Sub-headings split too, so one long section can fill several
   * columns; the first stays with its section's heading.
   */
  const sections = $derived.by(() => {
    type Blocks = NonNullable<typeof detail.longDescription>
    const groups: { blocks: Blocks; sub: boolean }[] = []

    for (const block of detail.longDescription ?? []) {
      const heading = block.type === 'heading'
      // The CMS starts these at level 3; under this page's h1 they are h2s.
      const shown =
        heading && block.level > 2
          ? { ...block, level: block.level - 1 }
          : block
      const sub = heading && block.level > 3
      const current = groups.at(-1)
      const underHeading =
        current?.blocks.length === 1 && current.blocks[0].type === 'heading'

      if (!current || (heading && !(sub && underHeading)))
        groups.push({ blocks: [shown], sub })
      else current.blocks.push(shown)
    }

    return groups
  })
  const lead = $derived(sections[0])
  const rest = $derived(sections.slice(1))

  // One screenshot does not make a strip: it joins the columns, unless it is
  // already the picture at the top.
  const hasStrip = $derived(
    project.screenshots.length > 1 || detail.videos.length > 0
  )
  const singleShot = $derived(
    !hasStrip && project.featureGraphic ? project.screenshots[0] : undefined
  )
  let viewer = $state<ScreenshotViewer>()

  // The space beside the introduction goes to the story, or else to the
  // changelog, which is then only a row or two.
  const logBeside = $derived(
    !data.post && data.changelog.length > 0 && data.changelog.length <= 4
  )

  const STATUS = {
    live: 'live in production',
    'in progress': 'in progress',
    planned: 'planned',
  } as const

  const KIND_LABEL = {
    mobile: 'mobile app',
    web: 'web app',
    infra: 'infrastructure',
    game: 'game',
    cli: 'cli tool',
  } as const

  const PLATFORM: Record<PlatformType, string> = {
    android: 'Android',
    ios: 'iOS',
    'android-and-ios': 'Android & iOS',
    web: 'Web',
    cloud: 'Cloud',
  }

  const ROLE: Record<DeveloperRole, string> = {
    solo: 'Solo developer',
    'small-team': 'Small team',
    'cross-functional': 'Cross-functional team',
    'feature-ownership': 'Feature owner',
    freelance: 'Freelance',
    'open-source': 'Open source',
  }

  const FEATURE: Record<FeatureFlag, string> = {
    performant: 'Performant',
    'mobile-first': 'Mobile-first',
    'cross-platform': 'Cross-platform',
    'open-source': 'Open source',
    'production-ready': 'Production-ready',
    'well-documented': 'Well documented',
    secure: 'Secure',
    'modern-ui': 'Modern UI',
    'user-centered': 'User-centered',
    'modern-dev': 'Modern tooling',
  }

  const month = (iso: string | null) =>
    iso ? monthYear(`${iso}T00:00:00Z`) : null

  // Some CMS entries end before they start; those show only the start.
  const span = $derived.by(() => {
    const start = month(detail.startDate)
    const validEnd = detail.endDate && detail.endDate >= detail.startDate

    if (project.status !== 'live') return `${start} — now`

    return validEnd ? `${start} — ${month(detail.endDate)}` : start
  })

  const links = $derived(
    [
      detail.googlePlayLink && {
        kind: 'google-play',
        href: detail.googlePlayLink,
      },
      detail.appStoreLink && { kind: 'app-store', href: detail.appStoreLink },
      detail.githubLink && { kind: 'github', href: detail.githubLink },
    ].filter(Boolean) as { kind: StoreKind; href: string }[]
  )

  const status = $derived(STATUS[project.status])
  const ogImage = $derived(`${SITE_URL}/og/projects/${project.slug}.png`)
</script>

<svelte:head>
  <title>{project.title} | Pranta Dutta</title>
  <meta name="description" content={project.description} />
  <link rel="canonical" href="{SITE_URL}/projects/{project.slug}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="{project.title} | Pranta Dutta" />
  <meta property="og:description" content={project.description} />
  <meta property="og:url" content="{SITE_URL}/projects/{project.slug}" />
  <meta property="og:image" content={ogImage} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={ogImage} />
</svelte:head>

<PageGlow
  glows={[
    { hue: 'green', width: 800, height: 500, left: 200, top: -260, drift: 1 },
  ]}
/>

<div class="container-page page">
  <header class="hero">
    <div class="intro">
      <div class="badges enter" style:--d="60ms">
        <span
          class="pill"
          style:--pill="var(--control-edge)"
          style:--pill-ink="var(--on-control)"
        >
          <i class="status-dot"></i>{status}
        </span>
        <span class="pill">{KIND_LABEL[project.kind]}</span>
      </div>
      <h1
        class="title"
        style:view-transition-name="project-title-{project.slug}"
      >
        <WordReveal text={project.title} delay={120} />
      </h1>
      <p class="about enter at-once" style:--d="240ms">{project.description}</p>

      {#if project.impactStats.length}
        <dl class="impact enter" style:--d="300ms" aria-label="Impact">
          {#each project.impactStats as stat (stat.id)}
            <div>
              <dt>{stat.label}</dt>
              <dd class:good={stat.highlight}>{stat.value}</dd>
            </div>
          {/each}
        </dl>
      {/if}

      {#if links.length}
        <ul class="links enter" style:--d="360ms">
          {#each links as link (link.href)}
            <li><StoreBadge kind={link.kind} href={link.href} /></li>
          {/each}
        </ul>
      {/if}
    </div>

    <div class="showcase enter" style:--d="300ms">
      {#if project.featureGraphic}
        <FeatureGraphic
          slug={project.slug}
          title={project.title}
          image={project.featureGraphic}
        />
      {:else}
        <Gallery
          slug={project.slug}
          title={project.title}
          screenshots={project.screenshots}
        />
      {/if}

      <section id="stack" class="anchor" aria-label="Facts and stack">
        <dl class="facts">
          <div>
            <dt>role</dt>
            <dd>{ROLE[detail.developerRole]}</dd>
          </div>
          <div>
            <dt>platform</dt>
            <dd>{PLATFORM[detail.platformType]}</dd>
          </div>
          <div>
            <dt>timeline</dt>
            <dd>{span}</dd>
          </div>
          <div>
            <dt>complexity</dt>
            <dd>
              <div
                class="meter"
                role="meter"
                aria-valuemin="1"
                aria-valuemax="5"
                aria-valuenow={detail.complexity}
                aria-label="Complexity {detail.complexity} out of 5"
              >
                {#each [1, 2, 3, 4, 5] as n (n)}
                  <span class:on={n <= detail.complexity} style:--i={n}></span>
                {/each}
              </div>
            </dd>
          </div>
        </dl>
        <ul class="chips" aria-label="Stack">
          {#each project.languages as language (language)}
            <li class="chip lang">
              <i class="dot" style:--c={languageColor(language)}></i>{language}
            </li>
          {/each}
          {#each project.stack as tag (tag)}<li class="chip">{tag}</li>{/each}
        </ul>
        {#if detail.features.length}
          <p class="qualities">
            {detail.features.map((feature) => FEATURE[feature]).join(' · ')}
          </p>
        {/if}
      </section>
    </div>
  </header>

  {#if hasStrip}
    <div id="screens" class="anchor">
      <Screens
        title={project.title}
        screenshots={project.screenshots}
        videos={detail.videos}
      />
    </div>
  {/if}

  {#if lead}
    <article class="card sheet readme defer">
      <div class="card-header">
        <Menu size={12} aria-hidden="true" /> <b>README.md</b>
      </div>
      <div class="lead" class:paired={data.post || logBeside}>
        <div class="prose">
          <StrapiBlocks content={lead.blocks} />
        </div>
        {#if data.post}
          <aside class="story">
            <h2>The story behind it</h2>
            <PostCard post={data.post} stacked />
          </aside>
        {:else if logBeside}
          <aside id="changelog" class="anchor">
            <Changelog rows={data.changelog} compact />
          </aside>
        {/if}
      </div>
      {#if rest.length || singleShot}
        <div class="columns">
          {#each rest as section, i (i)}
            <section class="prose" class:sub={section.sub}>
              <StrapiBlocks content={section.blocks} />
            </section>
          {/each}
          {#if singleShot}
            <figure id="screens" class="single anchor">
              <button
                type="button"
                onclick={() => viewer?.open(0)}
                aria-label="Open screenshot"
              >
                <img
                  src={singleShot.url}
                  srcset={singleShot.srcset}
                  sizes="(max-width: 767px) 88vw, 350px"
                  alt="{project.title} screenshot"
                  width={singleShot.width}
                  height={singleShot.height}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </figure>
          {/if}
        </div>
      {/if}
    </article>
  {/if}

  {#if data.changelog.length && !(lead && logBeside)}
    <div id="changelog" class="anchor">
      <Changelog rows={data.changelog} />
    </div>
  {/if}
</div>

{#if singleShot}
  <ScreenshotViewer
    bind:this={viewer}
    title={project.title}
    screenshots={project.screenshots}
  />
{/if}

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: 36px;
    padding-bottom: 48px;
  }

  /* Clears the sticky nav when a link lands on a section. */
  .anchor {
    scroll-margin-top: 96px;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    gap: 24px 40px;
    align-items: center;
  }

  .intro,
  .showcase {
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
  }

  .badges {
    display: flex;
    gap: 8px;
  }

  .title {
    margin: 0;
    font-size: clamp(36px, 4.7vw, 60px);
    font-weight: 700;
    letter-spacing: -0.045em;
    line-height: 1;
    text-wrap: balance;
  }

  .about {
    margin: 0;
    font-size: 16px;
    line-height: 1.6;
    color: var(--ink-2);
  }

  .impact {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 32px;
    margin: 0;
  }

  .impact div {
    display: flex;
    flex-direction: column-reverse;
  }

  .impact dd {
    margin: 0;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  .impact dd.good {
    color: var(--on-control);
  }

  .impact dt {
    font-size: 13px;
    color: var(--ink-3);
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .facts {
    display: grid;
    grid-template-columns: repeat(4, auto);
    justify-content: space-between;
    gap: 14px 20px;
    margin: 0;
  }

  .facts dt {
    margin-bottom: 4px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--ink-3);
  }

  .facts dd {
    margin: 0;
    font-size: 14.5px;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 16px 0 0;
    padding: 0;
    list-style: none;
  }

  .chips .chip {
    padding: 5px 10px;
    border-radius: 8px;
  }

  .lang {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .qualities {
    margin: 12px 0 0;
    font-size: 13px;
    color: var(--ink-3);
  }

  .meter {
    display: flex;
    width: 110px;
    padding-top: 7px;
    gap: 4px;
  }

  .meter span {
    flex: 1;
    height: 8px;
    border-radius: 4px;
    background: var(--control);
  }

  .meter span.on {
    background: var(--action);
    animation: meter-in 400ms var(--ease-out) calc(600ms + var(--i) * 60ms) both;
    transform-origin: left;
  }

  @keyframes meter-in {
    from {
      scale: 0 1;
    }
  }

  .readme {
    overflow: hidden;
    box-shadow: none;
  }

  .readme .card-header b {
    color: var(--ink);
    font-weight: 600;
  }

  .lead {
    padding: 24px 28px 28px;
  }

  .lead .prose {
    max-width: 75ch;
    font-size: 17px;
  }

  .paired {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 400px;
    gap: 40px;
    align-items: start;
  }

  .story {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .story h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }

  /* Short sections of uneven length: columns pack them without the gaps a
     grid would leave under the short ones. */
  .columns {
    columns: 3 300px;
    column-gap: 32px;
    padding: 0 28px 8px;
  }

  .columns > * {
    break-inside: avoid;
    margin: 0;
    padding: 18px 0 20px;
    border-top: 1px solid var(--row-divider);
  }

  /* Part of the section before it, so no rule between them. */
  .columns > .sub {
    padding-top: 0;
    border-top: 0;
  }

  .columns :global(h3) {
    font-size: 16px;
  }

  /* No box on dark, so nothing to inset from: line up with the page. */
  :global([data-theme='dark'])
    .readme
    :is(.lead, .columns, :global(.card-header)) {
    padding-inline: 0;
  }

  .single button {
    display: block;
    width: 100%;
    overflow: hidden;
    border-radius: 14px;
    border: 1px solid var(--border);
  }

  .single img {
    display: block;
    width: 100%;
    height: auto;
  }

  .prose {
    font-size: 15px;
    line-height: 1.65;
    color: var(--ink-body);
  }

  .prose > :global(:last-child) {
    margin-bottom: 0;
  }

  .prose :global(:is(h1, h2, h3, h4, h5, h6)) {
    margin: 1.4em 0 0.5em;
    color: var(--ink);
    font-size: 19px;
    letter-spacing: -0.015em;
    line-height: 1.3;
  }

  .prose :global(:is(h1, h2, h3, h4, h5, h6):first-child) {
    margin-top: 0;
  }

  .prose :global(p) {
    margin: 0 0 0.9em;
  }

  .prose :global(:is(ul, ol)) {
    margin: 0 0 1em;
    padding-left: 1.5em;
  }

  /* Tailwind's reset removes the markers. */
  .prose :global(ul) {
    list-style: disc;
  }

  .prose :global(ol) {
    list-style: decimal;
  }

  .prose :global(li) {
    margin: 0.3em 0;
  }

  .prose :global(li::marker) {
    color: var(--ink-4);
  }

  .prose :global(strong) {
    color: var(--ink);
  }

  .prose :global(a) {
    color: var(--on-control);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .prose :global(code) {
    padding: 2px 6px;
    border-radius: 6px;
    background: var(--control);
    font-family: var(--font-mono);
    font-size: 0.88em;
  }

  .prose :global(pre) {
    overflow-x: auto;
    padding: 14px 16px;
    border-radius: 14px;
    background: var(--code-bg);
    color: var(--code-ink);
  }

  .prose :global(pre code) {
    padding: 0;
    background: none;
  }

  .prose :global(blockquote) {
    margin: 0 0 1em;
    padding: 2px 0 2px 16px;
    border-left: 2px solid var(--action);
    color: var(--ink-2);
  }

  .prose :global(img) {
    max-width: 100%;
    height: auto;
    border-radius: 12px;
  }

  @media (max-width: 1023px) {
    .hero,
    .paired {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 767px) {
    .page {
      gap: 28px;
    }

    .facts {
      grid-template-columns: 1fr 1fr;
      justify-content: stretch;
    }

    .lead {
      padding: 18px;
      gap: 24px;
    }

    .lead .prose {
      font-size: 16px;
    }

    .columns {
      padding: 0 18px 4px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .meter span.on {
      animation: none;
    }
  }
</style>
