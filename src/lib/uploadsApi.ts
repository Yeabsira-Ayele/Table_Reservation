import { api } from './api';

export type ImageFolder = 'food' | 'chefs' | 'profile' | 'testimonials';
export interface UploadedImage {
  url: string;
  public_id: string;
}

export async function uploadImage(file: File, folder: ImageFolder): Promise<UploadedImage> {
  const form = new FormData();
  form.append('file', file);
  form.append('folder', folder);
  return api('/admin/uploads/images', { method: 'POST', body: form });
}
