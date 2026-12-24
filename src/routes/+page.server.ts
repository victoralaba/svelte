import { fail } from "@sveltejs/kit";
import { message, superValidate } from "sveltekit-superforms";
import { zod4 } from "sveltekit-superforms/adapters";
import { z } from "zod";
import * as m from "#paraglide/messages.js";
import type { Actions, PageServerLoad } from "./$types";

const exampleSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
});

export const load: PageServerLoad = async () => {
  const form = await superValidate(zod4(exampleSchema));
  return { form };
};

export const actions: Actions = {
  default: async ({ request }) => {
    const form = await superValidate(request, zod4(exampleSchema));
    if (!form.valid) {
      return fail(400, { form });
    }
    return message(form, m.form_success({ name: form.data.name, email: form.data.email }));
  },
};
