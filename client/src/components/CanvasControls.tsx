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
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
            <path d="M13,6V11H18V7.75L22.25,12L18,16.25V13H13V18H16.25L12,22.25L7.75,18H11V13H6V16.25L1.75,12L6,7.75V11H11V6H7.75L12,1.75L16.25,6H13Z"/>
          </svg>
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
            <svg viewBox="0 0 24 24" className="w-3 h-3" fill="currentColor">
              <path d="M19,13H5V11H19V13Z"/>
            </svg>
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
            <svg viewBox="0 0 24 24" className="w-3 h-3" fill="currentColor">
              <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"/>
            </svg>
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
          <svg viewBox="0 0 24 24" className="w-4 h-4 mr-1" fill="currentColor">
            <path d="M10,4V8H14V4H16V8H20V10H16V14H20V16H16V20H14V16H10V20H8V16H4V14H8V10H4V8H8V4H10M10,10V14H14V10H10Z"/>
          </svg>
          Grid
        </button>
      </div>
    </div>
  );
}
