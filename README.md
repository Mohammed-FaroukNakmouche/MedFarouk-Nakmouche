# Mohammed Farouk Nakmouche – Personal Website

Static personal and academic website (HTML, CSS and a little JavaScript, no build step), hosted on GitHub Pages.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home: introduction, about, news, experience highlights, education, skills, latest articles, recent papers, contact |
| `research.html` | Research problem, design workflow, themes and current directions |
| `projects.html` | Six featured journal papers, each with an inline schematic drawing |
| `publications.html` | Full searchable list of papers (filter by journal or conference) and patent applications |
| `experience.html` | Positions, teaching and mentoring, research and industry experience, education, service, awards, skills |
| `blog/index.html` | Blog index |
| `blog/*.html` | Blog posts |
| `cv.pdf` | CV linked from the top bar |

Shared files: `assets/styles.css` (all styling, light and dark themes), `assets/script.js` (theme switch, email copy button, mobile menu, Ottawa clock, the live antenna-array animation behind the portrait, publication search), `assets/fonts/` (self-hosted Space Grotesk, Hanken Grotesk and JetBrains Mono), `assets/favicon.svg`, `Images/portrait-cutout.webp`.

## Common edits

**Add a publication.** In `publications.html`, copy an existing `<li class="card pub-card pub" ...>` block inside the right year section and change the title, link, authors and venue. Use `data-kind="journal"` or `data-kind="conference"`. Update the counts in the intro line, and on `index.html` in the "At a glance" card and the "All N publications" link.

**Add a blog post.**
1. Copy `blog/post-template.html` to `blog/your-post-slug.html`.
2. Change the `<title>` and description tags, delete the `noindex` line, and write the post.
3. Add a card for it at the top of `blog/index.html` and under "Latest articles" on `index.html` (copy the existing `<article class="card post-card">` block).

**Add a news item.** In `index.html`, add a new `<li>` at the top of the `<ul class="news">` list.

**Change the photo.** The home page uses `Images/portrait-cutout.webp`, a black-and-white portrait with a transparent background (about 1000 px wide). Replace it with another cut-out of the same kind; `Images/profile.png` is the original photo.

**Replace the CV.** Overwrite `cv.pdf`.

## Preview locally

Run `python3 -m http.server` in this folder and open http://localhost:8000. Opening the files directly also works, but browsers may block the web fonts on `file://` pages.

## Deploy

GitHub Pages serves the `main` branch root (Settings → Pages → Deploy from a branch → `main` / root). Pushing to `main` updates the site within a minute or two.

## License

MIT. See `LICENSE`.
