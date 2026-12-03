# Shah Mahdi Hasan

Source for my personal website and blog, built with [Astro](https://astro.build) and published on GitHub Pages.

Body text is set in Computer Modern, navigation and labels in IBM Plex Mono, and Bengali in Noto Serif Bengali. Maths is typeset with KaTeX.

## Running it locally

Needs Node 24 (see `.nvmrc`).

```sh
nvm use
npm install
npm run dev      # http://localhost:4321, drafts included
npm run build    # production build into dist/, drafts excluded
npm run check    # type-check
```

## Writing a post

Each post is a folder under `src/content/posts/`, with its images alongside:

```
src/content/posts/my-new-post/
├── index.md       # or index.mdx for posts with components or scripts
└── figure.png     # referenced as ![Alt text](./figure.png)
```

Front matter:

```yaml
---
title: "My new post"
description: "One or two sentences, shown on the home page and in the RSS feed."
date: 2026-12-03
tags: ["statistics"]
lang: bn                   # only for posts written in Bengali; lists it under বাংলা
draft: true                # remove when ready to publish
---
```

The folder name becomes the URL: `/blog/my-new-post/`.

- **Maths:** `$x^2$` inline, or `$$ … $$` on its own lines for display. `\tag{1}` numbers an equation.
- **HTML, CSS and animations:** Markdown passes raw HTML through, so `<div>`, `<svg>` and `<canvas>` work as-is. For posts with scripts or interactive pieces, name the file `index.mdx` and import components from `src/components/`. Wrap a figure in `<div class="wide">` to let it extend beyond the text column.
- **Drafts** appear in `npm run dev` with a "Draft" label and are never published.

### Archiving a post

The `archive/` folder at the top of the repo holds posts taken off the site. Astro only reads `src/`, so nothing in `archive/` is built or published, not even in `npm run dev`.

- To archive a post, move its folder from `src/content/posts/` to `archive/`.
- To bring it back, move the folder back to `src/content/posts/`. Its address is `/blog/<folder-name>/` again.

## RSS feed

The site publishes a feed at `/rss.xml` for feed readers. It isn't linked from the pages, because browsers show it as raw XML, but every page advertises it in a `<link rel="alternate">` tag, so entering the site's address in a feed reader finds it.

## Publishing

Every push to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).

## Using a custom domain

1. In the repository's **Settings → Pages**, enter the domain under **Custom domain** and save.
2. At the domain registrar, add `A` records for the root domain pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, and a `CNAME` record for `www` pointing to `tanweer-mahdi.github.io`.
3. Change `site` in `astro.config.mjs` to the new domain.
4. Once GitHub has issued the certificate, tick **Enforce HTTPS**.

## Migrating from WordPress

`scripts/migrate-wordpress.mjs` converted the old WordPress export into the posts in `src/content/posts/` and `archive/`. It is kept for reference; the export file is not committed because it contains email addresses.

```sh
node scripts/migrate-wordpress.mjs path/to/export.xml [--force]
```
