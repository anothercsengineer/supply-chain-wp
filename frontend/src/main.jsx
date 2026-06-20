// ENTRY POINT FRONTEND SOURCE CODE FOR DAAKCHAIN

// BLOCK: importing core react libraries
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// BLOCK: importing global styles and main dashboard component
import './global.css'
import App from './dashboard.jsx'

// BLOCK: rendering the app to the browser screen
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)