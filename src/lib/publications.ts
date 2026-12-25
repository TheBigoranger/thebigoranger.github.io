import { parse } from "@retorquere/bibtex-parser/js";
import bibSource from "@/data/Mypaper.bib?raw";
import type { Publication } from "@/types/cv";

type Creator = { firstName?: string; lastName?: string; name?: string };

const text = (value: unknown): string => (value == null ? "" : String(value).trim());

function fullName({ firstName, lastName, name }: Creator): string {
  return name ?? [firstName, lastName].filter(Boolean).join(" ");
}

/** The parser puts a space before a subscript: "L ₂" would break across two lines. */
const cleanTitle = (title: string): string => title.replace(/\s+(?=[\u2080-\u2089])/g, "");

/** The .bib abstracts carry stray markup such as "<p>". */
const cleanAbstract = (abstract: string): string =>
  abstract.replace(/\$?<\$?\s*\/?p\s*\$?>\$?/gi, " ").replace(/\s+/g, " ").trim();

/** Where the title of a paper points to, or an empty string. */
export const paperLink = ({ link, doi, arxiv }: Publication): string =>
  link || (doi && `https://doi.org/${doi}`) || (arxiv && `https://arxiv.org/abs/${arxiv}`);

/** All entries of Mypaper.bib, newest year first; entries of one year keep their file order. */
export const publications: Publication[] = parse(bibSource)
  .entries.map(({ key, fields }): Publication => ({
    key,
    title: cleanTitle(text(fields.title)),
    authors: ((fields.author ?? []) as Creator[]).map(fullName),
    year: Number(fields.year) || 0,
    venue: text(fields.journal) || text(fields.booktitle) || text(fields.publisher),
    link: text(fields.url),
    doi: text(fields.doi),
    arxiv: text(fields.eprint),
    abstract: cleanAbstract(text(fields.abstract)),
  }))
  .sort((a, b) => b.year - a.year);

/** Publications from the latest `years` calendar years that have any. */
export function recentPublications(years = 3): Publication[] {
  const latest = publications[0]?.year ?? 0;
  return publications.filter(({ year }) => year > latest - years);
}
