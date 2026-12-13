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
    // Positions in the 1683 × 935 dry-bank illustration. Each jet starts at a
    // hole on the rose and ends on the strip of soil between the two stems.
    const holes = [[1181,531,1129],[1185,519,1136],[1190,508,1143],[1188,543,1146]];
    const drops = holes.flatMap(([x,y,soil],lane) => Array.from({length:4},(_,i)=>{
        const group=document.createElementNS(water.namespaceURI,'g');
        group.innerHTML='<path class="water-drop" d="M0 -6 Q-3 -1 -2.6 2 Q-2 5 .5 5 Q4 4 2.5 .6 Z"/><path class="water-glint" d="M-1 -2 Q-2.8 2 -.7 3 L0 2 Z"/>';
        water.append(group);
        return {group,x,y,soil,phase:i*.25+lane*.087+.024*Math.sin(i*7+lane),
            size:.65+.30*Math.cos(i*4+lane)**2,cycles:11+lane%3};
    }));
    function pour(seconds){
        for(const {group,x,y,soil,phase,size,cycles} of drops){
            const t=(seconds*cycles/8+phase)%1;
            const dx=soil-x+Math.sin(phase*31)*4;
            const dy=694-y;
            const px=x+dx*t, py=y+16*t+(dy-16)*t*t;
            const rotation=Math.atan2(-dx,16+2*(dy-16)*t)*180/Math.PI;
            const taper=Math.min(1,t*16,(1-t)*12);
            group.setAttribute('opacity',.94*taper);
            group.setAttribute('transform','translate('+px+' '+py+') rotate('+rotation+') scale('+size+' '+size*(.73+t*.52)+')');
        }
    }
    let ready = false, visible = false, frame = 0, elapsed = 0, lastPaint = 0;
    const duration = 8000;

    // Paths follow the actual feather and neck seams of paper-bird.webp.
    // Work at a fixed 3:2 ratio. The head, beak, breast and tail never
    // share vertices or a transform with the moving feather cutout.
    function makeBird(actor) {
        const image=actor.querySelector('img');
        const canvas=document.createElement('canvas');
        canvas.setAttribute('aria-hidden','true');
        const ctx=canvas.getContext('2d');
        if (!ctx || !window.Path2D) return null;
        const wing=new Path2D('M140 15 H470 L496 222 Q521 264 565 278 Q556 303 530 319 Q470 366 424 374 Q388 377 367 355 L275 344 L138 317 Z');
        const body=new Path2D('M500 222 L493 130 H735 V557 H120 V373 L332 376 L363 352 Q399 370 433 365 L528 300 L535 274 L516 242 Z');
        const neck=new Path2D('M502 215 Q493 237 472 259 L537 285 L546 268 L519 231 Z');
        const still=document.createElement('canvas');
        const base=still.getContext('2d');
        if (!base) return null;
        let pose=0;
        function draw(flap=0) {
            pose=flap;
            ctx.clearRect(0,0,900,600);
            ctx.drawImage(still,0,0,900,600);
            ctx.save();
            ctx.translate(551,286);
            ctx.rotate(.85*(flap-.2));
            ctx.translate(-551,-286);
            ctx.clip(wing);
            ctx.drawImage(image,0,0,900,600);
            ctx.restore();
        }
        function resize() {
            // Supersample the small feathers and keep the raster aspect exact.
            const unit=Math.max(1,Math.ceil(actor.clientWidth*Math.min(devicePixelRatio*2,3)/3));
            canvas.width=still.width=3*unit;
            canvas.height=still.height=2*unit;
            for(const c of [ctx,base]) c.setTransform(unit/300,0,0,unit/300,0,0);
            base.save();
            base.clip(body);
            base.drawImage(image,0,0,900,600);
            base.restore();
            // The raised wing conceals a sliver of neck in the flat original.
            // Continue the same yellow paper underneath from the adjacent breast.
            base.save();
            base.clip(neck);
            base.drawImage(image,-27,16,900,600);
            base.restore();
            draw(pose);
        }
        actor.append(canvas);
        resize();
        actor.classList.add('is-rigged');
        new ResizeObserver(resize).observe(actor);
        return {actor,draw,kind:3};
    }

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
            canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();canvas.hidden=true;actor.classList.remove('is-rigged');});
            if('ResizeObserver' in window) new ResizeObserver(resize).observe(actor);
            return {actor,draw,kind,restArm};
        } catch (error) { stage.dataset.rigError=error.message; canvas.remove(); return null; }
    }

    const bird=stage.querySelector('.actor-bird-one');
    function stop(){
      cancelAnimationFrame(frame);
      frame=0;
      stage.dataset.playing='false';
      if(preference.matches)for(const rig of rigs)rig.draw();
    }
    function play(){
      if(!ready||!visible||document.hidden||preference.matches||frame)return;
      lastPaint=performance.now();stage.dataset.playing='true';
      function paint(now){
        elapsed+=Math.max(0,Math.min(80,now-lastPaint));
        lastPaint=now;
        const seconds=elapsed/1000,p=(elapsed%duration)/duration,a=p*Math.PI*2,w=stage.clientWidth;
        rigs.forEach((rig,i)=>{
          if(rig.kind===4){rig.draw(Math.sin(a)*.018,Math.sin(a+.8)*.014,0);return;}
          const flap=.20*Math.sin(seconds*Math.PI*3.4+i)*(.4+.6*Math.pow(Math.sin(seconds*.8+i),2));rig.draw(flap,0,0);rig.actor.dataset.wing=flap.toFixed(3);
        });
        const transforms={boat:'translate('+Math.sin(a)*8+'px,'+Math.cos(a)*3+'px) rotate('+Math.sin(a)*2+'deg)',canopy:'rotate('+Math.sin(a)*1.2+'deg)',poppies:'rotate('+Math.sin(a+.6)*1.5+'deg)',sprig:'rotate('+Math.sin(a+.4)*2+'deg)'};
        for(const [name,value] of Object.entries(transforms))stage.querySelector('.actor-'+name).style.transform=value;
        // Keep the original right-facing wing rig. Both loop endpoints
        // clear the clipped stage, including the canvas bleed.
        const flight=seconds%14/14, span=bird.offsetWidth*1.15;
        const x=(w+2*span)*flight-span;
        const rise=Math.sin(Math.PI*Math.max(0,(flight-.32)/.68));
        const y=stage.clientHeight*(.065*rise+.012*Math.sin(flight*Math.PI*4));
        bird.style.transform='translate('+x+'px,'+y+'px) rotate('+(-4+Math.sin(flight*Math.PI*4)*3)+'deg)';
        bird.dataset.flight=flight.toFixed(4);
        pour(p*8);stage.dataset.phase=p.toFixed(4);frame=requestAnimationFrame(paint);
      }paint(lastPaint);
    }
    // One server-rendered composition. Enhance it in place after decoding.
    // Failed WebGL contexts keep the same static image, with no poster swap.
    async function prepareGarden(){
        const images=Array.from(stage.querySelectorAll('img'));
        const decoded=await Promise.allSettled(images.map(image=>image.decode()));
        images.forEach((img,i)=>{if(decoded[i].status==='rejected' && !img.naturalWidth)img.hidden=true;});
        for(const name of ['bird-one','play-bank']){
            const actor=stage.querySelector('.actor-'+name);
            if(!actor.querySelector('img').naturalWidth)continue;
            const rig=name==='bird-one'?makeBird(actor):makeRig(actor,4);
            if(rig)rigs.push(rig);
        }
        stage.dataset.rigs=String(rigs.length);
        ready=true;
        const bounds=stage.getBoundingClientRect();
        visible=Math.min(bounds.bottom,innerHeight)-Math.max(bounds.top,0)>bounds.height*.12;
        if(visible)play();
    }
    prepareGarden().catch(()=>stop()).finally(()=>{
        stage.dataset.ready='true';
        document.dispatchEvent(new Event('gardenready'));
    });
    if('IntersectionObserver' in window)new IntersectionObserver(()=>{
        const bounds=stage.getBoundingClientRect();
        visible=Math.min(bounds.bottom,innerHeight)-Math.max(bounds.top,0)>bounds.height*.12;
        if(visible)play();else if(!visible)stop();
    },{threshold:[0,.12,.3,.72]}).observe(hero.querySelector('.hero-art'));
    else visible=true;
    hero.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')play();});
    hero.querySelector('.hero-art').addEventListener('click',play);
    hero.addEventListener('focusin',play);
    preference.addEventListener('change',()=>{stop();if(!preference.matches)play();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else play();});
})();
