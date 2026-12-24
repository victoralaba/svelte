<script lang="ts">
  import { page } from "$app/state";
  import * as m from "#paraglide/messages.js";
  import { localizeHref } from "#paraglide/runtime.js";
</script>

<main
  class="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-4 p-6 text-center"
>
  <p class="font-mono text-sm text-muted-foreground">{page.status}</p>
  <h1 class="text-2xl font-semibold tracking-tight">{m.error_title()}</h1>
  <p class="text-sm text-muted-foreground">{page.error?.message}</p>
  <a
    href={localizeHref("/")}
    class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
  >
    {m.error_back_home()}
  </a>
</main>
