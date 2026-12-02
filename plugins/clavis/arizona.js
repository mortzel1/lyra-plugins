'use strict';
/* NULLMEILE – der Host verteilt unterschiedliche Perspektiven und prüft echte Teambeiträge. */
const ClavisArizona = (() => {
    const VORLAGE = { "id": "v-nullmeile", "premium": "arizona", "nurTeam": true, "titel": "NULLMEILE – Protokoll JANUS", "welt": "labor", "alter": "ab14", "spieler": "2–8", "empfohlen": "schwer", "jumpscares": true, "stimmung": { "spannung": 10, "gefahr": 8, "spuk": 9, "grusel": 7 }, "anriss": "Eine Umleitung. Ein zerschnittener Reifen. Die einzige Notrufstelle führt zu einem Labor unter Arizona. Zwanzig detailreiche Schauplätze, ein gemeinsamer Weg hinaus.", "intro": "Holt Nika aus der Station. Trennt den Notsender vom Feld. Bleibt im Gespräch.", "szenen": [{ "titel": "Service Road 9", "stationen": [] }] };
    const ORTE = { "umleitung": { "name": "Die Umleitung", "sub": "Eine gesperrte Brücke. Der einzige Weg führt über die alte Servicepiste.", "kapitel": "I · Die Panne", "typ": "road", "breite": 18, "tiefe": 42, "index": 0, "x": 12, "y": 14, "vorher": null, "nachher": "strasse" }, "strasse": { "name": "Servicepiste 9", "sub": "Die Reifenspur endet im frischen Geröll.", "kapitel": "I · Die Panne", "typ": "road", "breite": 18, "tiefe": 36, "index": 1, "x": 31, "y": 14, "vorher": "umleitung", "nachher": "pannenplatz" }, "pannenplatz": { "name": "Der liegengebliebene Van", "sub": "Die Seitenwand ist aufgeschlitzt. Das Dichtmittel hilft hier nicht.", "kapitel": "I · Die Panne", "typ": "van", "breite": 22, "tiefe": 28, "index": 2, "x": 50, "y": 14, "vorher": "strasse", "nachher": "zugang" }, "zugang": { "name": "Das Notruftor", "sub": "NOTRUF N9 · 120 m. Endlich eine Richtung.", "kapitel": "I · Die Panne", "typ": "gate", "breite": 12, "tiefe": 25, "index": 3, "x": 69, "y": 14, "vorher": "pannenplatz", "nachher": "mast" }, "mast": { "name": "Station N9", "sub": "Der Notsender hat Strom. Seine Außenantenne bleibt stumm.", "kapitel": "I · Die Panne", "typ": "radio", "breite": 14, "tiefe": 20, "index": 4, "x": 88, "y": 14, "vorher": "zugang", "nachher": "treppe" }, "treppe": { "name": "Unter dem Sand", "sub": "Ein Kupferkabel führt vom Hausanschluss in die Tiefe.", "kapitel": "II · Unter Arizona", "typ": "stairs", "breite": 9, "tiefe": 22, "index": 5, "x": 12, "y": 37, "vorher": "mast", "nachher": "lift" }, "lift": { "name": "Lastenlift B", "sub": "Vierzehn Meter unter der Straße ist noch Licht.", "kapitel": "II · Unter Arizona", "typ": "lift", "breite": 10, "tiefe": 16, "index": 6, "x": 31, "y": 37, "vorher": "treppe", "nachher": "schleuse" }, "schleuse": { "name": "Die Druckschleuse", "sub": "Die Verriegelung schützt vor dem Feld, nicht vor euch.", "kapitel": "II · Unter Arizona", "typ": "pressure", "breite": 14, "tiefe": 21, "index": 7, "x": 50, "y": 37, "vorher": "lift", "nachher": "wartung" }, "wartung": { "name": "Wartungstrakt", "sub": "Luft zieht durch stillstehende Ventilatoren.", "kapitel": "II · Unter Arizona", "typ": "duct", "breite": 9, "tiefe": 28, "index": 8, "x": 69, "y": 37, "vorher": "schleuse", "nachher": "gang" }, "gang": { "name": "Sensorsteg", "sub": "Die Platten liegen über einem beschädigten Messfeld.", "kapitel": "II · Unter Arizona", "typ": "floor", "breite": 14, "tiefe": 24, "index": 9, "x": 88, "y": 37, "vorher": "wartung", "nachher": "depot" }, "depot": { "name": "Das verlassene Depot", "sub": "Die Evakuierung brach mitten im Packen ab.", "kapitel": "III · Der Vorfall", "typ": "store", "breite": 16, "tiefe": 22, "index": 10, "x": 12, "y": 60, "vorher": "gang", "nachher": "archiv" }, "archiv": { "name": "Versuchsarchiv", "sub": "Fünf Originalbänder. Eine manipulierte Zeitlinie.", "kapitel": "III · Der Vorfall", "typ": "archive", "breite": 18, "tiefe": 24, "index": 11, "x": 31, "y": 60, "vorher": "depot", "nachher": "kuehlung" }, "kuehlung": { "name": "Kühlkreislauf", "sub": "Kondenswasser tropft von Rohren, die immer kälter werden.", "kapitel": "III · Der Vorfall", "typ": "cooling", "breite": 10, "tiefe": 28, "index": 12, "x": 50, "y": 60, "vorher": "archiv", "nachher": "turbine" }, "turbine": { "name": "Gegenstromhalle", "sub": "Ein gemeinsamer Stromkreis. Jeder bedient einen Teil.", "kapitel": "III · Der Vorfall", "typ": "turbine", "breite": 22, "tiefe": 30, "index": 13, "x": 69, "y": 60, "vorher": "kuehlung", "nachher": "pumpensteg" }, "pumpensteg": { "name": "Über dem Rücklauf", "sub": "Unter dem Gitter läuft Wasser gegen die Strömung.", "kapitel": "IV · Das Original", "typ": "catwalk", "breite": 12, "tiefe": 30, "index": 14, "x": 88, "y": 60, "vorher": "turbine", "nachher": "quarantaene" }, "quarantaene": { "name": "Die Ankerbrücke", "sub": "Vier Sperrsegmente trennen euch vom Quarantänetrakt.", "kapitel": "IV · Das Original", "typ": "bridge", "breite": 16, "tiefe": 28, "index": 15, "x": 12, "y": 83, "vorher": "pumpensteg", "nachher": "beobachtung" }, "beobachtung": { "name": "Beobachtungskammer", "sub": "Acht Kamerabilder. Nur eines führt zur echten Nika.", "kapitel": "IV · Das Original", "typ": "monitors", "breite": 18, "tiefe": 22, "index": 16, "x": 31, "y": 83, "vorher": "quarantaene", "nachher": "funkwarte" }, "funkwarte": { "name": "Die abgeschirmte Warte", "sub": "Hier ist das Feld schwach. Ihr habt einen Moment zum Durchatmen.", "kapitel": "V · Der Rückweg", "typ": "safe", "breite": 16, "tiefe": 22, "index": 17, "x": 50, "y": 83, "vorher": "beobachtung", "nachher": "kern" }, "kern": { "name": "JANUS-Kern", "sub": "Der Notsender hängt noch immer am Versuchsnetz. Trennt ihn gemeinsam.", "kapitel": "V · Der Rückweg", "typ": "core", "breite": 24, "tiefe": 32, "index": 18, "x": 69, "y": 83, "vorher": "funkwarte", "nachher": "notausgang" }, "notausgang": { "name": "Schacht ins Freie", "sub": "Die Notleiter endet hinter dem Mast. Euer Van wartet noch.", "kapitel": "V · Der Rückweg", "typ": "exit", "breite": 12, "tiefe": 24, "index": 19, "x": 88, "y": 83, "vorher": "kern", "nachher": null } };
    const AUFGABEN = [
        { id: 'funk', ort: 'mast', titel: 'Ein Notruf in Teilen', text: 'Schaltet gemeinsam den einen Notsender frei. Eure Empfangszeichen und die Schlüssel eines anderen Bedienplatzes müssen zusammenfinden.', effekt: 'funk' },
        { id: 'schleuse', ort: 'schleuse', titel: 'Der gemeinsame Druck', text: 'Keine Person hat alle Messwerte. Stellt eure eigenen Ventile so ein, dass alle Bedingungen zugleich gelten.', effekt: 'druck' },
        { id: 'gang', ort: 'gang', titel: 'Die unsichtbaren Felder', text: 'Eure Sensoren erkennen verschiedene Gefahren. Nur die gemeinsame Karte führt hindurch.', effekt: 'schritte' },
        { id: 'echo', ort: 'archiv', titel: 'Ein Experiment ohne Uhr', text: 'Ordnet fünf Aufnahmen mit den Beobachtungen aller Archivspuren.', effekt: 'band' },
        { id: 'strom', ort: 'turbine', titel: 'Fremde Zielwerte', text: 'Die Zielwerte deiner Stellglieder liegen auf einem anderen Bildschirm.', effekt: 'strom' },
        { id: 'anker', ort: 'quarantaene', titel: 'Vier Impulse Wirklichkeit', text: 'Vier Impulse, mehrere Anker. Gebt die Folge weiter und haltet den Übergang gemeinsam stabil.', effekt: 'anker' },
        { id: 'zeugen', ort: 'beobachtung', titel: 'Wer spricht dort wirklich?', text: 'Vergleicht eure unabhängigen Beobachtungen. Bestätigt gemeinsam das einzige echte Signal.', effekt: 'intercom' },
        { id: 'nullpunkt', ort: 'kern', titel: 'Unsere gemeinsame Kontur', text: 'Ein Messstreifen pro Person. Kein Streifen lässt sich ersetzen. Bestätigt die Kontur gemeinsam.', effekt: 'nullpunkt' }
    ];
    const FUNDE = { "umleitung": [["Brückensperre", "Hochwasserschaden an der State Route. Das amtliche Umleitungsschild verweist auf Service Road 9. Genau deshalb seid ihr auf dieser Straße."], ["Alte Wegkarte", "Die Karte nennt ASTER N9 als öffentliche Notrufstelle. Der Sendemast liegt direkt an der Servicepiste."]], "strasse": [["Frisches Geröll", "In der rechten Fahrspur liegt zerrissener Weidedraht. Die Reifenflanke hat daran einen tiefen Schnitt bekommen. Kein Ersatzrad im Mietvan; nur ein Dichtmittelset unter dem Sitz."], ["Das Funkloch", "Die Handys haben seit der Schlucht kein Netz. Keine mysteriöse Nachricht erreicht sie. Hilfe verspricht nur der markierte Notsender."]], "pannenplatz": [["Geöffnete Motorhaube", "Motor und Tank sind in Ordnung. Weiterfahren auf der zerschnittenen Reifenflanke würde den Van endgültig lahmlegen. Ihr sichert den Wagen und sucht die Notrufstelle."], ["Warnblinker", "Das rote Licht im Staub gehört zu eurem Van. Der Mast blinkt weiß. Merkt euch den Unterschied; später verwendet JANUS vertraute Bilder."]], "zugang": [["Notrufschild", "N9 · SERVICE / EMERGENCY. Das Tor ist nicht verschlossen. Eine unterbrochene Außenleitung ist mit rotem Band markiert."], ["Evakuierungsliste", "ASTER hat den Betrieb heute um 17:26 evakuiert. Ein Eintrag fehlt bei den Rückmeldungen: NIKA VOSS, Feldtechnik."]], "mast": [["Hausleitung", "Der Lautsprecher ist über Kupferdraht mit dem Labor verbunden. Nikas Stimme kommt von unten. Der Satellitensender braucht dagegen ein Signal von allen unabhängigen Messplätzen."], ["Sicherheitsregel 1", "A-0 reproduziert einzelne aufgezeichnete Wahrnehmungen, einschließlich Stimmen. Ein überzeugendes Bild ist deshalb kein Beweis."]], "treppe": [["Der Kabelweg", "Der Hausanschluss läuft nach unten, die Satellitenleitung zurück nach oben. Der Notruf wartet in einem lokalen Puffer; erst nach Netztrennung kann er die Station sicher verlassen."], ["Schritt im Beton", "Ein zweites Paar Schritte klingt aus dem Treppenauge. Du bleibst stehen. Es macht noch einen Schritt. Im Staub liegt keine zweite Spur."]], "lift": [["Wartungsanzeige", "EBENE −2 · 14 m. Die Druckschleuse ist bei Feldalarm verriegelt. Ihre unabhängigen Manometer lassen sich gemeinsam abgleichen."], ["Sicherheitsregel 2", "Sensoren mit verschiedenen Blickrichtungen erfassen verschiedene Störungen. Nur ihr Vergleich ergibt einen sicheren Weg. Eine gemeinsame Kamera ersetzt die getrennten Messplätze nicht."]], "schleuse": [["Die echte Nika", "„Ich habe die Turbine beim Alarm abgeschaltet. Seitdem bleibt meine Quarantänetür zu. Trennt das Feld vom Notsender. Dann können wir alle raus.“ Die Stimme kommt über das Hauskabel."], ["Handabdruck", "Am Glas wandert ein beschlagener Abdruck einen Moment vor deiner eigenen Hand. Die Station spielt Beobachtungen ab. Sie kann sich irren."]], "wartung": [["Der liegengebliebene Wagen", "Werkzeug liegt neben einem offenen Lüfter. Das Team hatte keine Zeit aufzuräumen. Aus einem nicht angeschlossenen Hörer kommt ein kurzes Lachen."], ["Kreidepfeil", "ARCHIV →. Dort liegen die Originalbänder des Vorfalls. Der Sensorsteg davor muss mit allen Gefahrenkarten freigegeben werden."]], "gang": [["Sensorplatten", "Jeder Sensor erkennt einen anderen Teil der instabilen Felder. Erst eure vereinten Warnungen beschreiben den sicheren Weg. Der Steg fährt erst nach gemeinsamer Prüfung aus."], ["Nikas Werkzeug", "Ein Werkzeugkoffer steht jenseits der Platten. Daneben ein Ausweis: Nika Voss · Feldtechnik. Kein abgelaufenes Datum, kein Zeitsprung. Ein Mensch wartet auf Rettung."]], "depot": [["Abgebrochene Evakuierung", "Kisten stehen offen, eine Kaffeetasse ist umgekippt. Eine Handschrift am Regal: „Nicht die freundliche Ansage abspielen. Die echte Leitung knackt.“"], ["Sicherheitsregel 3", "Unabhängig bestätigte Messungen begrenzen die Reproduktion. Mit dem gemeinsamen Prüfkreis lässt sich A-0 isolieren. Einzelbedienung bleibt gesperrt."]], "archiv": [["Was JANUS wirklich tut", "A-0 ist ein unbekanntes Feld. Es rekonstruiert Wahrnehmungen aus den angeschlossenen Aufnahmen und ergänzt plausible nächste Sekunden. Das ist keine freie Zeitreise. Mit der Außenleitung verbunden könnte es gefälschte Notrufe senden."], ["Der Grund des Alarms", "Ein automatischer Test verband Beobachtungsnetz und Notrufsender. Die Anlage spielte eine Evakuierungsstimme ein, bevor jemand gesprochen hatte. Nika trennte die Turbine. Damit stoppte sie die Ausbreitung und schloss sich ein."]], "kuehlung": [["Eis am warmen Rohr", "Die Temperaturanzeige sagt 22 Grad. Deine Hand bleibt am Geländer. Am Rohr wächst Eis. Auch Anzeigen sind eine Perspektive; die getrennten Kalibrierblätter gelten weiter."], ["Die sichere Reihenfolge", "Erst Gegenstrom, dann Ankerbrücke, dann Originalkanal bestimmen. Erst danach kann Nika gefahrlos aus der Quarantäne geholt werden."]], "turbine": [["Kopplung", "Jeder Regler verändert die eigene Anzeige und die rechts daneben. Die Zielwerte liegen absichtlich auf einem anderen Messplatz. Ein gemeinsamer Abgleich bringt die mechanische Turbine wirklich in Bewegung."], ["Nikas Plan", "Der Gegenstrom versorgt die Sperrsegmente, ohne das Feld zu verstärken. Die Ankerbrücke führt zur Beobachtung, danach zur abgeschirmten Funkwarte und zum Kern."]], "pumpensteg": [["Rücklauf", "Auf dem Wasser läuft ein zweiter Steg mit. Sobald du zur Seite gehst, verschwindet er. Das echte Geländer bleibt kalt und fest."], ["Fluchtweg", "Der Notausgang hinter dem Kern ist drucklos. Die Leiter öffnet erst, wenn der Notsender vom Feld getrennt ist."]], "quarantaene": [["Vier Sperrsegmente", "Die Fremdfolgen dienen als Kreuzprüfung. Jede Person bekommt die Folge eines anderen Ankers. Nur vier richtig bestätigte Impulse schließen die Brücke."], ["Hinter der Scheibe", "Eine Frau hebt langsam eine orangefarbene Wartungslampe. Auf den Monitoren hebt dieselbe Frau sie in unterschiedlichen Momenten. Wartet auf den Quellenvergleich."]], "beobachtung": [["Acht Leitungen", "Sieben Signale laufen durch den JANUS-Puffer, eines direkt aus der Quarantäne. Zeitanker, Schattenrichtung und Kondensat unterscheiden das Original. Die Stimme allein tut es nicht."], ["Rettungsfreigabe", "Nach dem Vergleich könnt ihr die echte Schleuse öffnen. Der Transfer in die abgeschirmte Warte dauert 45 Sekunden. Wer den Alarm nicht riskiert, kann Nika dort lassen; die Entscheidung gehört dem ganzen Team."]], "funkwarte": [["Eine Minute Ruhe", "Dicke Abschirmung, warme Notbeleuchtung, Wasserkanister. Hier kann die Leitstelle nur noch über das echte Kabel sprechen. Besprecht den letzten Schritt."], ["Das Beweisarchiv", "Eine saubere Kopie der Versuchsbänder kostet 60 Sekunden. Ihr könnt stattdessen den Datenpuffer löschen. Beides stoppt nicht das Feld; dazu müsst ihr noch den Kern trennen."]], "kern": [["Gemeinsamer Prüfkreis", "Jeder unabhängige Messstreifen trägt vier Spalten bei. Erst die gemeinsame Kontur erlaubt das Trennen. Kein einzelner Bedienplatz kann eine andere Person bestätigen."], ["Drei Ausgänge der Entscheidung", "Hart trennen: Feld und Sender aus. Sofort senden: schneller Notruf, aber der noch gekoppelte Puffer kann falsche Stimmen nach draußen tragen. Kalt sichern: Feld in isoliertem Speicher erhalten, Sender mechanisch trennen."]], "notausgang": [["Die Leiter", "Staub fällt ins erste Tageslicht. Draußen steht euer gesicherter Van. Der Reifen ist noch platt. Über dem Mast blinkt endlich die bestätigte Satellitenverbindung."], ["An der Straße", "Der Notruf nennt eure echten Koordinaten. Eine Rettung ist unterwegs. Hinter euch schließt eine schwere Stahltür."]] };
    const SZENEN = { "intro": { "titel": "Service Road 9", "zeilen": [{ "titel": "18:42 · Eine echte Umleitung", "text": "Die Brücke ist gesperrt. Das Schild schickt euch auf die alte Servicepiste. Noch 142 Meilen bis zum nächsten Ort.", "ort": "umleitung", "effekt": "radio", "bild": "fahrt", "dauer": 10 }, { "titel": "Draht im Geröll", "text": "Ein metallischer Schlag. Der Van zieht nach rechts. Ihr bremst im Staub bis zum Stillstand.", "ort": "strasse", "effekt": "reifen", "bild": "reifen", "dauer": 8 }, { "titel": "Hier geht es nicht weiter", "text": "Die Reifenflanke ist zerrissen. Im Mietvan liegt nur Dichtmittel. Eure Handys zeigen seit der Schlucht kein Netz.", "ort": "pannenplatz", "effekt": "wind", "bild": "van", "dauer": 10 }, { "titel": "NOTRUF N9 · 120 m", "text": "Hinter dem Zaun blinkt eine Serviceleuchte. Ein ausgeschilderter Notsender. Ihr sichert den Van und geht zum Tor.", "ort": "zugang", "effekt": "schritte", "bild": "tor", "dauer": 9 }, { "titel": "Eine Stimme aus der Hausleitung", "text": "„Hier Nika Voss. Ich sitze unten fest. Der Außensender hängt am Versuchsnetz. Bitte hört genau zu.“", "ort": "mast", "effekt": "intercom", "bild": "pult", "dauer": 10 }, { "titel": "Ein gemeinsames Ziel", "text": "Bringt den Notsender frei. Findet die echte Nika. Der Sender verlangt getrennte Messplätze: Eure Informationen müssen zusammenpassen.", "ort": "mast", "effekt": "funk", "bild": "mast", "dauer": 10 }] }, "funk": { "titel": "Der Notruf bleibt im Puffer", "zeilen": [{ "titel": "Empfang bestätigt", "text": "Der Mast fährt aus. Eine Satellitenverbindung blinkt kurz auf — dann: FELDNETZ GEKOPPELT. Der Notruf wartet im Puffer.", "ort": "mast", "effekt": "strom", "bild": "mast", "dauer": 8 }, { "titel": "Vierzehn Meter tiefer", "text": "„Die Haupttrennung ist unten“, sagt Nika. Im Treppenhaus springt Licht an. Der Lastenlift fährt zur Schleuse.", "ort": "lift", "effekt": "aufzug", "bild": "abstieg", "dauer": 10 }] }, "schleuse": { "titel": "Das zweite Paar Schritte", "zeilen": [{ "titel": "Druck ausgeglichen", "text": "Die schwere Tür zieht sich zurück. Im Glas hebt sich eine Hand, bevor jemand von euch die eigene bewegt.", "ort": "schleuse", "effekt": "druck", "bild": "tuer", "dauer": 8 }, { "titel": "Nicht alles, was ihr seht", "text": "„Es wiederholt Aufnahmen“, sagt Nika. „Vergleicht eure Sensoren. Einzelne Bilder können stimmen und trotzdem falsch führen.“", "ort": "wartung", "effekt": "schritte", "bild": "flucht", "dauer": 9 }] }, "gang": { "titel": "Die Station erinnert sich", "zeilen": [{ "titel": "Der Steg trägt", "text": "Die Bodenplatten schieben sich zu einem sicheren Weg zusammen. Darunter zieht sich ein schwarzer Schatten gegen den Staub.", "ort": "gang", "effekt": "anker", "bild": "boden", "dauer": 8 }, { "titel": "Die abgebrochene Evakuierung", "text": "Im Depot warten offene Kisten. Das Archiv dahinter besitzt die unveränderten Aufnahmen des Vorfalls.", "ort": "depot", "effekt": "band", "bild": "akte", "dauer": 9 }] }, "echo": { "titel": "Die Lüge der Leitstelle", "zeilen": [{ "titel": "17:26 · Der erste falsche Notruf", "text": "Die Bänder passen zusammen: JANUS ergänzte eine Evakuierungsansage. Niemand hatte sie gesprochen. Nika kappte die Versorgung.", "ort": "archiv", "effekt": "band", "bild": "monitor", "dauer": 10 }, { "titel": "Deshalb sitzt sie fest", "text": "Ohne Turbine bleibt ihre Quarantäne verriegelt. Startet den getrennten Gegenstrom. Danach führt euch die Ankerbrücke zu den Originalleitungen.", "ort": "kuehlung", "effekt": "strom", "bild": "flucht", "dauer": 10 }] }, "strom": { "titel": "Gegenstrom", "zeilen": [{ "titel": "Die Halle erwacht", "text": "Die Turbinen laufen gegeneinander an. Lampen flammen auf. Der Rücklauf steigt, während der Antrieb der Ankerbrücke einrastet.", "ort": "turbine", "effekt": "strom", "bild": "rotor", "dauer": 9 }, { "titel": "Eine Stimme zu viel", "text": "„Öffnet meine Tür“, sagt die Leitung. Dann dieselbe Stimme, viel leiser: „Noch nicht. Prüft zuerst, welcher Kanal wirklich bei mir endet.“", "ort": "pumpensteg", "effekt": "intercom", "bild": "bruecke", "dauer": 9 }] }, "anker": { "titel": "Jenseits der Brücke", "zeilen": [{ "titel": "Vier Segmente, ein Weg", "text": "Die letzten Sperren fahren ein. Hinter dem Quarantäneglas hebt eine Frau ihre orangefarbene Lampe. Auf den Monitoren hebt sie sie sieben weitere Male.", "ort": "quarantaene", "effekt": "anker", "bild": "bruecke", "dauer": 10 }, { "titel": "Das Original finden", "text": "Die echte Nika wartet noch. Vergleicht nun alle unabhängigen Merkmale, bevor ihr eine Tür öffnet.", "ort": "beobachtung", "effekt": "intercom", "bild": "monitor", "dauer": 8 }] }, "zeugen": { "titel": "Die echte Leitung", "zeilen": [{ "titel": "Sieben Kanäle verstummen", "text": "Euer Quellenvergleich isoliert das Original. „Danke“, sagt Nika. Auf den sieben anderen Bildschirmen lächelt sie noch eine Sekunde weiter.", "ort": "beobachtung", "effekt": "riss", "bild": "monitor", "dauer": 9 }, { "titel": "Ein Raum ohne Echo", "text": "Die abgeschirmte Warte ist sicher. Entscheidet über Nikas Transfer. Danach bleibt der Kern: Trennt den echten Sender vom Versuchsnetz.", "ort": "funkwarte", "effekt": "tuer", "bild": "ruhe", "dauer": 10 }] }, "nullpunkt": { "titel": "Der letzte gemeinsame Schritt", "zeilen": [{ "titel": "Prüfkreis geschlossen", "text": "Alle Messplätze bestätigen dieselbe Kontur. Die Halteringe öffnen sich. Ihr könnt Feld und Außensender jetzt kontrolliert trennen.", "ort": "kern", "effekt": "nullpunkt", "bild": "kern", "dauer": 9 }, { "titel": "Was ihr nach draußen lasst", "text": "Hart trennen, sofort senden oder kalt sichern. Der technische Weg ist offen. Die Verantwortung für die letzte Entscheidung teilt ihr.", "ort": "kern", "effekt": "herz", "bild": "kern", "dauer": 9 }] } };
    const ZEUGNISSE = ["Der Van blinkt rot. Der Mast blinkt weiß.", "Die Stimme im Hörer kommt über Kupferdraht.", "Beim Stehenbleiben klingt noch ein zweiter Schritt.", "Die Quarantänelampe ist orange.", "Im Depot steht eine frische Kaffeetasse.", "Das Notrufschild nennt N9 ausdrücklich.", "Das Evakuierungsdatum ist heute.", "Die Turbine steht seit dem Alarm still."];
    const HINWEISE = {
        funk: ['Jeder Empfang zeigt zwei Zeichen. Der passende Schlüssel liegt bei einer anderen Person eures Trupps.', 'Nennt die Zeichen in der angezeigten Reihenfolge. Die Person mit eurem Schlüssel übersetzt sie in zwei Ziffern.', 'Jede Person gibt ihren eigenen zweistelligen Empfangscode ein. Erst alle Eingänge zusammen schalten den einen Sender frei.'],
        schleuse: ['Sammelt die Summe aller Drücke und die Differenzen benachbarter Ventile.', 'Drückt jeden Druck durch A aus: B = A minus (A−B), danach C entsprechend. Setzt alles in die Gesamtsumme ein.', 'Teilt nach dem Zusammenfassen durch die Anzahl der Ventile. Kontrolliert danach jede Differenz und die Summe.'],
        gang: ['Tragt die roten Felder ALLER Sensoren auf derselben Karte zusammen.', 'Die sicheren Felder bilden einen zusammenhängenden Weg von 1 nach 16. Diagonale Schritte sind nicht erlaubt.', 'Ein vollständiger Weg hat sieben Felder einschließlich Start und Ziel. Jede Person bestätigt genau dieselbe Route.'],
        echo: ['Sammelt zunächst alle Aussagen. „Vor“ bedeutet nicht unmittelbar davor.', 'Probiert die fünf Positionen durch und streicht jede Reihenfolge, die auch nur eine Aussage verletzt.', 'Es gibt genau eine Reihenfolge. Jedes Teammitglied muss die fünf Karten auf seinem Gerät genauso anordnen.'],
        strom: ['Fragt nach den Zielwerten eurer eigenen Stellglieder. Euer Blatt erklärt andere Stellglieder.', 'Geht von links nach rechts vor. Ziel minus Ausgangswert minus vorherige Drehung ergibt die benötigte eigene Drehung.', 'Rechnet modulo 5: Ein negatives Ergebnis erhält so oft +5, bis es zwischen 0 und 4 liegt. Das letzte Stellglied hat keinen rechten Nachbarn.'],
        anker: ['Lest die Überschrift eures privaten Blattes: Die Folge gehört einer ANDEREN Person.', 'Gebt alle vier Zeichen vor dem Start weiter. Dann melden alle Bereitschaft und bestätigen pro Impuls das eigene Zeichen.', 'Das Zeitfenster gilt pro Impuls, nicht für alle vier zusammen. Nach einem Fehlschlag könnt ihr die gesamte Folge mit neuer Bereitschaft wiederholen.'],
        zeugen: ['Jede Person besitzt echte Merkmale. Kein Merkmal darf ignoriert werden.', 'Vergleicht bei allen acht Kanälen Zeitanker, Schattenrichtung und Kondensat. Ein Widerspruch schließt den Kanal aus.', 'Genau ein Kanal erfüllt die Kombination aller unabhängigen Merkmale. Alle wählen denselben Kanal.'],
        nullpunkt: ['Lest die vier Ziffern jedes Messstreifens spaltenweise vor.', 'Addiert nur die erste Spalte aller Personen für die erste Codeziffer. Dann die zweite, dritte und vierte Spalte.', 'Behaltet von jeder Summe nur die letzte Ziffer. Führt jeden Referenzplatz genau einmal auf; jede Person bestätigt denselben vierstelligen Code.']
    };
    const clone = x => JSON.parse(JSON.stringify(x));
    function bauen(entwurf, stufe = 'schwer', seed = Date.now()) {
        if (!Clavis.STUFEN[stufe])
            stufe = 'schwer';
        return { oeffentlich: { premium: 'arizona', nurTeam: true, titel: VORLAGE.titel, welt: 'labor', alter: 'ab14', stufe, minuten: ({ leicht: 95, mittel: 85, schwer: 72, experte: 60 })[stufe], minSpieler: 2, maxSpieler: 8, orte: ORTE, aufgaben: AUFGABEN, funde: FUNDE, stationen: Object.fromEntries(AUFGABEN.map((a, i) => [a.id, { ...a, index: i, mech: 'arizona_' + a.id }])), echtzeit3d: true, festeKamera: true, route: Object.keys(ORTE), szenen: AUFGABEN.map(a => ({ titel: a.titel, stationen: [a.id] })), stimmung: VORLAGE.stimmung, schreck: { standard: entwurf.jumpscares !== false, staerke: 6 }, hinweisKosten: ({ leicht: 25, mittel: 40, schwer: 55, experte: 75 })[stufe] }, geheim: { seed, runden: {} }, ersetzt: [] };
    }
    function erstellen(gebaut, { senden, beiEnde, jetzt = Date.now, intervall = setInterval, aufheben = clearInterval }) {
        const R = gebaut.oeffentlich, G = gebaut.geheim;
        const L = { phase: 'lobby', host: null, personen: new Map(), roster: [], bereit: {}, stage: 0, gruppen: [], rev: 0, seq: 0, start: null, pauseSeit: null, pauseSum: 0, manuell: false, scene: null, vote: null, wahl: {}, geloest: {}, journal: [], chat: [], strafe: 0, ende: null, momente: new Set(), versuche: 0, hinweiseGesamt: 0 };
        let tick, gestoppt = false;
        const last = new Map();
        const teilnehmer = () => L.roster.map(id => L.personen.get(id)).filter(Boolean);
        const fehlen = () => L.phase === 'spiel' ? teilnehmer().filter(p => !p.da) : [];
        const pausen = () => [L.scene ? 'Filmszene' : null, L.manuell ? 'Teampause' : null, fehlen().length ? 'Verbindung fehlt' : null].filter(Boolean);
        function syncPause() {
            const stop = L.phase === 'spiel' && pausen().length > 0;
            if (stop && L.pauseSeit === null)
                L.pauseSeit = jetzt();
            else if (!stop && L.pauseSeit !== null) {
                L.pauseSum += jetzt() - L.pauseSeit;
                L.pauseSeit = null;
            }
        }
        const rest = () => Math.max(0, R.minuten * 60000 - (L.start === null ? 0 : (L.pauseSeit ?? jetzt()) - L.start - L.pauseSum) - L.strafe * 1000);
        const notiz = (titel, text, art = 'fund') => L.journal.push({ id: ++L.seq, titel, text, art });
        const gruppeVon = id => L.gruppen.find(g => g.ids.includes(id));
        function stand() { return clone({ typ: 'stand', phase: L.phase, restMs: rest(), geloest: L.geloest, hinweise: {}, wort: [], spieler: [...L.personen.values()].filter(p => p.da).map(p => ({ id: p.id, name: p.name })), arizona: { seq: ++L.seq, serverZeit: jetzt(), stage: L.stage, roster: teilnehmer().map(p => ({ id: p.id, name: p.name, da: p.da })), bereit: L.bereit, pausen: pausen(), scene: L.scene, vote: L.vote, wahl: L.wahl, journal: L.journal, chat: L.chat.slice(-20), gruppen: L.gruppen.map(g => ({ id: g.id, ids: g.ids, namen: g.ids.map(id => L.personen.get(id).name), fertig: g.fertig, abgegeben: Object.keys(g.abgaben), bereit: Object.keys(g.bereit), impuls: g.impuls, bis: g.bis, hinweise: g.hinweise, versuche: g.versuche })), fehlen: fehlen().map(p => ({ id: p.id, name: p.name })), spaet: [...L.personen.values()].filter(p => p.da && !L.roster.includes(p.id)).map(p => ({ id: p.id, name: p.name })), strafe: L.strafe, trupps: (L.trupps || []).map(t => ({ id: t.id, ids: t.ids })), freigegeben: Object.keys(ORTE).slice(0, (L.stage >= 8 ? 19 : ORTE[AUFGABEN[L.stage].ort].index) + 1), positionen: L.positionen || {}, geraet: L.geraet || {} } }); }
        function privat(id) { const p = L.personen.get(id), g = gruppeVon(id), rolle = g?.ids.indexOf(id), q = g ? G.runden[g.id] : null; return clone({ typ: 'arizona_priv', an: id, seq: L.seq, rev: L.rev, stage: L.stage, zeuge: ZEUGNISSE[Math.max(0, L.roster.indexOf(id)) % ZEUGNISSE.length], daten: g ? { gruppe: g.id, p: q.p, ...q.privat[rolle], eigeneAbgabe: g.abgaben[id] ?? null, trupp: (L.trupps || []).find(t => t.ids.includes(id))?.ids || [], chat: ((L.trupps || []).find(t => t.ids.includes(id))?.chat || []).slice(-16) } : null, zuschauer: L.phase === 'spiel' && !L.roster.includes(id) }); }
        function melden(personal = false) {
            if (gestoppt)
                return;
            syncPause();
            senden(stand(), null, !personal);
            if (personal)
                for (const p of L.personen.values())
                    if (p.da)
                        senden(privat(p.id), p.id);
        }
        function scene(id) {
            if (!SZENEN[id])
                return;
            L.scene = { ...clone(SZENEN[id]), id: id + ':' + (++L.seq), bestaetigt: [] };
            notiz(L.scene.titel, L.scene.zeilen.map(z => z.titel + '\n' + z.text).join('\n\n'), 'szene');
            syncPause();
        }
        function setup(stage) {
            L.stage = stage;
            L.geraet = {};
            if (L.roster.length)
                L.positionen = Object.fromEntries(L.roster.map(id => [id, ["mast", "treppe", "wartung", "depot", "kuehlung", "pumpensteg", "quarantaene", "funkwarte", "kern"][stage]]));
            L.rev++;
            L.gruppen = [];
            L.trupps = ClavisArizonaLogik.gruppen(L.roster, G.seed ^ Math.imul(stage + 1, 0x45d9f3b) ^ L.rev).map((ids, i) => ({ id: "t" + L.rev + "-" + i, ids, chat: [] }));
            if (stage >= AUFGABEN.length)
                return;
            const ids = [L.roster.slice()];
            ids.forEach((team, i) => { const id = 'j' + stage + '-' + L.rev + '-' + i; L.gruppen.push({ id, ids: team, fertig: false, abgaben: {}, bereit: {}, impuls: 0, bis: null, hinweise: [], chat: [], versuche: 0 }); G.runden[id] = ClavisArizonaLogik.sequenz(AUFGABEN[stage].id, team.map(id => L.personen.get(id)), G.seed ^ Math.imul(stage + 5, 73471) ^ Math.imul(i + 7, 23497), R.stufe, L.trupps.map(t => t.ids)); });
        }
        function abstimmung(key) { const def = { nika: { titel: 'Die echte Nika ist gefunden', text: 'Der geprüfte Kanal öffnet Nikas echte Schleuse. Der sichere Transfer in die abgeschirmte Warte dauert 45 Sekunden. Lasst ihr die Tür zu, bleibt sie dort, während ihr den Kern trennt. Alle stimmen ab; eine Mehrheit entscheidet. Bei Gleichstand müsst ihr euch einigen.', optionen: [['retten', 'Nika befreien', '45 Sekunden. Sie verlässt ihre Referenzposition.'], ['halten', 'Tür geschlossen lassen', 'Nika bleibt im Quarantänetrakt.']] }, daten: { titel: 'Welche Spur bleibt?', text: 'Ihr seid in der abgeschirmten Warte. Eine saubere Kopie der Versuchsbänder kostet 60 Sekunden. Löschen verhindert, dass der gekoppelte Puffer diese Aufnahmen später verwendet. Alle stimmen ab; eine Mehrheit entscheidet.', optionen: [['sichern', 'Aufnahmen sichern', '60 Sekunden. Beweise verlassen die Station.'], ['loeschen', 'Archiv löschen', 'Der Aufzeichnungspuffer wird geleert.']] }, finale: { titel: 'Welche Verbindung bleibt offen?', text: 'Diese Entscheidung verlangt Einstimmigkeit. Jede Person muss selbst wählen. Ihr könnt eure Stimme ändern, bis ihr alle derselben Möglichkeit zustimmt.', optionen: [['versiegeln', 'Hart trennen', 'Feld aus. Sender frei. Die Versuchsanlage bleibt versiegelt.'], ['oeffnen', 'Notruf sofort senden', 'Schneller Kontakt, aber der Puffer hängt noch am Feld. Er kann falsche Stimmen mitsenden.'], ['uebernehmen', 'Kalt sichern', 'Sender mechanisch trennen, Feld im isolierten Speicher erhalten. Beweise bleiben untersuchtbar.']] } }[key]; L.vote = { key, ...def, stimmen: {}, einstimmig: key === 'finale' }; }
        function ende(geschafft, grund = 'zeit') {
            if (gestoppt || L.ende)
                return;
            aufheben(tick);
            const w = L.wahl;
            let titel, text, nach;
            if (!geschafft) {
                titel = 'Der nächste Versuch';
                text = 'Die Feldgrenze erreicht die Senderleitung, bevor ihr sie trennen könnt. Notlichter erlöschen der Reihe nach. Die Schutzschotten schließen; ihr sitzt im abgeschirmten Trakt fest. Draußen blinkt euer Van weiter.';
                nach = grund === 'aufgegeben' ? 'Ihr habt den Einsatz abgebrochen. Die Station wartet auf ein neues Team.' : 'Auf dem Notsender erscheint eine fremde Stimme: „Hier ist alles in Ordnung.“ Euer echter Hilferuf bleibt im Puffer. Ihr habt die Station nicht rechtzeitig freibekommen.';
            }
            else if (w.finale === 'versiegeln') {
                titel = w.nika === 'retten' ? 'Ein Morgen ohne Aufnahme' : 'Die Straße und das Glas';
                text = 'Die Halteringe bremsen ab. Der Kern wird dunkel. Zum ersten Mal folgt das Echo euren Schritten. Der Sender quittiert euren echten Hilferuf. Die Notleiter entriegelt, oben wartet die Straße.';
                nach = (w.nika === 'retten' ? 'Nika steigt mit euch ins Morgenlicht. ' : 'Ihr erreicht die Straße; Nika bleibt hinter der Quarantänetür zurück. Ihr gebt ihren Standort an die Rettung weiter. ') + 'Der Reifen ist noch platt. Hilfe ist unterwegs. ' + (w.daten === 'sichern' ? 'Die gesicherten Originalbänder belegen den Vorfall.' : 'Der Datenpuffer ist leer; eure gemeinsamen Beobachtungen bleiben.');
            }
            else if (w.finale === 'oeffnen') {
                titel = 'Eine Stimme zu viel';
                text = 'Der Satellitensender bestätigt den Notruf. Für einen Moment atmet ihr auf. Dann spricht dieselbe Stimme auf der Rückleitung: eure Koordinaten, ein anderer Name. Der Puffer hat das Feld mit nach draußen getragen.';
                nach = 'Ihr entkommt durch den Notausgang. Euer Van steht noch im Staub. Zwei Rettungsstellen melden sich gleichzeitig. Beide behaupten, die echte zu sein. Ihr müsst wieder vergleichen. ' + (w.nika === 'retten' ? 'Nika ist bei euch.' : 'Nika bleibt im Quarantänetrakt.');
            }
            else {
                titel = 'Was im Dunkeln bleibt';
                text = 'Die mechanische Trennung fällt. Das Feld schrumpft in den abgeschirmten Speicher. Der Sender ist frei, der Kern bleibt als schwaches blaues Licht hinter Stahl zurück. Euer Hilferuf erreicht die Leitstelle.';
                nach = (w.nika === 'retten' ? 'Nika kommt mit euch hinaus. ' : 'Ihr nennt der Leitstelle Nikas verbliebenen Standort. ') + 'Hilfe fährt zu eurem liegengebliebenen Van. Im Labor bleibt ein versiegelter Speicher zurück. Die Originaldaten ' + (w.daten === 'sichern' ? 'liegen als Beweis bei euch.' : 'sind gelöscht. Nur der unbekannte Kern bleibt.');
            }
            L.ende = { geschafft, grund, zeit: Math.max(0, R.minuten * 60000 - rest()), sterne: geschafft ? 1 + (w.finale === 'versiegeln' ? 1 : 0) + (w.finale === 'versiegeln' && w.nika === 'retten' ? 1 : 0) : 0, hinweise: L.hinweiseGesamt, geloest: Object.keys(L.geloest).length, stationen: 8, wort: '', arizona: { titel, text, nach, wahl: clone(w), personen: teilnehmer().map(p => p.name) } };
            L.phase = 'ende';
            senden({ typ: 'ende', ergebnis: clone(L.ende) });
            beiEnde?.(clone(L.ende));
        }
        function next(g) {
            g.fertig = true;
            g.bis = null;
            notiz('Gruppe ' + (L.gruppen.indexOf(g) + 1) + ' · ' + AUFGABEN[L.stage].titel, g.ids.map(id => L.personen.get(id).name).join(', ') + ' haben ihre unabhängigen Beiträge zusammengeführt.', 'team');
            if (L.gruppen.every(x => x.fertig)) {
                const art = AUFGABEN[L.stage].id;
                L.geloest[art] = true;
                notiz(AUFGABEN[L.stage].titel, 'Alle Gruppen haben die Station gemeinsam freigegeben.', 'fortschritt');
                const old = L.stage;
                setup(old + 1);
                if (old === 6)
                    abstimmung('nika');
                if (old === 7)
                    abstimmung('finale');
                scene(art);
            }
        }
        const antwort = (p, d, richtig, info = '') => senden({ typ: 'antwort', nr: d.nr, richtig, info }, p.id);
        function eingang(p, d) {
            if (!d || typeof d !== 'object' || gestoppt || L.ende || !L.personen.get(p.id)?.da)
                return;
            if (d.typ === 'arizona_sync') {
                senden({ typ: 'raum', raum: R }, p.id);
                senden(stand(), p.id);
                senden(privat(p.id), p.id);
                return;
            }
            if (d.typ === 'arizona_bereit' && L.phase === 'lobby') {
                L.bereit[p.id] = d.wert !== false;
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (d.typ === 'arizona_pause') {
                if (p.id !== L.host)
                    return antwort(p, d, false, 'Nur die Spielleitung kann die Teampause schalten.');
                L.manuell = !L.manuell;
                if (L.manuell)
                    for (const g of L.gruppen)
                        if (g.bis) {
                            g.bis = null;
                            g.bereit = {};
                            g.abgaben = {};
                            g.impuls = 0;
                        }
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (d.typ === 'arizona_ersatz') {
                if (p.id !== L.host)
                    return antwort(p, d, false, 'Nur die Spielleitung besetzt einen fehlenden Platz neu.');
                const alt = L.personen.get(d.alt), neu = L.personen.get(d.neu);
                if (!alt || alt.da || !L.roster.includes(d.alt) || !neu?.da || L.roster.includes(d.neu))
                    return antwort(p, d, false, 'Wähle einen fehlenden Platz und einen verbundenen neuen Gast.');
                const at = L.roster.indexOf(d.alt);
                L.roster[at] = d.neu;
                for (const g of L.gruppen) {
                    const i = g.ids.indexOf(d.alt);
                    if (i >= 0) {
                        g.ids[i] = d.neu;
                        delete g.abgaben[d.alt];
                        g.bereit = {};
                        g.bis = null;
                        g.impuls = 0;
                        const q = G.runden[g.id];
                        q.privat.forEach((x, j) => {
                            x.hinweis = x.hinweis.split(alt.name).join(neu.name);
                            if (x.blatt.fuer === alt.name)
                                x.blatt.fuer = neu.name;
                            x.name = L.personen.get(g.ids[j]).name;
                            x.partner = g.ids.map(id => L.personen.get(id).name);
                        });
                    }
                }
                if (L.scene) {
                    L.scene.bestaetigt = L.scene.bestaetigt.filter(id => id !== d.alt);
                }
                if (L.vote)
                    delete L.vote.stimmen[d.alt];
                for (const t of L.trupps || [])
                    t.ids = t.ids.map(id => id === d.alt ? d.neu : id);
                L.positionen ||= {};
                L.positionen[d.neu] = L.positionen[d.alt] || 'mast';
                delete L.positionen[d.alt];
                L.rev++;
                notiz('Neuer unabhängiger Zeuge', neu.name + ' übernimmt den Referenzplatz von ' + alt.name + '.', 'team');
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (!L.roster.includes(p.id) || L.phase !== 'spiel')
                return antwort(p, d, false, 'Du bist noch keinem aktiven Referenzplatz zugeteilt.');
            if (d.typ === 'arizona_szene') {
                if (!L.scene || d.id !== L.scene.id)
                    return antwort(p, d, false, 'Diese Szene ist bereits beendet.');
                if (!L.scene.bestaetigt.includes(p.id))
                    L.scene.bestaetigt.push(p.id);
                if (L.roster.every(id => L.scene.bestaetigt.includes(id)))
                    L.scene = null;
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (d.typ === 'arizona_chat') {
                const text = String(d.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 280);
                if (!text)
                    return antwort(p, d, false, 'Die Nachricht ist leer.');
                const key = 'chat:' + p.id;
                if (jetzt() - (last.get(key) ?? -Infinity) < 900)
                    return antwort(p, d, false, 'Bitte kurz warten.');
                last.set(key, jetzt());
                const msg = { id: ++L.seq, von: p.id, name: L.personen.get(p.id).name, text };
                if (d.kanal === 'team') {
                    L.chat.push(msg);
                    L.chat = L.chat.slice(-40);
                }
                else {
                    const g = (L.trupps || []).find(t => t.ids.includes(p.id));
                    if (!g)
                        return antwort(p, d, false, 'Keine aktive Gruppe.');
                    g.chat.push(msg);
                    g.chat = g.chat.slice(-40);
                }
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (L.scene || pausen().length)
                return antwort(p, d, false, 'Die gemeinsame Zeit ist pausiert.');
            if (rest() <= 0)
                return ende(false, 'zeit');
            if (d.typ === 'arizona_stimme') {
                if (!L.vote || !L.vote.optionen.some(o => o[0] === d.wert))
                    return antwort(p, d, false, 'Diese Abstimmung ist nicht offen.');
                L.vote.stimmen[p.id] = d.wert;
                antwort(p, d, true);
                if (L.roster.every(id => L.vote.stimmen[id])) {
                    const counts = {};
                    for (const id of L.roster)
                        counts[L.vote.stimmen[id]] = (counts[L.vote.stimmen[id]] || 0) + 1;
                    const [wert, anzahl] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
                    if (L.vote.einstimmig ? anzahl === L.roster.length : anzahl > L.roster.length / 2) {
                        const key = L.vote.key;
                        L.wahl[key] = wert;
                        notiz(L.vote.titel, L.vote.optionen.find(o => o[0] === wert)[1] + ' · ' + anzahl + ' von ' + L.roster.length + ' Stimmen.', 'wahl');
                        L.vote = null;
                        if (key === 'nika' && wert === 'retten')
                            L.strafe += 45;
                        if (key === 'nika')
                            abstimmung('daten');
                        if (key === 'daten' && wert === 'sichern')
                            L.strafe += 60;
                        if (key === 'finale')
                            return ende(true, 'entscheidung');
                    }
                }
                melden(true);
                return;
            }
            if (d.typ === 'arizona_ort') {
                const target = ORTE[d.ort], current = (L.positionen || {})[p.id] || 'mast', max = L.stage >= 8 ? 19 : ORTE[AUFGABEN[L.stage].ort].index;
                if (!target || target.index > max || Math.abs(target.index - ORTE[current].index) > 1 && d.reise !== true)
                    return antwort(p, d, false, 'Der Weg dorthin ist noch nicht frei.');
                L.positionen ||= {};
                L.positionen[p.id] = d.ort;
                antwort(p, d, true);
                melden();
                return;
            }
            if (L.vote)
                return antwort(p, d, false, 'Entscheidet zuerst gemeinsam in der offenen Abstimmung.');
            if (d.typ === 'arizona_lesen') {
                const ort = d.ort, i = d.index;
                if (!Object.hasOwn(ORTE, ort) || !Number.isInteger(i) || i < 0 || i > 1)
                    return antwort(p, d, false, 'Unbekannter Fund.');
                const max = L.stage >= 8 ? 19 : ORTE[AUFGABEN[L.stage].ort].index, idx = ORTE[ort].index;
                if (idx > max)
                    return antwort(p, d, false, 'Dieser Bereich ist noch geschlossen.');
                const f = FUNDE[ort][i];
                if (!L.journal.some(x => x.art === 'fund' && x.titel === f[0]))
                    notiz(f[0], f[1]);
                antwort(p, d, true);
                melden();
                return;
            }
            const g = gruppeVon(p.id);
            if (!g || g.fertig || d.gruppe !== g.id || d.rev !== L.rev)
                return antwort(p, d, false, 'Diese Gruppe oder Aufgabe hat sich geändert. Bitte den aktuellen Stand verwenden.');
            const q = G.runden[g.id], rolle = g.ids.indexOf(p.id);
            if (d.typ === 'arizona_stellen') {
                const now = jetzt(), key = 'stellen:' + p.id;
                if (now - (last.get(key) ?? -Infinity) < 120)
                    return;
                if (!Number.isFinite(d.wert) || d.wert < 0 || d.wert > 1)
                    return;
                last.set(key, now);
                L.geraet[p.id] = d.wert;
                senden({ typ: 'arizona_reaktion', rev: L.rev, stage: L.stage, von: p.id, wert: d.wert });
                return;
            }
            if (d.typ === 'arizona_hinweis') {
                if (Number.isInteger(d.index) && d.index !== g.hinweise.length) {
                    antwort(p, d, true, 'Dieser Hinweis wurde bereits von eurer Gruppe geöffnet.');
                    melden(true);
                    return;
                }
                if (g.hinweise.length >= 3)
                    return antwort(p, d, false, 'Alle drei Hinweise sind bereits geöffnet.');
                g.hinweise.push(HINWEISE[q.p.art][g.hinweise.length]);
                L.hinweiseGesamt++;
                L.strafe += R.hinweisKosten;
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (d.typ === 'arizona_ankerbereit') {
                if (q.p.art !== 'anker' || g.bis)
                    return antwort(p, d, false, 'Ein Impuls läuft bereits.');
                g.bereit[p.id] = true;
                if (g.ids.every(id => g.bereit[id])) {
                    g.bis = jetzt() + q.p.fenster * 1000;
                    g.abgaben = {};
                }
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (d.typ !== 'arizona_beitrag')
                return;
            const key = 'beitrag:' + p.id;
            if (jetzt() - (last.get(key) ?? -Infinity) < 550)
                return antwort(p, d, false, 'Bitte kurz warten, bevor du erneut bestätigst.');
            last.set(key, jetzt());
            if (q.p.art === 'anker' && (!g.bis || d.impuls !== g.impuls))
                return antwort(p, d, false, 'Wartet, bis alle Anker bereit sind, und bestätigt den aktuellen Impuls.');
            if (q.p.art === 'anker' && jetzt() > g.bis) {
                reset(g, 'Das Impulsfenster ist abgelaufen.');
                antwort(p, d, false, 'Bitte vor dem Neustart erneut abstimmen.');
                melden(true);
                return;
            }
            const a = ClavisArizonaLogik.normal(q.p.art, rolle, d.antwort, q);
            if (a === null)
                return antwort(p, d, false, 'Die Eingabe hat nicht das erwartete Format.');
            g.abgaben[p.id] = clone(a);
            antwort(p, d, true, 'Dein unabhängiger Beitrag liegt vor.');
            if (g.ids.every(id => Object.hasOwn(g.abgaben, id))) {
                if (ClavisArizonaLogik.pruefen(q, g.ids.map(id => g.abgaben[id]), g.impuls)) {
                    if (q.p.art === 'anker' && g.impuls < 3) {
                        g.impuls++;
                        g.abgaben = {};
                        g.bis = jetzt() + q.p.fenster * 1000;
                    }
                    else
                        next(g);
                }
                else
                    reset(g, 'Eure Beiträge passen noch nicht zusammen. Vergleicht alle Informationen.');
            }
            melden(true);
        }
        function reset(g, text) { g.abgaben = {}; g.bereit = {}; g.bis = null; g.impuls = 0; g.versuche++; L.versuche++; L.strafe += 20; g.chat.push({ id: ++L.seq, von: 'janus', name: 'Stationsprotokoll', text: text + ' 20 Sekunden Verlust.' }); }
        tick = intervall(() => {
            let persoenlich = false;
            if (gestoppt || L.phase !== 'spiel' || L.ende)
                return;
            syncPause();
            if (!pausen().length) {
                if (rest() <= 0)
                    return ende(false, 'zeit');
                for (const g of L.gruppen)
                    if (!g.fertig && g.bis && jetzt() > g.bis) {
                        reset(g, 'Das Impulsfenster ist abgelaufen.');
                        persoenlich = true;
                    }
                const fort = 1 - rest() / (R.minuten * 60000);
                for (const [schwelle, art] of [[.2, 'rueckspiegel'], [.42, 'telefon'], [.64, 'schatten'], [.83, 'horizont'], [.94, 'morgen']])
                    if (fort >= schwelle && !L.momente.has(art)) {
                        L.momente.add(art);
                        senden({ typ: 'arizona_moment', art });
                    }
            }
            melden(persoenlich);
        }, 1000);
        return { dazu(p) {
                if (gestoppt || !p?.id)
                    return;
                const alt = L.personen.get(p.id);
                L.personen.set(p.id, { id: p.id, name: String(p.name || alt?.name || 'Gast').slice(0, 24), da: true });
                if (!L.host)
                    L.host = p.id;
                senden({ typ: 'raum', raum: R }, p.id);
                melden(true);
                if (L.ende)
                    senden({ typ: 'ende', ergebnis: clone(L.ende) }, p.id);
            }, weg(p) {
                const person = L.personen.get(p?.id);
                if (!person)
                    return;
                person.da = false;
                L.bereit[p.id] = false;
                for (const g of L.gruppen)
                    if (g.ids.includes(p.id) && g.bis) {
                        g.bis = null;
                        g.abgaben = {};
                        g.bereit = {};
                        g.impuls = 0;
                    }
                melden(true);
            }, eingang, stand, starten() {
                if (gestoppt || L.phase !== 'lobby')
                    return false;
                const aktiv = [...L.personen.values()].filter(p => p.da);
                if (aktiv.length < 2 || aktiv.length > 8 || aktiv.some(p => !L.bereit[p.id]))
                    return false;
                L.roster = aktiv.map(p => p.id);
                L.phase = 'spiel';
                L.positionen = Object.fromEntries(L.roster.map(id => [id, 'mast']));
                L.start = jetzt();
                setup(0);
                scene('intro');
                melden(true);
                return true;
            }, beenden: () => ende(false, 'aufgegeben'), stoppen() { gestoppt = true; aufheben(tick); }, get phase() { return L.phase; }, get ende() { return L.ende; } };
    }
    CLAVIS_VORLAGEN.unshift(VORLAGE);
    return { VORLAGE, bauen, erstellen };
})();
