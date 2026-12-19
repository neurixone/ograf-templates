/**
 * NeurixOne OGraf base element.
 * Shared by every graphic in this repository. Each graphic ships its own copy in
 * lib/nx-graphic.mjs so that a graphic folder is fully self-contained.
 * Do not edit the copies: edit tools/src/nx-graphic.mjs and run `npm run sync`.
 *
 * Copyright (c) 2026 Neurixmedia LLC. MIT License.
 */

export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;
export const EASE_IN = "cubic-bezier(0.16, 1, 0.3, 1)";
export const EASE_OUT = "cubic-bezier(0.7, 0, 0.84, 0)";
export const FONT_FAMILY = "NeurixOne Saira";

const FONT_WEIGHTS = [400, 600, 700];
let fontsPromise;

/** Loads the bundled Saira font once per page. Falls back to system fonts on failure. */
function loadFonts() {
  if (!fontsPromise) {
    fontsPromise = Promise.all(
      FONT_WEIGHTS.map(async (weight) => {
        const url = new URL(`./fonts/saira-${weight}.woff2`, import.meta.url);
        const face = new FontFace(FONT_FAMILY, `url(${url.href})`, { weight: String(weight) });
        await face.load();
        document.fonts.add(face);
      })
    ).catch(() => undefined);
  }
  return fontsPromise;
}

const BASE_CSS = `
  :host { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
  .stage {
    position: absolute; left: 0; top: 0;
    width: ${STAGE_WIDTH}px; height: ${STAGE_HEIGHT}px;
    transform-origin: 0 0;
    font-family: "${FONT_FAMILY}", "Saira", system-ui, -apple-system, "Segoe UI", sans-serif;
    font-variant-numeric: tabular-nums;
    -webkit-font-smoothing: antialiased;
    color: #ffffff;
  }
  .key {
    display: inline-block; flex: none;
    width: 14px; height: 14px; background: #38a2fd;
    box-shadow: 0 0 12px 2px rgba(0, 136, 252, 0.75);
  }
`;

/**
 * Base class for an EBU OGraf v1 graphic (real-time rendering).
 * Subclasses implement: defaults(), css(), build(stage), render(data, opts),
 * animateIn(skip), animateOut(skip), and optionally `actions` for custom actions.
 */
export class NxGraphic extends HTMLElement {
  /** Number of steps, mirrors `stepCount` in the manifest. */
  static stepCount = 1;

  constructor() {
    super();
    this.currentStep = undefined;
    this.data = {};
    this.visible = false;
    this._timers = new Set();
  }

  // ---- OGraf API ----------------------------------------------------------

  async load(params = {}) {
    const { data, renderType } = params;
    if (renderType && renderType !== "realtime") {
      return { statusCode: 400, statusMessage: "This graphic supports real-time rendering only." };
    }
    await loadFonts();

    this.root = this.shadowRoot || this.attachShadow({ mode: "open" });
    this.root.innerHTML = "";
    const style = document.createElement("style");
    style.textContent = BASE_CSS + this.css();
    this.stage = document.createElement("div");
    this.stage.className = "stage";
    this.root.append(style, this.stage);

    this._fit();
    this._resizeObserver = new ResizeObserver(() => this._fit());
    this._resizeObserver.observe(this);

    this.build(this.stage);
    this.data = { ...this.defaults(), ...(data || {}) };
    await this.render(this.data, { skipAnimation: true, initial: true });
    return { statusCode: 200 };
  }

  async dispose() {
    for (const id of this._timers) clearInterval(id);
    this._timers.clear();
    this._resizeObserver?.disconnect();
    if (this.root) {
      for (const a of this.root.getAnimations ? this.root.getAnimations() : []) a.cancel();
      this.root.innerHTML = "";
    }
    this.visible = false;
    this.currentStep = undefined;
    return { statusCode: 200 };
  }

  async updateAction(params = {}) {
    const { data, skipAnimation = false } = params;
    this.data = { ...this.data, ...(data || {}) };
    await this.render(this.data, { skipAnimation });
    return { statusCode: 200 };
  }

  async playAction(params = {}) {
    const { goto, delta = 1, skipAnimation = false } = params;
    const stepCount = this.constructor.stepCount;
    const from = this.currentStep === undefined ? -1 : this.currentStep;
    const target = typeof goto === "number" && goto >= 0 ? goto : from + delta;

    if (stepCount >= 0 && target >= stepCount) {
      await this._hide(skipAnimation);
      return { statusCode: 200, currentStep: undefined };
    }
    this.currentStep = Math.max(0, target);
    if (!this.visible) {
      this.visible = true;
      await this.animateIn(skipAnimation);
    } else {
      await this.goToStep?.(this.currentStep, skipAnimation);
    }
    return { statusCode: 200, currentStep: this.currentStep };
  }

  async stopAction(params = {}) {
    await this._hide(params.skipAnimation === true);
    return { statusCode: 200 };
  }

  async customAction(params = {}) {
    const { id, payload, skipAnimation = false } = params;
    const action = this.actions && this.actions[id];
    if (typeof action !== "function") {
      return { statusCode: 404, statusMessage: `Unknown custom action "${id}".` };
    }
    const result = await action.call(this, payload || {}, skipAnimation);
    return { statusCode: 200, result };
  }

  // ---- Helpers for subclasses --------------------------------------------

  /**
   * Runs a Web Animation that can be interrupted at any time. Any running animation on the
   * element is frozen at its current value first, so a new call never jumps.
   */
  animate(el, keyframes, { duration = 600, delay = 0, easing = EASE_IN } = {}, skip = false) {
    for (const running of el.getAnimations()) {
      if (running.id === "loop") continue;
      try { running.commitStyles(); } catch { /* element not rendered */ }
      running.cancel();
    }
    const anim = el.animate(keyframes, {
      duration: skip ? 0 : duration,
      delay: skip ? 0 : delay,
      easing,
      fill: "forwards",
    });
    return anim.finished
      .then(() => {
        try { anim.commitStyles(); } catch { /* element not rendered */ }
        anim.cancel();
      })
      .catch(() => undefined);
  }

  /** Shrinks the font size of an element until its text fits the given width. */
  fitText(el, maxWidth, maxSize, minSize) {
    let size = maxSize;
    el.style.fontSize = `${size}px`;
    while (el.scrollWidth > maxWidth && size > minSize) {
      size -= 1;
      el.style.fontSize = `${size}px`;
    }
  }

  every(ms, fn) {
    const id = setInterval(fn, ms);
    this._timers.add(id);
    return id;
  }

  clearEvery(id) {
    clearInterval(id);
    this._timers.delete(id);
  }

  el(tag, className, parent, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }

  // ---- Internals ---------------------------------------------------------

  async _hide(skip) {
    if (this.visible) await this.animateOut(skip);
    this.visible = false;
    this.currentStep = undefined;
  }

  _fit() {
    if (!this.stage) return;
    const rect = this.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || window.innerHeight;
    const scale = Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT);
    const x = (width - STAGE_WIDTH * scale) / 2;
    const y = (height - STAGE_HEIGHT * scale) / 2;
    this.stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  }

  // ---- To implement ------------------------------------------------------
  defaults() { return {}; }
  css() { return ""; }
  build(_stage) {}
  async render(_data, _opts) {}
  async animateIn(_skip) {}
  async animateOut(_skip) {}
}
