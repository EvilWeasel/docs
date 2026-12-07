# Unterrichtsmaterial

[Live auf GitHub Pages](https://evilweasel.github.io/docs/) · [Deployments](https://github.com/EvilWeasel/docs/actions/workflows/deploy.yml)

Sammlung von Guides, Übungen und Referenzen für Anwendungsentwicklung und Systemintegration.

## Lokal entwickeln

Voraussetzungen: Node.js 24 und pnpm in der in `package.json` angegebenen Version.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Die lokale Seite öffnet sich unter <http://localhost:4321/docs/>. `pnpm check` prüft die Astro- und TypeScript-Dateien. `pnpm build` prüft und erzeugt die statische Website in `dist/`. `pnpm preview` zeigt den fertigen Build.

- `src/content/docs/`: Unterrichtsmaterial als Markdown oder MDX.
- `src/assets/`: Bilder und andere Ressourcen, die Astro beim Build verarbeitet.
- `public/`: unverändert ausgelieferte Dateien.
- `astro.config.mjs`: Starlight-Konfiguration und GitHub-Pages-Pfad `/docs`.

GitHub Actions baut und veröffentlicht Änderungen an `main`.

## Optional: statisch mit Docker hosten

```sh
docker compose up -d --build
```

Der Container baut die eingecheckte Version und serviert sie unter <http://localhost:8080/docs/>. Für Updates das Repository aktualisieren und das Image erneut bauen. Für öffentliche HTTPS-Bereitstellung einen Reverse Proxy mit eigenen Zertifikaten vor den Container setzen.

## Interaktive Lerndiagramme

Die Layouts in `scripts/diagrams.mjs` sind die gemeinsame Quelle für SVG-Vorschau
und bearbeitbare Excalidraw-Datei. Bei Änderungen `pnpm diagrams:generate`
ausführen und beide erzeugten Dateien mit einchecken. In MDX lädt
`src/components/Diagram.astro` erst eine statische Vorschau; der vollständige
Excalidraw-Viewer startet nur auf Klick.
