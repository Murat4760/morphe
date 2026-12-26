"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import * as THREE from "three";

import "./cake-tier-builder.css";

export type CakeTierSize = {
  id: string;
  label: string;
  diameterCm: number;
  servings: number;
  price: number;
};

export type CakeIcingOption = {
  id: string;
  label: string;
  color: string;
};

export type CakeTopperOption = {
  id: "none" | "candle" | "ribbon" | "pearls";
  label: string;
};

export type CakeConfiguration = {
  tierCount: number;
  tierSizeIds: string[];
  icingId: string;
  topperId: CakeTopperOption["id"];
};

type CakeTierBuilderProps = {
  sizes: CakeTierSize[];
  icings: CakeIcingOption[];
  toppers: CakeTopperOption[];
  value?: CakeConfiguration;
  defaultValue?: CakeConfiguration;
  onValueChange?: (value: CakeConfiguration) => void;
  maxTiers?: number;
  currency?: string;
  locale?: string;
  allergens?: string;
  phone?: string;
  className?: string;
};

type SceneInput = {
  config: CakeConfiguration;
  sizes: CakeTierSize[];
  icings: CakeIcingOption[];
  toppers: CakeTopperOption[];
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function sortSizes(sizes: CakeTierSize[]) {
  return [...sizes].sort((a, b) => a.diameterCm - b.diameterCm);
}

function normalizeConfiguration(
  input: CakeConfiguration,
  sizes: CakeTierSize[],
  maxTiers: number,
): CakeConfiguration {
  const ordered = sortSizes(sizes);
  const ids = new Set(ordered.map((size) => size.id));
  const limit = clamp(Math.round(maxTiers), 1, 4);
  const tierCount = clamp(Math.round(input.tierCount || 1), 1, limit);
  const tierSizeIds: string[] = [];

  for (let index = 0; index < tierCount; index += 1) {
    const requested = input.tierSizeIds[index];
    if (ids.has(requested)) {
      tierSizeIds.push(requested);
      continue;
    }
    const previousIndex = ordered.findIndex((size) => size.id === tierSizeIds[index - 1]);
    const fallbackIndex = index === 0 ? ordered.length - 1 : Math.max(0, previousIndex - 1);
    tierSizeIds.push(ordered[fallbackIndex]?.id ?? ordered[0]?.id ?? "");
  }

  return {
    tierCount,
    tierSizeIds,
    icingId: input.icingId,
    topperId: input.topperId,
  };
}

function usePreviewReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function disposeMaterial(material: THREE.Material) {
  material.dispose();
}

function disposeObject(object: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  object.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    geometries.add(node.geometry);
    if (Array.isArray(node.material)) node.material.forEach((material) => materials.add(material));
    else if (node.material) materials.add(node.material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach(disposeMaterial);
}

function makeColor(value: string, fallback: string) {
  try {
    return new THREE.Color(value);
  } catch {
    return new THREE.Color(fallback);
  }
}

export default function CakeTierBuilder({
  sizes,
  icings,
  toppers,
  value,
  defaultValue,
  onValueChange,
  maxTiers = 4,
  currency = "GBP",
  locale = "en-GB",
  allergens,
  phone,
  className = "",
}: CakeTierBuilderProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const instanceId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reduced = usePreviewReducedMotion(rootRef);
  const firstSize = sortSizes(sizes)[0];
  const fallbackConfig: CakeConfiguration = {
    tierCount: 1,
    tierSizeIds: firstSize ? [firstSize.id] : [],
    icingId: icings[0]?.id ?? "",
    topperId: toppers[0]?.id ?? "none",
  };
  const [innerValue, setInnerValue] = useState(() =>
    normalizeConfiguration(defaultValue ?? fallbackConfig, sizes, maxTiers),
  );
  const controlled = value !== undefined;
  const rawValue = controlled ? value : innerValue;
  const configuration = useMemo(
    () => normalizeConfiguration(rawValue, sizes, maxTiers),
    [rawValue, sizes, maxTiers],
  );
  const [glError, setGlError] = useState(false);
  const rebuildRef = useRef<((input: SceneInput) => void) | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<SceneInput>({ config: configuration, sizes, icings, toppers });
  const animateRef = useRef(false);

  useEffect(() => {
    const container = stageRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!context) {
        setGlError(true);
        return undefined;
      }
      renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      setGlError(true);
      return undefined;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    const hemisphere = new THREE.HemisphereLight(0xffffff, 0x5c666b, 2.1);
    scene.add(hemisphere);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 1.1);
    fillLight.position.set(-4, 3, -2);
    scene.add(fillLight);

    let raf = 0;
    let last = 0;
    let visible = true;
    let width = 1;
    let height = 1;

    const render = () => {
      renderer.render(scene, camera);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60;
      last = now;
      if (animateRef.current) {
        cakeGroup.rotation.y += dt * 0.48;
        render();
        raf = requestAnimationFrame(frame);
      } else {
        cakeGroup.rotation.y = -0.42;
        render();
      }
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const fitCamera = () => {
      const box = new THREE.Box3().setFromObject(cakeGroup);
      if (box.isEmpty()) return;
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const aspect = width / Math.max(1, height);
      camera.aspect = aspect;
      const verticalFov = THREE.MathUtils.degToRad(camera.fov);
      const fitHeight = size.y / (2 * Math.tan(verticalFov / 2));
      const fitWidth = size.x / (2 * Math.tan(verticalFov / 2) * Math.max(0.5, aspect));
      const distance = Math.max(fitHeight, fitWidth, size.z) * 1.43 + 0.35;
      const target = center.clone();
      target.y -= size.y * 0.16;
      camera.near = Math.max(0.05, distance / 100);
      camera.far = distance * 10;
      camera.position.set(distance * 0.58, target.y + distance * 0.33, distance);
      camera.lookAt(target);
      camera.updateProjectionMatrix();
    };

    const build = (input: SceneInput) => {
      while (cakeGroup.children.length) {
        const child = cakeGroup.children[0];
        cakeGroup.remove(child);
        disposeObject(child);
      }

      const sizeById = new Map(input.sizes.map((size) => [size.id, size]));
      const icing = input.icings.find((option) => option.id === input.config.icingId) ?? input.icings[0];
      const chosenSizes = input.config.tierSizeIds
        .slice(0, input.config.tierCount)
        .map((id) => sizeById.get(id))
        .filter((size): size is CakeTierSize => Boolean(size));
      if (!icing || !chosenSizes.length) return;

      const icingColor = makeColor(icing.color, "#ffffff");
      const shadeColor = icingColor.clone().multiplyScalar(0.68);
      const icingMaterial = new THREE.MeshStandardMaterial({
        color: icingColor,
        roughness: 0.58,
        metalness: 0,
      });
      const shadeMaterial = new THREE.MeshStandardMaterial({
        color: shadeColor,
        roughness: 0.66,
        metalness: 0,
      });
      const plateMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0,
      });
      const plateEdgeMaterial = new THREE.MeshStandardMaterial({
        color: 0xc9cec8,
        roughness: 0.5,
        metalness: 0,
      });

      const maxRadius = Math.max(...chosenSizes.map((size) => size.diameterCm / 20));
      const plateRadius = maxRadius + 0.34;
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(plateRadius, plateRadius, 0.11, 80), plateMaterial);
      plate.position.y = -0.07;
      cakeGroup.add(plate);
      const plateEdge = new THREE.Mesh(new THREE.TorusGeometry(plateRadius * 0.93, 0.035, 10, 80), plateEdgeMaterial);
      plateEdge.rotation.x = Math.PI / 2;
      plateEdge.position.y = 0;
      cakeGroup.add(plateEdge);

      const dots: Array<{ x: number; y: number; z: number; scale: number }> = [];
      let y = 0;
      let topRadius = chosenSizes[0].diameterCm / 20;

      chosenSizes.forEach((size) => {
        const radius = size.diameterCm / 20;
        topRadius = radius;
        const tierHeight = 0.62 + radius * 0.12;
        const tier = new THREE.Mesh(
          new THREE.CylinderGeometry(radius, radius, tierHeight, 72, 1, false),
          icingMaterial,
        );
        tier.position.y = y + tierHeight / 2;
        cakeGroup.add(tier);

        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(radius + 0.008, radius + 0.008, 0.045, 72),
          shadeMaterial,
        );
        band.position.y = y + 0.035;
        cakeGroup.add(band);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.92, 0.026, 10, 72), shadeMaterial);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y + tierHeight + 0.012;
        cakeGroup.add(ring);

        const dotCount = Math.max(10, Math.round(radius * 13));
        for (let index = 0; index < dotCount; index += 1) {
          const angle = (index / dotCount) * Math.PI * 2;
          dots.push({
            x: Math.cos(angle) * radius * 0.84,
            y: y + tierHeight + 0.045,
            z: Math.sin(angle) * radius * 0.84,
            scale: 0.035 + radius * 0.012,
          });
        }
        y += tierHeight + 0.07;
      });

      const dotGeometry = new THREE.SphereGeometry(1, 12, 8);
      const dotMesh = new THREE.InstancedMesh(dotGeometry, shadeMaterial, Math.max(1, dots.length));
      const matrix = new THREE.Matrix4();
      dots.forEach((dot, index) => {
        matrix.makeScale(dot.scale, dot.scale * 0.72, dot.scale);
        matrix.setPosition(dot.x, dot.y, dot.z);
        dotMesh.setMatrixAt(index, matrix);
      });
      dotMesh.count = dots.length;
      dotMesh.instanceMatrix.needsUpdate = true;
      cakeGroup.add(dotMesh);

      const topY = y - 0.07;
      if (input.config.topperId === "candle") {
        const candleMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
        const flameMaterial = new THREE.MeshStandardMaterial({
          color: 0xf2c200,
          emissive: 0xf2c200,
          emissiveIntensity: 0.35,
          roughness: 0.3,
        });
        const candleX = Math.min(0.24, topRadius * 0.32);
        const candleZ = topRadius * 0.1;
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.48, 24), candleMaterial);
        candle.position.set(candleX, topY + 0.25, candleZ);
        cakeGroup.add(candle);
        for (let index = 0; index < 3; index += 1) {
          const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.008, 6, 24), shadeMaterial);
          stripe.rotation.x = Math.PI / 2;
          stripe.position.set(candleX, topY + 0.1 + index * 0.13, candleZ);
          cakeGroup.add(stripe);
        }
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 12), flameMaterial);
        flame.scale.set(0.72, 1.35, 0.72);
        flame.position.set(candleX, topY + 0.55, candleZ);
        cakeGroup.add(flame);

        const icingLuminance = icingColor.r * 0.2126 + icingColor.g * 0.7152 + icingColor.b * 0.0722;
        const garnishMaterial = new THREE.MeshStandardMaterial({
          color: icingLuminance > 0.3 ? 0x5c666b : 0xffffff,
          roughness: 0.38,
        });
        const garnishGeometry = new THREE.SphereGeometry(0.06, 14, 9);
        [
          [-0.48, 0.12, 0.1],
          [-0.35, 0.27, 0.75],
          [-0.22, 0.08, 1.35],
        ].forEach(([x, z, turn], index) => {
          const garnish = new THREE.Mesh(garnishGeometry, garnishMaterial);
          garnish.scale.set(1.35, 0.48, 0.72);
          garnish.position.set(x * topRadius, topY + 0.055 + index * 0.006, z * topRadius);
          garnish.rotation.y = turn;
          cakeGroup.add(garnish);
        });
      } else if (input.config.topperId === "ribbon") {
        const loopGeometry = new THREE.SphereGeometry(0.18, 18, 12);
        const leftLoop = new THREE.Mesh(loopGeometry, shadeMaterial);
        leftLoop.scale.set(1.25, 0.48, 0.72);
        leftLoop.position.set(-0.16, topY + 0.12, 0);
        leftLoop.rotation.z = 0.28;
        cakeGroup.add(leftLoop);
        const rightLoop = new THREE.Mesh(loopGeometry.clone(), shadeMaterial);
        rightLoop.scale.set(1.25, 0.48, 0.72);
        rightLoop.position.set(0.16, topY + 0.12, 0);
        rightLoop.rotation.z = -0.28;
        cakeGroup.add(rightLoop);
        const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), icingMaterial);
        knot.position.y = topY + 0.12;
        cakeGroup.add(knot);
      } else if (input.config.topperId === "pearls") {
        const pearlMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 });
        const pearlGeometry = new THREE.SphereGeometry(0.075, 16, 10);
        for (let index = 0; index < 7; index += 1) {
          const angle = (index / 7) * Math.PI * 2;
          const pearl = new THREE.Mesh(pearlGeometry.clone(), pearlMaterial);
          const ringRadius = Math.max(0.16, topRadius * 0.32);
          pearl.position.set(Math.cos(angle) * ringRadius, topY + 0.09, Math.sin(angle) * ringRadius);
          cakeGroup.add(pearl);
        }
      }

      fitCamera();
    };

    const resize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      fitCamera();
      wake();
    };

    rebuildRef.current = (input) => {
      build(input);
      render();
      wake();
    };
    wakeRef.current = wake;

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersectionObserver.observe(container);
    const onVisibility = () => {
      last = 0;
      wake();
    };
    document.addEventListener("visibilitychange", onVisibility);

    build(inputRef.current);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      rebuildRef.current = null;
      wakeRef.current = null;
      disposeObject(cakeGroup);
      scene.remove(cakeGroup);
      scene.clear();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    inputRef.current = { config: configuration, sizes, icings, toppers };
    rebuildRef.current?.(inputRef.current);
  }, [configuration, sizes, icings, toppers]);

  useEffect(() => {
    animateRef.current = reduced === false;
    wakeRef.current?.();
  }, [reduced]);

  if (glError) throw new Error("WebGL 2 is unavailable for Cake tier builder.");

  const orderedSizes = sortSizes(sizes);
  const sizeById = new Map(orderedSizes.map((size) => [size.id, size]));
  const chosenSizes = configuration.tierSizeIds
    .slice(0, configuration.tierCount)
    .map((id) => sizeById.get(id))
    .filter((size): size is CakeTierSize => Boolean(size));
  const icing = icings.find((option) => option.id === configuration.icingId) ?? icings[0];
  const topper = toppers.find((option) => option.id === configuration.topperId) ?? toppers[0];
  const servings = chosenSizes.reduce((total, size) => total + size.servings, 0);
  const price = chosenSizes.reduce((total, size) => total + size.price, 0);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(price);
  const sizeText = `${chosenSizes.map((size) => size.diameterCm).join("/")} cm`;
  const choiceText = `${configuration.tierCount} tier${configuration.tierCount === 1 ? "" : "s"} · ${sizeText} · ${icing?.label ?? "Icing"} icing · ${topper?.label ?? "No topper"}`;
  const factText = [allergens, phone].filter(Boolean).join(" · ");

  const update = (patch: Partial<CakeConfiguration>) => {
    const next = normalizeConfiguration({ ...configuration, ...patch }, sizes, maxTiers);
    if (!controlled) setInnerValue(next);
    onValueChange?.(next);
  };

  const changeTierSize = (index: number, id: string) => {
    const tierSizeIds = [...configuration.tierSizeIds];
    tierSizeIds[index] = id;
    update({ tierSizeIds });
  };

  if (!orderedSizes.length || !icings.length || !toppers.length) {
    return (
      <section ref={rootRef} className={`ctb ${className}`.trim()}>
        <div className="ctb__card">
          <p className="ctb__empty">Cake choices are unavailable.</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={rootRef} className={`ctb ${className}`.trim()} aria-label="Cake tier builder">
      <div className="ctb__card">
        <div className="ctb__visual">
          <div ref={stageRef} className="ctb__stage">
            <canvas
              ref={canvasRef}
              className="ctb__canvas"
              role="img"
              aria-label={`Code-made cake preview. ${choiceText}. Serves ${servings}.`}
            />
          </div>
          <div className="ctb__overlay">
            <div className="ctb__factsline">
              <strong>Cake preview</strong>
              <span>Serves {servings} · {money}</span>
            </div>
            <p className="ctb__choices" aria-live="polite">{choiceText}</p>
            {factText && <p className="ctb__facts">{factText}</p>}
          </div>
        </div>

        <div className="ctb__controls" role="group" aria-label="Cake choices">
          <label className="ctb__control ctb__control--small">
            <span>Tiers</span>
            <select
              name={`tiers-${instanceId}`}
              value={configuration.tierCount}
              onChange={(event) => update({ tierCount: Number(event.target.value) })}
            >
              {Array.from({ length: clamp(Math.round(maxTiers), 1, 4) }, (_, index) => index + 1).map((count) => (
                <option value={count} key={count}>{count}</option>
              ))}
            </select>
          </label>

          <details className="ctb__control ctb__sizes">
            <summary className="ctb__summary">
              <span>Tier sizes</span>
              <strong>{chosenSizes.map((size) => size.diameterCm).join("/")} cm</strong>
            </summary>
            <div className="ctb__sizepanel">
              {configuration.tierSizeIds.map((id, index) => (
                <label className="ctb__sizefield" key={`tier-${index + 1}`}>
                  <span>Tier {index + 1}</span>
                  <select
                    name={`tier-${index + 1}-${instanceId}`}
                    value={id}
                    onChange={(event) => changeTierSize(index, event.target.value)}
                  >
                    {orderedSizes.map((size) => (
                      <option value={size.id} key={size.id}>
                        {size.label} {size.diameterCm} cm
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </details>

          <label className="ctb__control">
            <span>Icing</span>
            <select
              name={`icing-${instanceId}`}
              value={configuration.icingId}
              onChange={(event) => update({ icingId: event.target.value })}
            >
              {icings.map((option) => (
                <option value={option.id} key={option.id}>{option.label}</option>
              ))}
            </select>
          </label>

          <label className="ctb__control">
            <span>Topper</span>
            <select
              name={`topper-${instanceId}`}
              value={configuration.topperId}
              onChange={(event) => update({ topperId: event.target.value as CakeTopperOption["id"] })}
            >
              {toppers.map((option) => (
                <option value={option.id} key={option.id}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
