'use client';

import { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import { 
  Environment, 
  Html, 
  OrbitControls, 
  PerspectiveCamera,
  useGLTF,
  useTexture,
  Effects,
  Bloom,
  Vignette,
  DepthOfField,
  ContactShadows,
  Stage,
} from '@react-three/drei';
import { 
  Vector3, 
  Euler, 
  MathUtils,
  MeshStandardMaterial,
  MeshPhysicalMaterial,
  BoxGeometry,
  PlaneGeometry,
  CylinderGeometry,
  SphereGeometry,
  Group,
  TextureLoader,
  EquirectangularReflectionMapping,
  ACESFilmicToneMapping,
  sRGBColorSpace,
  DirectionalLight,
  AmbientLight,
  HemisphereLight,
  SpotLight,
  PointLight,
  Clock,
  Raycaster,
  Mesh,
  Color,
} from 'three';
import { 
  PointerLockControls 
} from 'three/examples/jsm/controls/PointerLockControls.js';
import { 
  createScope, 
  animate, 
  createTimeline, 
  stagger,
  utils,
} from 'animejs';
import { cn } from '@/lib/utils';
import { useShowroomStore } from '@/store';

// ============================================
// Types & Constants
// ============================================

interface ShowroomZoneData {
  id: string;
  name: string;
  slug: string;
  floor: number;
  position: [number, number, number];
  planPosition: { x: number; y: number };
  color: string;
  description: string;
  categoryIds: string[];
  metadata: {
    lighting: string;
    cameraPosition: { x: number; y: number; z: number };
  };
}

interface ShowroomHotspotData {
  id: string;
  zoneId: string;
  name: string;
  description: string;
  productIds: string[];
  position3d: [number, number, number];
  position2d: { x: number; y: number };
  type: 'PRODUCT' | 'INFO' | 'VIDEO' | 'AR_TRYON';
}

interface Waypoint {
  position: [number, number, number];
  target: [number, number, number];
  duration: number;
  caption: string;
}

const SHOWROOM_ZONES: ShowroomZoneData[] = [
  {
    id: 'entrance-reception',
    name: 'Entrance & Reception',
    slug: 'entrance-reception',
    floor: 0,
    position: [0, 0, 15],
    planPosition: { x: 10, y: 10 },
    color: '#C9A24B',
    description: 'Grand entrance with double-height glass facade and brass-framed doors',
    categoryIds: [],
    metadata: { 
      lighting: 'warm', 
      music: true, 
      cameraPosition: { x: 0, y: 2.5, z: 15 } 
    },
  },
  {
    id: 'bridal-zone',
    name: 'Bridal Zone',
    slug: 'bridal-zone',
    floor: 0,
    position: [-15, 0, -5],
    planPosition: { x: 10, y: 40 },
    color: '#B76E79',
    description: 'Exclusive bridal jewellery with private viewing rooms',
    categoryIds: ['bridal'],
    metadata: { 
      lighting: 'spotlight', 
      cameraPosition: { x: -15, y: 2, z: -5 } 
    },
  },
  {
    id: 'diamond-zone',
    name: 'Diamond Zone',
    slug: 'diamond-zone',
    floor: 0,
    position: [15, 0, -5],
    planPosition: { x: 55, y: 40 },
    color: '#FFFFFF',
    description: 'Certified diamonds and solitaire collections',
    categoryIds: ['diamond'],
    metadata: { 
      lighting: 'cool-white', 
      security: 'high', 
      cameraPosition: { x: 15, y: 2, z: -5 } 
    },
  },
  {
    id: 'gold-zone',
    name: 'Gold Zone',
    slug: 'gold-zone',
    floor: 0,
    position: [-15, 0, 20],
    planPosition: { x: 10, y: 75 },
    color: '#C9A24B',
    description: 'Traditional and contemporary gold jewellery',
    categoryIds: ['gold'],
    metadata: { 
      lighting: 'warm-gold', 
      cameraPosition: { x: -15, y: 2, z: 25 } 
    },
  },
  {
    id: 'silver-gifting-zone',
    name: 'Silver & Gifting Zone',
    slug: 'silver-gifting-zone',
    floor: 0,
    position: [15, 0, 20],
    planPosition: { x: 55, y: 75 },
    color: '#C0C0C0',
    description: 'Sterling silver, gifting collections, and kids jewellery',
    categoryIds: ['silver', 'gifting', 'kids'],
    metadata: { 
      lighting: 'neutral', 
      cameraPosition: { x: 15, y: 2, z: 25 } 
    },
  },
  {
    id: 'vip-lounge',
    name: 'VIP Consultation Lounge',
    slug: 'vip-lounge',
    floor: 0,
    position: [0, 0, -20],
    planPosition: { x: 50, y: 5 },
    color: '#0F3D2E',
    description: 'Private consultation area with premium seating',
    categoryIds: [],
    metadata: { 
      lighting: 'ambient', 
      privacy: true, 
      cameraPosition: { x: 0, y: 2, z: -15 } 
    },
  },
];

const GUIDED_TOUR_WAYPOINTS: Waypoint[] = [
  {
    position: [0, 2.5, 20],
    target: [0, 1.5, 15],
    duration: 3000,
    caption: 'Welcome to AURELIA JEWELS flagship showroom. Our grand entrance features a double-height glass facade with brass-framed doors.',
  },
  {
    position: [0, 2.5, 15],
    target: [0, 1.5, 10],
    duration: 2000,
    caption: 'Our reception area welcomes you with a dedicated concierge team ready to assist your journey.',
  },
  {
    position: [-15, 2.5, -5],
    target: [-18, 1.5, -8],
    duration: 4000,
    caption: 'The Bridal Zone - our most exclusive space featuring heirloom bridal sets in private viewing rooms with personalized consultant service.',
  },
  {
    position: [15, 2.5, -5],
    target: [18, 1.5, -8],
    duration: 4000,
    caption: 'The Diamond Zone houses GIA-certified solitaires and rare fancy colored diamonds in a high-security, climate-controlled environment.',
  },
  {
    position: [-15, 2.5, 20],
    target: [-18, 1.5, 25],
    duration: 3000,
    caption: 'The Gold Zone showcases traditional 22K temple jewellery alongside contemporary 18K designs for everyday luxury.',
  },
  {
    position: [15, 2.5, 20],
    target: [18, 1.5, 25],
    duration: 3000,
    caption: 'Our Silver & Gifting Zone offers contemporary sterling silver, children\'s jewellery, and curated gift collections.',
  },
  {
    position: [0, 2.5, -15],
    target: [0, 1.5, -20],
    duration: 3000,
    caption: 'The VIP Consultation Lounge provides private design sessions with our master craftsmen and 3D visualization technology.',
  },
  {
    position: [0, 3, 0],
    target: [0, 1.5, 5],
    duration: 3000,
    caption: 'Thank you for touring AURELIA JEWELS. Visit any zone to explore our collections or book a personal consultation.',
  },
];

const HOTSPOTS: ShowroomHotspotData[] = [
  {
    id: 'maharani-set',
    zoneId: 'bridal-zone',
    name: 'Maharani Bridal Set',
    description: 'Our flagship bridal necklace set with polki diamonds, rubies, and emeralds',
    productIds: ['maharani-bridal-necklace-set'],
    position3d: [-15, 1.2, -7],
    position2d: { x: 12, y: 42 },
    type: 'PRODUCT',
  },
  {
    id: 'rani-haar',
    zoneId: 'bridal-zone',
    name: 'Rani Haar with Emeralds',
    description: 'Traditional long necklace with uncut diamonds and emerald drops',
    productIds: ['rani-haar-polki-emeralds'],
    position3d: [-18, 1.2, -3],
    position2d: { x: 18, y: 45 },
    type: 'PRODUCT',
  },
  {
    id: 'celestial-solitaire',
    zoneId: 'diamond-zone',
    name: 'Celestial Solitaire Ring',
    description: '1.5ct GIA certified round brilliant diamond in platinum',
    productIds: ['celestial-solitaire-ring'],
    position3d: [15, 1.2, -7],
    position2d: { x: 52, y: 42 },
    type: 'PRODUCT',
  },
  {
    id: 'tennis-bracelet',
    zoneId: 'diamond-zone',
    name: 'Diamond Tennis Bracelet',
    description: '3cttw flexible tennis bracelet with VS diamonds',
    productIds: ['diamond-tennis-bracelet'],
    position3d: [18, 1.2, -3],
    position2d: { x: 58, y: 45 },
    type: 'PRODUCT',
  },
  {
    id: 'temple-necklace',
    zoneId: 'gold-zone',
    name: 'Heritage Temple Necklace',
    description: '22K gold Lakshmi motif necklace with pearl drops',
    productIds: ['heritage-temple-necklace'],
    position3d: [-15, 1.2, 22],
    position2d: { x: 12, y: 72 },
    type: 'PRODUCT',
  },
  {
    id: 'antique-jhumkas',
    zoneId: 'gold-zone',
    name: 'Antique Gold Jhumkas',
    description: 'Bestselling antique finish jhumkas with ruby and pearl drops',
    productIds: ['antique-gold-jhumka-earrings'],
    position3d: [-12, 1.2, 18],
    position2d: { x: 18, y: 78 },
    type: 'PRODUCT',
  },
];

// ============================================
// Showroom Architecture Components
// ============================================

// Floor with marble material
function ShowroomFloor() {
  const floorRef = useRef<Mesh>(null);

  return (
    <Mesh
      ref={floorRef}
      receiveShadow
      position={[0, 0, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <PlaneGeometry args={[60, 60, 50, 50]} />
      <MeshPhysicalMaterial
        color={0xf5f0e8}
        metalness={0.1}
        roughness={0.3}
        clearcoat={0.5}
        clearcoatRoughness={0.1}
        envMapIntensity={1}
      />
    </Mesh>
  );
}

// Walls with architectural details
function ShowroomWalls() {
  const walls = [
    // Outer walls
    { pos: [0, 3, -30], rot: [0, 0, 0], scale: [60, 6, 0.5] }, // Back
    { pos: [0, 3, 30], rot: [0, Math.PI, 0], scale: [60, 6, 0.5] }, // Front (with entrance cutout)
    { pos: [-30, 3, 0], rot: [0, Math.PI / 2, 0], scale: [60, 6, 0.5] }, // Left
    { pos: [30, 3, 0], rot: [0, -Math.PI / 2, 0], scale: [60, 6, 0.5] }, // Right
    // Interior walls for zones
    { pos: [-15, 3, -15], rot: [0, 0, 0], scale: [15, 6, 0.3] },
    { pos: [15, 3, -15], rot: [0, 0, 0], scale: [15, 6, 0.3] },
    { pos: [-15, 3, 15], rot: [0, 0, 0], scale: [15, 6, 0.3] },
    { pos: [15, 3, 15], rot: [0, 0, 0], scale: [15, 6, 0.3] },
    // VIP area walls
    { pos: [0, 3, -22], rot: [0, 0, 0], scale: [20, 6, 0.3] },
  ];

  return (
    <Group>
      {walls.map((wall, i) => (
        <Mesh
          key={i}
          position={wall.pos}
          rotation={wall.rot}
          scale={wall.scale}
          castShadow
          receiveShadow
        >
          <BoxGeometry />
          <MeshStandardMaterial
            color={0xe8e2d1}
            metalness={0.05}
            roughness={0.7}
            envMapIntensity={0.5}
          />
        </Mesh>
      ))}
    </Group>
  );
}

// Glass facade with brass framing
function GlassFacade() {
  return (
    <Group>
      // Main entrance doors
      <Mesh
        position={[0, 3, 30.2]}
        scale={[8, 6, 0.1]}
        castShadow
      >
        <BoxGeometry />
        <MeshPhysicalMaterial
          color={0x000000}
          metalness={0}
          roughness={0}
          transmission={0.95}
          thickness={0.1}
          envMapIntensity={2}
          clearcoat={1}
          clearcoatRoughness={0}
          side={2}
        />
      </Mesh>
      // Side windows
      <Mesh
        position={[-20, 3, 30.2]}
        scale={[8, 6, 0.1]}
        castShadow
      >
        <BoxGeometry />
        <MeshPhysicalMaterial
          color={0x87ceeb}
          metalness={0}
          roughness={0}
          transmission={0.8}
          thickness={0.1}
          envMapIntensity={1.5}
          side={2}
        />
      </Mesh>
      <Mesh
        position={[20, 3, 30.2]}
        scale={[8, 6, 0.1]}
        castShadow
      >
        <BoxGeometry />
        <MeshPhysicalMaterial
          color={0x87ceeb}
          metalness={0}
          roughness={0}
          transmission={0.8}
          thickness={0.1}
          envMapIntensity={1.5}
          side={2}
        />
      </Mesh>
      // Brass framing
      {[-24, -16, -8, 0, 8, 16, 24].map(x => (
        <Mesh
          key={x}
          position={[x, 3, 30.15]}
          scale={[0.3, 6.2, 0.3]}
          castShadow
        >
          <BoxGeometry />
          <MeshPhysicalMaterial
            color={0xc9a24b}
            metalness={0.9}
            roughness={0.1}
            envMapIntensity={1.5}
          />
        </Mesh>
      ))}
      {[-24, 24].map(x => (
        <Mesh
          key={`vertical-${x}`}
          position={[x, 3, 30.15]}
          scale={[16, 0.3, 0.3]}
          castShadow
        >
          <BoxGeometry />
          <MeshPhysicalMaterial
            color={0xc9a24b}
            metalness={0.9}
            roughness={0.1}
            envMapIntensity={1.5}
          />
        </Mesh>
      ))}
    </Group>
  );
}

// Display cases
function DisplayCase({ position, rotation = [0, 0, 0], scale = [3, 1.2, 1.5] }: { 
  position: [number, number, number]; 
  rotation?: [number, number, number]; 
  scale?: [number, number, number]; 
}) {
  return (
    <Group position={position} rotation={rotation}>
      {/* Glass case */}
      <Mesh
        position={[0, 0.8, 0]}
        scale={scale}
        castShadow
      >
        <BoxGeometry />
        <MeshPhysicalMaterial
          color={0xffffff}
          metalness={0}
          roughness={0}
          transmission={0.9}
          thickness={0.1}
          envMapIntensity={2}
          clearcoat={1}
          clearcoatRoughness={0}
          opacity={0.9}
          transparent
        />
      </Mesh>
      {/* Base */}
      <Mesh
        position={[0, 0, 0]}
        scale={[scale[0] * 1.1, 0.2, scale[2] * 1.1]}
        castShadow
        receiveShadow
      >
        <BoxGeometry />
        <MeshStandardMaterial
          color={0x8b7355}
          metalness={0.1}
          roughness={0.6}
        />
      </Mesh>
      {/* Top trim */}
      <Mesh
        position={[0, 1.6, 0]}
        scale={[scale[0] * 1.05, 0.05, scale[2] * 1.05]}
        castShadow
      >
        <BoxGeometry />
        <MeshPhysicalMaterial
          color={0xc9a24b}
          metalness={0.9}
          roughness={0.1}
          envMapIntensity={1.5}
        />
      </Mesh>
      {/* Interior lighting */}
      <Mesh
        position={[0, 1.5, 0]}
        scale={[scale[0] * 0.9, 0.02, scale[2] * 0.9]}
      >
        <BoxGeometry />
        <MeshStandardMaterial
          color={0xfff8e0}
          emissive={0xfff8e0}
          emissiveIntensity={2}
        />
      </Mesh>
    </Group>
  );
}

// Chandelier
function Chandelier({ position = [0, 5.5, 0] }: { position?: [number, number, number] }) {
  return (
    <Group position={position}>
      {/* Main body */}
      <Mesh
        position={[0, 0, 0]}
        castShadow
      >
        <CylinderGeometry args={[1.5, 0.5, 2, 12]} />
        <MeshPhysicalMaterial
          color={0xc9a24b}
          metalness={0.9}
          roughness={0.1}
          clearcoat={0.5}
          envMapIntensity={1.5}
        />
      </Mesh>
      {/* Arms with lights */}
      {[0, 1, 2, 3, 4, 5].map(i => (
        <Group key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
          <Mesh
            position={[1.2, -1, 0]}
            rotation={[0, 0, -Math.PI / 6]}
            castShadow
          >
            <CylinderGeometry args={[0.08, 0.08, 2.5, 8]} />
            <MeshPhysicalMaterial
              color={0xc9a24b}
              metalness={0.9}
              roughness={0.1}
            />
          </Mesh>
          {/* Light bulb */}
          <PointLight
            position={[2.5, -1.5, 0]}
            color={0xfff8e0}
            intensity={15}
            distance={10}
            decay={2}
          />
        </Group>
      ))}
      {/* Center light */}
      <PointLight
        position={[0, -2, 0]}
        color={0xfff8e0}
        intensity={30}
        distance={15}
        decay={2}
        castShadow
      />
    </Group>
  );
}

// Spotlights for display cases
function DisplaySpotlight({ position, target = [0, 1, 0] }: { position: [number, number, number]; target?: [number, number, number] }) {
  return (
    <SpotLight
      position={position}
      target={target}
      color={0xfff8e0}
      intensity={20}
      angle={Math.PI / 6}
      penumbra={0.3}
      decay={2}
      distance={10}
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-far={10}
    />
  );
}

// Zone Signage
function ZoneSign({ name, position, color }: { name: string; position: [number, number, number]; color: string }) {
  return (
    <Html
      position={position}
      transform
      style={{
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(11, 11, 13, 0.9)',
          backdropFilter: 'blur(10px)',
          border: `1px solid ${color}`,
          borderRadius: '8px',
          padding: '8px 16px',
          color: '#faf7f2',
          fontFamily: 'var(--font-playfair), Georgia, serif',
          fontSize: '1.125rem',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        }}
      >
        {name}
      </div>
    </Html>
  );
}

// ============================================
// Teleport Markers
// ============================================

function TeleportMarker({ 
  position, 
  name, 
  color, 
  onClick,
  isActive 
}: { 
  position: [number, number, number]; 
  name: string; 
  color: string; 
  onClick: () => void;
  isActive: boolean;
}) {
  const meshRef = useRef<Mesh>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!meshRef.current) return;
    
    const animation = animate(meshRef.current.scale, {
      x: [1, 1.2, 1],
      y: [1, 1.5, 1],
      z: [1, 1.2, 1],
      duration: 2000,
      easing: 'easeInOutSine',
      loop: true,
      direction: 'alternate',
    });

    return () => animation.revert();
  }, []);

  return (
    <Mesh
      ref={meshRef}
      position={position}
      onClick={onClick}
      onPointerOver={() => document.body.style.cursor = 'pointer'}
      onPointerOut={() => document.body.style.cursor = 'default'}
      raycast={e => e.stopPropagation()}
    >
      <CylinderGeometry args={[isActive ? 1.5 : 1, isActive ? 1.5 : 1, 0.2, 32]} />
      <MeshPhysicalMaterial
        color={color}
        metalness={0.3}
        roughness={0.3}
        transmission={0.3}
        thickness={0.1}
        envMapIntensity={1}
        opacity={isActive ? 0.8 : 0.5}
        transparent
        emissive={color}
        emissiveIntensity={isActive ? 0.5 : 0.2}
      />
    </Mesh>
  );
}

