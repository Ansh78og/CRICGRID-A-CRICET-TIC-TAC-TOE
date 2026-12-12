import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function ModeCard({ to, number, title, description, icon: Icon, detail, accent = false }) {
  return (
    <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }}>
      <Link to={to} className={`mode-card ${accent ? 'mode-card-accent' : ''}`}>
        <div className="mode-card-top">
          <span className="mode-number">{number}</span>
          <span className="mode-icon"><Icon size={19} strokeWidth={1.8} /></span>
        </div>
        <div className="mode-card-copy">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <div className="mode-card-bottom"><span>{detail}</span><ArrowUpRight size={18} /></div>
      </Link>
    </motion.div>
  )
}
