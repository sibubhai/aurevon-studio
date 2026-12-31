"""Run the local editor or render a script using AUREVON's illustrated studio."""
import argparse
import json
import math
import shutil
import subprocess
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from ensemble_plan import STORY_STYLES, direct, validate_groups

ROOT = Path(__file__).resolve().parent
ASSETS = ('index.html', 'world.js', 'ensemble.mjs', 'ensemble_sets.mjs', 'editor.mjs')


def plan(script, style="Shorts", seconds=None):
    if not isinstance(script, str) or not script.strip() or len(script) > 20000:
        raise ValueError("Enter 1 to 20,000 characters.")
    if style not in STORY_STYLES:
        raise ValueError("Unknown story style")
    data = direct(dict(genre=STORY_STYLES[style], story_style=style,
                       ensemble_id="studio-" + style, topic=script[:160], script=script))
    validate_groups(data)
    scenes = data["scenes"]
    total = sum(row["seconds"] for row in scenes)
    length = float(seconds or total)
    if not math.isfinite(length) or length < len(scenes) * .6 or length > 3600:
        raise ValueError("Allow at least 0.6 seconds per scene and at most one hour.")
    for i, row in enumerate(scenes):
        row.update(storyShot=i+1, storyStyle=style,
                   seconds=.6 + (length-.6*len(scenes))*(row["seconds"]-.6)/(total-.6*len(scenes)))
    return scenes


class Editor(BaseHTTPRequestHandler):
    def reply(self, status, mime, data):
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        name = urlsplit(self.path).path[1:] or "index.html"
        if name not in ASSETS:
            return self.send_error(404)
        mime = "text/html" if name == "index.html" else "text/javascript"
        self.reply(200, mime, (ROOT / name).read_bytes())

    def do_POST(self):
        if self.path != "/plan" or self.headers.get_content_type() != "application/json":
            return self.send_error(400)
        try:
            n = int(self.headers.get("Content-Length", 0))
            if not 0 < n <= 100000:
                return self.send_error(413)
            data = json.loads(self.rfile.read(n))
            if not isinstance(data, dict):
                raise ValueError("Expected a story")
            rows = plan(**data)
            self.reply(200, "application/json", json.dumps(rows).encode())
        except (TypeError, ValueError, KeyError) as exc:
            self.reply(400, "text/plain", str(exc).encode())


def export(args):
    scenes = plan(args.script.read_text(encoding="utf-8-sig"), args.style, args.seconds)
    duration = sum(row["seconds"] for row in scenes)
    if args.preview:
        duration = min(duration, args.preview)
    w, h = args.width, args.width*16//9
    if args.landscape:
        w, h = h, w
    output = args.output.resolve()
    if output.exists() or output.suffix.lower() != ".mp4":
        raise SystemExit("Supply a new .mp4 output path")
    if args.audio and not args.audio.is_file():
        raise SystemExit("Audio file missing")
    with tempfile.TemporaryDirectory() as tmp:
        stage = Path(tmp)
        for file in ASSETS:
            shutil.copyfile(ROOT / file, stage / file)
        (stage / "scenes.json").write_text(json.dumps(scenes), encoding="utf8")
        frames = max(2, round(duration*args.fps))
        subprocess.run(["node", str(ROOT/"capture.mjs"), tmp, tmp, str(frames),
                        str(w), str(h), "0", str(args.fps)], check=True)
        cmd = ["ffmpeg", "-nostdin", "-v", "error", "-n", "-framerate", str(args.fps),
               "-i", str(stage / "f%06d.jpg")]
        if args.audio:
            cmd += ["-i", str(args.audio.resolve()), "-map", "0:v", "-map", "1:a:0",
                    "-c:a", "aac", "-b:a", "192k", "-af", "apad"]
        subprocess.run(cmd + ["-c:v", args.encoder, "-pix_fmt", "yuv420p", "-t", str(duration),
                              "-movflags", "+faststart", str(output)], check=True)
        print(output)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("script", type=Path, nargs="?")
    p.add_argument("--style", choices=STORY_STYLES, default="Shorts")
    p.add_argument("--seconds", type=float)
    p.add_argument("--preview", type=float)
    p.add_argument("--audio", type=Path)
    p.add_argument("--width", type=int, choices=[360, 540, 720, 1080], default=540)
    p.add_argument("--landscape", action="store_true")
    p.add_argument("--fps", type=int, choices=[24, 30, 60], default=30)
    p.add_argument("--encoder", choices=["libx264", "h264_nvenc"], default="libx264")
    p.add_argument("--output", type=Path, default=Path("film.mp4"))
    p.add_argument("--port", type=int, default=18767)
    a = p.parse_args()
    if a.script:
        export(a)
    else:
        with ThreadingHTTPServer(("127.0.0.1", a.port), Editor) as http:
            print(f"Open http://127.0.0.1:{http.server_port}/", flush=True)
            try:
                http.serve_forever()
            except KeyboardInterrupt:
                pass
