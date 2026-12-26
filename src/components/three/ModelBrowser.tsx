import { Suspense, lazy, useState } from "react";
import type { AssemblyPart, ModelLink } from "@/data/3Dmodels";
import type { Locale } from "@/i18n/locales";
import { models } from "@/i18n/messages/models";
import ModelDetails from "./ModelDetails";

const CadViewer = lazy(() => import("./CadViewer"));

const VIEWER_HEIGHT = 720;

/** One published file, with its place when it belongs to an assembly. */
export type ModelPart = { name: string; url: string } & Partial<Omit<AssemblyPart, "file">>;

export type BrowserModel = {
  /** File name with extension, or the record name of an assembly; unique within the browser. */
  name: string;
  /** More than one for an assembly. */
  parts: ModelPart[];
  /** SolidWorks source file, when there is one. */
  sourceUrl?: string;
  title: string;
  description?: string;
  links: ModelLink[];
  tag: string;
};

type Props = { locale: Locale; groups: { tag: string; items: BrowserModel[] }[] };

export default function ModelBrowser({ locale, groups }: Props) {
  const t = models[locale].browser;
  const [selected, setSelected] = useState<BrowserModel | null>(null);

  return (
    <>
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl bg-base-200 p-5 lg:sticky lg:top-6">
          <div className="mb-4 font-black">{t.heading}</div>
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
            <p className="text-sm opacity-70">{t.empty}</p>
          )}
          <div className="mt-6 text-xs opacity-60">{t.hint}</div>
        </aside>

        <div className="min-w-0">
          {selected ? (
            <Suspense
              fallback={
                <div
                  className="grid place-items-center rounded-2xl bg-base-200 text-sm"
                  style={{ height: VIEWER_HEIGHT }}
                  role="status"
                >
                  {t.loading}
                </div>
              }
            >
              <CadViewer
                name={selected.name}
                parts={selected.parts}
                height={VIEWER_HEIGHT}
                locale={locale}
              />
            </Suspense>
          ) : (
            <div
              className="grid place-items-center rounded-2xl bg-base-200 text-sm"
              style={{ height: VIEWER_HEIGHT }}
            >
              <span className="opacity-60">{t.nothingSelected}</span>
            </div>
          )}
        </div>
      </div>
      <ModelDetails locale={locale} model={selected} />
    </>
  );
}
