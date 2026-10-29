import 'reflect-metadata';
import { ForbiddenException, INestApplication, ValidationPipe, createParamDecorator } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

// Stand-in for the session guard's user: the multer pipeline, limits, DTO and controller are all real.
vi.mock('@nestjs/authentication', () => ({
  CurrentUser: createParamDecorator(() => ({ id: '1' })),
  Public: () => () => undefined,
}));

const { UploadsController } = await import('./uploads.controller.js');
const { CloudinaryService } = await import('../cloudinary/cloudinary.service.js');
const { ContentAccessService } = await import('../content-access.service.js');
const { MAX_IMAGE_BYTES } = await import('./image-validation.js');

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)]);

describe('POST /admin/uploads/images', () => {
  let app: INestApplication;
  const upload = vi.fn();
  const assertCanManage = vi.fn();

  beforeAll(async () => {
    const mod = await Test.createTestingModule({
      controllers: [UploadsController],
      providers: [
        { provide: CloudinaryService, useValue: { upload } },
        { provide: ContentAccessService, useValue: { assertCanManage } },
      ],
    }).compile();
    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });
  afterAll(() => app.close());
  beforeEach(() => {
    vi.clearAllMocks();
    assertCanManage.mockResolvedValue(undefined);
    upload.mockResolvedValue({ url: 'https://res.cloudinary.com/c/image/upload/v1/restaurant/food/a.png', public_id: 'restaurant/food/a' });
  });

  const post = () => request(app.getHttpServer()).post('/admin/uploads/images');

  it('uploads a valid image and returns url + public_id', async () => {
    const res = await post().field('folder', 'food').attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ url: expect.stringContaining('https://'), public_id: 'restaurant/food/a' });
    expect(upload).toHaveBeenCalledWith(expect.any(Buffer), 'food');
  });

  it('rejects non-image MIME types (400) without uploading', async () => {
    const res = await post().field('folder', 'food').attach('file', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
    expect(res.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
  });

  it('rejects a file that is not really an image even when labelled image/png', async () => {
    const res = await post().field('folder', 'food').attach('file', Buffer.from('<script>x</script>'), { filename: 'a.png', contentType: 'image/png' });
    expect(res.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
  });

  it('rejects files over 5 MB (413)', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(MAX_IMAGE_BYTES)]);
    const res = await post().field('folder', 'food').attach('file', big, { filename: 'big.png', contentType: 'image/png' });
    expect(res.status).toBe(413);
    expect(upload).not.toHaveBeenCalled();
  });

  it('rejects a missing file and an unknown folder', async () => {
    expect((await post().field('folder', 'food')).status).toBe(400);
    const res = await post().field('folder', '../secrets').attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    expect(res.status).toBe(400);
  });

  it('refuses non-owner/admin accounts (403) before any upload', async () => {
    assertCanManage.mockRejectedValue(new ForbiddenException());
    const res = await post().field('folder', 'food').attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    expect(res.status).toBe(403);
    expect(upload).not.toHaveBeenCalled();
  });
});
