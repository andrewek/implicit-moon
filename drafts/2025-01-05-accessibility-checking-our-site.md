---
title: "Accessibility Checking our Eleventy Site with Lighthouse"
description: "Gotta get a high score and, more importantly, make this site usable for as many people as possible"
date: 2025-01-05
tags:
  - Eleventy
---

In a [previous post](/posts/2025-01-02-base-layout-with-tailwind/), I argued:

> Regardless of whether the work we are doing is appealing to very many people,
> we do have, I believe, a duty to make that work _accessible_ and _functional_
> for the people who do want to engage with it.

In this step specifically, we're going to look at how we might check:

- Page load speed
- Some basic accessibility measures
- Other things like SEO and "Best Practices"

Specifically, we're going to start by using Google's
[Lighthouse](https://developer.chrome.com/docs/lighthouse) tool.

We should treat Lighthouse as a starting point rather than a comprehensive
solution. It is better to start than to not start.

Our big-picture vision is that, in addition to hand-checking any new pages, we
have easy-to-run automated checks that:

1. Check page load and accessibility on _all pages_ in our site
1. Deliver an itemized report of issues in some digestible format
1. Can be easily integrated into our build-and-deploy CI/CD process
1. Check out pages in both light and dark mode (if relevant)
1. Can be extended later if we want or need

For this step, I'll be happy if we can do something like `yarn audit` (just like
we already have `yarn start` and `yarn build` from the scripts defined in
`package.json`) and have it produce some sort of human-readable report.

## Intro to Lighthouse

Lighthouse comes with the Chrome browser, and is accessible through the Chrome
Dev Tools (I usually get to them by right-clicking on a page and selecting
"Inspect"). It'll be available as one of the tabs along the top bar.

When it runs, it produces four scores, all of which range from 0-100:

- Performance
- Accessibility
- Best Practices
- SEO (it is, after all, Google)

I prefer to treat a score of "100" (or even in the high 90s) as "There's not a
whole lot that's obviously wrong here" rather than "Yes, this is all correct."

It is entirely possible to follow all the rules to the letter while still
creating a miserable experience for the humans using the site.

## Sidebar: How Does Scoring Work?

The way Lighthouse works is that it assigns a percentage to each category within
one of the areas, indicating the weight of that particular category. For
example, color-contrast is worth 1.2% of the accessibility score.

Some categories, like in accessibility, are pass/fail; others, like many of the
performance scores, are determined by the metric coming back.

