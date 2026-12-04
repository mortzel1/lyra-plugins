'use strict';
/* Scene layout and camera blocking for the connected exterior set. */
(() => {
    const path=z=>1.9*Math.sin((z+31)*.027)+.7*Math.sin(z*.012);
    const slope=z=>Math.atan((path(z+.2)-path(z-.2))/.4);
    const stopZ=-145, stopX=path(stopZ)+1.85;
    function landscape(P,scene){
        const {T,mesh,own,instances,model}=P, rand=Clavis.JanusBau.zufall(40827);
        const terrain=new T.PlaneGeometry(230,420,104,116);terrain.rotateX(-Math.PI/2);terrain.translate(0,0,-103);
        const v=terrain.attributes.position,uv=terrain.attributes.uv;
        for(let i=0;i<v.count;i++){
            const x=v.getX(i),z=v.getZ(i),r=Math.abs(x-path(z));
            v.setY(i,-.057+Math.max(0,Math.min(1,(r-4.1)/16))*(.36*Math.sin(x*.31+Math.sin(z*.1))+.29*Math.cos(z*.27)+.14*Math.sin(x+z*.55)));
            uv.setXY(i,x/4,z/4);
        }
        terrain.computeVertexNormals();mesh(scene,own(terrain),'sand',0,0,0,false);
        const points=[],tex=[],indices=[];
        for(let n=0;n<=389;n++){
            const z=80-n,x=path(z);
            for(const side of [-1,1]){points.push(x+side*3.48,.014,z);tex.push((side+1)*.52,z/6.4);}
            if(n){const k=n*2;indices.push(k-2,k-1,k,k-1,k+1,k);}
        }
        const road=own(new T.BufferGeometry());road.setAttribute('position',new T.Float32BufferAttribute(points,3));road.setAttribute('uv',new T.Float32BufferAttribute(tex,2));road.setIndex(indices);road.computeVertexNormals();
        mesh(scene,road,'road',0,0,0,false);
        const line=P.material(0xc3a36a,.85), lanes=[];
        for(let z=70;z> -298;z-=7){
            const length=2.8+rand()*.78;
            lanes.push({p:[path(z),.021,z],s:[.094,.012,length],r:[0,slope(z),0],c:rand()>.63?0xc0ad95:0xe9e1d8});
        }
        for(let z=60;z> -290;z-=2){
            for(const sign of [-1,1]) lanes.push({p:[path(z)+sign*3.36,.021,z],s:[.039,.009,1.96],r:[0,slope(z),0],c:0xd9d6c2});
        }
        instances(scene,P.geo.box,line,lanes,false);
        function rock(cx,cz,rx,rz,height,seed){
            const r=Clavis.JanusBau.zufall(seed),parts=64,levels=21, data=[],tex=[],ids=[],phase=Array.from({length:6},()=>r()*Math.PI*2);
            for(let j=0;j<=levels;j++){
                const t=j/levels;
                for(let i=0;i<=parts;i++){
                    const a=i/parts*Math.PI*2;
                    const shape=.86+.16*Math.cos(a*3+phase[0])+.087*Math.sin(a*7+phase[1])+.049*Math.cos(a*13+phase[2]);
                    const layers=.04*Math.sin(t*56)+.024*Math.sin(t*129+a*2)+.04*Math.cos(a*17+t*14);
                    const edge=.86+.31*Math.pow(1-t,6)-.16*Math.pow(t,6);
                    const y=-.35+(height+.83*Math.sin(a*5+phase[3])+height*.105*Math.cos(2*a+phase[4]))*t;
                    data.push(cx+Math.cos(a)*rx*(shape*edge+layers)+t*1.6,y,cz+Math.sin(a)*rz*(shape*edge+layers));
                    tex.push(i/parts*(rx+rz)/14,t*height/4);
                }
            }
            for(let j=0;j<levels;j++)for(let i=0;i<parts;i++){const a=j*(parts+1)+i,b=a+parts+1;ids.push(a,b,a+1,a+1,b,b+1);}
            const cap=data.length/3;data.push(cx+1.6,height*.91,cz);tex.push(.5,0);
            for(let i=0;i<parts;i++){const a=levels*(parts+1)+i;ids.push(a,cap,a+1);}
            const model=own(new T.BufferGeometry());model.setAttribute('position',new T.Float32BufferAttribute(data,3));model.setAttribute('uv',new T.Float32BufferAttribute(tex,2));model.setIndex(ids);model.computeVertexNormals();mesh(scene,model,'rock',0,0,0,false);
        }
        [[-27,-9,16,24,17,5],[29,-28,17,27,19,6],[-34,-71,24,25,24,10],[34,-100,24,31,20,11],[-29,-138,15,37,18,12],[32,-170,25,41,23,17],[-31,-207,25,36,32,14],[57,-242,37,31,26,15],[-39,-279,24,41,21,19],[15,-318,42,37,36,21],[33,43,20,31,18,9],[-30,51,17,36,15,8]].forEach(args=>rock(...args));
        const stone=own(new T.IcosahedronGeometry(1,1)), sand=P.material(0xa08266,.93), bark=P.material(0x5d513d,.96), foliage=P.material(0x62644a,.98);
        const pebbles=[], shrubs=[], twigs=[];
        for(let i=0;i<760;i++){
            const z=70-rand()*350,x=path(z)+(rand()>.5?1:-1)*(3.58+rand()*19),s=.05+Math.pow(rand(),3)*.65;
            pebbles.push({p:[x,.025,z],s:[s*.77,s*.42,s],r:[rand(),rand()*6,rand()],c:rand()>.4?0xd4bea5:0x9a8175});
        }
        for(let i=0;i<295;i++){
            const z=63-rand()*295,x=path(z)+(rand()>.48?1:-1)*(3.90+rand()*24),s=.17+Math.pow(rand(),2)*.82;
            for(let j=0;j<6;j++){
                const a=rand()*6.28,r=s*(.25+rand()*.7),y=.045+r*.39;
                const d=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
                const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));
                twigs.push({p:[x+d.x*.5,d.y*.5,z+d.z*.5],s:[.009,d.length(),.009],r:[rot.x,rot.y,rot.z]});
                for(let k=0;k<4;k++){
                    const u=.42+k*.15,b=a+(k%2?1:-1)*.86,leaf=.076+s*.13;
                    shrubs.push({p:[x+d.x*u,y*u+.041,z+d.z*u],s:[leaf*.14,leaf,.08*leaf],r:[.39,b,.63],c:rand()>.46?0xbaaa81:0x819276});
                }
            }
        }
        const grass=own(new T.BufferGeometry());
        grass.setAttribute('position',new T.Float32BufferAttribute([-.68,0,0,.68,0,0,.24,.63,.40,0,1,.65,-.42,.51,.31],3));
        grass.setIndex([0,1,2,0,2,4,4,2,3]);grass.computeVertexNormals();
        foliage.side=T.DoubleSide;
        instances(scene,stone,sand,pebbles,false);instances(scene,grass,foliage,shrubs,false);instances(scene,P.geo.pipe,bark,twigs,false);
        for(const [x,z,s,a] of [[-5,-19,1.3,1],[9,-52,1.6,2.4],[-7,-109,.8,4],[12,-128,2,1.6],[-9,-160,1.3,2],[9,-172,.9,1],[-5.7,-151,.64,-2.5]]) model(scene,'boulder',path(z)+x,-.05,z,s,a);
    }
    function signGate(P,scene){
        const {box,sign,beam,instances,glow,light,geo}=P;
        for(let k=0;k<11;k++){
            const z=-58-k*3.08,x=path(z)-3.65;
            box(scene,'steel',x,.368,z,.081,.773,.125,.01);
            if(k<10)beam(scene,'alloy',[x,.621,z],[path(z-3.08)-3.65,.621,z-3.08],.064);
        }
        const detourX=path(-70)-2.178;
        for(const x of [detourX-.88,detourX+.88])box(scene,'steel',x,.89,-70,.078,1.79,.084,.013);
        box(scene,'ochre',detourX,1.06,-69.98,2.0,.72,.08,.019);
        sign(scene,detourX,1.06,-69.928,1.90,.64,'BRIDGE CLOSED','DETOUR  /  SERVICE ROAD 9  →','amber');
        const g=P.group(scene,8.35,0,-171.30), wire=P.material(0x8e9290,.67,.64), wires=[];
        for(const x of [-3.6,-1.56,1.56,3.8])P.cylinder(g,'steel',x,1.18,0,.052,2.36);
        for(const [a,b] of [[-3.55,-1.60],[1.60,3.75],[-1.53,1.52]]){
            for(const y of [.14,2.02])beam(g,'steel',[a,y,0],[b,y,0],.033);
            for(let i=0;i<18;i++)for(let sign of [-1,1]){
                const run=(b-a)/18;
                for(let band=0;band<7;band++) {
                    const x0=a+run*i,y0=.145+.265*band;
                    const start=[x0+(sign===1?0:run),y0,0],end=[x0+(sign===1?run:0),y0+.265,0];
                    const L=Math.hypot(run,.265);wires.push({p:[(start[0]+end[0])*.5,y0+.1325,0],s:[.006,L,.006],r:[0,0,-sign*Math.atan(run/.265)]});
                }
            }
        }
        instances(g,geo.pipe,wire,wires,false);
        const plate=box(g,'dark',-.64,1.31,.048,1.03,.38,.07,.012);plate.castShadow=false;
        sign(g,-.64,1.31,.09,.98,.337,'NOTRUF N9','120 m  →','gray');
        const lamp=glow(0xfead5d,2.1);
        P.ball(g,lamp,1.56,2.27,0,.07,.061,.068);light(g,0xff9638,10,1.56,2.2,.15,4.4);
        return g;
    }
    function build(P,hero){
        const {T,group,box,ball,beam,sign,panel,spot,light,glow,mesh,own,model}=P;
        const scene=new T.Scene();scene.background=new T.Color(0x25364f);scene.fog=new T.FogExp2(0x536279,.0089);
        const moon=new T.DirectionalLight(0xb8ceed,1.34);moon.position.set(-15,26,-145);moon.target.position.set(1,0,-159);
        moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:74});moon.shadow.normalBias=.009;
        scene.add(moon,moon.target,new T.HemisphereLight(0xb8cdeb,0x64523b,.58));
        landscape(P,scene);signGate(P,scene);
        const x=8.6,z=-183.4;
        const block=group(scene,x,0,z);
        box(block,'wall',.91,1.31,-.26,6.85,2.61,4.55,.085);
        box(block,'dark',.91,2.72,-.26,7.3,.227,4.91,.068);
        for(let i=0;i<10;i++)box(block,'alloy',-2.27+i*.66,2.601,2.226,.042,.092,.008);
        box(block,'dark',2.62,1.08,2.022,1.16,2.163,.09,.02);
        box(block,'green',2.62,1.057,2.075,1.036,2.03,.074,.024);
        box(block,'alloy',2.94,1.142,2.123,.191,.049,.051,.015);
        box(block,'steel',.83,.093,2.27,6.72,.181,1.55,.024);
        box(block,'steel',2.62,2.34,2.31,.72,.164,.48,.034);
        box(block,glow(0xffc06c,2.65),2.62,2.261,2.325,.58,.038,.39,.01);
        spot(block,0xffb873,94,[2.62,2.22,2.36],[2.25,0,3.91],.78,true);
        spot(block,0xffbf89,21,[-.93,2.73,2.63],[-.93,1.311,2.18],.49,false);
        sign(block,1.01,2.342,2.048,1.85,.352,'ASTER  /  N9','KUPFERLEITUNG · SERVICE ROAD 9','blue');
        const wallCable=[];for(let i=0;i<=8;i++)wallCable.push([-1.83+i*.52,.24+Math.sin(i*.65)*.09,2.159]);
        P.tube(block,'rubber',wallCable,.025);
        const callRoot=group(scene,x-.98,1.35,z+2.163);
        const m=hero('RUF');callRoot.add(m);
        const cap=m.getObjectByName('Handtaster'), pilot=m.getObjectByName('Rufleuchte');
        if(pilot?.material) pilot.material=P.glow(0xec6940,.44);
        const callLight=light(callRoot,0xff5d2e,0,-.08,.14,.42,2.6);
        const dish=group(block,.24,3.11,-.70);P.cylinder(block,'steel',.24,2.94,-.70,.138,.65);
        const profile=Array.from({length:25},(_,i)=>new T.Vector2(i/24*1.18,(i/24)**2*.395));
        const reflector=mesh(dish,own(new T.LatheGeometry(profile,64)),P.material(0x909a99,.48,.71,{side:T.DoubleSide}));reflector.rotation.x=1.44;
        for(let i=0;i<6;i++){
            const a=i*Math.PI/3;beam(dish,'alloy',[Math.cos(a)*1.13,Math.sin(a)*1.13,.37],[0,0,.75],.025);
        }
        P.cylinder(dish,'dark',0,0,.762,.106,.236,'z');dish.rotation.set(-.37,-.31,.012);
        model(scene,'drum',x-3.53,.1,z+2.44,1,.6);model(scene,'crate',x-2.42,.09,z+2.70,1.1,-.28);
        const pole=group(scene,15.2,0,-172.2);P.cylinder(pole,'steel',0,2.61,0,.069,5.25);
        beam(pole,'steel',[0,5.21,0],[-.98,5.34,-.1],.055);box(pole,'steel',-1.07,5.281,-.10,.53,.136,.21,.03);
        box(pole,glow(0xffb35d,2),-1.06,5.197,-.11,.38,.026,.148,.01);
        spot(pole,0xffb571,98,[-1.06,5.17,-.11],[-1.60,0,1.2],.70,false);
        beam(scene,'rubber',[15.2,5.12,-172.2],[15.2,4.50,-160.9],.016);
        const car=hero('VAN');scene.add(car);
        const freshPaint=car.getObjectByName('Geformtes_Dach')?.material||null;
        let bodyPaint=null;
        car.traverse(o=>{
            if(!o.isMesh||(!o.material.name?.includes('Sandfarbener')&&o.material!==freshPaint))return;
            if(!bodyPaint){
                bodyPaint=own(o.material.clone());
                bodyPaint.roughness=.57;
                bodyPaint.onBeforeCompile=shader=>{
                    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 panelPosition;')
                        .replace('#include <begin_vertex>','#include <begin_vertex>\npanelPosition=position;');
                    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 panelPosition;')
                        .replace('#include <color_fragment>',`#include <color_fragment>
                            float drift=.5+.24*sin(panelPosition.x*4.+sin(panelPosition.z*5.)*2.)
                                +.15*sin(panelPosition.z*7.+panelPosition.y*11.);
                            float grit=fract(sin(dot(floor(panelPosition*377.),vec3(73.3,17.1,41.7)))*418.3);
                            float wear=smoothstep(.52,.97,drift*.81+grit*.19);
                            diffuseColor.rgb*=mix(vec3(.91,.95,.97),vec3(.58,.47,.36),wear*.76);
                            diffuseColor.rgb*=.95+.08*grit;`);
                };
            }
            o.material=bodyPaint;
        });
        const glass=own(new T.BufferGeometry());
        glass.setAttribute('position',new T.Float32BufferAttribute([-.858,1.316,-1.739,.858,1.316,-1.739,.855,2.025,-1.065,-.855,2.025,-1.065],3));
        glass.setIndex([0,2,1,0,3,2]);glass.computeVertexNormals();
        mesh(car,glass,P.material(0x77929d,.15,.45,{side:T.DoubleSide,transparent:true,opacity:.22,depthWrite:false,envMapIntensity:1.75}),0,0,0,false).receiveShadow=false;
        const underbody=own(new T.ShaderMaterial({transparent:true,depthWrite:false,
            uniforms:{strength:{value:.56}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:'varying vec2 q;uniform float strength;void main(){float a=1.-smoothstep(.15,.53,length(q-.5));gl_FragColor=vec4(.023,.018,.021,strength*a*a);}'  }));
        const groundShade=P.floor(scene,0,.023,0,3.8,6.2,underbody);
        const contacts=[-.965,.965].flatMap(x=>[-1.525,1.236].map(z=>({p:new T.Vector3(x,0,z),m:P.floor(scene,0,.028,0,1.01,1.22,underbody)})));
        const gritRandom=Clavis.JanusBau.zufall(417), gritPositions=[],gritSeed=[];
        for(let i=0;i<150;i++){
            gritPositions.push(.66+gritRandom()*.51,gritRandom()*.33,-1.47+gritRandom()*.69);
            gritSeed.push(gritRandom());
        }
        const gritGeo=own(new T.BufferGeometry());
        gritGeo.setAttribute('position',new T.Float32BufferAttribute(gritPositions,3));
        gritGeo.setAttribute('seed',new T.Float32BufferAttribute(gritSeed,1));
        const gritMat=own(new T.ShaderMaterial({transparent:true,depthWrite:false,
            uniforms:{cloud:{value:0}},vertexShader:`attribute float seed;uniform float cloud;varying float density;
                void main(){float age=clamp(cloud-seed*.53,0.,1.);vec3 p=position;
                p.x+=age*(1.6+seed);p.z+=age*8.;p.y+=sin(age*2.7)*seed*.64;
                vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
                gl_PointSize=clamp((20.+age*115.)/max(1.,-mv.z),2.,45.);
                density=smoothstep(.02,.19,age)*(1.-smoothstep(.59,.93,age))*.21;}`,
            fragmentShader:`varying float density;void main(){float r=length(gl_PointCoord-.5)*2.;
                float a=(1.-smoothstep(.12,1.,r));gl_FragColor=vec4(.64,.48,.35,density*a*a);}`}));
        const gritCloud=new T.Points(gritGeo,gritMat);gritCloud.frustumCulled=false;gritCloud.visible=false;car.add(gritCloud);
        const wheels=['Wheel_R_F','Wheel_L_F','Wheel_R_B','Wheel_L_B'].map(n=>car.getObjectByName(n)).filter(Boolean);
        const crack=car.getObjectByName('Panne_Reifenschaden'), wheel=car.getObjectByName('Wheel_R_F');
        const steering=car.getObjectByName('Steering'), headlamps=[];
        const lampTexture=document.createElement('canvas');lampTexture.width=lampTexture.height=64;
        const lampCanvas=lampTexture.getContext('2d'),halos=[];
        const fade=lampCanvas.createRadialGradient(32,32,1,32,32,32);
        fade.addColorStop(0,'rgba(255,235,195,.82)');fade.addColorStop(.24,'rgba(255,211,148,.22)');fade.addColorStop(1,'rgba(255,201,112,0)');
        lampCanvas.fillStyle=fade;lampCanvas.fillRect(0,0,64,64);
        const flare=own(new T.CanvasTexture(lampTexture));flare.colorSpace=T.SRGBColorSpace;
        for(const sign of [-1,1]){
            headlamps.push(spot(car,0xffd5a5,164,[sign*.73,1.08,-2.72],[sign*.86,-.26,-29.3],.47,false));
            const lightGlass=own(new T.SpriteMaterial({map:flare,blending:T.AdditiveBlending,opacity:.61,depthWrite:false,toneMapped:false}));
            const halo=new T.Sprite(lightGlass);halo.position.set(sign*.732,1.058,-2.707);halo.scale.set(.86,.64,1);car.add(halo);halos.push(halo);
        }
        const blinker=glow(0xec3926,.32), tail=light(car,0xff301e,5,.79,1.21,2.37,5.5);
        box(car,blinker,.806,1.225,2.277,.189,.084,.016,.009);box(car,blinker,-.806,1.225,2.277,.189,.084,.016,.009);
        const controls=panel(car,-.425,1.368,-1.256,.305,.099,(c,W,H)=>{
            c.fillStyle='#160b07';c.fillRect(0,0,W,H);c.strokeStyle='#e49b41';c.lineWidth=7;c.beginPath();c.arc(W*.32,H*.73,H*.54,Math.PI,0);c.arc(W*.71,H*.72,H*.5,Math.PI,0);c.stroke();
            c.strokeStyle='#ff5441';c.beginPath();c.moveTo(W*.32,H*.73);c.lineTo(W*.41,H*.31);c.stroke();c.fillStyle='#eac27d';c.font='700 36px monospace';c.fillText('55',W*.215,H*.91);
        },true);controls.mesh.rotation.x=-.19;
        const debris=group(scene,path(-137)+.55,.05,-137);
        for(let j=0;j<8;j++){const b=box(debris,j%2?'steel':'dark',-.72+j*.16,.01+(.02*(j%3)),Math.sin(j)*.25,.25,.061,.127,.013);b.rotation.set(.13*j,.27*j,.08*j);}
        const phone=group(car,.02,1.28,-1.09);phone.rotation.x=-.72;
        box(phone,'rubber',0,0,0,.105,.168,.026,.013);
        const display=panel(phone,0,0,.017,.089,.147,(c,W,H)=>{c.fillStyle='#081425';c.fillRect(0,0,W,H);c.fillStyle='#e1ecf5';c.textAlign='center';c.font='600 35px sans-serif';c.fillText('18:44',W/2,H*.31);c.font='700 19px sans-serif';c.fillText('KEIN NETZ',W/2,H*.51);c.fillStyle='#7fa3b4';c.font='400 14px sans-serif';c.fillText('Nur Notrufe',W/2,H*.65);},true,240,400);
        const sensor=group(block,.55,1.02,2.43);box(sensor,'dark',0,0,0,.99,.67,.51,.061);
        box(sensor,'alloy',0,.151,.277,.79,.341,.044,.018);
        const crt=panel(sensor,0,.16,.309,.653,.264,(c,W,H,status='RX  •  N9',numbers='')=>{
            c.fillStyle='#0a1d1b';c.fillRect(0,0,W,H);c.fillStyle='#11613a';for(let i=0;i<H;i+=8)c.fillRect(0,i,W,2);
            c.fillStyle='#a1dfaa';c.font='700 32px monospace';c.fillText(status,19,54,W-36);c.font='700 69px monospace';c.fillText(numbers,19,H*.72,W-36);
        },true);
        for(const k of [-1,1])P.cylinder(sensor,'alloy',k*.239,-.176,.315,.076,.092,'z');
        const releaseMark=new T.Vector3(x+2.62,1.17,z+2.2), callMark=new T.Vector3(x-1.06,1.235,z+2.477), radioMark=new T.Vector3(x+.55,1.17,z+2.73);
        const camera={
            umleitung:[[path(-62)+.47,1.66,-62],[path(-70)-1.5,1.17,-70],48],
            strasse:[[path(-38)+1.2,1.62,-38],[path(-80),1.0,-81],52],
            pannenplatz:[[stopX+4.4,1.72,stopZ-5.7],[stopX-.20,1.09,stopZ-.12],53],
            zugang:[[7.23,1.7,-166.56],[8.65,1.31,-172.85],56],
            mast:[[13.70,1.77,-176.33],[8.51,1.35,-180.77],55]
        };
        const details={
            reifen:[[stopX+2.05,.545,stopZ-2.585],[stopX+.88,.40,stopZ-1.65],49],
            ruf:[[x-1.26,1.515,z+3.46],[x-.96,1.38,z+2.315],43],
            funkpult:[[x+.06,1.36,z+3.66],[x+.53,1.12,z+2.76],50],
            telefon:[[stopX-.34,1.558,stopZ-.433],[stopX+.02,1.31,stopZ-1.10],44]
        };
        function setCar(z0,offset,heading=0,roll=0){car.position.set(path(z0)+offset,0,z0);car.rotation.set(0,slope(z0)+heading,roll);car.updateMatrixWorld(true);}
        function park(){
            setCar(stopZ,1.85,-.117,-.027);
            for(const m of wheels)m.rotation.x=0;
            if(wheel){wheel.scale.y=.923;wheel.position.y=.358;}
            if(crack)crack.visible=true;
        }
        function update(s){
            const {film,t,dt,solved:world,monitor}=s,bild=film?.shot.bild,q=film?.progress||0;
            let motion=null;
            if(bild==='cockpit')motion={z:-12-q*48,offset:.87,steer:.07};
            else if(bild==='rad')motion={z:-95-q*39,offset:.94,steer:0};
            else if(bild==='bremsen')motion={z:-133.5-11.5*(1-(1-q)**2),offset:.9+.95*q*q,steer:-.18*q};
            if(motion){
                setCar(motion.z,motion.offset,motion.steer,bild==='bremsen'?.037*Math.sin(q*7)*Math.sin(q*Math.PI):0);
                for(const m of wheels)m.rotation.x=motion.z/.383;
                if(wheel){wheel.scale.y=bild==='bremsen'?1-.067*q:1;wheel.position.y=.387;}
                if(steering)steering.rotation.z=.13*Math.sin(t*1.36)+motion.steer;
                if(crack)crack.visible=false;
            }else park();
            const flash=(t%1.12)<.49 ? 1 : .15;
            blinker.emissiveIntensity=motion?.z ? .36 : flash*2.35;tail.intensity=motion?.z ? 3.1 : 9.2*flash;
            headlamps.forEach(l=>l.intensity=motion?165:78);
            for(const h of halos)h.material.opacity=motion?.83:.51;
            gritCloud.visible=bild==='bremsen'&&!s.reduced;
            gritMat.uniforms.cloud.value=q*1.29;
            const requesting=monitor.status==='RUF LÄUFT' || film?.shot.effekt==='gong' || film?.shot.effekt==='intercom'&&bild==='ruf';
            const engage=film?.shot.effekt==='gong'?Math.sin(q*Math.PI)*.035:requesting?.027:0;
            if(cap)cap.position.z=.048-engage;
            if(pilot?.material)pilot.material.emissiveIntensity=requesting ? 1.65+flash : .34;
            callLight.intensity=requesting?3.9+flash*6:0;
            dish.rotation.y+=((world.funk?-.81:-.31)-dish.rotation.y)*Math.min(1,dt*1.9);
            const text=monitor.werte?.join('  ')||'';
            const state=world.funk?'LEITUNG BLOCKIERT':monitor.status==='STELLUNG GEÄNDERT'?'EMPFANG': 'ASTER / N9';
            const key=state+'|'+text;if(crt.last!==key){crt.redraw(state,text);crt.last=key;}
            groundShade.position.set(car.position.x,.023,car.position.z);groundShade.rotation.z=car.rotation.y;
            for(const {p,m} of contacts){
                const wc=car.localToWorld(p.clone());m.position.set(wc.x,.029,wc.z);
            }
            return motion;
        }
        function pose(id,detail,film){
            const get=k=>details[k]||camera[id]||camera.mast;
            if(!film)return get(detail);
            const k=film.shot.bild,q=film.progress;
            if(k==='cockpit'||k==='bremsen'){
                const sh=k==='bremsen'?Math.sin(q*62)*Math.max(0,1-Math.abs(q-.23)*7)*.035:Math.sin(q*33)*.009;
                return [car.localToWorld(new T.Vector3(-.413+sh,1.675+sh,-.572)).toArray(),car.localToWorld(new T.Vector3(-.31,1.47,-36)).toArray(),57];
            }
            if(k==='rad')return [car.localToWorld(new T.Vector3(1.63,.377,-3.04)).toArray(),car.localToWorld(new T.Vector3(.82,.43,-1.34)).toArray(),51];
            if(k==='umleitung')return [[path(-62)+.24+q*.17,1.47,-62.2-q*2.52],[path(-70)-1.55,1.13,-70],48];
            if(k==='aussteigen')return [[stopX+2.81+q*.56,1.47+q*.12,stopZ+1.04+q*.69],[stopX+.71,1.23,stopZ-.38],48];
            if(k==='titel')return [[stopX+2.71+q*1.5,1.81+q*.34,stopZ+8.81+q*.66],[stopX+.53,1.21,stopZ-.68],47];
            if(k==='mast')return [[12.2+q*.53,1.98+q*.34,-176.49-q*.24],[x+1,2.29+q*.92,z+1.89],51];
            return get(k==='pult'?'funkpult':k);
        }
        return {scene,update,pose,points:{pannenplatz:new T.Vector3(stopX+1.04,.446,stopZ-1.52),zugang:new T.Vector3(7.71,1.29,-171.10),mast:releaseMark,ruf:callMark,funkpult:radioMark}};
    }
    Clavis.JanusStrasse={build};
})();
