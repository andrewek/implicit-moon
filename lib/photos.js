// The photo gallery at /photos/. Photos live in Cloudinary; _data/photos.yaml
// lists them. This builds the image URLs (a few fixed sizes, so usage stays
// small on the free plan) and copies the gallery's CSS and JavaScript, which
// only the photos page loads.

import { DateTime } from "luxon"

// Public, like the API key in admin/config.yml
const CLOUD_NAME = "dw9hakkzn"
const BASE = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`

const THUMB_WIDTHS = [360, 720]
const FULL_WIDTHS = [1200, 2400]

// Sveltia stores "folder/name.jpg", but Cloudinary picks the format itself
// (f_auto), so the extension has to go
const bare = (id) => id.replace(/\.(jpe?g|png|webp|avif|gif|heic|tiff?)$/i, "")

// Square, cropped around the interesting part
const thumb = (id, width) =>
  `${BASE}/c_fill,g_auto,ar_1:1,w_${width},f_auto,q_auto/${encodeURI(bare(id))}`

// The whole photo, never enlarged
const full = (id, width) =>
  `${BASE}/c_limit,w_${width},f_auto,q_auto/${encodeURI(bare(id))}`

// The picture in link previews: the usual 1200 x 630, as a plain JPEG that
// every chat and social site can read
const share = (id) =>
  `${BASE}/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/${encodeURI(bare(id))}.jpg`

// Photos on each page of /photos/. Keep in step with `size` in content/photos.njk.
export const PER_PAGE = 20

const srcset = (make, id, widths) =>
  widths.map((width) => `${make(id, width)} ${width}w`).join(", ")

const text = (value) => (typeof value === "string" ? value.trim() : "")

// What the template needs for each photo. A mistake in the data fails the
// build, with a message that says which photo.
export function galleryItems(photos) {
  if (photos == null) return []
  if (!Array.isArray(photos)) throw new Error("_data/photos.yaml must be a list of photos")

  const slugs = new Set()
  return photos.map((photo, position) => {
    const id = text(photo?.id)
    const title = text(photo?.title)
    const label = `Photo ${position + 1} in _data/photos.yaml`
    if (!id) throw new Error(`${label} has no id`)
    if (!title) throw new Error(`${label} (${id}) has no title`)

    const slug = bare(id).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    if (slugs.has(slug)) throw new Error(`${label} (${id}) is listed twice`)
    if (slug === "page") throw new Error(`${label} (${id}) has a name that clashes with the page list`)
    slugs.add(slug)

    let date = ""
    if (photo.date) {
      const parsed = DateTime.fromISO(String(photo.date), { zone: "utc" })
      if (!parsed.isValid) throw new Error(`${label} (${id}) has a date that isn't YYYY-MM-DD: ${photo.date}`)
      date = parsed.toFormat("LLLL d, yyyy")
    }

    const location = text(photo.location)
    const description = text(photo.description)
    const galleryPage = Math.floor(position / PER_PAGE) + 1

    return {
      slug,
      url: `/photos/${slug}/`,
      // The page of /photos/ this photo is listed on
      galleryUrl: galleryPage > 1 ? `/photos/page/${galleryPage}/` : "/photos/",
      title,
      alt: text(photo.alt),
      date,
      location,
      description,
      // For link previews: say something even when there's no description
      summary: description || [date, location].filter(Boolean).join(" · ") || "A photograph.",
      share: share(id),
      thumb: thumb(id, THUMB_WIDTHS[0]),
      thumbSrcset: srcset(thumb, id, THUMB_WIDTHS),
      full: full(id, FULL_WIDTHS[1]),
      fullSrcset: srcset(full, id, FULL_WIDTHS),
    }
  })
}

export function photosPlugin(eleventyConfig) {
  eleventyConfig.addFilter("galleryItems", galleryItems)
  // The whole checked list, for the photos page to split into pages. Every
  // page has the global data, so any one of them will do.
  eleventyConfig.addCollection("gallery", (collectionApi) =>
    galleryItems(collectionApi.getAll()[0]?.data.photos))
  eleventyConfig.addPassthroughCopy({
    "assets/gallery.css": "gallery.css",
    "assets/gallery.js": "gallery.js",
  })
}
