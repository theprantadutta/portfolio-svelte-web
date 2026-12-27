<script lang="ts">
  import PostCard from '#components/blog/PostCard.svelte'
  import type { PostSummary } from '#components/blog/posts.js'
  import Phone from '#components/projects/Phone.svelte'
  import StoreBadge, {
    type StoreKind,
  } from '#components/projects/StoreBadge.svelte'
  import { tilt } from '#lib/motion/pointer.js'
  import { languageColor, type ProjectSummary } from '#lib/projects.js'

  interface Props {
    project: ProjectSummary
    /** A post about the project, shown under its feature graphic. */
    post?: PostSummary | null
  }

  let { project, post = null }: Props = $props()

  const shot = $derived(project.screenshots[0] ?? project.cover)

  /**
   * Up to three numbers. Authored impact stats come first; the screenshot
   * count is real data too, so it fills a free slot rather than inventing a
   * metric.
   */
  const stats = $derived(
    [
      ...project.impactStats.map((stat) => ({
        value: stat.value,
        label: stat.label,
        highlight: Boolean(stat.highlight),
      })),
      ...(project.screenshots.length
        ? [
            {
              value: String(project.screenshots.length),
              label: 'screens',
              highlight: false,
            },
          ]
        : []),
    ].slice(0, 3)
  )

  /** The store and source badges this project has links for. */
  const stores = $derived.by(() => {
    const all: [StoreKind, string | null][] = [
      ['google-play', project.links.googlePlay],
      ['app-store', project.links.appStore],
      ['github', project.links.github],
    ]
    return all.flatMap(([kind, href]) => (href ? [{ kind, href }] : []))
  })
</script>

<article
  class="pinned card sheet"
  class:framed={Boolean(project.featureGraphic)}
  aria-labelledby="pinned-title"
