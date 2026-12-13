import React,{useLayoutEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './style.css'

const motion = matchMedia('(prefers-reduced-motion: reduce)')
function Arrow({down=false}){
 return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden><path d={down?'M12 2v19M4 13l8 8 8-8':'M4 20 19 5M5 5h14v14'}/></svg>
}
function Header(){
 return <header>
 <a href="/" className="brand" aria-label="STILL home"><svg width="39" viewBox="0 0 40 36" fill="currentColor" aria-hidden><path d="M0 34V12l6-3v25zm10 0V7l6-3v30zm10 0V2l6 3v29zm10 0V7l6 3v24z"/></svg>STILL</a>
 <nav><a href="/residence">The Residence</a><a href="/studio">Studio</a></nav>
 <a className="link" href="/enquiry">Project enquiry <Arrow/></a>
 </header>
}
function Dial({day,toggle}:{day:boolean,toggle:()=>void}){
 return <button className="dial" aria-label="Daylight" aria-pressed={day} onClick={toggle}>
 <svg viewBox="0 0 148 66" aria-hidden>
 {Array.from({length:41},(_,i)=><path key={i} transform={'rotate('+(i-20)*4+' 74 74)'} d={'M74 3v'+(i%5?5:10)} stroke="currentColor" opacity={i%5?.6:1}/>)}
 <g className="orb" style={{transform:'rotate('+(day?-55:55)+'deg)'}}><circle cx="74" cy="7" r="6" fill="currentColor"/></g>
 <path stroke="currentColor" fill="none" d="M3 64h142M60 64a14 14 0 0 1 28 0M74 39v6M56 46l5 5M92 46l-5 5"/>
 </svg><span><b>Day</b><b>Dusk</b></span></button>
}
function Journey(){
 const [day,setDay]=useState(false)
 const wrap=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
 const ctx=gsap.context(()=>{
 if(!motion.matches)gsap.timeline().from('.camera',{scale:1.085,duration:1.9,ease:'power3.out'})
 .from('h1 span',{yPercent:110,stagger:.12,duration:1,ease:'power4.out'},.08)
 .from('.scroll,.dial',{y:18,opacity:0,duration:.7},.66)
 const tl=gsap.timeline({paused:true,defaults:{ease:'none'}})
 .to('.hero',{yPercent:45,opacity:0,duration:.24},0)
 .to('.photo',{scale:1.36,duration:1,ease:'power1.inOut'},0)
 .fromTo('.sun',{clipPath:'polygon(-25% 0,-24% 0,-45% 100%,-46% 100%)'},{clipPath:'polygon(-25% 0,149% 0,128% 100%,-46% 100%)',duration:.76},.12)
 const update=()=>tl.progress(Math.min(1,scrollY/innerHeight/1.4))
 update();window.addEventListener('scroll',update)
 return ()=>window.removeEventListener('scroll',update)
 },wrap)
 return ()=>ctx.revert()
 },[])
 return <div className="journey" ref={wrap}>
 <div className="stage">
 <div className="camera"><div className="photo">
 <img src="/dusk.webp" alt="A gum tree framed by two wings of a timber and glass house at dusk"/>
 <div className="sun"><img src="/day.webp" alt=""/></div>
 <div className={'manual '+(day?'lit':'')}><img src="/day.webp" alt=""/></div>
 </div></div>
 <div className="hero"><h1><div><span>An Architecture</span></div><div><span><em>of Light</em></span></div></h1>
 <a className="scroll" href="#house"><Arrow down/>Scroll to explore</a>
 <Dial day={day} toggle={()=>setDay(!day)}/></div>
 </div><div id="house"/></div>
}
createRoot(document.getElementById('root')!).render(<><Header/><Journey/></>)
