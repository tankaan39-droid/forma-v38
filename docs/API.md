# Integration reference

## Geometry

`garment(style, bands)` loads one of two fixed blocks and calls the same tailoring function as the editor. The style defaults to crew. Available styles are crew, v, notch, overlap, lace, polo, open-polo, zip-polo, henley and mandarin. Omit bands for a jersey. Use plain, single or double to add shorts and socks.

`FitView.load('crew')` and `FitView.load('v')` return cached blocks. Treat them as immutable. `tailorBlock(base, style)` returns a tailored block. `completeKit(shirt, bands)` adds the kit. Prefer the garment helper for the correct base selection.

Each base block contains 35,322 vertices and 68,188 triangles. A block holds an interleaved Float32Array named p, an unsigned 16-bit index array named index and vertex count n. Each vertex has eleven entries, in order XYZ, normal XYZ, U and V in editor coordinates, back-face flag, part ID and detail. Block loading requires fetch, Response and DecompressionStream. Keep the two known files under your control. The original loader expects trusted input.

## Projection and rendering

Use `FitView.create(canvas)` with an HTML canvas mounted at a nonzero CSS size. The gpu flag reports whether a WebGL context was acquired. A software rasterizer uses the same projection if WebGL is unavailable. After block(mesh), assign front and back with texture(0, canvas) and texture(1, canvas). For a full kit, assign shorts with slots 2 and 3 as well. The renderer waits for all required textures.

The V38 editor first draws each rectangular print onto a square texture. Use `sheet(source, 1024)` to follow that convention. An existing HTML canvas, image or bitmap can be passed. For large textures check device limits before choosing 2048. Remote artwork requires origin-clean canvas access. Never pass raw rectangular art directly to the legacy texture method.

Use `draw(view, look, fast, output)` after painting textures or changing the camera. Angle and pitch use radians. Use 0 for front and Math.PI for back. Zoom 1 is the default framing. Set fast while dragging and redraw at full quality on release. Override output with integer width and height for a fixed drawing buffer. Fit options are slim, regular and loose. Lighting options are soft, studio and contrast. Supply six-digit hexadecimal values for base, sleeve, collar and liningColor. Shorts and socks can use shortsBase, sockBase and sockTrim.

After draw, call `pick(x,y)` with pointer coordinates relative to the canvas in CSS pixels. A printable surface returns its face and artwork coordinates. Empty space and non-printable surfaces return null. The application decides what to place there. Release clears the renderer's working state. The host owns canvas removal, listeners and context recovery.

## Artwork utilities

| Export | Use |
| --- | --- |
| PATTERNS and patternMask | Inspect the original IDs and Turkish labels. Evaluate a mask in centered pattern coordinates. A scale of 90 is neutral. |
| ArtworkCore | Resolve face keys and layer order. Move one layer without mutating the input array. |
| LogoAlignment | Measure visible ink, test mask hits, snap and align rotated marks. Angles here use degrees. |
| BackPanel | Calculate and freeze back print regions. Pass a measurement callback for custom lettering. |
| ReadabilityCore | Evaluate text contrast against RGBA pixels. Treat the result as an editing aid. |
| FabricSurface | Sample a procedural fine or mesh surface factor. |
| ExportCore | Determine output dimensions and flag low-resolution inputs. |

Read the generated TypeScript declarations for the full signatures. The library provides geometry and compositing helpers. The host supplies garment artwork, fonts, logo files and UI controls.
