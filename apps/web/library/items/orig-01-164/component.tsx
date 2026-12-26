"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AmbientLight,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  FrontSide,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";

import "./bottle-label-turn.css";

export type BottleLabelSide = "front" | "back";

export type BottleLabelText = {
  title: string;
  lines: string[];
  footer?: string;
};

type BottleLabelTurnProps = {
  frontLabel: BottleLabelText;
  backLabel: BottleLabelText;
  side?: BottleLabelSide;
  defaultSide?: BottleLabelSide;
  onSideChange?: (side: BottleLabelSide) => void;
  turnDuration?: number;
  className?: string;
};

type DragState = {
  pointerId: number;
  startX: number;
  startAngle: number;
  moved: boolean;
  history: Array<{ x: number; time: number }>;
};

type RuntimeControls = {
  showSide: (side: BottleLabelSide) => void;
  snapTo: (angle: number) => void;
};

const TAU = Math.PI * 2;

function easeInOutCubic(progress: number) {
  return progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
}

function targetForSide(side: BottleLabelSide, current: number) {
  const base = side === "back" ? Math.PI : 0;
  const turns = Math.round((current - base) / TAU);
  return base + turns * TAU;
}

function fitText(context: CanvasRenderingContext2D, text: string, width: number, size: number, weight: number) {
  let next = size;
  do {
    context.font = `${weight} ${next}px system-ui, sans-serif`;
    if (context.measureText(text).width <= width) break;
    next -= 1;
  } while (next > 18);
  return next;
}

function drawLabel(label: BottleLabelText, back: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#eef0ec";
  context.fillRect(18, 18, canvas.width - 36, canvas.height - 36);
  context.strokeStyle = "#14181a";
  context.lineWidth = 7;
  context.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
  context.lineWidth = 2;
  context.strokeRect(43, 43, canvas.width - 86, canvas.height - 86);

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#5c666b";
  context.font = "700 20px ui-monospace, monospace";
  context.fillText(back ? "BACK LABEL" : "FRONT LABEL", 192, 76);

  context.fillStyle = "#14181a";
  const titleSize = fitText(context, label.title, 286, back ? 40 : 46, 800);
  context.font = `800 ${titleSize}px system-ui, sans-serif`;
  context.fillText(label.title, 192, back ? 136 : 142);

  context.strokeStyle = "#14181a";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(91, 177);
  context.lineTo(293, 177);
  context.stroke();

  const lines = label.lines.filter(Boolean).slice(0, 4);
  const lineSize = lines.reduce(
    (size, line) => Math.min(size, fitText(context, line, 280, 27, 650)),
    27,
  );
  context.font = `650 ${lineSize}px system-ui, sans-serif`;
  const start = lines.length > 2 ? 225 : 245;
  lines.forEach((line, index) => {
    context.fillText(line, 192, start + index * 43);
  });

  context.fillStyle = "#5c666b";
  context.font = "700 20px ui-monospace, monospace";
  if (label.footer) context.fillText(label.footer, 192, 442);

  context.strokeStyle = "#5c666b";
  context.lineWidth = 1.5;
  for (let x = 72; x <= 312; x += 24) {
    context.beginPath();
    context.moveTo(x, 394);
    context.lineTo(x + 12, 410);
    context.stroke();
  }

  return canvas;
}

function makeLabelTexture(label: BottleLabelText, back: boolean) {
  const texture = new CanvasTexture(drawLabel(label, back));
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function makeShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 63);
    gradient.addColorStop(0, "rgba(20, 24, 26, 0.24)");
    gradient.addColorStop(0.58, "rgba(20, 24, 26, 0.12)");
    gradient.addColorStop(1, "rgba(20, 24, 26, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function makeBottleGeometry() {
  const points = [
    new Vector2(0, -1.58),
    new Vector2(0.44, -1.58),
    new Vector2(0.56, -1.51),
    new Vector2(0.61, -1.32),
    new Vector2(0.62, -0.96),
    new Vector2(0.62, 0.32),
    new Vector2(0.58, 0.5),
    new Vector2(0.46, 0.78),
    new Vector2(0.28, 1.0),
    new Vector2(0.22, 1.18),
    new Vector2(0.22, 1.43),
    new Vector2(0.18, 1.48),
    new Vector2(0, 1.48),
  ];
  return new LatheGeometry(points, 72);
}

