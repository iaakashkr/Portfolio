# Personal Portfolio — 3D Interactive Site

My portfolio site: a single-page, scroll-driven experience with a real-time 3D scene rendered in the browser via Three.js.

**Live:** _add your deployed URL here_

## What makes it interesting

Rather than a static template, the page is built around a **WebGL scene that responds to scroll position**. As you move through the sections, the 3D model animates and the camera shifts — the scroll bar effectively becomes a timeline.

Section headings use a **matrix-style character-scramble effect** (`data-matrix`), where text resolves from randomised glyphs into readable copy as it enters the viewport.

## Sections

| Section | Content |
|---|---|
| **Hero** | Animated title over the live 3D scene |
| **About Me** | Background and focus areas |
| **Experience** | Professional history |
| **Projects** | Selected work |
| **Field Intelligence** | Education and certifications |
| **Comm Link** | Contact |

## Technical details

**3D rendering** — Three.js loaded as an ES module, with:

- `GLTFLoader` — loads the animated `.glb` model
- `DRACOLoader` — mesh decompression, keeping the asset small enough to load fast
- `RoomEnvironment` — image-based lighting for realistic reflections without shipping HDR files

**Animation** — `requestAnimationFrame` render loop driven by normalised scroll progress, so motion stays smooth and frame-rate independent.

**No build step.** Plain HTML, CSS, and ES modules — nothing to compile, deploys as static files anywhere.

## Tech Stack

`Three.js` · `WebGL` · `JavaScript (ES modules)` · `HTML5` · `CSS3`

## Running it locally

ES modules require a server — opening `index.html` directly via `file://` will fail on CORS.

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Structure

```
├── index.html          # Page structure and sections
├── script.js           # Three.js scene, scroll animation, matrix text effect
├── styles.css          # Layout and styling
└── assets/
    ├── *.glb           # 3D model (Draco-compressed)
    └── libs/           # Three.js modules, loaders, Draco decoder
```

## Notes

- The current `.glb` is the Three.js `LittlestTokyo` sample model — a placeholder for a custom asset
- Best experienced on desktop; the 3D scene is GPU-dependent and heavier on low-end mobile devices

---

*Built by [Akash Kumar](https://github.com/iaakashkr) — Data Scientist, Bengaluru*
