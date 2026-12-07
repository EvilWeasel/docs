---
title: "Funktionen als Modul teilen"
description: "Eine eigene PowerShell-Funktion in einem Skriptmodul organisieren und gezielt exportieren."
sidebar:
  order: 14
---

Dein Skript läuft, dein Kollege will dieselbe Funktion nutzen und du ertappst dich dabei, wieder Code zu kopieren? Lagere die Funktion in ein Modul aus. So teilen sich mehrere Skripte dieselbe Implementierung. Eine `.psm1`-Datei ist ein **Skriptmodul**; andere Module können auch kompilierte Befehle enthalten.

## Entscheide, was öffentlich ist

Erstelle die Datei `LabInventory.psm1`. Das Modul hat zwei Funktionen. Die erste bleibt ein internes Detail; die zweite ist die Schnittstelle nach außen.

```powershell title="LabInventory.psm1"
function ConvertTo-DeviceLabel {
    param([string]$Name)
    $Name.Trim().ToLowerInvariant()
}

function Get-LabDevice {
    [CmdletBinding()]
    param([Parameter(Mandatory)][string]$Name)

    [PSCustomObject]@{
        Name = ConvertTo-DeviceLabel -Name $Name
    }
}

Export-ModuleMember -Function Get-LabDevice
```

## Einmal importieren, dann wie ein Cmdlet verwenden

Wechsle ins Verzeichnis, in dem deine Datei liegt:

```powershell
Import-Module -Name './LabInventory.psm1'
Get-Command -Module LabInventory
(Get-LabDevice -Name '  MONTAGE-01  ').Name
```

`Get-Command` listet **`Get-LabDevice`**, nicht die interne Hilfsfunktion. Der letzte Aufruf gibt `montage-01` aus. Nach einer Änderung kannst du mit `Import-Module -Name './LabInventory.psm1' -Force` neu importieren.

## Mini-Auftrag

Erweitere `Get-LabDevice` um den optionalen Parameter `-OS`. Probiere einen Aufruf ohne Parameter und einen mit `-OS Linux`. Als Abnahme sollte der alte Aufruf weiter funktionieren und die neue Eigenschaft per `Select-Object Name, OS` sichtbar werden. Wenn das klappt, kannst du als Nächstes [Parameter sinnvoll validieren](../parametervalidierung/).

[Microsoft Learn: about_Modules](https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_modules)
