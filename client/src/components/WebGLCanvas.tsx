import { useEffect, useRef, useCallback } from 'react';
import { createWebGLRenderer, findShapeAt, WebGLShapeRenderer } from '@/lib/webgl';
import type { Shape } from '@shared/schema';

interface WebGLCanvasProps {
  shapes: Shape[];
  onShapeMove: (shapeId: string, x: number, y: number) => void;
  onShapeSelect: (shapeId: string | null) => void;
  selectedShapeId: string | null;
  gridEnabled: boolean;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
}

export default function WebGLCanvas({
  shapes,
  onShapeMove,
  onShapeSelect,
  selectedShapeId,
  gridEnabled,
  zoom,
  onZoomChange,
  onDrop,
  onDragOver,
}: WebGLCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<WebGLShapeRenderer | null>(null);
  const isDraggingRef = useRef(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const selectedShapeRef = useRef<Shape | null>(null);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !rendererRef.current) return;

    const rect = canvas.getBoundingClientRect();
    const devicePixelRatio = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    
    rendererRef.current.resize(canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    rendererRef.current = createWebGLRenderer(canvas);
    if (!rendererRef.current) {
      console.error('Failed to initialize WebGL renderer');
      return;
    }

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas.parentElement!);

    return () => {
      resizeObserver.disconnect();
      if (rendererRef.current) {
        rendererRef.current.cleanup();
      }
    };
  }, [resizeCanvas]);

  useEffect(() => {
    if (rendererRef.current && shapes) {
      rendererRef.current.render(shapes, zoom);
    }
  }, [shapes, zoom]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedShape = findShapeAt(shapes, x, y);
    
    if (clickedShape) {
      onShapeSelect(clickedShape.id);
      isDraggingRef.current = true;
      selectedShapeRef.current = clickedShape;
      dragOffsetRef.current = {
        x: x - clickedShape.x,
        y: y - clickedShape.y,
      };
      canvas.style.cursor = 'grabbing';
    } else {
      onShapeSelect(null);
    }
  }, [shapes, onShapeSelect]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas || !isDraggingRef.current || !selectedShapeRef.current) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newX = x - dragOffsetRef.current.x;
    const newY = y - dragOffsetRef.current.y;

    onShapeMove(selectedShapeRef.current.id, newX, newY);
  }, [onShapeMove]);

  const handleMouseUp = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    isDraggingRef.current = false;
    selectedShapeRef.current = null;
    canvas.style.cursor = 'crosshair';
  }, []);

  const handleMouseLeave = useCallback(() => {
    handleMouseUp();
  }, [handleMouseUp]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const zoomSpeed = 0.1;
    const delta = e.deltaY < 0 ? zoomSpeed : -zoomSpeed;
    const newZoom = Math.max(0.5, Math.min(2, zoom + delta));
    onZoomChange(newZoom);
  }, [zoom, onZoomChange]);

  return (
    <div className="h-full bg-card rounded-xl shadow-sm border border-border overflow-hidden relative">
      {gridEnabled && (
        <div 
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
          }}
        />
      )}
      
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-crosshair"
        data-testid="webgl-canvas"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onWheel={handleWheel}
        onDrop={onDrop}
        onDragOver={onDragOver}
      >
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <div className="text-center">
            <svg viewBox="0 0 24 24" className="w-16 h-16 mb-4 mx-auto" fill="currentColor">
              <path d="M12 2L1 21h22L12 2zm0 3.9L19.5 19H4.5L12 5.9zM11 14v2h2v-2h-2zm0-6v4h2V8h-2z"/>
            </svg>
            <p className="text-lg font-medium">WebGL not supported</p>
            <p className="text-sm">Please use a modern browser with WebGL support</p>
          </div>
        </div>
      </canvas>

      {shapes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-muted-foreground bg-card/80 backdrop-blur-sm rounded-lg p-8 border border-border/50">
            <svg viewBox="0 0 24 24" className="w-16 h-16 mb-4 mx-auto" fill="currentColor">
              <path d="M13,9V3.5L18.5,9M6,2C4.89,2 4,2.89 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2H6Z"/>
            </svg>
            <h3 className="text-xl font-semibold mb-2">Start Creating</h3>
            <p className="text-sm mb-4">Drag shapes from the left panel onto this canvas</p>
            <div className="flex items-center justify-center gap-4 text-xs">
              <div className="flex items-center gap-1">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                  <path d="M13,6V11H18V7.75L22.25,12L18,16.25V13H13V18H16.25L12,22.25L7.75,18H11V13H6V16.25L1.75,12L6,7.75V11H11V6H7.75L12,1.75L16.25,6H13Z"/>
                </svg>
                <span>Drag to add</span>
              </div>
              <div className="flex items-center gap-1">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                  <path d="M13,6V11H18V7.75L22.25,12L18,16.25V13H13V18H16.25L12,22.25L7.75,18H11V13H6V16.25L1.75,12L6,7.75V11H11V6H7.75L12,1.75L16.25,6H13Z"/>
                </svg>
                <span>Click to move</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
