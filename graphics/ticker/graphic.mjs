/**
 * NeurixOne News Ticker. EBU OGraf v1 graphic.
 * A continuous crawl of headlines with a fixed label block.
 * Copyright (c) 2026 Neurixmedia LLC. MIT License.
 */
import { NxGraphic, EASE_OUT } from "./lib/nx-graphic.mjs";

class Ticker extends NxGraphic {
  defaults() {
    return {
      label: "LATEST",
      items: [
        "Markets open higher as technology shares lead early trading",
        "City council approves new downtown transit plan",
        "Weekend forecast: clear skies and highs in the low 70s",
        "Tickets for the summer concert series go on sale Friday",
      ],
      speed: 140,
      accentColor: "#0088fc",
    };
  }

  css() {
    return `
      .bar { position: absolute; left: 96px; right: 96px; bottom: 64px; height: 88px; display: flex; transform: translateY(170px); }
      .label {
        position: relative; z-index: 1; flex: none; display: flex; align-items: center; gap: 16px;
        padding: 0 54px 0 32px; background: var(--accent);
        clip-path: polygon(0 0, 100% 0, calc(100% - 26px) 100%, 0 100%);
        font-size: 38px; font-weight: 700; letter-spacing: 0.12em;
      }
      .label .key { background: #ffffff; box-shadow: 0 0 12px 2px rgba(255,255,255,0.7); }
      .track {
        position: relative; flex: 1; margin-left: -26px; overflow: hidden;
        background: linear-gradient(180deg, rgba(16, 52, 92, 0.96) 0%, rgba(11, 37, 69, 0.96) 100%);
      }
      .crawl { position: absolute; top: 0; bottom: 0; left: 0; display: flex; align-items: center; white-space: nowrap; will-change: transform; }
      .item { display: inline-flex; align-items: center; font-size: 40px; font-weight: 600; padding-left: 44px; }
      .item .key { margin-right: 44px; width: 12px; height: 12px; }
    `;
  }

  build(stage) {
    this.bar = this.el("div", "bar", stage);
    const label = this.el("div", "label", this.bar);
    this.el("span", "key", label);
    this.labelText = this.el("span", "", label);
    this.track = this.el("div", "track", this.bar);
    this.crawl = this.el("div", "crawl", this.track);
  }

  async render(data) {
    this.bar.style.setProperty("--accent", /^#[0-9a-f]{6}$/i.test(data.accentColor) ? data.accentColor : "#0088fc");
    this.labelText.textContent = data.label || "";
    const items = (Array.isArray(data.items) ? data.items : []).filter((s) => typeof s === "string" && s.trim());
    this.crawl.innerHTML = "";
    if (!items.length) return;

    // Two identical runs side by side make the loop seamless.
    for (let run = 0; run < 2; run++) {
      for (const text of items) {
        const item = this.el("span", "item", this.crawl);
        this.el("span", "key", item);
        item.append(document.createTextNode(text));
      }
    }
    await document.fonts.ready;
    const runWidth = this.crawl.scrollWidth / 2;
    const speed = Math.max(40, Math.min(600, Number(data.speed) || 140));
    for (const a of this.crawl.getAnimations()) a.cancel();
    const loop = this.crawl.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${-runWidth}px)` }],
      { duration: (runWidth / speed) * 1000, iterations: Infinity, easing: "linear", id: "loop" }
    );
    loop.id = "loop";
  }

  async animateIn(skip) {
    await this.animate(this.bar, [{ transform: "translateY(170px)" }, { transform: "translateY(0)" }], { duration: 650 }, skip);
  }

  async animateOut(skip) {
    await this.animate(this.bar, [{ transform: "translateY(170px)" }], { duration: 450, easing: EASE_OUT }, skip);
  }
}

export default Ticker;
