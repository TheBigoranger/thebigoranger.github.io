import { Suspense, lazy, useState } from "react";
import type { ModelLink } from "@/data/3Dmodels";
import ModelDetails from "./ModelDetails";
import { getModelFormat } from "./model-format";

const CadViewer = lazy(() => import("./CadViewer"));

const VIEWER_HEIGHT = 720;

export type BrowserModel = {
  /** File name with extension; unique within the browser. */
  name: string;
  url: string;
  /** SolidWorks source file, when there is one. */
  sourceUrl?: string;
  title: string;
  description?: string;
  links: ModelLink[];
  tag: string;
};

type Props = { groups: { tag: string; items: BrowserModel[] }[] };

export default function ModelBrowser({ groups }: Props) {
  const [selected, setSelected] = useState<BrowserModel | null>(null);
  const format = selected && getModelFormat(selected.name);

  return (
    <>
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl bg-base-200 p-5 lg:sticky lg:top-6">
          <div className="mb-4 font-black">3D Models</div>
          {groups.length > 0 ? (
            <div className="grid gap-3">
              {groups.map(({ tag, items }) => (
                <details key={tag} open className="rounded-xl bg-base-100/40 px-3 py-2">
                  <summary className="cursor-pointer select-none font-semibold">{tag}</summary>
                  <div className="mt-2 grid gap-2">
                    {items.map((model) => (
                      <button
                        key={model.name}
                        type="button"
                        aria-pressed={model === selected}
                        onClick={() => setSelected(model)}
                        className={`rounded-lg px-3 py-2 text-left text-sm transition ${
                          model === selected ? "bg-base-300 font-semibold" : "hover:bg-base-300"
                        }`}
                      >
                        {model.name}
                      </button>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <p className="text-sm opacity-70">No supported model files were found.</p>
          )}
          <div className="mt-6 text-xs opacity-60">Select a filename to load its viewer.</div>
        </aside>

        <div className="min-w-0">
          {selected && format ? (
            <Suspense
              fallback={
                <div
                  className="grid place-items-center rounded-2xl bg-base-200 text-sm"
                  style={{ height: VIEWER_HEIGHT }}
                  role="status"
                >
                  Loading viewer…
                </div>
              }
            >
              <CadViewer name={selected.name} url={selected.url} format={format} height={VIEWER_HEIGHT} />
            </Suspense>
          ) : (
            <div
              className="grid place-items-center rounded-2xl bg-base-200 text-sm"
              style={{ height: VIEWER_HEIGHT }}
            >
              <span className="opacity-60">Select a model on the left to view it.</span>
            </div>
          )}
        </div>
      </div>
      <ModelDetails model={selected} />
    </>
  );
}
