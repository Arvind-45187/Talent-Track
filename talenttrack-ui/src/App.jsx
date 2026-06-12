import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Signup from './pages/Signup'
import InterviewPractice from './pages/InterviewPractice'
import AuthService from './services/auth.service'

function App() {
  const [currentUser, setCurrentUser] = useState(undefined)

  useEffect(() => {
    const user = AuthService.getCurrentUser()
    if (user) {
      setCurrentUser(user)
    }
  }, [])

  return (
    <Router>
      <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
        {currentUser && <Navbar user={currentUser} onLogout={() => { AuthService.logout(); setCurrentUser(null); }} />}

        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/login" element={!currentUser ? <Login onLoginSuccess={(user) => setCurrentUser(user)} /> : <Navigate to="/" />} />
            <Route path="/signup" element={!currentUser ? <Signup /> : <Navigate to="/" />} />
            <Route path="/" element={currentUser ? <Dashboard user={currentUser} /> : <Navigate to="/login" />} />
            <Route path="/practice-interview" element={currentUser ? <InterviewPractice /> : <Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
