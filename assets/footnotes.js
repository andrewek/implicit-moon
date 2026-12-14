// Margin notes: on wide screens, move each footnote beside its anchor.
// Without JS, on narrow screens and in print they stay a list at the end.
const article = document.querySelector(".article")
const notes = [...article.querySelectorAll(".footnote-item")]
const wide = matchMedia("screen and (min-width: 72rem)")

function place() {
  article.classList.toggle("margin-notes", wide.matches)
  if (!wide.matches) return

  const top = article.getBoundingClientRect().top
  let floor = 0 // lowest point already taken by an earlier note

  for (const note of notes) {
    const ref = article.querySelector(`a[href="#${note.id}"]`)
    const y = Math.max(ref.getBoundingClientRect().top - top, floor)
    note.style.top = `${y}px`
    floor = y + note.offsetHeight + 12
  }

  // Keep a tall last note from running into what follows the article
  article.style.setProperty("--notes-height", `${floor}px`)
}

addEventListener("resize", place)
new ResizeObserver(place).observe(article) // fonts, images, <details>
