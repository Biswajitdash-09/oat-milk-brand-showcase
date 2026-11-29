# Moo-Moo Oat Milk

An interactive 3D brand showcase for **Moo-Moo Oat Milk**, built with **Next.js 16**, **TypeScript**, **Three.js**, **GSAP**, and **Lenis**.

![Moo-Moo Oat Milk Preview](./shot-intro.png)

## Overview

This project is a motion-driven product landing page featuring a procedural 3D gable-top milk carton, an animated load intro, an interactive flavour carousel, and a scroll-scrubbed story section.

### Key Highlights

- **Procedural 3D Carton (Three.js):** Real-time gable-top milk carton built in code (no external `.glb`/`.gltf` model), lit with `RoomEnvironment` PMREM reflections, ACES Filmic tone mapping, and `MeshStandardMaterial`.
- **Choreographed Motion (GSAP + ScrollTrigger):** Staggered typography intro, rainbow colour flash, elastic hero entrance, interactive flavour wheel transitions, and scroll-scrubbed 3D carton tumble with cap pop, straw, and bubbles.
- **Smooth Scrolling (Lenis):** Non-touch smooth scroll synchronized with the GSAP ticker.
- **4 Flavours:** **Oat Original**, **Vanilla**, **Chocolate**, and **Barista** — each with its own colour palette (`--hero`, `--deep`, `--pill`, `--sh`, `--side`), artwork, and carton label.
- **Responsive & Accessible:** Dedicated mobile/tablet reflow (`<= 600px`), touch-device fallbacks, and `prefers-reduced-motion` support.

## Tech Stack

| Technology | Version | Purpose |
| --- | --- | --- |
| [Next.js](https://nextjs.org/) | `^16.4.6` | App Router framework |
| [React](https://react.dev/) | `^19.3.1` | UI rendering |
| [TypeScript](https://www.typescriptlang.org/) | `^7.0.2` | Type safety |
| [Three.js](https://threejs.org/) | `^0.160.0` | Real-time 3D carton & lighting |
| [GSAP](https://gsap.com/) | `^3.12.5` | Timelines & ScrollTrigger |
| [Lenis](https://lenis.darkroom.engineering/) | `^1.1.13` | Smooth scrolling |

## Getting Started

### Prerequisites

- **Node.js** 18+ (recommended LTS)
- **npm**

### Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```text
├── app/
│   ├── assets.ts       # Image URLs and proxy helper
│   ├── globals.css     # Design tokens, layout, animations, responsive & reduced-motion rules
│   ├── layout.tsx      # Root layout, metadata, Google Fonts (Inter Tight & Baloo 2)
│   ├── moo-moo.ts      # Motion engine (intro, hero, carousel, autoplay, scroll, 3D carton)
│   └── page.tsx        # Page DOM structure (intro, wipe, header, wheel, canvas, nav, story)
├── next.config.mjs     # Next.js configuration
├── package.json        # Dependencies and scripts
├── tsconfig.json       # TypeScript configuration
└── shot-intro.png      # Preview screenshot
```

## Architecture Notes

<details>
<summary>Typography, Colour Tokens & Motion Details</summary>

- **Fonts:** `Inter Tight` (weights 300, 400, 500) and `Baloo 2` (weight 800) loaded from Google Fonts. The intro animation waits for `document.fonts.ready` before starting.
- **Design Tokens:** Base ink `--ink: #1E2A3A`, cream `--cream: #F7FAFF`, and 6 rainbow tokens (`--c1`–`--c6`). `body[data-flavour="0..3"]` switches per-flavour CSS custom properties.
- **Load Intro & Hero:** `"Poured / from oat / fields"` letter-by-letter elastic reveal, rainbow flash, `"OAT"` / `"MILK"` tags, sparkles, flood wipe, and hero carton entrance.
- **Scroll Story:** Scrubbed `ScrollTrigger` timeline transitions the carton from the hero wheel into a pinned cream dome section with a rotating story ring.

</details>

## License

`ISC` — see [`package.json`](./package.json).
