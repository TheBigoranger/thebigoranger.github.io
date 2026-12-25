import type { Publication } from '@/types/cv'

/** Terms that tie a paper to a research area, keyed by `field` in settings.ts. */
const TERMS: Record<string, RegExp> = {
  MAS: /multi-?\s?agent/i,
  'AW control': /anti-?windup|bounded actuat\w+|saturation/i,
  ETC: /event-trigger\w*/i,
  'LPV system': /parameter[- ]varying|parameter-dependent/i,
  'Distributed optimization': /distributed optimization/i,
  CBF: /control barrier functions?/i,
}

export type EvidencePiece = { text: string; match: boolean }

/** Text is split around the match so that it can be marked. */
export type Evidence = {
  paper: Publication
  title: EvidencePiece[]
  /** First abstract sentence that contains the term. */
  quote: EvidencePiece[] | null
}

/** The .bib abstracts carry stray markup such as "<p>". */
export const cleanAbstract = (abstract?: string): string =>
  (abstract ?? '')
    .replace(/\$?<\$?\s*\/?p\s*\$?>\$?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

function split(text: string, term: RegExp): EvidencePiece[] {
  const found = term.exec(text)
  if (!found) return [{ text, match: false }]
  const end = found.index + found[0].length
  return [
    { text: text.slice(0, found.index), match: false },
    { text: found[0], match: true },
    { text: text.slice(end), match: false },
  ].filter((piece) => piece.text)
}

/** Papers whose title or abstract contains the term of a research area. */
export function evidenceFor(field: string, papers: Publication[]): Evidence[] {
  const term = TERMS[field]
  if (!term) return []
  return papers.flatMap((paper) => {
    const sentences = cleanAbstract(paper.abstract).split(/(?<=[.!?])\s+(?=[A-Z])/)
    const sentence = sentences.find((s) => term.test(s))
    if (!sentence && !term.test(paper.title)) return []
    return [{ paper, title: split(paper.title, term), quote: sentence ? split(sentence, term) : null }]
  })
}
