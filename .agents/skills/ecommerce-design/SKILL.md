---
name: ecommerce-design
description: Design and build Paintacles storefront pages and components (home, collections, product, cart, checkout, account). Use for any UI work on this site. Covers brand voice, palette usage, layout patterns, imagery direction, and what to avoid. Storefront pages are image-led and scannable, never document-like.
---

# Paintacles storefront design

## Brand

Paintacles is about creating memories with loved ones and owning the moment. The owner creates original, seasonal designs that are sold as finished products (blankets, prints, apparel, mugs, ornaments and similar). Customers browse and buy; they do not upload photos or customise. The design itself is the hero. Tone: warm, intimate, confident, a little editorial. Never clinical, never corporate.

- **Never say "print on demand" and never mention Printify** in customer-facing copy, UI, or metadata. They appear only in the Terms of Service. Talk about "designs", "made for you", "your moment".
- Copy lives in Paraglide messages (`messages/en.json`, English only for now). Never hardcode strings.
- The mark has five arms radiating from a centre. Use it as a motif sparingly: loader, empty states, section dividers, a hover flourish. Never as wallpaper.

## Tokens (see `src/routes/layout.css`)

Use semantic tokens (`bg-background`, `text-foreground`, `bg-surface`, `border-border`, `bg-primary`, `bg-accent`, `text-muted-foreground`), never raw palette values in components.

- Cream `#f4f1ec` is the page ground. Ink `#1e1d1c` is the dark ground. Navy `#2e3a59` carries primary buttons and headings. Amber `#db7c0c` is the highlight: badges, price flashes, small accents, focus of a hero. Ocean `#055c9d` is for focus rings and links only.
- Contrast rules: white on navy is fine. **Amber always takes ink text, never white.** Do not use amber for body-size text on cream.
- Fonts: Fraunces (`font-display`) for headings and editorial moments, Hanken Grotesk (`font-sans`) for UI, prices, and body. Do not introduce other fonts.
- Light and dark both ship. Test both. Dark is warm ink, not pure black.

## Layout principles

Storefront pages are visual and scannable. They are not articles.

Pick containers from the **UI patterns table in the root `AGENTS.md`** (structural → inline → floating → notifications → mobile). The decisions below are the storefront-specific applications and override the table where they are more specific.

- Imagery leads: full-bleed or large-radius (`rounded-card`) photo blocks, with short overlaid or adjacent copy. A page should read in a one-second glance.
- Dense, even product grids: 2 columns on mobile, 3 on tablet, 4 on desktop. Constant gap, constant aspect ratio per grid.
- Mobile first. Sticky header with search and cart count; thumb-reach actions at the bottom (sticky add-to-cart bar on product pages).
- Text blocks stay short (a headline, one line, one button). No centred long-form paragraphs, no heading plus paragraph stacks, no `prose` on commerce pages.
- Cart is a drawer or sheet, filters are a bottom sheet on mobile. Use `bits-ui` Dialog/Sheet primitives.
- Every image box reserves its aspect ratio. No layout shift.

## Expressive vs predictable

- **Expressive** (home, collections, seasonal landing, gift guides): asymmetric image compositions, overlapping cards, oversized Fraunces headings, scroll reveals with `motion`, seasonal colour washes derived from the palette.
- **Predictable** (product detail, cart, checkout, account, forms): conventional layouts and standard controls. Novelty here costs conversions.

## Home page order

Announcement bar, header, hero (a real moment, product visible, one headline, one shopping CTA), occasion tiles, product rails, "how it works" (find a design, choose your piece, delivered), editorial story banner about the designs, social proof with ratings and review quotes (the API has no customer photos), footer.

## Product page

Products are Printify catalog items carrying one of the owner's designs, delivered by the backend API as a product with variants (size, colour) and mockup images.

- Gallery first: large primary image, thumbnails, zoom. Selecting a colour swaps the gallery to that colour's mockups; keep the selected index stable when it can.
- Variant picker: size and colour as clear controls with visible out-of-stock and unavailable states. Show a size guide link for apparel.
- Price, variant picker, a short delivery note, and the add-to-cart button stay above the fold on mobile (sticky add-to-cart bar).
- Be honest about timing: items are made after ordering. The API has no delivery date. The product page shows fixed "made for you, ships in about N days" copy; the signed-in cart and checkout show the real shipping price and `production_days` from `POST /orders/quote` (production time only, not transit).
- Browse by season or occasion through collections (`/catalog/collections`). The API has no "design" object and a public product does not list its collections, so do not build "also in this design". The product page uses recommendations, labelled by `reason.source` ("Often bought together", "You may also like").
- Mockups are generated, so mix them with lifestyle photography where available. Never crop a mockup in a way that cuts off the artwork.

## Imagery direction

Real people, real homes, warm natural light, hands holding the product, candid over posed. One consistent colour grade across a page. Printify mockups are the baseline product imagery; lifestyle photos add warmth on home and landing pages. Placeholder images use `PlaceholderImage`, are plainly labelled, and are replaced before launch.

## Components

- Variants with `tailwind-variants`, class merging with `tailwind-merge`, primitives from `bits-ui`, icons from `@lucide/svelte`, toasts from `svelte-sonner`.
- Money is formatted with `dinero.js` and the active locale. Never concatenate currency symbols by hand.
- Loading: use the `Spinner` brand component for blocking waits, skeletons for lists, and the image's `thumbhash` in a reserved box for images (see `product-images`).
- Motion: one orchestrated entrance per page, subtle hover lifts on cards. Respect `prefers-reduced-motion` (the base layer already does).

## Avoid

Generic gradients and glassmorphism, stock-looking hero copy, centred document layouts, tiny tap targets (< 44px), amber text on cream, auto-playing carousels without controls, popups on first paint.
