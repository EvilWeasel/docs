---
title: "Windows-Aufgaben planen und prüfen"
description: "Eine eigene Aufgabe im Windows Task Scheduler einrichten, manuell testen und sauber wieder entfernen."
sidebar:
  order: 20
---

Dein Skript läuft per Hand, aber soll auch morgen früh laufen, ohne dass jemand im Terminal sitzt. Bei der Aufgabenplanung reicht es nicht, nur eine Uhrzeit zu konfigurieren. **Welches Programm startet? In welchem Ordner? Als welcher Benutzer?** Genau an diesen drei Dingen scheitert häufig ein scheinbar korrekter Task.

:::note
Diese Übung ist für Windows. `ScheduledTasks` ist ein Windows-Modul. Verwende einen eigenen Testrechner und starte die Befehle in Windows PowerShell, sofern das Modul in deiner PowerShell-7-Umgebung nicht direkt verfügbar ist.
:::

## Ein kurzer Test, den du auch später prüfen kannst

Speichere im aktuellen Verzeichnis eine Datei mit dem Namen `Write-TaskPing.ps1`. Das Skript braucht keinen Zugriff auf Server oder Freigaben.

```powershell title="Write-TaskPing.ps1"
$log = Join-Path $PSScriptRoot 'task-ping.log'
Add-Content -LiteralPath $log -Value (Get-Date -Format o)
```

`$PSScriptRoot` ist das Verzeichnis der Skriptdatei, auch wenn der Scheduler aus einem anderen Verzeichnis startet. Das Skript schreibt nur einen Zeitstempel neben sich. Starte es einmal von Hand und prüfe, ob die Datei entsteht.

## Die Aufgabe registrieren und auslösen

```powershell
$script = (Resolve-Path -LiteralPath './Write-TaskPing.ps1').Path
$engine = (Get-Command powershell.exe).Source
$taskName = "PowerShell-Lab-$([guid]::NewGuid().ToString('N').Substring(0, 8))"
$account = [Security.Principal.WindowsIdentity]::GetCurrent().Name

$action = New-ScheduledTaskAction -Execute $engine -Argument (
    '-NoProfile -File "{0}"' -f $script
)
$trigger = New-ScheduledTaskTrigger -Daily -At ([datetime]::Today.AddHours(9))
$principal = New-ScheduledTaskPrincipal -UserId $account -LogonType Interactive

$task = @{
    TaskName  = $taskName
    Action    = $action
    Trigger   = $trigger
    Principal = $principal
}
Register-ScheduledTask @task
Start-ScheduledTask -TaskName $taskName
```

Der absolute Pfad und die Anführungszeichen in der Argumentliste sorgen dafür, dass auch ein Ordnername mit Leerzeichen funktioniert. Für diesen Test läuft die Aufgabe als dein angemeldeter Benutzer. Für unbeaufsichtigten Betrieb gehören Identität und Rechte zur fachlichen Entscheidung; eine interaktive Übungsaufgabe ist dafür nicht gedacht.

## Erfolg oder nur „wurde losgeschickt“?

```powershell
Get-ScheduledTask -TaskName $taskName | Select-Object TaskName, State
Get-ScheduledTaskInfo -TaskName $taskName |
    Select-Object LastRunTime, LastTaskResult, NextRunTime
Get-Content -LiteralPath './task-ping.log' -Tail 2
```

`Start-ScheduledTask` wartet nicht darauf, dass dein Skript fertig ist. Wenn `State` noch `Running` ist, warte kurz und lies den Status erneut. In der Datei sollte **ein neuer Zeitstempel** stehen. Eine registrierte Aufgabe oder ein Exitcode allein beweist noch nicht, dass die gewünschte Arbeit erledigt wurde.

Wenn der Test abgeschlossen ist, entferne genau deinen Task:

```powershell
Unregister-ScheduledTask -TaskName $taskName
```

**Weiterdenken:** Was ändert sich, wenn das Skript PowerShell-7-Syntax braucht? Finde den absoluten Pfad zu `pwsh.exe` mit `Get-Command` und verwende diesen als `-Execute`. Die Aufgabenplanung bleibt dabei ein Windows-Dienst; das gestartete Programm entscheidest du.

[Microsoft Learn: New-ScheduledTaskAction](https://learn.microsoft.com/powershell/module/scheduledtasks/new-scheduledtaskaction) · [Microsoft Learn: Get-ScheduledTaskInfo](https://learn.microsoft.com/powershell/module/scheduledtasks/get-scheduledtaskinfo)
