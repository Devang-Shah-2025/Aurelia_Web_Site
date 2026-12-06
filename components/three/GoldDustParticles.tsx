'use client';

import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  Points, 
  BufferGeometry, 
  BufferAttribute, 
  PointsMaterial, 
  AdditiveBlending,
  Color,
  Vector3,
  Clock,
} from 'three';
import { cn } from '@/lib/utils';

// ============================================
// Types
// ============================================

interface GoldDustParticlesProps {
  count?: number;
  spread?: number;
  speed?: number;
  size?: number;
  colors?: string[];
  className?: string;
  blending?: 'additive' | 'normal';
  opacity?: number;
}

// ============================================
// Particle System
// ============================================

interface ParticleData {
  position: Vector3;
  velocity: Vector3;
  acceleration: Vector3;
  size: number;
  color: Color;
  opacity: number;
  life: number;
  maxLife: number;
  rotation: number;
  rotationSpeed: number;
}

function GoldDustSystem({
  count = 200,
  spread = 3,
  speed = 0.5,
  size = 0.05,
  colors = ['#C9A24B', '#F3E2A9', '#FFF8E0', '#FFFFFF'],
  blending = 'additive',
  opacity = 0.8,
}: GoldDustParticlesProps) {
  const pointsRef = useRef<Points>(null);
  const clock = useMemo(() => new Clock(), []);
  const particlesRef = useRef<ParticleData[]>([]);
  const geometryRef = useRef<BufferGeometry>(null);
  const materialRef = useRef<PointsMaterial>(null);

  // Initialize particles
  useEffect(() => {
    if (!pointsRef.current) return;

    const particles: ParticleData[] = [];
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colorArray = new Float32Array(count * 3);
    const alphaArray = new Float32Array(count);
    const rotationArray = new Float32Array(count);

    const colorOptions = colors.map(c => new Color(c));

    for (let i = 0; i < count; i++) {
      // Spherical distribution
      const radius = spread * (0.3 + Math.random() * 0.7);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) + spread * 0.3;
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const particleSize = size * (0.5 + Math.random() * 1.5);
      sizes[i] = particleSize;

      const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
      colorArray[i * 3] = color.r;
      colorArray[i * 3 + 1] = color.g;
      colorArray[i * 3 + 2] = color.b;

      alphaArray[i] = opacity * (0.3 + Math.random() * 0.7);
      rotationArray[i] = Math.random() * Math.PI * 2;

      // Particle physics data
      particles.push({
        position: new Vector3(x, y, z),
        velocity: new Vector3(
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.01
        ),
        acceleration: new Vector3(0, -0.0001, 0), // Gentle gravity
        size: particleSize,
        color,
        opacity: alphaArray[i],
        life: Math.random() * 100,
        maxLife: 100 + Math.random() * 200,
        rotation: rotationArray[i],
        rotationSpeed: (Math.random() - 0.5) * 0.02,
      });
    }

    particlesRef.current = particles;

    // Create geometry
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('size', new BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new BufferAttribute(colorArray, 3));
    geometry.setAttribute('alpha', new BufferAttribute(alphaArray, 1));
    geometry.setAttribute('rotation', new BufferAttribute(rotationArray, 1));
    geometryRef.current = geometry;

    // Create material
    const material = new PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      sizeAttenuation: true,
      depthWrite: false,
      blending: blending === 'additive' ? AdditiveBlending : 0,
    });
    materialRef.current = material;

    pointsRef.current.geometry = geometry;
    pointsRef.current.material = material;
  }, [count, spread, size, colors, blending, opacity]);

  // Animation loop
  useFrame((state, delta) => {
    if (!pointsRef.current || !geometryRef.current) return;

    const positions = geometryRef.current.attributes.position.array;
    const alphaArray = geometryRef.current.attributes.alpha.array;
    const rotationArray = geometryRef.current.attributes.rotation.array;
    const sizeArray = geometryRef.current.attributes.size.array;
    const time = clock.getElapsedTime();

    particlesRef.current.forEach((particle, i) => {
      // Update physics
      particle.velocity.add(particle.acceleration.clone().multiplyScalar(delta));
      particle.position.add(particle.velocity.clone().multiplyScalar(delta));

      // Boundary check - respawn if too far
      const distance = particle.position.length();
      if (distance > spread * 1.5 || particle.position.y < -spread) {
        // Respawn at top
        const radius = spread * 0.3;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        
        particle.position.set(
          radius * Math.sin(phi) * Math.cos(theta),
          spread + Math.random() * spread * 0.5,
          radius * Math.cos(phi)
        );
        particle.velocity.set(
          (Math.random() - 0.5) * 0.01,
          -Math.random() * 0.01,
          (Math.random() - 0.5) * 0.01
        );
        particle.life = 0;
      }

      // Gentle swirl motion
      const swirlStrength = 0.0005;
      const swirlX = -particle.position.z * swirlStrength;
      const swirlZ = particle.position.x * swirlStrength;
      particle.velocity.x += swirlX;
      particle.velocity.z += swirlZ;

      // Brownian motion
      particle.velocity.x += (Math.random() - 0.5) * 0.0001;
      particle.velocity.y += (Math.random() - 0.5) * 0.0001;
      particle.velocity.z += (Math.random() - 0.5) * 0.0001;

      // Damping
      particle.velocity.multiplyScalar(0.995);

      // Update arrays
      positions[i * 3] = particle.position.x;
      positions[i * 3 + 1] = particle.position.y;
      positions[i * 3 + 2] = particle.position.z;

      // Fade in/out based on life
      const lifeRatio = particle.life / particle.maxLife;
      if (lifeRatio < 0.1) {
        alphaArray[i] = particle.opacity * (lifeRatio / 0.1);
      } else if (lifeRatio > 0.9) {
        alphaArray[i] = particle.opacity * ((1 - lifeRatio) / 0.1);
      } else {
        alphaArray[i] = particle.opacity;
      }

      // Rotation
      particle.rotation += particle.rotationSpeed;
      rotationArray[i] = particle.rotation;

      // Size pulse
      const pulseScale = 1 + Math.sin(time * 2 + i) * 0.1;
      sizeArray[i] = particle.size * pulseScale;

      particle.life++;
    });

    geometryRef.current.attributes.position.needsUpdate = true;
    geometryRef.current.attributes.alpha.needsUpdate = true;
    geometryRef.current.attributes.rotation.needsUpdate = true;
    geometryRef.current.attributes.size.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} />
  );
}

