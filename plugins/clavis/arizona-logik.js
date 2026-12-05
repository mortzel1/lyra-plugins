'use strict';
/* Nur beim Host: asymmetrische Aufgaben, private Rollenblätter und Lösungen. */
const ClavisArizonaLogik = (() => {
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const perm = a => a.length ? a.flatMap(x => perm(a.filter(y => y !== x)).map(p => [x, ...p])) : [[]];
    const ordnungen = perm([0, 1, 2, 3, 4]);
    const symbole = ['KREIS', 'DREIECK', 'WELLE', 'STERN', 'RAUTE', 'KREUZ'];
    const absorber = ['Filz', 'Keramik', 'Messing'];
    const belegungen = Array.from({ length: 81 }, (_, n) =>
        [27, 9, 3, 1].map(f => Math.floor(n / f) % 3));
    function resonanzmessung(probe, ziel) {
        const ort = probe.filter((v, i) => v === ziel[i]).length;
        const material = absorber.reduce((sum, _, i) => sum + Math.min(
            probe.filter(v => v === i).length, ziel.filter(v => v === i).length), 0);
        return [ort, material - ort];
    }
    const fits = (a, q) => q.art === 'vor' ? a.indexOf(q.a) < a.indexOf(q.b) : a[q.pos] !== q.a;
    function gruppen(ids, seed) {
        if (!Array.isArray(ids) || ids.length < 2 || ids.length > 8 || new Set(ids).size !== ids.length)
            throw new Error("Zwei bis acht unterschiedliche Referenzplätze erforderlich.");
        const r = Clavis.zufall(seed), mix = r.mischen(ids), out = [];
        while (mix.length) {
            const n = mix.length === 3 ? 3 : mix.length === 2 ? 2 : mix.length === 4 ? 2 : r.wahl([2, 3]);
            out.push(mix.splice(0, n));
        }
        return out;
    }
    function bauen(art, personen, seed, stufe = 'schwer') {
        const r = Clavis.zufall(seed), n = personen.length, namen = personen.map(p => p.name), privat = personen.map((p, i) => ({ rolle: i, name: p.name, partner: namen, hinweis: '', blatt: {} }));
        let p = { art }, antworten = [];
        if (art === 'funk') {
            const alphabet = r.mischen(symbole), zahlen = r.mischen([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6), folge = r.mischen(alphabet).slice(0, 4), reihenfolge = r.mischen([0, 1, 2, 3]);
            const code = reihenfolge.map(i => zahlen[alphabet.indexOf(folge[i])]);
            p = { art, symbole: alphabet, rollen: ['Empfang', 'Chiffrierung', 'Phasenlage'].slice(0, n), anleitung: 'Empfang gibt vier Ziffern ein. Chiffrierung bestätigt ihre Summe modulo 10. Bei drei Personen bestätigt Phasenlage (2 × erste Ziffer + letzte Ziffer) modulo 10. Gelesen wird in der nummerierten Reihenfolge.' };
            privat[0].blatt = { typ: 'empfang', folge, reihenfolge: n === 2 ? reihenfolge : null };
            privat[0].hinweis = 'Du siehst das Signal, aber nicht die Ziffern. Beschreibe deine vier Zeichen. Erfrage die Chiffrierung' + (n === 3 ? ' und Phasenlage.' : '.');
            privat[1].blatt = { typ: 'chiffre', paare: alphabet.map((s, i) => [s, zahlen[i]]) };
            privat[1].hinweis = 'Nur du besitzt die Übersetzung. Erfrage die empfangenen Zeichen und bestätige die Ziffernsumme modulo 10.';
            if (n === 3) {
                privat[2].blatt = { typ: 'phase', reihenfolge };
                privat[2].hinweis = 'Nur du kennst die Leserichtung. Die Zahlen bezeichnen Positionen im ursprünglichen Signal. Erfrage danach die erste und letzte Ziffer.';
            }
            antworten = [code.join(''), code.reduce((s, x) => s + x, 0) % 10, ...(n === 3 ? [(2 * code[0] + code[3]) % 10] : [])];
        }
        else if (art === 'schleuse') {
            const werte = Array.from({ length: n }, () => r.zahl(2, 8));
            p = { art, rollen: namen.map((_, i) => 'Ventil ' + String.fromCharCode(65 + i)), anleitung: 'Jede Person bedient genau ihr Ventil. Tauscht eure Messwerte aus und bestimmt die unbekannten ganzzahligen Drücke. Alle Ventile müssen gemeinsam stimmen. Einheit: bar.' };
            privat.forEach((x, i) => {
                const next = (i + 1) % n;
                x.blatt = { typ: 'druck', a: i, b: n === 2 ? 1 : next, art: n === 2 && i === 1 ? 'differenz' : 'summe', wert: n === 2 && i === 1 ? werte[0] - werte[1] : werte[i] + werte[next] };
                if (n === 2)
                    x.blatt.a = 0;
                x.hinweis = 'Dein Messgerät zeigt ' + (x.blatt.art === 'summe' ? 'die Summe zweier Drücke.' : 'die Differenz A minus B, auch wenn sie negativ ist.') + ' Dein eigenes Ventil kannst nur du stellen.';
            });
            antworten = werte;
        }
        else if (art === 'gang') {
            const paths = [];
            function walk(path) {
                const at = path.at(-1);
                if (at === 15) {
                    paths.push(path);
                    return;
                }
                if (at % 4 < 3)
                    walk([...path, at + 1]);
                if (at < 12)
                    walk([...path, at + 4]);
            }
            walk([0]);
            let path, teile;
            for (let versuch = 0; versuch < 200; versuch++) {
                path = r.wahl(paths.filter(a => a.slice(2).filter((x, i) => x - a[i + 1] !== a[i + 1] - a[i]).length >= 2));
                const blocked = r.mischen(Array.from({ length: 16 }, (_, i) => i).filter(i => !path.includes(i)));
                teile = Array.from({ length: n }, (_, i) => blocked.filter((_, j) => j % n === i));
                if (teile.every(t => paths.filter(a => !a.some(x => t.includes(x))).length > 1))
                    break;
            }
            p = { art, groesse: 4, start: 0, ziel: 15, rollen: namen.map((_, i) => 'Sensor ' + (i + 1)), anleitung: 'Der Vorlauf löst auf einzelnen Platten einen Ausschlag aus, bevor jemand darauf steht. Jeder Messkopf hört einen anderen Teil dieser Spur. Legt alle Ausschläge übereinander. Steuert die Sonde vom Eingang bis zum Übergang auf den Platten, die in allen Messungen ruhig bleiben.' };
            privat.forEach((x, i) => { x.blatt = { typ: 'karte', verbot: teile[i] }; x.hinweis = 'Rote Felder sind auf DEINEM Sensor gefährlich. Unmarkierte Felder können auf einem anderen Sensor rot sein. Ein Schritt führt nur waagerecht oder senkrecht.'; });
            antworten = privat.map(() => path);
        }
        else if (art === 'echo') {
            const ziel = r.mischen([0, 1, 2, 3, 4]), cand = [];
            for (let i = 0; i < 5; i++)
                for (let j = i + 1; j < 5; j++)
                    cand.push({ art: 'vor', a: ziel[i], b: ziel[j] });
            for (let i = 0; i < 5; i++)
                for (let j = 0; j < 5; j++)
                    if (ziel[j] !== i)
                        cand.push({ art: 'nicht', a: i, pos: j });
            let rest = ordnungen, regeln = [];
            for (const q of r.mischen(cand)) {
                const z = rest.filter(a => fits(a, q));
                if (z.length < rest.length) {
                    regeln.push(q);
                    rest = z;
                }
                if (rest.length === 1)
                    break;
            }
            let teile;
            for (let v = 0; v < 200; v++) {
                const mix = r.mischen(regeln);
                teile = Array.from({ length: n }, (_, i) => mix.filter((_, j) => j % n === i));
                if (teile.every(t => t.length && ordnungen.filter(a => t.every(q => fits(a, q))).length > 1))
                    break;
            }
            if (!teile.every(t => t.length && ordnungen.filter(a => t.every(q => fits(a, q))).length > 1)) {
                regeln = ziel.slice(1).map((b, i) => ({ art: 'vor', a: ziel[i], b }));
                teile = Array.from({ length: n }, (_, i) => regeln.filter((_, j) => j % n === i));
            }
            const karten = ['Die leere Flasche', 'Der Vogel im Raum', 'Die zweite Schattenkante', 'Die stehende Uhr', 'Die Hand am Glas'];
            p = { art, karten, rollen: namen.map((_, i) => 'Archivspur ' + (i + 1)), anleitung: 'Fünf Aufnahmen zeigen dasselbe Experiment. Ihre Zeitstempel sind gefälscht. Nur eure getrennten Beobachtungen bleiben wahr. Ordnet alle fünf Aufnahmen vom frühesten zum spätesten Ereignis. Jede Person bestätigt dieselbe Reihenfolge.' };
            privat.forEach((x, i) => { x.blatt = { typ: 'regeln', regeln: teile[i].map(q => ({ ...q, text: q.art === 'vor' ? '„' + karten[q.a] + '“ geschah vor „' + karten[q.b] + '“.' : '„' + karten[q.a] + '“ war nicht die ' + (q.pos + 1) + '. Aufnahme.' })) }; x.hinweis = 'Deine Beobachtungen allein reichen nicht für eine eindeutige Reihenfolge. Notiert auch die Aussagen eurer Partner.'; });
            antworten = privat.map(() => ziel);
        }
        else if (art === 'strom') {
            const start = Array.from({ length: n * 2 }, () => r.zahl(0, 4)), drehungen = Array.from({ length: n * 2 }, () => r.zahl(0, 4)), ziel = start.map((v, i) => (v + drehungen[i] + (i ? drehungen[i - 1] : 0)) % 5);
            p = { art, start, anzahl: n * 2, rollen: namen.map((_, i) => 'Stellglied ' + (i * 2 + 1) + ' / ' + (i * 2 + 2)), anleitung: 'Jede Drehung erhöht die eigene Anzeige UND die unmittelbar rechts daneben um 1, nach 4 folgt 0. Stellglieder gehören paarweise zu euch. Die Zielanzeigen deines Paares liegen bei einer anderen Person. Beginnt links und gleicht die Anzeigen der Reihe nach ab. Eingabe: Drehungen ab der Ausgangslage.' };
            privat.forEach((x, i) => { const next = (i + 1) % n; x.blatt = { typ: 'schaltung', eigene: [i * 2, i * 2 + 1], fuer: namen[next], ziele: [{ index: next * 2, wert: ziel[next * 2] }, { index: next * 2 + 1, wert: ziel[next * 2 + 1] }] }; x.hinweis = 'Du besitzt das Kalibrierblatt für ' + namen[next] + '. Die beiden eigenen Zielwerte musst du erfragen. Berücksichtigt auch die Drehung am vorherigen Stellglied.'; });
            antworten = privat.map((_, i) => drehungen.slice(i * 2, i * 2 + 2));
        }
        else if (art === 'anker') {
            const folgen = privat.map(() => Array.from({ length: 4 }, () => r.zahl(0, 3)));
            p = { art, symbole: ['KREIS', 'DREIECK', 'WELLE', 'STERN'], runden: 4, fenster: ({ leicht: 35, mittel: 30, schwer: 24, experte: 20 })[stufe], rollen: namen.map((_, i) => 'Anker ' + (i + 1)), anleitung: 'Vier Umschaltphasen halten die Brücke im Gegenfeld. Den vorgesehenen Pegel deines Ankers kennt ein anderer Messplatz. Meldet gemeinsam Bereitschaft und setzt bei jeder Schaltphase alle Anker auf ihren eigenen Pegel. Bei Resonanz springt der Verbund zurück in den Leerlauf.' };
            privat.forEach((x, i) => { const next = (i + 1) % n; x.blatt = { typ: 'impulse', fuer: namen[next], folge: folgen[next] }; x.hinweis = 'Diese vier Zeichen gehören zu ' + namen[next] + ', nicht zu dir. Erfrage deine eigene Folge bei einem anderen Gruppenmitglied. Kein Geräusch muss erkannt werden.'; });
            antworten = folgen;
        }
        else if (art === 'zeugen') {
            const bits = [r.zahl(0, 1), r.zahl(0, 1), r.zahl(0, 1)], ziel = bits[0] * 4 + bits[1] * 2 + bits[2];
            const felder = [['Messpfad', ['Kupfer A', 'Kupfer B']], ['Optische Marke', ['links', 'rechts']], ['Messblende', ['geriffelt', 'glatt']]];
            const eigenschaften = i => felder.map((f, j) => f[1][(i >> (2 - j)) & 1]);
            const kopie = ziel ^ 1;
            p = { art, rollen: namen.map((_, i) => 'Blindprüfstand ' + (i + 1)), felder: felder.map(x => x[0]), quellen: Array.from({ length: 8 }, (_, i) => ({ id: i, name: 'Kanal ' + String.fromCharCode(65 + i), werte: eigenschaften(i === kopie ? ziel : i) })), anleitung: 'Filtert die Kanäle mit den Merkmalen eurer getrennten Messplätze. Zwei Anzeigen sind identisch. Löst selbst einen Blindimpuls aus. Die Kontrollspur reagiert erst nach dem mechanischen Kontakt (0 ms). Ein negativer Abstand ist der Vorlauf. Jede Person prüft und bestätigt den gemeinsamen Kontrollkanal.' };
            privat.forEach((x, i) => { const indices = n === 2 ? (i === 0 ? [0, 1] : [2]) : [i % 3]; x.blatt = { typ: 'zeuge', merkmale: indices.map(j => ({ feld: felder[j][0], wert: felder[j][1][bits[j]] })) }; x.hinweis = 'Deine Beobachtung stammt von einem mechanisch getrennten Messkopf. Zwei Kandidaten bleiben nach dem Abgleich. Löse auf diesen Kanälen einen Blindimpuls zur Unterscheidung aus.'; });
            const vorlauf = Math.round((25 - 45) * 1000 / 24), referenz = Math.round((31 - 28) * 1000 / 24);
            return { p, privat, antworten: privat.map(() => ziel), impulse: p.quellen.map(({ id }) => id === ziel ? referenz : id === kopie ? vorlauf : r.wahl([vorlauf, referenz])) };
        }
        else if (art === 'nullpunkt') {
            const leitungen = ['Notruf', 'Versuchsfeld', 'Schutzschott', 'Originalband'];
            const referenz = leitungen.map(() => r.zahl(2, 7));
            const fragmente = privat.map(() => []);
            const buchsen = referenz.map(grund => {
                let ziel = grund;
                for (const streifen of fragmente) {
                    const abweichung = r.wahl([-2, -1, 1, 2].filter(v => ziel + v >= 0 && ziel + v <= 9));
                    streifen.push(abweichung);
                    ziel += abweichung;
                }
                return ziel;
            });
            p = { art, rollen: namen.map((_, i) => 'Leitungsmessung ' + (i + 1)), stellen: 4, leitungen, referenz, anleitung: 'Vier Leitungen werden am Trennpult umgesteckt. Beginnt pro Leitung an ihrer Referenzbuchse. Berücksichtigt alle gemessenen Abweichungen mit ihrem Vorzeichen. Wählt am Pult die resultierende Buchse jeder Leitung.' };
            privat.forEach((x, i) => { x.blatt = { typ: 'fragment', ziffern: fragmente[i] }; x.hinweis = 'Dein Messstreifen verschiebt jede der vier Leitungen. Addiert alle Abweichungen zur jeweiligen Referenzbuchse. Die Buchsennummer muss zwischen 0 und 9 liegen.'; });
            antworten = privat.map(() => buchsen.join(''));
        }
        else
            throw new Error('Unbekannte JANUS-Aufgabe: ' + art);
        return { p, privat, antworten };
    }
    // One physical operation for the entire team; pair/trio cells exchange cross-owned data.
    function sequenz(art, personen, seed, stufe, trupps) {
        const n = personen.length;
        if (n < 2 || n > 8 || new Set(personen.map(p => p.id)).size !== n)
            throw new Error('Zwei bis acht unabhängige Plätze erforderlich.');
        const r = Clavis.zufall(seed), namen = personen.map(p => p.name);
        let q;
        if (art === 'funk') {
            const tables = personen.map(() => r.mischen([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6));
            const signs = personen.map(() => r.mischen([0, 1, 2, 3, 4, 5]).slice(0, 2));
            const vorlauf = personen.map(() => r.zahl(0, 1) === 1);
            q = { p: { art, verbund: true, rollen: namen.map((_, i) => 'Empfang ' + String.fromCharCode(65 + i)), anleitung: 'Gleicht zwei Impulsformen über den getrennten Empfang ab. Die Kennung steht in der Tabelle einer anderen Person. Bei Vorlauf spielt die Anlage Impuls 2 zuerst. Lest für den echten Notsender in physikalischer Reihenfolge.' }, privat: [], antworten: signs.map((impulse, i) => (vorlauf[i] ? impulse.slice().reverse() : impulse).map(v => tables[i][v]).join('')) };
            personen.forEach((person, i) => {
                const cell = trupps.find(t => t.includes(person.id)), next = cell[(cell.indexOf(person.id) + 1) % cell.length], j = personen.findIndex(p => p.id === next);
                q.privat.push({ rolle: i, name: person.name, partner: namen, hinweis: 'Vergleiche Aufzeichnungsfolge und Laufrichtung deines Empfängers. Die Übersetzung darunter gehört ausschließlich zu ' + namen[j] + '. Tauscht beide Informationen im Trupp aus.', blatt: { typ: 'verbundfunk', folge: signs[i].map(v => symbole[v]), vorlauf: vorlauf[i], fuer: namen[j], paare: symbole.map((s, k) => [s, tables[j][k]]) } });
            });
        }
        else if (art === 'schleuse') {
            const werte = personen.map(() => r.zahl(2, 8));
            q = { p: { art, verbund: true, rollen: namen.map((_, i) => 'Ventil ' + String.fromCharCode(65 + i)), anleitung: 'Ein Druckkreis. Ein Messgerät zeigt die Summe aller Drücke, die übrigen die Differenz benachbarter Ventile. Bestimmt daraus alle ganzzahligen Drücke. Jede Person stellt ausschließlich ihr Ventil.' }, privat: personen.map((x, i) => ({ rolle: i, name: x.name, partner: namen, hinweis: 'Dein Messwert ist Teil eines gemeinsamen Gleichungssystems. Lies ihn genau vor und erfrage die übrigen. Dein eigenes Ventil ist ' + String.fromCharCode(65 + i) + '.', blatt: i === 0 ? { typ: 'drucksumme', wert: werte.reduce((a, b) => a + b), anzahl: n } : { typ: 'druck', a: i - 1, b: i, art: 'differenz', wert: werte[i - 1] - werte[i] } })), antworten: werte };
        }
        else if (art === 'echo') {
            const original = [
                { titel:'Bohrkern versiegelt', ton:'metalllast', spur:'Der Stein liegt allein in der Messkammer. Die Keramik wird verschlossen. Der Notkreis ist noch getrennt.' },
                { titel:'Impuls vor dem Riss', ton:'vorzeichen', spur:'Ein optischer Ausschlag ist vor dem ersten Bruch zu sehen. Der Alarmkreis empfängt noch kein Signal.' },
                { titel:'Klemme am Notnetz', ton:'relais', spur:'Die Versuchsleitung wird auf den freien Notrufkontakt geklemmt. Eine gelbe Warnlampe warnt vor Rückspeisung.' },
                { titel:'Ansage ohne Sprecher', ton:'bandsprung', spur:'Das diensthabende Mikrofon bleibt nachweislich stumm. Aus dem Notnetz kommt trotzdem ein Befehl für den gesamten Trakt.' },
                { titel:'Schutzschott schließt', ton:'tuer', spur:'Das Notnetz schaltet auf automatischen Schutz. Der mechanische Türkontakt quittiert die Schließung.' }
            ];
            const belege = r.mischen(original), ziel = original.map(row => belege.indexOf(row)), regeln = [];
            for (let d = 1; d < 5; d++)
                for (let i = 0; i < 5 - d; i++)
                    regeln.push({ art: 'vor', a: ziel[i], b: ziel[i + d] });
            const karten = belege.map(row => row.titel);
            q = { p: { art, verbund: true, karten, belege, rollen: namen.map((_, i) => 'Originalspur ' + (i + 1)), anleitung: 'Rekonstruiert den Vorfall aus fünf Bändern. Hört euch die Aufnahmen an. Nutzt eure getrennten Kontakte und Sensorzeiten, um ihre Reihenfolge zu bestimmen. Alle bestätigen die gemeinsame Reihenfolge.' }, privat: personen.map((x, i) => ({ rolle: i, name: x.name, partner: namen, hinweis: 'Deine Originalspur zeigt nur Ausschnitte. Vergleicht die mechanischen Kontakte. Der manipulierbare Zeitstempel oben am Recorder hilft nicht.', blatt: { typ: 'regeln', regeln: regeln.filter((_, j) => j % n === i).map(t => ({ ...t, text: '„' + karten[t.a] + '“ wurde vor „' + karten[t.b] + '“ auf deiner Spur registriert.' })) } })), antworten: personen.map(() => ziel) };
        }
        else if (art === 'resonanz') {
            const basis = r.mischen([0, 1, 2]);
            const ziel = r.mischen([...basis, basis[0]]);
            const versuche = r.mischen(belegungen).filter(probe => !eq(probe, ziel)).map(probe => {
                const [ort, anderswo] = resonanzmessung(probe, ziel);
                const moeglich = belegungen.filter(x => eq(resonanzmessung(probe, x), [ort, anderswo]));
                return { probe, ort, anderswo, moeglich };
            }).filter(v => v.moeglich.length > 1);
            const erste = versuche.find(a => versuche.some(b =>
                a.moeglich.filter(x => b.moeglich.includes(x)).length === 1));
            const zweite = versuche.find(b => erste.moeglich.filter(x => b.moeglich.includes(x)).length === 1);
            const logs = [erste, zweite, ...versuche.filter(v => v !== erste && v !== zweite)].slice(0, Math.max(n, 4));
            q = {
                p: { art, rollen: namen.map((_, i) => 'Resonanzmesskopf ' + (i + 1)), absorber,
                    anleitung: 'Vier Kammern filtern das Echo. Jede Kammer braucht ein Material. Die Versuche zeigen die Anzahl richtiger Materialien am richtigen Ort und zusätzlich die Anzahl richtiger Materialien in falschen Kammern. Mehrfach vorkommende Materialien zählen nur so oft, wie sie tatsächlich benötigt werden.' },
                privat: personen.map((p, i) => ({ rolle: i, name: p.name, partner: namen,
                    hinweis: 'Vergleicht die Versuchsprotokolle. Richtig platzierte Schirme sind in der Zahl für falsch platzierte Schirme ausgenommen.',
                    blatt: { typ: 'resonanz', logs: logs.filter((_, j) => j % n === i).map(({probe, ort, anderswo}) => ({ probe, ort, anderswo })) } })),
                antworten: personen.map(() => ziel)
            };
        }
        else if (art === 'relais') {
            const pegel = ['Masse', 'Abschirmung', 'Gegenimpuls', 'Durchgang'];
            const rolle = id => personen.findIndex(p => p.id === id);
            const staffel = trupps.flat().map(rolle), kontakte = personen.map(() => r.zahl(0, pegel.length - 1));
            q = {
                p: { art, staffel, pegel, fenster: ({ leicht: 36, mittel: 30, schwer: 25, experte: 21 })[stufe],
                    rollen: namen.map((_, i) => 'Relais ' + (i + 1)),
                    anleitung: 'Jede Person besitzt die Kontaktstellung für jemand anderen im Trupp. Tauscht sie vor dem Start aus. Der Impuls wandert dann nacheinander durch eure Plätze. Nur der jeweils aktive Platz kann ihn in seiner eigenen Stellung weitergeben.' },
                privat: personen.map((person, i) => {
                    const team = trupps.find(trupp => trupp.includes(person.id));
                    const empfang = rolle(team[(team.indexOf(person.id) + 1) % team.length]);
                    return { rolle: i, name: person.name, partner: namen, hinweis: 'Erfrage deinen Kontakt im Trupp. Bei grünem Eingang hast du genau ein Zeitfenster, um das Signal weiterzugeben.',
                        blatt: { typ: 'relais', fuer: namen[empfang], kontakt: pegel[kontakte[empfang]] } };
                }),
                antworten: kontakte
            };
        }
        else
            q = bauen(art, personen, seed, stufe);
        q.p.verbund = true;
        return q;
    }
    function normal(art, rolle, a, q) {
        if (art === 'funk' && q?.p.verbund)
            return typeof a === 'string' && /^\d{2}$/.test(a) ? a : null;
        if ((art === 'funk' && rolle === 0) || art === 'nullpunkt')
            return typeof a === 'string' && /^\d{4}$/.test(a) ? a : null;
        if (['gang', 'echo', 'strom', 'resonanz'].includes(art)) {
            const n = { gang: 7, echo: 5, strom: 2, resonanz: 4 }[art], max = art === 'gang' ? 15 : art === 'resonanz' ? 2 : 4;
            return Array.isArray(a) && a.length === n && a.every(v => Number.isInteger(v) && v >= 0 && v <= max) ? a : null;
        }
        return Number.isInteger(a) && a >= 0 && a <= (art === 'schleuse' ? 16 : art === 'zeugen' ? 7 : ['anker', 'relais'].includes(art) ? 3 : 9) ? a : null;
    }
    function pruefen(aufgabe, werte, impuls = 0) { return werte.length === aufgabe.antworten.length && werte.every((v, i) => { const a = normal(aufgabe.p.art, i, v, aufgabe); return a !== null && eq(a, aufgabe.p.art === 'anker' ? aufgabe.antworten[i][impuls] : aufgabe.antworten[i]); }); }
    return { gruppen, bauen, sequenz, pruefen, normal, ordnungen, fits };
})();
