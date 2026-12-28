import sharp from "sharp";

export const maxUploadBytes = 4 * 1024 * 1024;

/**
 * Re-encodes an upload as WebP. The output is a new file made from the pixels alone, so location,
 * device, timestamp and embedded-thumbnail data from the original never reach storage.
 */
export async function cleanImage(input: Buffer) {
  const { data, info } = await sharp(input, { limitInputPixels: 80_000_000 })
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}
