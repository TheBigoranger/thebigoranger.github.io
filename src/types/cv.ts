export interface Experience {
  company: string;
  time: string;
  title: string;
  location?: string;
  description?: string;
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

export interface Education {
  school: string;
  time: string;
  degree: string;
  location?: string;
  description?: string;
  major?: string;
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
  abstract: string;
}

export function isExperience(element: Experience | Education): element is Experience {
  return "company" in element;
}
