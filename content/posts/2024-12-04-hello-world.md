---
title: Hello, World
subtitle: Introductory test post
description: "A test post with sample headings, code, diagrams, math and tables, used to check how the site displays posts."
date: 2024-12-04
toc: true
---

Hello. This is a test post. It's also a place to put some test content so we can
see how it displays as we work on our styling and parsing and all of that.[^test-bed]

## This is an H2

Ideally we'll have a table of contents generated from these.[^toc]

### Here is an H3

It could have some stuff too?

#### Here is an H4.

We don't need more header levels than this. More than an H4 sure seems
excessive.

### What about another H3?

Why not?!

### And one more, just as a treat

It is a little treat.

#### Who else deserves a treat?

You do. You deserve a treat.

## Okay, but what about anchors?

Anchor links (On headers of various levels) would be _fantastic_.

## Formatted Prose

Here is a _line_ with some **formatted prose**. Consider some `inlineCode()`.
Consider [a hyperlink](https://implicitmoon.com). Consider some ~~strikethrough
text~~. Consider some _**bold and italic**_ text. Consider a footnote,[^first]
and then another one right on its heels.[^second] Consider an inline one,
too.^[This note is written inline, right where it is used.]

> Sometimes people say things. We appreciate the things they say sometimes.
>
> &mdash; A person.

We have more prose yet to go.

## What about lists?

Everyone loves a good list.

### Regular ordered and un-ordered lists

1. First item
2. Second item
  1. First sub-item
  2. Second sub-item
3. Third item

- Unordered item 1
- Unordered item 2
  - Sub-item 1
  - Sub-item 2
    - Sub-sub item 1
- Unordered item 3

### What about github-flavored markdown?

- [ ] To-do item 1
- [ ] To-do item 2
  - [ ] Oh no, a sub-task!
- [x] This one is done
- [ ] This one hasn't started yet

## Syntax Highlighting

What about a longer code sample? Here is some Ruby:

```ruby
puts "Hello, World"
```

Or maybe some JS?

```javascript
console.log("Heeeeyyyy")
```

Or perhaps some Elixir?

```elixir
"hi there"
|> String.capitalize()
|> IO.puts()
```

Or maybe some diffed code samples?

```diff-elixir
"hi there"
+ |> String.upcase()
- |> String.capitalize()
|> IO.puts()
```

## Diagrams

Here is a Mermaid diagram.

```mermaid
graph TD;
  accTitle: A diamond-shaped graph
  accDescr: A points to B and C, and both of those point to D.
  A-->B;
  A-->C;
  B-->D;
  C-->D;
```

Or we could do something with GraphViz (very similar!).

## Math

Everyone loves LaTeX and math notation. Inline math like $e^{i\pi} + 1 = 0$
sits in a sentence, and prices like $5 or $10 are left alone.

A bigger expression gets its own line:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

Aligned equations work too:

$$
\begin{aligned}
  (a + b)^2 &= (a + b)(a + b) \\
            &= a^2 + 2ab + b^2
\end{aligned}
$$

## Tables?

It'd be cool to render tables.

### Here are some cats

| Name      | Color    | Age | How Silly? (1-10) |
|-----------|----------|-----|-------------------|
| Chief     | Orange   | 10  |  6                |
| Boomerang | Orange   |  3  | 10                |
| Tony      | Gray     | 12  |  5                |

### What about a chart?

Here are smacks per month, from the above cats:

<!-- chart: column -->
| Month | Boomerang | Tony | Chief |
|-------|-----------|------|-------|
| Jan   | 8         | 5    | 25    |
| Feb   | 11        | 4    | 27    |
| Mar   | 9         | 7    | 21    |
| Apr   | 14        | 6    | 24    |
| May   | 16        | 9    | 22    |
| Jun   | 19        | 8    | 31    |
| Jul   | 22        | 11   | 19    |
| Aug   | 18        | 10   | 25    |
| Sep   | 15        | 7    | 26    |
| Oct   | 13        | 6    | 29    |
| Nov   | 12        | 5    | 22    |
| Dec   | 17        | 4    | 35    |

And sideways, as a bar chart:

<!-- chart: bar -->
| Cat       | Naps per day |
|-----------|--------------|
| Chief     | 4            |
| Boomerang | 7            |
| Tony      | 11           |

These are drawn with [Charts.css](https://chartscss.org/). WE DARED.

## Media Embeds?

Paste a YouTube link on a line of its own and it becomes a player:

https://www.youtube.com/watch?v=9ZrSV5HZhss

A link inside a sentence, like [this one](https://youtu.be/9ZrSV5HZhss), stays
an ordinary link.

[^test-bed]: If something looks odd on the site, try to reproduce it here first.

[^toc]: A table of contents is still on the wish list.

[^first]: Footnotes can hold **formatting**, `inlineCode()` and
    [links](https://implicitmoon.com).

    They can also run to a second paragraph, if indented by four spaces.

[^second]: This one sits close to the previous note, to check that they stack
    and don't overlap.
