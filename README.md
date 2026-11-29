# Moo-Moo Oat Milk

A pixel-faithful recreation of the **Moo-Moo Oat Milk** page, built in **Next.js 16 + TypeScript**.

- GSAP **3.12.5** + ScrollTrigger (scrubbed timelines, elastic springs)
- **Lenis 1.1.13** smooth scroll, driven manually from the GSAP ticker (`duration 1.4`, `easing t ⇒ min(1, 1.001 − 2^(−10t))`, non-touch only, stopped until the entrance ends)
- **Three.js 0.160.0** real-time 3D gable-top milk carton (built in code, no model file), `RoomEnvironment` PMREM env, ACES tone mapping, `MeshStandardMaterial`
- Two sections: a colourful hero with typed rainbow load intro + flavour carousel on a giant invisible wheel, and a pinned cream scroll story on a curved dome with a second giant turning ring

The library versions match the reference table exactly (`gsap@3.12.5`, `lenis@1.1.13`, `three@0.160.0`). They are installed as npm packages and imported as modules (Next.js + TypeScript idiom) rather than loaded from CDN `<script>` tags; `gsap.registerPlugin(ScrollTrigger)` is called and `RoomEnvironment` comes from `three/examples/jsm/environments/RoomEnvironment.js`. All motion timings, easings, structure, colour tokens, per-flavour tokens, fonts, and exact asset URLs are unchanged.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Structure

```
app/
  layout.tsx     head, fonts (Inter Tight + Baloo 2), body.locked, h1
  page.tsx       full DOM structure (intro, wipe, header, wheel, canvas, nav, story ring)
  moo-moo.ts     motion engine: intro, hero entrance, flavour carousel, autoplay, scroll, 3D carton
  assets.ts      exact image URLs + Higgsfield proxy
  globals.css    tokens, layout, animations, tablet/mobile, reduced-motion
```

## Fonts

- **Inter Tight** (variable 100–900; used at 300 display / 400 UI) — `https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500`, `font-display:swap`
- **Baloo 2** 800 (wordmark "MOO-MOO", carton side text) — `https://fonts.googleapis.com/css2?family=Baloo+2:wght@800`, `font-display:swap`
- The intro starts only after `document.fonts.ready` resolves.

## Assets (exact URLs, never re-hosted)

All images load through the Higgsfield proxy
`https://images.higgs.ai/?default=1&output=webp&url=<URL-encoded result URL>&w=<width>&q=90`
(sends `Access-Control-Allow-Origin: *`; carton label loads with `crossOrigin='anonymous'`).

- **Carton label sheet** (4 flavour fronts in one row, 3840×2160, w=3840):
  `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094739_47ee9cf8-fcc4-402d-8c88-3b54d8974f45.png`
- **Art sheets** (transparent, 2048×1365, w=2048; left+right clusters cropped with `background-position`, never sliced):
  - Oat Original `…/hf_20261128_094750_a84bfc6b-f01b-410a-85f8-3c966c625801.png`
  - Vanilla `…/hf_20261128_094754_2e6ec8e3-d94e-4b77-bd4d-61281f161d52.png`
  - Chocolate `…/hf_20261128_094759_82cf29f3-9ae8-48cb-9d17-e69dba82eb0d.png`
  - Barista `…/hf_20261128_094802_a4a8a4cd-fe3a-45f3-8aaa-7923dd61e3d8.png`

(`…` = `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P`)

## Tokens

`--ink #1E2A3A`, `--cream #F7FAFF`, rainbow `--c1 #FD855C --c2 #5B93BA --c3 #E0607A --c4 #F4B6CF --c5 #82C4EC --c6 #F6D867`, `--gut clamp(16px, 2.1vw, 40px)`. Per-flavour `body[data-flavour=0…3]` sets `--hero`, `--deep`, `--pill`, `--sh`, `--side`. Flavours: **Oat Original, Vanilla, Chocolate, Barista**.

## Motion summary

- **Load intro** (after fonts): 3-line "POURED / FROM OAT / FIELDS", per-letter `scale .8→1` `elastic.out(2,.5)` stagger .07 from t=0.8 + rainbow flash (7×70 ms → ink); "OAT"/"MILK" tags `elastic.out(.8,.35)` t=1.7; 12 sparkles t=2.0+.1k `elastic.out(.8,.35)`; 11 `var(--hero)` flood circles `power3.out` stagger .035 t=3.4; hand-off t=4.3.
- **Hero entrance**: carton spin `power2.out` +.3, `mainCanvas` `elastic.out(1,.75)` +.3 (unlock scroll + arm autoplay), art swing `elastic.out(.8,.75)` +.8, header/arrows/pill `elastic.out(1.1,.75)` +1.1.
- **Mouse follow** `quickTo .6 power3`. **Flavour change** `updateCan(dir)` 1 s lock, pill morph `.5 power4.inOut`, `rotation.y 0→.6π→2π dir elastic.out(.34,.26)`, wheel `−45·dir→+30→0 elastic.out(.34,.26)`, swap at .3 s, hero fade .3/.3. **Autoplay** every 3.6 s, skip/re-arm rules.
- **Scroll**: tumble `scrub` (`1.12π,−π,−π`, canvas drop, `z→20`, `camera.y→8`), art fly-off, arc `scaleY`, pinned ring `−130°`, `dist=1.8W`, carton `0→2π`, cap pop + straw + bubbles, `.allBulles` last half; pill/arrows hide past `1H`; wordmark hide on scroll-down; `.arc` dome.
- **Tablet/mobile** ≤600 px reflow; **touch** no Lenis/mouse/sway; **reduced motion** reduced path; reload if width changes >80 px.
