'use client';

import { useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import { 
  Environment, 
  ContactShadows, 
  Html, 
  useGLTF, 
  useTexture,
  Stage,
  Effects,
  Bloom,
  Vignette,
  DepthOfField,
} from '@react-three/drei';
import { 
  Vector3, 
  Color, 
  MeshStandardMaterial, 
  MeshPhysicalMaterial,
  DoubleSide,
  AnimationMixer,
  Clock,
} from 'three';
import { gsap } from 'gsap'; // We'll use anime.js instead, but keeping for reference

// ============================================
// Types
// ============================================

interface HeroRingProps {
  className?: string;
  autoRotate?: boolean;
  enableBloom?: boolean;
  quality?: 'low' | 'medium' | 'high';
}

interface RingModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  autoRotate?: boolean;
  onLoad?: (model: any) => void;
}

// ============================================
// Materials
// ============================================

const createRingMaterials = (quality: 'low' | 'medium' | 'high') => {
  const baseProps = {
    side: DoubleSide,
    envMapIntensity: quality === 'high' ? 1.5 : quality === 'medium' ? 1.2 : 1,
  };

  return {
    gold: new MeshPhysicalMaterial({
      ...baseProps,
      color: new Color('#C9A24B'),
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 0.3,
      clearcoatRoughness: 0.1,
      ior: 1.5,
    }),
    whiteGold: new MeshPhysicalMaterial({
      ...baseProps,
      color: new Color('#E8E8F0'),
      metalness: 0.95,
      roughness: 0.05,
      clearcoat: 0.5,
      clearcoatRoughness: 0.05,
      ior: 1.5,
    }),
    roseGold: new MeshPhysicalMaterial({
      ...baseProps,
      color: new Color('#B76E79'),
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 0.3,
      clearcoatRoughness: 0.1,
      ior: 1.5,
    }),
    diamond: new MeshPhysicalMaterial({
      ...baseProps,
      color: new Color('#FFFFFF'),
      metalness: 0,
      roughness: 0,
      transmission: 1,
      thickness: 2,
      ior: 2.42,
      envMapIntensity: 2,
      clearcoat: 1,
      clearcoatRoughness: 0,
    }),
    platinum: new MeshPhysicalMaterial({
      ...baseProps,
      color: new Color('#E5E4E2'),
      metalness: 0.98,
      roughness: 0.02,
      clearcoat: 0.8,
      clearcoatRoughness: 0.02,
      ior: 1.5,
    }),
  };
};

// ============================================
// Procedural Ring Generator (Fallback)
// ============================================

function ProceduralRing({ 
  position = [0, 0, 0], 
  scale = 1, 
  autoRotate = true,
  quality = 'high',
  onLoad,
}: RingModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materials = useMemo(() => createRingMaterials(quality), [quality]);
  const clock = useMemo(() => new Clock(), []);

  useEffect(() => {
    if (!groupRef.current) return;

    const group = groupRef.current;
    group.position.set(...position);
    group.scale.setScalar(scale);

    // Create ring geometry
    const ringRadius = 0.8;
    const tubeRadius = 0.12;
    const segments = quality === 'high' ? 64 : quality === 'medium' ? 32 : 16;

    // Main band
    const bandGeometry = new THREE.TorusGeometry(ringRadius, tubeRadius, segments, segments * 2);
    const band = new THREE.Mesh(bandGeometry, materials.gold);
    band.castShadow = true;
    band.receiveShadow = true;
    group.add(band);

    // Diamond settings
    const diamondCount = quality === 'high' ? 24 : quality === 'medium' ? 16 : 8;
    const diamondSize = 0.08;

    for (let i = 0; i < diamondCount; i++) {
      const angle = (i / diamondCount) * Math.PI * 2;
      const diamondGeometry = quality === 'high' 
        ? new THREE.OctahedronGeometry(diamondSize, 1)
        : new THREE.TetrahedronGeometry(diamondSize, 0);
      
      const diamond = new THREE.Mesh(diamondGeometry, materials.diamond);
      diamond.position.set(
        Math.cos(angle) * (ringRadius + tubeRadius * 0.8),
        Math.sin(angle) * (ringRadius + tubeRadius * 0.8),
        0
      );
      diamond.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      diamond.castShadow = true;
      group.add(diamond);
    }

    // Center stone
    const centerDiamondGeometry = quality === 'high' 
      ? new THREE.OctahedronGeometry(0.25, 1)
      : new THREE.TetrahedronGeometry(0.25, 0);
    const centerDiamond = new THREE.Mesh(centerDiamondGeometry, materials.diamond);
    centerDiamond.position.set(0, ringRadius + tubeRadius + 0.15, 0);
    centerDiamond.castShadow = true;
    group.add(centerDiamond);

    // Prongs for center stone
    const prongMaterial = new THREE.MeshPhysicalMaterial({
      ...materials.gold,
      metalness: 0.9,
      roughness: 0.1,
    });
    
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const prongGeometry = new THREE.ConeGeometry(0.02, 0.18, 4);
      const prong = new THREE.Mesh(prongGeometry, prongMaterial);
      prong.position.set(
        Math.cos(angle) * 0.12,
        ringRadius + tubeRadius + 0.05,
        Math.sin(angle) * 0.12
      );
      prong.rotation.x = -Math.PI / 2;
      prong.lookAt(0, ringRadius + tubeRadius + 0.25, 0);
      group.add(prong);
    }

    onLoad?.(group);
  }, [materials, position, scale, quality, onLoad]);

  // Animation
  useFrame(() => {
    if (autoRotate && groupRef.current) {
      const delta = clock.getDelta();
      groupRef.current.rotation.y += delta * 0.15;
      
      // Subtle floating
      groupRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 0.5) * 0.02;
    }
  });

  return <group ref={groupRef} />;
}

