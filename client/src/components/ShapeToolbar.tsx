import { Card } from '@/components/ui/card';

interface ShapeToolbarProps {
  onClearCanvas: () => void;
  onExportCanvas: () => void;
}

const shapes = [
  {
    type: 'circle',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <circle cx="12" cy="12" r="10" />
      </svg>
    ),
    label: 'Circle',
    tooltip: 'Drag to add circle',
  },
  {
    type: 'rectangle',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <rect x="3" y="6" width="18" height="12" rx="2" />
      </svg>
    ),
    label: 'Rectangle',
    tooltip: 'Drag to add rectangle',
  },
  {
    type: 'triangle',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <path d="M12 2 L22 20 L2 20 Z" />
      </svg>
    ),
    label: 'Triangle',
    tooltip: 'Drag to add triangle',
  },
  {
    type: 'bezier',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 12 Q8 4 12 12 T21 12" />
        <circle cx="3" cy="12" r="1.5" fill="currentColor" />
        <circle cx="8" cy="4" r="1.5" fill="currentColor" />
        <circle cx="16" cy="4" r="1.5" fill="currentColor" />
        <circle cx="21" cy="12" r="1.5" fill="currentColor" />
      </svg>
    ),
    label: 'Bezier',
    tooltip: 'Drag to add bezier curve',
  },
  {
    type: 'text',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <path d="M5 4h14c.55 0 1 .45 1 1s-.45 1-1 1h-5v11c0 .55-.45 1-1 1s-1-.45-1-1V6H5c-.55 0-1-.45-1-1s.45-1 1-1z"/>
      </svg>
    ),
    label: 'Text',
    tooltip: 'Drag to add text label',
  },
];

export default function ShapeToolbar({ onClearCanvas, onExportCanvas }: ShapeToolbarProps) {
  const handleDragStart = (e: React.DragEvent, shapeType: string) => {
    e.dataTransfer.setData('text/plain', shapeType);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="w-60 bg-card border-r border-border flex flex-col shadow-sm">
      {/* Panel Header */}
      <div className="p-4 border-b border-border">
        <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-primary" fill="currentColor">
            <path d="M12 2 L22 20 L2 20 Z M3 6 h18 v12 h-18 z M12 8 a4 4 0 1 1 0 8 a4 4 0 0 1 0-8"/>
          </svg>
          Shape Tools
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Drag shapes to canvas</p>
      </div>
      
      {/* Shape Icons Grid */}
      <div className="flex-1 p-4 space-y-3">
        {shapes.map((shape) => (
          <div
            key={shape.type}
            className="relative group cursor-grab active:cursor-grabbing bg-secondary hover:bg-accent rounded-lg p-6 text-center transition-all border border-border"
            draggable="true"
            data-testid={`shape-${shape.type}`}
            onDragStart={(e) => handleDragStart(e, shape.type)}
          >
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
                {shape.icon}
              </div>
              <span className="text-sm font-medium text-foreground">{shape.label}</span>
            </div>
            
            {/* Tooltip */}
            <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 bg-popover text-popover-foreground px-2 py-1 rounded shadow-md text-xs whitespace-nowrap border border-border z-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              {shape.tooltip}
            </div>
          </div>
        ))}
        
        {/* Spacer */}
        <div className="border-t border-border my-4"></div>
        
        {/* Additional Tools Section */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2">Tools</h3>
          
          {/* Clear Canvas */}
          <button
            className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground px-4 py-2 rounded-md text-sm font-medium transition-colors"
            onClick={onClearCanvas}
            data-testid="button-clear-canvas"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 mr-2" fill="currentColor">
              <path d="M7 4V2C7 1.45 7.45 1 8 1H16C16.55 1 17 1.45 17 2V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H7ZM9 3V4H15V3H9ZM7 6V19H17V6H7Z"/>
            </svg>
            Clear Canvas
          </button>
          
          {/* Export */}
          <button
            className="w-full bg-muted hover:bg-accent text-muted-foreground hover:text-accent-foreground px-4 py-2 rounded-md text-sm font-medium transition-colors border border-border"
            onClick={onExportCanvas}
            data-testid="button-export-canvas"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 mr-2" fill="currentColor">
              <path d="M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z"/>
            </svg>
            Export
          </button>
        </div>
      </div>
    </div>
  );
}
