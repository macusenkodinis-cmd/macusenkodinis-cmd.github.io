// Converts images to optimised WebP for the site.
// Usage:  node scripts/optimize-images.mjs <input file or folder> <output folder> [maxWidth=1800]
// Example: node scripts/optimize-images.mjs ~/Desktop/new-shots public/projects/veltex
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [, , input, outDir, maxW = '1800'] = process.argv;
if (!input || !outDir) {
  console.log('Usage: node scripts/optimize-images.mjs <input> <outDir> [maxWidth]');
  process.exit(1);
}
const exts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);
const files = fs.statSync(input).isDirectory()
  ? fs.readdirSync(input).filter((f) => exts.has(path.extname(f).toLowerCase())).map((f) => path.join(input, f))
  : [input];

fs.mkdirSync(outDir, { recursive: true });
for (const file of files) {
  const name = path.basename(file, path.extname(file)) + '.webp';
  const out = path.join(outDir, name);
  const img = sharp(file);
  const meta = await img.metadata();
  // keep transparency (cut-out portraits) — WebP supports alpha
  await img
    .resize({ width: Math.min(meta.width ?? +maxW, +maxW), withoutEnlargement: true })
    .webp({ quality: 80, alphaQuality: 90, effort: 5 })
    .toFile(out);
  const kb = (fs.statSync(out).size / 1024).toFixed(0);
  console.log(`${path.basename(file)} -> ${out} (${kb} KB)`);
}
