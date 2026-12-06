#!/usr/bin/env tsx

/**
 * Placeholder Asset Generator
 * Generates placeholder GLB models, textures, and HDRIs for development
 * when real assets are not available
 */

import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

// ============================================
// GLB Model Generator (Minimal valid GLB)
// ============================================

function generateMinimalGLB(name: string): Buffer {
  // Minimal GLB header + JSON chunk + BIN chunk
  // This creates a valid but empty GLB file
  
  const json = {
    asset: { version: "2.0", generator: "AURELIA Placeholder Generator" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{
      primitives: [{
        attributes: { POSITION: 0 },
        mode: 4
      }]
    }],
    accessors: [{
      bufferView: 0,
      componentType: 5126,
      count: 3,
      type: "VEC3",
      max: [0.5, 0.5, 0.5],
      min: [-0.5, -0.5, -0.5]
    }],
    bufferViews: [{
      buffer: 0,
      byteLength: 36,
      byteOffset: 0,
      target: 34962
    }],
    buffers: [{ byteLength: 36 }]
  };

  const jsonString = JSON.stringify(json);
  const jsonBuffer = Buffer.from(jsonString);
  const binBuffer = Buffer.alloc(36); // 3 vertices * 3 floats * 4 bytes
  
  // Write triangle vertices
  const view = new DataView(binBuffer.buffer);
  view.setFloat32(0, -0.5, true);  view.setFloat32(4, -0.5, true);  view.setFloat32(8, 0, true);
  view.setFloat32(12, 0.5, true);  view.setFloat32(16, -0.5, true); view.setFloat32(20, 0, true);
  view.setFloat32(24, 0, true);    view.setFloat32(28, 0.5, true);  view.setFloat32(32, 0, true);

  // GLB container
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546C67, 0); // "glTF"
  header.writeUInt32LE(2, 4); // version
  header.writeUInt32LE(12 + 8 + jsonBuffer.length + 8 + binBuffer.length, 8); // total length

  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(jsonBuffer.length, 0);
  jsonChunkHeader.writeUInt32LE(0x4E4F534A, 4); // "JSON"

  const binChunkHeader = Buffer.alloc(8);
  binChunkHeader.writeUInt32LE(binBuffer.length, 0);
  binChunkHeader.writeUInt32LE(0x004E4942, 4); // "BIN"

  return Buffer.concat([header, jsonChunkHeader, jsonBuffer, binChunkHeader, binBuffer]);
}

// ============================================
// Texture Generators
// ============================================

function generatePlaceholderTexture(width: number, height: number, color: string): Buffer {
  // Generate a simple PNG with solid color
  // For production, use a proper PNG library like 'pngjs'
  // This is a minimal placeholder
  
  const canvas = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${color}"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="24" font-family="Arial">
    ${width}x${height}
  </text>
</svg>`;
  
  return Buffer.from(canvas);
}

function generateCheckerboardTexture(width: number, height: number, size: number = 32): Buffer {
  const canvas = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="checker" width="${size * 2}" height="${size * 2}" patternUnits="userSpaceOnUse">
      <rect x="0" y="0" width="${size}" height="${size}" fill="#CCCCCC"/>
      <rect x="${size}" y="0" width="${size}" height="${size}" fill="#999999"/>
      <rect x="0" y="${size}" width="${size}" height="${size}" fill="#999999"/>
      <rect x="${size}" y="${size}" width="${size}" height="${size}" fill="#CCCCCC"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#checker)"/>
</svg>`;
  
  return Buffer.from(canvas);
}

// ============================================
// HDRI Placeholder Generator
// ============================================

