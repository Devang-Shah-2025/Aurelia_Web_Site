'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Search, Filter, ChevronLeft, ChevronRight, Download, 
  Edit, Trash2, Plus, X, CheckCircle, AlertTriangle,
  Save, RotateCcw, ArrowUpRight, ArrowDownLeft, 
  Maximize, Minimize, Grid, Layers, Move, 
  Undo, Redo, ZoomIn, ZoomOut, MousePointer,
  Rectangle, Circle, Triangle, Square, 
  Delete, Copy, Eye, Lock, Unlock,
  AlignLeft, AlignCenter, AlignRight,
  DistributeHorizontal, DistributeVertical,
  RotateCw, FlipHorizontal, FlipVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface FloorPlanItem {
  id: string;
  type: 'wall' | 'door' | 'window' | 'room' | 'furniture' | 'text' | 'dimension' | 'stairs' | 'zone';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  label?: string;
  color?: string;
  strokeColor?: string;
  strokeWidth?: number;
  fillOpacity?: number;
  locked?: boolean;
  visible?: boolean;
  layer: number;
  metadata?: any;
}

interface FloorPlanData {
  id: string;
  name: string;
  floor: number;
  version: number;
  width: number;
  height: number;
  scale: { pixelsPerMeter: number; unit: 'm' | 'ft' };
  items: FloorPlanItem[];
  gridSize: number;
  snapToGrid: boolean;
  showGrid: boolean;
  showDimensions: boolean;
  showLabels: boolean;
}

