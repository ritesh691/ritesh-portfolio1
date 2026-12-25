"""Local portfolio preview. Start with Python 3.10+ and stop with Ctrl+C."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import mimetypes
import re
from urllib.parse import urlsplit

SITE = Path(__file__).resolve().parent


class PreviewServer(ThreadingHTTPServer):
    # A reload can open simultaneous connections for photos, fonts and scripts.
    # Leave room for this burst while the handler threads start on Windows.
    request_queue_size = 128


class Preview(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 20

    def log_message(self, *args):
        pass

    def respond(self, code, data=b"", mime="text/plain; charset=utf-8"):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        if code != 200:
            self.send_header("Connection", "close")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.headers.get("Host") != self.server.authority:
            return self.respond(403)
        name = urlsplit(self.path).path.removeprefix("/") or "index.html"
        if name not in ("index.html", "script.js", "style.css") and not re.fullmatch(
            r"assets/[\w-]+\.(?:css|js|svg|png|jpe?g|ttf|pdf|txt)", name
        ):
            return self.respond(404)
        target = (SITE / name).resolve()
        if not target.is_relative_to(SITE) or not target.is_file():
            return self.respond(404)
        data = target.read_bytes()
        mime = {".js": "text/javascript; charset=utf-8", ".html": "text/html; charset=utf-8",
                ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml"}.get(target.suffix)
        self.respond(200, data, mime or mimetypes.guess_type(name)[0] or "application/octet-stream")


def start(port=8765):
    server = PreviewServer(("127.0.0.1", port), Preview)
    server.authority = "127.0.0.1:" + str(server.server_port)
    return server


if __name__ == "__main__":
    with start() as server:
        print("Open http://" + server.authority + "/#contact", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
