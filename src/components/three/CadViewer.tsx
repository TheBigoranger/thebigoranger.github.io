import { useEffect, useRef, useState } from "react";
import { Display, Viewer, type Shapes, type Theme } from "three-cad-viewer";
import "three-cad-viewer/css";
import "./cad-viewer.css";
import { buildCadModel, centerTriangles } from "./cad-topology";
import type { ModelFormat } from "./model-format";

const LOADERS: Record<ModelFormat, () => Promise<{ default: (url: string) => Promise<number[]> }>> = {
  stl: () => import("./formats/STLModel"),
  obj: () => import("./formats/OBJModel"),
  ply: () => import("./formats/PLYModel"),
  fbx: () => import("./formats/FBXModel"),
  glb: () => import("./formats/GLBModel"),
};

type Tool = "distance" | "properties";
type SectionAxis = 0 | 1 | 2;

const TOOL_HINTS: Record<Tool, string> = {
  distance: "Click two faces, edges, or corners to measure between them. Drag still rotates.",
  properties: "Click a face, edge, or corner to see its size. Drag still rotates.",
};
const VIEWS = ["iso", "front", "top", "right"] as const;

const siteTheme = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

async function loadShapes(format: ModelFormat, url: string, name: string): Promise<Shapes> {
  const { default: load } = await LOADERS[format]();
  const { shape, bounds, closed } = buildCadModel(centerTriangles(await load(url)));
  const [xmin, ymin, zmin] = bounds.min;
  const [xmax, ymax, zmax] = bounds.max;
  return {
    version: 3,
    name: "Model",
    id: "/Model",
    loc: [[0, 0, 0], [0, 0, 0, 1]],
    bb: { xmin, xmax, ymin, ymax, zmin, zmax },
    parts: [
      {
        version: 3,
        id: `/Model/${name}`,
        name,
        type: "shapes",
        subtype: "solid",
        shape,
        state: [1, 1],
        color: "#8fa3b8",
        alpha: 1,
        renderback: !closed,
        loc: [[0, 0, 0], [0, 0, 0, 1]],
      },
    ],
  };
}

type Props = { name: string; url: string; format: ModelFormat; height: number };

export default function CadViewer({ name, url, format, height }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const viewerRef = useRef<{ viewer: Viewer; display: Display } | null>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [transparent, setTransparent] = useState(false);
  const [section, setSection] = useState<{ axis: SectionAxis; value: number; limit: number } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let cleanup = () => {};
    setStatus("loading");
    setTool(null);
    setTransparent(false);
    setSection(null);

    loadShapes(format, url, name)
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
        applyTheme();
        // Always turn around 0,0,0, also after the view was panned.
        const origin = viewer.controls.getTarget().clone().set(0, 0, 0);
        viewer.controls.setCursorPivot(true, () => origin);

        viewer.state.subscribe("activeTool", (change) => setTool(change.new as Tool | null));
        viewerRef.current = { viewer, display };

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
  }, [name, url, format, height, attempt]);

  const chooseTool = (next: Tool) => {
    const display = viewerRef.current?.display;
    if (!display) return;
    if (tool) display.setTool(tool, false);
    if (tool !== next) display.setTool(next, true);
  };

  const chooseSection = (axis: SectionAxis | null) => {
    const viewer = viewerRef.current?.viewer;
    if (!viewer) return;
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
    if (!section) return;
    viewerRef.current?.viewer.setClipSlider(section.axis, value);
    setSection({ ...section, value });
  };

  const resetViewer = () => {
    const current = viewerRef.current;
    if (!current) return;
    if (tool) current.display.setTool(tool, false);
    chooseSection(null);
    current.viewer.setTransparent(false);
    setTransparent(false);
    current.viewer.reset();
  };

  const button = (label: string, onClick: () => void, pressed?: boolean) => (
    <button
      key={label}
      type="button"
      className={`btn btn-sm ${pressed ? "btn-neutral" : ""}`}
      aria-pressed={pressed}
      disabled={status !== "ready"}
      onClick={onClick}
    >
      {label}
    </button>
  );

  return (
    <div className="relative flex flex-col overflow-hidden rounded-2xl bg-base-200" style={{ height }}>
      <div className="flex flex-wrap items-center gap-2 p-3" role="toolbar" aria-label="3D viewer tools">
        {button("Measure", () => chooseTool("distance"), tool === "distance")}
        {button("Properties", () => chooseTool("properties"), tool === "properties")}
        {button("Section", () => chooseSection(section ? null : 0), section !== null)}
        {button(
          "Transparent",
          () => {
            viewerRef.current?.viewer.setTransparent(!transparent);
            setTransparent(!transparent);
          },
          transparent,
        )}
        <div className="flex gap-2 sm:ml-auto">
          {VIEWS.map((view) =>
            button(view[0].toUpperCase() + view.slice(1), () =>
              viewerRef.current?.viewer.presetCamera(view),
            ),
          )}
          {button("Reset", resetViewer)}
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
            aria-label="Section position in millimetres"
            min={-section.limit}
            max={section.limit}
            step={section.limit / 200}
            value={section.value}
            onChange={(event) => moveSection(Number(event.target.value))}
          />
          <span className="w-20 text-right tabular-nums">{section.value.toFixed(1)} mm</span>
        </div>
      )}
      <p className="px-3 pb-2 text-xs text-(--muted)" aria-live="polite">
        {tool
          ? TOOL_HINTS[tool]
          : "Drag to rotate around 0,0,0. Right-drag or Shift-drag to pan. Scroll to zoom."}
      </p>
      <div ref={hostRef} className="cad-viewer min-h-0 flex-1" data-status={status} />
      {status === "loading" && (
        <div className="absolute inset-0 grid place-items-center text-sm text-(--muted)" role="status">
          Loading model…
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 grid place-items-center p-8 text-center" role="alert">
          <div className="max-w-md">
            <p className="font-bold">This model could not be loaded.</p>
            <p className="mt-2 text-sm text-(--muted)">
              The file may be incomplete or use an unsupported variant. Select another model or
              retry this one.
            </p>
            <button
              className="btn btn-sm mt-4"
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
            >
              Retry model
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
