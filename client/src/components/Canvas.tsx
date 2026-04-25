import { useEffect, useRef } from 'react';
import { RoughCanvas } from 'roughjs/bin/canvas';
import { useCanvasStore } from '../store';

function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const elements = useCanvasStore((state) => state.elements);

  const render = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Dot grid background
    ctx.fillStyle = '#e0e0e0';
    const spacing = 20;
    for (let x = spacing; x < width; x += spacing) {
      for (let y = spacing; y < height; y += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Render elements with roughjs
    const rc = new RoughCanvas(canvas);

    for (const el of elements) {
      switch (el.type) {
        case 'rectangle': {
          const drawable = rc.rectangle(el.x, el.y, el.width, el.height, {
            stroke: el.strokeColor,
            fill: el.fillColor === 'transparent' ? undefined : el.fillColor,
            strokeWidth: el.strokeWidth,
          });
          rc.draw(drawable);
          break;
        }
        case 'ellipse': {
          const drawable = rc.ellipse(el.x + el.width / 2, el.y + el.height / 2, el.width, el.height, {
            stroke: el.strokeColor,
            fill: el.fillColor === 'transparent' ? undefined : el.fillColor,
            strokeWidth: el.strokeWidth,
          });
          rc.draw(drawable);
          break;
        }
        case 'arrow': {
          const drawable = rc.line(el.x, el.y, el.x + el.width, el.y + el.height, {
            stroke: el.strokeColor,
            strokeWidth: el.strokeWidth,
          });
          rc.draw(drawable);
          // Arrowhead
          const angle = Math.atan2(el.height, el.width);
          const headLen = 12;
          const tipX = el.x + el.width;
          const tipY = el.y + el.height;
          ctx.beginPath();
          ctx.strokeStyle = el.strokeColor;
          ctx.fillStyle = el.strokeColor;
          ctx.lineWidth = el.strokeWidth;
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(tipX - headLen * Math.cos(angle - Math.PI / 6), tipY - headLen * Math.sin(angle - Math.PI / 6));
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(tipX - headLen * Math.cos(angle + Math.PI / 6), tipY - headLen * Math.sin(angle + Math.PI / 6));
          ctx.stroke();
          break;
        }
        case 'line': {
          const drawable = rc.line(el.x, el.y, el.x + el.width, el.y + el.height, {
            stroke: el.strokeColor,
            strokeWidth: el.strokeWidth,
          });
          rc.draw(drawable);
          break;
        }
        case 'text':
          ctx.font = `${el.strokeWidth * 8 + 12}px system-ui, sans-serif`;
          ctx.fillStyle = el.strokeColor;
          ctx.fillText(el.text || '', el.x, el.y + el.height);
          break;
      }
    }
  };

  useEffect(() => {
    render();
    const handleResize = () => render();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [elements]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
}

export default Canvas;
