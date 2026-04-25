import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function Whiteboard() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const username = sessionStorage.getItem('username');
    if (!username) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const username = sessionStorage.getItem('username');
  const userColor = sessionStorage.getItem('userColor');

  if (!username) {
    return null; // Will redirect
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8f9fa' }}>
      <div style={{ textAlign: 'center' }}>
        <h1>Whiteboard: {roomId}</h1>
        <p>
          User: <span style={{ color: userColor || 'inherit', fontWeight: 600 }}>{username}</span>
        </p>
      </div>
    </div>
  );
}

export default Whiteboard;
