'use strict';

(() => {
    const stations = { funk: 'mast', schleuse: 'schleuse', gang: 'gang', echo: 'archiv', resonanz: 'resonanz', strom: 'turbine',
        relais: 'relais', anker: 'quarantaene', zeugen: 'beobachtung', nullpunkt: 'kern' };
    const devices = new Set(Object.values(stations));
    const arrival = id => id + '-eintritt';
    const instrument = id => id + '-' + (id === 'mast' ? 'funkpult' : 'geraet');
    const filmKey = shot => shot && (shot.video || [shot.ort, shot.bild, shot.effekt].join('-'));

    const transfers = new Map();
    Clavis.ArizonaVideoMedia = (id, data) => {
        const take = transfers.get(id);
        if (!take) return;
        take.resolve(data);
    };
    function footage(id, src) {
        const pending = transfers.get(id);
        if (pending) return pending.promise;
        const script = document.createElement('script');
        const promise = new Promise((resolve, reject) => {
            transfers.set(id, {resolve, reject});
            script.onerror = () => reject(new Error('Filmdatei fehlt'));
            script.onload = () => reject(new Error('Filmdatei enthält keine Daten'));
            script.src = src;
            document.head.append(script);
        }).finally(() => {
            script.remove();
            transfers.delete(id);
        });
        transfers.get(id).promise = promise;
        return promise;
    }

    // Lyra allows local image sequences in its plugin view without a media element.
    function bildfolge({ poster, seconds }) {
        const image = Clavis.el('img', { class:'az-video-clip', alt:'' });
        let source = '', loaded = false, running = false, finished = false;
        let timer = null, phase = 0, currentTake = 0, started = 0, generation = 0;
        function stopTime() {
            if (running) phase = Math.min(seconds, phase + (performance.now() - started) / 1000);
            clearTimeout(timer);
            running = false;
        }
        function still(frame = image) {
            if (!frame.complete || !frame.naturalWidth) return poster;
            try {
                const canvas = document.createElement('canvas');
                canvas.width = frame.naturalWidth;
                canvas.height = frame.naturalHeight;
                canvas.getContext('2d').drawImage(frame, 0, 0);
                return canvas.toDataURL('image/webp', .82);
            } catch (_) {
                return poster;
            }
        }
        return Object.assign(image, {
            loop:false,
            setFilm(url) {
                source = url;
                const current = ++generation;
                const preloader = new Image();
                preloader.onload = () => {
                    if (generation !== current) return;
                    loaded = true;
                    // A room poster can show the destination from a different angle.
                    image.src = still(preloader);
                    image.dispatchEvent(new Event('loadeddata'));
                };
                preloader.onerror = () => {
                    if (generation === current) image.dispatchEvent(new Event('error'));
                };
                preloader.src = source;
            },
            load() {
                generation++;
                stopTime();
                source = '';
                loaded = false;
                phase = 0;
                finished = false;
            },
            play() {
                if (!loaded || running || finished) return Promise.resolve();
                // A new URL identity starts this shot from its first image.
                image.src = source + '#aufnahme-' + ++currentTake;
                running = true;
                started = performance.now();
                if (!image.loop) {
                    timer = setTimeout(() => {
                        stopTime();
                        finished = true;
                        phase = seconds;
                        image.dispatchEvent(new Event('ended'));
                    }, Math.max(0, seconds - phase) * 1000);
                }
                return Promise.resolve();
            },
            pause() {
                if (!running) return;
                stopTime();
                image.src = still();
            },
            restartFilm() {
                phase = 0;
                finished = false;
            },
            getVideoState: () => ({ phase, running, finished })
        });
    }

    function bildsteuerung(clip, poster) {
        const view = bildfolge({poster, seconds:clip.seconds});
        Object.defineProperties(view, {
            paused:{get() { return !view.getVideoState().running; }},
            ended:{get() { return view.getVideoState().finished; }},
            currentTime:{
                get() { return view.getVideoState().phase; },
                set() {
                    view.pause();
                    view.restartFilm();
                }
            }
        });
        return view;
    }

    function erstellen(root, { raeume, beiOrt = () => {}, beiStatus = () => {} }) {
        const directory = Clavis.ArizonaVideoClips;
        if (!directory?.base || typeof ResizeObserver !== 'function') return null;
        const { base, clips, posters, pressure } = directory;
        const images = directory.format === 'avif';
        const layer = Clavis.el('div', { class: 'az-video-layer', 'aria-hidden': 'true' });
        const frame = Clavis.el('div', { class: 'az-video-frame' });
        const dial = Clavis.el('img', { class: 'az-video-dial', alt: '', hidden: true, draggable: false });
        const flash = Clavis.el('div', { class: 'az-video-status' });
        const poster = Clavis.el('img', { class: 'az-video-poster', alt: '', draggable: false });
        const slots = new Map();
        const wheels = new Map();
        const ids = Object.keys(raeume);
        let room = 'pannenplatz', detail = null, current = null, previous = null;
        let marker = null, allowed = new Set(ids.slice(0, 5)), wanted = null;
        let paused = false, reduced = false, scare = true, film = false, dead = false;
        let motion = false, sequence = 0, reaction = 0, dialValue = 0, informed = false, failed = false;
        let stage = null, notbetrieb = null, route = ids;
        function waiting(id) {
            const aktivesSchott = id === 'funkwarte' && notbetrieb;
            return aktivesSchott && clips[aktivesSchott] ? aktivesSchott : id + '-halt';
        }
        frame.append(poster, dial);
        layer.append(frame, flash);
        root.append(layer);

        function path(file) { return new URL(file, base).href; }
        function decorate() {
            const rect = root.getBoundingClientRect();
            const w = Math.max(rect.width, rect.height * 16 / 9);
            const h = w * 9 / 16;
            frame.style.width = w + 'px';
            frame.style.height = h + 'px';
            if (!marker) return;
            const pin = clips[current?.id]?.marker;
            const left = pin && (rect.width - w) / 2 + w * pin[0] / 100;
            const top = pin && (rect.height - h) / 2 + h * pin[1] / 100;
            marker.hidden = !pin || film || motion || left < 25 || left > rect.width - 25 || top < 45 || top > rect.height - 44;
            if (!marker.hidden) {
                marker.style.left = left + 'px';
                marker.style.top = top + 'px';
            }
        }
        const observer = new ResizeObserver(decorate);
        observer.observe(root);

        function clearSlot(slot) {
            slot.cancel();
            slot.video.pause();
            if (slot.url) URL.revokeObjectURL(slot.url);
            slot.video.removeAttribute('src');
            slot.video.load();
            slot.video.remove();
            slots.delete(slot.id);
        }
        function prune() {
            for (const slot of slots.values()) {
                if (slots.size <= 8) return;
                if (![current?.id, previous?.id, wanted].includes(slot.id)) clearSlot(slot);
            }
        }
        function prepare(id) {
            if (!id || !clips[id] || dead) return null;
            if (slots.has(id)) {
                const slot = slots.get(id);
                slots.delete(id);
                slots.set(id, slot);
                return slot;
            }
            const opened = clips[id];
            const video = images
                ? bildsteuerung(opened, posters[opened.poster])
                : Clavis.el('video', { class:'az-video-clip', muted:true, playsinline:true, preload:'auto' });
            video.dataset.clip = id;
            if (!images) {
                video.muted = true;
                video.playsInline = true;
                video.poster = posters[opened.poster];
                video.disablePictureInPicture = true;
            }
            let finish;
            const slot = {
                id, video, ready: new Promise(resolve => { finish = resolve; }),
                cancel: () => settle(false)
            };
            function settle(available) {
                clearTimeout(timeout);
                video.removeEventListener('loadeddata', ready);
                video.removeEventListener('error', unavailable);
                if (!available) slot.unavailable = true;
                finish(available);
            }
            const ready = () => settle(true), unavailable = () => settle(false);
            const timeout = setTimeout(unavailable, 6500);
            video.addEventListener('loadeddata', ready, { once:true });
            video.addEventListener('error', unavailable, { once:true });
            slots.set(id, slot);
            frame.insertBefore(video, dial);
            footage(opened.key, path(opened.file)).then(data => {
                if (dead || slots.get(id)!==slot) return;
                if (images) {
                    video.setFilm('data:image/avif;base64,' + data);
                } else {
                    const decoded = atob(data);
                    const bytes = new Uint8Array(decoded.length);
                    for (let i=0; i<decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
                    slot.url = URL.createObjectURL(new Blob([bytes], {type:'video/mp4'}));
                    video.src = slot.url;
                    video.load();
                }
            }).catch(unavailable);
            prune();
            return slot;
        }
        function preloadRoom(id) {
            prepare(waiting(id));
            if (devices.has(id)) prepare(instrument(id));
            if (devices.has(id)) prepare(id + '-fehler');
            prepare(arrival(route[route.indexOf(id) + 1]));
            if (id === 'schleuse' && pressure && !wheels.size) {
                pressure.tiles.forEach((file, i) => {
                    const image = new Image();
                    image.src = path(file);
                    image.decode?.().catch(() => {});
                    wheels.set(i, image);
                });
            }
        }
        function rotateDial() {
            const src = wheels.get(dialValue)?.src;
            dial.hidden = !(src && dialValue && current && ['schleuse-halt', 'schleuse-geraet'].includes(current.id));
            if (!dial.hidden) dial.src = src;
        }
        if (pressure) Object.assign(dial.style, pressure.box);
        function playback() {
            if (!current) return;
            const video = current.video;
            if (paused || reduced) video.pause();
            else if (!video.ended && video.paused) video.play().catch(() => {});
        }

        async function display(id, { loop = false, restart = false } = {}) {
            const token = ++sequence;
            wanted = id;
            const next = prepare(id);
            if (!next) return null;
            if (current === next && !restart) return next;
            const available = await next.ready;
            if (token !== sequence || dead) return null;
            if (!available) {
                failed = !current;
                if (!informed) {
                    beiStatus('Eine Filmaufnahme konnte nicht geladen werden. Die Bedienfelder bleiben verfügbar.');
                    informed = true;
                }
                if (!current) poster.src = posters[clips[id].poster];
                clearSlot(next);
                return null;
            }
            failed = false;
            const old = current;
            old?.video.pause();
            if (previous && previous !== next && previous !== old) {
                previous.video.classList.remove('visible');
                previous.video.style.zIndex = '';
            }
            previous = old === next ? null : old;
            if (previous) previous.video.style.zIndex = '1';
            current = next;
            next.video.loop = loop;
            if (next.video.currentTime > .015 || next.video.ended) next.video.currentTime = 0;
            next.video.style.zIndex = '2';
            next.video.classList.add('visible');
            root.dataset.clip = id;
            playback();
            rotateDial();
            decorate();
            if (previous) {
                const outgoing = previous;
                setTimeout(() => {
                    if (dead || current === outgoing) return;
                    outgoing.video.classList.remove('visible');
                    outgoing.video.style.zIndex = '';
                    if (outgoing.video.currentTime > .015 || outgoing.video.ended) outgoing.video.currentTime = 0;
                    if (previous === outgoing) previous = null;
                    prune();
                }, 185);
            }
            return next;
        }
        function waitForEnd(slot, resume) {
            const video = slot?.video;
            if (!video || video.ended || reduced) { resume(); return; }
            let finished = false;
            const finish = () => {
                if (finished) return;
                finished = true;
                clearTimeout(timeout);
                video.removeEventListener('ended', finish);
                resume();
            };
            const timeout = setTimeout(finish, (clips[slot.id].seconds + 1.4) * 1000);
            video.addEventListener('ended', finish, { once: true });
        }
        function idle() {
            const focus = detail && room + '-' + detail;
            const id = clips[focus] ? focus : waiting(room);
            if (current?.video.loop && clips[current.id]?.file === clips[id]?.file)
                return Promise.resolve(current);
            return display(id, { loop:true });
        }
        function enter(id) {
            room = id;
            if (!current) poster.src = posters[id];
            detail = null;
            dialValue = 0;
            rotateDial();
            preloadRoom(id);
        }
        function moveTo(id, after) {
            const request = ++reaction;
            motion = true;
            decorate();
            const next = id === 'lift' && room === 'treppe' ? 'lift-abstieg-aufzug' : arrival(id);
            enter(id);
            const finish = () => {
                if (request !== reaction || dead) return;
                motion = false;
                beiOrt(id);
                idle().then(() => { if (!dead && request === reaction) after?.(); });
            };
            if (reduced || paused || !clips[next] || clips[next].file === clips[waiting(id)]?.file) {
                finish();
            } else {
                display(next, { restart:true }).then(slot => waitForEnd(slot, finish));
            }
        }
        function interrupt(id, returnToIdle = true, started, ended) {
            if (film || motion || paused || reduced || !clips[id]) return false;
            const stamp = ++reaction;
            motion = true;
            decorate();
            display(id, { restart:true }).then(slot => {
                if (slot && !dead && stamp === reaction) started?.();
                waitForEnd(slot, () => {
                    if (!dead && stamp === reaction) {
                        motion = false;
                        if (returnToIdle) idle();
                    }
                    ended?.();
                });
            });
            return true;
        }
        function focus(id, after) {
            if (film) { after?.(); return; }
            reaction++;
            motion = false;
            detail = id;
            idle().then(() => { if (!dead) after?.(); });
        }

        return {
            get verfuegbar() { return !failed; },
            stand(state) {
                allowed = new Set(state.freigegeben || []);
                route = state.route || ids;
                const schott = state.zwischenfall ? 'funkwarte-schott-warten' : state.wahl?.schott ? 'funkwarte-schott-offen' : null;
                if (notbetrieb !== schott) {
                    notbetrieb = schott;
                    if (notbetrieb) prepare(notbetrieb);
                    if (room === 'funkwarte' && !film && !motion) idle();
                }
                if (state.prolog?.schritt === 'weg') {
                    allowed.add('zugang');
                    allowed.add('mast');
                    prepare(arrival('zugang'));
                    prepare(arrival('mast'));
                }
                if (stage !== state.stage) {
                    stage=state.stage;
                    const art = state.plan?.[stage], nextTask = stations[art];
                    if (nextTask) prepare(arrival(nextTask));
                    if (art === 'echo') prepare('janus-original');
                    if (art === 'zeugen') {
                        prepare('janus-vorlauf');
                        prepare('janus-referenz');
                    }
                }
            },
            ort(id) {
                if (!raeume[id]) return;
                reaction++;
                film = motion = false;
                enter(id);
                idle();
            },
            wechseln(id, cb) {
                if (!raeume[id] || !allowed.has(id)) return false;
                moveTo(id, cb);
                return true;
            },
            tuer(cb) { cb?.(); },
            objekt: focus,
            fokusGeraet(cb) { focus(room === 'mast' ? 'funkpult' : 'geraet', cb); },
            ueberblick() { if (!film) { reaction++; motion=false; detail=null; idle(); } },
            async regie(shot, nextShot) {
                const stamp = ++reaction;
                motion = false;
                film = true;
                decorate();
                const id = filmKey(shot);
                if (nextShot?.weg && !nextShot.einstiegImFilm) prepare(arrival(nextShot.ort));
                prepare(filmKey(nextShot));
                const lead = arrival(shot.ort);
                if (shot.weg && !shot.einstiegImFilm && !reduced && !paused && clips[lead] && clips[lead].file !== clips[waiting(shot.ort)]?.file) {
                    prepare(id);
                    const entrance = await display(lead, { restart:true });
                    if (stamp !== reaction || dead) return null;
                    await new Promise(resolve => waitForEnd(entrance, resolve));
                    if (stamp !== reaction || dead) return null;
                }
                return display(clips[id] ? id : waiting(shot.ort), {
                    loop: !clips[id], restart: true
                }).then(slot => {
                    // A long caption may outlast a short action shot.
                    const duration = clips[id]?.seconds;
                    if (slot && duration > 0 && duration < (shot.dauer || 5) - 1.8) {
                        const stamp = reaction;
                        prepare(waiting(shot.ort));
                        waitForEnd(slot, () => {
                            if (film && !dead && reaction === stamp && !reduced && slot.video.ended) {
                                display(waiting(shot.ort), { loop:true });
                            }
                        });
                    }
                    return slot;
                });
            },
            regieEnde() { reaction++; film = false; motion = false; },
            detailfilm(id, started, ended) { return interrupt(id, true, started, ended); },
            wahl(key, value) {
                const id = { nika: 'beobachtung', daten: 'funkwarte' }[key];
                if (id) interrupt(id + '-' + value);
            },
            anzeige() {},
            reaktion(value, error = false, data = {}) {
                if (room === 'schleuse' && data.local && Number.isFinite(value)) {
                    dialValue = Math.min(16, Math.max(0, Math.round(value * 16)));
                    rotateDial();
                }
                if (error && (data.fehler || scare)) {
                    interrupt(room + '-fehler');
                    if (!reduced) flash.animate([{ opacity:.42 }, { opacity:0 }], 460);
                }
            },
            hotspot(button) {
                marker = button;
                decorate();
            },
            pause(value) {
                if (paused === value) return;
                paused = value;
                playback();
            },
            ruhig(value) {
                if (reduced === value) return;
                reduced = value;
                playback();
            },
            schreck(value) { scare = value; },
            aktiv() {},
            dispose() {
                dead = true;
                observer.disconnect();
                slots.forEach(clearSlot);
                layer.remove();
                wheels.clear();
            }
        };
    }

    Clavis.ArizonaVideoWelt = { erstellen, geraet: id => devices.has(id) };
})();
