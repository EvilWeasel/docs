---
title: "Lernpfad: PowerShell im IT-Alltag"
description: "Von den ersten Kommandos zum eigenen Inventarbericht mit PowerShell."
sidebar:
  order: 0
---

Neu in PowerShell? Fang oben an. Wenn du schon Skripte schreibst und hier nur einen Befehl suchst, spring direkt zu [Get-Help](../get-help/) oder zu den [Admin-Cmdlets](../admin-cmdlets/).

## 1. Die Sprache kennenlernen

[Was ist PowerShell?](../introduction/) erklärt Shell, Cmdlets und den Unterschied zwischen einer interaktiven Eingabe und einem Skript. Mit [Variablen](../variablen/), [Datentypen](../datentypen/) und [Kontrollstrukturen](../kontrollstrukturen/) kannst du die Beispiele selbst verändern.

**Kann ich jetzt:** Einen Befehl mit Parametern aufrufen, einen Wert speichern und begründen, warum `'10'` und `10` für die Weiterverarbeitung nicht dasselbe sind.

## 2. Einen Bericht aus echten Objekten bauen

Im [Praxislabor zur Objekt-Pipeline](../objekt-pipeline/) importierst du ein erfundenes Geräteinventar, filterst und sortierst es als Objekte und schreibst einen kleinen Bericht. In [CSV und JSON](../parsing/) probierst du aus, was passiert, wenn das Dateiformat wechselt.

**Kann ich jetzt:** Mit `Get-Member` nachsehen, was ein Befehl tatsächlich liefert, und erklären, warum `Format-Table` vor `Export-Csv` Ärger macht.

## 3. Wiederholbar und mit Vorschau automatisieren

Unter [Skripte schreiben](../scripts/) wird daraus ein Programm mit Parametern und Fehlerausgabe. In [Änderungen mit -WhatIf planen](../whatif/) baust du eine Vorschau für eine Dateioperation. Teste sie zuerst im Übungsordner; Windows-spezifische Werkzeuge wie [CIM](../cim/) kommen danach.

**Kann ich jetzt:** Ein Skript zweimal mit anderen Eingaben aufrufen, einen Importfehler verständlich melden und zeigen, dass der Vorschau-Aufruf keine Datei verändert.

:::tip
Das Inventar-Labor verwendet PowerShell 7. Du kannst es am eigenen Rechner nachvollziehen, unabhängig davon, ob du Windows, Linux oder macOS nutzt.
:::
