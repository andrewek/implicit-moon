// The photo viewer, and a plain tile for any photo that won't load.

const gallery = document.querySelector(".gallery")
const dialog = document.querySelector(".lightbox")
const items = [...gallery.querySelectorAll(".gallery-item")]
const part = (name) => dialog.querySelector(`.lightbox-${name}`)
const [image, error, title, meta, description, count] =
  ["image", "error", "title", "meta", "description", "count"].map(part)

// Cloudinary down, over its quota or missing the photo: keep the page tidy.
// A browser can't tell us which, so they all look the same.
const markBroken = (img) => img.closest("li").classList.add("is-broken")
for (const img of gallery.querySelectorAll("img")) {
  img.addEventListener("error", () => markBroken(img))
  if (img.complete && img.naturalWidth === 0) markBroken(img)
}

let index = 0
const wrap = (i) => (i + items.length) % items.length

// The photo and its words change together. The old photo stays up, dimmed
// with a spinner, until the new one has arrived, so nothing jumps about.
let waiting = null

function settle(ok) {
  if (!waiting) return
  const data = waiting
  waiting = null
  dialog.classList.remove("is-loading")
  image.alt = data.alt
  image.hidden = !ok
  error.hidden = ok
  title.textContent = data.title
  meta.textContent = [data.date, data.location].filter(Boolean).join(" · ")
  meta.hidden = !meta.textContent
  description.textContent = data.description
  description.hidden = !data.description
  count.textContent = `${index + 1} of ${items.length}`
}

function render(i) {
  index = wrap(i)
  const data = items[index].dataset
  const unchanged = image.getAttribute("src") === data.src && image.getAttribute("srcset") === data.srcset
  waiting = data

  if (unchanged && image.complete && image.naturalWidth > 0) settle(true)
  else {
    dialog.classList.add("is-loading")
    image.srcset = data.srcset
    image.src = data.src
  }

  // Warm up the neighbours, so moving along is quick
  for (const near of [index - 1, index + 1]) new Image().src = items[wrap(near)].dataset.src
}

image.addEventListener("load", () => settle(true))
image.addEventListener("error", () => settle(false))

// Each open viewer is a history entry, so the Back button closes it. A shared
// link that opens straight into the viewer isn't, so closing that stays here.
const hashFor = (i) => `#${items[i].dataset.slug}`
const fromHash = () => items.findIndex((item) => `#${item.dataset.slug}` === location.hash)

function open(i, { push }) {
  render(i)
  if (!dialog.open) dialog.showModal()
  const state = push ? { lightbox: true } : history.state
  history[push ? "pushState" : "replaceState"](state, "", hashFor(index))
}

function step(by) {
  render(index + by)
  history.replaceState(history.state, "", hashFor(index))
}

dialog.addEventListener("close", () => {
  if (!location.hash) return
  if (history.state?.lightbox) history.back()
  else history.replaceState(null, "", location.pathname + location.search)
})

window.addEventListener("popstate", () => {
  const i = fromHash()
  if (i >= 0) open(i, { push: false })
  else if (dialog.open) dialog.close()
})

for (const [i, link] of items.entries()) {
  link.addEventListener("click", (event) => {
    // Leave "open in a new tab" and friends alone
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    open(i, { push: true })
  })
}

part("close").addEventListener("click", () => dialog.close())
part("prev").addEventListener("click", () => step(-1))
part("next").addEventListener("click", () => step(1))
if (items.length < 2) for (const name of ["prev", "next"]) part(name).hidden = true

dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") step(-1)
  else if (event.key === "ArrowRight") step(1)
})

// Swipe left or right
let swipeFrom = null
const stage = part("stage")
stage.addEventListener("pointerdown", (event) => {
  swipeFrom = event.pointerType === "mouse" ? null : event.clientX
})
stage.addEventListener("pointerup", (event) => {
  if (swipeFrom === null) return
  const moved = event.clientX - swipeFrom
  swipeFrom = null
  if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1)
})
stage.addEventListener("pointercancel", () => { swipeFrom = null })

// A link to one photo opens it
const first = fromHash()
if (first >= 0) open(first, { push: false })
