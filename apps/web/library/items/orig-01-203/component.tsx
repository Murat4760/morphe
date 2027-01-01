"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Shape,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import "./loaf-slicer.css";

type LoafSlicerProps = {
  defaultThickness?: number;
  autoDemo?: boolean;
  className?: string;
};

type SlicerRuntime = {
  update: (millimetres: number, count: number, animate: boolean) => void;
};

const MIN_MM = 8;
const MAX_MM = 18;
const MAX_SLICES = 9;

function clampThickness(value: number) {
  return Math.min(MAX_MM, Math.max(MIN_MM, Math.round(value)));
}

function countForThickness(millimetres: number) {
  return Math.max(5, Math.min(MAX_SLICES, Math.floor(96 / millimetres)));
}

function sizeWord(millimetres: number) {
  if (millimetres <= 11) return "thin";
  if (millimetres >= 16) return "thick";
  return "medium";
}

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

function makeSliceGeometry(depth = 1) {
  const shape = new Shape();
  shape.moveTo(-0.52, 0.02);
  shape.lineTo(-0.52, 0.36);
  shape.bezierCurveTo(-0.52, 0.73, -0.31, 0.96, 0, 0.98);
  shape.bezierCurveTo(0.31, 0.96, 0.52, 0.73, 0.52, 0.36);
  shape.lineTo(0.52, 0.02);
  shape.quadraticCurveTo(0.5, 0, 0.45, 0);
  shape.lineTo(-0.45, 0);
  shape.quadraticCurveTo(-0.5, 0, -0.52, 0.02);

  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 18,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.rotateY(Math.PI / 2);
  return geometry;
}

function layoutPositions(millimetres: number, count: number, fan: number) {
  const thickness = millimetres / 48;
  const gap = 0.034;
  const positions: number[] = [];
  let x = -2.02;
  for (let index = 0; index < count; index += 1) {
    positions.push(x + thickness / 2 + index * fan * 0.045);
    x += thickness + gap;
  }
  return { positions, thickness };
}

