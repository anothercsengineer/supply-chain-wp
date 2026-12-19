// DASHBOARD PAGE FRONTEND SOURCE CODE FOR DAAKCHAIN

// BLOCK: importing react hooks and styles
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './dashboard.css';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { io } from 'socket.io-client';

// BLOCK: keeps default leaflet marker icons from breaking in react/vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12,41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function Dashboard() {
  const navigate = useNavigate();

  // BLOCK: logout mechanism
  const handleLogout = () => {
    localStorage.removeItem('daakchain_token');
    navigate('/login');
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
        if (!token && isMounted) navigate('/login'); // kick user back to login mechanism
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
            navigate('/login');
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
      
      // FIREWALL: sending the raw encrypted token to backend
      socket.emit('joinCompany', token);
      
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
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/workers')} className="logout-button" style={{color: 'white', borderColor: 'white'}}>Manage Workers</button>
          <button onClick={handleLogout} className="logout-button">Log Out</button>
        </div>
      </nav>

      {/* BLOCK: live event feed */}
      <main className="dashboard-content">
        <div className="event-feed">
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
        </div>

        {/* Right portion: Live Map */}
        <div className="map-container">
          <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
            />

            {/* plotting of events if Gemini successfully extracted GPS coordinates */}
            {events.map((event) => {
              if (event.lat && event.lng) {
                return (
                  <Marker key={`map-${event.id}`} position={[event.lat, event.lng]}>
                    <Popup>
                      <strong style={{color: '#081a08'}}>{event.product}</strong><br/>
                      {event.quantity} {event.unit}<br/>
                      {event.location}
                    </Popup>
                  </Marker>
                );
              }
              return null;
            })}
          </MapContainer>
        </div>
      </main>
    </div>
  )
}

export default Dashboard