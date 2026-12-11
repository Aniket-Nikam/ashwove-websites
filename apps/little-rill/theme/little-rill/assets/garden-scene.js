/* A small cut-paper puppet stage: static artwork, independently weighted joints. */
(() => {
    const hero = document.querySelector('.hero');
    const stage = hero?.querySelector('.paper-theatre');
    if (!stage) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    stage.dataset.playing='false';
    const rigs = [];
    // Repeat only the existing river-bank pixels in front of the moving boat.
    // Explicit cover geometry keeps the occlusion aligned at every aspect ratio.
    const bank = document.createElement('div');
    bank.className = 'river-foreground';
    const bankImage = document.createElement('img');
    bankImage.src = stage.querySelector('.theatre-background').src;
    bankImage.alt = '';
    bank.append(bankImage);stage.append(bank);
    function alignBank(){
      const w=stage.clientWidth,h=stage.clientHeight,scale=Math.max(w/1536,h/1024);
      const mobile=matchMedia('(max-width:650px)').matches;
      Object.assign(bankImage.style,{width:1536*scale+'px',height:1024*scale+'px',left:(w-1536*scale)*(mobile?.72:.5)+'px',top:(h-1024*scale)*(mobile?.5:.6)+'px'});
    }
    new ResizeObserver(alignBank).observe(stage);alignBank();

    // Same normalized coordinate system as the dry cutout; the can and bank remain fixed.
    const water=document.createElementNS('http://www.w3.org/2000/svg','svg');
    water.setAttribute('viewBox','0 0 1683 935');water.setAttribute('class','garden-water');
    stage.querySelector('.actor-play-bank').append(water);
    const drops=Array.from({length:24},(_,i)=>{const el=document.createElementNS(water.namespaceURI,'ellipse');el.setAttribute('class','water-drop');el.setAttribute('rx','3.5');el.setAttribute('ry','6.2');water.append(el);return el;});
    function pour(seconds){drops.forEach((el,i)=>{const lane=i%3,t=(seconds*1+Math.floor(i/3)/8)%1;const x=1182+lane*4-(48+lane*22)*t,y=521+lane*8+145*t*t;el.setAttribute('cx',x.toFixed(2));el.setAttribute('cy',y.toFixed(2));el.setAttribute('opacity',String(Math.min(1,t*12,(1-t)*9)*.95));el.setAttribute('transform','rotate(24 '+x+' '+y+')');});}
    let ready = false, visible = false, autoReady = false, frame = 0, started = -Infinity;
    const duration = 8000;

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
          uniform mediump float u_kind;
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
            if(u_kind>3.5) {
              // Only the children's heads move: the mat, knees, hands, can and
              // seedling tray keep their shared contact with the garden bank.
              float boy=1.-smoothstep(.72,1.,length((p-vec2(.22,.27))/vec2(.12,.20)));
              float girl=1.-smoothstep(.72,1.,length((p-vec2(.45,.30))/vec2(.14,.20)));
              float gardener=1.-smoothstep(.72,1.,length((p-vec2(.84,.25))/vec2(.13,.22)));
              p=mix(p,turn(p,vec2(.24,.43),u_pose.x),boy);
              p=mix(p,turn(p,vec2(.45,.44),-u_pose.x*.8),girl);
              p=mix(p,turn(p,vec2(.83,.46),u_pose.y),gardener);
            } else if(u_kind>2.5) {
              float wing=(1.-smoothstep(.51,.62,p.y))*(1.-smoothstep(.57,.68,p.x))*smoothstep(.21,.29,p.x);
              // Rotate the paper wing around its shoulder; do not squash the bird.
              p=mix(p,turn(p,vec2(.60,.56),u_pose.x),wing);
            } else {
            p=mix(p,turn(p,neck,u_pose.x),head);
            p=mix(p,turn(p,shoulder,u_pose.y),arm);
            p.y-=u_pose.z*sin(3.14159*clamp(p.y/.93,0.,1.));
            }
            if(u_kind<3.5)p=p*.91+vec2(.045);
            gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
          }`;
        const fragment = 'precision mediump float; varying vec2 v_uv; uniform sampler2D u_image; void main(){gl_FragColor=texture2D(u_image,v_uv);}';
        function shader(type, source) {
            const item=gl.createShader(type); gl.shaderSource(item,source); gl.compileShader(item);
            if(!gl.getShaderParameter(item,gl.COMPILE_STATUS)) throw new Error('Garden puppet shader could not compile: '+gl.getShaderInfoLog(item));
            return item;
        }
        try {
            const program=gl.createProgram(); gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex)); gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment)); gl.linkProgram(program);
            if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error('Garden puppet shader could not link: '+gl.getProgramInfoLog(program));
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
            const restArm=[.015,-.16,-.03][kind] ?? 0;
            let current=[0,restArm,0];
            function draw(head=0,arm=restArm,breath=0) {
                current=[head,arm,breath]; gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform3f(pose,head,arm,breath);gl.drawArrays(gl.TRIANGLES,0,points.length/2);
            }
            function resize() {
                const width=Math.max(1,Math.round(actor.clientWidth*(kind===4?1:1.1)*Math.min(devicePixelRatio,2)));
                const height=Math.max(1,Math.round(width*image.naturalHeight/image.naturalWidth));
                if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);draw(...current);}
            }
            actor.append(canvas); resize(); draw(); actor.classList.add('is-rigged');
            canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();actor.classList.remove('is-rigged');});
            if('ResizeObserver' in window) new ResizeObserver(resize).observe(actor);
            return {actor,draw,kind,restArm};
        } catch (error) { stage.dataset.rigError=error.message; canvas.remove(); return null; }
    }

    function stop(){cancelAnimationFrame(frame);frame=0;for(const rig of rigs)rig.draw();stage.dataset.playing='false';for(const name of ['bird-one','bird-two']){const actor=stage.querySelector('.actor-'+name);actor.style.transform='';actor.style.opacity='';}}
    function play(){
      if(!ready||!visible||document.hidden||preference.matches||frame)return;
      started=performance.now();stage.dataset.playing='true';
      function paint(now){
        const seconds=(now-started)/1000,p=((now-started)%duration)/duration,a=p*Math.PI*2,w=stage.clientWidth;
        rigs.forEach((rig,i)=>{
          if(rig.kind===4){rig.draw(Math.sin(a)*.018,Math.sin(a+.8)*.014,0);return;}
          const flap=.20*Math.sin(seconds*Math.PI*3.4+i)*(.4+.6*Math.pow(Math.sin(seconds*.8+i),2));rig.draw(flap,0,0);rig.actor.dataset.wing=flap.toFixed(3);
        });
        const transforms={boat:'translate('+Math.sin(a)*8+'px,'+Math.cos(a)*3+'px) rotate('+Math.sin(a)*2+'deg)',canopy:'rotate('+Math.sin(a)*1.2+'deg)',poppies:'rotate('+Math.sin(a+.6)*1.5+'deg)',sprig:'rotate('+Math.sin(a+.4)*2+'deg)'};
        for(const [name,value] of Object.entries(transforms))stage.querySelector('.actor-'+name).style.transform=value;
        ['bird-one','bird-two'].forEach((name,i)=>{
          const actor=stage.querySelector('.actor-'+name),flight=(seconds/(i?17:14)+(i?.48:0))%1;
          const narrow=innerWidth<=850,start=narrow?-.24:.50,end=1.12;
          const x=w*(start+(end-start)*flight),y=Math.sin(flight*Math.PI*2+i)*stage.clientHeight*.035;
          actor.style.transform='translate('+x+'px,'+y+'px) rotate('+(-5+Math.sin(flight*Math.PI*2)*3)+'deg)';
          actor.style.opacity=String(Math.min(1,flight*10));
          actor.querySelector('canvas, img').style.scale='1 1';
          actor.dataset.flight=flight.toFixed(3);
        });
        pour(p*8);stage.dataset.phase=p.toFixed(4);frame=requestAnimationFrame(paint);
      }frame=requestAnimationFrame(paint);
    }
    Promise.all(Array.from(stage.querySelectorAll('img')).map(image=>image.decode())).then(()=>{
        ['bird-one','bird-two'].forEach((name,index)=>{const rig=makeRig(stage.querySelector(`.actor-${name}`),3);if(rig)rigs.push(rig);});
        const playRig=makeRig(stage.querySelector('.actor-play-bank'),4);if(playRig)rigs.push(playRig);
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