const defaultFloorPlan: FloorPlanData = {
  id: 'floor-plan-1',
  name: 'AURELIA JEWELS Flagship Showroom',
  floor: 0,
  version: 1,
  width: 1200,
  height: 900,
  scale: { pixelsPerMeter: 10, unit: 'm' },
  gridSize: 20,
  snapToGrid: true,
  showGrid: true,
  showDimensions: true,
  showLabels: true,
  items: [
    // Outer walls
    { id: 'wall-1', type: 'wall', x: 50, y: 50, width: 1100, height: 20, rotation: 0, color: '#333', strokeColor: '#C9A24B', strokeWidth: 3, fillOpacity: 0, locked: false, visible: true, layer: 0 },
    { id: 'wall-2', type: 'wall', x: 50, y: 50, width: 20, height: 800, rotation: 0, color: '#333', strokeColor: '#C9A24B', strokeWidth: 3, fillOpacity: 0, locked: false, visible: true, layer: 0 },
    { id: 'wall-3', type: 'wall', x: 1130, y: 50, width: 20, height: 800, rotation: 0, color: '#333', strokeColor: '#C9A24B', strokeWidth: 3, fillOpacity: 0, locked: false, visible: true, layer: 0 },
    { id: 'wall-4', type: 'wall', x: 50, y: 830, width: 1100, height: 20, rotation: 0, color: '#333', strokeColor: '#C9A24B', strokeWidth: 3, fillOpacity: 0, locked: false, visible: true, layer: 0 },
    
    // Entrance
    { id: 'door-1', type: 'door', x: 550, y: 50, width: 100, height: 20, rotation: 0, color: '#8B7355', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, label: 'Main Entrance', locked: false, visible: true, layer: 1, metadata: { swing: 'in' } },
    
    // Interior walls - zones
    { id: 'wall-5', type: 'wall', x: 50, y: 300, width: 20, height: 400, rotation: 0, color: '#666', strokeColor: '#999', strokeWidth: 2, fillOpacity: 0, locked: false, visible: true, layer: 0 },
    { id: 'wall-6', type: 'wall', x: 600, y: 300, width: 20, height: 400, rotation: 0, color: '#666', strokeColor: '#999', strokeWidth: 2, fillOpacity: 0, locked: false, visible: true, layer: 0 },
    { id: 'wall-7', type: 'wall', x: 50, y: 650, width: 570, height: 20, rotation: 0, color: '#666', strokeColor: '#999', strokeWidth: 2, fillOpacity: 0, locked: false, visible: true, layer: 0 },
    { id: 'wall-8', type: 'wall', x: 630, y: 650, width: 20, height: 400, rotation: 0, color: '#666', strokeColor: '#999', strokeWidth: 2, fillOpacity: 0, locked: false, visible: true, layer: 0 },
    
    // Zone labels
    { id: 'zone-1', type: 'zone', x: 100, y: 100, width: 450, height: 180, rotation: 0, label: 'Bridal Zone', color: 'rgba(183, 110, 121, 0.1)', strokeColor: '#B76E79', strokeWidth: 2, fillOpacity: 1, label: 'Bridal Zone', locked: false, visible: true, layer: 2, metadata: { category: 'bridal' } },
    { id: 'zone-2', type: 'zone', x: 650, y: 100, width: 450, height: 180, rotation: 0, label: 'Diamond Zone', color: 'rgba(255, 255, 255, 0.1)', strokeColor: '#FFFFFF', strokeWidth: 2, fillOpacity: 1, label: 'Diamond Zone', locked: false, visible: true, layer: 2, metadata: { category: 'diamond' } },
    { id: 'zone-3', type: 'zone', x: 100, y: 350, width: 450, height: 280, rotation: 0, label: 'Gold Zone', color: 'rgba(201, 162, 75, 0.1)', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, label: 'Gold Zone', locked: false, visible: true, layer: 2, metadata: { category: 'gold' } },
    { id: 'zone-4', type: 'zone', x: 650, y: 350, width: 450, height: 280, rotation: 0, label: 'Silver & Gifting', color: 'rgba(192, 192, 192, 0.1)', strokeColor: '#C0C0C0', strokeWidth: 2, fillOpacity: 1, label: 'Silver & Gifting', locked: false, visible: true, layer: 2, metadata: { category: 'silver' } },
    { id: 'zone-5', type: 'zone', x: 400, y: 100, width: 200, height: 200, rotation: 0, label: 'VIP Lounge', color: 'rgba(15, 61, 46, 0.1)', strokeColor: '#0F3D2E', strokeWidth: 2, fillOpacity: 1, label: 'VIP Lounge', locked: false, visible: true, layer: 2, metadata: { category: 'vip' } },
    
    // Doors
    { id: 'door-2', type: 'door', x: 250, y: 300, width: 80, height: 20, rotation: 0, color: '#8B7355', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, label: 'Bridal Entry', locked: false, visible: true, layer: 1, metadata: { swing: 'in' } },
    { id: 'door-3', type: 'door', x: 850, y: 300, width: 80, height: 20, rotation: 0, color: '#8B7355', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, label: 'Diamond Entry', locked: false, visible: true, layer: 1, metadata: { swing: 'in' } },
    { id: 'door-4', type: 'door', x: 250, y: 650, width: 80, height: 20, rotation: 0, color: '#8B7355', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, label: 'Gold Entry', locked: false, visible: true, layer: 1, metadata: { swing: 'in' } },
    { id: 'door-5', type: 'door', x: 850, y: 650, width: 80, height: 20, rotation: 0, color: '#8B7355', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, label: 'Silver Entry', locked: false, visible: true, layer: 1, metadata: { swing: 'in' } },
    { id: 'door-6', type: 'door', x: 480, y: 100, width: 100, height: 20, rotation: 0, color: '#8B7355', strokeColor: '#0F3D2E', strokeWidth: 2, fillOpacity: 1, label: 'VIP Entry', locked: false, visible: true, layer: 1, metadata: { swing: 'in' } },
    
    // Windows
    { id: 'window-1', type: 'window', x: 50, y: 50, width: 400, height: 20, rotation: 0, color: '#87CEEB', strokeColor: '#87CEEB', strokeWidth: 2, fillOpacity: 0.3, label: 'Facade Window', locked: false, visible: true, layer: 1 },
    { id: 'window-2', type: 'window', x: 750, y: 50, width: 400, height: 20, rotation: 0, color: '#87CEEB', strokeColor: '#87CEEB', strokeWidth: 2, fillOpacity: 0.3, label: 'Facade Window', locked: false, visible: true, layer: 1 },
    { id: 'window-3', type: 'window', x: 50, y: 50, width: 20, height: 250, rotation: 0, color: '#87CEEB', strokeColor: '#87CEEB', strokeWidth: 2, fillOpacity: 0.3, label: 'Side Window', locked: false, visible: true, layer: 1 },
    { id: 'window-4', type: 'window', x: 1130, y: 50, width: 20, height: 250, rotation: 0, color: '#87CEEB', strokeColor: '#87CEEB', strokeWidth: 2, fillOpacity: 0.3, label: 'Side Window', locked: false, visible: true, layer: 1 },
    
    // Furniture
    { id: 'furn-1', type: 'furniture', x: 150, y: 150, width: 100, height: 60, rotation: 0, label: 'Reception Desk', color: '#8B7355', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, locked: false, visible: true, layer: 3, metadata: { type: 'desk' } },
    { id: 'furn-2', type: 'furniture', x: 450, y: 130, width: 120, height: 80, rotation: 0, label: 'VIP Sofa', color: '#B76E79', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, locked: false, visible: true, layer: 3, metadata: { type: 'sofa' } },
    { id: 'furn-3', type: 'furniture', x: 600, y: 130, width: 120, height: 80, rotation: 0, label: 'VIP Sofa', color: '#B76E79', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, locked: false, visible: true, layer: 3, metadata: { type: 'sofa' } },
    { id: 'furn-4', type: 'furniture', x: 150, y: 400, width: 200, height: 100, rotation: 0, label: 'Display Case', color: '#C9A24B', strokeColor: '#B76E79', strokeWidth: 2, fillOpacity: 0.8, locked: false, visible: true, layer: 3, metadata: { type: 'display-case' } },
    { id: 'furn-5', type: 'furniture', x: 150, y: 550, width: 200, height: 100, rotation: 0, label: 'Display Case', color: '#C9A24B', strokeColor: '#B76E79', strokeWidth: 2, fillOpacity: 0.8, locked: false, visible: true, layer: 3, metadata: { type: 'display-case' } },
    { id: 'furn-6', type: 'furniture', x: 700, y: 400, width: 200, height: 100, rotation: 0, label: 'Diamond Display', color: '#FFFFFF', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 0.8, locked: false, visible: true, layer: 3, metadata: { type: 'display-case' } },
    { id: 'furn-7', type: 'furniture', x: 700, y: 550, width: 200, height: 100, rotation: 0, label: 'Silver Display', color: '#C0C0C0', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 0.8, locked: false, visible: true, layer: 3, metadata: { type: 'display-case' } },
    { id: 'furn-8', type: 'furniture', x: 150, y: 700, width: 200, height: 100, rotation: 0, label: 'Gold Display', color: '#C9A24B', strokeColor: '#B76E79', strokeWidth: 2, fillOpacity: 0.8, locked: false, visible: true, layer: 3, metadata: { type: 'display-case' } },
    { id: 'furn-9', type: 'furniture', x: 700, y: 700, width: 200, height: 100, rotation: 0, label: 'Gifting Display', color: '#C0C0C0', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 0.8, locked: false, visible: true, layer: 3, metadata: { type: 'display-case' } },
    { id: 'furn-10', type: 'furniture', x: 480, y: 750, width: 200, height: 60, rotation: 0, label: 'Cashier Counter', color: '#0B0B0D', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, locked: false, visible: true, layer: 3, metadata: { type: 'counter' } },
    
    // Stairs
    { id: 'stairs-1', type: 'stairs', x: 550, y: 100, width: 100, height: 100, rotation: 0, label: 'Staircase', color: '#8B7355', strokeColor: '#C9A24B', strokeWidth: 2, fillOpacity: 1, locked: false, visible: true, layer: 1, metadata: { steps: 12 } },
    
    // Dimensions
    { id: 'dim-1', type: 'dimension', x: 50, y: 30, width: 1100, height: 0, rotation: 0, label: '30m', color: '#C9A24B', strokeColor: '#C9A24B', strokeWidth: 1, fillOpacity: 0, locked: false, visible: true, layer: 4, metadata: { start: { x: 50, y: 50 }, end: { x: 1150, y: 50 } } },
    { id: 'dim-2', type: 'dimension', x: 30, y: 50, width: 0, height: 800, rotation: 0, label: '30m', color: '#C9A24B', strokeColor: '#C9A24B', strokeWidth: 1, fillOpacity: 0, locked: false, visible: true, layer: 4, metadata: { start: { x: 50, y: 50 }, end: { x: 50, y: 850 } } },
  ],
  items: []
};

