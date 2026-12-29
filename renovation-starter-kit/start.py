#!/usr/bin/env python3
"""Runs the planner on http://localhost:8777 and saves your picks to data/selections.json.
Started by "Start (Mac).command" or "Start (Windows).bat". Only this computer can see it."""
import http.server, socketserver, json, os, datetime, webbrowser, threading
PORT = int(os.environ.get("PORT", "8777"))
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        if self.path != "/save":
            self.send_error(404); return
        n = int(self.headers.get("Content-Length", 0))
        try:
            data = json.loads(self.rfile.read(n) or b"{}")
        except Exception as e:
            self.send_error(400, str(e)); return
        data["_saved"] = datetime.datetime.now().isoformat(timespec="seconds")
        with open("data/selections.json", "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        with open("data/selections.js", "w", encoding="utf-8") as f:
            f.write("// Mirror of selections.json for file:// loading. Regenerated on save.\n"
                    "window.SAVED_PICKS = " + json.dumps(data.get("picks", {}), indent=2, ensure_ascii=False) + ";\n")
        body = json.dumps({"ok": True, "saved": data["_saved"]}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers(); self.wfile.write(body)
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

class S(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True

url = f"http://localhost:{PORT}/index.html"
with S(("127.0.0.1", PORT), H) as httpd:
    print(f"\n  Planner running at {url}\n  Picks save to data/selections.json\n"
          "  Leave this window open while you work; close it when you're done.\n", flush=True)
    threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try: httpd.serve_forever()
    except KeyboardInterrupt: pass
