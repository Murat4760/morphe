/*
 * light-pull-cord.js: a pull-chain light switch that switches a theme.
 * Ported to an ES module with setup and teardown for React while keeping the
 * upstream simulation and interaction logic.
 */
export type PullCordControl = {
  pull: () => void;
  isOn: () => boolean;
};

export type PullCordRoot = HTMLElement & { cord?: PullCordControl };

const TRAVEL = 14;
const CLICK = 9;
const REARM = 3;
const G = 2200;
const STEP = 1 / 240;
const ITER = 10;
const NS = "http://www.w3.org/2000/svg";

type DragState = {
  dx: number;
  dy: number;
  x: number;
  y: number;
  px: number;
  py: number;
  moved: boolean;
};

type AutoState = {
  t: number;
  x0: number;
  y0: number;
  x: number;
  y: number;
};

export function setupPullCord(root: HTMLElement) {
  const handle = root.querySelector<HTMLButtonElement>(".pull-handle");
  if (!handle) return () => undefined;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => reduce.matches && !root.closest("[data-preview-item]");
  const target = document.querySelector<HTMLElement>(root.dataset.target || "html") || document.documentElement;
  const length = +root.dataset.length! || 104;
  const beadCount = Math.max(4, +root.dataset.beads! || 14);
  const onValue = root.dataset.on || "light";
  const offValue = root.dataset.off || "dark";
  const segment = length / beadCount;

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "pull-chain");
  svg.setAttribute("aria-hidden", "true");
  const wire = document.createElementNS(NS, "polyline");
  wire.setAttribute("class", "pull-wire");
  svg.appendChild(wire);
  const beads: SVGCircleElement[] = [];
  for (let index = 0; index < beadCount * 2 - 1; index += 1) {
    const circle = document.createElementNS(NS, "circle");
    circle.setAttribute("class", "pull-bead");
    circle.setAttribute("r", index % 2 ? "1.6" : "2.3");
    svg.appendChild(circle);
    beads.push(circle);
  }
  root.insertBefore(svg, root.firstChild);

  const x: number[] = [];
  const y: number[] = [];
  const oldX: number[] = [];
  const oldY: number[] = [];
  let anchorX = 0;
  let anchorY = 0;
  let travel = 0;
  let travelVelocity = 0;
  let clicked = false;
  let drag: DragState | null = null;
  let raf = 0;
  let last = 0;
  let accumulated = 0;
  let auto: AutoState | null = null;

  const initial = () => {
    const theme = target.getAttribute("data-theme");
    if (theme) return theme === onValue;
    return !window.matchMedia("(prefers-color-scheme: dark)").matches;
  };
  let on = initial();

  const apply = (fire: boolean) => {
    target.setAttribute("data-theme", on ? onValue : offValue);
    root.classList.toggle("is-on", on);
    handle.setAttribute("aria-checked", on ? "true" : "false");
    if (fire) root.dispatchEvent(new CustomEvent("pullcord", { detail: { on }, bubbles: true }));
  };

  const rest = () => {
    anchorX = root.clientWidth / 2;
    anchorY = 0;
    for (let index = 0; index <= beadCount; index += 1) {
      x[index] = oldX[index] = anchorX;
      y[index] = oldY[index] = anchorY + index * segment;
    }
    travel = 0;
    travelVelocity = 0;
  };

  const step = (dt: number) => {
    if (drag || auto) {
      let handleX = drag ? drag.x : auto!.x;
      let handleY = drag ? drag.y : auto!.y;
      const distance = Math.hypot(handleX - anchorX, handleY - anchorY);
      const wanted = Math.min(TRAVEL, Math.max(0, distance - length));
      if (distance > length + TRAVEL) {
        const scale = (length + TRAVEL) / distance;
        handleX = anchorX + (handleX - anchorX) * scale;
        handleY = anchorY + (handleY - anchorY) * scale;
      }
      travelVelocity = (wanted - travel) / dt;
      travel = wanted;
      x[beadCount] = oldX[beadCount] = handleX;
      y[beadCount] = oldY[beadCount] = handleY;
    } else if (travel > 0 || travelVelocity !== 0) {
      travelVelocity += (-1000 * travel - 24 * travelVelocity) * dt;
      travel += travelVelocity * dt;
      if (travel <= 0) {
        travel = 0;
        travelVelocity = 0;
      }
    }
    if (!clicked && travel >= CLICK) {
      clicked = true;
      on = !on;
      apply(true);
    } else if (clicked && travel < REARM) {
      clicked = false;
    }

    x[0] = oldX[0] = anchorX;
    y[0] = anchorY + travel;
    const free = drag || auto ? beadCount - 1 : beadCount;
    for (let index = 1; index <= free; index += 1) {
      const velocityX = (x[index] - oldX[index]) * 0.995;
      const velocityY = (y[index] - oldY[index]) * 0.995;
      oldX[index] = x[index];
      oldY[index] = y[index];
      x[index] += velocityX;
      y[index] += velocityY + G * dt * dt;
    }

    for (let iteration = 0; iteration < ITER; iteration += 1) {
      for (let index = 0; index < beadCount; index += 1) {
        const deltaX = x[index + 1] - x[index];
        const deltaY = y[index + 1] - y[index];
        const distance = Math.hypot(deltaX, deltaY) || 0.0001;
        const difference = (distance - segment) / distance;
        const weightA = index === 0 ? 0 : 1;
        const weightB = index + 1 === beadCount ? (drag || auto ? 0 : 0.35) : 1;
        if (!(weightA + weightB)) continue;
        const shareA = weightA / (weightA + weightB);
        const shareB = weightB / (weightA + weightB);
        x[index] += deltaX * difference * shareA;
        y[index] += deltaY * difference * shareA;
        x[index + 1] -= deltaX * difference * shareB;
        y[index + 1] -= deltaY * difference * shareB;
      }
    }
  };

  const energy = () => {
    let total = Math.abs(travelVelocity) + travel;
    for (let index = 1; index <= beadCount; index += 1) {
      total += Math.abs(x[index] - oldX[index]) + Math.abs(y[index] - oldY[index]) + Math.abs(x[index] - anchorX) * 0.02;
    }
    return total;
  };

  const draw = () => {
    const points: string[] = [];
    for (let index = 0; index <= beadCount; index += 1) points.push(`${x[index].toFixed(1)},${y[index].toFixed(1)}`);
    wire.setAttribute("points", points.join(" "));
    for (let index = 0; index < beads.length; index += 1) {
      const node = (index >> 1) + 1;
      const middle = index % 2;
      const beadX = middle ? (x[node] + x[node + 1]) / 2 : x[node];
      const beadY = middle ? (y[node] + y[node + 1]) / 2 : y[node];
      beads[index].setAttribute("cx", beadX.toFixed(1));
      beads[index].setAttribute("cy", beadY.toFixed(1));
    }
    const angle = Math.atan2(x[beadCount] - x[beadCount - 1], y[beadCount] - y[beadCount - 1]);
    handle.style.transform = `translate(${(x[beadCount] - handle.offsetWidth / 2).toFixed(1)}px,${y[beadCount].toFixed(1)}px) rotate(${(-angle * 180 / Math.PI).toFixed(2)}deg)`;
    root.style.setProperty("--pull-travel", `${travel.toFixed(2)}px`);
  };

  const frame = (time: number) => {
    const dt = Math.min(0.05, last ? (time - last) / 1000 : STEP);
    last = time;
    accumulated += dt;
    if (auto) {
      auto.t += dt;
      const progress = auto.t < 0.13 ? auto.t / 0.13 : auto.t < 0.2 ? 1 : -1;
      if (progress < 0) auto = null;
      else {
        const eased = 1 - Math.pow(1 - progress, 3);
        auto.x = auto.x0;
        auto.y = auto.y0 + eased * (TRAVEL + 6);
      }
    }
    while (accumulated >= STEP) {
      step(STEP);
      accumulated -= STEP;
    }
    draw();
    if (drag || auto || energy() > 0.05 * beadCount) raf = requestAnimationFrame(frame);
    else {
      raf = 0;
      last = 0;
      accumulated = 0;
    }
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const local = (event: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  };

  const pull = () => {
    root.classList.remove("is-pulling");
    if (reduced()) {
      on = !on;
      apply(true);
      return;
    }
    if (auto || drag) return;
    auto = { t: 0, x0: x[beadCount], y0: y[beadCount], x: x[beadCount], y: y[beadCount] };
    kick();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button) return;
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    const point = local(event);
    drag = {
      dx: x[beadCount] - point[0],
      dy: y[beadCount] - point[1],
      x: x[beadCount],
      y: y[beadCount],
      px: point[0],
      py: point[1],
      moved: false,
    };
    root.classList.add("is-pulling");
    kick();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!drag) return;
    const point = local(event);
    if (Math.hypot(point[0] - drag.px, point[1] - drag.py) > 4) drag.moved = true;
    drag.x = point[0] + drag.dx;
    drag.y = Math.max(anchorY + 4, point[1] + drag.dy);
    if (reduced()) {
      step(STEP);
      draw();
    }
    kick();
  };

  const release = () => {
    if (!drag) return;
    const tap = !drag.moved;
    drag = null;
    if (tap) {
      auto = null;
      pull();
      return;
    }
    root.classList.remove("is-pulling");
    if (reduced()) {
      clicked = false;
      rest();
      draw();
      return;
    }
    kick();
  };

  const onPointerCancel = () => {
    if (drag) drag.moved = true;
    release();
  };

  const onClick = (event: MouseEvent) => {
    if (event.detail === 0) {
      event.preventDefault();
      pull();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) pull();
    }
  };

  handle.addEventListener("pointerdown", onPointerDown);
  handle.addEventListener("pointermove", onPointerMove);
  handle.addEventListener("pointerup", release);
  handle.addEventListener("pointercancel", onPointerCancel);
  handle.addEventListener("lostpointercapture", onPointerCancel);
  handle.addEventListener("click", onClick);
  handle.addEventListener("keydown", onKeyDown);

  (root as PullCordRoot).cord = { pull, isOn: () => on };
  rest();
  apply(false);
  draw();
  const resizeObserver = new ResizeObserver(() => {
    if (!drag && !auto) {
      rest();
      draw();
    }
  });
  resizeObserver.observe(root);

  return () => {
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    handle.removeEventListener("pointerdown", onPointerDown);
    handle.removeEventListener("pointermove", onPointerMove);
    handle.removeEventListener("pointerup", release);
    handle.removeEventListener("pointercancel", onPointerCancel);
    handle.removeEventListener("lostpointercapture", onPointerCancel);
    handle.removeEventListener("click", onClick);
    handle.removeEventListener("keydown", onKeyDown);
    svg.remove();
    handle.style.transform = "";
    root.style.removeProperty("--pull-travel");
    root.classList.remove("is-pulling");
    delete (root as PullCordRoot).cord;
  };
}
