import fs from "fs";
import path from "path";

import {
  links,
  experiences,
  education,
  presentations,
  skills,
  selfDescription,
  awards,
  language,
  profileName,
  profileHeadline,
  headerContacts,
} from "../data/cv_plain";
import { sortByPeriod } from "./dates";

// ======================
// Dynamic experience grouping by tag
// ======================

function slugifyTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "untagged";
}

/** { academicExperiences: [...], workExperiences: [...] }, one key for each tag. */
function groupExperiencesByTag<T extends { tag?: string }>(items: T[]) {
  return Object.groupBy(items, ({ tag }) => `${slugifyTag(tag ?? "")}Experiences`);
}

// ======================
// LaTeX escaping for links.tex
// ======================

function escapeLatexText(s: string): string {
  return s
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$")
    .replace(/#/g, "\\#")
    .replace(/_/g, "\\_")
    .replace(/{/g, "\\{")
    .replace(/}/g, "\\}")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/~/g, "\\textasciitilde{}");
}

function escapeLatexUrl(url: string): string {
  return url
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/%/g, "\\%")
    .replace(/#/g, "\\#")
    .replace(/{/g, "\\{")
    .replace(/}/g, "\\}");
}

// ======================
// Target directory
// ======================

const targetDir = "/var/www/CV-Yicheng-Xu";

if (!fs.existsSync(targetDir)) {
  throw new Error(`Target directory does not exist: ${targetDir}`);
}

/** Write a file, first unlinking a root-owned copy in a world-writable dir (common on this server). */
function replaceFile(target: string, content: string | Buffer) {
  try {
    fs.unlinkSync(target);
  } catch {
    /* missing or not deletable */
  }
  fs.writeFileSync(target, content);
}

// ======================
// Build sorted cv_plain.json
// ======================

const experiencesSorted = sortByPeriod(experiences, "start");
const experienceSections = groupExperiencesByTag(experiencesSorted);

const cvData = {
  // keep legacy field
  experiences: experiencesSorted,

  // dynamic sections like academicExperiences/workExperiences/...
  ...experienceSections,

  education: sortByPeriod(education, "start"),
  presentations: sortByPeriod(presentations, "start"),
  skills,
  selfDescription,
  links,
  awards,
  language,
  profileName,
  profileHeadline,
  headerContacts,
};

const jsonPath = path.join(targetDir, "cv_plain.json");
replaceFile(jsonPath, JSON.stringify(cvData, null, 2));
console.log(`Wrote cv_plain.json to: ${jsonPath}`);

// ======================
// links.tex
// ======================

const linksTexPath = path.join(targetDir, "links.tex");

const linksTex = links
  .map(({ url, text }) => `\\LinkAdd{${escapeLatexUrl(url.trim())}}{${escapeLatexText(text.trim())}}\n`)
  .join("");

replaceFile(linksTexPath, linksTex);
console.log(`Wrote links.tex to: ${linksTexPath}`);

// ======================
// Copy Mypaper.bib
// ======================

const projectRoot = process.cwd();
const bibSource = path.join(projectRoot, "src", "data", "Mypaper.bib");
const bibTarget = path.join(targetDir, "Mypaper.bib");

if (!fs.existsSync(bibSource)) {
  throw new Error(`Mypaper.bib not found at: ${bibSource}`);
}

replaceFile(bibTarget, fs.readFileSync(bibSource));
console.log(`Copied Mypaper.bib → ${bibTarget}`);

console.log("Export complete: cv_plain.json + links.tex + Mypaper.bib");

