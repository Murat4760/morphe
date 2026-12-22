/*
 * wave-flag-picker.js: a country and language picker where the chosen flag waves and the rest hang still.
 * The chosen flag is cut into thin vertical strips, each showing its slice of the same SVG. A wave runs
 * from the pole to the free end: each strip moves by A(x) sin(kx - wt), where the height A grows from
 * nothing at the pole to its most at the fly end, is tilted to the local slope (skewY), so the strips meet
 * without steps, and is lit by that slope, lighter where the cloth faces up and darker where it turns
 * away. Every strip is one Web Animation of one wave period, looped, so it runs off the main thread
 * and the gallery timeline can read it. A newly chosen flag catches the wind over two waves; the one
 * it replaces loses it over 1.4 s and hangs flat again.
 */

export type FlagPickerApi = {
  pause: () => void;
  play: () => void;
  select: (index: number) => void;
  destroy: () => void;
};

type FlagPickerList = HTMLUListElement & { flagPicker?: FlagPickerApi };

type Strip = {
  el: HTMLSpanElement;
  shade: HTMLSpanElement;
  x: number;
};

const PERIOD = 1150;
const SAMPLES = 12;
const SETTLE = 1400;

function cloth(x: number, W: number, H: number, t: number, env: number) {
  const k = (2 * Math.PI) / (W * 0.92);
  const w = (2 * Math.PI) / (PERIOD / 1000);
  const u = x / W;
  const A = H * 0.1 * Math.pow(u, 0.85) * env;
  const dA = ((H * 0.1 * 0.85 * Math.pow(Math.max(u, 0.001), -0.15)) / W) * env;
  const ph = k * x - w * t;
  const y = A * Math.sin(ph);
  const slope = A * k * Math.cos(ph) + dA * Math.sin(ph);
  const light = Math.max(-1, Math.min(1, -slope * 2.4));
  return { y, a: (Math.atan(slope) * 180) / Math.PI, light };
}

function frame(c: ReturnType<typeof cloth>) {
  const shade =
    c.light >= 0
      ? `rgb(255 255 255 / ${(c.light * 0.3).toFixed(3)})`
      : `rgb(0 0 0 / ${(-c.light * 0.34).toFixed(3)})`;
  return { t: `translateY(${c.y.toFixed(2)}px) skewY(${c.a.toFixed(2)}deg)`, s: shade };
}

