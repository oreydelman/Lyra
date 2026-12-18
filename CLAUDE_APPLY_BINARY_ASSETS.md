# Apply the deferred Lyra binary icon assets

This branch was pushed through a text-only GitHub connector, so three generated binary files from the original local commit could not be included. Apply this file exactly, validate, commit the result, and then delete this instruction file in the same commit.

## 1. Generate the three files

Source image: `client/public/lyraIcon.png` (806×806 RGBA PNG).

Run from the repository root:

```bash
python3 - <<'PY'
from PIL import Image

source = Image.open("client/public/lyraIcon.png").convert("RGBA")

source.resize((180, 180), Image.LANCZOS).save(
    "client/public/apple-touch-icon.png",
    optimize=True,
)
source.resize((64, 64), Image.LANCZOS).save(
    "client/public/favicon-64.webp",
    quality=90,
    method=6,
)
source.resize((512, 512), Image.LANCZOS).save(
    "client/public/lyra-logo-512.webp",
    quality=90,
    method=6,
)
PY
```

Expected files:

- `client/public/apple-touch-icon.png` — 180×180 PNG, 32,860 bytes in the original commit, SHA-256 `c6a37297d35bb5a3464b75a20362b62165fcbe5e678ab9fb2c9f522d21acc8a6`
- `client/public/favicon-64.webp` — 64×64 WebP, 1,376 bytes in the original commit, SHA-256 `e903449ea81803d1cb574b937ac629220a91e82e29bbd987506d2c935c9d2a39`
- `client/public/lyra-logo-512.webp` — 512×512 WebP, about 15 KB in the original commit, SHA-256 `ef7564d9fea5a593bb7d9f3d8a5d41e9059bce7b709e1644b0ecdc3a8f157d33`

If encoder versions produce different hashes, keep the same source, dimensions, formats, and visual result; do not redesign the icon.

## 2. Restore the exact references

In `client/index.html`, replace:

```html
<link rel="icon" type="image/webp" href="/lyraIcon.webp" />
<link rel="apple-touch-icon" href="/lyraIcon.png" />
```

with:

```html
<link rel="icon" type="image/webp" sizes="64x64" href="/favicon-64.webp" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
```

Replace every schema logo reference to `https://lyra-il.com/lyraIcon.webp` or `${SITE_URL}/lyraIcon.webp` with the corresponding `lyra-logo-512.webp` URL in:

- `client/index.html`
- `client/src/pages/Blog/CashflowGuide/index.tsx`
- `client/src/pages/Blog/RiseUpReview/index.tsx`
- `client/src/pages/Blog/shared/articleSchemas.ts`

Search the repository for `favicon-64`, `apple-touch-icon`, and `lyra-logo-512` afterward and confirm all referenced files exist under `client/public/`.

## 3. Validate

From `client/`:

```bash
npm run build:no-prerender
npm run prerender
```

Both passed before the binary files were deferred. TypeScript had four pre-existing errors in untouched files; do not attribute those to this change.

## 4. Finish

Delete `CLAUDE_APPLY_BINARY_ASSETS.md`, then commit the three binary files, the reference changes, and the deletion together. Suggested commit message:

```text
seo: add optimized Lyra icon assets
```
