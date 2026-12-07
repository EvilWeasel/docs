---
title: "Änderungen mit -WhatIf planen"
description: "Dateioperationen mit Vorschau prüfen und ShouldProcess in eigene PowerShell-Funktionen einbauen."
---

„Nur kurz umbenennen“ klingt ganz harmlos, bis du feststellst, dass du im falschen Verzeichnis warst. Mit **`-WhatIf`** zeigen unterstützende Befehle, was sie vorhaben, bevor sie es wirklich tun. Das ist praktisch, wenn später nicht nur eine Datei betroffen ist.

## Vorschau mit einer selbst erzeugten Datei

```powershell
$lab = (New-Item -ItemType Directory -Path (
    Join-Path ([IO.Path]::GetTempPath()) "ps-whatif-$([guid]::NewGuid())"
)).FullName

$draft = Join-Path $lab 'draft.txt'
$final = Join-Path $lab 'report.txt'
'Beispieldaten' | Set-Content -LiteralPath $draft

Rename-Item -LiteralPath $draft -NewName 'report.txt' -WhatIf
Test-Path -LiteralPath $draft
Test-Path -LiteralPath $final
```

Nach der WhatIf-Meldung müssen **`True`, `False`** erscheinen. Die Datei ist noch unter ihrem alten Namen da. Wenn der Zielname stimmt, kannst du den Befehl für diesen Übungsordner ohne `-WhatIf` durchführen:

```powershell
Rename-Item -LiteralPath $draft -NewName 'report.txt'
Test-Path -LiteralPath $draft
Test-Path -LiteralPath $final
```

Jetzt bekommst du **`False`, `True`**. Du kannst im nächsten Schritt direkt mit der soeben umbenannten Datei weiterarbeiten.

## Die Vorschau im eigenen Werkzeug

```powershell
function Set-LabReportContent {
    [CmdletBinding(SupportsShouldProcess)]
    param(
        [Parameter(Mandatory)]
        [string]$Path
    )

    if ($PSCmdlet.ShouldProcess($Path, 'Inhalt überschreiben')) {
        Set-Content -LiteralPath $Path -Value 'Freigegebener Bericht'
    }
}

Set-LabReportContent -Path $final -WhatIf
Get-Content -LiteralPath $final
```

Du solltest weiterhin `Beispieldaten` lesen. Beim Aufruf von `ShouldProcess()` meldet die Vorschau, was an welchem Ziel passieren würde, und liefert `$false` zurück. Die eigentliche Änderung liegt **im** `if`-Block. Erst damit kann dein Werkzeug `-WhatIf` sinnvoll unterstützen.

:::note
`-WhatIf` kann keine beliebigen Aktionen simulieren. Ein externer Befehl wie `git` kennt diesen PowerShell-Parameter nicht automatisch. Packe die Änderung in einen eigenen `ShouldProcess`-Block, wenn du sie in einem Skript absichern willst.
:::

[Microsoft Learn: Everything about ShouldProcess](https://learn.microsoft.com/powershell/scripting/learn/deep-dives/everything-about-shouldprocess)
