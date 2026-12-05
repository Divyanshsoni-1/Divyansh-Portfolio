import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const photographyRoot = path.join(projectRoot, 'public', 'portfolio-assets', 'photography');
const outputPath = path.join(projectRoot, 'src', 'data', 'generatedPhotoManifest.json');

const SUPPORTED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const VALID_CATEGORY_PATHS = new Set([
  'commercial/real-estate',
  'commercial/food-cafe',
  'commercial/product',
  'commercial/fashion',
  'commercial/corporate',
  'events/concert',
  'events/wedding',
  'events/sports',
  'events/party',
  'people/portrait',
  'people/street',
  'people/family',
  'people/maternity',
  'nature-travel/landscape',
  'nature-travel/wildlife',
  'nature-travel/travel',
  'nature-travel/astrophotography',
]);

function readJpegExifOrientation(buf, app1Start, app1Len) {
  const end = Math.min(app1Start + 2 + app1Len, buf.length);
  if (app1Start + 14 > end) return 1;
  if (buf.toString('ascii', app1Start + 4, app1Start + 10) !== 'Exif\0\0') return 1;

  const tiffStart = app1Start + 10;
  const endian = buf.toString('ascii', tiffStart, tiffStart + 2);
  const little = endian === 'II';
  if (!little && endian !== 'MM') return 1;

  const readU16 = (off) => (little ? buf.readUInt16LE(off) : buf.readUInt16BE(off));
  const readU32 = (off) => (little ? buf.readUInt32LE(off) : buf.readUInt32BE(off));

  if (tiffStart + 8 > end || readU16(tiffStart + 2) !== 42) return 1;
  const ifd0Offset = tiffStart + readU32(tiffStart + 4);
  if (ifd0Offset + 2 > end) return 1;

  const entries = readU16(ifd0Offset);
  for (let i = 0; i < entries; i += 1) {
    const entryOffset = ifd0Offset + 2 + i * 12;
    if (entryOffset + 12 > end) break;
    if (readU16(entryOffset) === 0x0112) {
      return readU16(entryOffset + 8);
    }
  }
  return 1;
}

/**
 * Lightweight image dimension reader for JPEG, PNG, and WEBP using Node fs only.
 * Returns { width, height } or null if dimensions cannot be parsed.
 */
function readImageDimensions(filePath, ext) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const header = Buffer.alloc(65536);
    const bytesRead = fs.readSync(fd, header, 0, header.length, 0);
    const buf = header.subarray(0, bytesRead);

    if (ext === '.png' && buf.length >= 24 && buf.toString('ascii', 1, 4) === 'PNG') {
      return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
      };
    }

    if (ext === '.webp' && buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8 ' && buf.length >= 30) {
        return {
          width: buf.readUInt16LE(26) & 0x3fff,
          height: buf.readUInt16LE(28) & 0x3fff,
        };
      }
      if (chunk === 'VP8L' && buf.length >= 25) {
        const b = buf.readUInt32LE(21);
        return {
          width: (b & 0x3fff) + 1,
          height: ((b >> 14) & 0x3fff) + 1,
        };
      }
      if (chunk === 'VP8X' && buf.length >= 30) {
        const w = (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1;
        const h = (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1;
        return { width: w, height: h };
      }
    }

    if ((ext === '.jpg' || ext === '.jpeg') && buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      let orientation = 1;
      while (offset + 4 <= buf.length) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        if (marker === 0xd9 || marker === 0xda) break;
        const len = buf.readUInt16BE(offset + 2);
        if (len < 2 || offset + 2 + len > buf.length) break;

        if (marker === 0xe1) {
          orientation = readJpegExifOrientation(buf, offset, len);
        }

        const isSof =
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf);
        if (isSof && offset + 9 <= buf.length) {
          const rawHeight = buf.readUInt16BE(offset + 5);
          const rawWidth = buf.readUInt16BE(offset + 7);
          const swapped = orientation >= 5 && orientation <= 8;
          return {
            width: swapped ? rawHeight : rawWidth,
            height: swapped ? rawWidth : rawHeight,
          };
        }
        offset += 2 + len;
      }
    }
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      fs.closeSync(fd);
    }
  }
  return null;
}

function scanDirectory(dirPath, collected = []) {
  if (!fs.existsSync(dirPath)) return collected;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      scanDirectory(fullPath, collected);
      continue;
    }
    if (!entry.isFile()) continue;

    const ext = path.extname(entry.name).toLowerCase();
    if (!SUPPORTED_EXTENSIONS.has(ext)) continue;

    const relFromRoot = path.relative(photographyRoot, fullPath).split(path.sep).join('/');
    const parts = relFromRoot.split('/');
    if (parts.length < 3) continue;

    const category = parts[0];
    const subcategory = parts[1];
    const categoryKey = `${category}/${subcategory}`;
    if (!VALID_CATEGORY_PATHS.has(categoryKey)) continue;

    const dims = readImageDimensions(fullPath, ext);
    collected.push({
      filename: entry.name,
      relativePath: relFromRoot,
      category,
      subcategory,
      width: dims?.width ?? null,
      height: dims?.height ?? null,
    });
  }

  return collected;
}

const photos = scanDirectory(photographyRoot);
const manifest = {
  photos,
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`[photo-manifest] Generated ${photos.length} entries -> ${path.relative(projectRoot, outputPath)}`);
