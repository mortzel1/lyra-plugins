'use strict';
/* Eigene, räumliche JANUS-Klangregie. Alle Quellen und Timer gehören dieser Sitzung. */
Clavis.ArizonaKlang = function () {
    const K = Clavis.klang;
    let ctx, bus, master, musicBus, scoreFilter, ort = 'strasse', an = false, gewollt = false,
        musik = true, laut = .6, duck = false, soundDetail = false, spannung = 0, takt = null, schritt = 0;
    let nextBar = 0, bar = 0, arrangement = 'road', bowWave, vowelWave;
    let nextAmbient = 0, ambientIndex = 0;
    const outside = ['umleitung','strasse','pannenplatz','zugang','mast'];
    const ambience = {
        umleitung:['wind','kies'], strasse:['wind','wind'], pannenplatz:['wind','kies'],
        zugang:['wind','metalllast'], mast:['relais','wind'], treppe:['klopfen','schritt'],
        lift:['metalllast','relais'], schleuse:['tropfen','zischen'], wartung:['zischen','tropfen'],
        gang:['schritt','klopfen'], depot:['metalllast','tropfen'], archiv:['relais','schritt'],
        kuehlung:['zischen','tropfen'], resonanz:['taktanschlag','schritt'], turbine:['metalllast','strom'], pumpensteg:['tropfen','zischen'],
        relais:['relais','tropfen'],
        quarantaene:['klopfen','zischen'], beobachtung:['relais','schritt'],
        funkwarte:['relais','tropfen'], kern:['metalllast','zischen'], notausgang:['wind','tropfen']
    };
    // D Phrygian. The small second and the open fifth are the recurring signal.
    // Cue positions are in pulses. Each cycle can change weight without resetting the audio clock.
    const cues = {
        road: {
            pulse: .56, count: 7, root: [38,38,39,33], voices: [57,51,58,50],
            strikes: [0,5], drive: .68,
            calls: [[[.56,50],[3.5,51],[5.5,45]],[],[[1,46],[4,45]],[[.25,39],[3.25,50]]]
        },
        threshold: {
            pulse: .49, count: 7, root: [38,39,36,37], voices: [57,51,55,52],
            strikes: [0,3,5], drive: .83,
            calls: [[[.5,50],[2.5,51],[5,45]],[[4,46]],[[1,48],[3,45]],[[.25,52],[4.5,49]]]
        },
        facility: {
            pulse: .48, count: 7, root: [38,38,34,37], voices: [57,51,53,52],
            strikes: [0,3,5,6.45], drive: .93,
            calls: [[[0,50],[2.5,51],[5.5,45]],[[.5,50],[4,57]],[[1,46],[2.5,45],[5,41]],[[.25,49],[3.25,50]]]
        },
        refuge: {
            pulse: .68, count: 8, root: [38,38,34,38], voices: [57,57,53,50],
            strikes: [0], drive: .32,
            calls: [[[1,50]],[],[[2,45]],[[4,50]]]
        },
        core: {
            pulse: .39, count: 8, root: [38,44,39,37], voices: [51,50,58,52],
            strikes: [0,1.5,3,4.35,6,7.2], drive: 1.07,
            calls: [[[0,50],[1.5,51],[4.5,45],[6,44]],[[.5,44],[3,50],[6,51]],
                [[0,51],[3,46],[6,45]],[[.5,49],[2.5,52],[5.5,50],[7,51]]]
        }
    };
    const nodes = new Set(), timers = new Set(), own = n => (nodes.add(n), n);
    const ok = () => an && K.an() && !document.hidden && ctx && bus;
    const later = (ms, f) => {
        const t = setTimeout(() => {
            timers.delete(t);
            if (ok())
                f();
        }, ms);
        timers.add(t);
        return t;
    };
    function env(d, amp, pan = 0, delay = 0, target = bus, attack = .025, sustain = null) {
        const g = own(ctx.createGain()), p = own(ctx.createStereoPanner()), t = ctx.currentTime + delay;
        p.pan.value = pan;
        g.gain.setValueAtTime(.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + attack);
        if (sustain) g.gain.linearRampToValueAtTime(amp * sustain, t + d * .72);
        g.gain.exponentialRampToValueAtTime(.0001, t + d);
        g.connect(p).connect(target);
        later((d + delay + .3) * 1000, () => { g.disconnect(); p.disconnect(); nodes.delete(g); nodes.delete(p); });
        return { g, t };
    }

    const hz = key => 440 * 2 ** ((key - 69) / 12);

    function playVoice({ frequency, gain, time, length, wave, end }) {
        const voice = own(ctx.createOscillator());
        if (wave) voice.setPeriodicWave(wave);
        voice.frequency.setValueAtTime(frequency, time);
        if (end) voice.frequency.exponentialRampToValueAtTime(end, time + length * .65);
        voice.connect(gain);
        voice.start(time);
        voice.stop(time + length + .04);
        voice.onended = () => { voice.disconnect(); nodes.delete(voice); };
    }

    function resonance(key, level, at, side) {
        const fundamental = hz(key);
        // Struck bronze: inharmonic modes decay independently and are quieter than the low drum.
        for (const [ratio, weight, duration] of [[1,.70,2.4],[1.493,.19,1.53],[2.731,.14,.87],
            [3.877,.035,.46],[6.083,.026,.29]]) {
            const { g, t } = env(duration, level * weight, side, at - ctx.currentTime, musicBus, .019);
            playVoice({ frequency: fundamental * ratio, gain: g, time: t, length: duration });
        }
    }

    function swell(key, level, at, length, pan, wave, detune) {
        const attack = length * .35;
        const { g, t } = env(length, level, pan, at - ctx.currentTime, musicBus, attack, .78);
        const f = hz(key);
        playVoice({ frequency: f * detune, gain: g, time: t, length, wave, end: f });
    }

    function drum(at, level, pan) {
        // The skin modes drop out first. The body of the drum stays in the low register.
        for (const [pitch, end, weight, duration] of [[97,49,.68,.54],[157,83,.26,.23],[255,144,.13,.105]]) {
            const { g, t } = env(duration, level * weight, pan, at - ctx.currentTime, musicBus, .011,
                pitch < 100 ? .29 : null);
            playVoice({ frequency: pitch, end, gain: g, time: t, length: duration });
        }
    }

    function locate() {
        if (['funkwarte','notausgang'].includes(ort)) return 'refuge';
        if (['kern','quarantaene'].includes(ort)) return 'core';
        if (['zugang','mast','treppe','lift','schleuse'].includes(ort)) return 'threshold';
        return outside.includes(ort) ? 'road' : 'facility';
    }

    function scheduleScore() {
        if (!ok() || !musik || nextBar > ctx.currentTime + .28) return;
        const at = Math.max(nextBar, ctx.currentTime + .035);
        const score = cues[arrangement];
        const i = bar++ % score.root.length;
        const duration = score.pulse * score.count;
        const force = score.drive * (1 + spannung * .26);
        nextBar = at + duration;

        const root = score.root[i];
        swell(root, .139 * force, at, duration + .47, -.16, bowWave, .984);
        swell(root + 12, .047 * force, at + score.pulse * .7, duration, .28, bowWave, 1.009);
        swell(score.voices[i], .097 * force, at + score.pulse * 1.4, duration * .88, -.34, vowelWave, 1.007);
        swell(score.voices[i] + 12, .024 * force, at + score.pulse * 2.7, duration * .81, .39, vowelWave, .991);

        score.strikes.forEach((beat, n) => {
            const power = n === 0 ? .191 : n % 2 ? .113 : .143;
            drum(at + beat * score.pulse, power * force, n % 2 ? .19 : -.12);
        });
        for (const [beat, key] of score.calls[i]) {
            resonance(key, .116 * force, at + score.pulse * beat, beat < 3 ? -.38 : .34);
        }
        if (spannung > .55 && !['road','refuge'].includes(arrangement)) {
            drum(at + score.pulse * (score.count - .32), .112 * force, .06);
        }
    }

    function scoreAccent(art) {
        if (!musik || !musicBus) return;
        const time = ctx.currentTime + .025;
        if (art === 'gong') {
            resonance(38, .13, time + .18, -.35);
            swell(51, .074, time + .18, 3.6, .22, vowelWave, 1.041);
        } else if (art === 'riss' || art === 'nullpunkt') {
            drum(time, .19, -.19);
            swell(44, .103, time + .18, 3.2, .30, bowWave, 1.066);
            swell(51, .094, time + .77, 3.6, -.35, vowelWave, .967);
            resonance(50, .097, time + 1.36, .34);
        } else if (art === 'anker') {
            resonance(45, .083, time, -.24);
            swell(50, .06, time + .20, 2.8, .26, vowelWave, .988);
        }
    }


    function tone(f, d = .5, a = .04, pan = 0, to = null, delay = 0, type = 'sine') {
        if (!ok())
            return;
        const { g, t } = env(d, a, pan, delay), o = own(ctx.createOscillator());
        o.type = type;
        o.frequency.setValueAtTime(f, t);
        if (to)
            o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + d);
        o.connect(g);
        o.start(t);
        o.stop(t + d + .1);
        o.onended = () => { o.disconnect(); nodes.delete(o); };
    }
    function noise(d = 1, a = .05, f = 600, pan = 0, type = 'bandpass', delay = 0, end = null) {
        if (!ok())
            return;
        const { g, t } = env(d, a, pan, delay), s = own(K.intern.rauschQuelle()), filter = own(ctx.createBiquadFilter());
        filter.type = type;
        filter.frequency.setValueAtTime(f,t);
        if (end) filter.frequency.exponentialRampToValueAtTime(end,t + d);
        filter.Q.value = .8;
        s.connect(filter).connect(g);
        s.start(t);
        s.stop(t + d + .1);
        s.onended = () => { s.disconnect(); filter.disconnect(); nodes.delete(s); nodes.delete(filter); };
    }
    function farCry() {
        const f = 414, length = 1.08;
        // A brief vocal gesture heard through two turns in the passage.
        const modes = [[1,.039],[2,.014],[3,.005],[4,.002]];
        for (const [mode, amplitude] of modes) {
            const { g, t } = env(length, amplitude, -.64, .07, bus, .22, .61);
            const o = own(ctx.createOscillator());
            o.frequency.setValueAtTime(f * .86 * mode,t);
            o.frequency.exponentialRampToValueAtTime(f * 1.23 * mode,t + .21);
            o.frequency.exponentialRampToValueAtTime(f * 1.11 * mode,t + .55);
            o.frequency.exponentialRampToValueAtTime(f * .73 * mode,t + length);
            o.connect(g);
            o.start(t);
            o.stop(t + length + .04);
            o.onended = () => { o.disconnect(); nodes.delete(o); };
        }
        noise(.87,.026,1470,-.58,'bandpass',.12,815);
        noise(.36,.009,880,.33,'bandpass',.56,497);
    }
    function cue(art) {
        if (!ok())
            return;
        scoreAccent(art);
        if (art === 'vorzeichen') {
            // A soft filtered preview travels in from the wrong direction.
            tone(122,.57,.047,.63,61,0,'triangle');
            noise(.31,.041,620,.58,'bandpass',.06,234);
            tone(122,.13,.057,-.29,53,.81);
            noise(.11,.061,1670,-.31,'bandpass',.81,730);
        }
        else if (art === 'taktanschlag') {
            [142,377,626].forEach((f,i)=>tone(f,.38+i*.12,.063/(i+1),-.28,f*.985));
            noise(.078,.050,1810,-.29,'bandpass',.012,630);
        }
        else if (art === 'blindimpuls' || art === 'blindreferenz') {
            const vorlauf = art === 'blindimpuls', optical = (vorlauf ? 25 : 31) / 24, impact = (vorlauf ? 45 : 28) / 24;
            tone(916,.24,.048,.52,1057,optical,'sine');
            tone(152,.21,.066,-.25,69,impact,'triangle');
            noise(.108,.070,1970,-.29,'bandpass',impact,691);
            tone(57,.52,.025,-.15,41,impact+.04);
        }
        else if (art === 'membran') {
            noise(1.60,.073,950,-.46,'bandpass',.14,270);
            tone(49,1.26,.061,-.27,82,.61,'triangle');
            noise(.18,.062,1210,.54,'lowpass',1.55);
        }
        else if (art === 'bohrkern') {
            tone(840,.38,.032,.32,1044,.82,'sine');
            tone(37,1.26,.051,.0,31,1.31,'sine');
            noise(.20,.068,2040,-.31,'bandpass',2.08,1110);
            noise(.55,.044,765,.42,'lowpass',2.13);
            noise(.16,.019,1630,.07,'bandpass',2.56,630);
        }
        else if (art === 'schott-fall' || art === 'schott-halt' || art === 'schott-abzug') {
            const abzug = art === 'schott-abzug';
            const anschlag = art === 'schott-fall' ? 1.45 : abzug ? 3.14 : .72;
            noise(abzug ? 1.88 : .84,.066,abzug ? 1180 : 490,-.46,'bandpass',abzug ? .84 : .47,370);
            noise(.31,.094,820,.20,'bandpass',anschlag,215);
            tone(122,.50,.092,-.30,51,anschlag,'triangle');
            tone(47,.74,.063,.17,34,anschlag + .03,'sine');
        }
        else if (art === 'schutzalarm') {
            for (const delay of [0,.48,.96]) {
                tone(634,.21,.066,.32,514,delay,'triangle');
                tone(380,.32,.045,-.38,325,delay+.04);
            }
        }
        else if (art === 'druckablass') {
            tone(173,.17,.078,.50,76);
            noise(2.42,.082,1500,.54,'bandpass',.12,320);
            noise(1.0,.047,470,-.42,'lowpass',1.14);
            tone(357,.26,.040,.45,408,2.1,'triangle');
        }
        else if (art === 'druckstoss') {
            noise(.31,.094,750,.38,'bandpass',0,251);
            tone(83,.44,.085,.23,37,0,'triangle');
            tone(164,.38,.034,-.38,112,.14);
        }
        else if (art === 'absorbieren' || art === 'relaisfrei') {
            const teile = art === 'absorbieren' ? 4 : 8;
            for (let i=0; i<teile; i++) {
                const t = .38 + i * (art === 'absorbieren' ? .47 : .28);
                tone(181 + 17 * i,.26,.044,(i % 4 - 1.5) * .27,98,t,'triangle');
                noise(.10,.047,1160+155*i,(i % 4 - 1.5) * .28,'bandpass',t,590);
            }
        }
        else if (art === 'bandsprung') {
            [0,.48,1.17].forEach((t,i)=>noise(.12,.036,1720-i*230,-.55+i*.43,'bandpass',t));
            tone(262,1.21,.026,-.32,149,.14,'triangle');
        }
        else if (art === 'rotorlast' || art === 'trennschlag') {
            const end=art==='trennschlag'?29:77;
            [51,104,157].forEach((f,i)=>tone(f,1.31+i*.25,.052/(i+1),-.42+i*.4,end*(i+1),0,'triangle'));
            noise(.35,.061,590,.37,'bandpass',.47,240);
            tone(452,.095,.037,.25,210,1.02,'triangle');
        }
        else if (art === 'sonde') {
            tone(668,.10,.043,.15,760,0,'triangle');
            noise(.12,.032,430,-.13,'lowpass',.18);
        }
        else if (art === 'wind' || art === 'sand') {
            noise(2.5, .034, 430, -.5, 'lowpass');
            noise(1.7, .009, 1500, .6, 'bandpass', .4);
        }
        else if (art === 'zischen') {
            noise(.14,.060,2950,.48,'highpass');
            noise(1.52,.083,2780,.53,'bandpass',.08,1090);
            noise(1.20,.043,1180,.41,'bandpass',.18,515);
            tone(525,.36,.017,.50,337,.11);
        }
        else if (art === 'ferner_schrei') farCry();
        else if (art === 'metalllast') {
            [52,94,186,262].forEach((f,i)=>tone(f,1.24-i*.17,.042/(i+1),.43,f*.944,.025*i));
            noise(.62,.061,880,.40,'bandpass',0,283);
            noise(.15,.040,1800,-.33,'lowpass',.64);
        }
        else if (art === 'tropfen') {
            [.09,.52,.86].forEach((time,i)=>tone(671-i*53,.14,.026-i*.004,i%2?-.25:.46,254-i*20,time));
        }
        else if(art==='gong'){[392,784.4,1178].forEach((f,i)=>tone(f,2.4,.045/(i+1),-.25,f*.998));noise(.045,.03,2200,-.25,'highpass');}
        else if(art==='kies'){noise(.4,.045,1800,.3,'highpass');noise(.25,.025,650,-.2);}
        else if (art === 'radio') {
            noise(.31, .038, 1470, -.4);
            noise(.17, .022, 2400, -.4, 'bandpass', 1.22);
            [659.25,493.88].forEach((f,i)=>tone(f,.18,.018,-.35,null,.35+i*.18,'triangle'));
        }
        else if (art === 'motor') {
            [43, 86, 129].forEach((f, i) => tone(f, 5, .07 / (i + 1), -.5, f * .85));
            noise(1.45, .023, 160, -.4, 'lowpass');
        }
        else if (art === 'reifen' || art === 'reifen-vorweg') {
            const vorweg = art === 'reifen-vorweg';
            noise(.18, vorweg ? .113 : .2, 1800, .6, vorweg ? 'bandpass' : 'highpass');
            noise(vorweg ? .49 : 1.8, vorweg ? .067 : .15, 440, .6, 'lowpass');
            tone(57, vorweg ? .35 : 1, vorweg ? .028 : .08, .2, 24);
        }
        else if (art === 'funk' || art === 'intercom') {
            noise(.25, .043, 1100, -.55);
            [0, .2, .58].forEach((x, i) => tone([660, 550, 440][i], .12, .035, -.5, null, x));
        }
        else if (art === 'druck') {
            noise(3, .12, 1900, .6);
            tone(110, 2, .055, -.5, 72);
        }
        else if (art === 'aufzug') {
            noise(5, .09, 260, 0, 'lowpass');
            tone(68, 4, .07, 0, 38);
            [.4, 1.8, 3].forEach(t => tone(350, .3, .02, .6, 220, t));
        }
        else if (art === 'riss') {
            noise(3, .16, 430, 0, 'lowpass');
            [37, 74, 111.5].forEach((f, i) => tone(f, 4, .07 / (i + 1), i % 2 ? .5 : -.5, f * 1.37));
            noise(.22, .09, 1800, .6, 'highpass', 1.3);
        }
        else if (art === 'band') {
            noise(3, .035, 1400, 0);
            [196, 195, 194.2].forEach((f, i) => tone(f, 2.5, .018, i % 2 ? .5 : -.5, f * .8, i * .25));
        }
        else if (art === 'strom') {
            noise(.15, .043, 1470, -.3);
            [50, 100, 150].forEach((f, i) => tone(f, 1.8, .048 / (i + 1), -.3, f * 1.1));
        }
        else if (art === 'anker' || art === 'gut') {
            [174.61, 261.63, 349.23].forEach((f, i) => tone(f, 1.4, .045, 0, null, i * .13, 'triangle'));
        }
        else if (art === 'nullpunkt') {
            [31, 62.2, 93.1, 125.4].forEach((f, i) => tone(f, 6, .07 / (i + 1), i % 2 ? .6 : -.6, f * 1.04));
            noise(5, .065, 480, 0, 'lowpass');
        }
        else if (art === 'herz') {
            tone(49, .2, .11, 0, 33);
            tone(44, .25, .08, 0, 30, .3);
        }
        else if (art === 'atmen') {
            noise(1.5, .07, 670, -.65);
            noise(1.6, .04, 430, .65, 'bandpass', 1.7);
        }
        else if (art === 'lachen') {
            for (let i = 0; i < 4; i++) {
                tone(158 - i * 8, .26, .03, .65, 96, i * .27, 'triangle');
                noise(.2, .025, 900, .65, 'bandpass', i * .27);
            }
        }
        else if(art==='schritt'){noise(.12,.035,['umleitung','strasse','pannenplatz','zugang','mast'].includes(ort)?650:280,schritt%2?.28:-.28,'lowpass');tone(78,.09,.018,0,38);}
        else if(art==='relais'){tone(340,.08,.025,-.2,110);noise(.12,.03,1600,.2,'highpass');}
        else if (art === 'schritte') {
            for (let i = 0; i < 4; i++) {
                noise(.13, .075, 350, i % 2 ? .5 : -.5, 'lowpass', i * .5);
                tone(80, .12, .04, 0, 36, i * .5);
            }
        }
        else if (art === 'klopfen') {
            [0, .29, .9].forEach(t => { tone(125, .13, .07, .5, 57, t); noise(.06, .04, 600, .5, 'lowpass', t); });
        }
        else if (art === 'tuer') {
            noise(.3, .13, 350, 0, 'lowpass');
            tone(90, 1.6, .065, .2, 40);
        }
        else if (art === 'donner') {
            noise(4, .16, 160, -.6, 'lowpass');
            noise(.35, .08, 2100, .6);
            tone(34, 3, .08, 0, 20);
        }
        else if (art === 'papier') {
            noise(.45, .045, 2200, 0, 'highpass');
        }
        else if (art === 'fehler') {
            tone(130, .55, .04, 0, 75, 0, 'triangle');
            noise(.1, .035, 700);
        }
        else if (art === 'impuls') {
            tone(329.63, .4, .045, 0);
            tone(164.81, .6, .02, .4);
        }
        else if (art === 'klick') {
            tone(740, .045, .025, 0, 330);
        }
    }
    function stop(merken = false) {
        if (!merken) {
            gewollt = false;
            bar = 0;
        }
        an = false;
        clearInterval(takt);
        takt = null;
        timers.forEach(clearTimeout);
        timers.clear();
        for (const n of nodes) {
            try {
                n.stop?.();
                n.disconnect();
            }
            catch (_) { }
        }
        nodes.clear();
        bus = master = musicBus = scoreFilter = null;
    }
    function start(o = ort) {
        if (an) {
            move(o);
            return;
        }
        ort = o;
        arrangement = locate();
        gewollt = true;
        if (!K.an() || document.hidden || !K.bereit() || !K.intern)
            return;
        ctx = K.intern.ctx();
        an = true;
        bus = own(ctx.createGain());
        const comp = own(ctx.createDynamicsCompressor());
        comp.threshold.value = -21;
        comp.knee.value = 20;
        comp.ratio.value = 6;
        comp.attack.value = .008;
        comp.release.value = .5;
        master = own(ctx.createGain());
        master.gain.value = laut * (duck ? .3 : 1);
        bus.connect(comp).connect(master).connect(K.intern.haupt());
        const delay = own(ctx.createDelay(1)), feed = own(ctx.createGain()), wet = own(ctx.createGain()), filter = own(ctx.createBiquadFilter());
        delay.delayTime.value = .24;
        feed.gain.value = .16;
        wet.gain.value = .16;
        filter.type = 'lowpass';
        filter.frequency.value = 1450;
        bus.connect(delay);
        delay.connect(wet).connect(comp);
        delay.connect(filter).connect(feed).connect(delay);
        musicBus = own(ctx.createGain());
        musicBus.gain.value = scoreVolume();
        scoreFilter = own(ctx.createBiquadFilter());
        scoreFilter.type = 'lowpass';
        scoreFilter.frequency.value = scoreBrightness();
        scoreFilter.Q.value = .35;
        musicBus.connect(scoreFilter).connect(bus);
        bowWave = makeWave([.74,.61,.29,.26,.18,.085,.062,.032,.018,.011]);
        vowelWave = makeWave([.29,.82,.39,.11,.08,.28,.18,.042,.016]);
        connectScoreSpace();
        schritt = 0;
        nextAmbient = ctx.currentTime + 11;
        ambientIndex = 0;
        nextBar = ctx.currentTime + .05;
        scheduleScore();
        takt = setInterval(() => {
            if (!ok())
                return;
            scheduleScore();
            schritt++;
            if (ctx.currentTime >= nextAmbient) {
                const events = ambience[ort] || [];
                const event = events[ambientIndex++ % events.length];
                if (event) cue(event);
                nextAmbient = ctx.currentTime + 17 + (ambientIndex * 13 + ort.length * 3) % 14;
            }
        }, 125);
    }
    function makeWave(harmonics) {
        return ctx.createPeriodicWave?.(new Float32Array(harmonics.length + 1), Float32Array.of(0, ...harmonics));
    }

    function connectScoreSpace() {
        if (!ctx.createConvolver) return;
        const reverb = own(ctx.createConvolver());
        const mix = own(ctx.createGain());
        const rate = ctx.sampleRate, seconds = 1.72;
        const impulse = ctx.createBuffer(2, Math.floor(rate * seconds), rate);
        let seed = 8103;
        for (let channel = 0; channel < 2; channel++) {
            const samples = impulse.getChannelData(channel);
            let rounded = 0;
            for (let i = Math.floor(rate * .018); i < samples.length; i++) {
                seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
                rounded = rounded * .67 + ((seed >>> 0) / 2147483648 - 1) * .33;
                const t = i / rate;
                const shape = Math.min(1, t * 9) * Math.exp(-t * 5.3);
                samples[i] = rounded * shape;
            }
        }
        reverb.buffer = impulse;
        mix.gain.value = .38;
        scoreFilter.connect(reverb).connect(mix).connect(bus);
    }

    function scoreBrightness() {
        return {road:2150, threshold:2660, facility:3100, refuge:1710, core:3850}[arrangement];
    }
    function move(o) {
        if (o !== ort && ctx) {
            nextAmbient = ctx.currentTime + 9 + o.length % 8;
            ambientIndex = 0;
        }
        ort = o;
        const next = locate();
        if (next === arrangement) return;
        arrangement = next;
        bar = 0;
        if (scoreFilter) scoreFilter.frequency.setTargetAtTime(scoreBrightness(), ctx.currentTime, .35);
    }
    const visibility = () => {
        if (document.hidden)
            stop(true);
        else if (gewollt)
            start(ort);
    };
    document.addEventListener('visibilitychange', visibility);
    const mute = () => {
        if (!K.an())
            stop(true);
        else if (gewollt)
            start(ort);
    };
    document.addEventListener('clavis-klang', mute);
    function updateVolume() {
        if (master) master.gain.setTargetAtTime(laut * (duck ? .3 : 1), ctx.currentTime, .075);
    }
    function scoreVolume() { return musik ? soundDetail ? .16 : 1 : 0; }
    return { start, stop, cue, ort: move, laut(v) {
            laut = Math.max(0, Math.min(1, Number(v) || 0));
            updateVolume();
        }, musik(v) {
            if (musik === !!v) return;
            musik = !!v;
            if (!musicBus) return;
            musicBus.gain.setTargetAtTime(scoreVolume(), ctx.currentTime, .19);
            if (musik) scheduleScore();
        }, detail(v) {
            if (soundDetail === !!v) return;
            soundDetail = !!v;
            if (musicBus) musicBus.gain.setTargetAtTime(scoreVolume(), ctx.currentTime, soundDetail ? .11 : .48);
        }, ducken(v) {
            duck = !!v;
            updateVolume();
        }, spannung(v) { spannung = Math.max(0, Math.min(1, v)); }, dispose() { stop(); document.removeEventListener('visibilitychange', visibility); document.removeEventListener('clavis-klang', mute); } };
};
