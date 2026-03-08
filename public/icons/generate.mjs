// Run once: node public/icons/generate.mjs
// Requires: npm install -D sharp  (temporary, for icon generation only)
import sharp from 'sharp'
import { readFileSync } from 'fs'

const svg = readFileSync('./public/icons/icon.svg')
const sizes = [72, 96, 128, 144, 152, 192, 384, 512]

for (const size of sizes) {
  await sharp(svg)
    .resize(size, size)
    .png()
    .toFile(`./public/icons/icon-${size}x${size}.png`)
  console.log(`✓ ${size}x${size}`)
}
