/*
 * tear-ticket.js: tear the .tt-stub off a .tt ticket.
 *   Drag the stub down or to the right: it turns on its bottom corner as the tear runs down the
 *   perforation. Past data-tear px (default 110) it comes off and drops away; let go before that and
 *   it springs back. Enter, Space or a plain click tears it in one go.
 *   A [data-tt-reset] button in the same .tt-group puts the stub back; .tt-status there is told.
 * The ticket gets .is-torn and fires "tickettear"; reset fires "ticketreset".
 * Reduced motion: dragging still turns the stub, but it vanishes instead of falling and snaps back.
 */

export interface TearTicketController {
  tearByKey: () => void;
  destroy: () => void;
}

export function setupTearTicket(t: HTMLElement): TearTicketController {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reducedMotion = () => reduce.matches && !t.closest("[data-preview-item]");
  const MAXR = 16;
  const stub = t.querySelector<HTMLButtonElement>(".tt-stub");
  if (!stub) {
    return { tearByKey() {}, destroy() {} };
  }
  const tearStub = stub;
  const group = t.closest(".tt-group") || t.parentNode;
  const reset = group?.querySelector<HTMLButtonElement>("[data-tt-reset]") ?? null;
  const status = group?.querySelector<HTMLElement>(".tt-status") ?? null;
  const DIST = Number(t.dataset.tear) || 110;
  const tearX1 = (40 * DIST) / 110;
  const tearX2 = (70 * DIST) / 110;
  let start: { x: number; y: number } | null = null;
  let moved = false;
  let torn = false;
  let anim: Animation | null = null;
  let destroyed = false;

  function token(name: string, fallback: string) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }

  function pose(q: number) {
    tearStub.style.transform = "rotate(" + (q * MAXR).toFixed(2) + "deg) translateX(" + (q * 6).toFixed(1) + "px)";
  }
  function say(msg: string) {
    if (status) status.textContent = msg;
  }
  function stop() {
    if (anim) {
      anim.cancel();
      anim = null;
    }
  }

  function tear() {
    if (torn || destroyed) return;
    torn = true;
    start = null;
    stop();
    const from = tearStub.style.transform;
    function done() {
      anim = null;
      if (destroyed) return;
      t.classList.add("is-torn");
      tearStub.style.transform = "";
      if (reset) {
        reset.hidden = false;
        if (t.contains(document.activeElement)) reset.focus();
      }
      say(t.dataset.done || "Stub torn off.");
      t.dispatchEvent(new CustomEvent("tickettear", { bubbles: true }));
    }
    if (reducedMotion()) {
      done();
      return;
    }
    anim = tearStub.animate(
      [
        { transform: from, opacity: 1 },
        { transform: `translate(${tearX1}px, 60px) rotate(30deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${tearX2}px, 340px) rotate(58deg)`, opacity: 0 },
      ],
      { duration: 900, easing: token("--ease-in", "ease-in") },
    );
    anim.onfinish = done;
  }

  function springBack() {
    const from = tearStub.style.transform;
    pose(0);
    if (reducedMotion() || !from) return;
    stop();
    anim = tearStub.animate([{ transform: from }, { transform: tearStub.style.transform }], {
      duration: 600,
      easing: token("--ease-spring", "ease-out"),
    });
  }

  function tearByKey() {
    if (torn || destroyed) return;
    stop();
    if (reducedMotion()) {
      tear();
      return;
    }
    anim = tearStub.animate([{ transform: "none" }, { transform: "rotate(" + MAXR + "deg) translateX(6px)" }], {
      duration: 380,
      easing: token("--ease-inout", "ease-in-out"),
    });
    anim.onfinish = function () {
      pose(1);
      tear();
    };
  }

  function onPointerDown(e: PointerEvent) {
    if (torn || e.button > 0) return;
    stop();
    start = { x: e.clientX, y: e.clientY };
    moved = false;
    tearStub.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent) {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    const q = Math.max(0, dx, dy) / DIST;
    if (q >= 1) {
      pose(1);
      tear();
    } else {
      pose(q);
    }
  }

  function release() {
    if (!start) return;
    start = null;
    if (!torn) springBack();
  }

  function onClick() {
    if (moved) {
      moved = false;
      return;
    }
    tearByKey();
  }

  function onResetClick() {
    if (!reset) return;
    stop();
    torn = false;
    pose(0);
    t.classList.remove("is-torn");
    reset.hidden = true;
    say(t.dataset.reset || "Stub is back on.");
    tearStub.focus();
    if (!reducedMotion()) {
      anim = tearStub.animate(
        [
          { opacity: 0, transform: "translateY(-14px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 450, easing: token("--ease-out", "ease-out") },
      );
    }
    t.dispatchEvent(new CustomEvent("ticketreset", { bubbles: true }));
  }

  tearStub.addEventListener("pointerdown", onPointerDown);
  tearStub.addEventListener("pointermove", onPointerMove);
  tearStub.addEventListener("pointerup", release);
  tearStub.addEventListener("pointercancel", release);
  tearStub.addEventListener("click", onClick);
  if (reset) {
    reset.hidden = true;
    reset.addEventListener("click", onResetClick);
  }

  return {
    tearByKey,
    destroy() {
      destroyed = true;
      stop();
      tearStub.removeEventListener("pointerdown", onPointerDown);
      tearStub.removeEventListener("pointermove", onPointerMove);
      tearStub.removeEventListener("pointerup", release);
      tearStub.removeEventListener("pointercancel", release);
      tearStub.removeEventListener("click", onClick);
      reset?.removeEventListener("click", onResetClick);
    },
  };
}
