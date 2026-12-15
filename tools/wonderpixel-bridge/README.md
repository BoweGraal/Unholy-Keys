# WonderPixel inside the Unholy Keys art studio

The art studio's hair editor has an **Edit in WonderPixel** button. It opens WonderPixel full screen, hands it the 8-direction strip, and takes the drawing back when you choose **Export › Send to Unholy Keys**. The drawing lands as a draft you can undo; then use Save draft or Submit for approval as usual.

WonderPixel itself isn't in this repo. Build it once from its source with this bridge, then put the build in the `wonderpixel/` folder at the top of this repo. GitHub Pages then serves it at `…/Unholy-Keys/wonderpixel/`. It has to be on the same site as the art studio, because the bridge ignores messages from anywhere else.

## Build (once, then again whenever WonderPixel is updated)

You need Node 24 or newer and the WonderPixel source (`WonderPixel-source`).

1. Apply the bridge from the top of `WonderPixel-source` (the folder with `ui/` in it):
   ```
   patch -p1 < path/to/Unholy-Keys/tools/wonderpixel-bridge/unholy-keys-bridge.patch
   ```
   (or `git apply …` if the source is a git repo). This changes four files and adds one:
   - `ui/src/wonderpixel/ukbridge.ts` (new): the bridge. It only switches on when the page is opened as `?uk=1` inside a frame on the same site.
   - `ui/src/wonderpixel/main.tsx`: starts the bridge.
   - `ui/src/wonderpixel/WonderPixel.tsx`: opens the picture the studio sends as a tab.
   - `ui/src/wonderland/publishhook.ts`: lets a publisher name its Export menu item.
   - `ui/src/components/ImageEditor.tsx`: uses that name ("Send to Unholy Keys"). Wonderland Studio still says "Add to publish…".
2. Build:
   ```
   cd ui
   npm install
   npx vite build -c vite.wonderpixel.config.ts
   ```
   Add `WONDERPIXEL_GRAAL=0` in front of the build command for a build without the Graal tools. It's smaller, and hair editing doesn't need them.
3. Copy everything in `WonderPixel-source/wonderpixel/dist/` into `Unholy-Keys/wonderpixel/`, so that `wonderpixel/index.html` sits next to `art-studio.html`. Commit it and push.
   - The starter pack's community effects (`starter/community/`, about 22 MB) are optional. Delete that folder from the copy if you don't want them on the site.

## How it talks (postMessage, same site only)

| From | To | Message |
|---|---|---|
| editor | studio | `{uk:"wp-ready"}` |
| studio | editor | `{uk:"wp-open", name, png: ArrayBuffer}` |
| editor | studio | `{uk:"wp-publish", name, frames:[{width,height,data RGBA}], durations, tags}` (every frame flattened, visible layers) |
| studio | editor | `{uk:"wp-done", ok, msg}` |

**What the hair editor accepts:** one 160 × 22 picture (the strip), or 8 frames of 20 × 22, which get laid side by side in order: front, front-right, right, back-right, back, back-left, left, front-left.

**Using it for other art later:** call `wpOpen({name, png, w, h, onFrames})` in art-studio.html with your own `onFrames`.

Get the WonderPixel author's OK before putting a build on the public site.
