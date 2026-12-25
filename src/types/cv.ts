/** A degree or a role, as the CV page shows it. */
export interface CvEntry {
  /** Anchor of the entry on the page. */
  id: string;
  title: string;
  organization: string;
  time: string;
  major?: string;
  location: string;
  description: string;
}

export interface CvSection {
  id: "education" | "experiences";
  title: string;
  entries: CvEntry[];
}

export interface Presentation {
  title: string;
  time: string;
  event?: string;
  location?: string;
  link?: string;
  linkText?: string;
  description?: string;
}

export interface Publication {
  key: string;
  title: string;
  /** Full names in author order. */
  authors: string[];
  year: number;
  venue: string;
  link: string;
  doi: string;
  /** arXiv identifier, such as 2508.11795 */
  arxiv: string;
}
