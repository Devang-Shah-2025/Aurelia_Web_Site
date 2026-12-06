#!/usr/bin/env tsx

/**
 * Phase 2 Verification Script
 * Verifies that all Phase 2 components are properly created and integrated
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const PROJECT_ROOT = process.cwd();

const REQUIRED_FILES = [
  // Phase 2 Core Components
  'components/layout/MainLayout.tsx',
  'components/layout/Preloader.tsx',
  'components/layout/CustomCursor.tsx',
  'components/layout/PageTransition.tsx',
  
  // Homepage Sections
  'components/home/FeaturedCollections.tsx',
  'components/home/TrendingProducts.tsx',
  'components/home/CraftsmanshipSection.tsx',
  'components/home/Testimonials.tsx',
  'components/home/InstagramFeed.tsx',
  'components/home/Newsletter.tsx',
  'components/home/index.ts',
  
  // Animation Toolkit
  'animations/anime-toolkit.ts',
  
  // Updated Layout
  'app/layout.tsx',
  'app/page.tsx',
  
  // Config
  'config/brand.ts',
  
  // Design System
  'app/globals.css',
  'tailwind.config.ts',
];

const REQUIRED_IMPORTS = {
  'components/home/Newsletter.tsx': ['brandConfig'],
  'components/home/InstagramFeed.tsx': ['brandConfig'],
  'app/page.tsx': ['brandConfig'],
};

function checkFileExists(filePath: string): boolean {
  const fullPath = join(PROJECT_ROOT, filePath);
  return existsSync(fullPath);
}

function checkImports(filePath: string, requiredImports: string[]): { missing: string[]; found: string[] } {
  const fullPath = join(PROJECT_ROOT, filePath);
  if (!existsSync(fullPath)) {
    return { missing: requiredImports, found: [] };
  }
  
  const content = readFileSync(fullPath, 'utf-8');
  const missing: string[] = [];
  const found: string[] = [];
  
  for (const imp of requiredImports) {
    if (content.includes(imp)) {
      found.push(imp);
    } else {
      missing.push(imp);
    }
  }
  
  return { missing, found };
}

function checkComponentStructure(filePath: string): { hasExport: boolean; hasDefaultExport: boolean } {
  const fullPath = join(PROJECT_ROOT, filePath);
  if (!existsSync(fullPath)) {
    return { hasExport: false, hasDefaultExport: false };
  }
  
  const content = readFileSync(fullPath, 'utf-8');
  return {
    hasExport: content.includes('export '),
    hasDefaultExport: content.includes('export default'),
  };
}

async function main() {
  console.log('🔍 Phase 2 Verification Starting...\n');
  
  let allPassed = true;
  
  // Check required files exist
  console.log('📁 Checking required files...');
  for (const file of REQUIRED_FILES) {
    const exists = checkFileExists(file);
    if (!exists) {
      console.log(`  ❌ MISSING: ${file}`);
      allPassed = false;
    } else {
      console.log(`  ✅ ${file}`);
    }
  }
  
  // Check required imports
  console.log('\n📦 Checking required imports...');
  for (const [file, imports] of Object.entries(REQUIRED_IMPORTS)) {
    const { missing, found } = checkImports(file, imports);
    if (missing.length > 0) {
      console.log(`  ❌ ${file} - Missing imports: ${missing.join(', ')}`);
      allPassed = false;
    } else {
      console.log(`  ✅ ${file} - All imports found: ${found.join(', ')}`);
    }
  }
  
  // Check component structure
  console.log('\n🧱 Checking component structure...');
  const componentFiles = REQUIRED_FILES.filter(f => f.startsWith('components/'));
  for (const file of componentFiles) {
    const { hasExport, hasDefaultExport } = checkComponentStructure(file);
    if (!hasExport) {
      console.log(`  ⚠️ ${file} - No exports found`);
    } else if (!hasDefaultExport) {
      console.log(`  ℹ️ ${file} - Has named exports only`);
    } else {
      console.log(`  ✅ ${file} - Has default export`);
    }
  }
  
  // Check key configurations
  console.log('\n⚙️ Checking configurations...');
  
  // Check tailwind config has animation keyframes
  const tailwindConfig = readFileSync(join(PROJECT_ROOT, 'tailwind.config.ts'), 'utf-8');
  if (tailwindConfig.includes('gold-shimmer') && tailwindConfig.includes('float')) {
    console.log('  ✅ Tailwind config has custom animations');
  } else {
    console.log('  ❌ Tailwind config missing custom animations');
    allPassed = false;
  }
  
  // Check globals.css has design system
  const globalsCss = readFileSync(join(PROJECT_ROOT, 'app/globals.css'), 'utf-8');
  if (globalsCss.includes('--primary') && globalsCss.includes('--emerald') && globalsCss.includes('gold-shimmer')) {
    console.log('  ✅ Global CSS has design system variables');
  } else {
    console.log('  ❌ Global CSS missing design system');
    allPassed = false;
  }
  
  // Check brand config
  const brandConfig = readFileSync(join(PROJECT_ROOT, 'config/brand.ts'), 'utf-8');
  if (brandConfig.includes('brandConfig') && brandConfig.includes('formatPrice')) {
    console.log('  ✅ Brand config has core utilities');
  } else {
    console.log('  ❌ Brand config missing core utilities');
    allPassed = false;
  }
  
  // Check animation toolkit
  const animeToolkit = readFileSync(join(PROJECT_ROOT, 'animations/anime-toolkit.ts'), 'utf-8');
  const requiredAnimations = ['revealText', 'staggerIn', 'magneticButton', 'goldShimmer', 'tweenThree', 'pageTransition'];
  const missingAnimations = requiredAnimations.filter(a => !animeToolkit.includes(a));
  if (missingAnimations.length === 0) {
    console.log('  ✅ Animation toolkit has all required functions');
  } else {
    console.log(`  ❌ Animation toolkit missing: ${missingAnimations.join(', ')}`);
    allPassed = false;
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  if (allPassed) {
    console.log('✅ PHASE 2 VERIFICATION PASSED');
    console.log('All components created and integrated successfully!');
    console.log('\n📋 Next Steps:');
    console.log('1. Run: npm install');
    console.log('2. Run: docker-compose up -d');
    console.log('3. Run: npm run db:generate && npm run db:migrate && npm run db:seed');
    console.log('4. Run: npm run assets:generate');
    console.log('5. Run: npm run dev');
    console.log('\n🌐 Then visit: http://localhost:3000');
  } else {
    console.log('❌ PHASE 2 VERIFICATION FAILED');
    console.log('Please fix the issues above before proceeding.');
    process.exit(1);
  }
}

main().catch(console.error);