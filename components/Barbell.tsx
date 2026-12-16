"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  ACESFilmicToneMapping,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  RingGeometry,
  Scene,
  SpotLight,
  SRGBColorSpace,
  Texture,
  Vector2,
  WebGLRenderer,
} from "three";
import { PLATE_LOCK } from "@/lib/stage";

/* Units are decimetres. Proportions follow an Olympic bar and plates. */
const SLEEVE_START = 6.75;
const SLEEVE_LENGTH = 3.15;
const PLATE_RADIUS = 2.25;

type PlateSpec = { r: number; w: number; base: string; ink: string; metal: number; rough: number; lettering: [string, string] };

const PLATES: PlateSpec[] = [
  { r: 2.25, w: 0.72, base: "#15171a", ink: "#d9b552", metal: 0, rough: 0.72, lettering: ["FITNESS PLUS", "MEGA GYM"] },
  { r: 2.2, w: 0.64, base: "#c4a347", ink: "#14161a", metal: 0.1, rough: 0.5, lettering: ["FITNESS PLUS", "24 HOUR"] },
  { r: 2.02, w: 0.5, base: "#b4b9c0", ink: "#1a1d21", metal: 0.85, rough: 0.38, lettering: ["ALWAYS", "POSITIVE"] },
];

/* Centre of each plate along the sleeve, packed with a hairline gap. */
const PLATE_X = PLATES.map((p, i) => SLEEVE_START + 0.12 + PLATES.slice(0, i).reduce((s, q) => s + q.w + 0.03, 0) + p.w / 2);

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, n: number) => {
  const t = clamp01((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function arcText(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, radius: number, top: boolean) {
  const spacing = 1.1;
  const widths = [...text].map((c) => ctx.measureText(c).width * spacing);
  const total = widths.reduce((a, b) => a + b, 0) / radius;
  let angle = top ? -Math.PI / 2 - total / 2 : Math.PI / 2 + total / 2;
  [...text].forEach((c, i) => {
    const step = widths[i] / radius;
    const a = top ? angle + step / 2 : angle - step / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.rotate(top ? a + Math.PI / 2 : a - Math.PI / 2);
    ctx.fillText(c, 0, 0);
    ctx.restore();
    angle += top ? step : -step;
  });
}

/* One grain tile, reused by every plate, instead of a per-pixel pass per texture. */
let grainTile: HTMLCanvasElement | null = null;
function grain() {
  if (grainTile) return grainTile;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(128, 128);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = image.data[i + 1] = image.data[i + 2] = Math.random() < 0.5 ? 0 : 255;
    image.data[i + 3] = Math.random() * 14;
  }
  ctx.putImageData(image, 0, 0);
  return (grainTile = canvas);
}

function makeFace(spec: PlateSpec, font: string, size: number) {
  const layer = (background: string, ink: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = ctx.createPattern(grain(), "repeat")!;
    ctx.fillRect(0, 0, size, size);
    const c = size / 2;
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${size * 0.105}px ${font}`;
    arcText(ctx, spec.lettering[0], c, c, size * 0.35, true);
    arcText(ctx, spec.lettering[1], c, c, size * 0.35, false);
    ctx.lineWidth = size * 0.006;
    for (const r of [0.432, 0.262]) {
      ctx.beginPath();
      ctx.arc(c, c, size * r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const map = new CanvasTexture(canvas);
    map.anisotropy = 8;
    return map;
  };
  const map = layer(spec.base, spec.ink);
  map.colorSpace = SRGBColorSpace;
  return { map, bump: layer("#505050", "#ffffff") };
}

function makeKnurl() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 9;
  for (const d of [1, -1]) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * size, d > 0 ? 0 : size);
      ctx.lineTo((i + 1) * size, d > 0 ? size : 0);
      ctx.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(10, 46);
  texture.anisotropy = 8;
  return texture;
}

function makePlate(spec: PlateSpec, font: string, small: boolean) {
  const { r, w } = spec;
  const segments = small ? 72 : 128;
  const face = makeFace(spec, font, small ? 512 : 1024);

  const h = w / 2;
  const b = 0.07;
  const profile = [
    [0.26, -h * 0.82],
    [r * 0.3, -h * 0.82],
    [r * 0.33, -h * 0.66],
    [r * 0.86, -h * 0.66],
    [r * 0.89, -h],
    [r - b, -h],
    [r - b * 0.3, -h + b * 0.3],
    [r, -h + b],
    [r, h - b],
    [r - b * 0.3, h - b * 0.3],
    [r - b, h],
    [r * 0.89, h],
    [r * 0.86, h * 0.66],
    [r * 0.33, h * 0.66],
    [r * 0.3, h * 0.82],
    [0.26, h * 0.82],
  ].map(([x, y]) => new Vector2(x, y));
  const body = new Mesh(
    new LatheGeometry(profile, segments).rotateZ(-Math.PI / 2),
    new MeshStandardMaterial({ color: spec.base, metalness: spec.metal, roughness: spec.rough, side: DoubleSide }),
  );
  body.castShadow = body.receiveShadow = true;

  const ringGeometry = new RingGeometry(r * 0.335, r * 0.86, segments, 1);
  const { position, uv } = ringGeometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / (r * 1.8) + 0.5, position.getY(i) / (r * 1.8) + 0.5);
  const ring = new Mesh(
    ringGeometry.rotateY(Math.PI / 2),
    new MeshStandardMaterial({ map: face.map, bumpMap: face.bump, bumpScale: 2.4, metalness: spec.metal, roughness: spec.rough * 0.9 }),
  );
  ring.position.x = h * 0.66 + 0.004;
  ring.receiveShadow = true;

  // machined steel hub
  const hub = new Mesh(new CylinderGeometry(r * 0.24, r * 0.24, w * 0.9, 64), new MeshStandardMaterial({ color: "#c9ccd1", metalness: 1, roughness: 0.26 }));
  hub.rotation.z = Math.PI / 2;
  hub.receiveShadow = true;

  return new Group().add(body, ring, hub);
}

function makeBar() {
  const knurl = makeKnurl();
  const rod = (from: number, to: number, r: number, look: { knurl?: boolean; rough?: number; color?: string } = {}) => {
    const mesh = new Mesh(
      new CylinderGeometry(r, r, to - from, 48),
      new MeshStandardMaterial({
        color: look.color ?? "#d4d7db",
        metalness: 1,
        roughness: look.knurl ? 0.42 : (look.rough ?? 0.2),
        ...(look.knurl && { bumpMap: knurl, bumpScale: 3 }),
      }),
    );
    mesh.position.x = (from + to) / 2;
    mesh.rotation.z = Math.PI / 2;
    mesh.castShadow = true;
    return mesh;
  };
  const end = SLEEVE_START + SLEEVE_LENGTH;
  const half = new Group().add(
    rod(1, 5.9, 0.142, { knurl: true }),
    rod(5.9, 6.5, 0.14),
    rod(6.5, SLEEVE_START, 0.36, { rough: 0.16 }),
    rod(SLEEVE_START, end, 0.25, { rough: 0.24 }),
    rod(end, end + 0.05, 0.22, { color: "#c4a347", rough: 0.3 }),
  );
  const mirrored = half.clone();
  mirrored.rotation.y = Math.PI;
  return new Group().add(rod(-1, 1, 0.14), half, mirrored);
}

/* Softboxes seen only in reflections: [intensity, colour, position, size, faces the ceiling or a point] */
type Vec3 = [number, number, number];
const SOFTBOXES: [number, string, Vec3, [number, number], "down" | Vec3][] = [
  // LED ceiling frames, like the ones in the clubs
  [5, "#e8f0ff", [6, 9, -5], [9, 1.1], "down"],
  [4, "#e8f0ff", [6, 9, 3], [9, 0.8], "down"],
  // long softboxes beside the lens give the steel its highlight
  [3.4, "#eef4ff", [9, 7, -12], [16, 2.2], [7, 2, 0]],
  [1.1, "#b9c8dc", [9, 1.6, -13], [18, 1.4], [7, 2, 0]],
  [2, "#dfe9ff", [18, 3, -6], [1.2, 7], [7, 2, 0]],
  [2.6, "#ffc869", [16, 2, 5], [1.4, 7], [7, 2, 0]],
  // the bar runs along x, so its highlights come from the far side
  [7, "#f1f6ff", [-9, 9, -3], [9, 2.4], [0, 0, 0]],
  [2.6, "#cfdcee", [-9, 3, -10], [7, 3], [0, 0, 0]],
  [1.6, "#ffd48a", [-9, -4, -8], [7, 1.6], [0, 0, 0]],
  // what the flat hub faces see
  [1.5, "#e6edf7", [13, 4, 10], [9, 3.4], [0, 0, 0]],
];

function makeEnvironment(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color("#0b0f15");
  const plane = new PlaneGeometry();
  for (const [intensity, color, position, size, aim] of SOFTBOXES) {
    const box = new Mesh(plane, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: DoubleSide, toneMapped: false }));
    box.position.set(...position);
    box.scale.set(size[0], size[1], 1);
    if (aim === "down") box.rotation.x = Math.PI / 2;
    else box.lookAt(...aim);
    room.add(box);
  }
  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0, 0.1, 100);
  pmrem.dispose();
  disposeTree(room);
  return target;
}

function disposeTree(root: Scene) {
  root.traverse((node) => {
    const mesh = node as Mesh<BufferGeometry, MeshStandardMaterial>;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const value of Object.values(mesh.material)) if (value instanceof Texture && value !== root.environment) value.dispose();
    mesh.material.dispose();
  });
}

const CAMERA = {
  wide: { from: [16.6, 3.6, -9.6], to: [16.2, 4.3, -13], lookFrom: [7.4, 2.0], lookTo: [7.2, 2.1] },
  tall: { from: [19, 4.2, -13], to: [17.4, 4.6, -17.5], lookFrom: [7.6, 2.2], lookTo: [7.6, 2.2] },
};

/* Hand the main thread back between steps so set-up never blocks input. */
const breathe = () => new Promise<void>((resolve) => ("requestIdleCallback" in window ? requestIdleCallback(() => resolve(), { timeout: 200 }) : setTimeout(resolve, 16)));

async function brandFont() {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-rugen").trim() || "sans-serif";
  await document.fonts.load(`80px ${family}`, "FITNESS").catch(() => undefined);
  return family;
}

export type Wake = RefObject<(() => void) | null>;

type Props = { progress: RefObject<number>; wake: Wake; onReady: () => void };

export default function Barbell({ progress, wake, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const ready = useRef(onReady);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    let cleanup = () => {};

    (async () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = el.clientWidth < 768;
      const font = await brandFont();
      if (gone) return;

      let renderer: WebGLRenderer;
      try {
        renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return; // No WebGL: the photo behind the stage stands on its own.
      }
      renderer.debug.checkShaderErrors = false;
      renderer.toneMapping = ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = PCFShadowMap;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

      const scene = new Scene();
      const camera = new PerspectiveCamera(27, 1, 0.5, 80);
      let frame = 0;
      let environment: ReturnType<typeof makeEnvironment> | null = null;
      let observer: ResizeObserver | null = null;
      cleanup = () => {
        cancelAnimationFrame(frame);
        observer?.disconnect();
        wake.current = null;
        disposeTree(scene);
        environment?.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };

      const sun = new DirectionalLight("#f4f7ff", 2.2);
      sun.position.set(11, 13, -8);
      sun.castShadow = true;
      sun.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024);
      Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 9, bottom: -9, far: 45 });
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.03;
      sun.shadow.radius = 5;
      const warm = new SpotLight("#ffe2b0", 130, 0, 0.5, 1);
      warm.position.set(17, 6, 5);
      scene.add(sun, warm);

      await breathe();
      if (gone) return;
      environment = makeEnvironment(renderer);
      scene.environment = environment.texture;

      await breathe();
      if (gone) return;
      const rig = new Group().add(makeBar());
      rig.position.y = PLATE_RADIUS;
      scene.add(rig);
      const sides = [new Group(), new Group()];
      sides[1].rotation.y = Math.PI;
      rig.add(...sides);
      for (const spec of PLATES) {
        await breathe();
        if (gone) return;
        const plate = makePlate(spec, font, small);
        sides[0].add(plate);
        sides[1].add(plate.clone());
      }

      let tall = false;
      const resize = () => {
        const width = el.clientWidth;
        const height = el.clientHeight;
        if (!width || !height) return;
        const ratio = width / height;
        tall = ratio < 0.95;
        renderer.setSize(width, height);
        camera.aspect = ratio;
        const dx = tall ? 0 : -width * (ratio < 1.45 ? 0.25 : 0.225);
        camera.setViewOffset(width, height, dx, height * (tall ? 0.2 : 0.02), width, height);
      };

      const pose = (p: number) => {
        const view = tall ? CAMERA.tall : CAMERA.wide;
        const t = smooth(0, 0.9, p);
        camera.position.set(MathUtils.lerp(view.from[0], view.to[0], t), MathUtils.lerp(view.from[1], view.to[1], t), MathUtils.lerp(view.from[2], view.to[2], t));
        camera.lookAt(MathUtils.lerp(view.lookFrom[0], view.lookTo[0], t), MathUtils.lerp(view.lookFrom[1], view.lookTo[1], t), 0);

        PLATE_LOCK.forEach((lock, i) => {
          // The first plate is already racked in the hero.
          const drop = i === 0 || reduced ? 1 : smooth(lock - 0.24, lock - 0.1, p);
          const slide = i === 0 || reduced ? 1 : smooth(lock - 0.11, lock, p);
          for (const side of sides) {
            const plate = side.children[i];
            plate.visible = drop > 0;
            plate.position.set(MathUtils.lerp(SLEEVE_START + SLEEVE_LENGTH + 0.45, PLATE_X[i], slide), (1 - drop) * 7.5, 0);
            plate.rotation.x = (1 - slide) * 0.9 + (i % 2 ? 0.12 : -0.1) + p * 0.35;
          }
        });
        // The bar takes each load with a short, damped settle.
        const settle = PLATE_LOCK.reduce((sum, lock, i) => {
          const d = p - lock;
          return i === 0 || d < 0 || d > 0.05 ? sum : sum + Math.sin((d / 0.05) * Math.PI) * 0.035;
        }, 0);
        rig.position.y = PLATE_RADIUS + (reduced ? 0 : settle);
      };

      resize();
      let eased = progress.current ?? 0;
      pose(eased);
      // Shaders compile in the driver's own threads; nothing is drawn until they are done.
      await renderer.compileAsync(scene, camera);
      if (gone) return;
      const textures = new Set<Texture>();
      scene.traverse((node) => {
        const material = (node as Mesh).material as MeshStandardMaterial | undefined;
        for (const map of [material?.map, material?.bumpMap]) if (map) textures.add(map);
      });
      for (const texture of textures) {
        await breathe();
        if (gone) return;
        renderer.initTexture(texture);
      }

      // Frames are drawn only while something moves: scrolling wakes the loop.
      let last = 0;
      const tick = (now: number) => {
        const target = progress.current ?? 0;
        const delta = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
        last = now;
        eased = reduced ? target : MathUtils.damp(eased, target, 7, delta);
        const moving = Math.abs(eased - target) > 0.0002;
        if (!moving) eased = target;
        pose(eased);
        renderer.render(scene, camera);
        frame = moving ? requestAnimationFrame(tick) : 0;
        if (!moving) last = 0;
      };
      const draw = () => {
        if (!frame) frame = requestAnimationFrame(tick);
      };

      el.append(renderer.domElement);
      wake.current = draw;
      observer = new ResizeObserver(() => {
        resize();
        // Setting the size clears the canvas, so repaint in the same frame.
        pose(eased);
        renderer.render(scene, camera);
      });
      observer.observe(el);
      renderer.domElement.addEventListener("webglcontextrestored", draw);
      ready.current();
    })();

    return () => {
      gone = true;
      cleanup();
    };
  }, [progress, wake]);

  return <div ref={host} className="stage-gl" aria-hidden />;
}
