# Tiny export server: GET serves the workspace, PUT /save/<name> writes into I-Spy/reference/
import http.server, os, sys, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'I-Spy', 'reference')
os.makedirs(OUT, exist_ok=True)

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)
    def do_PUT(self):
        if not self.path.startswith('/save/'):
            self.send_error(403); return
        name = os.path.basename(urllib.parse.unquote(self.path[6:]))
        n = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(n)
        with open(os.path.join(OUT, name), 'wb') as f:
            f.write(data)
        sys.stderr.write('saved %s (%d bytes)\n' % (name, len(data)))
        self.send_response(200)
        self.send_header('Content-Length', '0')
        self.end_headers()
    def log_message(self, *a):
        pass

http.server.ThreadingHTTPServer(('127.0.0.1', 8131), H).serve_forever()
