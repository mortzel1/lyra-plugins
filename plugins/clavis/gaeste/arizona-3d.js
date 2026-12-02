'use strict';
/* NULLMEILE: local WebGL world. Geometry, camera, interaction and choreography; no image backdrop. */
(() => {
    const M = {
        id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
        mul(a, b) {
            const o = new Array(16).fill(0);
            for (let c = 0; c < 4; c++)
                for (let r = 0; r < 4; r++)
                    for (let k = 0; k < 4; k++)
                        o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
            return o;
        },
        perspective(f, a, n, fz) { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fz + n) / (n - fz), -1, 0, 0, 2 * fz * n / (n - fz), 0]; },
        look(e, t) { const norm = v => { const d = Math.hypot(...v) || 1; return v.map(x => x / d); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], z = norm(e.map((x, i) => x - t[i])), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -x.reduce((s, v, i) => s + v * e[i], 0), -y.reduce((s, v, i) => s + v * e[i], 0), -z.reduce((s, v, i) => s + v * e[i], 0), 1]; },
        model(p, s, r = [0, 0, 0]) {
            const [x, y, z] = r, cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
            const X = [1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1], Y = [cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1], Z = [cz, sz, 0, 0, -sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], o = M.mul(M.mul(Y, X), Z);
            for (let i = 0; i < 3; i++)
                for (let j = 0; j < 3; j++)
                    o[i * 4 + j] *= s[i];
            o[12] = p[0];
            o[13] = p[1];
            o[14] = p[2];
            return o;
        },
        project(v, m) {
            const o = [0, 0, 0, 0];
            for (let i = 0; i < 4; i++)
                o[i] = m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i];
            return o[3] > 0 ? [o[0] / o[3], o[1] / o[3], o[2] / o[3]] : null;
        }
    };
    function meshes() {
        const cube = [], cyl = [], sphere = [], bevel = [], torus = [], mesa = [];
        const tri = (a, b, c, n, into) => [a, b, c].forEach((v, i) => into.push(...v, ...n, ...([[0, 0], [1, 0], [1, 1]][i])));
        const quad = (a, b, c, d, n, into) => { [a, b, c, a, c, d].forEach((v, i) => into.push(...v, ...n, ...([[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]][i]))); };
        quad([-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5], [0, 0, 1], cube);
        quad([.5, -.5, -.5], [-.5, -.5, -.5], [-.5, .5, -.5], [.5, .5, -.5], [0, 0, -1], cube);
        quad([-.5, -.5, -.5], [-.5, -.5, .5], [-.5, .5, .5], [-.5, .5, -.5], [-1, 0, 0], cube);
        quad([.5, -.5, .5], [.5, -.5, -.5], [.5, .5, -.5], [.5, .5, .5], [1, 0, 0], cube);
        quad([-.5, .5, .5], [.5, .5, .5], [.5, .5, -.5], [-.5, .5, -.5], [0, 1, 0], cube);
        quad([-.5, -.5, -.5], [.5, -.5, -.5], [.5, -.5, .5], [-.5, -.5, .5], [0, -1, 0], cube);
        for (let i = 0; i < 24; i++) {
            const a = i / 24 * Math.PI * 2, b = (i + 1) / 24 * Math.PI * 2, A = [Math.cos(a) * .5, -.5, Math.sin(a) * .5], B = [Math.cos(b) * .5, -.5, Math.sin(b) * .5], C = [B[0], .5, B[2]], D = [A[0], .5, A[2]];
            quad(A, B, C, D, [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)], cyl);
            tri([0, .5, 0], D, C, [0, 1, 0], cyl);
            tri([0, -.5, 0], B, A, [0, -1, 0], cyl);
        }
        for (let j = 0; j < 12; j++)
            for (let i = 0; i < 20; i++) {
                const point = (u, v) => [Math.cos(u) * Math.sin(v) * .5, Math.cos(v) * .5, Math.sin(u) * Math.sin(v) * .5], a = i / 20 * Math.PI * 2, b = (i + 1) / 20 * Math.PI * 2, c = j / 12 * Math.PI, d = (j + 1) / 12 * Math.PI;
                const vs = [point(a, c), point(a, d), point(b, d), point(a, c), point(b, d), point(b, c)];
                vs.forEach((v, k) => sphere.push(...v, ...v.map(x => x * 2), ...([[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]][k])));
            }
        // Rounded metal edges catch light; tools and vehicles are not plain boxes.
        for (let face = 0; face < 6; face++)
            for (let j = 0; j < 6; j++)
                for (let i = 0; i < 6; i++) {
                    const verts = [];
                    for (const [u, v] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) {
                        let a = [u / 6 - 0.5, v / 6 - 0.5, 0.5];
                        if (face === 1)
                            a = [a[0], a[1], -.5];
                        if (face === 2)
                            a = [.5, a[0], a[1]];
                        if (face === 3)
                            a = [-.5, a[0], a[1]];
                        if (face === 4)
                            a = [a[0], .5, a[1]];
                        if (face === 5)
                            a = [a[0], -.5, a[1]];
                        const c = a.map(x => Math.max(-.44, Math.min(.44, x))), d = a.map((x, k) => x - c[k]), l = Math.hypot(...d) || 1, n = d.map(x => x / l);
                        verts.push(...c.map((x, k) => x + n[k] * .06), ...n, u / 6, v / 6);
                    }
                    bevel.push(...verts);
                }
        for (let j = 0; j < 32; j++)
            for (let k = 0; k < 8; k++) {
                const point = (u, v) => { const a = u / 32 * Math.PI * 2, b = v / 8 * Math.PI * 2; return { p: [(.4 + .1 * Math.cos(b)) * Math.cos(a), .1 * Math.sin(b), (.4 + .1 * Math.cos(b)) * Math.sin(a)], n: [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)] }; };
                for (const [a, b] of [[j, k], [j + 1, k], [j + 1, k + 1], [j, k], [j + 1, k + 1], [j, k + 1]]) {
                    const q = point(a, b);
                    torus.push(...q.p, ...q.n, a / 32, b / 8);
                }
            }
        const rings = 7, segments = 32, point = (i, j) => { const a = i / segments * Math.PI * 2, y = j / (rings - 1), h = .5 - y; const r = .32 + .16 * (1 - y) + .025 * Math.cos(a * 3 + j * .2) + .012 * Math.cos(a * 9); return [Math.cos(a) * r, h, Math.sin(a) * r]; };
        for (let j = 0; j < rings - 1; j++)
            for (let i = 0; i < segments; i++) {
                const a = point(i, j), b = point(i + 1, j), c = point(i + 1, j + 1), d = point(i, j + 1), u = b.map((x, k) => x - a[k]), v = d.map((x, k) => x - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
                quad(a, b, c, d, n.map(x => x / l), mesa);
            }
        for (let i = 0; i < segments; i++)
            tri([0, .5, 0], point(i, 0), point(i + 1, 0), [0, 1, 0], mesa);
        return { cube, cyl, sphere, bevel, torus, mesa };
    }
    const COL = { metal: [.17, .23, .25], dark: [.035, .055, .064], wall: [.25, .29, .28], floor: [.17, .19, .18], amber: [1, .5, .15], teal: [.24, .88, .84], red: [1, .12, .08], blue: [.13, .37, 1], sand: [.55, .37, .22], white: [.85, .88, .8] };
    const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    function erstellen(container, { raeume, beiOrt = () => { }, beiAktion = () => { }, beiSchritt = () => { }, beiStatus = () => { } }) {
        const canvas = Clavis.el('canvas', { class: 'az-webgl', tabindex: 0, 'aria-label': 'Räumliche Station mit festen Kameraperspektiven. Objekte und Türen anklicken; Kamerafahrten laufen automatisch.' });
        container.append(canvas);
        let gl;
        try {
            gl = canvas.getContext?.('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' });
        }
        catch (_) { }
        const ids = Object.keys(raeume), zones = [], objs = [], hitboxes = [], textures = [], buffers = [], keys = new Set();
        let offset = 0;
        ids.forEach((id, i) => { const a = raeume[id]; zones.push({ id, i, w: a.breite, d: a.tiefe, z: offset, y: i < 5 ? 0 : i === 5 ? 0 : -14, typ: a.typ }); offset -= a.tiefe / 2 + 4 + (raeume[ids[i + 1]]?.tiefe || 0) / 2; });
        const zmap = Object.fromEntries(zones.map(z => [z.id, z]));
        let doorUntil = 0, doorEnd = null;
        let flight = null, deviceFocus = false, scare = true;
        let current = 'mast', unlocked = 4, dead = false, lost = false, paused = false, hidden = false, reduced = false, raf = null, prev = 0, t = 0, lastStep = 0, active = true;
        let liftTravel = 0, liftTarget = 0;
        let valuesByRole = {};
        let materialReady = false;
        let stage = 0, done = {}, peers = {}, physical = {}, impulse = 0, errorAt = -99, flashAt = -99, film = null, guide = null, interact = null, drag = null, projection = M.id(), view = M.id(), pulse = .15, callback = null;
        const mast = zmap.mast;
        const camera = { p: [0, 1.7, mast.z + mast.d / 2 - 3], yaw: 0, pitch: 0 }, ui = { pips: [], nearest: null, location: 'mast' };
        // Tests and unsupported GPUs get an explicit diagnostic, never a fake image-world.
        if (!gl) {
            beiStatus('3D nicht verfügbar. Aktiviere WebGL beziehungsweise die Hardwarebeschleunigung im Browser.');
            return { canvas, verfuegbar: false, stand() { }, ort: id => {
                    if (zmap[id])
                        current = id;
                }, kamera() { return { ...camera }; }, regie() { }, regieEnde() { }, pause() { }, ruhig() { }, reaktion() { }, ueberblick() { }, anzeige() { }, fokusGeraet(end) { end?.(); }, fuehren: () => false, interagieren() { }, taste() { }, dispose() { dead = true; canvas.remove(); }, diagnose: () => ({ orte: zones.length, webgl: false }) };
        }
        function shader(type, source) {
            const s = gl.createShader(type);
            gl.shaderSource(s, source);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                const e = gl.getShaderInfoLog(s);
                gl.deleteShader(s);
                throw new Error(e);
            }
            return s;
        }
        const vs = shader(gl.VERTEX_SHADER, `attribute vec3 aPos,aNormal;attribute vec2 aUV;uniform mat4 uModel,uView,uProjection,uShadowMatrix;uniform mat3 uNormal;varying vec3 vWorld,vNormal;varying vec2 vUV;varying vec4 vShadow;void main(){vec4 w=uModel*vec4(aPos,1.);vWorld=w.xyz;vNormal=normalize(uNormal*aNormal);vUV=aUV;vShadow=uShadowMatrix*w;gl_Position=uProjection*uView*w;}`);
        const fs = shader(gl.FRAGMENT_SHADER, `precision highp float;varying vec3 vWorld,vNormal;varying vec2 vUV;varying vec4 vShadow;uniform vec3 uColor,uEye,uFog,uLight,uLamp;uniform float uGlow,uOutside,uTime,uTex,uSky,uMaterial,uHasShadow;uniform sampler2D uMap,uAlbedo,uShadowMap;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
        float depth(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
        float shadow(vec3 n,vec3 l){if(uHasShadow<.5)return 1.;vec3 q=vShadow.xyz/vShadow.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float bias=max(.0014,.003*(1.-dot(n,l))),v=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float d=depth(texture2D(uShadowMap,q.xy+vec2(float(x),float(y))/1024.));v+=q.z-bias<=d?1.:.18;}return v/9.;}
        void main(){
          vec3 n=normalize(vNormal),eye=normalize(uEye-vWorld);
          if(uSky>.5){vec3 d=normalize(vWorld-uEye);float up=clamp(d.y*1.7,0.,1.);vec3 c=mix(vec3(.64,.31,.16),vec3(.025,.075,.13),pow(up,.5));float sun=dot(d,normalize(vec3(-.6,.15,-.7)));c+=vec3(1.,.52,.17)*pow(max(sun,0.),520.);float clouds=noise(d.xz/(abs(d.y)+.2)*3.+vec2(uTime*.008,0.));c=mix(c,vec3(.10,.12,.15),smoothstep(.42,.72,clouds)*smoothstep(.02,.24,d.y)*.65);gl_FragColor=vec4(c,1.);return;}
          vec3 base=mix(uColor,texture2D(uMap,vUV).rgb,uTex);float rough=.55;
          if(uMaterial>.5){vec2 coord=abs(n.y)>.6?vWorld.xz:abs(n.x)>.6?vWorld.zy:vWorld.xy;vec2 uv=fract(coord*(uMaterial>3.5?.22:.38))*.48+.01;vec2 tile=uMaterial<1.5?vec2(0.,0.):uMaterial<2.5?vec2(.5,0.):uMaterial<3.5?vec2(0.,.5):vec2(.5,.5);vec3 a=texture2D(uAlbedo,uv+tile).rgb;base=uColor*mix(vec3(.72),a*1.65,.70);rough=uMaterial<1.5?.88:uMaterial<2.5?.35:.7;
          float h=dot(a,vec3(.333)),hx=dot(texture2D(uAlbedo,uv+tile+vec2(.0008,0.)).rgb,vec3(.333)),hy=dot(texture2D(uAlbedo,uv+tile+vec2(0.,.0008)).rgb,vec3(.333));vec3 tangent=abs(n.y)>.6?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),n));vec3 bitangent=cross(n,tangent);n=normalize(n+tangent*(h-hx)*1.5+bitangent*(h-hy)*1.5);}
          vec3 L=uLight-vWorld;float dist=length(L);vec3 l=normalize(L),H=normalize(l+eye);float sh=shadow(n,l),diff=max(dot(n,l),0.);float flashlight=max(dot(n,normalize(uLamp-vWorld)),0.)/(1.+.18*dot(uLamp-vWorld,uLamp-vWorld));
          float spec=pow(max(dot(n,H),0.),mix(110.,9.,rough))*(1.-rough)*sh;float hemi=.085+.12*max(n.y,0.);vec3 ambient=mix(vec3(.18,.28,.32),vec3(.38,.31,.23),n.y*.5+.5)*hemi;
          vec3 lit=base*(ambient+mix(vec3(1.,.74,.47),vec3(.69,.85,.86),1.-uOutside)*diff*sh*(uOutside>.5?1.8:5.5/(1.+dist*.1+dist*dist*.025))+vec3(.22,.48,.56)*flashlight*.55);lit+=vec3(1.,.8,.57)*spec*.75+base*uGlow;
          float rim=pow(1.-max(dot(n,eye),0.),4.);lit+=vec3(.13,.25,.29)*rim*.07;float f=1.-exp(-length(vWorld-uEye)*mix(.018,.009,uOutside));lit=mix(lit,uFog,clamp(f,0.,.98));gl_FragColor=vec4(lit,1.);
        }`);
        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw new Error('3D-Programm konnte nicht geladen werden.');
        gl.useProgram(program);
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        const attrs = ['aPos', 'aNormal', 'aUV'].map(n => gl.getAttribLocation(program, n));
        attrs.forEach(a => gl.enableVertexAttribArray(a));
        const U = Object.fromEntries(['Model', 'View', 'Projection', 'Normal', 'Color', 'Eye', 'Fog', 'Light', 'Lamp', 'Glow', 'Outside', 'Time', 'Tex', 'Map', 'Sky', 'Material', 'Albedo', 'ShadowMatrix', 'ShadowMap', 'HasShadow'].map(n => [n, gl.getUniformLocation(program, 'u' + n)]));
        const mesh = Object.fromEntries(Object.entries(meshes()).map(([k, a]) => { const b = gl.createBuffer(); buffers.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return [k, { b, n: a.length / 8 }]; }));
        // A complete, initialized texture avoids incomplete-sampler black output on WebGL 1.
        const white = gl.createTexture();
        textures.push(white);
        gl.bindTexture(gl.TEXTURE_2D, white);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        const albedo = gl.createTexture();
        textures.push(albedo);
        gl.bindTexture(gl.TEXTURE_2D, albedo);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (typeof Image !== 'undefined' && Clavis.ArizonaMaterial) {
            const image = new Image();
            image.onload = () => {
                if (dead || lost)
                    return;
                gl.activeTexture(gl.TEXTURE1);
                gl.bindTexture(gl.TEXTURE_2D, albedo);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
                gl.activeTexture(gl.TEXTURE0);
                materialReady = true;
            };
            image.src = Clavis.ArizonaMaterial;
        }
        const monitorCanvas = document.createElement('canvas');
        monitorCanvas.width = 1024;
        monitorCanvas.height = 384;
        const monitorCtx = monitorCanvas.getContext('2d');
        const monitorTex = gl.createTexture();
        textures.push(monitorTex);
        let monitorData = { titel: 'ASTER N9', status: 'VERBINDUNG GETRENNT', zeile: 'AUSSENRUF / HAUSLEITUNG', werte: [] }, monitorAt = -9;
        function updateMonitor() {
            if (t - monitorAt < .2)
                return;
            monitorAt = t;
            const c = monitorCtx;
            c.fillStyle = '#061617';
            c.fillRect(0, 0, 1024, 384);
            c.fillStyle = '#92cdb5';
            c.font = 'bold 34px monospace';
            c.textAlign = 'left';
            c.fillText(monitorData.titel || 'ASTER N9', 40, 60);
            c.font = '22px monospace';
            c.fillStyle = '#bd9d66';
            c.fillText(monitorData.status || 'BEREIT', 40, 105);
            c.fillStyle = '#638d7f';
            c.font = '18px monospace';
            c.fillText(monitorData.zeile || 'UNABHÄNGIGER MESSPLATZ', 40, 145);
            for (let i = 0; i < 100; i++) {
                const y = 245 + Math.sin(i * .18 + t * 1.7) * 22 + Math.sin(i * .6 + t * 3) * 6;
                c.fillStyle = i % 4 ? '#377d68' : '#70bd9c';
                c.fillRect(40 + i * 9, y, 5, 3);
            }
            c.font = 'bold 45px monospace';
            c.fillStyle = '#c9ddbb';
            c.fillText((monitorData.werte || []).join('   '), 40, 350);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, monitorTex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, monitorCanvas);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        }
        updateMonitor();
        function signTexture(text) { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const ctx = c.getContext('2d'); ctx.fillStyle = '#132629'; ctx.fillRect(0, 0, 512, 128); ctx.fillStyle = '#91c6bd'; ctx.font = 'bold 30px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 256, 64, 490); const tex = gl.createTexture(); textures.push(tex); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return tex; }
        function add(z, shape, p, size, col, extra = {}) { const o = { zone: z.i, shape: shape === 'cube' && extra?.rounded ? 'bevel' : shape, p: [p[0], p[1] + z.y, p[2] + z.z], s: size, c: COL[col] || col, material: col === 'wall' ? 1 : col === 'metal' || col === 'dark' ? 2 : col === 'floor' ? 3 : col === 'sand' ? 4 : 0, r: [0, 0, 0], glow: 0, ...extra }; objs.push(o); return o; }
        const box = (z, p, s, c, e) => add(z, 'cube', p, s, c, e), cyl = (z, p, s, c, e) => add(z, 'cyl', p, s, c, e), ball = (z, p, s, c, e) => add(z, 'sphere', p, s, c, e);
        function pipe(z, x, y, depth, col = 'metal') {
            cyl(z, [x, y, 0], [.22, depth, .22], col, { r: [Math.PI / 2, 0, 0] });
            for (let zz = -depth / 2; zz < depth / 2; zz += 3)
                cyl(z, [x, y, zz], [.35, .12, .35], 'dark', { r: [Math.PI / 2, 0, 0] });
        }
        function console(z, x, zz, type = 'panel') {
            add(z, 'bevel', [x, .62, zz], [2.65, 1.24, 1.35], 'dark');
            add(z, 'bevel', [x, 1.39, zz - .12], [2.8, .22, 1.48], 'metal', { r: [-.18, 0, 0] });
            add(z, 'bevel', [x, 1.82, zz - .53], [2.75, 1.12, .35], 'dark');
            box(z, [x, 1.89, zz - .31], [2.22, .72, .035], [.015, .035, .038]);
            box(z, [x, 1.89, zz - .28], [2.12, .62, .018], [.09, .24, .21], { glow: .5, dynamic: 'screen', tex: monitorTex });
            for (let k = 0; k < 14; k++)
                box(z, [x - 1.1 + k * .17, 1.18, zz + .63], [.08, .015, .1], 'dark');
            for (let j = 0; j < 3; j++) {
                cyl(z, [x - .8 + j * .8, 1.5, zz + .25], [.38, .12, .38], 'dark');
                add(z, 'torus', [x - .8 + j * .8, 1.57, zz + .25], [.35, .35, .35], 'metal', { dynamic: type, slot: j });
                box(z, [x - .8 + j * .8, 1.6, zz + .25], [.055, .035, .31], 'white', { dynamic: type, slot: j });
            }
            for (const xx of [-1.23, 1.23])
                for (const yy of [1.4, 2.2]) {
                    cyl(z, [x + xx, yy, zz - .30], [.075, .035, .075], 'metal', { r: [Math.PI / 2, 0, 0] });
                    box(z, [x + xx, yy, zz - .275], [.04, .008, .01], 'dark');
                }
            for (let j = 0; j < 6; j++)
                ball(z, [x - .83 + j * .33, 2.28, zz - .30], [.065, .065, .035], j < 2 ? 'amber' : 'teal', { glow: .8, dynamic: 'power', slot: j });
            hitboxes.push({ zone: z.i, x, z: zz + z.z, r: 1.55 });
        }
        function sign(z, text, at = [0, 3.8, -z.d / 2 + .5]) { box(z, at, [4.9, 1.2, .06], 'white', { tex: signTexture(text), glow: .2 }); }
        function door(z, side) { const zz = side * z.d / 2; box(z, [-z.w / 4 - 1.1, 2.4, zz], [z.w / 2 - 2.2, 4.8, .35], 'wall'); box(z, [z.w / 4 + 1.1, 2.4, zz], [z.w / 2 - 2.2, 4.8, .35], 'wall'); box(z, [0, 4.4, zz], [4.4, 1, .5], 'dark'); [-1, 1].forEach(k => box(z, [k * 1, 1.75, zz], [2, 3.5, .2], 'metal', { dynamic: 'door', side, half: k })); box(z, [0, 3.85, zz + .25], [3.6, .09, .08], 'teal', { glow: 1, dynamic: 'doorlight', side }); }
        zones.forEach(z => {
            const out = z.i < 5, w = z.w, d = z.d;
            if (out) {
                box(z, [0, -.22, 0], [220, .4, 240], 'sand');
                box(z, [0, .005, 0], [7, .05, 200], [.095, .09, .085]);
                for (let zz = -100; zz < 100; zz += 6)
                    box(z, [0, .05, zz], [.12, .025, 2.5], 'amber');
                for (let j = 0; j < 46; j++) {
                    const side = j % 2 ? 1 : -1, x = side * (7 + (j * 19 % 62)), zz = -85 + (j * 31 % 174), scale = .22 + (j % 5) * .11;
                    add(z, 'mesa', [x, scale * .32, zz], [scale * 2, scale * .7, scale * 1.6], 'sand', { r: [0, j * .9, .12] });
                    if (j % 3 === 0)
                        for (let k = 0; k < 4; k++)
                            box(z, [x + Math.sin(k * 1.7) * .14, .18, zz + Math.cos(k * 1.7) * .14], [.025, .4, .025], [.09, .12, .07], { r: [0, k * .7, .6 * Math.cos(k)] });
                }
                for (let j = 0; j < 12; j++) {
                    const side = j % 2 ? 1 : -1, x = side * (11 + (j * 17 % 38)), zz = -d / 2 + (j * 13 % d);
                    add(z, 'mesa', [x, 3 + j % 3, zz], [12 + j % 7, 8 + j % 5, 12], 'sand', { r: [0, j * .9, 0] });
                    cyl(z, [side * (5 + j % 3), .6, zz], [.13, 1.2, .13], 'dark');
                }
                for (let side of [-1, 1])
                    for (let j = 0; j < 5; j++)
                        cyl(z, [side * (8 + j * 4), 1.2, -d / 2 + j * 4], [.2, 2.4, .2], [.16, .22, .12]);
                if (z.i === 0) {
                    box(z, [0, .6, -d / 2 + 1], [7, 1, .2], 'white');
                    for (let j = -3; j < 4; j++)
                        box(z, [j, 1, -d / 2 + 1.2], [.55, .7, .1], 'amber', { r: [0, 0, .4] });
                    sign(z, 'BRIDGE CLOSED · N9 →', [0, 2, -d / 2 + 1]);
                }
                if (z.i === 1 || z.i === 2) {
                    const zz = z.i === 1 ? -6 : 2, vehicleStart = objs.length;
                    add(z, 'bevel', [3, 1.0, zz], [2.7, 1.2, 5.7], [.25, .12, .055], { dynamic: z.i === 1 ? 'van' : 'static' });
                    add(z, 'bevel', [3, 2.55, zz + .2], [2.7, .18, 5.5], [.25, .12, .055]);
                    for (const k of [-1, 1]) {
                        add(z, 'bevel', [3 + k * 1.28, 2.05, zz + .9], [.16, .85, 3.8], [.25, .12, .055]);
                        box(z, [3 + k * 1.28, 2.08, zz - 1.2], [.07, .75, 1.25], [.015, .035, .045]);
                    }
                    box(z, [3, 1.75, zz - 1.55], [2.5, .25, .6], 'dark');
                    add(z, 'torus', [2.4, 2.08, zz - 1.1], [.48, .48, .48], 'dark', { r: [Math.PI / 2, 0, 0] });
                    box(z, [3, 2.05, zz - 1.9], [2.3, .7, .04], [.02, .04, .05], { dynamic: 'windshield', vehicle: true });
                    for (let k of [-1, 1])
                        for (let n of [-1, 1]) {
                            add(z, 'torus', [3 + k * 1.35, .65, zz + n * 1.65], [1.1, 1.5, 1.1], [.022, .026, .025], { material: 0, r: [0, 0, Math.PI / 2], dynamic: 'wheel', flat: z.i === 2 && k === -1 && n === -1, front: k === -1 && n === -1 });
                            cyl(z, [3 + k * 1.55, .65, zz + n * 1.65], [.5, .08, .5], 'metal', { r: [0, 0, Math.PI / 2] });
                            for (let lug = 0; lug < 5; lug++) {
                                const a = lug / 5 * Math.PI * 2;
                                cyl(z, [3 + k * 1.60, .65 + Math.sin(a) * .14, zz + n * 1.65 + Math.cos(a) * .14], [.05, .05, .05], 'metal', { r: [0, 0, Math.PI / 2] });
                            }
                        }
                    box(z, [3, .83, zz - 2.9], [2.65, .18, .18], 'metal');
                    box(z, [3, 1.30, zz - 2.87], [1.3, .4, .05], 'dark');
                    for (let j = 0; j < 7; j++)
                        box(z, [2.46 + j * .18, 1.30, zz - 2.91], [.07, .3, .04], 'metal');
                    for (const k of [-1, 1]) {
                        box(z, [3 + k * .98, 1.42, zz - 2.88], [.46, .36, .065], 'white', { glow: .28 });
                        box(z, [3 + k * 1.4, 1.9, zz - 1.6], [.26, .08, .08], 'metal');
                        add(z, 'bevel', [3 + k * 1.6, 2.0, zz - 1.6], [.12, .33, .28], 'dark');
                        box(z, [3 + k * 1.37, 1.55, zz - .65], [.04, .06, .24], 'metal');
                        box(z, [3 + k * 1.36, 1.35, zz + .6], [.03, .018, 3.8], 'dark');
                    }
                    for (let k of [-1, 1])
                        box(z, [3 + k, 1, zz + 2.9], [.5, .35, .08], 'amber', { dynamic: 'hazard', glow: 1 });
                    if (z.i === 2) {
                        box(z, [0, .6, 0], [.8, 1.2, .7], 'wall');
                        add(z, 'bevel', [0, 1.25, 0], [.5, .035, .95], 'dark', { r: [-.4, 0, 0] });
                        box(z, [0, 1.28, 0], [.43, .01, .8], [.015, .055, .06], { r: [-.4, 0, 0], tex: signTexture('KEIN NETZ') });
                    }
                    if (z.i === 2)
                        box(z, [3, 2.4, zz - 2], [2.5, .12, 1.2], 'white', { r: [-.65, 0, 0] });
                    for (let k = vehicleStart; k < objs.length; k++)
                        objs[k].vehicle = true;
                    for (let j = 0; j < 18; j++)
                        box(z, [-1 + j * .2, .12, zz - 4 + j * .27], [.05, .08, .45], 'metal', { r: [0, j * .5, 0] });
                }
                if (z.i === 3) {
                    for (let j = -5; j <= 5; j++) {
                        cyl(z, [j * 1.3, 1.6, -4], [.08, 3.2, .08], 'metal');
                    }
                    box(z, [0, 2, -3.9], [4, 1, .1], 'white', { tex: signTexture('EMERGENCY N9 · 120 m') });
                }
                if (z.i === 4) {
                    box(z, [-4, 1.9, -4], [5, 3.8, 7], 'wall');
                    cyl(z, [4, 7, -7], [.3, 14, .3], 'metal');
                    for (let j = 1; j <= 6; j++)
                        box(z, [4, 2 * j, -7], [3 - .3 * j, .15, .15], 'metal');
                    ball(z, [4, 14, -7], [.4, .4, .4], 'red', { glow: 1, dynamic: 'beacon' });
                    cyl(z, [4, 12.7, -7], [3, .25, 3], 'white', { r: [.5, 0, 0], dynamic: 'dish' });
                    console(z, 0, -4);
                    add(z, 'bevel', [2.7, 1.2, -2.5], [.85, 2.4, .65], [.28, .075, .025]);
                    box(z, [2.7, 1.45, -2.14], [.68, 1.7, .06], 'dark');
                    for (let i = 0; i < 9; i++)
                        box(z, [2.7, .94 + i * .055, -2.08], [.5, .018, .02], 'metal');
                    cyl(z, [2.7, 1.87, -2.08], [.28, .08, .28], 'red', { r: [Math.PI / 2, 0, 0], dynamic: 'callbutton', glow: .3 });
                    add(z, 'bevel', [3.08, 1.38, -2.05], [.16, .85, .18], 'dark', { r: [0, 0, -.08], dynamic: 'handset' });
                    for (let i = 0; i < 18; i++)
                        add(z, 'torus', [2.97, .65 - i * .022, -2.08], [.10, .10, .10], 'dark', { r: [Math.PI / 2, 0, 0] });
                    box(z, [2.7, 2.45, -2.5], [1.05, .33, .06], 'white', { tex: signTexture('RUF / NOTRUF') });
                    for (let k = 0; k < 8; k++) {
                        box(z, [-4, 1.3, -7 + k * .8], [5.3, .04, .05], 'metal');
                    }
                    box(z, [-4, 3.8, -4], [5.8, .24, 7.8], 'dark');
                    box(z, [-2.2, 1.65, -.45], [1, 1.35, .04], [.02, .04, .045]);
                    box(z, [-2.2, 1.65, -.40], [.88, 1.2, .015], 'teal', { glow: .08 });
                    for (let k = 0; k < 5; k++)
                        box(z, [-6.3, 1, -.4 - k], [.12, 2, .12], 'metal');
                    sign(z, 'N9 · HOUSE LINE / SOS', [0, 3, -7]);
                }
                return;
            }
            // Every zone is geometry, with open doorways linking neighbouring zones continuously.
            if (z.typ === 'stairs') {
                for (let j = 0; j < 16; j++) {
                    const zz = d / 2 - (j + .5) * d / 16, yy = -(j + 1) * 4 / 16;
                    box(z, [0, yy - .2, zz], [w, .4, d / 16 + .02], 'wall');
                    box(z, [-2, 1.2 + yy, zz], [.07, .08, d / 16 + .1], 'amber');
                    box(z, [2, 1.2 + yy, zz], [.07, .08, d / 16 + .1], 'amber');
                }
            }
            else
                box(z, [0, -.25, 0], [w, .5, d + 4], 'floor');
            if (z.typ !== 'stairs') {
                box(z, [-w / 2, 2.5, 0], [.4, 5, d], 'wall');
                box(z, [w / 2, 2.5, 0], [.4, 5, d], 'wall');
                box(z, [0, 5, 0], [w, .25, d], 'dark');
                door(z, -1);
                door(z, 1);
            }
            for (let zz = -d / 2 + 2; zz < d / 2; zz += 5) {
                box(z, [-w / 2 + .3, 2.9, zz], [.15, .5, 1.5], 'teal', { glow: 1 });
                box(z, [w / 2 - .3, 2.9, zz], [.15, .5, 1.5], 'amber', { glow: .8 });
                box(z, [-w / 2 + .8, .04, zz], [.1, .03, 3], 'teal', { glow: .7 });
                box(z, [w / 2 - .8, .04, zz], [.1, .03, 3], 'teal', { glow: .7 });
            }
            for (let zz = -d / 2 + 2; zz < d / 2; zz += 4) {
                box(z, [0, .012, zz], [.15, .02, 1.2], 'amber');
                box(z, [-w / 2 + .03, 2, zz], [.05, 3.8, .1], 'dark');
                box(z, [w / 2 - .03, 2, zz], [.05, 3.8, .1], 'dark');
            }
            pipe(z, -w / 2 + .7, 4.1, d);
            pipe(z, w / 2 - .7, 3.8, d);
            sign(z, raeume[z.id].name.toUpperCase());
            if (z.typ === 'lift') {
                box(z, [0, -.02, 0], [6, .2, 7], 'metal', { dynamic: 'lift' });
                for (const x of [-3, 3]) {
                    box(z, [x, 3, 0], [.15, 10, .15], 'metal');
                    cyl(z, [x, 3, -2], [.05, 10, .05], 'amber');
                }
                box(z, [2, 1.5, 2], [.4, .9, .4], 'dark');
                box(z, [2, 1.6, 2.24], [.2, .2, .04], 'teal', { glow: 1, dynamic: 'liftbutton' });
            }
            for (let zz = -d / 2 + 2; zz < d / 2; zz += 6) {
                box(z, [-w / 2 + .5, 2.4, zz], [.5, 4.8, .4], 'dark');
                box(z, [w / 2 - .5, 2.4, zz], [.5, 4.8, .4], 'dark');
                box(z, [0, 4.65, zz], [w, .25, .35], 'metal');
                for (let x of [-w / 2 + .8, w / 2 - .8])
                    for (let y of [.4, 3.8])
                        ball(z, [x, y, zz + .25], [.12, .12, .08], 'metal');
            }
            if (z.typ === 'pressure') {
                for (let j = 0; j < 8; j++) {
                    const x = -5 + (j % 4) * 3.3, zz = -4 - Math.floor(j / 4) * 4;
                    cyl(z, [x, 1.4, zz], [.7, 1.8, .7], 'metal');
                    add(z, 'torus', [x, 2.4, zz], [1, .8, 1], [.40, .065, .025], { dynamic: 'valve', slot: j });
                    for (let spoke = 0; spoke < 3; spoke++)
                        box(z, [x, 2.4, zz], [.75, .07, .07], 'metal', { r: [0, spoke * Math.PI / 3, 0], dynamic: 'valve', slot: j });
                    cyl(z, [x, 2.4, zz], [.22, .16, .22], 'metal');
                    pipe(z, x, 3, 5);
                }
                console(z, 0, 4, 'valve');
            }
            if (z.typ === 'duct') {
                for (let j = 0; j < 4; j++) {
                    box(z, [-3, 2.2, -8 + j * 5], [.3, 2.8, 2.8], 'dark');
                    for (let k = 0; k < 4; k++)
                        box(z, [-2.8, 2.2, -8 + j * 5], [.1, 2.3, .27], 'metal', { dynamic: 'fan', phase: k * Math.PI / 2, slot: j });
                }
                box(z, [2, .5, 1], [1.8, 1, 2], 'metal');
            }
            if (z.typ === 'floor') {
                for (let row = 0; row < 4; row++)
                    for (let col = 0; col < 4; col++) {
                        const slot = row * 4 + col;
                        box(z, [-4.5 + col * 3, .1, -6 + row * 3], [2.8, .15, 2.8], 'metal', { dynamic: 'tile', slot });
                        box(z, [-4.5 + col * 3, .2, -6 + row * 3], [.08, .025, 2.6], 'teal', { dynamic: 'tilelight', slot, glow: .6 });
                    }
                console(z, -4, 8);
            }
            if (z.typ === 'store') {
                for (let side of [-1, 1])
                    for (let j = 0; j < 3; j++) {
                        box(z, [side * 5, 1.8, -6 + j * 5], [2.2, 3.6, .12], 'metal');
                        for (let k = 0; k < 3; k++) {
                            box(z, [side * 5, k + 1, -6 + j * 5], [2.3, .1, 2.6], 'dark');
                            box(z, [side * 5, k + .6, -6 + j * 5], [1.8, .65, 1.6], [.39, .31, .2]);
                        }
                    }
                box(z, [2, .6, 3], [2.5, 1.2, 1.5], 'dark', { r: [0, .3, 0] });
            }
            if (z.typ === 'archive') {
                for (let j = 0; j < 5; j++) {
                    const x = -6 + j * 3;
                    box(z, [x, 2.8, -8], [2.5, 1.9, .45], 'dark');
                    box(z, [x, 2.8, -7.7], [2.2, 1.6, .05], 'teal', { glow: .35, dynamic: 'archive', slot: j });
                    cyl(z, [x, 1.3, -7.3], [.5, .1, .5], 'metal', { r: [Math.PI / 2, 0, 0], dynamic: 'reel', slot: j });
                }
                console(z, 0, 2);
                for (let j = 0; j < 6; j++)
                    box(z, [-7.8, 2, -8 + j * 3], [1.1, 4, 2.3], 'metal');
            }
            if (z.typ === 'cooling') {
                for (let x of [-2.7, 2.7]) {
                    pipe(z, x, 1.3, d, 'blue');
                    pipe(z, x, 3, d);
                    for (let j = 0; j < 10; j++)
                        ball(z, [x, 1.05, -d / 2 + j * 2.4], [.08, .13, .08], 'teal', { glow: .5, dynamic: 'drop', phase: j });
                }
            }
            if (z.typ === 'turbine') {
                for (const side of [-1, 1]) {
                    const x = side * 6;
                    cyl(z, [x, 2.3, -4], [5, 4, 5], 'dark', { r: [Math.PI / 2, 0, 0] });
                    for (let j = 0; j < 8; j++)
                        box(z, [x, 2.3, -1.7], [.3, 4.4, .25], 'metal', { dynamic: 'turbine', side, phase: j * Math.PI / 4 });
                    cyl(z, [x, 2.3, -1.4], [1.1, .5, 1.1], 'amber', { r: [Math.PI / 2, 0, 0] });
                }
                console(z, 0, 5, 'dial');
                for (let j = 0; j < 8; j++)
                    box(z, [-7 + j * 2, 4.1, -12], [.5, .18, .1], 'teal', { dynamic: 'power', slot: j, glow: .8 });
            }
            if (z.typ === 'catwalk') {
                box(z, [0, -.6, 0], [w - 1, .06, d], [.04, .18, .2], { dynamic: 'water', glow: .1 });
                box(z, [0, .1, 0], [3, .18, d], 'metal');
                for (let side of [-1, 1]) {
                    box(z, [side * 1.65, 1.2, 0], [.1, .1, d], 'amber');
                    for (let j = -12; j <= 12; j += 3)
                        box(z, [side * 1.65, .6, j], [.08, 1.3, .08], 'metal');
                }
            }
            if (z.typ === 'bridge') {
                for (let j = 0; j < 4; j++) {
                    box(z, [0, .15, -6 + j * 4], [5, .25, 3.9], 'metal', { dynamic: 'bridge', slot: 3 - j });
                    for (let side of [-1, 1])
                        box(z, [side * 2.6, 1.1, -6 + j * 4], [.1, .1, 3.9], 'teal', { dynamic: 'bridge', slot: 3 - j, glow: .5 });
                }
                console(z, -5, 7);
                box(z, [4, 2, -7], [.1, 4, 8], 'blue');
                ball(z, [5, 2, -7], [.42, .5, .42], [.5, .39, .29], { dynamic: 'nika' });
                box(z, [5, 1.3, -7], [.65, .9, .4], [.23, .33, .32]);
                for (let k of [-1, 1]) {
                    box(z, [5 + k * .19, .55, -7], [.23, .8, .25], 'dark');
                    box(z, [5 + k * .44, 1.35, -7], [.17, .7, .2], [.23, .33, .32], { r: [0, 0, k * .3] });
                }
                ball(z, [4.45, 1.2, -6.8], [.2, .3, .2], 'amber', { glow: 2, dynamic: 'nika' });
            }
            if (z.typ === 'monitors') {
                for (let j = 0; j < 8; j++) {
                    const x = -6 + (j % 4) * 4, yy = 1.6 + Math.floor(j / 4) * 2;
                    box(z, [x, yy, -7], [3.1, 1.8, .4], 'dark');
                    box(z, [x, yy, -6.76], [2.8, 1.5, .05], 'teal', { dynamic: 'monitor', slot: j, glow: .4 });
                    ball(z, [x, yy, -6.6], [.45, .6, .1], 'dark', { dynamic: 'face', slot: j });
                }
                console(z, 0, 3);
            }
            if (z.typ === 'safe') {
                box(z, [-5, .65, 0], [2.2, 1.3, 5], [.24, .3, .28]);
                box(z, [4, 1, 0], [3, 2, 2], 'dark');
                box(z, [4, 1.8, 1.03], [1, .3, .04], 'amber', { glow: .4 });
                ball(z, [0, 4, 0], [1.4, .2, 1.4], 'amber', { glow: .8 });
                sign(z, 'ABSCHIRMUNG · KEIN ECHO', [0, 3.5, -7]);
            }
            if (z.typ === 'core') {
                cyl(z, [0, .3, -5], [6, .6, 6], 'dark');
                ball(z, [0, 2.7, -5], [2.5, 2.5, 2.5], 'blue', { dynamic: 'core', glow: 1 });
                for (let k = 0; k < 3; k++)
                    for (let j = 0; j < 16; j++) {
                        const a = j * Math.PI / 8;
                        box(z, [Math.cos(a) * 2.5, 2.7 + Math.sin(a) * 2.5, -5], [.8, .12, .12], 'teal', { dynamic: 'ring', phase: a, ring: k, glow: .7 });
                    }
                console(z, -5, 5);
                console(z, 5, 5);
                for (let j = 0; j < 8; j++)
                    cyl(z, [-7 + j * 2, 1, -11], [.35, 2, .35], 'amber', { dynamic: 'reference', slot: j, glow: .2 });
            }
            if (z.typ === 'exit') {
                for (let j = 0; j < 18; j++) {
                    box(z, [-1, 2 + j * .4, -6], [.1, .4, .12], 'metal');
                    box(z, [1, 2 + j * .4, -6], [.1, .4, .12], 'metal');
                    box(z, [0, 2 + j * .4, -6], [2, .08, .12], 'amber');
                }
                box(z, [0, 7, -6], [3, .1, 3], 'white', { glow: 1 });
            }
            // In-world evidence objects are spatially anchored and approached, not image hotspots.
            for (let j = 0; j < 2; j++) {
                const x = (j ? 1 : -1) * (w / 2 - 2), zz = j ? d / 2 - 4 : -d / 2 + 5;
                box(z, [x, .5, zz], [1.3, 1, 1], 'dark');
                box(z, [x, 1.1, zz], [1.1, .07, .8], 'white', { dynamic: 'evidence', slot: j });
            }
        });
        // Connectors have real length and geometry between doors, with floor level matching the next zone.
        for (let i = 4; i < 19; i++) {
            const a = zones[i], b = zones[i + 1], zz = a.z - a.d / 2 - 2;
            const floorY = i === 5 ? -4 : b.y;
            objs.push({ zone: i, shape: 'cube', p: [0, floorY - .2, zz], s: [4.4, .4, 4.2], c: COL.floor, r: [0, 0, 0], glow: 0 });
            for (let x of [-2.2, 2.2])
                objs.push({ zone: i, shape: 'cube', p: [x, floorY + 2, zz], s: [.15, 4, 4.2], c: COL.dark, r: [0, 0, 0], glow: 0 });
        }
        const particleVS = shader(gl.VERTEX_SHADER, `attribute vec3 aPos;uniform mat4 uView,uProjection;uniform float uSize;void main(){vec4 p=uView*vec4(aPos,1.);gl_Position=uProjection*p;gl_PointSize=clamp(uSize*180./max(1.,-p.z),1.,12.);}`);
        const particleFS = shader(gl.FRAGMENT_SHADER, `precision mediump float;uniform vec3 uColor;void main(){float a=1.-smoothstep(.05,.5,length(gl_PointCoord-vec2(.5)));gl_FragColor=vec4(uColor,a*.19);}`);
        const particleProgram = gl.createProgram();
        gl.attachShader(particleProgram, particleVS);
        gl.attachShader(particleProgram, particleFS);
        gl.linkProgram(particleProgram);
        const particleBuffer = gl.createBuffer();
        buffers.push(particleBuffer);
        const PA = gl.getAttribLocation(particleProgram, 'aPos'), PU = Object.fromEntries(['View', 'Projection', 'Size', 'Color'].map(k => [k, gl.getUniformLocation(particleProgram, 'u' + k)]));
        function particles(room, outside) {
            const a = [];
            for (let i = 0; i < 70; i++) {
                const x = Math.sin(i * 12.98 + t * (outside ? .09 : .015)) * room.w * .48, y = room.y + ((i * .718 + t * (outside ? .07 : .025)) % 4.5), zz = room.z + Math.cos(i * 8.233 + t * .017) * room.d * .5;
                a.push(x, y, zz);
            }
            gl.useProgram(particleProgram);
            gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW);
            attrs.forEach(k => gl.disableVertexAttribArray(k));
            gl.enableVertexAttribArray(PA);
            gl.vertexAttribPointer(PA, 3, gl.FLOAT, false, 12, 0);
            gl.uniformMatrix4fv(PU.View, false, new Float32Array(view));
            gl.uniformMatrix4fv(PU.Projection, false, new Float32Array(projection));
            gl.uniform1f(PU.Size, outside ? .12 : .07);
            gl.uniform3fv(PU.Color, outside ? [.85, .64, .36] : [.4, .74, .72]);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            gl.depthMask(false);
            gl.drawArrays(gl.POINTS, 0, 70);
            gl.depthMask(true);
            gl.disable(gl.BLEND);
            gl.disableVertexAttribArray(PA);
            attrs.forEach(k => gl.enableVertexAttribArray(k));
        }
        const depthVS = shader(gl.VERTEX_SHADER, `attribute vec3 aPos;uniform mat4 uModel,uLightView;void main(){gl_Position=uLightView*uModel*vec4(aPos,1.);}`), depthFS = shader(gl.FRAGMENT_SHADER, `precision highp float;void main(){vec4 v=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));v-=v.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=v;}`);
        const depthProgram = gl.createProgram();
        gl.attachShader(depthProgram, depthVS);
        gl.attachShader(depthProgram, depthFS);
        gl.linkProgram(depthProgram);
        const DA = gl.getAttribLocation(depthProgram, 'aPos'), DU = { model: gl.getUniformLocation(depthProgram, 'uModel'), light: gl.getUniformLocation(depthProgram, 'uLightView') };
        const shadowFbo = gl.createFramebuffer(), shadowTex = gl.createTexture(), shadowDepth = gl.createRenderbuffer();
        textures.push(shadowTex);
        gl.bindTexture(gl.TEXTURE_2D, shadowTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shadowTex, 0);
        gl.bindRenderbuffer(gl.RENDERBUFFER, shadowDepth);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 1024, 1024);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, shadowDepth);
        const shadows = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        const postVS = shader(gl.VERTEX_SHADER, `attribute vec2 aPos;varying vec2 vUV;void main(){vUV=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}`), postFS = shader(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 vUV;uniform sampler2D uScene;uniform vec2 uSize;uniform float uTime;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(uScene,vUV).rgb,b=vec3(0.);for(int i=-2;i<=2;i++){vec2 o=vec2(float(i))*3./uSize;b+=max(vec3(0.),texture2D(uScene,vUV+vec2(o.x,0.)).rgb-.72)+max(vec3(0.),texture2D(uScene,vUV+vec2(0.,o.y)).rgb-.72);}c=aces(c*.86+b*.055);c=pow(c,vec3(.4545));float v=1.-.26*pow(length((vUV-.5)*vec2(1.,.75)),1.6);gl_FragColor=vec4(c*v,1.);}`);
        const postProgram = gl.createProgram();
        gl.attachShader(postProgram, postVS);
        gl.attachShader(postProgram, postFS);
        gl.linkProgram(postProgram);
        const postA = gl.getAttribLocation(postProgram, 'aPos'), postU = { scene: gl.getUniformLocation(postProgram, 'uScene'), size: gl.getUniformLocation(postProgram, 'uSize') }, postBuffer = gl.createBuffer();
        buffers.push(postBuffer);
        gl.bindBuffer(gl.ARRAY_BUFFER, postBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
        const colorFbo = gl.createFramebuffer(), colorTex = gl.createTexture(), colorDepth = gl.createRenderbuffer();
        textures.push(colorTex);
        let colorSize = [0, 0], postReady = false;
        function colorTarget() { if (canvas.width !== colorSize[0] || canvas.height !== colorSize[1]) {
            colorSize = [canvas.width, canvas.height];
            gl.bindTexture(gl.TEXTURE_2D, colorTex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ...colorSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.bindRenderbuffer(gl.RENDERBUFFER, colorDepth);
            gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, ...colorSize);
            gl.bindFramebuffer(gl.FRAMEBUFFER, colorFbo);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, colorDepth);
            postReady = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        } gl.bindFramebuffer(gl.FRAMEBUFFER, postReady ? colorFbo : null); }
        function finishFrame() { if (!postReady)
            return; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(postProgram); gl.disable(gl.DEPTH_TEST); for (let i = 0; i < 8; i++)
            gl.disableVertexAttribArray(i); gl.enableVertexAttribArray(postA); gl.bindBuffer(gl.ARRAY_BUFFER, postBuffer); gl.vertexAttribPointer(postA, 2, gl.FLOAT, false, 8, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, colorTex); gl.uniform1i(postU.scene, 0); gl.uniform2f(postU.size, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.enable(gl.DEPTH_TEST); attrs.forEach(k => gl.enableVertexAttribArray(k)); }
        let lightMatrix = M.id();
        function shadowPass(list) {
            if (!shadows)
                return;
            gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
            gl.viewport(0, 0, 1024, 1024);
            gl.clearColor(1, 1, 1, 1);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.useProgram(depthProgram);
            for (let i = 0; i < 8; i++)
                gl.disableVertexAttribArray(i);
            gl.enableVertexAttribArray(DA);
            gl.uniformMatrix4fv(DU.light, false, new Float32Array(lightMatrix));
            for (const o of list) {
                if (o.glow > .8 || o.dynamic === 'water' || o.dynamic === 'screen' || o.dynamic === 'core' || o.dynamic === 'ring')
                    continue;
                const b = mesh[o.shape];
                gl.bindBuffer(gl.ARRAY_BUFFER, b.b);
                gl.vertexAttribPointer(DA, 3, gl.FLOAT, false, 32, 0);
                gl.uniformMatrix4fv(DU.model, false, new Float32Array((o.frameModel || M.model(o.p, o.s, o.r))));
                gl.drawArrays(gl.TRIANGLES, 0, b.n);
            }
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, canvas.width, canvas.height);
            attrs.forEach(k => gl.enableVertexAttribArray(k));
        }
        const scenic = null;
        let lastMesh = null;
        function drawObj(o, dt) {
            let p = o.p.slice(), r = o.r.slice(), s = o.s.slice(), color = o.c, glow = o.glow || 0;
            const zone = zones[o.zone], value = Object.values(physical).reduce((a, b) => a + b, 0) / Math.max(1, Object.keys(physical).length), has = done[['funk', 'schleuse', 'gang', 'echo', 'strom', 'anker', 'zeugen', 'nullpunkt'][stage]], cin = film?.effect;
            switch (o.dynamic) {
                case 'lift':
                    p[1] += 10 * (1 - liftTravel);
                    break;
                case 'liftbutton':
                    p[1] += 10 * (1 - liftTravel);
                    break;
                case 'door': {
                    const open = (o.side < 0 ? o.zone < unlocked : o.zone <= unlocked) && (Math.abs(camera.p[2] - p[2]) < 10 || t < doorUntil);
                    o.open = lerp(o.open || 0, open ? 1 : 0, Math.min(1, dt * 2.7));
                    p[0] += o.half * o.open * 2;
                    break;
                }
                case 'doorlight':
                    color = (o.side < 0 ? o.zone < unlocked : o.zone <= unlocked) ? COL.teal : COL.red;
                    break;
                case 'callbutton':
                    p[2] -= physical.local * .04;
                    glow = .2 + (monitorData.status === 'RUF LÄUFT' ? .9 : .1);
                    break;
                case 'handset':
                    r[2] += (monitorData.status === 'RUF LÄUFT' ? Math.sin(t * 23) * .015 : 0);
                    break;
                case 'hazard':
                    glow = Math.sin(t * 5) > 0 ? 1 : .05;
                    break;
                case 'beacon':
                    glow = Math.sin(t * 2) > 0 ? 1 : .05;
                    break;
                case 'dish':
                    r[1] = (done.funk || cin === 'funk' || cin === 'strom') ? Math.sin(t * .3) * .5 : 0;
                    break;
                case 'van': break;
                case 'windshield':
                    if (film?.bild === 'cockpit' || film?.bild === 'bremsen')
                        return;
                    break;
                case 'wheel':
                    if (o.flat || o.front && film?.bild === 'bremsen') {
                        const f = o.flat ? 1 : clamp((film.progress - .25) * 3, 0, 1);
                        s[0] *= 1 - f * .28;
                        p[1] -= f * .16;
                    }
                    r[1] += film?.room === 'strasse' ? t * 8 : 0;
                    break;
                case 'screen':
                    glow = .7 + Math.sin(t * 3) * .03;
                    color = t - errorAt < 1 ? COL.red : COL.white;
                    break;
                case 'valve':
                    o.angle = lerp(o.angle || 0, (valuesByRole[o.slot] || 0) * Math.PI * 2, Math.min(1, dt * 9));
                    r[1] += o.angle + o.slot * .2;
                    break;
                case 'panel':
                    o.angle = lerp(o.angle || 0, value * Math.PI * 2, Math.min(1, dt * 9));
                    r[1] += o.angle;
                    break;
                case 'dial':
                    r[1] += value * Math.PI * 2;
                    break;
                case 'fan':
                    r[0] = t * (done.strom ? 3 : .25) + o.phase;
                    break;
                case 'turbine':
                    o.speed = lerp(o.speed || 0, done.strom ? 4 : 0, Math.min(1, dt * .7));
                    o.spin = (o.spin || 0) + o.speed * dt * o.side;
                    r[2] = o.phase + o.spin + value * .4;
                    break;
                case 'power':
                    glow = done.strom ? 1 : .08 + value * .5;
                    break;
                case 'tile':
                    if (!done.gang) {
                        p[1] += Math.sin(t * .5 + o.slot) * .04;
                    }
                    break;
                case 'tilelight':
                    color = (callback?.path || []).includes(o.slot) ? COL.amber : done.gang ? COL.teal : COL.blue;
                    break;
                case 'reel':
                    r[2] = t * .7 + o.slot;
                    break;
                case 'archive':
                    glow = .3 + Math.sin(t * 3 + o.slot) * .1;
                    color = COL[['teal', 'amber', 'blue', 'teal', 'amber'][o.slot]];
                    break;
                case 'drop':
                    p[1] -= ((t + o.phase) * .7) % 1.3;
                    break;
                case 'water':
                    p[1] += .04 * Math.sin(t);
                    glow = .1 + .05 * Math.sin(t * 2);
                    break;
                case 'bridge': {
                    const n = done.anker ? 4 : impulse;
                    o.deploy = lerp(o.deploy || 0, o.slot < n ? 1 : 0, Math.min(1, dt * 1.6));
                    p[0] += (1 - o.deploy) * 4;
                    break;
                }
                case 'monitor':
                    glow = .4 + Math.sin(t * 6 + o.slot) * .06;
                    if (done.zeugen && o.slot !== callback?.channel)
                        glow = .03;
                    break;
                case 'face':
                    p[0] += .08 * Math.sin(t * (o.slot + 1) * .3);
                    break;
                case 'nika':
                    p[1] += .04 * Math.sin(t * 1.8);
                    break;
                case 'core': {
                    const k = .94 + Math.sin(t * 1.4) * .06;
                    s = s.map(v => v * k);
                    glow = 1 + value * .7;
                    break;
                }
                case 'ring': {
                    const a = o.phase + t * (o.ring % 2 ? -.4 : .3);
                    p[0] = Math.cos(a) * 2.5;
                    p[1] = zone.y + 2.7 + Math.sin(a) * 2.5 * Math.cos(o.ring);
                    p[2] = zone.z - 5 + Math.sin(a) * 2.5 * Math.sin(o.ring);
                    r[2] = a;
                    glow = .7 + value * .4;
                    break;
                }
                case 'reference':
                    glow = Object.keys(peers).length > o.slot ? .9 : .1;
                    break;
                case 'evidence':
                    glow = .05 + .05 * Math.sin(t * 2);
                    break;
            }
            if (o.vehicle && film?.room === 'strasse')
                p[2] += (1 - ease(film.progress)) * 12;
            const b = mesh[o.shape];
            if (lastMesh !== b) {
                gl.bindBuffer(gl.ARRAY_BUFFER, b.b);
                gl.vertexAttribPointer(attrs[0], 3, gl.FLOAT, false, 32, 0);
                gl.vertexAttribPointer(attrs[1], 3, gl.FLOAT, false, 32, 12);
                gl.vertexAttribPointer(attrs[2], 2, gl.FLOAT, false, 32, 24);
                lastMesh = b;
            }
            const changing = !!o.dynamic || o.vehicle && film?.room === 'strasse';
            let model = o.cachedModel, normal = o.cachedNormal;
            if (changing || !model) {
                model = M.model(p, s, r);
                const rot = M.model([0, 0, 0], s.map(x => 1 / (x || .001)), r);
                normal = [rot[0], rot[1], rot[2], rot[4], rot[5], rot[6], rot[8], rot[9], rot[10]];
                if (!changing) {
                    o.cachedModel = model;
                    o.cachedNormal = normal;
                }
            }
            o.frameModel = model;
            gl.uniformMatrix4fv(U.Model, false, new Float32Array(model));
            gl.uniformMatrix3fv(U.Normal, false, new Float32Array(normal));
            gl.uniform3fv(U.Color, color);
            gl.uniform1f(U.Glow, glow);
            gl.uniform1f(U.Tex, o.tex ? 1 : 0);
            gl.uniform1f(U.Material, materialReady && !o.tex ? o.material || 0 : 0);
            gl.bindTexture(gl.TEXTURE_2D, o.tex || white);
            gl.drawArrays(gl.TRIANGLES, 0, b.n);
        }
        function floorAt(z, zz) {
            if (z.i === 5)
                return -4 * clamp((z.z + z.d / 2 - zz) / z.d, 0, 1);
            if (z.i === 6)
                return -4 - 10 * liftTravel;
            return z.y;
        }
        function zoneAt(zz) {
            let best = zones[0], dist = Infinity;
            for (const z of zones) {
                const d = Math.abs(zz - z.z);
                if (d < dist) {
                    dist = d;
                    best = z;
                }
            }
            return best;
        }
        function walk(dx, dz, dt) {
            const old = camera.p.slice(), proposed = [old[0] + dx, old[1], old[2] + dz], zone = zoneAt(proposed[2]);
            if (zone.i > unlocked || zone.i < 0)
                return false;
            const previousZone = zoneAt(old[2]);
            if (previousZone.i >= unlocked && proposed[2] < previousZone.z - previousZone.d / 2 + 1)
                return false;
            if (previousZone.i === 6) {
                liftTarget = dz > 0 ? 0 : 1;
                if ((dz < 0 && liftTravel < .98 && proposed[2] < previousZone.z + 2) || (dz > 0 && liftTravel > .02 && proposed[2] > previousZone.z + 5))
                    return false;
            }
            const z = zoneAt(old[2]), inDoor = Math.abs(old[2] - z.z) > z.d / 2 - 1;
            const maxX = inDoor ? 1.55 : (z.i < 5 ? z.w / 2 : z.w / 2 - .65);
            proposed[0] = clamp(proposed[0], -maxX, maxX);
            if (zone.i >= 7)
                for (const b of hitboxes.filter(b => b.zone === zone.i))
                    if (Math.hypot(proposed[0] - b.x, proposed[2] - b.z) < b.r)
                        return false;
            camera.p = [proposed[0], lerp(old[1], floorAt(zone, proposed[2]) + 1.7, Math.min(1, dt * 12)), proposed[2]];
            if (current !== zone.id) {
                current = zone.id;
                beiOrt(current);
            }
            if (t - lastStep > .48) {
                lastStep = t;
                beiSchritt(current);
            }
            return true;
        }
        function points() {
            const z = zmap[current], a = [];
            if (z.i > 0)
                a.push({ id: 'vorher', label: '← ' + raeume[ids[z.i - 1]].name, p: [0, floorAt(z, z.z + z.d / 2 - 2) + 1.4, z.z + z.d / 2 - 2], art: 'weg', ziel: ids[z.i - 1] });
            if (z.i < 19)
                a.push({ id: 'nachher', label: z.i < unlocked ? raeume[ids[z.i + 1]].name + ' →' : 'Verriegelt · gemeinsames System freigeben', p: [0, floorAt(z, z.z - z.d / 2 + 2) + 1.4, z.z - z.d / 2 + 2], art: 'weg', ziel: ids[z.i + 1], locked: z.i >= unlocked });
            if ([4, 7, 9, 11, 13, 15, 16, 18].includes(z.i))
                a.push({ id: 'geraet', label: 'Bedienplatz · ' + raeume[current].name, p: [z.i === 9 ? -4 : z.i === 15 ? -5 : 0, z.y + 1.7, z.z + (z.i === 4 ? -4 : z.i === 7 ? 4 : z.i === 9 ? 8 : z.i === 11 ? 2 : z.i === 13 ? 5 : z.i === 15 ? 7 : z.i === 16 ? 3 : 5)], art: 'geraet' });
            for (let j = 0; j < 2; j++)
                a.push({ id: 'fund' + j, label: j ? 'Untersuchen · Beobachtung' : 'Untersuchen · Stationsspur', p: [(j ? 1 : -1) * (z.w / 2 - 2), z.y + 1.5, z.z + (j ? z.d / 2 - 4 : -z.d / 2 + 5)], art: 'fund', index: j });
            if (z.i === 6)
                a.push({ id: 'lift', label: 'Lift absenken', p: [2, floorAt(z, z.z) + 1.6, z.z + 2.24], art: 'lift' });
            return a;
        }
        function updatePips() { const combined = M.mul(projection, view); ui.pips = points().map(a => { const dist = Math.hypot(a.p[0] - camera.p[0], a.p[2] - camera.p[2]); const q = M.project(a.p, combined); return { ...a, dist, screen: q && Math.abs(q[0]) < .95 && Math.abs(q[1]) < .9 && q[2] < 1 ? [q[0] * 50 + 50, 50 - q[1] * 50] : null }; }); ui.nearest = ui.pips.filter(p => p.dist < 4.2 && !p.locked).sort((a, b) => a.dist - b.dist)[0] || null; ui.location = current; const control = points().find(p => p.art === 'geraet'); if (control) {
            const q = M.project([control.p[0], control.p[1] + .15, control.p[2] - .3], combined);
            ui.instrument = q ? { x: q[0] * 50 + 50, y: 50 - q[1] * 50 } : null;
        } beiAktion(ui); }
        let lastPips = 0;
        function tick(now) {
            if (dead || lost)
                return;
            raf = requestAnimationFrame(tick);
            if (hidden)
                return;
            const dt = clamp((now - prev) / 1000, 0, .05);
            prev = now;
            if (!paused) {
                t += dt;
                if (doorEnd && t >= doorEnd.at) {
                    const f = doorEnd.f;
                    doorEnd = null;
                    f?.();
                }
                liftTravel = lerp(liftTravel, liftTarget, Math.min(1, dt * .7));
                if (!film && zoneAt(camera.p[2]).i === 6)
                    camera.p[1] = floorAt(zmap.lift, camera.p[2]) + 1.7;
            }
            const rect = container.getBoundingClientRect(), width = Math.max(2, Math.floor(rect.width || 800)), height = Math.max(2, Math.floor(rect.height || 600)), dpr = Math.min(window.devicePixelRatio || 1, 1.6);
            if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
                canvas.width = Math.floor(width * dpr);
                canvas.height = Math.floor(height * dpr);
                gl.viewport(0, 0, canvas.width, canvas.height);
            }
            if (flight) {
                const f = flight;
                f.progress = clamp((now - f.start) / f.ms, 0, 1);
                const k = reduced ? 1 : ease(f.progress);
                camera.p = f.from.map((v, i) => lerp(v, f.to[i], k));
                view = M.look(camera.p, f.target);
                if (f.progress >= 1 || reduced) {
                    const dx = f.target[0] - camera.p[0], dy = f.target[1] - camera.p[1], dz = f.target[2] - camera.p[2];
                    camera.yaw = Math.atan2(-dx, -dz);
                    camera.pitch = Math.atan2(dy, Math.hypot(dx, dz));
                    flight = null;
                    f.end?.();
                }
            }
            else if (film) {
                const f = film;
                f.progress = clamp(((paused ? (f.pauseAt || now) : now) - f.start - f.delay) / f.ms, 0, 1);
                const k = reduced ? 0 : ease(f.progress);
                camera.p = f.from.map((v, i) => lerp(v, f.to[i], k));
                let target = f.target.slice();
                if (['cockpit', 'bremsen', 'rad'].includes(f.bild)) {
                    const travel = (1 - ease(f.progress)) * 12;
                    camera.p[2] += travel;
                    target[2] += travel;
                }
                if (f.bild === 'bremsen' && !reduced) {
                    const j = Math.sin(f.progress * 90) * Math.exp(-Math.abs(f.progress - .25) * 22);
                    camera.p[0] += j * .055;
                    camera.p[1] += j * .035;
                }
                view = M.look(camera.p, target);
            }
            else {
                if (!paused && active) {
                    const speed = keys.has('Shift') ? 5 : 3.1;
                    let x = (keys.has('d') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('a') || keys.has('ArrowLeft') ? 1 : 0), z = (keys.has('s') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('w') || keys.has('ArrowUp') ? 1 : 0);
                    if (guide) {
                        const dest = guide.dest, dx = dest[0] - camera.p[0], dz = dest[2] - camera.p[2], dist = Math.hypot(dx, dz);
                        if (dist < .3) {
                            const f = guide.end;
                            guide = null;
                            f?.();
                        }
                        else {
                            x = dx / dist;
                            z = dz / dist;
                            const desired = Math.atan2(-x, -z), delta = Math.atan2(Math.sin(desired - camera.yaw), Math.cos(desired - camera.yaw));
                            camera.yaw += delta * Math.min(1, dt * 7);
                            walk(x * dt * 4, z * dt * 4, dt);
                            x = 0;
                            z = 0;
                        }
                    }
                    else if (x || z) {
                        const norm = Math.hypot(x, z);
                        x /= norm;
                        z /= norm;
                        walk((x * Math.cos(camera.yaw) + z * Math.sin(camera.yaw)) * speed * dt, (-x * Math.sin(camera.yaw) + z * Math.cos(camera.yaw)) * speed * dt, dt);
                    }
                }
                const target = [camera.p[0] - Math.sin(camera.yaw) * Math.cos(camera.pitch), camera.p[1] + Math.sin(camera.pitch), camera.p[2] - Math.cos(camera.yaw) * Math.cos(camera.pitch)];
                view = M.look(camera.p, target);
            }
            const activeRoom = zmap[film?.room || current] || zoneAt(camera.p[2]), outside = activeRoom.i < 5, fog = outside ? [.16, .105, .075] : [.009, .019, .025];
            const visible = objs.filter(o => (outside ? o.zone === activeRoom.i : Math.abs(o.zone - activeRoom.i) <= 1 && o.zone >= 5) && Math.abs(o.p[2] - camera.p[2]) < 130);
            const lightPos = [outside ? -15 : -3, activeRoom.y + (outside ? 24 : 4.2), activeRoom.z + (outside ? 6 : 5)];
            lightMatrix = M.mul(M.perspective(outside ? 1.6 : 1.8, 1, .5, 90), M.look(lightPos, [0, activeRoom.y, activeRoom.z - 4]));
            shadowPass(visible);
            colorTarget();
            updateMonitor();
            projection = M.perspective(Math.PI / 3, canvas.width / canvas.height, .08, 180);
            gl.clearColor(...fog, 1);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.useProgram(program);
            gl.uniformMatrix4fv(U.View, false, new Float32Array(view));
            gl.uniformMatrix4fv(U.Projection, false, new Float32Array(projection));
            gl.uniform3fv(U.Eye, camera.p);
            gl.uniform3fv(U.Fog, fog);
            const room = activeRoom;
            gl.uniform3fv(U.Light, lightPos);
            gl.uniformMatrix4fv(U.ShadowMatrix, false, new Float32Array(lightMatrix));
            gl.uniform1i(U.ShadowMap, 2);
            gl.uniform1f(U.HasShadow, shadows ? 1 : 0);
            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D, shadowTex);
            gl.activeTexture(gl.TEXTURE0);
            gl.uniform3fv(U.Lamp, [camera.p[0], camera.p[1] + .3, camera.p[2] - 3]);
            gl.uniform1f(U.Outside, outside ? 1 : 0);
            gl.uniform1f(U.Time, t);
            gl.uniform1i(U.Map, 0);
            gl.uniform1i(U.Albedo, 1);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, albedo);
            gl.activeTexture(gl.TEXTURE0);
            lastMesh = null;
            gl.uniform1f(U.Sky, outside ? 1 : 0);
            if (outside) {
                gl.depthMask(false);
                drawObj({ zone: room.i, shape: 'sphere', p: camera.p, s: [220, 220, 220], c: COL.white, r: [0, 0, 0] }, dt);
                gl.depthMask(true);
            }
            gl.uniform1f(U.Sky, 0);
            for (const o of visible)
                drawObj(o, dt);
            particles(room, outside);
            finishFrame();
            if (t - lastPips > .1 && !film) {
                lastPips = t;
                updatePips();
            }
        }
        // A guided scene, not a first-person control scheme. No drag camera or WASD required.
        function keydown(e) {
            if (!active || paused || film || flight || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey)
                return;
            if (e.key.toLowerCase() === 'e') {
                e.preventDefault();
                activate(ui.nearest);
            }
        }
        function keyup(e) { keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); }
        function down() { }
        function move() { }
        function up() { drag = null; }
        function visibility() { hidden = document.hidden; keys.clear(); prev = performance.now(); }
        function activate(a) {
            if (!a || a.locked)
                return;
            if (a.art === 'weg') {
                beiAktion({ ...ui, ausloesen: a });
                return;
            }
            if (a.art === 'lift') {
                liftTarget = liftTravel > .5 ? 0 : 1;
                reaction(1);
                return beiSchritt('lift');
            }
            beiAktion({ ...ui, ausloesen: a });
        }
        function guideTo(id, end) {
            const z = zmap[id];
            if (!z || z.i > unlocked)
                return false;
            keys.clear();
            const from = zoneAt(camera.p[2]), direction = z.i >= from.i ? -1 : 1, way = [];
            // Door centre waypoints keep assisted movement inside the real collision corridor.
            for (let i = from.i; direction < 0 ? i < z.i : i > z.i; i -= direction) {
                const a = zones[i], entry = i === from.i ? camera.p[2] : a.z - direction * (a.d / 2 - 3), exit = a.z + direction * (a.d / 2 - 3);
                way.push([3, a.y + 1.7, entry], [3, a.y + 1.7, exit], [0, a.y + 1.7, exit], [0, a.y + 1.7, a.z + direction * (a.d / 2 + 2)]);
                const next = zones[i - direction];
                way.push([0, next.y + 1.7, next.z - direction * (next.d / 2 - 3)]);
            }
            const devices = { mast: [0, -4], schleuse: [0, 4], gang: [-4, 8], archiv: [0, 2], turbine: [0, 5], quarantaene: [-5, 7], beobachtung: [0, 3], kern: [-5, 5] };
            const dest = end ? devices[id] : null;
            way.push(dest ? [dest[0], z.y + 1.7, z.z + dest[1] + 3] : [0, z.y + 1.7, z.z + z.d / 2 - 4]);
            const next = () => {
                const dest = way.shift();
                if (dest)
                    guide = { dest, end: next };
                else
                    end?.();
            };
            next();
            return true;
        }
        function reaction(value, bad = false, detail = {}) {
            physical.local = clamp(value, 0, 1);
            callback = { ...callback, ...detail };
            if (Number.isInteger(detail.role))
                valuesByRole[detail.role] = clamp(value, 0, 1);
            if (bad)
                errorAt = t;
            else
                flashAt = t;
        }
        function regie(shot, progress = 0) {
            deviceFocus = false;
            flight = null;
            guide = null;
            const z = zmap[shot.ort] || zmap.mast, yy = z.y;
            let from = [-z.w * .25, yy + 2.5, z.z + z.d * .25], to = [z.w * .15, yy + 1.9, z.z + z.d * .12], target = [0, yy + 1.5, z.z - z.d * .15];
            if (shot.bild === 'fahrt') {
                from = [1, 2, z.z + 12];
                to = [1, 1.9, z.z - 9];
                target = [0, 1, z.z - 22];
            }
            if (shot.bild === 'reifen') {
                from = [-3, 1.4, z.z + 1];
                to = [1.5, .7, z.z - 5];
                target = [3, .8, z.z - 6];
            }
            if (shot.bild === 'van') {
                from = [-3, 2, z.z + 8];
                to = [.4, 1.5, z.z + 5];
                target = [3, 1.5, z.z + 2];
            }
            if (shot.bild === 'tor') {
                from = [-3, 1.8, z.z + 7];
                to = [0, 1.8, z.z];
                target = [0, 2, z.z - 4];
            }
            if (shot.bild === 'mast') {
                from = [-6, 2, z.z + 5];
                to = [-3, 4, z.z + 1];
                target = [4, 8, z.z - 7];
            }
            if (shot.bild === 'abstieg') {
                from = [0, 6, z.z + 4];
                to = [0, -10, z.z + 1];
                target = [0, -10, z.z - 6];
            }
            if (shot.bild === 'pult') {
                from = [-3, 2, z.z + 1];
                to = [0, 1.8, z.z - .6];
                target = [0, 1.7, z.z - 4];
            }
            if (shot.bild === 'rotor') {
                from = [-2, yy + 2, z.z + 4];
                to = [1, yy + 2.8, z.z + 1];
                target = [6, yy + 2.3, z.z - 3];
            }
            if (shot.bild === 'monitor') {
                from = [-3, yy + 2, z.z];
                to = [2, yy + 2.5, z.z - 2];
                target = [0, yy + 2.7, z.z - 7];
            }
            if (shot.bild === 'kern') {
                from = [-6, yy + 2, z.z + 3];
                to = [3, yy + 3, z.z + 1];
                target = [0, yy + 2.7, z.z - 5];
            }
            if (shot.bild === 'cockpit' || shot.bild === 'bremsen') {
                from = [3, 2.10, z.z - 6.8];
                to = [3, 2.08, z.z - 6.8];
                target = [3, 1.9, z.z - 30];
            }
            if (shot.bild === 'rad') {
                from = [-.2, .65, z.z - 3.5];
                to = [.4, .48, z.z - 5.3];
                target = [1.6, .6, z.z - 7.65];
            }
            if (shot.bild === 'umleitung') {
                from = [-3, 1.4, z.z - 8];
                to = [-.5, 1.7, z.z - 13];
                target = [0, 1, z.z - z.d / 2 + 1];
            }
            if (shot.bild === 'aussteigen') {
                from = [-1.5, 1.6, z.z + 6.5];
                to = [.4, 1.2, z.z + 4.8];
                target = [3, 1, z.z + 2];
            }
            if (shot.bild === 'titel') {
                from = [-3, 1.9, z.z + 7];
                to = [-2.4, 1.9, z.z + 6];
                target = [3, 1.2, z.z + 1];
            }
            if (shot.bild === 'ruf') {
                from = [3.9, 1.9, z.z + .3];
                to = [3.6, 1.83, z.z - .2];
                target = [2.7, 1.7, z.z - 2.2];
            }
            film = { room: shot.ort, bild: shot.bild, effect: shot.effekt, from, to, target, start: performance.now() - (progress * (shot.dauer || 9) * 1000), ms: (shot.dauer || 9) * 1000, delay: 0, progress };
        }
        function overview(id) { const z = zmap[id], y = z.y; const poses = { mast: { p: [6, 2.3, z.z + 5.8], target: [.8, 1.7, z.z - 3.5] }, pannenplatz: { p: [-2, 1.9, z.z + 6.5], target: [3, 1.1, z.z + 1] }, umleitung: { p: [-3, 1.6, z.z + 8], target: [0, 1.1, z.z - 10] }, strasse: { p: [-2, 1.3, z.z + 4], target: [3, .7, z.z - 6] }, zugang: { p: [-2, 1.7, z.z + 5], target: [0, 2, z.z - 4] } }; return poses[id] || { p: [-2, y + 2, z.z + z.d / 2 - 2], target: [0, y + 1.7, z.z - 3] }; }
        function fly(to, target, end, ms = 1200) { keys.clear(); guide = null; flight = { from: camera.p.slice(), to, target, start: performance.now(), ms, end }; }
        function switchRoom(id, end) {
            if (!zmap[id] || zmap[id].i > unlocked)
                return false;
            const z = zmap[id], pose = overview(id);
            current = id;
            deviceFocus = false;
            film = null;
            camera.p = [pose.p[0] - .5, pose.p[1] + .3, pose.p[2] + .8];
            beiOrt(id);
            fly(pose.p, pose.target, end, 1500);
            return true;
        }
        function contextLost(e) {
            e.preventDefault();
            lost = true;
            if (raf !== null)
                cancelAnimationFrame(raf);
            beiStatus('3D-Kontext unterbrochen. Bitte verbinde diesen Spielerplatz erneut; der Host behält die Rolle.');
        }
        canvas.addEventListener('webglcontextlost', contextLost);
        canvas.addEventListener('pointerdown', down);
        canvas.addEventListener('pointermove', move);
        canvas.addEventListener('pointerup', up);
        canvas.addEventListener('pointercancel', up);
        document.addEventListener('keydown', keydown);
        document.addEventListener('keyup', keyup);
        document.addEventListener('visibilitychange', visibility);
        window.addEventListener('blur', up);
        raf = requestAnimationFrame(tick);
        beiStatus('');
        return {
            canvas, verfuegbar: true, anzeige(d) { monitorData = { ...monitorData, ...d }; monitorAt = -9; },
            stand(a, geloest) {
                stage = a.stage;
                done = geloest || {};
                unlocked = Math.max(4, ...(a.freigegeben || []).map(id => zmap[id]?.i || 0));
                peers = Object.fromEntries((a.roster || []).map(p => [p.id, p]));
                physical = { ...physical, ...a.geraet };
                (a.roster || []).forEach((p, i) => {
                    if (Number.isFinite(a.geraet?.[p.id]))
                        valuesByRole[i] = a.geraet[p.id];
                });
                impulse = a.gruppen?.[0]?.impuls || 0;
            },
            ort(id) {
                if (!zmap[id])
                    return;
                const z = zmap[id];
                current = id;
                deviceFocus = false;
                const pose = overview(id);
                camera.p = pose.p;
                camera.yaw = 0;
                camera.pitch = 0;
                guide = null;
                flight = null;
            },
            kamera: () => ({ p: camera.p.slice(), yaw: camera.yaw, pitch: camera.pitch }),
            regie, regieEnde() { film = null; prev = performance.now(); },
            pause(v) {
                if (film) {
                    if (v && !paused)
                        film.pauseAt = performance.now();
                    if (!v && paused && film.pauseAt)
                        film.start += performance.now() - film.pauseAt;
                }
                paused = v;
                keys.clear();
            },
            aktiv(v) {
                active = v;
                if (!v)
                    keys.clear();
            }, ruhig(v) { reduced = v; }, schreck(v) { scare = !!v; }, reaktion: reaction,
            tuer(end) { const z = zmap[current]; fly([0, z.y + 1.8, z.z - z.d / 2 + 5], [0, z.y + 1.8, z.z - z.d / 2], () => { doorUntil = t + 2; doorEnd = { at: t + 1.1, f: end }; }, 800); }, wechseln: switchRoom, objekt(art, end) { let z = zmap[current], p, target; if (art === 'reifen') {
                p = [.15, .85, z.z + 4.4];
                target = [1.6, .6, z.z + 3.65];
            }
            else if (art === 'ruf') {
                p = [4, 1.8, z.z + .2];
                target = [2.7, 1.65, z.z - 2.2];
            }
            else {
                p = [-1.2, 1.6, z.z + 2.7];
                target = [0, 1.3, z.z];
            } fly(p, target, end, 1000); }, fokusGeraet(end) {
                deviceFocus = true;
                const p = points().find(p => p.art === 'geraet');
                if (p)
                    fly([p.p[0], p.p[1] + .28, p.p[2] + 3.0], [p.p[0], p.p[1], p.p[2] - .3], end, 1100);
                else
                    end?.();
            }, ueberblick() { deviceFocus = false; const p = overview(current); fly(p.p, p.target); }, fokus(a, end) {
                if (!a?.p)
                    return false;
                fly([a.p[0], a.p[1] + .4, a.p[2] + 3.2], a.p, end, 1300);
                return true;
            }, fuehren: guideTo, naehern(a, end) {
                if (!a?.p)
                    return false;
                const dx = camera.p[0] - a.p[0], dz = camera.p[2] - a.p[2], d = Math.hypot(dx, dz) || 1;
                guide = { dest: [a.p[0] + dx / d * 2.7, a.p[1], a.p[2] + dz / d * 2.7], end };
                return true;
            }, interagieren: () => activate(ui.nearest), taste(k, v) {
                if (v)
                    keys.add(k);
                else
                    keys.delete(k);
            },
            diagnose: () => ({ orte: zones.length, objekte: objs.length, puffer: buffers.length, texturen: textures.length, material: materialReady, gpuFehler: gl.getError?.(), darstellung: 'Geometrie', schatten: shadows, webgl: true, standort: current, film: !!film }),
            dispose() {
                if (dead)
                    return;
                dead = true;
                if (raf !== null)
                    cancelAnimationFrame(raf);
                keys.clear();
                document.removeEventListener('keydown', keydown);
                document.removeEventListener('keyup', keyup);
                document.removeEventListener('visibilitychange', visibility);
                window.removeEventListener('blur', up);
                canvas.removeEventListener('webglcontextlost', contextLost);
                canvas.removeEventListener('pointerdown', down);
                canvas.removeEventListener('pointermove', move);
                canvas.removeEventListener('pointerup', up);
                canvas.removeEventListener('pointercancel', up);
                scenic?.dispose();
                buffers.forEach(b => gl.deleteBuffer(b));
                textures.forEach(x => gl.deleteTexture(x));
                gl.deleteFramebuffer(colorFbo);
                gl.deleteRenderbuffer(colorDepth);
                gl.deleteProgram(postProgram);
                gl.deleteShader(postVS);
                gl.deleteShader(postFS);
                gl.deleteFramebuffer(shadowFbo);
                gl.deleteRenderbuffer(shadowDepth);
                gl.deleteProgram(depthProgram);
                gl.deleteShader(depthVS);
                gl.deleteShader(depthFS);
                gl.deleteProgram(particleProgram);
                gl.deleteShader(particleVS);
                gl.deleteShader(particleFS);
                gl.deleteProgram(program);
                gl.deleteShader(vs);
                gl.deleteShader(fs);
                canvas.remove();
            }
        };
    }
    Clavis.Arizona3D = { erstellen, mathe: M, geometrie: meshes };
})();
