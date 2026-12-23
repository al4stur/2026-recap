# things we did

a flip-through book for jeniffer. plain html, css and js, no build step.

## files

- `content.js` — every page of the book. this is the only file you need to edit.
- `photos/` — put your pictures here and point to them from `content.js`, e.g. `"photos/beach.jpg"`.
- `index.html`, `styles.css`, `book.js` — the book itself.

## adding pages

open `content.js`. there are four page types (chapter, entry, photo, letter), and the comment at the top shows the fields for each. the book numbers the pages, builds the contents page, and pairs everything into spreads on its own.

rough fit per page, at the default size:
- entry with 1 photo: ~80 words
- entry with 2 photos: ~60 words
- entry with no photos: ~200 words
- letter: ~90 words

longer text scrolls inside the page and fades at the bottom, but splitting a long story into two entries reads better.

photos: resize to about 1600px on the long side and save as `.jpg` or `.webp` so pages turn smoothly. a missing photo shows its file name on the page so you can see what to add.

## preview

double-click `index.html`. everything works from your computer except the fonts, which need an internet connection.

## put it on github pages

1. create a repo (it can be private if you have github pro; otherwise public) and upload these files to the root.
2. repo → settings → pages → "deploy from a branch" → `main` / `(root)` → save.
3. after a minute it's live at `https://<your-username>.github.io/<repo-name>/`.

### custom domain (optional)

if you buy a domain for it, add a file named `CNAME` to the repo containing the domain (e.g. `book.example.com`), point a `CNAME` record at `<your-username>.github.io` from your dns provider, then set it under repo → settings → pages → custom domain and tick "enforce https".

## controls

click or tap a page to turn it, swipe on a phone, or use the arrow keys (home and end jump to the covers). photos open larger when clicked. the book remembers the last page she was on and offers to pick up there next time.
