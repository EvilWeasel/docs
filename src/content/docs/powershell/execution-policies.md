---
title: "Execution Policy unter Windows"
description: "PowerShell-Ausführungsrichtlinien verstehen und einen blockierten Skriptstart richtig einordnen."
sidebar:
  order: 16
---

„Running scripts is disabled on this system“ heißt nicht automatisch, dass dein Skript kaputt ist. Unter Windows entscheidet die **Execution Policy** unter anderem, ob ein Skript ausgeführt oder mit einer Signatur versehen werden muss. Sie ist eine zusätzliche Schutzschicht, **keine Sicherheitsgrenze**.

## Erst die Ursache lesen

```powershell
Get-ExecutionPolicy
Get-ExecutionPolicy -List
```

Der erste Aufruf zeigt die **effektive** Richtlinie. Der zweite zeigt die Werte pro Scope. Die Reihenfolge von stark nach schwach ist `MachinePolicy`, `UserPolicy`, `Process`, `CurrentUser`, `LocalMachine`. `Undefined` in einem Scope heißt: Dort ist keine eigene Entscheidung gesetzt. `MachinePolicy` und `UserPolicy` kommen aus Gruppenrichtlinien; eine Sitzungsänderung überstimmt sie nicht.

| Richtlinie | Praktischer Effekt |
| --- | --- |
| `Restricted` | Interaktive Kommandos funktionieren, Skriptdateien sind gesperrt. |
| `AllSigned` | Auch selbst geschriebene Skriptdateien brauchen eine vertrauenswürdige Signatur. |
| `RemoteSigned` | Lokale Skripte dürfen ohne Signatur laufen; aus dem Internet markierte Skripte brauchen eine Signatur oder müssen nach Prüfung gezielt entsperrt werden. |

## Im selbst verwalteten Windows-Lab

Wenn du die Datei selbst geschrieben hast, eine Richtlinie deiner Organisation nicht entgegensteht und du deinen Übungsrechner selbst verwaltest, kannst du `RemoteSigned` für die **aktuelle Shell** testen:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
Get-ExecutionPolicy
```

Schließt du die Shell, ist die Einstellung weg. Bleibt die effektive Richtlinie unverändert, prüfe `-List` statt dich durch weitere Scopes zu probieren. Bei einer verwalteten Umgebung hältst du dich an die dortige Richtlinie. Auf Linux und macOS lässt sich die Windows-Execution-Policy für PowerShell-Skripte nicht konfigurieren.

[Microsoft Learn: about_Execution_Policies](https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_execution_policies)
