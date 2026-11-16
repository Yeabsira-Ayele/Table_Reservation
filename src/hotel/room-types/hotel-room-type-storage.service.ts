import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import cloudinaryPackage, { type UploadApiResponse } from 'cloudinary';

const cloudinary = cloudinaryPackage.v2;
const ROOM_TYPE_FOLDER = 'hotel/room-types';

type StoredHotelImage = {
  url: string;
  publicId: string;
};

function providerHttpStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object' || !('http_code' in error)) return undefined;
  return typeof error.http_code === 'number' ? error.http_code : undefined;
}

@Injectable()
export class HotelRoomTypeStorageService {
  private readonly logger = new Logger(HotelRoomTypeStorageService.name);
  private configured = false;

  private configure(): void {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      throw new ServiceUnavailableException(
        'Image uploads are not configured on the server (missing Cloudinary settings)',
      );
    }
    if (this.configured) return;
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    this.configured = true;
  }

  async upload(buffer: Buffer): Promise<StoredHotelImage> {
    this.configure();
    try {
      const result = await new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: ROOM_TYPE_FOLDER,
            resource_type: 'image',
            allowed_formats: ['jpg', 'png', 'webp'],
            unique_filename: true,
            overwrite: false,
          },
          (error, response) =>
            error || !response ? reject(error ?? new Error('Empty response')) : resolve(response),
        );
        stream.end(buffer);
      });
      return { url: result.secure_url, publicId: result.public_id };
    } catch (error) {
      const status = providerHttpStatus(error);
      this.logger.error(
        `Hotel room type image upload failed${status ? ` (provider status ${status})` : ''}`,
      );
      throw new ServiceUnavailableException('The image could not be uploaded. Please try again.');
    }
  }

  async delete(publicId: string): Promise<void> {
    if (!publicId.startsWith(`${ROOM_TYPE_FOLDER}/`)) {
      throw new ServiceUnavailableException('The stored image is not in hotel room type storage');
    }
    this.configure();
    try {
      const result = await cloudinary.uploader.destroy(publicId, { invalidate: true });
      if (result.result !== 'ok') {
        throw new ServiceUnavailableException('The image could not be deleted from storage');
      }
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      const status = providerHttpStatus(error);
      this.logger.error(
        `Hotel room type image delete failed${status ? ` (provider status ${status})` : ''}`,
      );
      throw new ServiceUnavailableException('The image could not be deleted from storage');
    }
  }
}
