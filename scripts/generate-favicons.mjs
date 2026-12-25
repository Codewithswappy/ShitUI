import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const svgPath = path.resolve('public/logo/shituilogo.svg');
const rawSvg = fs.readFileSync(svgPath, 'utf8');

/**
 * Wrap shituilogo.svg (122x118) inside a tight 134x134 square viewBox
 * so it matches other browser-tab favicons in size while keeping a 6-8px
 * safe margin for its outer stroke/glow and circular crops.
 */
function buildPaddedSquareSvg(sourceSvg) {
  const inner = sourceSvg
    .replace(/<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .trim();

  return [
    '<svg width="512" height="512" viewBox="0 0 134 134" fill="none" xmlns="http://www.w3.org/2000/svg">',
    '  <g transform="translate(6, 8)">',
    inner,
    '  </g>',
    '</svg>',
    '',
  ].join('\n');
}

/**
 * Build a valid multi-resolution Windows ICO container from PNG buffers.
 */
function buildIco(entries) {
  const headerSize = 6;
  const dirEntrySize = 16;
  const dataOffsetStart = headerSize + dirEntrySize * entries.length;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = 1 (ICO)
  header.writeUInt16LE(entries.length, 4);

  const directories = [];
  let offset = dataOffsetStart;

  for (const { size, png } of entries) {
    const dir = Buffer.alloc(dirEntrySize);
    dir.writeUInt8(size >= 256 ? 0 : size, 0);
    dir.writeUInt8(size >= 256 ? 0 : size, 1);
    dir.writeUInt8(0, 2); // color palette
    dir.writeUInt8(0, 3); // reserved
    dir.writeUInt16LE(1, 4); // color planes
    dir.writeUInt16LE(32, 6); // bits per pixel
    dir.writeUInt32LE(png.length, 8);
    dir.writeUInt32LE(offset, 12);
    directories.push(dir);
    offset += png.length;
  }

  return Buffer.concat([header, ...directories, ...entries.map((e) => e.png)]);
}

async function generate() {
  console.log('Generating padded, crisp favicons from shituilogo.svg...');

  const paddedSvg = buildPaddedSquareSvg(rawSvg);
  const svgBuffer = Buffer.from(paddedSvg, 'utf8');

  fs.writeFileSync(path.resolve('public/favicon.svg'), paddedSvg, 'utf8');
  fs.writeFileSync(path.resolve('app/icon.svg'), paddedSvg, 'utf8');
  console.log('✅ Generated public/favicon.svg & app/icon.svg');

  const pngSizes = [
    { name: 'favicon.png', size: 96 },
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'android-chrome-192x192.png', size: 192 },
    { name: 'android-chrome-512x512.png', size: 512 },
  ];

  for (const { name, size } of pngSizes) {
    await sharp(svgBuffer, { density: 384 })
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toFile(path.resolve('public', name));
    console.log(`✅ Generated public/${name} (${size}x${size})`);
  }

  const icoSizes = [16, 32, 48];
  const icoEntries = await Promise.all(
    icoSizes.map(async (size) => ({
      size,
      png: await sharp(svgBuffer, { density: 384 })
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png({ compressionLevel: 9 })
        .toBuffer(),
    }))
  );

  const icoBuffer = buildIco(icoEntries);
  fs.writeFileSync(path.resolve('public/favicon.ico'), icoBuffer);
  fs.writeFileSync(path.resolve('app/favicon.ico'), icoBuffer);
  console.log('✅ Generated multi-size public/favicon.ico & app/favicon.ico (16/32/48px)');
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
