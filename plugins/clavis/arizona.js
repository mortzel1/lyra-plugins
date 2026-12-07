'use strict';
/* NULLMEILE – der Host verteilt unterschiedliche Perspektiven und prüft echte Teambeiträge. */
const ClavisArizona = (() => {
    const VORLAGE = { "id": "v-nullmeile", "premium": "arizona", "nurTeam": false, "titel": "NULLMEILE – Protokoll JANUS", "welt": "labor", "alter": "ab14", "spieler": "1–8", "empfohlen": "schwer", "jumpscares": true, "stimmung": { "spannung": 10, "gefahr": 8, "spuk": 9, "grusel": 7 }, "anriss": "Ein Roadtrip auf einer gesperrten Nebenstraße. Ein Schlag im Radkasten. Und die einzige Notrufstelle weit und breit führt in eine Anlage, die evakuiert sein sollte.", "intro": "Eine Panne. Kein Empfang. Findet die markierte Notrufstelle.", "szenen": [{ "titel": "Service Road 9", "stationen": [] }] };
    const ORTE = {"umleitung": {"name": "Die Umleitung", "sub": "Eine gesperrte Brücke. Der einzige Weg führt über die alte Servicepiste.", "kapitel": "I · Die Panne", "typ": "road", "breite": 18, "tiefe": 42, "index": 0, "x": 12, "y": 14, "vorher": null, "nachher": "strasse"}, "strasse": {"name": "Servicepiste 9", "sub": "Die Reifenspur endet im frischen Geröll.", "kapitel": "I · Die Panne", "typ": "road", "breite": 18, "tiefe": 36, "index": 1, "x": 31, "y": 14, "vorher": "umleitung", "nachher": "pannenplatz"}, "pannenplatz": {"name": "Der liegengebliebene Van", "sub": "Die Seitenwand ist aufgeschlitzt. Das Dichtmittel hilft hier nicht.", "kapitel": "I · Die Panne", "typ": "van", "breite": 22, "tiefe": 28, "index": 2, "x": 50, "y": 14, "vorher": "strasse", "nachher": "zugang"}, "zugang": {"name": "Das Notruftor", "sub": "NOTRUF N9 · 120 m. Endlich eine Richtung.", "kapitel": "I · Die Panne", "typ": "gate", "breite": 12, "tiefe": 25, "index": 3, "x": 69, "y": 14, "vorher": "pannenplatz", "nachher": "mast"}, "mast": {"name": "Station N9", "sub": "Der Notsender hat Strom. Seine Außenantenne bleibt stumm.", "kapitel": "I · Die Panne", "typ": "radio", "breite": 14, "tiefe": 20, "index": 4, "x": 88, "y": 14, "vorher": "zugang", "nachher": "treppe"}, "treppe": {"name": "Unter dem Sand", "sub": "Ein Kupferkabel führt vom Hausanschluss in die Tiefe.", "kapitel": "II · Unter Arizona", "typ": "stairs", "breite": 9, "tiefe": 22, "index": 5, "x": 12, "y": 37, "vorher": "mast", "nachher": "lift"}, "lift": {"name": "Lastenlift B", "sub": "Vierzehn Meter unter der Straße ist noch Licht.", "kapitel": "II · Unter Arizona", "typ": "lift", "breite": 10, "tiefe": 16, "index": 6, "x": 31, "y": 37, "vorher": "treppe", "nachher": "schleuse"}, "schleuse": {"name": "Die Druckschleuse", "sub": "Die Verriegelung schützt vor dem Feld, nicht vor euch.", "kapitel": "II · Unter Arizona", "typ": "pressure", "breite": 14, "tiefe": 21, "index": 7, "x": 50, "y": 37, "vorher": "lift", "nachher": "wartung"}, "wartung": {"name": "Wartungstrakt", "sub": "Luft zieht durch stillstehende Ventilatoren.", "kapitel": "II · Unter Arizona", "typ": "duct", "breite": 9, "tiefe": 28, "index": 8, "x": 69, "y": 37, "vorher": "schleuse", "nachher": "gang"}, "gang": {"name": "Sensorsteg", "sub": "Die Platten liegen über einem beschädigten Messfeld.", "kapitel": "II · Unter Arizona", "typ": "floor", "breite": 14, "tiefe": 24, "index": 9, "x": 88, "y": 37, "vorher": "wartung", "nachher": "depot"}, "depot": {"name": "Das verlassene Depot", "sub": "Die Evakuierung brach mitten im Packen ab.", "kapitel": "III · Der Vorfall", "typ": "store", "breite": 16, "tiefe": 22, "index": 10, "x": 12, "y": 60, "vorher": "gang", "nachher": "archiv"}, "archiv": {"name": "Versuchsarchiv", "sub": "Fünf Originalbänder. Eine manipulierte Zeitlinie.", "kapitel": "III · Der Vorfall", "typ": "archive", "breite": 18, "tiefe": 24, "index": 11, "x": 31, "y": 60, "vorher": "depot", "nachher": "kuehlung"}, "kuehlung": {"name": "Kühlkreislauf", "sub": "Kondenswasser tropft von Rohren, die immer kälter werden.", "kapitel": "III · Der Vorfall", "typ": "cooling", "breite": 10, "tiefe": 28, "index": 12, "x": 50, "y": 60, "vorher": "archiv", "nachher": "resonanz"}, "resonanz": {"name": "Die Nachhallkammer", "sub": "Vier Kammern messen, welche Schirme das Echo abfangen.", "kapitel": "III · Der Vorfall", "typ": "resonance", "breite": 9, "tiefe": 12, "x": 57, "y": 69, "index": 13, "vorher": "kuehlung", "nachher": "turbine"}, "turbine": {"name": "Gegenstromhalle", "sub": "Ein gemeinsamer Stromkreis. Jeder bedient einen Teil.", "kapitel": "III · Der Vorfall", "typ": "turbine", "breite": 22, "tiefe": 30, "index": 14, "x": 69, "y": 60, "vorher": "resonanz", "nachher": "pumpensteg"}, "pumpensteg": {"name": "Über dem Rücklauf", "sub": "Unter dem Gitter läuft Wasser gegen die Strömung.", "kapitel": "IV · Das Original", "typ": "catwalk", "breite": 12, "tiefe": 30, "index": 15, "x": 88, "y": 60, "vorher": "turbine", "nachher": "relais"}, "relais": {"name": "Das Relaiswerk", "sub": "Der Impuls läuft durch viele getrennte Kontakte und kann an jedem abreißen.", "kapitel": "IV · Das Original", "typ": "relay", "breite": 10, "tiefe": 16, "x": 80, "y": 70, "index": 16, "vorher": "pumpensteg", "nachher": "quarantaene"}, "quarantaene": {"name": "Die Ankerbrücke", "sub": "Vier Sperrsegmente trennen euch vom Quarantänetrakt.", "kapitel": "IV · Das Original", "typ": "bridge", "breite": 16, "tiefe": 28, "index": 17, "x": 12, "y": 83, "vorher": "relais", "nachher": "beobachtung"}, "beobachtung": {"name": "Beobachtungskammer", "sub": "Acht Kamerabilder. Nur eines führt zur echten Nika.", "kapitel": "IV · Das Original", "typ": "monitors", "breite": 18, "tiefe": 22, "index": 18, "x": 31, "y": 83, "vorher": "quarantaene", "nachher": "funkwarte"}, "funkwarte": {"name": "Die abgeschirmte Warte", "sub": "Hier ist das Feld schwach. Ihr habt einen Moment zum Durchatmen.", "kapitel": "V · Der Rückweg", "typ": "safe", "breite": 16, "tiefe": 22, "index": 19, "x": 50, "y": 83, "vorher": "beobachtung", "nachher": "kern"}, "kern": {"name": "JANUS-Kern", "sub": "Der Notsender hängt noch immer am Versuchsnetz. Trennt ihn gemeinsam.", "kapitel": "V · Der Rückweg", "typ": "core", "breite": 24, "tiefe": 32, "index": 20, "x": 69, "y": 83, "vorher": "funkwarte", "nachher": "notausgang"}, "notausgang": {"name": "Schacht ins Freie", "sub": "Die Notleiter endet hinter dem Mast. Euer Van wartet noch.", "kapitel": "V · Der Rückweg", "typ": "exit", "breite": 12, "tiefe": 24, "index": 21, "x": 88, "y": 83, "vorher": "kern", "nachher": null}};
    const AUFGABEN = [
        { id: 'funk', ort: 'mast', titel: 'Auf dem falschen Takt', text: 'Entwirrt am Satellitensender die beiden Impulse und speist sie in natürlicher Reihenfolge ein.', effekt: 'funk' },
        { id: 'schleuse', ort: 'schleuse', titel: 'Druckausgleich am Nebenabzug', text: 'Haltet den Druckkreis gemeinsam stabil, bis die Schließkeile des Schotts entlastet sind.', effekt: 'druck' },
        { id: 'gang', ort: 'gang', titel: 'Eine Spur ohne Fußabdruck', text: 'Schickt die Prüfsonde über jene Platten, die auf keinem der Messköpfe einen Vorlauf melden.', effekt: 'schritte' },
        { id: 'echo', ort: 'archiv', titel: 'Band 17', text: 'Spielt die Originalbänder ab und rekonstruiert, wie der Versuch ins Notnetz gelangt ist.', effekt: 'band' },
        { id: 'strom', ort: 'turbine', titel: 'Den Rotor gegenkoppeln', text: 'Stimmt den Gegenstrom am gekoppelten Pult ab. Jede Drehung wirkt auch auf den nächsten Regler.', effekt: 'strom' },
        { id: 'anker', ort: 'quarantaene', titel: 'Die Brücke im Gegenfeld', text: 'Stabilisiert die vier Umschaltphasen gemeinsam, bevor der Vorlauf wieder die Segmente übernimmt.', effekt: 'anker' },
        { id: 'zeugen', ort: 'beobachtung', titel: 'Der Blindversuch', text: 'Setzt einen eigenen mechanischen Impuls und überprüft, welche optische Spur vor dem Anschlag einsetzt.', effekt: 'blindimpuls' },
        { id: 'nullpunkt', ort: 'kern', titel: 'Vier Leitungen am Trennpult', text: 'Steckt Notruf, Feld, Schutzschott und Originalband auf die gemessenen Buchsen. Wählt dann, wie der Kreis getrennt wird.', effekt: 'nullpunkt' }
    ];
    const ZUSATZ = {
        resonanz: { id: 'resonanz', ort: 'resonanz', titel: 'Die richtige Absorberfolge', text: 'Wählt vier Schirme, die das Echo abfangen. Vergleicht dazu die getrennten Versuchsprotokolle der Kammer.', effekt: 'absorbieren' },
        relais: { id: 'relais', ort: 'relais', titel: 'Ein Impuls durch alle Hände', text: 'Gleiche deinen Kontakt im Trupp ab. Gebt dann den mechanisch getrennten Impuls nacheinander durch alle Relais weiter.', effekt: 'relaisfrei' }
    };
    const FUNDE = {"umleitung": [["Brückensperre", "Hochwasserschaden an der State Route. Das amtliche Umleitungsschild verweist auf Service Road 9. Genau deshalb seid ihr auf dieser Straße."], ["Alte Wegkarte", "Die Karte nennt ASTER N9 als öffentliche Notrufstelle. Der Sendemast liegt direkt an der Servicepiste."]], "strasse": [["Frisches Geröll", "Zerrissener Weidedraht liegt in der Fahrspur. Der rechte Vorderreifen ist seitlich aufgeschlitzt. Im Mietvan findet ihr nur ein Dichtmittelset; der Schnitt lässt sich damit nicht schließen."], ["Das Funkloch", "Die Handys haben seit der Schlucht kein Netz. Keine mysteriöse Nachricht erreicht sie. Hilfe verspricht nur der markierte Notsender."]], "pannenplatz": [["Geöffnete Motorhaube", "Motor und Tank sind in Ordnung. Weiterfahren auf der zerschnittenen Reifenflanke würde den Van endgültig lahmlegen. Ihr sichert den Wagen und sucht die Notrufstelle."], ["Warnblinker", "Das rote Licht im Staub gehört zu eurem Van. Der Mast blinkt weiß. Merkt euch den Unterschied; später verwendet JANUS vertraute Bilder."]], "zugang": [["Notrufschild", "N9 · SERVICE / EMERGENCY. Das Tor ist nicht verschlossen. Eine unterbrochene Außenleitung ist mit rotem Band markiert."], ["Evakuierungsliste", "ASTER hat den Betrieb heute um 17:26 evakuiert. Ein Eintrag fehlt bei den Rückmeldungen: NIKA VOSS, Feldtechnik."]], "mast": [["Rufsäule N9", "Die Taste schließt den lokalen Rufkreis. Die orangefarbene Leuchte zeigt AUSSENRUF N9. Der Hörer führt per Kupferkabel in den Servicebereich unter dem Mast. Erst wenn ihr die Taste drückt, klingelt es dort."], ["Getrennte Leitungen", "Hausleitung und Satellitensender sind getrennte Geräte. Die Hausleitung kann nur die Station erreichen. Der Sender daneben muss eine freie Außenverbindung bestätigen, bevor jemand Hilfe schicken kann."]], "treppe": [["Der Kabelweg", "Der Hausanschluss läuft nach unten, die Satellitenleitung zurück nach oben. Der Notruf wartet in einem lokalen Puffer; erst nach Netztrennung kann er die Station sicher verlassen."], ["Schritt im Beton", "Ein zweites Paar Schritte klingt aus dem Treppenauge. Du bleibst stehen. Es macht noch einen Schritt. Im Staub liegt keine zweite Spur."]], "lift": [["Wartungsanzeige", "EBENE −2 · 14 m. Die Druckschleuse ist bei Feldalarm verriegelt. Ihre unabhängigen Manometer lassen sich gemeinsam abgleichen."], ["Sicherheitsregel 2", "Sensoren mit verschiedenen Blickrichtungen erfassen verschiedene Störungen. Nur ihr Vergleich ergibt einen sicheren Weg. Eine gemeinsame Kamera ersetzt die getrennten Messplätze nicht."]], "schleuse": [["Wartungsdurchsage", "„Ich habe die Turbine beim Alarm abgeschaltet. Seitdem bleibt mein Quarantäneschott zu. Zum Senden muss der Versuchskreis vom Notnetz getrennt werden.“ Die Stimme kommt über das Hauskabel."], ["Handabdruck", "Am Glas wandert ein beschlagener Abdruck einen Moment vor deiner eigenen Hand. Als du die Hand zurückziehst, bleibt der Abdruck stehen."]], "wartung": [["Der liegengebliebene Wagen", "Werkzeug liegt neben einem offenen Lüfter. Das Team hatte keine Zeit aufzuräumen. Aus einem nicht angeschlossenen Hörer kommt ein kurzes Lachen."], ["Kreidepfeil", "ARCHIV →. Dort liegen die Originalbänder des Vorfalls. Der Sensorsteg davor muss mit allen Gefahrenkarten freigegeben werden."]], "gang": [["Sensorplatten", "Jeder Sensor erkennt einen anderen Teil der instabilen Felder. Erst eure vereinten Warnungen beschreiben den sicheren Weg. Der Steg fährt erst nach gemeinsamer Prüfung aus."], ["Mechanische Sperrklinke", "Der Steg hält selbst bei Stromausfall. Neben jeder Platte gibt es eine getrennte Prüfsonde. Eure Route endet erst hinter der letzten Platte."]], "depot": [["Abgebrochene Evakuierung", "Kisten stehen offen, eine Kaffeetasse ist umgekippt. Eine Notiz am Evakuierungsbrett warnt vor den Durchsagen. Sie wurden auch bei ausgeschaltetem Mikrofon aufgezeichnet."], ["Sicherheitsregel 3", "Unabhängig bestätigte Messungen begrenzen die Reproduktion. Mit dem gemeinsamen Prüfkreis lässt sich A-0 isolieren. Einzelbedienung bleibt gesperrt."]], "archiv": [["Versuch 17", "Die Bohrprobe A-0 sendete vor dem ersten Bruch eine optische Spur. ASTER wollte damit Hohlräume prüfen. Im großen Puffer griff der Vorlauf anschließend auch auf andere Signale zu."], ["Der Grund des Alarms", "Das Archiv zeigt die Rückkopplung mit dem Notnetz. Der automatische Schutz erhielt bereits einen Befehl, während die Sprechtaste noch offen war. Das Schott verriegelte und der echte Außenruf ging verloren."]], "kuehlung": [["Eis am warmen Rohr", "Die Temperaturanzeige sagt 22 Grad. Deine Hand bleibt am Geländer. Am Rohr wächst Eis. Auch Anzeigen sind eine Perspektive; die getrennten Kalibrierblätter gelten weiter."], ["Zwei Stromwege", "Der Puffer speist den Gegenstrom sofort, er verkürzt aber die stabilen Impulsfenster. Der Wechsel auf Reserve kostet Zeit und gibt euch dafür eine mechanische Taktquelle."]], "turbine": [["Kopplung", "Jeder Regler verändert die eigene Anzeige und die rechts daneben. Die Zielwerte liegen absichtlich auf einem anderen Messplatz. Ein gemeinsamer Abgleich bringt die mechanische Turbine wirklich in Bewegung."], ["Nikas Plan", "Der Gegenstrom versorgt die Sperrsegmente, ohne das Feld zu verstärken. Die Ankerbrücke führt zur Beobachtung, danach zur abgeschirmten Funkwarte und zum Kern."]], "pumpensteg": [["Rücklauf", "Auf dem Wasser läuft ein zweiter Steg mit. Sobald du zur Seite gehst, verschwindet er. Das echte Geländer bleibt kalt und fest."], ["Fluchtweg", "Der Notausgang hinter dem Kern ist drucklos. Die Leiter öffnet erst, wenn die vier Leitungen am Trennpult geprüft sind. Welchen Weg der Notruf nimmt, entscheidet ihr danach."]], "quarantaene": [["Vier Sperrsegmente", "Die Fremdfolgen dienen als Kreuzprüfung. Jede Person bekommt die Folge eines anderen Ankers. Nur vier richtig bestätigte Impulse schließen die Brücke."], ["Das Prüfglas", "Die Lichtspur wird über das Glas ausgekoppelt. Der Prüfstift hat eine eigene isolierte Keramikauflage. Am Blindprüfstand lässt sich die Reihenfolge beider Ereignisse vergleichen."]], "beobachtung": [["Zwei gleiche Anzeigen", "Messpfad, Marke und Blende können identisch aussehen. Nur die zeitliche Reihenfolge beim eigenen Anschlag verrät, wo der Vorlauf sitzt. Der Kontrollkanal darf erst nach dem Anschlag ausschlagen."], ["Rettungsfreigabe", "Der Kontrollkreis kann Nika über den abgeschirmten Übergang herüberholen. Der Transfer in die Warte dauert 45 Sekunden. Danach entscheidet ihr, was mit den Aufzeichnungen geschieht."]], "funkwarte": [["Eine Minute Ruhe", "Dicke Abschirmung, warme Notbeleuchtung, Wasserkanister. Hier kann die Leitstelle nur noch über das echte Kabel sprechen. Besprecht den letzten Schritt."], ["Das Beweisarchiv", "Eine saubere Kopie der Versuchsbänder kostet 60 Sekunden. Ihr könnt stattdessen den Datenpuffer löschen. Beides stoppt nicht das Feld; dazu müsst ihr noch den Kern trennen."]], "kern": [["Gemeinsamer Prüfkreis", "Die Referenzbuchsen sind am Pult markiert. Jeder Messkopf liefert positive oder negative Abweichungen für die vier Leitungen. Prüft eure Summe je Leitung."], ["Drei Schaltungen", "Hart trennen: Feld aus und mechanisch senden. Sofort senden: Puffer bleibt gekoppelt. Kalt sichern: Sender trennen und die Probe im abgeschirmten Speicher halten."]], "notausgang": [["Die Leiter", "Staub fällt ins erste Tageslicht. Draußen steht euer gesicherter Van. Der Reifen ist noch platt. Über dem Mast blinkt endlich die bestätigte Satellitenverbindung."], ["An der Straße", "Die Serviceleiter endet neben eurem gesicherten Van. Hier erreicht ihr den Sendemast wieder. Welche Stimme sich bei euch meldet, hängt von der letzten Schaltung ab."]], "resonanz": [["Versuchsschirme", "Filz dämpft hochfrequente Echos. Keramik und Messing ändern ihre Reflexion. Für jede der vier Kammern hat ASTER mehrere Schirme getestet."], ["Zählwerk beim Test", "Jeder Versuch misst passende Schirme an der richtigen Kammer sowie passende Schirme in falschen Kammern. Dieselbe Platte zählt nur einmal. Die getrennten Protokolle müssen zusammenpassen."]], "relais": [["Galvanische Trennung", "Die Relais lassen den Impuls jeweils nur bis zum nächsten unabhängigen Kontakt. Ein Platz gibt ihn weiter und der nächste übernimmt."], ["Im Trupp gekreuzt", "Die Kontaktkarte am eigenen Pult beschreibt das Stellglied daneben. Lest Namen und Kontakt in eurem Trupp vor, solange der Eingang noch gesperrt ist."]]};
    const SZENEN = {"intro": {"titel": "Service Road 9", "zeilen": [{"titel": "ARIZONA · 18:42", "text": "Die Verkehrsmeldung läuft zum dritten Mal. Vor euch liegt der Canyon.", "ort": "strasse", "bild": "cockpit", "effekt": "motor", "dauer": 5}, {"titel": "STATE ROUTE · BRÜCKE GESPERRT", "text": "Die Brücke ist gesperrt. Die ausgeschilderte Umleitung führt zur Rufsäule N9.", "ort": "umleitung", "bild": "umleitung", "effekt": "radio", "dauer": 4}, {"titel": "87,9 MHz", "text": "Ein Knall kommt aus dem rechten Lautsprecher. Der Van fährt weiter.", "ort": "strasse", "bild": "vorzeichen", "effekt": "radio", "dauer": 4, "einstiegImFilm": true, "geraeusche": [{"art": "reifen-vorweg", "nach": 1280}]}, {"titel": "DAS RAD LÄUFT NOCH", "text": "Die Flanke am rechten Vorderrad ist noch heil.", "ort": "strasse", "bild": "rad", "effekt": "motor", "dauer": 3}, {"titel": "HÖRST DU DAS?", "text": "Derselbe Knall. Der Reifen gibt nach. Der Van kommt im Staub zum Stehen.", "ort": "strasse", "bild": "bremsen", "effekt": "reifen", "dauer": 4}, {"titel": "MOTOR AUS", "text": "Motor aus. Von der Straße ist der Van zwischen den Felsen kaum zu sehen.", "ort": "pannenplatz", "bild": "aussteigen", "effekt": "tuer", "dauer": 5}, {"titel": "NULLMEILE", "text": "Hinter dem Zaun blinkt NOTRUF N9. Der Empfangskopf am Mast dreht sich zu euch.", "ort": "pannenplatz", "bild": "titel", "effekt": "wind", "dauer": 4}]}, "funk": {"titel": "Die Antwort vor dem Ruf", "zeilen": [{"titel": "RÜCKKANAL VOR SENDEBEGINN", "text": "Der Rückkanal meldet eure Koordinaten, noch bevor die Antenne ausschwenkt. Der echte Sender wartet weiterhin auf die Freigabe.", "ort": "mast", "bild": "mast", "effekt": "strom", "dauer": 5, "sprecher": "Nika Voss", "kanal": "Rufsäule N9 · Hausleitung per Kupferkabel", "geraeusche": [{"art": "relais", "nach": 720}, {"art": "tuer", "nach": 1360}]}, {"ort": "mast", "video": "janus-takt", "titel": "KONTROLLTAKT N9", "text": "Erst leuchtet der Ausgang, dann trifft der Schlägel die Glocke. Das Relais setzt die Antwort vor das Ereignis.", "bild": "messdetail", "effekt": "vorzeichen", "dauer": 4, "geraeusche": [{"art": "taktanschlag", "nach": 880}, {"art": "taktanschlag", "nach": 1760}]}, {"titel": "DURCH DIE STAHLTÜR", "text": "Hinter der Stahltür geht es zum Nebenkreis. Dort hat der Taktgeber keinen Kontakt zum Versuch. Wenn ihr den echten Ruf wollt, folgt der Kupferleitung.", "ort": "treppe", "bild": "abstieg", "effekt": "intercom", "dauer": 7, "sprecher": "Nika Voss", "kanal": "Lautsprecher am Treppenabgang · Spur 01", "weg": "Funkhaus N9 → entriegelte Stahltür → Kellertreppe"}, {"titel": "LASTENLIFT B", "text": "Das Gitter schließt. Aus dem Schacht kommen zwei Schritte. Ihr selbst habt seit dem Schließen keinen gemacht.", "ort": "lift", "bild": "abstieg", "effekt": "aufzug", "dauer": 5, "weg": "Kellertreppe → Lastenlift B", "geraeusche": [{"art": "schritt", "nach": 1320}, {"art": "schritt", "nach": 1950}, {"art": "aufzug", "nach": 2320}], "einstiegImFilm": true}]}, "schleuse": {"titel": "Druck aus der Zukunft", "zeilen": [{"titel": "DAS SCHOTT FÄLLT ZURÜCK", "text": "Das Druckschott fährt auf. Auf der anderen Seite knallt die Abluftklappe. Erst jetzt steigt der Zeiger auf dem Manometer.", "ort": "schleuse", "effekt": "druck", "bild": "tuer", "dauer": 8, "geraeusche": [{"art": "zischen", "nach": 420}]}, {"ort": "schleuse", "video": "janus-einlass", "titel": "NEBENABZUG", "text": "Am Luftauslass reißt der Strömungsfilm ab. Die Klappe fährt kurz zurück. In diesem Moment sind beide Kammern auf derselben Leitung.", "bild": "messdetail", "effekt": "membran", "dauer": 4}, {"titel": "HINTER DER SCHLEUSE", "text": "Folgt der Bodenmarkierung bis zum Sensorsteg. Die Bodenplatten geben eine Warnung ab, bevor sie belastet werden. Damit sagt euch die Anlage, wohin ihr gehen werdet.", "ort": "wartung", "effekt": "schritte", "bild": "flucht", "dauer": 9, "sprecher": "Nika Voss", "kanal": "Wartungstrakt · Spur 01", "weg": "Druckschleuse → Wartungstrakt", "geraeusche": [{"art": "ferner_schrei", "nach": 2000}]}]}, "gang": {"titel": "Der Weg, den ihr noch nicht gegangen seid", "zeilen": [{"titel": "SCHRITTE OHNE GEWICHT", "text": "Auf den gesperrten Platten schlagen Anzeigen aus. Eure Route bleibt dunkel. Geht auf ihr hinüber, bevor die andere Spur euch erreicht.", "ort": "gang", "effekt": "anker", "bild": "boden", "dauer": 8, "geraeusche": [{"art": "vorzeichen", "nach": 1100}, {"art": "schritte", "nach": 2020}]}, {"titel": "DIE ABGEBROCHENE EVAKUIERUNG", "text": "Im Depot hängt die Vorfallmappe noch am Evakuierungsbrett. Auf dem Papier steht eine Regel: Der mechanische Zeitgeber bleibt vom Feld getrennt. Nur seine Bänder sind brauchbar.", "ort": "depot", "effekt": "band", "bild": "akte", "dauer": 9, "weg": "Sensorsteg → Vorratsdepot"}]}, "echo": {"titel": "Was JANUS vorhersagen sollte", "zeilen": [{"titel": "VERSUCH 17 · VORWEGANSAGE", "text": "ASTER wollte Brüche im Gestein vor dem ersten Ausschlag erkennen. Auf Band 17 ist zu hören, wie die Probe antwortet, bevor jemand die Messung auslöst.", "ort": "archiv", "effekt": "band", "bild": "monitor", "dauer": 10, "sprecher": "Archivband 17", "kanal": "Mechanischer Zeitgeber · Magnetspur 02"}, {"titel": "PROBE A-0 · AUFNAHME 17", "text": "Ein blauer Riss zeichnet sich auf dem Prüfglas ab. Der Stein dahinter ist noch ganz. Erst beim zweiten Ausschlag bricht die Probe entlang derselben Kontur.", "ort": "archiv", "bild": "band", "video": "janus-bohrkern", "effekt": "bohrkern", "dauer": 8}, {"ort": "archiv", "video": "janus-original", "titel": "ORIGINALBAND · SPUR 02", "text": "Auf Band 17 endet die Evakuierungsansage vor dem Klicken der Sprechtaste. Die Versuchsleitung sollte die örtliche Evakuierung Sekunden früher auslösen. Seit der Verbindung schickt der Puffer auch Warnungen vor Ereignissen, die keinen Auslöser haben.", "bild": "messdetail", "effekt": "bandsprung", "dauer": 5, "geraeusche": [{"art": "relais", "nach": 1140}, {"art": "klopfen", "nach": 2300}]}, {"titel": "DER WEG ZUR BRÜCKE", "text": "Die Kupferleitung endet am Kühlkreislauf. Mit der nächsten Freigabe müsst ihr entscheiden, ob JANUS selbst die Kühlung speist oder ob ihr den isolierten Reservekreis nehmt.", "ort": "kuehlung", "effekt": "strom", "bild": "flucht", "dauer": 10, "sprecher": "Nika Voss", "kanal": "Kühlkreislauf · Spur 01", "weg": "Versuchsarchiv → Kühlkreislauf", "geraeusche": [{"art": "zischen", "nach": 950}]}]}, "strom": {"titel": "Gegenstrom", "zeilen": [{"titel": "DER ROTOR LÄUFT HOCH", "text": "Beim Hochlaufen jagt eine Lastwelle durch alle verbundenen Regler. Der Feldkreis versucht, die Turbine vor ihrem ersten Umlauf zu stoppen.", "ort": "turbine", "effekt": "strom", "bild": "rotor", "dauer": 9, "geraeusche": [{"art": "metalllast", "nach": 3230}, {"art": "vorzeichen", "nach": 4920}]}, {"titel": "ZWEI SIGNALE AUF DEM RÜCKLAUF", "text": "Am Pumpensteg laufen die Lichtreflexe gegen die Strömung. Auf der anderen Seite der Ankerbrücke gibt es ein Glasfenster, das der Versuch nicht steuert.", "ort": "pumpensteg", "effekt": "intercom", "bild": "bruecke", "dauer": 9, "weg": "Gegenstromhalle → Laufsteg am Rücklauf", "stimmen": [{"sprecher": "Stimme wie Nika", "kanal": "Rücklauf · Kanal A · ungeprüft", "text": "Öffnet meine Tür. Jetzt."}, {"sprecher": "Stimme wie Nika", "kanal": "Rücklauf · Kanal B · ungeprüft", "text": "Wartet. Prüft zuerst, welcher Kanal bei mir endet."}], "sprecher": "Nika Voss", "kanal": "Hausleitung · Spur 01"}]}, "anker": {"titel": "Das Feld will den Übergang", "zeilen": [{"titel": "VIER ANKER GEGEN EINEN IMPULS", "text": "Die Segmente halten. Dahinter zeichnet eine Lampe eure Schatten an die Wand, bevor ihr im Licht steht. Das passiert auch dort, wo die Hausleitung getrennt ist.", "ort": "quarantaene", "effekt": "anker", "bild": "bruecke", "dauer": 10, "geraeusche": [{"art": "metalllast", "nach": 1100}, {"art": "taktanschlag", "nach": 4670}]}, {"titel": "WELCHER KANAL IST ECHT?", "text": "Hinter dem Prüfglas trennt ein Keramikanschlag zwei Kreise. Löst euren Impuls dort selbst aus. Prüft, welcher Kanal erst auf den Anschlag reagiert.", "ort": "beobachtung", "effekt": "intercom", "bild": "monitor", "dauer": 8, "weg": "Ankerbrücke → Beobachtungskammer"}]}, "zeugen": {"titel": "Der Beweis liegt im Takt", "zeilen": [{"titel": "VORLAUF UNTER GLAS", "text": "Zwei Kanäle melden dieselbe Beobachtung. Euer eigener Anschlag zeigt, welcher Messkreis auf euer Handeln reagiert. Der andere kündigt es an, bevor ihr handelt.", "ort": "beobachtung", "effekt": "riss", "bild": "monitor", "dauer": 9}, {"ort": "beobachtung", "video": "janus-vorlauf", "titel": "OPTISCHE SPUR VOR KONTAKT", "text": "Am Vorlauf blitzt die optische Spur auf, ehe der Stahlfinger die Keramik berührt.", "bild": "messdetail", "effekt": "blindimpuls", "dauer": 5}, {"titel": "KONTROLLSPUR · KERAMIKANSCHLAG", "text": "Der Stahlfinger schlägt an. Danach zieht eine Lichtspur über das Glas. Der getrennte Kreis reagiert zum ersten Mal in der erwarteten Reihenfolge.", "ort": "beobachtung", "bild": "beobachtung", "video": "janus-referenz", "effekt": "blindreferenz", "dauer": 7}, {"titel": "HINTER DER SCHUTZTÜR", "text": "Folgt der Messleitung in die Funkwarte. Hinter dem Schott geht es weiter zum Kern.", "ort": "funkwarte", "effekt": "tuer", "bild": "ruhe", "dauer": 5, "weg": "Beobachtungskammer → Funkwarte", "einstiegImFilm": true}, {"titel": "DER BEFEHL AUS DEM PUFFER", "text": "„Warte geräumt“, meldet der Lautsprecher. Ihr steht noch vor dem Schott.", "ort": "funkwarte", "bild": "nothebel", "effekt": "schott-fall", "dauer": 4, "geraeusche": [{"art": "schutzalarm", "nach": 975}]}]}, "nullpunkt": {"titel": "Euer Signal oder das Feld", "zeilen": [{"titel": "VIER LEITUNGEN · EINE TRENNSTELLE", "text": "Die geprüften Leitungen stehen. Noch speist der gekoppelte Puffer das Notnetz. Auf dem Hörer läuft bereits eine Rückmeldung von draußen.", "ort": "kern", "effekt": "nullpunkt", "bild": "kern", "dauer": 9, "geraeusche": [{"art": "zischen", "nach": 2000}]}, {"titel": "AUF DEM AUSGANG: EURE STIMME", "text": "Am Ausgang springt die rote Lampe an. Der Puffer meldet, ihr hättet die Hilfe abbestellt. Erst danach schnappt das Relais zu. Das Signal ist schon da. Welche Verbindung lasst ihr offen?", "ort": "kern", "effekt": "herz", "bild": "kern", "dauer": 9, "geraeusche": [{"art": "vorzeichen", "nach": 870}, {"art": "taktanschlag", "nach": 2960}]}]}, "kontakt": {"titel": "Ihr habt gerufen", "zeilen": [{"titel": "DER RUFKREIS SCHLIESST", "text": "Ihr drückt die Taste. Das Relais klickt. Ein Schild unter dem Hörer sagt: Lokaler Ruf – kein Außenanschluss.", "ort": "mast", "bild": "ruf", "effekt": "gong", "dauer": 3}, {"titel": "JEMAND NIMMT AB", "text": "Die Rufleuchte N9 ist hier angegangen. Ich habe eben zweimal dasselbe Relais gehört. Habt ihr die Taste nur einmal gedrückt?", "ort": "mast", "bild": "ruf", "effekt": "intercom", "dauer": 6, "sprecher": "Unbekannte Stimme", "kanal": "Rufsäule N9 · Hausleitung per Kupferkabel", "geraeusche": [{"art": "relais", "nach": 500}, {"art": "relais", "nach": 1160}]}]}, "antwort": {"titel": "Die Stimme unter der Straße", "zeilen": [{"titel": "IHR ANTWORTET", "text": "Einmal. Unser Vorderreifen ist gerissen, und im Radio war der Knall schon vorher zu hören. Können Sie uns Hilfe holen?", "ort": "mast", "bild": "ruf", "effekt": "klick", "dauer": 5, "sprecher": "Ihr", "kanal": "Mikrofon der Rufsäule"}, {"titel": "EINE PERSON MELDET SICH", "text": "Ich bin Nika Voss, die diensthabende Technikerin von ASTER. Ich sitze hinter dem Quarantäneschott fest. Euer Knopf hat hier die Rufleuchte N9 eingeschaltet.", "ort": "mast", "bild": "ruf", "effekt": "intercom", "dauer": 8, "sprecher": "Nika Voss", "kanal": "Hausleitung · Quarantänetrakt · Spur 01"}, {"titel": "ERST DRAUSSEN VERSUCHEN", "text": "Am Satellitensender könnt ihr zwei Signale abgleichen. Wenn die Rückmeldung früher kommt als euer eigener Impuls, steckt die Antenne noch im Versuchskreis. Trennt den Vorlauf.", "ort": "mast", "bild": "pult", "effekt": "funk", "dauer": 7, "sprecher": "Nika Voss", "kanal": "Hausleitung · Quarantänetrakt · Spur 01"}]}, "nothebel": {"titel": "Unter Last gehalten", "zeilen": [{"titel": "DER HANDKREIS GREIFT", "text": "Die Riegel geben nach. Hinter dem Schott liegt der Übergang zum Kern.", "ort": "funkwarte", "bild": "nothebel", "effekt": "schott-halt", "dauer": 4}]}, "notkreis": {"titel": "Der Notkreis übernimmt", "zeilen": [{"titel": "DRUCK ÜBER DIE NEBENLEITUNG", "text": "Der Notabzug spuckt Dampf aus. Das Schott öffnet sich erst nach dem Druckstoß.", "ort": "funkwarte", "bild": "nothebel", "effekt": "schott-abzug", "dauer": 5}]}, "resonanz": {"titel": "Die Absorber greifen", "zeilen": [{"titel": "DAS ECHO STIRBT IN DER WAND", "text": "Ein Schlag läuft vom ersten Schirm zum letzten. Das zweite Echo bleibt aus. Der Abzug zur Gegenstromhalle öffnet sich.", "ort": "resonanz", "bild": "schirme", "effekt": "absorbieren", "dauer": 6}]}, "relais": {"titel": "Unterbrochener Vorlauf", "zeilen": [{"titel": "DER IMPULS BLEIBT AUF KUPFER", "text": "Die Relais ziehen nacheinander an. Der Vorlauf erreicht nur noch die erste Kammer. Der letzte echte Kontakt gibt den Zugang zur Ankerbrücke frei.", "ort": "relais", "bild": "staffel", "effekt": "relaisfrei", "dauer": 6}]}};
    const ZEUGNISSE = ["Der Van blinkt rot. Der Mast blinkt weiß.", "Die Stimme im Hörer kommt über Kupferdraht.", "Beim Stehenbleiben klingt noch ein zweiter Schritt.", "Die Quarantänelampe ist orange.", "Im Depot steht eine frische Kaffeetasse.", "Das Notrufschild nennt N9 ausdrücklich.", "Das Evakuierungsdatum ist heute.", "Die Turbine steht seit dem Alarm still."];
    const HINWEISE = {
        funk: ['Die Tabelle am zweiten Messkopf ordnet den beiden Impulsformen ihre Kennungen zu.', 'Die Richtungsanzeige am eigenen Pult sagt, ob die Impulse in natürlicher Folge oder im Vorlauf ankamen.', 'Im Vorlauf wurde der zweite Impuls zuerst aufgezeichnet. Stelle fürs Senden die beiden Kennungen dann in umgekehrter Reihenfolge ein.'],
        schleuse: ['Sammelt die Summe aller Drücke und die Differenzen benachbarter Ventile.', 'Drückt jeden Druck durch A aus: B = A minus (A−B), danach C entsprechend. Setzt alles in die Gesamtsumme ein.', 'Teilt nach dem Zusammenfassen durch die Anzahl der Ventile. Kontrolliert danach jede Differenz und die Summe.'],
        gang: ['Tragt die roten Felder ALLER Sensoren auf derselben Karte zusammen.', 'Die sicheren Felder bilden einen zusammenhängenden Weg von 1 nach 16. Diagonale Schritte sind nicht erlaubt.', 'Ein vollständiger Weg hat sieben Felder einschließlich Start und Ziel. Jede Person bestätigt genau dieselbe Route.'],
        echo: ['Sammelt zunächst alle Aussagen. „Vor“ bedeutet nicht unmittelbar davor.', 'Probiert die fünf Positionen durch und streicht jede Reihenfolge, die auch nur eine Aussage verletzt.', 'Es gibt genau eine Reihenfolge. Jedes Teammitglied muss die fünf Karten auf seinem Gerät genauso anordnen.'],
        strom: ['Fragt nach den Zielwerten eurer eigenen Stellglieder. Euer Blatt erklärt andere Stellglieder.', 'Geht von links nach rechts vor. Ziel minus Ausgangswert minus vorherige Drehung ergibt die benötigte eigene Drehung.', 'Rechnet modulo 5: Ein negatives Ergebnis erhält so oft +5, bis es zwischen 0 und 4 liegt. Das letzte Stellglied hat keinen rechten Nachbarn.'],
        anker: ['Lest die Überschrift eures privaten Blattes: Die Folge gehört einer ANDEREN Person.', 'Gebt alle vier Zeichen vor dem Start weiter. Dann melden alle Bereitschaft und bestätigen pro Impuls das eigene Zeichen.', 'Das Zeitfenster gilt pro Impuls, nicht für alle vier zusammen. Nach einem Fehlschlag könnt ihr die gesamte Folge mit neuer Bereitschaft wiederholen.'],
        zeugen: ['Gleicht Messpfad, optische Marke und Messblende ab. Zwei Kanäle können in allen Merkmalen übereinstimmen.', 'Löst auf den verbliebenen Kanälen je einen Blindimpuls aus. Der Keramikanschlag definiert 0 ms.', 'Eine Spur mit negativen Millisekunden gehört zum Vorlauf. Die passende Kontrollspur meldet sich erst nach dem Anschlag.'],
        resonanz: ['Sammelt die Modellversuche. Jede Reihe zählt richtige Schirme am richtigen Platz und zusätzlich richtige Schirme auf falschen Plätzen.', 'Mehrfach vorkommende Materialien zählen nur bis zu ihrer benötigten Stückzahl. Teste eine Belegung an mehreren Protokollen.', 'Vier Plätze mit drei Materialien ergeben 81 Möglichkeiten. Streicht Kandidaten, die auch nur einer Messreihe widersprechen.'],
        relais: ['Die Karte gehört dem genannten Platz in deinem Trupp. Teile den Kontakt vor der Freigabe mit.', 'Beginnt erst, wenn alle ihre Information haben. Drehe deinen Kontakt vorab in die empfohlene Stellung.', 'Reiche das Signal weiter, sobald dein Eingang freigegeben ist. Jeder Übergang hat eine separate Frist.'],
        nullpunkt: ['Das Panel zeigt pro Leitung eine Referenzbuchse. Die Messstreifen liefern Verschiebungen.', 'Rechnet für eine Leitung die Abweichungen aller Plätze zur Referenz hinzu. Ein Minus bedeutet eine Buchse weiter links.', 'Wählt die Ergebnisse für Notruf, Versuchsfeld, Schutzschott und Originalband. Die Buchsennummern liegen zwischen 0 und 9.']
    };
    const STOERUNGEN = {
        funk: ['Die Antenne fällt auf Rückempfang. Der Puffer wiederholt euren letzten Impuls.', 'vorzeichen'],
        schleuse: ['Der Nebenabzug fährt auf. Der Druckkreis muss sich entlasten.', 'membran'],
        gang: ['Die Prüfsonde meldet einen Einschlag vor dem Aufsetzen. Der Steg bleibt verriegelt.', 'metalllast'],
        echo: ['Der Recorder springt auf eine verfälschte Spur. Das Originalband läuft wieder an.', 'bandsprung'],
        strom: ['Der Rotor läuft gegen die Antriebsphase. Das Pult trennt beide Stellglieder vom Netz.', 'rotorlast'],
        anker: ['Die Halteringe schlagen gegen das Gehäuse. Der Ankerverbund fällt in den Leerlauf.', 'metalllast'],
        zeugen: ['Das Signal antwortet auf den falschen Prüfpfad. Vergleicht den Anschlag erneut.', 'blindimpuls'],
        resonanz: ['Das Echo läuft an einem Schirm vorbei zurück in die Kammer. Der Abzug bleibt verriegelt.', 'metalllast'],
        relais: ['Der Impuls bricht vor dem letzten Kontakt ab. Die Staffel fährt in die Ausgangslage zurück.', 'trennschlag'],
        nullpunkt: ['Eine falsche Buchse speist den Versuch zurück ins Notnetz. Der Schutz trennt den Ausgang.', 'trennschlag']
    };
    const clone = x => JSON.parse(JSON.stringify(x));
    function bauen(entwurf, stufe = 'schwer', seed = Date.now()) {
        if (!Clavis.STUFEN[stufe])
            stufe = 'schwer';
        return { oeffentlich: { premium: 'arizona', nurTeam: false, titel: VORLAGE.titel, welt: 'labor', alter: 'ab14', stufe, minuten: ({ leicht: 95, mittel: 85, schwer: 72, experte: 60 })[stufe], minSpieler: 1, maxSpieler: 8, orte: ORTE, aufgaben: AUFGABEN, funde: FUNDE, stationen: Object.fromEntries([...AUFGABEN, ...Object.values(ZUSATZ)].map(a => [a.id, { ...a, mech: 'arizona_' + a.id }])), filmwelt: true, festeKamera: true, route: Object.keys(ORTE), szenen: AUFGABEN.map(a => ({ titel: a.titel, stationen: [a.id] })), stimmung: VORLAGE.stimmung, schreck: { standard: entwurf.jumpscares !== false, staerke: 6 }, hinweisKosten: ({ leicht: 25, mittel: 40, schwer: 55, experte: 75 })[stufe] }, geheim: { seed, runden: {} }, ersetzt: [] };
    }
    function erstellen(gebaut, { senden, beiEnde, jetzt = Date.now, intervall = setInterval, aufheben = clearInterval }) {
        const R = gebaut.oeffentlich, G = gebaut.geheim, NPC = '__janus_npc_nika';
        const L = { phase: 'lobby', host: null, personen: new Map(), roster: [], bereit: {}, stage: 0, gruppen: [], rev: 0, seq: 0, start: null, pauseSeit: null, pauseSum: 0, manuell: false, scene: null, vote: null, zwischenfall: null, wahl: {}, geloest: {}, journal: [], chat: [], strafe: 0, ende: null, momente: new Set(), versuche: 0, hinweiseGesamt: 0, testlauf: false, uebersprungen: 0, prolog: { schritt: 'reifen', erledigt: [] } };
        let tick, gestoppt = false, aufgaben = AUFGABEN;
        let route = Object.keys(ORTE).filter(id => !ZUSATZ[id]);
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
        const spielzeit = () => L.start === null ? 0 : (L.pauseSeit ?? jetzt()) - L.start - L.pauseSum;
        const rest = () => L.testlauf ? R.minuten * 60000 : Math.max(0, R.minuten * 60000 - spielzeit() - L.strafe * 1000);
        const notiz = (titel, text, art = 'fund') => L.journal.push({ id: ++L.seq, titel, text, art });
        const gruppeVon = id => L.gruppen.find(g => g.ids.includes(id));
        function letzterOrt() {
            if (L.prolog.schritt !== 'fertig')
                return route.indexOf(['reifen', 'telefon'].includes(L.prolog.schritt) ? 'pannenplatz' : L.prolog.schritt === 'weg' ? 'zugang' : 'mast');
            if (L.stage >= aufgaben.length) return route.indexOf('notausgang');
            const ort = aufgaben[L.stage].id === 'nullpunkt' && !L.wahl.daten ? 'funkwarte' : aufgaben[L.stage].ort;
            return route.indexOf(ort);
        }
        function stand() { return clone({ typ: 'stand', phase: L.phase, restMs: rest(), geloest: L.geloest, hinweise: {}, wort: [], spieler: [...L.personen.values()].filter(p => p.da && !p.npc).map(p => ({ id: p.id, name: p.name })), arizona: { seq: ++L.seq, serverZeit: jetzt(), uhr: spielzeit(), stage: L.stage, plan: aufgaben.map(a => a.id), route, roster: teilnehmer().map(p => ({ id: p.id, name: p.name, da: p.da })), bereit: L.bereit, pausen: pausen(), scene: L.scene, vote: L.vote, zwischenfall: L.zwischenfall, wahl: L.wahl, journal: L.journal, chat: L.chat.slice(-20), gruppen: L.gruppen.map(g => ({ id: g.id, ids: g.ids, namen: g.ids.map(id => L.personen.get(id).name), fertig: g.fertig, abgegeben: Object.keys(g.abgaben), bereit: Object.keys(g.bereit), impuls: g.impuls, bis: g.bis, hinweise: g.hinweise, versuche: g.versuche, stoerung: g.stoerung, schaltung: g.schaltung })), fehlen: fehlen().map(p => ({ id: p.id, name: p.name })), spaet: [...L.personen.values()].filter(p => p.da && !p.npc && !L.roster.includes(p.id)).map(p => ({ id: p.id, name: p.name })), strafe: L.strafe, solo: !!L.npc, testlauf: L.testlauf, prolog: L.prolog, trupps: (L.trupps || []).map(t => ({ id: t.id, ids: t.ids })), freigegeben: route.slice(0, letzterOrt() + 1), positionen: L.positionen || {}, geraet: L.geraet || {} } }); }
        function privat(id) { const p = L.personen.get(id), g = gruppeVon(id), rolle = g?.ids.indexOf(id), q = g ? G.runden[g.id] : null; return clone({ typ: 'arizona_priv', an: id, seq: L.seq, rev: L.rev, stage: L.stage, zeuge: ZEUGNISSE[Math.max(0, L.roster.indexOf(id)) % ZEUGNISSE.length], daten: g && L.prolog.schritt === 'fertig' ? { gruppe: g.id, p: q.p, ...q.privat[rolle], eigeneAbgabe: g.abgaben[id] ?? null, proben: g.proben[id] || {}, solo: !!L.npc, nika: g.npcTeilen ? { name: 'Nika Voss', blatt: q.privat[1].blatt, hinweis: q.privat[1].hinweis } : null, trupp: (L.trupps || []).find(t => t.ids.includes(id))?.ids || [], chat: ((L.trupps || []).find(t => t.ids.includes(id))?.chat || []).slice(-16) } : null, zuschauer: L.phase === 'spiel' && !L.roster.includes(id) }); }
        function melden(personal = false) {
            if (gestoppt)
                return;
            syncPause();
            senden(stand(), null, !personal);
            if (personal)
                for (const p of L.personen.values())
                    if (p.da && !p.npc)
                        senden(privat(p.id), p.id);
        }
        function scene(id) {
            if (!SZENEN[id])
                return;
            L.scene = { ...clone(SZENEN[id]), id: id + ':' + (++L.seq), bestaetigt: [] };
            if (id === 'antwort' && L.npc)
                L.scene.zeilen.at(-1).text = 'Meine Leitung endet an deiner Rufsäule. Am Satellitensender kannst du zwei Signale vergleichen. Ich lese dir dazu den zweiten Messplatz ab. Dreht sich die Zeitfolge um, steckt der Sender im Versuchskreis.';
            notiz(L.scene.titel, L.scene.zeilen.map(z => [z.titel, z.weg, z.sprecher ? z.sprecher + ' · ' + z.kanal : '', z.text,
                ...(z.stimmen || []).map(s => s.sprecher + ' · ' + s.kanal + ' · ' + s.text)].filter(Boolean).join('\n')).join('\n\n'), 'szene');
            syncPause();
        }
        function setup(stage) {
            L.stage = stage;
            L.geraet = {};
            const vorher = aufgaben[stage - 1];
            const standort = vorher ? SZENEN[vorher.id].zeilen.at(-1).ort : 'mast';
            L.positionen = Object.fromEntries(L.roster.map(id => [id, standort]));
            L.rev++;
            L.gruppen = [];
            const operationIds = L.roster.concat(L.npc ? [NPC] : []);
            L.trupps = ClavisArizonaLogik.gruppen(operationIds, G.seed ^ Math.imul(stage + 1, 0x45d9f3b) ^ L.rev).map((ids, i) => ({ id: "t" + L.rev + "-" + i, ids, chat: [] }));
            if (stage >= aufgaben.length)
                return;
            const ids = [operationIds];
            ids.forEach((team, i) => {
                const id = 'j' + stage + '-' + L.rev + '-' + i;
                L.gruppen.push({ id, ids: team, fertig: false, abgaben: {}, bereit: {}, impuls: 0, bis: null, hinweise: [], chat: [], versuche: 0, proben: {}, schaltung: {} });
                const runde = ClavisArizonaLogik.sequenz(aufgaben[stage].id, team.map(id => L.personen.get(id)), G.seed ^ Math.imul(stage + 5, 73471) ^ Math.imul(i + 7, 23497), R.stufe, L.trupps.map(t => t.ids));
                if (runde.p.art === 'anker')
                    runde.p.fenster += L.wahl.versorgung === 'puffer' ? -4 : 6;
                G.runden[id] = runde;
            });
        }
        function abstimmung(key) {
            const fragen = {
                versorgung: {
                    titel: 'Was speist die Turbine?',
                    text: 'Der Vorlauf sitzt im großen Puffer. Über ihn könnt ihr sofort in den Gegenstrom. Oder ihr schaltet auf den getrennten Reservekreis um und nehmt euch mehr Zeit an der Ankerbrücke.',
                    optionen: [['isolieren', 'Reservekreis schalten', '35 Sekunden zum Umschalten. Sechs Sekunden mehr pro Ankerimpuls.'],
                        ['puffer', 'Puffer eingeschaltet lassen', 'Weiter ohne Umweg. Der Vorlauf verkürzt jeden Ankerimpuls um vier Sekunden.']]
                },
                nika: { titel: 'Ein Ausgang aus dem Quarantänetrakt',
                    text: 'Der Weg zum Kern ist frei. Über den geprüften Stromkreis könnt ihr jetzt Nikas Quarantänetür öffnen. Ein Seitengang führt von dort in die Funkwarte.',
                    optionen: [['retten', 'Nika befreien', '45 Sekunden für den Transfer in die abgeschirmte Warte.'],
                        ['halten', 'Quarantänetür geschlossen lassen', 'Nika bleibt in der geschützten Quarantäne.']] },
                daten: { titel: 'Welche Spur bleibt?',
                    text: 'Die mechanische Originalspur lässt sich aus dem Versuchskreis heraus kopieren. Der gekoppelte Puffer enthält dieselben Aufnahmen und kann sie als Notruf senden.',
                    optionen: [['sichern', 'Originalband auskoppeln', '60 Sekunden für eine getrennte Spur als Beweis.'],
                        ['loeschen', 'Aufzeichnungspuffer löschen', 'Die falschen Ansagen verschwinden zusammen mit dem Archiv.']] },
                finale: { titel: 'Welche Verbindung bleibt offen?',
                    text: 'Beim Trennen müsst ihr alle denselben Kreis wählen. Ihr könnt eure Stimme ändern, bis die Schaltung einstimmig gewählt ist.',
                    optionen: [['versiegeln', 'Hart trennen', 'Feld aus. Euer Sender erhält einen eigenen Ausgang.'],
                        ['oeffnen', 'Notruf sofort senden', 'Der Notruf geht sofort heraus. Der Puffer bleibt am Feld.'],
                        ['uebernehmen', 'Kalt sichern', 'Den Sender abtrennen und den Vorlauf im isolierten Speicher halten.']] }
            };
            L.vote = { key, ...fragen[key], stimmen: {}, einstimmig: key === 'finale' };
        }
        function ende(geschafft, grund = 'zeit') {
            if (gestoppt || L.ende)
                return;
            aufheben(tick);
            const w = L.wahl;
            let titel, text, nach;
            if (!geschafft) {
                titel = 'Der nächste Versuch';
                text = L.geloest.funk
                    ? 'Die Feldgrenze erreicht die Senderleitung, bevor ihr sie trennen könnt. Eure Notleuchten erlöschen der Reihe nach. In der Ferne schließen die Schutzschotten.'
                    : 'Über der Straße geht die Rufleuchte aus. Die Antenne versucht noch einmal, den Empfänger zu finden. Eure Meldung erreicht den Satelliten nicht.';
                nach = grund === 'aufgegeben' ? 'Der Einsatz ist abgebrochen. Die Versuchsanlage bleibt in Betrieb.' : 'Auf dem Notsender erscheint eine fremde Stimme: „Hier ist alles in Ordnung.“ Euer echter Hilferuf bleibt im Puffer.';
            }
            else if (w.finale === 'versiegeln') {
                titel = w.nika === 'retten' ? 'Ein Morgen ohne Aufnahme' : 'Die Straße und das Glas';
                text = 'Der Hebel trennt den Kreis. Im Prüfglas steht der Vorlauf noch einen Augenblick, dann fällt er in sich zusammen. Ihr klopft gegen das Geländer. Diesmal folgt das Echo erst danach. Der Satellit bestätigt euren echten Ruf.';
                nach = (w.nika === 'retten' ? 'Nika steigt mit euch ins Morgenlicht. ' : 'Ihr erreicht die Straße; Nika bleibt hinter der Quarantänetür zurück. Ihr gebt ihren Standort an die Rettung weiter. ') + 'Der Reifen ist noch platt. Hilfe ist unterwegs. ' + (w.daten === 'sichern' ? 'Die gesicherten Originalbänder belegen den Vorfall.' : 'Der Datenpuffer ist leer; eure gemeinsamen Beobachtungen bleiben.');
            }
            else if (w.finale === 'oeffnen') {
                titel = 'Eine Stimme zu viel';
                text = 'Für einen Moment klingt die Verbindung frei. Dann antwortet die Leitstelle auf eine Frage, die ihr erst aussprechen wollt. Der gekoppelte Puffer hat den Vorlauf in das öffentliche Netz gebracht.';
                nach = 'Ihr entkommt durch den Notausgang. Euer Van steht noch im Staub. Zwei Rettungsstellen melden sich gleichzeitig. Beide behaupten, die echte zu sein. Ihr müsst wieder vergleichen. ' + (w.nika === 'retten' ? 'Nika ist bei euch.' : 'Nika bleibt im Quarantänetrakt.');
            }
            else {
                titel = 'Was im Dunkeln bleibt';
                text = 'Der Notruf geht auf Kupfer hinaus. Hinter der abgeschirmten Scheibe spult eine Spur weiter. Ihr wartet einen Schlag lang. Der Vorlauf bleibt im Speicher und erreicht die Tür nicht.';
                nach = (w.nika === 'retten' ? 'Nika kommt mit euch hinaus. ' : 'Ihr nennt der Leitstelle Nikas verbliebenen Standort. ') + 'Hilfe fährt zu eurem liegengebliebenen Van. Im Labor bleibt ein versiegelter Speicher zurück. Die Originaldaten ' + (w.daten === 'sichern' ? 'liegen als Beweis bei euch.' : 'sind gelöscht. Nur der unbekannte Kern bleibt.');
            }
            L.ende = { geschafft, grund, zeit: Math.max(0, R.minuten * 60000 - rest()), sterne: geschafft && !L.testlauf ? 1 + (w.finale === 'versiegeln' ? 1 : 0) + (w.finale === 'versiegeln' && w.nika === 'retten' ? 1 : 0) : 0, hinweise: L.hinweiseGesamt, geloest: Object.keys(L.geloest).length - L.uebersprungen, stationen: aufgaben.length, wort: '', testlauf: L.testlauf, arizona: { titel, text, nach, wahl: clone(w), personen: teilnehmer().map(p => p.name), uebersprungen: L.uebersprungen } };
            L.phase = 'ende';
            senden({ typ: 'ende', ergebnis: clone(L.ende) });
            beiEnde?.(clone(L.ende));
        }
        function next(g) {
            g.fertig = true;
            g.bis = null;
            notiz('Gruppe ' + (L.gruppen.indexOf(g) + 1) + ' · ' + aufgaben[L.stage].titel, g.ids.map(id => L.personen.get(id).name).join(', ') + ' haben ihre unabhängigen Beiträge zusammengeführt.', 'team');
            if (L.gruppen.every(x => x.fertig))
                stationFreigeben(false);
        }
        function relaisWeiter(g, q) {
            if (L.npc && g.ids[q.p.staffel[g.impuls]] === NPC) {
                g.abgaben[NPC] = q.antworten[q.p.staffel[g.impuls]];
                g.impuls++;
            }
            if (g.impuls === q.p.staffel.length) next(g);
            else g.bis = jetzt() + q.p.fenster * 1000;
        }
        function stationFreigeben(ueberspringen) {
            const stage = L.stage, aufgabe = aufgaben[stage];
            L.geloest[aufgabe.id] = true;
            if (ueberspringen) L.uebersprungen++;
            notiz(aufgabe.titel, ueberspringen ? 'Im Testlauf übersprungen.' : 'Alle Gruppen haben die Station gemeinsam freigegeben.', 'fortschritt');
            setup(stage + 1);
            if (aufgabe.id === 'echo') abstimmung('versorgung');
            if (aufgabe.id === 'nullpunkt') abstimmung('finale');
            scene(aufgabe.id);
        }
        function ausgangNotbetrieb(hauptweg) {
            L.wahl.schott = hauptweg ? 'nothebel' : 'notkreis';
            L.zwischenfall = null;
            if (!hauptweg && !L.testlauf)
                L.strafe += 45;
            scene(L.wahl.schott);
        }
        function notbetrieb(p, d) {
            const alarm = L.zwischenfall;
            if (alarm.zielRest !== null && rest() <= alarm.zielRest) {
                ausgangNotbetrieb(false);
                antwort(p, d, false, 'Der automatische Druckausgleich hat übernommen.');
            }
            else if (d.typ === 'arizona_notbetrieb_test' && L.testlauf && p.id === L.host) {
                ausgangNotbetrieb(true);
                antwort(p, d, true);
            }
            else if (d.typ === 'arizona_nothebel' && !alarm.entlastung) {
                if (!alarm.bereit.includes(p.id)) alarm.bereit.push(p.id);
                antwort(p, d, true);
            }
            else if (d.typ === 'arizona_entlasten' && !alarm.entlastung && L.roster.every(id => alarm.bereit.includes(id))) {
                const start = spielzeit();
                const grundfenster = ({ leicht: 6600, mittel: 5600, schwer: 4600, experte: 3800 })[R.stufe];
                const fenster = L.testlauf ? 7000 : grundfenster + Math.max(0, L.roster.length - 3) * 400;
                alarm.entlastung = { start, ab: start + 2100, bis: start + 2100 + fenster, riegel: [] };
                antwort(p, d, true);
            }
            else if (d.typ === 'arizona_riegel' && alarm.entlastung) {
                const dreh = alarm.entlastung;
                const zeit = spielzeit();
                if (zeit < dreh.ab || zeit > dreh.bis) {
                    alarm.entlastung = null;
                    alarm.stoesse++;
                    if (!L.testlauf) L.strafe += 7;
                    antwort(p, d, false, 'Der Gegendruck schlägt den Riegel zurück. Öffnet den Ablass erneut.');
                }
                else {
                    if (!dreh.riegel.includes(p.id)) dreh.riegel.push(p.id);
                    if (L.roster.every(id => dreh.riegel.includes(id))) ausgangNotbetrieb(true);
                    antwort(p, d, true);
                }
            }
            else return antwort(p, d, false, 'Der Schaltkreis wartet auf den angezeigten nächsten Schritt.');
            melden(true);
        }
        const antwort = (p, d, richtig, info = '', messung) => senden({ typ: 'antwort', nr: d.nr, richtig, info, messung }, p.id);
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
                        delete g.proben[d.alt];
                        delete g.schaltung[d.alt];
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
                if (L.zwischenfall) {
                    L.zwischenfall.bereit = L.zwischenfall.bereit.filter(id => id !== d.alt);
                    L.zwischenfall.entlastung = null;
                }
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
                if (L.roster.every(id => L.scene.bestaetigt.includes(id))) {
                    const id = L.scene.id.split(':')[0];
                    L.scene = null;
                    syncPause();
                    if (id === 'zeugen') {
                        const fenster = ({ leicht: 50, mittel: 42, schwer: 34, experte: 27 })[R.stufe];
                        L.zwischenfall = { zielRest: L.testlauf ? null : rest() - fenster * 1000, bereit: [], entlastung: null, stoesse: 0 };
                    }
                    else if (id === 'nothebel' || id === 'notkreis')
                        abstimmung('nika');
                }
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
            if (L.zwischenfall)
                return notbetrieb(p, d);
            if (d.typ === 'arizona_handlung') {
                const order = ['reifen', 'telefon', 'weg', 'ruf', 'antwort'];
                const at = order.indexOf(d.aktion);
                if (at < 0)
                    return antwort(p, d, false, 'Unbekannte Handlung.');
                if (L.prolog.erledigt.includes(d.aktion)) {
                    antwort(p, d, true);
                    return;
                }
                if (d.aktion !== L.prolog.schritt)
                    return antwort(p, d, false, 'Erledigt zuerst den angezeigten nächsten Schritt.');
                L.prolog.erledigt.push(d.aktion);
                L.prolog.schritt = order[at + 1] || 'fertig';
                if (d.aktion === 'reifen')
                    notiz('Reifenflanke gerissen', 'Der Schnitt im Vorderreifen lässt sich mit dem vorhandenen Dichtmittel nicht schließen.', 'beobachtung');
                if (d.aktion === 'telefon')
                    notiz('Kein Mobilfunk', 'Alle Telefone sind seit der Schlucht ohne Netz. Ein Notrufschild zeigt zur Rufsäule N9.', 'beobachtung');
                if (d.aktion === 'weg')
                    L.positionen = Object.fromEntries(L.roster.map(id => [id, 'mast']));
                if (d.aktion === 'ruf') {
                    scene('kontakt');
                    notiz('Ihr habt N9 gerufen', 'Die Außenruftaste hat den lokalen Rufkreis geschlossen. Erst danach meldet sich eine Person aus der Station.', 'handlung');
                }
                if (d.aktion === 'antwort') {
                    scene('antwort');
                    notiz('Euer Anliegen', 'Ihr habt der Person an der Hausleitung von eurer Panne erzählt. Sie stellt sich als Nika Voss vor.', 'handlung');
                }
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (L.prolog.schritt !== 'fertig')
                return antwort(p, d, false, 'Folgt zuerst dem nächsten Schritt an der Rufsäule.');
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
                        if (key === 'versorgung' && wert === 'isolieren' && !L.testlauf)
                            L.strafe += 35;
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
                const target = route.indexOf(d.ort), current = route.indexOf(L.positionen?.[p.id] || 'mast'), max = letzterOrt();
                if (target < 0 || target > max || Math.abs(target - current) > 1 && d.reise !== true)
                    return antwort(p, d, false, 'Der Weg dorthin ist noch nicht frei.');
                L.positionen ||= {};
                L.positionen[p.id] = d.ort;
                antwort(p, d, true);
                melden();
                return;
            }
            if (L.vote)
                return antwort(p, d, false, 'Entscheidet zuerst gemeinsam in der offenen Abstimmung.');
            if (d.typ === 'arizona_test_weiter') {
                const aufgabe = aufgaben[L.stage];
                if (!L.testlauf || !L.npc || p.id !== L.host || d.stage !== L.stage || !aufgabe || L.positionen[p.id] !== aufgabe.ort)
                    return antwort(p, d, false, 'Im Testlauf kannst du das aktuelle Rätsel direkt an seiner Station überspringen.');
                stationFreigeben(true);
                antwort(p, d, true);
                melden(true);
                return;
            }
            if (d.typ === 'arizona_lesen') {
                const ort = d.ort, i = d.index;
                if (!Object.hasOwn(ORTE, ort) || !Number.isInteger(i) || i < 0 || i > 1)
                    return antwort(p, d, false, 'Unbekannter Fund.');
                const max = letzterOrt(), idx = route.indexOf(ort);
                if (idx < 0 || idx > max)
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
            if (d.typ === 'arizona_nika') {
                if (!L.npc)
                    return antwort(p, d, false, 'Hier sind alle Messplätze mit echten Personen besetzt.');
                g.npcTeilen = true;
                const trupp = L.trupps.find(t => t.ids.includes(p.id));
                if (trupp && !trupp.chat.some(x => x.von === NPC))
                    trupp.chat.push({ id: ++L.seq, von: NPC, name: 'Nika', text: 'Deine Messwerte sind angekommen. Meine Anzeige gebe ich an deinen Messplatz weiter.' });
                antwort(p, d, true, 'Nika hat deine Messwerte erhalten.');
                melden(true);
                return;
            }
            if (L.npc && !g.npcTeilen)
                return antwort(p, d, false, 'Gib Nika zuerst deine Messwerte durch.');
            if (d.typ === 'arizona_blindimpuls') {
                if (q.p.art !== 'zeugen' || !Number.isInteger(d.kanal) || d.kanal < 0 || d.kanal >= q.p.quellen.length)
                    return antwort(p, d, false, 'Setze den Blindimpuls an einem Kanal des Prüfstands ab.');
                const proben = (g.proben[p.id] ||= {});
                const millisekunden = q.impulse[d.kanal];
                proben[d.kanal] = millisekunden;
                return antwort(p, d, true, 'Anschlag registriert.', { kanal: d.kanal, millisekunden });
            }
            if (d.typ === 'arizona_stellen') {
                const now = jetzt(), key = 'stellen:' + p.id;
                let stellwerte;
                if (q.p.art === 'strom' && Array.isArray(d.stellwerte) && d.stellwerte.length === 2 &&
                    d.stellwerte.every(v => Number.isInteger(v) && v >= 0 && v <= 4)) {
                    stellwerte = d.stellwerte.slice();
                    g.schaltung[p.id] = stellwerte;
                    senden({ typ: 'arizona_reaktion', rev: L.rev, stage: L.stage, von: p.id, wert: .5, stellwerte });
                    return;
                }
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
            if (d.typ === 'arizona_ankerbereit' || d.typ === 'arizona_relaisbereit') {
                const relais = d.typ === 'arizona_relaisbereit';
                if (q.p.art !== (relais ? 'relais' : 'anker') || g.bis)
                    return antwort(p, d, false, 'Ein Impuls läuft bereits.');
                g.bereit[p.id] = true;
                if (L.npc && g.npcTeilen)
                    g.bereit[NPC] = true;
                if (g.ids.every(id => g.bereit[id])) {
                    g.bis = jetzt() + q.p.fenster * 1000;
                    g.abgaben = {};
                    if (relais) relaisWeiter(g, q);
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
            const zeitkritisch = ['anker', 'relais'].includes(q.p.art);
            if (zeitkritisch && (!g.bis || d.impuls !== g.impuls))
                return antwort(p, d, false, 'Wartet, bis alle Anker bereit sind, und bestätigt den aktuellen Impuls.');
            if (zeitkritisch && jetzt() > g.bis) {
                reset(g, 'Das Impulsfenster ist abgelaufen.');
                antwort(p, d, false, 'Bitte vor dem Neustart erneut abstimmen.');
                melden(true);
                return;
            }
            const a = ClavisArizonaLogik.normal(q.p.art, rolle, d.antwort, q);
            if (a === null)
                return antwort(p, d, false, 'Die Eingabe hat nicht das erwartete Format.');
            if (q.p.art === 'relais') {
                if (q.p.staffel[g.impuls] !== rolle)
                    return antwort(p, d, false, 'Der Impuls ist noch an einem anderen Platz.');
                last.set(key, jetzt());
                if (a === q.antworten[rolle]) {
                    g.abgaben[p.id] = a;
                    g.impuls++;
                    relaisWeiter(g, q);
                    antwort(p, d, true, 'Der Kontakt greift. Der Impuls läuft weiter.');
                }
                else {
                    reset(g);
                    antwort(p, d, false, 'Der Kontakt lag falsch. Die Relaisstaffel setzt zurück.');
                }
                melden(true);
                return;
            }
            if (q.p.art === 'zeugen') {
                const proben = g.proben[p.id] || {};
                const kanal = q.p.quellen[a];
                const verglichen = q.p.quellen.some(k => k.id !== a && Object.hasOwn(proben, k.id) &&
                    k.werte.every((wert, i) => wert === kanal.werte[i]));
                if (!Object.hasOwn(proben, a) || !verglichen)
                    return antwort(p, d, false, 'Miss diesen Kanal und seinen signalgleichen Vergleichskanal mit je einem Blindimpuls.');
            }
            last.set(key, jetzt());
            g.abgaben[p.id] = clone(a);
            if (L.npc)
                g.abgaben[NPC] = clone(q.p.art === 'anker' ? q.antworten[1][g.impuls] : q.antworten[1]);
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
                    reset(g);
            }
            melden(true);
        }
        function reset(g, grund) {
            g.abgaben = {}; g.bereit = {}; g.bis = null; g.impuls = 0;
            g.versuche++; L.versuche++;
            const [text, effekt] = STOERUNGEN[aufgaben[L.stage].id];
            const sekunden = L.testlauf ? 0 : 20 + 5 * Math.min(g.versuche - 1, 2);
            L.strafe += sekunden;
            g.stoerung = { text: grund || text, effekt, sekunden };
            g.chat.push({ id: ++L.seq, von: 'janus', name: 'Stationsprotokoll', text: g.stoerung.text + (sekunden ? ' −' + sekunden + ' s.' : '') });
            if (g.versuche === 1) notiz('Schutzreaktion · ' + aufgaben[L.stage].titel, g.stoerung.text, 'anlage');
        }
        tick = intervall(() => {
            let persoenlich = false;
            if (gestoppt || L.phase !== 'spiel' || L.ende)
                return;
            syncPause();
            if (!pausen().length) {
                if (rest() <= 0)
                    return ende(false, 'zeit');
                if (L.zwischenfall?.zielRest != null && rest() <= L.zwischenfall.zielRest) {
                    ausgangNotbetrieb(false);
                    melden(true);
                    return;
                }
                if (L.zwischenfall?.entlastung && spielzeit() > L.zwischenfall.entlastung.bis) {
                    L.zwischenfall.entlastung = null;
                    L.zwischenfall.stoesse++;
                }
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
                if (gestoppt || !p?.id || p.id === NPC)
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
            }, eingang, stand, starten({ testlauf = false } = {}) {
                if (gestoppt || L.phase !== 'lobby')
                    return false;
                const aktiv = [...L.personen.values()].filter(p => p.da);
                const test = testlauf === true;
                const zulassung = test ? aktiv.length === 1 && aktiv[0].id === L.host
                    : aktiv.length >= 1 && aktiv.length <= 8 && aktiv.every(p => L.bereit[p.id]);
                if (!zulassung)
                    return false;
                L.testlauf = test;
                L.roster = aktiv.map(p => p.id);
                L.npc = aktiv.length === 1;
                const resonanz = test || ['schwer', 'experte'].includes(R.stufe), relais = test || !L.npc;
                aufgaben = AUFGABEN.flatMap(a => a.id === 'echo' && resonanz ? [a, ZUSATZ.resonanz]
                    : a.id === 'strom' && relais ? [a, ZUSATZ.relais] : [a]);
                route = Object.keys(ORTE).filter(id => id === 'resonanz' ? resonanz : id === 'relais' ? relais : true);
                if (L.npc)
                    L.personen.set(NPC, { id: NPC, name: 'Nika · Hausleitung', da: true, npc: true });
                L.phase = 'spiel';
                L.positionen = Object.fromEntries(L.roster.map(id => [id, 'pannenplatz']));
                L.start = jetzt();
                setup(0);
                L.positionen = Object.fromEntries(L.roster.map(id => [id, 'pannenplatz']));
                scene('intro');
                melden(true);
                return true;
            }, beenden: () => ende(false, 'aufgegeben'), stoppen() { gestoppt = true; aufheben(tick); }, get phase() { return L.phase; }, get ende() { return L.ende; } };
    }
    CLAVIS_VORLAGEN.unshift(VORLAGE);
    return { VORLAGE, bauen, erstellen };
})();
