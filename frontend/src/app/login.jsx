// LOGIN PAGE FRONTEND SOURCE CODE FOR DAAKCHAIN

// BLOCK: importing react hooks and styles
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './login.css';

export default function Login() {
    // BLOCK: state management for login credentials
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    // BLOCK: built in teleportation tool
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'DaakChain - Login';
        return () => {
            document.title = 'DaakChain';
        };
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            // BLOCK: ensuring that server sends back JSON data
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error('Server is offline or unreachable. Please try again later.');
            }
            
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Login failed!');
            }

            // BLOCK: validating the token and opening the home page
            localStorage.setItem('daakchain_token', data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        // BLOCK: structure of the login area
        <div className="login-layout">
            <div className="login-card">
                <h1>DaakChain</h1>
                <p className="login-subtitle">Secure Dashboard Portal</p>

                {error && <div className="login-error">{error}</div>}

                <form onSubmit={handleLogin}>
                    <div className="input-group">
                        <label>Enter your username:</label>
                        <input type="text" value={username} onChange={(e) => {
                            setUsername(e.target.value); 
                            setError('');
                        }} required />
                    </div>

                    <div className="input-group">
                        <label>Enter your password:</label>
                        <input type="password" value={password} onChange={(e) => {
                            setPassword(e.target.value);
                            setError('');
                        }} required />
                    </div>

                    <button type="submit" className="login-button">Access Dashboard</button>
                </form>
            </div>
        </div> 
    );
}