Here's [the breakdown for accessibility
scoring](https://github.com/GoogleChrome/lighthouse/blob/main/docs/scoring.md#how-is-the-accessibility-score-calculated),
and [here's the breakdown for performance
scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring/).

You can use the [Lighthouse Scoring
Calculator](https://googlechrome.github.io/lighthouse/scorecalc/) to figure out
what reasonable performance thresholds for a given area might be.

## Lighthouse from the Browser - One Page

Assuming you have the Chrome browser installed, you can [run Lighthouse on the
current page with Chrome Dev
Tools](https://developer.chrome.com/docs/lighthouse/overview#devtools).

The full directions are in the link above, but they basically amount to:

1. Open up the Chrome dev tools
1. Go to the Lighthouse tab
1. Run the audit
1. See the results

The performance bit will show metrics like "First contentful paint" (how long
until the first interesting content gets put on screen) and "cumulative layout
shift" (how much the layout elements move around as the page loads; this is more
relevant if you have, for example, lots of React components that each load up
their own data from some remote source).

You'll likely want to do this in an incognito window instead of in a regular
window, as Chrome extensions can interfere a bit with Lighthouse.

On my own site, locally, and as of this writing, I have issues like:

- "Eliminate Render-Blocking Resources"; All the CSS (both what gets rendered by
  Tailwind and what gets loaded for our syntax highlighting) gets loaded in the
  `head` of the page, which means it's a separate request to go fetch it. As an
  alternative, we could deliver it inline or defer non-critical CSS until later.
- We have an `Error: Access to storage is not allowed from this context" error
  that crops up because of the Eleventy hot-reloading JS script.
- On other pages, particularly the one where we add syntax highlighting, the
  contrast is too low in a few spots.

In production, we get the same CSS-speed error and the same console error around
local storage. I'm choosing to not worry about either of them.

## Sidebar: The Key With Audits

The important thing to note about audits is that they're a list of a bunch of
things that _might be_ important (... and that often are).

We can decide with each audit item whether to take action.

If I see an accessibility issue, I'm going to address it right away. Making
things more accessible helps everyone. Also my favorite joke is that we're just
temporarily able-bodied anyways (I, for one, started out deaf and have just been
slowly adding on to that list), so we may as well try to build a gentler future.

For larger entities, there's also the [threat of accessibility
lawsuits](https://www.whoisaccessible.com/guidelines/largest-web-accessibility-lawsuits/).
Plebians like me who just have a personal blog are unlikely to ever face this,
but if someone says "Hey, your site would be much more usable for me if...", at
least listen seriously.

If I see a performance issue, I might address it. In this case, our total paint
time is about 0.7 seconds, and the deployed site is still completely functional
without CSS or JS. It's not really worth optimizing this particular site at this
particular time.

A "best practices" issue or an "SEO" issue might or might not merit any sort of
consideration at all. I'll take those on a case-by-case basis.

My own rubric is basically "Would fixing this make things noticeably better for
actual humans?" If so, I'll try to fix it. If not, especially on a project like
this, I'm likely to just not worry about it.

## Lighthouse from the Command Line - One Page

## Multiple Pages at Once?

## Dark and Light Mode Testing?

## Lighthouse as Part of Our CI?

It'd be ideal to be able to run Lighthouse as part of our CI process; the site
gets built before deployment, then Lighthouse runs on the built site, and then
we get alerted if there are issues, or if the score is below a certain
threshold, or if new issues appear relative to last time.

I'm going to save this step for another day.

If you wanted to get started with it, you might consider the [Lighthouse GitHub
action](https://github.com/marketplace/actions/lighthouse-ci-action). You'd need
some way of indicating the paths for all of the pages you want it to visit.

## Other Options

Zach Leatherman, who wrote Eleventy, also created
[Speedlify](https://github.com/zachleat/speedlify/#deploy-to-netlify), which is
what gets used on the [Eleventy start projects
page](https://www.11ty.dev/docs/starter/?tags=perfectlh) to calculate and then
display those Lighthouse scores.

We could absolutely use Speedlify. We'd just have to manually add pages to the
manifest as we write them. We'd also have to deploy it somehow.

There's probably an interesting opportunity there to have Eleventy generate a
site-map from which the manifest could be built.

If all we wanted to pay attention to is accessibility, we can use
[Axe](https://www.deque.com/axe/). The basic auditor is available both as a
command line tool and as a browser extension. Axe's output typically directly
references sections of the WCAG, which is helpful for learning more about what
remediation you might need to take.

## What's a Practical Workflow?

Since it's just me working on this site, all I really need is something that I
can run easily locally: use `git status` to see what page(s) I've modified,
which will mostly be just a single post, then run Lighthouse on that page.

If I were on a team with others, or if I needed this to be professional instead
of personal, or if I just anticipated much more complex/intricate content than
we have now, I'd probably work a lot harder on an automated check.

The main rule I try to follow, with any codebase, is to not introduce _new_
issues. I can't always clean up very many of the existing issues (much less all
of them), but I can at least choose to not introduce new issues. Lighthouse is
one of many tools for checking to see if we're introducing new issues.

## Wrapping Up

There's not necessarily action you need to take right now (or ever) here.

If it seems interesting to you, run your site (or just any site) through
Lighthouse and see what comes back. Perhaps look up the error messages, if you
feel so inclined, and if it's a site you control maybe think about what a fix
would look like.


