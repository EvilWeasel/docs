---
title: "Dateien lesen: CSV, JSON und XML"
description: "Textdateien in PowerShell-Objekte umwandeln, Trennzeichen erkennen und strukturierte Daten weitergeben."
sidebar:
  order: 6
---

Eine Datei kann für uns wie eine hübsche Tabelle aussehen und für PowerShell trotzdem nur Text sein. **Parsing** bedeutet: Wir lesen diesen Text nach den Regeln eines Dateiformats und arbeiten mit den Daten darin. Nicht jede Tabelle braucht Regex. Für CSV, JSON und XML gibt es passendere Werkzeuge.

## CSV: Trennzeichen und Datentyp sind zwei verschiedene Dinge

Manche Tabellenprogramme exportieren eine CSV mit Semikolon. Daran scheitert oft noch nicht einmal der Import: Du bekommst einfach **eine einzige lange Spalte** und wunderst dich, warum `$device.Name` leer ist.

```powershell
$sample = @'
Name;OS;FreeGiB
montage-01;Windows;8
buero-02;Windows;100
'@

($sample | ConvertFrom-Csv)[0].PSObject.Properties.Name
($sample | ConvertFrom-Csv -Delimiter ';')[0].PSObject.Properties.Name
```

Der erste Aufruf zeigt `Name;OS;FreeGiB` als **einen** Spaltennamen. Der zweite zeigt `Name`, `OS`, `FreeGiB` einzeln. Für eine Datei heißt der passende Aufruf:

```powershell
$devices = Import-Csv -LiteralPath './devices.csv' -Delimiter ';'
```

Das Trennzeichen sagt, wo eine Spalte endet. Es sagt nicht, ob die Spalte eine Zahl enthält. Nach dem Import sind die Werte weiterhin Strings. Im [Inventar-Labor](../objekt-pipeline/) tippst du sie vor dem Sortieren richtig.

:::tip
Nutze `Import-Csv`, statt jede Zeile mit `-split ';'` auseinanderzunehmen. In einer korrekt maskierten CSV-Zelle kann ein Semikolon Teil des Namens sein, etwa in `"Lager; Regal 2"`.
:::

## JSON: Verschachtelte Objekte und Listen

Unter JSON kann ein Wert wiederum ein Objekt sein. Diese Struktur behalten wir beim Einlesen:

```powershell
$json = @'
{
  "site": "Ausbildungswerkstatt",
  "devices": [
    { "name": "montage-01", "disk": { "freeGiB": 8 } },
    { "name": "buero-02", "disk": { "freeGiB": 100 } }
  ]
}
'@
$inventory = $json | ConvertFrom-Json
$inventory.site
$inventory.devices[0].disk.freeGiB
```

Erwartet: `Ausbildungswerkstatt` und `8`. Die Zahl 8 ist in der JSON-Datei **ohne** Anführungszeichen notiert, deshalb kommt sie als Zahl an.

Für Dateien liest `Get-Content -Raw` das ganze JSON-Dokument als **einen** String. Beim Export setzt du `-Depth` passend zu deiner Struktur, damit die verschachtelten Objekte nicht an der standardmäßigen Tiefe abgeschnitten werden.

```powershell
$inventory = Get-Content -LiteralPath './inventory.json' -Raw | ConvertFrom-Json
$inventory | ConvertTo-Json -Depth 5 |
    Set-Content -LiteralPath './inventory-copy.json' -Encoding utf8
```

## XML: Hier ist ein Attribut keine Untertabelle

```powershell
[xml]$inventoryXml = '<inventory><device name="montage-01"><freeGiB>8</freeGiB></device></inventory>'
$inventoryXml.inventory.device.name
[int]$inventoryXml.inventory.device.freeGiB
```

Das XML-Objekt hat einen Wurzelknoten `inventory`, darunter einen Knoten `device`. `name` ist ein Attribut am Gerät, `freeGiB` ein Kindknoten. Wenn du später filterst oder rechnest, typisiere den Text in `freeGiB` wie oben.

## Mini-Diagnose

Du weißt, dass eine Tabelle 40 Zeilen hat, aber alle Werte in `$rows[0].Name` sind leer. Prüfe zuerst `$rows[0].PSObject.Properties.Name`. Steht dort die ganze Kopfzeile am Stück, korrigiere das Import-Trennzeichen, bevor du mit dem Filtern beginnst.

[Microsoft Learn: Import-Csv](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/import-csv) · [Microsoft Learn: ConvertTo-Json](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/convertto-json)
