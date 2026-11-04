import { beforeEach, describe, expect, it, vi } from 'vitest';

const { api } = vi.hoisted(() => ({ api: vi.fn() }));
vi.mock('./api', () => ({ api }));

import { uploadImage } from './uploadsApi';

describe('uploadImage', () => {
  beforeEach(() => {
    api.mockReset();
  });

  it('sends the image and folder as multipart form data to the backend upload route', async () => {
    const file = new File([new Uint8Array([1, 2, 3])], 'menu.png', { type: 'image/png' });
    const response = {
      url: 'https://res.cloudinary.com/demo/image/upload/v1/restaurant/food/menu.png',
      public_id: 'restaurant/food/menu',
    };
    api.mockResolvedValue(response);

    await expect(uploadImage(file, 'food')).resolves.toEqual(response);

    const [path, options] = api.mock.calls[0];
    expect(path).toBe('/admin/uploads/images');
    expect(options.method).toBe('POST');
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.body.get('file')).toBe(file);
    expect(options.body.get('folder')).toBe('food');
  });
});
