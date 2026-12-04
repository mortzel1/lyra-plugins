'use strict';
/* Scene construction shared by the road, station and underground spaces. */
(() => {
    const { THREE:T, RoundedBoxGeometry, GLTFLoader, RGBELoader } = Janus3D;
    const RED = 0xff4432, AMBER = 0xffb564, CYAN = 0x70c9e8;
    function menge(seed) {
        return () => { seed=(Math.imul(seed,1664525)+1013904223)|0; return (seed>>>0)/4294967296; };
    }
    function vorbereiten(renderer, update) {
        const images=new T.TextureLoader(), materials={}, meshes=new Map(), disposable=new Set(), pending=new Set();
        let alive=true, sky=null, environment=null;
        const maxAniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
        const remember=object=>{disposable.add(object);return object;};
        const material=(color,roughness=.7,metalness=0,more={})=>remember(new T.MeshStandardMaterial({color,roughness,metalness,...more}));
        function map(uri,srgb,repeat){
            if(!uri)return null;
            const texture=remember(images.load(uri,()=>{if(alive)update();}));
            texture.wrapS=texture.wrapT=T.RepeatWrapping;
            texture.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
            texture.repeat.set(repeat[0],repeat[1]); texture.anisotropy=maxAniso;
            return texture;
        }
        function surface(id,{color=0xffffff,roughness=1,metalness=0,repeat=[1,1],normal=.72,orm=true}={}){
            const s=Clavis.JanusSurfaces?.[id]||{};
            const packed=orm?map(s.orm,false,repeat):null;
            return material(color,roughness,metalness,{map:map(s.color,true,repeat),normalMap:map(s.normal,false,repeat),normalScale:new T.Vector2(normal,normal),roughnessMap:packed,
                metalnessMap:metalness>0?packed:null});
        }
        Object.assign(materials,{
            wall:surface('wall',{color:0xc2c9c6,repeat:[2,1.3]}), floor:surface('floor',{color:0xaeb5b3,repeat:[4,7],roughness:.72}),
            roof:surface('wall',{color:0x787c7a,repeat:[3,3]}), steel:surface('metal',{color:0x8c9393,metalness:.65,normal:.48}),
            edge:material(0x67757d,.39,.66), alloy:material(0xa6a7a5,.32,.82), charcoal:material(0x272e32,.73,.11),
            grille:surface('deck',{color:0xb8b8b2,metalness:.56,repeat:[2,2]}), rubber:material(0x242125,.89),
            ochre:surface('paint',{color:0xc99759,roughness:.61,metalness:.30,normal:.36}),
            red:surface('paint',{color:0xb7382d,roughness:.63,metalness:.22,normal:.43}),
            green:surface('paint',{color:0x687d6b,roughness:.72,metalness:.22,normal:.43}),
            dark:surface('metal',{color:0x515e60,roughness:.86,metalness:.47,normal:.24}),
            copper:material(0xa16644,.46,.74), bronze:material(0xa08c58,.38,.65), amber:material(0xd29951,.48,.35),
            white:material(0xd4cfc5,.78), glass:material(0x7f9ba9,.12,.19,{transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide}),
            road:surface('road',{color:0x949188,roughness:.50,normal:.64}),
            sand:surface('ground',{color:0xc2ab91,roughness:.91}), rock:surface('rock',{color:0xa47250,repeat:[3,1.5],normal:.72}),
            yellow:surface('paint',{color:0xefbc56,roughness:.8,metalness:0,normal:.2})
        });
        const geometry={
            box:new T.BoxGeometry(1,1,1), sphere:new T.SphereGeometry(1,24,16),
            cyl:new T.CylinderGeometry(1,1,1,28,1), pipe:new T.CylinderGeometry(1,1,1,14,1),
            quad:new T.PlaneGeometry(1,1), ring:new T.TorusGeometry(1,.052,12,64)
        };
        Object.values(geometry).forEach(remember);
        const rounded=new Map(), unitY=new T.Vector3(0,1,0);
        function box(to,mat,x,y,z,w,h,d,r=0){
            let shape=geometry.box;
            if(r){
                const key=[w,h,d,r].join(':');
                if(!rounded.has(key))rounded.set(key,remember(new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.24,h*.24,d*.24))));
                shape=rounded.get(key);
            }
            const m=mesh(to,shape,mat,x,y,z);
            if(!r)m.scale.set(w,h,d);
            return m;
        }
        function mesh(to,shape,mat,x=0,y=0,z=0,cast=true){
            const m=new T.Mesh(shape,typeof mat==='string'?materials[mat]:mat);
            m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;to.add(m);return m;
        }
        function group(to,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);to.add(g);return g;}
        function ball(to,mat,x,y,z,sx,sy=sx,sz=sx){const m=mesh(to,geometry.sphere,mat,x,y,z);m.scale.set(sx,sy,sz);return m;}
        function cylinder(to,mat,x,y,z,r,h,axis='y',fine=true){
            const m=mesh(to,fine?geometry.cyl:geometry.pipe,mat,x,y,z);m.scale.set(r,h,r);
            if(axis==='z')m.rotation.x=Math.PI/2;
            if(axis==='x')m.rotation.z=Math.PI/2;
            return m;
        }
        function beam(to,mat,a,b,r,detail=true){
            const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v),length=d.length();
            const m=mesh(to,detail?geometry.cyl:geometry.pipe,mat,...v.addScaledVector(d,.5).toArray());
            m.scale.set(r,length,r);m.quaternion.setFromUnitVectors(unitY,d.normalize());return m;
        }
        function tube(to,mat,points,r=.02){
            const p=points.map(v=>new T.Vector3(...v));const path=new T.CatmullRomCurve3(p);
            return mesh(to,remember(new T.TubeGeometry(path,Math.min(96,points.length*7),r,8,false)),mat);
        }
        function disk(to,mat,x,y,z,r){
            const d=mesh(to,remember(new T.CircleGeometry(r,40)),mat,x,y,z,false);return d;
        }
        function glow(color,strength=1){return material(color,.28,.05,{emissive:color,emissiveIntensity:strength});}
        function light(to,color,intensity,x,y,z){
            const l=new T.PointLight(color,intensity,14,2);l.position.set(x,y,z);to.add(l);return l;
        }
        function spot(to,color,energy,position,target,angle=.65,shadows=false){
            const l=new T.SpotLight(color,energy,52,angle,.59,2);
            l.position.set(...position);l.target.position.set(...target);to.add(l,l.target);
            if(shadows){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.00015;l.shadow.normalBias=.027;l.shadow.camera.near=.23;l.shadow.camera.far=27;}
            return l;
        }
        function panel(to,x,y,z,w,h,paint,settings={}){
            const ink=document.createElement('canvas');ink.width=settings.width||512;ink.height=settings.height||256;
            const ctx=ink.getContext('2d');
            const texture=remember(new T.CanvasTexture(ink));texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=maxAniso;
            const mat=remember(settings.lit?new T.MeshBasicMaterial({map:texture, toneMapped:false, side:T.DoubleSide}):new T.MeshStandardMaterial({map:texture,roughness:.83,metalness:.12,side:T.DoubleSide}));
            const label=mesh(to,geometry.quad,mat,x,y,z,false);label.scale.set(w,h,1);
            const redraw=(...args)=>{if(ctx){paint(ctx,ink.width,ink.height,...args);texture.needsUpdate=true;}};
            redraw();return {mesh:label,redraw};
        }
        function placard(to,x,y,z,w,h,title,small='',kind='gray'){
            return panel(to,x,y,z,w,h,(c,W,H)=>{
                c.fillStyle=kind==='amber'?'#d0a34d':kind==='blue'?'#18333d':'#c3c0ac';c.fillRect(0,0,W,H);
                c.strokeStyle=kind==='blue'?'#a6babb':'#1c2628';c.lineWidth=7;c.strokeRect(12,12,W-24,H-24);
                const random=menge(title.length*74541);
                for(let i=0;i<650;i++){c.fillStyle=i%2?'#100d0922':'#ede7d049';c.fillRect(random()*W,random()*H,random()*4+1,random()*2+1);}
                c.fillStyle=kind==='blue'?'#e4e6d3':'#18232b';c.textAlign='center';
                c.font='800 '+(small?57:69)+'px Arial';c.fillText(title,W/2,small?H*.57:H*.61,W-40);
                if(small){c.font='700 21px monospace';c.fillText(small,W/2,H*.78,W-42);}
            }).mesh;
        }
        function floor(to,x,y,z,w,d,mat='floor'){
            const m=mesh(to,geometry.quad,mat,x,y,z,false);m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);return m;
        }
        function instances(to,shape,mat,items,cast=true){
            const m=new T.InstancedMesh(shape,typeof mat==='string'?materials[mat]:mat,items.length);const obj=new T.Object3D();
            items.forEach((v,i)=>{obj.position.set(...v.p);obj.rotation.set(...(v.r||[0,0,0]));obj.scale.set(...v.s);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(v.c)m.setColorAt(i,new T.Color(v.c));});
            m.castShadow=cast;m.receiveShadow=true;to.add(m);return m;
        }
        function model(to,id,x,y,z,scale=1,angle=0){
            const anchor=group(to,x,y,z);anchor.rotation.y=angle;anchor.scale.setScalar(scale);
            const row=Clavis.JanusModels?.[id];if(!row)return anchor;
            let p=meshes.get(id);
            if(!p){p=new GLTFLoader().parseAsync(JSON.stringify(row),'').then(result=>{
                const gltf=result.scene;
                gltf.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;remember(m.geometry);
                    for(const mat of [].concat(m.material)){remember(mat);for(const v of Object.values(mat))if(v?.isTexture)remember(v);}});
                if(!alive){for(const key of disposable)key.dispose?.();disposable.clear();return null;}
                return gltf;
            }).catch(()=>null);meshes.set(id,p);}
            pending.add(p);p.then(obj=>{if(alive&&obj){anchor.add(obj.clone(true));update();}pending.delete(p);});return anchor;
        }
        // Large enough to carry the sky's lighting, while still shipping as a local asset.
        if(Clavis.JanusSky)new RGBELoader().load(Clavis.JanusSky,t=>{
            if(!alive){t.dispose();return;}t.mapping=T.EquirectangularReflectionMapping;sky=remember(t);
            const generator=new T.PMREMGenerator(renderer);environment=remember(generator.fromEquirectangular(t));generator.dispose();update();
        },undefined,()=>{});
        return {T,AMBER,RED,CYAN,geo:geometry,mat:materials,material,surface,mesh,group,box,ball,cylinder,beam,tube,disk,glow,light,spot,panel,placard,floor,instances,model,remember,
            get sky(){return sky;},get env(){return environment?.texture;}, get pending(){return pending.size;},
            dispose(){alive=false;for(const o of disposable)o.dispose?.();disposable.clear();}}
    }
    Clavis.JanusBau={vorbereiten,menge};
})();
