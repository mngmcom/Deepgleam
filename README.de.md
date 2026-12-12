# Deepgleam

[English](README.md) | **Deutsch**

### ▶ [Hier spielen](https://mngmcom.github.io/Deepgleam/)

Oder [als ZIP herunterladen](https://github.com/mngmcom/Deepgleam/releases/latest), entpacken und `index.html` im Browser öffnen.

Ein kleines Side-Scrolling-Jump-and-Run im Pixel-Look, das direkt im Browser läuft.
Ein Abenteurer erkundet mit seiner Laterne acht dunkle Höhlen in vier Höhlenwelten und sucht einen verlorenen Goldschatz.

![Screenshot: Der Abenteurer mit Laterne in den Höhlenruinen, daneben eine Wandfackel, ein Edelstein und zwei Spinnen](docs/screenshot.png)

## Starten

`index.html` im Browser öffnen. Es braucht weder einen Server noch einen Build-Schritt oder Abhängigkeiten.

## Steuerung

| Taste | Aktion |
|---|---|
| Pfeil links / rechts, A / D | Laufen |
| Leertaste, W, Pfeil hoch | Springen (länger halten = höher) |
| Pfeil runter, S | Durch eine Planke fallen |
| P, Esc | Pause |
| M | Ton an / aus |
| Enter | Start / Weiter / Neustart |

## Die Level

Das Spiel hat 8 Level in 4 Höhlenwelten. Jede Welt hat eine eigene Farbwelt und ein eigenes Monster und besteht aus zwei aufeinanderfolgenden Leveln. Das zweite ist jeweils etwas schwerer. Jedes Level enthält ein Spezial-Item. Unterwegs geht es zweimal eine Stufe hinab, sodass der Ausgang tiefer liegt als der Start. Die ersten sieben Level enden an einem Ausgang, das letzte an der Schatztruhe.

| Level | Welt | Spezial-Monster | Spezial-Item | Besonderheiten |
|---|---|---|---|---|
| 1 Erdhöhle<br>2 Alte Stollen | Erde | Spinne und Fledermaus | Doppelgold<br>Schild | Stacheln, Abgründe, fallende Stalaktiten, Holzgerüste |
| 3 Kristallgrotte<br>4 Kristallhallen | Kristall | **Kristallkäfer**: fährt regelmäßig Kristallstacheln aus. Nur besiegbar, wenn die Stacheln eingefahren sind. Kurz vorher blinken sie auf. | Schild<br>Doppelgold | leuchtende Kristalle, Kristallstacheln, Käfer auf schmalen Brücken |
| 5 Pilzgrotte<br>6 Sporenwald | Pilz | **Sporenpilz**: schießt Giftsporen gezielt auf den Spieler. Per Kopfsprung besiegbar. | Schild<br>Doppelgold | leuchtende Pilze, Dornen, Moorbrücke |
| 7 Lavahöhle<br>8 Feuerschlund | Lava | **Glutling**: springt aus der Lava hoch und ist nicht besiegbar. Blubbernde Lava kündigt ihn an. | Doppelgold<br>Schild | tödliche Lava, Bröckelplatten, die kurz nach dem Betreten zerfallen, Basaltsäulen |

<p>
  <img src="docs/level3-kristallgrotte.png" width="32%" alt="Level 3: Kristallgrotte mit zwei leuchtenden Kristallkäfern">
  <img src="docs/level5-pilzgrotte.png" width="32%" alt="Level 5: Pilzgrotte mit einem Sporenpilz, der eine Spore abschießt">
  <img src="docs/level7-lavahoehle.png" width="32%" alt="Level 7: Lavahöhle mit einem Glutling, der aus der Lava springt">
</p>

## Spielprinzip

- Die Höhle ist dunkel. Nur der Lichtkreis der Laterne und leuchtende Dinge wie Fackeln, Kristalle oder Lava zeigen den Weg.
- **Gold** bringt 50 Punkte, **Edelsteine** 250, besiegte Monster 100 bis 200.
- Gegner besiegt man mit einem Sprung auf den Kopf. Seitliche Berührung kostet HP.
- Wer von einem Monster verletzt wird (auch durch Sporen oder den Glutling), verliert 100 Punkte. Der Punktestand fällt dabei nie unter 0. Stacheln, Stalaktiten und Abgründe kosten keine Punkte.
- In jedem Level liegt ein **Spezial-Item**. Oben links im Bild steht, wie lange es noch wirkt. Kurz vor dem Ende blinkt die Anzeige.
  - **Schild** (blau): 8 Sekunden unverwundbar. Stacheln, Sporen und Stalaktiten richten keinen Schaden an, Monster werden bei Berührung besiegt. Der Glutling ist harmlos, bleibt aber unbesiegbar. Abgründe und Lava bleiben tödlich.
  - **Doppelgold** (Goldmünze mit 2): 12 Sekunden lang bringt jedes Goldnugget 100 statt 50 Punkte.
  - Wer ein Leben verliert, verliert auch die Wirkung. Ein eingesammeltes Item kommt nicht zurück.
- **Extra-Leben** (rotes Herz): In Level 4 (Kristallhallen) und Level 8 (Feuerschlund) liegt je ein Herz, das ein zusätzliches Leben gibt.
- **Checkpoints** (Laternen am Pfahl) speichern den Wiedereinstieg und füllen die HP auf.
- Bei 0 HP, einem Sturz in den Abgrund oder in die Lava geht ein Leben verloren.
- Ein abgeschlossenes Level bringt 1000 Bonuspunkte plus 100 je übrigem HP. Die Schatztruhe am Ende bringt einen großen Bonus.
- Nach einem Game Over startet man das aktuelle Level mit 3 Leben neu. Die Punkte springen auf den Stand zu Levelbeginn zurück.
- Der Highscore wird im Browser gespeichert (`localStorage`).

## Projektaufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Seite mit dem Canvas, skaliert pixelgenau auf die Fenstergröße |
| `level.js` | Leveldaten als Text: Name, Farbwelt und Abschnitte je Level |
| `game.js` | Spiellogik, Grafik, Licht und Sound |
| `README.md`, `README.de.md` | diese Anleitung auf Englisch und Deutsch |
| `CHANGELOG.md` | Änderungen je Version |
| `tools/reach.js` | prüft, ob in jedem Level alles erreichbar ist (siehe unten) |
| `.github/workflows/release.yml` | prüft die Level und baut eine Release mit ZIP-Download, sobald sich `index.html`, `game.js` oder `level.js` auf `main` ändern. Bei Pull Requests entsteht nur eine Test-ZIP. Änderungen an Readme, Changelog oder Bildern erzeugen keine Release. |

Technik: reines JavaScript mit HTML5 Canvas, interne Auflösung 320×180 Pixel bei 16×16-Kacheln. Alle Grafiken und Soundeffekte werden im Code erzeugt (Pixel-Sprites aus Zeichenketten, Töne über die Web Audio API).

## Level bearbeiten

Die Level stehen in `level.js` in der Liste `LEVELS`. Jedes Level hat einen Namen, eine Farbwelt (`theme`: `earth`, `crystal`, `fungus` oder `lava`) und Abschnitte, die von links nach rechts aneinandergehängt werden. Jeder Abschnitt hat 12 Zeilen, ein Zeichen entspricht einer Kachel. Zeile 9 ist die normale Laufebene.

| Zeichen | Bedeutung | Zeichen | Bedeutung |
|---|---|---|---|
| `#` | Fels | `B` | Steinziegel |
| `=` | Holzplanke (von unten durchspringbar) | `%` | Bröckelplatte |
| `^` | Stacheln | `~` | Lava |
| `\|` | Holzbalken (Deko) | `.` | Luft |
| `P` | Startpunkt | `C` | Checkpoint |
| `E` | Ausgang zum nächsten Level | `T` | Schatztruhe (Spielziel) |
| `o` | Goldnugget | `*` | Edelstein |
| `f` | Wandfackel | `v` | Stalaktit |
| `x` | Leuchtkristall (Deko) | `m` | Leuchtpilz (Deko) |
| `s` | Spinne | `b` | Fledermaus |
| `K` | Kristallkäfer | `G` | Sporenpilz |
| `L` | Glutling (in die Lava setzen) | `S` | Schild (unverwundbar) |
| `D` | Doppelgold (Gold zählt doppelt) | `H` | Extra-Leben |

Um tiefer in die Höhle zu führen, setzt man einen Abschnitt mit `down(2, [ ... ])` statt `[ ... ]` ein. Dieser Abschnitt und alle folgenden liegen dann 2 Kacheln tiefer. Darüber füllt das Spiel mit Fels auf, darunter mit der letzten Zeile des Abschnitts, sodass Abgründe offen bleiben. Damit man hinunterlaufen kann, sollte der linke Rand des tieferen Abschnitts in den Zeilen 6 und 7 frei sein.

Ein neues Level ist einfach ein weiterer Eintrag in `LEVELS`. Die Reihenfolge in der Liste ist die Spielreihenfolge. Das letzte Level sollte mit der Schatztruhe `T` enden, alle anderen mit einem Ausgang `E`. Die Spielfigur springt etwa 3 Kacheln hoch und 3 bis 4 Kacheln weit. Dafür braucht sie über dem Absprung etwa 4 Kacheln Platz nach oben. Hängt die Decke tiefer, bricht der Sprung früher ab und die Weite sinkt deutlich.

### Erreichbarkeit prüfen

Nach jeder Änderung an den Leveln sollte man das Prüfskript laufen lassen. Es braucht nur [Node.js](https://nodejs.org/), keine weiteren Pakete:

```
node tools/reach.js        # alle Level prüfen (etwa 20 Sekunden)
node tools/reach.js 3 4    # nur Level 3 und 4
node tools/reach.js 3 -v   # zusätzlich eine Karte, unerreichbare Stellen sind mit ! markiert
```

Das Skript spielt von jeder erreichbaren Stelle aus viele Sprünge mit der echten Physik aus `game.js` durch: mit und ohne Anlauf, unterschiedlich lang gehaltener Sprungtaste, Richtungswechseln in der Luft und Absprung im letzten Moment vor einer Kante. Es meldet jedes Goldnugget, jeden Edelstein, jedes Item, jeden Checkpoint und jedes Ziel, das man so nicht erreicht, mit Abschnitt und Spalte. Monster werden dabei ignoriert, Stacheln und Lava gelten als tödlich. Der Release-Workflow führt die Prüfung ebenfalls aus und bricht ab, wenn etwas nicht erreichbar ist.

### Testen in der Browser-Konsole

| Befehl | Wirkung |
|---|---|
| `deepgleam.level(3)` | direkt zu Level 3 springen |
| `deepgleam.teleport(120, 9)` | an Kachelspalte und -zeile versetzen |
| `deepgleam.god = true` | keinen Schaden nehmen (Lava und Abgründe bleiben tödlich) |

## Anpassen

Spielgefühl und Schwierigkeit lassen sich über die Konstanten am Anfang von `game.js` einstellen:
`RUN` (Laufgeschwindigkeit), `JUMP_V` (Sprungkraft), `GRAV` (Schwerkraft), `MAX_HP`, `START_LIVES` sowie `SHIELD_TIME` und `DOUBLE_TIME` (Wirkdauer der Spezial-Items in Sekunden).
Die Farben der Level stehen in `THEMES` in `game.js`.

## Änderungen

Was sich in welcher Version geändert hat, steht in [CHANGELOG.md](CHANGELOG.md).

Diese Anleitung gibt es auch auf Englisch: [README.md](README.md). Bei Änderungen bitte beide Fassungen aktualisieren.

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](LICENSE). Der Code darf frei genutzt, verändert und weitergegeben werden, solange der Copyright-Hinweis erhalten bleibt.
