import { Suspense, lazy, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { getModelFormat } from "./model-format";

const CadViewer = lazy(() => import("./CadViewer"));

export type BrowserModel = {
  name: string;
  url: string;
  downloadUrl?: string;
  sldprtDownloadUrl?: string | null;
  title?: string;
  description?: string;
  modelLinks?: { label: string; url: string }[];
  tag?: string;
};

type BrowserGroup = { tag: string; items: BrowserModel[] };

type Props = {
  models?: BrowserModel[];
  groups?: BrowserGroup[] | null;
  sidebarWidth?: number;
  height?: number;
};

export default function ModelBrowser({
  models = [],
  groups = null,
  sidebarWidth = 260,
  height = 720,
}: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedModel = useMemo(
    () => models.find((model) => model.name === selected) ?? null,
    [models, selected],
  );
  const format = selectedModel ? getModelFormat(selectedModel.name) : null;

  const renderModelButton = (model: BrowserModel) => {
    const active = model.name === selected;
    return (
      <button
        key={model.name}
        type="button"
        aria-pressed={active}
        onClick={() => setSelected(model.name)}
        className={`rounded-lg px-3 py-2 text-left text-sm transition ${
          active ? "bg-base-300 font-semibold" : "hover:bg-base-300"
        }`}
      >
        {model.name}
      </button>
    );
  };

  return (
    <div
      className="grid w-full grid-cols-1 gap-8 lg:grid-cols-[var(--sidebarW)_minmax(0,1fr)]"
      style={{ "--sidebarW": `${sidebarWidth}px` } as CSSProperties}
    >
      <aside className="h-fit rounded-2xl bg-base-200 p-5 lg:sticky lg:top-6">
        <div className="mb-4 font-black">3D Models</div>
        {Array.isArray(groups) && groups.length > 0 ? (
          <div className="grid gap-3">
            {groups.map((group) => (
              <details key={group.tag} open className="rounded-xl bg-base-100/40 px-3 py-2">
                <summary className="cursor-pointer select-none font-semibold">
                  {group.tag}
                </summary>
                <div className="mt-2 grid gap-2">{group.items.map(renderModelButton)}</div>
              </details>
            ))}
          </div>
        ) : models.length ? (
          <div className="grid gap-2">{models.map(renderModelButton)}</div>
        ) : (
          <p className="text-sm opacity-70">No supported model files were found.</p>
        )}
        <div className="mt-6 text-xs opacity-60">Select a filename to load its viewer.</div>
      </aside>

      <div className="min-w-0">
        {!selectedModel ? (
          <div className="flex items-center justify-center rounded-2xl bg-base-200" style={{ height }}>
            <div className="text-sm opacity-60">Select a model on the left to view it.</div>
          </div>
        ) : !format ? (
          <div
            className="flex items-center justify-center rounded-2xl bg-base-200 p-8 text-center"
            style={{ height }}
            role="alert"
          >
            <div>
              <p className="font-bold">Unknown model format</p>
              <p className="mt-2 text-sm opacity-70">
                The extension in {selectedModel.name} is not supported.
              </p>
            </div>
          </div>
        ) : (
          <Suspense
            fallback={
              <div className="grid place-items-center rounded-2xl bg-base-200 text-sm" style={{ height }} role="status">
                Loading viewer…
              </div>
            }
          >
            <CadViewer
              name={selectedModel.name}
              url={selectedModel.url}
              format={format}
              height={height}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}
