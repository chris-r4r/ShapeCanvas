interface CanvasControlsProps {
  shapeCount: number;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  gridEnabled: boolean;
  onToggleGrid: () => void;
}

export default function CanvasControls({
  shapeCount,
  zoom,
  onZoomIn,
  onZoomOut,
  gridEnabled,
  onToggleGrid,
}: CanvasControlsProps) {
  return (
    <div className="bg-card border-b border-border px-6 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-foreground">Canvas Workspace</h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <i className="fas fa-mouse-pointer"></i>
          <span data-testid="text-shape-count">{shapeCount} shapes</span>
        </div>
      </div>
      
      {/* Canvas Controls */}
      <div className="flex items-center gap-2">
        {/* Zoom Controls */}
        <div className="flex items-center gap-1 bg-secondary rounded-md p-1 border border-border">
          <button
            className="p-1.5 hover:bg-accent rounded text-xs"
            onClick={onZoomOut}
            data-testid="button-zoom-out"
            title="Zoom Out"
          >
            <i className="fas fa-minus"></i>
          </button>
          <span className="px-2 text-xs font-medium text-muted-foreground min-w-[3rem] text-center" data-testid="text-zoom-level">
            {Math.round(zoom * 100)}%
          </span>
          <button
            className="p-1.5 hover:bg-accent rounded text-xs"
            onClick={onZoomIn}
            data-testid="button-zoom-in"
            title="Zoom In"
          >
            <i className="fas fa-plus"></i>
          </button>
        </div>
        
        {/* Grid Toggle */}
        <button
          className={`px-3 py-1.5 rounded-md text-xs font-medium border border-border transition-colors ${
            gridEnabled
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary hover:bg-accent text-secondary-foreground'
          }`}
          onClick={onToggleGrid}
          data-testid="button-toggle-grid"
        >
          <i className="fas fa-th mr-1"></i>
          Grid
        </button>
      </div>
    </div>
  );
}
