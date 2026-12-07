---
title: "PowerShell-Skripte schreiben"
description: "Aus einer funktionierenden Pipeline ein Skript mit Parametern, sauberer Ausgabe und nachvollziehbaren Fehlern machen."
sidebar:
  order: 15
---

Wenn du dieselbe Pipeline in zwei Sessions zusammensuchst, ist das ein guter Zeitpunkt für eine `.ps1`-Datei. Ein Skript sollte einen klaren Auftrag haben: **Welche Eingaben brauche ich, was gebe ich aus, und was mache ich mit einem Fehler?**

## Vom Inventar zur wiederverwendbaren Abfrage

Speichere den Block als `Get-LowDiskDevice.ps1`. Als Eingabe dient die Datei `devices.csv` aus dem [Inventar-Labor](../objekt-pipeline/).

```powershell title="Get-LowDiskDevice.ps1"
[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [string]$InventoryPath,

    [ValidateRange(1, 100000)]
    [int]$ThresholdGiB = 15
)

$rows = Import-Csv -LiteralPath $InventoryPath -ErrorAction Stop

foreach ($row in $rows) {
    $free = 0

    if (-not [int]::TryParse($row.FreeGiB, [ref]$free) -or $free -lt 0) {
        Write-Warning "Ungültiger Speicherwert für '$($row.Name)': '$($row.FreeGiB)'"
        continue
    }

    if ($row.OS -eq 'Windows' -and $free -lt $ThresholdGiB) {
        [PSCustomObject]@{
            Name    = $row.Name
            FreeGiB = $free
        }
    }
}
```

- **Parameter** statt fest verdrahtetem Dateinamen oder Grenzwert.
- **Abbruch** bei einer Datei, die gar nicht gelesen werden kann: Ohne Daten wäre der Bericht irreführend.
- **Warnung und weiter** bei einer einzelnen ungültigen Zeile: Der Rest der Liste kann immer noch nützlich sein.
- **Objekte als Ausgabe.** Aufrufende entscheiden selbst, ob sie sortieren, exportieren oder eine Tabelle anzeigen.

## Aufrufen und bewusst einen Fehler provozieren

```powershell
$inventoryFile = Join-Path $lab 'devices.csv'

& './Get-LowDiskDevice.ps1' -InventoryPath $inventoryFile -ThresholdGiB 12 |
    Sort-Object -Property FreeGiB |
    Format-Table
```

Erwartet: `montage-01` und `montage-05`. `buero-04` hat genau 12 GiB; `-lt` schließt den Grenzwert aus. Ersetze den Pfad versuchsweise durch einen nicht vorhandenen Dateinamen. Du solltest den Importfehler sehen, aber keinen scheinbar erfolgreichen leeren Bericht.

`./` vor dem Dateinamen heißt „Datei im aktuellen Verzeichnis“. Für einen Pfad in einer Variable oder mit Leerzeichen ist der Aufrufoperator `&` praktisch. Wenn dich Windows beim Ausführen blockiert, schau zuerst in die [Ausführungsrichtlinien](../execution-policies/).

## Übung: Gib dem Skript einen zweiten Kunden

Jemand aus der Lager-IT möchte nur Linux-Geräte sehen. Füge einen Parameter `-OS` mit dem Standardwert `Windows` hinzu und verwende ihn im Filter anstelle des festen Textes. Versuche anschließend, genau `lager-03` mit 3 GiB zu erhalten. Prüfe danach, dass der bisherige Aufruf ohne `-OS` dasselbe Ergebnis wie zuvor liefert.

Wenn dein Skript später selbst Änderungen vornimmt, baue zuerst die [Vorschau mit -WhatIf](../whatif/) ein. Eine Auswertung und eine Änderung haben unterschiedliche Konsequenzen.
