import { ArrowLeft, Brain, Globe2, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SiteHeader from '../components/SiteHeader.jsx'
import ModeCard from '../components/ModeCard.jsx'
import '../ai.css'

export default function PlayPage() {
  return (
    <>
      <SiteHeader />

      <motion.main
        className="container inner-page ai-play-page"
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
      >
        <Link className="back-link" to="/">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="ai-page-heading">
          <span className="eyebrow">PICK YOUR ARENA</span>

          <h1>
            Choose your battle<span className="title-period">.</span>
          </h1>

          <p>Three ways to play. One grid to conquer.</p>
        </div>

        <div className="ai-mode-grid">

          <ModeCard
            to="/campaign"
            number="01"
            title="Campaign"
            description="Test your knowledge against an increasingly intelligent AI. Conquer endless levels and beat your personal best."
            icon={Brain}
            detail="SINGLE PLAYER - ENDLESS"
            accent
          />

          <ModeCard
            to="/local"
            number="02"
            title="Local multiplayer"
            description="Challenge your friend. Two players, one device, and a battle for cricket supremacy."
            icon={Users}
            detail="TWO PLAYERS - SAME DEVICE"
          />

          <ModeCard
            to="/online"
            number="03"
            title="Online multiplayer"
            description="Create a private room and challenge your friends from anywhere in the world."
            icon={Globe2}
            detail="TWO PLAYERS - REALTIME"
          />

        </div>
      </motion.main>
    </>
  )
}