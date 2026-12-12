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
      <Route path="/" element={<HomePage />} />
      <Route path="/online" element={<OnlinePage />} />
      <Route path="/local" element={<LocalSetupPage />} />
      <Route path="/game" element={<GamePage />} />
      <Route path="/results" element={<ResultsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}
