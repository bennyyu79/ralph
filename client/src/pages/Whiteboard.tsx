import { useParams } from 'react-router-dom';

function Whiteboard() {
  const { roomId } = useParams();

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <h1>Whiteboard: {roomId}</h1>
    </div>
  );
}

export default Whiteboard;
