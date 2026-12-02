# NULLMEILE · Protokoll JANUS — Clavis 2.1

Ein Roadtrip-Team von zwei bis acht Personen strandet auf einer ausgeschilderten Umleitung in Arizona. Draht im Geröll schneidet die Reifenflanke auf; das Dichtmittel des Mietvans reicht nicht. Die markierte Notrufstelle N9 ist die einzige erreichbare Hilfe. Ihre Hausleitung führt zu Nika Voss, einer eingeschlossenen Technikerin. Der gemeinsame Auftrag: die echte Nika identifizieren und den Außensender vom gestörten Versuchsnetz trennen.

## Darstellung und Bedienung

Zwanzig detailreiche Schauplätze mit festen Blickwinkeln. Die Darstellung kombiniert fotografische Kulissen, räumliche Bildbewegung, lokal animierte Maschinen und Lichtquellen, Partikel, Refraktion, Wetter und modellierte Geräte in der Nahansicht. Die Sequenzen laufen als lokale Echtzeitinszenierung mit Untertiteln und eigener Klangregie. Alle Bilddaten und Geräusche funktionieren offline.

Objekte, Türen oder das nächste Ziel anklicken. Die Kamera übernimmt Annäherung und Übergänge. Freies Umsehen und Laufen sind für das Spielen nicht erforderlich. Über den Stationsplan sind offene Bereiche erneut erreichbar. Der Weg zum Gerät zeigt dazwischenliegende Bereiche; jedes der acht Rätsel belegt eine eigene Sequenz. Zehn Seitenaufgaben im gleichen Raum gibt es nicht.

Die Filmsequenzen laufen automatisch. Anhalten, zur vorherigen Einstellung zurückkehren oder überspringen bleiben möglich. Wer zuerst fertig ist, wartet auf die übrigen Personen; die gemeinsame Spielzeit pausiert bis zur Freigabe aller. Beim Verlassen eines Browser-Tabs pausieren dessen Film und Klang. Die Filmtexte bleiben im gemeinsamen Feldbuch erhalten.

## Der Weg

| Abschnitt | Schauplätze | Gemeinsames System |
| --- | --- | --- |
| Die Panne | Umleitung, Servicepiste, Van, Notruftor, Station N9 | Notsender |
| Unter Arizona | Treppenhaus, Lastenlift, Druckschleuse, Wartungstrakt, Sensorsteg | Druckkreis; danach Sensorsteg |
| Der Vorfall | Depot, Versuchsarchiv, Kühlkreislauf, Gegenstromhalle | Originalbänder; danach Gegenstrom |
| Das Original | Pumpensteg, Ankerbrücke, Beobachtungskammer | Vier Ankerimpulse; danach Quellenvergleich |
| Der Rückweg | Abgeschirmte Warte, JANUS-Kern, Notausgang | Gemeinsamer Prüfkreis und Schlussentscheidung |

Die Umgebung verändert sich nach der Freigabe der Systeme. Die Turbine erhält Gegenstrom, Ankersegmente geben den Weg frei, Bedienbewegungen reagieren lokal und auf den anderen Geräten. Alle wichtigen Informationen sind auch ohne Ton verfügbar.

## Was Zusammenarbeit bedeutet

Pro Sequenz gibt es **ein gemeinsames System**, mit einem eigenen Bedienplatz für jede Person. Kleine, neu zusammengestellte Zweier- und Dreiertrupps dienen dem Austausch und besitzen private Funkkanäle. Der Funkschlüssel einer Person liegt bei einer anderen Person ihres Trupps. Später benötigt der gemeinsame Druckkreis alle Messgleichungen, der Sensorsteg alle Gefahrenkarten, das Archiv den Quellenvergleich und der Kern alle Messstreifen.

Die Spielleitung prüft die Beiträge gemeinsam. Eine Person kann keinen fremden Beitrag bestätigen. Private Messblätter und Lösungen erscheinen nicht im gemeinsamen Zustand. Der öffentliche Effektkanal teilt nur eine begrenzte Stellbewegung. Die Lösungen bleiben in der Spielleitung.

Die Schwierigkeit verändert Gesamtzeit, Impulsfenster und Hinweiskosten. Falsche gemeinsame Bestätigungen kosten zwanzig Sekunden. Ein misslungener Ankerimpuls setzt die Folge zurück; danach kann sie mit neuer gemeinsamer Bereitschaft erneut versucht werden.

## Entscheidungen und Sicherheit des Spielstands

Die Wahl über Nikas Transfer folgt **nach** dem Originalkanalvergleich. In der abgeschirmten Warte entscheidet ihr über die Beweiskopie. Am Kern braucht das Team Einstimmigkeit über das Trennverfahren. Rettung, Beweise und Verfahren verändern den Schluss. Auch ein abgebrochener oder zu langsamer Einsatz besitzt ein eigenes Ende.

Verbindungsabbrüche pausieren den Einsatz. Die zurückkehrende Person erhält denselben Bedienplatz. Die Spielleitung kann einen dauerhaft fehlenden Platz durch einen neu beigetretenen Gast ersetzen; alte Geräterevisionen verlieren dann ihre Gültigkeit. Ein alleiniger Start bleibt gesperrt.

## Darstellung einstellen

„Klang & Darstellung“ enthält Lautstärke, Musik, reduzierte Bewegung und Schreckmomente. Die Kamera bleibt geführt. Eine Computerstimme läuft nicht automatisch; lokales Vorlesen kann ausdrücklich eingeschaltet werden. Die Bedienfelder sind per Tastatur erreichbar. Die beschleunigte WebGL-Darstellung benötigt einen kompatiblen Browser.

## Ausprobieren

`Nullmeile-Teamprobe-starten.command` starten. Ein zweites Spielerfenster über die obere Leiste öffnen, getrennte Namen eintragen und in beiden Fenstern Bereitschaft erklären. Die lokale Probe verbindet Fenster desselben Browsers auf diesem Mac. Für mehrere Geräte die echte Einladung direkt aus Clavis verwenden.

Die separate Datei `vorschau/Nullmeile-Sichtprobe.html` ist eine Darstellungsprüfung mit allen Schauplätzen. Sie ersetzt keinen Teamdurchlauf. Die vollständige Übersicht und Installation stehen in `README.md`.

## Technische Orientierung

- `arizona.js`: Schauplätze, Geschichte, gemeinsame Freigaben, Abstimmungen, Zeit und private Zustellung.
- `arizona-logik.js`: deterministische, asymmetrische Aufgaben; der neue Verbundgenerator bedient beliebige Teamgrößen von zwei bis acht.
- `gaeste/arizona.js`: Bedienoberfläche, automatische Regie, geführte Ortsfolge und persönliche Geräte.
- `gaeste/arizona-3d.js`: räumliche Geräte, Kameras, Projektion, Geometrie, Partikel und Ressourcenverwaltung.
- `gaeste/arizona-szene.js`: detailreiche 2.5D-Sets, regionale Materialbewegung, Licht und Übergänge.
- `gaeste/arizona-erweiterung.js` / `arizona-material.js`: neue Kulissen und Materialatlas, eingebettet ohne externe Abrufe.

Alle bisherigen Clavis-Räume und NACHTAKTE bleiben Bestandteil desselben Plugins.