function makeCurvedLabelGeometry() {
  return new CylinderGeometry(0.635, 0.635, 1.16, 32, 1, true, -0.78, 1.56);
}

export default function BottleLabelTurn({
  frontLabel,
  backLabel,
  side,
  defaultSide = "front",
  onSideChange,
  turnDuration = 850,
  className = "",
}: BottleLabelTurnProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controlsRef = useRef<RuntimeControls | null>(null);
  const controlled = typeof side === "string";
  const [internalSide, setInternalSide] = useState<BottleLabelSide>(defaultSide);
  const activeSide = controlled ? (side as BottleLabelSide) : internalSide;
  const activeSideRef = useRef(activeSide);
  const turnDurationRef = useRef(turnDuration);
  const [glError, setGlError] = useState(false);
  const instructionsId = `blt-help-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const chooseSide = (next: BottleLabelSide) => {
    if (!controlled) setInternalSide(next);
    onSideChange?.(next);
  };
  const chooseSideRef = useRef(chooseSide);

  useEffect(() => {
    chooseSideRef.current = chooseSide;
  });

  useEffect(() => {
    activeSideRef.current = activeSide;
    controlsRef.current?.showSide(activeSide);
    canvasRef.current?.setAttribute("aria-checked", String(activeSide === "back"));
  }, [activeSide]);

  useEffect(() => {
    turnDurationRef.current = turnDuration;
  }, [turnDuration]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    let renderer: WebGLRenderer;
    let shaderFailed = false;
    try {
      const canvas = document.createElement("canvas");
      canvas.className = "blt-canvas";
      canvas.tabIndex = 0;
      canvas.setAttribute("role", "switch");
      canvas.setAttribute("aria-checked", String(activeSideRef.current === "back"));
      canvas.setAttribute("aria-label", "Bottle label side");
      canvas.setAttribute("aria-describedby", instructionsId);
      stage.appendChild(canvas);
      canvasRef.current = canvas;
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
      if (!renderer.getContext()) throw new Error("No WebGL context");
      renderer.debug.onShaderError = () => {
        shaderFailed = true;
        setGlError(true);
      };
    } catch {
      setGlError(true);
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      renderer.dispose();
      return undefined;
    }

    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 20);
    camera.position.set(0, 0.12, 6.4);
    camera.lookAt(0, -0.04, 0);

    const ambient = new AmbientLight(0xffffff, 1.1);
    const hemisphere = new HemisphereLight(0xffffff, 0x5c666b, 1.25);
    const key = new DirectionalLight(0xffffff, 2.2);
    key.position.set(-3.4, 4.8, 4.5);
    const rim = new DirectionalLight(0xffffff, 0.85);
    rim.position.set(3.2, 1.5, -3.5);
    scene.add(ambient, hemisphere, key, rim);

    const bottle = new Group();
    scene.add(bottle);

    const bottleGeometry = makeBottleGeometry();
    const glassMaterial = new MeshPhysicalMaterial({
      color: 0x2f4640,
      roughness: 0.18,
      metalness: 0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: 0.62,
      side: DoubleSide,
    });
    const glass = new Mesh(bottleGeometry, glassMaterial);
    bottle.add(glass);

    const neckGeometry = new CylinderGeometry(0.24, 0.24, 0.13, 48);
    const corkGeometry = new CylinderGeometry(0.19, 0.2, 0.32, 48);
    const capMaterial = new MeshStandardMaterial({ color: 0x14181a, roughness: 0.48, metalness: 0.05 });
    const corkMaterial = new MeshStandardMaterial({ color: 0x5c666b, roughness: 0.82, metalness: 0 });
    const neck = new Mesh(neckGeometry, capMaterial);
    neck.position.y = 1.45;
    const cork = new Mesh(corkGeometry, corkMaterial);
    cork.position.y = 1.63;
    bottle.add(neck, cork);

    const labelGeometry = makeCurvedLabelGeometry();
    const frontTexture = makeLabelTexture(frontLabel, false);
    const backTexture = makeLabelTexture(backLabel, true);
    const frontMaterial = new MeshStandardMaterial({ map: frontTexture, roughness: 0.72, metalness: 0, side: FrontSide });
    const backMaterial = new MeshStandardMaterial({ map: backTexture, roughness: 0.72, metalness: 0, side: FrontSide });
    const front = new Mesh(labelGeometry, frontMaterial);
    front.position.y = -0.34;
    const back = new Mesh(labelGeometry, backMaterial);
    back.position.y = -0.34;
    back.rotation.y = Math.PI;
    bottle.add(front, back);

    const highlightGeometry = new PlaneGeometry(0.07, 1.72);
    const highlightMaterial = new MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: DoubleSide,
    });
    const highlight = new Mesh(highlightGeometry, highlightMaterial);
    highlight.position.set(-0.34, -0.1, 0.57);
    highlight.rotation.y = -0.23;
    bottle.add(highlight);

    const shadowTexture = makeShadowTexture();
    const shadowGeometry = new CircleGeometry(1, 56);
    const shadowMaterial = new MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
    });
    const shadow = new Mesh(shadowGeometry, shadowMaterial);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.64;
    shadow.scale.set(0.92, 0.42, 1);
    scene.add(shadow);

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedNow = () => reduceQuery.matches && !stage.closest("[data-preview-item]");
    const initialAngle = activeSideRef.current === "back" ? Math.PI : 0;
    const motion = {
      angle: initialAngle,
      startAngle: initialAngle,
      target: initialAngle,
      startedAt: 0,
      duration: 1,
      frame: 0,
      drag: null as DragState | null,
    };
    let visible = true;

    const render = () => {
      if (shaderFailed) return;
      bottle.rotation.y = motion.angle;
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      motion.frame = 0;
      if (!visible || document.hidden) return;
      const progress = Math.min(1, (now - motion.startedAt) / motion.duration);
      motion.angle = motion.startAngle + (motion.target - motion.startAngle) * easeInOutCubic(progress);
      render();
      if (progress < 1) motion.frame = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!motion.frame && visible && !document.hidden) motion.frame = window.requestAnimationFrame(tick);
    };

    const moveTo = (target: number, immediate = false) => {
      motion.startAngle = motion.angle;
      motion.target = target;
      motion.startedAt = performance.now();
      motion.duration = immediate || reducedNow() ? 1 : Math.max(180, turnDurationRef.current);
      if (motion.duration <= 1) {
        motion.angle = target;
        motion.startAngle = target;
        render();
        return;
      }
      wake();
    };

    const controls: RuntimeControls = {
      showSide(next) {
        moveTo(targetForSide(next, motion.angle));
      },
      snapTo(angle) {
        moveTo(angle);
      },
    };
    controlsRef.current = controls;

    const resize = () => {
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };

    const endDrag = (event: PointerEvent) => {
      const drag = motion.drag;
      if (!drag || event.pointerId !== drag.pointerId) return;
      motion.drag = null;
      canvas.classList.remove("blt-canvas--dragging");
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);

      if (!drag.moved) {
        chooseSideRef.current(activeSideRef.current === "front" ? "back" : "front");
        return;
      }

      const history = drag.history;
      let velocity = 0;
      if (history.length > 1) {
        const first = history[0];
        const last = history[history.length - 1];
        const elapsed = Math.max(1, last.time - first.time);
        velocity = ((last.x - first.x) / elapsed) * 0.012 * 1000;
      }
      const projected = motion.angle + velocity * 0.16;
      const detentIndex = Math.round(projected / Math.PI);
      const detent = detentIndex * Math.PI;
      const next = Math.abs(detentIndex) % 2 === 1 ? "back" : "front";
      controls.snapTo(detent);
      chooseSideRef.current(next);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(event.pointerId);
      motion.drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startAngle: motion.angle,
        moved: false,
        history: [{ x: event.clientX, time: performance.now() }],
      };
      canvas.classList.add("blt-canvas--dragging");
    };

    const onPointerMove = (event: PointerEvent) => {
      const drag = motion.drag;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const delta = event.clientX - drag.startX;
      if (Math.abs(delta) > 4) drag.moved = true;
      motion.angle = drag.startAngle + delta * 0.012;
      motion.startAngle = motion.angle;
      motion.target = motion.angle;
      const now = performance.now();
      drag.history.push({ x: event.clientX, time: now });
      while (drag.history.length > 5 || (drag.history.length > 1 && now - drag.history[0].time > 110)) {
        drag.history.shift();
      }
      render();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      let next: BottleLabelSide | null = null;
      if (event.key === "ArrowRight" || event.key === "End") next = "back";
      if (event.key === "ArrowLeft" || event.key === "Home") next = "front";
      if (event.key === " " || event.key === "Enter" || event.key === "ArrowUp" || event.key === "ArrowDown") {
        next = activeSideRef.current === "front" ? "back" : "front";
      }
      if (!next) return;
      event.preventDefault();
      chooseSideRef.current(next);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) wake();
    });
    intersectionObserver.observe(stage);
    const onVisibility = () => {
      if (!document.hidden) wake();
    };
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("lostpointercapture", endDrag);
    canvas.addEventListener("keydown", onKeyDown);

    resize();

    return () => {
      controlsRef.current = null;
      window.cancelAnimationFrame(motion.frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("lostpointercapture", endDrag);
      canvas.removeEventListener("keydown", onKeyDown);
      for (const geometry of new Set([bottleGeometry, neckGeometry, corkGeometry, labelGeometry, highlightGeometry, shadowGeometry])) {
        geometry.dispose();
      }
      for (const material of [glassMaterial, capMaterial, corkMaterial, frontMaterial, backMaterial, highlightMaterial, shadowMaterial]) {
        material.dispose();
      }
      for (const texture of [frontTexture, backTexture, shadowTexture]) texture.dispose();
      renderer.forceContextLoss();
      renderer.dispose();
      canvas.remove();
      canvasRef.current = null;
    };
  }, [backLabel, frontLabel, instructionsId]);

  if (glError) throw new Error("WebGL is unavailable for Bottle label turn.");

  const labelProps = (label: BottleLabelText, labelSide: BottleLabelSide) => (
    <article className="blt-label" data-active={activeSide === labelSide || undefined}>
      <h3>{labelSide === "front" ? "Front" : "Back"}</h3>
      <p>{label.title}</p>
      <ul>
        {label.lines.filter(Boolean).slice(0, 3).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {label.footer && <span>{label.footer}</span>}
    </article>
  );

  return (
    <section className={`blt ${className}`.trim()} aria-label="Bottle label turn" data-side={activeSide}>
      <div className="blt-card">
        <div ref={stageRef} className="blt-stage" />
        <div className="blt-panel">
          <div className="blt-labels">
            {labelProps(frontLabel, "front")}
            {labelProps(backLabel, "back")}
          </div>
          <p className="blt-help" id={instructionsId}>
            Drag the bottle or use arrow keys.
          </p>
          <button
            type="button"
            className="blt-toggle"
            onClick={() => chooseSide(activeSide === "front" ? "back" : "front")}
          >
            {activeSide === "front" ? "Show back" : "Show front"}
          </button>
          <p className="blt-status" role="status" aria-live="polite">
            Showing the {activeSide} label.
          </p>
        </div>
      </div>
    </section>
  );
}
