import { useEffect, useRef, useState } from "react";
import type { Material, Mesh } from "three";
import { Display, Viewer, type Shapes, type Theme } from "three-cad-viewer";
import "three-cad-viewer/css";
import "./cad-viewer.css";
import { HTML_LANG, type Locale } from "@/i18n/locales";
import { models } from "@/i18n/messages/models";
import type { ModelPart } from "./ModelBrowser";
import { buildCadModel, placeTriangles } from "./cad-topology";
import { getModelFormat, type ModelFormat } from "./model-format";
import { countSteps, offsetAt, screwTurn } from "./motion";

const LOADERS: Record<ModelFormat, () => Promise<{ default: (url: string) => Promise<number[]> }>> = {
  stl: () => import("./formats/STLModel"),
  obj: () => import("./formats/OBJModel"),
  ply: () => import("./formats/PLYModel"),
  fbx: () => import("./formats/FBXModel"),
  glb: () => import("./formats/GLBModel"),
};

type Tool = "distance" | "properties";
type SectionAxis = 0 | 1 | 2;
/** "playing" is the assembly that starts by itself or with Replay, "exploded" is due to Explode. */
type Motion = "playing" | "exploded" | "assembled";

const VIEWS = ["iso", "front", "top", "right"] as const;
/** One for each file of an assembly, repeated if there are more files. */
const COLORS = ["#8fa3b8", "#d9964a"];
/** lock-open-solid and lock-closed-solid of heroicons: astro-icon does not work in React. */
const LOCK_OPEN = "M18 1.5c2.9 0 5.25 2.35 5.25 5.25v3.75a.75.75 0 0 1-1.5 0V6.75a3.75 3.75 0 1 0-7.5 0v3a3 3 0 0 1 3 3v6.75a3 3 0 0 1-3 3H3.75a3 3 0 0 1-3-3v-6.75a3 3 0 0 1 3-3h9v-3c0-2.9 2.35-5.25 5.25-5.25";
const LOCK_CLOSED = "M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25m3.75 8.25v-3a3.75 3.75 0 1 0-7.5 0v3z";
/** For each step of an assembly. */
const EXPLODE_MS = 600;
const ASSEMBLE_MS = 1200;
/** How long the parts stay apart before they are put together. */
const HOLD_MS = 600;
/** Between two of them a screw must make less than half a turn. */
const SCREW_KEYFRAMES = 16;

/** Two parts can share a file, so the file name alone is not unique. */
const partName = (part: ModelPart, index: number) => `${part.name}-${index + 1}`;
const partId = (part: ModelPart, index: number) => `/Model/${partName(part, index)}`;

const siteTheme = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** From 0 to 1 with a soft start and stop in each step, in which other parts move. */
const ease = (x: number, steps: number) => {
  const done = Math.min(Math.floor(x * steps), steps - 1);
  const y = x * steps - done;
  return (done + y * y * (3 - 2 * y)) / steps;
};

const middleOf = (triangles: Float32Array) => [0, 1, 2].map((axis) => {
  let [min, max] = [Infinity, -Infinity];
  for (let i = axis; i < triangles.length; i += 3) {
    min = Math.min(min, triangles[i]);
    max = Math.max(max, triangles[i]);
  }
  return (min + max) / 2;
}) as [number, number, number];

async function loadShapes(parts: ModelPart[]): Promise<Shapes> {
  const urls = [...new Set(parts.map(({ url }) => url))];
  const meshes = [...new Set(parts.map(({ mesh, url }) => mesh ?? url))];
  const files = await Promise.all(
    meshes.map(async (url) => {
      const { default: load } = await LOADERS[getModelFormat(url)!]();
      return load(url);
    }),
  );
  const solids = placeTriangles(
    parts.map((part) => ({ ...part, triangles: files[meshes.indexOf(part.mesh ?? part.url)] })),
  ).map((triangles, i) => {
    // The viewer turns a part about its own 0,0,0, which must be on the axis of a screw.
    const origin: [number, number, number] = parts[i].pitch ? middleOf(triangles) : [0, 0, 0];
    return { origin, ...buildCadModel(triangles.map((value, k) => value - origin[k % 3])) };
  });
  const [xmin, ymin, zmin] = [0, 1, 2].map((axis) =>
    Math.min(...solids.map(({ origin, bounds }) => origin[axis] + bounds.min[axis])));
  const [xmax, ymax, zmax] = [0, 1, 2].map((axis) =>
    Math.max(...solids.map(({ origin, bounds }) => origin[axis] + bounds.max[axis])));
  return {
    version: 3,
    name: "Model",
    id: "/Model",
    loc: [[0, 0, 0], [0, 0, 0, 1]],
    bb: { xmin, xmax, ymin, ymax, zmin, zmax },
    parts: solids.map(({ shape, closed, origin }, i) => ({
      version: 3,
      id: partId(parts[i], i),
      name: partName(parts[i], i),
      type: "shapes",
      subtype: "solid",
      shape,
      state: [1, 1],
      color: COLORS[urls.indexOf(parts[i].url) % COLORS.length],
      alpha: 1,
      renderback: !closed,
      loc: [origin, [0, 0, 0, 1]],
    })),
  };
}

