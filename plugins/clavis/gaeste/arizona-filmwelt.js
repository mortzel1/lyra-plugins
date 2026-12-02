'use strict';
/* Camera, projected scenery and live effects for Nullmeile. World coordinates are
 * calibrated to each shot, so buttons, practical lights and movement stay registered. */
(() => {
    const FRAME_RATIO = 16 / 9;
    const DEVICES = new Set(['mast', 'schleuse', 'gang', 'archiv', 'turbine', 'quarantaene', 'beobachtung', 'kern']);
    const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
    const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const VS = `attribute vec2 aPoint;
        varying vec2 vPoint;
        void main() { vPoint=vec2(aPoint.x,-aPoint.y)*.5+.5; gl_Position=vec4(aPoint,0.,1.); }`;
    const FS = `precision highp float;
        varying vec2 vPoint;
        uniform sampler2D uFrame,uBehind;
        uniform vec2 uCrop,uOffset,uVanishing;
        uniform vec4 uPart,uSecond,uLamp,uFloor;
        uniform float uZoom,uTime,uMotion,uDrive,uTurn,uBeat,uPower,uMode,uBlack,uLift,uRoad,uPhysical,uAction,uSpin,uHasBehind;
        float ellipse(vec2 p,vec2 c,vec2 r){return length((p-c)/max(r,vec2(.001)));}
        float soft(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.15,1.,ellipse(p,c,r));}
        vec2 rotate(vec2 p, float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c)*p;}
        float hash(vec2 p){return fract(sin(dot(mod(p,vec2(67.,83.)),vec2(12.98,78.24)))*4375.1);}
        vec3 sampleFrame(vec2 p){return texture2D(uFrame,clamp(p,vec2(.001),vec2(.999))).rgb;}
        void main(){
            vec2 p=(vPoint-.5)*uCrop/uZoom+.5;
            // Approximate depth from floor perspective and independently calibrated near objects.
            float floorDepth=smoothstep(uVanishing.y,.99,p.y);
            float wallDepth=clamp(abs(p.x-uVanishing.x)*1.6,0.,1.);
            float local=soft(p,uPart.xy,uPart.zw*1.35);
            float inverseDepth=.20+floorDepth*.59+wallDepth*.25+local*.38;
            p+=uOffset*inverseDepth;
            if(uLift>.0){p.y+=.038*uLift*sin(p.y*3.1);}
            if(uDrive>.0){
                // The windscreen/dashboard are a fixed near layer; only the road under the glass advances.
                float windscreen=smoothstep(.04,.19,p.x)*(1.-smoothstep(.81,.98,p.x));
                float road=smoothstep(.37,.51,p.y)*(1.-smoothstep(.63,.75,p.y))*windscreen;
                vec2 forward=p-uVanishing;
                p-=forward*road*uDrive;
                p.x+=uTurn*road;
            }
            vec3 c=sampleFrame(p);
            if(uAction>.02 && (uMode>4.5 && uMode<5.5 || uMode>.5 && uMode<1.5)){
                // Move both leaves independently. The unlit shaft is revealed behind the seal.
                vec4 door=uMode<1.5?uSecond:uPart;
                vec2 d=(p-door.xy)/door.zw;
                if(abs(d.x)<1. && abs(d.y)<1.){
                    float gap=uAction*.70;
                    if(abs(d.x)<gap){
                        float rim=exp(-19.*abs(abs(d.x)-gap));
                        float floor=pow(max(0.,d.y),2.);
                        vec2 corridor=vec2(.48+d.x*.27,.49+d.y*.37);
                        vec3 beyond=texture2D(uBehind,corridor).rgb;
                        vec3 shadow=vec3(.011,.022,.030)+vec3(.085,.18,.19)*(rim*.41+floor*.08);
                        c=mix(shadow,beyond*(.46+.33*floor)+shadow*uAction,uHasBehind);
                    }else{c=sampleFrame(p-vec2(sign(d.x)*gap*door.z,0.));}
                }
            }
            float e=ellipse(p,uPart.xy,uPart.zw);
            if(uMode>1.5 && uMode<2.5){
                vec2 q=(p-uPart.xy)/uPart.zw;
                vec2 offset=rotate(q,-uSpin)*uPart.zw;
                vec3 turnColor=sampleFrame(uPart.xy+offset);
                float usable=(1.-smoothstep(.82,.99,e))*smoothstep(.22,.37,e);
                c=mix(c,turnColor,usable*uMotion*smoothstep(.01,.17,max(uPower,uDrive)));
                float e2=ellipse(p,uSecond.xy,uSecond.zw);
                vec2 q2=(p-uSecond.xy)/uSecond.zw;
                vec2 other=rotate(q2,uSpin)*uSecond.zw;
                c=mix(c,sampleFrame(uSecond.xy+other),(1.-smoothstep(.84,.99,e2))*uMotion*uPower);
            }
            if(uMode>.5 && uMode<1.5){
                // Pressure at the sill sends a moving cloud into the practical light.
                vec2 q=(p-uPart.xy)/uPart.zw;
                vec2 rp=rotate(q,-uPhysical*5.1)*uPart.zw;
                c=mix(c,sampleFrame(uPart.xy+rp),(1.-smoothstep(.90,1.,e))*min(1.,uPhysical*8.));
                float phase=fract(uTime*.24);
                vec2 center=vec2(.65,.87)+vec2(.20*phase,-.075*phase);
                float steam=soft(p,center,vec2(.21,.105)*vec2(1.+phase,1.3+phase));
                float I=(.25+.75*abs(sin(p.x*52.+p.y*92.+uTime*2.))) * (1.-phase)*steam;
                c=mix(c,vec3(.69,.75,.73),I*uPower*.44*uMotion);
            }
            if(uMode>2.5 && uMode<3.5){
                // The station CRT changes scan state, while its glass and the housing stay still.
                float inside=(1.-smoothstep(.77,1.,abs((p.x-uPart.x)/uPart.z)))*
                             (1.-smoothstep(.79,1.,abs((p.y-uPart.y)/uPart.w)));
                float trace=pow(max(0.,1.-abs((p.y-uPart.y)/uPart.w-sin((p.x-uPart.x)*97.+uTime*4.)*.29)*17.),2.);
                float sweep=1.-smoothstep(.006,.17,abs(fract(uTime*.43)-((p.y-uPart.y)/uPart.w*.5+.5)));
                c+=vec3(.025,.16,.12)*inside*(uPower*.31+sweep*.14+trace*.6)*max(uBeat,uPower*.6);
            }
            if(uMode>3.5 && uMode<4.5){
                // Moving spill from the technician's torch behind the observation glass.
                vec2 figure=vec2(.66,.53);
                vec2 lean=vec2(.013*sin(uTime*.73),.007*sin(uTime*1.2))*uMotion;
                c=mix(c,sampleFrame(p-lean),soft(p,figure,vec2(.165,.24))*.96);
                vec2 torch=uPart.xy+lean+vec2(.014*sin(uTime*1.58),.012*sin(uTime*1.2))*uMotion;
                c+=vec3(.93,.73,.38)*soft(p,torch,uPart.zw)*(.16+.27*uPower);
            }
            if(uMode>4.5 && uMode<5.5){
                // On an alarm the front plane of the blast door recedes into the right pocket.
                vec2 q=(p-uPart.xy)/uPart.zw;
                float cover=(1.-smoothstep(.93,1.,abs(q.x)))*(1.-smoothstep(.96,1.,abs(q.y)));
                float seam=smoothstep(-.02,.04,q.x+uPower*.66)*(1.-smoothstep(.07,.12,q.x+uPower*.66));
                c=mix(c*.99,c*vec3(.29,.48,.56)+vec3(.014,.039,.043),cover*seam*uPower*.75*uMotion);
            }
            float practical=soft(p,uLamp.xy,uLamp.zw);
            float spill=soft(p,uLamp.xy,uLamp.zw*vec2(4.0,3.0));
            if(uMode>5.5 && uMode<6.5){
                // Moving lights on the core's annular surface, occluded in the center.
                vec2 q=(p-uPart.xy)/uPart.zw;
                float ring=1.-smoothstep(.02,.12,abs(length(q)-.75));
                float orbit=pow(.5+.5*cos(atan(q.y,q.x)-uTime*1.4*uMotion),10.);
                c+=vec3(.06,.61,.53)*(ring*orbit*.48+soft(p,uPart.xy,uPart.zw)*.10)*uPower;
            }
            if(uMode>6.5 && uMode<7.5){
                float reflection=soft(p,vec2(uPart.x+sin(uTime*.7)*.07,uPart.y),uPart.zw);
                c+=vec3(.16,.27,.25)*reflection*uPower*.38*uMotion;
            }
            if(uMode>7.5 && uMode<8.5){
                float dist=clamp(1.0/max(.05,p.y-uVanishing.y),0.,7.);
                float row=floor(clamp((6.4-dist)*.79,0.,3.99));
                float depth=max(.12,p.y-uVanishing.y);
                float column=floor(clamp((p.x-uVanishing.x)/depth*2.8+2.,0.,3.99));
                float bits=row<.5?uFloor.x:row<1.5?uFloor.y:row<2.5?uFloor.z:uFloor.w;
                float live=mod(floor(bits/exp2(column)),2.);
                float strip=soft(p,uPart.xy,uPart.zw)*(0.35+0.65*wallDepth);
                c+=vec3(.048,.48,.35)*strip*live*(.21+.23*uBeat);
            }
            if(uMode>8.5 && uMode<9.5){
                // Button moves into its housing one beat before the call light takes over.
                float cap=(1.-smoothstep(.78,1.,e));
                vec2 inside=uPart.xy+(p-uPart.xy)*(1.+uAction*.17);
                c=mix(c,sampleFrame(inside)*(1.-uAction*.19),uAction*cap);
            }
            if(uMode>9.5 && uMode<10.5){
                // The dish face turns slightly under load and throws its own status reflection.
                vec2 q=(p-uPart.xy)/uPart.zw;
                vec2 moved=rotate(q,(.11+.09*sin(uTime*.68))*uAction*uMotion)*uPart.zw;
                c=mix(c,sampleFrame(uPart.xy+moved),(1.-smoothstep(.72,1.05,e))*uAction);
            }
            float blink=uMotion>.5 ? smoothstep(.26,.46,fract(uTime*1.16))*(1.-smoothstep(.72,.93,fract(uTime*1.16))) : .65;
            vec3 tint=mix(vec3(.47,.095,.028),vec3(.033,.39,.25),smoothstep(.52,.9,uPower));
            c+=tint*((practical*practical*.42+spill*.11)*blink*max(uBeat,uPower*.52));
            if(uRoad>.0 && uMotion>.5){
                // Road dust travels in front of the lens in perspective, independent of the scenery.
                vec2 grid=p*vec2(73.,47.),cell=floor(grid),uv=fract(grid);
                float seed=hash(cell);
                vec2 dust=vec2(fract(seed+uTime*(.21+seed*.13)),fract(seed*.73+uTime*.22));
                float glint=(1.-smoothstep(.01,.058,length(uv-dust)))*step(.97,seed);
                c+=vec3(.54,.44,.28)*glint*uRoad*(.23+floorDepth*.38);
            }
            float frameEdge=length((vPoint-.5)*vec2(.84,.72));
            c*=1.-smoothstep(.24,.68,frameEdge)*.44;
            c*=1.+uBeat*.12*practical;
            c=mix(c,vec3(.009,.013,.017),uBlack);
            gl_FragColor=vec4(c,1.);
        }`;

    function gpu(canvas) {
        const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
        if (!gl) return null;
        const objects = [];
        function keep(type, value) { objects.push([type, value]); return value; }
        function dispose() { for (const [type,value] of objects.reverse()) gl['delete' + type](value); objects.length = 0; }
        function shader(kind, text) {
            const s = keep('Shader', gl.createShader(kind));
            gl.shaderSource(s, text);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
            return s;
        }
        try {
            const program = keep('Program', gl.createProgram());
            gl.attachShader(program, shader(gl.VERTEX_SHADER, VS));
            gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FS));
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
            gl.useProgram(program);
            const primitive = keep('Buffer', gl.createBuffer());
            gl.bindBuffer(gl.ARRAY_BUFFER, primitive);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
            const attr = gl.getAttribLocation(program, 'aPoint');
            gl.enableVertexAttribArray(attr);
            gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
            for(const [unit,name] of [[0,'uFrame'],[1,'uBehind']]) {
                const texture=keep('Texture',gl.createTexture());
                gl.activeTexture(gl.TEXTURE0+unit);
                gl.bindTexture(gl.TEXTURE_2D,texture);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
                gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
                gl.uniform1i(gl.getUniformLocation(program,name),unit);
            }
            const names = ['Crop','Offset','Vanishing','Part','Second','Lamp','Floor','Zoom','Time','Motion','Drive','Turn','Beat','Power','Mode','Black','Lift','Road','Physical','Action','Spin','HasBehind'];
            const locations = names.map(name => gl.getUniformLocation(program, 'u' + name));
            return {
                upload(image, unit=0) { gl.activeTexture(gl.TEXTURE0+unit); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image); },
                draw(values) {
                    gl.viewport(0,0,canvas.width,canvas.height);
                    for (let i=0;i<values.length;i++) {
                        const value = values[i];
                        if (Array.isArray(value)) gl['uniform' + value.length + 'fv'](locations[i], value);
                        else gl.uniform1f(locations[i], value);
                    }
                    gl.drawArrays(gl.TRIANGLES,0,3);
                },
                error: () => gl.getError(),
                dispose
            };
        } catch (e) {
            dispose();
            return null;
        }
    }

    function erstellen(root, { raeume, beiOrt = () => {}, beiStatus = () => {} }) {
        const art = Clavis.ArizonaFilmBilder || {};
        const shots = Clavis.ArizonaFilmSzenen || {};
        const images = new Map();
        const fallback = Clavis.el('img', { class: 'az-film-fallback', alt: '', draggable: false });
        const canvas = Clavis.el('canvas', { class: 'az-film-canvas', 'aria-hidden': 'true' });
        root.append(fallback, canvas);
        let renderer;
        try { renderer = gpu(canvas); } catch (_) { renderer = null; }
        let raf, dead = false, reduced = false, paused = false, scare = true;
        let turbineAt=0, turbineLastSolved=false;
        let time = 0, last = null, lastDraw = -100, previousFrame = '', display = '', frameUpload = '', backUpload='';
        let film = null, transition = null, room = 'pannenplatz', requested = room, detail = null;
        let allowed = new Set(Object.keys(raeume).slice(0,5)), solved = {}, stage = 0;
        let effectAt = -10, effectLevel = 0, error = false, sceneMonitor = {}, local = {}, pulses = 0;
        let moveX = 0, moveY = 0, physical = 0, pressureTarget=0, spin=0, camera = [0,0,1.07], placement = null;
        const screen = Clavis.el('div', { class: 'az-film-device', 'aria-hidden': 'true' });
        root.append(screen);

        function load(key) {
            if (key==='strasse') key='cockpit';
            if (!art[key] || typeof Image === 'undefined') return null;
            if (images.has(key)) return images.get(key);
            const record = { image: new Image(), loaded: false, broken: false };
            images.set(key, record);
            record.image.onload = () => { if (!dead) { record.loaded = true; lastDraw = -100; } };
            record.image.onerror = () => { if (!dead) record.broken = true; };
            record.image.src = art[key];
            return record;
        }
        function preload(key) {
            load(key);
            const next = Object.keys(raeume)[(raeume[key]?.index ?? -2) + 1];
            if (next) load(next);
        }
        // Preload the opening edits before the player presses ready.
        for (const key of ['pannenplatz','cockpit','umleitung','rad','bremsen','aussteigen','titel','reifen','telefon','zugang','mast','ruf','funkpult']) load(key);
        function setRoom(key) {
            if (!raeume[key]) return;
            room = key;
            requested = key;
            detail = null;
            preload(key);
        }
        function shotKey(shot) {
            if (shot.bild === 'pult' && shot.ort === 'mast') return 'funkpult';
            if (art[shot.bild] && ['cockpit','rad','bremsen','aussteigen','titel','ruf','reifen'].includes(shot.bild)) return shot.bild;
            return shot.ort;
        }
        function move(key, duration, callback, kind = 'cross') {
            load(key);
            if (reduced || typeof requestAnimationFrame !== 'function') {
                transition = null;
                callback?.();
                return;
            }
            transition = { start: time, duration, key, kind, callback, crossed: false };
        }
        function position(point) {
            if (!point || !placement) return null;
            const { crop, zoom, offset, vp, part } = placement;
            const floor = smooth((point[1]-vp[1])/(.99-vp[1]));
            const edge = clamp(Math.abs(point[0]-vp[0])*1.6);
            const d0 = Math.hypot((point[0]-part[0])/(part[2]*1.35),(point[1]-part[1])/(part[3]*1.35));
            const near = 1-smooth((d0-.15)/.85);
            const depth = .20+floor*.59+edge*.25+near*.38;
            return [clamp(.5+(point[0]-.5-offset[0]*depth)*zoom/crop[0],.07,.93), clamp(.5+(point[1]-.5-offset[1]*depth)*zoom/crop[1],.13,.77)];
        }
        function overlay(key) {
            const shot = shots[key];
            const point = shot?.display;
            let label = '';
            if (key === 'telefon') label = 'KEIN NETZ';
            if (key === 'ruf' && (film || sceneMonitor.status === 'RUF LÄUFT')) label = 'RUF N9';
            if (key === 'funkpult') label = film && solved.funk ? 'SENDEN GESPERRT' : (sceneMonitor.werte || []).join('  ') || 'RX  ◦  N9';
            if (key === 'schleuse' && detail && sceneMonitor.werte?.length) label=sceneMonitor.werte[0]+' bar';
            if (!label || !point || !placement) { screen.hidden = true; return; }
            const p = position(point);
            screen.hidden = false;
            screen.dataset.type = key;
            screen.style.left = (p[0] * 100) + '%';
            screen.style.top = (p[1] * 100) + '%';
            if (screen.textContent !== label) screen.textContent = label;
        }
        function tick(now) {
            if (dead) return;
            raf = requestAnimationFrame(tick);
            const elapsed = last == null ? 0 : Math.min(.09,(now-last)/1000);
            last = now;
            if (!paused && !document.hidden) time += elapsed;
            if (document.hidden || now-lastDraw < 28) return;
            lastDraw = now;
            let fade = 0;
            if (transition) {
                const w = transition, x = clamp((time-w.start)/w.duration);
                fade = Math.sin(x*Math.PI) * (w.kind === 'approach' ? .26 : .91);
                if (x>=.5 && !w.crossed) {
                    w.crossed = true;
                    if (w.kind === 'cross') { setRoom(w.key); beiOrt(w.key); }
                    else if (w.kind === 'detail') detail = w.key;
                }
                if (x>=1) { transition = null; w.callback?.(); }
            }
            if (turbineLastSolved !== !!solved.strom) { turbineLastSolved=!!solved.strom; turbineAt=time; }
            const key = (film?.key || detail || room)==='strasse' ? 'cockpit' : film?.key || detail || room;
            const record = load(key);
            if (record?.broken && previousFrame !== key) beiStatus('Eine Kulisse konnte nicht geladen werden.');
            previousFrame = key;
            if (record?.loaded && display !== key) {
                display = key;
                fallback.src = art[key];
            }
            if (!display) return;
            const image = images.get(display).image;
            const m = shots[display] || {};
            const bounds = root.getBoundingClientRect();
            const w = Math.max(2,bounds.width || 1280), h = Math.max(2,bounds.height || 720);
            const scale = Math.min(window.devicePixelRatio || 1,1.5,Math.sqrt(1500000/(w*h)));
            const width = Math.floor(w*scale), height = Math.floor(h*scale);
            if (canvas.width!==width || canvas.height!==height) { canvas.width=width; canvas.height=height; }
            const aspect = (image.naturalWidth || 1600)/(image.naturalHeight || 900) || FRAME_RATIO;
            const ratio = w/h/aspect;
            const crop = ratio<1 ? [Math.max(.39,ratio),1] : [1,1/ratio];
            const x = film ? clamp((time-film.start)/film.seconds) : 0;
            const phase = film ? smooth(x) : 0;
            const moving = !reduced;
            const type = film?.shot.bild;
            const driving = moving && (type==='cockpit' || type==='bremsen');
            let drive = driving ? .19 + Math.sin(x*5.7)*.13 : 0;
            let turn = 0;
            let zoom = reduced ? 1.03 : 1.07;
            let pan = [0,0];
            if (moving) {
                if (film) {
                    const [fromX,fromY,toX,toY] = m.camera || [-.03,.026,.041,-.028];
                    pan = [fromX+(toX-fromX)*phase,fromY+(toY-fromY)*phase];
                    zoom += .12*phase;
                    if (type==='bremsen') {
                        const strike = Math.max(0, 1-Math.abs(x-.23)*7.0);
                        zoom += .24*smooth(x*2);
                        pan[0] += .041*Math.sin(x*90)*strike+.075*phase;
                        pan[1] += .026*Math.cos(x*83)*strike;
                        turn = .065*smooth((x-.22)*1.7);
                        drive *= 1-smooth(x*1.25);
                    }
                } else {
                    pan = [Math.sin(time*.23)*.008+moveX*.016,Math.cos(time*.21)*.006+moveY*.009];
                    if (transition) zoom+=.08*smooth((time-transition.start)/transition.duration);
                    if (detail && key===room) zoom+=.15;
                    if (detail && key==='funkpult') pan[0]+=(w>920?.22:.0);
                }
            }
            const part = m.part || [.5,.53,.21,.23];
            const lamp = m.lamp || [.62,.34,.06,.10];
            const vp = m.vp || [.5,.46];
            camera = [pan[0],pan[1],zoom];
            placement = { crop,zoom,offset:pan,vp,part };
            const age = Math.max(0,time-effectAt);
            const recent = age<2.2 ? Math.pow(1-age/2.2,2) : 0;
            const power = key==='turbine' ? (solved.strom?.35+.65*smooth((time-turbineAt)/3):effectLevel*recent*.5)
                : key==='ruf' ? (film || sceneMonitor.status==='RUF LÄUFT' ? 1 : .15)
                : key==='kern' ? (solved.nullpunkt ? 1 : .35+recent*.55)
                : key==='schleuse' ? (solved.schleuse ? .85 : .14+recent*.56)
                : key==='funkpult'||key==='mast' ? (solved.funk ? .91 : .25+recent*.58)
                : key==='beobachtung' ? .65 : key==='quarantaene' ? (solved.anker ? .92 : .22) : .24+recent*.36;
            if(!paused){
                physical+=(pressureTarget-physical)*(moving?.16:1);
                spin=(spin+elapsed*(display==='rad'?15.5:display==='archiv'?1.5:power*6.0))%(Math.PI*2);
            }
            const floor=[0,0,0,0];
            for(const tile of (local.path || [])) if(Number.isInteger(tile)&&tile>=0&&tile<16) floor[tile>>2] |= 1<<(tile%4);
            if(key==='quarantaene') for(let i=0;i<Math.min(4,solved.anker?4:pulses);i++) floor[i]=15;
            const action=key==='schleuse'&&solved.schleuse ? (film&&moving?smooth(phase*1.6):1)
                : key==='lift' ? (transition?smooth((time-transition.start)/transition.duration):film ? phase : .32)
                : key==='ruf' ? Math.max(film&&film.shot.effekt==='gong'?Math.sin(x*Math.PI)*.82:0,recent)
                : key==='mast' && solved.funk ? (film?smooth(phase*1.7):1) : 0;
            const isRoad = raeume[film?.shot.ort || room]?.index < 5;
            const beat = error && scare ? recent : (key==='pannenplatz'||key==='titel' ? .96 : Math.max(.18,recent));
            if (renderer) {
                if (frameUpload!==display) { renderer.upload(image); frameUpload=display; }
                const backKey=display==='schleuse'?'wartung':display==='lift'?'treppe':null;
                const back=backKey && load(backKey);
                if(back?.loaded && backUpload!==backKey) { renderer.upload(back.image,1); backUpload=backKey; }
                renderer.draw([crop,pan,vp,part,m.second || [.5,.5,.001,.001],lamp,floor,zoom,time,moving?1:0,type==='rad'?.65:drive,turn,beat,power,m.mode||0,fade,key==='lift' ? phase : 0,isRoad?.7:.06,key==='schleuse'?physical:0,action,spin,back?.loaded?1:0]);
            } else {
                fallback.style.transform = 'scale(' + zoom + ') translate(' + (-pan[0]*40) + '%,' + (-pan[1]*40) + '%)';
                fallback.style.opacity = String(1-fade*.85);
            }
            overlay(display);
            if (local.control) {
                const target = position(local.point || shots[display]?.target || part.slice(0,2));
                local.control.style.left = (target[0]*100) + '%';
                local.control.style.top = (target[1]*100) + '%';
                local.control.hidden = !!(film || transition || (detail && detail!=='ruf') || (display!==room && room!=='strasse' && detail!=='ruf'));
                if(detail==='ruf'){const cap=position([.51,.49]);local.control.style.left=(cap[0]*100)+'%';local.control.style.top=(cap[1]*100)+'%';}
            }
        }
        function pointer(evt) {
            const r = root.getBoundingClientRect();
            moveX = clamp((evt.clientX-r.left)/r.width)*2-1;
            moveY = clamp((evt.clientY-r.top)/r.height)*2-1;
        }
        function contextLost(e) {
            e.preventDefault();
            renderer = null;
            canvas.hidden = true;
            beiStatus('Die Darstellung verwendet jetzt den Browser-Modus.');
        }
        if (typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(tick);
        canvas.hidden = !renderer;
        canvas.addEventListener('webglcontextlost',contextLost);
        root.addEventListener('pointermove',pointer);
        return {
            canvas,
            verfuegbar: typeof Image !== 'undefined' && Object.keys(art).length>0,
            stand(state, completed) {
                allowed = new Set(state.freigegeben || []);
                if(state.prolog?.schritt==='weg') allowed.add('mast');
                solved = completed || {};
                if(stage!==state.stage) { effectLevel=0; pressureTarget=0; physical=0; delete local.path; }
                stage = state.stage || 0; pulses=state.gruppen?.[0]?.impuls || 0;
            },
            ort(key) { transition = null; setRoom(key); },
            wechseln(key, callback) {
                if (!allowed.has(key) || !raeume[key]) return false;
                requested=key;
                if (reduced || typeof requestAnimationFrame !== 'function') { setRoom(key); beiOrt(key); callback?.(); }
                else move(key,key==='lift'?1.27:.66,callback);
                return true;
            },
            tuer(callback) { move(room,.4,callback,'approach'); },
            objekt(kind, callback) {
                const id = (room==='pannenplatz'&&['reifen','telefon'].includes(kind)) || (room==='mast'&&kind==='ruf') ? kind : room;
                if (reduced || typeof requestAnimationFrame !== 'function') { detail=id; callback?.(); }
                else move(id,.63,callback,'detail');
            },
            fokusGeraet(callback) {
                const id=room==='mast'?'funkpult':room;
                if (reduced || typeof requestAnimationFrame !== 'function') { detail=id; callback?.(); }
                else move(id,.54,callback,'detail');
            },
            ueberblick() { detail=null; transition=null; },
            regie(shot) { detail=null; transition=null; const key=shotKey(shot); load(key); film={ key, shot, start:time, seconds:shot.dauer || 5 }; },
            regieEnde() { film=null; },
            anzeige(values) { sceneMonitor={ ...sceneMonitor,...values }; },
            reaktion(value,bad=false,data={}) {
                effectAt=time; effectLevel=clamp(value); error=bad;
                if (room==='schleuse' && Number.isInteger(data.role) && data.role>=0) pressureTarget=effectLevel;
                local={ ...local,...data };
            },
            hotspot(button,point) { local.control=button; local.point=point; if(button)button.hidden=true; },
            pause(value) { paused=value; },
            ruhig(value) { reduced=value; },
            schreck(value) { scare=value; },
            aktiv() {},
            diagnose: () => ({ standort: room, ziel: requested, bild: display, orte: Object.keys(raeume).length, gpu: !!renderer, gpuFehler: renderer?.error() || 0, kamera: camera.slice(), film: !!film, zeit: time, stage }),
            dispose() {
                if (dead) return;
                dead=true;
                if (raf!=null) cancelAnimationFrame(raf);
                root.removeEventListener('pointermove',pointer);
                canvas.removeEventListener('webglcontextlost',contextLost);
                renderer?.dispose();
                for (const {image} of images.values()) { image.onload=null; image.onerror=null; }
                images.clear();
                canvas.remove(); fallback.remove(); screen.remove();
            }
        };
    }
    Clavis.ArizonaFilmwelt = { erstellen, geraet: id => DEVICES.has(id) };
})();
