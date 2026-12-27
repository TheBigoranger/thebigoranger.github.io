# Yicheng Xu — Academic Portfolio

Personal academic website for **Yicheng Xu** (Ph.D. student, UC Irvine), built with [Astro](https://astro.build/).

**Live site:** [https://www.ethanyxu.com](https://www.ethanyxu.com)

## Stack

- **Astro 7** (static site) + **React** islands
- **Tailwind CSS 4** + **DaisyUI** (`light` and `dark` themes)
- **astro-icon** with the Iconify sets `heroicons` and `fa6-brands`
- **three-cad-viewer** (Three.js) for the 3D model browser: measuring, sections, fixed origin
- **KaTeX** for math on pages
- BibTeX parsing via `@retorquere/bibtex-parser`
- Deployed to **GitHub Pages** (`main` → Actions)

Requires the Node.js version in `package.json` (`engines`).

## Pages

| Path | Content |
|------|---------|
| `/` | Home / intro |
| `/research` | Research areas |
| `/papers` | Publications (from BibTeX) |
| `/cv` | CV timeline |
| `/project` | Projects: research software, a live MCBF simulation, student teams, 3D model gallery |
| `/blog` | Blog posts |

## Local development

```bash
npm install
npm run dev
```

```bash
npm run build    # output in dist/
npm run preview  # preview production build
```

## Content you usually edit

| File / folder | Purpose |
|---------------|---------|
| `src/settings.ts` | Name, institute, SEO, social links, themes |
| `src/data/cv_plain.ts` | CV text for the site, also exported to the LaTeX CV repo |
| `src/data/Mypaper.bib` | Publication list (BibTeX) |
| `src/data/3Dmodels.ts` | Metadata for models in `public/3Dmodels/` |
| `src/content/BlogPosts/*.md` | Blog posts (frontmatter: `title`, `date`, `excerpt`, optional `tags`) |

Site URL used for sitemap / canonical: `template.website_url` in `src/settings.ts`.

## Conventions

- **Colors:** daisyUI variables and utilities (`text-base-content/70`, `link link-primary`). No hex values or fixed Tailwind colors in components.
- **Icons:** `<Icon name="heroicons:…" />` from `astro-icon`. No inline SVG.
- **Publications:** `src/lib/publications.ts` is the only reader of `Mypaper.bib`; `PublicationsList.astro` is the only list markup.
- **Dates:** parse and sort CV periods with `src/lib/dates.ts`, format blog dates with `src/lib/blog.ts`.
- **Interactive parts:** React components with props. No HTML built from strings. The two simulations are Astro components with a script instead: the build draws the first frame, and `src/lib/simulation-stage.ts` holds what they share.
- **Before adding a helper or component:** look for one in daisyUI, an installed package, or `src/lib`. Delete code that nothing imports.

## Languages

English pages have no prefix; Chinese pages are under `/zh/`. Both languages share one style. Titles of papers and talks stay in English, marked `lang="en"`.

| Where | What |
|-------|------|
| `src/i18n/locales.ts` | Locales, `getLocale`, `localizePath` |
| `src/i18n/messages/<area>.ts` | Text of pages and components in both languages |
| `src/i18n/data/*.ts` | Chinese text for the records in `src/settings.ts` and `src/data/` |
| `src/styles/chinese.css` | Typographic corrections for Chinese text, the only style that differs |
| `src/content/BlogPostsZh/*.md` | Chinese posts, with the file names of the English ones |

- **New page:** write it with `const t = <area>[getLocale(Astro.currentLocale)]` and `localizePath` for internal links, then add `src/pages/zh/<same path>` that renders it.
- **Owner's name:** take it from `getProfile(locale).fullName`. The Chinese name is set once, in `src/i18n/data/settings.ts`; author lists keep `profile.fullName`.
- **New post:** add both files. Give each Chinese heading the English id (`## 参考文献 {#references}`) and put English references in `<div lang="en">`. Translate the words inside `\text{}` of a formula; keep the rest of it. The build fails while a post exists in one language only.
- **New CV entry, project or 3D model:** edit `src/data/` first, then add its Chinese text in `src/i18n/data/`. A talk needs Chinese text only for its place, link text and description, if it has them. Dates stay in English in the data; `formatPeriod` translates them.
- **New team project:** besides its record, add its text in `src/i18n/messages/team-projects.ts`, its photos in `src/assets/projects/`, and a page that renders `TeamProject.astro`.
- **New job title, employer, SEO text or CV introduction:** the Chinese text is keyed by the full English text. Change the English in `src/settings.ts` or `src/data/cv_plain.ts`, then replace the key and its translation in `src/i18n/data/settings.ts` or `cv.ts`. The build fails until both agree.

`npm run build` fails when a text has no Chinese counterpart, and `npm test` when a page has none.

## CV sync

`npm run export:cv` writes into `/var/www/CV-Yicheng-Xu`:

- `cv_plain.json`
- `links.tex`
- `Mypaper.bib`

That LaTeX repo builds the PDF via GitHub Actions; `git_push.sh` can pull the PDF back into `public/CV_YichengXu.pdf`.

## Deploy (this machine)

From `/var/www/Portfolio`:

```bash
sudo sh deploy_astro.sh
```

The script:

1. Builds in a user-writable copy under `$HOME/Portfolio-build`
2. Runs `export:cv`
3. Commits and pushes this repo (triggers Pages)
4. Runs `/var/www/CV-Yicheng-Xu/git_push.sh`
5. Removes the temporary build directory

Push uses the root SSH key at `/root/.ssh/id_rsa` when run with `sudo`.

## Credits

Originally based on the [Astro Academia](https://github.com/maiobarbero/astro_academia) template; customized for this site.