// ============================================
// GLTF Model Loader (for real models)
// ============================================

function GLTFRing({ 
  position = [0, 0, 0], 
  scale = 1, 
  autoRotate = true,
  onLoad,
}: RingModelProps) {
  const { scene, animations } = useGLTF('/models/ring.glb', true);
  const groupRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const clock = useMemo(() => new Clock(), []);

  useEffect(() => {
    if (!groupRef.current) return;

    const group = groupRef.current;
    group.position.set(...position);
    group.scale.setScalar(scale);

    // Clone and add scene
    const model = scene.clone(true);
    
    // Enhance materials
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        // Enhance materials based on name
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach(mat => {
            if (mat.name?.toLowerCase().includes('diamond') || mat.name?.toLowerCase().includes('stone')) {
              mat.metalness = 0;
              mat.roughness = 0;
              mat.transmission = 1;
              mat.ior = 2.42;
              mat.envMapIntensity = 2;
            } else if (mat.name?.toLowerCase().includes('gold')) {
              mat.metalness = 0.9;
              mat.roughness = 0.1;
              mat.envMapIntensity = 1.5;
            }
          });
        }
      }
    });

    group.add(model);

    // Setup animations
    if (animations.length > 0) {
      mixerRef.current = new THREE.AnimationMixer(model);
      animations.forEach(clip => {
        const action = mixerRef.current!.clipAction(clip);
        action.play();
      });
    }

    onLoad?.(group);
  }, [scene, animations, position, scale, onLoad]);

  useFrame((state, delta) => {
    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  return <group ref={groupRef} />;
}

// ============================================
// Lighting Setup
// ============================================

function HeroLighting({ quality }: { quality: 'low' | 'medium' | 'high' }) {
  const intensity = quality === 'high' ? 1 : quality === 'medium' ? 0.8 : 0.6;

  return (
    <>
      {/* Environment */}
      <Environment
        preset="studio"
        background={false}
        ground={false}
      >
        <Environment
          preset="city"
          background={false}
        />
      </Environment>

      {/* Key Light - Main spotlight */}
      <directionalLight
        position={[5, 10, 5]}
        intensity={2.5 * intensity}
        castShadow
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0001}
      />

      {/* Rim Light */}
      <directionalLight
        position={[-5, 5, -5]}
        intensity={1.5 * intensity}
        color="#FFF8E0"
      />

      {/* Fill Light */}
      <directionalLight
        position={[0, 5, -5]}
        intensity={1 * intensity}
        color="#F3E2A9"
      />

      {/* Top Light for caustics */}
      <spotLight
        position={[0, 15, 0]}
        target={[0, 0, 0]}
        angle={Math.PI / 6}
        penumbra={0.5}
        decay={1.5}
        intensity={3 * intensity}
        color="#FFFFFF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Accent Lights */}
      <pointLight position={[3, 3, 3]} intensity={1 * intensity} color="#C9A24B" decay={2} />
      <pointLight position={[-3, 2, -3]} intensity={0.8 * intensity} color="#B76E79" decay={2} />
      <pointLight position={[0, -2, 4]} intensity={0.5 * intensity} color="#0F3D2E" decay={2} />
    </>
  );
}

// ============================================
// Camera Controls
// ============================================

