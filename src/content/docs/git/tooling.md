---
title: Git-Tools und der Blick unter die Haube
description: Lazygit und GitHub Desktop praktisch einsetzen, ohne Staging, Historie und Remote zu verwechseln.
sidebar:
  order: 5
---

Lazygit ist mein Favorit, wenn ich im Terminal bleibe. GitHub Desktop ist für manche der schnellere Einstieg. Für beide gilt: Das Tool spart Klicks oder Tipparbeit. **Das Git-Modell bleibt gleich.**

| Was du herausfinden willst | Passender CLI-Blick |
| --- | --- |
| Welche Dateien sind geändert, welche sind schon für den Commit vorgemerkt? | `git status --short` |
| Was ist am Arbeitsstand geändert und noch nicht vorgemerkt? | `git diff` |
| Was landet beim nächsten Commit tatsächlich im Commit? | `git diff --staged` |
| Wo zeigen lokale Branches und Remote-Tracking-Branches hin? | `git log --oneline --graph --decorate --all` |
| Was ist beim lokalen Branch-Wechsel oder Commit passiert? | `git reflog` |

## Mini-Lab: Nur eine von zwei Dateien committen

Fang in einem leeren Übungsordner an. Die Beispiele benutzen eine POSIX-Shell, etwa Bash oder Git Bash.

```bash
git init
printf 'Aufgabe: README prüfen\n' > README.md
printf 'Notiz für später\n' > notizen.txt
git add README.md
git status --short
git diff --staged
```

In `git status --short` steht `A  README.md` für die vorgemerkte neue Datei und `?? notizen.txt` für die noch nicht erfasste Datei. In `git diff --staged` steht nur die Änderung an `README.md`. Öffne danach das Repo in deiner GUI oder TUI: Finde genau dieselben beiden Zustände, bevor du commitest. So erkennst du später auch in einem größeren Diff, wenn etwas versehentlich mit in den Commit gerutscht ist.

:::note[Commit und Push sind zwei verschiedene Schritte]
Der Commit entsteht lokal. Erst ein Push überträgt ihn ans Remote. Schau beim Push auf Ziel und Branch, besonders wenn du mit einem Fork arbeitest.
:::

[Lazygit](https://github.com/jesseduffield/lazygit) · [GitHub Desktop](https://desktop.github.com/) · [Offizielle Git-Dokumentation: git status](https://git-scm.com/docs/git-status)
