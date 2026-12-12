import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2,
  XCircle,
  Brain,
  Clock3,
  SkipForward
} from 'lucide-react'

import PlayerAvatar from './PlayerAvatar.jsx'

export default function AnswerFeedback({ feedback }) {
  const type = feedback?.type

  const Icon =
    type === 'correct' ? CheckCircle2 :
    type === 'wrong' ? XCircle :
    type === 'thinking' ? Brain :
    type === 'timeout' ? Clock3 :
    SkipForward

  const title =
    feedback?.title ||
    (
      type === 'correct' ? 'CORRECT ANSWER' :
      type === 'wrong' ? 'WRONG ANSWER' :
      type === 'thinking' ? 'AI IS THINKING' :
      type === 'timeout' ? 'TIME IS UP' :
      'TURN PASSED'
    )

  return (
    <AnimatePresence>
      {feedback && (
        <motion.div
          key={feedback.id}
          className={`answer-feedback feedback-${type}`}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            x: type === 'wrong' ? [0, -5, 5, -3, 3, 0] : 0
          }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.25 }}
          role="status"
          aria-live="polite"
        >
          <span className="feedback-actor">
            {feedback.actor}
          </span>

          <Icon className="feedback-icon" size={38} />

          <strong>{title}</strong>

          {feedback.player && (
            <div className="feedback-player">
              <div className="feedback-avatar">
                <PlayerAvatar player={feedback.player} />
              </div>

              <b>{feedback.player.name}</b>
            </div>
          )}

          {feedback.criteria && (
            <span className="feedback-criteria">
              {feedback.criteria}
            </span>
          )}

          <p>{feedback.message}</p>

          {type === 'thinking' && (
            <div className="feedback-dots">
              <i /><i /><i />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}