function HeroCamera() {
  const { camera } = useThree();
  const target = useRef(new Vector3(0, 0.5, 0));
  const currentPosition = useRef(new Vector3(0, 1.5, 4));
  const targetPosition = useRef(new Vector3(0, 1.5, 4));

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    
    // Subtle camera movement
    targetPosition.current.set(
      Math.sin(t * 0.15) * 0.8,
      1.5 + Math.sin(t * 0.1) * 0.1,
      4 + Math.cos(t * 0.15) * 0.5
    );

    // Smooth interpolation
    currentPosition.current.lerp(targetPosition.current, 0.02);
    camera.position.copy(currentPosition.current);
    camera.lookAt(target.current);
  });

  return null;
}

// ============================================
// Floating Particles
// ============================================

function FloatingParticles({ count = 50 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const clock = useMemo(() => new Clock(), []);

  useEffect(() => {
    if (!pointsRef.current) return;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const alphas = new Float32Array(count);

    const goldColor = new Color('#C9A24B');
    const champagneColor = new Color('#F3E2A9');
    const whiteColor = new Color('#FFFFFF');

    for (let i = 0; i < count; i++) {
      const radius = 2 + Math.random() * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) + 1;
      positions[i * 3 + 2] = radius * Math.cos(phi);

      sizes[i] = Math.random() * 0.05 + 0.02;
      
      const colorChoice = Math.random();
      const color = colorChoice < 0.4 ? goldColor : colorChoice < 0.7 ? champagneColor : whiteColor;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      
      alphas[i] = Math.random() * 0.5 + 0.3;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    pointsRef.current.geometry = geometry;
    pointsRef.current.material = material;
  }, [count]);

  useFrame(() => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array;
    const time = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      // Gentle floating motion
      positions[i * 3 + 1] += Math.sin(time * 0.5 + i) * 0.001;
      positions[i * 3] += Math.cos(time * 0.3 + i) * 0.0005;
      
      // Rotate around center
      const x = positions[i * 3];
      const z = positions[i * 3 + 2];
      const radius = Math.sqrt(x * x + z * z);
      const angle = Math.atan2(z, x) + 0.0002;
      positions[i * 3] = radius * Math.cos(angle);
      positions[i * 3 + 2] = radius * Math.sin(angle);
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y += 0.0001;
  });

  return <points ref={pointsRef} />;
}

// ============================================
// Main Hero Ring Component
// ============================================

export function HeroRing({ 
  className, 
  autoRotate = true, 
  enableBloom = true,
  quality = 'high',
}: HeroRingProps) {
  const { animate } = useAnimeScope();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Quality-based settings
  const settings = useMemo(() => ({
    dpr: quality === 'high' ? Math.min(window.devicePixelRatio, 2) : 1,
    antialias: quality !== 'low',
    shadows: quality !== 'low',
    shadowMapType: quality === 'high' ? 'PCFSoft' : 'PCF',
  }), [quality]);

  return (
    <div className={cn('relative w-full h-full', className)}>
      <Canvas
        ref={canvasRef}
        camera={{ position: [0, 1.5, 4], fov: 35 }}
        gl={{ 
          ...settings,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        {/* Lighting */}
        <HeroLighting quality={quality} />
        
        {/* Camera Animation */}
        <HeroCamera />
        
        {/* Ring Model */}
        <Suspense fallback={<RingLoading />}>
          {quality === 'low' ? (
            <ProceduralRing quality={quality} autoRotate={autoRotate} />
          ) : (
            <>
              <ProceduralRing quality={quality} autoRotate={autoRotate} />
              {/* <GLTFRing autoRotate={autoRotate} /> */}
            </>
          )}
        </Suspense>

        {/* Floating Particles */}
        <FloatingParticles count={quality === 'high' ? 100 : quality === 'medium' ? 50 : 20} />

        {/* Contact Shadow */}
        <ContactShadows
          position={[0, -0.5, 0]}
          opacity={0.3}
          scale={3}
          blur={2}
          far={5}
        />

        {/* Post Processing */}
        {enableBloom && quality !== 'low' && (
          <Effects multisampling={quality === 'high' ? 4 : 2}>
            <Bloom
              intensity={0.3}
              luminanceThreshold={0.8}
              luminanceSmoothing={0.02}
              mipmapBlur={true}
            />
            <Vignette
              intensity={0.15}
              smoothness={0.5}
              color="#0B0B0D"
            />
            <DepthOfField
              focusDistance={4}
              focalLength={0.035}
              bokehScale={2}
              aperture={0.1}
            />
          </Effects>
        )}
      </Canvas>

      {/* Loading Overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
        <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );
}

function RingLoading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-body-sm text-muted-foreground">Loading 3D experience...</p>
      </div>
    </div>
  );
}

// ============================================
// Export for dynamic import
// ============================================

export default HeroRing;