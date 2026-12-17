import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const asset = relative => fileURLToPath(new URL(`../assets/${relative}`, import.meta.url));
const fonts = {
  serif: ['Georgia', 'C:/Windows/Fonts/georgia.ttf'],
  sans: ['Segoe UI', 'C:/Windows/Fonts/segoeui.ttf'],
};

async function textLine(text, face, size, color) {
  const [family, filename] = fonts[face];
  return sharp({ text: { text: `<span foreground="${color}">${text}</span>`,
    font: `${family} ${size}`, ...(existsSync(filename) ? { fontfile: filename } : {}), rgba: true } }).png().toBuffer();
}

async function preview(width, height, filename) {
  const backdrop = await sharp(asset('preview/hero-posters-backdrop.webp'))
    .resize(width, height, { fit: 'cover' }).modulate({ brightness: .42 }).png().toBuffer();
  const logo = await sharp(asset('logo/latino-setup.webp')).resize({ height: 58 }).png().toBuffer();
  const brand = await textLine('Latino Setup', 'sans', 32, '#ffffff');
  const logoSize = await sharp(logo).metadata();
  const brandSize = await sharp(brand).metadata();
  const start = Math.round((width - logoSize.width - brandSize.width - 18) / 2);
  const layers = [
    { input: Buffer.from(`<svg width="${width}" height="${height}"><defs><radialGradient id="shade"><stop stop-color="#08090c" stop-opacity=".78"/><stop offset="1" stop-color="#08090c" stop-opacity=".28"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#shade)"/></svg>`), top: 0, left: 0 },
    { input: logo, top: 100, left: start },
    { input: brand, top: 100 + Math.round((58 - brandSize.height) / 2), left: start + logoSize.width + 18 },
  ];
  for (const [line, face, size, color, center] of [
    ['Transforma tu experiencia con', 'serif', 68, '#ffffff', 270],
    ['metadatos en español latino', 'serif', 76, '#ffd479', 355],
    ['Nuvio · Stremio · AIOMetadata', 'sans', 28, '#e0e4ec', 463],
  ]) {
    const rendered = await textLine(line, face, size, color);
    const input = await sharp(rendered).resize({ width: width - 100, withoutEnlargement: true }).png().toBuffer();
    const dimensions = await sharp(input).metadata();
    layers.push({ input, left: Math.round((width - dimensions.width) / 2), top: Math.round(center - dimensions.height / 2) });
  }
  await sharp(backdrop).composite(layers).png().toFile(asset(`preview/${filename}`));
}

await preview(1200, 630, 'incrustacion.png');
await preview(1280, 640, 'github-social-preview.png');
