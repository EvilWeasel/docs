#!/usr/bin/env python3
"""Read-only maintenance notice for the private Nordstern course VM."""
import argparse
from datetime import datetime
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
from pathlib import Path
import re
import sys

MAX_BYTES = 16_384
FIELDS = {"ticket", "state", "summary", "starts_at", "ends_at"}
STATES = {"planned", "in_progress", "completed"}
STATE_PATH = "/var/lib/nordstern-status/notice.json"
TIME_FORMAT = "%Y-%m-%dT%H:%M:%SZ"


def read_notice(path):
    with path.open("rb") as source:
        raw = source.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError(f"Datei größer als {MAX_BYTES} Bytes.")
    notice = json.loads(raw.decode("utf-8"))
    if not isinstance(notice, dict) or set(notice) != FIELDS:
        raise ValueError("Erwartet: ticket, state, summary, starts_at, ends_at.")
    if any(not isinstance(value, str) for value in notice.values()):
        raise ValueError("Alle Felder müssen Text sein.")
    if not re.fullmatch(r"NS-[0-9]{3,8}", notice["ticket"]):
        raise ValueError("ticket muss die Form NS-014 haben.")
    if notice["state"] not in STATES:
        raise ValueError("state muss planned, in_progress oder completed sein.")
    summary = notice["summary"]
    if not summary.strip() or len(summary) > 200 or not summary.isprintable():
        raise ValueError("summary: 1–200 sichtbare Zeichen in einer Zeile.")
    times = []
    for field in ("starts_at", "ends_at"):
        try:
            value = datetime.strptime(notice[field], TIME_FORMAT)
            if value.strftime(TIME_FORMAT) != notice[field]:
                raise ValueError
        except ValueError as exc:
            raise ValueError(f"{field} erwartet UTC: YYYY-MM-DDTHH:MM:SSZ.") from exc
        times.append(value)
    if times[1] <= times[0]:
        raise ValueError("ends_at muss nach starts_at liegen.")
    return notice


class StatusHandler(BaseHTTPRequestHandler):
    def _respond(self, code, payload):
        encoded = (json.dumps(payload, ensure_ascii=False) + "\n").encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.send_header("Cache-Control", "no-store")
        if code == HTTPStatus.METHOD_NOT_ALLOWED:
            self.send_header("Allow", "GET, HEAD")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(encoded)

    def do_GET(self):
        if self.path != "/api/status":
            self._respond(HTTPStatus.NOT_FOUND, {"error": "Pfad nicht gefunden"})
            return
        try:
            notice = read_notice(self.server.notice)
        except (ValueError, OSError) as exc:
            self.log_error("Wartungsmeldung nicht lesbar oder ungültig: %s", exc)
            self._respond(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Wartungsmeldung nicht verfügbar"})
            return
        self._respond(HTTPStatus.OK, notice)

    do_HEAD = do_GET

    def do_POST(self):
        self._respond(HTTPStatus.METHOD_NOT_ALLOWED, {"error": "Nur Lesezugriff"})


class LocalStatusServer(HTTPServer):
    def get_request(self):
        conn, peer = super().get_request()
        conn.settimeout(3)
        return conn, peer


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", type=Path, help="Validate a candidate without running the service")
    parser.add_argument("--notice", default=Path(STATE_PATH), type=Path)
    parser.add_argument("--port", default=8081, type=int)
    args = parser.parse_args()
    if args.check is not None:
        try:
            valid = read_notice(args.check)
        except (ValueError, OSError) as exc:
            print(f"Kandidat abgelehnt: {exc}", file=sys.stderr)
            return 1
        print(f"Kandidat gültig: {valid['ticket']} / {valid['state']}")
        return 0
    with LocalStatusServer(("127.0.0.1", args.port), StatusHandler) as server:
        server.notice = args.notice
        print(f"Statusdienst lauscht auf 127.0.0.1:{server.server_port}", flush=True)
        server.serve_forever()
    return 0


if __name__ == "__main__":
    sys.exit(main())
