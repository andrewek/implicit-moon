# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Documentation

- **README**: `readme.markdown` (project overview and setup instructions)
- **Site features and post ideas**: `post-ideas.md` doubles as a project
  tracker. Writing a post about a feature implies the feature gets built.
- **Owner to-dos**: `todo.md` (tasks to do outside the code)
- **Unpublished posts**: `drafts/`

## Design Principles

- The feel is "kind, thoughtful, and simple": clean and subtle, not flashy. The
  lunar theme is implicit rather than explicit.
- Markdown authoring for articles stays plain. Site features shouldn't require
  authors to change how they write.
- Pages should render very quickly, with only as much CSS and JavaScript as is
  really necessary.
- Articles should read cleanly in light and dark mode, on phones, and when
  saved as a PDF.

## Project Overview

This is a static blog site built with Eleventy 3.0 and styled with Tailwind CSS. It publishes to https://implicitmoon.com via Netlify.

## Development Commands

### Local Development
```bash
yarn install         # Install dependencies (use asdf install first if node/yarn not available)
yarn start           # Start dev server at http://localhost:8080 with hot reload
```

The `start` command runs two processes concurrently:
- Eleventy dev server with `--serve` flag
- Tailwind CSS watcher that compiles `assets/base.css` to `assets/out.css`

### Production Build
```bash
yarn build           # Build for production (sets NODE_ENV and ELEVENTY_ENV, minifies CSS)
```

Production build:
- Sets environment variables: `NODE_ENV=production` and `ELEVENTY_ENV=production`
- Compiles and minifies Tailwind CSS
- Generates static site to `_site/` directory

## Architecture

### Eleventy Configuration

The site uses Eleventy 3.0 with ES module syntax. Key configuration in `eleventy.config.js`:

- **Input directory**: `content/`
- **Output directory**: `_site/`
- **Template formats**: `md`, `njk`, `html`
- **Template engine**: Nunjucks (njk) for both markdown and HTML files
- **Includes directory**: `_includes/` (outside content dir)
- **Data directory**: `_data/` (outside content dir)

Key Eleventy features:
- Uses `.eleventyignore` instead of `.gitignore` for file exclusion
- Syntax highlighting happens at build time, with our own colours
- Custom filters and collections live in `eleventy.config.js`, with larger
  helpers in `lib/`

### Where Things Live

- `content/`: pages and templates for generated files (tags, sitemap and so on)
- `content/posts/`: blog posts
- `_includes/`: layouts and shared partials
- `_data/`: site metadata, plus YAML lists (social links, photos)
- `admin/`: Sveltia CMS, served at `/admin/`. It edits the YAML in `_data/`, so
  keep `admin/config.yml` in step with their fields.
- `assets/`: CSS, client-side JavaScript and images (`out.css` is generated)

New files in `assets/` are only published if they have a passthrough copy in
`eleventy.config.js`, or are imported by `assets/base.css`.

### Layouts

`.11tydata.js` files set the defaults: every page uses `layouts/base.njk`, and
posts use `layouts/post.njk` and get the `posts` tag.

The base layout draws a title for each page. Set `ownHeader: true` if a page or
layout draws its own.

### Styling

Uses Tailwind CSS 4, configured in CSS (there is no `tailwind.config.js`).
`assets/base.css` is the entry point and imports one file per concern (colour
tokens, article typography, syntax colours, site chrome, print).

- Colours are variables in `assets/tokens.css`. Dark mode follows
  `prefers-color-scheme`.
- Article typography is hand-written and scoped to `.article`. Its link and
  heading styles skip elements that have a class, so hand-styled HTML demos in
  posts keep their own utility classes. Markdown never adds a class to these.
- Print styles are imported last so they override everything else.

### Posts

Frontmatter:
```yaml
---
title: "Post Title"
description: "Post description"  # plain; shown in lists, search results and link previews
subtitle: "A line under the title" # optional; only on the post's own page, which falls back to the description
date: YYYY-MM-DD
tags:
  - Eleventy
toc: true                        # optional: table of contents, off by default
---
```

