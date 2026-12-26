"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import "./little-shopfront.css";

type LittleShopfrontProps = {
  opensAt?: string;
  closesAt?: string;
  now?: Date;
  className?: string;
};

const minutesOf = (value: string) => {
  const [hour = "0", minute = "0"] = value.split(":");
  return Number(hour) * 60 + Number(minute);
};

const isOpenAt = (opensAt: string, closesAt: string, now: Date) => {
  const open = minutesOf(opensAt);
  const close = minutesOf(closesAt);
  const time = now.getHours() * 60 + now.getMinutes();
  return close > open ? time >= open && time < close : time >= open || time < close;
};

const makeSignTexture = (label: string, open: boolean) => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is unavailable for the shopfront sign.");
  ctx.fillStyle = open ? "#f4ead7" : "#2b3235";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = open ? "#14181a" : "#c9cec8";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  ctx.fillStyle = open ? "#14181a" : "#eef0ec";
  ctx.font = "800 58px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label.toUpperCase(), 256, 68);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

const box = (
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  return mesh;
};

export default function LittleShopfront({
  opensAt = "11:30",
  closesAt = "22:00",
  now = new Date(),
  className = "",
}: LittleShopfrontProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const open = useMemo(() => isOpenAt(opensAt, closesAt, now), [opensAt, closesAt, now]);
  const stateText = open
    ? `Open now. Windows are lit until ${closesAt}.`
    : `Closed now. Windows open again at ${opensAt}.`;

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return undefined;

    let renderer: THREE.WebGLRenderer | null = null;
    let active = true;
    let cleaned = false;
    const disposables: Array<{ dispose: () => void }> = [];

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch (error) {
      setWebglError(error instanceof Error ? error.message : "WebGL is unavailable for Little shopfront.");
      return undefined;
    }
    // The canvas is transparent, so the fallback shop would show around the 3D model.
    root.dataset.ready = "true";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(4.7, 3.1, 7.2);
    camera.lookAt(0, 1.25, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const group = new THREE.Group();
    scene.add(group);

    const ink = new THREE.MeshStandardMaterial({ color: "#14181a", roughness: 0.7 });
    const brick = new THREE.MeshStandardMaterial({ color: "#8f5146", roughness: 0.82 });
    const trim = new THREE.MeshStandardMaterial({ color: "#e2e5de", roughness: 0.62 });
    const pavement = new THREE.MeshStandardMaterial({ color: "#c9cec8", roughness: 0.9 });
    const darkGlass = new THREE.MeshStandardMaterial({ color: "#263236", roughness: 0.34, metalness: 0.05 });
    const litGlass = new THREE.MeshStandardMaterial({
      color: open ? "#ffd891" : "#263236",
      emissive: open ? "#ffad45" : "#000000",
      emissiveIntensity: open ? 1.35 : 0,
      roughness: 0.3,
    });
    const interior = new THREE.MeshStandardMaterial({
      color: open ? "#f1d7a8" : "#1c2427",
      emissive: open ? "#dd8d35" : "#000000",
      emissiveIntensity: open ? 0.65 : 0,
      roughness: 0.72,
    });
    const signTexture = makeSignTexture(open ? "Open" : "Closed", open);
    const signMaterial = new THREE.MeshStandardMaterial({
      map: signTexture,
      emissive: open ? "#fff0c8" : "#111111",
      emissiveMap: signTexture,
      emissiveIntensity: open ? 0.45 : 0.12,
      roughness: 0.5,
    });
    [ink, brick, trim, pavement, darkGlass, litGlass, interior, signMaterial, signTexture].forEach((item) => disposables.push(item));

    group.add(box(6.2, 0.16, 3.7, pavement, 0, -0.08, 0.45));
    group.add(box(5, 3.1, 0.55, brick, 0, 1.55, 0));
    group.add(box(5.28, 0.22, 0.72, ink, 0, 3.18, 0.04));
    group.add(box(5.16, 0.16, 0.65, trim, 0, 0.12, 0.08));
    group.add(box(0.72, 2.05, 0.13, trim, 0, 1.03, 0.34));
    group.add(box(0.51, 1.78, 0.12, darkGlass, 0, 0.94, 0.43));

    [-1.45, 1.45].forEach((x) => {
      group.add(box(1.48, 1.28, 0.15, trim, x, 1.47, 0.35));
      group.add(box(1.22, 1.02, 0.12, litGlass, x, 1.47, 0.45));
      group.add(box(0.07, 1.02, 0.16, trim, x, 1.47, 0.52));
      group.add(box(1.22, 0.06, 0.16, trim, x, 1.47, 0.52));
      if (open) {
        group.add(box(0.72, 0.12, 0.08, interior, x, 1.05, 0.56));
        group.add(box(0.54, 0.14, 0.08, interior, x, 1.9, 0.56));
      }
    });

    group.add(box(2.95, 0.62, 0.18, signMaterial, 0, 2.72, 0.4));
    for (let index = 0; index < 7; index += 1) {
      const stripe = box(0.58, 0.16, 1.02, index % 2 ? trim : ink, -1.74 + index * 0.58, 2.15, 0.68);
      stripe.rotation.x = -0.25;
      group.add(stripe);
    }

    const warmLeft = new THREE.PointLight("#ffb45f", open ? 1.7 : 0, 4.5);
    warmLeft.position.set(-1.35, 1.55, 1.1);
    const warmRight = warmLeft.clone();
    warmRight.position.x = 1.35;
    scene.add(warmLeft, warmRight);
    scene.add(new THREE.AmbientLight("#eef0ec", open ? 0.72 : 0.45));
    const key = new THREE.DirectionalLight("#ffffff", open ? 1.5 : 0.85);
    key.position.set(4, 6, 5);
    scene.add(key);

    const resize = () => {
      const width = Math.max(1, root.clientWidth);
      const height = Math.max(1, root.clientHeight);
      renderer?.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const render = () => {
      if (!renderer || !active || document.hidden || cleaned) return;
      renderer.render(scene, camera);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !root.closest("[data-preview-item]");
    let pointerX = 0;
    let pointerY = 0;
    let raf = 0;
    const started = performance.now();

    const drawFrame = (time: number) => {
      if (!renderer || cleaned) return;
      const elapsed = (time - started) / 1000;
      group.rotation.y = pointerX * 0.16 + Math.sin(elapsed * 0.45) * 0.025;
      group.rotation.x = pointerY * 0.055 + Math.sin(elapsed * 0.55) * 0.008;
      if (open) {
        const glow = Math.sin(elapsed * 2.1) * 0.1;
        litGlass.emissiveIntensity = 1.35 + glow;
        warmLeft.intensity = 1.7 + glow * 1.2;
        warmRight.intensity = 1.7 + glow * 1.2;
      }
      renderer.render(scene, camera);
    };

    const tick = (time: number) => {
      raf = 0;
      if (cleaned) return;
      if (active && !document.hidden) drawFrame(time);
      if (!reduced) raf = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!reduced && !raf && !cleaned) raf = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      pointerY = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      if (reduced) render();
    };

    const observer = new IntersectionObserver(([entry]) => {
      active = Boolean(entry?.isIntersecting);
      if (active) startLoop();
      else stopLoop();
    });
    observer.observe(root);
    const resizeObserver = new ResizeObserver(() => {
      resize();
      render();
    });
    resizeObserver.observe(root);
    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) root.addEventListener("pointermove", onPointerMove);

    resize();
    if (reduced) render();
    else startLoop();

    return () => {
      cleaned = true;
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeEventListener("pointermove", onPointerMove);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      disposables.forEach((item) => item.dispose());
      if (renderer) {
        renderer.dispose();
        if (!canvas.isConnected) {
          try {
            if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
          } catch {
            // The context can already be gone on final unmount.
          }
        }
      }
    };
  }, [open, closesAt, opensAt]);

  if (webglError) throw new Error(webglError);

  return (
    <section ref={rootRef} className={`lsp ${className}`} aria-label="Small shopfront opening state">
      <div className="lsp-fallback" aria-hidden="true">
        <div className="lsp-fallback-shop" data-open={open ? "true" : "false"} />
      </div>
      <canvas ref={canvasRef} className="lsp-canvas" aria-label={open ? "Shopfront with lit windows" : "Shopfront with dark windows"} />
      <p className="lsp-state" data-open={open ? "true" : "false"}>
        <strong>{open ? "Open" : "Closed"}</strong>
        <span>{stateText}</span>
      </p>
    </section>
  );
}
