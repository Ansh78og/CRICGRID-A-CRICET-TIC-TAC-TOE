import LeaderboardPage from './pages/LeaderboardPage.jsx'
import PlayPage from './pages/PlayPage.jsx'
import AISetupPage from './pages/AISetupPage.jsx'
import AIGamePage from './pages/AIGamePage.jsx'
import AIResultsPage from './pages/AIResultsPage.jsx'
import { Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import LocalSetupPage from './pages/LocalSetupPage.jsx'
import OnlinePage from './pages/OnlinePage.jsx'
import GamePage from './pages/GamePage.jsx'
import ResultsPage from './pages/ResultsPage.jsx'
import AboutPage from './pages/AboutPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/" element={<HomePage />} />
      <Route path="/play" element={<PlayPage />} />
      <Route path="/campaign" element={<AISetupPage />} />
      <Route path="/campaign/game" element={<AIGamePage />} />
      <Route path="/campaign/results" element={<AIResultsPage />} />
      <Route path="/online" element={<OnlinePage />} />
      <Route path="/local" element={<LocalSetupPage />} />
      <Route path="/game" element={<GamePage />} />
      <Route path="/results" element={<ResultsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}
