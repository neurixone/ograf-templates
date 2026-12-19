/**
 * NeurixOne Poll Results. EBU OGraf v1 graphic.
 * Question and up to five answers with animated result bars.
 * Copyright (c) 2026 Neurixmedia LLC. MIT License.
 */
import { NxGraphic, EASE_OUT } from "./lib/nx-graphic.mjs";

const MAX_OPTIONS = 5;
const BAR_WIDTH = 520;

class Poll extends NxGraphic {
  defaults() {
    return {
      question: "Which feature should we build next?",
      options: [
        { label: "Live polls", votes: 482 },
        { label: "Instant replays", votes: 361 },
        { label: "Fan quizzes", votes: 228 },
        { label: "Player stats", votes: 213 },
      ],
      showVotes: true,
      accentColor: "#0088fc",
    };
  }

  css() {
    return `
      .panel {
        position: absolute; right: 96px; top: 184px; width: 760px;
        padding: 34px 44px 30px;
        background: linear-gradient(160deg, rgba(18, 64, 111, 0.97) 0%, rgba(11, 37, 69, 0.97) 100%);
        clip-path: polygon(0 0, 100% 0, 100% 100%, 28px 100%, 0 calc(100% - 28px));
        transform: translateX(900px);
      }
      .head { display: flex; align-items: center; gap: 16px; font-size: 26px; font-weight: 700; letter-spacing: 0.16em; color: #9fc9f5; }
      .question { margin-top: 16px; font-size: 46px; font-weight: 700; line-height: 1.12; }
      .rows { margin-top: 26px; display: flex; flex-direction: column; gap: 16px; }
      .row { display: grid; grid-template-columns: 1fr auto; row-gap: 10px; align-items: end; }
      .label { font-size: 34px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .pct { font-size: 36px; font-weight: 700; text-align: right; min-width: 110px; }
      .track { grid-column: 1 / -1; position: relative; height: 18px; width: ${BAR_WIDTH + 152}px; background: rgba(255, 255, 255, 0.10); }
      .glow { position: absolute; left: 0; top: 2px; bottom: 2px; width: 0; background: var(--accent); filter: blur(10px); opacity: 0.8; }
      .fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: linear-gradient(90deg, var(--accent), #6cc0ff); }
      .row.lead .label { color: #ffffff; }
      .row:not(.lead) .fill { background: linear-gradient(90deg, #4f7fae, #7aa6d1); }
      .row:not(.lead) .glow { opacity: 0.25; }
      .total { margin-top: 26px; font-size: 26px; font-weight: 600; color: #9fc9f5; }
      .key { background: var(--accent); }
    `;
  }

  build(stage) {
    this.panel = this.el("div", "panel", stage);
    const head = this.el("div", "head", this.panel);
    this.el("span", "key", head);
    this.el("span", "", head, "POLL");
    this.question = this.el("div", "question", this.panel);
    this.rows = this.el("div", "rows", this.panel);
    this.total = this.el("div", "total", this.panel);
    this.rowEls = [];
    for (let i = 0; i < MAX_OPTIONS; i++) {
      const row = this.el("div", "row", this.rows);
      const label = this.el("span", "label", row);
      const pct = this.el("span", "pct", row);
      const track = this.el("div", "track", row);
      const glow = this.el("div", "glow", track);
      const fill = this.el("div", "fill", track);
      this.rowEls.push({ row, label, pct, glow, fill, shown: 0 });
    }
  }

  options(data) {
    return (Array.isArray(data.options) ? data.options : [])
      .filter((o) => o && typeof o.label === "string")
      .slice(0, MAX_OPTIONS)
      .map((o) => ({ label: o.label, votes: Math.max(0, Number(o.votes) || 0) }));
  }

  async render(data, { skipAnimation }) {
    this.panel.style.setProperty("--accent", /^#[0-9a-f]{6}$/i.test(data.accentColor) ? data.accentColor : "#0088fc");
    this.question.textContent = data.question || "";
    const options = this.options(data);
    const total = options.reduce((sum, o) => sum + o.votes, 0);
    const lead = Math.max(0, ...options.map((o) => o.votes));
    this.total.textContent = data.showVotes === false ? "" : `${total.toLocaleString("en-US")} votes`;

    const runs = [];
    this.rowEls.forEach((r, i) => {
      const option = options[i];
      r.row.style.display = option ? "" : "none";
      if (!option) return;
      r.label.textContent = option.label;
      r.row.classList.toggle("lead", option.votes === lead && lead > 0);
      const pct = total ? (option.votes / total) * 100 : 0;
      r.target = pct;
      if (this.visible) runs.push(this.growBar(r, pct, skipAnimation, i * 70));
      else r.pct.textContent = "0%";
    });
    await Promise.all(runs);
  }

  growBar(r, pct, skip, delay) {
    const width = `${(BAR_WIDTH + 152) * (pct / 100)}px`;
    const from = r.shown || 0;
    const duration = skip ? 0 : 900;
    const start = performance.now() + (skip ? 0 : delay);
    const tick = (now) => {
      const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      r.pct.textContent = `${Math.round(from + (pct - from) * eased)}%`;
      if (t < 1 && this.visible) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    r.shown = pct;
    const kf = [{ width }];
    return Promise.all([
      this.animate(r.fill, kf, { duration: 900, delay }, skip),
      this.animate(r.glow, kf, { duration: 900, delay }, skip),
    ]).then(() => { r.pct.textContent = `${Math.round(pct)}%`; });
  }

  async animateIn(skip) {
    await this.animate(this.panel, [{ transform: "translateX(900px)" }, { transform: "translateX(0)" }], { duration: 650 }, skip);
    await Promise.all(this.rowEls.filter((r) => r.target !== undefined).map((r, i) => this.growBar(r, r.target, skip, i * 90)));
  }

  async animateOut(skip) {
    await this.animate(this.panel, [{ transform: "translateX(900px)" }], { duration: 450, easing: EASE_OUT }, skip);
    for (const r of this.rowEls) {
      r.shown = 0;
      r.fill.style.width = "0px";
      r.glow.style.width = "0px";
      r.pct.textContent = "0%";
    }
  }
}

export default Poll;
