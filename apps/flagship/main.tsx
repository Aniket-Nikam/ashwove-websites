import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {loom} from './loom'
import './style.css'
function Mark(){return <svg width="54" height="40" viewBox="0 0 58 40" fill="none" aria-hidden="true">{[0,9,18].map(x=><path key={x} transform={'translate('+x+' 0)'} d="M3 34 16 9Q20 1 24 9L37 34" stroke="currentColor" strokeWidth="6"/>)}</svg>}
function Hero({paused}:{paused:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>loom(ref.current!,paused),[paused])
 return <section className="opening"><div className="stage">
 <h1>Ashwove</h1><canvas ref={ref} aria-hidden="true"/>
 <div className="base"><p>Independent web design<br/>& development studio</p><a href="#work">Selected work <span className="circle">↓</span></a></div>
 </div></section>
}
function App(){
 const [paused,pause]=useState(matchMedia('(prefers-reduced-motion:reduce)').matches)
 return <><header><a href="/" aria-label="Ashwove Studio"><Mark/></a><nav><a href="#work">Work</a><a href="#services">Services</a><a href="#studio">Studio</a></nav><a className="cta" href="/enquiry">Start a project <span>↗</span></a></header>
 <Hero paused={paused}/><button className="motion" onClick={()=>pause(!paused)} aria-label={paused?'Play motion':'Pause motion'}>{paused?'▶':'Ⅱ'}</button>
 <div id="work" style={{height:'130vh'}}/></>
}
createRoot(document.getElementById('root')!).render(<App/>)
