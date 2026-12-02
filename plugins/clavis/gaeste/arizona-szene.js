'use strict';
/* Detailed 2.5D sets: photographic materials, layered motion and animated mechanisms.
   Camera direction is authored. The player clicks objects; no free camera is needed. */
(() => {
    const config = { umleitung: 0, strasse: 1, pannenplatz: 2, zugang: 3, mast: 4, treppe: 5, lift: 6, schleuse: 7, wartung: 8, gang: 9, depot: 10, archiv: 11, kuehlung: 12, turbine: 13, pumpensteg: 14, quarantaene: 15, beobachtung: 16, funkwarte: 17, kern: 18, notausgang: 19 };
    const VS = `attribute vec2 aPos;varying vec2 vUV;void main(){vUV=vec2(aPos.x*.5+.5,.5-aPos.y*.5);gl_Position=vec4(aPos,0.,1.);}`;
    const FS = `precision mediump float;varying vec2 vUV;uniform sampler2D uSet;uniform vec2 uSize,uImage,uPan,uFrame;uniform float uTime,uRoom,uProgress,uMotion,uPower,uCore,uValue,uImpulse,uError,uCut,uOpening,uFocus,uScare,uImpact;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float disk(vec2 uv,vec2 center,vec2 radius){return 1.-smoothstep(.88,1.,length((uv-center)/radius));}
 vec2 rotor(vec2 uv,vec2 center,vec2 radius,float a){vec2 p=(uv-center)/radius;float d=length(p);float c=cos(a),s=sin(a);vec2 q=mat2(c,-s,s,c)*p;return mix(uv,center+q*radius,1.-smoothstep(.84,1.,d));}
 void main(){
  vec2 uv=vUV;float aspect=uSize.x/uSize.y,source=uImage.x/uImage.y;
  if(aspect>source)uv.y=(uv.y-.5)*source/aspect+(uRoom>18.5?.34:.5);else uv.x=(uv.x-.5)*aspect/source+.5;
  float depth=pow(abs(uv.y-.43)*1.7,1.4);vec2 pan=uPan*.013*uMotion;
  uv+=pan*(.25+depth);uv+=uFrame*uProgress*.06*uMotion;float impact=sin(uProgress*120.)*exp(-abs(uProgress-.22)*30.)*uImpact*uMotion;uv+=vec2(impact*.015,impact*.009);float zoom=1.+uFocus*.10+uMotion*(.012+uProgress*.035);uv=(uv-.5)/zoom+.5;
  vec2 sampleUV=uv;float t=uTime*uMotion;
  // Refractive air and flowing water are spatially limited, not a full-image wobble.
  if(uRoom<4.5){sampleUV.x+=sin(uv.y*130.+t*1.1)*.0008*smoothstep(.35,.8,uv.y);}
  if(abs(uRoom-12.)<.1||abs(uRoom-14.)<.1)sampleUV.x+=sin(uv.y*110.+t*2.)*.0015*smoothstep(.65,.9,uv.y);
  if(abs(uRoom-7.)<.1){sampleUV=rotor(sampleUV,vec2(.24,.72),vec2(.047,.06),uValue*6.28);sampleUV=rotor(sampleUV,vec2(.77,.71),vec2(.047,.06),-uValue*6.28);}
  if(abs(uRoom-11.)<.1){sampleUV=rotor(sampleUV,vec2(.15,.55),vec2(.052,.073),t*.3);}
  if(abs(uRoom-18.)<.1){vec2 d=sampleUV-vec2(.5,.46);float w=exp(-dot(d,d)*19.);sampleUV+=d*sin(t*1.7+length(d)*24.)*.016*w;}
  vec3 c=texture2D(uSet,clamp(sampleUV,.002,.998)).rgb;
  if(abs(uRoom-13.)<.1){for(int side=0;side<2;side++){vec2 center=side==0?vec2(.055,.43):vec2(.94,.43);vec2 p=(uv-center)/vec2(.065,.13);float mask=(1.-smoothstep(.72,1.,length(p)))*.5;float a=atan(p.y,p.x)-t*(.03+uPower*.85)*(side==0?1.:-1.);float blades=pow(max(0.,cos(a*9.)),18.);c=mix(c,c*.7+vec3(.11,.14,.13)*blades,mask);}}
  // Local practical lights breathe; confirmed mechanisms retain their changed state.
  float lamps=pow(max(0.,max(c.r-c.b,c.g-c.r)),2.);
  c+=vec3(.11,.065,.018)*lamps*(.6+uPower*.6+sin(t*2.7)*.12);
  if(abs(uRoom-4.)<.1){float beacon=pow(max(0.,sin(t*3.)),14.);c+=vec3(.5,.09,.015)*beacon*disk(uv,vec2(.456,.19),vec2(.025,.055));}
  if(abs(uRoom-2.)<.1){float hazard=step(.15,sin(t*5.));c+=vec3(.38,.09,.01)*hazard*disk(uv,vec2(.74,.61),vec2(.12,.08));}
  if(abs(uRoom-6.)<.1){float cage=sin(uv.y*150.+t*8.);c+=vec3(.02,.055,.05)*cage*.2;}
  if(abs(uRoom-9.)<.1){float grid=step(.94,fract(uv.x*12.))+step(.94,fract(uv.y*12.));c+=vec3(.03,.12,.1)*grid*smoothstep(.5,.85,uv.y)*uValue;}
  if(abs(uRoom-15.)<.1){float pulse=pow(max(0.,sin(t*2.)),12.);c+=vec3(.04,.18,.16)*pulse*uImpulse*disk(uv,vec2(.5,.62),vec2(.38,.15));}
  if(abs(uRoom-16.)<.1){float scan=pow(max(0.,sin(uv.y*180.-t*3.)),12.);c+=vec3(.01,.04,.035)*scan*(1.-smoothstep(.3,.7,uv.y));}
  if(abs(uRoom-18.)<.1){float r=length((uv-vec2(.5,.46))*vec2(1.,.75));float ring=pow(max(0.,sin(r*70.-t*1.5)),22.)*exp(-r*6.);c+=vec3(.06,.3,.28)*ring*(.4+uValue);}
  if(uRoom>1.5&&uRoom<4.5){vec2 rainUV=vec2(uv.x*160.+uv.y*25.,uv.y*70.-t*22.);vec2 cell=floor(rainUV);vec2 f=fract(rainUV);float rain=step(.987,hash(vec2(cell.x,floor(cell.y*.1))))*(1.-smoothstep(.02,.08,abs(f.x-.5)))*smoothstep(.1,.8,f.y);c+=vec3(.22,.27,.3)*rain*uMotion;}
  // Low weather front: slow distant lightning; never a full-screen flash.
  float lightning=pow(max(0.,sin(t*.19-1.6)),80.)*pow(max(0.,sin(t*4.)),12.);
  if(uRoom<4.5)c+=vec3(.08,.1,.13)*lightning*(1.-smoothstep(.15,.55,uv.y))*uScare;
  // Steam from cold pipes, kept behind the interface and readable controls.
  if(abs(uRoom-12.)<.1||abs(uRoom-14.)<.1){float mist=sin(uv.x*8.+t*.14)*sin(uv.y*9.-t*.08);c=mix(c,vec3(.23,.36,.36),.07*max(0.,mist));}
  float grain=hash(floor(vUV*uSize/2.)+floor(uTime*12.))-.5;c+=grain*.012;
  float vignette=1.-.23*pow(length((vUV-.5)*vec2(1.,.8)),1.6);c*=vignette;
  c=mix(c,vec3(.45,.065,.025),uError*.12);
  // Mechanical transition: a seam opens in a steel shutter, revealing the next live set.
  float opening=1.-smoothstep(uOpening*.55,uOpening*.55+.035,abs(vUV.x-.5));
  if(uOpening<.99)c=mix(vec3(.015,.025,.028)+hash(floor(vUV*uSize))*.012,c,opening);
  c*=smoothstep(0.,1.,uCut);
  gl_FragColor=vec4(c,1.);
 }`;
    function erstellen(gl, { large, small }) {
        // No Image object in the deterministic test runtime. Rendering is tested in the browser too.
        if (typeof Image === 'undefined')
            return null;
        let dead = false, program, vs, fs, buffer, current = null, room = 'mast', began = 0, seen = new Map(), assets = new Map();
        const textures = [];
        const shader = (type, source) => { const a = gl.createShader(type); gl.shaderSource(a, source); gl.compileShader(a); if (!gl.getShaderParameter(a, gl.COMPILE_STATUS))
            throw new Error(gl.getShaderInfoLog(a)); return a; };
        vs = shader(gl.VERTEX_SHADER, VS);
        fs = shader(gl.FRAGMENT_SHADER, FS);
        program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw new Error('Filmische Szene konnte nicht geladen werden.');
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
        const A = gl.getAttribLocation(program, 'aPos'), U = Object.fromEntries(['Set', 'Size', 'Image', 'Pan', 'Frame', 'Impact', 'Time', 'Room', 'Progress', 'Motion', 'Power', 'Core', 'Value', 'Impulse', 'Error', 'Cut', 'Opening', 'Focus', 'Scare'].map(n => [n, gl.getUniformLocation(program, 'u' + n)]));
        function load(id) { if (assets.has(id))
            return assets.get(id); const source = Clavis.ArizonaErweiterung?.[id] || Clavis.ArizonaBilder?.[id]; if (!source)
            return null; const item = { ready: false, w: 768, h: 512, tex: gl.createTexture() }; assets.set(id, item); textures.push(item.tex); const im = new Image(); im.onload = () => { if (dead)
            return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, item.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); item.w = im.naturalWidth; item.h = im.naturalHeight; item.ready = true; }; im.src = source; return item; }
        ['mast', 'umleitung', 'strasse', 'pannenplatz', 'zugang'].forEach(load);
        return {
            zeichnen(s) {
                const id = s.film?.room || s.current, item = load(id);
                if (!item?.ready)
                    return false;
                if (room !== id) {
                    room = id;
                    began = s.time;
                }
                gl.useProgram(program);
                gl.disable(gl.DEPTH_TEST);
                gl.disable(gl.BLEND);
                gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);
                gl.enableVertexAttribArray(A);
                gl.vertexAttribPointer(A, 2, gl.FLOAT, false, 8, 0);
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, item.tex);
                gl.uniform1i(U.Set, 0);
                gl.uniform2f(U.Size, s.width, s.height);
                gl.uniform2f(U.Image, item.w, item.h);
                gl.uniform2f(U.Pan, Math.sin(s.time * .17), Math.sin(s.time * .11));
                const frame = s.film?.bild === 'reifen' ? [.6, .5] : s.film?.bild === 'mast' ? [.15, -.5] : s.film?.bild === 'pult' ? [-.3, .4] : [.2, 0];
                gl.uniform2f(U.Frame, ...frame);
                gl.uniform1f(U.Impact, s.film?.effect === 'reifen' ? 1 : 0);
                const values = Object.values(s.physical || {}), v = values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
                for (const [key, value] of Object.entries({ Time: s.time, Room: config[id] ?? 4, Progress: s.film?.progress || 0, Motion: s.reduced ? 0 : 1, Power: s.done.strom ? 1 : 0, Core: s.done.nullpunkt ? 1 : 0, Value: v, Impulse: s.impulse / 4, Error: Math.max(0, 1 - s.errorAge), Cut: Math.min(1, (s.time - began) * 2 + .02), Opening: s.film ? 1 : Math.min(1, (s.time - began) * 1.4 + .03), Focus: s.focus ? 1 : 0, Scare: s.scare === false ? 0 : 1 }))
                    gl.uniform1f(U[key], value);
                gl.drawArrays(gl.TRIANGLES, 0, 6);
                gl.disableVertexAttribArray(A);
                gl.enable(gl.DEPTH_TEST);
                return true;
            },
            dispose() { if (dead)
                return; dead = true; textures.forEach(t => gl.deleteTexture(t)); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); assets.clear(); },
            diagnose: () => ({ kulissen: assets.size, geladen: [...assets.values()].filter(x => x.ready).length })
        };
    }
    Clavis.ArizonaSzene = { erstellen };
})();
