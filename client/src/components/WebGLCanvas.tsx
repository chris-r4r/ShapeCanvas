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
  panOffset: { x: number; y: number };
  onZoomChange: (zoom: number, mouseX?: number, mouseY?: number) => void;
  onPanChange: (panOffset: { x: number; y: number }) => void;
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
  panOffset,
  onZoomChange,
  onPanChange,
  onDrop,
  onDragOver,
}: WebGLCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textCanvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<WebGLShapeRenderer | null>(null);
  const isDraggingRef = useRef(false);
  const isPanningRef = useRef(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });
  const selectedShapeRef = useRef<Shape | null>(null);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const textCanvas = textCanvasRef.current;
    if (!canvas || !rendererRef.current) return;

    const rect = canvas.getBoundingClientRect();
    const devicePixelRatio = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    
    if (textCanvas) {
      textCanvas.width = rect.width * devicePixelRatio;
      textCanvas.height = rect.height * devicePixelRatio;
      textCanvas.style.width = `${rect.width}px`;
      textCanvas.style.height = `${rect.height}px`;
    }
    
    rendererRef.current.resize(canvas.width, canvas.height);
  }, []);

  const renderTextShapes = useCallback(() => {
    const textCanvas = textCanvasRef.current;
    if (!textCanvas) return;

    const ctx = textCanvas.getContext('2d');
    if (!ctx) return;

    // Clear the text canvas
    ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);

    // Scale for device pixel ratio
    const devicePixelRatio = window.devicePixelRatio || 1;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    // Apply zoom and pan transformations
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(panOffset.x / zoom, panOffset.y / zoom);

    // Render text shapes
    shapes.forEach(shape => {
      if (shape.type === 'text') {
        const fontSize = (shape.fontSize || 16) * zoom;
        const fontFamily = shape.fontFamily || 'Arial, sans-serif';
        
        ctx.font = `${fontSize}px ${fontFamily}`;
        ctx.fillStyle = shape.color;
        ctx.textBaseline = 'top';
        
        const text = shape.text || 'Text';
        ctx.fillText(text, shape.x, shape.y);

        // Draw cursor if editing
        if (shape.editing && shape.cursorPosition !== undefined) {
          const textWidth = ctx.measureText(text.substring(0, shape.cursorPosition)).width;
          ctx.strokeStyle = shape.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(shape.x + textWidth, shape.y);
          ctx.lineTo(shape.x + textWidth, shape.y + fontSize);
          ctx.stroke();
        }
      }
    });

    ctx.restore();
  }, [shapes, zoom, panOffset]);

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
      rendererRef.current.render(shapes, zoom, panOffset);
      renderTextShapes();
    }
  }, [shapes, zoom, panOffset, renderTextShapes]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Transform mouse coordinates to world coordinates accounting for pan and zoom
    const worldX = (x - panOffset.x) / zoom;
    const worldY = (y - panOffset.y) / zoom;

    const clickedShape = findShapeAt(shapes, worldX, worldY);
    
    if (clickedShape) {
      // Shape dragging mode
      onShapeSelect(clickedShape.id);
      isDraggingRef.current = true;
      isPanningRef.current = false; // Ensure panning is disabled
      selectedShapeRef.current = clickedShape;
      dragOffsetRef.current = {
        x: worldX - clickedShape.x,
        y: worldY - clickedShape.y,
      };
      canvas.style.cursor = 'grabbing';
    } else {
      // Canvas panning mode
      onShapeSelect(null);
      isDraggingRef.current = false; // Ensure shape dragging is disabled
      isPanningRef.current = true;
      panStartRef.current = { x, y };
      canvas.style.cursor = 'grabbing';
    }
  }, [shapes, onShapeSelect, panOffset, zoom]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (isDraggingRef.current && selectedShapeRef.current && !isPanningRef.current) {
      // Shape dragging has priority
      e.preventDefault();
      e.stopPropagation();
      
      const worldX = (x - panOffset.x) / zoom;
      const worldY = (y - panOffset.y) / zoom;
      
      const newX = worldX - dragOffsetRef.current.x;
      const newY = worldY - dragOffsetRef.current.y;

      onShapeMove(selectedShapeRef.current.id, newX, newY);
    } else if (isPanningRef.current && !isDraggingRef.current) {
      // Canvas panning
      e.preventDefault();
      e.stopPropagation();
      
      const deltaX = x - panStartRef.current.x;
      const deltaY = y - panStartRef.current.y;
      
      onPanChange({
        x: panOffset.x + deltaX,
        y: panOffset.y + deltaY
      });
      
      panStartRef.current = { x, y };
    }
  }, [onShapeMove, onPanChange, panOffset, zoom]);

  const handleMouseUp = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    isDraggingRef.current = false;
    isPanningRef.current = false;
    selectedShapeRef.current = null;
    canvas.style.cursor = 'crosshair';
  }, []);

  const handleMouseLeave = useCallback(() => {
    handleMouseUp();
  }, [handleMouseUp]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomSpeed = 0.1;
    const delta = e.deltaY < 0 ? zoomSpeed : -zoomSpeed;
    const newZoom = Math.max(0.5, Math.min(2, zoom + delta));
    
    // Calculate zoom at cursor position
    onZoomChange(newZoom, mouseX, mouseY);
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
            backgroundPosition: `${panOffset.x}px ${panOffset.y}px`,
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

      {/* Text overlay canvas */}
      <canvas
        ref={textCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        data-testid="text-canvas"
      />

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
