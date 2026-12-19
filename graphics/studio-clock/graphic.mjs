/**
 * NeurixOne Studio Clock. EBU OGraf v1 graphic.
 * Live time for any time zone, with an optional city label.
 * Copyright (c) 2026 Neurixmedia LLC. MIT License.
 */
import { NxGraphic, EASE_OUT } from "./lib/nx-graphic.mjs";

class StudioClock extends NxGraphic {
  defaults() {
    return { label: "NEW YORK", timeZone: "America/New_York", hour12: true, showSeconds: true };
  }

  css() {
    return `
      .clock {
        position: absolute; right: 96px; top: 64px; display: flex; align-items: stretch; height: 84px;
        transform: translateY(-170px);
      }
      .city {
        display: flex; align-items: center; gap: 14px; padding: 0 26px 0 34px;
        background: linear-gradient(100deg, #0d2c4f 0%, #12406f 100%);
        clip-path: polygon(22px 0, 100% 0, 100% 100%, 0 100%);
        font-size: 26px; font-weight: 700; letter-spacing: 0.16em; color: #cfe5fb;
      }
      .time { display: flex; align-items: baseline; gap: 10px; padding: 14px 30px 0; background: #f2f6fb; color: #0d2c4f; }
      .hm { font-size: 50px; font-weight: 700; line-height: 1; }
      .ss { font-size: 32px; font-weight: 600; color: #4a6d92; }
      .ampm { font-size: 24px; font-weight: 700; color: #4a6d92; letter-spacing: 0.06em; }
      .hidden { display: none; }
    `;
  }

  build(stage) {
    this.clock = this.el("div", "clock", stage);
    this.city = this.el("div", "city", this.clock);
    this.el("span", "key", this.city);
    this.cityText = this.el("span", "", this.city);
    const time = this.el("div", "time", this.clock);
    this.hm = this.el("span", "hm", time);
    this.ss = this.el("span", "ss", time);
    this.ampm = this.el("span", "ampm", time);
    this.every(250, () => this.tick());
  }

  async render(data) {
    this.cityText.textContent = data.label || "";
    this.city.classList.toggle("hidden", !data.label);
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: data.timeZone });
      this.zone = data.timeZone;
    } catch {
      this.zone = undefined;
    }
    this.tick();
  }

  tick() {
    const d = this.data;
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: this.zone, hour: "numeric", minute: "2-digit", second: "2-digit", hour12: d.hour12 !== false,
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value || "";
    const hour = d.hour12 !== false ? get("hour") : get("hour").padStart(2, "0");
    this.hm.textContent = `${hour}:${get("minute")}`;
    this.ss.textContent = d.showSeconds === false ? "" : get("second");
    this.ss.classList.toggle("hidden", d.showSeconds === false);
    this.ampm.textContent = d.hour12 !== false ? get("dayPeriod") : "";
    this.ampm.classList.toggle("hidden", d.hour12 === false);
  }

  async animateIn(skip) {
    await this.animate(this.clock, [{ transform: "translateY(-170px)" }, { transform: "translateY(0)" }], { duration: 600 }, skip);
  }

  async animateOut(skip) {
    await this.animate(this.clock, [{ transform: "translateY(-170px)" }], { duration: 420, easing: EASE_OUT }, skip);
  }
}

export default StudioClock;
