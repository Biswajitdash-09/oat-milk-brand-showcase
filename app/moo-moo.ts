/* =====================================================================
   Moo-Moo Oat Milk — motion engine
   GSAP 3.12.5 + ScrollTrigger + Lenis + Three.js 0.160.0
   Ported 1:1 timings from the spec.
   ===================================================================== */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { LABEL_TEXTURE_URL } from "./assets";

const FLAVOURS = ["Oat Original", "Vanilla", "Chocolate", "Barista"] as const;
const SIDE_BAND = ["#FBE3A0", "#FBD3B8", "#D9B49A", "#BFDDF2"] as const;
const NAVY = "#1E2A3A";
const PAPER = 0xf6f8fb;
const STEEL_BLUE = "#5B93BA";
const RAINBOW = ["#FD855C", "#5B93BA", "#E0607A", "#F4B6CF", "#82C4EC", "#F6D867", "#1E2A3A"];

const BW = 14;
const BH = 34;
const RH = 6.4;
const YB = 13;
const YT = 19.4;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const modN = (n: number, m: number) => ((n % m) + m) % m;

/* ================= main ================= */

export function initMooMoo(): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch =
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches;
  const desktop = () => window.innerWidth > 600;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  /* DOM refs */
  const intro = document.getElementById("intro");
  const wipe = document.getElementById("wipe");
  const header = document.querySelector<HTMLElement>(".header");
  const gauche = document.querySelector<HTMLElement>(".header .gauche");
  const arrows = document.querySelector<HTMLElement>(".arrows");
  const pillWrap = document.querySelector<HTMLElement>(".pillWrap");
  const pillInner = document.querySelector<HTMLElement>(".pillInner");
  const pillLabel = document.querySelector<HTMLElement>(".pillLabel");
  const pillGhost = document.querySelector<HTMLElement>(".pillGhost");
  const heroNext = document.querySelector<HTMLElement>(".heroNext");
  const heroPrev = document.querySelector<HTMLElement>(".heroPrev");
  const part1 = document.querySelector<HTMLElement>(".part1");
  const wheel = document.querySelector<HTMLElement>(".wheel.lotties");
  const mainCanvas = document.querySelector<HTMLElement>(".mainCanvas");
  const bullesSvg = document.querySelector<SVGSVGElement>(".bulles");
  const story = document.querySelector<HTMLElement>(".sectionCercle");
  const arc = document.querySelector<SVGSVGElement>(".arc");
  const ring = document.querySelector<HTMLElement>(".ring.innerCercleCartes");
  const allBulles = document.querySelector<HTMLElement>(".allBulles");
  const letters = Array.from(document.querySelectorAll<HTMLElement>(".rainbowDebut .lettre"));
  const sideTagOat = document.querySelector<HTMLElement>(".sideTags .tagOat");
  const sideTagMilk = document.querySelector<HTMLElement>(".sideTags .tagMilk");
  const sparkles = Array.from(document.querySelectorAll<HTMLElement>(".innerEtoiles .etoile"));
  const floods = Array.from(document.querySelectorAll<HTMLElement>(".flood"));
  const introG = document.querySelector<HTMLElement>(".introG");
  const introD = document.querySelector<HTMLElement>(".introD");
  const steps = Array.from(document.querySelectorAll<HTMLElement>(".wheel.lotties .step"));

  const timeouts = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => { timeouts.delete(id); fn(); }, ms);
    timeouts.add(id);
    return id;
  };

  /* ---------------- Lenis ---------------- */
  let lenis: Lenis | null = null;
  if (!isTouch && !reduceMotion) {
    lenis = new Lenis({ duration: 1.4, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on("scroll", ScrollTrigger.update);
    lenis.stop();
  }
  const tickerFn = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  /* header wordmark hide on scroll down */
  let lastScroll = 0;
  let wordmarkHidden = false;
  function headerWordmark() {
    const y = lenis ? lenis.scroll : window.scrollY;
    const goingDown = y > lastScroll + 2;
    const goingUp = y < lastScroll - 2;
    if (goingDown && !wordmarkHidden && y > 40) {
      wordmarkHidden = true;
      gsap.to(gauche, { y: -100, duration: 0.3, ease: "power3.in", overwrite: true });
    } else if (goingUp && wordmarkHidden) {
      wordmarkHidden = false;
      gsap.to(gauche, { y: 0, duration: 0.3, ease: "power3.out", overwrite: true });
    }
    lastScroll = y;
    syncPill();
  }
  const onNativeScroll = () => headerWordmark();
  window.addEventListener("scroll", onNativeScroll, { passive: true });

  /* ---------------- in-page anchor links ---------------- */
  const onAnchorClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement | null)?.closest?.("a[href^=\"#\"]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href.length <= 1) return;
    const id = href.slice(1);
    const target = id === "top" ? null : document.getElementById(id);
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(target ?? 0);
    } else if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
    try { history.pushState(null, "", href); } catch { /* noop */ }
  };
  document.addEventListener("click", onAnchorClick);

  /* ---------------- pill hide past 1·H ---------------- */
  let pillHidden = false;
  function syncPill() {
    if (!pillWrap || !arrows) return;
    const y = lenis ? lenis.scroll : window.scrollY;
    if (y > window.innerHeight && !pillHidden) {
      pillHidden = true;
      gsap.to(pillWrap, { yPercent: 260, duration: 0.4, ease: "power4.in", overwrite: true });
      gsap.to(arrows, { xPercent: 140, duration: 0.4, ease: "power4.in", overwrite: true });
    } else if (y <= window.innerHeight && pillHidden) {
      pillHidden = false;
      gsap.to(pillWrap, { yPercent: 0, duration: 0.4, ease: "power4.in", overwrite: true });
      gsap.to(arrows, { xPercent: 0, duration: 0.4, ease: "power4.in", overwrite: true });
    }
  }
  lenis?.on("scroll", syncPill);
  window.addEventListener("scroll", syncPill, { passive: true });

  /* ---------------- flavour state ---------------- */
  let currentSlide = 0;
  let currentStep = 0;
  let rotationHome = 0;
  let switching = false;
  let clickLocked = false;
  let heroArmed = false;
  document.body.dataset.flavour = "0";

  /* ================= THREE.JS CARTON ================= */
  const W = window.innerWidth;
  const H = window.innerHeight;
  const size = W >= 650 ? clamp(W / 2, 650, 900) : 0.9 * W;
  const margin = (H - size) / 2;
  const mobile3d = W < 650;

  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  canvas.style.width = `${size}px`; canvas.style.height = `${size}px`;
  if (mainCanvas) {
    mainCanvas.style.width = `${size}px`;
    mainCanvas.insertBefore(canvas, mainCanvas.firstChild);
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(size, size, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 1, 200);
  camera.position.z = mobile3d ? 70 : 84;
  if (mobile3d) camera.position.y = 0.6;

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
  dirLight.position.set(-30, 40, 60);
  scene.add(dirLight);

  const group = new THREE.Group();
  const groupMouse = new THREE.Group();
  const carton = new THREE.Group();
  scene.add(group); group.add(groupMouse); groupMouse.add(carton);

  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xf2f4f7, roughness: 0.45, transparent: true });

  /* label textures */
  const LABEL_RX = 0.25 * (BW / BH) / (960 / 2160);
  const frontMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 4; i++) {
    frontMats.push(new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.62, metalness: 0, envMapIntensity: 0.9 }));
  }
  const textureLoader = new THREE.TextureLoader();
  textureLoader.setCrossOrigin("anonymous");
  textureLoader.load(LABEL_TEXTURE_URL, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    for (let i = 0; i < 4; i++) {
      const clone = t.clone();
      clone.colorSpace = THREE.SRGBColorSpace;
      clone.anisotropy = renderer.capabilities.getMaxAnisotropy();
      clone.repeat.set(LABEL_RX, 0.94);
      clone.offset.set(i * 0.25 + (0.25 - LABEL_RX) / 2, 0);
      clone.needsUpdate = true;
      frontMats[i].map = clone;
      frontMats[i].needsUpdate = true;
    }
    t.needsUpdate = true;
  });

  /* side textures */
  function makeSideTexture(flavour: number): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 620;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#f6f8fb"; ctx.fillRect(0, 0, 256, 620);
    ctx.fillStyle = SIDE_BAND[flavour];
    ctx.fillRect(0, 620 * 0.358, 256, 620 * 0.079);
    ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `700 30px "Baloo 2", sans-serif`; ctx.fillText("OAT MILK", 128, 620 * 0.41 - 2);
    ctx.font = `400 20px "Inter Tight", sans-serif`; ctx.fillText("Shake well · 1 L", 128, 560);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true;
    return tex;
  }
  const sideMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 4; i++) {
    sideMats.push(new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.62, metalness: 0, envMapIntensity: 0.9, map: makeSideTexture(i) }));
  }

  /* body */
  const body = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BW), [
    sideMats[0], sideMats[0], white, white, frontMats[0], frontMats[0],
  ]);
  body.position.y = -4;
  carton.add(body);

  /* gable roof */
  const roofGeo = new THREE.BufferGeometry();
  const verts: number[] = [];
  const push = (...n: number[]) => verts.push(...n);
  push(-7, YB, 7, 7, YB, 7, 7, YT, 0);        // front slope
  push(-7, YB, 7, 7, YT, 0, -7, YT, 0);
  push(-7, YB, -7, 7, YT, 0, 7, YB, -7);      // back slope mirrored
  push(-7, YB, -7, -7, YT, 0, 7, YT, 0);
  push(-7, YB, 7, -7, YT, 0, -7, YB, -7);     // -x side
  push(7, YB, 7, 7, YB, -7, 7, YT, 0);        // +x side
  roofGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  roofGeo.computeVertexNormals();
  carton.add(new THREE.Mesh(roofGeo, white));

  /* top fin */
  const fin = new THREE.Mesh(new THREE.BoxGeometry(14.2, 2.2, 0.7), white);
  fin.position.y = YT + 1; carton.add(fin);

  /* cap + straw pivot */
  const slopeNormal = new THREE.Vector3(0, 7, RH).normalize();
  const capPivot = new THREE.Group();
  capPivot.position.set(0, YB + RH * 0.45, 3.85);
  capPivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), slopeNormal.clone());
  carton.add(capPivot);

  const capCyl = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.6, 2.4, 40), capMat);
  capCyl.position.y = 1.2; capPivot.add(capCyl);
  const ringMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.5, 40), white);
  ringMesh.position.y = 0.2; capPivot.add(ringMesh);

  const strawPivot = new THREE.Group();
  strawPivot.position.copy(capPivot.position);
  strawPivot.quaternion.copy(capPivot.quaternion);
  carton.add(strawPivot);
  const strawTilt = new THREE.Group(); strawTilt.rotation.z = -0.32; strawPivot.add(strawTilt);

  function makeStrawTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas"); c.width = 64; c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 64, 512);
    ctx.fillStyle = STEEL_BLUE; ctx.save(); ctx.translate(32, 0); ctx.rotate(Math.PI / 4);
    for (let y = -512; y < 512 + 64; y += 64) ctx.fillRect(-32, y, 64, 32);
    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 3); tex.needsUpdate = true;
    return tex;
  }
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 18, 24), new THREE.MeshStandardMaterial({ map: makeStrawTexture(), roughness: 0.5 }));
  straw.position.y = 6; strawTilt.add(straw); strawPivot.visible = false;

  const open = { p: 0 };

  function applyCartonFlavour(i: number) {
    const m = body.material as THREE.MeshStandardMaterial[];
    m[0] = sideMats[i]; m[1] = sideMats[i]; m[4] = frontMats[i]; m[5] = frontMats[i];
    body.material = m;
  }

  /* render loop */
  const renderTick = () => {
    capCyl.position.y = 1.2 + 9 * open.p;
    capCyl.rotation.y = 1.2 * Math.PI * open.p;
    const op = clamp(1 - 1.6 * open.p, 0, 1);
    capMat.opacity = op; capCyl.visible = op >= 0.01;
    strawPivot.visible = open.p > 0.02;
    strawTilt.scale.y = Math.max(0.001, open.p);
    renderer.render(scene, camera);
  };
  gsap.ticker.add(renderTick);

  /* mouse follow */
  const quickX = gsap.quickTo(groupMouse.position, "x", { duration: 0.6, ease: "power3" });
  const quickY = gsap.quickTo(groupMouse.position, "y", { duration: 0.6, ease: "power3" });
  const quickRY = gsap.quickTo(groupMouse.rotation, "y", { duration: 0.6, ease: "power3" });
  const quickRX = gsap.quickTo(groupMouse.rotation, "x", { duration: 0.6, ease: "power3" });
  const quickRZ = gsap.quickTo(groupMouse.rotation, "z", { duration: 0.6, ease: "power3" });
  const onMouseMove = (e: MouseEvent) => {
    const mx = e.clientX / window.innerWidth; const my = e.clientY / window.innerHeight;
    quickX(2 * (mx - 0.5)); quickY(-4 * (my - 0.5));
    quickRY((mx - 0.5) / 2); quickRX(((my - 0.5) * Math.PI) / 12); quickRZ((mx - 0.5) / 10);
  };
  if (!isTouch) window.addEventListener("mousemove", onMouseMove);

  /* ================= flavour change (7.4) ================= */
  let flyTweens: gsap.core.Tween[] = [];
  function killFlyOff() { flyTweens.forEach((t) => t.kill()); flyTweens = []; }

  function updateCan(dir: number) {
    if (clickLocked || switching || !pillInner) return;
    clickLocked = true; later(() => { clickLocked = false; }, 1000); switching = true;

    currentSlide = modN(currentSlide + dir, 4);
    const i = currentSlide;

    /* pill morph */
    const oldW = pillInner.offsetWidth;
    const oldColor = getComputedStyle(pillInner).backgroundColor;
    const newName = FLAVOURS[i];
    if (pillGhost) pillGhost.textContent = newName;
    if (pillLabel) pillLabel.textContent = newName;
    document.body.dataset.flavour = String(i); // recolour card bands + icons + hero
    const newColor = getComputedStyle(document.body).getPropertyValue("--pill").trim();

    gsap.killTweensOf(pillInner);
    gsap.fromTo(pillInner, { width: oldW, backgroundColor: oldColor },
      { width: "auto", backgroundColor: newColor, duration: 0.5, ease: "power4.inOut", overwrite: true });
    if (pillLabel) gsap.fromTo(pillLabel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, delay: 0.2, ease: "power2.in", overwrite: true });

    /* carton spin */
    const c = carton.rotation; gsap.killTweensOf(c, "y"); const startY = c.y;
    gsap.timeline({ defaults: { overwrite: true }, onComplete: () => { c.y = 0; switching = false; rebuildFlyOff(); } })
      .to(c, { y: startY + 0.6 * Math.PI * dir, duration: 0.3, ease: "power2.in" })
      .to(c, { y: startY + 2 * Math.PI * dir, duration: 1.3, ease: "elastic.out(0.34,0.26)" });
    gsap.killTweensOf(carton.position, "x");
    gsap.fromTo(carton.position, { x: 0 }, { x: -3 * dir, duration: 0.25, yoyo: true, repeat: 1, ease: "power1.inOut", overwrite: true });

    /* label + side swap at .3s */
    later(() => applyCartonFlavour(i), 300);

    /* wheel */
    rotationHome -= 45 * dir; currentStep += dir; killFlyOff(); moveSway(); rebuildFlyOff();
    if (wheel) {
      gsap.killTweensOf(wheel); const rh = rotationHome;
      gsap.timeline({ defaults: { overwrite: true } })
        .to(wheel, { rotation: rh + 30 * dir, duration: 0.4, ease: "power2.in" })
        .to(wheel, { rotation: rh, duration: 1.2, ease: "elastic.out(0.34,0.26)" });
    }
  }

  function moveSway() {
    if (isTouch || !desktop() || reduceMotion) return;
    steps.forEach((s) => s.classList.remove("playing"));
    if (story?.classList.contains("inView")) return;
    const active = steps[modN(currentStep, steps.length)];
    active?.classList.add("playing");
  }

  /* scroll fly-off for active step (desktop) */
  function rebuildFlyOff() {
    killFlyOff();
    if (!part1 || !desktop() || reduceMotion) return;
    const active = steps[modN(currentStep, steps.length)];
    if (!active) return;
    const g = active.querySelector<HTMLElement>(".half.g");
    const d = active.querySelector<HTMLElement>(".half.d");
    const trigger = { trigger: part1, start: "top top", end: "bottom bottom", scrub: true as const };
    if (g) flyTweens.push(gsap.to(g, { xPercent: -50, yPercent: -80, rotation: -20, ease: "none", scrollTrigger: { ...trigger } }));
    if (d) flyTweens.push(gsap.to(d, { xPercent: 50, yPercent: -80, rotation: 20, ease: "none", scrollTrigger: { ...trigger } }));
    ScrollTrigger.refresh();
  }

  const onNext = () => { updateCan(1); restartAutoplay(); };
  const onPrev = () => { updateCan(-1); restartAutoplay(); };
  heroNext?.addEventListener("click", onNext);
  heroPrev?.addEventListener("click", onPrev);

  /* ================= autoplay (7.5) ================= */
  let autoTimer = 0;
  const autoplayEnabled = !reduceMotion;
  function autoplayAllowed(): boolean {
    if (!autoplayEnabled || !heroArmed || switching || clickLocked) return false;
    if (document.hidden) return false;
    if (window.scrollY > 0.15 * window.innerHeight) return false;
    return true;
  }
  function scheduleAutoplay(ms: number) {
    window.clearTimeout(autoTimer);
    if (!autoplayEnabled) return;
    autoTimer = window.setTimeout(() => {
      if (!autoplayAllowed()) { scheduleAutoplay(1000); return; }
      updateCan(1); scheduleAutoplay(3600);
    }, ms);
  }
  function restartAutoplay() { scheduleAutoplay(1600 + 2000); }
  const onVisibility = () => { if (document.hidden) window.clearTimeout(autoTimer); else scheduleAutoplay(2000); };
  document.addEventListener("visibilitychange", onVisibility);

  /* ================= scroll setups ================= */
  function setupScroll() {
    if (reduceMotion) { if (arc) gsap.set(arc, { scaleY: 1 }); return; }
    const isDesktop = desktop();

    /* arc */
    if (arc && story) {
      gsap.fromTo(arc, { scaleY: 0 }, { scaleY: 1, ease: "none",
        scrollTrigger: { trigger: story, start: `top bottom-=${0.06 * window.innerWidth}`, end: "top top", scrub: true } });
    }

    if (!isDesktop) { setupMobileScroll(); ScrollTrigger.refresh(); return; }

    /* scroll part 1: tumble */
    if (part1) {
      gsap.timeline({ scrollTrigger: { trigger: part1, start: "top top", end: "bottom bottom", scrub: true }, defaults: { ease: "power1.inOut" } })
        .to(group.rotation, { x: 1.12 * Math.PI, y: -Math.PI, z: -Math.PI }, 0)
        .to(mainCanvas, { y: Math.min(0.58 * size + margin, 0.5 * window.innerHeight - 0.1 * size) }, 0)
        .to(group.position, { z: 20 }, 0)
        .to(camera.position, { y: 8 }, 0);
    }

    rebuildFlyOff();

    /* scroll part 2: pinned ring */
    if (story && ring) {
      const dist = 1.8 * window.innerWidth;
      gsap.timeline({
        scrollTrigger: {
          trigger: story, start: "top top", end: `+=${dist}`, scrub: true, pin: true, anticipatePin: 1,
          onEnter: () => { setStoryActive(true); playBubbles(); openCarton(true); },
          onEnterBack: () => { setStoryActive(true); },
          onLeave: () => { setStoryActive(false); },
          onLeaveBack: () => { setStoryActive(false); openCarton(false); },
        },
      })
        .to(ring, { rotation: -130, ease: "power1.inOut" }, 0)
        .to(carton.rotation, { y: 2 * Math.PI, ease: "power1.inOut" }, 0);

      if (allBulles) {
        gsap.fromTo(allBulles, { xPercent: 20 }, { xPercent: 0, ease: "power1.out",
          scrollTrigger: { trigger: story, start: `top -=${dist / 2}`, end: `+=${dist / 2}`, scrub: true } });
      }
    }

    ScrollTrigger.refresh();
  }

  function setStoryActive(active: boolean) {
    story?.classList.toggle("inView", active);
    steps.forEach((s) => s.classList.remove("playing"));
    if (!active) moveSway();
  }

  function openCarton(on: boolean) {
    gsap.killTweensOf(open, "p");
    if (on) gsap.to(open, { p: 1, duration: 0.7, delay: 0.1, ease: "elastic.out(1,0.75)", overwrite: true });
    else gsap.to(open, { p: 0, duration: 0.5, delay: 0.1, ease: "power4.in", overwrite: true });
  }

  /* bubbles */
  function playBubbles() {
    if (window.innerWidth <= 768 || !bullesSvg) return;
    const svg = bullesSvg;
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const tip = new THREE.Vector3(0, 4, 0);
    capPivot.localToWorld(tip); tip.project(camera);
    const sx = (tip.x + 1) / 2 * size;
    const sy = (1 - (tip.y + 1) / 2) * size;
    const NS = "http://www.w3.org/2000/svg";
    for (let k = 0; k < 9; k++) {
      const r = 4 + Math.random() * 10;
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", String(sx)); c.setAttribute("cy", String(sy)); c.setAttribute("r", String(r));
      c.setAttribute("fill", "none"); c.setAttribute("stroke", NAVY); c.setAttribute("stroke-width", "1.6"); c.setAttribute("opacity", "0");
      svg.appendChild(c);
      const dx = (Math.random() * 2 - 1) * 80; const dy = -(90 + Math.random() * 190); const dur = 1.1 + Math.random() * 0.9; const delay = 0.1 + 0.08 * k;
      gsap.fromTo(c,
        { attr: { cx: sx, cy: sy }, scale: 0.3, opacity: 0, transformOrigin: "50% 50%" },
        { attr: { cx: sx + dx, cy: sy + dy }, scale: 1, opacity: 1, duration: dur, delay, ease: "power2.out",
          onComplete: () => { gsap.to(c, { opacity: 0, duration: 0.35 }); } });
    }
  }

  /* mobile scrub cards */
  function setupMobileScroll() {
    if (!story) return;
    const cards = story.querySelectorAll<HTMLElement>(".etapeBenefice");
    cards.forEach((card) => {
      const rx = (Math.random() * 2 - 1) * 20; const rr = (Math.random() * 2 - 1) * 5;
      const rx2 = (Math.random() * 2 - 1) * 20; const rr2 = (Math.random() * 2 - 1) * 5;
      gsap.fromTo(card, { yPercent: 40, x: rx, rotation: rr }, { yPercent: 0, x: rx2, rotation: rr2, ease: "none",
        scrollTrigger: { trigger: card, start: "top bottom", end: "bottom 30%", scrub: true } });
    });
    ScrollTrigger.create({ trigger: story, start: "top bottom", end: "bottom top", onToggle: (self) => story.classList.toggle("inView", self.isActive) });
  }

  /* ================= load intro (7.1) ================= */
  let introStarted = false;
  function startIntro() {
    if (introStarted) return; introStarted = true;

    if (reduceMotion) {
      intro?.remove(); wipe?.remove();
      if (header) gsap.set(header, { yPercent: 0 });
      if (arrows) gsap.set(arrows, { xPercent: 0 });
      if (pillWrap) gsap.set(pillWrap, { xPercent: -50, yPercent: 0 });
      if (mainCanvas) gsap.set(mainCanvas, { xPercent: -50, y: 0 });
      if (introG) gsap.set(introG, { xPercent: 0, rotation: 0 });
      if (introD) gsap.set(introD, { xPercent: 0, rotation: 0 });
      if (arc) gsap.set(arc, { scaleY: 1 });
      document.body.classList.remove("locked"); lenis?.start(); heroArmed = true;
      setupScroll(); renderTick(); return;
    }

    const tl = gsap.timeline();

    /* letters + rainbow flash */
    letters.forEach((el, i) => {
      const t = 0.8 + 0.07 * i;
      tl.fromTo(el, { scale: 0.8 }, { scale: 1, duration: 0.6, ease: "elastic.out(2,0.5)" }, t);
      RAINBOW.forEach((color, step) => later(() => { el.style.color = color; }, (t + step * 0.07) * 1000));
    });

    /* side tags */
    tl.fromTo([sideTagOat, sideTagMilk].filter(Boolean), { autoAlpha: 0, yPercent: 100 },
      { autoAlpha: 1, yPercent: 0, duration: 1, ease: "elastic.out(0.8,0.35)", stagger: 0.1 }, 1.7);

    /* sparkles */
    sparkles.forEach((el, k) => {
      const x = 10 + Math.random() * 80; const y = 10 + Math.random() * 80; const rot = (Math.random() * 2 - 1) * 360; const scaleEnd = 1 - Math.random() * 0.4;
      el.style.left = `${x}%`; el.style.top = `${y}%`;
      tl.fromTo(el, { y: 200, rotation: rot, scale: 0.5, opacity: 0 },
        { y: 0, rotation: 0, scale: scaleEnd, opacity: 1, duration: 1.5, ease: "elastic.out(0.8,0.35)" }, 2.0 + 0.1 * k);
    });

    /* flood wipe at 3.4 */
    const FLOODS: Array<[number, number, number]> = [
      [0.5, 1.05, 1.1], [0.15, 1, 0.55], [0.85, 1.02, 0.6], [0.32, 0.78, 0.45], [0.7, 0.8, 0.5],
      [0.05, 0.6, 0.4], [0.95, 0.55, 0.42], [0.5, 0.5, 0.9], [0.25, 0.3, 0.5], [0.78, 0.25, 0.55], [0.5, 0.05, 0.7],
    ];
    const diag = Math.hypot(window.innerWidth, window.innerHeight);
    const floodTl = gsap.timeline({ delay: 3.4 });
    floods.forEach((el, i) => {
      const [fx, fy, s] = FLOODS[i];
      el.style.left = `${fx * window.innerWidth}px`; el.style.top = `${fy * window.innerHeight}px`;
      el.style.width = `${diag * s}px`; el.style.height = `${diag * s}px`; el.style.transformOrigin = "center center";
      el.style.marginLeft = `${-diag * s / 2}px`; el.style.marginTop = `${-diag * s / 2}px`;
      floodTl.fromTo(el, { scale: 0 }, { scale: 1, duration: 0.55, ease: "power3.out" }, i * 0.035);
    });

    later(handoff, 4300);
  }

  function handoff() {
    if (intro) gsap.set(intro, { autoAlpha: 0, display: "none" });
    document.body.classList.remove("locked");
    gsap.to(wipe, { opacity: 0, duration: 0.25, onComplete: () => { if (wipe) wipe.remove(); } });
    startHero();
  }

  /* ================= hero entrance (7.2) ================= */
  function startHero() {
    if (mainCanvas) gsap.set(mainCanvas, { xPercent: -50 });

    gsap.fromTo(group.rotation, { x: 0.3 * Math.PI, y: 2 * Math.PI, z: 0.2 * Math.PI },
      { x: 0, y: 0, z: 0, duration: 1.1, ease: "power2.out", delay: 0.3, overwrite: true });

    gsap.fromTo(mainCanvas, { y: window.innerHeight },
      { y: 0, duration: 1.1, ease: "elastic.out(1,0.75)", delay: 0.3, overwrite: true,
        onComplete: () => {
          document.body.classList.remove("locked"); lenis?.start(); heroArmed = true;
          if (autoplayEnabled) scheduleAutoplay(2000);
        } });

    if (introG) gsap.fromTo(introG, { xPercent: -100, rotation: -40 }, { xPercent: 0, rotation: 0, duration: 1.2, ease: "elastic.out(0.8,0.75)", delay: 0.8, overwrite: true });
    if (introD) gsap.fromTo(introD, { xPercent: 100, rotation: 40 }, { xPercent: 0, rotation: 0, duration: 1.2, ease: "elastic.out(0.8,0.75)", delay: 0.9, overwrite: true });
    later(() => moveSway(), 800);

    gsap.fromTo(header, { yPercent: -100 }, { yPercent: 0, duration: 0.6, ease: "elastic.out(1.1,0.75)", delay: 1.1, overwrite: true });
    gsap.fromTo(arrows, { xPercent: 140 }, { xPercent: 0, duration: 0.6, ease: "elastic.out(1.1,0.75)", delay: 1.1, overwrite: true });
    gsap.fromTo(pillWrap, { yPercent: 260 }, { yPercent: 0, duration: 0.6, ease: "elastic.out(1.1,0.75)", delay: 1.1, overwrite: true });

    if (wheel) gsap.set(wheel, { rotation: rotationHome });
    setupScroll();
  }

  /* initial hidden states */
  if (header) gsap.set(header, { yPercent: -100 });
  if (arrows) gsap.set(arrows, { xPercent: 140 });
  if (pillWrap) gsap.set(pillWrap, { xPercent: -50, yPercent: 260 });
  if (mainCanvas) gsap.set(mainCanvas, { xPercent: -50, y: window.innerHeight });
  if (arc && !reduceMotion) gsap.set(arc, { scaleY: 0 });

  /* start after fonts ready */
  const start = () => {
    window.scrollTo(0, 0);
    // regenerate side textures now that Baloo 2 / Inter Tight are loaded
    for (let i = 0; i < 4; i++) { sideMats[i].map = makeSideTexture(i); sideMats[i].needsUpdate = true; }
    startIntro();
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => start()).catch(() => start());
  else start();

  renderTick();

  /* reload if width changes >80 */
  const initialWidth = window.innerWidth;
  const onResize = () => { if (Math.abs(window.innerWidth - initialWidth) > 80) window.location.reload(); };
  window.addEventListener("resize", onResize);

  return () => {
    timeouts.forEach((id) => window.clearTimeout(id));
    window.clearTimeout(autoTimer);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("scroll", onNativeScroll);
    document.removeEventListener("click", onAnchorClick);
    window.removeEventListener("scroll", syncPill);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
    heroNext?.removeEventListener("click", onNext);
    heroPrev?.removeEventListener("click", onPrev);
    gsap.ticker.remove(tickerFn); gsap.ticker.remove(renderTick);
    lenis?.destroy(); ScrollTrigger.killAll(); killFlyOff(); renderer.dispose();
  };
}