function generatePlaceholderHDRI(width: number, height: number): Buffer {
  // Generate a simple gradient HDRI placeholder
  // Real HDRIs should be downloaded from Poly Haven
  
  const svg = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#87CEEB"/>
      <stop offset="50%" stop-color="#E0F4FF"/>
      <stop offset="100%" stop-color="#FFF8E0"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#sky)"/>
  <circle cx="80%" cy="20%" r="15%" fill="#FFD700" opacity="0.9"/>
  <text x="50%" y="90%" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="24" font-family="Arial" opacity="0.7">
    Placeholder HDRI - Replace with Poly Haven HDRI
  </text>
</svg>`;
  
  return Buffer.from(svg);
}

// ============================================
// Main Generation Function
// ============================================

async function generatePlaceholders() {
  const baseDir = join(process.cwd(), 'public');
  const dirs = {
    models: join(baseDir, 'models'),
    textures: join(baseDir, 'textures'),
    hdris: join(baseDir, 'hdris'),
  };

  // Create directories
  Object.values(dirs).forEach(dir => {
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
      console.log(`Created directory: ${dir}`);
    }
  });

  // Generate placeholder models
  console.log('Generating placeholder models...');
  const modelTypes = [
    'ring', 'necklace', 'earrings', 'bracelet', 'pendant', 
    'bangle', 'chain', 'watch', 'cufflinks', 'brooch'
  ];

  for (const type of modelTypes) {
    const glb = generateMinimalGLB(type);
    const filepath = join(dirs.models, `${type}.glb`);
    writeFileSync(filepath, glb);
    console.log(`  Generated: ${filepath}`);
  }

  // Generate placeholder textures
  console.log('\nGenerating placeholder textures...');
  const textureTypes = [
    { name: 'gold', color: '#C9A24B' },
    { name: 'white-gold', color: '#E8E8F0' },
    { name: 'rose-gold', color: '#B76E79' },
    { name: 'platinum', color: '#E5E4E2' },
    { name: 'silver', color: '#C0C0C0' },
    { name: 'diamond', color: '#FFFFFF' },
    { name: 'ruby', color: '#FF0000' },
    { name: 'emerald', color: '#00FF00' },
    { name: 'sapphire', color: '#0000FF' },
    { name: 'pearl', color: '#F8F8FF' },
  ];

  for (const { name, color } of textureTypes) {
    // Base color texture
    const baseTexture = generatePlaceholderTexture(512, 512, color);
    writeFileSync(join(dirs.textures, `${name}_base.png`), baseTexture);
    
    // Roughness texture
    const roughTexture = generatePlaceholderTexture(512, 512, '#808080');
    writeFileSync(join(dirs.textures, `${name}_roughness.png`), roughTexture);
    
    // Normal map placeholder
    const normalTexture = generatePlaceholderTexture(512, 512, '#8080FF');
    writeFileSync(join(dirs.textures, `${name}_normal.png`), normalTexture);
    
    console.log(`  Generated textures for: ${name}`);
  }

  // Generate checkerboard for UV verification
  const checkerTexture = generateCheckerboardTexture(1024, 1024, 64);
  writeFileSync(join(dirs.textures, 'checkerboard.png'), checkerTexture);
  console.log('  Generated: checkerboard.png');

  // Generate placeholder HDRIs
  console.log('\nGenerating placeholder HDRIs...');
  const hdriTypes = ['studio', 'outdoor', 'showroom'];
  
  for (const type of hdriTypes) {
    const hdri = generatePlaceholderHDRI(2048, 1024);
    const filepath = join(dirs.hdris, `${type}.hdr`);
    // Note: This creates SVG, not real HDR. Real HDRIs should be downloaded.
    writeFileSync(filepath.replace('.hdr', '.svg'), hdri);
    console.log(`  Generated: ${type}.svg (placeholder)`);
  }

  // Generate asset manifest
  console.log('\nGenerating asset manifest...');
  const manifest = {
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    models: modelTypes.map(t => `${t}.glb`),
    textures: textureTypes.flatMap(t => [
      `${t.name}_base.png`,
      `${t.name}_roughness.png`,
      `${t.name}_normal.png`,
    ]).concat('checkerboard.png'),
    hdris: hdriTypes.map(t => `${t}.hdr`),
    note: 'These are placeholder assets. Replace with real assets from Poly Haven, Sketchfab, etc.'
  };
  
  writeFileSync(
    join(baseDir, 'assets-manifest.json'),
    JSON.stringify(manifest, null, 2)
  );

  console.log('\n✅ Placeholder generation complete!');
  console.log(`\nAsset directories:`);
  console.log(`  Models: ${dirs.models}`);
  console.log(`  Textures: ${dirs.textures}`);
  console.log(`  HDRIs: ${dirs.hdris}`);
  console.log(`\nManifest: ${join(baseDir, 'assets-manifest.json')}`);
  
  console.log('\n📋 Next Steps:');
  console.log('1. Download real HDRIs from https://polyhaven.com/hdris');
  console.log('2. Download real textures from https://polyhaven.com/textures');
  console.log('3. Download 3D models from https://github.com/khronosgroup/gltf-sample-models');
  console.log('4. Replace placeholder files with real assets');
  console.log('5. Run `npm run build` to verify assets load correctly');
}

// Run if executed directly
if (require.main === module) {
  generatePlaceholders().catch(console.error);
}

export { generatePlaceholders, generateMinimalGLB, generatePlaceholderTexture, generatePlaceholderHDRI };