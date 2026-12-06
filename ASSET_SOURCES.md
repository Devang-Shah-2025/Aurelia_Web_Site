# AURELIA JEWELS - Asset Sources & Licenses

This document tracks all third-party assets used in the project, their sources, and licenses.

## 🎨 3D Models

### Khronos Group glTF Sample Models
- **Source**: https://github.com/khronosgroup/gltf-sample-models
- **License**: Various (mostly CC0, MIT, Apache 2.0)
- **Models Used**:
  - `DamagedHelmet` - Reference for PBR materials
  - `FlightHelmet` - Reference for complex geometry
  - `Sponza` - Reference for environment lighting
- **Usage**: Reference implementations for material setup, not directly in production

### Sketchfab CC0 Models
- **Source**: https://sketchfab.com/feed?type=models&license=CC0
- **License**: CC0 (Public Domain)
- **Models to Source**:
  - Diamond ring (multiple variations)
  - Gold necklace chains
  - Gemstone cuts (round, princess, oval, pear, emerald, cushion)
  - Earring studs and hoops
  - Bangle bracelets
- **Search Terms**: "jewelry", "ring", "necklace", "diamond", "gold", "gemstone"
- **Usage**: Production-ready models for product viewer

### Custom Procedural Models
- **Source**: Generated in-house using Three.js
- **License**: Proprietary (AURELIA JEWELS)
- **Models**: Basic ring, solitaire, band, stud earring geometries
- **Location**: `/public/models/procedural/`

## 🖼️ Textures & Materials

### Poly Haven Textures
- **Source**: https://polyhaven.com/textures
- **License**: CC0 (Public Domain)
- **Textures Needed**:
  - **Metals**: Gold (yellow, white, rose), Platinum, Silver, Copper
    - Base Color, Roughness, Normal, Metalness maps
  - **Gemstones**: Diamond, Ruby, Sapphire, Emerald, Pearl
    - Base Color, Roughness, Normal, Transmission/Opacity maps
  - **Organic**: Leather, Velvet, Silk, Wood (for displays)
- **Resolution**: 2K (2048x2048) for production, 1K for mobile
- **Format**: KTX2 with Basis Universal compression

### AmbientCG Textures
- **Source**: https://ambientcg.com
- **License**: CC0 (Public Domain)
- **Additional Textures**:
  - Fabric textures for velvet display cases
  - Wood textures for furniture
  - Marble/stone for flooring
  - Concrete for architectural elements

### Custom Metal Textures
- **Source**: Generated in-house
- **License**: Proprietary (AURELIA JEWELS)
- **Created**: Procedural gold shaders with anisotropic highlights
- **Parameters**: Roughness 0.05-0.2, Metalness 0.9-1.0, Anisotropy 0.3-0.5

## 🌅 HDRI Environments

### Poly Haven HDRIs
- **Source**: https://polyhaven.com/hdris
- **License**: CC0 (Public Domain)
- **HDRIs Needed**:
  - **Studio**: `studio_small_09_1k.hdr` - Clean studio lighting
  - **Outdoor**: `venice_sunset_1k.hdr` - Warm golden hour
  - **Showroom**: `atelier_1k.hdr` - Soft indoor lighting
  - **Luxury**: `royal_esplanade_1k.hdr` - Grand architectural
- **Resolution**: 1K for mobile, 2K/4K for desktop
- **Format**: .hdr (Radiance) or .exr (OpenEXR)

### Custom HDRI
- **Source**: Captured in-house or commissioned
- **License**: Proprietary
- **Usage**: Brand-specific lighting moods

## 💎 Gemstone Assets

### Reference Data (No 3D Assets)
- **GIA Diamond Grading**: Public reference data
- **Gemological Institute of America**: Educational resources
- **Usage**: Accurate color, clarity, cut representations in shaders

### Custom Gemstone Shaders
- **Source**: In-house development
- **License**: Proprietary
- **Features**:
  - Diamond: Full dispersion, brilliance, fire simulation
  - Colored stones: Pleochroism, absorption spectra
  - Pearl: Orient, overtone, luster simulation

## 🏗️ Architectural Assets

### Showroom Models
- **Source**: In-house procedural generation
- **License**: Proprietary
- **Elements**: Walls, floors, display cases, lighting fixtures, furniture
- **Format**: GLB with Draco compression

### Furniture & Fixtures
- **Source**: 
  - Sketchfab CC0 (display cases, pedestals)
  - Custom modeled (chairs, sofas, counters)
- **License**: CC0 / Proprietary mix

## 📥 Download Checklist

### Priority 1 (Core Features)
- [ ] **HDRIs** (3-4 from Poly Haven)
  - [ ] `studio_small_09_2k.hdr`
  - [ ] `venice_sunset_2k.hdr`
  - [ ] `atelier_2k.hdr`
  - [ ] `royal_esplanade_2k.hdr`

