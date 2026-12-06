'use client';

import { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import { 
  Environment, 
  OrbitControls, 
  Html, 
  useGLTF, 
  useTexture,
  Stage,
  Effects,
  Bloom,
  Vignette,
  DepthOfField,
  ContactShadows,
} from '@react-three/drei';
import { 
  Vector3, 
  Color, 
  MeshStandardMaterial, 
  MeshPhysicalMaterial,
  DoubleSide,
  AnimationMixer,
  Clock,
  Group,
  BoxGeometry,
  SphereGeometry,
  CylinderGeometry,
  RingGeometry,
  Mesh,
  ACESFilmicToneMapping,
  sRGBColorSpace,
} from 'three';
import { cn } from '@/lib/utils';
import { createScope, animate, createTimeline, stagger } from 'animejs';

interface ProductViewerProps {
  modelUrl?: string;
  dracoUrl?: string;
  hdriUrl?: string;
  metal: 'YELLOW_GOLD' | 'WHITE_GOLD' | 'ROSE_GOLD' | 'PLATINUM';
  purity: string;
  stoneType?: string;
  stoneQuality?: string;
  stoneCarat?: number;
  autoRotate?: boolean;
  enableAr?: boolean;
  arScale?: number;
  className?: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

const METAL_MATERIALS: Record<string, { color: string; metalness: number; roughness: number; clearcoat: number; clearcoatRoughness: number }> = {
  YELLOW_GOLD: { color: '#C9A24B', metalness: 0.9, roughness: 0.1, clearcoat: 0.3, clearcoatRoughness: 0.1 },
  WHITE_GOLD: { color: '#E8E8F0', metalness: 0.95, roughness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.05 },
  ROSE_GOLD: { color: '#B76E79', metalness: 0.9, roughness: 0.1, clearcoat: 0.3, clearcoatRoughness: 0.1 },
  PLATINUM: { color: '#E5E4E2', metalness: 0.98, roughness: 0.02, clearcoat: 0.8, clearcoatRoughness: 0.02 },
};

const STONE_MATERIALS: Record<string, { color: string; metalness: number; roughness: number; transmission: number; ior: number }> = {
  DIAMOND: { color: '#FFFFFF', metalness: 0, roughness: 0, transmission: 1, ior: 2.42 },
  RUBY: { color: '#FF0000', metalness: 0, roughness: 0.1, transmission: 0.9, ior: 1.76 },
  EMERALD: { color: '#00FF00', metalness: 0, roughness: 0.1, transmission: 0.8, ior: 1.58 },
  SAPPHIRE: { color: '#0000FF', metalness: 0, roughness: 0.1, transmission: 0.9, ior: 1.76 },
  PEARL: { color: '#F8F8FF', metalness: 0, roughness: 0.3, transmission: 0, ior: 1.5 },
};

interface ProductViewerComponentProps extends ProductViewerProps {
  onModelLoad?: (model: any) => void;
}

function ProductViewerComponent({ 
  modelUrl, 
  dracoUrl, 
  hdriUrl, 
  metal, 
  purity, 
  stoneType, 
  stoneQuality, 
  stoneCarat,
  autoRotate = true,
  enableAr = true,
  arScale = 1,
  className,
  onModelLoad,
  onError,
}: ProductViewerComponentProps) {
  const groupRef = useRef<Group>(null);
  const clock = useMemo(() => new Clock(), []);
  const scopeRef = useRef<ReturnType<typeof createScope> | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentMetal, setCurrentMetal] = useState(metal);
  const [currentPurity, setCurrentPurity] = useState(purity);

  // Create materials
  const materials = useMemo(() => {
    const metalMat = METAL_MATERIALS[currentMetal] || METAL_MATERIALS.YELLOW_GOLD;
    const purityMultiplier = { '24K': 1, '22K': 0.916, '18K': 0.75, '14K': 0.585, '925': 0.925, '950': 0.95 }[currentPurity] || 1;
    
    return {
      metal: new MeshPhysicalMaterial({
        color: new Color(metalMat.color),
        metalness: metalMat.metalness,
        roughness: metalMat.roughness,
        clearcoat: metalMat.clearcoat,
        clearcoatRoughness: metalMat.clearcoatRoughness,
        envMapIntensity: 1.5,
        side: DoubleSide,
      }),
      stone: stoneType ? new MeshPhysicalMaterial({
        color: new Color(STONE_MATERIALS[stoneType]?.color || '#FFFFFF'),
        metalness: 0,
        roughness: 0,
        transmission: STONE_MATERIALS[stoneType]?.transmission || 1,
        thickness: 2,
        ior: STONE_MATERIALS[stoneType]?.ior || 2.42,
        envMapIntensity: 2,
        clearcoat: 1,
        clearcoatRoughness: 0,
        side: DoubleSide,
      }) : null,
    };
  }, [currentMetal, currentPurity, stoneType, stoneQuality]);

  // Load GLTF model
  const { scene: gltfScene, animations } = useGLTF(modelUrl || '/models/ring.glb', dracoUrl);

  useEffect(() => {
    scopeRef.current = createScope();
    return () => scopeRef.current?.revert();
  }, []);

  // Initialize model
  useEffect(() => {
    if (!groupRef.current || !gltfScene) return;

    const group = groupRef.current;
    const model = gltfScene.clone(true);

    // Apply materials to model
    model.traverse((child) => {
      if (child instanceof Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        const name = child.name.toLowerCase();
        if (name.includes('stone') || name.includes('diamond') || name.includes('gem')) {
          if (materials.stone) child.material = materials.stone;
        } else if (name.includes('band') || name.includes('ring') || name.includes('metal') || name.includes('gold') || name.includes('platinum')) {
          child.material = materials.metal;
        } else {
          // Default to metal material
          child.material = materials.metal;
        }
      }
    });

    group.add(model);
    setIsLoaded(true);
    onModelLoad?.(model);

    // Play animations if any
    if (animations.length > 0) {
      const mixer = new AnimationMixer(model);
      animations.forEach(clip => {
        const action = mixer.clipAction(clip);
        action.play();
      });
      
      // Store mixer for animation updates
      (group as any).mixer = mixer;
    }
  }, [gltfScene, materials]);

  // Animation loop
  useFrame(({ clock }) => {
    const delta = clock.getDelta();
    
    // Auto rotate
    if (autoRotate && groupRef.current && !isLoaded) {
      groupRef.current.rotation.y += delta * 0.15;
    }
    
    // Play animations
    if (groupRef.current && (groupRef.current as any).mixer) {
      (groupRef.current as any).mixer.update(delta);
    }
  });

  // Handle metal/purity changes with animation
  useEffect(() => {
    if (!scopeRef.current) return;
    
    // Animate metal color transition
    // This would require accessing the material and animating its color
    // For now, we just update the state
  }, [currentMetal, currentPurity]);

  if (hasError) {
    return (
      <div className={cn('flex items-center justify-center p-8 bg-muted rounded-2xl', className)}>
        <div className="text-center">
          <svg className="w-12 h-12 mx-auto mb-4 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3h13.856c1.54 0 2.502-1.667 1.732-3z" />
          </svg>
          <p className="text-body text-muted-foreground">Failed to load 3D model</p>
          <button 
            onClick={() => { setHasError(false); setIsLoaded(false); }}
            className="mt-4 btn-outline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative w-full aspect-square bg-muted rounded-2xl overflow-hidden', className)}>
      <Canvas
        camera={{ position: [0, 0, 3], fov: 35 }}
        gl={{ 
          antialias: true, 
          alpha: true, 
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
          gl.outputColorSpace = sRGBColorSpace;
        }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        {/* Environment */}
        <Environment 
          preset={hdriUrl ? undefined : 'studio'} 
          background={false} 
          ground={false}
        >
          {hdriUrl && <Environment map={hdriUrl} background={false} />}
        </Environment>

        {/* Lighting */}
        <directionalLight
          position={[5, 10, 5]}
          intensity={2.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={20}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0001}
        />
        <directionalLight position={[-5, 5, -5]} intensity={1.5} color="#FFF8E0" />
        <directionalLight position={[0, 5, -5]} intensity={1} color="#F3E2A9" />
        <spotLight
          position={[0, 15, 0]}
          target={[0, 0, 0]}
          angle={Math.PI / 6}
          penumbra={0.5}
          decay={1.5}
          intensity={3}
          color="#FFFFFF"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[3, 3, 3]} intensity={1} color="#C9A24B" decay={2} />
        <pointLight position={[-3, 2, -3]} intensity={0.8} color="#B76E79" decay={2} />

        {/* Model */}
        <group ref={groupRef} dispose={null}>
          <Suspense fallback={<ModelLoading />}>
            <primitive object={gltfScene?.clone(true)} />
          </Suspense>
        </group>

        {/* Contact Shadow */}
        <ContactShadows
          position={[0, -0.5, 0]}
          opacity={0.3}
          scale={3}
          blur={2}
          far={5}
        />

        {/* Post Processing */}
        <Effects multisampling={4}>
          <Bloom intensity={0.2} luminanceThreshold={0.8} luminanceSmoothing={0.02} mipmapBlur />
          <Vignette intensity={0.15} smoothness={0.5} color="#0B0B0D" />
          <DepthOfField focusDistance={3} focalLength={0.035} bokehScale={2} aperture={0.1} />
        </Effects>
      </Canvas>

      {/* Loading Overlay */}
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/50 z-10">
          <div className="text-center">
            <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-body-sm text-muted-foreground">Loading 3D model...</p>
          </div>
        </div>
      )}

      {/* AR Button */}
      {enableAr && (
        <model-viewer
          src={modelUrl || '/models/ring.glb'}
          ios-src={modelUrl || '/models/ring.usdz'}
          alt={mockProduct.name}
          ar
          ar-modes="webxr scene-viewer quick-look"
          camera-controls
          auto-rotate={autoRotate}
          shadow-intensity="1"
          exposure="1.2"
          tone-mapping="aces"
          style={{ 
            position: 'absolute', 
            bottom: '20px', 
            right: '20px', 
            width: '60px', 
            height: '60px',
            zIndex: 10,
          }}
          poster=""
        >
          <div slot="ar-button" className="btn-gold btn-sm">
            <span>AR</span>
          </div>
        </model-viewer>
      )}
    </div>
  );
}

function ModelLoading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-body-sm text-muted-foreground">Loading 3D model...</p>
      </div>
    </div>
  );
}

// Export the main component with proper types
export function ProductViewer(props: ProductViewerProps) {
  return <ProductViewerComponent {...props} />;
}

export default ProductViewer;