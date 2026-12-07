---
title: Logs lesen und Vorfälle eingrenzen
description: Ein reproduzierbarer Einstieg in Boot-, Dienst- und Anwendungslogs mit journalctl und logger.
sidebar:
  order: 12
---

„Der Dienst hat heute Morgen nicht gestartet.“ Dazu kannst du jetzt 5.000 Logzeilen lesen oder du filterst erst nach **Dienst, Boot und Uhrzeit**. Ich würde mit der zweiten Variante anfangen.

## Welches Log ist überhaupt gemeint?

- **systemd-journald** sammelt unter anderem Meldungen von Diensten, dem Kernel und Programmen. `journalctl` liest dieses Journal.
- **Syslog** ist ein Standard für Logmeldungen; ein separater Dienst wie **rsyslog** kann sie filtern, in Dateien schreiben oder weiterleiten. Welche Dateien es gibt, entscheidet die Distribution bzw. ihre Konfiguration.
- **Linux Audit** kann gezielt sicherheitsrelevante Ereignisse erfassen. `auditd` speichert Audit-Ereignisse; `ausearch` durchsucht sie. Welche Daten es gibt, hängt von den Regeln und der Aufbewahrung ab.

## Die ersten drei Abfragen

Die Unit heißt auf Ubuntu normalerweise `ssh.service`. Auf anderen Distributionen kann sie anders heißen.

```bash
systemctl status ssh.service
journalctl -b -u ssh.service -n 40 --no-pager
journalctl -b -u ssh.service --since "today 08:00" --until "today 08:30"
```

`-b` beschränkt die Ausgabe auf den laufenden Boot, `-u` auf die Unit. Wenn der Rechner seit dem Vorfall neu gestartet wurde, hilft `journalctl --list-boots` und, wenn vorhanden, `journalctl -b -1 -u ssh.service`. Alternativ setzt du einen absoluten Zeitraum; die Zeitzone ist Teil deines Belegs. Bei fehlenden Leserechten nutze in deiner Lab-VM `sudo journalctl …`.

:::tip
Starte mit den Kontextzeilen. Ein Filter auf `-p err` ist später nützlich, kann aber die Info-Meldung entfernen, die den eigentlichen Auslöser erklärt.
:::

## Labor: Eine bekannte Meldung wiederfinden

Keine kaputte Maschine erforderlich. Schreib deine eigene Markierung ins Journal und suche nur nach dieser Quelle:

```bash
logger -t linux-lab -- "Probe A: Test vor Konfigurationsänderung"
journalctl -b -t linux-lab --since "-10min" -o short-iso --no-pager
```

**Gegenprobe:** Ändere das Tag in deiner Abfrage in `linux-lab-falsch`. Du solltest die Meldung jetzt nicht sehen. Das ist Absicht: Leere Ausgabe heißt zunächst nur, dass für den gewählten Filter nichts gefunden wurde. Sie beweist nicht, dass die Maschine keine Logs schreibt.

### Ein Befund, den jemand anders nachvollziehen kann

Notiere die betroffene Unit, Datum und Zeitzone, die Abfrage und einen kurzen relevanten Ausschnitt. Bei echten Logdaten gehören Secrets, Tokens und unnötige personenbezogene Details vor dem Teilen raus. Du willst die Ursache dokumentieren, nicht das vollständige Journal irgendwo abkippen.

Für Audit: `sudo ausearch -m USER_LOGIN -ts today` zeigt passende protokollierte Login-Ereignisse seit heute. Ohne Audit-Regel, passende Quelle und gespeicherte Daten darfst du aus einer leeren Ausgabe nicht auf „niemand hat sich angemeldet“ schließen.

Weiter: [Prozesse und Dienste](../linux-processes/) · [Netzwerkdiagnose](../linux-networking/) · [systemd-Handbuch: journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html).
