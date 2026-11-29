"use client";

import { useEffect } from "react";
import { initMooMoo } from "./moo-moo";
import { ART_URLS, proxied } from "./assets";

/* ---------- data ---------- */

const RAINBOW = [
  "var(--c1)",
  "var(--c2)",
  "var(--c3)",
  "var(--c4)",
  "var(--c5)",
  "var(--c6)",
];

const INTRO_LINES = ["Poured", "from oat", "fields"];

const ART_SRC = ART_URLS.map((u) => proxied(u, 2048));

function artStyle(i: number): React.CSSProperties {
  return { backgroundImage: `url("${ART_SRC[i % 4]}")` };
}

/* ---------- letter splitting ---------- */

function letters(text: string, keyPrefix: string) {
  return Array.from(text).map((ch, i) => (
    <span className="lettre" key={`${keyPrefix}-${i}`}>
      {ch === " " ? " " : ch}
    </span>
  ));
}

function rainbowWord(lines: string[], keyPrefix: string) {
  let n = 0;
  return lines.map((line, li) => (
    <span key={`${keyPrefix}-l${li}`} style={{ display: "block" }}>
      {Array.from(line).map((ch, ci) => {
        const idx = n++;
        return (
          <span
            key={`${keyPrefix}-${li}-${ci}`}
            style={{ color: ch === " " ? undefined : RAINBOW[idx % 6] }}
          >
            {ch === " " ? " " : ch}
          </span>
        );
      })}
    </span>
  ));
}

/* ---------- icons ---------- */

const Star = (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path
      d="M20 0 C22 14 26 18 40 20 C26 22 22 26 20 40 C18 26 14 22 0 20 C14 18 18 14 20 0Z"
      fill="var(--ink)"
    />
  </svg>
);

const Bubble = (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="none" stroke="var(--ink)" strokeWidth="2.4" />
  </svg>
);

const IconOats = (
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <g fill="var(--deep)">
      <ellipse className="oat1" cx="70" cy="110" rx="26" ry="52" transform="rotate(-22 70 110)" />
      <ellipse className="oat2" cx="128" cy="70" rx="26" ry="52" transform="rotate(18 128 70)" />
      <ellipse className="oat3" cx="138" cy="150" rx="22" ry="44" transform="rotate(64 138 150)" />
    </g>
  </svg>
);

const IconCheck = (
  <svg viewBox="0 0 200 200" aria-hidden="true" className="wigIcon">
    <rect
      x="52" y="52" width="96" height="96" rx="18"
      fill="none" stroke="var(--deep)" strokeWidth="6"
    />
    <path
      d="M78 104 l16 16 30-36"
      fill="none" stroke="var(--deep)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
    />
  </svg>
);

const IconLeaf = (
  <svg viewBox="0 0 200 200" aria-hidden="true" className="wigIcon">
    <path d="M100 172 C40 140 36 70 100 22 C164 70 160 140 100 172Z" fill="var(--deep)" />
    <path
      d="M100 160 V52 M100 108 L74 84 M100 132 L128 104"
      fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"
    />
  </svg>
);

const IconCup = (
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <path d="M42 84 h116 v28 a58 58 0 0 1 -116 0z" fill="var(--deep)" />
    <path
      d="M158 96 h10 a18 18 0 0 1 0 36 h-14"
      fill="none" stroke="var(--deep)" strokeWidth="6" strokeLinecap="round"
    />
    <path
      d="M84 104 c0 -10 16 -10 16 0 c0 -10 16 -10 16 0 c0 12 -16 20 -16 20 c0 0 -16 -8 -16 -20z"
      fill="#fff"
    />
    <path
      className="steam1"
      d="M80 66 q-10 -14 0 -28 q10 -14 0 -28"
      fill="none" stroke="var(--deep)" strokeWidth="6" strokeLinecap="round"
    />
    <path
      className="steam2"
      d="M112 66 q-10 -14 0 -28 q10 -14 0 -28"
      fill="none" stroke="var(--deep)" strokeWidth="6" strokeLinecap="round"
    />
  </svg>
);

const ALL_BULLES: Array<[number, number, number]> = [
  [120, 140, 22], [260, 420, 10], [400, 90, 14], [540, 500, 26], [700, 200, 9],
  [860, 460, 18], [980, 110, 12], [1120, 380, 24], [1260, 180, 10], [1330, 520, 16],
  [620, 330, 7], [200, 300, 13],
];

/* ---------- steps ---------- */

