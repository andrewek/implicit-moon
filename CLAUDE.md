# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Documentation

- **README**: `readme.markdown` (project overview and setup instructions)
- **Plan documents**: Located in `plans/` directory, formatted as to-do lists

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
- Syntax highlighting via `@11ty/eleventy-plugin-syntaxhighlight` with Prism Twilight theme
- Custom filters for date formatting using Luxon (`humanizedDate` and `machineDate`)

### Directory Structure

```
content/
├── content.11tydata.js       # Default layout for all content
├── index.njk                 # Homepage
├── posts.njk                 # Post listing page
└── posts/
    ├── posts.11tydata.js     # Default layout and tags for posts
    └── *.md                  # Individual blog posts

_includes/
└── layouts/
    ├── base.njk              # Base layout with header, footer, navigation
    └── post.njk              # Post layout (extends base, adds date and prev/next navigation)

_data/
└── metadata.js               # Site metadata (title, URL, author info)

assets/
├── base.css                  # Tailwind entry point (imports the other CSS files)
└── out.css                   # Generated Tailwind output (gitignored)
```

### Data Cascade and Layouts

The site uses Eleventy's data cascade via `.11tydata.js` files:

1. **`content/content.11tydata.js`**: Sets `layouts/base.njk` as default layout for all content
2. **`content/posts/posts.11tydata.js`**: Overrides to use `layouts/post.njk` and adds `posts` tag to all posts

All markdown files in `content/posts/` automatically:
- Use the post layout (which extends base layout)
- Get added to the `collections.posts` collection
- Render with post date and previous/next navigation

### Styling

Uses Tailwind CSS 4, configured in CSS (there is no `tailwind.config.js`):
- `assets/base.css`: entry point and content sources
- `assets/tokens.css`: light/dark colour variables and font stacks
- `assets/article.css`: hand-written article typography, scoped to `.article`
- `assets/syntax.css`: Prism syntax highlighting colours
- `assets/site.css`: header, titles, post lists and footer
- `assets/print.css`: print and save-as-PDF overrides (imported last)

Dark mode follows `prefers-color-scheme`.

Footnotes use `markdown-it-footnote` (`[^1]` or `^[inline]`). On wide screens
`assets/footnotes.js` moves them into the margin; it only loads on posts that
have footnotes.

### Post Structure

Blog posts use frontmatter with:
```yaml
---
title: "Post Title"
description: "Post description"
date: YYYY-MM-DD
tags:
  - Eleventy
  - Other tags
toc: true    # optional: show a table of contents (off by default)
---
```

Posts are automatically sorted by date and available via `collections.posts`.

## Deployment

Netlify automatically builds and deploys when changes are pushed to the repository. Build configuration in `netlify.toml`:
- Build command: `npm run build`
- Publish directory: `_site`
