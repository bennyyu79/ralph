import { useCallback, useEffect, useRef, useState } from 'react';
import { RoughCanvas } from 'roughjs/bin/canvas';
import { useCanvasStore } from '../store';
import type { Element, ElementType } from '../store';

function drawElement(
  rc: RoughCanvas,
  ctx: CanvasRenderingContext2D,
  el: Element,
  options?: { opacity?: number }
) {
  if (options?.opacity !== undefined) {
    ctx.globalAlpha = options.opacity;
  }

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
    case 'freeline': {
      if (el.points && el.points.length > 1) {
        for (let i = 1; i < el.points.length; i++) {
          const drawable = rc.line(
            el.points[i - 1].x, el.points[i - 1].y,
            el.points[i].x, el.points[i].y,
            { stroke: el.strokeColor, strokeWidth: el.strokeWidth }
          );
          rc.draw(drawable);
        }
      }
      break;
    }
    case 'text':
      ctx.font = `${el.strokeWidth * 8 + 12}px system-ui, sans-serif`;
      ctx.fillStyle = el.strokeColor;
      ctx.fillText(el.text || '', el.x, el.y + el.height);
      break;
  }

  if (options?.opacity !== undefined) {
    ctx.globalAlpha = 1;
  }
}

interface CanvasProps {
  onTextClick?: (x: number, y: number) => void;
}

function Canvas({ onTextClick }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const elements = useCanvasStore((state) => state.elements);
  const addElement = useCanvasStore((state) => state.addElement);
  const selectedTool = useCanvasStore((state) => state.selectedTool);

  const [preview, setPreview] = useState<Element | null>(null);
  const isDrawing = useRef(false);
  const startPoint = useRef({ x: 0, y: 0 });
  const freelinePoints = useRef<{ x: number; y: number }[]>([]);

  const render = useCallback(() => {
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
      drawElement(rc, ctx, el);
    }

    // Render preview
    if (preview) {
      drawElement(rc, ctx, preview, { opacity: 0.5 });
    }
  }, [elements, preview]);

  useEffect(() => {
    render();
    const handleResize = () => render();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [render]);

  const getCanvasPos = (e: { clientX: number; clientY: number }) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const isShapeTool = (tool: string) =>
    ['rectangle', 'ellipse', 'arrow', 'line'].includes(tool);

  const isDrawingTool = (tool: string) => isShapeTool(tool) || tool === 'freeline';

  const handleMouseDown = (e: React.MouseEvent) => {
    const pos = getCanvasPos(e);

    if (selectedTool === 'text' && onTextClick) {
      onTextClick(pos.x, pos.y);
      return;
    }

    if (isShapeTool(selectedTool)) {
      isDrawing.current = true;
      startPoint.current = pos;
    } else if (selectedTool === 'freeline') {
      isDrawing.current = true;
      freelinePoints.current = [pos];
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing.current) return;
    const pos = getCanvasPos(e);

    if (selectedTool === 'freeline') {
      freelinePoints.current.push(pos);
      const points = freelinePoints.current;

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of points) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }

      setPreview({
        id: 'preview',
        type: 'freeline',
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        strokeColor: '#000000',
        fillColor: 'transparent',
        strokeWidth: 2,
        points,
      });
    } else if (isShapeTool(selectedTool)) {
      const x = Math.min(startPoint.current.x, pos.x);
      const y = Math.min(startPoint.current.y, pos.y);
      const width = Math.abs(pos.x - startPoint.current.x);
      const height = Math.abs(pos.y - startPoint.current.y);

      setPreview({
        id: 'preview',
        type: selectedTool as ElementType,
        x, y, width, height,
        strokeColor: '#000000',
        fillColor: 'transparent',
        strokeWidth: 2,
      });
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;

    if (selectedTool === 'freeline' && freelinePoints.current.length > 2) {
      const points = freelinePoints.current;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of points) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      addElement({
        id: crypto.randomUUID(),
        type: 'freeline',
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        strokeColor: '#000000',
        fillColor: 'transparent',
        strokeWidth: 2,
        points,
      });
      freelinePoints.current = [];
    } else if (isShapeTool(selectedTool) && preview) {
      if (preview.width >= 10 || preview.height >= 10) {
        addElement({ ...preview, id: crypto.randomUUID() });
      }
    }

    setPreview(null);
  };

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
        cursor: isDrawingTool(selectedTool) ? 'crosshair' : selectedTool === 'text' ? 'text' : 'default',
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    />
  );
}

export default Canvas;
