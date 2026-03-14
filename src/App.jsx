import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Silhouette from './pages/Silhouette'
import StatsGuess from './pages/StatsGuess'
import Pokerdle from './pages/Pokerdle'
import TypeQuiz from './pages/TypeQuiz'
import HigherBST from './pages/HigherBST'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/silhouette" element={<Silhouette />} />
          <Route path="/stats" element={<StatsGuess />} />
          <Route path="/pokerdle" element={<Pokerdle />} />
          <Route path="/typequiz" element={<TypeQuiz />} />
          <Route path="/bst" element={<HigherBST />} />
        </Routes>
      </main>
    </div>
  )
}
