#!/usr/bin/env bash
# Read-only check for the Nordstern training VM. Run without sudo.
set -u

usage() {
  printf '%s\n' \
    'Auf srv1: bash check-nordstern.sh' \
    'Vom eigenen Lab-Client: bash check-nordstern.sh http://DEINE-LAB-ADRESSE/' \
    'Ohne URL werden HTTP und der lokale Host geprüft; mit URL nur HTTP.' \
    'Exit: 0 = ausgeführte Pflichtchecks bestanden, 1 = fehlgeschlagen, 2 = Aufruffehler.'
}

if [[ ${1-} == --help || ${1-} == -h ]]; then
  usage
  exit 0
fi
if (( $# > 1 )); then
  usage >&2
  exit 2
fi

url=${1-http://127.0.0.1/}
if [[ ! $url =~ ^https?://[^/@?#[:space:]]+([/?#][^[:space:]]*)?$ ]]; then
  printf '%s\n' 'Bitte eine HTTP(S)-URL ohne Zugangsdaten angeben.' >&2
  exit 2
fi

failed=0
skipped=0
ok()   { printf '[OK]      %s\n' "$*"; }
fail() { printf '[FEHLT]   %s\n' "$*"; failed=$((failed + 1)); }
skip() { printf '[OFFEN]   %s\n' "$*"; skipped=$((skipped + 1)); }

printf 'Nordstern-Abnahme | %s\n' "$url"

if ! command -v curl >/dev/null 2>&1; then
  fail 'curl fehlt. Nutze das Werkzeug aus deinem Rocky-Lab.'
else
  tmp=$(mktemp -d) || exit 2
  trap 'rm -f -- "$tmp/body"; rmdir -- "$tmp"' EXIT

  if code=$(curl -q --noproxy '*' --proto '=http,https' --connect-timeout 3 \
      --max-time 8 --max-filesize 1048576 --silent --show-error \
      --output "$tmp/body" --write-out '%{http_code}' -- "$url"); then
    if [[ $code =~ ^2[0-9][0-9]$ ]]; then
      ok "HTTP $code"
      if grep -Fqi -- 'Nordstern' "$tmp/body"; then
        ok 'Antwort enthält die Kennung Nordstern.'
      else
        fail 'Nordstern fehlt in der Antwort. Ist das die Standardseite oder der falsche Virtual Host?'
      fi
    else
      fail "HTTP $code; erwartet wird 2xx. Weiterleitungen werden bewusst nicht verfolgt."
    fi
  else
    fail 'HTTP-Abruf fehlgeschlagen. Prüfe Adresse, Listener und bei HTTPS die Zertifikatskette.'
  fi
fi

if (( $# == 0 )); then
  if ! command -v systemctl >/dev/null 2>&1; then
    skip 'systemctl fehlt; Startzustand bitte auf srv1 prüfen.'
  elif ! systemctl show -p LoadState nginx.service >/dev/null 2>&1; then
    skip 'systemd ist nicht erreichbar; Dienst und Boot-Status sind ungeprüft.'
  else
    if systemctl is-active --quiet nginx.service; then
      ok 'nginx läuft.'
    else
      fail 'nginx läuft nicht. Journal der Unit ansehen.'
    fi
    if systemctl is-enabled --quiet nginx.service; then
      ok 'nginx startet beim Boot.'
    else
      fail 'nginx ist nicht für den Boot aktiviert.'
    fi
  fi

  if command -v getenforce >/dev/null 2>&1; then
    if selinux=$(getenforce 2>/dev/null); then
      if [[ $selinux == Enforcing ]]; then
        ok 'SELinux ist Enforcing.'
      else
        fail "SELinux meldet $selinux; für das Lab wird Enforcing erwartet."
      fi
    else
      skip 'SELinux-Status nicht lesbar.'
    fi
  else
    skip 'getenforce fehlt; SELinux ist ungeprüft.'
  fi

  if [[ -r /var/www/nordstern/index.html ]]; then
    ok 'Webroot-Startdatei ist aus deinem Account lesbar.'
  else
    skip 'Webroot-Startdatei nicht lesbar oder nicht vorhanden; manuell prüfen.'
  fi

  printf '%s\n' 'Separat belegen: Clientpfad, Firewalld-Zone, Rechte/Labels und Restore (siehe Übergabe).'
else
  printf '%s\n' 'Nur der Clientpfad wurde geprüft; Serverzustand separat auf srv1 erheben.'
fi

printf '\n%s Pflichtfehler, %s ungeprüft. Ergebnis gilt nur für die ausgeführten Checks.\n' "$failed" "$skipped"
(( failed == 0 ))
