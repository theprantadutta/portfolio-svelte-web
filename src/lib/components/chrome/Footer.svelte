<script lang="ts">
  import { profile } from '#lib/data/profile.js'

  // Evaluated during prerender, so the year is baked in at build time. The
  // first deploy of a new year refreshes it.
  const year = new Date().getFullYear()
</script>

<footer class="container-page defer">
  <div class="inner">
    <small>&copy; {year} {profile.name}. All rights reserved.</small>
    <p>
      Built with SvelteKit, Tailwind CSS, Strapi and <span class="ai">
        AI
      </span>&nbsp;✨
    </p>
  </div>
</footer>

<style>
  .inner {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-block: 22px 28px;
    border-top: 1px solid var(--divider);
    font-family: var(--font-mono);
    /* Feather the artwork behind the two lines without a solid panel. */
    background: radial-gradient(
      ellipse 65% 75% at center,
      color-mix(in srgb, var(--bg) 68%, transparent),
      transparent
    );
    font-size: 13px;
    font-weight: 500;
    line-height: 1.5;
    text-align: center;
    color: var(--ink);
  }

  small {
    font-size: inherit;
  }

  p {
    margin: 0;
    text-wrap: balance;
  }

  .ai {
    color: var(--on-control);
    font-weight: 700;
  }
</style>
