import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCanvasStore } from '../store';
import Canvas from '../components/Canvas';
import Toolbar from '../components/Toolbar';

const sampleElements = [
  { id: 'sample-1', type: 'rectangle' as const, x: 100, y: 100, width: 200, height: 120, strokeColor: '#3B82F6', fillColor: 'transparent', strokeWidth: 2 },
  { id: 'sample-2', type: 'ellipse' as const, x: 400, y: 150, width: 160, height: 100, strokeColor: '#22C55E', fillColor: 'transparent', strokeWidth: 2 },
  { id: 'sample-3', type: 'arrow' as const, x: 150, y: 300, width: 250, height: 80, strokeColor: '#EF4444', fillColor: 'transparent', strokeWidth: 2 },
];

function Whiteboard() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const addElement = useCanvasStore((state) => state.addElement);
  const elements = useCanvasStore((state) => state.elements);
  const initialized = useRef(false);

  useEffect(() => {
    const username = sessionStorage.getItem('username');
    if (!username) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  // Seed sample elements once
  useEffect(() => {
    if (!initialized.current && elements.length === 0) {
      initialized.current = true;
      for (const el of sampleElements) {
        addElement(el);
      }
    }
  });

  const username = sessionStorage.getItem('username');
  const userColor = sessionStorage.getItem('userColor');

  if (!username) {
    return null; // Will redirect
  }

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <Canvas />
      <Toolbar />
      <div style={{
        position: 'absolute',
        top: '12px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(255,255,255,0.9)',
        borderRadius: '8px',
        padding: '8px 16px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
        fontSize: '14px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        zIndex: 10,
      }}>
        <span>
          User: <span style={{ color: userColor || 'inherit', fontWeight: 600 }}>{username}</span>
        </span>
        <span style={{ color: '#999' }}>|</span>
        <span style={{ color: '#666' }}>Room: {roomId}</span>
      </div>
    </div>
  );
}

export default Whiteboard;
