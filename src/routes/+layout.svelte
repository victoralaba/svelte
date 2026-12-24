<script lang="ts">
  import "./layout.css";
  import { QueryClientProvider } from "@tanstack/svelte-query";
  import { ModeWatcher } from "mode-watcher";
  import { onMount } from "svelte";
  import { Toaster } from "svelte-sonner";
  import { createQueryClient } from "#lib/query/client.ts";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  // One cache per page load: this runs per request during SSR, so nothing leaks across users.
  const queryClient = createQueryClient();

  // Marks the document as interactive so tests know client hydration has completed.
  onMount(() => {
    document.documentElement.dataset.hydrated = "";
  });
</script>

<Toaster />

<QueryClientProvider client={queryClient}>
  {@render children()}
</QueryClientProvider>

<!-- Placed last so its inline theme script lands after page metadata in <head>. -->
<ModeWatcher />
