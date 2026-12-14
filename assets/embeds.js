// Swap a video preview for the real player when the reader presses play.

for (const link of document.querySelectorAll(".embed-link")) {
  link.addEventListener("click", (event) => {
    // Leave "open in a new tab" and friends alone
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()

    const { youtube, start, title } = link.dataset
    const player = document.createElement("iframe")
    player.title = title
    player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"
    player.allowFullscreen = true
    // YouTube refuses to play without a referrer
    player.referrerPolicy = "strict-origin-when-cross-origin"
    player.src = `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0&start=${start}`
    link.replaceWith(player)
    player.focus()
  })
}
