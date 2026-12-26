#!/usr/bin/env python3
"""
shrink-media.py — gets your phone photos and videos ready for the book.

needs ffmpeg installed (mac: `brew install ffmpeg`, windows: `winget install ffmpeg`).
for photos it also uses pillow if you have it (`pip3 install pillow pillow-heif`), which handles
iphone .heic photos and sideways photos best.

usage
  python3 shrink-media.py                          # everything in raw/ -> photos/
  python3 shrink-media.py my-folder/               # a different folder
  python3 shrink-media.py IMG_4821.MOV --start 3 --length 8   # one clip, trimmed to 8s from 0:03
  python3 shrink-media.py --size 720               # smaller videos (default 1080)
  python3 shrink-media.py --mute                   # drop the audio from videos

transparent images (stickers) are kept see-through, trimmed, and saved to a stickers/ folder.

what it does to each photo
  - shrinks it to 1600px on the long side (plenty for any screen, a fraction of the size)
  - turns it the right way up and saves it as .jpg (.heic too, with pillow-heif)
  - removes metadata like the gps location the phone recorded
  - puts the day it was taken at the front of the name (2026-07-04_img-1234.jpg),
    so the files sort by date even with the metadata gone

what it does to each clip
  - scales it so the short side is 1080px (a 4k clip ends up ~10x smaller)
  - caps it at 30 fps
  - converts iphone hdr footage to normal colors so it doesn't look washed out
  - saves an .mp4 that plays in every browser, ready to stream
  - removes metadata like the gps location the phone recorded
  - saves a still frame next to it (name-poster.jpg) to show while the video loads
  - prints the line to paste into content.js for everything, including each one's shape
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

VIDEO_EXT = {".mov", ".mp4", ".m4v", ".avi", ".mkv", ".webm", ".3gp"}
PHOTO_EXT = {".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp"}
HDR_TRANSFERS = {"arib-std-b67", "smpte2084"}


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    r = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
             "stream=width,height,r_frame_rate,color_transfer", "-show_entries", "format=duration",
             "-of", "json", str(path)])
    if r.returncode != 0:
        return None
    data = json.loads(r.stdout or "{}")
    stream = (data.get("streams") or [{}])[0]
    num, _, den = (stream.get("r_frame_rate") or "30/1").partition("/")
    try:
        fps = float(num) / float(den or 1)
    except (ValueError, ZeroDivisionError):
        fps = 30.0
    return {
        "fps": fps,
        "hdr": stream.get("color_transfer") in HDR_TRANSFERS,
        "duration": float((data.get("format") or {}).get("duration") or 0),
    }


def has_filter(name):
    r = run(["ffmpeg", "-hide_banner", "-filters"])
    return re.search(rf"\s{re.escape(name)}\s", r.stdout) is not None


def slug(name):
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s or "clip"


def mb(path):
    return path.stat().st_size / 1_000_000


def dims(path):
    r = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(path)])
    try:
        w, h = (int(x) for x in r.stdout.strip().split(",")[:2])
        return w, h
    except ValueError:
        return None


def ratio_part(size):
    if not size:
        return ""
    w, h = size
    from math import gcd
    g = gcd(w, h)
    rw, rh = w // g, h // g
    if rw > 50 or rh > 50:  # not a neat ratio, round it
        return f', ratio: {w / h:.3f}'
    return f', ratio: "{rw}/{rh}"'


def taken_date(src):
    """the day a photo or video was taken, as 2026-07-04, read before the metadata is removed"""
    if src.suffix.lower() in PHOTO_EXT:
        try:
            from PIL import Image
            try:
                import pillow_heif
                pillow_heif.register_heif_opener()
            except ImportError:
                pass
            ex = Image.open(src).getexif()
            raw = ex.get_ifd(0x8769).get(36867) or ex.get(306)  # date taken, else date modified
            if raw:
                return str(raw)[:10].replace(":", "-")
        except Exception:
            pass
        r = run(["ffprobe", "-v", "error", "-show_entries", "format_tags:stream_tags", "-of", "json", str(src)])
    else:
        r = run(["ffprobe", "-v", "error", "-show_entries", "format_tags", "-of", "json", str(src)])
    try:
        tags = {}
        data = json.loads(r.stdout or "{}")
        for block in [data.get("format", {})] + data.get("streams", []):
            tags.update({k.lower(): v for k, v in (block.get("tags") or {}).items()})
        for key in ("com.apple.quicktime.creationdate", "datetimeoriginal", "creation_time", "date"):
            v = tags.get(key)
            if v and re.match(r"\d{4}[-:]\d{2}[-:]\d{2}", v):
                return v[:10].replace(":", "-")
    except ValueError:
        pass
    return ""


def out_name(src):
    d = taken_date(src)
    return f"{d}_{slug(src.stem)}" if d else slug(src.stem)


def sticker_image(src):
    """if this is a transparent image (a sticker), return it trimmed and resized, else None"""
    try:
        from PIL import Image
        im = Image.open(src)
        if not (im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)):
            return None
        im = im.convert("RGBA")
        alpha = im.getchannel("A")
        if alpha.getextrema()[0] == 255:
            return None  # has an alpha channel but nothing is see-through
        box = alpha.getbbox()
        if box:
            im = im.crop(box)
        im.thumbnail((700, 700))
        return im
    except Exception:
        return None


def shrink_photo(src, dest):
    try:
        from PIL import Image, ImageOps
        try:
            import pillow_heif
            pillow_heif.register_heif_opener()
        except ImportError:
            pass
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        im.thumbnail((1600, 1600))
        im.save(dest, quality=82, optimize=True, progressive=True)
        return im.size
    except ImportError:
        pass
    except Exception as e:  # pillow can't read it (e.g. heic without pillow-heif)
        print(f"  pillow couldn't open it ({e.__class__.__name__}), trying ffmpeg")
    r = run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src),
             "-vf", "scale=w='if(gt(iw,ih),min(1600,iw),-2)':h='if(gt(iw,ih),-2,min(1600,ih))'",
             "-frames:v", "1", "-q:v", "3", "-map_metadata", "-1", str(dest)])
    if r.returncode != 0:
        return None
    return dims(dest)


def main():
    ap = argparse.ArgumentParser(description="shrink photos and videos for the book")
    ap.add_argument("inputs", nargs="*", default=["raw"], help="photos, videos or folders (default: raw/)")
    ap.add_argument("--out", default="photos", help="where the small versions go (default: photos/)")
    ap.add_argument("--size", type=int, default=1080, help="short side in pixels (default 1080; 720 for smaller files)")
    ap.add_argument("--crf", type=int, default=27, help="quality, lower = better and bigger (default 27)")
    ap.add_argument("--start", type=float, help="trim: start at this many seconds")
    ap.add_argument("--length", type=float, help="trim: keep this many seconds")
    ap.add_argument("--mute", action="store_true", help="remove the audio")
    args = ap.parse_args()

    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        sys.exit("ffmpeg isn't installed. mac: brew install ffmpeg   windows: winget install ffmpeg")

    files = []
    for item in args.inputs:
        p = Path(item)
        if p.is_dir():
            files += sorted(f for f in p.iterdir() if f.suffix.lower() in VIDEO_EXT | PHOTO_EXT)
        elif p.is_file():
            files.append(p)
        else:
            print(f"skipping {item}: not found")
    if not files:
        sys.exit("nothing found. put your photos and videos in a raw/ folder next to this script, or pass a path.")

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    can_tonemap = has_filter("zscale") and has_filter("tonemap")
    snippets = []

    for src in files:
        if src.suffix.lower() in PHOTO_EXT:
            sticker = sticker_image(src)
            if sticker is not None:
                st_dir = out_dir.parent / "stickers"
                st_dir.mkdir(parents=True, exist_ok=True)
                dest = st_dir / f"{slug(src.stem)}.png"
                sticker.save(dest, optimize=True)
                print(f"sticker {src.name} -> {dest.as_posix()} (kept transparent)")
                snippets.append(f'sticker: "{dest.as_posix()}"')
                continue
            dest = out_dir / f"{out_name(src)}.jpg"
            print(f"shrinking {src.name} ...", flush=True)
            size = shrink_photo(src, dest)
            if not size:
                print("  failed: couldn't read it. for .heic, run `pip3 install pillow pillow-heif`, or export it from photos as a jpeg.")
                continue
            print(f"  {mb(src):.1f} MB -> {mb(dest):.1f} MB  {dest.as_posix()}")
            snippets.append(f'{{ src: "{dest.as_posix()}"{ratio_part(size)}, caption: "" }},')
            continue

        info = probe(src)
        if info is None:
            print(f"skipping {src.name}: ffmpeg can't read it")
            continue

        name = out_name(src)
        dest = out_dir / f"{name}.mp4"
        poster = out_dir / f"{name}-poster.jpg"
        s = args.size
        filters = [f"scale=w='if(gt(iw,ih),-2,min({s},iw))':h='if(gt(iw,ih),min({s},ih),-2)'"]
        if info["fps"] > 31:
            filters.append("fps=30")
        if info["hdr"]:
            if can_tonemap:
                filters.append("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,"
                               "tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv")
            else:
                print(f"  note: {src.name} is hdr but this ffmpeg can't convert hdr colors; it may look washed out.")
        filters.append("format=yuv420p")

        cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"]
        if args.start:
            cmd += ["-ss", str(args.start)]
        cmd += ["-i", str(src)]
        if args.length:
            cmd += ["-t", str(args.length)]
        cmd += ["-map", "0:v:0", "-vf", ",".join(filters),
                "-c:v", "libx264", "-preset", "slow", "-crf", str(args.crf), "-profile:v", "high",
                "-map_metadata", "-1", "-movflags", "+faststart"]
        cmd += ["-an"] if args.mute else ["-map", "0:a:0?", "-c:a", "aac", "-b:a", "128k", "-ac", "2"]
        cmd.append(str(dest))

        print(f"shrinking {src.name} ...", flush=True)
        r = run(cmd)
        if r.returncode != 0:
            print(f"  failed: {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else 'unknown error'}")
            continue

        length = args.length or max(0.0, info["duration"] - (args.start or 0))
        at = "0.5" if length > 1 else "0"
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", at, "-i", str(dest),
             "-frames:v", "1", "-q:v", "3", str(poster)])

        warn = "  <- still big, try --size 720 or trim it" if mb(dest) > 25 else ""
        print(f"  {mb(src):.1f} MB -> {mb(dest):.1f} MB  {dest.as_posix()}{warn}")
        poster_part = f', poster: "{poster.as_posix()}"' if poster.exists() else ""
        snippets.append(f'{{ src: "{dest.as_posix()}"{poster_part}{ratio_part(dims(dest))}, caption: "" }},')

    if snippets:
        print("\npaste into content.js (inside an entry's photos list, or use one as a full photo/video page):\n")
        print("\n".join(snippets))


if __name__ == "__main__":
    main()