export default function AdminFloorPlanPage() {
  const [floorPlan, setFloorPlan] = useState<typeof defaultFloorPlan>({ ...defaultFloorPlan });
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [tool, setTool] = useState<'select' | 'wall' | 'door' | 'window' | 'room' | 'furniture' | 'text' | 'dimension' | 'stairs' | 'zone'>('select');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [history, setHistory] = useState<FloorPlanData[]>([defaultFloorPlan]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  // Tool definitions
  const tools = [
    { id: 'select', icon: MousePointer, label: 'Select', shortcut: 'V' },
    { id: 'wall', icon: Rectangle, label: 'Wall', shortcut: 'W' },
    { id: 'door', icon: Move, label: 'Door', shortcut: 'D' },
    { id: 'window', icon: Square, label: 'Window', shortcut: 'I' },
    { id: 'room', icon: Layers, label: 'Zone', shortcut: 'Z' },
    { id: 'furniture', icon: Box, label: 'Furniture', shortcut: 'F' },
    { id: 'text', icon: Triangle, label: 'Text', shortcut: 'T' },
    { id: 'dimension', icon: ArrowUpRight, label: 'Dimension', shortcut: 'M' },
    { id: 'stairs', icon: RotateCcw, label: 'Stairs', shortcut: 'S' },
    { id: 'zone', icon: Layers, label: 'Zone', shortcut: 'Z' },
  ];

  // Initialize with default floor plan
  useEffect(() => {
    if (history.length === 0) {
      setHistory([defaultFloorPlan]);
      setFloorPlan(defaultFloorPlan);
    }
  }, []);

  // Save to history
  const saveToHistory = useCallback((newPlan: FloorPlanData) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(newPlan);
      if (newHistory.length > 50) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, newHistory.length - 1));
    setFloorPlan(newPlan);
    setIsDirty(true);
  }, [historyIndex]);

  // Update floor plan
  const updateFloorPlan = useCallback((updates: Partial<FloorPlanData>) => {
    const newPlan = { ...floorPlan, ...updates };
    saveToHistory(newPlan);
  }, [floorPlan, saveToHistory]);

  // Handle canvas interactions
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    if (tool === 'select') {
      // Handle selection
      const clickedItem = floorPlan.items.find(item => {
        if (!item.visible || item.locked) return false;
        return x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height;
      });
      
      if (clickedItem) {
        if (e.shiftKey) {
          setSelectedItems(prev => [...selectedItems, clickedItem.id]);
        } else {
          setSelectedItems([clickedItem.id]);
        }
        setDragStart({ x: e.clientX, y: e.clientY });
        setIsDragging(true);
      } else if (!e.shiftKey) {
        setSelectedItems([]);
      }
    } else if (['wall', 'door', 'window', 'room', 'furniture', 'zone', 'stairs'].includes(tool)) {
      // Start drawing
      setIsDrawing(true);
      setDrawStart({ x, y });
    } else if (tool === 'dimension') {
      setIsDrawing(true);
      setDrawStart({ x, y });
    }
  }, [tool, floorPlan, selectedItems]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    if (isDragging && dragStart && selectedItems.length > 0) {
      const dx = (e.clientX - dragStart.x) / zoom;
      const dy = (e.clientY - dragStart.y) / zoom;
      
      setFloorPlan(prev => ({
        ...prev,
        items: prev.items.map(item => 
          selectedItems.includes(item.id)
            ? { ...item, x: item.x + dx, y: item.y + dy }
            : item
        )
      }));
      setDragStart({ x: e.clientX, y: e.clientY });
      setIsDirty(true);
    } else if (isDrawing && drawStart) {
      // Preview drawing
    }
  }, [pan, zoom, selectedItems]);

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      setDragStart(null);
      setIsDirty(true);
    }
    if (isDrawing && drawStart) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const x = (drawStart.x - pan.x) / zoom;
      const y = (drawStart.y - pan.y) / zoom;
      const endX = (event.clientX - pan.x) / zoom;
      const endY = (event.clientY - pan.y) / zoom;
      
      const width = Math.abs(endX - drawStart.x);
      const height = Math.abs(endY - drawStart.y);
      const x = Math.min(drawStart.x, endX);
      const y = Math.min(drawStart.y, endY);
      
      if (width > 10 && height > 10) {
        const newItem: FloorPlanItem = {
          id: `${tool}-${Date.now()}`,
          type: tool as FloorPlanItem['type'],
          x,
          y,
          width,
          height,
          rotation: 0,
          color: tool === 'wall' ? '#333' : tool === 'door' ? '#8B7355' : tool === 'window' ? '#87CEEB' : tool === 'furniture' ? '#8B7355' : '#C9A24B',
          strokeColor: '#C9A24B',
          strokeWidth: tool === 'wall' ? 3 : 2,
          fillOpacity: tool === 'wall' ? 0 : tool === 'window' ? 0.3 : 1,
          locked: false,
          visible: true,
          layer: tool === 'wall' ? 0 : tool === 'door' || tool === 'window' ? 1 : 3,
          metadata: {}
        };
        
        updateFloorPlan({
          items: [...floorPlan.items, newItem]
        });
      }
      setIsDrawing(false);
      setDrawStart(null);
    }
  }, [floorPlan, tool, pan, zoom]);

  // Canvas event handlers
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.1, Math.min(5, zoom * delta));
    setZoom(newZoom);
  }, [zoom]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      switch (e.key.toLowerCase()) {
        case 'v': setTool('select'); break;
        case 'w': setTool('wall'); break;
        case 'd': setTool('door'); break;
        case 'i': setTool('window'); break;
        case 'z': setTool('zone'); break;
        case 'f': setTool('furniture'); break;
        case 't': setTool('text'); break;
        case 'm': setTool('dimension'); break;
        case 's': setTool('stairs'); break;
        case 'z': if (e.ctrlKey || e.metaKey) { e.preventDefault(); undo(); } break;
        case 'y': if (e.ctrlKey || e.metaKey) { e.preventDefault(); redo(); } break;
        case '=': case '+': setZoom(Math.min(5, zoom * 1.1)); break;
        case '-': case '_': setZoom(Math.max(0.1, zoom * 0.9)); break;
        case '0': setZoom(1); setPan({ x: 0, y: 0 }); break;
        case 'g': setShowGrid(!showGrid); break;
        case 'Delete': deleteSelected(); break;
        case 'Escape': setTool('select'); setSelectedItems([]); break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Helper functions
  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      setFloorPlan(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
      setFloorPlan(history[historyIndex + 1]);
    }
  };

  const deleteSelected = () => {
    if (selectedItems.length > 0) {
      updateFloorPlan({
        items: floorPlan.items.filter(item => !selectedItems.includes(item.id))
      });
      setSelectedItems([]);
    }
  };

  const copySelected = () => {
    // Copy to clipboard
  };

  const pasteSelected = () => {
    // Paste from clipboard
  };

  // Export/Import
  const exportFloorPlan = () => {
    const data = JSON.stringify(floorPlan, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${floorPlan.name.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        setFloorPlan(data);
        setHistory([data]);
        setHistoryIndex(0);
      } catch (err) {
        console.error('Invalid floor plan file:', err);
      }
    };
    reader.readAsText(file);
  };

  // Calculate zoom/pan for fit to screen
  const fitToScreen = () => {
    if (!canvasRef.current) return;
    const container = containerRef.current;
    if (!container) return;
    
    const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    floorPlan.items.forEach(item => {
      if (item.visible) {
        bounds.minX = Math.min(bounds.minX, item.x);
        bounds.minY = Math.min(bounds.minY, item.y);
        bounds.maxX = Math.max(bounds.maxX, item.x + item.width);
        bounds.maxY = Math.max(bounds.maxY, item.y + item.height);
      }
    });
    
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    const contentWidth = bounds.maxX - bounds.minX;
    const contentHeight = bounds.maxY - bounds.minY;
    
    if (contentWidth > 0 && contentHeight > 0) {
      const scaleX = (containerWidth * 0.9) / contentWidth;
      const scaleY = (containerHeight * 0.9) / contentHeight;
      const newZoom = Math.min(scaleX, scaleY, 2);
      const centerX = (bounds.minX + bounds.maxX) / 2;
      const centerY = (bounds.minY + bounds.maxY) / 2;
      
      setZoom(newZoom);
      setPan({
        x: containerWidth / 2 - centerX * newZoom,
        y: containerHeight / 2 - centerY * newZoom
      });
    }
  };

  // Render item
  const renderItem = (item: FloorPlanItem) => {
    const isSelected = selectedItems.includes(item.id);
    const isLocked = item.locked;
    const isVisible = item.visible;
    
    if (!isVisible) return null;

    const style: React.CSSProperties = {
      position: 'absolute',
      left: item.x,
      top: item.y,
      width: item.width,
      height: item.height,
      transform: `rotate(${item.rotation}deg)`,
      transformOrigin: 'center center',
      opacity: isVisible ? (item.fillOpacity ?? 1) : 0,
      pointerEvents: item.locked ? 'none' : 'auto',
      zIndex: item.layer,
      cursor: item.locked ? 'not-allowed' : tool === 'select' ? 'move' : 'crosshair',
    };

    const borderStyle: React.CSSProperties = {
      border: `${item.strokeWidth || 1}px solid ${item.strokeColor || '#C9A24B'}`,
      borderStyle: item.type === 'door' ? 'dashed' : 'solid',
    };

    const fillStyle: React.CSSProperties = {
      backgroundColor: item.color || 'transparent',
      opacity: item.fillOpacity ?? (item.type === 'wall' ? 0 : 1),
    };

    return (
      <div
        key={item.id}
        ref={el => { if (el) itemRefs.current[item.id] = el; }}
        style={style}
        className={cn(
          'floor-plan-item transition-all duration-200',
          selectedItems.includes(item.id) && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
          item.locked && 'opacity-50 cursor-not-allowed'
        )}
        onClick={(e) => {
          e.stopPropagation();
          if (e.shiftKey) {
            setSelectedItems(prev => [...selectedItems, item.id]);
          } else {
            setSelectedItems([item.id]);
          }
        }
        onMouseDown={(e) => handleMouseDown(e as unknown as React.MouseEvent)}
        data-item-id={item.id}
        data-item-type={item.type}
      >
        <div style={{ ...style, ...borderStyle, ...fillStyle, width: '100%', height: '100%' }}>
          {/* Item content based on type */}
          {item.type === 'door' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2 h-full bg-current opacity-50" />
            </div>
          )}
          {item.type === 'window' && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-300/30 to-transparent" />
          )}
          {item.type === 'stairs' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <RotateCcw className="w-8 h-8 text-current opacity-50" />
            </div>
          )}
          {item.type === 'zone' && (
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-current/10 to-transparent" />
          )}
          
          {/* Selection handles */}
          {selectedItems.includes(item.id) && !item.locked && (
            <>
              {/* Resize handles */}
              <div className="absolute -top-2 -left-2 w-4 h-4 bg-primary border-2 border-background rounded cursor-nwse-resize" style={{ cursor: 'nwse-resize' }} />
              <div className="absolute -top-2 right-0 w-4 h-4 bg-primary border-2 border-background rounded cursor-nesw-resize" style={{ cursor: 'nesw-resize' }} />
              <div className="absolute bottom-0 -left-2 w-4 h-4 bg-primary border-2 border-background rounded cursor-nesw-resize" style={{ cursor: 'nesw-resize' }} />
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-primary border-2 border-background rounded cursor-nwse-resize" style={{ cursor: 'nwse-resize' }} />
              
              {/* Rotation handle */}
              <div className="absolute top-2 right-2 w-6 h-6 bg-primary/50 border-2 border-primary rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing">
                <RotateCw className="w-3 h-3 text-primary-foreground" />
              </div>
              
              {/* Delete button */}
              <button 
                onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }}
                className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600 transition-colors"
                onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }}
              >
                <Trash2 className="w-3 h-3" />
              </button>
              
              {/* Lock/Unlock */}
              <button 
                onClick={(e) => { e.stopPropagation(); toggleLock(item.id); }}
                className="absolute -top-2 right-2 w-5 h-5 bg-muted/50 text-muted-foreground rounded-full flex items-center justify-center hover:bg-rose-500 hover:text-white transition-colors"
              >
                {item.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              
              {/* Visibility */}
              <button 
                onClick={(e) => { e.stopPropagation(); toggleVisibility(item.id); }}
                className="absolute -top-2 -left-2 w-5 h-5 bg-muted/50 text-muted-foreground rounded-full flex items-center justify-center hover:bg-primary/50 hover:text-primary transition-colors"
              >
                {item.visible ? <Eye className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              </button>
            </>
          )}
          
          {/* Label */}
          {item.label && showLabels && (
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 -translate-y-full mb-1 px-2 py-1 bg-onyx-900/90 text-ivory-100 text-xs font-medium rounded whitespace-nowrap shadow-lg">
              {item.label}
            </div>
          )}
        </div>
      );
    </div>
  );
}

export default AdminFloorPlanPage;