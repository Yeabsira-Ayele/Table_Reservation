import { api } from './api';
import { PUBLIC_CACHE_TAGS } from './publicCacheTags';

export interface OpeningHour {
  id?: number;
  day_of_week: number;
  is_closed: boolean;
  open_time: string;
  close_time: string;
}

export interface FoodCategory {
  category_id: number;
  name: string;
  _count?: { items: number };
}

export interface FoodItem {
  food_id: number;
  category_id: number;
  name: string;
  description: string | null;
  photo_url: string | null;
  price: string;
  is_available: boolean;
  sort_order: number;
  category: { category_id: number; name: string };
}

export interface Chef {
  chef_id: number;
  name: string;
  title: string | null;
  photo_url: string | null;
  description: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface Testimonial {
  testimonial_id: number;
  customer_name: string;
  description: string;
  photo_url: string | null;
  is_published: boolean;
  sort_order: number;
}

export interface RestaurantProfile {
  id: number;
  name: string | null;
  description: string | null;
  logo_url: string | null;
  photo_url: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  latitude: number | null;
  longitude: number | null;
  configured?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: string;
}

export interface NewContactMessage {
  name: string;
  email: string;
  message: string;
}

export interface PublicFoodItem {
  food_id: number;
  name: string;
  description: string | null;
  photo_url: string | null;
  price: string;
  sort_order: number;
  category: { category_id: number; name: string };
}

export interface PublicChef {
  chef_id: number;
  name: string;
  title: string | null;
  photo_url: string | null;
  description: string | null;
  sort_order: number;
}

export interface PublicTestimonial {
  testimonial_id: number;
  customer_name: string;
  description: string;
  photo_url: string | null;
  sort_order: number;
}

function publicApi<T>(path: string, tags: string[]): Promise<T> {
  return api(path, typeof window === 'undefined' ? { next: { revalidate: 60, tags } } : {});
}

export const getOpeningHours = () => api<OpeningHour[]>('/admin/opening-hours');
export const updateOpeningHours = (days: OpeningHour[]) =>
  api<OpeningHour[]>('/admin/opening-hours', {
    method: 'PUT',
    body: JSON.stringify({
      days: days.map(({ day_of_week, is_closed, open_time, close_time }) => ({
        day_of_week,
        is_closed,
        open_time,
        close_time,
      })),
    }),
  });

export const getFoodCategories = () => api<FoodCategory[]>('/admin/food-categories');
export const createFoodCategory = (name: string) =>
  api<FoodCategory>('/admin/food-categories', { method: 'POST', body: JSON.stringify({ name }) });
export const updateFoodCategory = (id: number, name: string) =>
  api<FoodCategory>(`/admin/food-categories/${id}`, { method: 'PATCH', body: JSON.stringify({ name }) });
export const deleteFoodCategory = (id: number) =>
  api(`/admin/food-categories/${id}`, { method: 'DELETE' });

export const getFoodItems = () => api<FoodItem[]>('/admin/food-items');
export const createFoodItem = (value: Omit<FoodItem, 'food_id' | 'category' | 'price'> & { price: number }) =>
  api<FoodItem>('/admin/food-items', { method: 'POST', body: JSON.stringify(value) });
export const updateFoodItem = (id: number, value: Partial<Omit<FoodItem, 'food_id' | 'category' | 'price'>> & { price?: number }) =>
  api<FoodItem>(`/admin/food-items/${id}`, { method: 'PATCH', body: JSON.stringify(value) });
export const setFoodItemAvailability = (id: number, is_available: boolean) =>
  api<FoodItem>(`/admin/food-items/${id}/availability`, { method: 'PATCH', body: JSON.stringify({ is_available }) });
export const deleteFoodItem = (id: number) => api(`/admin/food-items/${id}`, { method: 'DELETE' });

export const getChefs = () => api<Chef[]>('/admin/chefs');
export const createChef = (value: Omit<Chef, 'chef_id'>) =>
  api<Chef>('/admin/chefs', { method: 'POST', body: JSON.stringify(value) });
export const updateChef = (id: number, value: Partial<Omit<Chef, 'chef_id'>>) =>
  api<Chef>(`/admin/chefs/${id}`, { method: 'PATCH', body: JSON.stringify(value) });
export const setChefActive = (id: number, is_active: boolean) =>
  api<Chef>(`/admin/chefs/${id}/status`, { method: 'PATCH', body: JSON.stringify({ is_active }) });
export const deleteChef = (id: number) => api(`/admin/chefs/${id}`, { method: 'DELETE' });

export const getTestimonials = () => api<Testimonial[]>('/admin/testimonials');
export const createTestimonial = (value: Omit<Testimonial, 'testimonial_id'>) =>
  api<Testimonial>('/admin/testimonials', { method: 'POST', body: JSON.stringify(value) });
export const updateTestimonial = (id: number, value: Partial<Omit<Testimonial, 'testimonial_id'>>) =>
  api<Testimonial>(`/admin/testimonials/${id}`, { method: 'PATCH', body: JSON.stringify(value) });
export const setTestimonialPublished = (id: number, is_published: boolean) =>
  api<Testimonial>(`/admin/testimonials/${id}/publish`, { method: 'PATCH', body: JSON.stringify({ is_published }) });
export const deleteTestimonial = (id: number) => api(`/admin/testimonials/${id}`, { method: 'DELETE' });

export const getRestaurantProfile = () => api<RestaurantProfile>('/admin/restaurant-profile');
export const updateRestaurantProfile = (value: Omit<RestaurantProfile, 'id' | 'configured'>) =>
  api<RestaurantProfile>('/admin/restaurant-profile', { method: 'PUT', body: JSON.stringify(value) });

export const getPublicProfile = () =>
  publicApi<RestaurantProfile>('/restaurant-profile', [PUBLIC_CACHE_TAGS.profile]);
export const getPublicHours = () =>
  publicApi<OpeningHour[]>('/opening-hours', [PUBLIC_CACHE_TAGS.openingHours]);
export const getPublicCategories = () =>
  publicApi<Array<{ category_id: number; name: string }>>('/food-categories', [PUBLIC_CACHE_TAGS.menu]);
export const getPublicFoodItems = () =>
  publicApi<PublicFoodItem[]>('/food-items', [PUBLIC_CACHE_TAGS.menu]);
export const getPublicChefs = () =>
  publicApi<PublicChef[]>('/chefs', [PUBLIC_CACHE_TAGS.chefs]);
export const getPublicTestimonials = () =>
  publicApi<PublicTestimonial[]>('/testimonials', [PUBLIC_CACHE_TAGS.testimonials]);

export const submitContactMessage = (value: NewContactMessage) =>
  api<{ id: string; createdAt: string }>('/contact-messages', {
    method: 'POST',
    body: JSON.stringify(value),
  });

export const getContactMessages = () => api<ContactMessage[]>('/admin/contact-messages');

export const updateContactMessageStatus = (id: string, status: ContactMessage['status']) =>
  api<ContactMessage>(`/admin/contact-messages/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
