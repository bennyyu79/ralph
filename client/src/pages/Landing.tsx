import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PRESET_COLORS } from '../constants';

function Landing() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();

    if (!trimmed || trimmed.length < 1 || trimmed.length > 20) {
      setError('Username must be 1-20 characters');
      return;
    }

    const roomId = crypto.randomUUID();
    const color = PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)];

    sessionStorage.setItem('username', trimmed);
    sessionStorage.setItem('userColor', color);

    navigate(`/whiteboard/${roomId}`);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8f9fa', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.1)', padding: '48px 40px', width: '100%', maxWidth: '400px' }}>
        <h1 style={{ textAlign: 'center', margin: '0 0 8px', fontSize: '28px', color: '#1a1a2e' }}>
          Collaborative Whiteboard
        </h1>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '32px', fontSize: '14px' }}>
          Draw together in real time
        </p>

        <form onSubmit={handleJoin}>
          <label htmlFor="username" style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 500, color: '#333' }}>
            Your Name
          </label>
          <input
            id="username"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            placeholder="Enter your name..."
            maxLength={20}
            autoFocus
            style={{
              width: '100%',
              padding: '10px 12px',
              fontSize: '16px',
              border: error ? '2px solid #EF4444' : '2px solid #e0e0e0',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
              marginBottom: error ? '4px' : '16px',
              transition: 'border-color 0.15s',
            }}
          />
          {error && (
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#EF4444' }}>{error}</p>
          )}
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '16px',
              fontWeight: 600,
              background: '#3B82F6',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            Join
          </button>
        </form>
      </div>
    </div>
  );
}

export default Landing;
