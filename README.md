# things we did

a flip-through book for jeniffer. plain html, css and js, no build step.

## files

- `content.js` — every page of the book. this is the only file you need to edit.
- `photos/` — put your pictures here and point to them from `content.js`, e.g. `"photos/beach.jpg"`.
- `index.html`, `styles.css`, `book.js` — the book itself.

## adding pages

open `content.js`. there are four page types (chapter, entry, photo, letter), and the comment at the top shows the fields for each. the book numbers the pages, builds the contents page, and pairs everything into spreads on its own.

long entries and letters flow onto the next page by themselves, and the book tries to turn the page between paragraphs (or between stanzas in a poem). so write as much as you want. adding photos to an entry just means more of its text moves to the next page.

photos: resize to about 1600px on the long side and save as `.jpg` or `.webp` so pages turn smoothly. a missing photo shows its file name on the page so you can see what to add.

## videos

use `.mp4` files anywhere a photo goes. on the page a clip plays silently on a loop, and tapping it opens it full size with sound.

### shrinking photos and clips

phone photos and videos (especially 4k) are far too big to put online as-is. `shrink-media.py` fixes them in one go:

1. install ffmpeg once. mac: `brew install ffmpeg`. windows: `winget install ffmpeg`. for iphone `.heic` photos also run `pip3 install pillow pillow-heif`.
2. make a folder called `raw` next to the script and put your original photos and clips in it.
3. run `python3 shrink-media.py` (on windows: `python shrink-media.py`).

the small versions land in `photos/`, each with a still frame, and the script prints the lines to paste into `content.js`. it scales to 1080p, caps at 30 fps, fixes iphone hdr colors, converts `.mov` to `.mp4`, and strips the gps location the phone saved in the file.

options:
- `--size 720` makes smaller files if something is still over ~25 mb
- `python3 shrink-media.py raw/IMG_4821.MOV --start 3 --length 8` keeps 8 seconds starting at 0:03
- `--mute` drops the audio

`raw/` is in `.gitignore`, so the originals never get uploaded. github rejects any file over 100 mb, so this matters.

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
