---
title: "Dateien und Ordner mit PowerShell"
description: "Im eigenen Übungsordner nach Dateien suchen, sie lesen, kopieren, verschieben und den Unterschied zwischen LiteralPath und Path kennenlernen."
sidebar:
  order: 7
---

Du hast einen Ordner mit Logdateien und sollst nur die aktuellen Textdateien einsammeln. Bevor du irgendwas verschiebst, lass dir anzeigen, **welche Dateien** dein Befehl überhaupt trifft. Mit PowerShell kannst du dabei bis zum letzten Schritt mit Dateiobjekten arbeiten.

## Einen neutralen Übungsordner anlegen

Läuft mit PowerShell 7 auf Windows, Linux und macOS. Kopiere die Blöcke in dieselbe Session.

```powershell
$lab = (New-Item -ItemType Directory -Path (
    Join-Path ([IO.Path]::GetTempPath()) "ps-files-$([guid]::NewGuid())"
)).FullName

$archive = (New-Item -ItemType Directory -Path (Join-Path $lab 'Archiv')).FullName
$firstLog = Join-Path $lab 'labor[1].log'
'Verbindung hergestellt' | Set-Content -LiteralPath $firstLog
'Port nicht erreichbar' | Set-Content -LiteralPath (Join-Path $lab 'labor[2].log')
'Vorbereitung für den Unterricht' | Set-Content -LiteralPath (Join-Path $lab 'notiz.txt')
```

Der Zusatz `[1]` ist Absicht: Eckige Klammern können in PowerShells Suchmustern eine besondere Bedeutung haben.

## Ein Muster auswählen, einen konkreten Pfad anfassen

```powershell
Get-ChildItem -LiteralPath $lab -File -Filter '*.log' |
    Sort-Object Name |
    Select-Object Name, Length

Get-Content -LiteralPath $firstLog
```

Die Tabelle enthält `labor[1].log` und `labor[2].log`, nicht `notiz.txt` und nicht den Ordner `Archiv`. `Length` ist **Bytes**. `-Filter` wählt hier nach Dateimuster; `-LiteralPath` behandelt dagegen den konkreten Eingabepfad als Zeichenfolge, auch wenn er eckige Klammern enthält. Für komplexere Muster in **Dateiinhalten** gibt es [Pattern-Matching](../pattern-matching/).

## Kopieren, anfügen, umbenennen

```powershell
$copy = Join-Path $archive 'labor-kopie.log'

Copy-Item -LiteralPath $firstLog -Destination $copy
Add-Content -LiteralPath $copy -Value 'Notiz zu diesem Test'
Rename-Item -LiteralPath $copy -NewName 'labor-archiv.log'

$renamed = Join-Path $archive 'labor-archiv.log'
(Get-Content -LiteralPath $renamed).Count
(Get-Content -LiteralPath $firstLog).Count
```

Erwartet: **2** Zeilen im Archiv und **1** im Original. `Add-Content` ergänzt eine Datei; `Set-Content` ersetzt ihren gesamten Inhalt. `Rename-Item -NewName` erwartet einen **Namen**. Wenn du gleichzeitig das Verzeichnis wechseln willst, nimm `Move-Item -Destination`.

## Dein Auftrag

Erzeuge mit der zweiten Logdatei ein eigenes Beispiel für `Move-Item`. Sag vor dem Aufruf voraus, wo die Datei anschließend liegt. Prüfe mit zweimal `Test-Path -LiteralPath`, dass nur der Zielpfad übrig ist. Du kannst im [WhatIf-Labor](../whatif/) zuerst den Vorschau-Modus ausprobieren.

## Windows: Dateien sind nicht der einzige Provider

Unter Windows kannst du mit `Get-Acl -LiteralPath $firstLog` den Eigentümer und die Zugriffsliste deiner Beispieldatei lesen. Ein Netzwerkpfad fängt mit zwei Backslashes an, z. B. `\\\\Server\\Share`. Die Präfixe `HKCU:` (Registry) und `Cert:` (Zertifikatsspeicher) sehen ähnlich wie Laufwerke aus, sind aber **andere Datenquellen**. Mit `Get-PSProvider` siehst du die Provider deiner aktuellen Umgebung.
