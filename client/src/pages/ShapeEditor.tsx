import { useState, useCallback } from 'react';
import { nanoid } from 'nanoid';
import ShapeToolbar from '@/components/ShapeToolbar';
import WebGLCanvas from '@/components/WebGLCanvas';
import CanvasControls from '@/components/CanvasControls';
import type { Shape, InsertShape } from '@shared/schema';

const SHAPE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

function getRandomColor(): string {
  return SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)];
}

export default function ShapeEditor() {
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [gridEnabled, setGridEnabled] = useState(true);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });

  const handleShapeMove = useCallback((shapeId: string, x: number, y: number) => {
    setShapes(prev => prev.map(shape => 
      shape.id === shapeId 
        ? { ...shape, x: Math.max(0, x), y: Math.max(0, y) }
        : shape
    ));
  }, []);

  const handleShapeSelect = useCallback((shapeId: string | null) => {
    setSelectedShapeId(shapeId);
    setShapes(prev => prev.map(shape => ({
      ...shape,
      selected: shape.id === shapeId
    })));
  }, []);

  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const shapeType = e.dataTransfer.getData('text/plain') as 'circle' | 'rectangle' | 'triangle';
    
    if (!['circle', 'rectangle', 'triangle'].includes(shapeType)) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;

    // Transform canvas coordinates to world coordinates accounting for pan and zoom
    const worldX = (canvasX - panOffset.x) / zoom;
    const worldY = (canvasY - panOffset.y) / zoom;

    const newShape: Shape = {
      id: nanoid(),
      type: shapeType,
      x: Math.max(0, worldX - 25), // Center the shape on drop point
      y: Math.max(0, worldY - 25),
      width: 50,
      height: 50,
      color: getRandomColor(),
      selected: false,
    };

    setShapes(prev => [...prev, newShape]);
    setSelectedShapeId(newShape.id);
  }, [panOffset, zoom]);

  const handleCanvasDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleClearCanvas = useCallback(() => {
    setShapes([]);
    setSelectedShapeId(null);
  }, []);

  const handleExportCanvas = useCallback(() => {
    // Create a temporary canvas for export
    const canvas = document.querySelector('#webgl-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    try {
      const link = document.createElement('a');
      link.download = 'shape-design.png';
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Failed to export canvas:', error);
    }
  }, []);

  const handleZoomChange = useCallback((newZoom: number, mouseX?: number, mouseY?: number) => {
    if (mouseX !== undefined && mouseY !== undefined) {
      // Calculate world position at mouse cursor before zoom
      const worldXBefore = (mouseX - panOffset.x) / zoom;
      const worldYBefore = (mouseY - panOffset.y) / zoom;
      
      // After zoom, calculate what the pan offset should be to keep the world position under the cursor
      const newPanX = mouseX - worldXBefore * newZoom;
      const newPanY = mouseY - worldYBefore * newZoom;
      
      setPanOffset({ x: newPanX, y: newPanY });
    }
    setZoom(newZoom);
  }, [zoom, panOffset]);

  const handlePanChange = useCallback((newPanOffset: { x: number; y: number }) => {
    setPanOffset(newPanOffset);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev + 0.1, 2));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev - 0.1, 0.5));
  }, []);

  const handleToggleGrid = useCallback(() => {
    setGridEnabled(prev => !prev);
  }, []);

  return (
    <div className="flex h-screen bg-background text-foreground">
      <ShapeToolbar
        onClearCanvas={handleClearCanvas}
        onExportCanvas={handleExportCanvas}
      />
      
      <div className="flex-1 flex flex-col">
        <CanvasControls
          shapeCount={shapes.length}
          zoom={zoom}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          gridEnabled={gridEnabled}
          onToggleGrid={handleToggleGrid}
        />
        
        <div className="flex-1 p-6 bg-muted/30">
          <WebGLCanvas
            shapes={shapes}
            onShapeMove={handleShapeMove}
            onShapeSelect={handleShapeSelect}
            selectedShapeId={selectedShapeId}
            gridEnabled={gridEnabled}
            zoom={zoom}
            panOffset={panOffset}
            onZoomChange={handleZoomChange}
            onPanChange={handlePanChange}
            onDrop={handleCanvasDrop}
            onDragOver={handleCanvasDragOver}
          />
        </div>
      </div>
    </div>
  );
}
