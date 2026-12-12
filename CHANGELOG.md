# Änderungen

Die Versionsnummer `v1.0.N` entsteht automatisch aus der Anzahl der Commits auf `main`. Eine Release mit ZIP unter [Releases](https://github.com/mngmcom/Deepgleam/releases) gibt es ab v1.0.14 nur noch, wenn sich das Spiel selbst ändert. Deshalb können Nummern übersprungen werden.

## v1.0.16

- Wer von einem Monster verletzt wird, verliert 100 Punkte. Das gilt für Spinne, Fledermaus, Kristallkäfer, Pilz samt Sporen und den Glutling. Der Punktestand fällt nie unter 0. Hat man weniger als 100 Punkte, wird nur der Rest abgezogen, bei 0 Punkten passiert nichts.
- Dazu fliegt ein rotes „-100“ über der Figur, Goldmünzen springen heraus und fallen zu Boden, die Punkteanzeige oben links blinkt kurz rot, und ein absteigendes Münzklimpern ist zu hören.
- Stacheln, Stalaktiten, Lava und Abgründe kosten weiterhin keine Punkte.

## v1.0.15

- Kristallgrotte: Der Sprung über das Stachelfeld im Abschnitt „Glitzerfeld“ ist entschärft. Die Planke beginnt jetzt zwei Kacheln früher, sodass man sie auch ohne Anlauf aus dem Stand erreicht.

## v1.0.14

- Mehr Gold und Edelsteine in den Leveln 3 bis 8. Die Menge steigt von Level zu Level, von 21 Gold und 4 Edelsteinen in der Kristallgrotte bis 29 Gold und 5 Edelsteinen im Feuerschlund.
- Neues Prüfskript `tools/reach.js`: prüft mit der echten Spielphysik, ob in jedem Level alles erreichbar ist. Es läuft auch vor jeder Release.
- Releases entstehen nur noch bei Änderungen an `index.html`, `game.js` oder `level.js`, nicht mehr bei Änderungen an Readme, Changelog oder Bildern.
- Die Bilder in `docs/` heißen jetzt nach Level, zum Beispiel `level3-kristallgrotte.png`.

## v1.0.13

- Neues Element **Extra-Leben** (`H`, rotes Herz): gibt ein zusätzliches Leben. Je eines liegt in der Mitte von Kristallhallen (auf der Kristallsäule im Kristalldom) und am Anfang von Feuerschlund (gleich hinter dem ersten Lavabecken).
- Der Levelausgang ist keine Tür mit Holzrahmen mehr, sondern eine unregelmäßige Felsöffnung mit wirbelndem Lichtportal und aufsteigenden Funken. Der Felsrand nimmt die Farben der jeweiligen Höhlenwelt an.

## v1.0.12

- Alte Stollen: Im Abschnitt „Holzgerüst“ liegen jetzt 6 Goldstücke, vier auf den Planken und zwei über den Lücken.

## v1.0.11

- Die Readme gibt es jetzt auf Englisch (`README.md`) und Deutsch (`README.de.md`).

## v1.0.10

**8 Level in 4 Höhlenwelten**

- Jede Höhlenwelt hat jetzt zwei aufeinanderfolgende Level. Das zweite ist jeweils etwas schwerer.
  - Erde: Erdhöhle, **Alte Stollen** (neu)
  - Kristall: Kristallgrotte, **Kristallhallen** (neu)
  - Pilz: Pilzgrotte, **Sporenwald** (neu)
  - Lava: Lavahöhle, **Feuerschlund** (neu)
- Die Schatzkammer mit der Truhe liegt jetzt am Ende von Feuerschlund. Die Lavahöhle endet mit einem normalen Ausgang.
- Jedes Level führt in zwei Stufen nach unten, der Ausgang liegt 4 Kacheln tiefer als der Start. In `level.js` setzt `down(2, [ ... ])` einen Abschnitt samt allen folgenden 2 Kacheln tiefer.
- Auf dem Titelbild steht jetzt „8 LEVEL IN 4 HÖHLENWELTEN“ statt aller Levelnamen.
- In der Lavahöhle war eine Zeile 31 statt 30 Zeichen lang. Sie ist korrigiert.

## v1.0.9

**Spezial-Items**

- **Schild** (`S`): 8 Sekunden unverwundbar, Monster werden bei Berührung besiegt. Abgründe und Lava bleiben tödlich.
- **Doppelgold** (`D`): 12 Sekunden lang bringt jedes Goldnugget 100 statt 50 Punkte.
- Die Restzeit steht oben links im Bild und blinkt kurz vor dem Ende.
- Korrigiert: Der Edelstein im Abschnitt „Aufstieg“ von Erdhöhle und Lavahöhle war nicht erreichbar, weil die Decke jeden Sprung abgebrochen hat.

## Bis v1.0.8

- 4 Level (Erdhöhle, Kristallgrotte, Pilzgrotte, Lavahöhle) mit eigenen Farbwelten und Monstern
- Licht und Dunkelheit, Checkpoints, Highscore im Browser
- MIT-Lizenz, Link zum Online-Spiel, automatische ZIP-Releases über GitHub Actions