// ============================================
// Caustic Light Particles (for underwater/ring effect)
// ============================================

interface CausticParticleProps {
  count?: number;
  radius?: number;
  height?: number;
  color?: string;
  intensity?: number;
}

function CausticParticles({ 
  count = 50, 
  radius = 2, 
  height = 0.5, 
  color = '#C9A24B',
  intensity = 1,
}: CausticParticleProps) {
  const pointsRef = useRef<Points>(null);
  const clock = useMemo(() => new Clock(), []);
  const geometryRef = useRef<BufferGeometry>(null);

  useEffect(() => {
    if (!pointsRef.current) return;

    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colorArray = new Float32Array(count * 3);
    const alphas = new Float32Array(count);

    const causticColor = new Color(color);

    for (let i = 0; i < count; i++) {
      const r = radius * Math.sqrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * height;

      positions[i * 3] = r * Math.cos(theta);
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = r * Math.sin(theta);

      sizes[i] = (0.1 + Math.random() * 0.3) * intensity;
      
      colorArray[i * 3] = causticColor.r;
      colorArray[i * 3 + 1] = causticColor.g;
      colorArray[i * 3 + 2] = causticColor.b;

      alphas[i] = (0.2 + Math.random() * 0.4) * intensity;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('size', new BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new BufferAttribute(colorArray, 3));
    geometry.setAttribute('alpha', new BufferAttribute(alphas, 1));
    geometryRef.current = geometry;

    const material = new PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      sizeAttenuation: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    pointsRef.current.geometry = geometry;
    pointsRef.current.material = material;
  }, [count, radius, height, color, intensity]);

  useFrame(() => {
    if (!geometryRef.current) return;

    const positions = geometryRef.current.attributes.position.array;
    const alphas = geometryRef.current.attributes.alpha.array;
    const sizes = geometryRef.current.attributes.size.array;
    const time = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      // Rotate around center
      const x = positions[i * 3];
      const z = positions[i * 3 + 2];
      const r = Math.sqrt(x * x + z * z);
      const angle = Math.atan2(z, x) + 0.0005 * (i % 3 + 1);
      
      positions[i * 3] = r * Math.cos(angle);
      positions[i * 3 + 2] = r * Math.sin(angle);

      // Pulse
      const pulse = Math.sin(time * 3 + i * 0.5) * 0.5 + 0.5;
      alphas[i] = (0.1 + pulse * 0.3) * intensity;
      sizes[i] = (0.1 + pulse * 0.2) * intensity;
    }

    geometryRef.current.attributes.position.needsUpdate = true;
    geometryRef.current.attributes.alpha.needsUpdate = true;
    geometryRef.current.attributes.size.needsUpdate = true;
  });

  return <points ref={pointsRef} />;
}

