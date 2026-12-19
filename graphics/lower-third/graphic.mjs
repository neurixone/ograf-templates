/**
 * NeurixOne Lower Third. EBU OGraf v1 graphic.
 * Copyright (c) 2026 Neurixmedia LLC. MIT License.
 */
import { NxGraphic, EASE_OUT } from "./lib/nx-graphic.mjs";

const MAX_NAME_WIDTH = 1100;
const MAX_TITLE_WIDTH = 1100;

class LowerThird extends NxGraphic {
  defaults() {
    return { name: "Emily Carter", title: "Senior Political Correspondent", tag: "LIVE", accentColor: "#0088fc" };
  }

  css() {
    return `
      .wrap { position: absolute; left: 140px; bottom: 184px; display: flex; flex-direction: column; align-items: flex-start; }
      .clip { overflow: hidden; padding-right: 40px; }
      .tag {
        margin-bottom: 10px; padding: 6px 18px 5px; font-size: 26px; font-weight: 700; letter-spacing: 0.16em;
        background: var(--accent); color: #fff; transform: translateY(110%);
        clip-path: polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%);
      }
      .name {
        display: flex; align-items: center; gap: 22px;
        padding: 18px 72px 16px 34px;
        background: linear-gradient(100deg, #0d2c4f 0%, #12406f 100%);
        clip-path: polygon(0 0, 100% 0, calc(100% - 30px) 100%, 0 100%);
        transform: translateX(-105%);
      }
      .name-text { font-size: 66px; font-weight: 700; line-height: 1.05; white-space: nowrap; letter-spacing: -0.005em; }
      .title {
        margin-left: 34px; padding: 12px 56px 11px 34px;
        background: #f2f6fb; color: #0d2c4f;
        clip-path: polygon(0 0, 100% 0, calc(100% - 22px) 100%, 0 100%);
        transform: translateX(-105%);
      }
      .title-text { font-size: 38px; font-weight: 600; white-space: nowrap; }
      .key { background: var(--accent); box-shadow: 0 0 14px 3px color-mix(in srgb, var(--accent) 70%, transparent); }
      .hidden { display: none; }
    `;
  }

  build(stage) {
    const wrap = this.el("div", "wrap", stage);
    const tagClip = this.el("div", "clip", wrap);
    this.tagBox = this.el("div", "tag", tagClip);
    const nameClip = this.el("div", "clip", wrap);
    this.nameBox = this.el("div", "name", nameClip);
    this.el("span", "key", this.nameBox);
    this.nameText = this.el("span", "name-text", this.nameBox);
    const titleClip = this.el("div", "clip", wrap);
    this.titleBox = this.el("div", "title", titleClip);
    this.titleText = this.el("span", "title-text", this.titleBox);
    this.wrap = wrap;
    this.tagClip = tagClip;
    this.titleClip = titleClip;
  }

  async render(data, { skipAnimation, initial }) {
    this.wrap.style.setProperty("--accent", /^#[0-9a-f]{6}$/i.test(data.accentColor) ? data.accentColor : "#0088fc");
    const changed = !initial && this.visible && (this.nameText.textContent !== data.name || this.titleText.textContent !== data.title);

    const apply = () => {
      this.tagBox.textContent = data.tag || "";
      this.tagClip.classList.toggle("hidden", !data.tag);
      this.nameText.textContent = data.name || "";
      this.titleText.textContent = data.title || "";
      this.titleClip.classList.toggle("hidden", !data.title);
      this.fitText(this.nameText, MAX_NAME_WIDTH, 66, 40);
      this.fitText(this.titleText, MAX_TITLE_WIDTH, 38, 26);
    };

    if (!changed || skipAnimation) {
      apply();
      return;
    }
    await Promise.all([
      this.animate(this.nameText, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE_OUT }),
      this.animate(this.titleText, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE_OUT }),
    ]);
    apply();
    await Promise.all([
      this.animate(this.nameText, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 320 }),
      this.animate(this.titleText, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: 60 }),
    ]);
  }

  async animateIn(skip) {
    await Promise.all([
      this.animate(this.nameBox, [{ transform: "translateX(-105%)" }, { transform: "translateX(0)" }], { duration: 650 }, skip),
      this.animate(this.titleBox, [{ transform: "translateX(-105%)" }, { transform: "translateX(0)" }], { duration: 650, delay: 120 }, skip),
      this.animate(this.tagBox, [{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: 450, delay: 380 }, skip),
    ]);
  }

  async animateOut(skip) {
    await Promise.all([
      this.animate(this.tagBox, [{ transform: "translateY(110%)" }], { duration: 260, easing: EASE_OUT }, skip),
      this.animate(this.titleBox, [{ transform: "translateX(-105%)" }], { duration: 380, delay: 60, easing: EASE_OUT }, skip),
      this.animate(this.nameBox, [{ transform: "translateX(-105%)" }], { duration: 420, delay: 120, easing: EASE_OUT }, skip),
    ]);
  }
}

export default LowerThird;
