"""Local server of the game and its editors.

Serves the repository root like `python -m http.server` and writes the data files
that editor.html saves. The browser does not cache a response, so the game reads
the saved files on each load.

Run in the repository root:  python tools/editor_server.py [--port 8000]
"""

import argparse
import hashlib
import http.server
import json
import os
import re
import socket
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "data")
SOURCE_DIR = os.path.join(ROOT, "src")

# The data files that the editors may write.
WRITABLE = ("strings.json", "rules.json", "players.json", "challenger.json")

DATA_PATH = re.compile(r"^/api/data/([A-Za-z0-9_-]+\.json)$")
# A string key in a call of t() or lookup(). A key that ends with "+" is built at run time.
KEY_CALL = re.compile(r"\b(?:t|lookup)\(\s*\"([^\"]+)\"\s*([,)+])")


def sha1(data):
    return hashlib.sha1(data).hexdigest()


def code_keys():
    """Returns the literal string keys and the prefixes of the built keys in src/**/*.js."""
    keys = set()
    prefixes = set()
    for folder, _dirs, files in os.walk(SOURCE_DIR):
        for name in files:
            if not name.endswith(".js"):
                continue
            path = os.path.join(folder, name)
            with open(path, encoding="utf-8") as handle:
                text = handle.read()
            for match in KEY_CALL.finditer(text):
                if match.group(2) == "+":
                    prefixes.add(match.group(1))
                else:
                    keys.add(match.group(1))
    return {"keys": sorted(keys), "prefixes": sorted(prefixes)}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, status, value):
        body = json.dumps(value).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/code-keys":
            self.send_json(200, code_keys())
            return
        super().do_GET()

    def do_PUT(self):
        match = DATA_PATH.match(self.path)
        if not match or match.group(1) not in WRITABLE:
            self.send_json(403, {"error": "not a writable data file"})
            return
        path = os.path.join(DATA_DIR, match.group(1))
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length)

        try:
            json.loads(body.decode("utf-8"))
        except (UnicodeDecodeError, ValueError) as error:
            self.send_json(400, {"error": "invalid JSON: " + str(error)})
            return

        # The editor sends the hash of the file that it loaded. A different hash on disk
        # means that another program changed the file after the load.
        with open(path, "rb") as handle:
            current = sha1(handle.read())
        base = self.headers.get("X-Base-SHA1", "")
        if base != current:
            self.send_json(409, {"error": "the file changed on disk", "hash": current})
            return

        handle, temp = tempfile.mkstemp(dir=DATA_DIR, prefix=".editor-", suffix=".tmp")
        try:
            with os.fdopen(handle, "wb") as out:
                out.write(body)
            os.replace(temp, path)
        except OSError as error:
            if os.path.exists(temp):
                os.remove(temp)
            self.send_json(500, {"error": str(error)})
            return
        self.send_json(200, {"hash": sha1(body)})


class Server(http.server.ThreadingHTTPServer):
    # A second server on the same port is an error, not a shared port.
    allow_reuse_address = False

    def server_bind(self):
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def main():
    parser = argparse.ArgumentParser(description="Serves the game and saves the data files of the editors.")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    try:
        server = Server(("127.0.0.1", args.port), Handler)
    except OSError as error:
        print("Cannot use port %d: %s" % (args.port, error))
        return 1
    print("Game:    http://127.0.0.1:%d/" % args.port)
    print("Editors: http://127.0.0.1:%d/editor.html" % args.port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
