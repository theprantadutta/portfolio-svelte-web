<script lang="ts">
  import { onMount } from 'svelte'

  import { fullDate, relativeDate } from '#lib/format.js'

  let { date }: { date: string } = $props()

  /**
   * "2 days ago" for a date. The prerendered page can only know the build
   * date, so it prints the absolute date and the browser swaps in the
   * relative wording once it knows what today is.
   */
  const absolute = $derived(fullDate(date))

  let relative = $state<string | null>(null)

  onMount(() => {
    relative = relativeDate(date)
  })
</script>

<time datetime={date} title={absolute}>{relative ?? absolute}</time>
