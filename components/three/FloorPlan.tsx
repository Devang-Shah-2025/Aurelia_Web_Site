'use client';

import { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { createScope, animate, stagger, utils, svg } from 'animejs';
import { cn } from '@/lib/utils';
import { useShowroomStore } from '@/store';

interface FloorPlanProps {
  currentZone?: string;
  currentFloor: 0 | 1;
  currentPosition: [number, number, number];
  onZoneClick: (zone: any) => void;
  onFloorChange: (floor: 0 | 1) => void;
  onPan: (pan: { x: number; y: number }) => void;
  onZoom: (zoom: number) => void;
  zones: any[];
  hotspots: any[];
}

export function FloorPlan({
  currentZone,
  currentFloor,
  currentPosition,
  onZoneClick,
  onFloorChange,
  onPan,
  onZoom,
  zones,
  hotspots,
}: FloorPlanProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [zoom, setZoomState] = useState(1);
  const [pan, setPanState] = useState({ x: 0, y: 0 });
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [showDimensions, setShowDimensions] = useState(false);
  const [viewMode, setViewMode] = useState<'2d' | 'isometric'>('2d');
  const scopeRef = useRef<ReturnType<typeof createScope> | null>(null);

  // Sync with showroom store
  useEffect(() => {
    setPanState(pan);
    setZoomState(zoom);
  }, [pan, zoom]);

  useEffect(() => {
    scopeRef.current = createScope();
    return () => scopeRef.current?.revert();
  }, []);

  // Animate initial draw
  useEffect(() => {
    if (!svgRef.current || !scopeRef.current) return;

    const paths = svgRef.current.querySelectorAll('.floor-plan-path');
    if (paths.length === 0) return;

    const tl = scopeRef.current.wrap(animate([
      // Draw walls
      {
        targets: svgRef.current?.querySelectorAll('.wall-path'),
        strokeDashoffset: [el => el.getTotalLength(), 0],
        duration: 1500,
        easing: 'easeInOutCubic',
        delay: stagger(100),
      },
      // Fade in zones
      {
        targets: svgRef.current?.querySelectorAll('.zone-area'),
        opacity: [0, 1],
        scale: [0.8, 1],
        duration: 800,
        easing: 'easeOutExpo',
        delay: stagger(50, { start: 500 }),
      },
      // Fade in furniture
      {
        targets: svgRef.current?.querySelectorAll('.furniture-item'),
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 600,
        easing: 'easeOutExpo',
        delay: stagger(50, { start: 800 }),
      },
      // Fade in hotspots
      {
        targets: svgRef.current?.querySelectorAll('.hotspot-marker'),
        opacity: [0, 1],
        scale: [0, 1],
        duration: 500,
        easing: 'easeOutElastic(1, 0.5)',
        delay: stagger(50, { start: 1000 }),
      },
    ]));

    return () => tl.revert();
  }, []);

  // Handle pan
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !dragStart) return;
    const dx = (e.clientX - dragStart.x) / zoom;
    const dy = (e.clientY - dragStart.y) / zoom;
    const newPan = { x: pan.x + dx, y: pan.y + dy };
    setPanState(newPan);
    onPan(newPan);
  }, [isDragging, dragStart, zoom, pan, onPan]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragStart(null);
  }, []);

  // Handle wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const newZoom = Math.max(0.5, Math.min(3, zoom + delta));
    setZoomState(newZoom);
    onZoom(newZoom);
  }, [zoom, onZoom]);

  // Touch handlers for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    } else if (e.touches.length === 2) {
      // Pinch zoom handled separately
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging || !dragStart || e.touches.length !== 1) return;
    e.preventDefault();
    const dx = (e.touches[0].clientX - dragStart.x) / zoom;
    const dy = (e.touches[0].clientY - dragStart.y) / zoom;
    const newPan = { x: pan.x + dx, y: pan.y + dy };
    setPanState(newPan);
    onPan(newPan);
  }, [isDragging, dragStart, zoom, pan, onPan]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    setDragStart(null);
  }, []);

  // Generate SVG content
  const svgContent = useMemo(() => {
    const width = 800;
    const height = 800;
    const scale = 800 / 60; // 800px = 60m

    // Zone colors
    const zoneColors: Record<string, string> = {
      'entrance-reception': '#C9A24B',
      'bridal-zone': '#B76E79',
      'diamond-zone': '#FFFFFF',
      'gold-zone': '#C9A24B',
      'silver-gifting-zone': '#C0C0C0',
      'vip-lounge': '#0F3D2E',
      'custom-design-studio': '#8B4513',
      'gold-testing-repair': '#6B4423',
      'cashier-billing': '#0B0B0D',
      'staff-area': '#333333',
    };

    // Generate walls
    const walls = [
      // Outer walls
      { x: 5, y: 5, width: 70, height: 0.5, class: 'outer-wall' }, // Top
      { x: 5, y: 5, width: 0.5, height: 70, class: 'outer-wall' }, // Left
      { x: 75, y: 5, width: 0.5, height: 70, class: 'outer-wall' }, // Right
      { x: 5, y: 75, width: 70, height: 0.5, class: 'outer-wall' }, // Bottom
      // Entrance opening
      // Interior walls
      { x: 5, y: 35, width: 30, height: 0.5, class: 'inner-wall' }, // Horizontal divider
      { x: 35, y: 5, width: 0.5, height: 30, class: 'inner-wall' }, // Vertical divider top
      { x: 35, y: 35, width: 0.5, height: 40, class: 'inner-wall' }, // Vertical divider bottom
      // VIP area
      { x: 40, y: 5, width: 35, height: 0.5, class: 'inner-wall' },
      // Stairs
      { x: 45, y: 50, width: 10, height: 10, class: 'stairs' },
    ];

    // Doors
    const doors = [
      { x: 35, y: 5, width: 10, swing: 'in' }, // Main entrance
      { x: 20, y: 35, width: 8, swing: 'in' }, // Bridal entry
      { x: 55, y: 35, width: 8, swing: 'in' }, // Diamond entry
      { x: 20, y: 70, width: 8, swing: 'in' }, // Gold entry
      { x: 55, y: 70, width: 8, swing: 'in' }, // Silver entry
      { x: 40, y: 22, width: 8, swing: 'in' }, // VIP entry
    ];

    // Windows
    const windows = [
      { x: 5, y: 5, width: 30, height: 0.5 }, // Left facade top
      { x: 45, y: 5, width: 30, height: 0.5 }, // Right facade top
      { x: 5, y: 5, width: 0.5, height: 30 }, // Left side
      { x: 75, y: 5, width: 0.5, height: 30 }, // Right side
    ];

    // Furniture
    const furniture = [
      // Reception
      { x: 15, y: 10, width: 10, height: 5, type: 'desk', label: 'Reception' },
      // VIP Lounge
      { x: 45, y: 10, width: 12, height: 8, type: 'sofa', label: 'VIP Sofa' },
      { x: 60, y: 10, width: 12, height: 8, type: 'sofa', label: 'VIP Sofa' },
      // Display cases in zones
      { x: 10, y: 40, width: 20, height: 2, type: 'case', label: 'Bridal Display' },
      { x: 10, y: 55, width: 20, height: 2, type: 'case', label: 'Bridal Display' },
      { x: 50, y: 40, width: 20, height: 2, type: 'case', label: 'Diamond Display' },
      { x: 50, y: 55, width: 20, height: 2, type: 'case', label: 'Diamond Display' },
      { x: 10, y: 75, width: 20, height: 2, type: 'case', label: 'Gold Display' },
      { x: 10, y: 85, width: 20, height: 2, type: 'case', label: 'Gold Display' },
      { x: 50, y: 75, width: 20, height: 2, type: 'case', label: 'Silver Display' },
      { x: 50, y: 85, width: 20, height: 2, type: 'case', label: 'Gifting Display' },
      // Cashier
      { x: 35, y: 87, width: 15, height: 6, type: 'counter', label: 'Cashier' },
    ];

    // Zones for current floor
    const floorZones = zones.filter(z => z.floor === 0);

    return { walls, doors, windows, furniture, zones: floorZones, scale: 800 / 60 };
  }, [zones]);

  const { walls, doors, windows, furniture, zones: floorZones, scale } = svgContent;

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-onyx-900"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* SVG Floor Plan */}
      <div 
        className="absolute inset-0 flex items-center justify-center"
        style={{ 
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
          transition: 'transform 0.1s ease-out',
        }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 800 800"
          className="floor-plan-svg"
          style={{ 
            width: '800px', 
            height: '800px',
            touchAction: 'none',
          }}
        >
          <defs>
            <linearGradient id="wallGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c9a24b" />
              <stop offset="100%" stopColor="#f3e2a9" />
            </defs>
            <linearGradient id="zoneGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c9a24b" />
              <stop offset="100%" stopColor="#f3e2a9" />
            </defs>
            <pattern id="marblePattern" patternUnits="userSpaceOnUse" width="40" height="40">
              <rect width="40" height="40" fill="#f5f0e8" />
              <path d="M0,20 Q20,0 40,20 Q20,40 0,20" stroke="#e8e2d1" strokeWidth="0.5" fill="none" opacity="0.3" />
            </pattern>
            <pattern id="carpetPattern" patternUnits="userSpaceOnUse" width="20" height="20">
              <rect width="20" height="20" fill="#1a1a1d" />
              <circle cx="10" cy="10" r="3" fill="#c9a24b" opacity="0.2" />
            </pattern>
          </defs>

          {/* Background */}
          <rect x="0" y="0" width="800" height="800" fill="#0b0b0d" />

          {/* Grid */}
          <g stroke="#c9a24b" strokeWidth="0.3" opacity="0.1">
            {Array.from({ length: 41 }, (_, i) => i * 20).map(pos => (
              <g key={pos}>
                <line x1={pos} y1="0" x2={pos} y2="800" />
                <line x1="0" y1={pos} x2="800" y2={pos} />
              </g>
            ))}
          </g>

          {/* Walls */}
          <g className="walls-layer">
            {walls.map((wall, i) => (
              <rect
                key={i}
                x={wall.x * scale}
                y={wall.y * scale}
                width={wall.width * scale}
                height={wall.height * scale}
                className={`wall-path ${wall.class}`}
                fill={wall.class === 'outer-wall' ? 'url(#wallGradient)' : '#c9a24b80'}
                stroke="#c9a24b"
                strokeWidth={wall.class === 'outer-wall' ? 2 : 1}
                rx={2}
                ry={2}
              />
            ))}
          </g>

          {/* Door Openings */}
          <g className="doors-layer">
            {doors.map((door, i) => (
              <g key={i} transform={`translate(${door.x * scale}, ${door.y * scale})`}>
                {/* Door opening */}
                <rect 
                  x={-door.width * scale / 2} 
                  y={-2} 
                  width={door.width * scale} 
                  height={4} 
                  fill="#0b0b0d" 
                />
                {/* Door swing arc */}
                <path
                  d={`M ${-door.width * scale / 2} 0 A ${door.width * scale / 2} ${door.width * scale / 2} 0 0 1 ${door.width * scale / 2} 0`}
                  stroke="#c9a24b"
                  strokeWidth="1.5"
                  fill="none"
                  strokeDasharray="5,5"
                  opacity="0.5"
                />
                {/* Door leaf */}
                <rect
                  x={door.swing === 'in' ? -door.width * scale / 2 : 0}
                  y={-1.5}
                  width={door.width * scale / 2}
                  height={3}
                  fill="#8b7355"
                  rx={1}
                />
              </g>
            ))}
          </g>

          {/* Windows */}
          <g className="windows-layer">
            {windows.map((window, i) => (
              <rect
                key={i}
                x={window.x * scale}
                y={window.y * scale}
                width={window.width * scale}
                height={window.height * scale}
                fill="#87ceeb40"
                stroke="#87ceeb"
                strokeWidth={1.5}
                rx={1}
              />
            ))}
          </g>

          {/* Zones */}
          <g className="zones-layer">
            {floorZones.map((zone, i) => (
              <g key={zone.id} className="zone-group">
                {/* Zone area */}
                <rect
                  className={`zone-area ${selectedZone === zone.id ? 'selected' : ''} ${hoveredZone === zone.id ? 'hovered' : ''}`}
                  x={zone.planPosition.x * 8} // Convert % to px (800px = 100%)
                  y={zone.planPosition.y * 8}
                  width={30 * scale / 60} // Approximate zone width
                  height={25 * scale / 60}
                  fill={zone.color}
                  fillOpacity={0.15}
                  stroke={zone.color}
                  strokeWidth={2}
                  strokeDasharray="8,4"
                  rx={4}
                  ry={4}
                  onMouseEnter={() => setHoveredZone(zone.id)}
                  onMouseLeave={() => setHoveredZone(null)}
                  onClick={() => {
                    setSelectedZone(zone.id);
                    onZoneClick(zone);
                  }}
                  style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                />
                {/* Zone label */}
                <text
                  x={zone.planPosition.x * 8 + 120}
                  y={zone.planPosition.y * 8 + 150}
                  fill="#faf7f2"
                  fontFamily="var(--font-playfair), Georgia, serif"
                  fontSize="14"
                  fontWeight="500"
                  textAnchor="middle"
                  opacity={0.9}
                >
                  {zone.name}
                </text>
                {/* Zone icon */}
                <text
                  x={zone.planPosition.x * 8 + 120}
                  y={zone.planPosition.y * 8 + 100}
                  fontSize="32"
                  textAnchor="middle"
                >
                  {zone.icon}
                </text>
              </g>
            ))}
          </g>

          {/* Furniture */}
          <g className="furniture-layer">
            {furniture.map((item, i) => (
              <g key={i} className="furniture-item" transform={`translate(${item.x * scale}, ${item.y * scale})`}>
                <rect
                  x={-item.width * scale / 2}
                  y={-item.height * scale / 2}
                  width={item.width * scale}
                  height={item.height * scale}
                  fill={item.type === 'desk' || item.type === 'counter' ? '#8b7355' : 
                      item.type === 'sofa' ? '#1a1a1d' : 
                      item.type === 'case' ? 'url(#marblePattern)' : '#c9a24b20'}
                  stroke={item.type === 'case' ? '#c9a24b' : '#c9a24b80'}
                  strokeWidth={item.type === 'case' ? 1.5 : 1}
                  rx={2}
                  ry={2}
                />
                {item.type === 'case' && (
                  <rect
                    x={-item.width * scale / 2 + 5}
                    y={-item.height * scale / 2 + 5}
                    width={item.width * scale - 10}
                    height={item.height * scale - 10}
                    fill="none"
                    stroke="#c9a24b"
                    strokeWidth="0.5"
                    strokeDasharray="4,4"
                    rx={1}
                  />
                )}
                <text
                  x="0"
                  y={item.height * scale / 2 + 20}
                  fill="#faf7f2"
                  fontFamily="var(--font-inter), sans-serif"
                  fontSize="11"
                  textAnchor="middle"
                  opacity="0.7"
                >
                  {item.label}
                </text>
              </g>
            ))}
          </g>

          {/* Hotspots */}
          <g className="hotspots-layer">
            {/* Hotspots would be added here based on current floor */}
          </g>

          {/* Dimensions */}
          {showDimensions && (
            <g className="dimensions-layer" stroke="#c9a24b" strokeWidth="1" fill="none">
              {/* Horizontal dimensions */}
              <line x1={5 * scale} y1={2 * scale} x2={75 * scale} y2={2 * scale} />
              <line x1={5 * scale} y1={77 * scale} x2={75 * scale} y2={77 * scale} />
              <text x={40 * scale} y={5 * scale} fill="#c9a24b" fontSize="12" textAnchor="middle">30m</text>
              <text x={40 * scale} y={80 * scale} fill="#c9a24b" fontSize="12" textAnchor="middle">30m</text>

              {/* Vertical dimensions */}
              <line x1={2 * scale} y1={5 * scale} x2={2 * scale} y2={75 * scale} />
              <line x1={77 * scale} y1={5 * scale} x2={77 * scale} y2={75 * scale} />
              <text x={5 * scale} y={40 * scale} fill="#c9a24b" fontSize="12" textAnchor="middle" transform="rotate(-90, 20, 400)">30m</text>
              <text x={795} y={40 * scale} fill="#c9a24b" fontSize="12" textAnchor="middle" transform="rotate(90, 780, 400)">30m</text>
            </g>
          )}

          {/* Legend */}
          <g className="legend-layer" transform="translate(20, 20)">
            <rect x="0" y="0" width="200" height="180" fill="#0b0b0dee" stroke="#c9a24b" strokeWidth="1" rx="8" />
            <text x="10" y="20" fill="#faf7f2" fontFamily="var(--font-playfair), Georgia, serif" fontSize="14" fontWeight="600">LEGEND</text>
            {[
              { label: 'Showroom Zone', color: '#c9a24b', icon: '■' },
              { label: 'Service Area', color: '#0f3d2e', icon: '■' },
              { label: 'Staff Only', color: '#333333', icon: '■' },
              { label: 'Entrance/Exit', color: '#b76e79', icon: '◈' },
              { label: 'Display Case', color: '#ffffff', icon: '▭' },
            ].map((item, i) => (
              <g key={i} transform={`translate(10, ${35 + i * 25})`}>
                <text x="0" y="0" fill={item.color} fontSize="16">{item.icon}</text>
                <text x="22" y="4" fill="#faf7f2" fontSize="11" fontFamily="var(--font-inter), sans-serif">{item.label}</text>
              </g>
            ))}
          </g>

          {/* Compass */}
          <g className="compass-layer" transform="translate(720, 720)">
            <circle cx="0" cy="0" r="30" fill="#0b0b0dee" stroke="#c9a24b" strokeWidth="1" />
            <path d="M0,-25 L0,-20 M0,20 L0,25 M-25,0 L-20,0 M20,0 L25,0" stroke="#c9a24b" strokeWidth="2" strokeLinecap="round" />
            <text x="0" y="-30" fill="#c9a24b" fontSize="10" textAnchor="middle" fontWeight="bold">N</text>
            <text x="0" y="35" fill="#c9a24b" fontSize="10" textAnchor="middle">S</text>
            <text x="-30" y="5" fill="#c9a24b" fontSize="10" textAnchor="end">W</text>
            <text x="30" y="5" fill="#c9a24b" fontSize="10" textAnchor="start">E</text>
          </g>

          {/* Scale Bar */}
          <g className="scale-layer" transform="translate(600, 750)">
            <rect x="0" y="0" width="150" height="20" fill="#0b0b0dee" stroke="#c9a24b" strokeWidth="1" rx="4" />
            <rect x="5" y="5" width="70" height="10" fill="url(#wallGradient)" />
            <rect x="75" y="5" width="70" height="10" fill="#c9a24b40" stroke="#c9a24b" strokeWidth="1" />
            <text x="40" y="17" fill="#faf7f2" fontSize="10" textAnchor="middle">10m</text>
            <text x="110" y="17" fill="#faf7f2" fontSize="10" textAnchor="middle">10m</text>
          </g>
        </svg>
      </div>

      {/* Controls Overlay */}
      <div className="absolute top-4 left-4 right-4 bottom-4 pointer-events-none">
        {/* Top Controls */}
        <div className="flex items-center justify-between p-4 pointer-events-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setViewMode(v => v === '2d' ? 'isometric' : '2d')}
              className="px-4 py-2 rounded-lg bg-onyx-900/90 backdrop-blur-sm border border-primary/30 text-ivory-100 text-body-sm font-medium hover:bg-primary/20 transition-colors"
            >
              {viewMode === '2d' ? '📐 2D Plan' : '🏗️ Isometric'}
            </button>
            <button
              onClick={() => setShowDimensions(!showDimensions)}
              className="px-4 py-2 rounded-lg bg-onyx-900/90 backdrop-blur-sm border border-primary/30 text-ivory-100 text-body-sm font-medium hover:bg-primary/20 transition-colors"
            >
              {showDimensions ? '📏 Hide Dimensions' : '📏 Show Dimensions'}
            </button>
            <button
              onClick={() => {
                setZoomState(1);
                setPanState({ x: 0, y: 0 });
              }}
              className="px-4 py-2 rounded-lg bg-onyx-900/90 backdrop-blur-sm border border-primary/30 text-ivory-100 text-body-sm font-medium hover:bg-primary/20 transition-colors"
            >
              🎯 Reset View
            </button>
          </div>

          {/* Floor Selector */}
          <div className="absolute top-4 right-4 flex items-center gap-2 pointer-events-auto">
            <span className="text-caption text-ivory-200/70">FLOOR</span>
            <div className="flex bg-onyx-900/90 backdrop-blur-sm border border-primary/30 rounded-xl p-1">
              <button
                onClick={() => onFloorChange(0)}
                className={`px-4 py-2 rounded-lg text-caption font-medium transition-all ${
                  currentFloor === 0 ? 'bg-primary text-primary-foreground' : 'text-ivory-200/70 hover:bg-primary/10 hover:text-primary'
                }`}
              >
                🏠 Ground
              </button>
              <button
                onClick={() => onFloorChange(1)}
                className={`px-4 py-2 rounded-lg text-caption font-medium transition-all ${
                  currentFloor === 1 ? 'bg-primary text-primary-foreground' : 'text-ivory-200/70 hover:bg-primary/10 hover:text-primary'
                }`}
              >
                🏢 Mezzanine
              </button>
            </div>
          </div>

          {/* Zone Info Panel */}
          {selectedZone && (
            <div className="absolute bottom-4 left-4 max-w-sm pointer-events-auto">
              <div className="bg-onyx-900/95 backdrop-blur-sm border border-primary/30 rounded-xl p-4 shadow-elevation-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-ivory-100 font-heading text-heading-sm" 
                       style={{ backgroundColor: floorZones.find(z => z.id === selectedZone)?.color }}>
                    {floorZones.find(z => z.id === selectedZone)?.icon}
                  </div>
                  <div>
                    <p className="font-heading text-heading-sm text-ivory-100">{floorZones.find(z => z.id === selectedZone)?.name}</p>
                    <p className="text-caption text-ivory-200/70">{floorZones.find(z => z.id === selectedZone)?.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const zone = floorZones.find(z => z.id === selectedZone);
                    if (zone) onZoneClick(zone);
                  }}
                  className="w-full btn-gold btn-sm"
                >
                  Enter in 3D
                </button>
              </div>
          )}

          {/* Zoom Controls */}
          <div className="absolute bottom-4 right-4 flex flex-col gap-2 pointer-events-auto">
            <button
              onClick={() => {
                const newZoom = Math.min(3, zoom + 0.2);
                setZoomState(newZoom);
                onZoom(newZoom);
              }}
              className="p-3 rounded-xl bg-onyx-900/90 backdrop-blur-sm border border-primary/30 text-ivory-100 hover:bg-primary/20 transition-colors"
              aria-label="Zoom In"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            </button>
            <button
              onClick={() => {
                const newZoom = Math.max(0.5, zoom - 0.2);
                setZoomState(newZoom);
                onZoom(newZoom);
              }}
              className="p-3 rounded-xl bg-onyx-900/90 backdrop-blur-sm border border-primary/30 text-ivory-100 hover:bg-primary/20 transition-colors"
              aria-label="Zoom Out"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" /></svg>
            </button>
          </div>

          {/* Zoom Indicator */}
          <div className="absolute bottom-20 right-4 bg-onyx-900/90 backdrop-blur-sm border border-primary/30 rounded-xl px-4 py-2 pointer-events-none">
            <span className="text-body-sm font-mono text-primary">{Math.round(zoom * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// Minimap Component
// ============================================

interface MinimapProps {
  currentPosition: [number, number, number];
  currentZone: string | undefined;
  zones: any[];
  onZoneClick: (zone: any) => void;
  size?: number;
}

function Minimap({ 
  currentPosition, 
  currentZone, 
  zones, 
  onZoneClick,
  size = 200 
}: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Background
      ctx.fillStyle = 'rgba(11, 11, 13, 0.9)';
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = 'rgba(201, 162, 75, 0.1)';
      ctx.lineWidth = 1;
      const gridSize = 20;
      for (let x = 0; x <= width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Zones
      zones.forEach(zone => {
        const x = (zone.planPosition.x / 100) * width;
        const y = (zone.planPosition.y / 100) * height;
        const zoneSize = Math.min(width, height) * 0.08;

        ctx.fillStyle = zone.id === currentZone ? zone.color : zone.color + '80';
        ctx.beginPath();
        ctx.arc(x, y, zoneSize, 0, Math.PI * 2);
        ctx.fill();

        // Label
        ctx.fillStyle = '#faf7f2';
        ctx.font = '10px var(--font-playfair), Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(zone.name, x, y + zoneSize + 12);
      });

      // Current position marker
      const px = ((currentPosition[0] + 30) / 60) * size;
      const py = ((-currentPosition[2] + 30) / 60) * size;

      ctx.fillStyle = '#c9a24b';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();

      // Direction indicator
      ctx.strokeStyle = '#c9a24b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 15, py - 15);
      ctx.stroke();

      requestAnimationFrame(draw);
    };

    draw();
  }, [currentPosition, currentZone]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: '2px solid #c9a24b',
        boxShadow: '0 0 30px rgba(201, 162, 75, 0.3)',
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / size) * 100;
        const y = ((e.clientY - rect.top) / size) * 100;
        
        const clickedZone = zones.find(z => {
          const dx = Math.abs(z.planPosition.x - x);
          const dy = Math.abs(z.planPosition.y - y);
          return dx < 10 && dy < 10;
        });
        if (clickedZone) onZoneClick(clickedZone);
      }}
    />
  );
}