// ============================================
// Sparkle Burst (for interactions)
// ============================================

interface SparkleBurstProps {
  position?: [number, number, number];
  count?: number;
  duration?: number;
  color?: string;
  size?: number;
  onComplete?: () => void;
}

function SparkleBurst({ 
  position = [0, 0, 0], 
  count = 30, 
  duration = 1000,
  color = '#C9A24B',
  size = 0.1,
  onComplete,
}: SparkleBurstProps) {
  const pointsRef = useRef<Points>(null);
  const geometryRef = useRef<BufferGeometry>(null);
  const startTime = useRef<number>(Date.now());
  const clock = useMemo(() => new Clock(), []);

  useEffect(() => {
    if (!pointsRef.current) return;

    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colorArray = new Float32Array(count * 3);
    const alphas = new Float32Array(count);
    const rotations = new Float32Array(count);

    const sparkleColor = new Color(color);

    for (let i = 0; i < count; i++) {
      // Start at center
      positions[i * 3] = position[0];
      positions[i * 3 + 1] = position[1];
      positions[i * 3 + 2] = position[2];

      // Random velocity outward
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 0.5 + Math.random() * 1.5;

      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      velocities[i * 3 + 2] = Math.cos(phi) * speed;

      sizes[i] = size * (0.5 + Math.random());
      
      colorArray[i * 3] = sparkleColor.r;
      colorArray[i * 3 + 1] = sparkleColor.g;
      colorArray[i * 3 + 2] = sparkleColor.b;

      alphas[i] = 1;
      rotations[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new BufferAttribute(velocities, 3));
    geometry.setAttribute('size', new BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new BufferAttribute(colorArray, 3));
    geometry.setAttribute('alpha', new BufferAttribute(alphas, 1));
    geometry.setAttribute('rotation', new BufferAttribute(rotations, 1));
    geometryRef.current = geometry;

    const material = new PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      sizeAttenuation: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    pointsRef.current.geometry = geometry;
    pointsRef.current.material = material;

    // Cleanup after duration
    const timer = setTimeout(() => {
      if (pointsRef.current) {
        pointsRef.current.geometry.dispose();
        pointsRef.current.material.dispose();
        pointsRef.current.removeFromParent();
      }
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [position, count, duration, color, size, onComplete]);

  useFrame((state, delta) => {
    if (!geometryRef.current) return;

    const positions = geometryRef.current.attributes.position.array;
    const velocities = geometryRef.current.attributes.velocity.array;
    const alphas = geometryRef.current.attributes.alpha.array;
    const sizes = geometryRef.current.attributes.size.array;
    const rotations = geometryRef.current.attributes.rotation.array;
    const elapsed = (Date.now() - startTime.current) / duration;

    if (elapsed >= 1) return;

    for (let i = 0; i < count; i++) {
      // Update position
      positions[i * 3] += velocities[i * 3] * delta * 60;
      positions[i * 3 + 1] += velocities[i * 3 + 1] * delta * 60;
      positions[i * 3 + 2] += velocities[i * 3 + 2] * delta * 60;

      // Gravity
      velocities[i * 3 + 1] -= 0.01 * delta * 60;

      // Fade out
      alphas[i] = 1 - elapsed;

      // Shrink
      sizes[i] *= 0.99;

      // Rotate
      rotations[i] += 0.1;
    }

    geometryRef.current.attributes.position.needsUpdate = true;
    geometryRef.current.attributes.alpha.needsUpdate = true;
    geometryRef.current.attributes.size.needsUpdate = true;
    geometryRef.current.attributes.rotation.needsUpdate = true;
  });

  return <points ref={pointsRef} />;
}

// ============================================
// Main Export Component
// ============================================

export function GoldDustParticles({
  count = 200,
  spread = 3,
  speed = 0.5,
  size = 0.05,
  colors = ['#C9A24B', '#F3E2A9', '#FFF8E0', '#FFFFFF'],
  className,
  blending = 'additive',
  opacity = 0.8,
}: GoldDustParticlesProps) {
  return (
    <div className={cn('absolute inset-0 w-full h-full', className)} aria-hidden="true">
      <Canvas
        camera={{ position: [0, spread * 0.5, spread * 1.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <GoldDustSystem
          count={count}
          spread={spread}
          speed={speed}
          size={size}
          colors={colors}
          blending={blending}
          opacity={opacity}
        />
      </Canvas>
    </div>
  );
}

// Export sub-components for advanced usage
export { CausticParticles, SparkleBurst };
export default GoldDustParticles;