Set `toc: true` on posts with a reading time of 6 minutes or more. Shorter posts
go without unless there is a specific reason to add one.

Footnotes are `[^1]` or `^[inline]`. They sit in the margin on wide screens and
at the end of the post otherwise. JavaScript for this only loads on posts that
have footnotes.

Mermaid diagrams are ordinary ```` ```mermaid ```` blocks (`accTitle` and
`accDescr` lines are required, for screen readers; the build fails without them). `lib/mermaid.js` draws them with the local
Chrome during `yarn start` or `yarn build` and saves SVGs in `content/diagrams/`. Commit
those files: Netlify has no browser and fails the build if one is missing.

Math is `$inline$` or `$$display$$` TeX, typeset to SVG at build time by
`lib/math.js`. A TeX error fails the build. Posts pass through Nunjucks first, so
TeX containing `{{`, `{%` or `{#` needs a `{% raw %}` block around it.

A `<!-- chart: column -->` or `<!-- chart: bar -->` comment above a Markdown
table draws it with Charts.css (`lib/charts.js`, themed in `assets/charts.css`).
Those two stylesheets load only on posts with a chart.

A YouTube URL on a line of its own becomes a click-to-play preview
(`lib/embeds.js`, `assets/embeds.js`). `yarn start` or `yarn build` fetches the
title and thumbnail into `content/embeds/`. Commit those files: like diagrams,
they are never fetched during a deploy.

### Photos

`/photos/` is a grid of square thumbnails that open in a viewer. The photos live
in Cloudinary and are listed, in page order, in `_data/photos.yaml`: `id` (the
Cloudinary public ID), `title`, and optional `date`, `location`, `description`
and `alt`. Edit it by hand or in Sveltia at `/admin/`. `lib/photos.js` builds
the image URLs in a few fixed sizes, to keep Cloudinary usage low, and fails the
build on a bad entry. The page shows 20 photos at a time (`/photos/`, then
`/photos/page/2/` and so on). `size` in `content/photos.njk` and `PER_PAGE` in
`lib/photos.js` must match. Each photo also has a page of its own,
`/photos/<name>/` (`content/photo.njk`), which is what a shared link previews:
its title, "Photograph by" you, and a 1200 x 630 crop of the photo. The viewer borrows
that address while it's open, so the Back button closes it. It steps through the
photos on its own page of the gallery. The page's CSS and JavaScript (`assets/gallery.*`) load only there. A photo Cloudinary can't serve becomes a plain "Photo unavailable"
tile, and the build itself never contacts Cloudinary.

Tag pages, the post list's pagination, the RSS feed, the sitemap, heading
anchors, reading time and the publish-date moon phase are all generated
automatically.

## Checking a Change

There are no automated tests. Run `yarn build`, then look at the affected pages
with `yarn start`, in light and dark mode, at phone and wide widths. For changes
to article styling, `content/posts/2024-12-04-hello-world.md` is the test bed.

For accessibility, run `yarn a11y` with the dev server up. It runs Lighthouse on
every page in the sitemap, in light and dark, at phone and desktop widths, and
writes `a11y_reports/punch-list.md`.

## Deployment

Netlify automatically builds and deploys when changes are pushed to the
repository. Build configuration is in `netlify.toml`:
- Build command: `npm run build`
- Publish directory: `_site`
- Node version: 26 (an LTS release), set by `NODE_VERSION` in `netlify.toml`, which
  overrides the Netlify UI. Mermaid needs Node 22.12 or newer. Keep the major
  version in step with `.tool-versions`, and check a clean `yarn install
  --frozen-lockfile` and `yarn build` before changing it.

`yarn.lock` is committed, so Netlify sees it and installs with `yarn`, getting the
same dependency versions as local. `npm run build` is only the command that runs
afterwards. Use `yarn add` and `yarn upgrade` to change dependencies, and commit
`yarn.lock` with `package.json`. Don't create a `package-lock.json`.
