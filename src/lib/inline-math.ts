import katex from "katex";

/** Renders the `$...$` parts of trusted text as HTML. The CV export needs the same text as LaTeX. */
export const inlineMath = (text: string): string =>
  text.replace(/\$([^$]+)\$/g, (_, tex: string) => katex.renderToString(tex));
