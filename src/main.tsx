import {createRoot} from 'react-dom/client'
import '@fontsource/italiana/latin.css'
import '@fontsource-variable/dm-sans/index.css'
import './style.css'
import {Thread} from './Thread'
function Header(){return <header><a className="logo" href="/"><svg viewBox="0 0 60 42" aria-hidden="true">{Array.from({length:6},(_,i)=><path key={i.toString()} d={`M 1 ${39-i*2} Q 18 46 ${30+i} 3 Q ${34+i} ${-2+i} ${39+i*2} 28 T 59 25 Q 48 14 13 27`}/>)}</svg>Ashwove</a><nav><a href="/#work">Work</a><a href="/#services">Services & pricing</a><a href="/#studio">Studio</a></nav><a className="cta" href="/#start">Start a project ↗</a></header>}
function Opening(){return <div className="lead"><section className="hero"><Thread/><div className="title"><h1>Ashwove<br/><i>Studio</i></h1><p>Independent website design<br/>& development studio</p></div><a className="scroll" href="#work">↓　Selected work</a></section></div>}
createRoot(document.getElementById('root')!).render(<><Header/><Opening/><section id="work">Selected work</section></>)
