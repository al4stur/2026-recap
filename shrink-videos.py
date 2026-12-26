#!/usr/bin/env python3
"""
shrink-videos.py — turns big phone videos (4k, hdr, .mov) into small mp4s for the book.

needs ffmpeg installed (mac: `brew install ffmpeg`, windows: `winget install ffmpeg`).

usage
  python3 shrink-videos.py                         # every video in raw-videos/ -> photos/
  python3 shrink-videos.py my-clips/               # a different folder
  python3 shrink-videos.py IMG_4821.MOV --start 3 --length 8   # one clip, trimmed to 8s from 0:03
  python3 shrink-videos.py --size 720              # smaller files (default 1080)
  python3 shrink-videos.py --mute                  # drop the audio

what it does to each clip
  - scales it so the short side is 1080px (a 4k clip ends up ~10x smaller)
  - caps it at 30 fps
  - converts iphone hdr footage to normal colors so it doesn't look washed out
  - saves an .mp4 that plays in every browser, ready to stream
  - removes metadata like the gps location the phone recorded
  - saves a still frame next to it (name-poster.jpg) to show while the video loads
  - prints the line to paste into content.js
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

VIDEO_EXT = {".mov", ".mp4", ".m4v", ".avi", ".mkv", ".webm", ".3gp"}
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


def main():
    ap = argparse.ArgumentParser(description="shrink videos for the book")
    ap.add_argument("inputs", nargs="*", default=["raw-videos"], help="video files or folders (default: raw-videos/)")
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
            files += sorted(f for f in p.iterdir() if f.suffix.lower() in VIDEO_EXT)
        elif p.is_file():
            files.append(p)
        else:
            print(f"skipping {item}: not found")
    if not files:
        sys.exit("no videos found. put them in a raw-videos/ folder next to this script, or pass a path.")

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    can_tonemap = has_filter("zscale") and has_filter("tonemap")
    snippets = []

    for src in files:
        info = probe(src)
        if info is None:
            print(f"skipping {src.name}: ffmpeg can't read it")
            continue

        name = slug(src.stem)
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
        snippets.append(f'{{ src: "{dest.as_posix()}"{poster_part}, caption: "" }},')

    if snippets:
        print("\npaste into content.js (inside an entry's photos list):\n")
        print("\n".join(snippets))


if __name__ == "__main__":
    main()
