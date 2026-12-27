<script lang="ts">
  import type { ProjectSummary } from '#lib/projects.js'

  interface Props {
    project: Pick<
      ProjectSummary,
      'featureGraphic' | 'screenshots' | 'cover' | 'kind' | 'metric'
    >
    /** The rendered width, for picking a srcset candidate. */
    sizes: string
  }

  let { project, sizes }: Props = $props()

  const shots = $derived(
    project.screenshots.length
      ? project.screenshots
      : project.cover
        ? [project.cover]
        : []
  )
  /** One image that fills the frame: the feature graphic or a wide shot. */
  const wide = $derived(
    project.featureGraphic ??
      (shots[0] && shots[0].width > shots[0].height ? shots[0] : null)
  )
  /**
   * A lone portrait image is not a gallery: for the confidential projects it
   * is a "screenshots unavailable" notice. Those show their number instead.
   */
  const phones = $derived(wide || shots.length < 2 ? [] : shots.slice(0, 3))
</script>

<!--
  A project's picture in a 1024 × 500 frame. Projects without a feature
  graphic show up to three of their real phone screenshots standing in it, or
  their headline number when they have no screenshots to show.
  Decorative: the card around it already names the project.
-->
<span class="thumb" class:phones={phones.length > 0}>
  {#if wide}
    <img
      class="wide"
      src={wide.url}
      srcset={wide.srcset}
      {sizes}
      alt=""
      width={wide.width}
      height={wide.height}
      loading="lazy"
      decoding="async"
    />
  {:else}
    {#each phones as shot (shot.url)}
      <img
        class="phone"
        src={shot.url}
        srcset={shot.srcset}
        sizes="110px"
        alt=""
        width={shot.width}
        height={shot.height}
        loading="lazy"
        decoding="async"
      />
    {:else}
      <span class="number">{project.metric ?? project.kind}</span>
    {/each}
  {/if}
</span>

<style>
  .thumb {
    display: block;
    flex: none;
    overflow: hidden;
    container-type: inline-size;
    aspect-ratio: 1024 / 500;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--control-base);
  }

  :global([data-theme='dark']) .thumb {
    background: var(--surface);
  }

  .wide {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .phones {
    display: flex;
    justify-content: center;
    gap: 5%;
    padding: 5% 8% 0;
  }

  .phone {
    flex: 0 1 28%;
    min-width: 0;
    height: auto;
    align-self: flex-start;
    border-radius: 6px 6px 0 0;
  }

  .number {
    display: grid;
    place-items: center;
    height: 100%;
    padding: 0 6px;
    text-align: center;
    font-family: var(--font-mono);
    font-size: clamp(12px, 8cqi, 26px);
    font-weight: 600;
    line-height: 1.25;
    color: var(--on-control);
  }
</style>