function easeOutCubic(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

function FallbackLoaf({ millimetres, count }: { millimetres: number; count: number }) {
  const width = Math.max(8, millimetres * 0.72);
  return (
    <svg className="loaf-fallback" viewBox="0 0 220 96" role="img" aria-label={`Side view of ${count} ${sizeWord(millimetres)} bread slices`}>
      <ellipse cx="112" cy="84" rx="94" ry="7" fill="rgba(20,24,26,0.12)" />
      {Array.from({ length: count }, (_, index) => {
        const x = 14 + index * (width + 3);
        return (
          <g key={index} transform={`translate(${x} 0) rotate(${-5 + index * 1.4} ${width / 2} 75)`}>
            <path d={`M0 76 L0 39 C0 16 ${width * 0.22} 4 ${width / 2} 4 C${width * 0.78} 4 ${width} 16 ${width} 39 L${width} 76 Z`} fill="#f2dfba" stroke="#7d4d24" strokeWidth="2" />
            <path d={`M3 74 L3 40 C3 20 ${width * 0.24} 8 ${width / 2} 8`} fill="none" stroke="#b77432" strokeWidth="2" />
          </g>
        );
      })}
      <path d="M158 76 L158 39 C158 16 170 5 188 5 C206 5 216 18 216 39 L216 76 Z" fill="#a96529" stroke="#70421f" strokeWidth="2" />
      {[0, 1, 2].map((mark) => (
        <path key={mark} d={`M${168 + mark * millimetres * 0.75} 21 L${164 + mark * millimetres * 0.75} 48`} stroke="#59341b" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  );
}

export default function LoafSlicer({ defaultThickness = 12, autoDemo = false, className = "" }: LoafSlicerProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<SlicerRuntime | null>(null);
  const interruptedRef = useRef(false);
  const motionAllowed = usePreviewAwareMotion(rootRef);
  const [millimetres, setMillimetres] = useState(clampThickness(defaultThickness));
  const [glError, setGlError] = useState(false);
  const inputId = useId();
  const count = countForThickness(millimetres);
  const words = sizeWord(millimetres);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    let renderer: WebGLRenderer;
    let shaderFailed = false;
    try {
      const canvas = document.createElement("canvas");
      canvas.className = "loaf-canvas";
      stage.appendChild(canvas);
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

    const canvas = stage.querySelector("canvas");
    if (!canvas) {
      renderer.dispose();
      return undefined;
    }

    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 1.75, 4.35);
    camera.lookAt(-0.08, 0.28, 0);

    scene.add(new AmbientLight(0xffffff, 0.82));
    scene.add(new HemisphereLight(0xffffff, 0x8a6a4d, 1.15));
    const key = new DirectionalLight(0xffffff, 2.1);
    key.position.set(-3.2, 4.8, 3.8);
    scene.add(key);

    const tableGeometry = new PlaneGeometry(6.4, 3.4);
    const tableMaterial = new MeshStandardMaterial({ color: 0xd9d4c9, roughness: 0.88, metalness: 0 });
    const table = new Mesh(tableGeometry, tableMaterial);
    table.rotation.x = -Math.PI / 2;
    table.position.y = -0.035;
    scene.add(table);

    const sliceGeometry = makeSliceGeometry(1);
    const loafGeometry = makeSliceGeometry(1.52);
    const markGeometry = new BoxGeometry(0.025, 0.018, 0.68);
    const crumbMaterial = new MeshStandardMaterial({ color: 0xf2dfba, roughness: 0.72, metalness: 0 });
    const crustMaterial = new MeshStandardMaterial({ color: 0xa96529, roughness: 0.62, metalness: 0 });
    const markMaterial = new MeshBasicMaterial({ color: 0x59341b });

    const slices = Array.from({ length: MAX_SLICES }, () => {
      const mesh = new Mesh(sliceGeometry, [crumbMaterial, crustMaterial]);
      mesh.position.y = 0.02;
      scene.add(mesh);
      return mesh;
    });

    const loaf = new Mesh(loafGeometry, [crumbMaterial, crustMaterial]);
    loaf.position.set(1.28, 0.02, 0);
    scene.add(loaf);

    const marks = Array.from({ length: 4 }, () => {
      const mesh = new Mesh(markGeometry, markMaterial);
      mesh.position.y = 0.955;
      mesh.rotation.z = -0.06;
      scene.add(mesh);
      return mesh;
    });

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedNow = () => reduceQuery.matches && !stage.closest("[data-preview-item]");
    let frame = 0;
    let visible = true;
    let fanTarget = reducedNow() ? 1 : 0;
    let animation: {
      startedAt: number;
      duration: number;
      slices: Array<{ x: [number, number]; z: [number, number]; rot: [number, number]; scale: [number, number] }>;
      marks: Array<[number, number]>;
    } | null = null;

    const render = () => {
      if (!shaderFailed) renderer.render(scene, camera);
    };

    const applyLayout = (mm: number, countNow: number, fan: number) => {
      const { positions, thickness } = layoutPositions(mm, countNow, fan);
      slices.forEach((slice, index) => {
        const active = index < countNow;
        slice.visible = active;
        if (!active) return;
        slice.position.x = positions[index];
        slice.position.z = -0.05 + index * 0.018;
        slice.rotation.z = (-0.075 + index * 0.018) * fan;
        slice.scale.set(thickness, 0.92, 0.92);
      });
      marks.forEach((mark, index) => {
        const x = 0.62 + (index + 1) * thickness * 1.5;
        mark.visible = x < 1.88;
        mark.position.x = x;
      });
    };

    const captureLayout = (mm: number, countNow: number, fan: number) => {
      const { positions, thickness } = layoutPositions(mm, countNow, fan);
      return {
        slices: slices.map((slice, index) => ({
          x: positions[index] ?? slice.position.x,
          z: -0.05 + index * 0.018,
          rot: (-0.075 + index * 0.018) * fan,
          scale: thickness,
        })),
        marks: marks.map((mark, index) => 0.62 + (index + 1) * thickness * 1.5),
      };
    };

    const tick = (now: number) => {
      frame = 0;
      if (!animation || !visible || document.hidden) return;
      const progress = Math.min(1, (now - animation.startedAt) / animation.duration);
      const eased = easeOutCubic(progress);
      animation.slices.forEach((part, index) => {
        const slice = slices[index];
        slice.position.x = part.x[0] + (part.x[1] - part.x[0]) * eased;
        slice.position.z = part.z[0] + (part.z[1] - part.z[0]) * eased;
        slice.rotation.z = part.rot[0] + (part.rot[1] - part.rot[0]) * eased;
        const scale = part.scale[0] + (part.scale[1] - part.scale[0]) * eased;
        slice.scale.set(scale, 0.92, 0.92);
      });
      animation.marks.forEach((part, index) => {
        marks[index].position.x = part[0] + (part[1] - part[0]) * eased;
      });
      render();
      if (progress < 1) frame = window.requestAnimationFrame(tick);
      else animation = null;
    };

    const wake = () => {
      if (!frame && animation && visible && !document.hidden) frame = window.requestAnimationFrame(tick);
    };

    const update = (nextMm: number, countNow: number, animate: boolean) => {
      fanTarget = reducedNow() ? 1 : fanTarget || 1;
      const target = captureLayout(nextMm, countNow, fanTarget);
      const duration = animate && !reducedNow() ? 520 : 1;
      animation = {
        startedAt: performance.now(),
        duration,
        slices: target.slices.map((targetPart, index) => ({
          x: [slices[index].position.x, targetPart.x],
          z: [slices[index].position.z, targetPart.z],
          rot: [slices[index].rotation.z, targetPart.rot],
          scale: [slices[index].scale.x || targetPart.scale, targetPart.scale],
        })),
        marks: target.marks.map((x, index) => [marks[index].position.x, x]),
      };
      slices.forEach((slice, index) => {
        slice.visible = index < countNow;
      });
      marks.forEach((mark, index) => {
        mark.visible = target.marks[index] < 1.88;
      });
      if (duration <= 1) {
        applyLayout(nextMm, countNow, fanTarget);
        animation = null;
        render();
        return;
      }
      wake();
    };

    runtimeRef.current = { update };

    const resize = () => {
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) {
        render();
        wake();
      }
    });
    intersectionObserver.observe(stage);
    const onVisibility = () => {
      if (!document.hidden) wake();
    };
    document.addEventListener("visibilitychange", onVisibility);

    applyLayout(12, countForThickness(12), fanTarget);
    resize();
    if (!reducedNow()) {
      fanTarget = 1;
      update(12, countForThickness(12), true);
    }

    return () => {
      runtimeRef.current = null;
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      sliceGeometry.dispose();
      loafGeometry.dispose();
      markGeometry.dispose();
      tableGeometry.dispose();
      crumbMaterial.dispose();
      crustMaterial.dispose();
      markMaterial.dispose();
      tableMaterial.dispose();
      renderer.forceContextLoss();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    runtimeRef.current?.update(millimetres, count, motionAllowed !== false);
  }, [millimetres, count, motionAllowed]);

  useEffect(() => {
    if (!autoDemo || motionAllowed === null) return undefined;
    if (!motionAllowed) {
      setMillimetres(14);
      return undefined;
    }
    const sequence = [16, 10, 15, 9, 14, 18, 11, 16, 10, 13, 15];
    const timers = sequence.map((value, index) => (
      window.setTimeout(() => !interruptedRef.current && setMillimetres(value), 620 + index * 680)
    ));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, motionAllowed]);

  if (glError) throw new Error("WebGL context or shader setup failed for Loaf slicer.");

  const chooseThickness = (value: number) => {
    interruptedRef.current = true;
    setMillimetres(clampThickness(value));
  };

  return (
    <section
      ref={rootRef}
      className={`loaf ${className}`.trim()}
      aria-label="Loaf slicer"
      data-motion={motionAllowed === false ? "reduced" : "on"}
      onPointerDown={() => { interruptedRef.current = true; }}
      onKeyDown={() => { interruptedRef.current = true; }}
    >
      <div className="loaf-card">
        <header className="loaf-head">
          <div>
            <h2>Loaf slicer</h2>
            <p>Set the cut, then count the slices.</p>
          </div>
          <output htmlFor={inputId} className="loaf-count">{count} slices</output>
        </header>

        <div ref={stageRef} className="loaf-stage" data-fallback={glError}>
          {glError && <FallbackLoaf millimetres={millimetres} count={count} />}
        </div>

        <div className="loaf-control">
          <div className="loaf-label-row">
            <label htmlFor={inputId}>Slice thickness</label>
            <strong>{millimetres} mm · {words}</strong>
          </div>
          <input
            id={inputId}
            type="range"
            min={MIN_MM}
            max={MAX_MM}
            step="1"
            value={millimetres}
            aria-describedby={`${inputId}-status`}
            onChange={(event) => chooseThickness(Number(event.target.value))}
          />
          <p id={`${inputId}-status`} role="status" aria-live="polite">
            {millimetres} millimetres gives {count} {words} slices from one small loaf.
          </p>
        </div>
      </div>
    </section>
  );
}