type Props = { name: string; parts: ModelPart[]; height: number; locale: Locale };

export default function CadViewer({ name, parts, height, locale }: Props) {
  const t = models[locale].viewer;
  const steps = countSteps(parts);
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const viewerRef = useRef<{ viewer: Viewer; display: Display } | null>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [transparent, setTransparent] = useState(false);
  const [locked, setLocked] = useState(true);
  const [motion, setMotion] = useState<Motion>("assembled");
  /** Where the parts are, from 0 (assembled) to 1 (exploded), and how to stop what moves them. */
  const slideRef = useRef({ at: 0, stop: () => {} });
  const [section, setSection] = useState<{ axis: SectionAxis; value: number; limit: number } | null>(null);

  /** Put 0,0,0 back in the middle and keep it there, or let the model be moved. */
  const lockOrigin = (viewer: Viewer, on: boolean) => {
    viewer.setPanSpeed(on ? 0 : 1);
    viewer.controls.setZoomToCursor(!on); // it moves 0,0,0 too
    if (on) viewer.setCameraTarget([0, 0, 0]);
    setLocked(on);
  };

  /** Take the parts apart, the last step first. They stay where they are until `slide`. */
  const addTracks = (viewer: Viewer) => {
    parts.forEach((part, i) => {
      if (!part.explode) return;
      const frames = steps * (part.pitch ? SCREW_KEYFRAMES : 1);
      const times = Array.from({ length: frames + 1 }, (_, frame) => frame / frames);
      const places = times.map((time) => offsetAt(part, steps, time));
      viewer.addPositionTrack(partId(part, i), times, places);
      if (part.pitch) viewer.addQuaternionTrack(partId(part, i), times, places.map((place) => screwTurn(part, place)));
    });
    viewer.initAnimation(1, 1, "E", false);
  };

  /** Move the parts from where they are to 0 (assembled) or 1 (exploded). */
  const slide = (viewer: Viewer, end: 0 | 1, stepDuration: number, hold = 0) => {
    const duration = steps * stepDuration;
    const state = slideRef.current;
    state.stop();
    const from = state.at;
    const start = performance.now() + hold;
    // Playing it would swing the parts back and forth, so move the time once.
    const step = (now: number) => {
      const moved = duration ? Math.max(now - start, 0) / duration : 1;
      state.at = end ? Math.min(from + moved, 1) : Math.max(from - moved, 0);
      if (state.at === 0 && end === 0) {
        viewer.setExplode(false);
        return;
      }
      viewer.idPicker?.setDirty(); // or a hover still finds the parts where they were
      viewer.setRelativeTime(ease(state.at, steps));
      if (state.at !== end) frame = requestAnimationFrame(step);
    };
    let frame = requestAnimationFrame(step);
    state.stop = () => cancelAnimationFrame(frame);
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let cleanup = () => {};
    setStatus("loading");
    setTool(null);
    setTransparent(false);
    setLocked(true);
    setMotion("assembled");
    setSection(null);

    loadShapes(parts)
      .then((shapes) => {
        if (cancelled) return;
        // React must not own the nodes the viewer creates and removes.
        const container = document.createElement("div");
        host.replaceChildren(container);
        const size = () => ({ width: host.clientWidth, height: host.clientHeight });
        const options = {
          cadWidth: size().width,
          height: size().height,
          treeWidth: 0,
          glass: true,
          theme: siteTheme(),
          locale: HTML_LANG[locale],
          labels: t.labels,
          tools: true,
          pinning: false,
          measureTools: true,
          externalMeasurementBackend: false,
          selectTool: false,
          explodeTool: false,
          zscaleTool: false,
          zebraTool: false,
          studioTool: false,
        };
        const display = new Display(container, options);
        const viewer = new Viewer(display, { ...options, up: "Y" }, null);
        // No key for "play": Space would swing the exploded parts back and forth.
        viewer.setKeyMap({ play: "" });
        const applyTheme = () => {
          display.setTheme(siteTheme());
          // The library also themes the page body, which belongs to the site.
          document.body.removeAttribute("data-theme");
        };
        viewer.render(shapes, { metalness: 0.1, roughness: 0.7 }, {
          up: "Y",
          axes: true,
          axes0: true,
          grid: [false, true, false],
        });
        // The library draws lines nearer and faces farther than they are. On thin parts
        // that shows the lines of a part through the one on top, so give up half of it:
        // the nearer lines of the parts below, and the farther faces of the last step.
        if (parts.length > 1) {
          parts.forEach((part, i) => {
            const onTop = countSteps([part]) === steps;
            viewer.rendered.nestedGroup.groups[partId(part, i)].traverse((child) => {
              const material = (child as Mesh).material as Material | undefined;
              if (material && material.polygonOffsetFactor > 0 === onTop) material.polygonOffset = false;
            });
          });
        }
        applyTheme();
        // Always turn around 0,0,0, also after the view was panned.
        const origin = viewer.controls.getTarget().clone().set(0, 0, 0);
        viewer.controls.setCursorPivot(true, () => origin);
        lockOrigin(viewer, true);
        // The library centers the view on a part that is double-clicked with Shift.
        container.addEventListener("dblclick", (event) => {
          if (event.shiftKey && viewer.getPanSpeed() === 0) event.stopPropagation();
        }, true);

        viewer.state.subscribe("activeTool", (change) => setTool(change.new as Tool | null));
        viewer.state.subscribe("animationMode", (change) => {
          if (change.new !== "none") return;
          slideRef.current.stop();
          slideRef.current.at = 0;
          setMotion("assembled");
          // A tool ends the mode but leaves the parts apart, and would measure them there.
          if (viewer.hasAnimation()) {
            viewer.idPicker?.setDirty();
            viewer.controlAnimation("stop");
            viewer.clearAnimation();
          }
        });
        // The library's Escape puts the parts back without ending the mode.
        container.addEventListener("keydown", (event) => {
          if (event.key === "Escape") viewer.setExplode(false);
        }, true);
        viewerRef.current = { viewer, display };

        // An assembly opens exploded and is put together once it can be seen: on a phone
        // the list is above the viewer.
        if (parts.length > 1 && !prefersStill()) {
          addTracks(viewer);
          slideRef.current.at = 1;
          viewer.setRelativeTime(1);
          setMotion("playing");
          // Half of the viewer, or half of a window that is too low for that.
          const visible = new IntersectionObserver((entries) => {
            if (entries.some(({ intersectionRect, boundingClientRect }) =>
              intersectionRect.height >= Math.min(boundingClientRect.height, window.innerHeight) / 2)) {
              slide(viewer, 0, ASSEMBLE_MS, HOLD_MS);
            }
          }, { threshold: Array.from({ length: 20 }, (_, i) => (i + 1) / 20) });
          visible.observe(host);
          slideRef.current.stop = () => visible.disconnect();
        }

        // The library selects what the pointer hovers, and a finger never hovers.
        // Before the mouse events that follow a tap, hover the tapped point.
        let touched = false;
        container.addEventListener("pointerdown", (event) => {
          touched = event.pointerType === "touch";
        }, true);
        container.addEventListener("mousedown", (event) => {
          if (!touched || !(event.target instanceof HTMLCanvasElement)) return;
          const { clientX, clientY } = event;
          event.target.dispatchEvent(new PointerEvent("pointermove", { clientX, clientY }));
          viewer.update(true, false);
        }, true);

        const resize = new ResizeObserver(() => {
          const { width, height } = size();
          if (width > 0) viewer.resizeCadView(width, 0, height, true);
        });
        resize.observe(host);
        const theme = new MutationObserver(applyTheme);
        theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
        cleanup = () => {
          viewerRef.current = null;
          resize.disconnect();
          theme.disconnect();
          viewer.dispose();
          display.dispose();
          host.replaceChildren();
        };
        setStatus("ready");
      })
      .catch((error) => {
        console.warn(`Could not show ${name}:`, error);
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [name, parts, height, locale, attempt]);

  const chooseTool = (next: Tool) => {
    const display = viewerRef.current?.display;
    if (!display) return;
    if (tool) display.setTool(tool, false);
    if (tool !== next) display.setTool(next, true);
  };

  /** Explode moves the parts out from where they are; Replay puts them together from the start. */
  const move = (next: "exploded" | "playing") => {
    const current = viewerRef.current;
    if (!current) return;
    const { viewer, display } = current;
    const still = prefersStill();
    if (next === "exploded" ? motion === "exploded" : still) {
      viewer.setExplode(false);
      return;
    }
    if (tool) display.setTool(tool, false);
    display.restoreStatusLine(); // a picked point is no longer where it says
    if (!viewer.hasAnimation()) addTracks(viewer);
    setMotion(next);
    if (next === "exploded") {
      slide(viewer, 1, still ? 0 : EXPLODE_MS);
      return;
    }
    slideRef.current.at = 1;
    slide(viewer, 0, ASSEMBLE_MS, HOLD_MS);
  };

  const chooseSection = (axis: SectionAxis | null) => {
    const viewer = viewerRef.current?.viewer;
    if (!viewer) return;
    if (motion === "playing") viewer.setExplode(false);
    if (section) viewer.setClipSlider(section.axis, section.limit);
    if (axis === null) {
      viewer.setActiveTab("tree");
      setSection(null);
      return;
    }
    viewer.setActiveTab("clip");
    const limit = section?.limit ?? viewer.getClipSlider(axis);
    viewer.setClipSlider(axis, 0);
    setSection({ axis, value: 0, limit });
  };

  const moveSection = (value: number) => {
    const viewer = viewerRef.current?.viewer;
    if (!viewer || !section) return;
    if (motion === "playing") viewer.setExplode(false);
    viewer.setClipSlider(section.axis, value);
    setSection({ ...section, value });
  };

  const resetViewer = () => {
    const current = viewerRef.current;
    if (!current) return;
    if (tool) current.display.setTool(tool, false);
    chooseSection(null);
    current.viewer.setExplode(false);
    current.viewer.setTransparent(false);
    setTransparent(false);
    lockOrigin(current.viewer, true);
    current.viewer.reset();
  };

  const button = (label: string, onClick: () => void, pressed?: boolean, color = "") => (
    <button
      key={label}
      type="button"
      className={`btn btn-sm ${pressed ? "btn-neutral" : color}`}
      aria-pressed={pressed}
      disabled={status !== "ready"}
      onClick={onClick}
    >
      {label}
    </button>
  );

  return (
    <div className="relative flex flex-col overflow-hidden rounded-2xl bg-base-200" style={{ height }}>
      <div className="flex flex-wrap items-center gap-2 p-3" role="toolbar" aria-label={t.toolbar}>
        {button(t.measure, () => chooseTool("distance"), tool === "distance")}
        {button(t.properties, () => chooseTool("properties"), tool === "properties")}
        {button(t.section, () => chooseSection(section ? null : 0), section !== null)}
        {button(
          t.transparent,
          () => {
            viewerRef.current?.viewer.setTransparent(!transparent);
            setTransparent(!transparent);
          },
          transparent,
        )}
        {parts.length > 1 && button(t.explode, () => move("exploded"), motion === "exploded")}
        {parts.length > 1 && button(t.replay, () => move("playing"), undefined, "btn-accent")}
        <div className="flex gap-2 sm:ml-auto">
          {VIEWS.map((view) =>
            button(t.views[view], () =>
              viewerRef.current?.viewer.presetCamera(view),
            ),
          )}
          {button(t.reset, resetViewer)}
        </div>
      </div>
      {section && (
        <div className="flex items-center gap-3 px-3 pb-3 text-sm">
          {(["X", "Y", "Z"] as const).map((axis, i) =>
            button(axis, () => chooseSection(i as SectionAxis), section.axis === i),
          )}
          <input
            type="range"
            className="range range-xs flex-1"
            aria-label={t.sectionPosition}
            min={-section.limit}
            max={section.limit}
            step={section.limit / 200}
            value={section.value}
            onChange={(event) => moveSection(Number(event.target.value))}
          />
          <span className="w-20 text-right tabular-nums">{section.value.toFixed(1)} mm</span>
        </div>
      )}
      <div className="flex items-start gap-3 px-3 pb-2 text-xs">
        <p className="min-w-0 flex-1 py-1 opacity-70" aria-live="polite">
          {tool ? t.toolHints[tool] : t.hint[locked ? "locked" : "unlocked"]}
        </p>
        <label className="flex cursor-pointer items-center gap-2 has-disabled:pointer-events-none has-disabled:opacity-30">
          {t.lockOrigin}
          <span className="toggle text-base-content">
            <input
              type="checkbox"
              checked={locked}
              disabled={status !== "ready"}
              onChange={(event) => {
                const viewer = viewerRef.current?.viewer;
                if (viewer) lockOrigin(viewer, event.target.checked);
              }}
            />
            {[LOCK_OPEN, LOCK_CLOSED].map((path) => (
              <svg key={path} viewBox="0 0 24 24" className="pointer-events-none" aria-hidden="true">
                <path fill="currentColor" fillRule="evenodd" d={path} />
              </svg>
            ))}
          </span>
        </label>
      </div>
      <div
        ref={hostRef}
        className="cad-viewer min-h-0 flex-1"
        data-status={status}
        data-motion={parts.length > 1 && status === "ready" ? motion : undefined}
      />
      {status === "loading" && (
        <div className="absolute inset-0 grid place-items-center text-sm opacity-70" role="status">
          {t.loading}
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 grid place-items-center p-8 text-center" role="alert">
          <div className="max-w-md">
            <p className="font-bold">{t.failed}</p>
            <p className="mt-2 text-sm opacity-70">{t.failedHint}</p>
            <button
              className="btn btn-sm mt-4"
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
            >
              {t.retry}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
