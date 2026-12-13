import json
import os
import ssl
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

import truststore

os.chdir(Path(__file__).resolve().parent)

ssl_context = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        parts = urlsplit(self.path)
        prefix = "/api/moex"
        allowed = "/api/moex/iss/engines/stock/markets/shares/boards/TQBR/securities"

        if not parts.path.startswith(allowed):
            super().do_GET()
            return

        url = "https://iss.moex.com" + parts.path[len(prefix):]

        if parts.query:
            url += "?" + parts.query

        try:
            request = Request(
                url,
                headers={"User-Agent": "Mozilla/5.0"}
            )

            with urlopen(request, timeout=60, context=ssl_context) as response:
                body = response.read()

            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        except HTTPError as error:
            self.send_json_error(error.code, f"Мосбиржа вернула HTTP {error.code}")

        except URLError as error:
            self.send_json_error(502, f"Нет соединения с Мосбиржей: {error.reason}")

        except Exception as error:
            self.send_json_error(502, f"Ошибка сервера: {error}")

    def send_json_error(self, status, message):
        body = json.dumps(
            {"error": message},
            ensure_ascii=False
        ).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8000), Handler)
    print("Откройте http://localhost:8000")
    server.serve_forever()
