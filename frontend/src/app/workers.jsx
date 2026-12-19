// WORKER ONBOARDING UI FRONTEND SOURCE CODE FOR DAAKCHAIN

// BLOCK: importing react hooks and styles
import { useStat, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './workers.css';
import { useState } from "react";

function WorkerOnboarding() {
    const navigate = useNavigate();

    // BLOCK: state management
    const [workers, setWorkers] = useState([]);
    const [name, setName] = useState('');
    const [city, setCity] = useState('');
    const [phone, setPhone] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // BLOCK: fetches existing workers while page is loading
    const fetchWorkers = () => {
        const token = localStorage.getItem('daakchain_token');
        if (!token) {
            navigate('/login');
            return;
        }

        fetch(`${import.meta.env.VITE_API_URL}/api/workers`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => {
            if (!res.ok) throw new Error('Unauthorised access detected or server is offline!');
            return res.json();
        })
        .then(data => setWorkers(data))
        .catch(() => {
            localStorage.removeItem('daakchain_token');
            navigate('/login');
        });
    };

    useEffect(() => {
        fetchWorkers();
    }, [navigate]);

    // BLOCK: handle form submission securely
    const handleRegister = (e) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        const token = localStorage.getItem('daakchain_token');
        fetch(`${import.meta.env.VITE_API_URL}/api/workers`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, city, phone_number: phone })
        })
        .then(async (res) => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to register worker!');

            setSuccessMsg('✅ Worker successfully registered to the database!');
            setName('');
            setCity('');
            setPhone('');
            fetchWorkers(); // silently refreshes the list
        })
        .catch(err => setErrorMsg(err.message));
    };

    // BLOCK: handles worker termination
    const handleDelete = (workerId) => {
        const confirmFire = window.confirm("Are you sure want to revoke this worker's access from the fleet? Records of their past deliveries will not be deleted.");
        if (!confirmFire) return;
        
        const token = localStorage.getItem('daakchain_token');
        fetch(`${import.meta.env.VITE_API_URL}/api/workers/${workerId}`,{
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(async (res) => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to revoke worker's access");

            fetchWorkers();
        })
        .catch(err => alert(err.message));
    };

    return (
        <div className="workers-layout">
            {/* BLOCK: top navigation bar */}
            <nav className="top-navbar">
                <h1>DaakChain HQ</h1>
                <button onClick={() => navigate('/dashboard')} className="logout-button" style={{color: 'white', borderColor: 'white'}}>Back to Dashboard</button>
            </nav>

            <main className="workers-content">
                {/* BLOCK: registration form */}
                <form className="onboarding-form" onSubmit={handleRegister}>
                    <h2 style={{color: 'white', marginBottom: '1.5rem'}}>Register New Delivery Agent</h2>

                    {errorMsg && <div style={{ color: '#F02929', marginBottom: '1rem', fontWeight: 'bold' }}>{errorMsg}</div>}
                    {successMsg && <div style={{ color: '#4ADE80', marginBottom: '1rem', fontWeight: 'bold' }}>{successMsg}</div>}

                    <div className="form-group">
                        <label>Full Name:</label>
                        <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Enter the name of the worker" />
                    </div>

                    <div className="form-group">
                        <label>City of Operation:</label>
                        <input type="text" value={city} onChange={e => setCity(e.target.value)} required placeholder="Enter the city where the worker is operating" />
                    </div>

                    <div className="form-group">
                        <label>WhatsApp Number:</label>
                        <input type="text" value={phone} onChange={e => setPhone(e.target.value)} required placeholder="Enter the WhatsApp Number the worker operates with" />
                    </div>

                    <button type="submit" className="submit-button">Deploy Worker to Fleet</button>
                </form>

                {/* BLOCK: active worker list */}
                <div className="worker-list">
                    <h2 style={{color: 'white', marginBottom: '1.5rem'}}>Active Fleet</h2>
                    {workers.length === 0 ? (
                        <p style={{color: '#94A3b8'}}>No workers registered yet.</p>
                    ) : (
                        workers.map(worker => (
                            <div key={worker.id} className="worker-row">
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{color: '#4ADE80'}}><strong>{worker.name}</strong> ({worker.city})</span>
                                    <span style={{color: '#94A3B8'}}>{worker.phone_number}</span>
                                </div>
                                <button
                                    onClick={() => handleDelete(worker.id)}
                                    className="revoke-button"
                                >
                                    Revoke Access
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </main>
        </div>
    );
}

export default WorkerOnboarding;