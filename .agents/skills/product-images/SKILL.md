---
name: product-images
description: Render product and marketing images on the Paintacles storefront. Use whenever adding an image, gallery, hero, or product card. Covers enhanced-img for build-time assets, thumbhash placeholders for backend images, aspect ratios, LCP and lazy loading.
---

# Product images

## Which tool

| Image source | Use |
|---|---|
| Bundled in the repo (logo, hero art, editorial banners) | `@sveltejs/enhanced-img` (`<enhanced:img>`), which only processes build-time files |
| Served by the backend (product mockups, lifestyle shots) | Plain `<img>` with the backend's resized URLs (`renditions`) and a `thumbhash` placeholder |

The backend already serves resized variants. Use the sizes the API provides in `srcset`/`sizes`. Do not resize or proxy images in the frontend, and do not add an image CDN.

## Rules

- **Always reserve space**: set `width` and `height` (or an `aspect-ratio` utility) so nothing shifts when the image arrives.
- **One LCP image per page** (usually the hero or first product image): `loading="eager"` and `fetchpriority="high"`. Everything else is `loading="lazy"` with `decoding="async"`.
- Write real `sizes` values that match the layout (for example `(min-width: 1024px) 25vw, 50vw` for a 4/2 column grid).
- Alt text: describe the product or moment for content images. `alt=""` for purely decorative images. Alt text for dynamic content comes from the API or a Paraglide message.
- The API has no customer review photos today. If they are added, treat them as untrusted: never render with `{@html}` and never trust their dimensions.

## Placeholder pattern (thumbhash)

Every product image (`images[]`) and every collection `banner` and `card` carries `thumbhash`: a base64 [ThumbHash](https://evanw.github.io/thumbhash/), about 25 bytes, describing a blurred preview of the picture including its shape. See "Placeholder (`thumbhash`)" in `src/docs/api/catalog.md`.

1. Reserve the box from `width` and `height` (or the rendition's) with an `aspect-ratio`, so nothing shifts. `width` and `height` can be `null` until the image is resized; the thumbhash already carries the shape, so fall back to the ratio the layout expects.
2. Decode in the browser only, with the `thumbhash` package: `thumbHashToDataURL(Uint8Array.from(atob(image.thumbhash), (c) => c.charCodeAt(0)))` returns a small PNG data URL. Use it as the placeholder `src` or CSS background, scaled to the box.
3. Fade the real `<img>` in over it on `load` (use `onload`, and also handle an already-complete image with `img.complete`), then drop the placeholder.
4. `thumbhash` is `null` until the resize worker has run, and may stay `null`. That is normal, never an error: show a flat `bg-muted` block and the image as soon as it loads. Pictures added before the field existed fill in over later sweeps.
5. If decoding throws (bad base64), treat it as `null`. Never block rendering on it.

Build `srcset` from `renditions` (`${r.url} ${r.width}w`, WebP, smallest first) and choose real `sizes`. While `renditions` is empty use `url`.

Wrap this once in a `ProductImage.svelte` component (props: `src`, `srcset`, `sizes`, `alt`, `width`, `height`, `thumbhash`, `priority`) and use it everywhere instead of ad-hoc `<img>`. Collection `banner` and `card` use the same component.

## Shapes and adapting

- **Product pictures and collection `card` pictures are square (1:1)**, because Printify mockups usually are. Cards, tiles and the hero spotlight use a square box (`ProductImage` defaults to `1 / 1`).
- `fit="auto"` (the default) fills the box when the picture is within 25% of its shape and shows the whole picture (`contain` on the muted block) when it is far off, so an odd mockup is never cropped. Do not hand-roll `object-fit`.
- **Collection `banner` is landscape and adapts**: the box is `aspect-[4/3]` on phones, `2/1` from `sm` and `3/1` from `lg`, with `fill` and `fit="cover"` so the picture is cropped around its centre at every width. A banner that falls back to the card picture (`source: "card"`) is square and crops the most; that is expected.
- Use `ratio="natural"` only where the picture's own shape should drive the box (a gallery), and pass `fill` when the parent sets the size.

## Variants and mockups

The API returns several mockup images per colour variant. Keep a map of colour to images; changing the colour swaps the gallery without a layout jump (same aspect ratio box) and preloads the next colour's first image on hover or focus of its swatch. Never request Printify URLs directly: use only what the backend returns.

## Gallery

Use `embla-carousel-svelte` for swipe galleries. First slide is the LCP image on product pages. Thumbnails are lazy. Provide keyboard and button controls, not swipe only.