// ============================================
// Teleport Marker Component
// ============================================

interface TeleportMarkerProps {
  position: { x: number; y: number };
  name: string;
  color: string;
  onClick: () => void;
  isActive: boolean;
}

function TeleportMarker({ 
  position, 
  name, 
  color, 
  onClick,
  isActive 
}: TeleportMarkerProps) {
  const { animate } = useAnimeScope();

  useEffect(() => {
    const animation = animate({
      targets: '.teleport-marker',
      scale: [1, 1.2, 1],
      duration: 2000,
      easing: 'easeInOutSine',
      loop: true,
      direction: 'alternate',
    });

    return () => animation.revert();
  }, []);

  return (
    <div
      className="teleport-marker absolute w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)',
        backgroundColor: color,
        boxShadow: isActive 
          ? `0 0 20px ${color}, 0 0 40px ${color}80`
          : `0 0 10px ${color}80`,
        border: isActive ? '2px solid #faf7f2' : '2px solid transparent',
        opacity: isActive ? 1 : 0.7,
      }}
      onClick={onClick}
      onMouseEnter={() => document.body.style.cursor = 'pointer'}
      onMouseLeave={() => document.body.style.cursor = 'default'}
      title={name}
      aria-label={`Teleport to ${name}`}
    >
      <span className="text-[8px] font-bold text-ivory-100">
        {name.charAt(0)}
      </span>
    </div>
  );
}

// ============================================
// Floor Plan Loading Component
// ============================================

function FloorPlanLoading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-onyx-900">
      <div className="text-center space-y-6">
        <svg className="w-16 h-16 mx-auto text-primary animate-spin" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
          <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
          <circle cx="50" cy="50" r="5" fill="currentColor"/>
        </svg>
        <div>
          <h2 className="font-display text-heading-lg text-ivory-100">Loading Floor Plan</h2>
          <p className="text-body text-ivory-200/70 mt-2">Preparing interactive architectural plan...</p>
        </div>
        <div className="w-64 mx-auto h-1 bg-onyx-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 animate-pulse" style={{ width: '60%' }} />
        </div>
      </div>
    </div>
  );
}

export { Minimap, TeleportMarker, FloorPlanLoading };
export default FloorPlan;