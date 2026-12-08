# Betriebsübergabe · Nordstern Statusboard

Projekt: NS-LAB | Host: srv1 | VM / internes Lab | Stand: ______ | Verantwortlich: ______

Kopiere diese Datei in dein Lernjournal. Fülle sie mit Belegen, die du selbst beobachtet hast. Eine grüne Checkbox ersetzt keine Ausgabe. Uhrzeiten mit Zeitzone notieren; Schlüssel und Anmeldedaten gehören nicht ins Ticket.

## Auftrag und sichtbares Ergebnis

- [ ] Die vereinbarte interne URL zeigt Nordsterns Statusboard. Beleg vom vorgesehenen Client (URL, Uhrzeit, HTTP-Code, sichtbare Kennung): ______
- [ ] Aus der VM liefert nginx dasselbe Board. **Laufzeit und Boot getrennt belegen:** `systemctl is-active nginx` und `systemctl is-enabled nginx`: ______
- [ ] Installierte Rocky-Version, nginx-Paketversion, reproduzierbares Änderungsdatum und VM-Netz festgehalten: ______

## Betrieb und Schutz

| Frage | Beleg / Entscheidung |
| --- | --- |
| Welche Dateien betreiben das Board? | Webroot: `/var/www/nordstern`; konkrete nginx-Konfiguration laut `sudo nginx -T` (nur Pfad notieren): ______ |
| Wer darf administrieren? | Name/Rolle, Login-Pfad und getesteter Notzugang per VM-Konsole: ______ |
| Warum kann nginx lesen, aber nicht deployen? | Owner/Mode im Webroot, Dateikontext aus `ls -Z`, SELinux-Status: ______ |
| Wo ist HTTP erreichbar? | VM-Netz, aktive firewalld-Zone, relevante Freigabe; keine öffentliche Freigabe für diese Übung: ______ |
| Was wird überwacht? | Interner HTTP-Check (erwarteter Status/Board-Kennung), Journal/Access-Log und Meldeweg: ______ |
| Wann kommen Updates? | Zuständigkeit, Wartungsfenster, Reboot-/Smoke-Test-Reihenfolge: ______ |

## Wiederherstellung und Freigabe

- [ ] Backup-Speicherort außerhalb der Quell-VM oder als Übungsabweichung klar gekennzeichnet: ______
- [ ] Restore separat geprobt; Datum, welches Archiv, Dateiprüfung und funktionaler Check festgehalten: ______
- [ ] Rollback erklärt: bekannte funktionierende Konfiguration/Webdaten wählen, Konfiguration testen, sicher reloaden, Client erneut prüfen. Konkrete Schritte im Runbook: ______
- [ ] Offene Punkte und Verantwortliche: ______

**Vor einem echten Go-live:** Dieses interne HTTP-Lab enthält keine echte Produktionsfreigabe. Für einen Kundenbetrieb die Erreichbarkeit auf die nötigen Netze beschränken, den vorgesehenen DNS-Namen per HTTPS absichern (vertrauenswürdige öffentliche oder intern ausgerollte CA), Ablauf/Erneuerung überwachen und vom Kundenclient ohne TLS-Ausnahmen prüfen. Für sensible Board-Daten zusätzlich Zugriffskonzept und Verantwortliche festhalten.

**Zwei Sätze für die Übergabe:** Was kann Nordstern jetzt nutzen? Wer übernimmt welche offene Aufgabe bis wann?