function Step({ i }: { i: number }) {
  const flavour = i % 4;
  const artL = <div className="art" style={artStyle(flavour)} />;
  const artR = <div className="art" style={artStyle(flavour)} />;
  return (
    <div className="step" data-step={i} style={{ transform: `rotate(${i * 45}deg)` }}>
      <div className="stepChild">
        <div className="half g">
          {i === 0 ? <div className="introG">{artL}</div> : artL}
        </div>
        <div className="half d">
          {i === 0 ? <div className="introD">{artR}</div> : artR}
        </div>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function Page() {
  useEffect(() => initMooMoo(), []);

  return (
    <>
      <h1 className="srOnly">Moo-Moo oat milk</h1>

      {/* ============ intro overlay ============ */}
      <div id="intro" aria-hidden="true">
        <div className="rainbow rainbowDebut">
          {INTRO_LINES.map((line, li) => (
            <span key={`il-${li}`} style={{ display: "block", whiteSpace: "nowrap" }}>
              {letters(line, `il-${li}`)}
            </span>
          ))}
        </div>
        <div className="sideTags">
          <span className="tagOat">OAT</span>
          <span className="tagMilk">MILK</span>
        </div>
        <div className="innerEtoiles">
          {Array.from({ length: 12 }).map((_, i) => (
            <span className="etoile" key={`sp-${i}`}>
              {i % 3 === 0 ? Star : Bubble}
            </span>
          ))}
        </div>
      </div>

      {/* ============ wipe layer ============ */}
      <div id="wipe" aria-hidden="true">
        {Array.from({ length: 11 }).map((_, i) => (
          <div className="flood" key={`f-${i}`} />
        ))}
      </div>

      {/* ============ header ============ */}
      <header className="header">
        <a className="gauche" href="#top">MOO-MOO</a>
        <nav className="droite">
          <a className="pillLink" href="#top">Flavours</a>
          <a className="pillLink" href="#story">Our oats</a>
        </nav>
      </header>

      {/* ============ hero + story ============ */}
      <main className="homeFond" id="top">
        <section className="part1" aria-label="Flavours">
          {/* wheel */}
          <div className="wheel lotties" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <Step key={`s-${i}`} i={i} />
            ))}
          </div>

          {/* 3D canvas holder */}
          <div className="mainCanvas">
            <svg className="bulles" preserveAspectRatio="none" aria-hidden="true" />
          </div>

          {/* slider nav */}
          <div className="sliderNav">
            <div className="arrows">
              <button className="btnRond heroNext" aria-label="Next flavour" type="button">
                <svg viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h15M13 6l6 6-6 6" />
                </svg>
              </button>
              <button className="btnRond heroPrev" aria-label="Previous flavour" type="button">
                <svg viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 12H5M11 6l-6 6 6 6" />
                </svg>
              </button>
            </div>
            <div className="pillWrap">
              <a className="btnOmbre" href="#story">
                <span className="pillInner">
                  <span className="pillGhost" aria-hidden="true">Oat Original</span>
                  <span className="pillLabel">Oat Original</span>
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* ============ pinned story ============ */}
        <section className="sectionCercle" id="story">
          {/* curved top edge */}
          <svg className="arc" viewBox="0 0 1440 87" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 87 C 360 -29 1080 -29 1440 87 Z" />
          </svg>

          <div className="ring innerCercleCartes">
            {/* 1 — headline */}
            <div className="cercle" style={{ transform: "rotate(0deg)" }}>
              <div className="etape etapeText">
                <div>
                  <h2>Moo-Moo? Oat milk?<br />What is all the fuss?</h2>
                  <p>(creamy, no cows involved)</p>
                </div>
              </div>
            </div>

            {/* 2–5 — feature cards */}
            {[
              {
                angle: 25, band: "Whole oats",
                body: "Gluten free oats, creamy and never chalky.", icon: IconOats,
              },
              {
                angle: 50, band: "No added sugar",
                body: "Naturally sweet from the oats. Nothing sneaky.", icon: IconCheck,
              },
              {
                angle: 75, band: "Plant powered",
                body: "Made from plants, tastes like a sunny morning.", icon: IconLeaf,
              },
              {
                angle: 100, band: "Foams like a dream",
                body: "Steams silky and glossy for lattes at home.", icon: IconCup,
              },
            ].map((c, i) => (
              <div className="cercle" key={`card-${i}`} style={{ transform: `rotate(${c.angle}deg)` }}>
                <div className="etape etapeBenefice">
                  <div className="data">
                    <div className="haut">{c.band}</div>
                    <div className="bas">
                      <p>{c.body}</p>
                      <div className="iconWrap">{c.icon}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* 6 — finale */}
            <div className="cercle" style={{ transform: "rotate(130deg)" }}>
              <div className="etape etapeSpe">
                <div className="etapeSpeWord">{rainbowWord(["OAT SO", "GOOD."], "os")}</div>
                <svg className="allBulles" viewBox="0 0 1400 600" preserveAspectRatio="none" aria-hidden="true">
                  {ALL_BULLES.map(([cx, cy, r], i) => (
                    <circle key={`ab-${i}`} cx={cx} cy={cy} r={r} fill="none" stroke="var(--ink)" strokeWidth="1.5" />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">made by biswajit dash</footer>
    </>
  );
}