- [ ] **Metal Textures** (Poly Haven)
  - [ ] Gold (yellow) - basecolor, roughness, normal, metalness
  - [ ] Gold (white) - basecolor, roughness, normal, metalness
  - [ ] Gold (rose) - basecolor, roughness, normal, metalness
  - [ ] Platinum - basecolor, roughness, normal, metalness
  - [ ] Silver - basecolor, roughness, normal, metalness

- [ ] **Gemstone Textures**
  - [ ] Diamond - basecolor, roughness, normal, transmission
  - [ ] Ruby - basecolor, roughness, normal
  - [ ] Blue Sapphire - basecolor, roughness, normal
  - [ ] Emerald - basecolor, roughness, normal
  - [ ] Pearl - basecolor, roughness, normal, opacity

- [ ] **3D Jewelry Models** (Sketchfab CC0)
  - [ ] Solitaire ring (4-6 variations)
  - [ ] Halo ring (2-3 variations)
  - [ ] Three-stone ring
  - [ ] Tennis bracelet
  - [ ] Pendant necklace
  - [ ] Stud earrings
  - [ ] Hoop earrings
  - [ ] Chain necklace
  - [ ] Bangle bracelet
  - [ ] Signet ring

### Priority 2 (Enhanced Features)
- [ ] **Display Case Models**
- [ ] **Furniture Models** (velvet cushions, chairs, counters)
- [ ] **Architectural Elements** (columns, arches, moldings)
- [ ] **Fabric Textures** (velvet, silk, leather)
- [ ] **Additional HDRIs** (night, overcast, sunrise)

### Priority 3 (Polish)
- [ ] **Animated Models** (rotating rings, opening boxes)
- [ ] **Particle Effects** (gold dust, sparkles)
- [ ] **UI Icons** (custom gold-themed icon set)

## 📁 Asset Organization

```
/public
├── models/
│   ├── jewelry/           # Product models (.glb)
│   ├── procedural/        # Generated models
│   ├── architecture/      # Showroom elements
│   └── furniture/         # Display cases, furniture
├── textures/
│   ├── metals/            # Metal PBR sets
│   ├── gemstones/         # Gemstone PBR sets
│   ├── fabrics/           # Velvet, silk, leather
│   ├── architectural/     # Wood, stone, marble
│   └── checkerboard.png   # UV verification
├── hdris/
│   ├── studio.hdr
│   ├── outdoor.hdr
│   ├── showroom.hdr
│   └── luxury.hdr
└── assets-manifest.json   # Asset registry
```

## ⚖️ License Compliance

### CC0 Assets (Public Domain)
- No attribution required
- Can be modified and used commercially
- No warranty provided

### Attribution (If Required)
For any assets requiring attribution, maintain in:
- `/CREDITS.md` file
- In-app credits page
- Build-time manifest

### Proprietary Assets
- Custom shaders, procedural models, brand-specific assets
- Full ownership by AURELIA JEWELS
- Not for redistribution

## 🔄 Asset Pipeline

### Development
```bash
# Generate placeholders
npm run assets:generate

# Download real assets (manual)
# Place in /public/{models,textures,hdris}/

# Build with asset optimization
npm run build
```

### Production Build
1. Models: Draco compression + Meshopt
2. Textures: KTX2/Basis Universal transcoding
3. HDRIs: RGBE or RGBM encoding
4. Manifest generation for CDN caching

## 📝 Asset Manifest Format

```json
{
  "version": "1.0.0",
  "generatedAt": "2024-01-15T10:30:00Z",
  "models": [
    { "name": "solitaire-ring", "file": "solitaire-ring.glb", "size": 245760, "draco": true, "lod": [0, 1, 2] }
  ],
  "textures": [
    { "name": "gold-yellow", "files": ["basecolor.ktx2", "roughness.ktx2", "normal.ktx2", "metalness.ktx2"], "resolution": 2048 }
  ],
  "hdris": [
    { "name": "studio", "file": "studio.hdr", "resolution": 2048, "format": "rgbe" }
  ]
}
```

## 🔗 Quick Links

| Resource | URL | License |
|----------|-----|---------|
| Poly Haven HDRIs | https://polyhaven.com/hdris | CC0 |
| Poly Haven Textures | https://polyhaven.com/textures | CC0 |
| Khronos glTF Samples | https://github.com/khronosgroup/gltf-sample-models | Various |
| Sketchfab CC0 | https://sketchfab.com/feed?type=models&license=CC0 | CC0 |
| AmbientCG | https://ambientcg.com | CC0 |
| GIA Education | https://www.gia.edu/education | Educational |
| Three.js Examples | https://threejs.org/examples/ | MIT |
| React Three Fiber | https://docs.pmnd.rs/react-three-fiber | MIT |

## 📋 Verification Checklist

Before production deployment:
- [ ] All assets have valid licenses documented
- [ ] No copyrighted assets used without permission
- [ ] Attribution provided where required
- [ ] Asset manifest generated and versioned
- [ ] CDN cache headers configured
- [ ] Fallback assets for offline/low-bandwidth
- [ ] Asset sizes within performance budgets
- [ ] LOD models for all 3D assets
- [ ] Compressed textures (KTX2) for all materials
- [ ] Draco-compressed models with Meshopt optimization