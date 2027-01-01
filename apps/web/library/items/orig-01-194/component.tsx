"use client";

import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

import "./spice-jar-shelf.css";

export type SpiceJarItem = {
  id: string;
  label: string;
  color: string;
  dishes: string[];
};

type SpiceJarShelfProps = {
  spices: SpiceJarItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
};

type JarRuntime = {
  index: number;
  x: number;
  group: THREE.Group;
  lid: THREE.Group;
  spiceMaterial: THREE.MeshStandardMaterial;
  z: number;
  lidAngle: number;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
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

function normalizeSpices(spices: SpiceJarItem[]) {
  return spices
    .filter((spice) => spice.id && spice.label)
    .slice(0, 5)
    .map((spice) => ({
      ...spice,
      dishes: spice.dishes.filter(Boolean).slice(0, 3),
    }));
}

function easeOutCubic(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

function makeJarBodyGeometry() {
  const points = [
    new THREE.Vector2(0, -0.62),
    new THREE.Vector2(0.32, -0.62),
    new THREE.Vector2(0.41, -0.53),
    new THREE.Vector2(0.44, -0.3),
    new THREE.Vector2(0.44, 0.34),
    new THREE.Vector2(0.39, 0.52),
    new THREE.Vector2(0.28, 0.65),
    new THREE.Vector2(0, 0.65),
  ];
  return new THREE.LatheGeometry(points, 48);
}

function makeShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 3, 64, 64, 62);
    gradient.addColorStop(0, "rgba(20, 24, 26, 0.22)");
    gradient.addColorStop(0.62, "rgba(20, 24, 26, 0.09)");
    gradient.addColorStop(1, "rgba(20, 24, 26, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function SpiceJarShelf({
  spices,
  value,
  defaultValue,
  onValueChange,
  className = "",
}: SpiceJarShelfProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const selectRuntimeRef = useRef<((id: string, immediate?: boolean) => void) | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const chooseRef = useRef<(id: string) => void>(() => {});
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reduced = useStandaloneReducedMotion(rootRef);
  const normalized = useMemo(() => normalizeSpices(spices), [spices]);
  const firstId = defaultValue && normalized.some((spice) => spice.id === defaultValue)
    ? defaultValue
    : normalized[0]?.id ?? "";
  const [innerValue, setInnerValue] = useState(firstId);
  const activeId = value ?? innerValue;
  const active = normalized.find((spice) => spice.id === activeId) ?? normalized[0];
  const activeIdRef = useRef(active?.id ?? "");

  const choose = (id: string) => {
    if (!normalized.some((spice) => spice.id === id)) return;
    if (value === undefined) setInnerValue(id);
    onValueChange?.(id);
  };

  useEffect(() => {
    chooseRef.current = choose;
  });

  useEffect(() => {
    activeIdRef.current = active?.id ?? "";
    if (active?.id) selectRuntimeRef.current?.(active.id);
  }, [active?.id]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || normalized.length === 0) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      }) ?? canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!context) {
        setWebglError("WebGL is unavailable for Spice jar shelf.");
        return undefined;
      }
      renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch (error) {
      setWebglError(error instanceof Error ? error.message : "WebGL is unavailable for Spice jar shelf.");
      return undefined;
    }

    stage.dataset.ready = "true";
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 2.42, 6.65);
    camera.lookAt(0, 0.7, 0);

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    const trackGeometry = <T extends THREE.BufferGeometry>(geometry: T) => {
      geometries.add(geometry);
      return geometry;
    };
    const trackMaterial = <T extends THREE.Material>(material: T) => {
      materials.add(material);
      return material;
    };

    scene.add(new THREE.HemisphereLight(0xffffff, 0x5c666b, 1.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.85);
    fillLight.position.set(-4, 3, 2);
    scene.add(fillLight);
    const selectionLight = new THREE.PointLight(0xffffff, 0.7, 3.2);
    selectionLight.position.set(0, 1.25, 1.45);
    scene.add(selectionLight);

    const shelfMaterial = trackMaterial(new THREE.MeshStandardMaterial({ color: 0x6d5847, roughness: 0.78 }));
    const shelfDarkMaterial = trackMaterial(new THREE.MeshStandardMaterial({ color: 0x3f332b, roughness: 0.85 }));
    const railMaterial = trackMaterial(new THREE.MeshStandardMaterial({ color: 0x222729, roughness: 0.7 }));
    const shelfGeometry = trackGeometry(new THREE.BoxGeometry(6.6, 0.22, 1.18));
    const shelf = new THREE.Mesh(shelfGeometry, shelfMaterial);
    shelf.position.set(0, -0.11, 0);
    scene.add(shelf);
    const lip = new THREE.Mesh(trackGeometry(new THREE.BoxGeometry(6.7, 0.13, 0.1)), shelfDarkMaterial);
    lip.position.set(0, -0.01, 0.59);
    scene.add(lip);
    const backRail = new THREE.Mesh(trackGeometry(new THREE.BoxGeometry(6.7, 0.12, 0.09)), railMaterial);
    backRail.position.set(0, 0.04, -0.55);
    scene.add(backRail);

    const shadowTexture = makeShadowTexture();
    textures.add(shadowTexture);
    const shadowMaterial = trackMaterial(new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
    }));
    const shadowGeometry = trackGeometry(new THREE.CircleGeometry(1, 48));
    const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.012, 0.1);
    shadow.scale.set(3.25, 0.74, 1);
    scene.add(shadow);

    const jarBodyGeometry = trackGeometry(makeJarBodyGeometry());
    const spiceGeometry = trackGeometry(new THREE.CylinderGeometry(0.315, 0.34, 0.74, 36));
    const lidGeometry = trackGeometry(new THREE.CylinderGeometry(0.46, 0.43, 0.17, 40));
    const knobGeometry = trackGeometry(new THREE.SphereGeometry(0.12, 24, 14));
    const grainGeometry = trackGeometry(new THREE.SphereGeometry(0.027, 10, 8));
    const labelGeometry = trackGeometry(new THREE.BoxGeometry(0.45, 0.25, 0.018));
    const glassMaterial = trackMaterial(new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }));
    const lidMaterial = trackMaterial(new THREE.MeshStandardMaterial({ color: 0x202527, roughness: 0.48, metalness: 0.18 }));
    const labelMaterial = trackMaterial(new THREE.MeshStandardMaterial({ color: 0xf5f3ea, roughness: 0.74 }));
    const labelLineMaterial = trackMaterial(new THREE.MeshBasicMaterial({ color: 0x5c666b }));

    const count = normalized.length;
    const spread = count > 1 ? Math.min(1.16, 4.65 / (count - 1)) : 0;
    const startX = -spread * (count - 1) * 0.5;
    const jars: JarRuntime[] = [];

    normalized.forEach((spice, index) => {
      const x = startX + spread * index;
      const group = new THREE.Group();
      group.position.set(x, 0.02, 0);
      group.userData.spiceIndex = index;

      const spiceMaterial = trackMaterial(new THREE.MeshStandardMaterial({
        color: spice.color,
        roughness: 0.92,
        emissive: spice.color,
        emissiveIntensity: 0,
      }));
      const spiceMesh = new THREE.Mesh(spiceGeometry, spiceMaterial);
      spiceMesh.position.y = 0.51;
      spiceMesh.userData.spiceIndex = index;
      group.add(spiceMesh);

      for (let grainIndex = 0; grainIndex < 12; grainIndex += 1) {
        const angle = grainIndex * 2.399963 + index * 0.41;
        const radius = 0.06 + (grainIndex % 4) * 0.055;
        const grain = new THREE.Mesh(grainGeometry, spiceMaterial);
        grain.position.set(Math.cos(angle) * radius, 0.895 + (grainIndex % 3) * 0.006, Math.sin(angle) * radius);
        grain.scale.setScalar(0.8 + (grainIndex % 3) * 0.18);
        grain.userData.spiceIndex = index;
        group.add(grain);
      }

      const glass = new THREE.Mesh(jarBodyGeometry, glassMaterial);
      glass.position.y = 0.68;
      glass.renderOrder = 2;
      glass.userData.spiceIndex = index;
      group.add(glass);

      const label = new THREE.Mesh(labelGeometry, labelMaterial);
      label.position.set(0, 0.58, 0.445);
      label.userData.spiceIndex = index;
      group.add(label);
      const labelLineGeometry = trackGeometry(new THREE.BoxGeometry(0.29, 0.018, 0.02));
      [-0.045, 0.035].forEach((lineY) => {
        const line = new THREE.Mesh(labelLineGeometry, labelLineMaterial);
        line.position.set(0, 0.58 + lineY, 0.457);
        line.userData.spiceIndex = index;
        group.add(line);
      });

      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 1.3, -0.34);
      lidPivot.userData.spiceIndex = index;
      const lid = new THREE.Mesh(lidGeometry, lidMaterial);
      lid.position.set(0, 0, 0.34);
      lid.userData.spiceIndex = index;
      const knob = new THREE.Mesh(knobGeometry, lidMaterial);
      knob.scale.y = 0.55;
      knob.position.set(0, 0.105, 0.34);
      knob.userData.spiceIndex = index;
      lidPivot.add(lid, knob);
      group.add(lidPivot);
      scene.add(group);

      jars.push({ index, x, group, lid: lidPivot, spiceMaterial, z: 0, lidAngle: 0 });
    });

    let raf = 0;
    let visible = true;
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedNow = () => reduceQuery.matches && !stage.closest("[data-preview-item]");

    const render = () => {
      renderer.render(scene, camera);
    };

    const applyJar = (jar: JarRuntime) => {
      jar.group.position.z = jar.z;
      jar.lid.rotation.x = jar.lidAngle;
    };

    const selectJar = (id: string, immediate = false) => {
      const targetIndex = Math.max(0, normalized.findIndex((spice) => spice.id === id));
      const still = reducedNow();
      const targets = jars.map((jar) => {
        const selected = jar.index === targetIndex;
        return {
          jar,
          startZ: jar.z,
          startAngle: jar.lidAngle,
          endZ: still ? 0 : selected ? 0.58 : 0,
          endAngle: still ? 0 : selected ? -0.86 : 0,
          selected,
        };
      });
      const selectedJar = jars[targetIndex];
      if (selectedJar) selectionLight.position.x = selectedJar.x;
      selectionLight.intensity = still ? 1.35 : 0.7;

      if (immediate || still) {
        targets.forEach(({ jar, endZ, endAngle, selected }) => {
          jar.z = endZ;
          jar.lidAngle = endAngle;
          jar.spiceMaterial.emissiveIntensity = selected ? (still ? 0.3 : 0.1) : 0;
          applyJar(jar);
        });
        render();
        return;
      }

      if (raf) window.cancelAnimationFrame(raf);
      const startedAt = performance.now();
      const duration = 540;
      const animate = (now: number) => {
        raf = 0;
        if (!visible || document.hidden) return;
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = easeOutCubic(progress);
        targets.forEach(({ jar, startZ, startAngle, endZ, endAngle, selected }) => {
          jar.z = startZ + (endZ - startZ) * eased;
          jar.lidAngle = startAngle + (endAngle - startAngle) * eased;
          jar.spiceMaterial.emissiveIntensity = selected ? 0.1 * eased : 0;
          applyJar(jar);
        });
        render();
        if (progress < 1) raf = window.requestAnimationFrame(animate);
      };
      raf = window.requestAnimationFrame(animate);
    };
    selectRuntimeRef.current = selectJar;

    const resize = () => {
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onCanvasClick = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(pointer, camera);
      const groups = jars.map((jar) => jar.group);
      const hit = raycaster.intersectObjects(groups, true)[0];
      const hitIndex = hit?.object.userData.spiceIndex;
      if (typeof hitIndex === "number" && normalized[hitIndex]) chooseRef.current(normalized[hitIndex].id);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) render();
    });
    intersectionObserver.observe(stage);
    const onVisibility = () => {
      if (!document.hidden) render();
    };
    const onReducedChange = () => selectJar(activeIdRef.current, true);
    document.addEventListener("visibilitychange", onVisibility);
    reduceQuery.addEventListener("change", onReducedChange);
    canvas.addEventListener("click", onCanvasClick);

    resize();
    selectJar(activeIdRef.current, true);

    return () => {
      selectRuntimeRef.current = null;
      if (raf) window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQuery.removeEventListener("change", onReducedChange);
      canvas.removeEventListener("click", onCanvasClick);
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      if (!canvas.isConnected) {
        try {
          if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
        } catch {
          // The browser can already have released the context during unmount.
        }
      }
    };
  }, [normalized]);

  if (webglError) throw new Error(webglError);

  if (!active) {
    return (
      <section className={`sjs ${className}`.trim()}>
        <p className="sjs__empty">No spices are available.</p>
      </section>
    );
  }

  return (
    <section ref={rootRef} className={`sjs ${className}`.trim()} aria-label="Spice jar shelf" data-motion={reduced ? "still" : "move"}>
      <div className="sjs__card">
        <div className="sjs__main">
          <div ref={stageRef} className="sjs__stage">
            <div className="sjs__fallback" aria-hidden="true">
              <div className="sjs__fallshelf">
                {normalized.map((spice) => (
                  <span key={spice.id} className="sjs__falljar" data-active={spice.id === active.id || undefined}>
                    <span className="sjs__fallfill" style={{ backgroundColor: spice.color }} />
                    <span className="sjs__falllabel" />
                    <span className="sjs__falllid" />
                  </span>
                ))}
              </div>
            </div>
            <canvas ref={canvasRef} className="sjs__canvas" aria-hidden="true" />
          </div>

          <article className="sjs__panel" aria-live="polite">
            <p className="sjs__eyebrow">Chosen spice</p>
            <h2>{active.label}</h2>
            <p className="sjs__goes">Goes in</p>
            <ul>
              {active.dishes.map((dish) => (
                <li key={dish}>{dish}</li>
              ))}
            </ul>
          </article>
        </div>

        <div className="sjs__spices" role="radiogroup" aria-label="Choose a spice">
          {normalized.map((spice) => (
            <label key={spice.id} className="sjs__spice" data-active={spice.id === active.id || undefined}>
              <input
                type="radio"
                name={`sjs-${instance}`}
                value={spice.id}
                checked={spice.id === active.id}
                onChange={() => choose(spice.id)}
                aria-label={`${spice.label}, used in ${spice.dishes.join(", ")}`}
              />
              <span>{spice.label}</span>
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
