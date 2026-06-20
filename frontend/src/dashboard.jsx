// HOME PAGE FRONTEND SOURCE CODE FOR DAAKCHAIN

// BLOCK: importing react hooks and styles
import { useState, useEffect } from 'react';
import './dashboard.css'

function App() {
  // BLOCK: state management for supply events
  const [events, setEvents] = useState([]);

  // BLOCK: automatically fetching events from backend
  useEffect(() => {
    const fetchEvents = () => {
      fetch('http://localhost:5000/api/events')
        .then(response => response.json())
        .then(data => setEvents(data))
        .catch(error => console.error("Error fetching events:", error));
    };
    fetchEvents();
    // TODO: consider migrating from short-polling to websockets to reduce wasted backend network requests in future
    const intervalId = setInterval(fetchEvents, 3000);
    return () => clearInterval(intervalId);
  }, []);

  // BLOCK: main ui layout
  return (
    <div className="app-layout">
      {/* BLOCK: top navigation bar */}
      <nav className="top-navbar">
        <h1>DaakChain Dashboard</h1>
      </nav>

      {/* BLOCK: live event feed */}
      <main className="dashboard-content">
        {events.length == 0 ? (
          <p style={{color: '#94a3b8' }}>Waiting for incoming WhatsApp events...</p>
        ) : (
          events.map((event, index) => (
            <div className="event-card" key={index}>
              {/* BLOCK: individual event card */}
              <div className="event-header">
                <span className="event-type">{event.event_type}</span>
                <span className="event-time">
                  {new Date(event.created_at).toLocaleTimeString()}
                </span>
              </div>
              <div className="event-body">
                <p><strong>Item:</strong> {event.quantity} {event.unit} {event.product}</p>
                <p><strong>To:</strong> {event.location}</p>
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  )
}

export default App