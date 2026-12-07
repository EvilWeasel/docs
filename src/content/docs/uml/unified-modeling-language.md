---
title: Unified Modeling Language
description: Was ist UML und wofür wird es verwendet? Eine Übersicht
sidebar:
  order: 0
  badge: tip
---

UML ist eine standardisierte Bildsprache für Software und Prozesse. Ein Diagramm ist dann gut, wenn es im Gespräch eine konkrete Frage beantwortet. Wenn niemand weiß, was es klären soll, hilft auch das schönste Whiteboard nicht.

## Ein Projekt, fünf Blickwinkel

Dein Kurs verleiht Laptops. Eine Teilnehmerin wählt ein bestimmtes Gerät, reserviert es und holt es bei der Kursleitung ab. Die Kursleitung erfasst später die Rückgabe. Ein Laptop darf höchstens eine aktive Reservierung haben. Eine Stornierung gibt ihn wieder frei; bei der Ausgabe muss die Reservierung gültig sein.

| Was willst du klären? | Was zeichnest du? |
| --- | --- |
| Wer braucht welche Funktion? | [Anwendungsfalldiagramm](../use-case-diagram-docs/) |
| Welche Entscheidungen verzweigen einen Ablauf? | [Aktivitätsdiagramm](../activity-diagram-docs/) |
| Welche Objekte gibt es und wie viele gehören zusammen? | [Klassendiagramm](../class-diagram-docs/) |
| Welche Nachricht geht wann an wen? | [Sequenzdiagramm](../sequence-diagram-docs/) |
| Darf **dieses Gerät** in seinem aktuellen Zustand ausgegeben werden? | [Zustandsdiagramm](../state-machine-diagram-docs/) |

Das ist fünfmal dieselbe Anwendung. Du entscheidest, welche Information du gerade brauchst. Das Klassendiagramm ist ein Strukturdiagramm. Anwendungsfall, Aktivität und Zustand gehören zu den Verhaltensdiagrammen. Sequenzdiagramme sind Interaktionsdiagramme, also eine Untergruppe der Verhaltensdiagramme.

### Bevor du loszeichnest

Schreib die Frage oben aufs Blatt. Lege fest, wo das betrachtete System anfängt und aufhört. Nimm dann einen konkreten Beispieldatensatz: **Mina reserviert Laptop L-17**. Geh dein Diagramm damit ab. Falls ein Pfeil, eine Rolle oder eine Bedingung nicht eindeutig lesbar ist, passt du das Modell an, nicht den Beispielsatz.

Wenn du ein Symbol genau nachschlagen willst: [UML 2.5.1 bei der Object Management Group](https://www.omg.org/spec/UML/).
