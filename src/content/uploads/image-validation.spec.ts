import { BadRequestException } from '@nestjs/common';
import { MAX_IMAGE_BYTES, assertValidImage, detectImageType } from './image-validation.js';

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.from([1, 0, 0, 0]), Buffer.from('WEBPVP8 ')]);

describe('image validation', () => {
  it('recognises JPEG, PNG and WebP by their real signature', () => {
    expect(detectImageType(jpeg)).toBe('image/jpeg');
    expect(detectImageType(png)).toBe('image/png');
    expect(detectImageType(webp)).toBe('image/webp');
  });

  it('rejects other content even if the client calls it an image', () => {
    const html = Buffer.from('<html><script>alert(1)</script></html>');
    expect(detectImageType(html)).toBeNull();
    expect(() => assertValidImage({ buffer: html, size: html.length, mimetype: 'image/png' })).toThrow(
      BadRequestException,
    );
  });

  it('rejects a MIME type that disagrees with the file contents', () => {
    expect(() => assertValidImage({ buffer: png, size: png.length, mimetype: 'image/jpeg' })).toThrow(
      BadRequestException,
    );
  });

  it('rejects a missing or empty file', () => {
    expect(() => assertValidImage(undefined)).toThrow(BadRequestException);
    expect(() => assertValidImage({ buffer: Buffer.alloc(0), size: 0, mimetype: 'image/png' })).toThrow(
      BadRequestException,
    );
  });

  it('rejects files over 5 MB', () => {
    expect(() => assertValidImage({ buffer: png, size: MAX_IMAGE_BYTES + 1, mimetype: 'image/png' })).toThrow(
      /5 MB/,
    );
  });

  it('accepts a valid image', () => {
    expect(() => assertValidImage({ buffer: png, size: png.length, mimetype: 'image/png' })).not.toThrow();
  });
});
