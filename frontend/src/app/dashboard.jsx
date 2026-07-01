// DASHBOARD PAGE FRONTEND SOURCE CODE FOR DAAKCHAIN

// BLOCK: importing react hooks and styles
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './dashboard.css'
import { io } from 'socket.io-client';

function Dashboard() {
  const navigate = useNavigate();

  // BLOCK: logout mechanism
  const handleLogout = () => {
    localStorage.removeItem('daakchain_token');
    navigate('/');
  };

  // BLOCK: state management for supply events
  const [events, setEvents] = useState([]);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // BLOCK: dynamic timestamp formatter
  const formatTimestamp = (rawDate) => {
    const eventDate = new Date(rawDate);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    
    const time = eventDate.toLocaleTimeString('en-US',{ hour: 'numeric', minute: '2-digit' });

    if (eventDate.toDateString() === today.toDateString()) {
      return `Today at ${time}`;
    } else if (eventDate.toDateString() === yesterday.toDateString()) {
      return `Yesterday at ${time}`;
    } else {
      return eventDate.toLocaleTimeString('en-US',{ month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    }
  };

  // BLOCK: automatically fetching events from backend and listening to WebSockets
  useEffect(() => {
    let isMounted = true; // tracks if the user is still active in session

    const fetchEvents = () => {
      const token = localStorage.getItem('daakchain_token');
      if (!token || !isMounted) {
        if (!token && isMounted) navigate('/'); // kick user back to login mechanism
        return;
      }

      fetch(`${import.meta.env.VITE_API_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }) 
        .then(response => {
          if (response.status === 401 || response.status == 403) {
            localStorage.removeItem('daakchain_token');
            navigate('/');
            throw new Error('Unauthorised');
          }

          // BLOCK: ensuring that the server will send back JSON data before parsing it
          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Server is offline or unreachable.');
          }
          
          if (!response.ok) throw new Error("Server offline!");
          return response.json();
        })
        .then(data => {
          if (isMounted) {
            setEvents(data);
            setIsError(false);
            setIsLoading(false);
          }
        })
        .catch(error => {
          if (isMounted) {
            console.error("Error fetching events:", error);
            setIsError(true);
            setIsLoading(false);
          }
        });
    };
    fetchEvents();
    
    // BLOCK: real-time WebSocket connection
    const token = localStorage.getItem('daakchain_token');
    let socket;
    if (token) {
      socket = io(import.meta.env.VITE_API_URL);
      const payload = JSON.parse(atob(token.split('.')[1]));
      socket.emit('joinCompany', payload.companyId);
      socket.on('newEvent', () => {
        console.log("⚡ Real-time update received!");
        fetchEvents();
      });
    }
    return () => {
      isMounted = false;
      if (socket) socket.disconnect(); // truncates the tunnel after user logs out
    };
  }, [navigate]);

  // BLOCK: main ui layout
  return (
    <div className="app-layout">
      {/* BLOCK: top navigation bar */}
      <nav className="top-navbar">
        <h1>DaakChain Dashboard</h1>
        <button onClick={handleLogout} className="logout-button">Log Out</button>
      </nav>

      {/* BLOCK: live event feed */}
      <main className="dashboard-content">
        {/* BLOCK: error banner */}
        {isError && (
          <div style={{ backgroundColor: '#f02929', color: 'white', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center' }}>
            <strong>Connection Lost:</strong> Unable to access DaakChain servers for the moment. Please try again later.
          </div>
        )}
        {/* BLOCK: loading text */}
        {isLoading ? (
          <p style={{color: '#94a3b8' }}>Loading recent supply updates...</p>
        ) : events.length == 0 && !isError ? (
          <p style={{color: '#94a3b8' }}>Waiting for incoming WhatsApp events...</p>
        ) : (
          events.map((event) => (
            <div className="event-card" key={event.id}>
              {/* BLOCK: individual event card */}
              <div className="event-header">
                <span className="event-type">{event.event_type}</span>
                <span className="event-time">
                  {formatTimestamp(event.created_at)}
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

export default Dashboard