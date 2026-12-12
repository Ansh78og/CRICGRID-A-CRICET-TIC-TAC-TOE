import { ArrowDownRight, ArrowRight, ArrowUpRight, Globe2, ShieldCheck, Users, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import ModeCard from '../components/ModeCard.jsx'

const steps = [
  { no: '01', title: 'Read the grid', text: 'Each square pairs one row criterion with one column criterion.' },
  { no: '02', title: 'Name a cricketer', text: 'Pick a player who has represented both sides on that square.' },
  { no: '03', title: 'Own the line', text: 'Claim three squares in a row, column, or diagonal to win.' },
]

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-section container">
          <div className="hero-copy">
            <motion.div className="live-chip" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}>
              <span className="live-pulse" /> THE CRICKET BRAIN GAME
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .16 }}>
              CLAIM THE GRID.<br /><span>NAME THE LEGENDS.</span>
            </motion.h1>
            <motion.p className="hero-description" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .25 }}>
              Cricket knowledge meets tactical play. Find the player who fits the square, outthink your rival, and own the board.
            </motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .32 }}>
              <Link className="button button-primary button-large" to="/play">Start a game <ArrowRight size={18} /></Link>
              <a className="text-link" href="#how-to-play">How it works <ArrowDownRight size={16} /></a>
            </motion.div>
            <div className="hero-proof"><div className="mini-avatars"><span>VK</span><span>ABD</span><span>MS</span></div><p><b>Know your cricket?</b><br />Prove it on the grid.</p></div>
            <div className="developer-credits">
  <span>
    Front-end Dev —{' '}
    <a
      href="https://www.linkedin.com/in/utkarsh-dev04"
      target="_blank"
      rel="noopener noreferrer"
    >
      Utkarsh Thakur
    </a>
  </span>

  <span className="developer-divider">|</span>

  <span>
    Back-end Dev —{' '}
    <a
      href="https://www.linkedin.com/in/ansh78/"
      target="_blank"
      rel="noopener noreferrer"
    >
      Divyansh Gala
    </a>
  </span>
</div>
          </div>
          
          <motion.div className="hero-board-card" initial={{ opacity: 0, scale: .97, x: 12 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: .5, delay: .2 }}>
            <div className="hero-card-glow" />
            <div className="preview-topline"><span><i className="live-pulse" /> MATCH PREVIEW</span><span>01 / 09</span></div>
            <div className="preview-score"><div><small>PLAYER 01</small><b>2</b><em>SQUARES</em></div><span className="preview-vs">VS</span><div className="preview-player-two"><small>PLAYER 02</small><b>1</b><em>SQUARE</em></div></div>
            <div className="preview-turn">PLAYER 1'S TURN <Zap size={14} fill="currentColor" /></div>
            <div className="mini-board">
              <div className="mini-empty" />
              <div className="mini-col">RCB</div><div className="mini-col">CSK</div><div className="mini-col">MI</div>
              <div className="mini-row"><span>🇮🇳 IND</span></div><div className="mini-player mini-player-red">VIRAT<br /><b>KOHLI</b></div><div className="mini-empty"><span>＋</span></div><div className="mini-player mini-player-silver">ROHIT<br /><b>SHARMA</b></div>
              <div className="mini-row"><span>🇦🇺 AUS</span></div><div className="mini-empty"><span>＋</span></div><div className="mini-player mini-player-dark">SHANE<br /><b>WATSON</b></div><div className="mini-empty"><span>＋</span></div>
              <div className="mini-row"><span>🇿🇦 SA</span></div><div className="mini-player mini-player-silver">AB DE<br /><b>VILLIERS</b></div><div className="mini-empty"><span>＋</span></div><div className="mini-empty"><span>＋</span></div>
            </div>
            <div className="preview-footer"><span>IPL CLASSICS</span><span>ROUND 01</span></div>
          </motion.div>
          <a className="scroll-cue" href="#modes"><span>SCROLL TO PLAY</span><ArrowDownRight size={15} /></a>
        </section>

        <section className="section modes-section" id="modes">
          <div className="container">
            <div className="section-heading"><div><span className="eyebrow">PICK YOUR ARENA</span><h2>Three ways to play.</h2></div><p>Challenge the AI, play online, or face off side by side.</p></div>
            <div className="mode-grid">
              <ModeCard to="/campaign" number="03" title="Campaign" description="Test your knowledge against CRICGRID AI and conquer endless levels." icon={Zap} detail="PLAY VS AI" />
              <ModeCard to="/online" number="01" title="Online multiplayer" description="Create a room, invite a friend, and go head-to-head from anywhere." icon={Globe2} detail="PLAY ONLINE" accent />
              <ModeCard to="/local" number="02" title="Local multiplayer" description="One device. Two players. Set up a quick match and pass it back." icon={Users} detail="SAME DEVICE" />
            </div>
          </div>
        </section>

        <section className="section how-section" id="how-to-play">
          <div className="container">
            <div className="section-heading"><div><span className="eyebrow">EASY TO LEARN. HARD TO MASTER.</span><h2>Make every square count.</h2></div><ShieldCheck className="section-stamp" size={42} strokeWidth={1.2} /></div>
            <div className="steps-grid">{steps.map((step) => <article className="step-card" key={step.no}><span className="step-number">{step.no}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
          </div>
        </section>

        <section className="section rules-section" id="rules">
          <div className="container rules-panel">
            <div><span className="eyebrow">THE RULEBOOK</span><h2>Cricket logic.<br /><span>Classic strategy.</span></h2><p>Every answer needs to satisfy both labels. Choose carefully: a player can only be used once in a match, and a wrong answer passes the turn.</p><Link to="/play" className="button button-outline">Got it — let’s play <ArrowUpRight size={16} /></Link></div>
            <div className="rules-list"><div><b>01</b><span><strong>Match both criteria</strong><small>The player must fit the row and column on the selected square.</small></span></div><div><b>02</b><span><strong>One player, one square</strong><small>Once a cricketer is on the board, they cannot be picked again.</small></span></div><div><b>03</b><span><strong>Three in a line wins</strong><small>Complete a row, column, or diagonal before your opponent.</small></span></div></div>
          </div>
        </section>
      </main>
      <footer className="site-footer"><div className="container footer-inner"><Link className="brand" to="/"><span className="brand-mark"><span /></span><span className="brand-word">CRIC<span>GRID</span></span></Link><span>BUILT FOR CRICKET FANS. MADE FOR FRIENDLY RIVALRIES.</span><span>© 2026 CRICGRID</span></div></footer>
    </>
  )
}
