import { Logger, ServiceUnavailableException } from '@nestjs/common';

const upload_stream = vi.fn();
const destroy = vi.fn();
vi.mock('cloudinary', () => ({
  default: { v2: { config: vi.fn(), uploader: { upload_stream, destroy } } },
}));

const { CloudinaryService, publicIdFromUrl } = await import('./cloudinary.service.js');

const ENV = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'] as const;
const saved: Record<string, string | undefined> = {};
beforeEach(() => {
  ENV.forEach((k) => (saved[k] = process.env[k]));
  vi.clearAllMocks();
});
afterEach(() => ENV.forEach((k) => (saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]))));

const configure = () => {
  process.env.CLOUDINARY_CLOUD_NAME = 'democloud';
  process.env.CLOUDINARY_API_KEY = 'key';
  process.env.CLOUDINARY_API_SECRET = 'secret';
};

describe('publicIdFromUrl', () => {
  const base = 'https://res.cloudinary.com/democloud/image/upload';
  it('extracts the public_id from our own URLs', () => {
    expect(publicIdFromUrl(`${base}/v1700000000/restaurant/food/abc123.jpg`, 'democloud')).toBe('restaurant/food/abc123');
    expect(publicIdFromUrl(`${base}/c_fill,w_300/v1/restaurant/chefs/x.webp`, 'democloud')).toBe('restaurant/chefs/x');
  });
  it('refuses anything that is not ours', () => {
    expect(publicIdFromUrl(`${base}/v1/restaurant/food/a.jpg`, 'othercloud')).toBeNull(); // other account
    expect(publicIdFromUrl(`${base}/v1/somewhere-else/a.jpg`, 'democloud')).toBeNull(); // outside our folder
    expect(publicIdFromUrl(`${base}/restaurant/food/a.jpg`, 'democloud')).toBeNull(); // no version segment
    expect(publicIdFromUrl('https://evil.example/democloud/image/upload/v1/restaurant/a.jpg', 'democloud')).toBeNull();
    expect(publicIdFromUrl('not a url', 'democloud')).toBeNull();
    expect(publicIdFromUrl(`${base}/v1/restaurant/food/a.jpg`, undefined)).toBeNull();
  });
});

describe('CloudinaryService', () => {
  it('answers 503 (and never calls Cloudinary) when credentials are missing', async () => {
    ENV.forEach((k) => delete process.env[k]);
    const svc = new CloudinaryService();
    expect(svc.isConfigured()).toBe(false);
    await expect(svc.upload(Buffer.from('x'), 'food')).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(upload_stream).not.toHaveBeenCalled();
  });

  it('uploads into restaurant/<folder> and returns the secure URL and public_id', async () => {
    configure();
    upload_stream.mockImplementation((opts, cb) => ({
      end: () =>
        cb(null, {
          secure_url: 'https://res.cloudinary.com/democloud/image/upload/v1/restaurant/food/a.jpg',
          public_id: 'restaurant/food/a',
          width: 10,
          height: 20,
          format: 'jpg',
          bytes: 99,
        }),
    }));
    const result = await new CloudinaryService().upload(Buffer.from('x'), 'food');
    expect(upload_stream.mock.calls[0][0]).toMatchObject({ folder: 'restaurant/food', resource_type: 'image' });
    expect(result).toEqual({
      url: 'https://res.cloudinary.com/democloud/image/upload/v1/restaurant/food/a.jpg',
      public_id: 'restaurant/food/a',
      width: 10,
      height: 20,
      format: 'jpg',
      bytes: 99,
    });
  });

  it('turns an upload failure into a 503 without leaking details', async () => {
    configure();
    const errorLog = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    upload_stream.mockImplementation((_o, cb) => ({ end: () => cb(new Error('api_secret=leak'), undefined) }));
    const err = await new CloudinaryService().upload(Buffer.from('x'), 'chefs').catch((e) => e);
    expect(err).toBeInstanceOf(ServiceUnavailableException);
    expect(JSON.stringify(err.getResponse())).not.toContain('leak');
    expect(errorLog).toHaveBeenCalledWith('Cloudinary image upload failed');
    errorLog.mockRestore();
  });

  it('gives a safe credential hint when Cloudinary rejects authentication', async () => {
    configure();
    const errorLog = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    upload_stream.mockImplementation((_o, cb) => ({
      end: () => cb(Object.assign(new Error('Invalid API secret'), { http_code: 401 }), undefined),
    }));
    const err = await new CloudinaryService().upload(Buffer.from('x'), 'food').catch((e) => e);
    expect(err).toBeInstanceOf(ServiceUnavailableException);
    expect(err.getResponse()).toMatchObject({
      message: 'Image storage rejected the server credentials. Verify the Cloudinary cloud name, API key, and API secret.',
    });
    expect(errorLog).toHaveBeenCalledWith('Cloudinary image upload failed (provider status 401)');
    errorLog.mockRestore();
  });

  it('destroyByPublicId never throws', async () => {
    configure();
    destroy.mockRejectedValue(new Error('network'));
    await expect(new CloudinaryService().destroyByPublicId('restaurant/food/a')).resolves.toBe(false);
  });
});
