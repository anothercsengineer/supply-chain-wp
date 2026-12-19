// ENTRY POINT FRONTEND SOURCE CODE FOR DAAKCHAIN

// BLOCK: importing core react libraries
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// BLOCK: importing global styles and web-application components
import './global.css'
import LandingPage from './app/landing.jsx'
import Dashboard from './app/dashboard.jsx'
import Login from './app/login.jsx'
import WorkerOnboarding from './app/workers.jsx'

// BLOCK: rendering the app to the browser screen
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* public enterprise showcase landing page */}
        <Route path="/" element={<LandingPage />} />

        {/* manager authentication gateway */}
        <Route path="/login" element={<Login />} />

        {/* locked dashboard behind new URL */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* worker management portal */}
        <Route path="/workers" element={<WorkerOnboarding />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