// ============================================
// Hotspot Component
// ============================================

interface HotspotProps {
  hotspot: ShowroomHotspotData;
  onClick: () => void;
  isVisible: boolean;
}

function Hotspot({ hotspot, onClick, isVisible }: HotspotProps) {
  const meshRef = useRef<Mesh>(null);
  const pulseRef = useRef<Mesh>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!meshRef.current || !pulseRef.current) return;

    const meshAnim = animate(meshRef.current.scale, {
      x: [1, 1.1, 1],
      y: [1, 1.1, 1],
      z: [1, 1.1, 1],
      duration: 1500,
      easing: 'easeInOutSine',
      loop: true,
      direction: 'alternate',
    });

    const pulseAnim = animate(pulseRef.current.scale, {
      x: [1, 2, 1],
      y: [1, 2, 1],
      z: [1, 2, 1],
      duration: 2000,
      easing: 'easeOutCubic',
      loop: true,
    });

    return () => {
      meshAnim.revert();
      pulseAnim.revert();
    };
  }, []);

  if (!isVisible) return null;

  return (
    <Group position={hotspot.position3d}>
      {/* Pulse ring */}
      <Mesh
        ref={pulseRef}
        position={[0, 1.5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <CircleGeometry args={[0.5, 32]} />
        <MeshPhysicalMaterial
          color={hotspot.type === 'PRODUCT' ? '#c9a24b' : '#0f3d2e'}
          metalness={0.5}
          roughness={0.5}
          transmission={0.5}
          thickness={0.1}
          opacity={0.3}
          transparent
          side={2}
        />
      </Mesh>

      {/* Main hotspot */}
      <Mesh
        ref={meshRef}
        position={[0, 1.5, 0]}
        onClick={onClick}
        onPointerOver={() => document.body.style.cursor = 'pointer'}
        onPointerOut={() => document.body.style.cursor = 'default'}
      >
        <SphereGeometry args={[0.3, 16, 16]} />
        <MeshPhysicalMaterial
          color={hotspot.type === 'PRODUCT' ? '#c9a24b' : '#0f3d2e'}
          metalness={0.7}
          roughness={0.2}
          clearcoat={0.5}
          emissive={hotspot.type === 'PRODUCT' ? '#c9a24b' : '#0f3d2e'}
          emissiveIntensity={0.5}
        />
      </Mesh>

      {/* Label */}
      <Html
        position={[0, 2.2, 0]}
        transform
        style={{
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'rgba(11, 11, 13, 0.95)',
            backdropFilter: 'blur(10px)',
            border: `1px solid ${hotspot.type === 'PRODUCT' ? '#c9a24b' : '#0f3d2e'}`,
            borderRadius: '6px',
            padding: '6px 12px',
            color: '#faf7f2',
            fontFamily: 'var(--font-playfair), Georgia, serif',
            fontSize: '0.875rem',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
          }}
        >
          {hotspot.name}
        </div>
      </Html>
    </Group>
  );
}

// ============================================
// Minimap Component
// ============================================

interface MinimapProps {
  currentPosition: [number, number, number];
  currentZone: string | undefined;
  zones: ShowroomZoneData[];
  onZoneClick: (zone: ShowroomZoneData) => void;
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

        ctx.fillStyle = zone.id === 'currentZone' ? zone.color : zone.color + '80';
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
// Mobile Controls
// ============================================

function MobileJoystick({ onMove, onLook }: { 
  onMove: (x: number, z: number) => void;
  onLook: (x: number, y: number) => void;
}) {
  const joystickRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const lookRef = useRef<HTMLDivElement>(null);
  const lookStickRef = useRef<HTMLDivElement>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [isLooking, setIsLooking] = useState(false);
  const moveStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lookStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleMoveStart = (e: React.TouchEvent, ref: React.RefObject<HTMLDivElement>, setActive: (v: boolean) => void, startRef: React.MutableRefObject<{ x: number; y: number }>) => {
    const touch = e.touches[0];
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    startRef.current = { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    setActive(true);
  };

  const handleMove = (e: React.TouchEvent, ref: React.RefObject<HTMLDivElement>, startRef: React.MutableRefObject<{ x: number; y: number }>, onMoveCallback: (x: number, y: number) => void) => {
    const touch = e.touches[0];
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;

    const dx = touch.clientX - rect.left - startRef.current.x;
    const dy = touch.clientY - rect.top - startRef.current.y;
    const maxDist = 50;
    const dist = Math.min(Math.sqrt(dx * dx + dy * dy), maxDist);
    const angle = Math.atan2(dy, dx);

    const stickX = Math.cos(angle) * dist;
    const stickY = Math.sin(angle) * dist;

    if (ref.current) {
      ref.current.style.transform = `translate(${stickX}px, ${stickY}px)`;
    }

    onMoveCallback(Math.cos(angle) * (dist / 50), Math.sin(angle) * (dist / 50));
  };

  const handleEnd = (setActive: (v: boolean) => void, stickRef: React.RefObject<HTMLDivElement>) => {
    setActive(false);
    if (stickRef.current) {
      stickRef.current.style.transform = 'translate(0, 0)';
    }
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 top-4 z-40 pointer-events-none lg:hidden">
      {/* Movement Joystick (Left) */}
      <div
        ref={joystickRef}
        className="absolute bottom-6 left-6 w-24 h-24 rounded-full bg-onyx-900/50 border border-primary/30"
        style={{ pointerEvents: 'auto' }}
        onTouchStart={e => handleMoveStart(e, joystickRef, setIsMoving, moveStart)}
        onTouchMove={e => handleMove(e, joystickRef, moveStart, (x, z) => onMove(x, -z))}
        onTouchEnd={() => handleEnd(setIsMoving, stickRef)}
      >
        <div
          ref={stickRef}
          className="absolute top-1/2 left-1/2 w-12 h-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/50 transition-transform duration-100"
        />
      </div>

      {/* Look Joystick (Right) */}
      <div
        ref={lookRef}
        className="absolute bottom-6 right-6 w-24 h-24 rounded-full bg-onyx-900/50 border border-primary/30"
        style={{ pointerEvents: 'auto' }}
        onTouchStart={e => handleMoveStart(e, lookRef, setIsLooking, lookStart)}
        onTouchMove={e => handleMove(e, lookRef, lookStart, onLook)}
        onTouchEnd={() => handleEnd(setIsLooking, lookStickRef)}
      >
        <div
          ref={lookStickRef}
          className="absolute top-1/2 left-1/2 w-12 h-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/50 transition-transform duration-100"
        />
      </div>
    </div>
  );
}

// ============================================
// Showroom UI Overlay
// ============================================

interface ShowroomUIProps {
  mode: 'first-person' | 'orbit' | 'guided' | 'dollhouse';
  currentZone: string | undefined;
  zones: ShowroomZoneData[];
  hotspots: ShowroomHotspotData[];
  isGuidedTourActive: boolean;
  guidedTourProgress: number;
  currentWaypointCaption: string;
  quality: 'low' | 'medium' | 'high';
  isDay: boolean;
  onModeChange: (mode: 'first-person' | 'orbit' | 'guided' | 'dollhouse') => void;
  onZoneSelect: (zone: ShowroomZoneData) => void;
  onHotspotClick: (hotspot: ShowroomHotspotData) => void;
  onGuidedTourToggle: () => void;
  onQualityChange: (quality: 'low' | 'medium' | 'high') => void;
  onDayNightToggle: () => void;
  onTeleport: (zone: ShowroomZoneData) => void;
}

function ShowroomUI({
  mode,
  currentZone,
  zones,
  hotspots,
  isGuidedTourActive,
  guidedTourProgress,
  currentWaypointCaption,
  quality,
  isDay,
  onModeChange,
  onZoneSelect,
  onHotspotClick,
  onGuidedTourToggle,
  onQualityChange,
  onDayNightToggle,
  onTeleport,
}: ShowroomUIProps) {
  const { animate } = useAnimeScope();

  // Animate caption
  useEffect(() => {
    const captionEl = document.querySelector('.guided-caption');
    if (captionEl && currentWaypointCaption) {
      animate(captionEl, {
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 500,
        easing: 'easeOutExpo',
      });
    }
  }, [currentWaypointCaption]);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none lg:hidden">
      {/* Top Bar */}
      <div className="fixed top-4 left-4 right-4 flex items-center justify-between gap-4 pointer-events-auto">
        {/* Zone Info */}
        <div className="flex-1 bg-onyx-900/90 backdrop-blur-sm border border-primary/30 rounded-xl px-4 py-3">
          <p className="text-caption text-primary/70">CURRENT ZONE</p>
          <p className="font-heading text-heading-sm text-ivory-100">{currentZone || 'Entrance'}</p>
        </div>

        {/* Day/Night Toggle */}
        <button
          onClick={onDayNightToggle}
          className="p-3 rounded-xl bg-onyx-900/90 backdrop-blur-sm border border-primary/30 transition-colors hover:bg-primary/20"
          aria-label={isDay ? 'Switch to Night Mode' : 'Switch to Day Mode'}
        >
          {isDay ? (
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M12 18a6 6 0 110-12 6 6 0 010 12z" />
            </svg>
          )}
        </button>
      </div>

      {/* Guided Tour Caption */}
      {isGuidedTourActive && (
        <div className="fixed bottom-24 left-4 right-4 pointer-events-none">
          <div className="guided-caption max-w-xl mx-auto bg-onyx-900/95 backdrop-blur-sm border border-primary/30 rounded-xl px-6 py-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-caption text-primary font-medium">GUIDED TOUR</span>
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: '200ms' }} />
            </div>
            <p className="text-body text-ivory-100">{currentWaypointCaption}</p>
            <div className="mt-3 h-1 bg-onyx-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 transition-all duration-500"
                style={{ width: `${guidedTourProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="fixed bottom-4 left-4 right-4 flex flex-col gap-3 pointer-events-auto">
        {/* Mode Selector */}
        <div className="flex items-center justify-center gap-2 bg-onyx-900/90 backdrop-blur-sm border border-primary/30 rounded-xl px-4 py-3">
          {(['first-person', 'orbit', 'guided', 'dollhouse'] as const).map(m => (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-caption font-medium transition-all ${
                mode === m 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-ivory-200/70 hover:bg-primary/10 hover:text-primary'
              }`}
            >
              {m === 'first-person' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>}
              {m === 'orbit' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>}
              {m === 'guided' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>}
              {m === 'dollhouse' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
            ))}
          </div>

          {/* Quality Selector */}
          <div className="flex items-center justify-center gap-2 bg-onyx-900/90 backdrop-blur-sm border border-primary/30 rounded-xl px-4 py-2">
            <span className="text-caption text-ivory-200/70">QUALITY</span>
            {(['low', 'medium', 'high'] as const).map(q => (
              <button
                key={q}
                onClick={() => onQualityChange(q)}
                className={`px-3 py-1 rounded text-caption font-medium transition-all ${
                  quality === q 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-ivory-200/70 hover:bg-primary/10 hover:text-primary'
                }`}
              >
                {q.charAt(0).toUpperCase() + q.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Zone Quick Select */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 px-4 pointer-events-auto">
          {zones.map(zone => (
            <button
              key={zone.id}
              onClick={() => onTeleport(zone)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-body-sm font-medium transition-all whitespace-nowrap ${
                zone.id === 'currentZone' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-onyx-900/90 backdrop-blur-sm border border-primary/30 text-ivory-100 hover:bg-primary/10'
              }`}
              style={{ borderColor: zone.color }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: zone.color }} />
              <span>{zone.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================
// Desktop UI Overlay
// ============================================

interface DesktopUIProps {
  mode: 'first-person' | 'orbit' | 'guided' | 'dollhouse';
  currentZone: string | undefined;
  zones: ShowroomZoneData[];
  isGuidedTourActive: boolean;
  guidedTourProgress: number;
  currentWaypointCaption: string;
  quality: 'low' | 'medium' | 'high';
  isDay: boolean;
  onModeChange: (mode: 'first-person' | 'orbit' | 'guided' | 'dollhouse') => void;
  onZoneSelect: (zone: ShowroomZoneData) => void;
  onGuidedTourToggle: () => void;
  onQualityChange: (quality: 'low' | 'medium' | 'high') => void;
  onDayNightToggle: () => void;
  minimapPosition: [number, number, number];
  onTeleport: (zone: ShowroomZoneData) => void;
}

function DesktopUI({
  mode,
  currentZone,
  zones,
  isGuidedTourActive,
  guidedTourProgress,
  currentWaypointCaption,
  quality,
  isDay,
  onModeChange,
  onZoneSelect,
  onGuidedTourToggle,
  onQualityChange,
  onDayNightToggle,
  minimapPosition,
  onTeleport,
}: DesktopUIProps) {
  const { animate } = useAnimeScope();

  useEffect(() => {
    const captionEl = document.querySelector('.guided-caption-desktop');
    if (captionEl && currentWaypointCaption) {
      animate(captionEl, {
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 500,
        easing: 'easeOutExpo',
      });
    }
  }, [currentWaypointCaption]);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none hidden lg:block">
      {/* Top Bar */}
      <div className="fixed top-6 left-6 right-6 flex items-center justify-between gap-4 pointer-events-auto">
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-2 bg-onyx-900/80 backdrop-blur-sm border border-primary/20 rounded-xl">
          <svg className="w-8 h-8 text-primary" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
            <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="50" cy="50" r="5" fill="currentColor"/>
          </svg>
          <span className="font-display text-heading-sm text-ivory-100 hidden sm:block">AURELIA JEWELS</span>
        </div>

        {/* Zone Info */}
        <div className="flex-1 max-w-md mx-auto bg-onyx-900/90 backdrop-blur-sm border border-primary/30 rounded-xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-caption text-primary/70">CURRENT ZONE</p>
              <p className="font-heading text-heading-sm text-ivory-100">{currentZone || 'Entrance & Reception'}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary animate-pulse" />
              <span className="text-caption text-primary">LIVE</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Day/Night */}
          <button
            onClick={onDayNightToggle}
            className="p-3 rounded-xl bg-onyx-900/90 backdrop-blur-sm border border-primary/30 transition-colors hover:bg-primary/20"
            aria-label={isDay ? 'Switch to Night Mode' : 'Switch to Day Mode'}
          >
            {isDay ? (
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M12 18a6 6 0 110-12 6 6 0 010 12z" />
              </svg>
            )}
          </button>

          {/* Quality */}
          <div className="flex items-center gap-2 bg-onyx-900/90 backdrop-blur-sm border border-primary/30 rounded-xl px-4 py-2">
            <span className="text-caption text-ivory-200/70 mr-2">QUALITY</span>
            {(['low', 'medium', 'high'] as const).map(q => (
              <button
                key={q}
                onClick={() => onQualityChange(q)}
                className={`px-3 py-1 rounded text-caption font-medium transition-all ${
                  quality === q 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-ivory-200/70 hover:bg-primary/10 hover:text-primary'
                }`}
              >
                {q.charAt(0).toUpperCase() + q.slice(1)}
              </button>
            ))}
          </div>

          {/* Mode Selector */}
          <div className="flex items-center gap-1 bg-onyx-900/90 backdrop-blur-sm border border-primary/30 rounded-xl p-1">
            {(['first-person', 'orbit', 'guided', 'dollhouse'] as const).map(m => (
              <button
                key={m}
                onClick={() => onModeChange(m)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-caption font-medium transition-all ${
                  mode === m 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-ivory-200/70 hover:bg-primary/10 hover:text-primary'
                }`}
              >
                {m === 'first-person' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7z" /></svg>}
                {m === 'orbit' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9a9 9 0 00-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m9 9a9 9 0 01-9-9m9 9c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>}
                {m === 'guided' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>}
                {m === 'dollhouse' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
                <span className="hidden sm:inline">{m.charAt(0).toUpperCase() + m.slice(1).replace('-', ' ')}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Minimap */}
      <Minimap
        currentPosition={minimapPosition}
        currentZone={currentZone}
        zones={zones}
        onZoneClick={(zone) => window.dispatchEvent(new CustomEvent('teleport', { detail: zone }))}
        size={180}
      />

      {/* Guided Tour Caption */}
      {isGuidedTourActive && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 pointer-events-none">
          <div className="guided-caption-desktop max-w-2xl bg-onyx-900/95 backdrop-blur-sm border border-primary/30 rounded-xl px-8 py-5 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
              <span className="text-body-sm text-primary font-medium">GUIDED TOUR IN PROGRESS</span>
              <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: '200ms' }} />
            </div>
            <p className="text-body-lg text-ivory-100 mb-4">{currentWaypointCaption}</p>
            <div className="w-full max-w-md mx-auto h-1.5 bg-onyx-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 transition-all duration-500"
                style={{ width: `${guidedTourProgress}%` }}
              />
            </div>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('guidedTourToggle'))}
              className="mt-4 px-6 py-2 rounded-lg bg-primary/20 text-primary text-body-sm font-medium hover:bg-primary/30 transition-colors"
            >
              End Tour
            </button>
          </div>
        </div>
      )}

      {/* Zone Quick Access */}
      <div className="fixed bottom-6 left-6 right-6 max-w-6xl mx-auto pointer-events-auto">
        <div className="flex items-center gap-2 overflow-x-auto pb-4">
          {zones.map(zone => (
            <button
              key={zone.id}
              onClick={() => onTeleport(zone)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl text-body-sm font-medium transition-all whitespace-nowrap ${
                zone.id === 'currentZone' 
                  ? 'bg-primary text-primary-foreground shadow-[0_0_20px_rgba(201,162,75,0.4)]' 
                  : 'bg-onyx-900/90 backdrop-blur-sm border border-primary/30 text-ivory-100 hover:bg-primary/10 hover:border-primary/50'
              }`}
              style={{ borderColor: zone.color }}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: zone.color }} />
              <span>{zone.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================
// Guided Tour System
// ============================================

function useGuidedTour() {
  const [isActive, setIsActive] = useState(false);
  const [currentWaypoint, setCurrentWaypoint] = useState(0);
  const [progress, setProgress] = useState(0);
  const [caption, setCaption] = useState('');
  const scopeRef = useRef<ReturnType<typeof createScope> | null>(null);
  const timelineRef = useRef<ReturnType<typeof createTimeline> | null>(null);

  useEffect(() => {
    scopeRef.current = createScope();
    return () => {
      scopeRef.current?.revert();
      timelineRef.current?.revert();
    };
  }, []);

  const startTour = useCallback((camera: any, controls: any) => {
    if (!scopeRef.current) return;

    setIsActive(true);
    setCurrentWaypoint(0);
    setProgress(0);
    setCaption(GUIDED_TOUR_WAYPOINTS[0]?.caption || '');

    const tl = scopeRef.current.wrap(createTimeline({
      onUpdate: () => {
        const totalDuration = GUIDED_TOUR_WAYPOINTS.reduce((sum, wp) => sum + wp.duration, 0);
        const currentTime = tl.currentTime || 0;
        setProgress((currentTime / totalDuration) * 100);
      },
      onComplete: () => {
        setIsActive(false);
        setProgress(100);
      },
    }));

    GUIDED_TOUR_WAYPOINTS.forEach((waypoint, index) => {
      tl.add({
        targets: camera.position,
        x: waypoint.position[0],
        y: waypoint.position[1],
        z: waypoint.position[2],
        duration: waypoint.duration,
        easing: 'easeInOutCubic',
      });

      tl.add({
        targets: controls.target,
        x: waypoint.target[0],
        y: waypoint.target[1],
        z: waypoint.target[2],
        duration: waypoint.duration,
        easing: 'easeInOutCubic',
      }, 0);

      // Update caption
      tl.add({
        targets: {},
        duration: 0,
        onBegin: () => {
          setCurrentWaypoint(index);
          setCaption(waypoint.caption);
        },
      }, 0);
    });

    timelineRef.current = tl;
  }, []);

  const stopTour = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.revert();
      timelineRef.current = null;
    }
    setIsActive(false);
    setProgress(0);
  }, []);

  const toggleTour = useCallback((camera: any, controls: any) => {
    if (isActive) {
      stopTour();
    } else {
      startTour(camera, controls);
    }
  }, [isActive, startTour, stopTour]);

  return {
    isActive,
    currentWaypoint,
    progress,
    caption,
    startTour,
    stopTour,
    toggleTour,
  };
}

// ============================================
// Main Showroom Component
// ============================================

export function Showroom() {
  const {
    camera,
    controls,
    mode,
    setMode,
    currentZone,
    setCurrentZone,
    flyToZone,
    isTransitioning,
    syncFromFloorPlan,
    syncToFloorPlan,
    setFloor,
    setFloorPlanZoom,
    setFloorPlanPan,
    setSelectedZone,
    setHoveredZone,
    setDragging,
    registerZones,
    registerHotspots,
  } = useShowroomStore();

  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('high');
  const [isDay, setIsDay] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [showMinimap, setShowMinimap] = useState(true);
  const [showCompass, setShowCompass] = useState(true);
  const [ambientMusic, setAmbientMusic] = useState(false);
  const [showUI, setShowUI] = useState(true);

  // Guided tour
  const {
    isActive: isGuidedTourActive,
    progress: guidedTourProgress,
    caption: currentWaypointCaption,
    startTour,
    stopTour,
    toggleTour,
  } = useGuidedTour();

  // Initialize zones and hotspots
  useEffect(() => {
    registerZones(SHOWROOM_ZONES);
    registerHotspots(HOTSPOTS);
    setTimeout(() => setIsLoading(false), 1000);
  }, [registerZones, registerHotspots]);

  // Handle teleport events
  useEffect(() => {
    const handleTeleport = (e: CustomEvent) => {
      flyToZone(e.detail);
    };
    window.addEventListener('teleport', handleTeleport as EventListener);
    window.addEventListener('guidedTourToggle', () => {
      const { camera, controls } = useThree();
      toggleTour(camera, controls);
    } as EventListener);
    return () => {
      window.removeEventListener('teleport', handleTeleport as EventListener);
      window.removeEventListener('guidedTourToggle', toggleTour as EventListener);
    };
  }, [toggleTour]);

  // Camera transition for zone flying
  useFrame(({ camera }) => {
    const { camera: storeCamera } = useShowroomStore.getState();
    if (storeCamera.isTransitioning) {
      // Smooth transition handled by store
    }
  });

  // Determine current zone based on camera position
  useFrame(({ camera }) => {
    const pos = camera.position;
    let closestZone = SHOWROOM_ZONES[0];
    let minDist = Infinity;

    SHOWROOM_ZONES.forEach(zone => {
      if (zone.floor !== 0) return; // Only ground floor for now
      const dist = Math.sqrt(
        Math.pow(pos.x - zone.position[0], 2) +
        Math.pow(pos.z - zone.position[2], 2)
      );
      if (dist < minDist) {
        minDist = dist;
        closestZone = zone;
      }
    });

    if (closestZone.id !== currentZone) {
      setCurrentZone(closestZone.id);
    }
  });

  // Quality settings
  const qualitySettings = useMemo(() => ({
    low: { dpr: 1, antialias: false, shadows: false, postprocessing: false, particleCount: 20 },
    medium: { dpr: 1.5, antialias: true, shadows: true, postprocessing: true, particleCount: 50 },
    high: { dpr: Math.min(window.devicePixelRatio, 2), antialias: true, shadows: true, postprocessing: true, particleCount: 100 },
  }[quality], [quality]);

  // Lighting based on time of day
  const lighting = useMemo(() => {
    if (isDay) {
      return (
        <>
          <Environment preset="studio" background={false} />
          <DirectionalLight
            position={[10, 20, 10]}
            intensity={3}
            color={0xfff8e0}
            castShadow
            shadow-mapSize-width={qualitySettings.dpr * 2048}
            shadow-mapSize-height={qualitySettings.dpr * 2048}
            shadow-camera-far={50}
            shadow-camera-left={-30}
            shadow-camera-right={30}
            shadow-camera-top={30}
            shadow-camera-bottom={-30}
            shadow-bias={-0.0001}
          />
          <DirectionalLight
            position={[-10, 15, -10]}
            intensity={1.5}
            color={0xfff0e0}
          />
          <AmbientLight color={0xfff8e0} intensity={0.5} />
        </>
      );
    } else {
      return (
        <>
          <Environment preset="city" background={false} />
          <DirectionalLight
            position={[5, 15, 5]}
            intensity={0.5}
            color={0x444466}
            castShadow
            shadow-mapSize-width={qualitySettings.dpr * 1024}
            shadow-mapSize-height={qualitySettings.dpr * 1024}
          />
          <AmbientLight color={0x222233} intensity={0.3} />
          <HemisphereLight color={0x111122}, color={0x000011}, intensity={0.5} />
          <PointLight position={[0, 3, 0]} color="#c9a24b" intensity={20} distance={30} decay={2} />
        </>
      );
    }
  }, [isDay, qualitySettings]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-onyx-900">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-primary animate-spin" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
            <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="50" cy="50" r="5" fill="currentColor"/>
          </svg>
          <p className="text-body text-ivory-200/70">Loading AURELIA JEWELS Showroom...</p>
          <div className="mt-4 w-64 mx-auto h-1 bg-onyx-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <Canvas
        camera={{ position: [0, 2.5, 15], fov: 60 }}
        gl={{ 
          antialias: qualitySettings.antialias, 
          alpha: false,
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = isDay ? 1.2 : 0.8;
          gl.outputColorSpace = sRGBColorSpace;
          gl.shadowMap.enabled = qualitySettings.shadows;
          gl.shadowMap.type = 2; // PCFSoftShadowMap
        }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        {/* Lighting */}
        {lighting}

        {/* Showroom Architecture */}
        <ShowroomFloor />
        <ShowroomWalls />
        <GlassFacade />
        <Chandelier position={[0, 5.5, 0]} />
        <Chandelier position={[-15, 5.5, -15]} />
        <Chandelier position={[15, 5.5, -15]} />
        <Chandelier position={[-15, 5.5, 15]} />
        <Chandelier position={[15, 5.5, 15]} />
        <Chandelier position={[0, 5.5, -22]} />

        {/* Display Cases */}
        {/* Bridal Zone */}
        <DisplayCase position={[-18, 0, -8]} rotation={[0, 0, 0]} />
        <DisplayCase position={[-12, 0, -8]} />
        <DisplayCase position={[-15, 0, -12]} rotation={[0, Math.PI / 2, 0]} />
        {/* Diamond Zone */}
        <DisplayCase position={[18, 0, -8]} rotation={[0, Math.PI, 0]} />
        <DisplayCase position={[12, 0, -8]} />
        <DisplayCase position={[15, 0, -12]} rotation={[0, -Math.PI / 2, 0]} />
        {/* Gold Zone */}
        <DisplayCase position={[-18, 0, 22]} rotation={[0, 0, 0]} />
        <DisplayCase position={[-12, 0, 22]} />
        <DisplayCase position={[-15, 0, 18]} rotation={[0, Math.PI / 2, 0]} />
        {/* Silver Zone */}
        <DisplayCase position={[18, 0, 22]} rotation={[0, Math.PI, 0]} />
        <DisplayCase position={[12, 0, 22]} />
        <DisplayCase position={[15, 0, 18]} rotation={[0, -Math.PI / 2, 0]} />
        {/* VIP Lounge */}
        <DisplayCase position={[-8, 0, -20]} scale={[4, 0.5, 2]} />
        <DisplayCase position={[8, 0, -20]} scale={[4, 0.5, 2]} />

        {/* Spotlights */}
        {[-18, -12, -15, 18, 12, 15].map(x => (
          <DisplaySpotlight key={x} position={[x, 5, -8]} target={[x, 1, -8]} />
        ))}
        {[-18, -12, -15, 18, 12, 15].map(x => (
          <DisplaySpotlight key={`gold-${x}`} position={[x, 5, 22]} target={[x, 1, 22]} />
        ))

        {/* Zone Signage */}
        {SHOWROOM_ZONES.filter(z => z.floor === 0).map(zone => (
          <ZoneSign 
            key={zone.id} 
            name={zone.name} 
            position={[zone.position[0], 4.5, zone.position[2]]} 
            color={zone.color} 
          />
        ))}

        {/* Teleport Markers */}
        {SHOWROOM_ZONES.filter(z => z.floor === 0).map(zone => (
          <TeleportMarker
            key={zone.id}
            position={[zone.position[0], 0.1, zone.position[2]]}
            name={zone.name}
            color={zone.color}
            onClick={() => flyToZone(zone)}
            isActive={zone.id === 'currentZone'}
          />
        ))}

        {/* Hotspots */}
        {HOTSPOTS.map(hotspot => (
          <Hotspot
            key={hotspot.id}
            hotspot={hotspot}
            onClick={() => {
              const zone = SHOWROOM_ZONES.find(z => z.id === hotspot.zoneId);
              if (zone) flyToZone(zone);
            }}
            isVisible={true}
          />
        ))}

        {/* Contact Shadows */}
        <ContactShadows
          position={[0, -0.1, 0]}
          opacity={0.3}
          scale={60}
          blur={4}
          far={10}
        />

        {/* Post Processing */}
        {qualitySettings.postprocessing && (
          <Effects multisampling={quality === 'high' ? 4 : 2}>
            <Bloom
              intensity={isDay ? 0.15 : 0.4}
              luminanceThreshold={isDay ? 0.85 : 0.6}
              luminanceSmoothing={0.02}
              mipmapBlur={true}
            />
            <Vignette
              intensity={0.15}
              smoothness={0.5}
              color={isDay ? "#faf7f2" : "#0b0b0d"}
            />
            <DepthOfField
              focusDistance={10}
              focalLength={0.035}
              bokehScale={2}
              aperture={0.1}
            />
          </Effects>
        )}

        {/* Camera Controls based on mode */}
        {mode === 'first-person' && (
          <FirstPersonControls />
        )}
        {mode === 'orbit' && (
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={2}
            maxDistance={50}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2}
          />
        )}
        {mode === 'guided' && (
          <>
            <OrbitControls
              enablePan={false}
              enableZoom={true}
              enableRotate={false}
              minDistance={5}
              maxDistance={30}
            />
            <GuidedTourControls 
              isActive={isGuidedTourActive}
              onToggle={useGuidedTour}
            />
          </>
        )}
        {mode === 'dollhouse' && (
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={10}
            maxDistance={100}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2 - 0.1}
          />
        )}
      </Canvas>

      {/* UI Overlays */}
      {showUI && (
        <>
          <ShowroomUI
            mode={mode}
            currentZone={currentZone}
            zones={SHOWROOM_ZONES.filter(z => z.floor === 0)}
            hotspots={HOTSPOTS}
            isGuidedTourActive={isGuidedTourActive}
            guidedTourProgress={guidedTourProgress}
            currentWaypointCaption={currentWaypointCaption}
            quality={quality}
            isDay={isDay}
            onModeChange={setMode}
            onZoneSelect={(zone) => flyToZone(zone)}
            onHotspotClick={(hotspot) => flyToZone(SHOWROOM_ZONES.find(z => z.id === hotspot.zoneId)!)}
            onGuidedTourToggle={() => {
              const { camera, controls } = useThree();
              toggleTour(camera, controls);
            }}
            onQualityChange={setQuality}
            onDayNightToggle={() => setIsDay(!isDay)}
            onTeleport={flyToZone}
          />
          <DesktopUI
            mode={mode}
            currentZone={currentZone}
            zones={SHOWROOM_ZONES.filter(z => z.floor === 0)}
            isGuidedTourActive={isGuidedTourActive}
            guidedTourProgress={guidedTourProgress}
            currentWaypointCaption={currentWaypointCaption}
            quality={quality}
            isDay={isDay}
            onModeChange={setMode}
            onZoneSelect={(zone) => flyToZone(zone)}
            onGuidedTourToggle={() => {
              const { camera, controls } = useThree();
              toggleTour(camera, controls);
            }}
            onQualityChange={setQuality}
            onDayNightToggle={() => setIsDay(!isDay)}
            minimapPosition={[0, 0, 0]}
            onTeleport={flyToZone}
          />
        </>
      )}
    </div>
  );
}

// ============================================
// First Person Controls
// ============================================

function FirstPersonControls() {
  const { camera, gl, scene } = useThree();
  const controlsRef = useRef<PointerLockControls | null>(null);
  const velocity = useRef(new Vector3());
  const direction = useRef(new Vector3());
  const moveState = useRef({ forward: false, backward: false, left: false, right: false, up: false, down: false });
  const clock = useRef(new Clock());
  const isLocked = useRef(false);

  useEffect(() => {
    const controls = new PointerLockControls(camera, gl.domElement);
    controlsRef.current = controls;

    controls.addEventListener('lock', () => { isLocked.current = true; });
    controls.addEventListener('unlock', () => { isLocked.current = false; });

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isLocked.current) return;
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': moveState.current.forward = true; break;
        case 'KeyS': case 'ArrowDown': moveState.current.backward = true; break;
        case 'KeyA': case 'ArrowLeft': moveState.current.left = true; break;
        case 'KeyD': case 'ArrowRight': moveState.current.right = true; break;
        case 'Space': moveState.current.up = true; break;
        case 'ShiftLeft': case 'ShiftRight': moveState.current.down = true; break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': moveState.current.forward = false; break;
        case 'KeyS': case 'ArrowDown': moveState.current.backward = false; break;
        case 'KeyA': case 'ArrowLeft': moveState.current.left = false; break;
        case 'KeyD': case 'ArrowRight': moveState.current.right = false; break;
        case 'Space': moveState.current.up = false; break;
        case 'ShiftLeft': case 'ShiftRight': moveState.current.down = false; break;
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    // Click to lock
    const onClick = () => {
      if (!isLocked.current) controls.lock();
    };
    gl.domElement.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      gl.domElement.removeEventListener('click', onClick);
      controls.dispose();
    };
  }, [camera, gl]);

  // Movement update
  useFrame(({ gl }) => {
    if (!isLocked.current) return;

    const delta = clock.current.getDelta();
    const speed = 8 * delta;

    velocity.current.x -= velocity.current.x * 10 * delta;
    velocity.current.z -= velocity.current.z * 10 * delta;
    velocity.current.y -= velocity.current.y * 10 * delta;

    direction.current.z = Number(moveState.current.forward) - Number(moveState.current.backward);
    direction.current.x = Number(moveState.current.right) - Number(moveState.current.left);
    direction.current.normalize();

    if (moveState.current.forward || moveState.current.backward) {
      velocity.current.z -= direction.current.z * speed * 100;
    }
    if (moveState.current.left || moveState.current.right) {
      velocity.current.x -= direction.current.x * speed * 100;
    }
    if (moveState.current.up) velocity.current.y += speed * 50;
    if (moveState.current.down) velocity.current.y -= speed * 50;

    // Apply velocity
    controlsRef.current?.moveRight(-velocity.current.x * delta);
    controlsRef.current?.moveForward(-velocity.current.z * delta);
    camera.position.y += velocity.current.y * delta;

    // Ground collision
    if (camera.position.y < 1.6) camera.position.y = 1.6;
    if (camera.position.y > 20) camera.position.y = 20;

    // Boundary collision
    const boundary = 28;
    camera.position.x = Math.max(-boundary, Math.min(boundary, camera.position.x));
    camera.position.z = Math.max(-boundary, Math.min(boundary, camera.position.z));

    // Wall collision (simplified)
    const walls = [
      { minX: -30, maxX: -15, minZ: -15, maxZ: 15 }, // Bridal zone walls
      { minX: 15, maxX: 30, minZ: -15, maxZ: 15 },   // Diamond zone walls
      { minX: -30, maxX: -15, minZ: 15, maxZ: 30 },  // Gold zone walls
      { minX: 15, maxX: 30, minZ: 15, maxZ: 30 },    // Silver zone walls
      { minX: -10, maxX: 10, minZ: -25, maxZ: -15 }, // VIP lounge walls
    ];

    walls.forEach(wall => {
      if (camera.position.x > wall.minX && camera.position.x < wall.maxX &&
          camera.position.z > wall.minZ && camera.position.z < wall.maxZ) {
        // Push out of wall
        const dx = camera.position.x - (wall.minX + wall.maxX) / 2;
        const dz = camera.position.z - (wall.minZ + wall.maxZ) / 2;
        if (Math.abs(dx) > Math.abs(dz)) {
          camera.position.x += dx > 0 ? 0.5 : -0.5;
        } else {
          camera.position.z += dz > 0 ? 0.5 : -0.5;
        }
      }
    });
  });

  return null;
}

// ============================================
// Guided Tour Controls UI
// ============================================

function GuidedTourControls({ 
  isActive, 
  onToggle 
}: { 
  isActive: boolean; 
  onToggle: any;
}) {
  const { camera, controls } = useThree();

  return (
    <Html
      position={[0, -8, 0]}
      transform
      style={{
        transform: 'translate(-50%, 0)',
        pointerEvents: 'auto',
        zIndex: 100,
      }}
    >
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-auto">
        <button
          onClick={() => onToggle(camera, controls)}
          className={`px-8 py-4 rounded-xl font-heading text-heading-sm font-medium transition-all shadow-elevation-4 ${
            isActive 
              ? 'bg-rose-600 text-white hover:bg-rose-700' 
              : 'bg-primary text-primary-foreground hover:bg-primary-hover'
          }`}
        >
          {isActive ? (
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              End Guided Tour
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z" /></svg>
              Start Guided Tour
            </span>
          )}
        </button>
      </div>
    </Html>
  );
}

// ============================================
// Main Export
// ============================================

export default Showroom;