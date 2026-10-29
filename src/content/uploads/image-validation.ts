import { BadRequestException } from '@nestjs/common';

// The parts of a multer memory-storage file that this feature uses.
export type ImageUpload = { buffer: Buffer; size: number; mimetype: string };

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const;

// The browser-sent MIME type is only a hint, so the real file signature is checked too.
export function detectImageType(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (
    buf.length >= 8 &&
    buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return 'image/png';
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export function assertValidImage(file: Partial<ImageUpload> | undefined) {
  if (!file || !file.buffer?.length) {
    throw new BadRequestException('Attach an image in the "file" field');
  }
  if (file.size !== undefined && file.size > MAX_IMAGE_BYTES) {
    throw new BadRequestException('Image is larger than 5 MB');
  }
  const real = detectImageType(file.buffer);
  if (!real || (file.mimetype && file.mimetype !== real)) {
    throw new BadRequestException('Only JPEG, PNG or WebP images are allowed');
  }
}
