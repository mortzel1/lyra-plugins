'use strict';
/* NULLMEILE 2.3: one objective, one instrument, player-initiated contact. */
(() => {
    const h = (t, a, ...c) => Clavis.el(t, a, ...c.flat(Infinity)), SY = { KREIS: '◯', DREIECK: '△', WELLE: '≈', STERN: '✦', RAUTE: '◇', KREUZ: '+' };
    const time = ms => { const s = Math.ceil(Math.max(0, ms) / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
    const schaltphasen = ['Vorspannung', 'Gegenfeld', 'Last halten', 'Brücke trennen'];
    const mitVorzeichen = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
    const OPENING = { reifen: ['Was hat den Van gestoppt?', 'Sieh dir den rechten Vorderreifen an.', 'Reifen untersuchen'], telefon: ['Ihr braucht Hilfe.', 'Prüfe, ob ihr jemanden anrufen könnt.', 'Handy prüfen'], weg: ['Zu Fuß zur Notrufstelle', 'Folgt der Straße bis zum offenen Fußgängertor. Die Rufsäule hängt draußen am Funkhaus.', 'Zur Rufsäule gehen'], ruf: ['Stellt selbst die Verbindung her.', 'Der Rufknopf schließt nur die örtliche Hausleitung.', 'Rufknopf drücken'], antwort: ['Jemand hat auf euren Ruf reagiert.', 'Erzählt der Person an der Hausleitung, warum ihr Hilfe braucht.', 'Von der Panne erzählen'] };
    function erstellen(root, { senden, ich, host = null }) {
        const el = h('section', { class: 'az-spiel az2', 'aria-label': 'NULLMEILE – Protokoll JANUS' }), world = h('div', { class: 'az2-world' }), hud = h('div', { class: 'az2-hud' }), focus = h('div', { class: 'az2-focus' }), overlay = h('div', { class: 'az2-overlay' }), cinema = h('div', { class: 'az2-cinema' }), notice = h('div', { class: 'az2-notice', role: 'status' });
        el.append(world, hud, focus, overlay, cinema, notice);
        root.replaceChildren(el);
        const K = Clavis.klang, S = Clavis.stimme, sound = Clavis.ArizonaKlang();
        let reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, prefs = { bewegung: !reduced, schreck: true, musik: true, laut: .6 };
        try {
            prefs = { ...prefs, ...JSON.parse(localStorage.getItem('clavis:arizona:prefs') || '{}') };
        }
        catch (_) { }
        if (reduced)
            prefs.bewegung = false;
        const z = { room: null, state: null, priv: null, seq: -1, rest: 0, stamp: Date.now(), ort: 'pannenplatz', mode: 'welt', sheet: 0, scene: null, shot: 0, ack: false, filmPaused: false, filmToken: 0, travel: 0, nr: 0, pending: new Map(), knobAngles: new Map(), drafts: new Map(), chatDraft: { team: '', gruppe: '' }, channel: 'gruppe', modal: null, sig: '', end: null, dead: false, ton: false, seen: new Set(), feedback: '' };
        let welt = null, heartbeat = null, filmTimer = null, shotStart = 0, shotLeft = 0, previousFocus = null;
        const timers = new Set();
        const later = (ms, f) => { const id = setTimeout(() => { timers.delete(id); if (!z.dead)
            f(); }, ms); timers.add(id); return id; };
        const clear = id => { clearTimeout(id); timers.delete(id); };
        const a = () => z.state?.arizona || { roster: [], gruppen: [], trupps: [], pausen: [], journal: [], chat: [], fehlen: [], spaet: [], bereit: {}, prolog: { schritt: 'reifen' }, freigegeben: [] };
        const mine = () => z.priv?.stage === a().stage ? z.priv.daten : null, g = () => a().gruppen.find(q => q.ids.includes(ich.id));
        const aufgaben = () => a().plan?.map(id => z.room.stationen[id]) || z.room.aufgaben;
        const aufgabe = () => aufgaben()[Math.min(a().stage, aufgaben().length - 1)];
        const spectator = () => z.state?.phase === 'spiel' && !a().roster.some(p => p.id === ich.id);
        const clock = () => Math.max(0, z.rest - (z.state?.phase === 'spiel' && !a().pausen.length && !z.end ? Date.now() - z.stamp : 0));
        const spielzeit = () => (a().uhr || 0) + (a().pausen.length || z.end ? 0 : Date.now() - z.stamp);
        const pulse = () => Math.max(0, (g()?.bis || 0) - (a().serverZeit + Date.now() - z.stamp));
        const b = (text, f, cls = '', attrs = {}) => h('button', { type: 'button', class: 'az2-button ' + cls, onclick: f, ...attrs }, text);
        const tag = t => h('span', { class: 'az2-eyebrow' }, t);
        const cue = t => { if (z.ton)
            sound.cue(t); };
        const stromNachbarn = new Map(), proben = new Map();
        let detailHinweis = null;
        function detailEnde() {
            detailHinweis?.remove();
            detailHinweis = null;
            delete el.dataset.detailfilm;
            sound.detail?.(false);
        }
        function detailfilm(id, titel, ton) {
            if (detailHinweis) return;
            const label = h('div', { class: 'az2-detailfilm', role: 'status' }, titel);
            const started = () => cue(ton);
            if (!welt?.detailfilm?.(id, started, () => { if (detailHinweis === label) detailEnde(); })) {
                started();
                return;
            }
            el.dataset.detailfilm = 'an';
            detailHinweis = label;
            el.append(label);
            sound.detail?.(true);
        }
        const save = () => { try {
            localStorage.setItem('clavis:arizona:prefs', JSON.stringify(prefs));
        }
        catch (_) { } };
        function audio() { z.ton = true; K?.bereit?.(); K?.musikStoppen?.(); K?.ambienteStoppen?.(); sound.laut(prefs.laut); sound.musik(prefs.musik); sound.start(z.ort); S?.stopp?.(); }
        function toast(t) { if (!t)
            return; notice.textContent = t; notice.classList.add('show'); later(5000, () => notice.classList.remove('show')); }
        function request(d) { const nr = ++z.nr; return new Promise(resolve => { const timer = later(15000, () => { z.pending.delete(nr); resolve({ richtig: false, info: 'Die Spielleitung antwortet nicht. Prüfe deine Verbindung.' }); }); z.pending.set(nr, { resolve, timer }); Promise.resolve(senden({ ...d, nr })).catch(() => { clear(timer); z.pending.delete(nr); resolve({ richtig: false, info: 'Verbindung zur Spielleitung unterbrochen.' }); }); }); }
        let marker = null;
        function init() {
            if (welt || !z.room) return;
            const configuration = {
                raeume: z.room.orte,
                beiOrt: id => { z.ort = id; sound.ort(id); },
                beiStatus: toast
            };
            welt = Clavis.ArizonaVideoWelt?.erstellen(world, configuration)
                || Clavis.ArizonaFilmwelt?.erstellen(world, configuration);
            welt?.ort('pannenplatz');
        }
        function showMarker() {
            marker?.remove();
            marker = null;
            welt?.hotspot(null);
            if (!welt?.verfuegbar || z.scene || z.end || z.busy || z.mode!=='welt' || a().pausen.length || a().vote || spectator()) return;
            const step = a().prolog?.schritt;
            let text, select;
            if (a().zwischenfall) {
                const lever = welt.notdruck && hud.querySelector('.az2-emergency-lever');
                if (lever && !lever.disabled) {
                    text = 'Bedienhebel am Schott';
                    select = () => lever.click();
                }
            } else if (step === 'reifen' || (step === 'weg' && z.ort==='zugang') || (step === 'ruf' && z.ort==='mast')) {
                text=OPENING[step][2]; select=()=>opening(step);
            } else if (step === 'fertig' && aufgaben()[a().stage]?.ort===z.ort && (Clavis.ArizonaVideoWelt || Clavis.ArizonaFilmwelt)?.geraet(z.ort)) {
                text='Messgerät ablesen'; select=openInstrument;
            }
            if (!select) return;
            marker = h('button', { type:'button', class:'az-film-hotspot', hidden:true, onclick:select, 'aria-label': text }, h('span', { 'aria-hidden':'true' }, '+'));
            world.append(marker);
            welt.hotspot(marker);
        }
        function syncWorld() { welt?.stand(a(), z.state?.geloest || {}); welt?.ruhig(!prefs.bewegung); welt?.schreck?.(prefs.schreck); welt?.aktiv?.(false); welt?.pause(a().pausen.some(p => p !== 'Filmszene') || z.filmPaused); }
        function header() {
            const hausleitung = a().prolog.schritt === 'fertig' ? 'Hausleitung · Nika' : 'Hausleitung';
            return h('header', { class: 'az2-top' }, h('div', { class: 'az2-brand' }, 'NULLMEILE', h('small', {}, z.room?.orte[z.ort]?.name || 'SERVICE ROAD 9')),
                h('div', { class: 'az2-tools' }, a().testlauf ? tag('Testlauf') : h('span', { class: 'az2-clock', 'data-clock': 'true' }, time(clock())),
                    b(a().solo ? hausleitung : 'Team ' + a().roster.filter(p => p.da).length + '/' + Math.max(1, a().roster.length), team, 'quiet', { 'aria-label': 'Team öffnen' }), b('Menü', menu, 'quiet', { 'aria-label': 'Spielmenü öffnen' })));
        }
        function lobby() {
            if (!z.room) {
                hud.replaceChildren(h('div', { class: 'az2-loading' }, 'Die Station wird aufgebaut …'));
                return;
            }
            const people = z.state?.spieler || [], ready = people.filter(p => a().bereit[p.id]).length, own = !!a().bereit[ich.id];
            const kannTesten = host?.testen && people.length === 1 && people[0].id === ich.id;
            el.dataset.phase = 'lobby';
            hud.replaceChildren(h('div', { class: 'az2-lobby' }, tag('CLAVIS · ALLEIN ODER IM TEAM · AB 14'), h('h1', {}, 'NULL', h('em', {}, 'MEILE')), h('p', { class: 'az2-lead' }, 'Ihr wolltet durch Arizona. Jetzt steht euer Van auf einer verlassenen Nebenstraße. Hinter dem Zaun blinkt die einzige Notrufstelle weit und breit.'), h('div', { class: 'az2-specs' }, '1–8 Personen · ' + z.room.minuten + ' Minuten · getrennte Perspektiven'), h('div', { class: 'az2-ready' }, people.map(p => h('span', { class: a().bereit[p.id] ? 'on' : '' }, a().bereit[p.id] ? '● ' : '○ ', p.name))), b(own ? 'Bereit · ' + ich.name : 'Ich bin bereit', async () => { audio(); const r = await request({ typ: 'arizona_bereit', wert: !own }); if (!r.richtig)
                toast(r.info); }, 'primary'), host ? b('Den Roadtrip beginnen →', () => { audio(); host.starten(); }, 'primary', { disabled: people.length < 1 || people.length > 8 || ready !== people.length }) : null,
                kannTesten ? b('Testlauf starten', () => { audio(); if (host.testen() === false) toast('Der Testlauf ist für eine Person verfügbar.'); }, 'quiet', { title: 'Alle Schauplätze mit überspringbaren Rätseln erkunden' }) : null,
                b('Klang & Darstellung', settings, 'quiet'), h('p', { class: 'az2-small' }, people.length === 1 ? 'Allein: Ein innerer Messplatz kann später über die Hausleitung helfen. Oder lade weitere Personen ein.' : 'Jede Person bestätigt ihre Bereitschaft. Sprecht miteinander; eure Messplätze zeigen unterschiedliche Informationen.')));
        }
        function testSkipButton() {
            if (!a().testlauf || spectator() || aufgaben()[a().stage]?.ort !== z.ort)
                return null;
            return b('Rätsel überspringen', async () => {
                if (z.busy || z.scene || z.end || a().vote || a().pausen.length)
                    return;
                z.busy = true;
                const r = await request({ typ: 'arizona_test_weiter', stage: a().stage });
                z.busy = false;
                if (!r.richtig) toast(r.info);
            }, 'quiet az2-skip');
        }
        function objective() {
            const alarm = a().zwischenfall;
            if (alarm) {
                const timed = alarm.entlastung !== undefined;
                const own = alarm.bereit.includes(ich.id), all = timed && alarm.bereit.length === a().roster.length;
                const release = alarm.entlastung, locked = release?.riegel.includes(ich.id);
                const [action, label, disabled, sound] = release
                    ? ['arizona_riegel', locked ? 'Riegel gelöst' : 'Riegel lösen', locked, 'taktanschlag']
                    : all ? ['arizona_entlasten', 'Ablass öffnen', false, 'druckablass']
                    : ['arizona_nothebel', own ? 'Nothebel eingerastet' : 'Nothebel einrasten', own, 'taktanschlag'];
                const status = release ? release.riegel.length + '/' + a().roster.length + ' Riegel gelöst' :
                    alarm.bereit.length + '/' + a().roster.length + ' Nothebel eingerastet';
                return h('div', { class: 'az2-goal az2-emergency', role: 'region', 'aria-label': 'Notbetrieb' },
                    tag('FUNKWARTE B · SCHOTTVERRIEGELUNG'), h('h2', {}, 'Druck am Schott'),
                    h('p', {}, release ? 'Der Druck fällt. Löst eure Riegel, sobald das Manometer den grünen Bereich erreicht.'
                        : all ? 'Die Hebel halten. Öffne den Ablass und beobachte den Zeiger.'
                            : a().solo ? 'Raste deinen Nothebel ein. Die Hausleitung hält den inneren Kontakt.'
                                : timed ? 'Rastet eure Nothebel ein, damit ihr gemeinsam den Gegendruck ablassen könnt.'
                                    : 'Jeder Platz muss seinen Nothebel einrasten.'),
                    timed ? h('div', { class: 'az2-emergency-meter', 'data-druckmesser': 'true' },
                        h('div', { class: 'az2-emergency-scale', 'aria-hidden': 'true' },
                            h('span', { class: 'az2-emergency-band' }), h('span', { class: 'az2-emergency-pointer' })),
                        h('span', { class: 'az2-emergency-reading' }, '7,6 bar')) : null,
                    h('div', { class: 'az2-emergency-state' }, h('span', {}, status),
                        alarm.zielRest === null ? null : h('strong', { 'data-emergency-clock': 'true' }, time(clock() - alarm.zielRest))),
                    b(label, async () => {
                        if (z.notbetriebSendet) return;
                        z.notbetriebSendet = true;
                        cue(sound);
                        const r = await request({ typ: action });
                        z.notbetriebSendet = false;
                        if (!r.richtig) toast(r.info);
                    }, 'primary az2-emergency-lever', { disabled: disabled || spectator() }),
                    a().testlauf && timed ? b('Notbetrieb überspringen', () => request({ typ: 'arizona_notbetrieb_test' }), 'quiet az2-skip') : null);
            }
            const step = a().prolog?.schritt || 'fertig';
            if (step !== 'fertig') {
                const x = OPENING[step] || OPENING.reifen;
                return h('div', { class: 'az2-goal' }, tag('NÄCHSTER SCHRITT'), h('h2', {}, x[0]), h('p', {}, x[1]), b(x[2], () => opening(step), 'primary', { 'data-action': step }));
            }
            const stage = Math.min(a().stage, aufgaben().length - 1), op = aufgabe(), own = g()?.abgegeben.includes(ich.id), at = z.ort === op.ort;
            return h('div', { class: 'az2-goal' }, tag('AUFTRAG ' + (stage + 1) + ' / ' + aufgaben().length), h('h2', {}, op.titel), h('p', {}, own ? 'Dein Beitrag ist bestätigt. ' + g().abgegeben.length + '/' + g().ids.length + ' Bedienplätze liegen vor.' : at ? op.text : 'Als Nächstes erreicht ihr „' + z.room.orte[op.ort].name + '“.'),
                b(spectator() ? 'Zuschauerplatz' : at ? 'Messgerät ablesen' : 'Weg folgen', () => at ? openInstrument() : travel(op.ort, a().testlauf ? undefined : openInstrument), 'primary', { disabled: spectator() }), testSkipButton());
        }
        async function opening(step) {
            if (z.busy || z.scene)
                return;
            z.busy = true;
            showMarker();
            audio();
            z.travel++;
            hud.classList.add('az2-busy');
            const perform = async () => { if (z.dead)
                return; const r = await request({ typ: 'arizona_handlung', aktion: step }); z.busy = false; hud.classList.remove('az2-busy'); if (!r.richtig)
                toast(r.info);
            else if (step === 'reifen')
                toast('Die Flanke ist gerissen. Das Dichtmittel reicht hier nicht.');
            else if (step === 'telefon')
                toast('Kein Netz. Das Schild am Zaun zeigt zur Rufsäule N9.');
            else if (step === 'weg') {
                welt?.objekt?.('ruf');
                toast('Ihr seid durch das Fußgängertor gegangen. Die Rufsäule hängt außen neben der Stahltür.');
            }
            render(true); };
            if (step === 'weg' && welt?.verfuegbar) {
                cue('schritte');
                toast('Vom Van zu Fuß am Straßenrand entlang.');
                welt.wechseln('zugang', () => {
                    if (z.dead) return;
                    cue('kies');
                    welt.wechseln('mast', perform);
                });
            }
            else if (step === 'reifen' || step === 'telefon') {
                cue(step === 'reifen' ? 'kies' : 'klick');
                welt?.anzeige?.({ titel: step === 'telefon' ? 'KEIN NETZ' : 'REIFENFLANKE GERISSEN', status: 'HILFE BENÖTIGT', werte: [] });
                if (welt?.verfuegbar)
                    welt.objekt(step, perform);
                else
                    perform();
            }
            else {
                cue(step === 'ruf' ? 'relais' : 'klick');
                welt?.reaktion(.9);
                if (step === 'ruf')
                    welt?.anzeige?.({ titel: 'AUSSENRUF N9', status: 'RUF LÄUFT', werte: [] });
                perform();
            }
        }
        function render(force = false) {
            if (!z.room || !z.state)
                return;
            init();
            syncWorld();
            if (z.end)
                return;
            if (z.state.phase === 'lobby') {
                lobby();
                return;
            }
            el.dataset.phase = 'spiel';
            el.dataset.motion = prefs.bewegung ? 'an' : 'ruhig';
            const scene = a().scene;
            if (scene) {
                el.dataset.cinema = 'an';
                if (z.scene?.id !== scene.id)
                    startFilm(scene);
                else if (!z.replay && (z.ack || scene.bestaetigt.includes(ich.id)))
                    filmWait();
                return;
            }
            if (z.scene) {
                z.scene = null;
                z.ack = false;
                z.filmToken++;
                clear(filmTimer);
                cinema.replaceChildren();
                el.dataset.cinema = '';
                welt?.regieEnde();
                welt?.pause(false);
                z.ort = a().positionen?.[ich.id] || z.ort;
                welt?.ort(z.ort);
                z.mode = 'welt';
                z.sig = '';
            }
            const sig = JSON.stringify([a().stage, a().prolog, a().gruppen, a().wahl, a().roster, a().pausen, a().vote, a().zwischenfall, z.priv?.daten, z.ort, z.mode]);
            if (force || sig !== z.sig) {
                z.sig = sig;
                const focusedLever = document.activeElement?.classList.contains('az2-emergency-lever');
                hud.replaceChildren(header(), z.mode === 'welt' ? objective() : h('div', { class: 'az2-instruction' }, tag(mine()?.p?.rollen[mine()?.rolle] || 'BEDIENPLATZ'), h('p', {}, z.mode === 'lesen' ? (a().solo ? 'Lies deine Anzeige ab und gleiche sie über die Hausleitung mit Nika ab.' : 'Lies deine Anzeige ab und gib die Information im Team weiter.') : 'Stelle deinen eigenen Bedienplatz ein. Bestätige erst nach dem Abgleich.')));
                if (focusedLever && !a().pausen.length) hud.querySelector('.az2-emergency-lever:not(:disabled)')?.focus();
                el.dataset.instrument = z.mode;
                showMarker();
                if (z.mode !== 'welt')
                    drawInstrument();
            }
            if (a().pausen.length) {
                if (!['settings', 'manage', 'invite'].includes(z.modal))
                    showPause();
                return;
            }
            if (a().vote) {
                if (!['chat', 'settings', 'manage', 'invite'].includes(z.modal))
                    showVote();
                return;
            }
            if (['pause', 'vote'].includes(z.modal))
                closeDrawer();
        }
        async function travel(id, after) {
            if (z.busy) return;
            if (!a().freigegeben.includes(id))
                return toast('Dieser Weg ist noch verriegelt.');
            if (id === z.ort) {
                closeDrawer();
                after?.();
                return;
            }
            const token = ++z.travel, route = a().route || Object.keys(z.room.orte), at = route.indexOf(z.ort), to = route.indexOf(id), step = to > at ? 1 : -1, path = [];
            for (let i = at + step; step > 0 ? i <= to : i >= to; i += step)
                path.push(route[i]);
            if (!path.length)
                path.push(id);
            z.busy = true;
            hud.classList.add('az2-busy');
            z.mode = 'welt';
            focus.replaceChildren();
            closeDrawer();
            showMarker();
            const finish = completed => {
                if (token !== z.travel) return;
                z.busy = false;
                hud.classList.remove('az2-busy');
                if (completed) after?.();
                showMarker();
            };
            const next = async () => {
                if (token !== z.travel || z.dead) return;
                if (z.scene || z.end || a().pausen.length) return finish(false);
                const id = path.shift();
                if (!id) return finish(true);
                const from = z.ort;
                const r = await request({ typ: 'arizona_ort', ort: id, reise: true });
                if (token !== z.travel || z.dead) return;
                if (!r.richtig) {
                    finish(false);
                    return toast(r.info);
                }
                const connectsLift = (from === 'lift' && id === 'schleuse') || (from === 'schleuse' && id === 'lift');
                cue(connectsLift ? 'schritte' : id === 'lift' ? 'aufzug' : 'tuer');
                z.ort = id;
                sound.ort(id);
                render(true);
                if (welt?.verfuegbar && welt.wechseln(id, () => {
                    if (path.length) later(prefs.bewegung ? 750 : 50, next);
                    else finish(true);
                }) !== false) return;
                next();
            };
            if (welt?.verfuegbar && z.ort !== 'mast')
                welt.tuer(next);
            else
                next();
        }
        function openInstrument() {
            if (z.busy) return;
            if (!mine() || !g())
                return toast('Dein Messplatz wird noch übertragen.');
            if (z.scene || a().pausen.length || a().vote)
                return;
            closeDrawer();
            z.mode = 'lesen';
            showMarker();
            z.sheet = 0;
            z.nikaAntwort = false;
            z.feedback = '';
            cue('klick');
            welt?.anzeige?.({ titel: mine().p.rollen[mine().rolle].toUpperCase(), status: 'DEINE MESSANZEIGE', zeile: aufgabe().titel, werte: mine().p.art==='funk' ? mine().blatt.folge.map(symbol=>SY[symbol]) : [] });
            if (welt?.verfuegbar)
                welt.fokusGeraet(() => render(true));
            else
                render(true);
        }
        function draftKey() { return (g()?.id || '') + ':' + (mine()?.p.art === 'anker' ? g()?.impuls : 0); }
        function value() { const key = draftKey(), p = mine()?.p; if (!z.drafts.has(key)) {
            const v = p?.art === 'resonanz' ? [0, 0, 0, 0] : p?.art === 'gang' ? [0] : p?.art === 'echo' ? [0, 1, 2, 3, 4] : p?.art === 'strom' ? [0, 0] : p?.art === 'funk' ? '00' : p?.art === 'nullpunkt' ? '0000' : 0;
            z.drafts.set(key, v);
        } return z.drafts.get(key); }
        function set(v) {
            const m = mine(), art = m.p.art;
            z.drafts.set(draftKey(), v);
            cue(art === 'gang' ? 'sonde' : art === 'nullpunkt' ? 'relais' : 'klick');
            const val = typeof v === 'number' ? v / 16 : typeof v === 'string' ? Number(v) / (v.length === 2 ? 99 : 9999) : Math.min(1, v.length / 8);
            welt?.reaktion(val, false, { role: m.rolle, local: true, path: art === 'gang' ? v : undefined, channel: art === 'zeugen' ? v : undefined });
            welt?.anzeige?.({ status: 'STELLUNG GEÄNDERT', werte: Array.isArray(v) ? v.map(x => x + ((art === 'gang' || art === 'echo') ? 1 : 0)) : [v] });
            const now = Date.now();
            if (art === 'strom' || now - (z.lastPhysical || 0) > 140) {
                z.lastPhysical = now;
                senden({ typ: 'arizona_stellen', gruppe: g().id, rev: z.priv.rev, wert: val, stellwerte: art === 'strom' ? v : undefined });
            }
        }
        function streifen(p, bl) {
            return h('div', { class: 'az2-offsets' }, p.leitungen.map((leitung, i) => h('div', {}, tag(leitung), h('small', {}, 'Buchse ' + p.referenz[i]), h('b', {}, mitVorzeichen(bl.ziffern[i])))));
        }
        function absortests(p, bl) {
            return h('div', { class: 'az2-absorber-tests' }, bl.logs.map(log =>
                h('div', {}, h('strong', {}, log.probe.map(n => p.absorber[n]).join(' · ')),
                    h('span', {}, log.ort + ' am richtigen Ort · ' + log.anderswo + ' im falschen Schacht'))));
        }
        function sheet() {
            const m = mine(), bl = m.blatt, p = m.p;
            if (z.nikaAntwort && m.nika)
                return nikaSheet();
            const body = h('div', { class: 'az2-readout' });
            let more = false;
            body.append(tag('DEIN MESSPLATZ · ' + p.rollen[m.rolle]));
            if (bl.typ === 'verbundfunk') {
                if (z.sheet === 0) {
                    body.append(h('h3', {}, 'Deine beiden Empfangszeichen'),
                        h('div', { class: 'az2-signals' }, bl.folge.map((s, i) => h('span', {}, h('small', {}, i === 0 ? 'ZUERST AUFGEZEICHNET' : 'DANACH'), h('b', {}, SY[s]), h('em', {}, s)))),
                        h('div', { class: 'az2-receiver-direction', 'data-vorlauf': bl.vorlauf ? 'an' : 'aus' }, h('b', {}, bl.vorlauf ? '← Vorlauf' : '→ Normaler Empfang'),
                            h('span', {}, bl.vorlauf ? 'Der zweite Impuls steht links. Beginne beim Senden mit dem rechten Zeichen.' : 'Die Impulse kamen in ihrer richtigen Reihenfolge an. Beginne links.')),
                        h('p', {}, m.solo ? 'Gib Nika die Zeichen durch. Am inneren Empfang liegt deine Übersetzung.' : 'Nenne beide Zeichen und ihre Sendereihenfolge. Deinen Schlüssel hat jemand in deinem Trupp.'));
                    more = true;
                }
                else
                    body.append(h('h3', {}, 'Schlüssel für ' + bl.fuer), h('div', { class: 'az2-key-table' }, bl.paare.map(([s, k]) => h('span', {}, h('b', {}, SY[s]), h('em', {}, s), h('strong', {}, k)))), h('p', {}, 'Diese Tabelle übersetzt die Zeichen von ' + bl.fuer + '. Dein eigener Code steht hier nicht.'));
            }
            else if (bl.typ === 'drucksumme')
                body.append(h('h3', {}, 'Gesamtdruck'), h('div', { class: 'az2-equation' }, Array.from({ length: bl.anzahl }, (_, i) => String.fromCharCode(65 + i)).join(' + '), h('b', {}, '= ' + bl.wert + ' bar')), h('p', {}, 'Diese Summe gehört zum gemeinsamen Druckkreis. Erfrage die Differenzen der anderen Messplätze.'));
            else if (bl.typ === 'druck')
                body.append(h('h3', {}, 'Deine Druckdifferenz'), h('div', { class: 'az2-equation' }, String.fromCharCode(65 + bl.a) + ' − ' + String.fromCharCode(65 + bl.b), h('b', {}, '= ' + bl.wert + ' bar')), h('p', {}, 'Lies die Gleichung vor. Gesucht ist der Druck an deinem eigenen Ventil.'));
            else if (bl.typ === 'karte')
                body.append(h('h3', {}, 'Deine Sensorwarnungen'), h('div', { class: 'az2-sensor-numbers' }, bl.verbot.map(i => h('b', {}, i + 1))), h('p', {}, 'Nur diese Felder erkennt dein Sensor als instabil. Vereinigt alle Warnungen, bevor ihr den Weg plant.'));
            else if (bl.typ === 'regeln')
                body.append(h('h3', {}, 'Deine Originalspur'), h('ul', { class: 'az2-original' }, bl.regeln.map(r => h('li', {}, r.text))), h('p', {}, 'Vergleicht alle Originalspuren. Eine Aufnahme „vor“ einer anderen muss nicht direkt davor liegen.'));
            else if (bl.typ === 'schaltung')
                body.append(h('h3', {}, 'Zielwerte für ' + bl.fuer), h('div', { class: 'az2-targets' }, bl.ziele.map(t => h('div', {}, tag('ANZEIGE ' + (t.index + 1)), h('b', {}, t.wert)))), h('p', {}, 'Deine eigenen Zielanzeigen liegen bei einer anderen Person. Jede Drehung verändert auch die Anzeige rechts daneben.'));
            else if (bl.typ === 'impulse')
                body.append(h('h3', {}, 'Ankerfolge für ' + bl.fuer), h('div', { class: 'az2-signals' }, bl.folge.map((v, i) => h('span', {}, h('small', {}, i + 1), h('b', {}, SY[p.symbole[v]]), h('em', {}, p.symbole[v])))), h('p', {}, 'Gib die Folge weiter und erfrage deine eigene. Erst dann meldet ihr alle Bereitschaft.'));
            else if (bl.typ === 'zeuge')
                body.append(h('h3', {}, 'Deine unabhängige Beobachtung'), ...bl.merkmale.map(x => h('div', { class: 'az2-feature' }, tag(x.feld), h('b', {}, x.wert))), h('p', {}, 'Gleicht alle Messköpfe ab. Zwei Kanäle können identisch aussehen. Prüft beide, indem ihr selber einen Anschlag auslöst.'));
            else if (bl.typ === 'fragment')
                body.append(h('h3', {}, 'Dein Messstreifen'), streifen(p, bl), h('p', {}, 'Beginnt bei der Referenzbuchse. Addiert pro Leitung die vorzeichenbehafteten Abweichungen aller Plätze.'));
            else if (bl.typ === 'resonanz')
                body.append(h('h3', {}, 'Deine Tests der Schächte A bis D'), absortests(p, bl),
                    h('p', {}, 'Ein richtig platziertes Material wird in der zweiten Zahl kein zweites Mal gezählt. Vergleicht auch die Protokolle der anderen Plätze.'));
            else if (bl.typ === 'relais')
                body.append(h('h3', {}, 'Kontakt für ' + bl.fuer), h('div', { class: 'az2-feature' }, tag('VORWAHL'), h('b', {}, bl.kontakt)),
                    h('p', {}, 'Gib den Kontakt im Trupp weiter und erfrage deinen eigenen. Sobald die Reihe startet, wandert das Zeitfenster mit dem Impuls.'));
            const mainLabel = m.solo ? (m.nika ? 'Nikas Messwerte ansehen →' : 'Messwerte an Nika durchgeben →') : (more ? 'Schlüssel weitergeben →' : 'An meinem Gerät einstellen →');
            body.append(h('div', { class: 'az2-read-actions' }, z.sheet ? b('← Empfangszeichen', () => { z.sheet = 0; drawInstrument(); }, 'quiet') : null, b(mainLabel, async () => { if (m.solo) {
                if (!m.nika) {
                    const r = await request({ typ: 'arizona_nika', gruppe: g().id, rev: z.priv.rev });
                    if (!r.richtig)
                        return toast(r.info);
                }
                z.nikaAntwort = true;
                drawInstrument();
            }
            else if (more) {
                z.sheet++;
                drawInstrument();
            }
            else {
                z.mode = 'stellen';
                z.feedback = '';
                render(true);
            } }, 'primary')));
            return body;
        }
        function nikaSheet() {
            const m = mine(), bl = m.nika.blatt, body = h('div', { class: 'az2-readout az2-nika' }, tag('HAUSLEITUNG · NIKA AM INNENPLATZ'), h('h3', {}, '„Das zeigt meine Anzeige.“'));
            if (bl.typ === 'verbundfunk')
                body.append(h('p', {}, '„Diese Übersetzung gehört zu deinem Empfang. Du stellst nur deinen eigenen Code ein.“'), h('div', { class: 'az2-key-table' }, bl.paare.map(([s, k]) => h('span', {}, h('b', {}, SY[s]), h('em', {}, s), h('strong', {}, k)))));
            else if (bl.typ === 'druck')
                body.append(h('div', { class: 'az2-equation' }, String.fromCharCode(65 + bl.a) + ' − ' + String.fromCharCode(65 + bl.b), h('b', {}, '= ' + bl.wert + ' bar')));
            else if (bl.typ === 'karte')
                body.append(h('p', {}, '„Diese zusätzlichen Felder sind auf meinem Sensor instabil:“'), h('div', { class: 'az2-sensor-numbers' }, bl.verbot.map(i => h('b', {}, i + 1))));
            else if (bl.typ === 'regeln')
                body.append(h('ul', { class: 'az2-original' }, bl.regeln.map(r => h('li', {}, r.text))));
            else if (bl.typ === 'schaltung')
                body.append(h('p', {}, '„Das sind die Zielanzeigen für deinen Platz:“'), h('div', { class: 'az2-targets' }, bl.ziele.map(t => h('div', {}, tag('ANZEIGE ' + (t.index + 1)), h('b', {}, t.wert)))));
            else if (bl.typ === 'impulse')
                body.append(h('p', {}, '„Deine Folge, der Reihe nach:“'), h('div', { class: 'az2-signals' }, bl.folge.map((v, i) => h('span', {}, h('small', {}, i + 1), h('b', {}, SY[m.p.symbole[v]])))));
            else if (bl.typ === 'zeuge')
                body.append(...bl.merkmale.map(x => h('div', { class: 'az2-feature' }, tag(x.feld), h('b', {}, x.wert))));
            else if (bl.typ === 'fragment')
                body.append(h('p', {}, '„Addiere meine Abweichung und deine zur Referenz. Die Summe ist die neue Buchse.“'), streifen(m.p, bl));
            else if (bl.typ === 'resonanz')
                body.append(h('h3', {}, 'Getrennter Versuchsplatz'), absortests(m.p, bl));
            else if (bl.typ === 'relais')
                body.append(h('div', { class: 'az2-feature' }, tag('DEIN KONTAKT'), h('b', {}, bl.kontakt)));
            body.append(h('div', { class: 'az2-read-actions' }, b('Deine Anzeige', () => { z.nikaAntwort = false; drawInstrument(); }, 'quiet'), b('An meinem Gerät einstellen →', () => { z.mode = 'stellen'; render(true); }, 'primary')));
            return body;
        }
        function knob(label, n, max, change, kind = 'dial') {
            const needle = (n / max) * 270 - 135, key = draftKey() + ':' + label, previous = z.knobAngles.get(key) ?? needle;
            z.knobAngles.set(key, needle);
            const unit = h('div', { class: 'az2-knob-unit' }, tag(label), h('div', { class: 'az2-knob-row' }, b('−', () => change((n + max) % (max + 1)), 'knob-step', { 'aria-label': label + ' verringern' }), b('', () => change((n + 1) % (max + 1)), 'az2-knob ' + (kind === 'valve' ? 'az2-handwheel' : ''), { 'aria-label': label + ' drehen' }).appendChild(h('span', { style: kind === 'valve' ? { transform: 'rotate(' + needle + 'deg)' } : {} }, h('i', { style: kind === 'valve' ? {} : { transform: 'rotate(' + needle + 'deg)' } }), h('b', { style: kind === 'valve' ? { transform: 'rotate(' + (-needle) + 'deg)' } : {} }, String(n).padStart(2, '0')))).parentNode, b('+', () => change((n + 1) % (max + 1)), 'knob-step', { 'aria-label': label + ' erhöhen' })), h('input', { type: 'range', min: 0, max, step: 1, value: n, 'aria-label': label, oninput: e => change(Number(e.target.value)) }));
            if (prefs.bewegung && previous !== needle) {
                const part = unit.querySelector(kind === 'valve' ? '.az2-knob>span' : '.az2-knob i');
                part?.animate?.([{ transform: 'rotate(' + previous + 'deg)' }, { transform: 'rotate(' + needle + 'deg)' }], { duration: 300, easing: 'ease-out' });
            }
            return unit;
        }
        function messenStrom(j) {
            const m = mine(), i = m.blatt.eigene[j], v = value();
            const nachbar = g().ids[m.rolle - 1];
            const left = j === 1 ? v[0] : (stromNachbarn.get(nachbar) || g().schaltung?.[nachbar])?.[1] ?? 0;
            return (m.p.start[i] + v[j] + left) % 5;
        }
        function messung(kanal) { return proben.get(kanal) ?? mine()?.proben?.[kanal]; }
        function vergleich(kanal) {
            const quellen = mine().p.quellen;
            return quellen.find(k => k.id !== kanal && messung(k.id) !== undefined &&
                k.werte.every((wert, i) => wert === quellen[kanal].werte[i]));
        }
        async function blindimpuls(kanal) {
            if (z.blindimpuls) return;
            const gruppe = g().id, rev = z.priv.rev;
            z.blindimpuls = true;
            const result = await request({ typ: 'arizona_blindimpuls', gruppe, rev, kanal });
            z.blindimpuls = false;
            if (z.dead || z.priv?.rev !== rev || g()?.id !== gruppe || z.mode !== 'stellen' || z.scene) return;
            if (!result.richtig || !result.messung) return toast(result.info);
            const ms = result.messung.millisekunden;
            proben.set(kanal, ms);
            drawInstrument();
            detailfilm(ms < 0 ? 'janus-vorlauf' : 'janus-referenz', 'BLINDVERSUCH · ' + mine().p.quellen[kanal].name.toUpperCase(),
                ms < 0 ? 'blindimpuls' : 'blindreferenz');
        }
        function zeitspur(ms) {
            return h('div', { class: 'az2-timing', 'data-abfolge': ms < 0 ? 'vor' : 'nach' },
                h('div', { class: 'az2-timing-track', 'aria-hidden': 'true' },
                    h('span', { class: 'az2-timing-zero' }), h('span', { class: 'az2-timing-event', style: { left: (50 + ms * .049) + '%' } })),
                h('div', { class: 'az2-timing-keys' }, h('span', {}, 'Keramikanschlag · 0 ms'), h('b', {}, 'Optische Spur · ' + mitVorzeichen(ms) + ' ms')));
        }
        function controls() {
            const m = mine(), p = m.p, bl = m.blatt, art = p.art, group = g(), v = value(), body = h('div', { class: 'az2-controls', 'data-art': art });
            let erstMessen = false;
            if (art === 'funk' || art === 'nullpunkt') {
                const count = art === 'funk' ? 2 : 4;
                body.append(tag(art === 'funk' ? 'ANTENNE · IMPULSFOLGE SENDEN' : 'TRENNPULT · VIER LEITUNGEN'));
                if (count === 2)
                    body.append(h('div', { class: 'az2-code-wheels' }, Array.from({ length: count }, (_, i) => knob('Ziffer ' + (i + 1), Number(String(v)[i] || 0), 9, n => { const str = String(value()).padStart(count, '0').split(''); str[i] = String(n); set(str.join('')); drawInstrument(); }))));
                else {
                    const cursorKey = draftKey() + ':cursor', cursor = z.drafts.get(cursorKey) || 0;
                    const press = n => { z.lastKey = n; const str = String(value()).padStart(4, '0').split(''); str[cursor] = String(n); z.drafts.set(cursorKey, (cursor + 1) % 4); set(str.join('')); drawInstrument(); };
                    body.append(h('div', { class: 'az2-patchboard' },
                        h('div', { class: 'az2-patch-rows' }, String(v).padStart(4, '0').split('').map((digit, i) => {
                            const jack = b('', () => { z.drafts.set(cursorKey, i); drawInstrument(); }, 'az2-patch ' + (i === cursor ? 'active' : ''),
                                { 'aria-label': 'Eingabestelle ' + (i + 1), 'aria-pressed': i === cursor ? 'true' : 'false' });
                            jack.append(h('span', {}, tag(p.leitungen[i]), h('small', {}, 'Referenz ' + p.referenz[i])), h('i', { 'aria-hidden': 'true' }), h('strong', {}, digit));
                            return jack;
                        })),
                        h('div', { class: 'az2-keypad-unit' }, tag('BUCHSE WÄHLEN'),
                            h('div', { class: 'az2-keypad' }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => b(String(n), () => press(n), z.lastKey === n ? 'pressed' : '', { 'aria-label': 'Codetaste ' + n })),
                                b('C', () => { z.drafts.set(cursorKey, 0); set('0000'); drawInstrument(); }, 'quiet', { 'aria-label': 'Code löschen' }),
                                b('0', () => press(0), z.lastKey === 0 ? 'pressed' : '', { 'aria-label': 'Codetaste 0' }),
                                b('←', () => { z.drafts.set(cursorKey, (cursor + 3) % 4); drawInstrument(); }, 'quiet', { 'aria-label': 'Eine Eingabestelle zurück' })))));
                }
                body.append(h('details', { class: 'az2-direct' }, h('summary', {}, count === 2 ? 'Code direkt eingeben' : 'Buchsen direkt eingeben'), h('input', { class: 'az2-code-input', type: 'text', inputmode: 'numeric', maxlength: count, value: String(v), 'aria-label': count === 2 ? 'Zweistelliger Empfangscode' : 'Vierstelliger Code', oninput: e => { const val = e.target.value.replace(/\D/g, '').slice(0, count); e.target.value = val; set(val); } })));
            }
            else if (art === 'schleuse')
                body.append(h('div', { class: 'az2-pressure-device' }, h('div', { class: 'az2-gauge', 'aria-label': 'Manometer ' + v + ' bar' }, h('div', { class: 'az2-gauge-scale' }, h('i', { style: { transform: 'rotate(' + (Number(v) / 16 * 270 - 135) + 'deg)' } })), h('strong', {}, v), h('small', {}, 'BAR · DRUCKKREIS')), knob('Ventildruck', Number(v), 16, n => { set(n); drawInstrument(); }, 'valve')), h('p', { class: 'az2-unit' }, 'Drehe dein Handrad. Die anderen Ventile werden an ihren eigenen Plätzen geregelt.'));
            else if (art === 'gang')
                body.append(tag('SICHERER WEG · FELD 1 → 16'), h('div', { class: 'az2-floor' }, Array.from({ length: 16 }, (_, i) => b(String(i + 1), () => { const last = value().at(-1); if (value().includes(i) || bl.verbot.includes(i) || !(Math.abs(i - last) === 4 || Math.floor(i / 4) === Math.floor(last / 4) && Math.abs(i - last) === 1))
                    return; set([...value(), i]); drawInstrument(); }, (v.includes(i) ? 'path ' : '') + (i === v.at(-1) ? 'probe ' : '') + (bl.verbot.includes(i) ? 'danger' : ''), { 'aria-label': 'Bodenfeld ' + (i + 1), disabled: bl.verbot.includes(i) }))), h('div', { class: 'az2-device-aux' }, b('Schritt zurück', () => { set(value().slice(0, Math.max(1, value().length - 1))); drawInstrument(); }, 'quiet'), h('span', {}, 'Prüfsonde · Feld ' + (v.at(-1) + 1))));
            else if (art === 'echo') {
                body.append(tag('FRÜH → SPÄT · ZWEI AUFNAHMEN TAUSCHEN'), h('div', { class: 'az2-tapes' }, v.map((id, i) => b('', () => { const key = draftKey() + ':selected', sel = z.drafts.get(key); if (sel === undefined)
                    z.drafts.set(key, i);
                else {
                    const next = value().slice();
                    [next[sel], next[i]] = [next[i], next[sel]];
                    z.drafts.delete(key);
                    set(next);
                } drawInstrument(); }, 'az2-tape ' + (z.drafts.get(draftKey() + ':selected') === i ? 'selected' : ''), { 'aria-label': 'Aufnahme an Position ' + (i + 1) }).appendChild(h('span', {}, h('small', {}, '0' + (i + 1)), h('i', {}, '◉'), h('b', {}, p.karten[id]))).parentNode)));
                const band = p.belege[v[z.drafts.get(draftKey() + ':selected') ?? 0]], gehoert = z.drafts.get(draftKey() + ':band');
                body.append(h('div', { class: 'az2-band-play' }, b('Band abspielen', () => {
                    z.drafts.set(draftKey() + ':band', band);
                    drawInstrument();
                    detailfilm('janus-original', 'ORIGINALBAND · ' + band.titel.toUpperCase(), band.ton);
                }, 'quiet'), h('span', {}, band.titel)));
                if (gehoert) body.append(h('p', { class: 'az2-transkript' }, gehoert.spur));
            }
            else if (art === 'strom')
                body.append(tag('LASTABGLEICH · GEKOPPELTE STELLGLIEDER'), h('div', { class: 'az2-paired' }, bl.eigene.map((index, j) => h('div', {},
                    h('div', { class: 'az2-meter' }, tag('Anzeige ' + (index + 1)), h('strong', { 'data-meter': j }, messenStrom(j))),
                    h('small', { class: 'az2-baseline' }, 'Ausgangswert ' + p.start[index]),
                    knob('Stellglied ' + (index + 1), v[j], 4, n => { const next = value().slice(); next[j] = n; set(next); drawInstrument(); })))), h('p', { class: 'az2-unit' }, 'Die Anzeige folgt der eigenen Drehung und der Drehung am Stellglied direkt links.'));
            else if (art === 'anker') {
                body.append(tag(schaltphasen[group.impuls] + ' · ' + (group.impuls + 1) + ' / 4'), h('div', { class: 'az2-anchor-progress' }, Array.from({ length: 4 }, (_, i) => h('i', { class: i < group.impuls ? 'done' : i === group.impuls ? 'current' : '' }))));
                if (!group.bis)
                    body.append(h('p', {}, 'Erfrage deine Folge. Alle Anker starten den Impuls gemeinsam.'), b(group.bereit.includes(ich.id) ? 'Dein Anker ist bereit' : 'Meinen Anker bereit melden', async () => { const r = await request({ typ: 'arizona_ankerbereit', gruppe: group.id, rev: z.priv.rev }); if (!r.richtig)
                        toast(r.info); }, 'primary', { disabled: group.bereit.includes(ich.id) }), h('span', { class: 'az2-unit' }, group.bereit.length + '/' + group.ids.length + ' bereit'));
                else
                    body.append(h('strong', { class: 'az2-pulse-clock', 'data-pulse': 'true' }, time(pulse())), h('div', { class: 'az2-symbol-buttons' }, p.symbole.map((s, i) => b(SY[s], () => { set(i); cue('impuls'); drawInstrument(); }, v === i ? 'selected' : '', { 'aria-label': 'Ankerzeichen ' + s }))));
            }
            else if (art === 'resonanz') {
                body.append(tag('ABSORBERBANK · VIER MESSKAMMERN'), h('div', { class: 'az2-absorber-bank' }, v.map((n, i) => {
                    const schacht = String.fromCharCode(65 + i);
                    return h('div', { class: 'az2-absorber', 'data-material': n }, tag('KAMMER ' + schacht), h('div', { class: 'az2-absorber-slat', 'aria-hidden': 'true' }),
                        h('b', {}, p.absorber[n]), b('Schirm wechseln', () => {
                            const next = value().slice();
                            next[i] = (next[i] + 1) % p.absorber.length;
                            set(next);
                            cue('membran');
                            drawInstrument();
                            if (prefs.bewegung) focus.querySelectorAll('.az2-absorber-slat')[i]?.animate?.(
                                [{ transform: 'rotateX(-72deg)' }, { transform: 'rotateX(0)' }], 290);
                        }, 'quiet', { 'aria-label': 'Schirm ' + schacht + ' wechseln' }));
                })), h('p', { class: 'az2-unit' }, 'Vergleiche die gewählte Belegung von A bis D mit den Protokollen. Jede Person bestätigt die gemeinsame Folge.'));
            }
            else if (art === 'relais') {
                const amZug = p.staffel[group.impuls], bereit = group.bereit.includes(ich.id);
                erstMessen = !group.bis || amZug !== m.rolle;
                body.append(tag('RELAISSTAFFEL · ' + (group.impuls + 1) + ' / ' + p.staffel.length),
                    h('div', { class: 'az2-anchor-progress', 'aria-hidden': 'true' }, p.staffel.map((_, i) => h('i', { class: i < group.impuls ? 'done' : group.bis && i === group.impuls ? 'current' : '' }))),
                    h('div', { class: 'az2-live-contact', 'data-live': group.bis && amZug === m.rolle ? 'an' : 'aus' },
                        h('i', { 'aria-hidden': 'true' }), h('b', {}, group.bis ? amZug === m.rolle ? 'Dein Eingang ist offen' : 'Signal bei ' + group.namen[amZug] : 'Eingang gesperrt'),
                        group.bis ? h('strong', { 'data-pulse': 'true' }, time(pulse())) : null),
                    h('div', { class: 'az2-relay-switches' }, p.pegel.map((kontakt, i) =>
                        b(kontakt, () => { set(i); drawInstrument(); }, v === i ? 'selected' : '', { 'aria-pressed': v === i ? 'true' : 'false' }))));
                if (!group.bis) body.append(b(bereit ? 'Bereit am Kontakt' : 'Relais bereit melden', async () => {
                        const result = await request({ typ: 'arizona_relaisbereit', gruppe: group.id, rev: z.priv.rev });
                        if (!result.richtig) toast(result.info);
                    }, 'quiet', { disabled: bereit }));
            }
            else if (art === 'zeugen') {
                const q = p.quellen[v];
                const ms = messung(v), zwilling = vergleich(v);
                erstMessen = ms === undefined || !zwilling;
                body.append(tag('BLINDPRÜFSTAND · ' + (v + 1) + ' / 8'), h('div', { class: 'az2-channel' }, b('←', () => { set((Number(value()) + 7) % 8); drawInstrument(); }, 'quiet', { 'aria-label': 'Vorheriger Kanal' }), h('div', { class: 'az2-channel-screen' }, h('b', {}, q.name), q.werte.map((t, i) => h('div', {}, tag(p.felder[i]), h('strong', {}, t)))), b('→', () => { set((Number(value()) + 1) % 8); drawInstrument(); }, 'quiet', { 'aria-label': 'Nächster Kanal' })),
                    ms === undefined ? h('p', { class: 'az2-unit' }, 'Der mechanische Anschlag setzt die Referenz auf 0 ms.') : zeitspur(ms));
                if (ms !== undefined) body.append(h('p', { class: 'az2-unit' }, zwilling
                    ? zwilling.name + ' · Vergleichsspur ' + mitVorzeichen(messung(zwilling.id)) + ' ms.'
                    : 'Suche den Kanal mit denselben drei Merkmalen und miss auch dort.'));
                body.append(b('Blindimpuls auslösen', () => blindimpuls(v), 'quiet az2-blind'));
            }
            const submitted = group.abgegeben.includes(ich.id);
            const label = art === 'relais' ? 'Impuls weitergeben' : submitted ? 'Eigenen Beitrag aktualisieren' : 'Meinen Beitrag bestätigen';
            body.append(h('p', { class: 'az2-feedback', role: 'status' }, z.feedback || (submitted ? 'Dein Beitrag liegt vor. ' + group.abgegeben.length + '/' + group.ids.length + ' bestätigt.' : '')), b(label, submit, 'primary az2-submit', { disabled: art === 'anker' && !group.bis || erstMessen }));
            return body;
        }
        function drawInstrument() {
            const m = mine();
            if (!m || !g() || z.mode === 'welt' || z.scene) {
                focus.replaceChildren();
                return;
            }
            el.dataset.instrument = z.mode;
            focus.replaceChildren(h('section', { class: 'az2-instrument ' + (z.mode === 'lesen' ? 'read' : 'operate'), 'aria-label': z.mode === 'lesen' ? 'Deine Messanzeige' : 'Dein Bedienplatz' }, h('div', { class: 'az2-instrument-head' }, tag(aufgabe().titel), b('×', () => { z.mode = 'welt'; focus.replaceChildren(); welt?.ueberblick(); render(true); }, 'quiet', { 'aria-label': 'Gerät verlassen' })), z.mode === 'lesen' ? sheet() : controls(), h('div', { class: 'az2-instrument-foot' }, z.mode === 'stellen' ? b('Messanzeige ansehen', () => { z.mode = 'lesen'; z.sheet = 0; render(true); }, 'quiet') : null, b(m.solo ? 'Nika fragen' : 'Mit dem Trupp sprechen', () => { if (m.solo) {
                z.mode = 'lesen';
                z.nikaAntwort = !!m.nika;
                render(true);
            }
            else
                chat('gruppe'); }, 'quiet'), b('Hilfe', help, 'quiet'), testSkipButton())));
        }
        async function submit() { const group = g(), id = group.id; cue('relais'); welt?.reaktion(.8); const r = await request({ typ: 'arizona_beitrag', gruppe: id, rev: z.priv.rev, impuls: group.impuls, antwort: value() }); if (g()?.id !== id || g().versuche > group.versuche)
            return; z.feedback = r.info; if (!r.richtig) {
            cue('fehler');
            toast(r.info);
            welt?.reaktion(.2, true, { fehler:true });
        }
        else
            cue('klick'); drawInstrument(); }
        function drawer(title, body, kind = 'document') {
            previousFocus = document.activeElement;
            z.modal = kind;
            const schottwahl = kind === 'vote' && z.ort === 'funkwarte';
            el.classList.toggle('az2-schottwahl-offen', schottwahl);
            overlay.replaceChildren(h('div', { class: 'az2-scrim' + (schottwahl ? ' az2-schottwahl' : '') },
                h('section', { class: 'az2-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: -1 },
                    h('header', {}, h('h2', {}, title), b('×', closeDrawer, 'quiet', { 'aria-label': 'Dialog schließen' })), body)));
            overlay.querySelector('section')?.focus({ preventScroll: true });
        }
        function closeDrawer() { overlay.replaceChildren(); el.classList.remove('az2-schottwahl-offen'); z.modal = null; if (previousFocus?.isConnected)
            previousFocus.focus({ preventScroll: true }); }
        function help() { const group = g(); if (!group)
            return; drawer('Der nächste hilfreiche Schritt', h('div', { class: 'az2-help' }, h('p', {}, mine().p.anleitung), group.hinweise.length ? h('p', { class: 'az2-hint' }, group.hinweise.at(-1)) : h('p', {}, 'Beginnt mit euren getrennten Messanzeigen. Nennt genau, was ihr seht; keine Person besitzt alle Informationen.'), group.hinweise.length < 3 ? b('Nächster Teamhinweis · −' + z.room.hinweisKosten + ' s', async () => { const r = await request({ typ: 'arizona_hinweis', gruppe: group.id, rev: z.priv.rev, index: group.hinweise.length }); if (!r.richtig)
            toast(r.info); help(); }, 'primary') : null), 'help'); }
        function chat(channel = 'gruppe') {
            const focused = document.activeElement?.getAttribute?.('aria-label') === 'Funknachricht';
            z.channel = channel;
            const msgs = channel === 'team' ? a().chat : mine()?.chat || [];
            z.chatSig = JSON.stringify([channel, msgs]);
            const input = h('input', { type: 'text', value: z.chatDraft[channel], maxlength: 280, 'aria-label': 'Funknachricht', placeholder: 'Deine Nachricht …', oninput: e => z.chatDraft[channel] = e.target.value });
            const send = async () => { const text = input.value.trim(); if (!text)
                return; z.chatDraft[channel] = ''; const r = await request({ typ: 'arizona_chat', kanal: channel, text }); if (!r.richtig)
                toast(r.info); chat(channel); };
            drawer(channel === 'team' ? 'Teamfunk' : 'Dein Zweier-/Dreiertrupp', h('div', {}, h('div', { class: 'az2-choice-row' }, b('Trupp', () => chat('gruppe'), channel === 'gruppe' ? 'selected' : ''), b('Ganzes Team', () => chat('team'), channel === 'team' ? 'selected' : '')), h('div', { class: 'az2-messages' }, msgs.map(m => h('p', {}, h('b', {}, m.name), h('span', {}, m.text)))), h('form', { onsubmit: e => { e.preventDefault(); send(); } }, input, b('Senden', send, 'primary'))), 'chat');
            if (focused)
                input.focus({ preventScroll: true });
        }
        function team() {
            const nika = a().prolog.schritt === 'fertig' ? h('div', {}, h('h3', {}, 'Nika Voss · ASTER-Feldtechnik'),
                h('p', {}, 'Nika hatte Dienst, als das Quarantäneschott verriegelt wurde. Auf euren Ruf an Station N9 antwortete sie über die interne Leitung.'),
                a().solo ? h('p', {}, 'Nika übernimmt den inneren Messplatz. Tausche deine Messwerte mit ihr aus und bediene dein eigenes Gerät.') : null) : null;
            drawer(a().solo ? 'Deine Hausleitung' : 'Euer Team', h('div', {}, nika,
                a().roster.map(p => h('p', {}, p.da ? '● ' : '○ ', p.name, g()?.abgegeben.includes(p.id) ? ' · Beitrag bestätigt' : '')),
                b('Teamfunk öffnen', () => chat('team'), 'primary'), host ? b('Referenzplätze verwalten', manage, 'quiet') : null), 'team');
        }
        function menu() { drawer('Euer Einsatz', h('div', { class: 'az2-menu' }, b('Zur aktuellen Aufgabe', () => { closeDrawer(); if (a().prolog?.schritt !== 'fertig')
            return render(true); travel(aufgabe().ort); }, 'primary'), b('Feldbuch', journal, 'quiet'), a().prolog?.schritt === 'fertig' ? b('Umgebung untersuchen', inspect, 'quiet') : null, b('Freigegebene Bereiche', map, 'quiet'), b('Klang & Darstellung', settings, 'quiet'), host ? b('Teampause schalten', () => request({ typ: 'arizona_pause' }), 'quiet') : null, host ? b('Referenzplätze verwalten', manage, 'quiet') : null, host ? b('Einsatz abbrechen', () => host.beenden(), 'quiet') : null), 'menu'); }
        function inspect() { const entries = z.room.funde[z.ort]; drawer('Umgebung untersuchen', h('div', {}, entries.map((f, i) => b(f[0], async () => { const r = await request({ typ: 'arizona_lesen', ort: z.ort, index: i }); if (!r.richtig)
            return toast(r.info); cue('papier'); welt?.objekt?.('befund'); drawer(f[0], h('div', {}, h('p', {}, f[1]), b('Zur Umgebung', () => { closeDrawer(); welt?.ueberblick(); }, 'primary'))); }, 'quiet'))), 'inspect'); }
        function journal() { drawer('Euer gemeinsames Feldbuch', h('div', { class: 'az2-journal' }, a().journal.map(n => h('article', {}, tag(n.art || 'BEOBACHTUNG'), h('h3', {}, n.titel), h('p', {}, n.text)))), 'journal'); }
        function map() { drawer('Offene Wege', h('div', { class: 'az2-map' }, Object.entries(z.room.orte).filter(([id]) => a().freigegeben.includes(id)).map(([id, r]) => b(r.name, () => travel(id), id === z.ort ? 'selected' : 'quiet'))), 'map'); }
        function settings() { drawer('Klang & Darstellung', h('div', { class: 'az2-settings' }, b(K?.an?.() ? 'Geräusche ausschalten' : 'Geräusche einschalten', () => { K?.schalten?.(!K.an()); if (K.an())
            audio();
        else
            sound.stop(); settings(); }, 'quiet'), h('label', {}, 'Lautstärke', h('input', { type: 'range', min: 0, max: 1, step: .05, value: prefs.laut, 'aria-label': 'Lautstärke', oninput: e => { prefs.laut = Number(e.target.value); sound.laut(prefs.laut); save(); } })), b(prefs.musik ? 'Musik an' : 'Musik aus', () => { prefs.musik = !prefs.musik; sound.musik(prefs.musik); save(); settings(); }, 'quiet'), b(prefs.bewegung ? 'Kamerafahrten an' : 'Reduzierte Bewegung', () => { prefs.bewegung = !prefs.bewegung; save(); syncWorld(); settings(); }, 'quiet'), b(prefs.schreck ? 'Schreckmomente an' : 'Schreckmomente aus', () => { prefs.schreck = !prefs.schreck; save(); syncWorld(); settings(); }, 'quiet'), h('p', {}, 'Die Kamera führt euch. Ihr braucht keine Maus zum Umsehen. Alle Hinweise sind ohne Ton zugänglich.')), 'settings'); }
        function showVote() { const v = a().vote; if (!v)
            return; z.voteSig = JSON.stringify(v); drawer(v.titel, h('div', {}, h('p', {}, v.text), h('div', { class: 'az2-votes' }, v.optionen.map(([key, title, text]) => b('', async () => { const r = await request({ typ: 'arizona_stimme', wert: key }); if (!r.richtig)
            toast(r.info); }, 'az2-vote ' + (v.stimmen[ich.id] === key ? 'selected' : ''), { disabled: spectator() }).appendChild(h('span', {}, h('b', {}, title), h('small', {}, text), h('em', {}, Object.values(v.stimmen).filter(x => x === key).length + ' Stimmen'))).parentNode)), h('p', { class: 'az2-small' }, Object.keys(v.stimmen).length + '/' + a().roster.length + ' haben gewählt.'), b('Im Team besprechen', () => chat('team'), 'quiet')), 'vote'); }
        function showPause() { if (z.pauseSig === JSON.stringify([a().pausen, a().fehlen]) && z.modal === 'pause')
            return; z.pauseSig = JSON.stringify([a().pausen, a().fehlen]); drawer('Einsatz pausiert', h('div', {}, h('p', {}, a().fehlen.length ? 'Die gemeinsame Zeit ist angehalten, bis alle Perspektiven wieder verbunden sind.' : 'Die Spielleitung hat eine Teampause eingelegt.'), h('p', {}, a().fehlen.map(p => p.name).join(' · ')), host ? b('Teampause schalten', () => request({ typ: 'arizona_pause' }), 'primary') : null, host ? b('Referenzplätze verwalten', manage, 'quiet') : null), 'pause'); }
        function manage() { drawer('Referenzplätze verwalten', h('div', {}, host?.einladung ? b('Weitere Person einladen', () => { const n = host.einladung(); drawer('Weitere Person einladen', h('div', {}, n, b('Zur Platzverwaltung', manage, 'quiet')), 'invite'); }, 'primary') : null, a().fehlen.length ? a().fehlen.map(old => h('div', {}, h('h3', {}, old.name + ' · Verbindung fehlt'), a().spaet.length ? a().spaet.map(neu => b('Mit ' + neu.name + ' besetzen', async () => { const r = await request({ typ: 'arizona_ersatz', alt: old.id, neu: neu.id }); if (!r.richtig)
            toast(r.info);
        else {
            closeDrawer();
            render(true);
        } }, 'quiet')) : h('p', {}, 'Ein neuer Gast kann diesen Platz übernehmen.'))) : h('p', {}, 'Alle Perspektiven sind verbunden.')), 'manage'); }
        function startFilm(scene, outro = false) { detailEnde(); z.travel++; z.busy=false; hud.classList.remove('az2-busy'); notice.classList.remove('show'); notice.textContent = ''; z.scene = { ...scene, outro }; z.replay = false; z.ack = false; z.shot = 0; z.filmPaused = false; z.mode = 'welt'; focus.replaceChildren(); closeDrawer(); el.dataset.cinema = 'an'; showMarker(); drawShot(); }
        function drawShot() {
            const scene = z.scene;
            if (!scene)
                return;
            const shot = scene.zeilen[z.shot];
            if (!shot)
                return ackFilm();
            const token = ++z.filmToken;
            clear(filmTimer);
            const filmReady = welt?.regie(shot, scene.zeilen[z.shot + 1]);
            welt?.pause(false);
            z.filmPaused = false;
            const spokenLength = (shot.stimmen || []).reduce((total, line) => total + line.text.length, shot.text?.length || 0);
            shotLeft = Math.max((shot.dauer || 5) * 1000, 1000 + spokenLength * 48);
            shotStart = null;
            let canPlay = false;
            const next = () => { if (token !== z.filmToken)
                return; if (++z.shot < scene.zeilen.length)
                drawShot();
            else
                ackFilm(); };
            const pauseButton = b('Ⅱ', () => {
                if (z.filmPaused && welt?.startetEinstellungNeu) {
                    drawShot();
                    return;
                }
                z.filmPaused = !z.filmPaused; welt?.pause(z.filmPaused); clear(filmTimer); if (z.filmPaused) {
                if (shotStart !== null) shotLeft = Math.max(0, shotLeft - (Date.now() - shotStart));
                shotStart = null;
                pauseButton.textContent = '▶';
                if (welt?.startetEinstellungNeu) {
                    pauseButton.title = 'Einstellung erneut abspielen';
                    pauseButton.setAttribute('aria-label', pauseButton.title);
                }
            }
            else {
                pauseButton.textContent = 'Ⅱ';
                if (canPlay) {
                    shotStart = Date.now();
                    filmTimer = later(shotLeft, next);
                }
            } }, 'quiet', { 'aria-label': 'Film anhalten oder fortsetzen' });
            const location = z.room?.orte[shot.ort]?.name;
            const source = line => line.sprecher ? h('span', { class: 'az2-line-source' }, line.sprecher + ' ',
                line.kanal ? h('span', { class: 'az2-line-channel' }, line.kanal) : null) : null;
            cinema.replaceChildren(h('section', { class: 'az2-film', role: 'dialog', 'aria-modal': 'true', 'aria-label': scene.titel },
                h('div', { class: 'az2-film-top' }, h('div', { class: 'az2-film-location' }, tag(scene.titel),
                    shot.weg || location ? h('small', {}, shot.weg || location) : null),
                    h('div', {}, pauseButton, b('Szene überspringen', ackFilm, 'quiet'))),
                shot.text ? h('div', { class: 'az2-subtitle', 'aria-live': 'polite' }, source(shot), shot.text,
                    (shot.stimmen || []).map(line => h('div', { class: 'az2-dialogue' }, source(line), line.text))) : null,
                shot.bild === 'titel' ? h('h1', { class: 'az2-title-card' }, 'NULLMEILE') : null,
                h('div', { class: 'az2-film-bottom' }, h('div', { class: 'az2-shot-track' },
                    scene.zeilen.map((_, i) => h('i', { class: i <= z.shot ? 'on' : '' }))), b('Nächste Einstellung →', next, 'quiet'))));
            const beginShot = () => {
                if (token !== z.filmToken || z.dead) return;
                canPlay = true;
                sound.ort(shot.ort);
                sound.detail?.(shot.video?.startsWith('janus-') || shot.kanal?.startsWith('Hausleitung') || shot.effekt.startsWith('schott-'));
                if (shot.effekt === 'reifen')
                    later(900, () => { if (z.filmToken === token && !z.filmPaused) cue('reifen'); });
                else cue(shot.effekt);
                for (const effect of shot.geraeusche || []) {
                    if (!prefs.schreck && effect.art === 'ferner_schrei') continue;
                    later(effect.nach, () => { if (token === z.filmToken && !z.filmPaused) cue(effect.art); });
                }
                if (!z.filmPaused) {
                    shotStart = Date.now();
                    filmTimer = later(shotLeft, next);
                }
            };
            if (filmReady?.then) filmReady.then(beginShot, beginShot);
            else beginShot();
        }
        async function ackFilm() { if (!z.scene)
            return; z.replay = false; clear(filmTimer); z.filmToken++; z.filmPaused = false; sound.detail?.(false); welt?.pause(false); if (z.scene.outro) {
            z.scene = null;
            welt?.regieEnde();
            result();
            return;
        } const id = z.scene.id; const r = await request({ typ: 'arizona_szene', id }); if (!r.richtig)
            return toast(r.info); if (z.scene?.id === id) {
            z.ack = true;
            filmWait();
        } }
        function filmWait() {
            if (!z.scene)
                return;
            clear(filmTimer);
            z.ack = true;
            cinema.replaceChildren(h('section', { class: 'az2-film az2-wait', role: 'dialog', 'aria-label': 'Gemeinsame Szene' }, h('div', {}, tag('DIE GEMEINSAME ZEIT PAUSIERT'), h('h2', {}, 'Ein Augenblick für alle.'), h('p', {}, (a().scene?.bestaetigt.length || 0) + '/' + a().roster.length + ' haben die Szene gesehen.'), b('Szene noch einmal ansehen', () => { z.ack = false; z.replay = true; z.shot = 0; drawShot(); }, 'quiet'), host ? b('Referenzplätze verwalten', manage, 'quiet') : null)));
        }
        function end(e) {
            if (z.end) return;
            z.end = e;
            z.travel++;
            const f = e.arizona;
            const ort = e.geschafft ? 'kern' : z.ort;
            const video = e.geschafft ? 'kern-ende-' + f.wahl.finale : ort === 'kern' ? 'kern-ende-abbruch' : ort + '-fehler';
            const zeilen = [{ titel: f.titel, text: f.text, ort, bild: 'kern', video, effekt: e.geschafft ? 'nullpunkt' : 'riss', dauer: 10 }];
            if (e.geschafft && f.wahl.finale === 'versiegeln')
                zeilen.push({ titel: 'Mechanisch getrennt', text: 'Der Trennhebel fällt in die Sperre. Ein Schlag. Dann läuft auf dem Notrufkanal zum ersten Mal nur das, was tatsächlich geschieht.', ort: 'kern', bild: 'kern', video: 'janus-trennung', effekt: 'trennschlag', dauer: 7 });
            zeilen.push(e.geschafft
                ? { titel: 'Der Rückweg', text: f.nach, ort: 'notausgang', video: 'notausgang-ende', bild: 'abstieg', effekt: 'wind', weg: 'JANUS-Kern → Servicegang → Ausstiegsschacht', dauer: 10 }
                : { titel: 'Auf dem Notnetz', text: f.nach, ort: 'funkwarte', video: 'funkwarte-ende', bild: 'abstieg', effekt: 'herz', einstiegImFilm: true, weg: 'Zwischenschnitt · interne Funkwarte', dauer: 10 });
            startFilm({ id: 'outro', titel: f.titel, zeilen }, true);
        }
        function result() {
            el.dataset.cinema = '';
            cinema.replaceChildren(); focus.replaceChildren(); closeDrawer(); sound.stop();
            const e = z.end, f = e.arizona;
            if (e.geschafft) welt?.ort('pannenplatz');
            const summary = e.testlauf ? e.geloest + ' gelöst · ' + f.uebersprungen + ' übersprungen'
                : time(e.zeit) + ' · ' + e.geloest + '/' + e.stationen + ' Systeme · ' + e.hinweise + ' Hinweise';
            hud.replaceChildren(h('div', { class: 'az2-result' }, tag(e.testlauf ? 'Testlauf' : 'EURE GEMEINSAME GESCHICHTE'), h('h1', {}, f.titel),
                e.testlauf ? null : h('div', { class: 'az2-stars' }, '★'.repeat(e.sterne) + '☆'.repeat(3 - e.sterne)), h('p', {}, f.nach), h('div', { class: 'az2-specs' }, summary),
                host ? b('Zurück zu Clavis', () => host.fertig(), 'primary') : h('p', { class: 'az2-small' }, 'Du kannst diese Seite schließen.')));
        }
        function moment(art) { if (z.seen.has(art) || z.end)
            return; z.seen.add(art); if (prefs.schreck) {
            welt?.reaktion(.5, true);
            cue(art === 'telefon' ? 'intercom' : 'klopfen');
        } toast({ rueckspiegel: 'Ein Schatten bewegt sich noch einen Schritt weiter, als ihr bereits stillsteht.', telefon: 'Ein unverbundener Hörer knackt. Dann spielt er den letzten Satz aus dem Hausfunk ab.', schatten: 'Eine Lampe geht aus. Die nächste springt erst eine Sekunde später an.', horizont: 'Eine Schutzblende fällt zu. Die Feldanzeige steigt.', morgen: 'Das alte Radiosignal setzt wieder ein. Es hat dieselbe Störung wie vorher.' }[art]); }
        function empfangen(d) {
            if (z.dead || !d)
                return;
            if (d.typ === 'raum') {
                if (d.raum?.premium !== 'arizona' || z.end)
                    return;
                z.room = d.raum;
                init();
                prefs.schreck = prefs.schreck && d.raum.schreck.standard;
                render(true);
            }
            else if (d.typ === 'stand') {
                if (!d.arizona || d.arizona.seq < z.seq)
                    return;
                const old = a().stage, phase = z.state?.phase, step = a().prolog?.schritt, oldChoices = a().wahl || {};
                const previousGroup = g(), previousAlarm = a().zwischenfall;
                z.seq = d.arizona.seq;
                z.state = d;
                z.rest = d.restMs;
                z.stamp = Date.now();
                if (d.phase === 'spiel' && (phase !== 'spiel' || old !== a().stage)) {
                    detailEnde();
                    stromNachbarn.clear();
                    proben.clear();
                    z.travel++;
                    z.mode = 'welt';
                    z.sheet = 0;
                    z.sig = '';
                    z.feedback = '';
                    focus.replaceChildren();
                    z.ort = a().positionen?.[ich.id] || 'pannenplatz';
                    if (!a().scene)
                        welt?.ort(z.ort);
                }
                if (step !== a().prolog?.schritt && !a().scene) {
                    z.mode = 'welt';
                    z.sig = '';
                }
                const group = g();
                const teamFault = previousGroup && group?.id === previousGroup.id && group.versuche > previousGroup.versuche;
                if (teamFault) {
                    const s = group.stoerung;
                    z.feedback = (s?.text || 'Gemeinsame Prüfung fehlgeschlagen.') + (s?.sekunden ? ' −' + s.sekunden + ' s.' : '');
                }
                render();
                if (!previousAlarm && a().zwischenfall) cue('schutzalarm');
                if (previousAlarm && a().zwischenfall?.stoesse > previousAlarm.stoesse) {
                    cue('druckstoss');
                    if (prefs.bewegung) hud.querySelector('.az2-emergency-meter')?.animate?.([
                        { boxShadow: 'inset 0 0 12px #fb7549bd', borderColor: '#f49e77' },
                        { boxShadow: 'inset 0 0 0 #fb754900', borderColor: '#6a796d' }
                    ], 540);
                }
                if (teamFault) {
                    if (group.stoerung?.effekt === 'membran' && z.ort === 'schleuse')
                        detailfilm('janus-einlass', 'NEBENABZUG · DRUCKAUSGLEICH', 'membran');
                    else {
                        cue(group.stoerung?.effekt || 'fehler');
                        welt?.reaktion(.2, true, { fehler: true });
                    }
                    toast(z.feedback);
                }
                if (!a().scene && phase === 'spiel' && !z.end) {
                    for (const key of ['nika', 'daten']) {
                        const choice = a().wahl?.[key];
                        if (choice && choice !== oldChoices[key]) {
                            if (z.ort === 'funkwarte') {
                                cue(choice === 'loeschen' ? 'bandsprung' : 'relais');
                                toast({ retten: 'Der innere Übergang wird freigeschaltet.', halten: 'Die Quarantäne bleibt geschlossen.',
                                    sichern: 'Die Originalspur wird getrennt aufgezeichnet.', loeschen: 'Der Puffer ist leer.' }[choice]);
                            }
                            else welt?.wahl?.(key, choice);
                        }
                    }
                }
                if (z.modal === 'chat' && z.chatSig !== JSON.stringify([z.channel, z.channel === 'team' ? a().chat : mine()?.chat || []]))
                    chat(z.channel);
                else if (z.modal === 'help')
                    help();
                else if (z.modal === 'manage')
                    manage();
            }
            else if (d.typ === 'arizona_priv') {
                if (d.an !== ich.id || d.rev < (z.priv?.rev ?? -1) || d.seq < (z.priv?.seq ?? -1))
                    return;
                if (d.rev !== z.priv?.rev) {
                    stromNachbarn.clear();
                    proben.clear();
                }
                z.priv = d;
                render();
                if (z.modal === 'chat' && z.chatSig !== JSON.stringify([z.channel, z.channel === 'team' ? a().chat : mine()?.chat || []]))
                    chat(z.channel);
            }
            else if (d.typ === 'antwort') {
                const p = z.pending.get(d.nr);
                if (p) {
                    clear(p.timer);
                    z.pending.delete(d.nr);
                    p.resolve(d);
                }
            }
            else if (d.typ === 'arizona_reaktion' && d.stage === a().stage && d.rev === z.priv?.rev) {
                welt?.reaktion(d.wert, false, { role: a().roster.findIndex(p => p.id === d.von) });
                if (Array.isArray(d.stellwerte) && mine()?.p.art === 'strom' && g()?.ids.includes(d.von)) {
                    stromNachbarn.set(d.von, d.stellwerte);
                    if (z.mode === 'stellen' && d.von === g().ids[mine().rolle - 1]) {
                        const meter = focus.querySelector('[data-meter="0"]');
                        if (meter) {
                            meter.textContent = messenStrom(0);
                            if (prefs.bewegung) meter.animate?.([{ opacity: .48 }, { opacity: 1 }], 260);
                            cue('relais');
                        }
                    }
                }
            }
            else if (d.typ === 'arizona_moment')
                moment(d.art);
            else if (d.typ === 'ende')
                end(d.ergebnis);
            else if (['vorbei', 'entfernt'].includes(d.typ)) {
                destroy();
                hud.replaceChildren(h('p', { class: 'az2-loading' }, 'Die Verbindung zur Station wurde geschlossen.'));
                focus.replaceChildren();
                overlay.replaceChildren();
                cinema.replaceChildren();
            }
        }
        function key(e) { if (z.dead || !el.isConnected)
            return; if (e.key === 'Escape') {
            if (z.modal)
                closeDrawer();
            else if (z.mode !== 'welt') {
                z.mode = 'welt';
                focus.replaceChildren();
                welt?.ueberblick();
                render(true);
            }
            return;
        } if (e.key === 'Tab' && z.modal) {
            const nodes = [...overlay.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)')].filter(n => n.getClientRects().length), first = nodes[0], last = nodes.at(-1);
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last?.focus();
            }
            else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first?.focus();
            }
        } }
        function visibility() { if (!z.scene || z.ack)
            return; if (document.hidden && !z.filmPaused) {
            z.autoPaused = true;
            z.filmPaused = true;
            shotLeft = Math.max(0, shotLeft - (Date.now() - shotStart));
            clear(filmTimer);
            welt?.pause(true);
        }
        else if (!document.hidden && z.autoPaused) {
            z.autoPaused = false;
            drawShot();
        } }
        function destroy() { if (z.dead)
            return; z.dead = true; z.filmToken++; z.travel++; clearInterval(heartbeat); timers.forEach(clearTimeout); timers.clear(); for (const p of z.pending.values())
            p.resolve({ richtig: false, info: 'Der Einsatz ist beendet.' }); z.pending.clear(); sound.dispose(); S?.stopp?.(); welt?.dispose(); document.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pagehide', destroy); }
        heartbeat = setInterval(() => {
            if (!el.isConnected) return destroy();
            for (const n of hud.querySelectorAll('[data-clock="true"]')) n.textContent = time(clock());
            for (const n of focus.querySelectorAll('[data-pulse="true"]')) n.textContent = time(pulse());
            const alarm = a().zwischenfall;
            if (alarm) {
                for (const n of hud.querySelectorAll('[data-emergency-clock="true"]')) n.textContent = time(clock() - alarm.zielRest);
                const zeiger = hud.querySelector('[data-druckmesser="true"]');
                const lauf = alarm.entlastung, jetzt = spielzeit();
                const gruen = !!lauf && jetzt >= lauf.ab && jetzt <= lauf.bis;
                const druck = !lauf ? 7.6 : jetzt < lauf.ab
                    ? 7.6 - 4.1 * Math.max(0, jetzt - lauf.start) / (lauf.ab - lauf.start)
                    : 3.5 - 1.4 * Math.min(1, (jetzt - lauf.ab) / (lauf.bis - lauf.ab));
                if (zeiger) {
                    zeiger.style.setProperty('--druck', (druck * 12.5) + '%');
                    zeiger.dataset.gruen = gruen ? 'an' : 'aus';
                    const reading = zeiger.querySelector('.az2-emergency-reading');
                    const text = druck.toFixed(1).replace('.', ',') + ' bar' + (gruen ? ' · Riegel frei' : '');
                    if (reading.textContent !== text) reading.textContent = text;
                }
                welt?.notdruck?.(druck);
            }
            else welt?.notdruck?.(null);
            const zeitdruck = a().testlauf ? 0 : 1 - clock() / ((z.room?.minuten || 72) * 60000);
            sound.spannung((a().stage || 0) * .076 + zeitdruck * .45 + Math.min(g()?.versuche || 0, 3) * .075);
        }, 100);
        document.addEventListener('keydown', key);
        document.addEventListener('visibilitychange', visibility);
        window.addEventListener('pagehide', destroy);
        lobby();
        return { empfangen, destroy, element: el };
    }
    Clavis.ArizonaSpiel = { erstellen };
    const old = Clavis.Spiel.erstellen;
    Clavis.Spiel.erstellen = (root, opt) => { let view = null; const queue = []; return { empfangen(d) { if (!view && d?.typ === 'raum') {
            view = d.raum?.premium === 'arizona' ? erstellen(root, opt) : old(root, opt);
            view.empfangen(d);
            queue.splice(0).forEach(x => view.empfangen(x));
        }
        else if (view)
            view.empfangen(d);
        else if (['vorbei', 'entfernt'].includes(d?.typ))
            root.textContent = 'Die Verbindung wurde geschlossen.';
        else
            queue.push(d); }, destroy() { view?.destroy?.(); }, get element() { return view?.element; } }; };
})();
