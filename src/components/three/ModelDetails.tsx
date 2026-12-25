import type { BrowserModel } from "./ModelBrowser";

/** Description, downloads and external links of the selected model. */
export default function ModelDetails({ model }: { model: BrowserModel | null }) {
  if (!model) {
    return (
      <div className="mt-8 rounded-2xl bg-base-200 p-6 text-sm text-(--muted)">
        Click a model on the left to see its description and download link.
      </div>
    );
  }

  return (
    <section className="mt-8 flex flex-col gap-4 rounded-2xl bg-base-200 p-6" aria-label="Model details">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">{model.title}</h2>
          <p className="font-mono text-sm text-(--muted)">{model.name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a className="btn btn-sm" href={model.url} download>Download</a>
          {model.sourceUrl && <a className="btn btn-sm" href={model.sourceUrl} download>SLDPRT</a>}
        </div>
      </div>

      <div>
        <h3 className="font-semibold">Description</h3>
        {model.description
          ? <p className="mt-2 leading-relaxed">{model.description}</p>
          : <p className="mt-2 text-(--muted)">No description provided.</p>}
      </div>

      <div>
        <h3 className="font-semibold">Links</h3>
        <ul className="mt-2 list-disc pl-5">
          {model.links.length > 0
            ? model.links.map(({ label, url }) => (
                <li key={url}>
                  <a className="link link-primary" href={url} target="_blank" rel="noopener noreferrer">{label}</a>
                </li>
              ))
            : <li className="text-(--muted)">No links provided.</li>}
        </ul>
      </div>
    </section>
  );
}
