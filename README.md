# FORMA V38

**Owner and maintainer** · [@tankaan39-droid](https://github.com/tankaan39-droid) &nbsp; · &nbsp; [Apache 2.0](LICENSE)

Production modules used by the existing FORMA jersey editor. This source distribution exposes the editor's original garment renderer, neckline tailoring, complete kit geometry, 40 procedural pattern masks and artwork tools. The consuming application supplies its own canvas and artwork. There is no separate editor or hosted service in this package.

The code and the two included garment blocks are available under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for attribution. The commercial studio, its visual catalog and the FORMA brand are outside this distribution.

![Three renders made with the V38 software path and sample artwork. A striped crew neck, a numbered back and a zip polo.](docs/preview.png)

## Quick start

Use Node.js 22 or later. There are no external build dependencies.

```sh
git clone https://github.com/tankaan39-droid/forma-v38.git
cd forma-v38
npm run verify
npm test
npm run example
npm pack
```

The test command builds the module. The example prints the number of pattern and neckline options, a rotated crest boundary and the transparent export dimensions. The last command produces a local tarball. Once cloned, the project builds and tests offline. The private flag in package.json prevents accidental uploads to npm.

## Use it in a browser

Copy the complete generated `dist` directory into your project. Keep both binary blocks next to `forma.mjs`. Use an HTTP server that serves the .mjs file as JavaScript and the .bin files as raw bytes, without a Content-Encoding gzip header. The original loader handles gzip internally. See the [embedding example](examples/embed.mjs).

```js
import { FitView, garment, sheet } from './dist/forma.mjs'

// Provide an existing, visible HTML canvas and front/back artwork.
// The editor uses 768 by 1024 layout coordinates on each face.
const shirt = await garment('polo')
const view = FitView.create(canvas)
view.block(shirt)
view.texture(0, sheet(frontArtwork))
view.texture(1, sheet(backArtwork))
const look = {
  base: '#153f38', collar: '#d4ed99', sleeve: '#153f38',
  liningColor: '#101d3a', light8: 'studio', fit6: 'regular'
}
view.draw({ angle: 0, pitch: 0, zoom: 1 }, look, false)
const hit = view.pick(canvas.clientWidth / 2, canvas.clientHeight / 2)
```

Call `view.release()` when finished. For an example that only uses layout math, run [inspect.mjs](examples/inspect.mjs). The [API guide](docs/API.md) covers browser requirements and coordinate conventions.

## Relationship to FORMA

The V38 application loads the original scripts directly. The package adds module exports, type declarations and a path adapter to the same sources. The source manifest tracks 14 complete files and one helper from the editor. The existing site has its own user interface, image and material catalog, branded content, accounts, project storage and manufacturing workflows. They are excluded here.

[Source map and limitations](docs/V38.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)
