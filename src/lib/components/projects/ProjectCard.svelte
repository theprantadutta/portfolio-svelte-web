<script lang="ts">
  import ProjectThumb from '#components/projects/ProjectThumb.svelte'
  import { spotlight } from '#lib/motion/pointer.js'
  import { languageColor, type ProjectSummary } from '#lib/projects.js'

  interface Props {
    project: ProjectSummary
    /** The smaller card, for the long grouped lists. */
    compact?: boolean
  }

  let { project, compact = false }: Props = $props()

  const language = $derived(project.languages[0])
</script>

<!-- One repo in the grid: picture, slug, kind, description, footer. -->
<a
  class="card lift spotlight repo"
  class:compact
  href="/projects/{project.slug}"
  use:spotlight
  data-sveltekit-preload-data="hover"
>
  <ProjectThumb
    {project}
    sizes={compact
      ? '(max-width: 767px) 120px, (max-width: 1023px) 45vw, 270px'
      : '(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 360px'}
  />
  <span class="text">
    <span class="top">
      <span class="slug">{project.slug}</span>
      <span class="kind">{project.kind}</span>
      {#if project.metric}
        <span class="metric metric-m">{project.metric}</span>
      {/if}
    </span>
    <span class="desc">{project.description}</span>
    <span class="foot">
      {#if language}
        <span class="lang">
          <i class="dot" style:--c={languageColor(language)}></i>{language}
        </span>
      {/if}
      {#if project.metric}
        <span class="metric">{project.metric}</span>
      {:else if project.status !== 'live'}
        <span class="status">{project.status}</span>
      {/if}
      <span class="year">{project.year}</span>
    </span>
  </span>
</a>

<style>
  .repo {
    display: flex;
    flex-direction: column;
    gap: 14px;
    height: 100%;
    padding: 10px;
  }

  .text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    padding: 0 8px 8px;
  }

  .compact {
    gap: 10px;
    padding: 8px;
  }

  .compact .text {
    gap: 5px;
    padding: 0 6px 6px;
  }

  /* The group's heading already says the kind. */
  .compact .kind {
    display: none;
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .slug {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-mono);
    font-size: 15px;
    font-weight: 600;
    color: var(--on-control);
  }

  .kind {
    flex: none;
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px solid var(--control-edge);
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--ink-3);
  }

  .desc {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
    min-height: 3em;
    font-size: 15px;
    line-height: 1.5;
    color: var(--ink-2);
  }

  .compact .desc {
    font-size: 13.5px;
  }

  .foot {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: auto;
    padding-top: 4px;
    font-size: 13px;
    color: var(--ink-2);
  }

  .lang {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .metric,
  .status {
    font-family: var(--font-mono);
    font-weight: 600;
    color: var(--on-control);
  }

  .status {
    font-weight: 400;
    color: var(--ink-2);
  }

  .metric-m {
    display: none;
  }

  .year {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--ink-4);
  }

  .compact .foot {
    gap: 10px;
    font-size: 12px;
  }

  /* Phones: the long lists become rows with the picture on the left. */
  @media (max-width: 767px) {
    .compact {
      display: grid;
      grid-template-columns: 116px minmax(0, 1fr);
      gap: 12px;
      align-items: center;
    }

    .compact .text {
      padding: 0 4px 0 0;
    }

    .compact .desc {
      min-height: 0;
    }

    .compact .foot {
      display: none;
    }

    .compact .metric-m {
      display: inline;
      font-size: 12px;
    }
  }
</style>
