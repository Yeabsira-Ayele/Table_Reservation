import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import cloudinaryPackage, { type UploadApiResponse } from 'cloudinary';

const cloudinary = cloudinaryPackage.v2;

export const IMAGE_FOLDERS = ['food', 'chefs', 'profile', 'testimonials'] as const;
export type ImageFolder = (typeof IMAGE_FOLDERS)[number];
export const CLOUDINARY_ROOT = 'restaurant';

export type UploadedImage = {
  url: string;
  public_id: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
};

function providerHttpStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object' || !('http_code' in error)) return undefined;
  return typeof error.http_code === 'number' ? error.http_code : undefined;
}

/**
 * Pulls the Cloudinary public_id out of one of OUR delivery URLs, or returns null.
 * Only URLs on this account's cloud, under the "restaurant/" folder and carrying a
 * version segment are recognised, so an admin can never make the server delete
 * something it did not upload.
 *   https://res.cloudinary.com/<cloud>/image/upload/v123/restaurant/food/abc.jpg
 *   -> restaurant/food/abc
 */
export function publicIdFromUrl(url: string, cloudName: string | undefined): string | null {
  if (!cloudName) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'res.cloudinary.com') return null;
  const parts = parsed.pathname.split('/').filter(Boolean);
  // [cloudName, 'image', 'upload', ...transformations, 'v123', ...public_id.ext]
  if (parts[0] !== cloudName || parts[1] !== 'image' || parts[2] !== 'upload') return null;
  const versionAt = parts.findIndex((p, i) => i >= 3 && /^v\d+$/.test(p));
  if (versionAt === -1) return null;
  let idParts: string[];
  try {
    idParts = parts.slice(versionAt + 1).map((p) => decodeURIComponent(p));
  } catch {
    return null;
  }
  if (!idParts.length) return null;
  const last = idParts.length - 1;
  idParts[last] = idParts[last].replace(/\.[A-Za-z0-9]+$/, '');
  const publicId = idParts.join('/');
  return publicId.startsWith(`${CLOUDINARY_ROOT}/`) ? publicId : null;
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private configured = false;

  get cloudName(): string | undefined {
    return process.env.CLOUDINARY_CLOUD_NAME || undefined;
  }

  isConfigured(): boolean {
    return Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET,
    );
  }

  // Credentials come only from the environment, and are applied lazily so the app
  // still boots (and the rest of the API works) when Cloudinary is not set up.
  private configure(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Image uploads are not configured on the server (missing Cloudinary settings)',
      );
    }
    if (this.configured) return;
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    this.configured = true;
  }

  async upload(buffer: Buffer, folder: ImageFolder): Promise<UploadedImage> {
    this.configure();
    try {
      const result = await new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `${CLOUDINARY_ROOT}/${folder}`,
            resource_type: 'image',
            allowed_formats: ['jpg', 'png', 'webp'],
            unique_filename: true,
            overwrite: false,
          },
          (error, res) => (error || !res ? reject(error ?? new Error('Empty response')) : resolve(res)),
        );
        stream.end(buffer);
      });
      return {
        url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
      };
    } catch (error) {
      const status = providerHttpStatus(error);
      this.logger.error(`Cloudinary image upload failed${status ? ` (provider status ${status})` : ''}`);
      if (status === 401) {
        throw new ServiceUnavailableException(
          'Image storage rejected the server credentials. Verify the Cloudinary cloud name, API key, and API secret.',
        );
      }
      throw new ServiceUnavailableException('The image could not be uploaded. Please try again.');
    }
  }

  /** Best-effort delete of one of our own images. Never throws. */
  async destroyByPublicId(publicId: string): Promise<boolean> {
    try {
      this.configure();
      const res = await cloudinary.uploader.destroy(publicId, { invalidate: true });
      return res.result === 'ok';
    } catch (error) {
      this.logger.warn(`Could not delete Cloudinary image ${publicId}: ${(error as Error)?.message ?? error}`);
      return false;
    }
  }
}
