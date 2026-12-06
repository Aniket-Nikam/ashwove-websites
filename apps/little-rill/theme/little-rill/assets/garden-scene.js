/* A small cut-paper puppet stage: static artwork, independently weighted joints. */
(() => {
    const hero = document.querySelector('.hero');
    const stage = hero?.querySelector('.paper-theatre');
    if (!stage) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const effects = new Set();
    const rigs = [];
    let ready = false, visible = false, autoReady = false, frame = 0, started = -Infinity;
    const duration = 4800;

    function makeRig(actor, kind) {
        const image = actor.querySelector('img');
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
        if (!gl) return null;
        const vertex = `
          attribute vec2 a_position;
          varying vec2 v_uv;
          uniform vec3 u_pose;
          uniform float u_kind;
          uniform float u_aspect;
          vec2 turn(vec2 p, vec2 pivot, float angle) {
            vec2 q = (p-pivot)*vec2(u_aspect,1.);
            float c=cos(angle),s=sin(angle);
            return vec2(q.x*c-q.y*s,q.x*s+q.y*c)/vec2(u_aspect,1.)+pivot;
          }
          void main() {
            vec2 p=a_position; v_uv=a_position;
            vec2 neck=vec2(.64,.51), shoulder=vec2(.51,.57);
            float head=(1.-smoothstep(.43,.57,p.y))*smoothstep(.25,.42,p.x);
            float arm=smoothstep(.50,.72,p.x)*smoothstep(.54,.70,p.y);
            if(u_kind>.5 && u_kind<1.5) {
              neck=vec2(.60,.52); shoulder=vec2(.64,.56);
              head=(1.-smoothstep(.45,.58,p.y))*smoothstep(.04,.15,p.x);
              arm=(1.-smoothstep(.48,.70,p.x))*smoothstep(.40,.51,p.y)*(1.-smoothstep(.72,.82,p.y));
            }
            if(u_kind>1.5) {
              neck=vec2(.61,.53); shoulder=vec2(.69,.60);
              head=(1.-smoothstep(.45,.59,p.y))*smoothstep(.10,.25,p.x);
              arm=(1.-smoothstep(.53,.76,p.x))*smoothstep(.48,.59,p.y)*(1.-smoothstep(.83,.92,p.y));
            }
            p=mix(p,turn(p,neck,u_pose.x),head);
            p=mix(p,turn(p,shoulder,u_pose.y),arm);
            p.y-=u_pose.z*sin(3.14159*clamp(p.y/.93,0.,1.));
            p=p*.91+vec2(.045);
            gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
          }`;
        const fragment = 'precision mediump float; varying vec2 v_uv; uniform sampler2D u_image; void main(){gl_FragColor=texture2D(u_image,v_uv);}';
        function shader(type, source) {
            const item=gl.createShader(type); gl.shaderSource(item,source); gl.compileShader(item);
            if(!gl.getShaderParameter(item,gl.COMPILE_STATUS)) throw new Error('Garden puppet shader could not compile');
            return item;
        }
        try {
            const program=gl.createProgram(); gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex)); gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment)); gl.linkProgram(program);
            if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error('Garden puppet shader could not link');
            gl.useProgram(program);
            const points=[]; const columns=24, rows=28;
            for(let y=0;y<rows;y++) for(let x=0;x<columns;x++) {
                const l=x/columns,r=(x+1)/columns,t=y/rows,b=(y+1)/rows;
                points.push(l,t,r,t,l,b,l,b,r,t,r,b);
            }
            const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
            const position=gl.getAttribLocation(program,'a_position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
            const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
            gl.uniform1f(gl.getUniformLocation(program,'u_kind'),kind);
            gl.uniform1f(gl.getUniformLocation(program,'u_aspect'),image.naturalWidth/image.naturalHeight);
            const pose=gl.getUniformLocation(program,'u_pose');
            const restArm=[.015,-.16,-.03][kind];
            let current=[0,restArm,0];
            function draw(head=0,arm=restArm,breath=0) {
                current=[head,arm,breath]; gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform3f(pose,head,arm,breath);gl.drawArrays(gl.TRIANGLES,0,points.length/2);
            }
            function resize() {
                const width=Math.max(1,Math.round(actor.clientWidth*1.1*Math.min(devicePixelRatio,2)));
                const height=Math.max(1,Math.round(width*image.naturalHeight/image.naturalWidth));
                if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);draw(...current);}
            }
            actor.append(canvas); resize(); draw(); actor.classList.add('is-rigged');
            canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();actor.classList.remove('is-rigged');});
            if('ResizeObserver' in window) new ResizeObserver(resize).observe(actor);
            return {actor,draw,kind,restArm};
        } catch { canvas.remove(); return null; }
    }

    function effect(selector, keys, options={}) {
        const target=stage.querySelector(selector);
        if(!target||preference.matches) return;
        const animation=target.animate(keys,{duration,easing:'ease-in-out',...options});
        effects.add(animation); animation.finished.catch(()=>{}).finally(()=>effects.delete(animation));
    }
    function stop() {
        cancelAnimationFrame(frame); frame=0;
        for(const animation of effects) animation.cancel(); effects.clear();
        for(const rig of rigs) rig.draw();
        stage.querySelector('.pouring-water').style.opacity='0';
        stage.dataset.playing='false';
    }
    function play() {
        if(!ready||!visible||document.hidden||preference.matches||performance.now()-started<1200) return;
        stop(); started=performance.now(); stage.dataset.playing='true';
        effect('.actor-boat',[{transform:'translate(0,0) rotate(0deg)'},{transform:'translate(8px,-7px) rotate(-4deg)',offset:.28},{transform:'translate(18px,1px) rotate(3deg)',offset:.65},{transform:'translate(0,0) rotate(0deg)'}]);
        effect('.actor-bird-one',[{transform:'translate(0,0) rotate(-4deg)'},{transform:'translate(85px,-34px) rotate(6deg) scaleY(.88)',offset:.4},{transform:'translate(120px,-5px) rotate(-3deg)',offset:.72},{transform:'translate(0,0) rotate(0deg)'}]);
        effect('.actor-bird-two',[{transform:'translate(0,0)'},{transform:'translate(-48px,22px) rotate(-9deg)',offset:.5},{transform:'translate(0,0)'}]);
        effect('.actor-canopy',[{transform:'rotate(0deg)'},{transform:'rotate(2.3deg)',offset:.35},{transform:'rotate(-1.2deg)',offset:.72},{transform:'rotate(0deg)'}]);
        effect('.actor-poppies',[{transform:'rotate(0deg)'},{transform:'rotate(-3deg)',offset:.45},{transform:'rotate(1.8deg)',offset:.76},{transform:'rotate(0deg)'}]);
        effect('.actor-sprig',[{transform:'rotate(0deg)'},{transform:'rotate(5deg)',offset:.4},{transform:'rotate(-3deg)',offset:.7},{transform:'rotate(0deg)'}]);
        for(const actor of stage.querySelectorAll('.actor-boy:not(.is-rigged), .actor-pink:not(.is-rigged), .actor-yellow:not(.is-rigged)')) effect(`.actor-${actor.dataset.puppet}`,[{transform:'rotate(0deg)'},{transform:'rotate(-2deg)',offset:.45},{transform:'rotate(0deg)'}]);
        const water=stage.querySelector('.pouring-water');
        function paint(now) {
            const p=Math.min(1,(now-started)/duration), envelope=Math.sin(p*Math.PI);
            rigs.forEach((rig,index)=>{
                const wave=Math.sin(p*Math.PI*2+index*.7)*envelope;
                rig.draw(wave*.055,rig.restArm+Math.sin(p*Math.PI)*[.06,-.075,-.09][rig.kind],Math.sin(p*Math.PI*3)*envelope*.006);
            });
            water.style.opacity=String(Math.max(0,Math.sin(p*Math.PI))*0.9);
            water.style.strokeDashoffset=String(-p*55);
            if(p<1&&!preference.matches&&visible&&!document.hidden) frame=requestAnimationFrame(paint);
            else {frame=0;for(const rig of rigs)rig.draw();water.style.opacity='0';stage.dataset.playing='false';}
        }
        frame=requestAnimationFrame(paint);
    }
    Promise.all(Array.from(stage.querySelectorAll('img')).map(image=>image.decode())).then(()=>{
        ['boy','pink','yellow'].forEach((name,index)=>{const rig=makeRig(stage.querySelector(`.actor-${name}`),index);if(rig)rigs.push(rig);});
        ready=true;hero.querySelector('.hero-art').classList.add('theatre-ready');stage.dataset.rigs=String(rigs.length);if(autoReady)play();
    }).catch(()=>{}); // The saved WordPress illustration remains if any asset fails.
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
        const ratio=entries[0].intersectionRatio;
        visible=ratio>.12;
        autoReady=ratio>=(innerWidth<=650?.72:.3);
        if(autoReady)play();else if(!visible)stop();
    },{threshold:[0,.12,.3,.72]}).observe(hero.querySelector('.hero-art'));
    else {visible=true;autoReady=true;}
    hero.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')play();});
    hero.querySelector('.hero-art').addEventListener('click',play);
    hero.addEventListener('focusin',play);
    preference.addEventListener('change',()=>{stop();if(!preference.matches)play();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else play();});
})();