>
  <div class="body">
    <div class="pills">
      <span class="pill">pinned</span>
      <span class="pill">
        <i class="status-dot"></i>{project.status}
      </span>
    </div>

    <h2 id="pinned-title" class="title">
      <a
        href="/projects/{project.slug}"
        class="stretched"
        style:view-transition-name="project-title-{project.slug}"
      >
        {project.title}
      </a>
      <span class="live-m">
        <i class="status-dot"></i>{project.status}
      </span>
    </h2>

    <p class="desc">{project.description}</p>

    {#if stats.length}
      <dl class="stats">
        {#each stats as stat (stat.label)}
          <div>
            <dt>{stat.label}</dt>
            <dd class:good={stat.highlight}>{stat.value}</dd>
          </div>
        {/each}
      </dl>
    {/if}

    <div class="langs">
      {#each project.languages as language (language)}
        <span class="lang">
          <i class="dot" style:--c={languageColor(language)}></i>{language}
        </span>
      {/each}
      {#if project.stack.length}
        <span class="stack">{project.stack.slice(0, 4).join(' · ')}</span>
      {/if}
    </div>

    <div class="actions">
      <a class="btn btn-primary" href="/projects/{project.slug}">
        open case study <span class="arrow">→</span>
      </a>
      {#if project.screenshots.length}
        <a class="btn btn-outline" href="/projects/{project.slug}#screens">
          screenshots
        </a>
      {/if}
    </div>

    {#if stores.length}
      <ul class="stores" aria-label="Get {project.title}">
        {#each stores as store (store.kind)}
          <li><StoreBadge kind={store.kind} href={store.href} /></li>
        {/each}
      </ul>
    {/if}
  </div>

  {#if project.featureGraphic}
    <!-- The Play Store feature graphic, framed on the plain card at its own
         1024 × 500 shape: never cropped, nothing painted behind it. -->
    <div class="frame">
      <img
        class="graphic"
        src={project.featureGraphic.url}
        srcset={project.featureGraphic.srcset}
        sizes="(max-width: 1023px) 92vw, 620px"
        alt="{project.title} feature graphic"
        width={project.featureGraphic.width}
        height={project.featureGraphic.height}
        fetchpriority="high"
        style:view-transition-name="project-shot-{project.slug}"
      />
    </div>
    {#if post}
      <div class="post"><PostCard {post} /></div>
    {/if}
  {:else}
    <div class="panel" use:tilt>
      {#if shot}
        <div class="lean">
          <Phone
            image={shot}
            alt="{project.title} screenshot"
            width={220}
            transitionName="project-shot-{project.slug}"
            priority
          />
        </div>
      {/if}
    </div>
  {/if}
</article>

<style>
  .pinned {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 420px;
    overflow: hidden;
    border-radius: 20px;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 30px;
  }

  .pills {
    --pill: var(--control-edge);
    --pill-ink: var(--on-control);
    display: flex;
    gap: 8px;
  }

  .title {
    margin: 0;
    font-size: 40px;
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.1;
  }

  /* The title link covers the whole card; the buttons sit above it. */
  .stretched::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
  }

  .stretched {
    display: inline-block;
  }

  .live-m {
    color: var(--on-control);
    display: none;
  }

  .desc {
    margin: 0;
    max-width: 520px;
    font-size: 16px;
    line-height: 1.6;
    color: var(--ink-2);
  }

  .stats {
    display: flex;
    gap: 28px;
    margin: 0;
    font-family: var(--font-mono);
  }

  .stats div {
    display: flex;
    flex-direction: column-reverse;
  }

  .stats dd {
    margin: 0;
    font-size: 28px;
    font-weight: 600;
    line-height: 1.25;
  }

  .stats dd.good {
    color: var(--on-control);
  }

  .stats dt {
    font-size: 12px;
    color: var(--ink-3);
  }

  .langs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 14px;
    margin-top: auto;
    font-size: 13px;
    color: var(--ink-2);
  }

  .lang {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .actions {
    position: relative;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .actions .btn {
    padding: 12px 18px;
  }

  /* Above the stretched title link, like the buttons. */
  .stores {
    position: relative;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* Real screenshots are full-length, so the phone hangs from the top and
     the card's own height (set by the text column) crops it, the way the
     design's shot runs off the bottom edge. */
  .panel {
    position: relative;
    min-height: 340px;
    overflow: hidden;
    background: linear-gradient(160deg, var(--panel-a), var(--panel-b));
    perspective: 1000px;
  }

  /* Leans toward the pointer (MOTION §4), driven by the tilt action. */
  .lean {
    position: absolute;
    top: 30px;
    left: 50%;
    translate: -50% 0;
    display: flex;
    transform: translateY(var(--lift, 0px)) rotateX(var(--rx, 0deg))
      rotateY(var(--ry, 0deg));
    transform-origin: 50% 100%;
    transition: transform 450ms var(--ease-out);
  }

  /* Framed showcase: the feature graphic on the left of a plain card, at
     its own shape, with the text beside it. Both sides start and end on the
     same lines: the post grows to meet the end of the text. */
  .pinned.framed {
    --pad: 26px;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    grid-template-areas:
      'frame body'
      'post body';
    gap: 16px 36px;
    padding: var(--pad);
    overflow: visible;
  }

  /* No box on dark, so nothing to inset from: line up with the page. */
  :global([data-theme='dark']) .pinned.framed {
    --pad: 0px;
    border-width: 0;
  }

  .framed .body {
    grid-area: body;
    padding: 0;
  }

  .frame {
    grid-area: frame;
  }

  /* Above the stretched title link, like the buttons. */
  .post {
    grid-area: post;
    position: relative;
    z-index: 2;
  }

  @media (min-width: 1024px) {
    .post :global(.card) {
      grid-template-columns: 232px minmax(0, 1fr);
      height: 100%;
    }
  }

  .graphic {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 1024 / 500;
    object-fit: cover;
    border-radius: 16px;
    border: 1px solid var(--border);
    box-shadow:
      0 28px 56px -32px rgb(0 0 0 / 0.55),
      0 2px 8px -2px rgb(0 0 0 / 0.12);
    transition:
      translate var(--dur-3) var(--ease-out),
      box-shadow var(--dur-3) var(--ease-out);
  }

  @media (hover: hover) {
    .pinned.framed:hover .graphic {
      translate: 0 -4px;
      box-shadow:
        0 36px 64px -32px rgb(0 0 0 / 0.6),
        0 2px 8px -2px rgb(0 0 0 / 0.12);
    }
  }

  @media (max-width: 1023px) {
    .pinned {
      grid-template-columns: minmax(0, 1fr) 320px;
    }

    /* Tablets and phones: the graphic stacks on top at full width. */
    .pinned.framed {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: none;
      grid-template-areas: 'frame' 'body' 'post';
    }
  }

  /* Phones: the panel moves on top and the card keeps only the essentials. */
  @media (max-width: 767px) {
    .pinned {
      grid-template-columns: minmax(0, 1fr);
    }

    .panel {
      order: -1;
      height: 200px;
      min-height: 0;
    }

    .lean {
      top: 18px;
    }

    .pinned.framed {
      --pad: 14px;
    }

    .graphic {
      border-radius: 12px;
    }

    .panel :global(.phone) {
      width: 140px !important;
      border-width: 5px;
      border-radius: 18px 18px 0 0;
    }

    .body {
      gap: 8px;
      padding: 16px;
    }

    .pills,
    .stats,
    .langs,
    .actions {
      display: none;
    }

    .title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 22px;
      letter-spacing: -0.03em;
    }

    .live-m {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 400;
      letter-spacing: 0;
    }

    .desc {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      overflow: hidden;
      font-size: 14px;
      line-height: 1.5;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .lean {
      transition: none;
    }
  }
</style>
