# To Do

## Google Search Console

Do this after the sitemap has deployed.

- [ ] Add `implicitmoon.com` as a "Domain" property in
  [Search Console](https://search.google.com/search-console)
- [ ] Add the DNS record it gives you, wherever the domain's DNS is managed
- [ ] Under "Sitemaps", submit `https://implicitmoon.com/sitemap.xml`
- [ ] Check back after a few days to see whether pages are indexed

## Sveltia CMS and the photo gallery

- [ ] After pushing, try signing in at `https://implicitmoon.com/admin/`. "Sign
  In with GitHub" needs a GitHub OAuth provider set up on the Netlify site;
  signing in with an access token works without it
- [ ] In the CMS, press "Activate Cloudinary" in the photo picker, and sign in
  to Cloudinary when asked
- [ ] Add the 21 photos in `_data/photos.yaml`, or wait for `yarn photos:sync`

## Writing

- [ ] Add a description to the default layout post
  (`content/posts/2025-01-09-default-layout-with-data.md`)
- [ ] Consider plainer descriptions elsewhere, since they often become the
  snippet under a search result

## Ideas to Consider

Not committed to yet. The Hello, World post has test content for most of these.

- [x] Render Mermaid diagrams
- [x] Render math with MathJax
- [x] Embed YouTube videos nicely
- [x] Render charts from data
- [ ] GitHub-flavored Markdown, such as task list checkboxes. Emoji or icons
  may be enough, or skip it altogether.
- [x] Embed images using Cloudinary (a photo gallery, for now; not yet in posts)
