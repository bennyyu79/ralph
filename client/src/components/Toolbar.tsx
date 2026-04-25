import { useEffect } from 'react';
import { useCanvasStore, type ToolType } from '../store';

const tools: { id: ToolType; label: string; key: string; icon: React.ReactNode }[] = [
  {
    id: 'selection',
    label: 'Selection',
    key: '1',
    icon: <path d="M4 4l8 16 3-6 6-3z" />,
  },
  {
    id: 'rectangle',
    label: 'Rectangle',
    key: '2',
    icon: <rect x="3" y="3" width="18" height="18" rx="2" />,
  },
  {
    id: 'ellipse',
    label: 'Ellipse',
    key: '3',
    icon: <ellipse cx="12" cy="12" rx="10" ry="7" />,
  },
  {
    id: 'arrow',
    label: 'Arrow',
    key: '4',
    icon: <><path d="M5 19L19 5" /><path d="M13 5h6v6" /></>,
  },
  {
    id: 'line',
    label: 'Line',
    key: '5',
    icon: <line x1="5" y1="19" x2="19" y2="5" />,
  },
  {
    id: 'freeline',
    label: 'Freehand',
    key: '6',
    icon: <path d="M4 18c2-4 4-8 8-8s4 4 6 2 2-4 2-6" />,
  },
  {
    id: 'text',
    label: 'Text',
    key: '7',
    icon: <><path d="M5 7h14M12 7v12M8 19h8" /></>,
  },
  {
    id: 'eraser',
    label: 'Eraser',
    key: 'd',
    icon: <path d="M20 20H7L3 16l9-9 8 8-4 5zM6 13l5 5" />,
  },
];

function Toolbar() {
  const selectedTool = useCanvasStore((s) => s.selectedTool);
  const setSelectedTool = useCanvasStore((s) => s.setSelectedTool);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't intercept keys when typing in an input or contentEditable
      if (e.target instanceof HTMLElement && (
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.contentEditable === 'true'
      )) {
        return;
      }
      const key = e.key.toLowerCase();
      const tool = tools.find((t) => t.key === key || t.key === e.key);
      if (tool && !(e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setSelectedTool(tool.id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setSelectedTool]);

  return (
    <div style={{
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: '#fff',
      borderRadius: '10px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
      padding: '6px',
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
      zIndex: 20,
    }}>
      {tools.map((tool) => (
        <button
          key={tool.id}
          type="button"
          title={`${tool.label} (${tool.key})`}
          onClick={() => setSelectedTool(tool.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            border: 'none',
            borderRadius: '8px',
            background: selectedTool === tool.id ? '#e8f0fe' : 'transparent',
            cursor: 'pointer',
            color: selectedTool === tool.id ? '#3B82F6' : '#555',
            transition: 'all 0.15s',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {tool.icon}
          </svg>
        </button>
      ))}
    </div>
  );
}

export default Toolbar;
