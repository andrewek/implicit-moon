# The Moon is Implicit

This is a static site. It publishes to
[https://implicitmoon.com](https://implicitmoon.com) via Netlify.

[![Netlify Status](https://api.netlify.com/api/v1/badges/377f8cf8-a128-4290-9318-f8909564fdfd/deploy-status)](https://app.netlify.com/sites/implicitmoon/deploys)

It's all open-source. Please don't plagiarize the posts or content, but feel
free to use whatever of the source code you want however you want. It'll just be
entirely at your own risk, with no promise of support or anything like that.

## Running Locally

After you install, `yarn start` to run it, then off you go to
`http://localhost:8080`. `CTRL+C` to stop the server. It should reload any time
you make a change to the watched files.

## Diagrams

Write a Mermaid diagram as a fenced `mermaid` code block in any post. Every
diagram needs a title and description for screen readers, or the build fails:

````markdown
```mermaid
graph TD;
  accTitle: A diamond-shaped graph
  accDescr: A points to B and C, and both of those point to D.
  A-->B;
```
````

When you
run `yarn start` or `yarn build`, it's drawn with your local Google Chrome (set
`CHROME_PATH` if it isn't in the usual macOS spot) and saved to `content/diagrams/`.

**Commit the files in `content/diagrams/`** along with the post. Netlify uses them as
they are, and the deploy fails if one is missing. `yarn build` also removes
drawings that are no longer used.

## Math

Write TeX between `$…$` for inline math, or `$$…$$` on their own lines for a
displayed equation. It's typeset when the site is built, so there's nothing to
commit and no script for readers. A typo in the TeX fails the build.

Posts are processed by Nunjucks first, so if your TeX contains `{{`, `{%` or
`{#`, wrap it in `{% raw %}` and `{% endraw %}`.

## Charts

Put `<!-- chart: column -->` or `<!-- chart: bar -->` directly above an ordinary
Markdown table:

```markdown
<!-- chart: column -->
| Month | Chief | Tony |
|-------|-------|------|
| Jan   | 25    | 5    |
| Feb   | 27    | 4    |
```

The first column is the labels; each other column (up to four) is a series of
numbers, 0 or more. Keep labels short so they fit on a phone. The table stays
available under "Show data", and the build fails if a chart can't be drawn.

## YouTube Videos

Paste a video's URL on a line of its own:

```markdown
Here's the clip:

https://www.youtube.com/watch?v=jNQXAC9IVRw
```

Readers see a preview, and the player loads only when they press play. Start
times (`&t=90s`) work. A URL inside a sentence or a `[link](…)` stays a link.

The title and thumbnail are fetched once, by `yarn start` or `yarn build`, and
saved to `content/embeds/`. **Commit those files** with the post. The video has
to be public and allow embedding, or the build fails.

## Photos

Photos are stored in Cloudinary (the `implicit-moon` folder) and listed in
`_data/photos.yaml`. Add one in the CMS at `/admin/` by choosing it from
Cloudinary and giving it a title; the date, location, description and alt text
are optional. The order in the file is the order on `/photos/`, 20 to a page. Every photo also gets its own page, `/photos/<name>/`, with the
title and a "Photograph by" credit in link previews.

## Accessibility Audit

With the dev server running (`yarn start`), run this in another terminal:

```bash
yarn a11y
```

It runs [Lighthouse](https://developer.chrome.com/docs/lighthouse)'s
accessibility checks on every page in the sitemap, in light and dark mode, at
phone and desktop widths. The results go to `a11y_reports/punch-list.md`, as a
checklist grouped by problem. The reports are not committed.

You'll need Google Chrome installed. Lighthouse is downloaded through `npx` the
first time, so that step needs a network connection. A full run takes a few
minutes.

To audit a different address, pass it along:

```bash
yarn a11y https://implicitmoon.com
```

The command exits with `0` if nothing was found, `1` if there are problems to
fix, and `2` if any run failed, in which case the list is incomplete.

A clean run doesn't mean the site is fully accessible. It's worth also tabbing
through changed pages with the keyboard, and listening to them with a screen
reader such as VoiceOver.

## The Broad Lay of the Land

Main pages all live in `content/`, with blog posts specifically living in
`content/posts`.

The layouts all live in `_includes/layouts`.

Site metadata, social links and photos live in `_data`.

## Editing Data

[Sveltia CMS](https://sveltiacms.app) at `/admin/` edits the social links and
photos. On the live site, saving commits to `main`, which deploys. To edit your
local files instead, open `http://localhost:8080/admin/` in Chrome, choose "Work
with Local Repository" and pick this folder.

## Installation for Local Development

Pull the repo, then `asdf install` (or just install whatever's in the
`.tool-versions` file however you want). After that, `yarn install`.
