import { ArrowUpRight, Code2, Gamepad2, Linkedin, Radio, Sparkles, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'

const developers = [
  {
    name: 'Divyansh Gala',
    role: 'Co-developer · Backend & Game Systems',
    handle: 'linkedin.com/in/ansh78',
    url: 'https://www.linkedin.com/in/ansh78/',
    initials: 'DG',
    accent: 'red',
    bio: 'Built the data layer, game logic, multiplayer flow, validation, timers, room state and the systems that keep every move in sync.',
    tags: ['Supabase', 'Game Logic', 'Realtime'],
  },
  {
    name: 'Utkarsh Thakur',
    role: 'Co-developer · Frontend & Product Experience',
    handle: 'linkedin.com/in/utkarsh-dev04',
    url: 'https://www.linkedin.com/in/utkarsh-dev04/',
    initials: 'UT',
    accent: 'silver',
    bio: 'Brings the playable experience together — turning the backend into a fast, polished interface built around the way people actually play.',
    tags: ['Frontend', 'UX', 'Product'],
  },
]

const buildStats = [
  { value: '6,082', label: 'Cricketers', icon: Users },
  { value: '5', label: 'Game modes', icon: Gamepad2 },
  { value: '3×3', label: 'Core grid', icon: Sparkles },
  { value: 'LIVE', label: 'Realtime play', icon: Radio },
]

const principles = [
  ['Cricket first', 'The entire game is built around cricket knowledge, not generic trivia dressed up as a sports game.'],
  ['Fast to understand', 'A player should see the grid, understand the challenge and make the first move without a tutorial wall.'],
  ['Built to compete', 'Local play, private rooms, timers, rematches and realtime state make the game feel like a proper head-to-head match.'],
]

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="about-page">
        <section className="about-hero container">
          <div className="about-hero-copy">
            <motion.div
              className="live-chip"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="live-pulse" /> BUILT BY TWO CRICKET NERDS
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: .08 }}
            >
              THE PEOPLE<br />
              <span>BEHIND THE GRID.</span>
            </motion.h1>

            <motion.p
              className="about-lead"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: .16 }}
            >
              CRICGRID started with a simple idea: cricket knowledge should feel like a game, not a quiz. We built the board, the database, the multiplayer system and the experience around that idea.
            </motion.p>

            <div className="about-hero-actions">
              <Link className="button button-primary button-large" to="/local">
                Play CRICGRID <ArrowUpRight size={17} />
              </Link>
              <a className="text-link" href="#developers">
                Meet the developers <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          <motion.div
            className="about-logo-card"
            initial={{ opacity: 0, scale: .96, x: 12 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: .5, delay: .1 }}
          >
            <div className="about-logo-glow" />
            <div className="about-logo-kicker">
              <span><span className="live-pulse" /> CRICGRID</span>
              <span>ABOUT / 01</span>
            </div>
            <div className="about-logo-frame">
              <img src="/assets/cricgrid-logo.webp" alt="CRICGRID logo" />
            </div>
            <div className="about-logo-foot">
              <span>A TIC TAC TOE GAME</span>
              <span>CRICKET × STRATEGY</span>
            </div>
          </motion.div>
        </section>

        <section className="about-stats-section">
          <div className="container about-stats-grid">
            {buildStats.map(({ value, label, icon: Icon }, index) => (
              <motion.article
                className={`about-stat-card ${index === 0 ? 'is-featured' : ''}`}
                key={label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .25 }}
                transition={{ delay: index * .06 }}
              >
                <div className="about-stat-icon"><Icon size={16} /></div>
                <small>{label}</small>
                <strong>{value}</strong>
                <span>{index === 0 ? 'Players powering the question bank' : index === 1 ? 'From franchise to international play' : index === 2 ? 'Three-by-three tactical board' : 'Online rooms update live'}</span>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="section about-build-section">
          <div className="container about-build-grid">
            <div>
              <span className="eyebrow">WHY WE BUILT IT</span>
              <h2>Cricket logic.<br /><span>Game instincts.</span></h2>
              <p className="about-copy">
                Every part of CRICGRID is meant to create the same feeling as a close game with friends: you know the answer, but you have to decide whether now is the right time to use it.
              </p>
            </div>
            <div className="about-principles">
              {principles.map(([title, text], index) => (
                <article className="about-principle" key={title}>
                  <span>0{index + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section about-developers-section" id="developers">
          <div className="container">
            <div className="section-heading about-section-heading">
              <div>
                <span className="eyebrow">THE BUILD TEAM</span>
                <h2>Two developers.<br /><span>One grid.</span></h2>
              </div>
              <p>Different sides of the stack, same obsession with making the game feel sharp, fast and fun.</p>
            </div>

            <div className="developer-grid">
              {developers.map((developer, index) => (
                <motion.article
                  className={`developer-card developer-${developer.accent}`}
                  key={developer.name}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: .2 }}
                  transition={{ delay: index * .1 }}
                >
                  <div className="developer-topline">
                    <span>DEVELOPER / 0{index + 1}</span>
                    <Code2 size={16} />
                  </div>
                  <div className="developer-avatar">{developer.initials}</div>
                  <div className="developer-content">
                    <p className="developer-role">{developer.role}</p>
                    <h3>{developer.name}</h3>
                    <p className="developer-bio">{developer.bio}</p>
                    <div className="developer-tags">
                      {developer.tags.map((tag) => <span key={tag}>{tag}</span>)}
                    </div>
                    <a className="developer-link" href={developer.url} target="_blank" rel="noreferrer">
                      <Linkedin size={15} />
                      {developer.handle}
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="about-cta-section">
          <div className="container about-cta-panel">
            <div>
              <span className="eyebrow">READY?</span>
              <h2>Think you know cricket<br /><span>better than your friend?</span></h2>
            </div>
            <Link className="button button-primary button-large" to="/local">
              Enter the grid <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <Link className="brand" to="/">
            <span className="brand-mark"><span /></span>
            <span className="brand-word">CRIC<span>GRID</span></span>
          </Link>
          <span>BUILT FOR CRICKET FANS. MADE FOR FRIENDLY RIVALRIES.</span>
          <span>© 2026 CRICGRID</span>
        </div>
      </footer>
    </>
  )
}
