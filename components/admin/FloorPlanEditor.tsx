'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { 
  Plus, Minus, Save, Download, Upload, Trash2, RotateCcw, 
  Maximize2, Minimize2, Grid, Layers, Move, MousePointer,
  Square, Circle, Triangle, Delete, Undo, Redo, Copy, 
  AlignLeft, AlignCenter, AlignRight, Layers, Scissors
} from 'lucide-react';
import { useAnimeScope } from '@/animations/anime-toolkit';

interface FloorPlanElement {
  id: string;
  type: 'wall' | 'door' | 'window' | 'room' | 'furniture' | 'dimension' | 'text' | 'stair';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  style: {
    fill: string;
    stroke: string;
    strokeWidth: number;
    fillOpacity: number;
    strokeDasharray?: string;
  };
  label?: string;
  labelPosition?: { x: number; y: number };
  metadata?: Record<string, any>;
  layer: number;
  locked: boolean;
  visible: boolean;
}

interface FloorPlanData {
  id: string;
  name: string;
  floor: number;
  version: number;
  width: number;
  height: number;
  scale: { pixelsPerMeter: number; unit: 'm' | 'ft' };
  elements: FloorPlanElement[];
  backgroundImage?: string;
  gridSize: number;
  snapToGrid: boolean;
}

const defaultFloorPlan: FloorPlanData = {
  id: 'floor-1',
  name: 'Ground Floor',
  floor: 0,
  version: 1,
  width: 800,
  height: 600,
  scale: { pixelsPerMeter: 50, unit: 'm' },
  elements: [],
  gridSize: 20,
  snapToGrid: true,
};

const toolTypes = [
  { id: 'select', icon: MousePointer, label: 'Select', shortcut: 'V' },
  { id: 'wall', icon: Square, label: 'Wall', shortcut: 'W' },
  { id: 'door', icon: RotateCcw, label: 'Door', shortcut: 'D' },
  { id: 'window', icon: Square, label: 'Window', shortcut: 'Shift+W' },
  { id: 'room', icon: Layers, label: 'Room', shortcut: 'R' },
  { id: 'furniture', icon: Layers, label: 'Furniture', shortcut: 'F' },
  { id: 'stair', icon: RotateCcw, label: 'Stairs', shortcut: 'S' },
  { id: 'dimension', icon: RotateCcw, label: 'Dimension', shortcut: 'D' },
  { id: 'text', icon: Layers, label: 'Text', shortcut: 'T' },
];

