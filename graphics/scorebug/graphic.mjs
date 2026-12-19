/**
 * NeurixOne Score Bug. EBU OGraf v1 graphic.
 * Two teams, scores, period and a game clock that counts down or up.
 * Copyright (c) 2026 Neurixmedia LLC. MIT License.
 */
import { NxGraphic, EASE_OUT } from "./lib/nx-graphic.mjs";

const HEX = /^#[0-9a-f]{6}$/i;

function parseClock(value) {
  const match = /^(\d{1,3}):([0-5]\d)$/.exec(String(value || "").trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
}

function formatClock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

class ScoreBug extends NxGraphic {
  defaults() {
    return {
      homeName: "LIONS", homeScore: 0, homeColor: "#c8102e",
      awayName: "HAWKS", awayScore: 0, awayColor: "#0b6e4f",
      period: "1ST", clock: "12:00", clockDirection: "down",
    };
  }

  css() {
    return `
      .bug { position: absolute; left: 96px; top: 64px; display: flex; height: 76px; transform: translateY(-160px); }
      .team { display: flex; align-items: center; gap: 14px; padding: 0 24px; min-width: 150px; font-size: 36px; font-weight: 700; letter-spacing: 0.04em; }
      .team .key { width: 12px; height: 12px; background: #fff; box-shadow: 0 0 10px rgba(255,255,255,0.8); }
      .score { display: flex; align-items: center; justify-content: center; width: 96px; background: #f2f6fb; color: #0d2c4f; font-size: 48px; font-weight: 700; }
      .info {
        display: flex; align-items: center; gap: 20px; padding: 0 40px 0 26px;
        background: linear-gradient(100deg, #0d2c4f 0%, #12406f 100%);
        clip-path: polygon(0 0, 100% 0, calc(100% - 24px) 100%, 0 100%);
      }
      .period { font-size: 28px; font-weight: 600; color: #9fc9f5; letter-spacing: 0.08em; }
      .clock { font-size: 42px; font-weight: 700; min-width: 110px; }
      .flash { position: absolute; inset: 0; background: #ffffff; opacity: 0; }
      .score { position: relative; overflow: hidden; }
    `;
  }

  build(stage) {
    this.bug = this.el("div", "bug", stage);
    this.home = this.el("div", "team", this.bug);
    this.el("span", "key", this.home);
    this.homeName = this.el("span", "", this.home);
    this.homeScore = this.el("div", "score", this.bug);
    this.homeValue = this.el("span", "", this.homeScore);
    this.homeFlash = this.el("span", "flash", this.homeScore);
    this.away = this.el("div", "team", this.bug);
    this.el("span", "key", this.away);
    this.awayName = this.el("span", "", this.away);
    this.awayScore = this.el("div", "score", this.bug);
    this.awayValue = this.el("span", "", this.awayScore);
    this.awayFlash = this.el("span", "flash", this.awayScore);
    const info = this.el("div", "info", this.bug);
    this.period = this.el("span", "period", info);
    this.clockText = this.el("span", "clock", info);

    this.clockSeconds = 0;
    this.clockTimer = undefined;
    this.actions = {
      startClock: () => this.startClock(),
      stopClock: () => this.stopClock(),
      setClock: ({ time }) => {
        this.clockSeconds = parseClock(time);
        this.data.clock = formatClock(this.clockSeconds);
        this.clockText.textContent = this.data.clock;
      },
    };
  }

  async render(data, { skipAnimation, initial }) {
    this.home.style.background = HEX.test(data.homeColor) ? data.homeColor : "#c8102e";
    this.away.style.background = HEX.test(data.awayColor) ? data.awayColor : "#0b6e4f";
    this.homeName.textContent = String(data.homeName || "").slice(0, 12);
    this.awayName.textContent = String(data.awayName || "").slice(0, 12);
    this.period.textContent = data.period || "";

    const flashes = [];
    for (const [value, flash, score] of [[this.homeValue, this.homeFlash, data.homeScore], [this.awayValue, this.awayFlash, data.awayScore]]) {
      const next = String(Number(score) || 0);
      if (!initial && value.textContent !== next && !skipAnimation && this.visible) {
        flashes.push(this.animate(flash, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 700, easing: EASE_OUT }));
        flashes.push(this.animate(value, [{ transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 500 }));
      }
      value.textContent = next;
    }

    const hasClock = data.clock !== "" && data.clock !== null;
    this.clockText.style.display = hasClock ? "" : "none";
    if (hasClock && data.clock !== undefined && !this.clockTimer) {
      this.clockSeconds = parseClock(data.clock);
      this.clockText.textContent = formatClock(this.clockSeconds);
    }
    await Promise.all(flashes);
  }

  startClock() {
    if (this.clockTimer) return;
    this.clockTimer = this.every(1000, () => {
      const down = this.data.clockDirection !== "up";
      this.clockSeconds += down ? -1 : 1;
      if (down && this.clockSeconds <= 0) {
        this.clockSeconds = 0;
        this.stopClock();
      }
      this.data.clock = formatClock(this.clockSeconds);
      this.clockText.textContent = this.data.clock;
    });
  }

  stopClock() {
    if (this.clockTimer) this.clearEvery(this.clockTimer);
    this.clockTimer = undefined;
  }

  async animateIn(skip) {
    await this.animate(this.bug, [{ transform: "translateY(-160px)" }, { transform: "translateY(0)" }], { duration: 600 }, skip);
  }

  async animateOut(skip) {
    await this.animate(this.bug, [{ transform: "translateY(-160px)" }], { duration: 420, easing: EASE_OUT }, skip);
  }

  async dispose() {
    this.stopClock();
    return super.dispose();
  }
}

export default ScoreBug;