export function setupFlagPicker(list: HTMLUListElement): FlagPickerApi {
  const host = list as FlagPickerList;
  if (host.flagPicker) return host.flagPicker;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reducedStandalone = reduce.matches && !list.closest("[data-preview-item]");
  const options = Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'));
  let paused = false;
  let flying: Flag | null = null;
  let falling: Flag[] = [];
  let observer: IntersectionObserver | null = null;

  class Flag {
    opt: HTMLElement;
    box: HTMLElement;
    dead = false;
    private anims: Animation[] = [];
    private strips: Strip[] = [];
    private wrap: HTMLSpanElement;

    constructor(opt: HTMLElement) {
      const box = opt.querySelector<HTMLElement>(".fp-flag");
      const svg = box?.querySelector("svg");
      if (!box || !svg) throw new Error("A flag-picker option needs .fp-flag containing an svg.");
      const W = box.clientWidth;
      const H = box.clientHeight;
      const n = Math.max(14, Math.round(W / 3));
      const sw = W / n;
      const wrap = document.createElement("span");
      const strips: Strip[] = [];
      wrap.className = "fp-strips";
      wrap.setAttribute("aria-hidden", "true");
      for (let i = 0; i < n; i += 1) {
        const s = document.createElement("span");
        const copy = svg.cloneNode(true) as SVGSVGElement;
        const shade = document.createElement("span");
        s.className = "fp-strip";
        s.style.left = `${(i * sw).toFixed(2)}px`;
        s.style.width = `${(sw + 0.6).toFixed(2)}px`;
        copy.style.left = `${(-i * sw).toFixed(2)}px`;
        copy.style.width = `${W}px`;
        copy.style.height = `${H}px`;
        shade.className = "fp-shade";
        s.appendChild(copy);
        s.appendChild(shade);
        wrap.appendChild(s);
        strips.push({ el: s, shade, x: (i + 0.5) * sw });
      }
      box.appendChild(wrap);
      box.classList.add("is-waving");
      this.opt = opt;
      this.box = box;
      this.wrap = wrap;
      this.strips = strips;
    }

    private track(t0: number, ms: number, envOf: (progress: number) => number) {
      const W = this.box.clientWidth;
      const H = this.box.clientHeight;
      const steps = Math.max(2, Math.round((ms / PERIOD) * SAMPLES));
      return this.strips.map((s) => {
        const tf: Keyframe[] = [];
        const sh: Keyframe[] = [];
        for (let j = 0; j <= steps; j += 1) {
          const f = frame(cloth(s.x, W, H, (t0 + (ms * j) / steps) / 1000, envOf(j / steps)));
          tf.push({ transform: f.t });
          sh.push({ backgroundColor: f.s });
        }
        return [tf, sh] as const;
      });
    }

    private run(frames: readonly (readonly [Keyframe[], Keyframe[]])[], opts: KeyframeAnimationOptions) {
      frames.forEach((fs, i) => {
        this.anims.push(this.strips[i].el.animate(fs[0], opts), this.strips[i].shade.animate(fs[1], opts));
      });
    }

    private still() {
      const W = this.box.clientWidth;
      const H = this.box.clientHeight;
      const f = this.strips.map((s) => frame(cloth(s.x, W, H, 0.32, 0.55)));
      this.strips.forEach((s, i) => {
        s.el.style.transform = f[i].t;
        s.shade.style.backgroundColor = f[i].s;
      });
    }

    start() {
      if (reducedStandalone || paused) {
        this.still();
        return;
      }
      this.run(this.track(0, 2 * PERIOD, (p) => p * p * (3 - 2 * p)), { duration: 2 * PERIOD, easing: "linear" });
      this.run(this.track(0, PERIOD, () => 1), {
        duration: PERIOD,
        delay: 2 * PERIOD,
        iterations: Infinity,
        easing: "linear",
        fill: "none",
      });
      this.anims[0].id = "flag catches the wind";
      this.anims[this.strips.length * 2].id = "flag waves";
    }

    animated() {
      return this.anims.length > 0;
    }

    pause() {
      this.anims.forEach((a) => a.pause());
    }

    play() {
      this.anims.forEach((a) => {
        if (a.playState === "paused") a.play();
      });
    }

    stop() {
      if (reducedStandalone || paused || !this.anims.length) {
        this.remove();
        return;
      }
      const a0 = this.anims[0];
      const loop = this.anims[this.strips.length * 2];
      const loopTime = loop.currentTime as number | null;
      const firstTime = a0.currentTime as number | null;
      let t = loopTime != null && loopTime >= 2 * PERIOD ? loopTime - 2 * PERIOD : null;
      let env0 = 1;
      if (t === null) {
        const c = Math.min(1, (firstTime || 0) / (2 * PERIOD));
        env0 = c * c * (3 - 2 * c);
        t = firstTime || 0;
      }
      t %= PERIOD;
      this.anims.forEach((a) => a.cancel());
      this.anims = [];
      this.run(this.track(t, SETTLE, (p) => env0 * (1 - p) * (1 - p)), {
        duration: SETTLE,
        easing: "linear",
        fill: "forwards",
      });
      this.anims[0].id = "flag falls still";
      this.anims[0].finished.then(() => this.remove(), () => {});
    }

    remove() {
      this.anims.forEach((a) => a.cancel());
      this.anims = [];
      if (this.wrap.parentNode) this.wrap.parentNode.removeChild(this.wrap);
      this.box.classList.remove("is-waving");
      this.dead = true;
    }
  }

  function choose(opt: HTMLElement, focus: boolean) {
    if (focus) opt.focus();
    if (opt.getAttribute("aria-selected") === "true" && flying) return;
    options.forEach((o) => {
      const on = o === opt;
      o.setAttribute("aria-selected", on ? "true" : "false");
      o.tabIndex = on ? 0 : -1;
    });
    if (flying) {
      falling.push(flying);
      flying.stop();
    }
    falling = falling.filter((g) => {
      if (g.opt === opt) g.remove();
      return !g.dead;
    });
    flying = new Flag(opt);
    flying.start();
    list.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { option: opt } }));
  }

  const clickHandlers = options.map((option) => {
    const handler = () => choose(option, true);
    option.addEventListener("click", handler);
    return { option, handler };
  });

  const keydownHandler = (e: KeyboardEvent) => {
    const i = options.indexOf(document.activeElement as HTMLElement);
    const k = e.key;
    let j = i;
    if (i < 0) return;
    if (k === "ArrowRight" || k === "ArrowDown") j = Math.min(options.length - 1, i + 1);
    else if (k === "ArrowLeft" || k === "ArrowUp") j = Math.max(0, i - 1);
    else if (k === "Home") j = 0;
    else if (k === "End") j = options.length - 1;
    else if (k === "Enter" || k === " ") j = i;
    else return;
    e.preventDefault();
    choose(options[j], true);
  };
  list.addEventListener("keydown", keydownHandler);

  const api: FlagPickerApi = {
    pause() {
      paused = true;
      if (flying) flying.pause();
      falling.forEach((f) => f.pause());
    },
    play() {
      paused = false;
      falling.forEach((f) => f.play());
      if (!flying) return;
      if (flying.animated()) flying.play();
      else {
        const option = flying.opt;
        flying.remove();
        flying = new Flag(option);
        flying.start();
      }
    },
    select(index) {
      choose(options[index], false);
    },
    destroy() {
      observer?.disconnect();
      list.removeEventListener("keydown", keydownHandler);
      clickHandlers.forEach(({ option, handler }) => option.removeEventListener("click", handler));
      flying?.remove();
      falling.forEach((f) => f.remove());
      flying = null;
      falling = [];
      list.classList.remove("is-ready");
      host.flagPicker = undefined;
    },
  };

  host.flagPicker = api;
  options.forEach((option) => {
    option.tabIndex = option.getAttribute("aria-selected") === "true" ? 0 : -1;
  });
  const first = options.filter((option) => option.getAttribute("aria-selected") === "true")[0] || options[0];
  if (first && first.tabIndex !== 0) first.tabIndex = 0;
  list.classList.add("is-ready");

  function begin() {
    if (!first) return;
    flying = new Flag(first);
    flying.start();
  }

  if (reducedStandalone || !("IntersectionObserver" in window)) begin();
  else {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          observer?.disconnect();
          if (!flying) begin();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(list);
  }

  return api;
}