export function FloorPlanEditor({ 
  initialData,
  onSave,
  onExport,
  readOnly = false,
}: {
  initialData?: FloorPlanData;
  onSave?: (data: FloorPlanData) => void;
  onExport?: (format: 'png' | 'pdf' | 'json') => void;
  readOnly?: boolean;
}) {
  const [floorPlan, setFloorPlan] = useState<FloorPlanData>(initialData || defaultFloorPlan);
  const [selectedTool, setSelectedTool] = useState<'select'>('select');
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [history, setHistory] = useState<FloorPlanData[]>([defaultFloorPlan]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showDimensions, setShowDimensions] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [propertiesOpen, setPropertiesOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const { animate } = useAnimeScope();
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);

  // Snap to grid
  const snapToGridFn = useCallback((value: number) => {
    if (!snapToGrid) return value;
    const gridSize = floorPlan.gridSize;
    return Math.round(value / gridSize) * gridSize;
  }, [snapToGrid, floorPlan.gridSize]);

  // Add to history
  const addToHistory = useCallback((newPlan: FloorPlanData) => {
    setHistory(prev => prev.slice(0, historyIndex + 1).concat(newPlan));
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  // Update floor plan
  const updateFloorPlan = useCallback((updater: (prev: FloorPlanData) => FloorPlanData) => {
    setFloorPlan(prev => {
      const newPlan = updater(prev);
      addToHistory(newPlan);
      return newPlan;
    });
  }, [addToHistory]);

  // Select element
  const selectElement = useCallback((id: string, multiSelect = false) => {
    if (multiSelect) {
      setSelectedElementIds(prev => prev.includes(id) ? prev.filter(id => id !== id) : [...prev, id]);
    } else {
      setSelectedElementIds([id]);
    }
  }, []);

  // Handle canvas click
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    if (selectedTool === 'select') {
      // Check if clicking on an element
      const element = floorPlan.elements.find(el => 
        el.visible && !el.locked &&
        x >= el.x && x <= el.x + el.width &&
        y >= el.y && y <= el.y + el.height
      );
      
      if (element) {
        selectElement(element.id, e.shiftKey);
      } else {
        setSelectedElementIds([]);
      }
    } else if (['wall', 'room', 'furniture', 'stair'].includes(selectedTool)) {
      // Start drawing
      setIsDrawing(true);
      setDrawStart({ x: snapToGridFn(x), y: snapToGridFn(y) });
    }
  }, [selectedTool, floorPlan.elements, pan, zoom, snapToGridFn, selectElement]);

  // Handle mouse move
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    if (isDrawing && drawStart) {
      const currentX = snapToGridFn(x);
      const currentY = snapToGridFn(y);
      
      // Create temporary element for preview
      const tempElement: FloorPlanElement = {
        id: `temp-${Date.now()}`,
        type: selectedTool as any,
        x: Math.min(drawStart.x, currentX),
        y: Math.min(drawStart.y, currentY),
        width: Math.abs(currentX - drawStart.x),
        height: Math.abs(currentY - drawStart.y),
        rotation: 0,
        style: {
          fill: '#C9A24B20',
          stroke: '#C9A24B',
          strokeWidth: 2,
          fillOpacity: 0.1,
          strokeDasharray: '5,5',
        },
        layer: 1,
        locked: false,
        visible: true,
      };
      
      // Update temporary element in state for preview
      setFloorPlan(prev => ({
        ...prev,
        elements: [...prev.elements.filter(e => e.id !== `temp-${selectedTool}`), tempElement]
      }));
    } else if (isDragging && dragStart && selectedElementIds.length > 0) {
      const dx = (e.clientX - dragStart.x) / zoom;
      const dy = (e.clientY - dragStart.y) / zoom;
      
      setFloorPlan(prev => ({
        ...prev,
        elements: prev.elements.map(el => 
          selectedElementIds.includes(el.id) && !el.locked
            ? {
                ...el,
                x: snapToGridFn(el.x + dx),
                y: snapToGridFn(el.y + dy),
              }
            : el
        )
      }));
    }
  }, [pan, zoom, pan, isDrawing, drawStart, selectedTool, selectedElementIds, pan, snapToGridFn, snapToGrid, floorPlan]);

  const handleMouseUp = useCallback(() => {
    if (isDrawing && drawStart) {
      // Finalize the drawn element
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const x = (drawStart.x - pan.x) / zoom;
      const y = (drawStart.y - pan.y) / zoom;
      
      // This would be handled in mouse move, just finalize
      setIsDrawing(false);
      setDrawStart(null);
    }
    setIsDragging(false);
    setDragStart(null);
  }, [isDrawing, drawStart, pan, zoom]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      switch (e.key) {
        case 'v': setSelectedTool('select'); break;
        case 'w': setSelectedTool('wall'); break;
        case 'd': setSelectedTool('door'); break;
        case 'r': setSelectedTool('room'); break;
        case 'f': setSelectedTool('furniture'); break;
        case 's': setSelectedTool('stair'); break;
        case 't': setSelectedTool('text'); break;
        case 'z':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.shiftKey) {
              // Redo
            } else {
              // Undo
            }
          }
          break;
        case 'y':
          if (e.ctrlKey || e.metaKey) {
            // Redo
          }
          break;
        case 'Delete':
        case 'Backspace':
          if (selectedElementIds.length > 0) {
            updateFloorPlan(prev => ({
              ...prev,
              elements: prev.elements.filter(el => !selectedElementIds.includes(el.id))
            }));
            setSelectedElementIds([]);
          }
          break;
        case 'g':
          setShowGrid(!showGrid);
          break;
        case '=':
        case '+':
          setZoomLevel(prev => Math.min(3, prev + 0.25));
          break;
        case '-':
        case '_':
          setZoomLevel(prev => Math.max(0.25, prev - 0.25));
          break;
        case '0':
          setZoomLevel(1);
          setPan({ x: 0, y: 0 });
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTool, selectedElementIds, updateFloorPlan]);

  // Render elements
  const renderElement = useCallback((element: FloorPlanElement) => {
    const isSelected = selectedElementIds.includes(element.id);
    const isTemp = element.id.startsWith('temp-');
    
    if (!element.visible) return null;

    const transform = `translate(${element.x}px, ${element.y}px) rotate(${element.rotation}deg)`;
    const style = {
      transform,
      transformOrigin: 'center center',
      opacity: element.locked ? 0.6 : 1,
      pointerEvents: element.locked ? 'none' : 'auto',
    };

    const commonProps = {
      key: element.id,
      style,
      className: cn('transition-all duration-200', isSelected && 'ring-2 ring-primary ring-offset-2 ring-offset-background'),
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        selectElement(element.id, false);
      },
      onMouseDown: (e: React.MouseEvent) => {
        if (!element.locked) {
          setIsDragging(true);
          setDragStart({ x: e.clientX, y: e.clientY });
        }
      },
    };

    switch (element.type) {
      case 'wall':
        return (
          <rect
            {...commonProps}
            x={0} y={0}
            width={element.width}
            height={element.height}
            fill={element.style.fill}
            stroke={element.style.stroke}
            strokeWidth={element.style.strokeWidth}
            fillOpacity={element.style.fillOpacity}
            strokeDasharray={element.style.strokeDasharray}
            rx={2} ry={2}
          />
        );
      case 'door':
        return (
          <g {...commonProps}>
            <path
              d={`M ${element.width * 0.1} ${element.height / 2} A ${element.width * 0.4} ${element.width * 0.4} 0 0 1 ${element.width * 0.9} ${element.height / 2}`}
              stroke={element.style.stroke}
              strokeWidth={element.style.strokeWidth}
              fill="none"
              strokeDasharray="5,5"
            />
            <rect
              x={element.width * 0.4} y={element.height * 0.4}
              width={element.width * 0.2} height={element.height * 0.2}
              fill={element.style.fill}
              stroke={element.style.stroke}
              strokeWidth={1}
            />
          </g>
        );
      case 'room':
        return (
          <rect
            {...commonProps}
            x={0} y={0}
            width={element.width}
            height={element.height}
            fill={element.style.fill}
            stroke={element.style.stroke}
            strokeWidth={element.style.strokeWidth}
            fillOpacity={element.style.fillOpacity}
            strokeDasharray={element.style.strokeDasharray}
            rx={4} ry={4}
          />
        );
      case 'furniture':
        return (
          <rect
            {...commonProps}
            x={0} y={0}
            width={element.width}
            height={element.height}
            fill={element.style.fill}
            stroke={element.style.stroke}
            strokeWidth={element.style.strokeWidth}
            fillOpacity={element.style.fillOpacity}
            rx={2} ry={2}
          />
        );
      case 'stair':
        return (
          <g {...commonProps}>
            <rect x={0} y={0} width={element.width} height={element.height} fill={element.style.fill} stroke={element.style.stroke} strokeWidth={element.style.strokeWidth} />
            {Array.from({ length: Math.max(1, Math.floor(element.height / 20)) }, (_, i) => (
              <line
                key={i}
                x1={0} y1={i * 20}
                x2={element.width} y2={i * 20}
                stroke={element.style.stroke}
                strokeWidth={1}
                strokeDasharray="3,3"
              />
            ))}
          </g>
        );
      case 'dimension':
        return (
          <g {...commonProps}>
            <line
              x1={0} y1={element.height / 2}
              x2={element.width} y2={element.height / 2}
              stroke={element.style.stroke}
              strokeWidth={1}
              strokeDasharray="5,5"
              markerEnd="url(#arrowhead)"
            />
            <text
              x={element.width / 2} y={element.height / 2 - 5}
              textAnchor="middle"
              fontSize="10"
              fill="#80818E"
              fontFamily="Inter, sans-serif"
            >
              {element.label || `${(element.width / floorPlan.scale.pixelsPerMeter).toFixed(1)}m`}
            </text>
            <defs>
              <marker id="arrowhead" markerWidth={10} markerHeight={7} refX={9} refY={3.5} orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#80818E" />
              </marker>
            </defs>
          </g>
        );
      case 'text':
        return (
          <text
            {...commonProps}
            x={0} y={0}
            fontSize={element.style.fontSize || 14}
            fontFamily="Inter, sans-serif"
            fill={element.style.fill}
            textAnchor="start"
          >
            {element.label}
          </text>
        );
      default:
        return <rect {...commonProps} x={0} y={0} width={element.width} height={element.height} fill={element.style.fill} stroke={element.style.stroke} strokeWidth={element.style.strokeWidth} />;
    }
  }, [selectedElementIds, floorPlan]);

  return (
    <div className="flex h-full bg-onyx-900" ref={canvasRef} onClick={handleCanvasClick} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
      {/* Sidebar */}
      <aside className="w-72 bg-onyx-900 border-r border-border flex flex-col h-full overflow-y-auto p-4">
        {/* Toolbar */}
        <div className="p-4 border-b border-border">
          <h3 className="font-heading text-heading-sm mb-3">Tools</h3>
          <div className="space-y-1" role="toolbar">
            {toolTypes.map(tool => (
              <button
                key={tool.id}
                onClick={() => setSelectedTool(tool.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-body-sm font-medium transition-all',
                  selectedTool === tool.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                <tool.icon className="w-5 h-5 flex-shrink-0" />
                <span>{tool.label}</span>
                <kbd className="ml-auto px-1.5 py-0.5 text-[10px] bg-muted/50 rounded">{tool.shortcut}</kbd>
              </button>
            ))}
          </div>

          {/* Properties Panel */}
          {selectedElementIds.length > 0 && (
            <div className="mt-6 p-4 border-t border-border">
              <h3 className="font-heading text-heading-sm mb-4">Properties</h3>
              {selectedElementIds.map(id => {
                const element = floorPlan.elements.find(e => e.id === id);
                if (!element) return null;
                return (
                  <div key={element.id} className="space-y-3 mb-4 p-3 bg-muted/50 rounded-lg">
                    <h4 className="font-medium text-foreground capitalize">{element.type}</h4>
                    <div className="space-y-2 text-body-sm">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-caption text-muted-foreground">X</label>
                          <input type="number" step="1" defaultValue={element.x} className="input-base w-full" onChange={(e) => updateFloorPlan(prev => ({ ...prev, elements: prev.elements.map(el => el.id === id ? { ...el, x: snapToGridFn(Number(e.target.value)) } : el) }))} />
                        </div>
                        <div>
                          <label className="text-caption text-muted-foreground">Y</label>
                          <input type="number" step="1" defaultValue={element.y} className="input-base w-full" onChange={(e) => updateFloorPlan(prev => ({ ...prev, elements: prev.elements.map(el => el.id === id ? { ...el, y: snapToGridFn(Number(e.target.value)) } : el) }))} />
                        </div>
                        <div>
                          <label className="text-caption text-muted-foreground">Width</label>
                          <input type="number" step="1" min="1" defaultValue={element.width} className="input-base w-full" onChange={(e) => updateFloorPlan(prev => ({ ...prev, elements: prev.elements.map(el => el.id === id ? { ...el, width: Math.max(1, Number(e.target.value)) } : el) }))} />
                        </div>
                        <div>
                          <label className="text-caption text-muted-foreground">Height</label>
                          <input type="number" step="1" min="1" defaultValue={element.height} className="input-base w-full" onChange={(e) => updateFloorPlan(prev => ({ ...prev, elements: prev.elements.map(el => el.id === id ? { ...el, height: Math.max(1, Number(e.target.value)) } : el) }))} />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" defaultChecked={element.locked} onChange={(e) => updateFloorPlan(prev => ({ ...prev, elements: prev.elements.map(el => el.id === id ? { ...el, locked: e.target.checked } : el) }))} />
                          <span className="text-body-sm">Locked</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" defaultChecked={element.visible} onChange={(e) => updateFloorPlan(prev => ({ ...prev, elements: prev.elements.map(el => el.id === id ? { ...el, visible: e.target.checked } : el) }))} />
                          <span className="text-body-sm">Visible</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden" ref={canvasRef}>
          <div
            className="absolute inset-0"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
            }}
          >
            {/* Grid */}
            {showGrid && (
              <svg className="absolute inset-0" style={{ pointerEvents: 'none' }}>
                <defs>
                  <pattern id="grid" width={floorPlan.gridSize} height={floorPlan.gridSize} patternUnits="userSpaceOnUse">
                    <path d="M 0 0 L 0 100% M 0 0 L 100% 0" stroke="#C9A24B10" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            )}

            {/* Elements */}
            <svg ref={svgRef} className="absolute inset-0" style={{ pointerEvents: 'none' }}>
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight={7} refX={9} refY={3.5} orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#80818E" />
                </marker>
              </defs>
              {floorPlan.elements.map(renderElement)}
            </svg>

            {/* Selection Box */}
            {isDrawing && drawStart && (
              <div
                className="absolute border-2 border-dashed border-primary/50 bg-primary/10 pointer-events-none"
                style={{
                  left: Math.min(drawStart.x, (drawStart as any).currentX || drawStart.x),
                  top: Math.min(drawStart.y, (drawStart as any).currentY || drawStart.y),
                  width: Math.abs((drawStart as any).currentX - drawStart.x || 0),
                  height: Math.abs((drawStart as any).currentY - drawStart.y || 0),
                }}
              />
            )}

            {/* Rulers */}
            <div className="absolute top-0 left-0 w-full h-8 bg-onyx-900/90 border-b border-border flex items-center justify-center text-caption text-muted-foreground" style={{ pointerEvents: 'none' }}>
              <div className="flex" style={{ width: '800px' }}>
                {Array.from({ length: 41 }, (_, i) => i * 20).map(pos => (
                  <div key={pos} style={{ width: '20px', textAlign: 'center' }}>
                    {pos % 100 === 0 && <span className="text-[10px] text-muted-foreground">{pos/50}m</span>}
                    <div className="h-full border-l border-border/20" />
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute top-0 left-0 h-full w-8 bg-onyx-900/90 border-r border-border flex flex-col items-center justify-center text-caption text-muted-foreground" style={{ pointerEvents: 'none', writingMode: 'vertical-rl' }}>
              <div className="flex" style={{ height: '600px' }}>
                {Array.from({ length: 31 }, (_, i) => i * 20).map(pos => (
                  <div key={pos} style={{ height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {pos % 100 === 0 && <span className="text-[10px] text-muted-foreground">{pos/50}m</span>}
                    <div className="w-full border-t border-border/20" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FloorPlanEditor;